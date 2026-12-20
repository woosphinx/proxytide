// 本地生成 ACL4SSR_Online_Full_Disney.ini（用于首次写入生产 KV 或人工检查）
// 用法：node scripts/build-full-disney.ts [输出文件] [--input=本地上游 INI]
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import {
  FULL_CONFIG_URL,
  FULL_DISNEY_CONFIG_KEY,
  FULL_DISNEY_RULESET_LINE,
  FULL_DISNEY_GROUP_LINE,
  buildFullDisneyConfig,
} from "../src/fullDisneyCore.ts";

const inputArg = process.argv.find((a) => a.startsWith("--input="));
const outArg = process.argv.slice(2).find((a) => !a.startsWith("--"));
const outPath = resolve(outArg || ".tmp/full-disney.ini");
let upstream: string;
if (inputArg) {
  upstream = await readFile(resolve(inputArg.slice("--input=".length)), "utf8");
} else {
  const res = await fetch(FULL_CONFIG_URL, {
    headers: { "user-agent": "personal-subapi-full-disney-builder/1.0" },
  });
  if (!res.ok) throw new Error(`fetch upstream failed: HTTP ${res.status}`);
  upstream = await res.text();
}
const built = buildFullDisneyConfig(upstream);
await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, built, "utf8");
console.log(
  JSON.stringify(
    {
      ok: true,
      output: outPath,
      key: FULL_DISNEY_CONFIG_KEY,
      bytes: Buffer.byteLength(built, "utf8"),
      hasDisneyRule: built.includes(FULL_DISNEY_RULESET_LINE),
      hasDisneyGroup: built.includes(FULL_DISNEY_GROUP_LINE),
    },
    null,
    2,
  ),
);