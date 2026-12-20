// Regenerate the deployment manifests after editing public content or the project catalog.
import { createHash } from 'node:crypto';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import { readdir, readFile, writeFile, rm, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = path.join(root, 'public');
const packRoot = path.join(root, 'packed');
const maxPartChars = 22_000; // Base64 upload stays below the 32,000-character inline limit.
const generated = new Set([
  'public/images/ahmed-becetti.jpg',
  'public/images/programming-assistant.png', // supplied binary is deployed alongside the Git tree
  'public/images/programming-assistant.webp', // generated from the original portrait during build
  'public/og-image.png',
  'public/apple-touch-icon.png',
  'public/icons/icon-192.png',
  'public/icons/icon-512.png',
]);

async function walk(dir, prefix = '') {
  const rows = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const rel = path.posix.join(prefix, entry.name);
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) rows.push(...await walk(abs, rel));
    else if (entry.isFile()) rows.push(rel);
  }
  return rows;
}

const publicFiles = (await walk(publicRoot, 'public'))
  .filter((rel) => !generated.has(rel) && !rel.startsWith('public/assets/fonts/') && !rel.startsWith('public/assets/optimized/') && !rel.startsWith('public/assets/projects/') && !/^public\/(?:ar\/|fr\/)?(?:about|discover|insights|inquire)\//.test(rel));
const sourceFiles = ['data/site.json', 'data/projects.json', 'data/acquisitions.json', 'scripts/render-pages.mjs', 'scripts/discovery.mjs', 'scripts/analytics-render.mjs', 'scripts/insights.mjs', 'scripts/inquiry.mjs', 'data/discovery.json', 'data/insights.json'];
const files = [...publicFiles, ...sourceFiles].sort();
const rows = [];
for (const rel of files) {
  const data = await readFile(path.join(root, rel));
  const digest = createHash('sha256').update(data).digest('hex');
  const compressed = gzipSync(data, { level: 9, mtime: 0 });
  let line = `${rel}|${digest}|${compressed.toString('base64')}`;
  if (line.length > maxPartChars) {
    const brotli = brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT } });
    const brotliLine = `${rel}|${digest}|br:${brotli.toString('base64')}`;
    if (brotliLine.length < line.length) line = brotliLine;
  }
  if (line.length > maxPartChars) {
    throw new Error(`${rel} packs to ${line.length} characters; optimize or move that asset before packaging`);
  }
  rows.push({ rel, line });
}

const parts = [];
for (const { line } of rows) {
  let destination = parts
    .map((part, index) => ({ index, size: part.reduce((sum, row) => sum + row.length + 1, 0) }))
    .filter((part) => part.size + line.length + 1 <= maxPartChars)
    .sort((a, b) => a.size - b.size)[0];
  if (!destination) {
    destination = { index: parts.length, size: 0 };
    parts.push([]);
  }
  parts[destination.index].push(line);
}

await rm(packRoot, { recursive: true, force: true });
await mkdir(packRoot, { recursive: true });
for (let i = 0; i < parts.length; i += 1) {
  const name = i === 0 ? 'files.txt' : `files${i + 1}.txt`;
  const payload = parts[i].join(';');
  await writeFile(path.join(packRoot, name), payload, 'utf8');
}
const sizes = await Promise.all(parts.map(async (part, i) => {
  const name = i === 0 ? 'files.txt' : `files${i + 1}.txt`;
  const data = await readFile(path.join(packRoot, name));
  return `${name}=${data.length}B`;
}));
console.log(`Packed ${rows.length} source files into ${parts.length} manifest part(s): ${sizes.join(', ')}`);
console.log('Generated profile/social images and self-hosted fonts are recreated by npm run build; optimized project media is uploaded as separate inline files.');
