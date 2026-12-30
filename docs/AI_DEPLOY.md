# 让 AI 自动部署指南

这份文档给“让 AI 读取本地 Cloudflare API Token，然后自动完成部署”的场景使用。本仓库已公开，执行部署的 AI 可以直接读取 `https://github.com/woosphinx/proxytide`；如果运行环境无法访问 GitHub，也可以先在本地克隆仓库并把路径告诉 AI。

## 1. 部署前准备

1. **Cloudflare 账号**（Free 计划即可）：需要开通 Pages、Workers、KV。个人或家庭少量使用不会超出免费额度。
2. **自己的域名并已接入 Cloudflare**：
   - 域名的 NS 已指向 Cloudflare，Dashboard 中显示为 Active；
   - 准备一个用于 Pages 的域名或子域名，例如 `sub.example.com`；
   - 该域名所在的 Zone 要授权给本次使用的 API Token。
3. **本地电脑**：
   - 安装 Node.js 22.18 或更高版本（含 npm）；
   - 安装 Git；
   - AI 能执行终端命令、访问网络，并能读取你指定的本地 Token 文件。
4. **Cloudflare API Token**：按下一节创建，并保存成只包含 Token 的本地文本文件。
5. **仓库访问权限**：本仓库为公开仓库 `https://github.com/woosphinx/proxytide`，AI 可以直接访问；如果执行环境无法访问 GitHub，请先在本机执行 `git clone`，并把本地仓库路径告诉 AI。

## 2. 创建合格的 Cloudflare API Token

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)。
2. 点击右上角头像 → **My Profile** → **API Tokens** → **Create Token** → **Create Custom Token**。
3. Token 名称填 `proxytide-ai-deploy`。
4. 在 **Permissions** 中添加：

| 范围 | 权限 | 说明 |
| --- | --- | --- |
| Account | Cloudflare Pages | **Edit**：创建 Pages 项目、上传部署、自定义域名、环境变量 |
| Account | Workers Scripts | **Edit**：部署 `personal-subapi` Worker 与 Cron |
| Account | Workers KV Storage | **Edit**：创建 KV、写入 VFS 种子、写入构建后的配置 |
| Account | Account Settings | **Read**：读取 Account ID（可选） |
| Zone | Zone | **Read**：确认域名已接入 Cloudflare |
| Zone | DNS | **Edit**：绑定 Pages 自定义域名时创建或修改 DNS 记录 |

5. **Account Resources** 选择 `Include` → 你的账号。
6. **Zone Resources** 选择 `Include` → `Specific zone` → 你要使用的域名（只授权这个 Zone，不要给全部 Zone）。
7. 点击 **Continue to summary** → **Create Token**，复制只显示一次的 Token。
8. 把 Token 保存到本地文件，例如：
   - Windows：`C:\Personal\Cloudflare API Token\cloudflare-api-token.txt`
   - macOS / Linux：`~/.config/cloudflare/api-token.txt`
9. 文件内容只放 Token 本身，不要放到 GitHub、云盘、聊天记录或项目目录中。

Windows 限制文件权限示例（PowerShell）：

```powershell
icacls "C:\Personal\Cloudflare API Token\cloudflare-api-token.txt" /inheritance:r /grant:r "$env:USERNAME:(R,W)"
```

macOS / Linux 限制文件权限示例：

```bash
chmod 600 ~/.config/cloudflare/api-token.txt
```

**Account ID 在哪里看**：Cloudflare Dashboard 右侧栏可以看到 Account ID；也可以让 AI 使用 Token 调用 `GET https://api.cloudflare.com/client/v4/accounts` 获取。`Zone ID` 可通过 `GET https://api.cloudflare.com/client/v4/zones?name=<你的域名>` 获取。

> 如果 Token 权限不足，常见报错是 `Authentication error`、`Permission denied` 或 `Invalid list options`。按上表补齐权限并重新创建 Token；Token 重新创建后旧值会失效，记得更新本地文件。

## 3. 发给 AI 的部署指令

把下面代码块里的整段内容复制给 AI，并把 `<...>` 换成你的真实信息：

```text
我的 Cloudflare API Token 保存在本地电脑的 `<API_TOKEN_FILE_PATH>`（例如 `C:\Personal\Cloudflare API Token\cloudflare-api-token.txt`），文件里只有 Token 本身。请读取这个文件获取 Token，并只用它操作我的 Cloudflare 账户（Account ID：`<CLOUDFLARE_ACCOUNT_ID>`；如果留空，请通过 Cloudflare API 查询）。不要在回复、日志、代码仓库或任何临时文件中输出 Token。

我的域名是 `<YOUR_DOMAIN>`，已经接入 Cloudflare（NS 已生效）。请把 Pages 订阅站点绑定到 `<YOUR_PAGES_DOMAIN>`（例如 `sub.<YOUR_DOMAIN>`）。

请根据 GitHub 项目 `https://github.com/woosphinx/proxytide` 中的 README、`docs/DEPLOYMENT.md` 和 `docs/USAGE.zh-CN.md`，帮我完整部署一套专属于我自己的：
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

## 4. AI 执行时应遵循的部署要点

以下内容来自仓库内脚本和 Worker 的实际行为，AI 可以据此自查：

1. **代码与脚本**
   - 使用公开仓库 `https://github.com/woosphinx/proxytide`（分支 `main`）。
   - 首次先运行 `node .\scripts\restore-pages-worker.mjs` 校验并还原 `pages/_worker.js`。
   - `personal-subapi/wrangler.jsonc` 中的 KV ID 默认是占位符 `REPLACE_WITH_SUBAPI_KV_ID`，必须替换为新建 KV 的真实 ID。
2. **Cloudflare 资源**
   - Personal SubAPI：名称 `personal-subapi`，独立 KV `SUBAPI_VFS`，`SUBAPI_KEY` 随机生成；`workers_dev=false`、`ALLOW_PUBLIC=false`、`ALLOW_REMOTE_CONFIG=false`；Cron `0 20 * * SUN`（UTC，即北京时间每周一 04:00）。
   - Pages 站点：独立 Pages 项目 + 独立 KV（绑定名 `KV`）；Service Binding 变量名 `SUBAPI_SERVICE` 指向 `personal-subapi`；环境变量 `TOKEN`、`ADMIN_PASSWORD`、`SUBAPI_KEY`（Secret）、`SUBCONFIG=config/ACL4SSR_Online_MultiCountry_Media_AI.ini`；不要设置旧的 `SUBAPI` 变量。
3. **SubAPI 初始化**
   - 部署 Worker 前执行 `node .\scripts\seed-subapi-vfs.mjs <SUBAPI_KV_ID>` 写入 VFS 种子。
   - 部署 Worker 后立即执行 `node .\scripts\seed-multicountry-media-ai.mjs <SUBAPI_KV_ID>` 首次生成 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini`，避免等到下周一。
   - 若本机无法访问 GitHub 上游，先下载 `ACL4SSR_Online_MultiCountry.ini` 到本地，再用 `--input=<本地文件路径>` 参数运行脚本。
4. **Pages 部署注意**
   - Pages 项目创建后，环境变量和绑定若未生效，需要重新执行一次 `wrangler pages deploy pages --project-name <项目名> --branch main --commit-dirty=true`。
   - 通过 Cloudflare API 更新 Pages 环境变量时，不要把已有 Secret 覆盖为空；如果需要回填 `ADMIN_PASSWORD`、`SUBAPI_KEY`，保留完整的环境变量对象。
   - 自定义域名绑定后等待 DNS 与证书生效，再验证 HTTPS 访问。
5. **验证项**
   - 管理页 `https://<YOUR_PAGES_DOMAIN>/` 跳转密码登录，输入 `ADMIN_PASSWORD` 后可进入。
   - 登录后 `/__diag` 显示 Service Binding 已绑定、SubAPI 可达、密钥匹配、配置文件名正确。
   - `https://<YOUR_PAGES_DOMAIN>/sub?token=<TOKEN>&clash` 返回 200 且包含 `proxies:` 与 `proxy-groups:`；用 Mihomo / Clash 校验 YAML 语法。
   - `https://<YOUR_PAGES_DOMAIN>/sub?token=<TOKEN>&b64` 返回可解码的 Base64 节点列表。
   - Clash YAML 有 17 个固定分组、三个彩色手动选择组（`🟩 手动选择 3` 仅作纯节点选择器）、油管 / 奈飞 / Disney Plus / AI 平台 / GitHub 独立分类，不含国家分组。
   - `/__regions` 能返回全局和机场卡片；保存机场别名后，该机场节点名以 ` - 别名` 结尾，自建节点不带后缀。
   - Cloudflare KV 中存在 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini`，Worker Triggers 中存在 Cron `0 20 * * SUN`。

## 5. 常见问题

- **API Token 无法操作 DNS 或自定义域名**：Token 需要补充 `Zone / Zone / Read` 和 `Zone / DNS / Edit`，并把目标域名所在 Zone 加入 Zone Resources。
- **`/accounts` 查不到账号**：确认 Account Resources 包含你的账号，或直接向 AI 提供 Dashboard 中的 Account ID。
- **域名绑定后打不开**：确认域名 NS 已指向 Cloudflare，Zone 状态为 Active；Pages 自定义域名的 DNS 记录指向 Pages 提供的目标；等待证书签发。
- **订阅返回 502 或“没有可用节点”**：先在 `/__diag` 检查 `SUBAPI_SERVICE`、`SUBAPI_KEY`、`SUBCONFIG` 和 KV 是否已 seed。
- **首次配置没生成**：执行 `seed-multicountry-media-ai.mjs <SUBAPI_KV_ID>` 立即生成一次，后续由每周 Cron 自动重建。
- **Node 版本报错**：构建脚本需要 Node.js 22.18+；升级后重新执行。

## 6. 安全提醒

- 不要在聊天中发送 Cloudflare API Token；只告诉 AI 本地文件路径。
- 仓库里不提交任何真实 Token、密码、订阅地址或节点凭据。
- 部署完成后可以按需轮换 `ADMIN_PASSWORD`、`TOKEN` 和 `SUBAPI_KEY`，更新后重新部署 Pages 使环境变量生效。
## 7. 可选：订阅抓取失败时的 VPS 中转

希望让 AI 完成 VPS 安装、Tunnel 配置和现有站点的中转绑定？请直接阅读 [VPS 中转 AI 自动部署指南](RELAY_AI_DEPLOY.zh-CN.md)（[English](RELAY_AI_DEPLOY.md)）。

如果部署后发现某个机场订阅在本地 Clash Verge / v2rayN 正常，但 Pages 抓取返回 `HTTP 403`、`451` 或超时，说明该机场拒绝了 Cloudflare 出口。可以按 [`RELAY.md`](RELAY.md) 在用户自己的 VPS（或家里常设设备）部署 `vps-relay`，通过 Cloudflare Tunnel 暴露成独立子域名，再给 Pages 项目配置 `RELAY_URL` 和 `RELAY_SECRET` 并重新部署。不要使用公共反代、公共订阅转换站或在线抓取服务，也不要把真实订阅链接、密钥写入仓库或回复。