import {themes,initialEvidence} from "../src/themes.js";
import {scrapePublicSource} from "./firecrawl-local.mjs";
import {ConvexHttpClient} from "convex/browser";
import {makeFunctionReference} from "convex/server";
const theme=themes.find(t=>t.id===(process.argv[2]||"ai-power"));
if(!theme)throw new Error("Unknown theme");
const source=initialEvidence.find(e=>e.themeId===theme.id);
const record=await scrapePublicSource(theme.id,source.url,theme.hosts);
console.log("Firecrawl Local retrieved "+record.characters+" characters; SHA-256 "+record.sha256);
const url=process.env.VITE_CONVEX_URL,token=process.env.INGEST_TOKEN;
if(url&&token){const client=new ConvexHttpClient(url);console.log(await client.mutation(makeFunctionReference("radar:recordRetrieval"),{token,record}));}
