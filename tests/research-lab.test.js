import test from 'node:test';
import assert from 'node:assert/strict';
import {monthRange,verifySnapshot,rowsFor,evaluate,pairedInterval} from '../research-lab/evaluate.mjs';
const protocol={id:'fixture',collectionStart:'2020-01',collectionEnd:'2022-12',developmentEnd:'2021-12',holdoutStart:'2022-01',minHistory:12,series:{x:'fixture'},modelCandidates:['last','seasonal-last','mean3','mean6','ewma','damped-trend','seasonal-blend'],limitations:'synthetic only'};
const months=monthRange(protocol.collectionStart,protocol.collectionEnd);
function snapshot(values){const records=values.flatMap((n,i)=>Array.from({length:n},(_,j)=>({id:i+'-'+j,firstSubmitted:months[i]+'-01T00:00:00Z'})));return {protocolId:protocol.id,series:{x:{counts:Object.fromEntries(months.map((m,i)=>[m,values[i]])),total:records.length,records,pages:[{entries:records.length,sha256:'a'.repeat(64),observedAt:'2026-12-26T00:00:00Z'}]}}};}
test('gaps are not fabricated zeros; true zero with complete source coverage is valid',()=>{
 const s=snapshot(months.map(()=>0)); assert.equal(verifySnapshot(protocol,s).x.length,36);
 delete s.series.x.counts['2020-03'];assert.throws(()=>verifySnapshot(protocol,s),/Incomplete/);
});
test('count mismatch, duplicate records and missing provenance fail closed',()=>{
 const s=snapshot(months.map(()=>1));s.series.x.counts['2020-01']=2;assert.throws(()=>verifySnapshot(protocol,s),/Count does not match/);
 const d=snapshot(months.map(()=>1));d.series.x.records[1].id=d.series.x.records[0].id;assert.throws(()=>verifySnapshot(protocol,d),/Invalid source ID/);
 const p=snapshot(months.map(()=>1));p.series.x.pages=[];assert.throws(()=>verifySnapshot(protocol,p),/provenance/);
});
test('forecast origin cannot see current or later observations',()=>{
 const v=months.map((_,i)=>i+1),w=[...v];w[12]=999;w[13]=999;
 const a=rowsFor({x:v},months,'mean3',12,'2021-01','2021-01')[0],b=rowsFor({x:w},months,'mean3',12,'2021-01','2021-01')[0];
 assert.equal(a.pred,b.pred);assert.notEqual(a.actual,b.actual);
});
test('holdout changes do not alter development model selection',()=>{
 const a=months.map((_,i)=>i%12+1),b=a.map((x,i)=>i<24?x:60-x);
 const r=evaluate(protocol,snapshot(a)),s=evaluate(protocol,snapshot(b));
 assert.deepEqual(r.development,s.development);assert.equal(r.holdout.cases,12);assert.equal(r.productionPromotion,false);assert.notEqual(r.holdout.candidate,s.holdout.candidate);
});
test('no magical 5% gain against a perfect baseline; no promotion',()=>{
 const r=evaluate(protocol,snapshot(months.map(()=>3)));assert.equal(r.holdout.relativeImprovementPercent,null);assert.equal(r.holdout.meetsExploratoryTarget,false);
});
test('paired block bootstrap rejects mismatched cases',()=>assert.throws(()=>pairedInterval([{series:'x',month:'2022-01',loss:1}],[{series:'x',month:'2022-02',loss:1}]),/Mismatched/));
test('checked-in lab result and dashboard summary reproduce the frozen source data',async()=>{
 const {readFile}=await import('node:fs/promises');
 const read=async path=>JSON.parse(await readFile(new URL(path,import.meta.url),'utf8'));
 const p=await read('../research-lab/protocol.json'),s=await read('../research-lab/arxiv-snapshot.json');
 const frozen=await read('../research-lab/results-v1.json'),summary=await read('../src/research-lab-summary.json');
 const result=evaluate(p,s);
 assert.deepEqual(result,frozen);
 assert.equal(summary.total,Object.values(s.series).reduce((n,v)=>n+v.total,0));
 const {total,counts,...rest}=summary;assert.deepEqual(rest,frozen);
 assert.deepEqual(counts,Object.fromEntries(Object.entries(s.series).map(([k,v])=>[k,v.total])));
});
test('scientific evidence is separated by theme and contains versioned references and limitations',async()=>{
 const {readFile}=await import('node:fs/promises');
 const e=JSON.parse(await readFile(new URL('../src/science-evidence.json',import.meta.url),'utf8'));
 assert.equal(new Set(e.map(p=>p.url)).size,e.length);
 for(const id of ['ai-power','robotics','semis','cyber','nuclear'])assert.ok(e.filter(p=>p.themeId===id).length>=2);
 for(const p of e){assert.match(p.url,/^https:\/\/arxiv\.org\/abs\/\d{4}\.\d+v\d+$/);assert.ok(p.caution&&p.signal&&p.kind&&p.date);assert.equal(p.sourceStatus,undefined);}
});
