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
