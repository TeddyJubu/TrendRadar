import test from "node:test";
import assert from "node:assert/strict";
import {discoverTheme} from "../scripts/context-research.mjs";

const theme={id:"robotics",query:"industrial robots",hosts:["ifr.org"]};
const now=Date.parse("2026-12-24T20:00:00Z");
const results=[{url:"https://ifr.org/press?utm_source=x",title:"Report",description:"Reporting on automation",published_at:"2026-12-15T00:00:00Z"},
 {url:"https://ifr.org/press",title:"Duplicate"},
 {url:"not a url"},{url:"https://ifr.org.evil.test/a"},{url:"https://user:secret@ifr.org/a"},{url:"http://ifr.org/a"},
 {url:"https://ifr.org/future",published_at:"2027-01-01T00:00:00Z"}];
const fetchStub=async(url,options)=>{
  assert.equal(url,"https://api.context.dev/v1/search");
  assert.equal(options.headers.Authorization,"Bearer mocked");
  const body=JSON.parse(options.body);
  assert.deepEqual(body.index.includeDomains,theme.hosts);
  assert.deepEqual(body.index.date,{from:"2026-10-25",to:"2026-12-24"});
  assert.equal(body.limit,5);
  return {ok:true,json:async()=>({results})};
};
test("Context fast path discovers bounded, deduplicated allowlisted sources without Firecrawl",async()=>{
  const {items,retrievals}=await discoverTheme(theme,{key:"mocked",fetchImpl:fetchStub,now});
  assert.equal(items.length,2);assert.equal(items[0].url,"https://ifr.org/press");assert.equal(items[0].sourceStatus,"discovered");
  assert.equal(items[1].publishedAt,null);assert.equal(retrievals.length,0);
});
test("Firecrawl retrieval is opt-in and never changes verification status",async()=>{
 const {items,retrievals}=await discoverTheme(theme,{key:"mocked",fetchImpl:fetchStub,now,deepScrape:async(themeId,url)=>({themeId,url})});
 assert.equal(retrievals.length,2);assert.ok(items.every(i=>i.sourceStatus==="discovered"));
});
test("Context missing key and rate limits return actionable errors",async()=>{
 await assert.rejects(()=>discoverTheme(theme,{key:""}),/CONTEXT_DEV_API_KEY/);
 await assert.rejects(()=>discoverTheme(theme,{key:"mocked",now,fetchImpl:async()=>({ok:false,status:429})}),/429.*rate limited/);
});

function limited(delay,shouldRetry){
  return new Response("",{status:429,headers:{...(delay==null?{}:{"Retry-After":delay}),...(shouldRetry==null?{}:{"X-Should-Retry":shouldRetry})}});
}
function retryHarness(responses,background=true){
 let calls=0;const sleeps=[];
 const run=()=>discoverTheme(theme,{key:"mocked",now,background,clock:()=>now,random:()=>0,sleep:async ms=>{sleeps.push(ms);},fetchImpl:async()=>{const r=responses[calls++];assert.ok(r,"unexpected repeated request");return r;}});
 return {run,sleeps,calls:()=>calls};
}
test("background rate limit recovers exactly once after Retry-After plus jitter",async()=>{
 const h=retryHarness([limited("1"),new Response(JSON.stringify({results}),{status:200})]);
 const result=await h.run();assert.equal(result.items.length,2);assert.equal(result.rateLimitRetries,1);assert.deepEqual(h.sleeps,[1100]);assert.equal(h.calls(),2);
});
test("interactive rate limit fails immediately with an explicit retry time",async()=>{
 const h=retryHarness([limited("2")],false);
 await assert.rejects(h.run,e=>e.status===429&&e.retryAt===new Date(now+2000).toISOString());
 assert.equal(h.calls(),1);assert.deepEqual(h.sleeps,[]);
});
test("HTTP-date Retry-After is honored",async()=>{
 const h=retryHarness([limited(new Date(now+2000).toUTCString()),new Response(JSON.stringify({results}),{status:200})]);
 await h.run();assert.deepEqual(h.sleeps,[2100]);assert.equal(h.calls(),2);
});
test("background does not retry long, missing, invalid or explicitly non-retryable limits",async()=>{
 for(const response of [limited("60"),limited(null),limited("not a delay"),limited("1","false")]){
  const h=retryHarness([response]);await assert.rejects(h.run,/429.*rate limited/);assert.equal(h.calls(),1);assert.deepEqual(h.sleeps,[]);
 }
});
test("a second 429 stops the job without a retry storm",async()=>{
 const h=retryHarness([limited("1"),limited("2")]);await assert.rejects(h.run,e=>e.status===429&&e.retryAt===new Date(now+2000).toISOString());
 assert.equal(h.calls(),2);assert.deepEqual(h.sleeps,[1100]);
});
test("unrelated HTTP failure is never retried",async()=>{
 const h=retryHarness([new Response("",{status:401})]);await assert.rejects(h.run,/401.*not authorized/);
 assert.equal(h.calls(),1);assert.deepEqual(h.sleeps,[]);
});
