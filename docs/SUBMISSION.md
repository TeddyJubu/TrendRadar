# Build Break submission and demo

- **Project name:** TrendRadar
- **Tagline:** Spot emerging investment trends. Understand the evidence, risks and predictions before you invest.
- **Live URL:** https://befitting-panther-390.convex.site
- **Public GitHub URL:** https://github.com/TeddyJubu/TrendRadar
- **Partner stack:** Convex + Firecrawl; Context.dev is the primary research provider.

## Description (paste into submission)

TrendRadar makes emerging investment themes easier to research without relying on opaque AI stock tips. It tracks five curated themes, gathers dated primary-source evidence, links each thesis to its sources and explicitly shows what could invalidate it. A deterministic momentum score becomes an experimental 30-day evidence forecast, with its date, baseline and source URLs locked in an auditable ledger. Outcomes are resolved only after the prediction matures and data coverage has been checked.

Convex hosts the frontend, holds the evidence and forecast ledger, and keeps the dashboard reactive. Firecrawl Local retrieves selected source pages without a paid per-scrape cloud call; the app stores a content hash and retrieval metadata as proof. Context.dev is the default fast discovery and review path; Firecrawl Local is optional for deeper retrieval. The live database now has 26 source records, of which 25 have been reviewed. Shared research and caching permit a low-cost product rather than expensive, separate research per user. The prototype reports evidence momentum, not financial returns or trading recommendations.

## How it uses the sponsors

- **Convex:** indexed evidence, immutable forecast/outcome records, verified ingestion and realtime dashboard updates.
- **Firecrawl:** real local API call retrieves a known public page; records its SHA-256 and page length in Convex.
- **Context.dev (primary research):** public source discovery and review corpus; the production discovery action now authenticates using a server-side secret.

## Validation update

The Evaluation page holds a frozen publication-date replay of 22 dated primary sources. Nine of ten candidate cases have sufficient source coverage; one abstains. Both the model and the no-decline baseline match nine of nine, showing no incremental predictive skill on this sparse retrospective sample. The live forecast ledger remains unresolved. The Research now control runs a bounded Context.dev search from production; a Dec 25 request completed successfully with zero eligible new sources. New candidates remain unreviewed.

## 60–90 second demo walkthrough

1. **0:00–0:15** — Open TrendRadar. Explain the problem: expensive, opaque trend research. The live status and counts are visible.
2. **0:15–0:35** — Select AI power infrastructure. Show the score, recent/prior source-domain counts, source citations and counterevidence. Emphasize that it is not a stock-return probability.
3. **0:35–0:50** — Open the official EIA source and show the Firecrawl Local retrieval provenance. Explain that source pages are fetched locally and hashes stored in Convex.
4. **0:50–1:05** — Open the forecast ledger. Show the timestamp, benchmark, due date and original sources. An unexpired forecast remains pending; there is no fabricated success number.
5. **1:05–1:20** — Save another theme, show the responsive watchlist, and finish with the value proposition: shared, source-backed research at a lower cost.

## Submission readiness checklist

- [x] New project started December 24, 2026 (inside contest window).
- [x] Convex integration verified locally.
- [x] Firecrawl partner integration verified by real local scrape and persisted retrieval record.
- [x] Responsive dashboard and initial exploratory forecast.
- [x] Reproducible install, tests and build, dated source snapshot.
- [x] Build log and submission copy.
- [x] Public repository approved and created.
- [x] Live cloud app URL on Convex Static Hosting.
- [x] Verified public demo loads, subscribes to the production cloud database and includes no private writer key.
- [x] Week 2 entry submitted and visible in the contest gallery.
- [x] Configure the production Context.dev secret and verify one live discovery request (completed, zero eligible results).
- [x] Attach the public 60-second demo video to the Week 2 entry; saved and returned to review.
- [x] Upload the 1920px-wide optional thumbnail; Build Break confirmed the entry was saved with its image and demo link.
