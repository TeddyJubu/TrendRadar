import {internalMutation} from "./_generated/server.js";
import {v} from "convex/values";
import {themes} from "../src/themes.js";
import {canonicalUrl} from "../src/scoring.js";
import {isAllowedSource} from "../scripts/context-research.mjs";
import {researchGate,DAILY_SEARCH_LIMIT} from "../src/research-policy.js";

const themeId=v.union(v.literal("ai-power"),v.literal("robotics"),v.literal("semis"),v.literal("cyber"),v.literal("nuclear"));
const candidate=v.object({themeId:v.string(),url:v.string(),title:v.string(),publishedAt:v.union(v.string(),v.null()),observedAt:v.string(),summary:v.string(),sourceStatus:v.literal("discovered"),provider:v.literal("Context.dev")});

// Transactional admission control: the indexed read and reservation insert
// happen atomically. The count is deliberately bounded by the cap.
export const reserve=internalMutation({args:{themeId},handler:async(ctx,{themeId})=>{
 const now=Date.now(),day=new Date(now).toISOString().slice(0,10);
 const attempts=await ctx.db.query("researchRuns").withIndex("by_day",q=>q.eq("day",day)).take(DAILY_SEARCH_LIMIT);
 const last=await ctx.db.query("researchRuns").withIndex("by_theme",q=>q.eq("themeId",themeId)).order("desc").first();
 const gate=researchGate({now,dailyCount:attempts.length,lastAttempt:last?.startedAt});
 if(!gate.allowed)return gate;
 const id=await ctx.db.insert("researchRuns",{themeId,day,startedAt:now,status:"running",found:0,added:0});
 return {allowed:true,id};
}});

export const finish=internalMutation({args:{id:v.id("researchRuns"),items:v.array(candidate),failed:v.boolean(),credits:v.optional(v.number())},handler:async(ctx,{id,items,failed,credits})=>{
 const run=await ctx.db.get("researchRuns",id);
 if(!run||run.status!=="running")throw new Error("Invalid research reservation");
 if(items.length>3)throw new Error("Invalid result count");
 const theme=themes.find(t=>t.id===run.themeId);
 let added=0;
 for(const item of items){
  if(!theme||item.themeId!==theme.id||!isAllowedSource(item.url,theme)||canonicalUrl(item.url)!==item.url||item.title.length>180||item.summary.length>1000)continue;
  const prev=await ctx.db.query("evidence").withIndex("by_theme_url",q=>q.eq("themeId",item.themeId).eq("url",item.url)).first();
  if(!prev){await ctx.db.insert("evidence",item);added++;}
 }
 const fields={status:failed?"failed":"complete",completedAt:Date.now(),found:items.length,added};
 if(credits!==undefined&&Number.isFinite(credits)&&credits>=0)fields.credits=credits;
 await ctx.db.patch("researchRuns",id,fields);
 return {found:items.length,added};
}});
