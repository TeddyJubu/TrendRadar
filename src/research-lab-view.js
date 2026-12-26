import result from './research-lab-summary.json';
import papers from './science-evidence.json';

export function labMarkup({esc,themeName}){
 const h=result.holdout,d=result.development;
 const pct=x=>x===null?'—':x.toFixed(1)+'%';
 const fmt=x=>x.toFixed(3);
 const width=x=>100*x/Math.max(h.baseline,h.candidate);
 return `<section class="panel evaluation-hero scientific-lab">
 <div class="panelhead"><div><span class="eyebrow">RESEARCH LAB · HISTORICAL EXPERIMENT 01</span><h2>Can we forecast research attention more accurately?</h2><p>Separate from the original source-domain score. No market-return or live forecasting claim.</p></div><span class="eval-badge">Experimental</span></div>
 <div class="evaluation-overview"><div class="eval-big"><small>HELD-OUT ERROR REDUCTION</small><strong>${pct(h.relativeImprovementPercent)}</strong><p>Lower scaled mean absolute error than the stronger development-selected simple baseline.</p></div>
 <div class="evaluation-bars"><div class="eval-bar-label">Seasonal baseline <b>${fmt(h.baseline)}</b></div><div class="eval-track baseline"><i style="width:${width(h.baseline)}%"></i></div><div class="eval-bar-label">Six-month average <b>${fmt(h.candidate)}</b></div><div class="eval-track"><i style="width:${width(h.candidate)}%"></i></div><p>Lower is better · 2024–25 held-out months. Development comparisons: 2021–23.</p></div></div>
 <div class="eval-metrics"><div><strong>${result.total.toLocaleString()}</strong><span>arXiv theme-record matches</span></div><div><strong>${h.cases}</strong><span>Held-out monthly predictions</span></div><div><strong>${Object.keys(d.scores).length}</strong><span>Methods compared on development data</span></div></div>
 <p class="evaluation-caution">Current arXiv metadata was retrieved in December 2026 and may include revised titles. This chronological experiment is retrospective, not a point-in-time archive. Publications are an incomplete proxy for scientific attention, not market demand. Live promotion: not approved by the evaluation protocol.</p>
 <details class="evaluation-sources"><summary>Compare outcomes by theme and see uncertainty</summary><div class="heatmap-scroll"><table class="eval-table"><thead><tr><th>Theme</th><th>Baseline error</th><th>Candidate error</th><th>Reduction</th></tr></thead><tbody>${Object.entries(h.subgroups).map(([id,s])=>'<tr><th>'+esc(themeName(id))+'</th><td>'+fmt(s.baseline)+'</td><td>'+fmt(s.candidate)+'</td><td>'+pct(s.improvement)+'</td></tr>').join('')}</tbody></table></div><p class="chart-note">Paired three-month block-bootstrap interval: ${h.interval95Percent.map(pct).join(' to ')}. Exploratory, not a guarantee; repeated testing needs fresh data.</p></details>
 <p class="chart-note">See <a href="https://info.arxiv.org/help/api/user-manual.html" target="_blank" rel="noopener noreferrer">arXiv API documentation</a>. The research branch contains the frozen source IDs, collection hashes, protocol and reproducible evaluation.</p></section>`;
}
export function scienceMarkup(themeId,{esc,safeUrl,date}){
 const entries=papers.filter(p=>p.themeId===themeId);
 if(!entries.length)return '';
 return `<div class="divider"></div><div class="sourceshead"><h3>Scientific research and counterpoints</h3><span>${entries.length} papers</span></div><p class="chart-note">Context.dev reviewed source excerpts. This separate research channel does not alter the existing interest score or forecast ledger.</p>${entries.map(p=>`<article class="source"><div class="meta"><span>${esc(p.kind)}</span><span>${date(p.date)}</span></div><a href="${safeUrl(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.title)} ↗</a><p>${esc(p.signal)}</p><p><b>Limit:</b> ${esc(p.caution)}</p></article>`).join('')}`;
}
