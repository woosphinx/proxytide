// 首次或手动写入 ACL4SSR_Online_Full_Disney.ini 到生产 SUBAPI_VFS KV
// 需要 Node.js 22.18+（可直接导入 .ts 构建逻辑，无需额外编译）
// 用法：
//   node scripts/seed-full-disney.mjs <SUBAPI_VFS_KV_ID>
//   node scripts/seed-full-disney.mjs <SUBAPI_VFS_KV_ID> --input=<本地 ACL4SSR_Online_Full.ini 路径>
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  FULL_CONFIG_URL,
  FULL_DISNEY_CONFIG_KEY,
  FULL_DISNEY_META_KEY,
  buildFullDisneyConfig,
} from "../personal-subapi/src/fullDisneyCore.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const kvId = args.find((a) => !a.startsWith("--"));
if (!kvId) {
  console.error("Usage: node scripts/seed-full-disney.mjs <SUBAPI_VFS_KV_ID> [--input=<path>]");
  process.exit(1);
}
const inputArg = args.find((a) => a.startsWith("--input="));

function wrangler(argv, opts = {}) {
  return execFileSync("npx", ["--yes", "wrangler", ...argv], {
    cwd: root,
    encoding: "utf8",
    shell: process.platform === "win32",
    maxBuffer: 32 * 1024 * 1024,
    ...opts,
  });
}

let upstream;
if (inputArg) {
  upstream = readFileSync(path.resolve(inputArg.slice("--input=".length)), "utf8");
} else {
  const res = await fetch(FULL_CONFIG_URL, { headers: { "user-agent": "personal-subapi-full-disney-builder/1.0" } });
  if (!res.ok) throw new Error(`fetch upstream failed: HTTP ${res.status}`);
  upstream = await res.text();
}
const built = buildFullDisneyConfig(upstream);
const dirKey = "subconverter-data-v1/config/@@dir";
const contentKey = `subconverter-data-v1/${FULL_DISNEY_CONFIG_KEY}@@content`;
let dirJson;
try {
  dirJson = JSON.parse(wrangler(["kv", "key", "get", "--namespace-id", kvId, "--remote", dirKey]).trim());
} catch {
  dirJson = { files: {} };
}
if (!dirJson.files || typeof dirJson.files !== "object") dirJson.files = {};
const now = Math.floor(Date.now() / 1000);
dirJson.files["ACL4SSR_Online_Full_Disney.ini"] = {
  path: FULL_DISNEY_CONFIG_KEY,
  size: Buffer.byteLength(built, "utf8"),
  created_at: dirJson.files["ACL4SSR_Online_Full_Disney.ini"]?.created_at ?? now,
  modified_at: now,
  file_type: "text/plain",
  is_directory: false,
  source_type: "user",
};
const meta = {
  builtAt: new Date().toISOString(),
  source: FULL_CONFIG_URL,
  path: FULL_DISNEY_CONFIG_KEY,
  bytes: Buffer.byteLength(built, "utf8"),
};
const tmp = mkdtempSync(path.join(tmpdir(), "full-disney-"));
try {
  const configPath = path.join(tmp, "config.ini");
  const dirPath = path.join(tmp, "dir.json");
  const metaPath = path.join(tmp, "meta.json");
  writeFileSync(configPath, built, "utf8");
  writeFileSync(dirPath, JSON.stringify(dirJson), "utf8");
  writeFileSync(metaPath, JSON.stringify(meta), "utf8");
  wrangler(["kv", "key", "put", "--namespace-id", kvId, "--remote", contentKey, "--path", configPath]);
  wrangler(["kv", "key", "put", "--namespace-id", kvId, "--remote", dirKey, "--path", dirPath]);
  wrangler(["kv", "key", "put", "--namespace-id", kvId, "--remote", FULL_DISNEY_META_KEY, "--path", metaPath]);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log(JSON.stringify({ ok: true, kvId, contentKey, bytes: meta.bytes }, null, 2));