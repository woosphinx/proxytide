// ACL4SSR Online Mini + 油管 / Netflix / Disney Plus / AI 平台 自定义配置构建
// 在精简的 Mini 配置基础上，只拆分出这四个常用分类，其余保持 Mini 的简单结构。

export const MEDIA_AI_CONFIG_KEY = "config/ACL4SSR_Online_Mini_Media_AI.ini";
export const MEDIA_AI_CONFIG_PATH = "/" + MEDIA_AI_CONFIG_KEY;
export const MEDIA_AI_META_KEY = "subapi:config:mini-media-ai:v1";
export const MINI_CONFIG_URL =
  "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Mini.ini";
export const YOUTUBE_RULESET_URL =
  "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/YouTube.list";
export const NETFLIX_RULESET_URL =
  "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Netflix.list";
export const DISNEY_PLUS_RULESET_URL =
  "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/DisneyPlus.list";
export const AI_RULESET_URL =
  "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/AI.list";
export const OPENAI_RULESET_URL =
  "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/OpenAi.list";

export const YOUTUBE_RULE = `ruleset=📹 油管视频,${YOUTUBE_RULESET_URL}`;
export const NETFLIX_RULE = `ruleset=🎥 奈飞视频,${NETFLIX_RULESET_URL}`;
export const DISNEY_RULE = `ruleset=🎥 Disney Plus,${DISNEY_PLUS_RULESET_URL}`;
export const AI_RULE = `ruleset=💬 Ai平台,${AI_RULESET_URL}`;
export const OPENAI_RULE = `ruleset=💬 Ai平台,${OPENAI_RULESET_URL}`;

export const YOUTUBE_GROUP =
  "custom_proxy_group=📹 油管视频`select`[]🚀 节点选择`[]♻️ 自动选择`[]DIRECT";
export const NETFLIX_GROUP =
  "custom_proxy_group=🎥 奈飞视频`select`[]🚀 节点选择`[]♻️ 自动选择`[]DIRECT";
export const DISNEY_GROUP =
  "custom_proxy_group=🎥 Disney Plus`select`[]🚀 节点选择`[]♻️ 自动选择`[]DIRECT";
export const AI_GROUP =
  "custom_proxy_group=💬 Ai平台`select`[]🚀 节点选择`[]♻️ 自动选择`[]DIRECT";

const MANAGED_RULESET_URLS = [
  YOUTUBE_RULESET_URL,
  NETFLIX_RULESET_URL,
  DISNEY_PLUS_RULESET_URL,
  AI_RULESET_URL,
  OPENAI_RULESET_URL,
];

const MANAGED_GROUP_NAMES = ["📹 油管视频", "🎥 奈飞视频", "🎥 Disney Plus", "💬 Ai平台"];

function isManagedRulesetLine(line: string): boolean {
  const t = line.trimStart();
  return t.startsWith("ruleset=") && MANAGED_RULESET_URLS.some((url) => t.includes(url));
}

function isManagedGroupLine(line: string): boolean {
  const t = line.trimStart();
  return t.startsWith("custom_proxy_group=") && MANAGED_GROUP_NAMES.some((name) => t.startsWith(`custom_proxy_group=${name}`));
}

/**
 * 基于 ACL4SSR_Online_Mini.ini 构建：
 * - 保留 Mini 的通用规则和简单分组；
 * - 在 ProxyMedia 之前加入 YouTube / Netflix / Disney+ / AI(OpenAI) 五条规则；
 * - 增加四个独立选择分组，选项仅引用 Mini 已有的节点选择与自动选择，不引入多国家分组。
 */
export function buildMediaAIConfig(source: string): string {
  const normalized = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  if (!/^\s*\[custom\]\s*$/m.test(normalized)) {
    throw new Error("上游配置缺少 [custom] 段，拒绝写入");
  }

  const lines = normalized.split("\n").filter((line) => !isManagedRulesetLine(line) && !isManagedGroupLine(line));

  // 1) 规则插入点：放在 ProxyMedia 之前，确保这四个分类优先于通用国外媒体/代理规则匹配
  let ruleInsertAt = lines.findIndex(
    (line) => line.trimStart().startsWith("ruleset=") && line.includes("/ProxyMedia.list"),
  );
  if (ruleInsertAt < 0) {
    ruleInsertAt = lines.findIndex(
      (line) => line.trimStart().startsWith("ruleset=") && line.includes("/ProxyLite.list"),
    );
  }
  if (ruleInsertAt < 0) {
    ruleInsertAt = lines.findIndex((line) => line.trimStart().startsWith("ruleset="));
  }
  if (ruleInsertAt < 0) {
    throw new Error("上游 Mini 配置中找不到 ruleset 插入点");
  }
  lines.splice(ruleInsertAt, 0, YOUTUBE_RULE, NETFLIX_RULE, DISNEY_RULE, AI_RULE, OPENAI_RULE);

  // 2) 分组插入点：放在「♻️ 自动选择」之后，保持其余 Mini 分组不变
  let groupInsertAt = lines.findIndex((line) =>
    line.trimStart().startsWith("custom_proxy_group=♻️ 自动选择"),
  );
  if (groupInsertAt >= 0) {
    groupInsertAt += 1;
  } else {
    groupInsertAt = lines.findIndex((line) => line.trimStart().startsWith("custom_proxy_group=🎯 全球直连"));
  }
  if (groupInsertAt < 0) {
    groupInsertAt = lines.findIndex((line) => line.trimStart().startsWith("custom_proxy_group="));
  }
  if (groupInsertAt < 0) {
    throw new Error("上游 Mini 配置中找不到 custom_proxy_group 插入点");
  }
  lines.splice(groupInsertAt, 0, YOUTUBE_GROUP, NETFLIX_GROUP, DISNEY_GROUP, AI_GROUP);

  const output = lines.join("\n").replace(/\n*$/, "\n");

  // 3) 构建后校验
  const countRules = (needle: string) => output.split("\n").filter((line) => line.trim() === needle).length;
  const rules = [YOUTUBE_RULE, NETFLIX_RULE, DISNEY_RULE, AI_RULE, OPENAI_RULE];
  for (const rule of rules) {
    if (countRules(rule) !== 1) throw new Error(`规则注入数量异常：${rule}`);
  }
  for (const group of [YOUTUBE_GROUP, NETFLIX_GROUP, DISNEY_GROUP, AI_GROUP]) {
    if (!output.includes(group)) throw new Error(`分组注入校验失败：${group.split("`")[0]}`);
  }
  for (const required of ["🚀 节点选择", "♻️ 自动选择", "🎯 全球直连", "🐟 漏网之鱼"]) {
    if (!output.includes(required)) throw new Error(`构建后的 Mini 配置缺少关键分组：${required}`);
  }
  // 不应再出现 Full 配置的多国家分组
  for (const unwanted of ["🇭🇰 香港节点", "🇯🇵 日本节点", "🇺🇲 美国节点", "🇸🇬 狮城节点"]) {
    if (output.includes(`custom_proxy_group=${unwanted}`)) {
      throw new Error(`Mini 基础配置异常：包含多余的国家分组 ${unwanted}`);
    }
  }
  return output;
}
