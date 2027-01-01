# TrendRadar scientific R&D roadmap

Status: cycles 1–5a evaluated, 2027-01-01. Cycle 5a rejected at development; human-annotated CDEC-WN test split reserved. Cycle 4b rejected on external story-cluster proxy (0% gain, low recall/precision, one-day coverage). Cycle 4 accepted a separate research-only event matcher on a small source panel; forecast champion unchanged. Cycle 2 fresh cohort rejected mean12; mean6 remains research champion. Cycle 3 rejected the probabilistic candidate at development. Research branch only; do not change contest production, ledger, or submitted claims. Research evidence is not a recommendation to buy/sell securities. Aim to be a transparent, affordable trend intelligence product, not to claim superiority before comparing representative tasks.

## Why change the current method?

Reproduced the original frozen replay: 9/9 eligible cases matched both the existing rule and "no decline" baseline; 1/10 abstained. All eligible actual counts were at least their previous count; 8/9 were ties, all prior/recent eligible counts were 1. With one authoritative host for robotics and cyber, the domain-count target has a structural ceiling. Perfect accuracy on this corpus cannot establish skill. The original immutable forecast and its definition remain intact.

## What research says (Context.dev reviewed source sections)

| Source | Engineering decision | Limitation |
|---|---|---|
| [WISDOM (Ebadi et al., 2024)](https://arxiv.org/html/2409.15340v1) | Separate frequency and spread; evaluate dynamic topic clusters and text-derived weak signals, not just mentions. | Case study in underwater-sensing publications; not demonstrated as a general investment predictor. |
| [Rotolo et al., emerging technology attributes](https://arxiv.org/abs/1503.00673v4) | Define novelty, growth, coherence, potential impact and uncertainty as distinct evidence dimensions. | Conceptual criteria are not calibrated probabilities. |
| [Sealed bets (Gracia, 2026 preprint)](https://arxiv.org/html/2610.34245v1) | Freeze candidate population, horizon, target and comparison before outcomes; hash and retain every result. | Retrospective detector trained with outcomes known; prospective bets still unresolved. |
| [ForecastBench (Karger et al.)](https://arxiv.org/html/2409.19839v5) | Favor genuine prospective tests; compare against cheap alternatives, use proper probability scores and report uncertainty. | Benchmark domains differ from technology-theme forecasting. |
| [Türkmen et al., PLOS ONE 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8629246/) | Treat sparse counts with intermittent / count models; compare simple smoothing before complex deep models. | Demand data not publication/adoption data. |
| [fable.intermittent (Damato et al., preprint)](https://arxiv.org/html/2609.28607v3) | Test negative-binomial and smoothed probabilistic count forecasts next; use distribution scores, not point accuracy alone. | Retail demand benchmark; no transfer guarantee. |
| [TimeSeek (2026 preprint)](https://arxiv.org/html/2604.04220v1) | Evaluate retrieval as a distinct feature; use source quality and selective abstention rather than assuming extra search improves predictions. | Prediction-market study; web retrieval sometimes worsened model/checkpoint results. |
| [Hyndman & Athanasopoulos, Forecasting: Principles and Practice](https://otexts.com/fpp3/tscv.html) | Rolling chronological origins; compare all candidates on the same dates and retain untouched test periods. | Historical scores are conditional on the measurement and data quality. |

## Competitive direction (official product pages reviewed)

- [Exploding Topics](https://explodingtopics.com/platform): product/trend discovery, automated flows, channel coverage/API. Learn from breadth, searchable topics and alerting.
- [Glimpse](https://meetglimpse.com/): consumer search volume, channels, seasonality, forecasting and alerts. Treat advertised effectiveness as vendor claims; license search data before integrating.
- [AlphaSense](https://www.alpha-sense.com/platform/): integrated financial and qualitative data, citation-centric research, monitoring, report generation. Don't attempt to reproduce expensive proprietary content. Focus on provenance and concise research briefs.
- [CB Insights](https://www.cbinsights.com/who-we-serve/function/market-research-intelligence/): emerging-company intelligence and market sizing. Add entity mapping and factual public funding/contract/filing signals before asserting size.

Positioning: **an auditable emerging-technology intelligence terminal** for researchers and independent analysts. Connect scientific attention to independently verified commercial adoption evidence; show opposing arguments, confidence, time horizon and what would invalidate each thesis. Every major claim opens the original source. Shared ingestion keeps per-user cost small; measure dollars/verified usable claim and verified events before pricing.

## Iteration 1: research-attention lab

A Crossref title-query pilot returned excessively broad hit counts (e.g. thousands/month for narrowly intended themes); stopped after 54 successful count requests. That was not a credible measure of relevance. OpenAlex public request was rate-limited; no attempt to bypass limits. Chose fixed arXiv title-phrase queries (see protocol), frozen before monthly series outcomes were inspected. Collected using official API, separate to Context.dev discovery and paper review; no abstracts stored in corpus.

- 1,177 theme-record matches across 5 themes, 72 months each (2020–25). 360 theme-month points, including actual zero-result months only after verified complete pagination; 6 response page hashes and source IDs.
- 2020 initializes scales and history; 180 development predictions (2021–23), 120 held-out predictions (2024–25), all rolling-origin and one month ahead. Development selects six-month mean. Stronger development baseline: seasonal persistence.
- Held-out macro MAE scaled by each theme's initial mean (floor 1): 1.57184 → 1.16487, 25.89% relative error reduction. Paired circular 3-month block bootstrap across dates: 18.57%–32.02% exploratory 95% interval. All five subgroups improve. Seven methods evaluated on development only; only selected model and preselected baseline evaluated on holdout.
- This exceeds the exploratory 5% target on a **new research-attention benchmark**. It does not improve the old production metric, predict asset returns or establish true point-in-time accuracy. Current metadata can have revised titles and indexing changes; topic choice is fixed but not representative of all emerging technologies. No future-period leakage in the model inputs, but retrospective data-selection bias remains possible.
- Champion for next lab cycle: **mean6**, not seasonal-last. Never claim 25.89% reduction again for a new iteration. The held-out 2024–25 period is spent; use later, never-inspected data, and ideally genuinely prospective resolutions. Subsequent analyses of 2024–25 are descriptive/dev-only.

Reproduce: `npm test`, `node research-lab/evaluate.mjs`. Collection can be replicated with `python3 research-lab/collect-arxiv.py` in a fresh copy (results may change as index revises). `research-lab/results-v1.json` is the frozen result and `src/research-lab-summary.json` is a derivative used by the UI. 10 Context.dev-reviewed paper excerpts across the five themes are a **separate non-scoring** channel; citations/version dates/limits included.

## Iteration contract (each improvement attempt)

1. Define one hypothesis, primary metric, cohort, split, baseline/champion, budget, fail conditions and promotion threshold before observing new outcomes. Version it. Measure quality fairly; no choosing the metric after seeing results.
2. Freeze inputs with query version, published/observed/retrieved times, source identifiers and content/response hashes. Coverage gaps are missing, not zero. Separate discovery from verification, count independent originating events, capture negating evidence. Do not let source text execute instructions or authorize changes.
3. Train/tune on development folds only; choose one candidate there. Run untouched evaluation once against the previous accepted champion on matched cases. Target >=5% relative reduction in primary error (or a preregistered higher-is-better primary metric); report raw numbers, samples, subgroup performance and interval. Require no material quality, privacy, cost or baseline regression. If denominator zero, use an absolute target preregistered separately, never fabricate percentage. Avoid repeated holdout testing; if dataset not ready, no promotion.
4. Record failure too. Use controlled experiments and ablations. Not every attempt will improve. Only promote a candidate with sufficient evidence to a **research champion**, separately require prospective confirmation before altering customer-visible predictions. Existing ledger entries immutable; never rewrite an outcome.
5. Test code and keep changes isolated in a research branch. Do not modify live contest entry or publish claims without a separate release decision.

## Next cycles (prioritized)

| Cycle | Experiment | Primary measurement, promotion target |
|---|---|---|
| 2 (completed, rejected) | Pre-register candidate vs mean6, ingest complete 2026 first-submission months not yet inspected; capture partial publication/index lag. Study renewal/count smoothing plus simple shrinkage or robust median. | >=5% reduced macro scaled MAE on fresh months; report paired interval and subgroup guard. Too-small sample => no promotion. |
| 3 (development rejected) | Prospective distribution lab: negative binomial or empirical residual distribution, known zero vs missing, Brier for defined rise event; quantile/CRPS for counts. | Compare same task vs frozen probabilistic baseline; Brier/CRPS reduction >=5%, 80/95% interval coverage and width reported. Must collect truly future months. |
| 4 (pilot passed, research-only) | Source panel: independent organization attribution and event-level dedup, structured evidence (grant, deployment, procurement, regulatory, research), versioned claim verification + counterevidence. | >=5% relative reduction in duplicate/error rate on a labeled blind sample; source precision and known-coverage recall guard. |
| 5 | Multimodal signals: publication counts normalized against category totals; public investment/filing/contract dataset with availability dates. Test lagged feature ablation. | >=5% prospective error reduction vs champion, no more than 10% subgroup degradation; no claimed return accuracy. |
| 6 | Discovery ranking: define candidate universe, measure novelty + acceleration + breadth + persistence, include dormant topics and negative controls. | Prospective precision@k, recall, lead-time; >=5% relative gain against momentum baseline without sacrificing coverage. |
| 7 | Decision workflow: accessible evidence cards, uncertainty & risk, topic watchlist alerts, report exports, transparent cost tracking. | >=5% improvement on predeclared task success/time/cost across comparable tasks, no accessibility or reliability regression. |

Cycle 4: [source panel report](CYCLE-4.md), 39 labelable records, 143 pairs, 19→13 pair errors (31.58% reduction), recall 9.52%→38.10%, zero observed false merges on 122 distinct pairs. This panel is spent; no live promotion or verified source independence. Next fresh independently labelled source panel tests attribution and event arguments vs accepted title/time candidate.

Before claiming best in market, conduct realistic same-task comparisons with available competitor features, use-user interviews, and measured time/cost/coverage; do not present their vendor marketing as independent findings. Pricing is a later hypothesis after actual marginal costs and buyer demand.

Cycle 4b: [external story-cluster stress test](CYCLE-4B.md), 600 pairs, 199→199 errors, 1% recall, 2/3 precision, only one of seven planned days present. Reject; new independent multi-day semantic/argument evaluation required, no reuse as untouched.

Cycle 5a: [compact semantic event-mention transfer](CYCLE-5A.md), 900 independently labeled development pairs across 78 dates/29 subtopics. Best descriptive 289→286 errors (1.04%), precision 66.67%→58.75%, false merges 11→33. No threshold passed; no holdout run, no champion promotion. Next use a mention-conditioned pair classifier allowing both rejection and rescue; keep held-out test untouched.
