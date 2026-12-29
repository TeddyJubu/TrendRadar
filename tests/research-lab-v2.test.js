import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {monthRange} from '../research-lab/evaluate.mjs';
import {evaluateV2} from '../research-lab/evaluate-v2.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../research-lab/'+p,import.meta.url)));
const v1=read('protocol.json'),old=read('arxiv-snapshot.json'),freeze=read('protocol-v2.json');
const months=monthRange('2026-01','2026-10');
function fixture(n){
 return {protocolId:freeze.id,series:Object.fromEntries(Object.entries(v1.series).map(([id,query])=>{
 const counts=Object.fromEntries(months.map(m=>[m,n]));
 const records=months.flatMap(m=>Array.from({length:n},(_,i)=>({id:'fixture-'+id+'-'+m+'-'+i,firstSubmitted:m+'-01T00:00:00Z'})));
 return [id,{query:'('+query+') AND submittedDate:[202601010000 TO 202610312359]',counts,total:records.length,records,pages:[{entries:records.length,sha256:'a'.repeat(64),observedAt:'2026-12-27T00:00:00Z'}]}];
 }))};
}
test('v2 uses identical chronological cases with frozen 6/12-month windows',()=>{
 const a=evaluateV2(v1,old,freeze,fixture(1)),b=evaluateV2(v1,old,freeze,fixture(9));
 assert.equal(a.cases,50);assert.equal(b.cases,50);assert.equal(a.productionPromotion,false);
 for(const row of a.rows.filter(r=>r.month==='2026-01')){
 const other=b.rows.find(r=>r.month===row.month&&r.series===row.series);
 assert.equal(row.championPrediction,other.championPrediction);assert.equal(row.candidatePrediction,other.candidatePrediction);
 assert.notEqual(row.actual,other.actual);
 }
});
test('v2 fails closed on incomplete coverage and changed query',()=>{
 const s=fixture(0);delete s.series.cyber.counts['2026-01'];assert.throws(()=>evaluateV2(v1,old,freeze,s),/Incomplete/);
 const q=fixture(1);q.series.cyber.query='changed';assert.throws(()=>evaluateV2(v1,old,freeze,q),/Query changed/);
});
test('v2 rejects cross-period duplicate IDs and protocol changes',()=>{
 const d=fixture(1);d.series.cyber.records[0].id=old.series.cyber.records[0].id;
 assert.throws(()=>evaluateV2(v1,old,freeze,d),/Duplicate/);
 assert.throws(()=>evaluateV2(v1,old,{...freeze,candidate:'mean3'},fixture(1)),/Frozen/);
});
test('v2 does not promote against perfect zero-loss baseline',()=>{
 const zero=structuredClone(old);
 for(const v of Object.values(zero.series)){v.total=0;v.records=[];v.pages=[{entries:0,sha256:'a'.repeat(64),observedAt:'2026-12-27T00:00:00Z'}];for(const m of Object.keys(v.counts))v.counts[m]=0;}
 const r=evaluateV2(v1,zero,freeze,fixture(0));assert.equal(r.relativeImprovementPercent,null);assert.equal(r.meetsTarget,false);assert.equal(r.researchChampion,'mean6');
});
test('v2 frozen 2026 evaluation reproduces rejection and keeps the champion',()=>{
 const actual=evaluateV2(v1,old,freeze,read('arxiv-snapshot-v2.json'));
 assert.deepEqual(actual,read('results-v2.json'));
 assert.equal(actual.records,368);assert.equal(actual.cases,50);
 assert.equal(actual.noRegression,false);assert.equal(actual.meetsTarget,false);
 assert.equal(actual.researchChampion,'mean6');assert.equal(actual.productionPromotion,false);
});
