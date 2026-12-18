// Optional operator-invoked IndexNow notifications. Never runs during a build or preview.
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function prepareRequest(origin,key,paths){
 const host=new URL(origin);if(host.protocol!=='https:'||host.pathname!=='/'||host.search||host.hash)throw new Error('Site origin must be an HTTPS origin');
 if(!/^[a-zA-Z0-9-]{8,128}$/.test(key))throw new Error('Invalid IndexNow key');
 if(!paths.length||paths.length>10000)throw new Error('Provide 1–10000 changed paths');
 const urlList=[...new Set(paths.map(p=>{if(!p.startsWith('/')||p.startsWith('//'))throw new Error('Use root-relative site paths only');const url=new URL(p,origin);if(url.origin!==origin||url.search||url.hash)throw new Error('Only same-origin paths without queries or fragments are allowed');return url.href;}))];
 return {host:host.hostname,key,keyLocation:`${origin}/${key}.txt`,urlList};
}
export async function notifyIndexNow(payload,fetcher=fetch){
 const keyResponse=await fetcher(payload.keyLocation,{redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!keyResponse.ok||(await keyResponse.text()).trim()!==payload.key)throw new Error('Live key file missing or does not match; deploy and verify first');
 const response=await fetcher('https://api.indexnow.org/indexnow',{method:'POST',headers:{'content-type':'application/json; charset=utf-8'},body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(15000)});
 if(response.status!==200&&response.status!==202)throw new Error(`IndexNow returned HTTP ${response.status}`);
 return response.status;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const site=JSON.parse(await readFile(path.join(root,'data/site.json'),'utf8'));
  // Existing published verification key, shared as a public root file by the IndexNow protocol.
  const key=(await readFile(path.join(root,'public/0c6eac1cd8319a585a1b85ae4f8562db.txt'),'utf8')).trim();
  const send=process.argv.includes('--send');const paths=process.argv.slice(2).filter(x=>x!=='--send');const payload=prepareRequest(site.origin,key,paths);
  if(!send) console.log(`Dry run; ${payload.urlList.length} URL(s). Pass --send after verifying production.\n${payload.urlList.join('\n')}`);
  else {const status=await notifyIndexNow(payload);console.log(`IndexNow HTTP ${status}: received${status===202?' (key validation pending)':''}; indexing is not guaranteed.`);}
 }catch(e){console.error(e.message);process.exitCode=1;}
}
