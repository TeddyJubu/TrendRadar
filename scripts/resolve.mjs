import {ConvexHttpClient} from "convex/browser";
import {makeFunctionReference} from "convex/server";
const url=process.env.VITE_CONVEX_URL,token=process.env.INGEST_TOKEN,forecastId=process.argv[2];
if(!url||!token||!forecastId||!process.argv.includes("--coverage-confirmed"))throw new Error("After a forecast matures and an operator verifies collection coverage: npm run resolve -- forecast-id --coverage-confirmed");
const client=new ConvexHttpClient(url);console.log(await client.mutation(makeFunctionReference("radar:recordOutcome"),{token,forecastId,coverageConfirmed:true}));
