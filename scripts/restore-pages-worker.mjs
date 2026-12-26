import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const payloadDir = path.join(root, 'payloads');
const payloadPath = path.join(payloadDir, 'pages-worker.js.gz.b64');
const outPath = path.join(root, 'pages', '_worker.js');
const expectedSha256 = '00302f38a85632f45af42576496be7a4056a6c286f48172f677f87d743318a15';

const parts = readdirSync(payloadDir)
  .filter((name) => /^pages-worker\.js\.gz\.b64\.part\d+$/.test(name))
  .sort();
const rawB64 = parts.length
  ? parts.map((name) => readFileSync(path.join(payloadDir, name), 'utf8')).join('')
  : readFileSync(payloadPath, 'utf8');
const b64 = rawB64.replace(/\s+/g, '');
const bytes = gunzipSync(Buffer.from(b64, 'base64'));
const hash = createHash('sha256').update(bytes).digest('hex');

if (hash !== expectedSha256) {
  throw new Error(`SHA256 mismatch for pages/_worker.js: expected ${expectedSha256}, got ${hash}`);
}

mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(outPath, bytes);

console.log(`OK: pages/_worker.js restored (${bytes.length} bytes, SHA256 ${hash})`);
