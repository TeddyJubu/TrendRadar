// Every attempted provider call reserves one slot before leaving Convex.
export const DAILY_SEARCH_LIMIT=5;
export const THEME_COOLDOWN_MS=60*60*1000;
export function researchGate({now,dailyCount,lastAttempt}){
 if(dailyCount>=DAILY_SEARCH_LIMIT)return {allowed:false,status:"daily_limit",retryAt:new Date(now).setUTCHours(24,0,0,0)};
 if(lastAttempt!=null&&now-lastAttempt<THEME_COOLDOWN_MS)return {allowed:false,status:"cooldown",retryAt:lastAttempt+THEME_COOLDOWN_MS};
 return {allowed:true};
}
