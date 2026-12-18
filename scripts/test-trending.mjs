import assert from 'node:assert/strict';
import {trendFromReports,readTrending,createClient} from '../api/trending.js';
const make=(rows,metadata={})=>({rowCount:rows.length,rows:rows.map(([path,n])=>({dimensionValues:[{value:path}],metricValues:[{value:String(n)}]})),metadata});
const a=make([['/discover/becetti-security/',8],['/ar/discover/becetti-security/',4],['/discover/gameverse/',9],['/discover/no-project/',100]]);
const b=make([['/discover/becetti-security/',2]]);
assert.deepEqual(trendFromReports(a,b),[{slug:'becetti-security',name:'BECETTI SECURITY'}]);
// Growth, not total views, determines public rising order. Aggregate all language paths,
// apply the 10-view threshold, and break equal growth by current views.
const ranked=make([['/discover/gameverse/',15],['/ar/discover/gameverse/',5],['/discover/holocall/',15],['/fr/discover/aurix-ai/',12],['/discover/becetti-security/',9]]);
const baseline=make([['/discover/gameverse/',15],['/discover/holocall/',3],['/discover/aurix-ai/',0]]);
assert.deepEqual(trendFromReports(ranked,baseline).map(p=>p.slug),['holocall','aurix-ai','gameverse']);
assert.throws(()=>trendFromReports({...a,metadata:{subjectToThresholding:true}},b));
assert.throws(()=>trendFromReports({...a,metadata:{samplingMetadatas:[{}]}},b));
assert.throws(()=>trendFromReports({...a,rowCount:20000},b));
assert.throws(()=>trendFromReports({...a,rows:[{dimensionValues:[],metricValues:[]}]},b));
assert.deepEqual(trendFromReports({},{}),[]);
assert.throws(()=>createClient({}));
let requests=[];const result=await readTrending({request:async c=>{requests.push(c);return {data:requests.length===1?a:b}}},new Date('2026-12-16T00:00:00Z'));
assert.equal(requests.length,2);assert(result.projects.length===1);assert.deepEqual(Object.keys(result.projects[0]).sort(),['name','slug']);assert.deepEqual(requests[1].data.dateRanges,[{startDate:'14daysAgo',endDate:'8daysAgo'}]);
console.log('✓ Public trending compares GA reports, refuses incomplete data and exposes no counts (mocked)');
