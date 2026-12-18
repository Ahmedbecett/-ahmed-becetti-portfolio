(() => {
  const root=document.querySelector('#technology-updates');if(!root)return;
  const labels={en:{loading:'Loading recent releases…',empty:'No recent releases are available.',error:'Updates are temporarily unavailable.',partial:'Some sources are temporarily unavailable.',fetched:'Retrieved',prerelease:'Pre-release'},ar:{loading:'جارٍ تحميل الإصدارات الأخيرة…',empty:'لا توجد إصدارات متاحة حاليًا.',error:'التحديثات غير متاحة مؤقتًا.',partial:'بعض المصادر غير متاحة مؤقتًا.',fetched:'وقت الجلب',prerelease:'إصدار تجريبي'},fr:{loading:'Chargement des versions récentes…',empty:'Aucune version récente disponible.',error:'Mises à jour temporairement indisponibles.',partial:'Certaines sources sont temporairement indisponibles.',fetched:'Récupéré le',prerelease:'Préversion'}};
  const lang=['ar','fr'].includes(document.documentElement.lang)?document.documentElement.lang:'en', t=labels[lang],status=root.querySelector('[role=status]'),list=root.querySelector('ul');
  const text=(tag,value)=>{const n=document.createElement(tag);n.textContent=value;return n;};
  status.textContent=t.loading;
  fetch('/api/tech-updates',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
    if(!Array.isArray(data.items)||!Number.isFinite(Date.parse(data.fetchedAt)))throw Error();
    list.replaceChildren();
    for(const row of data.items){let url;try{url=new URL(row.url);}catch{continue;}if(url.protocol!=='https:'||url.hostname!=='github.com'||url.username||url.password)continue;const date=new Date(row.published);if(!Number.isFinite(date.getTime()))continue;const li=document.createElement('li'),link=text('a',String(row.title||''));link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';const time=document.createElement('time');time.dateTime=date.toISOString();time.textContent=new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(date);li.append(text('strong',String(row.source||'')+': '),link,document.createTextNode(' · '),time);if(row.prerelease)li.append(document.createTextNode(' · '+t.prerelease));list.append(li);}
    const when=new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short'}).format(new Date(data.fetchedAt));status.textContent=(list.childElementCount?'':t.empty+' ')+(data.partial?t.partial+' ':'')+t.fetched+': '+when;
  }).catch(()=>{status.textContent=t.error;});
})();
