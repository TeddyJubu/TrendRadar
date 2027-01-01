import {themes} from "../src/themes.js";
import {uniqueEvidence} from "../src/scoring.js";
import {ConvexHttpClient} from "convex/browser";
import {makeFunctionReference} from "convex/server";
import {writeFile} from "node:fs/promises";
import {discoverTheme} from "./context-research.mjs";
import {scrapePublicSource} from "./firecrawl-local.mjs";

const key=process.env.CONTEXT_DEV_API_KEY;
if(!key){console.error("Set CONTEXT_DEV_API_KEY in .env.local (never expose it to the browser).");process.exit(1);}
const args=process.argv.slice(2),deep=args.includes("--deep"),select=args.find(a=>!a.startsWith("--"));
if(args.some(a=>a.startsWith("--")&&a!=="--deep"))throw new Error("Usage: npm run research -- [theme-id] [--deep]");
const limit=Math.min(5,Math.max(1,Math.floor(Number(process.env.RUN_THEME_LIMIT)||5)));
const selected=(select?themes.filter(x=>x.id===select):themes).slice(0,limit);
if(!selected.length){console.error("Unknown theme.");process.exit(1);}

const items=[],retrievals=[];let failures=0,recovered=0,rateLimited=0;
console.log(deep?"Context.dev search + optional Firecrawl Local verification retrieval":"Context.dev fast discovery (no Firecrawl scraping)");
async function collect(theme){
  try{
    const result=await discoverTheme(theme,{key,background:true,deepScrape:deep?scrapePublicSource:null});
    items.push(...result.items);retrievals.push(...result.retrievals);
    recovered+=result.rateLimitRetries;
    console.log(theme.name+": "+result.items.length+" sources found");
  }catch(e){failures++;if(e.status===429)rateLimited++;console.error(theme.name+": "+e.message);}
}
// Bound the number of simultaneous requests; don't fan out into unbounded credits.
for(let i=0;i<selected.length;i+=2)await Promise.all(selected.slice(i,i+2).map(collect));
console.log(`Context.dev rate limit summary: ${recovered} recovered themes; ${rateLimited} deferred themes; ${failures} total failures.`);
const clean=uniqueEvidence(items);
await writeFile("research-output.json",JSON.stringify(clean,null,2));
const convexUrl=process.env.VITE_CONVEX_URL,token=process.env.INGEST_TOKEN;
if(convexUrl&&token&&clean.length){
  const client=new ConvexHttpClient(convexUrl);
  await client.mutation(makeFunctionReference("radar:ingest"),{token,items:clean,forecasts:[]});
  for(const record of retrievals)await client.mutation(makeFunctionReference("radar:recordRetrieval"),{token,record});
  console.log("Synced discovered sources to Convex. Review the original pages before scoring.");
}else console.log("Saved local research-output.json; configure Convex URL and ingest token to sync.");
if(failures)process.exitCode=1;
