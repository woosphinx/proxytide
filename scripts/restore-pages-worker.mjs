import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const payloadDir = path.join(root, 'payloads');
const outPath = path.join(root, 'pages', '_worker.js');
const manifest = JSON.parse(readFileSync(path.join(payloadDir, 'pages-worker.js.sha256.json'), 'utf8'));
if (!manifest || !/^[0-9a-f]{64}$/.test(String(manifest.sha256 || ''))) {
  throw new Error('Invalid payload manifest: payloads/pages-worker.js.sha256.json');
}
const expectedSha256 = manifest.sha256;

const parts = readdirSync(payloadDir)
  .filter((name) => /^pages-worker\.js\.gz\.b64\.part\d+$/.test(name))
  .sort();
if (!parts.length) throw new Error('No payload parts found. Run node scripts/pack-pages-worker.mjs first.');
const rawB64 = parts.map((name) => readFileSync(path.join(payloadDir, name), 'utf8')).join('');
const b64 = rawB64.replace(/\s+/g, '');
const bytes = gunzipSync(Buffer.from(b64, 'base64'));
const hash = createHash('sha256').update(bytes).digest('hex');

if (hash !== expectedSha256) {
  throw new Error(`SHA256 mismatch for pages/_worker.js: expected ${expectedSha256}, got ${hash}`);
}
if (Number.isFinite(manifest.bytes) && bytes.length !== manifest.bytes) {
  throw new Error(`Size mismatch for pages/_worker.js: expected ${manifest.bytes}, got ${bytes.length}`);
}

mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(outPath, bytes);

console.log(`OK: pages/_worker.js restored (${bytes.length} bytes, SHA256 ${hash})`);