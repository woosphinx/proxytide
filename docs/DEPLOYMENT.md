# 部署手册（按顺序）

本文档按“从零到可用”的顺序编写。即使不使用 AI，只要照着每一步执行命令或点击控制台，也能完成部署。

> 安全提醒：下文所有 `<...>` 都需要替换成你自己的值。不要把 Cloudflare API Token、`ADMIN_PASSWORD`、`TOKEN`、`SUBAPI_KEY` 写进代码仓库或发给他人。

---

## 0. 前置条件

需要准备：

1. 一个 Cloudflare 账号，能使用 Workers、Pages 和 KV。
2. Node.js 20 或更高版本（自带 npm）。
3. Windows PowerShell 或 macOS/Linux 终端（脚本使用 Node.js，已跨平台）。

确认 Node 和 npm：

```powershell
node -v
npm -v
```

登录 Cloudflare（推荐二选一）：

```powershell
# 方式 A：浏览器 OAuth 登录
npx --yes wrangler login
```

或者使用 API Token（不要在仓库目录创建包含 Token 的提交文件）：

```powershell
$env:CLOUDFLARE_API_TOKEN = "<你的 API Token>"
$env:CLOUDFLARE_ACCOUNT_ID = "<你的 Cloudflare Account ID>"
```

API Token 至少需要：Workers Scripts 编辑、Workers KV 存储编辑、Cloudflare Pages 编辑权限。

---

## 1. 获取代码并还原 Pages Worker

假设你已把私有仓库克隆或下载到本地，并进入仓库根目录：

```powershell
cd <仓库根目录>
```

`pages/_worker.js` 以压缩包形式放在 `payloads/pages-worker.js.gz.b64` 中，首次需要运行：

```powershell
node .\scripts\restore-pages-worker.mjs
```

成功会输出类似：

```text
OK: pages/_worker.js restored (117525 bytes, SHA256 51b9...)
```

也可以手动检查语法：

```powershell
node --check .\pages\_worker.js
```

注意：之后每次修改 `pages/_worker.js` 并部署，改的都是还原后的本地文件；如果需要把改动同步回压缩包，可在修改后重新生成 `payloads/pages-worker.js.gz.b64`，或者直接保留并提交明文 `pages/_worker.js`（仓库是私有的，可以直接提交明文）。

---

## 2. 部署 Personal SubAPI（转换后端）

### 2.1 安装依赖

```powershell
cd .\personal-subapi
npm install
```

### 2.2 创建 VFS KV

Personal SubAPI 使用一个独立 KV 来保存配置和规则文件：

```powershell
npx --yes wrangler kv namespace create SUBAPI_VFS
```

命令会返回一个 32 位十六进制的 `id`。打开 `personal-subapi/wrangler.jsonc`，把：

```jsonc
"id": "REPLACE_WITH_SUBAPI_KV_ID"
```

替换为刚创建的 `id`。保存。

### 2.3 写入默认 VFS 配置

回到仓库根目录执行：

```powershell
cd ..
node .\scripts\seed-subapi-vfs.mjs <你的_SUBAPI_VFS_KV_ID>
```

脚本会把 `payloads/vfs-seed.json.gz.b64` 解压并写入 KV，包含：

- `subconverter-data-v1/config/ACL4SSR_Online_MultiCountry.ini`
- `subconverter-data-v1/pref.yml`
- `subconverter-data-v1/snippets/` 下的分组、规则集、重命名等文件

`personal-subapi` 还带有每周 Cron Trigger（`0 20 * * SUN` UTC，即北京时间每周一 04:00），会自动拉取上游 `ACL4SSR_Online_Mini.ini`，在保留 Mini 精简结构的前提下，于 `ProxyMedia` 规则之前插入独立的 `📹 油管视频`、`🎥 奈飞视频`、`🎥 Disney Plus`、`💬 Ai平台`（AI.list + OpenAi.list）规则，并新增四个选择分组，然后写入 KV 的 `config/ACL4SSR_Online_Mini_Media_AI.ini`。一次拉取失败不会覆盖旧配置。

这些文件都不包含你的真实订阅或节点凭据。转换时引擎会按需从上游规则地址拉取远程 ruleset。

### 2.4 设置内部密钥 `SUBAPI_KEY`

生成一个足够长的随机密钥（至少 32 位）。例如用 PowerShell 生成：

```powershell
-join ((1..48) | ForEach-Object { [char](Get-Random -InputObject ([char[]](48..57 + 65..90 + 97..122))) })
```

进入 `personal-subapi` 设置 Secret：

```powershell
cd .\personal-subapi
npx --yes wrangler secret put SUBAPI_KEY
```

按提示粘贴刚才生成的密钥并回车。记下这个值，后面 Pages 也要填同一个。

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
- `workers_dev`：`false`（不暴露公网地址，只通过 Pages 的 Service Binding 访问）
- `triggers.crons`：`["0 20 * * SUN"]`（Cloudflare 星期字段 1=SUN、7=SAT，不能写 0）

部署命令成功后会显示版本 ID 和 `personal-subapi`。如果失败，优先检查 wrangler 登录状态和 KV ID 是否填对。

### 2.6 可选：本地验证 SubAPI

可用本地开发模式验证路由，但本地 KV 需要单独初始化，且生产环境主要通过 Pages 验证。因此也可以跳过本节，直接做第 3 步后在 Pages 的 `/__diag` 页面验证。

如果确实要本地启动：

```powershell
# 创建 personal-subapi/.dev.vars（不要提交进仓库）
"SUBAPI_KEY=<与生产一致的测试密钥>" | Set-Content .\personal-subapi\.dev.vars
cd .\personal-subapi
npx --yes wrangler dev --config wrangler.jsonc --port 8788 --ip 127.0.0.1
```

浏览器或 curl 访问 `http://127.0.0.1:8788/health`，应返回 `{"ok":true,...}`。验证完关闭进程，删除 `.dev.vars` 或确保它已被 `.gitignore` 忽略。

### 2.7 自定义配置：ACL4SSR Mini + 油管 / 奈飞 / Disney Plus / AI 平台

生产使用的自定义配置路径是 `config/ACL4SSR_Online_Mini_Media_AI.ini`，由 Worker 的 Cron Trigger 自动维护；部署完成后无需手动每周操作。

首次部署时，建议在部署 Worker 并写入默认 VFS 种子后立即生成一次，避免等到下一个周一 04:00：

```powershell
node .\scripts\seed-mini-media-ai.mjs <你的_SUBAPI_VFS_KV_ID>
# 本机 Node 无法直连 GitHub 时，先手工下载 ACL4SSR_Online_Mini.ini，再执行：
# node .\scripts\seed-mini-media-ai.mjs <你的_SUBAPI_VFS_KV_ID> --input=<本地上游 INI 路径>
```

该脚本需要 Node.js 22.18+，会自动拉取上游 Mini 配置、在 `ProxyMedia` 之前插入四条媒体/AI 分类（共五条规则）、新增四个选择分组并保留 Mini 原有简单分组，写入 `config/ACL4SSR_Online_Mini_Media_AI.ini`，同时维护 `config/@@dir` 目录元数据与构建记录。

---

## 3. 创建 Pages 项目与 KV

### 3.1 为每个站点创建 Pages KV

每个 Pages 站点需要保存 `LINK.txt`、`REGIONS.txt` 等管理数据。建议每个站点独立 KV；如果两个站点需要共享同一套配置，可以共用同一个 KV（共用后修改会互相影响）。

```powershell
npx --yes wrangler kv namespace create SUB_PAGES_KV_1
```

如需第二个站点，再创建：

```powershell
npx --yes wrangler kv namespace create SUB_PAGES_KV_2
```

记下每个 KV 的 `id` 和用途。

### 3.2 创建 Pages 项目

方式 A：命令行（推荐）

```powershell
npx --yes wrangler pages project create <项目名> --production-branch main
```

例如：

```powershell
npx --yes wrangler pages project create my-sub-site --production-branch main
```

方式 B：Cloudflare 控制台

1. 进入 Workers & Pages。
2. 点击 Create → Pages。
3. 选择 Direct Upload（不连接 Git）。
4. 填写项目名并创建。

---

## 4. 绑定 Pages 的 KV、Service Binding 和环境变量

进入 Cloudflare 控制台 → Workers & Pages → 你的 Pages 项目 → **Settings → Bindings**（不同版控制台可能在 Functions 或 Bindings 页签），逐项添加：

### 4.1 KV namespace binding

- Variable name：`KV`
- KV namespace：选择第 3.1 步创建的这个站点专属 KV

### 4.2 Service Binding

- Variable name：`SUBAPI_SERVICE`
- Service：`personal-subapi`
- Environment：`production`

### 4.3 环境变量 / Secrets

在 Environment variables（Production）中添加：

| 名称 | 值 | 说明 |
| --- | --- | --- |
| `TOKEN` | 自定义订阅令牌，例如 `sub` | 订阅链接里的访问令牌，不要用太简单的值 |
| `ADMIN_PASSWORD` | 自定义管理密码 | 建议设为 Secret / Encrypted；用于浏览器首次登录管理页 |
| `SUBAPI_KEY` | 与第 2.4 步相同的随机密钥 | 设为 Secret / Encrypted；Pages 调用 SubAPI 时鉴权用 |
| `SUBCONFIG` | `config/ACL4SSR_Online_Mini_Media_AI.ini` | Mini 精简基座 + 油管 / 奈飞 / Disney Plus / Ai平台 四个独立分类；也可回退为 `config/ACL4SSR_Online_MultiCountry.ini` |
| `SUBNAME` | 可选，订阅名称 | 例如 `MySub` |

注意：

- 不要配置旧的 `SUBAPI` 外部地址。只有你显式设置 `SUBAPI_FALLBACK=true` 才会走外部回退。
- 如果之前填过 `SUBAPI=https://SUBAPI.cmliussss.net`，请删掉该变量；否则它会干扰自托管 SubAPI 的排查判断。
- 修改绑定或环境变量后，通常需要重新部署一次 Pages 才会应用到线上。

---

## 5. 部署 Pages Worker

确保已执行过第 1 步的 `restore-pages-worker.mjs`，并且当前在仓库根目录：

```powershell
npx --yes wrangler pages deploy pages --project-name <项目名> --branch main --commit-dirty=true
```

也可以使用仓库自带脚本：

```powershell
node .\scripts\deploy-pages.mjs <项目名>
```

成功后会输出部署 URL，例如 `https://<项目名>.pages.dev`。

### 5.1 绑定自定义域名（可选）

在 Cloudflare Dashboard → Pages 项目 → Custom domains 中添加域名，并按提示完成 DNS 记录。HTTPS 证书会自动签发。

### 5.2 多站点部署

如果要部署多个站点：

1. 为每个站点分别创建 Pages 项目和 KV（或按需求共用指定 KV）。
2. 每个站点分别重复第 4、5 步，确保每个站点的 `KV`、`SUBAPI_SERVICE`、`TOKEN`、`ADMIN_PASSWORD`、`SUBAPI_KEY`、`SUBCONFIG` 都绑定好。
3. 多个 Pages 可以共用同一个 `personal-subapi` 后端；每个 Pages 的 `SUBAPI_KEY` 要与 SubAPI 的密钥一致。
4. 注意：共用 KV 的两个站点会共享 `LINK.txt` 和 `REGIONS.txt`。例如需要 `cfsub2` 与 `lyx` 配置同步时才可以共用，否则请各自建 KV。

---

## 6. 首次登录与初始化

1. 浏览器打开 `https://<你的域名>/`。
2. 首次访问会要求输入密码，填写你设置的 `ADMIN_PASSWORD`。
3. 登录后进入订阅管理页。
4. 在链接编辑框中填入：
   - 机场订阅链接（每个一行）
   - 自建节点分享链接（例如 `vless://...`、`hysteria2://...`，每个一行）
   - 也可以混用空格或换行分隔，保存后由 Worker 自动拆分。
5. 点击保存，然后点击“检测订阅源”：
   - 会逐个显示订阅源的格式、HTTP 状态、识别出的节点数或错误。
   - 如果有某个订阅源失败，可按提示检查链接、UA 或网络。
6. 打开“节点地区选择”（或访问 `/__regions`）：
   - 勾选需要的国家/地区并保存。
   - 规则：`Web 1`、`Web 2` 开头的节点统一归为美国。
7. 返回管理页复制订阅链接，选择客户端格式：
   - Clash：`https://<域名>/sub?token=<TOKEN>&clash`
   - 通用 Base64：`https://<域名>/sub?token=<TOKEN>&b64`
   - Sing-box：`https://<域名>/sub?token=<TOKEN>&sb`
   - Surge：`https://<域名>/sub?token=<TOKEN>&surge`
   - Quantumult X：`https://<域名>/sub?token=<TOKEN>&quanx`
   - Loon：`https://<域名>/sub?token=<TOKEN>&loon`

说明：管理页和订阅接口都受访问控制。普通浏览器只打开 `/` 和 `/<TOKEN>` 会进入密码页；订阅接口通过 `token` 参数访问。请把 `<TOKEN>` 和 `ADMIN_PASSWORD` 保存在安全位置。

---

## 7. 上线验证清单

按下面顺序检查：

1. **SubAPI 可用性**
   - 登录 Pages 管理页后打开/点击“诊断”（对应路径 `/__diag`）。
   - 应显示 Service Binding `SUBAPI_SERVICE` 已绑定，而不是回退外部 SUBAPI。
2. **订阅源抓取**
   - 点击“检测订阅源”，所有预期订阅源应返回节点数。
3. **转换输出**
   - 浏览器打开 `https://<域名>/sub?token=<TOKEN>&clash`，确认返回 YAML，不是 HTML 错误页，也不是“没有可用节点”。
4. **Clash 客户端加载**
   - 把 Clash 链接导入 Clash Verge 或 FlClash，更新订阅并查看节点。
   - 若有 Web2 Hysteria2 节点，查看其 YAML 是否生成：
     ```yaml
     ports: "34000-35000"
     ```
   - 若没有生效，检查节点名称是否以 `Web 2` 或 `Web2` 开头，以及类型是否为 `hysteria2`。
5. **地区选择**
   - 在地区选择器只勾选美国，刷新 Clash 订阅，确认仅保留美国节点（以及被规则归为美国的 Web1/Web2 节点）。
6. **密码保护**
   - 退出登录或使用无痕窗口打开 `https://<域名>/`，应要求输入 `ADMIN_PASSWORD`。
   - 所有管理页面（包括 `/__diag`、`/__regions`）未登录时都应被拦截到密码页面。

---

## 8. 后续更新

### 更新 Pages Worker

修改 `pages/_worker.js` 后，确认语法：

```powershell
node --check .\pages\_worker.js
```

然后重新部署：

```powershell
npx --yes wrangler pages deploy pages --project-name <项目名> --branch main --commit-dirty=true
```

### 更新 Personal SubAPI

修改 `personal-subapi/src/*.ts` 后，进入 `personal-subapi`：

```powershell
cd .\personal-subapi
npm install
npx --yes wrangler deploy --config wrangler.jsonc
```

如果 KV ID、环境变量没有变化，不需要重新创建 KV 或重新 seed。

### 更新 VFS 规则配置

修改种子内容并重新生成 `payloads/vfs-seed.json.gz.b64` 后重新执行：

```powershell
node .\scripts\seed-subapi-vfs.mjs <你的_SUBAPI_VFS_KV_ID>
```

### 自定义配置：ACL4SSR Mini + 四个分类自动构建

- 源文件：`personal-subapi/src/miniMediaAICore.ts`（纯构建逻辑）、`personal-subapi/src/miniMediaAI.ts`（拉取上游并写入 VFS）、`personal-subapi/src/index.ts`（`scheduled` 处理器）。
- 调度：`personal-subapi/wrangler.jsonc` 中 `triggers.crons = ["0 20 * * SUN"]`（UTC 周日 20:00 = 北京时间周一 04:00）。
- 行为：从 `https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Mini.ini` 拉取上游，删除已有的受管规则/分组行避免重复，在 `ProxyMedia.list` 之前插入 `📹 油管视频`（YouTube.list）、`🎥 奈飞视频`（Netflix.list）、`🎥 Disney Plus`（DisneyPlus.list）、`💬 Ai平台`（AI.list + OpenAi.list）五条规则，并在 `♻️ 自动选择` 分组之后新增四个选择分组（选项仅 `🚀 节点选择`、`♻️ 自动选择`、`DIRECT`）；写入 `config/ACL4SSR_Online_Mini_Media_AI.ini` 后更新 `subapi:config:mini-media-ai:v1` 元数据。
- 需要同时更新五个 Pages 项目的 `SUBCONFIG` 为 `config/ACL4SSR_Online_Mini_Media_AI.ini`，并重新部署 Pages 使变量生效。
- 上游返回非 200、内容过短或缺少关键分组时，构建失败且不覆盖 KV 中上一次成功版本。

### 修改 Web2 Hysteria2 端口跳跃范围

在 `pages/_worker.js` 中搜索 `hysteria2PortHoppingForNode`，把 `34000-35000` 改为新范围，重新部署 Pages 即可。

---

## 9. 常见问题与排错

### 9.1 页面一直要求输入密码，或登录后仍然跳回登录页

- 检查 Pages 的 `ADMIN_PASSWORD` 是否配置在 Production 环境。
- 检查 Pages 是否已重新部署使环境变量生效。
- 清除旧 Cookie 后重试；浏览器隐私模式可排除缓存影响。

### 9.2 订阅返回“没有可用节点”或 HTML 错误页

- 先看管理页“检测订阅源”结果，确认是订阅源抓取失败，还是转换失败。
- 检查 `SUBAPI_SERVICE` 是否绑定到 `personal-subapi`。
- 检查 Pages 的 `SUBAPI_KEY` 与 SubAPI 的 `SUBAPI_KEY` 是否一致。
- 检查 `SUBCONFIG` 是否填写为 `config/ACL4SSR_Online_Mini_Media_AI.ini`（或已确认存在的 `config/ACL4SSR_Online_MultiCountry.ini`）。
- 检查 SubAPI KV 是否已经执行过 seed 脚本，且 `wrangler.jsonc` 中的 KV ID 正确。
- 用 `/__diag` 查看详细错误信息，不要只看浏览器页面。

### 9.3 提示找不到配置或规则文件

- 重新执行 `node .\scripts\seed-subapi-vfs.mjs <你的_SUBAPI_VFS_KV_ID>`。
- 确认 seed 时用的 KV ID 与 `personal-subapi/wrangler.jsonc` 中一致。
- 确认 `ACL4SSR_Online_MultiCountry.ini` 或 `ACL4SSR_Online_Mini_Media_AI.ini` 在 KV 中存在（可在 Cloudflare Dashboard 的 KV 中按前缀 `subconverter-data-v1/config/` 查看；缺失时执行 `node .\scripts\seed-mini-media-ai.mjs <你的_SUBAPI_VFS_KV_ID>`）。

### 9.4 某个机场订阅抓取不到节点

- 该订阅可能限制了 User-Agent、来源 IP 或使用了转换器不支持的格式。
- 先在管理页逐个“检测订阅源”，确认该链接单独能否抓取。
- 尝试把该链接在 v2rayN 中导入，导出为单节点分享链接后再粘贴到管理页，作为该机场的替代来源。
- 若需要自动抓取，可在 `_worker.js` 中针对该域名增加 UA 或解析兼容逻辑，并重新部署。

### 9.5 Clash 导入后没有 `ports: "34000-35000"`

- 确认节点名称确实以 `Web 2` 或 `Web2` 开头（注意空格和连字符）。
- 确认节点类型是 `hysteria2`。
- 确认请求的是 `&clash` 输出，而不是 `&b64`。
- 如果节点本身已经有 `ports` 字段，规则会保留原值不覆盖；请检查源节点是否已有 `ports`。

### 9.6 `wrangler` 提示登录失败或无权限

```powershell
npx --yes wrangler whoami
```

- 若未登录：重新执行 `npx --yes wrangler login`。
- 若使用 API Token：确认 token 具备 Workers Scripts、Pages、KV 的编辑权限，并确认 `CLOUDFLARE_ACCOUNT_ID` 正确。

### 9.7 对 Cloudflare 资源权限的说明

- SubAPI 的 KV 与 Pages 的 KV 是分开的：SubAPI 使用自己的 `SUBAPI_VFS`，Pages 使用站点专属 `KV`。
- Pages 只能通过 Service Binding 访问 SubAPI；对外暴露的只是 Pages 域名。
- 不要把 Cloudflare API Token 保存到仓库文件；需要时用环境变量或 `wrangler login` 会话。
