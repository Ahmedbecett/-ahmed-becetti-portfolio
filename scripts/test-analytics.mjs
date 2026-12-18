import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const site=JSON.parse(await readFile('data/site.json','utf8'));
assert.match(site.ga4MeasurementId,/^G-[A-Z0-9]+$/);
const pages=['public/index.html','public/ar/index.html','public/fr/index.html','public/privacy/index.html','public/ar/privacy/index.html','public/fr/privacy/index.html','public/discover/index.html','public/ar/discover/becetti-security/index.html','public/fr/discover/gameverse/index.html'];
for(const file of pages){const html=await readFile(path.resolve(file),'utf8');assert.equal((html.match(/src="\/assets\/analytics\.js"/g)||[]).length,1,`${file} needs exactly one analytics bundle`);assert(html.includes(`data-measurement-id="${site.ga4MeasurementId}"`));assert(html.includes(`data-production-origin="${site.origin}"`));if(file.includes('/privacy/')) assert(html.includes('id="analytics-privacy"'));}
const js=await readFile('public/assets/analytics.js','utf8');
assert(js.includes("location.origin !== productionOrigin"));
assert(js.includes("read() !== 'granted'"));
assert(js.includes('contact_draft_click'));
console.log('✓ GA4 consent bundle appears once on portfolio, privacy and discovery pages');
