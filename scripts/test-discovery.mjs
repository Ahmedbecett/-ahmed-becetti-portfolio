import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd();
const {projects}=JSON.parse(await readFile('data/projects.json','utf8'));
const site=JSON.parse(await readFile('data/site.json','utf8'));
const sitemap=await readFile('public/sitemap.xml','utf8');
for (const lang of ['en','ar','fr']) {
 const pre=lang==='en'?'':`/${lang}`;
 const list=await readFile(path.join(root,'public',pre,'discover/index.html'),'utf8');
 assert(list.includes(`lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}"`));
 assert(list.includes('id="discovery-search"') && list.includes('id="discovery-category"'));
 for (const p of projects) {
  const url=`${pre}/discover/${p.slug}/`;
  assert(list.includes(`href="${url}"`));
  assert(sitemap.includes(`<loc>${site.origin}${url}</loc>`));
  const html=await readFile(path.join(root,'public',url,'index.html'),'utf8');
  assert(html.includes(`rel="canonical" href="${site.origin}${url}"`));
  assert(html.includes('application/ld+json'));
  assert(html.includes('data-copy-promotion') && html.includes('/assets/sharing.js'));
  assert(html.includes('mailto:ahmedbecetti41@gmail.com'));
  for (const network of ['linkedin.com','facebook.com','twitter.com','reddit.com','wa.me']) assert(html.includes(network));
  if(!['becetti-security','gameverse'].includes(p.slug)) {
    const expected={en:'Availability not specified',ar:'حالة الإتاحة غير محددة',fr:'Disponibilité non précisée'}[lang];
    assert(html.includes(`<p class="status">${expected}`));
  }
 }
 console.log(`✓ ${lang}: ${projects.length} discovery profiles, search, canonicals, sharing and sitemap`);
}
assert.equal((sitemap.match(/<!-- DISCOVERY START -->/g)||[]).length,1);
