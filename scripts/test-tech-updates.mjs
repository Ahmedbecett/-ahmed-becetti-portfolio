import assert from 'node:assert/strict';
import handler, {readUpdates} from '../api/tech-updates.js';
const now=new Date('2026-12-16T00:00:00Z');let requests=0;
const mock=async url=>{requests++;const path=new URL(url).pathname.split('/').slice(2,4).join('/');return {ok:true,json:async()=>[{name:'<img onerror=alert(1)>',html_url:`https://github.com/${path}/releases/tag/v1`,published_at:'2026-12-10T00:00:00Z',draft:false,prerelease:true},{name:'Evil',html_url:'https://github.com.evil.test/x',published_at:'2026-12-10T00:00:00Z'}]}};
const r=await readUpdates(mock,now);assert.equal(requests,5);assert.equal(r.partial,false);assert.equal(r.items.length,5);assert(r.items.every(item=>item.url.startsWith('https://github.com/')&&item.prerelease));
await assert.rejects(()=>readUpdates(async()=>{throw Error('down')},now));
const partial=await readUpdates(async url=>url.includes('yara')?Promise.reject(Error('down')):mock(url),now);assert.equal(partial.partial,true);assert.equal(partial.items.length,4);
const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}};await handler({method:'POST'},res);assert.equal(res.code,405);assert.equal(res.headers.Allow,'GET, HEAD');
console.log('✓ Official release updates: allowlisted URLs, partial outages and input-free endpoint (mocked)');
