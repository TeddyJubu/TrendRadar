"use node";
import {action} from "./_generated/server.js";
import {internal} from "./_generated/api.js";
import {v} from "convex/values";
import {themes} from "../src/themes.js";
import {discoverTheme} from "../scripts/context-research.mjs";

export const discover=action({args:{themeId:v.union(v.literal("ai-power"),v.literal("robotics"),v.literal("semis"),v.literal("cyber"),v.literal("nuclear"))},handler:async(ctx,{themeId})=>{
 const key=process.env.CONTEXT_DEV_API_KEY;
 if(!key)return {status:"unconfigured"};
 const theme=themes.find(t=>t.id===themeId);
 if(!theme)return {status:"unavailable"};
 const gate=await ctx.runMutation(internal.research.reserve,{themeId});
 if(!gate.allowed)return {status:gate.status,retryAt:gate.retryAt};
 try{
   const {items,creditsConsumed}=await discoverTheme(theme,{key});
   const args={id:gate.id,items,failed:false};
   if(typeof creditsConsumed==="number"&&Number.isFinite(creditsConsumed)&&creditsConsumed>=0)args.credits=creditsConsumed;
   const result=await ctx.runMutation(internal.research.finish,args);
   return {status:"complete",...result};
 }catch{
   await ctx.runMutation(internal.research.finish,{id:gate.id,items:[],failed:true});
   return {status:"failed"};
 }
}});
