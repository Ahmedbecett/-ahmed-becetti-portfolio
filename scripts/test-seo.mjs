import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import path from 'node:path';
const site=JSON.parse(await readFile('data/site.json','utf8'));
const sitemap=await readFile('public/sitemap.xml','utf8');
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert.equal(new Set(urls).size,urls.length,'duplicate sitemap URL');
let schemas=0;
for(const url of urls){
 assert(url.startsWith(site.origin+'/'),`external sitemap URL ${url}`);
 const pathname=new URL(url).pathname;
 const file=path.join('public',pathname, 'index.html');
 const html=await readFile(file,'utf8');
 assert(html.includes(`rel="canonical" href="${url}"`),`canonical mismatch: ${url}`);
 assert.match(html,/<title>[^<]+<\/title>/,url);
 assert.match(html,/<meta name="description" content="[^"]+"/,url);
 for(const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {JSON.parse(match[1]);schemas++;}
 for(const match of html.matchAll(/<img\b([^>]+)>/g)) assert(/\balt="[^"]*"/.test(match[1]), `missing img alt in ${url}`);
 for(const match of html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+|\/images\/[^"?#]+)"/g)) await access(path.join('public',match[1]));
}
for(const l of ['en','ar','fr']){
 const pre=l==='en'?'':`/${l}`;const url=`${site.origin}${pre}/about/`;
 assert(urls.includes(url)); const html=await readFile(`public${pre}/about/index.html`,'utf8');
 for(const alt of ['en','fr','ar','x-default'])assert(html.includes(`hreflang="${alt}"`));
 assert(html.includes('BreadcrumbList')&&html.includes('ProfilePage'));
 assert(html.includes(`lang="${l}" dir="${l==='ar'?'rtl':'ltr'}"`));
 assert(html.includes('IntersectionObserver')&&html.includes(`classList.add('js')`),`${l} about page must ship the reveal observer`); assert(!html.includes('Steven'),'no removed person may appear on about pages');
 const home=await readFile(`public${pre}/index.html`,'utf8'); assert(/"dateCreated": "\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:[+-]\d{2}:\d{2}|Z)"/.test(home),`${l} dateCreated must be a full ISO 8601 datetime (UTC Z or offset)`); assert(/"dateModified": "\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:[+-]\d{2}:\d{2}|Z)"/.test(home),`${l} dateModified must be a full ISO 8601 datetime (UTC Z or offset)`); assert(home.includes('robot-host')&&home.includes('robot-typed'),`${l} home needs the welcome robot`); assert(home.includes('/assets/enhance.css')&&home.includes('/assets/enhance.js'),`${l} home must load the animation enhancement layer`); assert(/data-stagger/.test(home),`${l} home must enable staggered reveal groups`);
 const project=await readFile(`public${pre}/discover/becetti-security/index.html`,'utf8');assert(project.includes('BreadcrumbList')&&project.includes(`${site.origin}/#person`));
 const game=await readFile(`public${pre}/discover/gameverse/index.html`,'utf8');assert(game.includes('/assets/projects/gameverse/games.webp')&&game.includes('loading="lazy"'));
}
const config=JSON.parse(await readFile('vercel.json','utf8'));
const headers=config.headers.find(entry=>entry.source==='/(.*)').headers;
const header=key=>headers.find(item=>item.key.toLowerCase()===key.toLowerCase())?.value||'';
for(const key of ['X-Content-Type-Options','Strict-Transport-Security','Referrer-Policy','X-Frame-Options','Permissions-Policy'])assert(header(key),`missing security header ${key}`);
assert.match(config.buildCommand,/^npm run pack && npm run build && npm run test:all$/, 'Vercel must build from current sources through the test chain');
assert(config.buildCommand.length <= 256, 'Vercel buildCommand must stay within the 256-character schema limit');
const packageJson = JSON.parse(await readFile('package.json', 'utf8'));
assert.match(packageJson.scripts['test:all'], /^npm run test:site && npm run test:seo && /, 'test:all must run site and SEO checks');
assert(packageJson.scripts['test:all'].includes('npm run test:indexnow'), 'test:all must finish with the IndexNow check');
for(const route of ['/assets/(.*)','/images/(.*)','/icons/(.*)'])assert(config.headers.some(entry=>entry.source===route&&entry.headers.some(item=>item.key.toLowerCase()==='cache-control'&&item.value.includes('s-maxage='))),`missing cache policy ${route}`);
const csp=header('Content-Security-Policy');
for(const policy of ["default-src 'self'","object-src 'none'","base-uri 'self'",'accounts.google.com','www.googletagmanager.com','pagead2.googlesyndication.com','securepubads.g.doubleclick.net','googleads.g.doubleclick.net','formspree.io','www.googleapis.com','oauth2.googleapis.com','analyticsdata.googleapis.com','www.youtube-nocookie.com',"upgrade-insecure-requests"])assert(csp.includes(policy),`CSP missing ${policy}`);
const robots=await readFile('public/robots.txt','utf8');
for(const bot of ['OAI-SearchBot','PerplexityBot','Googlebot','Bingbot'])assert(robots.includes(`User-agent: ${bot}\nAllow: /`));
for(const bot of ['GPTBot','ClaudeBot','Google-Extended'])assert(robots.includes(`User-agent: ${bot}\nDisallow: /`));
const adsTxt=await readFile('public/ads.txt','utf8');
assert(adsTxt.includes('google.com, pub-6858364141205978, DIRECT,'),'ads.txt must declare the AdSense publisher record');
for(const l of ['en','ar','fr']){const home=await readFile(`public${l==='en'?'':'/'+l}/index.html`,'utf8');assert(home.includes('google-adsense-account')&&home.includes('ca-pub-6858364141205978'),`${l} home must declare the AdSense account meta`);assert(home.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6858364141205978'),`${l} home must load the AdSense script`);assert(home.includes('googletagmanager.com/gtm.js?id=GTM-WVJ2JCR5')&&home.includes('window.dataLayer=window.dataLayer||[]'),`${l} home must load the GTM snippet`);}
for(const p of ['public/privacy/index.html','public/ar/privacy/index.html','public/fr/privacy/index.html','public/404.html']){const pg=await readFile(p,'utf8');assert(pg.includes('googletagmanager.com/gtm.js?id=GTM-WVJ2JCR5'),`${p} must load the GTM snippet`);}
console.log(`✓ ${urls.length} sitemap pages: unique URLs, canonical, title, description, images, local assets; ${schemas} JSON-LD scripts parse`);
