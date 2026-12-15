// Prepare deterministic, base64-encoded Vercel inline files from the current build inputs.
// This only writes local helper payloads; it does not create a deployment.
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, '.deploy-b64');
await mkdir(output, { recursive: true });
await rm(path.join(output, 'build-images.b64'), { force: true }); // stale payload from the former full-script upload layout

async function walkFiles(dir) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walkFiles(absolute));
    else if (entry.isFile()) files.push(absolute);
  }
  return files;
}

const files = [
  ['package.json', 'package.b64'],
  ['package-lock.json', 'package-lock.b64'],
  ['vercel.json', 'vercel.b64'],
  // The owner-confirmed portrait is a required build input, never omit it.
  ['public/images/ahmed-becetti.jpg', 'profile.b64'],
  ['public/images/programming-assistant.png', 'programming-assistant.b64'],
  ['scripts/build-images.mjs', 'loader.b64'],
  ['scripts/build-images.mjs.gz', 'build-images-gzip.b64'],
];
const projectMediaRoot = path.join(root, 'public/assets/projects');
for (const absolute of (await walkFiles(projectMediaRoot)).sort()) {
  const source = path.relative(root, absolute).split(path.sep).join('/');
  const helper = `project-media-${source.slice('public/assets/projects/'.length).replaceAll('/', '-')}.b64`;
  files.push([source, helper]);
}
const manifestFiles = (await readdir(path.join(root, 'packed')))
  .filter((name) => /^files(?:\d+)?\.txt$/.test(name))
  .sort((a, b) => {
    const n = (name) => name === 'files.txt' ? 1 : Number(name.match(/^files(\d+)\.txt$/)?.[1] || 0);
    return n(a) - n(b);
  });
for (let i = 0; i < manifestFiles.length; i += 1) {
  const filename = manifestFiles[i];
  files.push([`packed/${filename}`, `files${i + 1}.b64`]);
}

const index = [];
const payload = [];
for (const [source, helper] of files) {
  const bytes = await readFile(path.join(root, source));
  const data = bytes.toString('base64');
  if (data.length >= 32_000) throw new Error(`${source} encodes to ${data.length} chars; exceeds the inline-file safety limit; deploy the complete Git tree instead`);
  await writeFile(path.join(output, helper), `${data}\n`, 'utf8');
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  index.push({ source, helper: `.deploy-b64/${helper}`, bytes: bytes.length, base64Characters: data.length, sha256 });
  payload.push({ file: source, data, encoding: 'base64' });
}
await writeFile(path.join(output, 'payload-index.json'), `${JSON.stringify(index, null, 2)}\n`, 'utf8');
await writeFile(path.join(output, 'files.json'), `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
console.log(`Prepared ${payload.length} Vercel file entries in .deploy-b64/files.json`);
console.log(`Largest inline base64 field: ${Math.max(...index.map((item) => item.base64Characters)).toLocaleString()} characters`);
console.log('No deployment was created.');
