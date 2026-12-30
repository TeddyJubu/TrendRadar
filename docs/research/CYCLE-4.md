# Cycle 4 — source-panel event deduplication (December 30, 2026)

**Decision:** Accept the conservative title/time matcher as the research-only candidate for the independent evidence-deduplication task. No production, contest, immutable forecast, or forecasting champion change. This is a small retrospective source-matching pilot, not an improvement in return prediction, news truth, or evidence-source independence.

## Hypothesis and method lock

[RevDet (Azeemi et al., 2021)](https://arxiv.org/abs/2103.04390v1) motivates pairing titles with temporal/contextual constraints and reporting pair precision/recall rather than raw document counts. [Cross-document Event Identity via Dense Annotation (Pratapa et al., 2021)](https://arxiv.org/abs/2109.06417v1) explains why similar entities/topics are insufficient for event identity. [Zhang et al., ACL 2025](https://aclanthology.org/2025.acl-long.801/) motivate event attribution and event-centric clustering. Context.dev source text reviewed before the protocol was fixed. We do not reproduce the authors' algorithms or claim their reported results transfer to TrendRadar.

- Protocol, deterministic candidate and five synthetic unit tests published at `e9d612b8061240abc43a6d699dfcec9712447028` before querying the panel.
- Ten fixed Context.dev searches, December 1–28, 2026, two search queries per theme, first five returned results per query; retain duplicate occurrences and original query rank. Scrape each distinct requested URL (49), retain requested and resolved source URLs, provider request IDs and source metadata. Exact URL variants may resolve to the same page; baseline uses the actual resolved URL, as documented in the snapshot.
- 50 occurrences, 39 labelable, 11 excluded (unreadable or missing original publication date, broad coverage/roundups and market reports). Original page metadata or explicit date supplied the publication day; search timestamps alone were not sufficient. Source statements were paraphrased, with publisher and syndication distinctions where present. No private records or article body redistribution.
- One assistant labeled the dominant reported event from titles and visible source evidence, without running either matcher. Same reported decision across different articles gets the same key; separate milestones (e.g. land deed versus investment plan) are different. These are **reported events**, not confirmed real-world outcomes. Single labeler, no independent human validation; not blind to the general hypothesis. Freeze snapshot and labels at `3945aafb15ae9fc2dddb89bceff74ce874f4c7f1` before scoring. Snapshot SHA-256 `d830fdf0f1be6855b966a65c847a90b060a4bc09aa4706df907caae9694388a8`.
- Baseline: existing `canonicalUrl` equality within theme. Candidate: baseline OR <=7 days apart, >=3 shared informative title tokens, Jaccard >=0.55 OR containment >=0.80, conflicting numeric sets veto. Fixed stopwords; no model inference, training or credit spend other than public Context.dev retrieval. Preserves original records, does not delete or claim independent organizations. 

## Frozen results (143 intra-theme pairs)

| Measurement | URL-only | Candidate |
|---|---:|---:|
| True duplicate matches | 2 | 8 |
| False merges | 0 | 0 |
| Missed duplicate pairs | 19 | 13 |
| Correct distinct pairs | 122 | 122 |
| Pairwise error | 13.29% | 9.09% |
| Precision | 100% (2 matches) | 100% (8 matches) |
| Recall | 9.52% | 38.10% |

**31.58% relative pair-error reduction**, 19→13 errors. All preregistered gates pass, with 21 positive pairs and 19 non-URL positive pairs across four themes (39 retained records, five themes). No subgroup gains were manufactured: AI power 2→1 errors; robotics 0→0 (no positive pairs, no recall estimate); semiconductors 8→6; cyber 2→0; nuclear 7→6. Leave-one-theme-out relative improvement ranges 23.53%–41.67%; this is descriptive sensitivity, not a confidence interval. Pairs share records/events and four positive themes are too few for stable population inference. Zero false merges is not proof of safety; only eight candidate-positive pairs. Still misses 13 of 21 positives, particularly paraphrased milestones. Do not tune against this now-spent panel.

## Claim attribution and limitations

Different websites may syndicate a single release, e.g. the Presidio EverSec acquisition, and the same business plan may have multiple distinct milestones. The snapshot retains publisher/credited origin where visible and original links, but does not evaluate the accuracy of automated publisher attribution, evidence truth, cross-theme matching, or source independence. For example competing reports on a TSMC Arizona commitment are flagged as reported/disputed rather than treated as fact. Future candidate should explicitly resolve actor, action, milestone and original attribution, not increase title similarity thresholds on this cohort. Label coverage and positive/negative balance are properties of this fixed search discovery sample, not a representative random draw. Search indexes can change; published news dates and extracted excerpts are retrospective and may contain updates. 

## Reproduction

`node research-lab/event-dedup-v4.mjs` reads the frozen `research-lab/evidence-panel-v4.json` and emits `research-lab/results-v4.json`. `node --test tests/event-dedup-v4.test.js` exercises canonical URL identity, cross-theme separation, numeric conflict, timing, provenance and minimum sample gates. Repository regression: `npm test` 39/39 passed; `npm run build` passed. No Browserbase credential available in the previously checked authorized environments; visual testing pending (no browser substitution).

Next: collect genuinely fresh independent source panel and independently label it before model predictions; test explicit event-argument and origin-attribution matcher against the accepted conservative candidate, include hard negatives and ambiguous/mixed claims, report false merges and recall with uncertainty, plus provenance validation and cost. Do not claim customer-visible performance until prospective confirmation.
