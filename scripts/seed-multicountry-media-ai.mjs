import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const namespaceId = (process.argv[2] || '').trim();
if (!/^[a-f0-9]{32}$/i.test(namespaceId)) {
  console.error('Usage: node scripts/seed-multicountry-media-ai.mjs <32-char KV namespace id> [--skip-build]');
  process.exit(1);
}
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const subapiDir = path.join(root, 'personal-subapi');
const outIni = path.join(subapiDir, '.tmp', 'multicountry-media-ai.ini');
const inputArg = process.argv.find((a) => a.startsWith('--input='));

if (!process.argv.includes('--skip-build')) {
  const build = spawnSync('npm', ['run', 'build:multicountry-media-ai', ...(inputArg ? ['--', inputArg] : [])], {
    cwd: subapiDir, stdio: 'inherit', shell: process.platform === 'win32',
  });
  if (build.error) throw build.error;
  if (build.status !== 0) throw new Error(`Builder failed with exit code ${build.status}`);
}
if (!existsSync(outIni)) throw new Error(`Missing ${outIni}`);

const content = readFileSync(outIni, 'utf8');
const now = Math.floor(Date.now() / 1000);
const baseKey = 'subconverter-data-v1/config/';
const fileName = 'ACL4SSR_Online_MultiCountry_Media_AI.ini';
const upstreamName = 'ACL4SSR_Online_MultiCountry.ini';
const upstreamSize = existsSync(path.join(subapiDir, '.tmp', 'upstream-multicountry.ini'))
  ? readFileSync(path.join(subapiDir, '.tmp', 'upstream-multicountry.ini')).length
  : 3415;
const dir = {
  files: {
    [upstreamName]: {
      path: `config/${upstreamName}`, size: upstreamSize, created_at: now, modified_at: now,
      file_type: 'text/plain', is_directory: false, source_type: 'user',
    },
    [fileName]: {
      path: `config/${fileName}`, size: Buffer.byteLength(content), created_at: now, modified_at: now,
      file_type: 'text/plain', is_directory: false, source_type: 'user',
    },
  },
};
const meta = {
  version: 1,
  source: 'ACL4SSR_Online_MultiCountry + YouTube/Netflix/DisneyPlus/AI/OpenAi/GitHub',
  generated_at: new Date().toISOString(),
  bytes: Buffer.byteLength(content),
  sha256_note: 'worker also writes build metadata at runtime',
};
const entries = [
  { key: `${baseKey}${fileName}@@content`, value: content },
  { key: `${baseKey}@@dir`, value: JSON.stringify(dir) },
  { key: 'subapi:config:multicountry-media-ai:v1', value: JSON.stringify(meta) },
];
const tmpDir = mkdtempSync(path.join(tmpdir(), 'mc-media-ai-seed-'));
const tmpFile = path.join(tmpDir, 'seed.json');
try {
  writeFileSync(tmpFile, JSON.stringify(entries), 'utf8');
  const put = spawnSync('npx', ['--yes', 'wrangler', 'kv', 'bulk', 'put', tmpFile, '--namespace-id', namespaceId, '--remote'], {
    cwd: subapiDir, stdio: 'inherit', shell: process.platform === 'win32',
  });
  if (put.error) throw put.error;
  if (put.status !== 0) throw new Error(`wrangler kv bulk put failed with exit code ${put.status}`);
} finally {
  rmSync(tmpDir, { recursive: true, force: true });
}
console.log(`OK: seeded ${fileName} (${Buffer.byteLength(content)} bytes) into KV ${namespaceId}`);
