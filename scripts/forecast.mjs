import {themes} from "../src/themes.js";
import {makeForecast} from "../src/scoring.js";
import {ConvexHttpClient} from "convex/browser";
import {makeFunctionReference} from "convex/server";
const url=process.env.VITE_CONVEX_URL,token=process.env.INGEST_TOKEN;
if(!url||!token)throw new Error("Configure local Convex and INGEST_TOKEN.");
const client=new ConvexHttpClient(url);
const snapshot=await client.query(makeFunctionReference("radar:snapshot"),{});
const now=Date.now(),today=new Date(now).toISOString().slice(0,10);
const candidates=[];
for(const theme of themes){
 const f=makeForecast(theme.id,snapshot.evidence.filter(e=>e.themeId===theme.id),now);
 if(!f){console.log(theme.name+": insufficient verified history");continue;}
 f.id=theme.id+"-"+today;
 if(snapshot.forecasts.some(x=>x.id===f.id)){console.log(theme.name+": already recorded today");continue;}
 candidates.push(f);
}
if(!candidates.length){console.log("No forecast created: never invent a signal.");process.exit(0);}
console.log(JSON.stringify(candidates,null,2));
if(process.argv.includes("--commit")){await client.mutation(makeFunctionReference("radar:ingest"),{token,items:[],forecasts:candidates});console.log("Recorded "+candidates.length+" immutable research forecasts.");}else console.log("Preview only; rerun with --commit after review.");
