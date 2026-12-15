import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const site=JSON.parse(await readFile('data/site.json','utf8'));
const {projects}=JSON.parse(await readFile('data/projects.json','utf8'));
const sitemap=await readFile('public/sitemap.xml','utf8');
for(const lang of ['en','ar','fr']){
 const pre=lang==='en'?'':`${lang}/`,url=`/${pre}inquire/`;
 const page=await readFile(path.join('public',pre,'inquire/index.html'),'utf8');
 assert(page.includes(`action="${site.formspreeEndpoint}" method="POST"`));
 for(const f of ['name','email','project','inquiry_type','message'])assert(page.includes(`name="${f}"`));
 assert(page.includes('type="checkbox" required'));
 assert(page.includes('mailto:ahmedbecetti41@gmail.com'));
 assert(page.includes('/assets/inquiry.js'));
 assert(sitemap.includes(`<loc>${site.origin}${url}</loc>`));
 const privacy=await readFile(path.join('public',pre,'privacy/index.html'),'utf8');assert(privacy.includes('id="direct-inquiry-privacy"'));assert(privacy.includes('formspree.io/legal/privacy-policy/'));
 for(const p of projects){const html=await readFile(path.join('public',pre,'discover',p.slug,'index.html'),'utf8');assert(html.includes(`href="${url}?project=${p.slug}"`));}
 console.log(`✓ ${lang}: localized form, privacy, email fallback, project links and sitemap`);
}
