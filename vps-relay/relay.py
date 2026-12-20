#!/usr/bin/env python3
"""CF Sub Relay - private subscription fetch relay for Cloudflare Pages Worker.

Runs on 127.0.0.1 behind Cloudflare Tunnel. Only authenticated POST /fetch is allowed.
Does not log request URLs, target URLs, request bodies, or response bodies.
"""
import hashlib
import hmac
import ipaddress
import json
import os
import socket
import socketserver
import sys
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urljoin, urlparse


class ThreadingHTTPServer(socketserver.ThreadingMixIn, HTTPServer):
    daemon_threads = True

RELAY_SECRET = os.environ.get("RELAY_SECRET", "").encode("utf-8")
RELAY_PORT = int(os.environ.get("RELAY_PORT", "8787"))
RELAY_TIMEOUT = float(os.environ.get("RELAY_TIMEOUT", "15"))
RELAY_MAX_BYTES = int(os.environ.get("RELAY_MAX_BYTES", "2097152"))
MAX_REQUEST_BODY = 8192
MAX_SKEW_SECONDS = 300

ALLOWED_REQUEST_HEADERS = {
    "user-agent": "User-Agent",
    "accept": "Accept",
    "accept-language": "Accept-Language",
    "cache-control": "Cache-Control",
    "pragma": "Pragma",
}


def log_line(msg):
    sys.stderr.write("[%s] %s\n" % (time.strftime("%Y-%m-%d %H:%M:%S"), msg))
    sys.stderr.flush()


def host_is_public(host):
    if not host:
        return False
    try:
        infos = socket.getaddrinfo(host, None, proto=socket.IPPROTO_TCP)
    except socket.gaierror:
        return False
    if not infos:
        return False
    for info in infos:
        addr = info[4][0]
        try:
            ip = ipaddress.ip_address(addr)
        except ValueError:
            return False
        if not ip.is_global:
            return False
    return True


def validate_target_url(raw_url):
    try:
        u = urlparse(raw_url)
    except Exception:
        raise ValueError("invalid url")
    if u.scheme not in ("http", "https"):
        raise ValueError("unsupported scheme")
    if not u.hostname:
        raise ValueError("missing host")
    if not host_is_public(u.hostname):
        raise ValueError("blocked host")
    return raw_url


class SafeRedirectHandler(urllib.request.HTTPRedirectHandler):
    max_redirections = 3

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        newurl = urljoin(req.full_url, newurl)
        validate_target_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


class Handler(BaseHTTPRequestHandler):
    server_version = "cf-sub-relay"
    sys_version = ""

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
        try:
            ts_num = int(ts)
        except ValueError:
            self.send_json(401, {"ok": False, "error": "unauthorized"})
            return
        if abs(time.time() - ts_num) > MAX_SKEW_SECONDS:
            self.send_json(401, {"ok": False, "error": "timestamp expired"})
            return
        expected = hmac.new(RELAY_SECRET, ts.encode("utf-8") + b"\n" + raw_body, hashlib.sha256).hexdigest()
        if not hmac.compare_digest(expected, sig):
            self.send_json(401, {"ok": False, "error": "unauthorized"})
            return
        try:
            payload = json.loads(raw_body.decode("utf-8"))
            target_url = str(payload.get("url") or "")
            in_headers = payload.get("headers") or {}
            validate_target_url(target_url)
        except Exception as exc:
            self.send_json(400, {"ok": False, "error": str(exc) or "bad request"})
            return

        out_headers = {}
        if isinstance(in_headers, dict):
            for k, v in in_headers.items():
                lk = str(k).lower()
                if lk in ALLOWED_REQUEST_HEADERS:
                    out_headers[ALLOWED_REQUEST_HEADERS[lk]] = str(v)
        if not out_headers.get("User-Agent"):
            out_headers["User-Agent"] = "clash-verge/v2.6.0"

        opener = urllib.request.build_opener(SafeRedirectHandler())
        req = urllib.request.Request(target_url, headers=out_headers, method="GET")
        try:
            with opener.open(req, timeout=RELAY_TIMEOUT) as resp:
                status = resp.getcode()
                content_type = resp.headers.get("Content-Type", "")
                body = resp.read(RELAY_MAX_BYTES + 1)
                if len(body) > RELAY_MAX_BYTES:
                    self.send_json(200, {"ok": False, "upstream_status": status, "error": "response too large"})
                    return
                text = body.decode("utf-8", errors="replace")
                self.send_json(200, {
                    "ok": 200 <= status < 300,
                    "upstream_status": status,
                    "content_type": content_type,
                    "text": text,
                })
        except urllib.error.HTTPError as exc:
            self.send_json(200, {
                "ok": False,
                "upstream_status": exc.code,
                "error": "HTTP %s %s" % (exc.code, exc.reason or ""),
            })
        except Exception as exc:
            self.send_json(200, {
                "ok": False,
                "upstream_status": 0,
                "error": str(exc) or "fetch failed",
            })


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