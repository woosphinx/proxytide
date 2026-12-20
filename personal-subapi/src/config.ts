// Personal SubAPI — 配置与常量
// 独立 KV（binding 名必须为 KV）只保存 WASM 引擎的 VFS 数据（前缀 subconverter-data-v1/）
// 以及本 Worker 自己的少量运行时设置（前缀 subapi:），不要放进 CF-Workers-SUB 的业务 KV。

export interface Env {
  /** WASM VFS 使用的 KV 命名空间（引擎要求 binding 名必须是 KV） */
  KV: KVNamespace;

  /** 内部调用密钥：CF-Workers-SUB 通过 Service Binding 调用时携带 X-SubAPI-Key 头 */
  SUBAPI_KEY?: string;

  /** 公共 /sub 访问令牌（query 参数 token、X-SubAPI-Token 或 Authorization: Bearer） */
  SUBAPI_TOKEN?: string;

  /** 设为 "true" 时，未配置 SUBAPI_TOKEN 也允许匿名访问 /sub（不推荐） */
  ALLOW_PUBLIC?: string;

  /** 默认外部配置（VFS 路径，如 config/ACL4SSR_Mini.ini）；可被 KV subapi:settings:v1 覆盖 */
  DEFAULT_CONFIG?: string;

  /** 是否允许 config 参数使用远程 http(s) 配置，默认 false（防 SSRF） */
  ALLOW_REMOTE_CONFIG?: string;

  /** 单次转换超时（毫秒），默认 25000 */
  REQUEST_TIMEOUT_MS?: string;

  /** data / data:URL 内容总大小上限（字节），默认 2 MiB */
  MAX_CONTENT_BYTES?: string;

  /** 请求体大小上限（字节），默认 4 MiB */
  MAX_BODY_BYTES?: string;

  /** 订阅 URL 条数上限，默认 20 */
  MAX_URLS?: string;
}

export interface RuntimeSettings {
  defaultConfig: string;
  allowRemoteConfig: boolean;
  requestTimeoutMs: number;
  maxContentBytes: number;
  maxBodyBytes: number;
  maxUrls: number;
}

/** KV 中可选的运行时配置（JSON），优先级低于环境变量高于内置默认值 */
export const KV_SETTINGS_KEY = "subapi:settings:v1";
/** 引擎 VFS 在 KV 中使用的键前缀（由 @jat/subconverter-wasm 内部固定） */
export const ENGINE_KV_PREFIX = "subconverter-data-v1/";

export const SERVICE_NAME = "personal-subapi";
export const SERVICE_VERSION = "1.0.0";

/** 引擎实际支持的 target（来自 subconverter-rs SubconverterTarget::from_str） */
export const SUPPORTED_TARGETS = new Set([
  "clash",
  "clashr",
  "surge",
  "surfboard",
  "mellow",
  "sssub",
  "ss",
  "ssr",
  "v2ray",
  "trojan",
  "mixed",
  "quan",
  "quanx",
  "loon",
  "ssd",
  "singbox",
  "shadowrocket",
]);

/** 可以原样转发给转换引擎的标量查询参数（对齐 SubconverterQuery） */
export const FORWARDED_PARAMS = new Set([
  "target",
  "ver",
  "new_name",
  "flavor",
  "group",
  "include",
  "exclude",
  "groups",
  "ruleset",
  "config",
  "insert",
  "prepend",
  "filename",
  "append_type",
  "emoji",
  "add_emoji",
  "remove_emoji",
  "list",
  "sort",
  "fdn",
  "rename",
  "tfo",
  "udp",
  "scv",
  "tls13",
  "rename_node",
  "interval",
  "strict",
  "classic",
  "expand",
]);

/** 出于安全原因绝不转发给引擎的参数（上传、脚本、请求头注入等） */
export const BLOCKED_PARAMS = new Set([
  "upload",
  "upload_path",
  "script",
  "filter",
  "sort_script",
  "request_headers",
  "dev_id",
  "token",
]);

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function toBool(v: string | undefined, def: boolean): boolean {
  if (v === undefined || v === "") return def;
  return ["true", "1", "yes", "on"].includes(String(v).toLowerCase());
}

function toPosInt(v: string | undefined, def: number, min: number, max: number): number {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return def;
  return Math.min(max, Math.max(min, Math.floor(n)));
}

const DEFAULT_SETTINGS: RuntimeSettings = {
  defaultConfig: "",
  allowRemoteConfig: false,
  requestTimeoutMs: 25000,
  maxContentBytes: 2 * 1024 * 1024,
  maxBodyBytes: 4 * 1024 * 1024,
  maxUrls: 20,
};

let settingsCache: { expires: number; value: RuntimeSettings } | null = null;
const SETTINGS_CACHE_TTL_MS = 60_000;

export async function loadRuntimeSettings(env: Env): Promise<RuntimeSettings> {
  const now = Date.now();
  if (settingsCache && settingsCache.expires > now) return settingsCache.value;

  let kvSettings: Partial<RuntimeSettings> = {};
  if (env.KV) {
    try {
      const raw = await env.KV.get(KV_SETTINGS_KEY, "json");
      if (raw && typeof raw === "object") kvSettings = raw as Partial<RuntimeSettings>;
    } catch (e) {
      // KV 读取失败时退回默认配置，不影响转换
      console.warn(JSON.stringify({ evt: "settings.kv_error", msg: String((e as Error)?.message || e).slice(0, 160) }));
    }
  }

  const pickStr = (envVal: string | undefined, kvVal: unknown, def: string) => {
    if (envVal !== undefined && envVal !== "") return envVal;
    if (typeof kvVal === "string" && kvVal !== "") return kvVal;
    return def;
  };
  const pickBool = (envVal: string | undefined, kvVal: unknown, def: boolean) => {
    if (envVal !== undefined && envVal !== "") return toBool(envVal, def);
    if (typeof kvVal === "boolean") return kvVal;
    return def;
  };
  const pickInt = (envVal: string | undefined, kvVal: unknown, def: number, min: number, max: number) => {
    if (envVal !== undefined && envVal !== "") return toPosInt(envVal, def, min, max);
    if (typeof kvVal === "number" && Number.isFinite(kvVal)) return Math.min(max, Math.max(min, Math.floor(kvVal)));
    return def;
  };

  const value: RuntimeSettings = {
    defaultConfig: pickStr(env.DEFAULT_CONFIG, kvSettings.defaultConfig, DEFAULT_SETTINGS.defaultConfig),
    allowRemoteConfig: pickBool(env.ALLOW_REMOTE_CONFIG, kvSettings.allowRemoteConfig, DEFAULT_SETTINGS.allowRemoteConfig),
    requestTimeoutMs: pickInt(env.REQUEST_TIMEOUT_MS, kvSettings.requestTimeoutMs, DEFAULT_SETTINGS.requestTimeoutMs, 1000, 120000),
    maxContentBytes: pickInt(env.MAX_CONTENT_BYTES, kvSettings.maxContentBytes, DEFAULT_SETTINGS.maxContentBytes, 1024, 8 * 1024 * 1024),
    maxBodyBytes: pickInt(env.MAX_BODY_BYTES, kvSettings.maxBodyBytes, DEFAULT_SETTINGS.maxBodyBytes, 1024, 16 * 1024 * 1024),
    maxUrls: pickInt(env.MAX_URLS, kvSettings.maxUrls, DEFAULT_SETTINGS.maxUrls, 1, 100),
  };
  settingsCache = { expires: now + SETTINGS_CACHE_TTL_MS, value };
  return value;
}

/** 清空本 isolate 内的设置缓存（测试或内部更新后使用） */
export function clearSettingsCache(): void {
  settingsCache = null;
}
