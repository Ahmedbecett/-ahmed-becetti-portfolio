export const PROPERTY = '558231626';
export const STREAM = '16558636871';
export const SITE = 'https://ahmed-becetti.vercel.app/';
export const ANALYTICS_SCOPE = 'https://www.googleapis.com/auth/analytics.readonly';
export const SEARCH_SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
export const streamFilter = () => ({filter:{fieldName:'streamId',stringFilter:{matchType:'EXACT',value:STREAM}}});
export function makeReport(days, dimension, metrics, limit = 10) {
  if (![1,7,30].includes(days)) throw Error('Invalid period');
  const body={dateRanges:[{startDate:`${days}daysAgo`,endDate:'yesterday'}],metrics:metrics.map(name=>({name})),dimensionFilter:streamFilter(),limit:String(limit)};
  if (dimension) {body.dimensions=[{name:dimension}];body.orderBys=[{metric:{metricName:metrics[0]},desc:true}];}
  return body;
}
export function parseRows(payload) {
  if (!payload || typeof payload !== 'object' || (payload.rows !== undefined && !Array.isArray(payload.rows))) throw Error('Invalid report');
  return (payload.rows || []).map(r=>({dimensions:(r.dimensionValues || []).map(x=>String(x.value ?? '')),metrics:(r.metricValues || []).map(x=>String(x.value ?? ''))}));
}
export function searchRange(days, now = new Date()) {
  if (![1,7,30].includes(days)) throw Error('Invalid period');
  // Use a conservative two-day lag; Search Console finalized reports can lag further.
  const end=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()-2));
  const start=new Date(end);start.setUTCDate(end.getUTCDate()-days+1);
  return {startDate:start.toISOString().slice(0,10),endDate:end.toISOString().slice(0,10)};
}

export function projectReport(days) {
  const body=makeReport(days,'pagePath',['screenPageViews'],10000);
  body.dimensionFilter={andGroup:{expressions:[streamFilter(),{filter:{fieldName:'pagePath',stringFilter:{matchType:'FULL_REGEXP',value:'^/(ar/|fr/)?discover/[a-z0-9-]+/?$'}}}]}};
  return body;
}
export function projectViews(rows) {
  const total=new Map();
  for (const row of rows) {
    const match=/^\/(?:ar\/|fr\/)?discover\/([a-z0-9-]+)\/?$/.exec(row.dimensions[0]||'');
    const count=Number(row.metrics[0]);
    if (match && Number.isSafeInteger(count) && count>=0) total.set(match[1],(total.get(match[1])||0)+count);
  }
  return [...total].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
}

// Trending is a comparison of reported page views, not a fabricated popularity score.
export function risingReport(previous = false) {
  const body = projectReport(7);
  if (previous) body.dateRanges = [{startDate:'14daysAgo',endDate:'8daysAgo'}];
  return body;
}
export function completeProjectRows(payload) {
  const rows = parseRows(payload);
  const meta = payload.metadata || {};
  if (meta.subjectToThresholding || meta.dataLossFromOtherRow || (meta.samplingMetadatas || []).length || Number(payload.rowCount || 0) > rows.length) throw Error('Incomplete Google report');
  return rows;
}
export function risingProjects(currentRows, previousRows) {
  const previous = new Map(projectViews(previousRows));
  return projectViews(currentRows)
    .map(([project, current]) => ({project, current, previous:previous.get(project) || 0}))
    .filter(row => row.current >= 3 && row.current > row.previous)
    .sort((a,b) => (b.current-b.previous)-(a.current-a.previous) || b.current-a.current || a.project.localeCompare(b.project));
}

// Search Console supplies measured clicks, impressions, CTR and average position.
// Missing or malformed values remain unavailable, never an invented zero.
export function searchRows(payload) {
  if (!payload || typeof payload !== 'object' || (payload.rows !== undefined && !Array.isArray(payload.rows))) throw Error('Invalid Search Console report');
  const metric=(v,scale=1,digits=0)=>typeof v==='number' && Number.isFinite(v) && v>=0 ? (v*scale).toFixed(digits) : '—';
  return (payload.rows || []).map(r=>[
    String(r.keys?.[0] ?? ''),metric(r.clicks),metric(r.impressions),
    typeof r.ctr === 'number' && Number.isFinite(r.ctr) && r.ctr >= 0 ? `${metric(r.ctr,100,2)}%` : '—',metric(r.position,1,1)
  ]);
}
export function sitemapRows(payload) {
  if (!payload || typeof payload !== 'object' || (payload.sitemap !== undefined && !Array.isArray(payload.sitemap))) throw Error('Invalid sitemap report');
  const field=v=>v===undefined||v===null||v===''?'—':String(v);
  return (payload.sitemap || []).map(s=>[field(s.path),field(s.lastSubmitted),field(s.lastDownloaded),field(s.errors),field(s.warnings)]);
}
