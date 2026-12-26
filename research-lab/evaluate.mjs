import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const tail=(a,n)=>a.slice(-n);
const last=a=>a.at(-1);
const ewma=a=>a.reduce((v,x,i)=>i===0?x:.35*x+.65*v,0);
const models={
 last,
 'seasonal-last':a=>a.at(-12),
 mean3:a=>mean(tail(a,3)),
 mean6:a=>mean(tail(a,6)),
 ewma,
 'damped-trend':a=>Math.max(0,mean(tail(a,3))+.5*(mean(tail(a,3))-mean(a.slice(-6,-3)))),
 'seasonal-blend':a=>.5*a.at(-12)+.5*mean(tail(a,3))
};

export function monthRange(start,end){
 const valid=s=>/^\d{4}-(0[1-9]|1[0-2])$/.test(s);
 if(!valid(start)||!valid(end)||start>end)throw Error('Invalid month range');
 const months=[];
 for(let d=new Date(start+'-01T00:00:00Z');d.toISOString().slice(0,7)<=end;d.setUTCMonth(d.getUTCMonth()+1))months.push(d.toISOString().slice(0,7));
 return months;
}

export function verifySnapshot(protocol,snapshot){
 if(snapshot.protocolId!==protocol.id)throw Error('Protocol mismatch');
 const months=monthRange(protocol.collectionStart,protocol.collectionEnd),expected=Object.keys(protocol.series).sort();
 if(JSON.stringify(Object.keys(snapshot.series).sort())!==JSON.stringify(expected))throw Error('Incomplete theme coverage');
 return Object.fromEntries(expected.map(id=>{
  const s=snapshot.series[id],counts=s.counts;
  if(Object.keys(counts).length!==months.length||months.some(m=>!Number.isSafeInteger(counts[m])||counts[m]<0))throw Error('Incomplete or invalid month count: '+id);
  if(!Array.isArray(s.records)||s.records.length!==s.total||new Set(s.records.map(r=>r.id)).size!==s.total)throw Error('Invalid source ID coverage: '+id);
  const reconstructed=Object.fromEntries(months.map(m=>[m,0]));
  for(const r of s.records){const m=r.firstSubmitted.slice(0,7);if(!(m in reconstructed))throw Error('Out of range record');reconstructed[m]++;}
  if(months.some(m=>counts[m]!==reconstructed[m]))throw Error('Count does not match IDs: '+id);
  if(!s.pages?.length||s.pages.reduce((n,p)=>n+p.entries,0)!==s.total||s.pages.some(p=>!/^([a-f0-9]{64})$/.test(p.sha256)||!Number.isFinite(Date.parse(p.observedAt))))throw Error('Invalid page provenance: '+id);
  return [id,months.map(m=>counts[m])];
 }));
}

export function rowsFor(series,months,model,minHistory,from,to){
 const rows=[];
 for(const [id,values] of Object.entries(series)){
  const scale=Math.max(1,mean(values.slice(0,minHistory)));
  for(let i=minHistory;i<months.length;i++){
   const month=months[i];if(month<from||month>to)continue;
   const history=values.slice(0,i),pred=models[model](history),actual=values[i],loss=Math.abs(pred-actual)/scale;
   if(!Number.isFinite(loss)||pred<0)throw Error('Non-finite forecast');
   rows.push({series:id,month,pred,actual,loss});
  }
 }
 return rows;
}

const score=rows=>mean(rows.map(r=>r.loss));
const improvement=(baseline,candidate)=>baseline>0?100*(baseline-candidate)/baseline:null;
function perSeries(rows){return Object.fromEntries([...new Set(rows.map(r=>r.series))].map(id=>[id,score(rows.filter(r=>r.series===id))]));}

// Paired circular block bootstrap across months: preserve cross-theme dependence
// within months and short serial dependence. Exploratory uncertainty only.
export function pairedInterval(baseline,candidate,seed=20261226,draws=2000){
 if(baseline.length!==candidate.length||baseline.some((r,i)=>r.series!==candidate[i].series||r.month!==candidate[i].month))throw Error('Mismatched evaluation cases');
 const months=[...new Set(baseline.map(r=>r.month))].sort();
 if(months.length<6)return null;
 const pairs=months.map(m=>[score(baseline.filter(r=>r.month===m)),score(candidate.filter(r=>r.month===m))]);
 let state=seed>>>0;
 const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/2**32;};
 const diffs=[];
 for(let b=0;b<draws;b++){
  const sample=[];while(sample.length<pairs.length){const i=Math.floor(rand()*pairs.length);for(let j=0;j<3&&sample.length<pairs.length;j++)sample.push(pairs[(i+j)%pairs.length]);}
  const diff=improvement(mean(sample.map(p=>p[0])),mean(sample.map(p=>p[1])));
  if(diff!==null)diffs.push(diff);
 }
 diffs.sort((a,b)=>a-b);return diffs.length?[diffs[Math.floor(.025*diffs.length)],diffs[Math.floor(.975*diffs.length)]]:null;
}

export function evaluate(protocol,snapshot){
 const series=verifySnapshot(protocol,snapshot),months=monthRange(protocol.collectionStart,protocol.collectionEnd);
 const split=months.indexOf(protocol.holdoutStart);if(!Number.isInteger(protocol.minHistory)||protocol.minHistory<12||split<=protocol.minHistory||months[split-1]!==protocol.developmentEnd)throw Error('Invalid chronological split');
 const candidates=protocol.modelCandidates;
 if(!candidates.includes('last')||!candidates.includes('seasonal-last')||candidates.some(m=>!(m in models)))throw Error('Invalid model set');
 const dev=Object.fromEntries(candidates.map(m=>[m,score(rowsFor(series,months,m,protocol.minHistory,months[protocol.minHistory],protocol.developmentEnd))]));
 const order=(a,b)=>dev[a]-dev[b]||candidates.indexOf(a)-candidates.indexOf(b);
 const chosen=[...candidates].sort(order)[0];
 const baseline=['last','seasonal-last'].sort(order)[0];
 const before=rowsFor(series,months,baseline,protocol.minHistory,protocol.holdoutStart,protocol.collectionEnd);
 const after=rowsFor(series,months,chosen,protocol.minHistory,protocol.holdoutStart,protocol.collectionEnd);
 const base=score(before),candidate=score(after),lift=improvement(base,candidate);
 const basePer=perSeries(before),candPer=perSeries(after);
 const subgroups=Object.fromEntries(Object.keys(basePer).map(id=>[id,{baseline:basePer[id],candidate:candPer[id],improvement:improvement(basePer[id],candPer[id])}]));
 const interval=pairedInterval(before,after);
 const noRegression=Object.values(subgroups).every(s=>s.candidate<=1.1*s.baseline+1e-12);
 return {protocolId:protocol.id,development:{cases:Object.keys(series).length*(split-protocol.minHistory),scores:dev,chosen,baseline},holdout:{cases:after.length,months:months.slice(split).length,baseline:base,candidate,relativeImprovementPercent:lift,interval95Percent:interval,subgroups,noRegression,meetsExploratoryTarget:lift!==null&&lift>=5&&noRegression&&interval!==null&&interval[0]>0},productionPromotion:false,warning:protocol.limitations};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const protocol=JSON.parse(fs.readFileSync(new URL('./protocol.json',import.meta.url)));
 const snapshot=JSON.parse(fs.readFileSync(new URL('./arxiv-snapshot.json',import.meta.url)));
 console.log(JSON.stringify(evaluate(protocol,snapshot),null,2));
}
