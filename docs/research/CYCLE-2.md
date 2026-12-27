# Cycle 2 — longer-window smoothing, locked before collection

The [frozen protocol](../../research-lab/protocol-v2.json) and development selection script were committed before the new data request on 2026-12-27 (preregistration commit `33fc26858a1103a4570471de71040d4d81876a47`). We reviewed intermittent-demand literature via Context.dev: forecast combinations and temporal aggregation ([2304.03092v4](https://arxiv.org/html/2304.03092v4)), Croston/decaying approaches ([1307.6102v2](https://arxiv.org/abs/1307.6102v2)), and sparse-count renewal models ([PLOS ONE 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8629246/)). Their retail demand findings do not establish improvements for publications; only this experiment can test that hypothesis.

Development only (2021–23, 180 cases): six-month mean 0.777989, twelve-month mean 0.751740 (3.37% lower); the twelve-month mean beat the four additional fixed alternatives. This is **model selection, not a new holdout result**, and falls below the 5% target even on development. Neither 2024–25 outcomes nor 2026 outcomes informed the candidate selection.

## Test status: pending fresh data

The direct arXiv API returned HTTP 429 on the first request for the Jan–Oct 2026 snapshot. Collector stopped without generating a fabricated zero, partial result, or retrying through another provider. No 2026 outcomes inspected, no evaluation result, no champion change. Retry on next scheduled run using the same query and cutoff, respecting rate limits; do not retune. No live forecast or UI change.

Reproduction:
- `node research-lab/selection-v2.mjs` reproduces development selection.
- `python3 research-lab/collect-arxiv-v2.py` collects complete fresh snapshot (sequential official API; stop on failure).
- `node research-lab/evaluate-v2.mjs > research-lab/results-v2.json` only after all five themes validated, then freeze that full result once.
- `npm test`: 28/28 passed, including 4 v2 leakage/coverage/duplicate/gating tests; `npm run build` passed. Browserbase QA remains pending (no configured credentials on this worker).

No production promotion. Future work: prospective forecast registry and count-distribution calibration after completing this evaluation; use separate data and metrics.
