# 部署手册（按顺序）

本文档按“从零到可用”的顺序编写。即使不使用 AI，照着每一步执行命令或点击控制台也能完成部署。想让 AI 读取本地 Token 自动执行，请看 [`AI_DEPLOY.md`](AI_DEPLOY.md)。

> 安全提醒：下文所有 `<...>` 都需要替换成你自己的值。不要把 Cloudflare API Token、`ADMIN_PASSWORD`、`TOKEN`、`SUBAPI_KEY` 写进代码仓库或发给他人。

---

## 0. 前置条件

1. Cloudflare 账号（Free 计划即可）：需要 Pages、Workers、KV；个人少量使用不会超出免费限额。
2. 自己的域名已接入 Cloudflare（NS 已指向 Cloudflare 且状态为 Active），用于绑定 Pages 自定义域名。
3. Node.js 22.18+（含 npm；还原 Worker 可用 Node 20+，但构建自定义配置需要 Node 22.18+）。
4. GitHub 仓库访问：仓库已公开，可直接克隆 `https://github.com/woosphinx/proxytide`。
5. Cloudflare 登录方式二选一：

```powershell
# 方式 A：浏览器 OAuth 登录
npx --yes wrangler login
```

或使用 API Token：

```powershell
$env:CLOUDFLARE_API_TOKEN = "<你的 API Token>"
$env:CLOUDFLARE_ACCOUNT_ID = "<你的 Cloudflare Account ID>"
```

API Token 权限：

| 范围 | 权限 | 用途 |
| --- | --- | --- |
| Account | Cloudflare Pages：Edit | 创建/部署 Pages、绑定域名、配置环境变量 |
| Account | Workers Scripts：Edit | 部署 Personal SubAPI Worker |
| Account | Workers KV Storage：Edit | 创建 KV 与写入配置 |
| Account | Account Settings：Read | 读取 Account ID（可选） |
| Zone | Zone：Read | 确认域名已接入 Cloudflare |
| Zone | DNS：Edit | 绑定 Pages 自定义域名（只授权目标域名所在 Zone） |

Token 具体创建步骤与本地保存方式见 [`AI_DEPLOY.md`](AI_DEPLOY.md) 第 2 节。

---

## 1. 获取代码并还原 Pages Worker

```powershell
cd <仓库根目录>
node .\scripts\restore-pages-worker.mjs
node --check .\pages\_worker.js
```

第一条命令会把 `payloads/` 下按顺序排列的 `pages-worker.js.gz.b64.partNN` 分片拼接，按 `payloads/pages-worker.js.sha256.json` 校验 SHA-256 和字节数后还原 `pages/_worker.js`。以后修改 `pages/_worker.js` 后重新部署即可；若同步回仓库，执行 `node .\scripts\pack-pages-worker.mjs` 重新生成分片并更新 SHA-256 清单。仓库中的 `pages/_worker.js` 是唯一明文源码，分片可由脚本追溯重建；部署前也可运行 `node --test tests/worker.test.mjs` 做回归检查。

> 升级安全修复版本前，请阅读 [安全修复、升级指南与兼容性说明](SECURITY_UPGRADE.zh-CN.md)。现有订阅地址、KV 数据及 Cloudflare Tunnel 配置无需修改。

---

## 2. 部署 Personal SubAPI（转换后端）

### 2.1 安装依赖

```powershell
cd .\personal-subapi
npm install
```

### 2.2 创建 VFS KV

```powershell
npx --yes wrangler kv namespace create SUBAPI_VFS
```

把返回的 32 位十六进制 `id` 填入 `personal-subapi/wrangler.jsonc` 的 `kv_namespaces[0].id`，替换 `REPLACE_WITH_SUBAPI_KV_ID`。

### 2.3 写入默认 VFS 配置

回到仓库根目录：

```powershell
cd ..
node .\scripts\seed-subapi-vfs.mjs <你的_SUBAPI_VFS_KV_ID>
```

脚本会解压 `payloads/vfs-seed.json.gz.b64` 并写入 KV，包含 `config/ACL4SSR_Online_MultiCountry.ini`、`pref.yml`、分组/规则集/重命名等文件，不包含你的订阅或节点凭据。

### 2.4 设置内部密钥 `SUBAPI_KEY`

生成一个至少 32 位的随机密钥（例如用 PowerShell）：

```powershell
-join ((1..48) | ForEach-Object { [char](Get-Random -InputObject ([char[]](48..57 + 65..90 + 97..122))) })
```

进入 `personal-subapi` 设置 Secret：

```powershell
cd .\personal-subapi
npx --yes wrangler secret put SUBAPI_KEY
```

记下这个值，后面 Pages 也要填同一个。

### 2.5 部署 SubAPI Worker

```powershell
npx --yes wrangler deploy --config wrangler.jsonc
```

关键配置检查（`wrangler.jsonc` 已写好）：

- Worker 名称：`personal-subapi`
- KV binding：`KV`
- `DEFAULT_CONFIG`：`config/ACL4SSR_Online_MultiCountry.ini`
- `ALLOW_REMOTE_CONFIG`：`false`
- `ALLOW_PUBLIC`：`false`
- `workers_dev`：`false`（不暴露公网，只通过 Pages 的 Service Binding 访问）
- `triggers.crons`：`["0 20 * * SUN"]`（UTC，周日 20:00 = 北京时间周一 04:00）

### 2.6 首次生成自定义配置

生产使用的自定义配置路径是 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini`，由 Worker Cron 每周自动维护；首次部署建议立即生成一次，不要等到下周一：

```powershell
cd ..
node .\scripts\seed-multicountry-media-ai.mjs <你的_SUBAPI_VFS_KV_ID>
# 本机无法直连 GitHub 时，先手工下载 ACL4SSR_Online_MultiCountry.ini，再执行：
# node .\scripts\seed-multicountry-media-ai.mjs <你的_SUBAPI_VFS_KV_ID> --input=<本地上游 INI 路径>
```

该脚本会拉取上游 `ACL4SSR_Online_MultiCountry.ini`，删除全部国家分组、旧自动选择分组与旧手动切换分组，按固定 17 组重建，写入 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini` 并维护 `config/@@dir` 元数据。

配置规则：

- 基座：`ACL4SSR_Online_MultiCountry.ini`，删除所有按国家/地区划分的分组。
- 固定 17 个分组：`🟥 手动选择 1`、`🟦 手动选择 2`、`🟩 手动选择 3`、`📹 油管视频`、`🎥 奈飞视频`、`🎥 Disney Plus`、`💬 Ai平台`、`🐙 GitHub`、`🌍 国外媒体`、`📲 电报信息`、`Ⓜ️ 微软服务`、`🍎 苹果服务`、`📢 谷歌FCM`、`🎯 全球直连`、`🛑 全球拦截`、`🍃 应用净化`、`🐟 漏网之鱼`。
- `🟥 手动选择 1`、`🟦 手动选择 2`、`🟩 手动选择 3` 均为 `select .*`，包含全部节点，彩色图标用于区分。
- `🟩 手动选择 3` 只作为纯节点选择器，不承载任何分流规则；上游原指向 `🚀 节点选择` 的 `ProxyLite.list` 规则改为指向 `🐟 漏网之鱼`。
- 每个规则分类分组都包含这三个手动选择组。
- 油管 / 奈飞 / Disney Plus / Ai平台（AI.list + OpenAi.list）/ GitHub（Github.list）规则优先于 `ProxyMedia`。
- 上游失败或内容缺少关键分组时保留上一次成功版本。

---

## 3. 创建 Pages 项目与 KV

### 3.1 创建站点 KV

每个 Pages 站点建议使用独立 KV，保存 `LINK.txt`、`REGIONS.txt`、`SOURCE_REGIONS.txt` 等管理数据（默认地区在 `REGIONS.txt`，按机场独立的别名和地区在 `SOURCE_REGIONS.txt`）。共用 KV 会让多个站点同步修改，除非确实需要同步，否则不要共用。

```powershell
npx --yes wrangler kv namespace create SUB_PAGES_KV
```

记下返回的 KV ID。

### 3.2 创建 Pages 项目

在 Cloudflare 控制台创建 Direct Upload 类型的 Pages 项目，或执行：

```powershell
npx --yes wrangler pages project create <项目名> --production-branch main
```

---

## 4. 绑定资源与环境变量

在 Cloudflare Dashboard → Workers & Pages → 你的 Pages 项目 → Settings：

1. **Bindings → KV namespace**：变量名 `KV`，选择 3.1 创建的站点 KV。
2. **Bindings → Service binding**：变量名 `SUBAPI_SERVICE`，服务选择 `personal-subapi`，环境 `production`。
3. **Variables and Secrets**（Production，必要时同步 Preview）：
   - `TOKEN`：订阅访问令牌；每个站点应使用各自独立的随机令牌，不要使用 `sub` 之类的短明文或在多个站点复用
   - `ADMIN_PASSWORD`：管理页登录密码（Secret）
   - `SUBAPI_KEY`：与 `personal-subapi` 的 `SUBAPI_KEY` 相同的 Secret
   - `SUBCONFIG`：`config/ACL4SSR_Online_MultiCountry_Media_AI.ini`
   - `PASSWALL_MODE`：仅 PassWall 专用站点设置为 `true`（可选）；开启后无论 UA 或参数都只输出通用 Base64 节点订阅
   - 不要配置旧的 `SUBAPI` 变量（只有显式设置 `SUBAPI_FALLBACK=true` 才会回退外部后端）

> 用 Cloudflare API 更新 Pages 环境变量时，若项目里已有 `ADMIN_PASSWORD`、`SUBAPI_KEY` 等 Secret，需要完整回填已有 Secret 值，避免被清空；更新后重新部署 Pages 才会生效。

---

## 5. 部署 Pages 并绑定自定义域名

```powershell
npx --yes wrangler pages deploy pages --project-name <项目名> --branch main --commit-dirty=true
```

如果绑定或环境变量刚更新过，重新执行一次部署使其生效。

> **部署来源注意**：不要把 Pages 项目的 Git 自动部署指向公开上游仓库（例如 `woosphinx/proxytide`），其根目录 `_worker.js` 是旧版，推送或自动构建会覆盖生产上的样式 C 管理页与 VPS 中转代码。请只使用本项目仓库的 `payloads/`（经 `scripts/restore-pages-worker.mjs` 还原并校验 SHA-256）或本地 `pages/` 目录通过 `wrangler pages deploy` 部署；如 Pages 项目仍残留指向公开仓库的 Git 关联，应在项目 Settings → Builds & deployments 关闭自动部署，必要时解绑 Git 仓库。

在 Pages 项目 → Custom domains 添加你的域名（如 `sub.example.com`），按提示完成 DNS 记录。域名已接入 Cloudflare 同账号时通常会自动创建记录；否则在 DNS 中添加 Pages 提示的 CNAME，等待 HTTPS 证书签发。

### 5.1 多站点部署

1. 每个站点分别创建 Pages 项目和独立的 KV。
2. 每个站点重复第 3–5 步，绑定自己的 `KV`、共享的 `SUBAPI_SERVICE -> personal-subapi`，以及 `TOKEN`、`ADMIN_PASSWORD`、`SUBAPI_KEY`、`SUBCONFIG`。
3. 多个 Pages 可以共用同一个 `personal-subapi` 后端，每个 Pages 的 `SUBAPI_KEY` 必须与 SubAPI 一致。
4. PassWall 专用站点额外设置 `PASSWALL_MODE=true`。

---

## 6. 首次登录与初始化

1. 浏览器打开 `https://<你的域名>/`。
2. 输入 `ADMIN_PASSWORD` 登录。
3. 在链接编辑框中填写机场订阅链接和（或）自建单节点分享链接，每行一个，保存。
4. 点击“检测订阅源”，逐个确认识别格式、HTTP 状态、节点数；失败源按提示检查链接或 UA。
5. 打开“默认节点地区选择”（或 `/__regions`）：
   - 勾选默认保留的国家/地区并保存到 `REGIONS.txt`；未单独设置的机场跟随默认地区。
   - 在“各机场独立地区选择”中，系统按订阅域名中间段自动识别机场（`sub.example.com` → `example.com`，默认别名 `example`）；可修改别名、勾选该机场保留的地区并点击“确定保存”，一起写入 `SOURCE_REGIONS.txt`。
   - 机场订阅源节点输出名会自动追加 ` - 别名`（例如 `香港 01 - example`），保存新别名后立即生效；零散自建单节点不追加后缀；地区筛选按原始节点名判断。
   - 点击“恢复跟随默认”会清除该机场独立设置，别名恢复为默认别名。
6. 返回管理页复制订阅链接：
   - Clash：`https://<域名>/sub?token=<TOKEN>&clash`
   - Base64 / 通用 / PassWall：`https://<域名>/sub?token=<TOKEN>&b64`
   - Sing-box：`https://<域名>/sub?token=<TOKEN>&sb`
   - Surge / Quantumult X / Loon：`&surge`、`&quanx`、`&loon`

---

## 7. 上线验证清单

1. **SubAPI 可用性**：登录管理页打开 `/__diag`，应显示 `SUBAPI_SERVICE` 已绑定、`SUBAPI_KEY` 匹配、`SUBCONFIG` 正确，且 `subapi.ok=true`（Worker 会实际调用一次内部转换验证）；管理页“检测”中应出现“内部 SubAPI 转换正常”。
2. **订阅源抓取**：管理页“检测订阅源”全部预期来源返回节点数；配置了 `RELAY_URL`/`RELAY_SECRET` 的站点在 `/__diag` 中应显示 `relayConfigured=true`，被 Cloudflare 出口拒绝的来源应显示 `via: "relay"` 且节点正常。来源全部 403/失败时，订阅接口会同时保留订阅源错误原因，不会只误报“所选地区没有可用节点”。
3. **转换输出**：
   - `https://<域名>/sub?token=<TOKEN>&clash` 返回 200，包含 `proxies:` 与 `proxy-groups:`，不是 HTML 错误页。
   - `https://<域名>/sub?token=<TOKEN>&b64` 返回 Base64，解码后是节点分享链接。
   - `https://<域名>/sub?token=<TOKEN>&sb` 返回 Sing-box JSON。
   - 显式格式参数优先于 User-Agent：浏览器 UA 加 `&clash` 返回 Clash YAML，Clash UA 加 `&b64` 返回 Base64；`PASSWALL_MODE=true` 的站点仍始终强制 Base64。
   - 字符串 `LINKSUB` 中的额外订阅源无论站点是否绑定 KV 都会生效；`LINK`（KV 未配置或为空时）作为兼容回退保留。
4. **Clash 配置检查**：17 个固定分组存在；三个彩色手动选择组为 `select .*` 且包含全部节点，其中 `🟩 手动选择 3` 不承载任何分流规则；原 `ProxyLite.list` 指向 `🐟 漏网之鱼`；包含 `🐙 GitHub` 独立规则；不含国家分组；每个规则分类分组都包含三个手动选择组。可用 Clash Verge / Mihomo 校验 YAML。
5. **地区与别名**：
   - 只勾选美国保存后，未单独设置的来源只保留美国节点。
   - 给某机场单独选择香港并填写别名，保存后刷新订阅：该机场仅保留香港节点，节点名以 ` - 别名` 结尾，自建节点不带后缀；`/__regions` 显示自定义设置。
   - 点击“恢复跟随默认”后恢复默认地区和默认别名后缀。
6. **PassWall 模式**：设置 `PASSWALL_MODE=true` 的站点，即使带 Clash UA 或 `&clash` 也返回 Base64 节点列表，不返回含 `proxies:` 的 YAML。
7. **密码保护**：无痕窗口打开 `https://<域名>/`、`/__diag`、`/__regions` 都要求先登录。
8. **自动构建**：KV 中存在 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini`，`personal-subapi` 的 Triggers 中有 Cron `0 20 * * SUN`。

---

## 8. 后续更新

### 更新 Pages Worker

```powershell
node .\scripts\restore-pages-worker.mjs
node --check .\pages\_worker.js
node --test .\tests\worker.test.mjs
npx --yes wrangler pages deploy pages --project-name <项目名> --branch main --commit-dirty=true
```

### 更新 Personal SubAPI

```powershell
cd .\personal-subapi
npm ci
npm test
npx --yes wrangler deploy --config wrangler.jsonc
```

KV ID 和环境变量未变化时不需要重新创建 KV 或重新 seed。

### 更新可选中转 Relay

```powershell
python3 -m unittest discover -s vps-relay -p 'test_*.py'
```

替换 VPS 上的 `relay.py` 后重启服务即可；现有 Cloudflare Tunnel、`/health`、`/fetch` 和 `relay.env` 配置保持兼容，无需开放公网端口。新 Relay 同时接受旧版 v1 签名与新版 v2 nonce 签名。

### 更新 VFS 规则配置

```powershell
node .\scripts\seed-subapi-vfs.mjs <你的_SUBAPI_VFS_KV_ID>
```

### 自定义配置自动构建

- 源文件：`personal-subapi/src/multiCountryMediaAICore.ts`（纯构建逻辑）、`personal-subapi/src/multiCountryMediaAI.ts`（拉取上游并写入 VFS）、`personal-subapi/src/index.ts`（`scheduled` 处理器）。
- 调度：`wrangler.jsonc` 中 `triggers.crons = ["0 20 * * SUN"]`（UTC 周日 20:00 = 北京时间周一 04:00）。
- 行为：从 `https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_MultiCountry.ini` 拉取上游，删除国家分组、旧自动选择/手动切换和受管规则，插入五个独立分类（含 GitHub），原指向 `🚀 节点选择` 的规则改投 `🐟 漏网之鱼`，重建固定 17 组，写入 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini`。
- 上游失败不覆盖上一次成功版本；所有使用该配置的 Pages 项目都要把 `SUBCONFIG` 指向它并重新部署。

---

## 9. 常见问题与排错

### 9.1 页面一直要求输入密码，或登录后仍跳回登录页

- 检查 Pages 的 `ADMIN_PASSWORD` 是否配置在 Production 环境。
- 重新部署 Pages 使环境变量生效。
- 清除旧 Cookie 或使用无痕窗口重试。

### 9.2 订阅返回“没有可用节点”或 HTML 错误页

- 先看管理页“检测订阅源”结果，确认是源抓取失败还是转换失败。
- 检查 `SUBAPI_SERVICE` 是否绑定到 `personal-subapi`。
- 检查 Pages 的 `SUBAPI_KEY` 与 SubAPI 的 `SUBAPI_KEY` 是否一致。
- 检查 `SUBCONFIG` 是否为 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini`。
- 检查 SubAPI KV 是否执行过 seed 脚本，`personal-subapi/wrangler.jsonc` 的 KV ID 是否正确。
- 用 `/__diag` 查看详细错误信息。

### 9.3 提示找不到配置或规则文件

- 重新执行 `node .\scripts\seed-subapi-vfs.mjs <KV_ID>`。
- 确认 seed 的 KV ID 与 `wrangler.jsonc` 一致。
- 执行 `node .\scripts\seed-multicountry-media-ai.mjs <KV_ID>` 重新生成自定义配置。
- 在 Cloudflare Dashboard 的 KV 中查看前缀 `subconverter-data-v1/config/` 是否存在对应文件。

### 9.4 某个机场订阅抓取不到节点

- 该订阅可能限制了 User-Agent、来源 IP 或格式不受支持。
- 先在管理页单独“检测订阅源”，再尝试用 v2rayN 导入后导出单节点分享链接作为替代来源。
- 若同一个链接在本地 Clash Verge / v2rayN 正常、但 Pages 抓取返回 `HTTP 403` / `451` / 超时，通常是机场拦截了 Cloudflare 出口 IP/ASN。按 [`RELAY.md`](RELAY.md) 部署自己的 `vps-relay` 并用 Cloudflare Tunnel 暴露，再给 Pages 设置 `RELAY_URL`、`RELAY_SECRET` 并重新部署，Worker 会在直连失败后自动走中转。
- 如需针对某个源做特殊 UA 或解析兼容，也可在还原后的 `pages/_worker.js` 中增加逻辑并重新生成 `payloads/` 分片后部署。

### 9.5 `wrangler` 提示登录失败或无权限

- 确认 `CLOUDFLARE_API_TOKEN` 已设置且未过期。
- 检查 Token 是否包含 Pages、Workers Scripts、Workers KV Storage 的编辑权限，以及目标域名所在 Zone 的 DNS/Zone 权限。
- 使用 `npx wrangler whoami` 检查当前登录账号和 Account ID。

### 9.6 自定义域名打不开或证书一直待验证

- 确认域名 NS 已指向 Cloudflare，Zone 状态为 Active。
- 确认 Pages Custom domains 中已添加该域名，且 DNS 记录指向 Pages 目标。
- 等待几分钟到几十分钟让证书签发；仍失败时删除后重新绑定自定义域名。