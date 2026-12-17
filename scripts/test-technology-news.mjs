import assert from 'node:assert/strict';
import handler,{readNews} from '../api/technology-news.js';
const now=new Date('2026-12-17T00:00:00Z');const time=Date.parse('2026-12-15T00:00:00Z')/1000;let requests=[];
const fetcher=async url=>{requests.push(url);return {ok:true,json:async()=>url.endsWith('topstories.json')?[1,2,3,3,-4]:url.endsWith('/1.json')?{id:1,type:'story',title:'<script>bad</script>Test &amp; News',time}:url.endsWith('/2.json')?{id:2,type:'job',title:'Job',time}:null}};
const r=await readNews(fetcher,now);assert.equal(requests.length,4);assert.equal(r.items.length,1);assert.equal(r.items[0].title,'badTest & News');assert.equal(r.items[0].url,'https://news.ycombinator.com/item?id=1');assert.equal(r.partial,false);
await assert.rejects(()=>readNews(async()=>{throw Error('down')},now));
const part=await readNews(async url=>url.endsWith('/1.json')?Promise.reject(Error('down')):fetcher(url),now);assert.equal(part.partial,true);
const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}};await handler({method:'POST'},res);assert.equal(res.code,405);assert.equal(res.headers.Allow,'GET, HEAD');console.log('✓ Hacker News feed filters malformed entries, handles outages and uses safe discussion links (mocked)');
