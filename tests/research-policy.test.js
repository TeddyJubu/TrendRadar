import test from "node:test";
import assert from "node:assert/strict";
import {researchGate,DAILY_SEARCH_LIMIT,THEME_COOLDOWN_MS} from "../src/research-policy.js";
const now=Date.parse("2026-12-25T01:00:00Z");
test("daily quota rejects all further provider attempts",()=>{
 assert.equal(researchGate({now,dailyCount:DAILY_SEARCH_LIMIT,lastAttempt:null}).status,"daily_limit");
 assert.equal(researchGate({now,dailyCount:DAILY_SEARCH_LIMIT,lastAttempt:null}).retryAt,Date.parse("2026-12-26T00:00:00Z"));
});
test("per-theme cooldown includes failed calls and permits later research",()=>{
 assert.equal(researchGate({now,dailyCount:1,lastAttempt:now-1}).status,"cooldown");
 assert.equal(researchGate({now,dailyCount:1,lastAttempt:now-THEME_COOLDOWN_MS}).allowed,true);
});
