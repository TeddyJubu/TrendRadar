import test from "node:test";
import assert from "node:assert/strict";
import {scrapePublicSource} from "../scripts/firecrawl-local.mjs";
import {resolveForecast} from "../src/scoring.js";
test("Firecrawl adapter uses the local endpoint and hashes markdown",async()=>{
 const markdown="Official-source content ".repeat(10);
 const fetchStub=async(endpoint,opts)=>{assert.equal(endpoint.hostname,"127.0.0.1");assert.equal(endpoint.pathname,"/v2/scrape");assert.equal(JSON.parse(opts.body).url,"https://www.eia.gov/example");return {ok:true,json:async()=>({success:true,data:{markdown}})}};
 const r=await scrapePublicSource("ai-power","https://www.eia.gov/example",["eia.gov"],fetchStub);
 assert.equal(r.characters,markdown.length);assert.match(r.sha256,/^[a-f0-9]{64}$/);assert.equal(r.provider,"Firecrawl Local");
});
test("rejects non-allowlisted URLs and cloud fallback",async()=>{
 await assert.rejects(()=>scrapePublicSource("x","https://example.com",["eia.gov"],()=>{throw Error("Should not call fetch")}),/allowlist/);
 await assert.rejects(()=>scrapePublicSource("x","https://www.eia.gov/example",["eia.gov"],async()=>({ok:true,json:async()=>({success:true,data:{markdown:"x".repeat(300),source:"firecrawl-cloud"}})})),/unavailable/);
});
test("forecast outcomes require maturity and confirmed collection",()=>{
 const f={id:"demo",themeId:"x",createdAt:"2026-01-01T00:00:00Z",dueAt:"2026-02-01T00:00:00Z",baseline:1,direction:"at or above"};
 const evidence=[{themeId:"x",url:"https://www.eia.gov/example",publishedAt:"2026-01-15",observedAt:"2026-02-01T00:00:00Z",sourceStatus:"verified"}];
 assert.equal(resolveForecast(f,evidence,Date.parse("2026-01-20"),true),null);
 assert.equal(resolveForecast(f,evidence,Date.parse("2026-02-02"),false),null);
 assert.equal(resolveForecast(f,evidence,Date.parse("2026-02-02"),true).correct,true);
 assert.equal(resolveForecast(f,[],Date.parse("2026-02-02"),true).correct,false);
});
