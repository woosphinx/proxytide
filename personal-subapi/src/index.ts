// Personal SubAPI — Cloudflare Worker 入口
// 基于 @jat/subconverter-wasm/workers（Rust subconverter 的 WASM 构建）提供自托管订阅转换。
// 路由：
//   GET  /health                       健康检查（不需要鉴权，不暴露敏感信息）
//   GET  /sub?target=clash&url=...     传统 Subconverter /sub API（支持 target=auto 按 UA 识别）
//   POST /sub  (JSON 或 form)          同 GET；JSON 额外支持 data 字段直接提交聚合后的节点/YAML 文本
//   PUT  /internal/vfs  (仅内部)        写入 VFS 文件（自定义 config/规则模板），放在 config/ custom/ 等目录
//   GET  /internal/vfs?path=...（仅内部）读取 VFS 文件

import {
  ApiError,
  FORWARDED_PARAMS,
  SERVICE_NAME,
  SERVICE_VERSION,
  loadRuntimeSettings,
  type Env,
  type RuntimeSettings,
} from "./config";
import {
  prepareEngineQuery,
  queryMeta,
  runConversion,
  writeVfsFile,
  readVfsFile,
  deleteVfsFile,
  detectTargetFromUA,
} from "./converter";
import { refreshMediaAIConfig } from "./multiCountryMediaAI";
import { validateClashYamlOutput } from "./yamlOutput";

const SUB_REQ_KEYS = new Set([...FORWARDED_PARAMS, "url", "data", "singbox", "request_headers", "token"]);
const VFS_WRITE_PATH_RE = /^(config|rules|base|snippets|custom)\/[A-Za-z0-9._\-\/]+$/;
const VFS_MAX_BYTES = 1 * 1024 * 1024;

function jsonResponse(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  const headers = new Headers({
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    ...(extraHeaders || {}),
  });
  return new Response(JSON.stringify(data), { status, headers });
}

function timingSafeEqual(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  const len = Math.max(ab.length, bb.length);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < len; i++) {
    diff |= (ab[i % (ab.length || 1)] || 0) ^ (bb[i % (bb.length || 1)] || 0);
  }
  return diff === 0;
}

function getBearerToken(request: Request): string {
  const auth = request.headers.get("authorization") || "";
  const m = auth.match(/^Bearer\s+(.+)$/i);
  return m ? m[1].trim() : "";
}

interface AccessInfo {
  internal: boolean;
  publicVia: "token" | "open" | "internal";
}

function checkAccess(request: Request, url: URL, env: Env): AccessInfo {
  const internalKey = (env.SUBAPI_KEY || "").trim();
  const suppliedKey = (request.headers.get("x-subapi-key") || "").trim();
  if (internalKey && suppliedKey && timingSafeEqual(suppliedKey, internalKey)) {
    return { internal: true, publicVia: "internal" };
  }

  const tokenCfg = (env.SUBAPI_TOKEN || "").trim();
  const allowPublic = String(env.ALLOW_PUBLIC || "").toLowerCase() === "true";
  if (tokenCfg) {
    const supplied =
      url.searchParams.get("token") ||
      request.headers.get("x-subapi-token") ||
      getBearerToken(request) ||
      "";
    if (supplied && timingSafeEqual(supplied.trim(), tokenCfg)) {
      return { internal: false, publicVia: "token" };
    }
    throw new ApiError(401, "UNAUTHORIZED", "缺少或错误的访问令牌（token 参数 / X-SubAPI-Token / Authorization: Bearer）");
  }
  if (allowPublic) {
    return { internal: false, publicVia: "open" };
  }
  throw new ApiError(
    401,
    "UNAUTHORIZED",
    "Personal SubAPI 未配置访问凭据：请为 Worker 设置 SUBAPI_KEY（供 CF-Workers-SUB 内部调用）或 SUBAPI_TOKEN（公共访问），或显式设置 ALLOW_PUBLIC=true",
  );
}

async function readBodyWithLimit(request: Request, maxBytes: number): Promise<string> {
  const cl = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(cl) && cl > maxBytes) {
    throw new ApiError(413, "BODY_TOO_LARGE", `请求体超过上限 ${maxBytes} 字节`);
  }
  const buf = await request.arrayBuffer();
  if (buf.byteLength > maxBytes) {
    throw new ApiError(413, "BODY_TOO_LARGE", `请求体超过上限 ${maxBytes} 字节`);
  }
  return new TextDecoder().decode(buf);
}

function paramsToObject(sp: URLSearchParams): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of sp.entries()) {
    if (!SUB_REQ_KEYS.has(k)) continue; // 忽略未知参数
    out[k] = v;
  }
  return out;
}

async function parseSubParams(request: Request, url: URL, settings: RuntimeSettings): Promise<Record<string, unknown>> {
  if (request.method === "GET") {
    return paramsToObject(url.searchParams);
  }
  // POST
  const ct = (request.headers.get("content-type") || "").toLowerCase();
  const text = await readBodyWithLimit(request, settings.maxBodyBytes);
  if (ct.includes("application/json")) {
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      throw new ApiError(400, "BAD_JSON", "请求体不是合法 JSON");
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new ApiError(400, "BAD_JSON", "请求体必须是 JSON 对象");
    }
    const obj = body as Record<string, unknown>;
    const raw: Record<string, unknown> = {};
    if (obj.query && typeof obj.query === "object" && !Array.isArray(obj.query)) {
      for (const [k, v] of Object.entries(obj.query as Record<string, unknown>)) {
        if (SUB_REQ_KEYS.has(k)) raw[k] = v;
      }
    }
    for (const [k, v] of Object.entries(obj)) {
      if (k === "query") continue;
      if (k === "data" || k === "singbox" || k === "url" || SUB_REQ_KEYS.has(k)) raw[k] = v;
    }
    return raw;
  }
  // 兼容传统表单 POST（application/x-www-form-urlencoded 或未声明类型）
  return paramsToObject(new URLSearchParams(text));
}

function redactSensitive(text: string): string {
  return String(text || "")
    .replace(/https?:\/\/[^\s"'<>]+/gi, "<url>")
    .replace(/data:[a-z0-9.+-]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/gi, "<data>")
    .slice(0, 300);
}

function buildConversionResponse(
  result: { content: string; content_type: string; headers: Record<string, string>; status_code: number },
  filename?: string,
): Response {
  const headers = new Headers();
  let ct = result.content_type || "text/plain";
  const textual = ct.startsWith("text/") || /json|yaml|xml|javascript/i.test(ct);
  if (textual && !/charset=/i.test(ct)) ct += "; charset=utf-8";
  headers.set("content-type", ct);

  for (const [k, v] of Object.entries(result.headers || {})) {
    if (typeof v !== "string" || /[\r\n]/.test(k) || /[\r\n]/.test(v)) continue;
    const lk = k.toLowerCase();
    if (["content-length", "transfer-encoding", "connection", "set-cookie", "content-encoding"].includes(lk)) continue;
    headers.set(k, v);
  }
  if (filename && !headers.has("content-disposition")) {
    headers.set("content-disposition", `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`);
  }
  headers.set("cache-control", "no-store");
  headers.set("x-content-type-options", "nosniff");
  return new Response(result.content, { status: result.status_code, headers });
}

async function handleSub(request: Request, url: URL, env: Env, access: AccessInfo): Promise<Response> {
  if (request.method !== "GET" && request.method !== "POST") {
    return jsonResponse({ error: "只支持 GET / POST", code: "METHOD_NOT_ALLOWED" }, 405, { allow: "GET, POST" });
  }
  const settings = await loadRuntimeSettings(env);
  const raw = await parseSubParams(request, url, settings);

  // 预处理 target=auto（提前识别以便在日志里记录实际 target）
  if (typeof raw.target === "string" && raw.target.trim().toLowerCase() === "auto") {
    const guessed = detectTargetFromUA(request.headers.get("user-agent") || "");
    if (guessed) raw.target = guessed;
  }

  const reqId = (crypto.randomUUID && crypto.randomUUID().slice(0, 8)) || String(Date.now());
  const t0 = Date.now();
  try {
    const query = prepareEngineQuery(raw, {
      isInternal: access.internal,
      settings,
      userAgent: request.headers.get("user-agent") || "",
    });
    const meta = queryMeta(query);
    const result = await runConversion(query, settings.requestTimeoutMs);
    let yamlMeta: { proxies: number; proxyGroups: number; hasProviders: boolean } | null = null;
    const targetLower = String(query.target || "").toLowerCase();
    if (targetLower === "clash" || targetLower === "mihomo" || targetLower === "meta") {
      yamlMeta = validateClashYamlOutput(result.content);
    }
    const filename = typeof query.filename === "string" ? query.filename : undefined;
    const response = buildConversionResponse(result, filename);
    // 仅记录元数据，不记录订阅 URL、节点内容、令牌
    console.log(
      JSON.stringify({
        evt: "sub",
        reqId,
        status: result.status_code,
        ms: Date.now() - t0,
        target: query.target,
        internal: access.internal,
        publicVia: access.publicVia,
        externalUrls: meta.externalUrls,
        dataItems: meta.dataItems,
        contentBytes: meta.contentBytes,
        config: meta.config || null,
        yaml: yamlMeta,
      }),
    );
    return response;
  } catch (err) {
    const ms = Date.now() - t0;
    if (err instanceof ApiError) {
      console.log(JSON.stringify({ evt: "sub.error", reqId, status: err.status, code: err.code, ms, internal: access.internal }));
      return jsonResponse({ error: err.message, code: err.code }, err.status);
    }
    const msg = (err as Error)?.message || String(err);
    const stack = (err as Error)?.stack || "";
    console.log(JSON.stringify({ evt: "sub.exception", reqId, status: 502, ms, internal: access.internal, msg: redactSensitive(msg), stack: redactSensitive(stack) }));
    return jsonResponse({ error: "转换服务内部错误，请稍后重试或查看 Worker 日志", code: "INTERNAL_ERROR" }, 502);
  }
}

async function handleInternalVfs(request: Request, url: URL, env: Env): Promise<Response> {
  // 仅允许内部密钥访问（即使另配了 SUBAPI_TOKEN 也不放行内部接口）
  const internalKey = (env.SUBAPI_KEY || "").trim();
  const suppliedKey = (request.headers.get("x-subapi-key") || "").trim();
  if (!internalKey || !suppliedKey || !timingSafeEqual(suppliedKey, internalKey)) {
    throw new ApiError(401, "UNAUTHORIZED", "内部接口需要正确的 X-SubAPI-Key");
  }
  if (request.method === "GET") {
    const p = (url.searchParams.get("path") || "").trim();
    const normalized = p.replace(/^\/+/, "");
    if (!VFS_WRITE_PATH_RE.test(normalized) || normalized.includes("..")) {
      throw new ApiError(400, "INVALID_VFS_PATH", "路径必须位于 config/ rules/ base/ snippets/ custom/ 下");
    }
    const content = await readVfsFile("/" + normalized);
    return new Response(content, {
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }
  if (request.method === "DELETE") {
    const rawPath = (url.searchParams.get("path") || "").trim().replace(/^\/+/, "");
    if (!VFS_WRITE_PATH_RE.test(rawPath) || rawPath.includes("..") || rawPath.length > 200) {
      throw new ApiError(400, "INVALID_VFS_PATH", "路径必须位于 config/ rules/ base/ snippets/ custom/ 下且不含 ..");
    }
    await deleteVfsFile("/" + rawPath);
    return jsonResponse({ ok: true, deleted: "/" + rawPath });
  }
  if (request.method !== "PUT" && request.method !== "POST") {
    return jsonResponse({ error: "只支持 GET / PUT / POST / DELETE", code: "METHOD_NOT_ALLOWED" }, 405, { allow: "GET, PUT, POST, DELETE" });
  }
  const settings = await loadRuntimeSettings(env);
  const text = await readBodyWithLimit(request, Math.min(settings.maxBodyBytes, VFS_MAX_BYTES + 64 * 1024));
  let body: any;
  try {
    body = JSON.parse(text);
  } catch {
    throw new ApiError(400, "BAD_JSON", "请求体必须是 JSON：{path, content}");
  }
  const rawPath = typeof body?.path === "string" ? body.path.trim() : "";
  const content = typeof body?.content === "string" ? body.content : null;
  const normalized = rawPath.replace(/^\/+/, "");
  if (!VFS_WRITE_PATH_RE.test(normalized) || normalized.includes("..") || normalized.length > 200) {
    throw new ApiError(400, "INVALID_VFS_PATH", "路径必须位于 config/ rules/ base/ snippets/ custom/ 下且不含 ..");
  }
  if (content === null) throw new ApiError(400, "INVALID_CONTENT", "content 必须是字符串");
  if (new TextEncoder().encode(content).length > VFS_MAX_BYTES) {
    throw new ApiError(413, "CONTENT_TOO_LARGE", `VFS 文件超过上限 ${VFS_MAX_BYTES} 字节`);
  }
  await writeVfsFile("/" + normalized, content);
  return jsonResponse({ ok: true, path: "/" + normalized, bytes: new TextEncoder().encode(content).length });
}

async function handleRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (path === "/health" && request.method === "GET") {
    return jsonResponse({ ok: true, service: SERVICE_NAME, version: SERVICE_VERSION });
  }
  if (path === "/" && request.method === "GET") {
    return jsonResponse({
      service: SERVICE_NAME,
      version: SERVICE_VERSION,
      endpoints: {
        sub: "/sub?target=clash&url=<subscription-url>",
        health: "/health",
      },
    });
  }
  if (path === "/sub" || path === "/api/sub") {
    const access = checkAccess(request, url, env);
    return await handleSub(request, url, env, access);
  }
  if (path === "/internal/vfs") {
    return await handleInternalVfs(request, url, env);
  }
  return jsonResponse({ error: "未找到接口", code: "NOT_FOUND" }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      return await handleRequest(request, env);
    } catch (err) {
      if (err instanceof ApiError) {
        return jsonResponse({ error: err.message, code: err.code }, err.status);
      }
      const msg = (err as Error)?.message || String(err);
      console.log(JSON.stringify({ evt: "unhandled", msg: redactSensitive(msg) }));
      return jsonResponse({ error: "服务内部错误", code: "INTERNAL_ERROR" }, 500);
    }
  },
  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    // Cron Trigger：每周拉取 ACL4SSR MultiCountry 上游并重建去国家分组、手动选择 1/2/3（手动选择 3 仅作节点选择器）、原节点选择规则改投漏网之鱼、含媒体/AI/GitHub 分类的自定义配置
    await refreshMediaAIConfig(env);
  },
};
