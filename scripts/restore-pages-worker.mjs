import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const payloadPath = path.join(root, 'payloads', 'pages-worker.js.gz.b64');
const outPath = path.join(root, 'pages', '_worker.js');
const expectedSha256 = '51b94710ddbd0575e628818d6c140f0378f750549c42de50f5a804220c7c5b6e';

const b64 = readFileSync(payloadPath, 'utf8').replace(/\s+/g, '');
const bytes = gunzipSync(Buffer.from(b64, 'base64'));
const hash = createHash('sha256').update(bytes).digest('hex');

if (hash !== expectedSha256) {
  throw new Error(`SHA256 mismatch for pages/_worker.js: expected ${expectedSha256}, got ${hash}`);
}

mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(outPath, bytes);

console.log(`OK: pages/_worker.js restored (${bytes.length} bytes, SHA256 ${hash})`);
