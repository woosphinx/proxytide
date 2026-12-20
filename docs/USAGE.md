# 使用说明

## 1. 登录管理页

1. 浏览器打开站点根地址：`https://<你的域名>/`。
2. 首次访问或 Cookie 失效时，会进入密码输入页；输入你在 Pages 环境变量中设置的 `ADMIN_PASSWORD`。
3. 登录成功后进入订阅管理页。管理页、诊断页、地区选择页都受同一个登录会话保护。
4. 如果退出登录或换用无痕窗口，访问管理页面会再次要求输入密码。

> 订阅客户端（Clash、Sing-box 等）不使用管理密码，而是使用订阅 URL 中的 `token` 参数。不要把 `ADMIN_PASSWORD` 填进客户端订阅地址。

---

## 2. 管理订阅源

管理页的核心是一个多行文本编辑框，用于保存订阅配置。它支持混合填写：

- 机场订阅链接：`https://...`
- 单个节点分享链接：`vless://...`、`vmess://...`、`trojan://...`、`ss://...`、`hysteria2://...` 等
- 每行一个；也支持用空格分隔多个链接
- 如果一行里误粘贴了多个链接，系统会尝试拆分

常见机场订阅格式兼容范围：

- Clash YAML / Clash JSON
- Base64 编码的节点列表
- 明文节点 URI 列表
- Sing-box JSON
- Xray JSON
- SIP008 JSON
- Surge / Loon / Quantumult X 文本
- 混合格式链接（自动拆分）

操作步骤：

1. 在编辑框粘贴订阅链接和节点分享链接。
2. 点击保存。
3. 点击“检测订阅源”，等待逐个来源返回结果。
4. 检测结果会显示每个来源的 HTTP 状态、识别格式、节点数量或失败原因。
5. 如果有失败项，先单独测试该链接，或改用单节点分享链接方式补充。

---

## 3. 节点地区选择

- 管理页提供“节点地区选择”入口，也可以直接访问 `/__regions`（需要先登录）。
- 可勾选要保留的地区，例如香港、美国、日本、新加坡等；保存后写入当前站点 KV。
- 保存后重新拉取订阅，只保留所选地区的节点。
- 如果地区选择为空或未配置，通常输出全部可用节点。

### 自建节点规则

- 名称以 `Web 1` 或 `Web 2` 开头的自建节点，会自动归类为**美国**。
- 名称匹配不区分大小写，能识别 `Web 1`、`Web1`、`Web-1` 等写法。
- 这条规则用于地区选择器：即使节点名称里没有国家信息，也会出现在“美国”分组。

---

## 4. 订阅输出地址

把 `<域名>`、`<TOKEN>` 替换成你自己的站点域名和 `TOKEN` 环境变量。

| 客户端 / 用途 | 订阅地址 |
| --- | --- |
| Clash Verge / FlClash / Clash Meta | `https://<域名>/sub?token=<TOKEN>&clash` |
| 通用 Base64 节点列表 | `https://<域名>/sub?token=<TOKEN>&b64` |
| Sing-box | `https://<域名>/sub?token=<TOKEN>&sb` |
| Surge | `https://<域名>/sub?token=<TOKEN>&surge` |
| Quantumult X | `https://<域名>/sub?token=<TOKEN>&quanx` |
| Loon | `https://<域名>/sub?token=<TOKEN>&loon` |

建议：

- **Clash Verge / FlClash 使用 `&clash`**，这样后端会生成 Clash YAML，并应用 Web2 Hysteria2 端口跳跃补丁。
- 如果某个客户端需要原始节点列表而不是 Clash YAML，使用 `&b64` 或对应格式。
- 如果客户端提示格式错误，先确认 URL 里的 `&clash` / `&b64` 等参数没有被浏览器或转发工具截断。

---

### 4.1 订阅分组（ACL4SSR Mini + 油管 / 奈飞 / Disney Plus / AI 平台）

当前 Clash 订阅默认使用 `config/ACL4SSR_Online_Mini_Media_AI.ini`：以 ACL4SSR Mini 精简配置为基座，保留 `🚀 节点选择`、`♻️ 自动选择`、`🎯 全球直连`、`🛑 全球拦截`、`🐟 漏网之鱼` 等基础分组，并单独拆出 `📹 油管视频`、`🎥 奈飞视频`、`🎥 Disney Plus`、`💬 Ai平台` 四个独立选择分组；四个分类规则优先于通用代理/媒体规则匹配，不引入 Full 配置的多国家节点分组。该配置由 Cloudflare Worker 每周一 04:00（北京时间）自动从 ACL4SSR Mini 上游重建。

## 5. Web2 Hysteria2 端口跳跃

系统会对 Clash 输出中的 Hysteria2 节点执行自动补丁：

- 触发条件：节点名称以 `Web 2` 或 `Web2` 开头，且节点类型为 `hysteria2`
- 自动添加：`ports: "34000-35000"`
- 保留原有 `port` 字段
- 如果原节点已经存在 `ports` 字段，则不覆盖
- 只影响 Clash 格式输出（`&clash`）

导入 Clash Verge / FlClash 后，不需要再手动编辑 YAML 添加端口范围。

如果要修改端口范围，需要在 `pages/_worker.js`（或你维护的原始 Worker 源文件）中搜索 `hysteria2PortHoppingForNode`，修改 `34000-35000`，重新部署 Pages。

---

## 6. 诊断页面

- 管理页提供诊断入口，对应路径 `/__diag`（需要登录）。
- 诊断页用于查看：
  - 当前站点是否已绑定 Pages 的 KV、Service Binding 等资源
  - SubAPI 是否可达、密钥是否匹配
  - 配置文件名是否正确
  - 最近一次转换或订阅源检测的错误摘要
- 出现“没有可用节点”、502、配置缺失时，先看诊断页，再看部署手册排错章节。

---

## 7. 安全注意事项

1. **不要把管理密码写进订阅链接**：客户端只需 `TOKEN`，管理页需要 `ADMIN_PASSWORD`。
2. **不要提交真实密钥到 GitHub**：`ADMIN_PASSWORD`、`TOKEN`、`SUBAPI_KEY`、Cloudflare API Token 只放在 Cloudflare Secrets 或本地安全位置。
3. **不要公开订阅链接**：`token` 可换取你的全部节点；如果怀疑泄露，立即在 Pages 环境变量里修改 `TOKEN` 并重新部署。
4. **多站点共用 KV 需谨慎**：共用 KV 的两个站点会共享 `LINK.txt`、`REGIONS.txt` 等管理数据；如果希望独立修改，请分别使用独立 KV。
5. **定期检查 Cloudflare 日志**：SubAPI Worker 已启用 observability，可在 Cloudflare 控制台查看调用日志，排查转换失败。
