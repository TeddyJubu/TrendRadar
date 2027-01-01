import test from 'node:test';
import assert from 'node:assert/strict';
import {allowSemantic,anchors,cosine,computePairs,score,selectDev} from '../research-lab/event-dedup-v5a.mjs';
const item=(id,title,over={})=>({id,title,url:`https://example.com/${id}`,theme:'test',publishedDay:'2020-01-01',...over});
test('semantic rescue is bounded by topic, date, token, numeric and capitalized anchors',()=>{
 const a=item('a','Company Nova ships 10 units');
 assert.equal(allowSemantic(a,item('b','Today Nova ships 10 units')),true);
 assert.equal(allowSemantic(a,item('b','Today Nova ships 20 units')),false);
 assert.equal(allowSemantic(a,item('b','Today Orion ships 10 units')),false);
 assert.equal(allowSemantic(a,item('b','Different Nova ships 10 units',{publishedDay:'2020-01-09'})),false);
 assert.equal(allowSemantic(a,item('b','Today Nova ships 10 units',{theme:'other'})),false);
 assert.equal(allowSemantic(item('a','alpha beta gamma'),item('b','delta epsilon zeta')),false);
 assert.deepEqual([...anchors('Company Nova ships')],['nova']);
});
test('cosine rejects malformed input and uses normalized vectors',()=>{
 const a=Array(384).fill(0);a[0]=1;const b=a.slice();assert.equal(cosine(a,b),1);b[0]=-1;assert.equal(cosine(a,b),-1);assert.throws(()=>cosine([1],[1]));b[0]=NaN;assert.throws(()=>cosine(a,b));
});
test('accepted lexical champion remains unchanged and semantic rescue cannot remove its positives',()=>{
 const a=item('a','Nova launches new energy storage facility');const b=item('b','Nova launches new energy storage facility');
 const x=Array(384).fill(0);x[0]=1;const y=x.map(v=>-v);
 const p=computePairs({records:[a,b],pairs:[{id:'p',a:'a',b:'b',theme:'test'}]},{a:x,b:y}).output;
 const s=score(p,[{id:'p',same:true,stratum:'positive'}],.95);assert.equal(p[0].base,true);assert.equal(s.candidate.tp,1);assert.equal(s.relative,null);
});
test('any extra false merge is a failed gate; choose only passing dev thresholds',()=>{
 const ps=[{id:'1',base:false,sim:.91,theme:'t'},{id:'2',base:false,sim:.81,theme:'t'}];
 const ls=[{id:'1',same:true,stratum:'positive'},{id:'2',same:false,stratum:'hard-negative'}];
 const bad=score(ps,ls,.8),good=score(ps,ls,.9);assert.equal(bad.gates.noAdditionalFalseMerges,false);assert.equal(bad.passes,false);assert.equal(good.passes,true);assert.equal(selectDev([bad,good]),.9);assert.equal(selectDev([bad]),null);
 assert.equal(selectDev([good,{...good,threshold:.95}]),.95);
 assert.throws(()=>score(ps,[ls[1],ls[0]],.9));
});
