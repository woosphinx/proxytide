// 每周自动构建 ACL4SSR_Online_Full_Disney.ini 并写入 WASM VFS（KV）
import type { Env } from "./config";
import { writeVfsFile } from "./converter";
import {
  FULL_CONFIG_URL,
  FULL_DISNEY_CONFIG_KEY,
  FULL_DISNEY_CONFIG_PATH,
  FULL_DISNEY_META_KEY,
  buildFullDisneyConfig,
} from "./fullDisneyCore";

const FETCH_TIMEOUT_MS = 20_000;

async function fetchUpstream(url: string): Promise<string> {
  const res = await fetch(url, {
    method: "GET",
    redirect: "follow",
    headers: {
      "user-agent": "personal-subapi-full-disney-builder/1.0",
      accept: "text/plain, */*;q=0.8",
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`拉取上游失败：HTTP ${res.status} ${url}`);
  }
  const text = await res.text();
  if (text.length < 1000) {
    throw new Error(`上游配置内容过短（${text.length} 字符），拒绝写入`);
  }
  return text;
}

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export interface FullDisneyBuildMeta {
  builtAt: string;
  source: string;
  path: string;
  bytes: number;
  sha256: string;
  durationMs: number;
}

/** 拉取上游 Full INI → 注入 Disney Plus → 写入 KV VFS；失败时不覆盖旧配置 */
export async function refreshFullDisneyConfig(env: Env): Promise<FullDisneyBuildMeta> {
  const started = Date.now();
  try {
    const upstream = await fetchUpstream(FULL_CONFIG_URL);
    const built = buildFullDisneyConfig(upstream);
    const bytes = new TextEncoder().encode(built);
    const sha256 = toHex(await crypto.subtle.digest("SHA-256", bytes));

    await writeVfsFile(FULL_DISNEY_CONFIG_PATH, built);

    const meta: FullDisneyBuildMeta = {
      builtAt: new Date().toISOString(),
      source: FULL_CONFIG_URL,
      path: FULL_DISNEY_CONFIG_KEY,
      bytes: bytes.byteLength,
      sha256,
      durationMs: Date.now() - started,
    };
    if (env.KV) {
      await env.KV.put(FULL_DISNEY_META_KEY, JSON.stringify(meta));
    }
    console.log(JSON.stringify({ evt: "config.full_disney.rebuilt", ...meta }));
    return meta;
  } catch (err) {
    const message = (err as Error)?.message || String(err);
    console.log(
      JSON.stringify({
        evt: "config.full_disney.error",
        message: message.slice(0, 400),
        durationMs: Date.now() - started,
      }),
    );
    throw err;
  }
}