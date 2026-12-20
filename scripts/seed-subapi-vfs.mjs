import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const namespaceId = (process.argv[2] || '').trim();
if (!/^[a-f0-9]{32}$/i.test(namespaceId)) {
  console.error('Usage: node scripts/seed-subapi-vfs.mjs <32-char KV namespace id>');
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const subapiDir = path.join(root, 'personal-subapi');
const payloadPath = path.join(root, 'payloads', 'vfs-seed.json.gz.b64');

const b64 = readFileSync(payloadPath, 'utf8').replace(/\s+/g, '');
const json = gunzipSync(Buffer.from(b64, 'base64')).toString('utf8');
const entries = JSON.parse(json);
if (!Array.isArray(entries) || entries.length === 0) {
  throw new Error('Decoded VFS seed is empty or invalid');
}
for (const entry of entries) {
  if (!entry || typeof entry.key !== 'string' || !entry.key || typeof entry.value !== 'string') {
    throw new Error('Invalid VFS seed entry');
  }
}

const tmpDir = mkdtempSync(path.join(tmpdir(), 'subapi-vfs-seed-'));
const tmpFile = path.join(tmpDir, 'vfs-seed.json');
try {
  writeFileSync(tmpFile, json, 'utf8');
  console.log(`Seeding ${entries.length} VFS entries into KV namespace ${namespaceId} ...`);
  const result = spawnSync(
    'npx',
    ['--yes', 'wrangler', 'kv', 'bulk', 'put', tmpFile, '--namespace-id', namespaceId, '--remote'],
    { cwd: subapiDir, stdio: 'inherit', shell: process.platform === 'win32' },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`wrangler kv bulk put failed with exit code ${result.status}`);
  }
} finally {
  rmSync(tmpDir, { recursive: true, force: true });
}

console.log(`OK: VFS seed uploaded. Verify in Cloudflare Dashboard -> KV -> ${namespaceId} (prefix: subconverter-data-v1/).`);
