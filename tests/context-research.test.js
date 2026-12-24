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
