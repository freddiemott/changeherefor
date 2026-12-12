// Logbook: Commute stats from this device.
import * as store from "../core/store.js";
import { VERDICTS, MISS, BONUS, verdict, badge, ukDate, addDays, dayNumber, rankFor, JOURNEY, stopFor } from "../modes/commute.js";

const root = document.getElementById("logbook");
const m = store.getMode("commute");
const done = Object.entries(m.days || {}).filter(([, g]) => g.done).sort(([a], [b]) => b.localeCompare(a));
const tot = g => g.total ?? g.answers.reduce((s, a) => s + a.pts, 0);

if (!done.length) {
  root.innerHTML = `<p>No Commutes finished yet. <a href="index.html">Play today's</a>.</p>`;
} else {
  const totals = done.map(([, g]) => tot(g));
  const avg = Math.round(totals.reduce((s, t) => s + t, 0) / totals.length);
  const live = m.lastDone >= addDays(ukDate(), -1) ? m.streak || 0 : 0;
  const answers = done.flatMap(([, g]) => g.answers);
  const counts = {};
  answers.forEach(a => counts[a.verdict] = (counts[a.verdict] || 0) + 1);
  const tiers = [...VERDICTS.slice().reverse(), BONUS, MISS];
  const max = Math.max(...tiers.map(v => counts[v.id] || 0), 1);
  root.innerHTML = `
    <dl class="stats">
      <div><dt>Commutes played</dt><dd>${done.length}</dd></div>
      <div><dt>Current streak</dt><dd>${live}</dd></div>
      <div><dt>Best streak</dt><dd>${m.bestStreak || 0}</dd></div>
      <div><dt>Average score</dt><dd>${avg}</dd></div>
      <div><dt>Best score</dt><dd>${Math.max(...totals)}</dd></div>
      <div><dt>Harry Becks</dt><dd>${counts.beck || 0}</dd></div>
    </dl>
    <h2 class="section-title">Your answers by tier</h2>
    <ul class="bars">${tiers.map(v => `<li><span class="bn">${badge(v)}${v.name}</span><i style="--w:${(counts[v.id] || 0) / max * 100}%"></i><b>${counts[v.id] || 0}</b></li>`).join("")}</ul>
    <h2 class="section-title">Recent Commutes</h2>
    <ol class="archive">${done.slice(0, 30).map(([d, g]) => `<li><a href="index.html?date=${d}"><span class="an">#${dayNumber(d)}</span>
      <span>${g.answers.map(a => verdict(a.verdict).emoji).join("")}</span>
      <span class="as"><b>${tot(g)} pts</b> · ${JOURNEY[stopFor(tot(g))]}${g.archive ? " · archive" : ""}</span></a></li>`).join("")}</ol>
    <p class="quiet">Ranks so far: ${[...new Set(totals.map(rankFor))].join(", ")}.</p>`;
}
