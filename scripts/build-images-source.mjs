// Build step (runs on Vercel during deployment).
// 1) Unpacks packed/files*.txt (gzip/Brotli+sha256 manifests) into the workspace — fatal on any error.
// 2) Renders the trilingual static pages and copies self-hosted fonts.
// 3) Generates the social-share image and app icons; the confirmed profile image is committed locally.
// Image problems only warn; unpack or pipeline problems fail the build loudly.
import { readFile, writeFile, mkdir, readdir, access } from 'node:fs/promises';
import { gunzipSync, brotliDecompressSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const fail = (e) => {
  console.error('Build failed:', e?.message || e);
  process.exit(1);
};
process.on('unhandledRejection', fail);
process.on('uncaughtException', fail);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mod = (p) => path.join(root, 'node_modules', p);
const out = (p) => path.join(root, 'public', p);
const GRADIENT = 'linear-gradient(135deg, #22d3ee 0%, #818cf8 55%, #c084fc 100%)';

const el = (type, props = {}, ...kids) => {
  const children = kids.flat().filter((c) => c !== null && c !== undefined && c !== false);
  if (children.length) props = { ...props, children: children.length === 1 ? children[0] : children };
  return { type, props };
};

async function save(file, buf) {
  await mkdir(path.dirname(out(file)), { recursive: true });
  await writeFile(out(file), buf);
  console.log(`  ✓ public/${file} (${(buf.length / 1024).toFixed(1)} KB)`);
}

async function copyLocalFonts() {
  console.log('Copying self-hosted fonts…');
  const fonts = [
    ...[400, 500, 600, 700, 800].map((weight) => [
      `@fontsource/inter/files/inter-latin-${weight}-normal.woff2`,
      `assets/fonts/inter-latin-${weight}-normal.woff2`,
    ]),
    ...[400, 500, 600, 700].map((weight) => [
      `@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-${weight}-normal.woff2`,
      `assets/fonts/ibm-plex-sans-arabic-arabic-${weight}-normal.woff2`,
    ]),
  ];
  for (const [source, destination] of fonts) {
    await save(destination, await readFile(mod(source)));
  }
}

function monogram(size, radius) {
  return el(
    'div',
    { style: { width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundImage: GRADIENT, borderRadius: radius } },
    el('div', { style: { fontSize: size * 0.42, fontWeight: 800, color: '#ffffff', letterSpacing: -size * 0.02 } }, 'AB'),
  );
}

function ogImage(photo) {
  const chip = (label, color) =>
    el(
      'div',
      {
        style: {
          display: 'flex', alignItems: 'center', padding: '9px 15px', borderRadius: 999, flexShrink: 0,
          border: '1px solid rgba(255,255,255,0.14)', backgroundColor: 'rgba(255,255,255,0.05)',
          color: '#e2e8f0', fontSize: 18, fontWeight: 700, letterSpacing: 0.4, marginRight: 10, whiteSpace: 'nowrap',
        },
      },
      el('div', { style: { width: 9, height: 9, borderRadius: 999, backgroundColor: color, marginRight: 9 } }),
      label,
    );

  return el(
    'div',
    {
      style: {
        width: '100%', height: '100%', display: 'flex', fontFamily: 'Inter', backgroundColor: '#060912',
        backgroundImage:
          'radial-gradient(circle at 10% 0%, rgba(34,211,238,0.26), transparent 45%), radial-gradient(circle at 96% 100%, rgba(192,132,252,0.30), transparent 50%)',
      },
    },
    el(
      'div',
      { style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '54px 0 54px 64px', width: photo ? 810 : 1100 } },
      el(
        'div',
        { style: { display: 'flex', alignItems: 'center' } },
        monogram(52, 14),
        el('div', { style: { marginLeft: 16, fontSize: 24, fontWeight: 600, color: '#94a3b8' } }, 'ahmed-becetti.vercel.app'),
      ),
      el(
        'div',
        { style: { display: 'flex', flexDirection: 'column' } },
        el('div', { style: { fontSize: 90, fontWeight: 800, color: '#ffffff', letterSpacing: -3, lineHeight: 1 } }, 'Ahmed Becetti'),
        el(
          'div',
          { style: { marginTop: 14, fontSize: 25, fontWeight: 700, backgroundImage: GRADIENT, backgroundClip: 'text', color: 'transparent' } },
          'Independent Software Developer & Technology Entrepreneur',
        ),
      ),
      el(
        'div',
        { style: { display: 'flex' } },
        chip('BECETTI SECURITY', '#22d3ee'),
        chip('NEXORA AI', '#a78bfa'),
        chip('AURIX AI', '#f59e0b'),
        chip('GameVerse', '#34d399'),
        chip('11 PROJECTS', '#94a3b8'),
      ),
    ),
    photo
      ? el(
          'div',
          { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 390 } },
          el(
            'div',
            { style: { display: 'flex', padding: 6, borderRadius: 40, backgroundImage: GRADIENT, boxShadow: '0 30px 80px rgba(34,211,238,0.25)' } },
            el('img', { src: photo, width: 318, height: 318, style: { borderRadius: 34, objectFit: 'contain' } }),
          ),
        )
      : null,
  );
}

function appIcon(size) {
  return el(
    'div',
    { style: { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundImage: GRADIENT, fontFamily: 'Inter' } },
    el('div', { style: { fontSize: size * 0.38, fontWeight: 800, color: '#ffffff', letterSpacing: -size * 0.015 } }, 'AB'),
  );
}

const REQUIRED_PACK = [
  'public/index.html',
  'public/ar/index.html',
  'public/fr/index.html',
  'public/404.html',
  'public/assets/site.css',
  'public/favicon.svg',
  'public/robots.txt',
  'public/sitemap.xml',
  'public/site.webmanifest',
  'public/0c6eac1cd8319a585a1b85ae4f8562db.txt',
  'data/site.json',
  'data/projects.json',
  'scripts/render-pages.mjs',
];

async function unpack() {
  console.log('Unpacking site files…');
  const dir = path.join(root, 'packed');
  let names;
  try {
    names = (await readdir(dir)).filter((n) => n.startsWith('files')).sort();
  } catch {
    throw new Error('packed/ is missing — the deployment payload is incomplete');
  }
  if (!names.length) throw new Error('packed/ contains no manifest files');
  const seen = new Set();
  for (const name of names) {
    const raw = await readFile(path.join(dir, name), 'utf8');
    for (const entry of raw.split(';')) {
      if (!entry.trim()) continue;
      const i1 = entry.indexOf('|');
      const i2 = entry.indexOf('|', i1 + 1);
      if (i1 < 0 || i2 < 0) throw new Error('malformed pack entry in ' + name);
      const rel = entry.slice(0, i1);
      const sha = entry.slice(i1 + 1, i2);
      const payload = entry.slice(i2 + 1);
      const isBrotli = payload.startsWith('br:');
      const b64 = isBrotli ? payload.slice(3) : payload;
      let buf;
      try {
        const compressed = Buffer.from(b64, 'base64');
        buf = isBrotli ? brotliDecompressSync(compressed) : gunzipSync(compressed);
      } catch (e) {
        throw new Error('corrupt pack entry for ' + rel + ': ' + e.message);
      }
      const got = createHash('sha256').update(buf).digest('hex');
      if (got !== sha) throw new Error('checksum mismatch for ' + rel);
      const dest = path.resolve(root, rel);
      if (dest !== root && !dest.startsWith(root + path.sep)) throw new Error('unsafe pack path: ' + rel);
      await mkdir(path.dirname(dest), { recursive: true });
      await writeFile(dest, buf);
      seen.add(rel);
      console.log('  OK unpacked ' + rel + ' (' + (buf.length / 1024).toFixed(1) + ' KB)');
    }
  }
  const missing = REQUIRED_PACK.filter((x) => !seen.has(x));
  if (missing.length) throw new Error('pack is missing: ' + missing.join(', '));
}

async function verifyProjectMedia() {
  const { projects } = JSON.parse(await readFile(path.join(root, 'data/projects.json'), 'utf8'));
  const paths = new Set();
  for (const project of projects) {
    if (project.icon) paths.add(project.icon);
    if (project.cover?.src) paths.add(project.cover.src);
    for (const image of project.screenshots || []) if (image.src) paths.add(image.src);
    for (const video of project.videos || []) {
      if (video.poster) paths.add(video.poster);
      if (video.provider === 'local') paths.add(video.src);
    }
  }
  for (const asset of paths) {
    if (!asset.startsWith('/')) throw new Error(`Project media path must be local: ${asset}`);
    const target = path.resolve(root, 'public', asset.slice(1));
    if (!target.startsWith(path.join(root, 'public') + path.sep)) throw new Error(`Unsafe project media path: ${asset}`);
    try { await access(target); }
    catch { throw new Error(`Project media file is missing: public${asset}`); }
  }
  console.log(`Verified ${paths.size} local project-media assets.`);
}

async function optimizeProjectImages() {
  const publicRoot = path.join(root, 'public');
  const documents = [];
  async function collect(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) await collect(file);
      else if (entry.isFile() && entry.name.endsWith('.html')) documents.push(file);
    }
  }
  await collect(publicRoot);
  const sources = new Set();
  const pattern = /((?:\ssrc=|\sposter=)(['"]))((?:\/assets\/projects\/)[^'"]+\.png)(\2)/gi;
  for (const file of documents) {
    const html = await readFile(file, 'utf8');
    for (const match of html.matchAll(pattern)) sources.add(match[3]);
  }
  let originalBytes = 0;
  let optimizedBytes = 0;
  for (const source of sources) {
    const input = path.join(publicRoot, source.slice(1));
    const relative = source.slice('/assets/'.length).replace(/\.png$/i, '.webp');
    const target = path.join(publicRoot, 'assets/optimized', relative);
    const original = await readFile(input);
    const originalInfo = await sharp(original).metadata();
    const optimized = await sharp(original).rotate().webp({ quality: 88, effort: 6, smartSubsample: true }).toBuffer();
    const outputInfo = await sharp(optimized).metadata();
    if (outputInfo.width !== originalInfo.width || outputInfo.height !== originalInfo.height) throw new Error(`Project image dimensions changed: ${source}`);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, optimized);
    originalBytes += original.length;
    optimizedBytes += optimized.length;
  }
  for (const file of documents) {
    const html = await readFile(file, 'utf8');
    const updated = html.replace(pattern, (_, prefix, quote, source, closing) => `${prefix}/assets/optimized/${source.slice('/assets/'.length).replace(/\.png$/i, '.webp')}${closing}`);
    if (updated !== html) await writeFile(file, updated);
  }
  console.log(`  ✓ optimized ${sources.size} full-frame project PNGs: ${originalBytes} → ${optimizedBytes} bytes; originals retained for links and downloads`);
}

async function optimizeAssistantPortrait() {
  const source = out('images/programming-assistant.png');
  const destination = out('images/programming-assistant.webp');
  await access(source).catch(() => { throw new Error('Missing programming assistant image'); });
  const original = await readFile(source);
  const optimized = await sharp(original).rotate().webp({ quality: 88, effort: 6, smartSubsample: true }).toBuffer();
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, optimized);
  const metadata = await sharp(optimized).metadata();
  if (metadata.width !== 1254 || metadata.height !== 1254) throw new Error('Optimized assistant portrait dimensions changed');
  console.log(`  ✓ optimized Steven portrait: ${original.length} → ${optimized.length} bytes (full ${metadata.width}×${metadata.height})`);
}

async function main() {
  await unpack();
  await verifyProjectMedia();
  await optimizeAssistantPortrait();
  const { generatePortfolioPages } = await import(new URL('./render-pages.mjs', import.meta.url));
  await generatePortfolioPages(root);
  await optimizeProjectImages();
  await copyLocalFonts();
  console.log('Building images…');
  const { default: satori } = await import('satori');
  const { initWasm, Resvg } = await import('@resvg/resvg-wasm');
  await initWasm(await readFile(mod('@resvg/resvg-wasm/index_bg.wasm')));

  const inter = (w) => readFile(mod(`@fontsource/inter/files/inter-latin-${w}-normal.woff`));
  const fonts = [
    ...(await Promise.all([500, 600, 700, 800].map(async (w) => ({ name: 'Inter', data: await inter(w), weight: w, style: 'normal' })))),
  ];

  // Use the owner-confirmed local photo, without depending on GitHub availability.
  const photo = `data:image/jpeg;base64,${(await readFile(out('images/ahmed-becetti.jpg'))).toString('base64')}`;
  const jobs = [
    ['og-image.png', () => ogImage(photo), 1200, 630],
    ['apple-touch-icon.png', () => appIcon(180), 180, 180],
    ['icons/icon-192.png', () => appIcon(192), 192, 192],
    ['icons/icon-512.png', () => appIcon(512), 512, 512],
  ];
  for (const [file, make, width, height] of jobs) {
    try {
      const svg = await satori(make(), { width, height, fonts });
      const png = new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng();
      await save(file, Buffer.from(png));
    } catch (e) {
      console.warn(`  ! ${file} failed: ${e.message}`);
    }
  }
}

async function bootstrap() {
  await main();
  process.exit(0);
}
bootstrap().catch(fail);
