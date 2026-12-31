import { build } from 'esbuild';
import { access, copyFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const staticFiles = [
  ['src/popup/popup.html', 'popup/popup.html'],
  ['src/popup/popup.css', 'popup/popup.css'],
  ['src/options/options.html', 'options/options.html'],
  ['src/options/options.css', 'options/options.css'],
  ['src/styles/tokens.css', 'styles/tokens.css'],
  ['src/content/page.css', 'content.css'],
];

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function copyStatic() {
  for (const [from, to] of staticFiles) {
    const src = path.join(root, from);
    const dest = path.join(root, to);
    if (!(await exists(src))) {
      console.warn(`[build] skip missing static file: ${from}`);
      continue;
    }
    await mkdir(path.dirname(dest), { recursive: true });
    await copyFile(src, dest);
  }
}

const entries = [
  { in: 'src/background/index.js', out: 'background.js', format: 'esm' },
  { in: 'src/content/index.js', out: 'content.js', format: 'iife' },
  { in: 'src/popup/index.js', out: 'popup/popup.js', format: 'esm' },
  { in: 'src/options/index.js', out: 'options/options.js', format: 'esm' },
];

const watch = process.argv.includes('--watch');

await copyStatic();

const contexts = [];
for (const entry of entries) {
  const entryPath = path.join(root, entry.in);
  if (!(await exists(entryPath))) {
    console.warn(`[build] skip missing entry: ${entry.in}`);
    continue;
  }
  const options = {
    entryPoints: [entryPath],
    outfile: path.join(root, entry.out),
    bundle: true,
    format: entry.format,
    target: ['chrome116'],
    platform: 'browser',
    sourcemap: false,
    minify: false,
    legalComments: 'none',
    logLevel: 'info',
    define: {
      'process.env.NODE_ENV': '"production"',
    },
  };
  if (watch) {
    const ctx = await (await import('esbuild')).context(options);
    await ctx.watch();
    contexts.push(ctx);
  } else {
    await build(options);
  }
}

// Sanity check the manifest and referenced built files.
const manifest = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8'));
const required = [
  manifest.background?.service_worker,
  manifest.action?.default_popup,
  manifest.options_ui?.page,
  ...(manifest.content_scripts || []).flatMap((cs) => [...(cs.js || []), ...(cs.css || [])]),
  ...Object.values(manifest.icons || {}),
];
const missing = [];
for (const file of required.filter(Boolean)) {
  if (!(await exists(path.join(root, file)))) missing.push(file);
}
if (missing.length) {
  console.warn(`[build] not yet built (fine during scaffolding): ${[...new Set(missing)].join(', ')}`);
}

if (watch) {
  console.log('[build] watching source files… (static files are copied once; rerun build after HTML/CSS edits)');
} else {
  console.log('[build] done');
}
