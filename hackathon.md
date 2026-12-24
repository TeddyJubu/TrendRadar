# Hackathon log
- **Project:** TrendRadar
- **Event:** Build Break
- **What it does:** Tracks investment-relevant themes using cited primary-source evidence, exploratory research-momentum forecasts, and a timestamped outcome ledger.
- **Live app:** not deployed
- **Repo:** https://github.com/TeddyJubu/TrendRadar
- **Frontend:** not deployed
- **Convex deployment:** not deployed
- **Components:** none
- **Partner stack:** convex, firecrawl
- **Convex features:** schema, indexes, reactive queries, guarded mutations, immutable forecast and outcome records
- **Auth:** none (public read-only dashboard, private token-gated ingestion)
- **AI models:** none
- **Started:** 2026-12-24T18:49:48Z
- **Last updated:** 2026-12-24T19:25:51Z

## Partner evidence

- **Convex:** indexed evidence and forecast storage, reactive frontend query, gated ingestion and verified outcome records (`convex/schema.js`, `convex/radar.js`, `src/main.js`).
- **Firecrawl:** local scrape API retrieves allowlisted source pages and records SHA-256/page-length retrieval proof in Convex; a live EIA page retrieval succeeded on the local development deployment (`scripts/firecrawl-local.mjs`, `scripts/scrape-known.mjs`, `convex/radar.js`, `src/demo-snapshot.json`).

## Log

### 2026-12-24
Started new project after the event began (earliest local source-file birth time, not first Git history). Built five-theme research dashboard, search, browser-local watchlist, public-source evidence and local Convex reactive data storage. Implemented Context.dev discovery and local Firecrawl adapter. Added Raycast-inspired dark design tokens and responsive navigation (`src/style.css`, `src/tokens.css`).

### 2026-12-24 - submission preparation
Installed and ran Firecrawl Local with cloud fallback disabled; a real EIA page returned 13,692 Markdown characters, and its SHA-256 retrieval record was persisted in Convex. Seeded nine public-source records (eight reviewed), recorded the first exploratory 30-day domain-coverage forecast and added an outcome resolver that rejects immature forecasts and requires confirmed collection coverage. Verified the dashboard and forecast ledger against the local backend; eight automated tests and the production build pass. Added sanitized demo snapshot, reproducible README, deployment workflow and submission copy. The public repository was approved and created; cloud deployment remains pending. No financial-return forecast, accuracy claim, automatic trading or paid recurring job is enabled.
