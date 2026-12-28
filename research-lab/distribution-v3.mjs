import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {verifySnapshot,monthRange} from './evaluate.mjs';
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
// Both models share the same point mean; only dispersion changes.
export function parameters(history,model){
 if(history.length<12||history.some(x=>!Number.isSafeInteger(x)||x<0))throw Error('Invalid count history');
 const mu=Math.max(.1,mean(history.slice(-6)));
 if(model==='poisson')return {mu,r:null};
 if(model!=='negative-binomial')throw Error('Unknown model');
 const h=history.slice(-12),m=mean(h),v=h.reduce((s,x)=>s+(x-m)**2,0)/(h.length-1);
 const r=v>m&&m>0?Math.max(1,m*m/(v-m)):null;
 return {mu,r:r!==null&&r<1e6?r:null};
}
// Discrete count CDF; stop only after actual and upper tail covered.
// Conservative bounded execution; fail rather than return truncated scores.
export function distribution({mu,r},actual=0){
 if(!(mu>0&&Number.isFinite(mu))||!(r===null||r>=1&&Number.isFinite(r))||!Number.isSafeInteger(actual)||actual<0||actual>100000)throw Error('Invalid distribution');
 const q=r===null?null:mu/(r+mu);
 let p=Math.exp(r===null?-mu:-r*Math.log1p(mu/r)),cdf=0;const c=[];
 if(!p)throw Error('Numerical underflow');
 for(let k=0;k<100000;k++){
  cdf=Math.min(1,cdf+p);c.push(cdf);
  if(k>=actual&&1-cdf<1e-12)return c;
  p*=r===null?mu/(k+1):q*(k+r)/(k+1);
 }
 throw Error('Tail did not converge');
}
export function scores(params,actual){
 const c=distribution(params,actual), quantile=p=>c.findIndex(x=>x>=p);
 const crps=c.reduce((s,f,k)=>s+(f-Number(k>=actual))**2,0);
 const pZero=c[0],lo80=quantile(.1),hi80=quantile(.9),lo95=quantile(.025),hi95=quantile(.975);
 return {crps,brierZero:(pZero-Number(actual===0))**2,cover80:Number(actual>=lo80&&actual<=hi80),width80:hi80-lo80,cover95:Number(actual>=lo95&&actual<=hi95),width95:hi95-lo95};
}
export function development(protocol,snapshot){
 const series=verifySnapshot(protocol,snapshot),months=monthRange(protocol.collectionStart,protocol.collectionEnd),end=months.indexOf(protocol.developmentEnd)+1;
 // Target one full calendar month after the most recently usable full month;
 // e.g. Jan 2027 target uses history through Nov 2026, never Dec.
 const results={};
 for(const model of ['poisson','negative-binomial']){
  const rows=[];for(const [id,all] of Object.entries(series)){
   const a=all.slice(0,end),scale=Math.max(1,mean(a.slice(0,12)));
   for(let i=13;i<a.length;i++){
    const s=scores(parameters(a.slice(0,i-1),model),a[i]);rows.push({id,month:months[i],...s,scaledCrps:s.crps/scale});
   }
  }
  results[model]={cases:rows.length,...Object.fromEntries(['scaledCrps','brierZero','cover80','width80','cover95','width95'].map(k=>[k,mean(rows.map(x=>x[k]))])),subgroups:Object.fromEntries(Object.keys(series).map(id=>[id,mean(rows.filter(x=>x.id===id).map(x=>x.scaledCrps))]))};
 }
 return {scope:'development only; Jan 2024 onward excluded from scoring',results,relativeCrpsImprovementPercent:100*(1-results['negative-binomial'].scaledCrps/results.poisson.scaledCrps)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));console.log(JSON.stringify(development(read('./protocol.json'),read('./arxiv-snapshot.json')),null,2));}
