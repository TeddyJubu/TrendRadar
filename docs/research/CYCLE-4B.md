# Cycle 4b — external story-cluster stress test (December 31, 2026)

**Decision: reject.** No increase in error reduction, inadequate coverage and precision. Keep the prior research-only Cycle 4 candidate, not a production merge. Its poor transfer on this external proxy is evidence against relying on title matching alone. The forecasting champion and live submission remain untouched.

## Method and data lock

The Context.dev-reviewed [Event-Driven News Stream Clustering using Entity-Aware Contextual Embeddings](https://arxiv.org/abs/2101.11059v1) motivates representations beyond word overlap; [RevDet](https://arxiv.org/abs/2103.04390v1) motivates temporal/event constraints. This cycle is deliberately a cheaper lexical extension prior to a semantic/argument-based candidate, not a reproduction of those papers.

Gasparetti, Fabio (2017). **News Aggregator** [Dataset]. UCI Machine Learning Repository. [DOI 10.24432/C5F61C](https://doi.org/10.24432/C5F61C), [official data and documentation](https://archive.ics.uci.edu/dataset/359/news+aggregator), CC BY 4.0. The archive hashes and code permit reproduction; no article titles, raw URLs or corpus redistribution in this repository. STORY is the external aggregator's same-story cluster identifier; its annotation procedure/human independence is not established. It may group broader news topics than exact dominant events. Timestamp is approximate publication time. These labels are independently sourced from our matcher, not independently human-adjudicated.

- Preregistered exact source, date range, category, deterministic pair selector, candidate and gates at remote commit `fb0a648a1080221275731e057252f630928ecc7b` **before downloading the archive**. No outcome tuning or new panel selection.
- Frozen inputs and separate label hashes at remote commit `a6698a1bbdc6abf8e3e1132fb1de28f4ffdf6b99` before scoring. Official zip had 422,937 records and parsed without format/date failures. In the prespecified Aug 1–7 UTC window only Aug 1 had eligible business/technology records: 3,045 eligible, deterministically sampled 800 records (400 per category). This is an observed coverage shortfall, not proof there were no news stories Aug 2–7. Do not substitute other dates or relax the five-day gate.
- 600 paired comparisons: 200 positive external STORY pairs, 200 hard negatives sharing an informative token, 200 easy negatives. Within category and UTC day. This balanced-enriched sample is not representative of real-world prevalence; false positive and recall estimates are conditional on sampling. All 600 pairs scored, no model failures/abstentions. See manifest for selected and possible pair counts.
- Baseline is the exact accepted Cycle 4 title/time matcher; candidate adds fixed inflection normalization, small synonym classes and conservative milestone/numeric guards only when baseline is negative. Candidate only uses title, URL, approximate day and category. No origin-attribution labels or actor/argument extraction; no API inference spend.

## Frozen result

| Metric | Cycle 4 champion | Cycle 4b lexical extension |
|---|---:|---:|
| True positives | 2 | 2 |
| False positives | 1 | 1 |
| False negatives | 198 | 198 |
| True negatives | 399 | 399 |
| Pair errors | 199/600 (33.17%) | 199/600 (33.17%) |
| Precision | 66.67% (2/3 predicted pairs) | 66.67% |
| Recall | 1.00% (2/200) | 1.00% |
| Relative error reduction | — | **0.00%** |

Business 100→100 errors, technology 99→99. The additional rules changed no pair decisions. Hard negatives one false merge; easy negatives none. Relative error, precision and minimum five-day coverage fail; no additional false merges, no recall loss, category and pair-count gates pass. Leave-one-day-out undefined; no uncertainty interval is credible. The external cluster labels and narrow time slice do not establish production event identity, source independence, veracity, modern relevance or financial forecasting skill.

## Reproduction

```sh
curl -fL 'https://archive.ics.uci.edu/static/public/359/news+aggregator.zip' -o /tmp/uci-news-359.zip
python3 research-lab/prepare-uci-v4b.py /tmp/uci-news-359.zip /tmp/cycle4b-panel
node research-lab/event-dedup-v4b.mjs /tmp/cycle4b-panel/inputs.json /tmp/cycle4b-panel/labels.json
npm test
npm run build
```

Check `manifest-v4b.json` and `results-v4b.json` hashes, not live web pages. 44/44 unit/regression tests and build passed. Browserbase credential absent; local Mac offline, no browser substitution.

**Next iteration:** abandon incremental lexical-only matching as the main improvement route. Establish a new untouched, multi-day evaluation (verify dataset coverage from metadata independent of outcomes; use previously unseen temporal blocks or independently annotated event corpus with rights). Use a development-only panel to select one bounded semantic/argument-based representation (e.g. licensed compact embeddings with hard actor/time/milestone conflict guards). Freeze development/holdout selection and candidate before examining held-out labels; report both precision/recall and origin-attribution separately only with real provenance labels. The spent Aug 1 panel is descriptive only. Keep cost and latency under measurement, and keep research/production separated.
