# 部署步骤

## 1. 准备

- Node.js 22.18+、PowerShell 7 或 Windows PowerShell 5.1。
- Cloudflare 账号（免费账号即可）。
- 安装 Wrangler：在项目目录执行 `npx --yes wrangler --version`。
- 登录：`npx wrangler login`，或设置 `CLOUDFLARE_API_TOKEN` 与 `CLOUDFLARE_ACCOUNT_ID`。

## 2. 部署 Personal SubAPI Worker

1. 还原 Pages Worker：
   ```powershell
   node .\scripts\restore-pages-worker.mjs
   ```
2. 创建 KV：
   ```powershell
   npx wrangler kv namespace create SUBAPI_VFS
   ```
   把返回的 ID 填入 `personal-subapi/wrangler.jsonc` 的 `kv_namespaces[0].id`。
3. 写入默认 VFS 种子：
   ```powershell
   node .\scripts\seed-subapi-vfs.mjs <你的_SUBAPI_VFS_KV_ID>
   ```
4. 首次生成并写入自定义配置：
   ```powershell
   node .\scripts\seed-multicountry-media-ai.mjs <你的_SUBAPI_VFS_KV_ID>
   ```
   本机拉不到 GitHub 时，先手工下载上游 `ACL4SSR_Online_MultiCountry.ini`，再执行：
   ```powershell
   node .\scripts\seed-multicountry-media-ai.mjs <你的_SUBAPI_VFS_KV_ID> --input=<本地上游 INI 路径>
   ```
   脚本会运行 `personal-subapi` 内的构建器，合并 YouTube / Netflix / DisneyPlus / AI（AI + OpenAi）五条规则，删除国家分组和旧 `自动选择`，生成固定 16 个分组，然后写入 KV 的 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini`、`config/@@dir` 与元数据 `subapi:config:multicountry-media-ai:v1`。
5. 设置内部密钥与部署：
   ```powershell
   cd .\personal-subapi
   npx wrangler secret put SUBAPI_KEY
   npx wrangler deploy --config wrangler.jsonc
   ```
   记住 Worker 名 `personal-subapi`。
6. 自定义配置的定时重建由 `personal-subapi/wrangler.jsonc` 中的 `triggers.crons = ["0 20 * * SUN"]` 驱动（UTC 周日 20:00，即北京时间周一 04:00）；`src/multiCountryMediaAI.ts` 拉取上游，失败时不覆盖 KV 中上一次成功版本。

## 3. 创建 Pages 项目

每个站点建议独立 KV（共用 KV 会同步管理数据）。

```powershell
npx wrangler pages project create <项目名> --production-branch main
```

在 Cloudflare Pages 项目 → Settings 绑定：

| 类型 | 变量名 | 值/说明 |
| --- | --- | --- |
| KV namespace | `KV` | 该站点的 Pages KV |
| Service binding | `SUBAPI_SERVICE` | `personal-subapi`，environment `production` |
| Secret | `ADMIN_PASSWORD` | 管理页登录密码 |
| Secret | `SUBAPI_KEY` | 与 Worker 的 `SUBAPI_KEY` 一致 |
| Plain | `TOKEN` | 订阅访问令牌，例如 `sub` |
| Plain | `SUBCONFIG` | `config/ACL4SSR_Online_MultiCountry_Media_AI.ini` |

不要配置旧的外部 `SUBAPI` 变量（只有显式设置 `SUBAPI_FALLBACK=true` 才会回退外部后端）。

部署：

```powershell
npx wrangler pages deploy pages --project-name <项目名> --branch main --commit-dirty=true
```

部署完成后若环境变量未生效，重新部署一次。

## 4. 首次登录与导入

- 打开 `https://<你的域名>/`，输入 `ADMIN_PASSWORD`。
- 在编辑框粘贴订阅链接和（或）节点分享链接，一行一个，保存。
- 点击“检测订阅源”确认格式与节点数，按需勾选节点地区并保存。
- Clash Verge / FlClash 导入 `https://<域名>/sub?token=<TOKEN>&clash`；Base64 用 `&b64`，Sing-box 用 `&sb`，Surge / Quantumult X / Loon 用 `&surge` / `&quanx` / `&loon`。

## 5. 更新配置或迁移到新版本

- 修改源码后：`cd personal-subapi; npx tsc --noEmit; npx wrangler deploy --config wrangler.jsonc`。
- 修改配置构建逻辑后：先本地生成检查 `npm run build:multicountry-media-ai`（输出在 `personal-subapi/.tmp/multicountry-media-ai.ini`），再执行 seed 脚本写 KV。
- 修改 Pages 环境变量后必须重新部署 Pages 才生效。
- 通过 Cloudflare API 更新 Pages 环境变量时，注意 `secret_text` 在 GET 中不回显值；不要把 GET 返回的对象原样回传，否则会清空 `ADMIN_PASSWORD` / `SUBAPI_KEY`。

## 6. 常见问题

- 页面反复要求登录：确认 `ADMIN_PASSWORD` 在 Production 环境，且 Pages 已重新部署；清除旧 Cookie 或使用隐私窗口。
- 订阅返回“没有可用节点”或 HTML：先看管理页“检测订阅源”；确认 `SUBAPI_SERVICE` 已绑定、两边 `SUBAPI_KEY` 一致、`SUBCONFIG` 路径存在、已经执行过 seed；访问 `/__diag` 查看详情。
- 分组不对：确认 KV 中 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini` 存在且非空；重新执行 `node .\scripts\seed-multicountry-media-ai.mjs <KV_ID>`，并确认 Pages 已重新部署。
- 上游拉取失败：KV 中保留上一次成功版本；稍后重跑本地 seed 或等下一次 Cron。

## 7. Web2 Hysteria2 端口跳跃

在 `pages/_worker.js` 中搜索 `hysteria2PortHoppingForNode`，把 `34000-35000` 改为新范围并重新部署 Pages。只影响 Clash 格式输出，节点已有 `ports` 时不覆盖。
