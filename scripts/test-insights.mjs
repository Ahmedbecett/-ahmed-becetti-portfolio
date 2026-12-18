import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const articles=JSON.parse(await readFile('data/insights.json','utf8'));
const sitemap=await readFile('public/sitemap.xml','utf8');
const site=JSON.parse(await readFile('data/site.json','utf8'));
for(const lang of ['en','ar','fr']){
 const prefix=lang==='en'?'':`/${lang}`;
 const index=await readFile(path.join('public',prefix,'insights/index.html'),'utf8');
 for(const a of articles){const url=`${prefix}/insights/${a.slug}/`;assert(index.includes(`href="${url}"`));assert(sitemap.includes(`<loc>${site.origin}${url}</loc>`));const html=await readFile(path.join('public',url,'index.html'),'utf8');assert(html.includes(`lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}"`));assert(html.includes(`rel="canonical" href="${site.origin}${url}"`));assert(html.includes('"@type":"Article"'));assert(html.includes('/assets/analytics.js'));for(const slug of a.projects){assert(html.includes(`href="${prefix}/discover/${slug}/"`));const project=await readFile(path.join('public',prefix,'discover',slug,'index.html'),'utf8');assert(project.includes(`href="${url}"`));}}
 console.log(`✓ ${lang}: ${articles.length} guides with SEO, translations and two-way project links`);
}
