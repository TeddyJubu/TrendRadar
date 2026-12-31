import test from 'node:test';import assert from 'node:assert/strict';
import {expanded,evaluate} from '../research-lab/event-dedup-v4b.mjs';
const row=(title,url='https://example.com/a',theme='t',publishedDay='2014-08-01')=>({title,url,theme,publishedDay});
test('lexical fallback normalizes acquisition and plural wording',()=>{
 assert.equal(expanded(row('Acme buys regional robotics companies'),row('Acme acquires regional robotics company','https://example.org/b')),true);
});
test('numeric veto retained',()=>assert.equal(expanded(row('Acme buys 10 regional robotics companies'),row('Acme acquires 20 regional robotics company','https://example.org/b')),false));
test('theme and time guards',()=>{
 assert.equal(expanded(row('Acme buys regional robotics companies'),row('Acme acquires regional robotics company','https://example.org/b','b')),false);
 assert.equal(expanded(row('Acme buys regional robotics companies'),row('Acme acquires regional robotics company','https://example.org/b','t','2014-08-15')),false);
});
test('ambiguous label IDs reject',()=>assert.throws(()=>evaluate({pairs:[{id:'a'}]},{pairs:[{id:'b',same:true,stratum:'positive'}]})));
test('tiny evaluation cannot pass gates',()=>{
 const a=row('Acme buys regional robotics companies'),b=row('Acme acquires regional robotics company','https://example.org/b');
 assert.equal(evaluate({pairs:[{id:'p',a,b}]},{pairs:[{id:'p',same:true,stratum:'positive'}]}).acceptResearchOnly,false);
});
