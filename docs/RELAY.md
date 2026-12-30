# 订阅源抓取失败时的 VPS 中转（可选）

不想手动操作？使用 [VPS 中转 AI 自动部署指南](RELAY_AI_DEPLOY.zh-CN.md)（[English](RELAY_AI_DEPLOY.md)）。

## 1. 什么时候需要

Pages Worker 默认直接从 Cloudflare 出口抓取机场订阅。有些机场会拦截 Cloudflare 的出口 IP / ASN，或要求白名单 User-Agent，导致同一个订阅链接：

- 本地 Clash Verge / v2rayN 可以正常导入；
- 在 Pages 站点上抓取却返回 `HTTP 403 Forbidden`、`451`、超时，或返回无法解析的拦截页。

如果只是个别订阅源出现这种情况，不需要更换整个方案，可以增加一个只属于自己的轻量中转：

```text
客户端 → Cloudflare Pages Worker → 直连订阅源（优先）
                                  └─ 直连失败 → 你的 VPS 中转 → 订阅源
                                                ↑
                                     Cloudflare Tunnel 公网入口
```

Worker 会先直连；只有直连失败时才请求你的 VPS。中转只负责按给定 URL 发起 GET 抓取并把文本返回给 Worker，不解析节点、不写 Cloudflare KV、不保存订阅内容。

> 不要把订阅链接交给第三方公共反代、在线订阅转换站或公共抓取接口。中转只应部署在自己的 VPS、NAS 或家里常开设备上。

## 2. 中转程序的部署

仓库 `vps-relay/` 提供最小实现：

- `relay.py`：Python 3 标准库程序，监听 `127.0.0.1:8787`，无需安装第三方依赖；
- `install.sh`：安装为 systemd 服务 `cf-sub-relay`；
- `relay.env.example`：环境变量示例。

### 2.1 准备密钥

生成一个随机密钥，例如：

```bash
openssl rand -hex 32
```

复制 `relay.env.example` 为 `relay.env`，把 `RELAY_SECRET` 改成刚生成的随机值：

```bash
RELAY_SECRET=<随机密钥>
RELAY_PORT=8787
RELAY_TIMEOUT=15
RELAY_MAX_BYTES=2097152
```

`relay.env` 只在 VPS 和 Cloudflare Secrets 中使用，不要提交到仓库、网盘或聊天记录。

### 2.2 上传并安装

把 `vps-relay/` 目录（包含 `relay.py`、`install.sh`、`relay.env`）上传到 VPS 的 `/root/vps-relay`，以 root 执行：

```bash
cd /root/vps-relay
bash install.sh
```

看到 `{"ok": true, "service": "cf-sub-relay"}` 即本地中转已启动，并已设为开机自启。

检查服务：

```bash
systemctl status cf-sub-relay
curl -sS http://127.0.0.1:8787/health
```

### 2.3 用 Cloudflare Tunnel 暴露到公网

中转只监听 `127.0.0.1`，不要直接把 8787 端口开放到公网，推荐使用 Cloudflare Tunnel：

1. 打开 Cloudflare 控制台 → **Zero Trust → Networks → Tunnels → Create a tunnel**。
2. 类型选 **Cloudflared**，名称填例如 `cf-sub-relay`。
3. 按页面提示在 VPS 上安装 `cloudflared` 并执行 `cloudflared service install <TOKEN>`。
   - Debian / Ubuntu 可用官方仓库安装；
   - CentOS 7 等旧系统如果官方 yum 源已经没有对应发行版的包，可改用官方 GitHub Releases 的静态二进制：
     ```bash
     curl -fL -o /usr/local/bin/cloudflared \
       https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64
     chmod +x /usr/local/bin/cloudflared
     cloudflared --version
     /usr/local/bin/cloudflared service install <TOKEN>
     ```
4. 在隧道详情页添加 **Public Hostname**（新版界面叫“路由 → 已发布的应用程序”）：
   - 子域：`relay`（示例）
   - 域：你自己的域名
   - 服务类型：`HTTP`
   - URL：`http://127.0.0.1:8787`

配置完成后验证公网入口：

```bash
curl -sS https://relay.example.com/health
```

返回 `{"ok": true, "service": "cf-sub-relay"}` 即 Tunnel 正常。

## 3. 在 Pages 站点启用中转

在每个需要使用中转的 Pages 项目里添加两个环境变量/Secrets（可重复执行 `wrangler pages secret bulk`）：

| 变量名 | 示例值 | 说明 |
| --- | --- | --- |
| `RELAY_URL` | `https://relay.example.com/fetch` | 中转的 `/fetch` 接口地址 |
| `RELAY_SECRET` | 与 VPS 的 `relay.env` 相同的随机密钥 | 用于请求签名，必须两边一致 |

添加后需要**重新部署一次 Pages 项目**，环境变量才会绑定到新的 Worker 部署。

验证：

1. 登录管理页，“检测订阅源”/`/__diag` 顶部会显示 `VPS中转已配置`。
2. 抓取失败的机场会显示 `✓ ... · 经VPS中转`；直连成功的源显示 `· 直连`。
3. 如果当次直连失败、但中转也失败，错误信息会同时包含直连错误和 `VPS中转：...` 错误，便于定位。

行为说明：

- 每次客户端拉取订阅都是实时抓取，节点内容不会写入 KV；
- KV 只保存订阅链接、别名、地区筛选等配置；
- VPS 或 Tunnel 不可用时，直连正常的订阅源不受影响；依赖中转的源会继续失败，恢复后自动恢复；
- 直连和中转都使用 Clash Verge Rev / v2rayN 两套最新请求头配置重试。

## 4. 安全设计

- 中转默认只绑定 `127.0.0.1`，通过 Cloudflare Tunnel 暴露，不开放 VPS 公网端口；
- `/fetch` 必须携带 `X-Relay-Ts` 与 HMAC-SHA256 签名（使用 `RELAY_SECRET`），时间戳超过 5 分钟拒绝；新版 Worker 同时发送 `X-Relay-Nonce` 和 `X-Relay-Sig-V2`，Relay 对 v2 签名执行 nonce 防重放缓存，同时兼容旧版 v1 签名；
- 只允许 GET 公网 `http/https` 地址，拒绝内网、回环、链路本地、保留地址以及重定向到这些地址；目标域名解析一次后直接连接已校验 IP，避免 DNS 重绑定；每次重定向都重新解析和校验；
- 限制请求体 8 KB、连接超时 5 秒、总超时 15 秒、响应 2 MB、最多 3 次重定向、全局并发 8（可通过环境变量调整）；
- 只转发 `User-Agent`、`Accept`、`Accept-Language`、`Cache-Control`、`Pragma`；不转发 Cookie、Authorization、Referer；
- 日志只记录方法和路径（`POST /fetch`），不记录订阅 URL、查询参数、请求头和响应正文；异常信息会脱敏，不返回目标 URL 或堆栈。

## 5. 其他可选方式

- **独立 VPS + 现有 HTTPS 反向代理**：如果 VPS 已有 Nginx/Caddy 和证书，可把 `http://127.0.0.1:8787` 反代到一个独立子域名，并限制只允许 Cloudflare 回源 IP 或加一层认证。相比 Tunnel 需要自己维护证书和防火墙，且不要把中转路径暴露给公网任意来源。
- **家里 NAS / 软路由 / 树莓派 + Cloudflare Tunnel**：不需要公网 IP，适合已经有常开设备的家庭网络；注意家庭宽带上行稳定性和设备在线率。
- **只对特定源走中转**：当前实现是“直连失败才走中转”，不需要手动指定来源；如果希望某些源始终走中转，可后续在 Worker 中按域名开关扩展。
- **不建议的方式**：公共订阅转换后端、公共 CORS 代理、在线抓取服务。它们会看到完整订阅 URL 和节点内容，存在订阅凭据泄露风险。

## 6. 排错

| 现象 | 排查 |
| --- | --- |
| `/health` 打不开 | 检查 `cloudflared` 服务、Tunnel 状态是否 Healthy、Public Hostname 是否指向 `http://127.0.0.1:8787` |
| `/health` 正常但管理页显示中转失败 | 检查 Pages 的 `RELAY_URL` 是否为 `.../fetch`、`RELAY_SECRET` 与 VPS `relay.env` 是否一致，以及是否已重新部署 |
| 中转返回 401 | 两边密钥不一致，或服务器时间偏差超过 5 分钟 |
| 中转返回「blocked host」 | 目标不是公网地址，或订阅源重定向到了内网地址，属于预期拦截 |
| Python 启动报 `ImportError: cannot import name 'ThreadingHTTPServer'` | VPS 的 Python 低于 3.7，使用仓库中已兼容 Python 3.6 的 `relay.py` |
