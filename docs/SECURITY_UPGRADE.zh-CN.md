# 安全修复、升级指南与兼容性说明

本文面向自行部署 ProxyTide 的管理员，概述本次安全与可靠性加固的内容。出于安全考虑，本文不包含可利用的攻击载荷或复现细节。

## 升级内容摘要

- 管理认证与订阅访问彻底分离：管理登录页、登录失败响应和退出登录流程不再包含订阅 Token。
- 管理会话签名不再把订阅 `TOKEN` 当作密钥；订阅 Token 也不能再作为管理员凭据使用。
- 订阅访问要求已配置非空且不可预测的 `TOKEN`；未配置或仍使用弱默认值时，订阅路径返回 HTTP 503。
- 登录失败限流除单 isolate 内存外，还持久化到 KV（`ADMIN_LOGIN_FAIL:*`）；登录、退出及管理端写操作校验同源来源。
- 管理页二维码库改为同源 Worker 资源，移除外部字体和 CDN 依赖；管理页面和接口增加 CSP、Referrer-Policy、X-Frame-Options、Permissions-Policy、nosniff、no-store 等安全响应头。
- 管理页动态内容和内联 JavaScript 字符串按上下文转义。
- Telegram 通知默认关闭，仅显式 `TG=1` 且配置 `TGTOKEN`/`TGID` 时发送脱敏事件；不再调用第三方 IP 查询服务。默认日志、异常与通知不输出订阅 Token、完整订阅链接和节点凭据。
- 默认不启用外部订阅转换回退；即使配置，也不再无条件关闭 TLS 证书验证（`scv=false`）；Personal SubAPI 默认仅通过 Service Binding 调用。
- VPS Relay 增加：通过已校验 IP 直连的 DNS 重绑定防护、每次重定向重新校验、完整内网/保留地址过滤、请求和响应大小限制、总超时、并发限制、错误脱敏，以及可选的 nonce 防重放签名。
- 订阅抓取支持按来源记录直连/中转偏好，近期只能经 Relay 成功的来源优先走 Relay 并定期重新探测直连；同时增加并发上限、整次超时预算、同 isolate 在途去重、流式响应大小限制和 HTTP 错误分类。
- Personal SubAPI 对 Clash 输出进行结构化 YAML 校验；支持流式 YAML `proxies: [{...}]` 输入，明确拒绝仅包含 `proxy-providers` 的配置；部分订阅源失败时会显示异常来源，不再误判为全部成功。
- 自定义 Full 配置支持保存串行化、乐观并发冲突检测（`409 CONFLICT`）、最近 5 个历史版本和回滚，并清理不再使用的 VFS 配置文件；自定义策略组保存在独立 KV 中，每周上游自动重建不会覆盖。

## 升级步骤

### 1. 先备份

- 导出或快照 Pages KV 命名空间及 `SUBAPI_VFS` KV 命名空间。
- 记录当前 Pages 部署和 SubAPI Worker 版本，便于回滚。
- 不要在工单、截图或提交中记录 `TOKEN`、`ADMIN_PASSWORD`、`SUBAPI_KEY`、`RELAY_SECRET` 等真实凭据。

### 2. 更新 Personal SubAPI

```powershell
cd .\personal-subapi
npm ci
npm test
npx --yes wrangler deploy --config wrangler.jsonc
```

新增的 `yaml` 依赖已锁定在 `personal-subapi/package-lock.json`。无需迁移 KV，也无需重新 seed。

### 3. 更新 Pages Worker

仓库中的明文源码是 `pages/_worker.js`，部署分片由脚本生成并通过 SHA-256 校验。

```powershell
node .\scripts\restore-pages-worker.mjs
node --check .\pages\_worker.js
npx --yes wrangler pages deploy pages --project-name <项目名> --branch main --commit-dirty=true
```

如果你手动修改了 `pages/_worker.js`，请执行 `node .\scripts\pack-pages-worker.mjs`，同步更新分片和 `payloads/pages-worker.js.sha256.json`，不要部署未经校验的分片。

### 4. 更新可选中转 Relay（如已使用）

保留现有 Python 标准库实现、`RELAY_SECRET`、Cloudflare Tunnel 和 `127.0.0.1` 监听方式。替换 `vps-relay/relay.py` 并重启服务即可，无需修改 Tunnel 或开放 VPS 公网端口。新 Relay 同时支持旧版 v1 签名和新版 v2 nonce 签名，新旧 Worker 均可工作。

### 5. 部署后验证

1. 用无痕窗口打开 `/`：应显示登录页，且页面中不出现订阅 Token。
2. 故意输入错误密码并退出登录：响应不得泄露 Token，也不得跳转到外部地址。
3. 登录后确认原有订阅源、地区筛选、机场别名、订阅名称、访客订阅及自定义策略组均正常。
4. 不修改客户端订阅地址直接刷新，检查 Clash/Mihomo、Sing-box 和 PassWall Base64 输出。
5. 本地或 CI 执行 `node --test tests/worker.test.mjs`、`python3 -m unittest discover -s vps-relay -p 'test_*.py'` 和 `npm --prefix personal-subapi test`。

## 兼容性说明

以下接口和行为有意保持不变：

- 现有 `/sub?token=...` 地址、Token 参数、格式参数及历史兼容订阅入口。
- PassWall 专用模式优先级：`PASSWALL_MODE=true` / `SUB_FORMAT=base64` 仍强制输出 Base64。
- Web 1 / Web 2 自建节点自动归类美国；Web 2 的 Hysteria2 自动补充 `34000-35000` 端口跳跃，且不覆盖用户明确配置的 `ports`。
- Cloudflare Pages + Workers + KV + Personal SubAPI 整体架构，以及可选 VPS Relay + Cloudflare Tunnel 部署方式。
- 已有 KV 数据和格式，包括旧版保存在 `CUSTOM_FULL_CONFIG.txt` 元数据中的自定义策略组（读取时惰性迁移到 `CUSTOM_FULL_CUSTOM_GROUPS.txt`，不丢数据）。
- 现有管理密码、管理页面功能、ACL4SSR 默认配置、每周自动重建和自定义策略组功能。

新增 KV 键均为增量数据，回滚后旧代码会忽略它们：`CUSTOM_FULL_HISTORY.txt`、`SOURCE_FETCH_MODE:*`、`ADMIN_LOGIN_FAIL:*` 和 `CUSTOM_FULL_CUSTOM_GROUPS.txt`。

## 凭据轮换提醒

本次发布不会自动轮换生产环境凭据。如果此前的登录/退出行为可能已经泄露过订阅 Token，请管理员自行评估是否在 Cloudflare Pages 设置中轮换 `TOKEN`；若轮换，需要同步更新客户端订阅地址。也可以检查旧日志中是否出现过 `ADMIN_PASSWORD` 或 `RELAY_SECRET`。仅升级本身不需要修改现有订阅地址。

## 已知限制与实机验证项

自动化测试使用虚构节点和模拟订阅源，正式上线前建议先在测试部署中验证：

- 使用真实订阅测试 Clash/Mihomo、FlClash、Sing-box 和 PassWall 客户端。
- 真实 VPS Relay + Cloudflare Tunnel 连通性，以及新旧 Relay 兼容。
- 模拟测试未覆盖的协议参数（Reality、TUIC、gRPC/WebSocket 边界情况）的实际转换。
- 典型订阅源数量下 Cloudflare 免费套餐的请求/子请求限制。
- 修改密码后的浏览器 Cookie/会话行为，以及手机端客户端表现。

## 回滚方案

- Pages：重新部署上一个成功版本，或从上一提交还原 `_worker.js` 和 payload 分片。
- Personal SubAPI：部署上一个 Worker 版本；`yaml` 校验只在输出侧生效，不改变 VFS 数据。
- Relay：恢复旧版 `relay.py` 并重启；Worker 仍会发送旧版 v1 签名，因此兼容旧 Relay。
- KV：本次没有破坏性迁移。如需撤销惰性迁移，可恢复备份的 KV 快照；删除新增键不会影响旧键。