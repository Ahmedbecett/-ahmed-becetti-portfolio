// Read-only GitHub release headlines from a fixed source list. No credentials or user input.
const sources = [
  {repo:'VirusTotal/yara',label:'YARA'},
  {repo:'godotengine/godot',label:'Godot'},
  {repo:'ollama/ollama',label:'Ollama'},
  {repo:'dotnet/runtime',label:'.NET'},
  {repo:'microsoft/TypeScript',label:'TypeScript'},
];
const clean = value => String(value || '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0,180);
function validLink(raw, repo) {
  try {
    const u=new URL(raw);
    return u.protocol==='https:' && u.hostname==='github.com' && !u.username && !u.password && !u.search && !u.hash && u.pathname.toLowerCase().startsWith(`/${repo.toLowerCase()}/releases/tag/`);
  } catch {return false;}
}
export async function readUpdates(fetcher=fetch, now=new Date()) {
  const results=await Promise.allSettled(sources.map(async source=>{
    const response=await fetcher(`https://api.github.com/repos/${source.repo}/releases?per_page=5`,{headers:{'User-Agent':'Ahmed-Portfolio-Release-Updates','Accept':'application/vnd.github+json'},redirect:'error',signal:AbortSignal.timeout(7000)});
    if(!response.ok) throw Error('Source unavailable');
    const releases=await response.json();
    if(!Array.isArray(releases)) throw Error('Invalid source');
    return releases.filter(r=>!r.draft && validLink(r.html_url,source.repo) && Number.isFinite(Date.parse(r.published_at)) && Date.parse(r.published_at)<=now.getTime() && clean(r.name || r.tag_name)).slice(0,2).map(r=>({source:source.label,title:clean(r.name || r.tag_name),url:r.html_url,published:new Date(r.published_at).toISOString(),prerelease:r.prerelease===true}));
  }));
  const failed=results.filter(r=>r.status==='rejected').length;
  const items=results.filter(r=>r.status==='fulfilled').flatMap(r=>r.value).sort((a,b)=>Date.parse(b.published)-Date.parse(a.published)).slice(0,10);
  if(failed===sources.length) throw Error('All sources unavailable');
  return {fetchedAt:now.toISOString(),partial:failed>0,items};
}
export default async function handler(req,res) {
  if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).json({error:'Method not allowed'});}
  try {
    const data=await readUpdates();
    res.setHeader('Cache-Control',data.partial?'public, max-age=0, s-maxage=300':'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
    res.setHeader('X-Content-Type-Options','nosniff');
    return res.status(200).json(data);
  } catch {
    res.setHeader('Cache-Control','no-store');
    return res.status(503).json({error:'Updates temporarily unavailable'});
  }
}
