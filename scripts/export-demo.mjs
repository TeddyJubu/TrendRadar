import {writeFile} from "node:fs/promises";
import {ConvexHttpClient} from "convex/browser";
import {makeFunctionReference} from "convex/server";
const url=process.env.VITE_CONVEX_URL;
if(!url)throw new Error("Set VITE_CONVEX_URL for the local database.");
const snapshot=await new ConvexHttpClient(url).query(makeFunctionReference("radar:snapshot"),{});
const fields=(record,keys)=>Object.fromEntries(keys.filter(key=>record[key]!==undefined).map(key=>[key,record[key]]));
const output={capturedAt:new Date().toISOString(),
 evidence:snapshot.evidence.map(e=>fields(e,["themeId","url","title","publishedAt","observedAt","summary","sourceStatus","provider"])),
 forecasts:snapshot.forecasts.map(f=>fields(f,["id","themeId","createdAt","dueAt","metric","baseline","direction","status","score","priorDomains","method","evidenceUrls"])),
 retrievals:(snapshot.retrievals||[]).map(r=>fields(r,["themeId","url","retrievedAt","sha256","characters","provider"])),
 outcomes:(snapshot.outcomes||[]).map(o=>fields(o,["forecastId","resolvedAt","actual","correct","evidenceUrls"]))};
await writeFile("src/demo-snapshot.json",JSON.stringify(output,null,2)+"\n");
console.log("Exported sanitized, dated public-source demo snapshot",Object.fromEntries(["evidence","forecasts","retrievals","outcomes"].map(k=>[k,output[k].length])));
