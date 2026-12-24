import {sourceDomain,scoreFromCounts,uniqueEvidence} from "./scoring.js";
const day=86400000;

// A retrospective publication-date replay, NOT an as-of archived backtest.
// Sources were discovered and reviewed today; their publication dates are used
// only to gate which records each simulated historical origin may see.
export function replayHistorical(corpus){
 const start=Date.parse(corpus.start),end=Date.parse(corpus.endExclusive),step=corpus.windowDays*day;
 if(!Number.isFinite(start)||!Number.isFinite(end)||step!==30*day||(end-start)%step!==0||end<=start)throw new Error("Invalid replay windows");
 const evidence=uniqueEvidence(corpus.evidence).filter(e=>e.sourceStatus==="verified"&&e.publishedAt&&Number.isFinite(Date.parse(e.publishedAt)));
 const windows=Array.from({length:(end-start)/step},(_,i)=>({start:start+i*step,end:start+(i+1)*step}));
 const cases=[];
 for(const themeId of corpus.themeIds){
  const counts=windows.map(w=>new Set(evidence.filter(e=>e.themeId===themeId&&Date.parse(e.publishedAt)>=w.start&&Date.parse(e.publishedAt)<w.end).map(e=>sourceDomain(e.url))).size);
  for(let i=1;i<windows.length-1;i++){
   const prior=counts[i-1],recent=counts[i],actual=counts[i+1],origin=new Date(windows[i].end).toISOString().slice(0,10);
   const score=scoreFromCounts(recent,prior);
   // Missing a reviewed source in any window means insufficient measured
   // coverage, not proof of zero real-world reporting. Abstain honestly.
   if(score.score===null||actual===0){cases.push({themeId,origin,prior,recent,actual,eligible:false,reason:score.score===null?"Missing historical source coverage":"No reviewed outcome-window coverage"});continue;}
   const direction=score.signal==="Cooling"?"below":"at or above";
   cases.push({themeId,origin,prior,recent,actual,eligible:true,score:score.score,direction,correct:direction==="below"?actual<recent:actual>=recent,baselineCorrect:actual>=recent});
  }
 }
 const eligible=cases.filter(c=>c.eligible),matches=eligible.filter(c=>c.correct).length,baselineMatches=eligible.filter(c=>c.baselineCorrect).length;
 return {cases,possible:cases.length,eligible:eligible.length,matches,baselineMatches,abstained:cases.length-eligible.length,lift:eligible.length?Math.round(100*(matches-baselineMatches)/eligible.length):null};
}
