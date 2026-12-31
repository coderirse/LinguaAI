/**
 * Build a clean, loadable extension folder + zip in release/.
 * Usage: npm run package
 */
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8'));
const version = manifest.version;
const releaseDir = path.join(root, 'release');
const stagingDir = path.join(releaseDir, `linguaai-${version}`);
const zipPath = path.join(releaseDir, `linguaai-${version}.zip`);

await rm(stagingDir, { recursive: true, force: true });
await mkdir(stagingDir, { recursive: true });

const items = [
  'manifest.json',
  'background.js',
  'content.js',
  'content.css',
  'popup',
  'options',
  'icons',
  'styles',
  'README.md',
  'README.zh-CN.md',
  'LICENSE',
  'docs/screenshots',
];
for (const item of items) {
  await cp(path.join(root, item), path.join(stagingDir, item), { recursive: true });
}

await rm(zipPath, { force: true });
const psQuote = (value) => `'${String(value).replace(/'/g, "''")}'`;
execFileSync(
  'powershell.exe',
  [
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    `Compress-Archive -Path ${psQuote(path.join(stagingDir, '*'))} -DestinationPath ${psQuote(zipPath)} -Force`,
  ],
  { stdio: 'inherit' },
);

const zipBytes = (await stat(zipPath)).size;
console.log(`\nPackaged LinguaAI ${version}:`);
console.log(`  Folder: ${path.relative(root, stagingDir)} (load unpacked)`);
console.log(`  Zip:    ${path.relative(root, zipPath)} (${(zipBytes / 1024).toFixed(1)} KB)`);
