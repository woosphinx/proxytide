// 使用适用于 Cloudflare Workers 的成熟 YAML 库校验 Clash 输出结构，
// 避免仅靠正则判断导致结构损坏的内容被返回给客户端。
import { parseDocument } from "yaml";
import { ApiError } from "./config";

export interface YamlValidationMeta {
  proxies: number;
  proxyGroups: number;
  hasProviders: boolean;
}

export function validateClashYamlOutput(content: string): YamlValidationMeta {
  const text = String(content || "");
  if (!text.trim()) {
    throw new ApiError(502, "YAML_EMPTY", "转换结果为空");
  }
  if (text.length > 8 * 1024 * 1024) {
    throw new ApiError(502, "YAML_TOO_LARGE", "转换结果超过 8MB 安全上限");
  }
  let doc;
  try {
    doc = parseDocument(text, {
      uniqueKeys: false,
      prettyErrors: false,
    });
  } catch {
    throw new ApiError(502, "YAML_INVALID", "转换结果不是合法 YAML");
  }
  if (doc.errors && doc.errors.length) {
    throw new ApiError(502, "YAML_INVALID", `转换结果 YAML 解析失败：${doc.errors[0].message.slice(0, 120)}`);
  }
  let obj: unknown;
  try {
    obj = doc.toJS({ maxAliasCount: 100 });
  } catch {
    throw new ApiError(502, "YAML_INVALID", "转换结果 YAML 别名展开失败");
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    throw new ApiError(502, "YAML_INVALID", "转换结果顶层必须是 YAML 映射");
  }
  const root = obj as Record<string, unknown>;
  const proxies = Array.isArray(root.proxies) ? root.proxies.length : 0;
  const hasProviders = !!(root["proxy-providers"] && typeof root["proxy-providers"] === "object");
  const proxyGroups = Array.isArray(root["proxy-groups"]) ? root["proxy-groups"].length : 0;
  if (proxies === 0 && !hasProviders) {
    throw new ApiError(502, "YAML_NO_PROXIES", "转换结果缺少 proxies 且没有 proxy-providers");
  }
  return { proxies, proxyGroups, hasProviders };
}