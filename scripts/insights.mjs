// Editorial content is maintained separately from project facts and generated at build time.
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const langs=['en','ar','fr'];
const prefix=l=>l==='en'?'':`/${l}`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const news={en:{title:'Technology news from Hacker News',notice:'Current top stories shared by the Hacker News community, not independently verified. Titles are shown in their original language and link to the Hacker News discussion; submission dates may differ from the original articles.'},ar:{title:'أخبار تقنية من Hacker News',notice:'أهم القصص المتداولة في مجتمع Hacker News وليست متحققًا منها بشكل مستقل. العناوين بلغتها الأصلية وروابطها تقود إلى النقاش؛ تاريخ المشاركة قد يختلف عن تاريخ المقال الأصلي.'},fr:{title:'Actualités technologiques de Hacker News',notice:'Articles populaires partagés par la communauté Hacker News, non vérifiés indépendamment. Titres en langue originale et liens vers la discussion ; la date de publication peut différer de celle de l’article original.'}};
const updates={en:{title:'Latest technology updates',notice:'Recent official project releases from GitHub. Titles link to their original sources; this is not a general news feed.'},ar:{title:'آخر التحديثات التقنية',notice:'أحدث إصدارات المشاريع الرسمية من GitHub. العناوين مرتبطة بمصادرها الأصلية؛ هذه ليست نشرة أخبار عامة.'},fr:{title:'Dernières mises à jour technologiques',notice:'Versions récentes des projets officiels sur GitHub. Les titres renvoient aux sources originales ; il ne s’agit pas d’un fil d’actualité général.'}};
const text={en:{name:'Technology insights',intro:'Practical guides to software, cybersecurity, AI and games, connected to projects in the portfolio.',read:'Read guide',projects:'Related projects',back:'All guides',relatedArticles:'Related guides'},ar:{name:'رؤى تقنية',intro:'أدلة عملية عن البرمجيات والأمن السيبراني والذكاء الاصطناعي والألعاب، مرتبطة بمشاريع المحفظة.',read:'اقرأ الدليل',projects:'المشاريع المرتبطة',back:'جميع الأدلة',relatedArticles:'أدلة ذات صلة'},fr:{name:'Regards sur la technologie',intro:'Des guides pratiques sur les logiciels, la cybersécurité, l’IA et les jeux, liés aux projets du portfolio.',read:'Lire le guide',projects:'Projets associés',back:'Tous les guides',relatedArticles:'Guides associés'}};
export const articlePath=(l,a)=>`${prefix(l)}/insights/${a.slug}/`;
export const insightName=l=>text[l].name;
export async function loadArticles(root,projects){
 const articles=JSON.parse(await readFile(path.join(root,'data/insights.json'),'utf8'));const seen=new Set();
 for(const a of articles){if(!/^[a-z0-9-]+$/.test(a.slug)||seen.has(a.slug))throw new Error('Invalid article slug');seen.add(a.slug);if(!a.projects?.length||a.projects.some(s=>!projects.some(p=>p.slug===s)))throw new Error(`Invalid article project references: ${a.slug}`);for(const l of langs){if(!a.title[l]||!a.description[l]||a.sections.length<2||a.sections.some(s=>!s.heading[l]||!s.body[l]))throw new Error(`Missing article translation ${l}: ${a.slug}`)}}return articles;
}
export function relatedGuides(articles,slug,l){const related=articles.filter(a=>a.projects.includes(slug));return related.length?`<section class="panel"><h2>${esc(text[l].relatedArticles)}</h2><ul>${related.map(a=>`<li><a href="${articlePath(l,a)}">${esc(a.title[l])}</a></li>`).join('')}</ul></section>`:'';}
export async function generateInsights(root,site,projects,articles,layout,write){
 const urls=[];
 for(const l of langs){const t=text[l],base=`${prefix(l)}/insights/`;
 const cards=articles.map(a=>`<article class="card"><div class="card-body"><h2>${esc(a.title[l])}</h2><p>${esc(a.description[l])}</p><a class="button secondary" href="${articlePath(l,a)}">${esc(t.read)} →</a></div></article>`).join('');
 const body=`<section class="hero"><span class="eyebrow">Ahmed Becetti</span><h1>${esc(t.name)}</h1><p>${esc(t.intro)}</p></section><section class="section"><div class="grid">${cards}</div></section><section class="panel" id="technology-news"><h2>${esc(news[l].title)}</h2><p>${esc(news[l].notice)}</p><p role="status" aria-live="polite"></p><ol></ol></section><script src="/assets/technology-news.js" defer></script><section class="panel" id="technology-updates"><h2>${esc(updates[l].title)}</h2><p>${esc(updates[l].notice)}</p><p role="status" aria-live="polite"></p><ul></ul><noscript>${esc(updates[l].notice)}</noscript></section><script src="/assets/tech-updates.js" defer></script>`;
 await write(root,base,layout({l,title:`${t.name} | Ahmed Becetti`,description:t.intro,pathname:base,origin:site.origin,site,body,image:'/og-image.png',schema:{'@context':'https://schema.org','@type':'CollectionPage',name:t.name,url:site.origin+base,description:t.intro}}));urls.push(base);
 for(const a of articles){const url=articlePath(l,a), title=a.title[l],desc=a.description[l];const links=a.projects.map(slug=>projects.find(p=>p.slug===slug));
 const articleBody=`<article><section class="hero"><a href="${base}">← ${esc(t.back)}</a><h1>${esc(title)}</h1><p>${esc(desc)}</p></section><div class="panel">${a.sections.map(s=>`<section><h2>${esc(s.heading[l])}</h2><p>${esc(s.body[l])}</p></section>`).join('')}</div></article><section class="panel"><h2>${esc(t.projects)}</h2><ul>${links.map(p=>`<li><a href="${prefix(l)}/discover/${p.slug}/">${esc(p.name)}</a> — ${esc(p.category[l])}</li>`).join('')}</ul></section>`;
 const schema={'@context':'https://schema.org','@type':'Article',headline:title,description:desc,mainEntityOfPage:site.origin+url,inLanguage:l,publisher:{'@type':'Person',name:'Ahmed Becetti',url:site.origin+'/'} };
 await write(root,url,layout({l,title:`${title} | Ahmed Becetti`,description:desc,pathname:url,origin:site.origin,site,body:articleBody,image:'/og-image.png',schema}));urls.push(url);
 }
 }
 console.log(`  ✓ generated ${urls.length} technology guide pages`);return urls;
}
