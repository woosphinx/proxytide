// 本地生成 ACL4SSR_Online_MultiCountry_Media_AI.ini（用于首次写入生产 KV 或人工检查）
// 用法：node scripts/build-multicountry-media-ai.ts [输出文件] [--input=本地上游 MultiCountry INI]
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import {
  MULTICOUNTRY_CONFIG_URL,
  MEDIA_AI_CONFIG_KEY,
  buildMultiCountryMediaAIConfig,
} from "../src/multiCountryMediaAICore.ts";

const inputArg = process.argv.find((a) => a.startsWith("--input="));
const outArg = process.argv.slice(2).find((a) => !a.startsWith("--"));
const outPath = resolve(outArg || ".tmp/multicountry-media-ai.ini");
let upstream: string;
if (inputArg) {
  upstream = await readFile(resolve(inputArg.slice("--input=".length)), "utf8");
} else {
  const res = await fetch(MULTICOUNTRY_CONFIG_URL, {
    headers: { "user-agent": "personal-subapi-multicountry-media-ai-builder/1.0" },
  });
  if (!res.ok) throw new Error(`fetch upstream failed: HTTP ${res.status}`);
  upstream = await res.text();
}
const built = buildMultiCountryMediaAIConfig(upstream);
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
