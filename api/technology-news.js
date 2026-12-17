// Public Hacker News top stories; no user-provided URLs, tokens or storage.
const base='https://hacker-news.firebaseio.com/v0';
const titleText=s=>String(s||'').replace(/<[^>]*>/g,'').replace(/&#(\d+);/g,(_,n)=>{const c=Number(n);return c>0&&c<=0x10ffff&&!(c>=0xd800&&c<=0xdfff)?String.fromCodePoint(c):''}).replace(/&(amp|lt|gt|quot|#x27|#39);/gi,(_,x)=>({'amp':'&','lt':'<','gt':'>','quot':'"','#x27':"'",'#39':"'"}[x.toLowerCase()]||'')).replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,220);
export async function readNews(fetcher=fetch,now=new Date()){
 const get=async url=>{const r=await fetcher(url,{headers:{Accept:'application/json','User-Agent':'Ahmed-Portfolio-Tech-News'},redirect:'error',signal:AbortSignal.timeout(7000)});if(!r.ok)throw Error('Unavailable');return r.json()};
 const top=await get(`${base}/topstories.json`);if(!Array.isArray(top))throw Error('Invalid source');
 const ids=[...new Set(top.filter(id=>Number.isSafeInteger(id)&&id>0))].slice(0,15);
 const rows=await Promise.allSettled(ids.map(id=>get(`${base}/item/${id}.json`)));
 if(ids.length&&rows.every(x=>x.status==='rejected'))throw Error('Unavailable');
 const stories=rows.map((r,i)=>r.status==='fulfilled'?{item:r.value,id:ids[i]}:null).filter(x=>x&&x.item&&x.item.id===x.id&&x.item.type==='story'&&!x.item.deleted&&!x.item.dead&&Number.isSafeInteger(x.item.time)&&x.item.time>0&&x.item.time*1000<=now.getTime()&&titleText(x.item.title)).slice(0,10).map(({item,id})=>({title:titleText(item.title),url:`https://news.ycombinator.com/item?id=${id}`,submitted:new Date(item.time*1000).toISOString()}));
 return {fetchedAt:now.toISOString(),partial:rows.some(r=>r.status==='rejected'),items:stories};
}
export default async function handler(req,res){
 if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).json({error:'Method not allowed'});}
 try{const data=await readNews();res.setHeader('Cache-Control',data.partial?'public, max-age=0, s-maxage=300':'public, max-age=0, s-maxage=1800');res.setHeader('X-Content-Type-Options','nosniff');return res.status(200).json(data)}catch{res.setHeader('Cache-Control','no-store');return res.status(503).json({error:'News temporarily unavailable'})}
}
