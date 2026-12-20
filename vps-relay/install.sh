#!/usr/bin/env bash
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  echo "请用 root 运行本脚本" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

if ! command -v python3 >/dev/null 2>&1; then
  echo "缺少 python3，请先安装 python3 后重试" >&2
  exit 1
fi
if [ ! -f "$SCRIPT_DIR/relay.py" ] || [ ! -f "$SCRIPT_DIR/relay.env" ]; then
  echo "请确认 relay.py 和 relay.env 与本脚本在同一个目录" >&2
  exit 1
fi

install -d -m 755 /opt/cf-sub-relay /etc/cf-sub-relay
install -m 755 "$SCRIPT_DIR/relay.py" /opt/cf-sub-relay/relay.py
install -m 600 "$SCRIPT_DIR/relay.env" /etc/cf-sub-relay/relay.env

NOLOGIN_BIN="$(command -v nologin || echo /sbin/nologin)"
if ! id cfsubrelay >/dev/null 2>&1; then
  useradd --system --no-create-home --shell "$NOLOGIN_BIN" cfsubrelay
fi

cat > /etc/systemd/system/cf-sub-relay.service <<'UNIT'
[Unit]
Description=CF Sub Relay
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=cfsubrelay
Group=cfsubrelay
EnvironmentFile=/etc/cf-sub-relay/relay.env
ExecStart=/usr/bin/python3 /opt/cf-sub-relay/relay.py
Restart=always
RestartSec=2
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
ProtectHome=true

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable cf-sub-relay >/dev/null 2>&1 || true
systemctl restart cf-sub-relay
sleep 1

if ! systemctl is-active --quiet cf-sub-relay; then
  echo "cf-sub-relay 启动失败，最近日志：" >&2
  journalctl -u cf-sub-relay -n 30 --no-pager >&2 || true
  exit 1
fi

echo "本地健康检查："
curl -fsS http://127.0.0.1:8787/health || { echo "健康检查失败"; exit 1; }
echo
echo "cf-sub-relay 已启动并设为开机自启。"
if ! command -v cloudflared >/dev/null 2>&1; then
  echo "尚未安装 cloudflared，请按 README 里的 Tunnel 步骤继续。"
fi