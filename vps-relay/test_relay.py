import hashlib
import hmac
import json
import os
import sys
import threading
import time
import unittest
from unittest import mock
from urllib.request import Request, urlopen
from urllib.error import HTTPError

sys.path.insert(0, os.path.dirname(__file__))
import relay  # noqa: E402


def _v1(secret, ts, body):
    return hmac.new(secret, ts.encode() + b"\n" + body, hashlib.sha256).hexdigest()


def _v2(secret, ts, nonce, body):
    return hmac.new(secret, ts.encode() + b"\n" + nonce.encode() + b"\n" + body, hashlib.sha256).hexdigest()


class RelayUnitTests(unittest.TestCase):
    def setUp(self):
        relay.RELAY_SECRET = b"test-secret"
        relay._replay_seen.clear()

    def test_public_ip_filtering(self):
        for addr in ["127.0.0.1", "10.0.0.1", "172.16.1.1", "192.168.1.1", "169.254.1.1",
                     "224.0.0.1", "0.0.0.0", "100.64.0.1", "::1", "fc00::1", "fe80::1",
                     "::ffff:127.0.0.1", "192.0.2.1"]:
            self.assertFalse(relay.is_public_ip(addr), addr)
        self.assertTrue(relay.is_public_ip("8.8.8.8"))
        self.assertTrue(relay.is_public_ip("2606:4700:4700::1111"))

    def test_resolve_rejects_any_private_answer(self):
        fake = [
            (2, 1, 6, "", ("93.184.216.34", 443)),
            (2, 1, 6, "", ("127.0.0.1", 443)),
        ]
        with mock.patch("relay.socket.getaddrinfo", return_value=fake):
            with self.assertRaises(ValueError):
                relay.resolve_public_host("example.com", 443)

    def test_validate_target_url_rejects_untrusted_targets(self):
        with mock.patch("relay.socket.getaddrinfo", return_value=[(2, 1, 6, "", ("93.184.216.34", 80))]):
            self.assertEqual(relay.validate_target_url("http://example.com/sub"), "http://example.com/sub")
            self.assertEqual(relay.validate_target_url("https://example.com/sub"), "https://example.com/sub")
        for url in ["file:///etc/passwd", "ftp://example.com/x", "http://user:pass@example.com/x",
                    "http://example.com/a\r\nX: y", "", "http://127.0.0.1/x", "http://[::1]/x"]:
            with self.subTest(url=url):
                with self.assertRaises(ValueError):
                    relay.validate_target_url(url)

    def test_verify_request_v1_and_v2_and_replay(self):
        ts = str(int(time.time()))
        body = b'{"url":"https://example.com/sub"}'
        sig = _v1(relay.RELAY_SECRET, ts, body)
        self.assertTrue(relay.verify_request(ts, sig, "", "", body))
        with self.assertRaises(ValueError):
            relay.verify_request(ts, sig, "", "", body)
        nonce = "abcdefgh12345678"
        sig2 = _v2(relay.RELAY_SECRET, ts, nonce, body)
        self.assertTrue(relay.verify_request(ts, "", sig2, nonce, body))
        with self.assertRaises(ValueError):
            relay.verify_request(ts, "", sig2, nonce, body)
        with self.assertRaises(ValueError):
            relay.verify_request(ts, "deadbeef", "", "", body)
        with self.assertRaises(ValueError):
            relay.verify_request(str(int(time.time()) - 1000), sig, "", "", body)
        with self.assertRaises(ValueError):
            relay.verify_request(ts, "", _v2(relay.RELAY_SECRET, ts, "bad nonce", body), "bad nonce", body)

    def test_read_limited_stops_and_errors(self):
        class Resp:
            def __init__(self, chunks):
                self.chunks = chunks
                self.fp = None
            def read(self, n):
                return self.chunks.pop(0) if self.chunks else b""
        deadline = time.monotonic() + 5
        self.assertEqual(relay._read_limited(Resp([b"abc", b"def"]), deadline, 10), b"abcdef")
        with self.assertRaises(ValueError):
            relay._read_limited(Resp([b"abc", b"def"]), deadline, 5)

    def test_public_error_sanitizes_details(self):
        self.assertEqual(relay._public_error(ValueError("http://secret.example/token")), "bad upstream response")
        self.assertEqual(relay._public_error(TimeoutError("x")), "timeout")
        self.assertEqual(relay._public_error(ValueError("response too large")), "response too large")
        self.assertEqual(relay._public_error(RuntimeError("internal secret")), "fetch failed")

    def test_fetch_target_revalidates_redirects(self):
        calls = []
        class FakeResp:
            status = 302
            def getheader(self, name, default=""):
                return "/next" if name == "Location" else default
            def read(self, n):
                return b""
        class FakeConn:
            def __init__(self, host, port, timeout):
                self.sock = None
            def putrequest(self, *a, **k):
                pass
            def putheader(self, *a, **k):
                pass
            def endheaders(self):
                pass
            def getresponse(self):
                return FakeResp()
            def close(self):
                pass
        class FakeSock:
            def settimeout(self, t):
                pass
            def close(self):
                pass
        def fake_open(resolved, deadline):
            calls.append(resolved[0][3][0])
            return FakeSock()
        with mock.patch("relay.socket.getaddrinfo", side_effect=[
            [(2, 1, 6, "", ("93.184.216.34", 80))],
            [(2, 1, 6, "", ("93.184.216.34", 80))],
            [(2, 1, 6, "", ("10.0.0.5", 80))],
        ]), mock.patch("relay._open_socket", side_effect=fake_open), mock.patch("relay.http.client.HTTPConnection", FakeConn):
            with self.assertRaises(ValueError):
                relay.fetch_target("http://example.com/start", {})
        self.assertEqual(calls, ["93.184.216.34"])


class RelayHttpTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        relay.RELAY_SECRET = b"test-secret"
        cls.server = relay.ThreadingHTTPServer(("127.0.0.1", 0), relay.Handler)
        cls.port = cls.server.server_address[1]
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        relay._replay_seen.clear()

    def _post(self, payload, headers=None):
        body = json.dumps(payload).encode()
        req = Request(f"http://127.0.0.1:{self.port}/fetch", data=body, method="POST",
                      headers={"Content-Type": "application/json", **(headers or {})})
        try:
            with urlopen(req, timeout=5) as resp:
                return resp.status, json.loads(resp.read().decode())
        except HTTPError as e:
            return e.code, json.loads(e.read().decode())

    def test_health_and_not_found(self):
        with urlopen(f"http://127.0.0.1:{self.port}/health", timeout=5) as resp:
            self.assertEqual(resp.status, 200)
            self.assertEqual(json.loads(resp.read().decode()), {"ok": True, "service": "cf-sub-relay"})

    def test_fetch_requires_valid_signature(self):
        status, data = self._post({"url": "https://example.com/sub"})
        self.assertEqual(status, 401)
        self.assertEqual(data["error"], "unauthorized")

    def test_fetch_v2_success_and_replay_protection(self):
        body = json.dumps({"url": "https://example.com/sub"}).encode()
        ts = str(int(time.time()))
        nonce = "nonce12345678"
        sig = _v2(relay.RELAY_SECRET, ts, nonce, body)
        headers = {"X-Relay-Ts": ts, "X-Relay-Nonce": nonce, "X-Relay-Sig-V2": sig}
        with mock.patch("relay.validate_target_url", side_effect=lambda u: u), \
             mock.patch("relay.fetch_target", return_value={"ok": True, "upstream_status": 200, "content_type": "text/plain", "text": "hello"}) as m:
            status, data = self._post({"url": "https://example.com/sub"}, headers)
            self.assertEqual(status, 200)
            self.assertTrue(data["ok"])
            self.assertEqual(data["text"], "hello")
            m.assert_called_once()
            status, data = self._post({"url": "https://example.com/sub"}, headers)
            self.assertEqual(status, 401)
            self.assertEqual(data["error"], "replayed request")

    def test_private_target_rejected_before_fetch(self):
        body = json.dumps({"url": "http://127.0.0.1/secret"}).encode()
        ts = str(int(time.time()))
        sig = _v1(relay.RELAY_SECRET, ts, body)
        status, data = self._post({"url": "http://127.0.0.1/secret"}, {"X-Relay-Ts": ts, "X-Relay-Sig": sig})
        self.assertEqual(status, 400)
        self.assertEqual(data["error"], "bad request")


if __name__ == "__main__":
    unittest.main()