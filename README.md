# CF-SUB 私有部署套件

这是一个私有自用的 Cloudflare 订阅汇聚与转换方案，包含两部分：

- **Cloudflare Pages Worker（`pages/_worker.js`）**：管理页、订阅源抓取、格式兼容、地区筛选、Clash / Sing-box / Surge 等格式输出。
- **Personal SubAPI Worker（`personal-subapi/`）**：基于 `@jat/subconverter-wasm` 的私有订阅转换后端，通过 Cloudflare Service Binding 供 Pages Worker 调用，不暴露公网地址。

核心特性：

- 管理页密码登录，首次访问任意页面都要求输入密码。
- 一个管理页同时维护多个机场订阅链接和自建节点分享链接。
- 自动识别 Clash YAML / JSON、Base64、明文节点、Sing-box、Xray、SIP008、Surge / Loon / Quantumult X 文本等格式。
- 节点地区选择器，可按香港、美国、日本、新加坡等地区筛选输出。
- 自定义规则：名称以 `Web 1`、`Web 2` 开头的自建节点自动归为美国。
- Web2 的 Hysteria2 节点自动写入 `ports: "34000-35000"` 端口跳跃参数（可在 `_worker.js` 调整）。
- Cloudflare Pages 只保存订阅配置和地区偏好；转换在独立 KV 中完成。
- 仓库内不包含任何真实密码、API Token、订阅链接或节点凭据。

## 先看这里：完整部署顺序

请严格按下面顺序操作，详细命令见 [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)。

1. **准备环境**
   - 安装 Node.js 20+（含 npm）。
   - 准备一个 Cloudflare 账号，并登录 wrangler：`npx wrangler login`，或设置 `CLOUDFLARE_API_TOKEN`。
2. **还原 Pages Worker 代码**
   - 在仓库根目录运行：
     ```powershell
     node .\scripts\restore-pages-worker.mjs
     ```
   - 会生成 `pages/_worker.js`，并校验 SHA-256。
3. **部署 Personal SubAPI**
   - 创建独立 KV：`npx wrangler kv namespace create SUBAPI_VFS`。
   - 把返回的 KV ID 填到 `personal-subapi/wrangler.jsonc` 的 `kv_namespaces[0].id`，替换 `REPLACE_WITH_SUBAPI_KV_ID`。
   - 写入默认 VFS 配置：`node .\scripts\seed-subapi-vfs.mjs <你的KV_ID>`。
   - 自定义配置 `config/ACL4SSR_Online_Mini_Media_AI.ini` 会在 Worker 部署后由 Cron 每周自动拉取 ACL4SSR Mini 上游并重建；首次部署建议部署 Worker 后立即执行 `node .\scripts\seed-mini-media-ai.mjs <你的KV_ID>` 生成一次（详见部署文档第 2.7 节）。
   - 设置内部密钥：`cd personal-subapi; npx wrangler secret put SUBAPI_KEY`。
   - 部署：`npx wrangler deploy --config wrangler.jsonc`。
   - 记下 Worker 名称 `personal-subapi`，稍后在 Pages 绑定用。
4. **创建 Pages 项目**
   - 在 Cloudflare 控制台创建 Pages 项目（Direct Upload，不需要连接 Git），或在仓库根目录运行：
     ```powershell
     npx wrangler pages project create <项目名> --production-branch main
     ```
   - 每个站点建议使用独立的 KV；如果希望两个站点同步配置，也可以共用同一个 KV（注意：共用后管理内容会同步）。
5. **绑定 Pages 资源**
   在 Cloudflare Pages 项目 → Settings 中配置：
   - KV namespace binding：变量名 `KV`，选择该站点的 KV。
   - Service binding：变量名 `SUBAPI_SERVICE`，服务选择 `personal-subapi`，环境 `production`。
   - 环境变量 / Secrets：
     - `TOKEN`：订阅访问令牌，例如 `sub`
     - `ADMIN_PASSWORD`：管理页登录密码（加密保存）
     - `SUBAPI_KEY`：与 SubAPI Worker 的 `SUBAPI_KEY` 相同（加密保存）
     - `SUBCONFIG`：`config/ACL4SSR_Online_Mini_Media_AI.ini`（Mini 精简基座 + 油管 / 奈飞 / Disney Plus / Ai平台 四个独立分类）
     - 不要配置旧的 `SUBAPI` 变量（只有显式设置 `SUBAPI_FALLBACK=true` 才会回退外部后端）
6. **部署 Pages Worker**
   ```powershell
   npx wrangler pages deploy pages --project-name <项目名> --branch main --commit-dirty=true
   ```
   部署完成后，绑定和环境变量如未生效，重新部署一次。
7. **首次登录管理页**
   - 浏览器打开 `https://<你的域名>/`（自定义域名先在 Pages → Custom domains 绑定）。
   - 输入 `ADMIN_PASSWORD`。
   - 在编辑框粘贴订阅链接和（或）节点分享链接，一行一个，保存。
   - 点击“检测订阅源”，确认每个来源的格式和节点数。
   - 按需在“节点地区选择”中勾选地区并保存。
8. **客户端导入**
   - Clash Verge / FlClash（Clash 系）：使用 `https://<域名>/sub?token=<TOKEN>&clash`
   - Base64 / 通用列表：`https://<域名>/sub?token=<TOKEN>&b64`
   - Sing-box：`https://<域名>/sub?token=<TOKEN>&sb`
   - Surge / Quantumult X / Loon：对应 `&surge`、`&quanx`、`&loon`
   - 导入后 Clash 订阅会自动包含 Web2 Hysteria2 的 `ports: "34000-35000"`，无需手动改 YAML。
9. **验证**
   - 管理页点击“检测订阅源”，应看到成功格式和节点数。
   - 查看 Clash 配置中 `web2_hysteria2` 是否含 `ports: "34000-35000"`。
   - 用 Clash Verge 更新订阅并加载；详细排错见部署文档。

## 目录结构

```text
.
├─ README.md
├─ docs/
│  ├─ DEPLOYMENT.md          # 逐步部署、绑定、更新、排错
│  └─ USAGE.md               # 管理页与订阅使用说明
├─ pages/
│  └─ _worker.js             # 由 scripts/restore-pages-worker.mjs 生成
├─ payloads/
│  ├─ pages-worker.js.gz.b64 # Pages Worker 源码压缩包（保证跨环境一致）
│  └─ vfs-seed.json.gz.b64   # Personal SubAPI 默认 VFS 配置种子
├─ personal-subapi/
│  ├─ src/                   # 转换后端 Worker 源码
│  ├─ wrangler.jsonc         # 需填入自己的 KV ID
│  ├─ package.json
│  ├─ tsconfig.json
│  ├─ .dev.vars.example
│  └─ LICENSE                # GPL-3.0 上游许可证
└─ scripts/
   ├─ restore-pages-worker.mjs  # 还原 pages/_worker.js
   ├─ seed-subapi-vfs.mjs       # 把 VFS 种子写入 KV
   ├─ seed-mini-media-ai.mjs    # 手动生成并写入 Mini + 四个分类配置
   └─ deploy-pages.mjs          # 部署单个 Pages 项目
```

## 当前多站点参考拓扑

如果沿用多站点部署，Suggested 拓扑如下（仓库不保存任何真实 KV ID）：

| Pages 项目 | 用途 | KV 建议 |
| --- | --- | --- |
| `huijudingyue` | 主订阅站 | 独立 KV |
| `hlhtsub` | 备用站 | 独立 KV |
| `huijudingyue2` | 第二站点 | 独立 KV 或与 `liangxinyun` 共用 |
| `sub-for-passwall` | PassWall 站 | 独立 KV |
| `liangxinyun` | 第二共享站 | 可与 `huijudingyue2` 共用（配置会同步） |

## 重要说明

- 管理登录密码、`TOKEN`、`SUBAPI_KEY`、Cloudflare API Token、订阅链接和节点 UUID/密码均不写入仓库，请只放在 Cloudflare Secrets 或本地安全位置。
- `personal-subapi` 使用的 `@jat/subconverter-wasm` 为 GPL-3.0-or-later，仓库内保留 `personal-subapi/LICENSE`。
- `Web2 Hysteria2` 端口跳跃规则默认范围是 `34000-35000`；如果以后修改端口范围，改 `pages/_worker.js`（或原始 Worker 源文件）里的 `hysteria2PortHoppingForNode` 函数即可。
- `personal-subapi` 含每周 Cron Trigger（北京时间每周一 04:00），自动拉取 `ACL4SSR_Online_Mini.ini`，保留 Mini 的精简结构，仅在 `ProxyMedia` 前插入 `📹 油管视频`、`🎥 奈飞视频`、`🎥 Disney Plus`、`💬 Ai平台`（含 AI.list + OpenAi.list）五条规则并新增四个选择分组，然后写回 KV 的 `config/ACL4SSR_Online_Mini_Media_AI.ini`；不引入 Full 的多国家分组，上游失败时保留上一次成功版本。
- 更详细的部署命令、权限配置和常见错误处理见 [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)；日常使用说明见 [`docs/USAGE.md`](docs/USAGE.md)。
