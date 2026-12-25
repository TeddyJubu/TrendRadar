# Hackathon log
- **Project:** TrendRadar
- **Event:** Build Break
- **What it does:** Tracks investment-relevant themes using cited primary-source evidence, exploratory research-momentum forecasts, and a timestamped outcome ledger.
- **Live app:** https://befitting-panther-390.convex.site
- **Repo:** https://github.com/TeddyJubu/TrendRadar
- **Frontend:** Convex static hosting
- **Convex deployment:** https://befitting-panther-390.convex.cloud
- **Components:** @convex-dev/static-hosting
- **Partner stack:** convex, firecrawl
- **Convex features:** schema, indexes, reactive queries, guarded mutations, immutable forecast and outcome records
- **Auth:** none (public read-only dashboard, private token-gated ingestion)
- **AI models:** none
- **Started:** 2026-12-24T18:49:48Z
- **Last updated:** 2026-12-25

## Partner evidence

- **Convex:** indexed evidence and forecast storage, reactive frontend query, gated ingestion and verified outcome records (`convex/schema.js`, `convex/radar.js`, `src/main.js`).
- **Firecrawl:** local scrape API retrieves allowlisted source pages and records SHA-256/page-length retrieval proof in Convex; a live EIA page retrieval succeeded on the local development deployment (`scripts/firecrawl-local.mjs`, `scripts/scrape-known.mjs`, `convex/radar.js`, `src/demo-snapshot.json`).

## Log

### 2026-12-24
Started new project after the event began (earliest local source-file birth time, not first Git history). Built five-theme research dashboard, search, browser-local watchlist, public-source evidence and local Convex reactive data storage. Implemented Context.dev discovery and local Firecrawl adapter. Added Raycast-inspired dark design tokens and responsive navigation (`src/style.css`, `src/tokens.css`).

### 2026-12-24 - submission preparation
Installed and ran Firecrawl Local with cloud fallback disabled; a real EIA page returned 13,692 Markdown characters, and its SHA-256 retrieval record was persisted in Convex. Seeded nine public-source records (eight reviewed), recorded the first exploratory 30-day domain-coverage forecast and added an outcome resolver that rejects immature forecasts and requires confirmed collection coverage. Verified the dashboard and forecast ledger against the local backend; eight automated tests and the production build pass. Added sanitized demo snapshot, reproducible README, deployment workflow and submission copy. The public repository was approved and created; the cloud deployment was approved and verified. No financial-return forecast, accuracy claim, automatic trading or paid recurring job is enabled.

### 2026-12-24 - production release
Published the public frontend directly with Convex Static Hosting and deployed the new production database. Seeded nine evidence records, one original forecast and Firecrawl retrieval proof. Verified the HTTPS site and reactive cloud ledger, including a successful public browser smoke test. Replaced UI icons with IconScout Unicons, retaining the original brand mark and attribution. No production automation or paid data provider is enabled.

- Added persistent light/dark appearance, animated source coverage donut and mini bars derived from the actual evidence dataset, and theme illustrations built with open-source IconScout Unicons. Verified both appearance modes and forecast ledger on the live Convex site; all eight tests pass.

- Redesigned the dashboard to a light-first analytics workspace with a sidebar, evidence count card, dot chart and real source-count heatmap. Verified light/dark modes, industry drilldown, watchlist, prediction history and 390px mobile layout.

- Context.dev fast discovery is the default research mode. Firecrawl Local remains available with --deep and scrape:known. Added bounded concurrency, 60-day date filter, timeout and three contract tests. Reviewed six primary sources with Context.dev separately.

- Six reviewed Context.dev sources synced into the production Convex database: 15 total sources, 14 reviewed, one timestamped pending forecast and one Firecrawl retrieval proof. All 11 tests and production build passed; Context.dev remains the primary research provider.

- Added public one-click Context.dev discovery, a transactional five-search/day global quota and per-theme cooldown, server-side secret, and a public run receipt. New candidates remain unreviewed. Deployed Convex action and verified unconfigured behavior without spending credits; 13 tests and production build passed.

- Added 11 more reviewed public-source records, bringing live Convex evidence to 26 total/25 reviewed. Frozen 22-source retrospective corpus; nine eligible of ten cases, one abstention, 9/9 matches for both the rule and a simple no-decline baseline (0 pp lift). No predictive advantage claimed. Added dedicated Evaluation view and linkable pages. 16 tests pass.

### 2026-12-25 – production research and contest presentation

- Saved a server-only Context.dev API credential in the existing production Convex deployment (not in the repository or frontend). Triggered one bounded live AI power infrastructure discovery action through the production Convex client; it returned `status:complete, found:0, added:0`. No eligible new source was returned, and existing evidence remained unchanged. This verifies the production integration, not predictive accuracy.
- Added a 90-second judge walkthrough to the README and a public, viewer-only 60-second screen demo link to the existing Build Break Week 2 entry. The contest confirmed the edit was saved and returned to review.
