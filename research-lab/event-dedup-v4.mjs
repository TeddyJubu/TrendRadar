import {canonicalUrl} from '../src/scoring.js';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const stop=new Set('the and for with from this that into over under after before about when where what how why are was were been being will would could should has have had its their your our announces announced announcement news report reports says said new latest today week month december nov dec 2026'.split(' '));
const DAY=86400000;
export function tokens(title){
 return new Set((title.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]).filter(x=>!stop.has(x)&&(x.length>=3||/^\d+$/.test(x))));
}
export function baseline(a,b){return a.theme===b.theme&&canonicalUrl(a.url)===canonicalUrl(b.url);}
export function candidate(a,b){
 if(baseline(a,b))return true;
 if(a.theme!==b.theme||!a.publishedDay||!b.publishedDay)return false;
 const d=Math.abs(Date.parse(a.publishedDay)-Date.parse(b.publishedDay))/DAY;
 if(!Number.isFinite(d)||d>7)return false;
 const x=tokens(a.title),y=tokens(b.title);
 const nx=[...x].filter(t=>/^\d+$/.test(t)).sort(),ny=[...y].filter(t=>/^\d+$/.test(t)).sort();
 if(nx.length&&ny.length&&JSON.stringify(nx)!==JSON.stringify(ny))return false;
 const shared=[...x].filter(t=>y.has(t)).length;
 return shared>=3&&(shared/(x.size+y.size-shared)>=.55||shared/Math.min(x.size,y.size)>=.80);
}
function counts(){return {tp:0,fp:0,fn:0,tn:0};}
function add(c,p,g){c[p?(g?'tp':'fp'):(g?'fn':'tn')]++;}
function summary(c){const total=c.tp+c.fp+c.fn+c.tn;return {...c,total,errors:c.fp+c.fn,errorRate:total?(c.fp+c.fn)/total:null,precision:c.tp+c.fp?c.tp/(c.tp+c.fp):null,recall:c.tp+c.fn?c.tp/(c.tp+c.fn):null};}
export function evaluate(data){
 if(!Array.isArray(data.records))throw new Error('records required');
 const retained=data.records.filter(r=>!r.excluded);
 const ids=new Set();
 for(const r of data.records){
  if(!r.id||ids.has(r.id)||!r.theme||!r.url||!r.title||!r.query||!Number.isInteger(r.rank))throw new Error('missing or duplicate provenance');
  ids.add(r.id);canonicalUrl(r.url);
  if(!r.excluded&&(!r.event||!r.publishedDay||!r.evidence||!r.sourceReadId||!r.publisher))throw new Error('unlabelled retained record');
 }
 const groups={};const b=counts(),c=counts();let nonURLPositivePairs=0;
 for(let i=0;i<retained.length;i++)for(let j=i+1;j<retained.length;j++){
  const x=retained[i],y=retained[j];if(x.theme!==y.theme)continue;
  const g=x.event===y.event, bp=baseline(x,y),cp=candidate(x,y);
  const s=groups[x.theme]??={baseline:counts(),candidate:counts()};
  add(s.baseline,bp,g);add(s.candidate,cp,g);add(b,bp,g);add(c,cp,g);
  if(g&&!bp)nonURLPositivePairs++;
 }
 const bs=summary(b),cs=summary(c);
 const groupSummaries=Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,{baseline:summary(v.baseline),candidate:summary(v.candidate)}]));
 const relativeReduction=bs.errors?(bs.errors-cs.errors)/bs.errors:null;
 const positiveThemes=Object.values(groups).filter(v=>v.baseline.tp+v.baseline.fn>0).length;
 const gates={relative:relativeReduction!==null&&relativeReduction>=.05,precision:cs.precision!==null&&cs.precision>=.9,recall:cs.recall!==null&&bs.recall!==null&&cs.recall>=bs.recall,positivePairs:bs.tp+bs.fn>=20,records:retained.length>=25,positiveThemes:positiveThemes>=3,subgroup:Object.values(groupSummaries).every(v=>v.candidate.errors<=v.baseline.errors),nonURLPositivePairs:nonURLPositivePairs>=10,provenance:retained.every(r=>Boolean(r.sourceReadId&&r.evidence))};
 const leaveOneThemeOut=Object.fromEntries(Object.entries(groupSummaries).map(([k,v])=>[k,bs.errors-v.baseline.errors?((bs.errors-v.baseline.errors)-(cs.errors-v.candidate.errors))/(bs.errors-v.baseline.errors):null]));
 return {records:data.records.length,retained:retained.length,excluded:data.records.length-retained.length,positiveThemes,nonURLPositivePairs,baseline:bs,candidate:cs,relativeReduction,groups:groupSummaries,leaveOneThemeOut,gates,acceptResearchOnly:Object.values(gates).every(Boolean)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const raw=readFileSync(process.argv[2]??new URL('./evidence-panel-v4.json',import.meta.url));
 console.log(JSON.stringify({snapshotSHA256:createHash('sha256').update(raw).digest('hex'),...evaluate(JSON.parse(raw))},null,2));
}
