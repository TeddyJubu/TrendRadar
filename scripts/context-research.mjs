import {canonicalUrl, uniqueEvidence} from "../src/scoring.js";

export function isAllowedSource(value, theme){
  try {
    const u=new URL(value);
    return u.protocol==="https:"&&!u.username&&!u.password&&theme.hosts.some(h=>u.hostname===h||u.hostname.endsWith("."+h));
  } catch {return false;}
}

// Search is the fast path. Results are discovered sources, not verified claims.
export async function discoverTheme(theme,{key,fetchImpl=fetch,now=Date.now(),deepScrape=null}={}){
  if(!key)throw new Error("Set CONTEXT_DEV_API_KEY in .env.local (server-only).");
  const from=new Date(now-60*86400000).toISOString().slice(0,10);
  const to=new Date(now).toISOString().slice(0,10);
  const response=await fetchImpl("https://api.context.dev/v1/search",{
    method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},
    body:JSON.stringify({query:theme.query,index:{id:"web",includeDomains:theme.hosts,date:{from,to}},limit:5,tags:["trendradar"],timeoutOpts:{milliseconds:18000,behavior:"fail"}}),
    signal:AbortSignal.timeout(22000)
  });
  if(!response.ok){
    const hint={401:"API key not authorized",402:"check available credits",403:"check key permissions or credits",408:"request timed out",429:"rate limited"};
    throw new Error("Context.dev HTTP "+response.status+(hint[response.status]?" — "+hint[response.status]:""));
  }
  const data=await response.json();
  if(!Array.isArray(data.results))throw new Error("Invalid Context.dev search response");
  const items=uniqueEvidence(data.results.filter(r=>r&&isAllowedSource(r.url,theme)).map(r=>{
    const published=Date.parse(r.published_at);
    return {themeId:theme.id,url:canonicalUrl(r.url),title:String(r.title||r.url).slice(0,180),publishedAt:Number.isFinite(published)&&published<=now?new Date(published).toISOString():null,observedAt:new Date(now).toISOString(),summary:String(r.description||"Source located; review the original page.").slice(0,1000),sourceStatus:"discovered",provider:"Context.dev"};
  })).slice(0,3);
  const retrievals=[];
  if(deepScrape){
    for(const item of items){
      const record=await deepScrape(theme.id,item.url,theme.hosts).catch(()=>null);
      if(record){retrievals.push(record);item.provider="Context.dev + Firecrawl (page retrieved)";}
    }
  }
  return {items,retrievals,creditsConsumed:typeof data.key_metadata?.credits_consumed==="number"?data.key_metadata.credits_consumed:null};
}
