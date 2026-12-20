// Personal SubAPI — 转换引擎适配层
// 解决三个实际问题：
// 1. 引擎只把 url 当“订阅地址/直链”解析，不能直接承载任意 YAML/节点文本 → 用 data: URL（base64）适配
// 2. 引擎通过全局 fetch 拉取远程订阅和规则 → 注入 fetch 守卫做 SSRF 防护与超时
// 3. 引擎需要先初始化 VFS（从 KV 读取 / 首次从 GitHub 拉目录树）→ 每个 isolate 只初始化一次，失败自动重试

type EngineModule = typeof import("@jat/subconverter-wasm/workers");
let enginePromise: Promise<EngineModule> | null = null;

/** 按需加载并初始化 WASM 引擎：即使引擎初始化失败，Worker 模块本身仍可启动并返回诊断信息 */
async function getEngine(): Promise<EngineModule> {
  if (!enginePromise) {
    enginePromise = import("@jat/subconverter-wasm/workers").catch((err) => {
      enginePromise = null; // 允许下一请求重试
      throw err;
    });
  }
  return enginePromise;
}
import {
  ApiError,
  BLOCKED_PARAMS,
  FORWARDED_PARAMS,
  SUPPORTED_TARGETS,
  type RuntimeSettings,
} from "./config";

export interface EngineResult {
  content: string;
  content_type: string;
  headers: Record<string, string>;
  status_code: number;
}

// ---------------------------------------------------------------------------
// 1. VFS 初始化：每个 isolate 一次，失败后下次请求重试
// ---------------------------------------------------------------------------

export async function ensureVfs(): Promise<boolean> {
  // 不再调用 initialize_subconverter_webapp()：该函数会在 KV 为空时请求
  // api.github.com 拉取仓库目录树，而 Cloudflare 共享出口 IP 的匿名 GitHub API
  // 配额经常耗尽（403 rate limit exceeded），导致所有转换 502。
  // Subconverter WASM 的 VFS 读取本身会按需从 raw.githubusercontent.com 拉取缺失文件，
  // 因此这里只需要确保 WASM 模块已加载即可。
  await getEngine();
  return false;
}

export async function writeVfsFile(path: string, content: string): Promise<void> {
  await ensureVfs();
  const engine = await getEngine();
  await engine.admin_write_file(path, content);
}

export async function readVfsFile(path: string): Promise<string> {
  await ensureVfs();
  const engine = await getEngine();
  return await engine.admin_read_file(path);
}

export async function vfsFileExists(path: string): Promise<boolean> {
  await ensureVfs();
  const engine = await getEngine();
  return await engine.admin_file_exists(path);
}

export async function deleteVfsFile(path: string): Promise<void> {
  await ensureVfs();
  const engine = await getEngine();
  await engine.admin_delete_file(path);
}

// ---------------------------------------------------------------------------
// 2. fetch 守卫（只作用于本 isolate 内 WASM 引擎发起的 fetch）
// ---------------------------------------------------------------------------
let fetchGuardInstalled = false;
let engineFetchTimeoutMs = 25000;

function stripBrackets(host: string): string {
  return host.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
}

/** 判定主机名是否属于本机、内网或保留地址（字面量判断，不做 DNS 解析） */
export function isPrivateHost(hostname: string): boolean {
  const h = stripBrackets(hostname);
  if (!h) return true;
  if (
    h === "localhost" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    h.endsWith(".home") ||
    h.endsWith(".lan") ||
    h.endsWith(".localdomain")
  ) {
    return true;
  }
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    const c = Number(m[3]);
    const d = Number(m[4]);
    if (a > 255 || b > 255 || c > 255 || d > 255) return true;
    if (a === 0 || a === 10 || a === 127 || a >= 224) return true; // 0.0.0.0/8, 10/8, loopback, 组播/保留
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64/10
    if (a === 169 && b === 254) return true; // link-local / 云厂商 metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
    if (a === 192 && b === 0 && c === 2) return true; // TEST-NET-1
    if (a === 198 && b === 51 && c === 100) return true; // TEST-NET-2
    if (a === 203 && b === 0 && c === 113) return true; // TEST-NET-3
    return false;
  }
  if (h.includes(":")) {
    return (
      h === "::1" ||
      h === "::" ||
      h.startsWith("fc") ||
      h.startsWith("fd") ||
      h.startsWith("fe80") ||
      h.startsWith("::ffff:") ||
      h.startsWith("64:ff9b") ||
      h.startsWith("2001:db8")
    );
  }
  // 单标签主机名（如 intranet、metadata）通常指向内网
  return !h.includes(".");
}

export function validateHttpUrl(urlStr: string): URL {
  if (typeof urlStr !== "string" || urlStr.length > 4096) {
    throw new ApiError(400, "INVALID_URL", "URL 无效或过长");
  }
  let u: URL;
  try {
    u = new URL(urlStr);
  } catch {
    throw new ApiError(400, "INVALID_URL", "无效的 URL");
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    throw new ApiError(400, "INVALID_URL", "仅支持 http/https URL");
  }
  if (u.username || u.password) {
    throw new ApiError(400, "INVALID_URL", "URL 不允许包含用户名或密码");
  }
  if (isPrivateHost(u.hostname)) {
    throw new ApiError(400, "SSRF_BLOCKED", "不允许访问本机、内网或保留地址");
  }
  return u;
}

/** 安装 fetch 守卫：拦截非 http/https/data 协议、内网地址，并附加超时信号 */
function installFetchGuard(): void {
  if (fetchGuardInstalled) return;
  fetchGuardInstalled = true;
  const originalFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    let url: string;
    if (typeof input === "string") url = input;
    else if (input instanceof URL) url = input.href;
    else url = input.url;

    if (url.startsWith("data:")) {
      return originalFetch(input as RequestInfo, init);
    }
    if (!/^https?:\/\//i.test(url)) {
      return Promise.reject(new Error("SubAPI fetch guard: only http/https/data URLs are allowed"));
    }
    try {
      validateHttpUrl(url);
    } catch (e) {
      return Promise.reject(new Error(`SubAPI fetch guard: ${(e as Error).message}`));
    }
    const signal = init?.signal ?? AbortSignal.timeout(engineFetchTimeoutMs);
    return originalFetch(input as RequestInfo, { ...(init || {}), signal });
  }) as typeof fetch;
}

// ---------------------------------------------------------------------------
// 3. 参数校验与适配
// ---------------------------------------------------------------------------
const PROXY_LINK_RE = /^(vless|vmess|trojan|ss|ssr|hysteria2?|hy2|tuic|socks5?|snell|wireguard):\/\//i;

export function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

/** 根据 User-Agent 识别目标格式（用于 target=auto；WASM 引擎自身未实现 auto） */
export function detectTargetFromUA(ua: string): string | null {
  const s = (ua || "").toLowerCase();
  if (!s) return null;
  if (s.includes("sing-box")) return "singbox";
  if (s.includes("clash") || s.includes("mihomo") || s.includes("stash")) return "clash";
  if (s.includes("surge")) return "surge";
  if (s.includes("loon")) return "loon";
  if (s.includes("quantumult x") || s.includes("quantumult%20x") || s.includes("quantumultx")) return "quanx";
  if (s.includes("quantumult")) return "quan";
  if (s.includes("shadowrocket")) return "mixed";
  if (s.includes("surfboard")) return "surfboard";
  if (s.includes("v2ray")) return "v2ray";
  return null;
}

export function validateConfigRef(ref: string, settings: RuntimeSettings): string {
  const v = ref.trim();
  if (!v) return "";
  if (v.length > 512 || /[\r\n\0]/.test(v)) {
    throw new ApiError(400, "INVALID_CONFIG", "config 参数无效");
  }
  if (/^https?:\/\//i.test(v)) {
    if (!settings.allowRemoteConfig) {
      throw new ApiError(400, "REMOTE_CONFIG_DISABLED", "未开启远程 config（设置 ALLOW_REMOTE_CONFIG=true 后可用）");
    }
    validateHttpUrl(v);
    return v;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) {
    throw new ApiError(400, "INVALID_CONFIG", "config 仅支持 VFS 路径或（已开启时的）http(s) URL");
  }
  if (v.includes("..") || v.includes("\\")) {
    throw new ApiError(400, "INVALID_CONFIG", "config 路径不允许包含 .. 或反斜杠");
  }
  const normalized = v.replace(/^\/+/, "");
  if (!/^(config|base|rules|snippets)\/[A-Za-z0-9._\-\/]+$/.test(normalized)) {
    throw new ApiError(400, "INVALID_CONFIG", "config 路径必须位于 config/ base/ rules/ snippets/ 下");
  }
  if (!/\.(ini|conf|ya?ml|toml|json|tpl)$/i.test(normalized)) {
    throw new ApiError(400, "INVALID_CONFIG", "config 文件类型不受支持");
  }
  return v;
}

/** 校验并规范化 url 列表中的单个条目 */
function validateUrlItem(entry: string, settings: RuntimeSettings): string {
  const e = entry.trim();
  if (!e) return "";
  if (e.startsWith("tag:")) {
    const comma = e.indexOf(",");
    if (comma > 4) {
      const group = e.slice(4, comma);
      const inner = validateUrlItem(e.slice(comma + 1), settings);
      return `tag:${group},${inner}`;
    }
  }
  if (e.startsWith("data:")) {
    if (e.length > settings.maxContentBytes * 1.4 + 128) {
      throw new ApiError(413, "DATA_TOO_LARGE", "data: URL 超过大小限制");
    }
    return e;
  }
  if (/^https?:\/\//i.test(e)) {
    validateHttpUrl(e);
    return e;
  }
  if (PROXY_LINK_RE.test(e)) {
    return e;
  }
  throw new ApiError(
    400,
    "INVALID_URL",
    "url 参数包含不支持的条目（仅支持 http/https 订阅、data: 内容或常见代理节点链接）",
  );
}

function splitUrlList(value: unknown): string[] {
  let text = "";
  if (typeof value === "string") text = value;
  else if (Array.isArray(value)) {
    text = value.filter((x) => typeof x === "string").join("\n");
  } else if (value !== undefined && value !== null) {
    throw new ApiError(400, "INVALID_URL", "url 参数必须是字符串");
  }
  // 兼容传统用 | 分隔、官方 web 端用换行分隔两种写法
  return text
    .split(/\r?\n|\|/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildDataUrlList(data: unknown, settings: RuntimeSettings, usedBytes: { value: number }): string[] {
  const items = Array.isArray(data) ? data : data === undefined || data === null ? [] : [data];
  const urls: string[] = [];
  for (const item of items) {
    if (typeof item !== "string") {
      throw new ApiError(400, "INVALID_DATA", "data 必须是字符串或字符串数组");
    }
    if (!item.trim()) continue;
    usedBytes.value += new TextEncoder().encode(item).length;
    if (usedBytes.value > settings.maxContentBytes) {
      throw new ApiError(413, "DATA_TOO_LARGE", `提交的内容超过上限 ${settings.maxContentBytes} 字节`);
    }
    urls.push(`data:text/plain;base64,${toBase64Utf8(item)}`);
  }
  return urls;
}

export interface PrepareOptions {
  isInternal: boolean;
  settings: RuntimeSettings;
  userAgent: string;
}

/**
 * 把外部请求参数整理为可交给 sub_process_wasm 的查询对象。
 * - 只转发白名单标量参数，屏蔽上传/脚本/请求头注入类参数
 * - url 支持 http(s) 订阅、data: 内容、直链节点；data 字段（POST JSON）会被编码为 data: URL 追加
 * - config 只允许 VFS 白名单目录（或显式开启的远程配置）
 */
export function prepareEngineQuery(raw: Record<string, unknown>, opts: PrepareOptions): Record<string, unknown> {
  const { settings } = opts;
  const query: Record<string, unknown> = {};

  for (const key of FORWARDED_PARAMS) {
    if (BLOCKED_PARAMS.has(key)) continue;
    const v = raw[key];
    if (v === undefined || v === null || v === "") continue;
    if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
      query[key] = typeof v === "string" ? v.trim() : String(v);
    }
  }

  // 目标格式
  let target = typeof query.target === "string" ? query.target.toLowerCase() : "";
  if (!target) {
    throw new ApiError(400, "MISSING_TARGET", "缺少 target 参数");
  }
  if (target === "auto") {
    const guessed = detectTargetFromUA(opts.userAgent);
    if (!guessed) {
      throw new ApiError(400, "AUTO_TARGET_FAILED", "target=auto 无法从 User-Agent 识别客户端，请显式指定 target");
    }
    target = guessed;
  }
  if (!SUPPORTED_TARGETS.has(target)) {
    throw new ApiError(400, "INVALID_TARGET", `不支持的 target: ${target}`);
  }
  query.target = target;

  // 订阅 URL / 节点 / data 内容
  const usedBytes = { value: 0 };
  const urlItems = splitUrlList(raw.url);
  if (urlItems.length > settings.maxUrls) {
    throw new ApiError(400, "TOO_MANY_URLS", `url 条数超过上限 ${settings.maxUrls}`);
  }
  const finalUrls: string[] = [];
  for (const item of urlItems) {
    if (item.startsWith("data:")) {
      usedBytes.value += item.length;
      if (usedBytes.value > settings.maxContentBytes * 1.4 + 256) {
        throw new ApiError(413, "DATA_TOO_LARGE", `data: URL 总大小超过限制`);
      }
    }
    const checked = validateUrlItem(item, settings);
    if (checked) finalUrls.push(checked);
  }
  const dataUrls = buildDataUrlList(raw.data, settings, usedBytes);
  finalUrls.push(...dataUrls);
  if (finalUrls.length === 0) {
    throw new ApiError(400, "MISSING_URL", "缺少 url 或 data 参数");
  }
  query.url = finalUrls.join("|");

  // 外部配置
  let config = typeof raw.config === "string" ? raw.config.trim() : "";
  if (!config && settings.defaultConfig) config = settings.defaultConfig;
  if (config) {
    query.config = validateConfigRef(config, settings);
  }

  // filename 做基础清洗
  if (typeof query.filename === "string") {
    const clean = query.filename.replace(/[\r\n"\\/]/g, "_").slice(0, 100);
    if (clean) query.filename = clean;
    else delete query.filename;
  }

  // 仅接受对象形式的 singbox 参数（来自 POST JSON）；GET 查询串里的字符串形式直接忽略
  if (raw.singbox && typeof raw.singbox === "object" && !Array.isArray(raw.singbox)) {
    const sb: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw.singbox as Record<string, unknown>)) {
      if (typeof v === "string") sb[k] = v;
    }
    if (Object.keys(sb).length) query.singbox = sb;
  }

  // 记录给日志用的元信息（不包含敏感原文）
  Object.defineProperty(query, "__meta", {
    value: {
      dataItems: dataUrls.length,
      externalUrls: finalUrls.length - dataUrls.length,
      contentBytes: usedBytes.value,
      config: query.config || "",
    },
    enumerable: false,
  });
  return query;
}

export function queryMeta(query: Record<string, unknown>): {
  dataItems: number;
  externalUrls: number;
  contentBytes: number;
  config: string;
} {
  const m = (query as any).__meta;
  return m || { dataItems: 0, externalUrls: 0, contentBytes: 0, config: "" };
}

// ---------------------------------------------------------------------------
// 4. 调用 WASM 引擎
// ---------------------------------------------------------------------------
export async function runConversion(query: Record<string, unknown>, timeoutMs: number): Promise<EngineResult> {
  installFetchGuard();
  engineFetchTimeoutMs = timeoutMs;

  const engineQuery: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(query)) {
    if (k.startsWith("__")) continue;
    engineQuery[k] = v;
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new ApiError(504, "TIMEOUT", `转换超时（超过 ${timeoutMs}ms）`)), timeoutMs);
  });

  let raw: unknown;
  try {
    raw = await Promise.race([
      (async () => {
        await ensureVfs();
        const engine = await getEngine();
        return await engine.sub_process_wasm(JSON.stringify(engineQuery));
      })(),
      timeoutPromise,
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }

  let parsed: any = raw;
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new ApiError(502, "BAD_ENGINE_RESPONSE", "转换引擎返回了无法解析的结果");
    }
  }
  if (!parsed || typeof parsed !== "object") {
    throw new ApiError(502, "BAD_ENGINE_RESPONSE", "转换引擎返回了空结果");
  }

  return {
    content: typeof parsed.content === "string" ? parsed.content : String(parsed.content ?? ""),
    content_type: typeof parsed.content_type === "string" && parsed.content_type ? parsed.content_type : "text/plain",
    headers: parsed.headers && typeof parsed.headers === "object" ? (parsed.headers as Record<string, string>) : {},
    status_code: typeof parsed.status_code === "number" ? parsed.status_code : 200,
  };
}
