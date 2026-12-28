# Cycle 3 — calibrated count distributions, development rejection

Dec 28: Cycle 2's single scheduled official API attempt again returned HTTP 429 on the first request. No new outcomes, no partial snapshot, no repeated request or alternate route. Its fixed point-forecast experiment remains pending. Browserbase credentials were not present in cloud and the Mac was offline.

Independently investigated distributions without consuming any new test outcomes. Context.dev reviewed [ForecastBench](https://arxiv.org/html/2409.19839v5) (proper probability scores and ongoing resolution), [Forecasting: Principles and Practice](https://otexts.com/fpp3/toolbox.html) (rolling origins), and [Türkmen et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC8629246/) (nonnegative count series and probabilistic comparison). The target is publication attention, not returns. Use a complete-month availability buffer, not the optimistic assumption that every immediately preceding month is fully indexed before issuance.

[Fixed protocol](../../research-lab/protocol-v3.json) describes the separate probabilistic task. Same mean6 (positive 0.1 floor), same chronological data, same query themes, Poisson vs moment-estimated negative binomial. Only Jan 2020–Dec 2023 history enters scoring; 175 development predictions Feb 2021–Dec 2023. No new test outcomes were evaluated. The development artifact is explicitly exploratory, not an untouched test; a future qualifying protocol must be frozen before actual issuance.

| Development metric | Poisson | Negative binomial |
|---|---:|---:|
| Scaled CRPS (lower better) | 0.54118 | 0.54038 |
| Brier zero count | 0.19353 | 0.19299 |
| Central 80% coverage | 86.29% | 88.00% |
| Central 80% mean width | 3.18 | 3.61 |
| Central 95% coverage | 93.71% | 95.43% |
| Central 95% mean width | 4.74 | 5.47 |

Relative CRPS reduction **0.147%**, well below 5%; wider intervals, slight cyber degradation. Reject this candidate at development gate. Keep the simple Poisson reference for investigating future distribution improvements. No promotion or change to existing mean6 point champion. No paid inference or additional API cost beyond three cited paper fetches. This metric is different from Cycle 1/2 scaled MAE and cannot be compared numerically with them.

Next: source-panel annotation and independent event dedup experiment, plus the unchanged Cycle 2 collector on its next scheduled attempt. Before a prospective distribution test, collect verified historical snapshots, freeze a qualifying candidate, record issue timestamps before each target, and retain issued predictions immutably; if incomplete abstain. Do not pretend that retrospective development scores are prospective evidence.

Reproduce: `node research-lab/distribution-v3.mjs`; `node --test tests/research-lab-v3.test.js`.

Full suite: 33/33 tests passed; Vite build passed. No browser or production changes.
