// Only public project names are returned; GA reports and credentials remain on the server.
import {ExternalAccountClient} from 'google-auth-library';
import {getVercelOidcToken} from '@vercel/oidc';
import {readFileSync} from 'node:fs';
import {PROPERTY, ANALYTICS_SCOPE, risingReport, completeProjectRows, risingProjects} from '../public/assets/reporting-core.js';
const projects=JSON.parse(readFileSync(new URL('../data/projects.json',import.meta.url),'utf8')).projects;
const names=new Map(projects.map(p=>[p.slug,p.name]));
export function trendFromReports(current,previous) {
  for(const report of [current,previous]) {
    if(!report || !Array.isArray(report.rows ?? []) || (report.rowCount === undefined ? (report.rows ?? []).length !== 0 : !Number.isInteger(report.rowCount) || report.rowCount < 0)) throw Error('Invalid report');
    for(const r of report.rows ?? []) if(!Array.isArray(r.dimensionValues)||r.dimensionValues.length!==1||!Array.isArray(r.metricValues)||r.metricValues.length!==1||!/^\d+$/.test(r.metricValues[0]?.value ?? '')||!Number.isSafeInteger(Number(r.metricValues[0].value))) throw Error('Invalid row');
  }
  return risingProjects(completeProjectRows(current),completeProjectRows(previous))
    .filter(r=>r.current>=10 && names.has(r.project)).slice(0,5)
    .map(r=>({slug:r.project,name:names.get(r.project)}));
}
export function createClient(env=process.env){
  const {GCP_PROJECT_NUMBER:n,GCP_WORKLOAD_IDENTITY_POOL_ID:p,GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID:i,GCP_SERVICE_ACCOUNT_EMAIL:e}=env;
  if(!/^\d+$/.test(n||'')||!/^[-a-z0-9]{4,32}$/.test(p||'')||!/^[-a-z0-9]{4,32}$/.test(i||'')||!/^[-a-z0-9]{6,30}@[-a-z0-9.]+\.iam\.gserviceaccount\.com$/.test(e||''))throw Error('Not configured');
  const auth=ExternalAccountClient.fromJSON({type:'external_account',audience:`//iam.googleapis.com/projects/${n}/locations/global/workloadIdentityPools/${p}/providers/${i}`,subject_token_type:'urn:ietf:params:oauth:token-type:jwt',token_url:'https://sts.googleapis.com/v1/token',service_account_impersonation_url:`https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${e}:generateAccessToken`,subject_token_supplier:{getSubjectToken:()=>getVercelOidcToken()},scopes:[ANALYTICS_SCOPE]});
  if(!auth)throw Error('Configuration unavailable');return auth;
}
export async function readTrending(auth=createClient(), now=new Date()) {
  const results=await Promise.all([false,true].map(previous=>auth.request({url:`https://analyticsdata.googleapis.com/v1beta/properties/${PROPERTY}:runReport`,method:'POST',data:risingReport(previous),timeout:10000})));
  return {generatedAt:now.toISOString(),projects:trendFromReports(results[0].data,results[1].data)};
}
export default async function handler(req,res){
  if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).json({error:'Method not allowed'});}
  try{const data=await readTrending();res.setHeader('Cache-Control','public, max-age=0, s-maxage=3600');res.setHeader('X-Content-Type-Options','nosniff');return res.status(200).json(data);}
  catch{res.setHeader('Cache-Control','no-store');return res.status(503).json({error:'Trending temporarily unavailable'});}
}
