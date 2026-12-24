// Transparent research signal, not a return probability.
const day=86400000;
export const sourceDomain=url=>{const host=new URL(url).hostname.replace(/^www\./,"");const known=["pjm.com","eia.gov","energy.gov","iea.org","ferc.gov","ifr.org","nist.gov","commerce.gov","cisa.gov"];return known.find(d=>host===d||host.endsWith("."+d))||host;};
export function canonicalUrl(raw){const u=new URL(raw); if(u.protocol!=="https:" && u.protocol!=="http:") throw new Error("HTTP(S) only"); if(u.username||u.password) throw new Error("Invalid source URL"); u.hash=""; for(const key of [...u.searchParams.keys()]) if(key.startsWith("utm_")||["ref","fbclid","gclid"].includes(key)) u.searchParams.delete(key); return u.toString();}
export function uniqueEvidence(items){const seen=new Set();return items.filter(x=>{try{const k=x.themeId+"|"+canonicalUrl(x.url);if(seen.has(k))return false;seen.add(k);return true;}catch{return false;}})}
export function evidenceCounts(items,asOf=Date.now()){const day=86400000;const recent=new Set(),prior=new Set();for(const item of uniqueEvidence(items)){if(item.sourceStatus!=="verified"||!item.publishedAt)continue;const ms=Date.parse(item.publishedAt),observed=Date.parse(item.observedAt);if(!Number.isFinite(ms)||!Number.isFinite(observed)||ms>asOf||observed>asOf)continue;const age=(asOf-ms)/day;const host=sourceDomain(item.url);if(age<30)recent.add(host);else if(age<60)prior.add(host);}return {recent:recent.size,prior:prior.size};}
export function scoreFromCounts(recent,prior){const counts={recent,prior};if(!recent||!prior)return {...counts,score:null,signal:"Insufficient history"};const score=Math.round(50+50*(recent-prior)/(recent+prior));return {...counts,score,signal:score>55?"Accelerating":score<45?"Cooling":"Steady"};}
export function scoreTheme(items,asOf=Date.now()){const {recent,prior}=evidenceCounts(items,asOf);return scoreFromCounts(recent,prior);}
export function makeForecast(themeId,items,asOf=Date.now()){const {recent,prior,score,signal}=scoreTheme(items,asOf);if(score===null)return null;return {id:themeId+"-"+new Date(asOf).toISOString(),themeId,createdAt:new Date(asOf).toISOString(),dueAt:new Date(asOf+30*86400000).toISOString(),metric:"Unique verified source domains in next 30 days",baseline:recent,direction:signal==="Cooling"?"below":"at or above",status:"pending",score,priorDomains:prior,method:"domain-momentum-v1",evidenceUrls:uniqueEvidence(items).filter(e=>{const p=Date.parse(e.publishedAt),o=Date.parse(e.observedAt);return e.sourceStatus==="verified"&&Number.isFinite(p)&&Number.isFinite(o)&&o<=asOf&&p<=asOf&&p>asOf-60*day}).map(e=>e.url).slice(0,30)};}

// A resolved result is an observed count, not a simulated investment return.
export function resolveForecast(forecast,items,asOf=Date.now(),coverageConfirmed=false){
 if(asOf<Date.parse(forecast.dueAt)||!coverageConfirmed)return null;
 const start=Date.parse(forecast.createdAt),end=Date.parse(forecast.dueAt);
 const domains=new Set();const sources=[];
 for(const e of uniqueEvidence(items)){if(e.themeId!==forecast.themeId||e.sourceStatus!=="verified")continue;const p=Date.parse(e.publishedAt),o=Date.parse(e.observedAt);if(!Number.isFinite(p)||!Number.isFinite(o)||p<=start||p>end||o>asOf)continue;domains.add(sourceDomain(e.url));sources.push(e.url);}
 const actual=domains.size;const correct=forecast.direction==="below"?actual<forecast.baseline:actual>=forecast.baseline;
 return {forecastId:forecast.id,resolvedAt:new Date(asOf).toISOString(),actual,correct,evidenceUrls:sources.slice(0,30)};
}
