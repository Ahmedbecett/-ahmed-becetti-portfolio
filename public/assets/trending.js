(()=>{
 const root=document.querySelector('#public-trending');if(!root)return;
 const labels={en:{loading:'Loading…',error:'Trending data is temporarily unavailable.',empty:'No projects qualify for this period yet.',updated:'Report retrieved'},ar:{loading:'جارٍ التحميل…',error:'بيانات المشاريع الرائجة غير متاحة مؤقتًا.',empty:'لا توجد مشاريع مؤهلة لهذه الفترة بعد.',updated:'وقت جلب التقرير'},fr:{loading:'Chargement…',error:'Données des tendances temporairement indisponibles.',empty:'Aucun projet admissible pour cette période.',updated:'Rapport récupéré'}};
 const lang=['ar','fr'].includes(document.documentElement.lang)?document.documentElement.lang:'en',t=labels[lang],status=root.querySelector('[role=status]'),list=root.querySelector('ol');status.textContent=t.loading;
 fetch('/api/trending',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(20000)}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
  if(!Array.isArray(data.projects)||!Number.isFinite(Date.parse(data.generatedAt)))throw Error();list.replaceChildren();
  for(const p of data.projects){if(!/^[a-z0-9-]+$/.test(p.slug)||typeof p.name!=='string')continue;const li=document.createElement('li'),a=document.createElement('a');a.href=(lang==='en'?'':'/'+lang)+'/discover/'+p.slug+'/';a.textContent=p.name;li.append(a);list.append(li);}
  status.textContent=(list.childElementCount?'':t.empty+' ')+t.updated+': '+new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short'}).format(new Date(data.generatedAt));
 }).catch(()=>{status.textContent=t.error;});
})();
