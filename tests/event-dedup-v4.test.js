import test from 'node:test';import assert from 'node:assert/strict';
import {baseline,candidate,evaluate} from '../research-lab/event-dedup-v4.mjs';
const a={id:'a',theme:'robotics',url:'https://example.org/report?utm_medium=x',title:'Acme factory robot deployment',publishedDay:'2026-12-02',event:'E1',query:'q',rank:1,sourceReadId:'test-a',evidence:'synthetic',publisher:'example'};
const patch=(x)=>({...a,id:'b',url:'https://example.net/b',rank:2,...x});
test('exact URL uses current canonicalization, no cross-theme merging',()=>{assert(baseline(a,patch({url:'https://example.org/report'})));assert(!candidate(a,patch({theme:'cyber',url:'https://example.org/report'})))});
test('conservative overlap and date guard',()=>{assert(candidate(a,patch({title:'Acme factory robot deployment expands'})));assert(!candidate(a,patch({publishedDay:'2026-12-20'})));assert(!candidate(a,patch({publishedDay:null})));assert(!candidate(a,patch({title:'Acme launches unrelated chip'})))});
test('distinct numbers veto fuzzy match',()=>assert(!candidate({...a,title:'Acme factory robot deployment 100'},patch({title:'Acme factory robot deployment 200'}))));
test('denominator and gates reflect genuine labelled pairs, never promote tiny sample',()=>{const r=evaluate({records:[a,patch({title:'Acme factory robot deployment expands'})]});assert.equal(r.baseline.fn,1);assert.equal(r.candidate.tp,1);assert.equal(r.relativeReduction,1);assert.equal(r.acceptResearchOnly,false)});
test('reject absent provenance and preserve exclusions',()=>{assert.throws(()=>evaluate({records:[{...a,sourceReadId:null}]}));assert.equal(evaluate({records:[a,patch({excluded:'unreadable',event:null})]}).excluded,1)});
