# Cycle 2 — longer-window smoothing, locked before collection

The [frozen protocol](../../research-lab/protocol-v2.json) and development selection script were committed before the new data request on 2026-12-27 (preregistration commit `33fc26858a1103a4570471de71040d4d81876a47`). We reviewed intermittent-demand literature via Context.dev: forecast combinations and temporal aggregation ([2304.03092v4](https://arxiv.org/html/2304.03092v4)), Croston/decaying approaches ([1307.6102v2](https://arxiv.org/abs/1307.6102v2)), and sparse-count renewal models ([PLOS ONE 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8629246/)). Their retail demand findings do not establish improvements for publications; only this experiment can test that hypothesis.

Development only (2021–23, 180 cases): six-month mean 0.777989, twelve-month mean 0.751740 (3.37% lower); the twelve-month mean beat the four additional fixed alternatives. This is **model selection, not a new holdout result**, and falls below the 5% target even on development. Neither 2024–25 outcomes nor 2026 outcomes informed the candidate selection.

## Locked evaluation — completed 2026-12-29

After two previous HTTP 429 stops, the identical sequential arXiv collector completed without changing frozen queries or cutoff. Five complete response pages with SHA-256 and observed timestamps, 368 theme-record matches (75 ai-power, 31 robotics, 44 semis, 202 cyber, 16 nuclear), chronological Jan–Oct 2026. `arxiv-snapshot-v2.json` records IDs, dates and query metadata, not abstracts. Exactly 50 matched rolling-origin forecasts were evaluated once under the previously frozen protocol. This is a retrospective current-metadata test, not a historical as-of reconstruction or prospective experiment.

| Metric | Mean6 (champion) | Mean12 (candidate) | Relative error reduction |
|---|---:|---:|---:|
| Macro scaled MAE | 1.820644 | 1.876874 | -3.09% |
| AI power | 2.850000 | 3.750000 | -31.58% |
| Cyber | 1.096552 | 0.981034 | +10.53% |
| Nuclear | 0.840000 | 0.853333 | -1.59% |
| Robotics | 1.583333 | 1.525000 | +3.68% |
| Semiconductors | 2.733333 | 2.275000 | +16.77% |

Paired circular three-month block bootstrap exploratory 95% interval: -11.63% to +8.48%. All three promotion gates fail: ≥5% reduction, no theme >110% champion loss, and strictly positive lower interval. Longer smoothing hurts in this cohort, especially AI power. **Reject mean12; retain mean6 as research champion.** This is not an indication of market returns or a regression in deployed production. The Jan–Oct 2026 cohort is now spent; no retuning or future claim of untouched validation against these data. Keep the previous ledger/production definitions immutable. Next independent cycle: event-level evidence deduplication and attribution, with new pre-registered blind labels/metrics; prospective count validation remains outstanding.

Reproduction:
- `node research-lab/selection-v2.mjs` reproduces historical development selection.
- Frozen source snapshot: `research-lab/arxiv-snapshot-v2.json`; `python3 research-lab/collect-arxiv-v2.py` can collect a separate metadata version, but must not overwrite evidence used for this result.
- `node research-lab/evaluate-v2.mjs` reproduces `research-lab/results-v2.json` from frozen files, not a fresh test.
- No new live forecast, UI, or Convex change. Browserbase QA pending: no configured credentials in the worker or available Mac project.
