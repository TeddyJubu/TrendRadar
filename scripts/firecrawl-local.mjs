import {createHash} from "node:crypto";
export async function scrapePublicSource(themeId,url,hosts,fetchImpl=fetch){
 const target=new URL(url);
 if(target.protocol!=="https:"||target.username||target.password||!hosts.some(h=>target.hostname===h||target.hostname.endsWith("."+h)))throw new Error("Source is outside allowlist");
 const base=new URL(process.env.FIRECRAWL_LOCAL_URL||"http://127.0.0.1:3002");
 if(!["localhost","127.0.0.1","[::1]"].includes(base.hostname))throw new Error("The research worker requires a loopback Firecrawl server");
 const headers={"Content-Type":"application/json"};
 if(process.env.FIRECRAWL_LOCAL_TOKEN)headers.Authorization="Bearer "+process.env.FIRECRAWL_LOCAL_TOKEN;
 const result=await fetchImpl(new URL("/v2/scrape",base),{method:"POST",headers,body:JSON.stringify({url:target.href,formats:["markdown"],onlyMainContent:true}),signal:AbortSignal.timeout(45000)});
 if(!result.ok)throw new Error("Firecrawl HTTP "+result.status);
 const data=await result.json();
 if(!data.success||data.data?.metadata?.source==="firecrawl-cloud"||data.data?.source==="firecrawl-cloud"||data.data?.blocked||data.data?.metadata?.blocked)throw new Error("Firecrawl local retrieval unavailable");
 const markdown=data.data?.markdown;
 if(typeof markdown!=="string"||markdown.length<100||markdown.length>5000000)throw new Error("Invalid extracted page");
 return {themeId,url:target.href,retrievedAt:new Date().toISOString(),sha256:createHash("sha256").update(markdown).digest("hex"),characters:markdown.length,provider:"Firecrawl Local"};
}
