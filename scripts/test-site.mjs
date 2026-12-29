// Lightweight production-output checks. Run after `npm run build`.
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const langs = ['en', 'ar', 'fr'];
const pages = { en: 'public/index.html', ar: 'public/ar/index.html', fr: 'public/fr/index.html' };
const langPaths = { en: '/', ar: '/ar/', fr: '/fr/' };
const exists = async (file) => access(file).then(() => true, () => false);
const outputImagePath = (source) => source.startsWith('/assets/projects/') && source.toLowerCase().endsWith('.png') ? `/assets/optimized/${source.slice('/assets/'.length).replace(/\.png$/i, '.webp')}` : source;
const htmlEscape = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const removedArabicAlias = String.fromCharCode(0x0623, 0x062D, 0x0645, 0x062F, 0x20, 0x0628, 0x0633, 0x062A, 0x064A);

const catalog = JSON.parse(await readFile(path.join(root, 'data/projects.json'), 'utf8'));
const site = JSON.parse(await readFile(path.join(root, 'data/site.json'), 'utf8'));
const acquisitions = JSON.parse(await readFile(path.join(root, 'data/acquisitions.json'), 'utf8'));
assert(catalog.projects.length > 0, 'the project catalog must not be empty');
assert.equal(new Set(catalog.projects.map((project) => project.slug)).size, catalog.projects.length, 'project slugs must be unique');
const aurix = catalog.projects.find((project) => project.slug === 'aurix-ai');
assert(aurix, 'the AURIX AI project profile must be retained');
assert.equal((aurix.videos || []).length, 0, 'AURIX AI must not imply a supplied video demo');

const css = await readFile(path.join(root, 'public/assets/site.css'), 'utf8');
assert.match(css, /prefers-color-scheme:\s*light/, 'light mode must follow the OS preference');
const enhanceCss = await readFile(path.join(root, 'public/assets/enhance.css'), 'utf8');
// Header scroll background must be owned by site.css alone (dark + light),
// and enhance.css must NOT set a background on the scrolled header, so the
// result never depends on CSS file load order (prevents the black rectangle).
assert.match(css, /\.site-header\.is-scrolled\s*\{[^}]*background:\s*rgba\(6,\s*9,\s*18/, 'site.css must own the dark scrolled header background');
assert.match(css, /@media\s*\(prefers-color-scheme:\s*light\)\s*\{(?:[^{}]|\{[^}]*\})*\.site-header\.is-scrolled\s*\{[^}]*rgba\(248,\s*250,\s*254/, 'site.css must own the light scrolled header background in light mode');
assert.doesNotMatch(enhanceCss, /\.site-header\.is-scrolled\s*\{[^}]*background:/, 'enhance.css must not set a background on the scrolled header (site.css owns it)');
assert.match(css, /prefers-reduced-motion:\s*reduce/, 'reduced-motion preference must be respected');
assert.match(css, /\.project-cover img\s*\{[^}]*object-fit:\s*contain/, 'project covers must not crop images');
assert.match(css, /\.project-icon img\s*\{[^}]*object-fit:\s*contain/, 'project icons must not crop images');
assert.match(css, /\.portrait-frame img\s*\{[^}]*height:\s*auto;[^}]*object-fit:\s*contain/, 'portrait images must not be cropped');
assert.match(css, /\.portrait-lights\s*\{[^}]*animation:\s*portrait-orbit/, 'the portrait needs orbiting edge lights');
assert.doesNotMatch(css, /\.hero-welcome\s*\{/, 'the welcome line styles should be removed');
assert.match(css, /\.float-chip\s*\{[^}]*animation:\s*float/, 'the portrait badges should float');
assert.match(css, /\.hero-name\s*\{[^}]*animation:\s*name-glow/, 'the name should glow');
assert.match(css, /max-width:\s*680px/, 'mobile breakpoint must be present');
assert.match(css, /\.projects-grid[\s\S]*?grid-template-columns:\s*1fr/, 'project cards must collapse to one column on mobile');
assert.doesNotMatch(css, /@import\s+url\(['"]?https?:/i, 'CSS must not import external stylesheets');

// DIGITAL UNIVERSE layer: styles + interaction script must exist and be safe.
const universeCss = await readFile(path.join(root, 'public/assets/universe.css'), 'utf8');
const universeJs = await readFile(path.join(root, 'public/assets/universe.js'), 'utf8');
assert.match(universeCss, /\.universe-grid\s*\{[^}]*grid-template-columns:\s*repeat\(3/, 'universe.css must define the three-column grid');
assert.match(universeCss, /prefers-reduced-motion:\s*reduce/, 'universe.css must respect reduced motion');
assert.match(universeCss, /prefers-color-scheme:\s*light/, 'universe.css must define light mode');
assert.match(universeJs, /ab_universe_sound/, 'universe.js must track the opt-in sound preference');
assert.match(universeJs, /speechSynthesis/, 'universe.js must use the Web Speech API for the robot voice');
assert.match(universeJs, /setSound\(!soundEnabled\(\)\)/, 'universe.js must gate audio behind the explicit toggle');

const expectedFonts = [
  'inter-latin-400-normal.woff2', 'inter-latin-500-normal.woff2', 'inter-latin-600-normal.woff2',
  'inter-latin-700-normal.woff2', 'inter-latin-800-normal.woff2',
  'ibm-plex-sans-arabic-arabic-400-normal.woff2', 'ibm-plex-sans-arabic-arabic-500-normal.woff2',
  'ibm-plex-sans-arabic-arabic-600-normal.woff2', 'ibm-plex-sans-arabic-arabic-700-normal.woff2',
];
for (const font of expectedFonts) assert(await exists(path.join(root, 'public/assets/fonts', font)), `missing self-hosted font ${font}`);

const projectLinkUrls = new Set(catalog.projects.flatMap((project) => (project.links || []).map((link) => link.url)));
const socialUrls = ['https://github.com/Ahmedbecett', 'https://www.linkedin.com/in/ahmed-becetti-90a64b311?utm_source=share_via&utm_content=profile&utm_medium=member_android', 'https://x.com/skanpo45199', 'https://www.instagram.com/skanpo0?hvrq=Y2g4dDMzNmlsYnBn', 'https://wa.me/213784302071'];
const structuredSocialUrls = ['https://github.com/Ahmedbecett', 'https://www.linkedin.com/in/ahmed-becetti-90a64b311', 'https://x.com/skanpo45199', 'https://www.instagram.com/skanpo0'];
for (const project of catalog.projects) {
  assert.match(project.slug, /^[a-z0-9-]+$/);
  for (const lang of langs) {
    assert(project.description[lang]?.trim(), `${project.slug} is missing ${lang} description`);
    assert(project.purpose[lang]?.trim(), `${project.slug} is missing ${lang} purpose`);
    assert(project.features[lang]?.length, `${project.slug} is missing ${lang} documented capabilities`);
    assert(project.status[lang]?.trim(), `${project.slug} is missing ${lang} status text`);
  }
  for (const link of project.links || []) assert.match(link.url, /^https:\/\//, `non-HTTPS project link: ${project.slug}`);
  assert(project.icon?.startsWith('/'), `${project.slug} needs a local app/project image`);
  assert(project.cover?.src?.startsWith('/'), `${project.slug} needs a local visible project cover`);
  for (const lang of langs) assert(project.cover.alt?.[lang], `${project.slug} cover needs ${lang} alt text`);
}

for (const lang of langs) {
  const rel = pages[lang];
  const html = await readFile(path.join(root, rel), 'utf8');
  assert(!html.includes(removedArabicAlias), `${rel} still contains the removed Arabic alias`);
  assert.doesNotMatch(html, /alternateName\s*:/, `${rel} must not advertise the removed alias in structured data`);
  assert.match(html, new RegExp(`<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`));
  assert.match(html, /<title>[^<]+<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]+">/);
  assert.match(html, /<meta name="author" content="Ahmed Becetti">/);
  assert.match(html, /<meta name="robots" content="index, follow/);
  assert.match(html, /<meta name="color-scheme" content="light dark">/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${site.origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${langPaths[lang] === '/' ? '/' : langPaths[lang]}">`));
  assert.match(html, /<meta property="og:title"/);
  assert.match(html, /<meta property="og:description"/);
  assert.match(html, /<meta property="og:image"/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
  for (const alternate of ['en', 'ar', 'fr', 'x-default']) assert.match(html, new RegExp(`hreflang="${alternate}"`));
  assert.match(html, /id="ab-language-redirect"/);
  assert.match(html, /localStorage\.getItem\('ab_lang'\)/);
  assert.equal((html.match(/data-font-preload/g) || []).length, 1, 'each locale should preload exactly one local font');
  const languageCode = html.match(/<script id="ab-language-redirect">([\s\S]*?)<\/script>/)?.[1];
  assert(languageCode, `${rel} is missing the language bootstrap`);
  const redirects = (pathname, languages, saved) => {
    const results = [];
    const window = { location: { pathname, replace: (url) => results.push(url) }, localStorage: { getItem: () => saved } };
    vm.runInNewContext(languageCode, { window, navigator: { languages, language: languages?.[0] || 'en' } });
    return results;
  };
  assert.deepEqual(redirects('/', ['en-US'], 'ar'), ['/ar/'], 'saved language must win');
  assert.deepEqual(redirects('/', ['de-DE', 'ar-DZ'], null), ['/ar/'], 'first supported browser language should be selected');
  assert.deepEqual(redirects('/', ['de-DE'], null), ['/fr/'], 'unsupported languages should use the French fallback');
  assert.deepEqual(redirects('/ar/', ['en-US'], null), [], 'explicit localized URLs must remain stable');
  assert.doesNotMatch(html, /avatars\.githubusercontent\.com/, `${rel} must use the local profile photo`);
  assert.match(html, /<img src="\/images\/ahmed-becetti\.jpg"[^>]*alt="[^"]+"/, `${rel} should use the owner-confirmed local photo`);
  assert(html.includes('class="robot-host"') && html.includes('robot-typed'), `${rel} needs the welcome robot`);
  assert.equal((html.match(/class="portrait-person"/g) || []).length, 1, `${rel} must show a single portrait`);
  assert(html.includes('class="portrait-frame"><span class="portrait-lights"'), `${rel} portrait needs orbiting lights`);
  assert(!/programming-assistant|portrait-name/.test(html) && !html.includes('>Steven<'), `${rel} must not reference the removed assistant image`);
  const optimizedProjectImages = [...html.matchAll(/<img\b[^>]*\bsrc="(\/assets\/optimized\/projects\/[^\"]+\.webp)"/g)].map(match => match[1]);
  assert(optimizedProjectImages.length > 0, `${rel} must use optimized project images`);
  for (const optimizedUrl of optimizedProjectImages) {
    const originalUrl = optimizedUrl.replace('/assets/optimized/', '/assets/').replace(/\.webp$/, '.png');
    const optimizedPath = path.join(root, 'public', optimizedUrl.slice(1));
    const originalPath = path.join(root, 'public', originalUrl.slice(1));
    assert(await exists(optimizedPath), `${rel} missing ${optimizedUrl}`);
    assert(await exists(originalPath), `${rel} must retain original image ${originalUrl}`);
    const [optimizedInfo, originalInfo] = await Promise.all([sharp(optimizedPath).metadata(), sharp(originalPath).metadata()]);
    assert.equal(optimizedInfo.width, originalInfo.width, `${optimizedUrl} width must remain full-frame`);
    assert.equal(optimizedInfo.height, originalInfo.height, `${optimizedUrl} height must remain full-frame`);
  }
  assert.match(html, /class="hero-name"[^>]*>Ahmedbecetti<\/span>/, `${rel} should display the requested name`);
  assert.match(html, /<details class="side-menu"><summary[^>]*aria-label="[^"]+"/, `${rel} requires an accessible menu toggle`);
  const side = html.match(/<details class="side-menu">[\s\S]*?<\/details>/)?.[0];
  assert(side && (side.match(/<summary[^>]*><span><\/span><span><\/span><span><\/span>/) || []).length === 1, `${rel} needs a three-line menu`);
  assert(!html.includes('aria-label="Microsoft Store — GameVerse"'), `${rel} must not label GameVerse's own store as Microsoft Store`);
  assert(side.includes('href="#opportunities"'), `${rel} menu should link to business opportunities`);
  assert.equal((html.match(/id="opportunities"/g) || []).length, 1, `${rel} needs one business section`);
  const available = catalog.projects.filter(project => acquisitions[project.slug]?.status === 'available').length;
  const unknown = catalog.projects.filter(project => !acquisitions[project.slug] || acquisitions[project.slug].status === 'unknown').length;
  const notForSale = catalog.projects.filter(project => acquisitions[project.slug]?.status === 'not_for_sale').length;
  assert.equal((html.match(/sale-status--available/g) || []).length, available * 2, `${rel} should mark each confirmed opportunity in the portfolio and business section`);
  assert.equal((html.match(/sale-status--unknown/g) || []).length, unknown, `${rel} must not invent the status of unconfirmed projects`);
  assert.equal((html.match(/sale-status--not_for_sale/g) || []).length, notForSale, `${rel} should distinguish confirmed not-for-sale projects`);
  assert(html.includes('https://www.sideprojectors.com/project/117512/becetti-security'), `${rel} needs the acquisition listing`);
  assert(side.includes('href="#inquiry"'), `${rel} menu should link to inquiries`);
  assert(side.includes(`href="${langPaths[lang]}privacy/"`), `${rel} menu needs the privacy page`);
  assert.equal((html.match(/class="featured-card"/g) || []).length, 3, `${rel} requires exactly three selected projects`);
  // DIGITAL UNIVERSE: three pillars, real assets, opt-in audio, VideoGame schema.
  assert.match(html, /<link rel="stylesheet" href="\/assets\/universe.css">/, `${rel} must load universe.css`);
  assert.match(html, /<script src="\/assets\/universe\.js" defer><\/script>/, `${rel} must load universe.js`);
  assert.match(html, /class="universe-grid reveal"[^>]*data-stagger/, `${rel} needs the three-pillar universe grid`);
  assert.match(html, /u-pillar--profile/, `${rel} needs the personal profile pillar`);
  assert.match(html, /u-pillar--apps/, `${rel} needs the applications pillar`);
  assert.match(html, /u-pillar--game/, `${rel} needs the GAMEVERSE pillar`);
  assert.match(html, /data-robot-speak/, `${rel} needs the interactive robot`);
  assert.match(html, /class="u-play"/, `${rel} needs the GAMEVERSE PLAY NOW action`);
  for (const slug of ['becetti-security', 'nexora-ai', 'aurix-ai', 'holocall']) {
    assert(html.includes(`class="u-app-card" href="#${slug}"`), `${rel} applications pillar must include ${slug}`);
  }
  assert.match(html, /VideoGame/, `${rel} structured data must include a VideoGame entry for GameVerse`);
  for (const slug of ['becetti-security', 'nexora-ai', 'gameverse']) assert(html.includes(`href="#${slug}"`), `${rel} selected work must link to ${slug}`);
  assert.match(html, /<form class="inquiry-form" action="mailto:ahmedbecetti41@gmail.com"/, `${rel} inquiry form must open the email client`);
  assert.match(html, /encodeURIComponent\(String\(data.get\('subject'\)/, `${rel} inquiry must safely encode its subject`);
  assert.match(html, /event.key === 'Escape'/, `${rel} menu must close on Escape`);
  const behavior = html.match(/<script>\s*(\(function \(\) \{\s*var menu = document.querySelector\('\.side-menu'\);[\s\S]*?)<\/script>/)?.[1];
  assert(behavior, `${rel} needs menu and inquiry behavior`);
  const handlers = {}; const menuHandlers = {}; let focused = false;
  const menu = { open: true, addEventListener: (name, cb) => menuHandlers[name] = cb, contains: () => false, querySelector: () => ({ focus: () => { focused = true; } }) };
  const form = { addEventListener: (name, cb) => handlers['form:' + name] = cb };
  const document = { querySelector: (selector) => selector === '.side-menu' ? menu : selector === '.inquiry-form' ? form : null, addEventListener: (name, cb) => handlers[name] = cb };
  const window = { location: { href: '' } };
  class FormDataStub { get(key) { return { name: 'Test User', subject: 'A & B', message: 'Hello\nWorld' }[key]; } }
  vm.runInNewContext(behavior, { document, window, FormData: FormDataStub, encodeURIComponent });
  handlers.keydown({ key: 'Escape' });
  assert(!menu.open && focused, `${rel} Escape should close the menu and return focus`);
  menu.open = true; menuHandlers.click({ target: { closest: () => true } });
  assert(!menu.open, `${rel} choosing a menu link should close the menu`);
  let prevented = false; handlers['form:submit']({ preventDefault: () => { prevented = true; } });
  assert(prevented && window.location.href.includes('subject=A%20%26%20B') && window.location.href.includes('body=Test%20User%0A%0AHello%0AWorld'), `${rel} inquiry should prepare an encoded email draft`);

  const privacy = await readFile(path.join(root, 'public', langPaths[lang].slice(1), 'privacy/index.html'), 'utf8');
  assert.match(privacy, new RegExp(`<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`));
  assert(privacy.includes(`href="${site.origin}${langPaths[lang]}privacy/"`), `${rel} privacy canonical URL is missing`);
  assert(privacy.includes('mailto:ahmedbecetti41@gmail.com'), `${rel} privacy page needs a contact`);

  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/, 'fonts should be self-hosted');
  assert.match(html, /aria-current="page"/, 'active language should be marked accessibly');
  const contactBlock = html.match(/<div class="contact-grid">[\s\S]*?<\/div>/)?.[0];
  assert(contactBlock, `${rel} is missing contact links`);
  assert.equal((contactBlock.match(/class="contact-item"/g) || []).length, 2);
  for (const destination of ['mailto:ahmedbecetti41@gmail.com', 'tel:+213784302071']) assert(contactBlock.includes(`href="${destination}"`));
  assert.equal((contactBlock.match(/aria-label="[^"]+"/g) || []).length, 2, 'contact icons require accessible labels');
  assert.equal(contactBlock.replace(/<[^>]+>/g, '').trim(), '', 'contact links should be icon-only');
  const socialBlock = html.match(/<nav class="social-links"[\s\S]*?<\/nav>/)?.[0];
  assert(socialBlock, `${rel} is missing the social icon group`);
  assert.equal((socialBlock.match(/class="social-link /g) || []).length, 5, `${rel} should show five social/contact icons`);
  for (const url of socialUrls) assert(socialBlock.includes(`href="${htmlEscape(url)}"`), `${rel} is missing social link ${url}`);
  assert.equal(socialBlock.replace(/<[^>]+>/g, '').trim(), '', `${rel} should not display raw social URLs or handles`);
  assert.match(html, /class="wa-fab" href="https:\/\/wa\.me\/213784302071/);

  const schemaText = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert(schemaText, `${rel} is missing JSON-LD`);
  const schema = JSON.parse(schemaText);
  const graph = schema['@graph'];
  const person = graph.find((entry) => entry['@type'] === 'Person');
  const apps = graph.filter((entry) => entry['@type'] === 'SoftwareApplication');
  assert(person, `${rel} is missing Person schema`);
  assert.match(person.jobTitle, /Software Developer|مطوّر|Développeur/);
  for (const url of structuredSocialUrls) assert(person.sameAs.includes(url), `${rel} Person schema is missing ${url}`);
  assert.equal(apps.length, catalog.projects.length, `${rel} should include one SoftwareApplication node per profiled project`);
  for (const project of catalog.projects) {
    const article = html.match(new RegExp(`<article id="${project.slug}"[\\s\\S]*?<\\/article>`))?.[0];
    assert(article, `${rel} is missing the ${project.slug} detail section`);
    assert(article.includes(`<h3 id="project-title-${project.slug}">${htmlEscape(project.name)}</h3>`), `${project.slug} is missing its localized card heading`);
    assert.match(article, /<details class="project-details">[\s\S]*?<summary>/, `${project.slug} needs a native details section`);
    assert.match(article, /<ul class="feature-list">[\s\S]*?<\/ul>/, `${project.slug} needs documented capabilities`);
    assert(article.includes(`src=\"${htmlEscape(outputImagePath(project.cover.src))}\"`) || article.includes(`src=\"${htmlEscape(project.cover.src)}\"`), `${project.slug} is missing its visible project cover`);
    if (project.icon !== project.cover.src) assert(article.includes(`src=\"${htmlEscape(outputImagePath(project.icon))}\"`) || article.includes(`src=\"${htmlEscape(project.icon)}\"`), `${project.slug} is missing its app icon`);
    for (const image of project.screenshots || []) assert(article.includes(`src=\"${htmlEscape(outputImagePath(image.src))}\"`) || article.includes(`src=\"${htmlEscape(image.src)}\"`), `${project.slug} is missing supplied project media`);
    const videos = project.videos || [];
    const videoPlayers = (article.match(/<video\b/g) || []).length + (article.match(/<iframe\b/g) || []).length;
    assert.equal(videoPlayers, videos.length, `${project.slug} video players should match supplied videos`);
    for (const video of videos) {
      assert(article.includes(htmlEscape(video.title[lang])), `${project.slug} is missing a localized video title`);
      assert(!/\bautoplay\b/i.test(article), `${project.slug} should not autoplay media`);
      if (video.provider === 'drive' || video.provider === 'local') assert.match(article, /preload="none"/);
      if (video.poster) assert(article.includes(`poster=\"${htmlEscape(outputImagePath(video.poster))}\"`) || article.includes(`poster=\"${htmlEscape(video.poster)}\"`), `${project.slug} is missing its video poster`);
    }
    const app = apps.find((entry) => entry.name === project.name);
    assert(app, `${rel} is missing schema for ${project.name}`);
    assert.equal(app.creator['@id'], `${site.origin}/#person`);
    assert.equal(app.url, `${site.origin}${langPaths[lang]}#${project.slug}`);
    assert(Array.isArray(app.featureList) && app.featureList.length > 0);
  }

  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const duplicateIds = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]).filter((id, index, all) => all.indexOf(id) !== index);
  assert.deepEqual(duplicateIds, [], `${rel} contains duplicate ids`);
  for (const match of html.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)) {
    const url = match[1];
    if (url.startsWith('#')) assert(ids.has(url.slice(1)), `${rel} has broken in-page reference ${url}`);
    else if (url.startsWith('/')) {
      let local = url.split(/[?#]/)[0];
      if (local === '/') local = '/index.html';
      else if (local.endsWith('/')) local += 'index.html';
      assert(await exists(path.join(root, 'public', local.replace(/^\//, ''))), `${rel} references missing local asset ${url}`);
    } else if (/^https?:/i.test(url)) {
      assert.match(url, /^https:\/\//i, `${rel} uses insecure external URL ${url}`);
    } else if (!/^(mailto:|tel:)/i.test(url)) {
      assert.fail(`${rel} contains an unsupported URL ${url}`);
    }
  }
  assert.equal((html.match(/class="project-details"/g) || []).length, catalog.projects.length, `${rel} should have all project details expandable`);
  assert.equal((html.match(/class="project-icon"/g) || []).length, catalog.projects.length, `${rel} should have a mark for every project`);
  console.log(`✓ ${rel}: SEO, language controls, JSON-LD, ${catalog.projects.length} project profiles and internal links`);
}

for (const project of catalog.projects) for (const video of project.videos || []) {
  if (video.provider === 'local') {
    assert(video.src.startsWith(`/assets/projects/${project.slug}/`), `video assigned to wrong project: ${video.src}`);
    const bytes = await readFile(path.join(root, 'public', video.src));
    assert(bytes.length > 1000 && bytes.toString('ascii', 4, 8) === 'ftyp', `invalid MP4: ${video.src}`);
  }
}
for (const url of projectLinkUrls) assert.match(url, /^https:\/\//);
const sitemap = await readFile(path.join(root, 'public/sitemap.xml'), 'utf8');
for (const lang of langs) {
  assert(sitemap.includes(`${site.origin}${langPaths[lang]}`), `sitemap is missing ${lang}`);
  assert(sitemap.includes(`${site.origin}${langPaths[lang]}privacy/`), `sitemap is missing ${lang} privacy page`);
}
const manifestText = await readFile(path.join(root, 'public/site.webmanifest'), 'utf8');
assert(!manifestText.includes(removedArabicAlias), 'site manifest still contains the removed Arabic alias');
const manifest = JSON.parse(manifestText);
assert.match(manifest.name, /Independent Software Developer & Technology Entrepreneur/);
const robots = await readFile(path.join(root, 'public/robots.txt'), 'utf8');
assert(robots.includes(`${site.origin}/sitemap.xml`), 'robots.txt should reference the sitemap');
if (site.googleSearchConsoleVerification) {
  for (const rel of Object.values(pages)) {
    const html = await readFile(path.join(root, rel), 'utf8');
    assert(html.includes(`name="google-site-verification" content="${htmlEscape(site.googleSearchConsoleVerification)}"`));
  }
}
for (const file of ['public/images/ahmed-becetti.jpg', 'public/og-image.png', 'public/apple-touch-icon.png', 'public/icons/icon-192.png', 'public/icons/icon-512.png']) {
  assert(await exists(path.join(root, file)), `missing generated asset ${file}`);
}
console.log(`✓ Site checks passed for ${catalog.projects.length} projects in ${langs.length} languages.`);
console.log(`✓ Public project links in catalog: ${projectLinkUrls.size}; external HTTP status checks are performed separately.`);
