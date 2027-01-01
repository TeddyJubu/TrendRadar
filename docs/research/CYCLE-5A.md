# Cycle 5a — compact semantic event-mention transfer (January 1, 2027)

**Decision: rejected on development only.** No threshold passes the preregistered precision, false-merge and 5% relative-error gates. **The official held-out CDEC-WN test split was not prepared, embedded, scored, or used to tune the candidate.** No research champion or live app changes. The financial forecasting claim is not tested here.

## Evidence and experimental scope

Pratapa et al., [Cross-document Event Identity via Dense Annotation (CoNLL 2021)](https://aclanthology.org/2021.conll-1.39/), release [CDEC-WN v1.0](https://github.com/adithya7/cdec-wikinews/releases/tag/v1.0), CC BY 4.0. The source is English Wikinews disaster/accident reporting; independent crowdsourced dense cross-document event-mention annotations, rather than our own labels. The authors include full and partial coreference; follow their binary link-vs-nonlink evaluation, not a claim that partial identity is safe to merge in production. CDEC-WN's own [baseline implementations](https://github.com/adithya7/cdec-wikinews/tree/main/baselines) compare lemma matching and BERT cross-encoding. We do not reproduce their cross-encoder or published results. This is a transfer test of event mentions, not an article-title deduplication benchmark or an investment-news representative sample.

- Protocol `research-lab/protocol-v5a.json` published at `22639786115ae8654b2aa6dcf6cb91a03676aa6f` **before release archive download**. Author train/test subtopics disjoint. 128 train documents across 40 subtopics, 121 parseable explicit Date headers (7 excluded, no date imputation); 88 cross-document pairs within 7 days. Strict header parser uses the date metadata embedded in text, as documented by release README, not guessed dates. Restrict to same author subtopic and <=7 days. Sample 300 annotated linked, 300 hard negative (a different event mention pair in the same underlying sentence pair has a positive link), 300 other negative, deterministic stable ID hash, no replacement. 1,237 distinct mentions across 78 dates, 29 subtopics. Artificially enriched classes, not deployment prevalence. Gold labels are external, but grouping provides oracle candidate context. Input/label SHA-256 stored separately; only aggregate data reproduced here, not article text or URLs.
- Baseline imports the actual accepted Cycle 4 title/time matcher, using unmarked mention sentence instead of title, unique Wikinews document URLs, publication day and subtopic. This is an adapted transfer baseline, not an assertion of original title-task accuracy.
- Candidate adds a semantic rescue to baseline positives: [MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) Apache 2.0, revision `1110a243fdf4706b3f48f1d95db1a4f5529b4d41`, quantized AVX2 ONNX 23,046,789 bytes, CPU two threads, each sentence prefixed with its event trigger, 256-token cap, masked mean pooling and normalization. Require shared informative token, matching numeric sets if both present, and overlapping capitalized non-initial anchors if both present. These are conservative proxies, not validated actor extraction. Six preregistered cosine thresholds, no training, no test access for tuning. Before scores, corrected whitespace normalization of removed mention tags so hard negatives refer to identical underlying sentences; initial tokenizer 1.0.1 lacked required API, pinned stable 0.21.4 before model scoring. No post-score candidate changes.

## Frozen development results

All 900 matched development comparisons scored; baseline TP 22 / FP 11 / FN 278 / TN 589, precision 66.67%, recall 7.33%. Coverage is substantially broader than Cycle 4b, but 7 missing or unparseable date headers remain excluded and constitute an additional preflight coverage limitation, never an imputed day. No test data exposed in output; no held-out result or interval claimed.

| Cosine rescue | Errors / 900 | Relative error reduction | Precision | Recall | False merges |
|---:|---:|---:|---:|---:|---:|
| Baseline | 289 | — | 66.67% | 7.33% | 11 |
| 0.70 | 286 | 1.04% | 58.75% | 15.67% | 33 |
| 0.75 | 291 | -0.69% | 58.18% | 10.67% | 23 |
| 0.80 | 291 | -0.69% | 59.57% | 9.33% | 19 |
| 0.85 | 290 | -0.35% | 63.89% | 7.67% | 13 |
| 0.90 | 288 | 0.35% | 67.65% | 7.67% | 11 |
| 0.95 | 289 | 0.00% | 66.67% | 7.33% | 11 |

The best error reduction is descriptive, **not a selected champion**. At 0.70, 25 additional linked pairs recovered but 22 extra false merges (21 of them hard negatives). At 0.90, 1 linked pair recovered and no additional false merges, still well below 5% and 90% precision. No threshold selected. This additive design cannot fix any existing baseline false merges, so its ceiling is structurally constrained. Keep the prior research-only matcher and the separate mean6 forecasting baseline. This development experiment is now spent for selection; only untouched author test split can be reserved for a later preregistered candidate, no guarantee it is uncontaminated by prior model pretraining.

## Cost and reproduction

No paid inference. Model 23.05 MB, 1,237 embeddings in 19.62s (15.86ms per mention amortized, 32-mention batches, p50 511.5ms/p95 691.5ms), load 198.9ms; champion CPU pair scoring 26.77ms/900 plus semantic guard/cosine 31.65ms/900 (0.035ms additional/pair, excludes embedding). These single-machine observations are not production SLAs. Runtime ONNX 1.32.0, tokenizers 0.21.4, numpy 2.3.5; CPU 2 threads. Aggregate `development-v5a.json` retains source/model/input/label hashes, all candidate confusion matrices including subtopic and stratum results and leave-one-subtopic-out descriptive sensitivity. No raw text, downloaded weights or embeddings in Git.

```bash
# Use an isolated environment; download source archives only from official links above.
# Extract CDEC-WN into /tmp/cdec; download pinned tokenizer.json and onnx/model_quint8_avx2.onnx as model.onnx to /tmp/model.
python -m pip install onnxruntime==1.32.0 tokenizers==0.21.4 numpy==2.3.5
python research-lab/prepare-cdec-v5a.py /tmp/cdec/cdec-wn-dataset train /tmp/cdec-dev
python research-lab/embed-cdec-v5a.py /tmp/cdec-dev/inputs.json /tmp/model /tmp/cdec-dev/embed.json
node research-lab/event-dedup-v5a.mjs /tmp/cdec-dev/inputs.json /tmp/cdec-dev/labels.json /tmp/cdec-dev/embed.json
npm test && npm run build
```

48/48 regression tests and Vite build passed, including guard, selection failure and immutable champion tests. Browserbase key absent, Mac offline; no browser validation or live deployment.

**Next:** do not keep adding synonym or semantic rescue thresholds. Evaluate a mention-conditioned pair cross-encoder or structured event-argument classifier (event predicate, participants/roles, time, place/milestone conflict with explicit abstention), allowing both vetoes and new positive decisions and selecting only on independent development folds. Use disjoint author subtopics and keep original holdout unscored until a new preregistered development winner passes. Explicitly separate partial vs full event identity and work toward a domain-relevant human-annotated business/technology panel. No source-origin adjudication or return prediction from CDEC-WN.
