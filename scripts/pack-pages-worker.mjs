// 将明文源码 pages/_worker.js 打包为可部署的压缩分片，并写入 SHA-256 清单。
// 明文源码是本仓库的唯一可审计源；部署前由 restore-pages-worker.mjs 校验并还原。
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const PART_SIZE = 8970;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(root, 'pages', '_worker.js');
const payloadDir = path.join(root, 'payloads');
mkdirSync(payloadDir, { recursive: true });

const source = readFileSync(sourcePath);
const sha256 = createHash('sha256').update(source).digest('hex');
const gz = gzipSync(source, { level: 9 });
const b64 = gz.toString('base64');

for (const name of readdirSync(payloadDir)) {
  if (/^pages-worker\.js\.gz\.b64(\.part\d+)?$/.test(name)) {
    unlinkSync(path.join(payloadDir, name));
  }
}
const parts = [];
for (let i = 0; i < b64.length; i += PART_SIZE) {
  parts.push(b64.slice(i, i + PART_SIZE));
}
parts.forEach((part, index) => {
  const name = 'pages-worker.js.gz.b64.part' + String(index + 1).padStart(2, '0');
  writeFileSync(path.join(payloadDir, name), part);
});
writeFileSync(
  path.join(payloadDir, 'pages-worker.js.sha256.json'),
  JSON.stringify({ file: 'pages/_worker.js', sha256, bytes: source.length, gzipBytes: gz.length, parts: parts.length, partSize: PART_SIZE }, null, 2) + '\n',
);
console.log(`OK: packed pages/_worker.js (${source.length} bytes, ${parts.length} parts, SHA256 ${sha256})`);