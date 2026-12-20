import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const projectName = (process.argv[2] || '').trim();
if (!projectName) {
  console.error('Usage: node scripts/deploy-pages.mjs <pages-project-name>');
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagesDir = path.join(root, 'pages');
const workerFile = path.join(pagesDir, '_worker.js');

if (!existsSync(workerFile)) {
  console.error("pages/_worker.js not found. Run 'node scripts/restore-pages-worker.mjs' first.");
  process.exit(1);
}

const result = spawnSync(
  'npx',
  ['--yes', 'wrangler', 'pages', 'deploy', pagesDir, '--project-name', projectName, '--branch', 'main', '--commit-dirty=true'],
  { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' },
);
if (result.error) throw result.error;
if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

console.log(`OK: Pages project '${projectName}' deployed. If bindings/env changed, confirm they are applied to the latest deployment.`);
