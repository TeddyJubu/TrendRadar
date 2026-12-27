import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {verifySnapshot,monthRange,pairedInterval} from './evaluate.mjs';
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const score=rows=>mean(rows.map(r=>r.loss));
const improvement=(b,c)=>b>0?100*(b-c)/b:null;
export function evaluateV2(v1,old,freeze,fresh){
 if(freeze.id!=='research-attention-arxiv-v2'||freeze.candidate!=='mean12'||freeze.champion!=='mean6'||freeze.collectionStart!=='2026-01'||freeze.collectionEnd!=='2026-10'||v1.collectionEnd!=='2025-12')throw Error('Frozen protocol mismatch');
 const history=verifySnapshot(v1,old);
 const recent=verifySnapshot({...v1,id:freeze.id,collectionStart:freeze.collectionStart,collectionEnd:freeze.collectionEnd},fresh);
 const months=monthRange(freeze.collectionStart,freeze.collectionEnd),before=[],after=[];
 for(const [id,prior] of Object.entries(history)){
  const expectedQuery='('+v1.series[id]+') AND submittedDate:[202601010000 TO 202610312359]';
  if(fresh.series[id].query!==expectedQuery)throw Error('Query changed: '+id);
  const oldIds=new Set(old.series[id].records.map(r=>r.id));
  if(fresh.series[id].records.some(r=>oldIds.has(r.id)))throw Error('Duplicate record across periods: '+id);
  const h=prior.slice(),scale=Math.max(1,mean(prior.slice(0,12)));
  for(const [i,month] of months.entries()){
   const actual=recent[id][i];
   for(const [rows,window] of [[before,6],[after,12]]){
    const pred=mean(h.slice(-window));rows.push({series:id,month,pred,actual,loss:Math.abs(pred-actual)/scale});
   }
   h.push(actual);
  }
 }
 if(before.length!==50||after.length!==50)throw Error('Incomplete matched evaluation');
 const baseline=score(before),candidate=score(after),lift=improvement(baseline,candidate),interval=pairedInterval(before,after,20261227,2000);
 const subgroups=Object.fromEntries(Object.keys(history).map(id=>{
  const b=score(before.filter(r=>r.series===id)),c=score(after.filter(r=>r.series===id));
  return [id,{baseline:b,candidate:c,relativeImprovementPercent:improvement(b,c)}];
 }));
 const noRegression=Object.values(subgroups).every(x=>x.candidate<=1.1*x.baseline+1e-12);
 const meetsTarget=lift!==null&&lift>=5&&noRegression&&interval!==null&&interval[0]>0;
 return {protocolId:freeze.id,champion:freeze.champion,candidate:freeze.candidate,cases:before.length,months:months.length,records:Object.values(fresh.series).reduce((s,x)=>s+x.total,0),baseline,candidateLoss:candidate,relativeImprovementPercent:lift,interval95Percent:interval,subgroups,noRegression,meetsTarget,researchChampion:meetsTarget?freeze.candidate:freeze.champion,productionPromotion:false,warning:freeze.limitations,rows:before.map((r,i)=>({...r,championPrediction:r.pred,candidatePrediction:after[i].pred,candidateLoss:after[i].loss}))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
 console.log(JSON.stringify(evaluateV2(read('./protocol.json'),read('./arxiv-snapshot.json'),read('./protocol-v2.json'),read('./arxiv-snapshot-v2.json')),null,2));
}
