import {defineSchema,defineTable} from "convex/server";
import {v} from "convex/values";
export default defineSchema({
 evidence:defineTable({themeId:v.string(),url:v.string(),title:v.string(),publishedAt:v.union(v.string(),v.null()),observedAt:v.string(),summary:v.string(),sourceStatus:v.union(v.literal("verified"),v.literal("discovered")),provider:v.string()}).index("by_theme_url",["themeId","url"]),
 forecasts:defineTable({id:v.string(),themeId:v.string(),createdAt:v.string(),dueAt:v.string(),metric:v.string(),baseline:v.number(),direction:v.string(),status:v.string(),score:v.number(),priorDomains:v.optional(v.number()),method:v.optional(v.string()),evidenceUrls:v.optional(v.array(v.string()))}).index("by_key",["id"]),
 outcomes:defineTable({forecastId:v.string(),resolvedAt:v.string(),actual:v.number(),correct:v.boolean(),evidenceUrls:v.array(v.string())}).index("by_forecast",["forecastId"]),
 researchRuns:defineTable({themeId:v.string(),day:v.string(),startedAt:v.number(),completedAt:v.optional(v.number()),status:v.union(v.literal("running"),v.literal("complete"),v.literal("failed")),found:v.number(),added:v.number(),credits:v.optional(v.number())}).index("by_day",["day"]).index("by_theme",["themeId"]),
 retrievals:defineTable({themeId:v.string(),url:v.string(),retrievedAt:v.string(),sha256:v.string(),characters:v.number(),provider:v.literal("Firecrawl Local")}).index("by_source_hash",["themeId","url","sha256"])
});
