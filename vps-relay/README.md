# vps-relay

Cloudflare Pages 订阅 Worker 的可选中转组件：当某个机场订阅源拒绝 Cloudflare 出口（403 / 451 / 超时 / 返回拦截页）时，由自己的 VPS 代为 GET 抓取，再返回给 Worker 解析。

- 只监听 `127.0.0.1:8787`，通过 Cloudflare Tunnel 暴露，不开放公网端口
- 仅支持需要 HMAC 签名的 `POST /fetch`
- 只允许 GET 公网 http/https 地址，限制超时、响应大小和重定向
- 不记录订阅 URL、请求头和响应正文，不写磁盘

## 快速开始

```bash
cp relay.env.example relay.env
# 编辑 relay.env，把 RELAY_SECRET 改成随机密钥：openssl rand -hex 32
bash install.sh
curl -sS http://127.0.0.1:8787/health
```

然后在 Cloudflare Tunnel 里把 `http://127.0.0.1:8787` 暴露成自己的子域名（例如 `https://relay.example.com`），并在 Pages 项目里设置：

```text
RELAY_URL=https://relay.example.com/fetch
RELAY_SECRET=<与 relay.env 中相同的密钥>
```

完整说明、安全设计和排错见 [`../docs/RELAY.md`](../docs/RELAY.md)。