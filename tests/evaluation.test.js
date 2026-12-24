import test from "node:test";
import assert from "node:assert/strict";
import {replayHistorical} from "../src/evaluation.js";
const source=(url,publishedAt,sourceStatus="verified")=>({themeId:"demo",url,publishedAt,sourceStatus});
const corpus={start:"2026-08-24",endExclusive:"2026-11-22",windowDays:30,themeIds:["demo"],evidence:[source("https://eia.gov/a","2026-08-24"),source("https://eia.gov/b","2026-09-23"),source("https://ferc.gov/b","2026-09-23"),source("https://eia.gov/c","2026-10-23"),source("https://energy.gov/future","2026-11-22"),source("https://pjm.com/unreviewed","2026-09-30","discovered")]};
test("historical replay uses only disjoint publication-date windows and excludes unreviewed/future sources",()=>{
 const replay=replayHistorical(corpus),c=replay.cases[0];
 assert.equal(c.prior,1);assert.equal(c.recent,2);assert.equal(c.actual,1);
 assert.equal(c.score,67);assert.equal(c.origin,"2026-10-23");assert.equal(c.correct,false);assert.equal(c.baselineCorrect,false);
});
test("replay abstains when an outcome window has no reviewed sources",()=>{
 const r=replayHistorical({...corpus,evidence:corpus.evidence.filter(e=>e.publishedAt!=="2026-10-23")});assert.equal(r.eligible,0);assert.equal(r.abstained,1);assert.equal(r.lift,null);
});
test("cooling prediction uses the same threshold direction and reports lift against unchanged-or-up baseline",()=>{
 const e=[source("https://eia.gov/a","2026-08-25"),source("https://ferc.gov/a","2026-09-01"),source("https://eia.gov/b","2026-09-25"),source("https://eia.gov/c","2026-10-25")];
 const r=replayHistorical({...corpus,evidence:e});assert.equal(r.cases[0].direction,"below");assert.equal(r.matches,0);assert.equal(r.baselineMatches,1);assert.equal(r.lift,-100);
});
