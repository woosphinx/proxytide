// ACL4SSR Full + Disney Plus 自定义配置构建（纯函数，可在 Worker / Node 中复用）
// 上游：ACL4SSR_Online_Full.ini；在「🌍 国外媒体」之前插入独立 DisneyPlus 规则集与分组。

export const FULL_DISNEY_CONFIG_KEY = "config/ACL4SSR_Online_Full_Disney.ini";
export const FULL_DISNEY_CONFIG_PATH = "/" + FULL_DISNEY_CONFIG_KEY;
export const FULL_DISNEY_META_KEY = "subapi:config:full-disney:v1";
export const FULL_CONFIG_URL =
  "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full.ini";
export const DISNEY_PLUS_RULESET_URL =
  "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/DisneyPlus.list";

export const FULL_DISNEY_RULESET_LINE = `ruleset=🎥 Disney Plus,${DISNEY_PLUS_RULESET_URL}`;
export const FULL_DISNEY_GROUP_LINE =
  "custom_proxy_group=🎥 Disney Plus`select`[]🚀 节点选择`[]♻️ 自动选择`[]🇸🇬 狮城节点`[]🇭🇰 香港节点`[]🇨🇳 台湾节点`[]🇯🇵 日本节点`[]🇺🇲 美国节点`[]🇰🇷 韩国节点`[]🚀 手动切换`[]DIRECT";

function isDisneyRulesetLine(line: string): boolean {
  return line.trimStart().startsWith("ruleset=") && line.includes("DisneyPlus.list");
}

function isDisneyGroupLine(line: string): boolean {
  return line.trimStart().startsWith("custom_proxy_group=🎥 Disney Plus");
}

/**
 * 基于上游 Full 配置构建自定义配置：
 * - 移除已有的 DisneyPlus 规则/分组行，避免上游后续更新造成重复；
 * - 将 DisneyPlus 规则放在「🌍 国外媒体」之前（命中失败的域名再回落到国外媒体）；
 * - 在分组区添加独立的「🎥 Disney Plus」选择组。
 */
export function buildFullDisneyConfig(source: string): string {
  const normalized = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  if (!/^\s*\[custom\]\s*$/m.test(normalized)) {
    throw new Error("上游配置缺少 [custom] 段，拒绝写入");
  }

  const lines = normalized.split("\n").filter((line) => !isDisneyRulesetLine(line) && !isDisneyGroupLine(line));

  // 1) 规则插入点：优先 ProxyMedia.list（🌍 国外媒体），其次 ProxyGFWlist，最后找 [custom] 后首条 ruleset
  let ruleInsertAt = lines.findIndex(
    (line) => line.trimStart().startsWith("ruleset=") && line.includes("/ProxyMedia.list"),
  );
  if (ruleInsertAt < 0) {
    ruleInsertAt = lines.findIndex(
      (line) => line.trimStart().startsWith("ruleset=") && line.includes("/ProxyGFWlist.list"),
    );
  }
  if (ruleInsertAt < 0) {
    ruleInsertAt = lines.findIndex((line) => line.trimStart().startsWith("ruleset="));
  }
  if (ruleInsertAt < 0) {
    throw new Error("上游配置中找不到 ruleset 插入点");
  }
  lines.splice(ruleInsertAt, 0, FULL_DISNEY_RULESET_LINE);

  // 2) 分组插入点：优先放到「🎥 奈飞视频」之后，其次「🌍 国外媒体」之前，最后首个普通分组之前
  let groupInsertAt = -1;
  const netflixGroupAt = lines.findIndex((line) =>
    line.trimStart().startsWith("custom_proxy_group=🎥 奈飞视频"),
  );
  if (netflixGroupAt >= 0) {
    groupInsertAt = netflixGroupAt + 1;
  } else {
    groupInsertAt = lines.findIndex((line) =>
      line.trimStart().startsWith("custom_proxy_group=🌍 国外媒体"),
    );
  }
  if (groupInsertAt < 0) {
    groupInsertAt = lines.findIndex((line) =>
      line.trimStart().startsWith("custom_proxy_group="),
    );
  }
  if (groupInsertAt < 0) {
    throw new Error("上游配置中找不到 custom_proxy_group 插入点");
  }
  lines.splice(groupInsertAt, 0, FULL_DISNEY_GROUP_LINE);

  const output = lines.join("\n").replace(/\n*$/, "\n");

  // 3) 构建后校验，避免把异常内容写入生产 KV
  const disneyRuleCount = output.split("\n").filter(isDisneyRulesetLine).length;
  const disneyGroupCount = output.split("\n").filter(isDisneyGroupLine).length;
  if (disneyRuleCount !== 1 || disneyGroupCount !== 1) {
    throw new Error(`Disney Plus 注入数量异常：rules=${disneyRuleCount}, groups=${disneyGroupCount}`);
  }
  if (!output.includes(FULL_DISNEY_RULESET_LINE) || !output.includes(FULL_DISNEY_GROUP_LINE)) {
    throw new Error("Disney Plus 规则或分组写入后校验失败");
  }
  for (const required of ["📹 油管视频", "🎥 奈飞视频", "🌍 国外媒体", "🐟 漏网之鱼"]) {
    if (!output.includes(required)) {
      throw new Error(`构建后的配置缺少关键分组：${required}`);
    }
  }
  return output;
}