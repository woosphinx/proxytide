# Cloudflare 自托管订阅转换栈

一套部署在自己 Cloudflare 账户下的订阅转换方案：

- **Pages 站点**：登录管理后台、保存订阅源和节点、按客户端输出 Clash / Sing-box / Base64 等格式。
- **Personal SubAPI Worker**：基于 `@jat/subconverter-wasm` 的自托管订阅转换引擎，不依赖第三方 SubAPI。
- **KV 配置**：内置自维护的 `ACL4SSR_Online_MultiCountry_Media_AI.ini`，每周一北京时间 04:00 自动从 ACL4SSR MultiCountry 上游重建。
- **Web2 Hysteria2 端口跳跃**：Clash 输出自动为 `Web 2` / `Web2` 的 hysteria2 节点补上 `ports: "34000-35000"`。

> 仓库不包含任何真实密码、Token、`SUBAPI_KEY`、KV ID、订阅链接或节点凭据；请只保存在 Cloudflare Secrets 或本地安全位置。

## 目录结构

```text
.
├─ README.md
├─ docs/
│  ├─ DEPLOYMENT.md          # 从零部署、绑定、配置同步、排错
│  └─ USAGE.md               # 订阅分组、客户端导入、端口跳跃说明
├─ pages/_worker.js          # 由 scripts/restore-pages-worker.mjs 生成
├─ payloads/                 # Pages Worker / VFS 种子压缩包
├─ personal-subapi/          # 转换后端 Worker 源码
└─ scripts/
   ├─ restore-pages-worker.mjs
   ├─ seed-subapi-vfs.mjs
   ├─ seed-multicountry-media-ai.mjs
   └─ seed-multicountry-media-ai.ps1
```

## 快速部署

1. 安装 Node.js 22.18+（TypeScript 构建脚本使用 `--experimental-strip-types`，需 Node 22.18+）。
2. 还原 Pages Worker：`node .\scripts\restore-pages-worker.mjs`。
3. 创建 SubAPI KV：`npx wrangler kv namespace create SUBAPI_VFS`，把返回的 KV ID 填入 `personal-subapi/wrangler.jsonc` 的 `kv_namespaces[0].id`。
4. 写入默认 VFS：`node .\scripts\seed-subapi-vfs.mjs <你的KV_ID>`。
5. 生成并写入自定义配置：`node .\scripts\seed-multicountry-media-ai.mjs <你的KV_ID>`。
6. 设置内部密钥：`cd personal-subapi; npx wrangler secret put SUBAPI_KEY`，然后 `npx wrangler deploy --config wrangler.jsonc`。
7. 创建 Pages 项目并绑定：KV（变量名 `KV`）、Service Binding（变量名 `SUBAPI_SERVICE` → `personal-subapi`）、环境变量 `TOKEN`、`ADMIN_PASSWORD`、`SUBAPI_KEY`、`SUBCONFIG=config/ACL4SSR_Online_MultiCountry_Media_AI.ini`。
8. 部署 Pages：`npx wrangler pages deploy pages --project-name <项目名> --branch main --commit-dirty=true`。

详细逐步说明、验证命令和排错见 [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)；客户端导入和分组说明见 [`docs/USAGE.md`](docs/USAGE.md)。

## 当前默认订阅配置

`config/ACL4SSR_Online_MultiCountry_Media_AI.ini` 以 `ACL4SSR_Online_MultiCountry.ini` 为基座：

- 删除全部按国家/地区划分的分组（香港、日本、美国、狮城等）。
- 原 `手动切换` 改为 `手动选择 1`，原 `自动选择` 改为 `手动选择 2`（均为手动 `select`，包含全部节点）。
- 在 `ProxyMedia` 规则之前并入 YouTube、Netflix、Disney Plus、AI（AI.list + OpenAi.list）五条规则。
- 固定 16 个分组：`🚀 节点选择`、`手动选择 1`、`手动选择 2`、`📹 油管视频`、`🎥 奈飞视频`、`🎥 Disney Plus`、`💬 Ai平台`、`🌍 国外媒体`、`📲 电报信息`、`Ⓜ️ 微软服务`、`🍎 苹果服务`、`📢 谷歌FCM`、`🎯 全球直连`、`🛑 全球拦截`、`🍃 应用净化`、`🐟 漏网之鱼`。
- 每个规则分类分组都包含 `🚀 节点选择`、`手动选择 1`、`手动选择 2`，方便逐项手动指定节点。
- Cloudflare Worker Cron `0 20 * * SUN`（UTC，北京时间每周一 04:00）自动重建；拉取失败时保留上一次成功版本。

## 多站点

每个 Pages 项目建议使用独立 KV（共用 KV 会同步管理数据）。若沿用多站点拓扑，只需把每个项目的 `SUBCONFIG` 设为 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini` 并重新部署。

## 许可

`personal-subapi` 使用的 `@jat/subconverter-wasm` 为 GPL-3.0-or-later，仓库内保留 `personal-subapi/LICENSE`。
