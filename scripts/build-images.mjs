// Tiny deployment bootstrap: the full build is gzip-compressed to keep the
// direct Vercel upload compact. Keep build-images-source.mjs as the source.
import { readFile, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';

const compressed = new URL('./build-images.mjs.gz', import.meta.url);
const expanded = new URL('./.build-images-real.mjs', import.meta.url);
await writeFile(expanded, gunzipSync(await readFile(compressed)));
await import(expanded.href);
