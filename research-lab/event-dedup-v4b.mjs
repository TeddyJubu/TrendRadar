import {candidate as champion,tokens} from './event-dedup-v4.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const DAY=86400000;
const classes={
 acquire:['acquire','acquires','acquired','acquisition','acquisitions','buy','buys','bought','purchase','purchases','purchased'],
 launch:['launch','launches','launched','release','releases','released','unveil','unveils','unveiled'],
 appoint:['appoint','appoints','appointed','appointment','name','names','named'],
 announce:['announces','announced','announcement','plans','planned','planning','proposes','proposed'],
 report:['report','reports','reported','says','said'],
 approve:['approve','approves','approved','approval','authorise','authorize','authorized','authorised'],
 close:['close','closes','closed','closing','completed','completes','complete'],
 delay:['delay','delays','delayed','postpone','postponed','postpones'],
 cancel:['cancel','cancels','cancelled','canceled','cancellation']
};
const map=new Map(Object.entries(classes).flatMap(([k,vs])=>vs.map(v=>[v,k])));
function norm(t){
 if(map.has(t))return map.get(t);
 if(t.length>5&&t.endsWith('ies'))return t.slice(0,-3)+'y';
 if(t.length>5&&/(ches|shes|xes|zes|sses)$/.test(t))return t.slice(0,-2);
 if(t.length>4&&t.endsWith('s')&&!/(ss|us|is)$/.test(t))return t.slice(0,-1);
 return t;
}
const common=(x,y)=>[...x].filter(t=>y.has(t)).length;
const numbers=x=>[...x].filter(t=>/^\d+$/.test(t)).sort().join('|');
function milestones(title){
 const all=title.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)??[];
 return new Set(all.map(t=>map.get(t)).filter(t=>t&&t!=='report'));
}
export function expanded(a,b){
 if(champion(a,b))return true;
 if(a.theme!==b.theme||!a.publishedDay||!b.publishedDay)return false;
 const d=Math.abs(Date.parse(a.publishedDay)-Date.parse(b.publishedDay))/DAY;
 if(!Number.isFinite(d)||d>7)return false;
 const x=tokens(a.title),y=tokens(b.title),nx=numbers(x),ny=numbers(y);
 if(nx&&ny&&nx!==ny)return false;
 if(common(x,y)<2)return false;
 const ma=milestones(a.title),mb=milestones(b.title);
 if(ma.size&&mb.size&&!common(ma,mb))return false;
 const u=new Set([...x].map(norm)),v=new Set([...y].map(norm));
 const k=common(u,v);
 return k>=3&&(k/(u.size+v.size-k)>=.55||k/Math.min(u.size,v.size)>=.8);
}
const ct=()=>({tp:0,fp:0,fn:0,tn:0});
function add(c,p,g){c[p?(g?'tp':'fp'):(g?'fn':'tn')]++}
function stats(c){const total=c.tp+c.fp+c.fn+c.tn;return {...c,total,errors:c.fp+c.fn,errorRate:total?(c.fp+c.fn)/total:null,precision:c.tp+c.fp?c.tp/(c.tp+c.fp):null,recall:c.tp+c.fn?c.tp/(c.tp+c.fn):null}}
function group(){return {baseline:ct(),candidate:ct()}}
const summarize=g=>({baseline:stats(g.baseline),candidate:stats(g.candidate)});
export function evaluate(inputs,labels){
 const all=group(),byCategory={},byDay={},byStratum={};
 if(!Array.isArray(inputs.pairs)||!Array.isArray(labels.pairs)||inputs.pairs.length!==labels.pairs.length)throw Error('invalid panel');
 const seen=new Set();
 for(let i=0;i<inputs.pairs.length;i++){
  const p=inputs.pairs[i],l=labels.pairs[i];
  if(p.id!==l.id||seen.has(p.id)||typeof l.same!=='boolean'||!['positive','hard-negative','easy-negative'].includes(l.stratum))throw Error('invalid pair/label');
  if(p.a.theme!==p.b.theme||p.a.publishedDay!==p.b.publishedDay||l.same!==(l.stratum==='positive'))throw Error('not matched group');
  seen.add(p.id);
  const a={theme:p.a.theme,title:p.a.title,url:p.a.url,publishedDay:p.a.publishedDay},b={theme:p.b.theme,title:p.b.title,url:p.b.url,publishedDay:p.b.publishedDay};
  const bp=champion(a,b),cp=expanded(a,b);
  for(const g of [all,byCategory[a.theme]??=group(),byDay[a.publishedDay]??=group(),byStratum[l.stratum]??=group()]){
   add(g.baseline,bp,l.same);add(g.candidate,cp,l.same)
  }
 }
 const {baseline,candidate}=summarize(all);
 const groups=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,summarize(v)]));
 const categories=groups(byCategory),days=groups(byDay),strata=groups(byStratum);
 const relativeReduction=baseline.errors?(baseline.errors-candidate.errors)/baseline.errors:null;
 const gates={relative:relativeReduction!==null&&relativeReduction>=.05,precision:candidate.precision!==null&&candidate.precision>=.90,noAdditionalFalseMerges:candidate.fp<=baseline.fp,noRecallLoss:candidate.recall!==null&&baseline.recall!==null&&candidate.recall>=baseline.recall,noCategoryErrorIncrease:Object.values(categories).every(v=>v.candidate.errors<=v.baseline.errors),positivePairs:baseline.tp+baseline.fn>=200,negativePairs:baseline.fp+baseline.tn>=200,bothCategoriesPositive:['b','t'].every(k=>categories[k]&&categories[k].baseline.tp+categories[k].baseline.fn>0),days:Object.keys(days).length>=5};
 const leaveOneDayOut=Object.fromEntries(Object.entries(days).map(([k,v])=>[k,baseline.errors-v.baseline.errors?((baseline.errors-v.baseline.errors)-(candidate.errors-v.candidate.errors))/(baseline.errors-v.baseline.errors):null]));
 return {baseline,candidate,relativeReduction,categories,days,strata,leaveOneDayOut,gates,acceptResearchOnly:Object.values(gates).every(Boolean)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const i=readFileSync(process.argv[2]),l=readFileSync(process.argv[3]);
 console.log(JSON.stringify({inputSHA256:createHash('sha256').update(i).digest('hex'),labelSHA256:createHash('sha256').update(l).digest('hex'),...evaluate(JSON.parse(i),JSON.parse(l))},null,2))
}
