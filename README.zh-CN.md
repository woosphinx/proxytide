# ProxyTide 潮汐订阅

**所有代理订阅，一个地方管理，一切由你掌控。**

[English](README.md) · [使用说明](docs/USAGE.zh-CN.md) · [功能特色](docs/FEATURES.zh-CN.md)

ProxyTide 是一款可以自行部署的代理订阅管理工具，适合同时使用多个机场、自建服务器或不同代理客户端的用户。它可以将你已有的订阅和单个代理节点汇聚起来，生成一个专属订阅，方便在不同设备上使用。

只需添加一次订阅源，选择你想保留的节点，ProxyTide 就能为不同客户端提供相应的订阅格式。以后订阅有变化，只需要在一个地方修改，不必逐台设备重新配置。

## 为什么选择 ProxyTide？

- **多个订阅，一处管理。** 无论来自不同机场还是自己搭建的服务器，都可以统一汇聚，不再需要来回切换多个订阅链接。
- **只保留你需要的节点。** 可以统一选择节点地区，也可以针对每个机场单独设置，并为机场取一个容易识别的名称。
- **兼容不同客户端。** 支持 Clash Verge、FlClash、Sing-box、PassWall 等兼容客户端，可自动识别需要的订阅格式，也可以手动指定。
- **按自己的需求设置分流。** 默认 Clash 配置针对 YouTube、Netflix、Disney+、AI 平台、GitHub 等常用服务提供独立分类，还可以添加自定义策略组，让不同服务使用不同的连接。
- **订阅数据由自己掌控。** 管理站点与转换服务都运行在自己的 Cloudflare 账户里，无需把订阅交给公共的在线转换服务。
- **日常使用更省心。** 通过带密码保护的网页管理、检测订阅源；内置分流模板每周自动重建，不必手动维护。

## 使用方式

```mermaid
flowchart LR
    A["机场 A"] --> M["你的 ProxyTide"]
    B["机场 B"] --> M
    C["自建节点"] --> M
    M --> D["Clash / Mihomo"]
    M --> E["Sing-box"]
    M --> F["PassWall / 其他客户端"]
```

1. **添加** — 粘贴已有的机场订阅链接或单个节点链接。
2. **整理** — 选择想保留的地区、给机场设置别名，按需添加自定义策略组。
3. **使用** — 将 ProxyTide 生成的订阅地址导入常用客户端，以后有调整时刷新订阅即可。

ProxyTide 负责管理和转换订阅，不是 VPN 服务，不提供代理节点，也不承载你日常使用代理时产生的网络流量。

## 开始使用

ProxyTide 基于 Cloudflare Pages、Workers 和 KV 运行。一般个人使用可以从 Cloudflare 免费套餐开始，具体受套餐额度限制。核心功能无需额外租用服务器，也不需要电脑一直开机。

部署前需要一个 Cloudflare 账户、已经接入 Cloudflare 的域名，以及安装了 Git 和 Node.js 22.18 或更高版本的电脑。

- **希望 AI 帮你完成部署？** 阅读 [AI 自动部署指南](docs/AI_DEPLOY.md)，按照说明将部署任务交给支持终端操作的 AI 工具。
- **希望自己动手部署？** 阅读 [详细部署手册](docs/DEPLOYMENT.md)。
- **已经部署完成？** 打开 [使用说明](docs/USAGE.zh-CN.md)，直接开始添加订阅。

如果个别机场的订阅无法从 Cloudflare 直接获取，可以在自己控制的 VPS 或常开设备上选配订阅中转服务。可以直接使用 [AI 自动部署中转指南](docs/RELAY_AI_DEPLOY.zh-CN.md)，也可以参照 [手动中转指南](docs/RELAY.md)。

## 更多说明

- [功能特色](docs/FEATURES.zh-CN.md) — 了解订阅汇聚、地区筛选、隐私设计和分流策略。
- [使用说明](docs/USAGE.zh-CN.md) — 登录、添加来源、导入订阅及常见问题。
- [安全修复、升级指南与兼容性说明](docs/SECURITY_UPGRADE.zh-CN.md) — 本次安全加固的变化及安全升级步骤。
- [English documentation](README.md) — 英文介绍及使用指南。

## 安全与致谢

请妥善保管管理密码、专属订阅地址及部署凭据。获得你的订阅地址可能意味着能够获取你的代理节点信息，请勿在 GitHub Issue 或代码提交中公开真实凭据。管理登录与退出流程不会包含订阅 Token；订阅访问要求 Pages 环境变量中配置非空且不可预测的 `TOKEN`。升级后现有订阅地址保持兼容，无需修改。凭据轮换提醒与回滚说明见 [安全修复与升级指南](docs/SECURITY_UPGRADE.zh-CN.md)。

ProxyTide 借鉴并使用了 [CF-Workers-SUB](https://github.com/cmliu/CF-Workers-SUB)、[ACL4SSR](https://github.com/ACL4SSR/ACL4SSR)、`@jat/subconverter-wasm` 和 [subconverter](https://github.com/tindy2013/subconverter) 等项目的思路与组件。感谢这些项目的开发者。

订阅转换组件采用 GPL-3.0-or-later，详见 [对应授权文件](personal-subapi/LICENSE)。第三方组件遵循各自的上游授权。
