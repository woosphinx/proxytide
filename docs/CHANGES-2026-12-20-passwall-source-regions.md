# 2026-12-20 六项关联改造记录

- Pages 项目改名：`huijudingyue` → `cfsub`（域名 `cfsub.jtbsb.top`），`huijudingyue2` → `cfsub2`（域名 `cfsub2.jtbsb.top`）；两个站点管理密码已更新（密码不写入仓库）。
- `liangxinyun` 独立 KV：从原共享 KV 复制 `LINK.txt`、`REGIONS.txt` 后改为独立 KV 绑定；`cfsub2` 保留原共享 KV。
- `sub-for-passwall`：新增环境变量 `PASSWALL_MODE=true`；开启后忽略 Clash/Mihomo UA 与 `?clash`/`?sb` 参数，只输出 PassWall 通用 Base64 节点订阅，不返回 Clash YAML。
- 分机场地区过滤：`_worker.js` 新增 `SOURCE_REGIONS.txt` KV 结构，按订阅域名可注册段识别机场（默认别名取域名中间段，支持多段后缀与 IP），管理页新增“各机场独立地区选择”卡片，可同时保存别名与所选国家/地区，并支持“恢复跟随默认”。未单独设置的机场继续跟随 `REGIONS.txt` 默认地区；自有节点仍按默认地区过滤。
- 相关接口：`GET /__regions` 额外返回 `sources` 机场列表（别名、节点数、各地区计数、独立设置状态）；`POST /__regions` 支持 `sourceKey + alias + selected/all` 保存机场独立设置，`clear:true` 清除独立设置。
- 部署：五个 Pages 项目均已部署更新后的 `_worker.js`；非 PassWall 四站 Clash 输出仍为 16 组（含 `🟥 手动选择 1`、`🟦 手动选择 2`、`🟩 手动选择 3`），`sub-for-passwall` 三个测试地址均返回 Base64 节点列表。
- 说明：本文件是本次云上配置变更摘要；完整 Pages Worker 源码与压缩快照以部署端及本地 `private-repo-staging/pages/_worker.js` 为准。
