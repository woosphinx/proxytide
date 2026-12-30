# 让 AI 帮你部署专属 VPS 中转服务

[English](RELAY_AI_DEPLOY.md) · [返回首页](../README.zh-CN.md) · [手动中转部署指南](RELAY.md)

如果某个机场订阅在客户端里能正常导入，但 ProxyTide 无法获取，可能是机场限制了来自 Cloudflare 的请求。你可以让 AI 在自己控制的服务器上部署一个轻量中转服务，解决部分订阅源获取失败的问题。

这是可选功能。如果所有订阅都能正常获取，就不需要部署中转。中转只负责获取订阅文件，不承载你日常使用代理时的网络流量。

## 部署前需要准备什么？

- 一个已经正常运行的 ProxyTide 站点。
- 一台自己控制的 Linux VPS 或常开 Linux 设备，支持 SSH、Python 3 和 systemd；AI 能通过 SSH 登录，并在安装服务时取得 sudo 或 root 权限。
- 一个已接入 Cloudflare 的域名，以及一个未被占用的独立中转子域名，例如 `relay.example.com`。
- Cloudflare 账户的相应操作权限，用于创建 Tunnel、配置域名路由以及更新和重新部署现有 ProxyTide Pages 项目。
- 支持终端操作、网络访问和 SSH 登录的 AI 编程工具，例如 Codex 或同类工具。

如果使用 Cloudflare API Token，只授予目标账户及域名所需的权限：管理中转 Tunnel、域名路由及 DNS，以及管理和部署目标 Pages 项目。实际权限根据所用 API 或工具的要求确定；可以限定权限时，不要授予无关资源的全局访问权限。若 AI 无法执行某个授权步骤，请让它明确指出需要你在 Cloudflare 控制台完成的操作。

SSH 私钥和 API Token 请保存在自己电脑上项目目录以外的受保护文件中，向 AI 提供文件路径即可，不要把真实凭据粘贴到聊天中。Tunnel 的安装凭据也应作为密钥保护。

## 直接复制给 AI 的部署指令

将下方占位内容替换为自己的信息。目标服务器和域名均应由你自己控制，无需使用公共中转服务。

```text
我已经部署好并正常使用 ProxyTide。请读取 GitHub 项目
https://github.com/woosphinx/proxytide 的当前 main 分支，
依据 docs/RELAY.md，为我部署可选的私有 VPS 订阅中转。

我的信息：
- VPS 的 SSH 地址：<SERVER_IP_OR_HOSTNAME>
- SSH 用户名：<SSH_USER>
- SSH 端口：<SSH_PORT>
- 本地 SSH 私钥文件路径：<SSH_KEY_FILE_PATH>
- Cloudflare Account ID：<ACCOUNT_ID>
- Cloudflare API Token 文件路径：<TOKEN_FILE_PATH>
- 中转服务子域名：<RELAY_SUBDOMAIN>
- 现有 ProxyTide Pages 项目名称：<PAGES_PROJECT_NAME>
- 现有 ProxyTide 站点域名：<PAGES_DOMAIN>

使用我已授权的 SSH 和 Cloudflare 连接。密钥只从受保护的
本地文件读取，不回显、不记录、不提交、不上传或泄露。
如果权限不足，请直接告诉我需要补充的授权或控制台操作。

1. 检查服务器操作系统、CPU 架构、Python 和现有 cloudflared
   服务及隧道，确认端口和域名是否冲突。保护现有网站、代理、
   防火墙规则、SSH 访问、隧道及其他 Cloudflare 资源。
   若必须修改已有冲突资源，先暂停并询问我。
2. 使用仓库 vps-relay/ 下的 relay.py、install.sh 和
   relay.env.example，生成高强度随机 RELAY_SECRET，安全配置
   中转服务并安装 cf-sub-relay systemd 服务。限制密钥文件权限，
   确认服务仅监听 127.0.0.1:8787、开机自启、本机 GET /health
   检测成功。不要将 8787 端口直接暴露到公网。
3. 安全安装或复用 cloudflared，为我的中转子域名配置独立的
   Tunnel 路由，指向 http://127.0.0.1:8787。不要覆盖或破坏
   已有 cloudflared 服务。验证专属域名的 HTTPS /health 接口。
4. 在现有 ProxyTide Pages 项目的生产环境添加
   RELAY_URL=https://<RELAY_SUBDOMAIN>/fetch，以及与 VPS 一致的
   RELAY_SECRET。保留原有变量、Secrets、KV 和服务绑定。
   确认部署来源与当前安装的 ProxyTide 版本一致，不要使用
   无关或旧版 Worker 覆盖站点。按需要重新部署现有站点。
5. 验证未认证的 POST /fetch 请求被拒绝。再通过已登录的
   ProxyTide 管理页“检测订阅源”或 /__diag 检查中转配置，
   测试一个需要中转的订阅源，以及一个原本直连正常的源，
   确认客户端依然可以刷新订阅。不输出真实订阅链接、令牌、
   节点凭据、签名或响应正文。
6. 如果部署失败，请明确指出失败步骤，保护原本正常运行
   的 Pages 站点，并说明需要进行的回滚操作。

最后向我汇报中转服务运行状态、HTTPS 健康检查、目标 Pages
项目、直连和中转测试结果，以及仍需我手动完成的操作，
不要显示任何密钥。并说明如何通过移除两项中转设置及重新
部署原站点来停用中转功能。
```

## 怎么判断部署已经成功？

- VPS 中转服务正常运行，并设置了开机自启。
- 中转程序仅在服务器本地回环地址监听，未向公网开放 8787 端口。
- 通过自己的 Cloudflare Tunnel 访问 `https://relay.example.com/health`，返回健康状态。
- 未经认证的 POST `/fetch` 请求被拒绝。仅能访问健康检查接口，并不能证明中转抓取功能已经验证成功。
- 管理页面显示中转已配置；有可测试的异常订阅源时，该来源显示“经VPS中转”并成功获取，而正常来源仍然直连。
- 原有客户端能够正常刷新订阅。

如果暂时没有抓取失败的订阅源，则不能认定实际的自动兜底流程已经通过验证。不要为了测试而公开真实订阅凭据。

需要查看具体安装命令、运行限制、配置方式或排错方法，请阅读 [手动中转部署指南](RELAY.md)。
