import fs from 'node:fs';
import {verifySnapshot, monthRange} from './evaluate.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const models={
 mean6:a=>mean(a.slice(-6)),
 mean12:a=>mean(a.slice(-12)),
 blend3and12:a=>.5*mean(a.slice(-3))+.5*mean(a.slice(-12)),
 median6:a=>{const b=a.slice(-6).sort((x,y)=>x-y);return (b[2]+b[3])/2;},
 tsb25:a=>{let p=0,z=0,init=false;for(const x of a){p=.25*Number(x>0)+.75*p;if(x>0){z=init?.25*x+.75*z:x;init=true;}}return p*z;},
 shrink6:a=>.8*mean(a.slice(-6))+.2*mean(a)
};
const protocol=read('./protocol.json'),series=verifySnapshot(protocol,read('./arxiv-snapshot.json'));
const devEnd=monthRange(protocol.collectionStart,protocol.developmentEnd).length;
const scores=Object.fromEntries(Object.entries(models).map(([k,m])=>[k,mean(Object.values(series).flatMap(values=>{
 const a=values.slice(0,devEnd),scale=Math.max(1,mean(a.slice(0,12)));
 return a.slice(12).map((x,i)=>Math.abs(x-m(a.slice(0,i+12)))/scale);
}))]));
console.log(JSON.stringify({scores,selected:Object.keys(scores).sort((a,b)=>scores[a]-scores[b])[0]},null,2));
