# TrendRadar

**Spot emerging investment trends.** Discover industries worth researching, understand the original evidence and risks, and follow predictions you can check.

Most people face either expensive market research or unexplained AI stock scores. TrendRadar takes a narrower, affordable approach: track curated themes, inspect original evidence and see the exact measurement behind each forecast. It does not recommend trades or pretend to forecast returns.

## Judge's 90-second walkthrough

[**Open the live dashboard →**](https://befitting-panther-390.convex.site/) · [Build log](hackathon.md) · [CI checks](https://github.com/TeddyJubu/TrendRadar/actions/workflows/ci.yml)

No account or API key is needed to inspect the existing live research.

| Check | What to look for |
| --- | --- |
| [**1. Discover a theme**](https://befitting-panther-390.convex.site/#theme=ai-power) | AI power infrastructure: dated primary sources, two comparison windows, opportunity and downside. |
| [**2. Verify partner integration**](https://befitting-panther-390.convex.site/#theme=ai-power) | Expand “How we retrieved this source (Firecrawl Local)” under EIA's data center server energy use record. The stored timestamp, 13,692 extracted characters and SHA-256 show a real retrieval, not a placeholder. |
| [**3. Follow a forecast**](https://befitting-panther-390.convex.site/#ledger) | The recorded forecast stays pending until its target window matures and collection coverage is verified. |
| [**4. Challenge the method**](https://befitting-panther-390.convex.site/#evaluation) | Nine eligible retrospective cases; the heuristic and simple baseline tie. We disclose the lack of demonstrated incremental skill. |

**Why the stack matters:** Convex serves the app, maintains the reactive evidence and forecast ledger and enforces the research quota ([schema](convex/schema.js), [queries and mutations](convex/radar.js), [discovery action](convex/researchActions.js)). Firecrawl Local provides reproducible source extraction ([adapter](scripts/firecrawl-local.mjs), [worker](scripts/scrape-known.mjs)). Context.dev supplies fast discovery; one-click discovery is live using a server-side credential. A production AI power search completed successfully on Dec 25, 2026; no eligible results were returned, and no records were added.

**Designed for affordable research:** every user reads the same reviewed evidence rather than triggering their own expensive research run. No production LLM calls, market-data subscription or recurring scraping job is required to view the dashboard. Discovery is capped at five attempts per UTC day across the deployment. This is a cost-control design, not a verified commercial price or savings claim.

## Demo

[Open the live Convex app](https://befitting-panther-390.convex.site)

The app tracks five themes: AI power infrastructure, industrial robotics, semiconductor supply chains, cyber resilience, and nuclear energy. Explore a theme, save it, inspect its cited thesis and invalidation risk, and open the forecast ledger. The first **exploratory 30-day forecast** is timestamped and backed by original, dated primary sources. The ledger keeps forecasts and eventual outcomes separate. No prices, returns or forecast accuracy are invented.

- Light-first analytics dashboard with a compact sidebar, source coverage heatmap, animated dot chart and theme illustrations using Unicons. Dark mode, device-local appearance preference and reduced-motion support are retained.
- Current research data: 25 verified source records and one additional discovered source (26 total).
- Convex stores evidence, forecasts, outcomes and SHA-256 retrieval provenance. Its reactive query updates the dashboard.
- **Firecrawl Local** successfully retrieved an official EIA page through the application worker, with cloud fallback disabled. The application recorded the page length and content hash, not the raw source text, in Convex.
- **Context.dev** is the primary discovery and page-review provider. Six additional reviewed sources were synced into the production Convex database. The automated discovery worker uses a private server-side workspace API key; the live action completed a production search on Dec 25, 2026.
- A dated, sanitized demo snapshot is bundled for offline review. If the backend is connected, the UI reports it; otherwise it identifies the snapshot. Scores remain exploratory.

## One-click research

Select an industry and choose **Research now**. The public Convex action runs a bounded Context.dev search of preset authoritative domains for the last 60 days. Results appear in realtime as *discovered*, never as reviewed or scored until the existing private review worker verifies them. An indexed, transactional reservation limits the entire deployment to five search attempts per UTC day and one attempt per industry per hour, including failed calls. The action never accepts arbitrary queries or URLs and never calls Firecrawl. Configure the server-side secret with `npx convex env set --prod CONTEXT_DEV_API_KEY` (enter the value interactively, not in the browser). The live production deployment is configured; a successful Dec 25 test returned zero eligible results, which correctly leaves existing source records unchanged. Without a key, an independent deployment reports that research is not configured and retains the existing sources.

## Run locally

Node 22+ and npm:

```sh
npm ci
npm test
npm run dev
```

This runs the preview with the source-linked snapshot. To run the actual local Convex backend, start a second terminal:

```sh
CONVEX_AGENT_MODE=anonymous npm run backend
```

Choose a local dev deployment if prompted. Convex generates the public client URL in .env.local. Create a random ingestion token and configure it privately as `INGEST_TOKEN` in both the local Convex deployment and .env.local. This token is never a Vite/client variable. Then:

```sh
npm run seed:release
```

## Research pipeline

```text
Context.dev fast search -> fixed public-source allowlists -> optional Firecrawl Local scrape
   -> source-linked review -> Convex evidence -> deterministic scoring
   -> append-only dated forecast -> confirmed collection -> immutable outcome
```

1. Set `CONTEXT_DEV_API_KEY` in .env.local to use the Context.dev REST search endpoint. Never expose it to the client or repository.
2. Install the [official Firecrawl Local](https://github.com/firecrawl/firecrawl/tree/main/apps/local) binary. Run `FIRECRAWL_CLOUD=off firecrawl-local serve --host 127.0.0.1 --port 3002`. The worker never accepts arbitrary external URLs or private-address targets.
3. `npm run scrape:known -- ai-power` reads one preset public source using the local service, hashes its extracted Markdown and stores the retrieval record in Convex. No Context.dev key is needed for this proof.
4. `npm run research -- ai-power` discovers a bounded batch of sources using Context.dev only. Two theme searches run concurrently, with no Firecrawl calls by default. Run `npm run research -- ai-power --deep` to opt into Firecrawl Local retrieval. A five-theme run caps at five searches and three selected sources per theme. No recurring costs or cloud fallback are enabled.
5. `npm run review -- approved-evidence.json` ingests explicitly reviewed factual paraphrases (array of themeId, url, title, publishedAt, summary, optional provider). Merely retrieving pages does not verify their claims. The checked Context.dev source batch is at `docs/research/context-2026-12-24.json`, ready for the existing review worker; all six records were successfully synced into production Convex.
6. `npm run forecast` previews eligible forecasts. `npm run forecast -- --commit` records them once per theme per UTC calendar day. `npm run resolve -- <forecast-id> --coverage-confirmed` requires a matured forecast and verified coverage; server-side code computes the outcome rather than accepting a guessed result.

## Historical evaluation

The frozen `src/evaluation-corpus.json` contains 22 reviewed records with publication dates in four consecutive 30-day UTC windows from Aug 24 to Dec 21, 2026. The replay tests 10 potential cases (five themes, two origins); nine are eligible and one abstains for missing coverage. Both the existing signal and an unchanged-or-up source-count baseline match 9/9 eligible targets (0 percentage point lift). **This provides no evidence of predictive skill beyond the baseline.** Retrieval happened in December, so this is a publication-date retrospective, not a true historical archive or investment-return backtest. Selection bias and sparse independent publishers limit the result.

Reproduce: `node --input-type=module -e 'import fs from "node:fs";import {replayHistorical} from "./src/evaluation.js";console.log(replayHistorical(JSON.parse(fs.readFileSync("src/evaluation-corpus.json","utf8"))))'`.

## Methodology

**Research momentum** = 50 + 50 × (recent − prior)/(recent + prior), where recent and prior are verified distinct source domains in consecutive 30-day windows. Unknown publication times, future-dated items, duplicate links and unreviewed results are excluded. No score is produced without both windows. A score is a coverage-sensitive heuristic, NOT a probability of return. The first forecast concerns the count of newly verified independent domains in the following 30-day window; sample sizes are shown and results stay pending until matured and reviewed. This is not empirical validation or personalized investment advice.

## Deployment

Deploy Convex functions to a separate cloud project and seed it with the sanitized demo export. Use the public **cloud** URL as `VITE_CONVEX_URL`. Convex Static Hosting serves the frontend and backend on one deployment. Run `npm run deploy` from the production release working copy, where `CONVEX_DEPLOYMENT` points to the production project. GitHub Pages remains an optional alternative. The live Convex database is https://befitting-panther-390.convex.cloud. No private keys belong in the frontend or GitHub Pages variables. The repo will hold only public-source paraphrases, timestamps and hashes, not raw extracted pages or secrets.

## Stack

Convex + Firecrawl Local, Context.dev for source discovery, Vite, plain JavaScript, multiple responsive CSS design tokens and self-hosted Inter/Geist Mono and IconScout Unicons (IconScout Simple License; https://github.com/Iconscout/unicons/blob/master/LICENSE). Sixteen deterministic tests include URL safety, time boundaries, deduplication, forecast creation/resolution and a mocked Firecrawl contract. The separate live local Firecrawl run proved retrieval and persistence. No production AI model or trading integration has been configured.

## Limitations and roadmap

The prototype uses public primary-source data and one experimental forecast with a small sample. It has not demonstrated trading alpha. Add calibrated out-of-sample evaluation, broader collection coverage and licensed market data before charging for the research product. An external deployment must use a separate credential and private writer; the public app exposes read-only data and local-only watchlists. Target pricing is a hypothesis, not an active subscription.

[Build log](hackathon.md) · [Submission draft and demo walkthrough](docs/SUBMISSION.md)
