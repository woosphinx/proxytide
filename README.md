# ProxyTide 潮汐订阅

> 自托管的 Cloudflare 订阅汇聚、转换与策略组配置栈。
>
> GitHub 仓库：<https://github.com/woosphinx/proxytide>

一套部署在自己 Cloudflare 账户下的订阅汇聚与转换方案，全部组件都运行在自己的 Cloudflare 资源中，不依赖第三方 SubAPI：

- **Cloudflare Pages 订阅站点**：管理页、多机场订阅与自建单节点汇聚、地区筛选、Clash / Sing-box / Base64 等格式输出。
- **Personal SubAPI Worker**：基于 `@jat/subconverter-wasm` 的自托管订阅转换后端，通过 Service Binding 供 Pages 内部调用，不暴露公网地址。
- **自动构建配置**：每周从 ACL4SSR MultiCountry 上游自动拉取、改写并写入 KV 的 `ACL4SSR_Online_MultiCountry_Media_AI.ini`。

> 仓库不包含任何真实密码、API Token、`SUBAPI_KEY`、KV ID、订阅链接或节点凭据；这些内容只应保存在 Cloudflare Secrets 或你的本地安全位置。

## 核心特点

- **自托管转换**：Personal SubAPI 运行在 Cloudflare Workers 上，Pages 通过 `SUBAPI_SERVICE` Service Binding 调用；`workers_dev=false`、`ALLOW_PUBLIC=false`，不暴露公网入口，也不回退第三方 SubAPI。
- **管理页密码保护**：首次访问需要输入 `ADMIN_PASSWORD`；未登录访问管理接口会被拦截。
- **多节点、多订阅汇聚**：一个管理页同时维护多个机场订阅链接和零散自建单节点分享链接。
- **多种输入格式**：自动识别 Clash YAML / JSON、Base64 订阅、明文节点、Sing-box、Xray、SIP008、Surge / Loon / Quantumult X 文本等。
- **多格式输出**：同一订阅入口可按 User-Agent 自动判断，也可用参数强制输出 Clash / Sing-box / Base64 / Surge / Quantumult X / Loon。
- **订阅源检测**：管理页逐个显示订阅源的识别格式、HTTP 状态、节点数和错误信息，便于排查单个失败源。
- **订阅抓取失败自动中转（可选）**：部分机场会拒绝 Cloudflare 出口（HTTP 403 / 451 / 超时 / 返回拦截页）。可自建一个只属于自己的轻量 VPS 中转，通过 Cloudflare Tunnel 暴露，并在 Pages 项目配置 `RELAY_URL` 与 `RELAY_SECRET`；Worker 直连失败后会自动改走中转重试，节点内容实时抓取、不写入 KV。仓库提供 `vps-relay/` 程序、安装脚本与 [`docs/RELAY.md`](docs/RELAY.md) 完整说明；也列出其他可行方式与安全注意事项。
- **默认地区筛选**：在管理页勾选要保留的国家/地区，保存到站点 KV 的 `REGIONS.txt`，未单独设置的机场跟随默认地区。
- **按机场独立地区筛选**：按订阅域名中间段自动识别机场（例如 `sub.example.com` 识别为 `example.com`，默认别名 `example`），支持修改别名、单独勾选该机场保留的地区并一起保存到 `SOURCE_REGIONS.txt`；同一机场的多个订阅链接会合并到同一张机场卡片。
- **节点名自动追加机场别名**：机场订阅源节点输出为 `原节点名 - 别名`，别名优先用 `SOURCE_REGIONS.txt` 中保存的别名，未保存则用自动识别的域名中间段别名；不同机场有同名节点也能在客户端区分。零散自建单节点不追加后缀；地区筛选按原始节点名判断，不会因为别名里带国家词而误分组。
- **PassWall 专用模式**：站点设置 `PASSWALL_MODE=true` 后，忽略 Clash/Mihomo User-Agent 与 `?clash`、`?sb` 等参数，强制输出 PassWall 可用的通用 Base64 节点订阅。
- **自定义策略组**：管理页可新增自定义策略组，自定义名称与图标，策略内容支持 `DOMAIN-KEYWORD` 与 `DOMAIN-SUFFIX`，每行一条；支持插入生成的 Full 配置并上下拖动调整顺序。自定义策略组保存在站点 KV 的独立键中，每周自动重建策略组时不会被覆盖。
- **每周自动重建 YAML/INI 配置**：Cloudflare Cron `0 20 * * SUN`（UTC，北京时间每周一 04:00）自动拉取 `ACL4SSR_Online_MultiCountry.ini`，删除全部国家分组，保留油管 / Netflix / Disney Plus / AI 平台 / GitHub 五个独立分类，重建 17 个固定分组；`🟩 手动选择 3` 仅作纯节点选择器，原指向 `🚀 节点选择` 的分流规则改投 `🐟 漏网之鱼`；上游失败时保留上一次成功版本，不需要本地电脑开机。
- **独立 KV 更容易隔离**：每个 Pages 站点建议使用独立 KV，管理数据互不影响；多站点可共用同一个 `personal-subapi` 转换后端。
- **自建节点规则**：名称以 `Web 1`、`Web 2` 开头的自建节点自动归为美国，方便地区筛选。

## 前置条件

1. **Cloudflare 账号**：Free 计划即可完成 Pages、Workers、KV、Cron 与 Service Binding 部署；个人/家庭少量使用不会超出免费限额。需要能使用 Workers、Pages、KV。
2. **自己的域名**：域名已接入 Cloudflare，NS 已指向 Cloudflare 并生效；准备把 Pages 站点绑定到根域名或子域名。
3. **Node.js 22.18+（含 npm）**：还原 Worker 可用 Node 20+，但构建 `ACL4SSR_Online_MultiCountry_Media_AI.ini` 的脚本需要 Node 22.18+（`--experimental-strip-types`）。
4. **GitHub 仓库访问**：仓库已公开，可直接读取 `https://github.com/woosphinx/proxytide`，或让 AI 读取该仓库 / 本地克隆副本。
5. **Cloudflare API Token**：按下一节创建并保存在本地文件中；手动部署也可以改用 `npx wrangler login`。

## 用 AI 自动部署（推荐）

### 1. 创建合格的 Cloudflare API Token

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → 右上角头像 → **My Profile** → **API Tokens** → **Create Token** → **Create Custom Token**。
2. 名称填写例如 `proxytide-ai-deploy`。
3. 添加以下权限：

| 范围 | 权限 | 用途 |
| --- | --- | --- |
| Account | Cloudflare Pages | **Edit**：创建 Pages 项目、部署、绑定自定义域名、管理环境变量 |
| Account | Workers Scripts | **Edit**：部署 `personal-subapi` |
| Account | Workers KV Storage | **Edit**：创建 KV、写入 VFS 和配置 |
| Account | Account Settings | **Read**：读取 Account ID（可选） |
| Zone | Zone | **Read**：确认域名已接入 Cloudflare 并处于生效状态 |
| Zone | DNS | **Edit**：AI 自动绑定自定义域名时创建/修改 DNS 记录 |

4. **Account Resources** 选择 `Include` → 你的 Cloudflare 账号。
5. **Zone Resources** 选择 `Include` → `Specific zone` → 你的目标域名（只授权这个域名）。
6. 点击 **Continue to summary** → **Create Token**，复制生成的 Token（只显示一次）。
7. 把 Token 保存到本地一个纯文本文件中，例如：
   - Windows：`C:\Personal\Cloudflare API Token\cloudflare-api-token.txt`
   - macOS / Linux：`~/.config/cloudflare/api-token.txt`

文件里只放 Token 本身，不要上传到 GitHub、网盘或聊天记录。Windows 可在 PowerShell 中限制文件权限：

```powershell
icacls "C:\Personal\Cloudflare API Token\cloudflare-api-token.txt" /inheritance:r /grant:r "$env:USERNAME:(R,W)"
```

同时记下你的 **Account ID**（Dashboard 域名概述页右下角，或 Cloudflare API `/accounts` 查询）。

### 2. 把下面这段话发给 AI

复制前把 `<...>` 替换成你自己的值。整段发给能执行本地终端命令、访问网络的 AI：

```text
我的 Cloudflare API Token 保存在本地电脑的 `<API_TOKEN_FILE_PATH>`（例如 `C:\Personal\Cloudflare API Token\cloudflare-api-token.txt`），文件里只有 Token 本身。请读取这个文件获取 Token，并只用它操作我的 Cloudflare 账户（Account ID：`<CLOUDFLARE_ACCOUNT_ID>`；如果留空，请通过 Cloudflare API 查询）。不要在回复、日志、代码仓库或任何临时文件中输出 Token。

我的域名是 `<YOUR_DOMAIN>`，已经接入 Cloudflare（NS 已生效）。请把 Pages 订阅站点绑定到 `<YOUR_PAGES_DOMAIN>`（例如 `sub.<YOUR_DOMAIN>`）。

请根据 GitHub 项目 `https://github.com/woosphinx/proxytide` 中的 README、`docs/DEPLOYMENT.md` 和 `docs/USAGE.md`，帮我完整部署一套专属于我自己的：
- 多节点、多订阅汇聚的 Cloudflare Pages 订阅站点（独立 KV、管理密码保护、自定义域名）；
- 自托管 Personal SubAPI 订阅转换工具（通过 Service Binding 内部调用，不暴露公网）；
- 每周自动构建的 YAML/INI 配置：以 ACL4SSR_Online_MultiCountry 为基础，删除国家/地区分组，保留油管、Netflix、Disney Plus、AI 平台和 GitHub 五个独立分类，使用三个带不同彩色图标的手动选择组（其中 `🟩 手动选择 3` 仅作纯节点选择器，原节点选择规则改投漏网之鱼），并让每个规则分类都包含这三个手动选择组；保留按默认地区和按机场独立地区筛选、机场节点名自动追加机场别名后缀等功能。

要求：
1. 所有 Cloudflare 资源创建、KV 初始化、KV 绑定、Service Binding、环境变量/Secrets 配置、部署、Cron 配置、自定义域名绑定和线上验证都由你直接操作完成，不要只给我教程。
2. `ADMIN_PASSWORD`、订阅 `TOKEN`、`SUBAPI_KEY` 由你随机生成并配置为 Cloudflare Secrets，不要把真实值写进代码仓库；最后告诉我保存位置。
3. 不要删除或改动我账户里已有的其他 Pages、Worker 或 KV 项目；新资源使用独立名称和独立 KV。
4. 部署完成后请实际验证：管理页密码登录、`/__diag` 显示 Service Binding 正常、订阅转换返回 Clash YAML/Sing-box/Base64、`/__regions` 可读取、每周 Cron 已配置且自定义配置已首次写入、绑定域名可以正常访问。
5. 最后用中文告诉我：站点管理地址、订阅地址（按客户端格式列出）、自定义域名生效状态、需要我自行保存的密码与 Token 信息（Token 本身不要回显）、以及后续如何添加订阅源和切换节点。
```

### 3. AI 部署验收清单

- 打开 Pages 管理地址能看到密码登录页，输入 `ADMIN_PASSWORD` 后能进入管理页。
- 管理页“检测”/`/__diag` 显示 `SUBAPI_SERVICE` 已绑定、`SUBCONFIG=config/ACL4SSR_Online_MultiCountry_Media_AI.ini`、`SUBAPI_KEY` 匹配。
- 拉取 `/sub?token=<TOKEN>&clash` 返回 HTTP 200 和包含 `proxies:`、`proxy-groups:` 的 YAML；`&b64` 返回 Base64 节点列表。
- Clash YAML 含 17 个固定分组：`🟥 手动选择 1`、`🟦 手动选择 2`、`🟩 手动选择 3`、油管、奈飞、Disney Plus、AI 平台、GitHub 等，不含国家分组。
- 在 `/__regions` 修改某个机场的别名和地区并保存，重新拉取订阅后该机场节点名以 ` - 别名` 结尾，自建节点不带后缀。
- Cloudflare Dashboard → Workers & Pages → `personal-subapi` → Triggers 中存在 Cron `0 20 * * SUN`，KV 中存在 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini`。

## 手动部署（摘要）

详细逐步说明、验证命令和排错见 [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)，日常管理使用见 [`docs/USAGE.md`](docs/USAGE.md)。

1. 还原 Pages Worker：`node .\scripts\restore-pages-worker.mjs`。
2. 创建 SubAPI KV 并填入 `personal-subapi/wrangler.jsonc`，运行 `node .\scripts\seed-subapi-vfs.mjs <KV_ID>`。
3. 生成并写入自定义配置：`node .\scripts\seed-multicountry-media-ai.mjs <KV_ID>`。
4. 设置 `SUBAPI_KEY`：`cd personal-subapi; npx wrangler secret put SUBAPI_KEY`，然后 `npx wrangler deploy --config wrangler.jsonc`。
5. 创建 Pages 项目和独立 KV，绑定 `KV`、Service Binding `SUBAPI_SERVICE -> personal-subapi`，设置 `TOKEN`、`ADMIN_PASSWORD`、`SUBAPI_KEY`、`SUBCONFIG=config/ACL4SSR_Online_MultiCountry_Media_AI.ini`。
6. 部署 Pages：`npx wrangler pages deploy pages --project-name <项目名> --branch main --commit-dirty=true`。
7. 绑定自定义域名并重新部署，登录管理页添加订阅源后即可使用。
8. 如个别订阅源在 Cloudflare 出口返回 403、451 或超时，按 [`docs/RELAY.md`](docs/RELAY.md) 部署 `vps-relay` 并配置 `RELAY_URL`、`RELAY_SECRET`，重新部署 Pages 后自动启用兜底中转。

## 当前默认配置

`config/ACL4SSR_Online_MultiCountry_Media_AI.ini` 以 `ACL4SSR_Online_MultiCountry.ini` 为基座：

- 删除全部按国家/地区划分的分组（香港、日本、美国、狮城等）。
- 固定 17 个分组：`🟥 手动选择 1`、`🟦 手动选择 2`、`🟩 手动选择 3`、`📹 油管视频`、`🎥 奈飞视频`、`🎥 Disney Plus`、`💬 Ai平台`、`🐙 GitHub`、`🌍 国外媒体`、`📲 电报信息`、`Ⓜ️ 微软服务`、`🍎 苹果服务`、`📢 谷歌FCM`、`🎯 全球直连`、`🛑 全球拦截`、`🍃 应用净化`、`🐟 漏网之鱼`。
- `🟥 手动选择 1`、`🟦 手动选择 2`、`🟩 手动选择 3` 均为 `select .*`，包含全部节点，三个图标颜色不同便于区分。
- `🟩 手动选择 3` 只作为纯节点选择器，不承载任何分流规则；上游原指向 `🚀 节点选择` 的 `ProxyLite.list` 规则改为指向 `🐟 漏网之鱼`。
- 每个规则分类分组都包含这三个手动选择组，可逐项手动指定节点。
- 油管 / 奈飞 / Disney Plus / AI 平台（AI.list + OpenAi.list）/ GitHub 五类规则优先于通用 `ProxyMedia` 规则匹配。
- Cloudflare Worker Cron `0 20 * * SUN`（UTC，北京时间每周一 04:00）自动拉取上游并重建配置；上游失败时保留上一次成功版本。

## 目录结构

```text
.
├─ README.md
├─ docs/
│  ├─ AI_DEPLOY.md           # 让 AI 自动部署的完整指南与复制话术
│  ├─ DEPLOYMENT.md          # 从零部署、绑定、配置同步、排错
│  ├─ RELAY.md               # 订阅源抓取失败时的 VPS + Cloudflare Tunnel 中转（含其他方式）
│  └─ USAGE.md               # 管理页、分组、客户端导入说明
├─ pages/_worker.js          # 由 scripts/restore-pages-worker.mjs 还原
├─ payloads/                 # Pages Worker / VFS 种子压缩包
├─ personal-subapi/          # 自托管转换后端 Worker 源码
├─ vps-relay/                # 可选中转程序、安装脚本与环境变量示例
└─ scripts/
   ├─ restore-pages-worker.mjs
   ├─ seed-subapi-vfs.mjs
   ├─ seed-multicountry-media-ai.mjs
   └─ deploy-pages.mjs
```

## 多站点部署

每个 Pages 项目建议使用独立 KV（共用 KV 会同步管理数据）。多站点可以共用同一个 `personal-subapi` 后端，每个 Pages 项目的 `SUBAPI_SERVICE` 指向该 Worker、`SUBAPI_KEY` 保持一致；`SUBCONFIG` 都设为 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini` 并重新部署。

如需 PassWall 专用站点，把该项目环境变量 `PASSWALL_MODE` 设为 `true`，它无论收到什么 UA 或参数都只返回通用 Base64 节点订阅。

## 致谢

- **特别致谢 [cmliu/CF-Workers-SUB](https://github.com/cmliu/CF-Workers-SUB)**：本项目的订阅汇聚、管理页与订阅转换流程借鉴了该项目的实现思路，并基于它提供的转换基础继续演进，特此感谢。
- 感谢 [ACL4SSR/ACL4SSR](https://github.com/ACL4SSR/ACL4SSR) 提供的规则集与配置基座。
- 感谢 `@jat/subconverter-wasm` 提供的 Cloudflare Workers WASM 订阅转换实现，以及 [tindy2013/subconverter](https://github.com/tindy2013/subconverter) 等上游开源项目。
- 感谢所有为本项目所依赖的开源项目作出贡献的开发者。

## 部署来源与安全注意

- **不要绑定公开上游仓库自动部署**：Pages 项目若关联 `woosphinx/CF-Workers-SUB` 等公开仓库，其根目录 `_worker.js` 仍是旧版，Git 推送/自动构建会覆盖生产上的样式 C 管理页与 VPS 中转逻辑。只从本项目仓库的 `payloads/`（`scripts/restore-pages-worker.mjs` 会校验 SHA-256）或本地 `pages/` 目录部署；并关闭公开仓库的自动部署。
- **订阅令牌独立**：每个站点应使用各自独立的随机 `TOKEN`；多个站点共用短明文令牌会让一处泄露影响全部站点。修改 `TOKEN` 会使旧订阅链接失效，需同步更新客户端。
- **Worker 请求隔离与格式优先级**：订阅主数据、链接列表与中转配置都是请求级局部变量，并发请求不会互相串数据；显式 `&clash`、`&b64`、`&sb`、`&surge`、`&quanx`、`&loon` 优先于 User-Agent 判断，`PASSWALL_MODE=true` 仍在最后强制 Base64。
- **诊断完整性**：`/__diag` 会实际调用一次内部 SubAPI 转换并返回 `subapi:{ok,status,error}`；同时携带 `RELAY_URL`/`RELAY_SECRET` 走与真实订阅相同的直连→VPS 中转流程。订阅源全部失败时保留来源错误原因，不被地区筛选提示掩盖。

## 重要说明

- 管理登录密码、`TOKEN`、`SUBAPI_KEY`、Cloudflare API Token、订阅链接和节点凭据均不写入仓库，请只放在 Cloudflare Secrets 或本地安全位置。
- `personal-subapi` 使用的 `@jat/subconverter-wasm` 为 GPL-3.0-or-later，仓库内保留 `personal-subapi/LICENSE`。
- 每周自动构建失败不会覆盖 KV 中上一次成功的配置；页面地区筛选和机场别名保存在站点 KV，与转换后端 KV 分离。
- 页面地区选择优先使用 KV 中 `SOURCE_REGIONS.txt` 保存的机场独立别名与地区；未单独保存的机场跟随 `REGIONS.txt` 的默认地区。管理页节点统计仍按原始节点名计算。
- 更多内容见 [`docs/AI_DEPLOY.md`](docs/AI_DEPLOY.md)、[`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)、[`docs/USAGE.md`](docs/USAGE.md)。