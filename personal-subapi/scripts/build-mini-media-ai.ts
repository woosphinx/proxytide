// 本地生成 ACL4SSR_Online_Mini_Media_AI.ini（用于首次写入生产 KV 或人工检查）
// 用法：node scripts/build-mini-media-ai.ts [输出文件] [--input=本地上游 Mini INI]
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import {
  MINI_CONFIG_URL,
  MEDIA_AI_CONFIG_KEY,
  buildMediaAIConfig,
} from "../src/miniMediaAICore.ts";

const inputArg = process.argv.find((a) => a.startsWith("--input="));
const outArg = process.argv.slice(2).find((a) => !a.startsWith("--"));
const outPath = resolve(outArg || ".tmp/mini-media-ai.ini");
let upstream: string;
if (inputArg) {
  upstream = await readFile(resolve(inputArg.slice("--input=".length)), "utf8");
} else {
  const res = await fetch(MINI_CONFIG_URL, {
    headers: { "user-agent": "personal-subapi-mini-media-ai-builder/1.0" },
  });
  if (!res.ok) throw new Error(`fetch upstream failed: HTTP ${res.status}`);
  upstream = await res.text();
}
const built = buildMediaAIConfig(upstream);
await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, built, "utf8");
console.log(
  JSON.stringify(
    {
      ok: true,
      output: outPath,
      key: MEDIA_AI_CONFIG_KEY,
      bytes: Buffer.byteLength(built, "utf8"),
    },
    null,
    2,
  ),
);
