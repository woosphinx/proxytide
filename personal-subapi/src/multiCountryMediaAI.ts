// 每周自动构建 ACL4SSR_Online_MultiCountry_Media_AI.ini 并写入 WASM VFS（KV）
import type { Env } from "./config";
import { writeVfsFile } from "./converter";
import {
  MULTICOUNTRY_CONFIG_URL,
  MEDIA_AI_CONFIG_KEY,
  MEDIA_AI_CONFIG_PATH,
  MEDIA_AI_META_KEY,
  buildMultiCountryMediaAIConfig,
} from "./multiCountryMediaAICore";

const FETCH_TIMEOUT_MS = 20_000;

async function fetchUpstream(url: string): Promise<string> {
  const res = await fetch(url, {
    method: "GET",
    redirect: "follow",
    headers: {
      "user-agent": "personal-subapi-multicountry-media-ai-builder/1.0",
      accept: "text/plain, */*;q=0.8",
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`拉取上游失败：HTTP ${res.status} ${url}`);
  }
  const text = await res.text();
  if (text.length < 500) {
    throw new Error(`上游配置内容过短（${text.length} 字符），拒绝写入`);
  }
  return text;
}

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export interface MediaAIBuildMeta {
  builtAt: string;
  source: string;
  path: string;
  bytes: number;
  sha256: string;
  durationMs: number;
}

/** 拉取上游 MultiCountry INI → 去国家分组/改手动选择1&2&3/原节点选择规则改投漏网之鱼/注入媒体、AI、GitHub 分类 → 写入 KV VFS；失败时不覆盖旧配置 */
export async function refreshMediaAIConfig(env: Env): Promise<MediaAIBuildMeta> {
  const started = Date.now();
  try {
    const upstream = await fetchUpstream(MULTICOUNTRY_CONFIG_URL);
    const built = buildMultiCountryMediaAIConfig(upstream);
    const bytes = new TextEncoder().encode(built);
    const sha256 = toHex(await crypto.subtle.digest("SHA-256", bytes));

    await writeVfsFile(MEDIA_AI_CONFIG_PATH, built);

    const meta: MediaAIBuildMeta = {
      builtAt: new Date().toISOString(),
      source: MULTICOUNTRY_CONFIG_URL,
      path: MEDIA_AI_CONFIG_KEY,
      bytes: bytes.byteLength,
      sha256,
      durationMs: Date.now() - started,
    };
    if (env.KV) {
      await env.KV.put(MEDIA_AI_META_KEY, JSON.stringify(meta));
    }
    console.log(JSON.stringify({ evt: "config.multicountry_media_ai.rebuilt", ...meta }));
    return meta;
  } catch (err) {
    const message = (err as Error)?.message || String(err);
    console.log(
      JSON.stringify({
        evt: "config.multicountry_media_ai.error",
        message: message.slice(0, 400),
        durationMs: Date.now() - started,
      }),
    );
    throw err;
  }
}
