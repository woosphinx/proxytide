#!/usr/bin/env python3
"""CF Sub Relay - private subscription fetch relay for Cloudflare Pages Worker.

Runs on 127.0.0.1 behind Cloudflare Tunnel. Only authenticated POST /fetch is allowed.
Does not log request URLs, target URLs, request bodies, or response bodies.

Security notes:
- Target host is resolved once and validated against global/unicast address rules;
  the HTTP connection is made to the validated IP directly (DNS rebinding safe).
- Every redirect target is re-validated and re-resolved.
- HMAC v1 protocol (`X-Relay-Ts` + `X-Relay-Sig`) remains supported. New Workers also
  send `X-Relay-Nonce` + `X-Relay-Sig-V2`, allowing strict nonce-based replay protection
  without breaking older Workers.
"""
import hashlib
import hmac
import http.client
import ipaddress
import json
import os
import socket
import socketserver
import ssl
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urljoin, urlparse


class ThreadingHTTPServer(socketserver.ThreadingMixIn, HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


RELAY_SECRET = os.environ.get("RELAY_SECRET", "").encode("utf-8")
RELAY_PORT = int(os.environ.get("RELAY_PORT", "8787"))
RELAY_TIMEOUT = float(os.environ.get("RELAY_TIMEOUT", "15"))
RELAY_CONNECT_TIMEOUT = float(os.environ.get("RELAY_CONNECT_TIMEOUT", "5"))
RELAY_MAX_BYTES = int(os.environ.get("RELAY_MAX_BYTES", "2097152"))
RELAY_MAX_CONCURRENCY = int(os.environ.get("RELAY_MAX_CONCURRENCY", "8"))
MAX_REQUEST_BODY = 8192
MAX_SKEW_SECONDS = 300
MAX_REDIRECTS = 3
MAX_REPLAY_ENTRIES = 4096
REPLAY_TTL_SECONDS = MAX_SKEW_SECONDS * 2

ALLOWED_REQUEST_HEADERS = {
    "user-agent": "User-Agent",
    "accept": "Accept",
    "accept-language": "Accept-Language",
    "cache-control": "Cache-Control",
    "pragma": "Pragma",
}

_concurrency = threading.BoundedSemaphore(max(1, RELAY_MAX_CONCURRENCY))
_replay_lock = threading.Lock()
_replay_seen = {}


def log_line(msg):
    sys.stderr.write("[%s] %s\n" % (time.strftime("%Y-%m-%d %H:%M:%S"), msg))
    sys.stderr.flush()


def is_public_ip(ip):
    """Return True only for globally routable unicast addresses."""
    if isinstance(ip, str):
        try:
            ip = ipaddress.ip_address(ip)
        except ValueError:
            return False
    if getattr(ip, "ipv4_mapped", None):
        ip = ip.ipv4_mapped
    if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast:
        return False
    if ip.is_reserved or ip.is_unspecified:
        return False
    if getattr(ip, "is_site_local", False):
        return False
    return bool(ip.is_global)


def resolve_public_host(host, port):
    """Resolve host once and reject if ANY answer is non-public (DNS rebinding guard)."""
    if not host:
        raise ValueError("missing host")
    try:
        infos = socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)
    except socket.gaierror:
        raise ValueError("dns resolution failed")
    if not infos:
        raise ValueError("dns resolution failed")
    resolved = []
    seen = set()
    for family, socktype, proto, _canon, sockaddr in infos:
        addr = sockaddr[0]
        try:
            ip = ipaddress.ip_address(addr)
        except ValueError:
            raise ValueError("blocked host")
        if not is_public_ip(ip):
            raise ValueError("blocked host")
        key = (addr, sockaddr[1])
        if key not in seen:
            seen.add(key)
            resolved.append((family, socktype, proto, sockaddr))
    return resolved


def validate_target_url(raw_url):
    if not isinstance(raw_url, str) or not raw_url or len(raw_url) > 4096:
        raise ValueError("invalid url")
    if "\r" in raw_url or "\n" in raw_url or "\x00" in raw_url:
        raise ValueError("invalid url")
    u = urlparse(raw_url)
    if u.scheme not in ("http", "https"):
        raise ValueError("unsupported scheme")
    if not u.hostname:
        raise ValueError("missing host")
    if u.username or u.password:
        raise ValueError("userinfo not allowed")
    try:
        port = u.port
    except ValueError:
        raise ValueError("invalid port")
    if port is not None and not (1 <= int(port) <= 65535):
        raise ValueError("invalid port")
    resolve_public_host(u.hostname, port or (443 if u.scheme == "https" else 80))
    return raw_url


def _host_header(u):
    host = u.hostname
    if ":" in host and not host.startswith("["):
        host = "[" + host + "]"
    port = u.port
    default_port = 443 if u.scheme == "https" else 80
    if port and port != default_port:
        return "%s:%d" % (host, port)
    return host


def _remaining(deadline):
    left = deadline - time.monotonic()
    if left <= 0:
        raise TimeoutError("deadline exceeded")
    return left


def _open_socket(resolved, deadline):
    last_err = None
    for family, socktype, proto, sockaddr in resolved:
        sock = None
        try:
            sock = socket.socket(family, socktype, proto)
            sock.settimeout(max(0.1, min(RELAY_CONNECT_TIMEOUT, _remaining(deadline))))
            sock.connect(sockaddr)
            return sock
        except Exception as exc:
            last_err = exc
            if sock is not None:
                try:
                    sock.close()
                except Exception:
                    pass
    raise last_err or OSError("connect failed")


def _read_limited(resp, deadline, max_bytes):
    chunks = []
    total = 0
    while True:
        remaining = _remaining(deadline)
        try:
            if resp.fp and getattr(resp.fp, "raw", None) and getattr(resp.fp.raw, "_sock", None):
                resp.fp.raw._sock.settimeout(max(0.1, remaining))
        except Exception:
            pass
        chunk = resp.read(min(65536, max_bytes - total + 1))
        if not chunk:
            break
        total += len(chunk)
        if total > max_bytes:
            raise ValueError("response too large")
        chunks.append(chunk)
    return b"".join(chunks)


def fetch_target(raw_url, out_headers, max_bytes=None, timeout=None):
    """Fetch URL with manual redirect handling, direct-to-validated-IP connects and total deadline."""
    max_bytes = int(max_bytes or RELAY_MAX_BYTES)
    deadline = time.monotonic() + float(timeout or RELAY_TIMEOUT)
    current = raw_url
    for hop in range(MAX_REDIRECTS + 1):
        validate_target_url(current)
        u = urlparse(current)
        port = u.port or (443 if u.scheme == "https" else 80)
        resolved = resolve_public_host(u.hostname, port)
        sock = None
        conn = None
        try:
            sock = _open_socket(resolved, deadline)
            if u.scheme == "https":
                context = ssl.create_default_context()
                sock.settimeout(max(0.1, min(RELAY_CONNECT_TIMEOUT, _remaining(deadline))))
                sock = context.wrap_socket(sock, server_hostname=u.hostname)
            remaining = _remaining(deadline)
            conn = http.client.HTTPConnection(u.hostname, port, timeout=remaining)
            conn.sock = sock
            path = (u.path or "/") + (("?" + u.query) if u.query else "")
            conn.putrequest("GET", path, skip_host=True, skip_accept_encoding=True)
            conn.putheader("Host", _host_header(u))
            conn.putheader("Connection", "close")
            for k, v in out_headers.items():
                if "\r" in v or "\n" in v:
                    continue
                conn.putheader(k, v[:1024])
            conn.endheaders()
            remaining = _remaining(deadline)
            try:
                sock.settimeout(max(0.1, remaining))
            except Exception:
                pass
            resp = conn.getresponse()
            status = resp.status
            location = resp.getheader("Location", "")
            if status in (301, 302, 303, 307, 308) and location:
                if hop >= MAX_REDIRECTS:
                    return {"ok": False, "upstream_status": status, "error": "too many redirects"}
                current = urljoin(current, location.strip())
                continue
            content_type = resp.getheader("Content-Type", "") or ""
            retry_after = resp.getheader("Retry-After", "") or ""
            if not (200 <= status < 300):
                return {
                    "ok": False,
                    "upstream_status": status,
                    "error": "HTTP %s" % status,
                    **({"retry_after": retry_after[:64]} if retry_after else {}),
                }
            body = _read_limited(resp, deadline, max_bytes)
            return {
                "ok": True,
                "upstream_status": status,
                "content_type": content_type[:256],
                "text": body.decode("utf-8", errors="replace"),
            }
        finally:
            try:
                if conn is not None:
                    conn.close()
            except Exception:
                pass
            try:
                if sock is not None:
                    sock.close()
            except Exception:
                pass
    return {"ok": False, "upstream_status": 0, "error": "too many redirects"}


def _prune_replay(now):
    if len(_replay_seen) <= MAX_REPLAY_ENTRIES:
        # Still drop expired entries periodically.
        expired = [k for k, exp in _replay_seen.items() if exp <= now]
        for k in expired[: max(64, len(expired))]:
            _replay_seen.pop(k, None)
        return
    items = sorted(_replay_seen.items(), key=lambda kv: kv[1])
    for k, _ in items[: max(1, len(items) - MAX_REPLAY_ENTRIES + 256)]:
        _replay_seen.pop(k, None)


def verify_request(ts, sig, sig_v2, nonce, raw_body):
    try:
        ts_num = int(ts)
    except (TypeError, ValueError):
        raise ValueError("unauthorized")
    if abs(time.time() - ts_num) > MAX_SKEW_SECONDS:
        raise ValueError("timestamp expired")
    if sig_v2 and nonce:
        if len(nonce) < 8 or len(nonce) > 128 or any(c not in "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_-" for c in nonce):
            raise ValueError("unauthorized")
        expected = hmac.new(
            RELAY_SECRET,
            ts.encode("utf-8") + b"\n" + nonce.encode("utf-8") + b"\n" + raw_body,
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(expected, sig_v2):
            raise ValueError("unauthorized")
        replay_key = "v2:" + sig_v2
    else:
        if not sig:
            raise ValueError("unauthorized")
        expected = hmac.new(RELAY_SECRET, ts.encode("utf-8") + b"\n" + raw_body, hashlib.sha256).hexdigest()
        if not hmac.compare_digest(expected, sig):
            raise ValueError("unauthorized")
        replay_key = "v1:" + sig
    now = time.time()
    with _replay_lock:
        _prune_replay(now)
        if replay_key in _replay_seen and _replay_seen[replay_key] > now:
            raise ValueError("replayed request")
        _replay_seen[replay_key] = now + REPLAY_TTL_SECONDS
    return True


def _public_error(exc):
    """Map exceptions to sanitized error codes without leaking URLs or internals."""
    if isinstance(exc, ValueError):
        msg = str(exc)
        if msg in ("response too large", "blocked host", "dns resolution failed", "invalid url", "unsupported scheme", "missing host", "too many redirects"):
            return msg
        return "bad upstream response"
    if isinstance(exc, (TimeoutError, socket.timeout)):
        return "timeout"
    if isinstance(exc, ssl.SSLError):
        return "tls error"
    if isinstance(exc, ConnectionError):
        return "connection failed"
    return "fetch failed"


class Handler(BaseHTTPRequestHandler):
    server_version = "cf-sub-relay"
    sys_version = ""
    timeout = 20

    def log_message(self, fmt, *args):
        # Never include query strings or headers in logs.
        try:
            path = urlparse(self.path).path
            log_line("%s %s %s" % (self.command, path, args[1] if len(args) > 1 else ""))
        except Exception:
            pass

    def send_json(self, code, payload):
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        try:
            self.wfile.write(raw)
        except BrokenPipeError:
            pass

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/health":
            self.send_json(200, {"ok": True, "service": "cf-sub-relay"})
            return
        self.send_json(404, {"ok": False, "error": "not found"})

    def do_POST(self):
        path = urlparse(self.path).path
        if path != "/fetch":
            self.send_json(404, {"ok": False, "error": "not found"})
            return
        if not RELAY_SECRET:
            self.send_json(500, {"ok": False, "error": "relay secret not configured"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_REQUEST_BODY:
            self.send_json(413, {"ok": False, "error": "invalid body size"})
            return
        raw_body = self.rfile.read(length)
        ts = self.headers.get("X-Relay-Ts", "")
        sig = self.headers.get("X-Relay-Sig", "")
        sig_v2 = self.headers.get("X-Relay-Sig-V2", "")
        nonce = self.headers.get("X-Relay-Nonce", "")
        try:
            verify_request(ts, sig, sig_v2, nonce, raw_body)
        except ValueError as exc:
            code = 401 if str(exc) in ("unauthorized", "timestamp expired", "replayed request") else 400
            self.send_json(code, {"ok": False, "error": str(exc)})
            return
        target_url = ""
        try:
            payload = json.loads(raw_body.decode("utf-8"))
            target_url = str(payload.get("url") or "")
            in_headers = payload.get("headers") or {}
            validate_target_url(target_url)
        except Exception:
            self.send_json(400, {"ok": False, "error": "bad request"})
            return

        out_headers = {}
        if isinstance(in_headers, dict):
            for k, v in in_headers.items():
                lk = str(k).lower()
                if lk in ALLOWED_REQUEST_HEADERS:
                    out_headers[ALLOWED_REQUEST_HEADERS[lk]] = str(v)
        if not out_headers.get("User-Agent"):
            out_headers["User-Agent"] = "clash-verge/v2.6.0"

        if not _concurrency.acquire(timeout=min(1.0, RELAY_TIMEOUT)):
            self.send_json(503, {"ok": False, "error": "relay busy"})
            return
        try:
            result = fetch_target(target_url, out_headers)
        except Exception as exc:
            result = {"ok": False, "upstream_status": 0, "error": _public_error(exc)}
        finally:
            _concurrency.release()
        if not result.get("ok"):
            payload = {
                "ok": False,
                "upstream_status": int(result.get("upstream_status") or 0),
                "error": str(result.get("error") or "fetch failed")[:120],
            }
            if result.get("retry_after"):
                payload["retry_after"] = result["retry_after"]
            self.send_json(200, payload)
            return
        self.send_json(200, result)


def main():
    if not RELAY_SECRET:
        raise SystemExit("RELAY_SECRET is required")
    server = ThreadingHTTPServer(("127.0.0.1", RELAY_PORT), Handler)
    log_line("cf-sub-relay listening on 127.0.0.1:%d" % RELAY_PORT)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()