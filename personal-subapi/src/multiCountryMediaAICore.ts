// ACL4SSR Online MultiCountry + 油管 / Netflix / Disney Plus / AI 平台 / GitHub 自定义配置构建
// 基座：ACL4SSR_Online_MultiCountry.ini
// 调整：
// 1. 移除按国家/地区划分的节点分组（香港、日本、新加坡/狮城、美国等）；
// 2. 「🚀 手动切换」改为「🟥 手动选择 1」，「♻️ 自动选择」改为「🟦 手动选择 2」，「🚀 节点选择」改为「🟩 手动选择 3」（均为手动 select，列出全部节点）；
// 3. 原指向「🚀 节点选择」的分流规则全部改投「🐟 漏网之鱼」，「🟩 手动选择 3」只作为单纯的节点选择器；
// 4. 在 ProxyMedia 规则之前并入油管 / 奈飞 / Disney Plus / AI 平台（AI + OpenAi）/ GitHub 规则；
// 5. 每个按规则分类的分组都包含「🟥 手动选择 1」「🟦 手动选择 2」「🟩 手动选择 3」。

export const MEDIA_AI_CONFIG_KEY = "config/ACL4SSR_Online_MultiCountry_Media_AI.ini";
export const MEDIA_AI_CONFIG_PATH = "/" + MEDIA_AI_CONFIG_KEY;
export const MEDIA_AI_META_KEY = "subapi:config:multicountry-media-ai:v1";
export const MULTICOUNTRY_CONFIG_URL =
  "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_MultiCountry.ini";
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
export const GITHUB_RULESET_URL =
  "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Github.list";

export const GITHUB_GROUP_NAME = "🐙 GitHub";
export const YOUTUBE_RULE = `ruleset=📹 油管视频,${YOUTUBE_RULESET_URL}`;
export const NETFLIX_RULE = `ruleset=🎥 奈飞视频,${NETFLIX_RULESET_URL}`;
export const DISNEY_RULE = `ruleset=🎥 Disney Plus,${DISNEY_PLUS_RULESET_URL}`;
export const AI_RULE = `ruleset=💬 Ai平台,${AI_RULESET_URL}`;
export const OPENAI_RULE = `ruleset=💬 Ai平台,${OPENAI_RULESET_URL}`;
export const GITHUB_RULE = `ruleset=${GITHUB_GROUP_NAME},${GITHUB_RULESET_URL}`;

export const LEGACY_NODE_SELECT_GROUP_NAME = "🚀 节点选择";
export const CATCH_ALL_GROUP_NAME = "🐟 漏网之鱼";
export const NODE_SELECT_GROUP_NAME = "🟩 手动选择 3";
export const MANUAL_GROUP_1 = "🟥 手动选择 1";
export const MANUAL_GROUP_2 = "🟦 手动选择 2";
export const DIRECT_GROUP_NAME = "🎯 全球直连";

// 所有按规则分类的分组（Media/Service/AI）必须包含以下三个节点选择入口
export const RULE_CATEGORY_GROUP_NAMES = [
  "📹 油管视频",
  "🎥 奈飞视频",
  "🎥 Disney Plus",
  "💬 Ai平台",
  GITHUB_GROUP_NAME,
  "🌍 国外媒体",
  "📲 电报信息",
  "Ⓜ️ 微软服务",
  "🍎 苹果服务",
  "📢 谷歌FCM",
];

// 最终保留的分组顺序（不含任何国家/地区分组）
export const TARGET_GROUP_LINES = [
  `custom_proxy_group=${MANUAL_GROUP_1}\`select\`.*`,
  `custom_proxy_group=${MANUAL_GROUP_2}\`select\`.*`,
  `custom_proxy_group=${NODE_SELECT_GROUP_NAME}\`select\`.*`,
  `custom_proxy_group=📹 油管视频\`select\`[]${MANUAL_GROUP_1}\`[]${MANUAL_GROUP_2}\`[]${NODE_SELECT_GROUP_NAME}\`[]${DIRECT_GROUP_NAME}\`.*`,
  `custom_proxy_group=🎥 奈飞视频\`select\`[]${MANUAL_GROUP_1}\`[]${MANUAL_GROUP_2}\`[]${NODE_SELECT_GROUP_NAME}\`[]${DIRECT_GROUP_NAME}\`.*`,
  `custom_proxy_group=🎥 Disney Plus\`select\`[]${MANUAL_GROUP_1}\`[]${MANUAL_GROUP_2}\`[]${NODE_SELECT_GROUP_NAME}\`[]${DIRECT_GROUP_NAME}\`.*`,
  `custom_proxy_group=💬 Ai平台\`select\`[]${MANUAL_GROUP_1}\`[]${MANUAL_GROUP_2}\`[]${NODE_SELECT_GROUP_NAME}\`[]${DIRECT_GROUP_NAME}\`.*`,
  `custom_proxy_group=${GITHUB_GROUP_NAME}\`select\`[]${MANUAL_GROUP_1}\`[]${MANUAL_GROUP_2}\`[]${NODE_SELECT_GROUP_NAME}\`[]${DIRECT_GROUP_NAME}\`.*`,
  `custom_proxy_group=🌍 国外媒体\`select\`[]${MANUAL_GROUP_1}\`[]${MANUAL_GROUP_2}\`[]${NODE_SELECT_GROUP_NAME}\`[]${DIRECT_GROUP_NAME}\`.*`,
  `custom_proxy_group=📲 电报信息\`select\`[]${MANUAL_GROUP_1}\`[]${MANUAL_GROUP_2}\`[]${NODE_SELECT_GROUP_NAME}\`[]${DIRECT_GROUP_NAME}\`.*`,
  `custom_proxy_group=Ⓜ️ 微软服务\`select\`[]${DIRECT_GROUP_NAME}\`[]${MANUAL_GROUP_1}\`[]${MANUAL_GROUP_2}\`[]${NODE_SELECT_GROUP_NAME}\`.*`,
  `custom_proxy_group=🍎 苹果服务\`select\`[]${MANUAL_GROUP_1}\`[]${MANUAL_GROUP_2}\`[]${NODE_SELECT_GROUP_NAME}\`[]${DIRECT_GROUP_NAME}\`.*`,
  `custom_proxy_group=📢 谷歌FCM\`select\`[]${MANUAL_GROUP_1}\`[]${MANUAL_GROUP_2}\`[]${NODE_SELECT_GROUP_NAME}\`[]${DIRECT_GROUP_NAME}\`.*`,
  `custom_proxy_group=${DIRECT_GROUP_NAME}\`select\`[]DIRECT\`[]${MANUAL_GROUP_1}\`[]${MANUAL_GROUP_2}\`[]${NODE_SELECT_GROUP_NAME}`,
  "custom_proxy_group=🛑 全球拦截`select`[]REJECT`[]DIRECT",
  "custom_proxy_group=🍃 应用净化`select`[]REJECT`[]DIRECT",
  `custom_proxy_group=${CATCH_ALL_GROUP_NAME}\`select\`[]${MANUAL_GROUP_1}\`[]${MANUAL_GROUP_2}\`[]${NODE_SELECT_GROUP_NAME}\`[]${DIRECT_GROUP_NAME}\`.*`,
];

const TARGET_GROUP_NAMES = TARGET_GROUP_LINES.map((line) => line.slice("custom_proxy_group=".length).split("`")[0]);
const MANAGED_RULESET_URLS = [
  YOUTUBE_RULESET_URL,
  NETFLIX_RULESET_URL,
  DISNEY_PLUS_RULESET_URL,
  AI_RULESET_URL,
  OPENAI_RULESET_URL,
  GITHUB_RULESET_URL,
];

function isManagedRulesetLine(line: string): boolean {
  const t = line.trimStart();
  return t.startsWith("ruleset=") && MANAGED_RULESET_URLS.some((url) => t.includes(url));
}

function groupNameOf(line: string): string {
  return line.trimStart().slice("custom_proxy_group=".length).split("`")[0].trim();
}

function ruleTargetOf(line: string): string | null {
  const match = line.match(/^\s*(?:ruleset|rules)=([^,]+),/);
  return match ? match[1].trim() : null;
}

/**
 * 把原指向「🚀 节点选择」的分流规则改投「🐟 漏网之鱼」。
 * 仅处理 ruleset=/rules= 的规则行，避免误改分组定义与注释。
 */
function retargetLegacyNodeSelectRule(line: string): string {
  const match = line.match(/^(\s*)(ruleset|rules)=([^,]+),(.*)$/);
  if (!match) return line;
  if (match[3].trim() !== LEGACY_NODE_SELECT_GROUP_NAME) return line;
  return `${match[1]}${match[2]}=${CATCH_ALL_GROUP_NAME},${match[4]}`;
}

/**
 * 基于最新 ACL4SSR_Online_MultiCountry.ini 构建自定义配置。
 * 上游已移除/新增的分组不会影响结果：分组区统一替换为固定白名单，彻底去除国家分组。
 */
export function buildMultiCountryMediaAIConfig(source: string): string {
  let normalized = source
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .replace(/^;自动测速：支持\s*$/m, ";自动测速：已改为 🟦 手动选择 2")
    .replace(/^;多国家分组：支持港\/日\/美\s*$/m, ";多国家分组：已移除（仅保留 🟥 手动选择 1 / 🟦 手动选择 2 / 🟩 手动选择 3）");
  if (!/^\s*\[custom\]\s*$/m.test(normalized)) {
    throw new Error("上游配置缺少 [custom] 段，拒绝写入");
  }
  if (!normalized.includes(`custom_proxy_group=${LEGACY_NODE_SELECT_GROUP_NAME}`)) {
    throw new Error(`上游 MultiCountry 配置缺少「${LEGACY_NODE_SELECT_GROUP_NAME}」分组，拒绝写入`);
  }
  if (!normalized.includes("/ProxyMedia.list")) {
    throw new Error("上游 MultiCountry 配置缺少 ProxyMedia.list 规则，拒绝写入");
  }

  // 1) 规则：移除旧的托管规则集，原指向「🚀 节点选择」的分流规则改投「🐟 漏网之鱼」
  let retargetedRuleCount = 0;
  const lines = normalized
    .split("\n")
    .filter((line) => !isManagedRulesetLine(line))
    .map((line) => {
      const retargeted = retargetLegacyNodeSelectRule(line);
      if (retargeted !== line) retargetedRuleCount++;
      return retargeted;
    });
  if (retargetedRuleCount < 1) {
    throw new Error(`上游 MultiCountry 配置中找不到指向「${LEGACY_NODE_SELECT_GROUP_NAME}」的分流规则，拒绝写入`);
  }

  // 2) 规则：分类规则放在 ProxyMedia 之前，优先于通用国外媒体/代理规则
  let ruleInsertAt = lines.findIndex(
    (line) => line.trimStart().startsWith("ruleset=") && line.includes("/ProxyMedia.list"),
  );
  if (ruleInsertAt < 0) {
    ruleInsertAt = lines.findIndex(
      (line) => line.trimStart().startsWith("ruleset=") && line.includes("/ProxyLite.list"),
    );
  }
  if (ruleInsertAt < 0) throw new Error("上游 MultiCountry 配置中找不到 ruleset 插入点");
  lines.splice(ruleInsertAt, 0, YOUTUBE_RULE, NETFLIX_RULE, DISNEY_RULE, AI_RULE, OPENAI_RULE, GITHUB_RULE);

  // 3) 分组：删除上游全部 custom_proxy_group 行（含国家分组与旧 自动选择/手动切换），替换为固定白名单
  const firstGroupIdx = lines.findIndex((line) => line.trimStart().startsWith("custom_proxy_group="));
  let groupInsertAt: number;
  if (firstGroupIdx >= 0) {
    groupInsertAt = firstGroupIdx;
  } else {
    groupInsertAt = lines.findIndex((line) => line.trimStart().startsWith("enable_rule_generator="));
    if (groupInsertAt < 0) groupInsertAt = lines.length;
  }
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].trimStart().startsWith("custom_proxy_group=")) lines.splice(i, 1);
  }
  lines.splice(groupInsertAt, 0, ...TARGET_GROUP_LINES);

  const output = lines.join("\n").replace(/\n*$/, "\n");

  // 4) 校验规则注入数量
  const countRules = (needle: string) => output.split("\n").filter((line) => line.trim() === needle).length;
  for (const rule of [YOUTUBE_RULE, NETFLIX_RULE, DISNEY_RULE, AI_RULE, OPENAI_RULE, GITHUB_RULE]) {
    if (countRules(rule) !== 1) throw new Error(`规则注入数量异常：${rule}`);
  }

  // 5) 校验「🟩 手动选择 3」只是纯节点选择器：任何分流规则都不得以它为目标，原规则必须已改投「🐟 漏网之鱼」
  for (const line of output.split("\n")) {
    if (ruleTargetOf(line) === NODE_SELECT_GROUP_NAME) {
      throw new Error(`仍有分流规则指向「${NODE_SELECT_GROUP_NAME}」：${line.trim()}`);
    }
  }
  const outputGroups = output
    .split("\n")
    .filter((line) => line.trimStart().startsWith("custom_proxy_group="));
  const nodeSelectGroupLine = outputGroups.find((line) => groupNameOf(line) === NODE_SELECT_GROUP_NAME);
  if (!nodeSelectGroupLine || !/`select`\.\*$/.test(nodeSelectGroupLine.trim())) {
    throw new Error(`「${NODE_SELECT_GROUP_NAME}」必须保持为纯节点选择器（select .*）`);
  }

  // 6) 校验分组集合：只允许白名单，不得包含任何国家分组、url-test 或旧名称
  const actualGroups = outputGroups.map(groupNameOf);
  if (JSON.stringify(actualGroups) !== JSON.stringify(TARGET_GROUP_NAMES)) {
    throw new Error(`分组集合与预期不一致：${actualGroups.join(" | ")}`);
  }
  for (const banned of ["香港节点", "日本节点", "美国节点", "狮城节点", "新加坡节点", "台湾节点", "韩国节点"]) {
    if (output.includes(banned)) throw new Error(`配置中仍包含国家/地区分组：${banned}`);
  }
  for (const banned of ["♻️ 自动选择", "🚀 手动切换", "🚀 节点选择", "url-test"]) {
    if (output.includes(banned)) throw new Error(`配置中仍包含已移除的旧分组/类型：${banned}`);
  }

  // 7) 校验每个规则分类分组都包含 手动选择 1 / 手动选择 2 / 手动选择 3
  const groupLines = outputGroups;
  for (const name of RULE_CATEGORY_GROUP_NAMES) {
    const line = groupLines.find((l) => groupNameOf(l) === name);
    if (!line) throw new Error(`缺少规则分类分组：${name}`);
    for (const required of [NODE_SELECT_GROUP_NAME, MANUAL_GROUP_1, MANUAL_GROUP_2]) {
      if (!line.includes(`[]${required}`)) {
        throw new Error(`分组「${name}」缺少节点选择项：${required}`);
      }
    }
  }
  return output;
}

export { TARGET_GROUP_NAMES };
