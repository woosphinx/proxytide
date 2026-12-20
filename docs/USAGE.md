# 使用说明

## 1. 客户端订阅地址

- Clash Verge / FlClash（Clash 系）：`https://<域名>/sub?token=<TOKEN>&clash`
- Base64 / 通用列表：`https://<域名>/sub?token=<TOKEN>&b64`
- Sing-box：`https://<域名>/sub?token=<TOKEN>&sb`
- Surge / Quantumult X / Loon：对应 `&surge`、`&quanx`、`&loon`

如果某个客户端需要原始节点列表而不是 Clash YAML，用 `&b64` 或对应格式。若提示格式错误，确认 URL 参数没有被截断。

## 2. 当前默认分组（MultiCountry + 媒体/AI 分类）

默认使用 `config/ACL4SSR_Online_MultiCountry_Media_AI.ini`，以 ACL4SSR MultiCountry 为基座，去掉所有国家/地区分组，固定 16 个分组（按顺序）：

`🚀 节点选择`、`手动选择 1`、`手动选择 2`、`📹 油管视频`、`🎥 奈飞视频`、`🎥 Disney Plus`、`💬 Ai平台`、`🌍 国外媒体`、`📲 电报信息`、`Ⓜ️ 微软服务`、`🍎 苹果服务`、`📢 谷歌FCM`、`🎯 全球直连`、`🛑 全球拦截`、`🍃 应用净化`、`🐟 漏网之鱼`。

- `手动选择 1` 对应原 `手动切换`；`手动选择 2` 对应原 `自动选择`，两者都是手动 `select`，列表包含全部节点。
- 每个规则分类分组（油管、奈飞、Disney Plus、Ai平台、国外媒体、电报信息、微软服务、苹果服务、谷歌FCM）都包含 `🚀 节点选择`、`手动选择 1`、`手动选择 2`，并保留 `🎯 全球直连` 与 `.*`，可逐项手动指定节点。
- 媒体/AI 规则（YouTube、Netflix、DisneyPlus、AI + OpenAi）优先于通用 `ProxyMedia` 规则。
- 配置由 Worker 每周一北京时间 04:00 从上游自动重建；上游失败保留上一次成功版本。

## 3. Web2 Hysteria2 端口跳跃

Clash 输出会自动为名称以 `Web 2` / `Web2` 开头且类型为 `hysteria2` 的节点添加 `ports: "34000-35000"`，保留原 `port`，已有 `ports` 时不覆盖，仅影响 `&clash` 输出。导入 Clash Verge / FlClash 后无需手改 YAML。

## 4. 诊断

管理页提供诊断入口，对应 `/__diag`（需登录），可查看 KV、Service Binding、SubAPI 可达性、密钥匹配、配置文件名和最近错误摘要。订阅异常、502 或“没有可用节点”时先看诊断页。
