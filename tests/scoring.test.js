import test from "node:test";import assert from "node:assert/strict";import {canonicalUrl,uniqueEvidence,scoreTheme,makeForecast} from "../src/scoring.js";
const asOf=Date.parse("2026-12-24T00:00:00Z");const evidence=(host,days,extra={})=>({themeId:"x",url:"https://"+host+"/a",publishedAt:new Date(asOf-days*86400000).toISOString(),observedAt:new Date(asOf).toISOString(),sourceStatus:"verified",...extra});
test("canonical URL removes tracking",()=>assert.equal(canonicalUrl("https://a.com/x?utm_source=y#z"),"https://a.com/x"));
test("dedup tracks sources per theme",()=>assert.equal(uniqueEvidence([evidence("a.com",1),evidence("a.com",1)]).length,1));
test("no score without both periods",()=>assert.equal(scoreTheme([evidence("a.com",1)],asOf).score,null));
test("ignores unverified and future publication",()=>assert.deepEqual(scoreTheme([evidence("a.com",1),evidence("b.com",40),evidence("c.com",-1),evidence("d.com",2,{sourceStatus:"discovered"})],asOf),{recent:1,prior:1,score:50,signal:"Steady"}));
test("forecast timestamp and baseline are explicit",()=>{const f=makeForecast("x",[evidence("a.com",5),evidence("b.com",40),evidence("c.com",2)],asOf);assert.equal(f.baseline,2);assert.equal(f.status,"pending");assert.equal(f.dueAt,"2027-01-23T00:00:00.000Z");});
