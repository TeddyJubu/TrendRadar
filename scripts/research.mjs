import {themes} from "../src/themes.js";
import {canonicalUrl,uniqueEvidence,makeForecast} from "../src/scoring.js";
import {ConvexHttpClient} from "convex/browser";
import {makeFunctionReference} from "convex/server";
import {writeFile} from "node:fs/promises";
import {scrapePublicSource} from "./firecrawl-local.mjs";
const key=process.env.CONTEXT_DEV_API_KEY;
if(!key){console.error("Set CONTEXT_DEV_API_KEY in .env.local (never expose it to the browser).");process.exit(1);}
const limit=Math.min(5,Math.max(1,Number(process.env.RUN_THEME_LIMIT)||5));
const select=process.argv[2];const selected=(select?themes.filter(x=>x.id===select):themes).slice(0,limit);
if(!selected.length){console.error("Unknown theme.");process.exit(1);}
async function contextSearch(t){const res=await fetch("https://api.context.dev/v1/search",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({query:t.query,index:{id:"web",includeDomains:t.hosts},limit:5,tags:["trendradar"]}),signal:AbortSignal.timeout(25000)});if(!res.ok)throw new Error("Context search HTTP "+res.status);const data=await res.json();if(!Array.isArray(data.results))throw new Error("Invalid search response");return data.results;}
function safeResult(value,t){const u=new URL(value);return ["http:","https:"].includes(u.protocol)&&!u.username&&!u.password&&t.hosts.some(h=>u.hostname===h||u.hostname.endsWith("."+h));}
const items=[],retrievals=[];let failures=0;
for(const t of selected){try{const results=await contextSearch(t);for(const result of results.slice(0,3)){if(!result.url||!safeResult(result.url,t))continue;const url=canonicalUrl(result.url);const record=await scrapePublicSource(t.id,url,t.hosts).catch(()=>null);if(record)retrievals.push(record); // Collected full text is not yet human-verified.
 items.push({themeId:t.id,url,title:String(result.title||url).slice(0,180),publishedAt:result.published_at||null,observedAt:new Date().toISOString(),summary:String(result.description||"Source located").slice(0,1000),sourceStatus:"discovered",provider:record?"Context.dev + Firecrawl (page retrieved)":"Context.dev"});}console.log(t.name+": "+items.filter(i=>i.themeId===t.id).length+" sources");}catch(e){failures++;console.error(t.name+": "+e.message);}}
const clean=uniqueEvidence(items);await writeFile("research-output.json",JSON.stringify(clean,null,2));const convexUrl=process.env.VITE_CONVEX_URL;const token=process.env.INGEST_TOKEN;if(convexUrl&&token&&clean.length){const client=new ConvexHttpClient(convexUrl);await client.mutation(makeFunctionReference("radar:ingest"),{token,items:clean,forecasts:[]});for(const record of retrievals)await client.mutation(makeFunctionReference("radar:recordRetrieval"),{token,record});console.log("Synced to Convex");}else console.log("Saved local research-output.json; configure Convex URL and ingest token to sync.");
if(failures)process.exitCode=1;
