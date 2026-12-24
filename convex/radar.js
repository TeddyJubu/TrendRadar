import {resolveForecast} from "../src/scoring.js";
import {queryGeneric,mutationGeneric} from "convex/server";
import {v} from "convex/values";
const evidence=v.object({themeId:v.string(),url:v.string(),title:v.string(),publishedAt:v.union(v.string(),v.null()),observedAt:v.string(),summary:v.string(),sourceStatus:v.union(v.literal("verified"),v.literal("discovered")),provider:v.string()});
const forecast=v.object({id:v.string(),themeId:v.string(),createdAt:v.string(),dueAt:v.string(),metric:v.string(),baseline:v.number(),direction:v.string(),status:v.string(),score:v.number(),priorDomains:v.optional(v.number()),method:v.optional(v.string()),evidenceUrls:v.optional(v.array(v.string()))});
export const snapshot=queryGeneric({args:{},handler:async(ctx)=>({evidence:await ctx.db.query("evidence").order("desc").take(500),forecasts:await ctx.db.query("forecasts").order("desc").take(100),outcomes:await ctx.db.query("outcomes").order("desc").take(100),retrievals:await ctx.db.query("retrievals").order("desc").take(500),researchRuns:await ctx.db.query("researchRuns").order("desc").take(15)})});
export const ingest=mutationGeneric({args:{token:v.string(),items:v.array(evidence),forecasts:v.array(forecast)},handler:async(ctx,{token,items,forecasts})=>{
 if(!process.env.INGEST_TOKEN||token!==process.env.INGEST_TOKEN)throw new Error("Unauthorized");
 if(items.length>30||forecasts.length>5)throw new Error("Batch limit exceeded");
 let added=0;for(const item of items){if(!/^https?:\/\//.test(item.url)||item.summary.length>2000)throw new Error("Invalid source");const prev=await ctx.db.query("evidence").withIndex("by_theme_url",q=>q.eq("themeId",item.themeId).eq("url",item.url)).first();if(!prev){await ctx.db.insert("evidence",item);added++;}else if(prev.sourceStatus==="discovered"&&item.sourceStatus==="verified"){await ctx.db.patch(prev._id,item);}}
 for(const f of forecasts){const prev=await ctx.db.query("forecasts").withIndex("by_key",q=>q.eq("id",f.id)).first();if(!prev){await ctx.db.insert("forecasts",f);}}
 return {added};
}});

const retrieval=v.object({themeId:v.string(),url:v.string(),retrievedAt:v.string(),sha256:v.string(),characters:v.number(),provider:v.literal("Firecrawl Local")});
export const recordRetrieval=mutationGeneric({args:{token:v.string(),record:retrieval},handler:async(ctx,{token,record})=>{
 if(!process.env.INGEST_TOKEN||token!==process.env.INGEST_TOKEN)throw new Error("Unauthorized");
 if(!/^[a-f0-9]{64}$/.test(record.sha256)||record.characters<100||record.characters>5000000)throw new Error("Invalid retrieval");
 const source=await ctx.db.query("evidence").withIndex("by_theme_url",q=>q.eq("themeId",record.themeId).eq("url",record.url)).first();if(!source)throw new Error("Source not in evidence registry");
 const prev=await ctx.db.query("retrievals").withIndex("by_source_hash",q=>q.eq("themeId",record.themeId).eq("url",record.url).eq("sha256",record.sha256)).first();if(prev)return {added:false};await ctx.db.insert("retrievals",record);return {added:true};
}});
export const recordOutcome=mutationGeneric({args:{token:v.string(),forecastId:v.string(),coverageConfirmed:v.boolean()},handler:async(ctx,{token,forecastId,coverageConfirmed})=>{
 if(!process.env.INGEST_TOKEN||token!==process.env.INGEST_TOKEN)throw new Error("Unauthorized");if(!coverageConfirmed)throw new Error("Coverage review required");
 const f=await ctx.db.query("forecasts").withIndex("by_key",q=>q.eq("id",forecastId)).first();if(!f)throw new Error("Unknown forecast");
 if(await ctx.db.query("outcomes").withIndex("by_forecast",q=>q.eq("forecastId",forecastId)).first())throw new Error("Already resolved");
 const all=await ctx.db.query("evidence").withIndex("by_theme_url",q=>q.eq("themeId",f.themeId)).take(1000);if(all.length===1000)throw new Error("Evidence collection exceeds bounded resolution capacity");
 const result=resolveForecast(f,all,Date.now(),coverageConfirmed);if(!result)throw new Error("Forecast has not matured");await ctx.db.insert("outcomes",result);return result;
}});
