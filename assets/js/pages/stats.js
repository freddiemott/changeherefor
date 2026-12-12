// Private stats page: stats.html#key=YOUR_KEY (the key is remembered on this device).
import { loadData } from "../core/data.js";
import { esc } from "../core/ui.js";
import { verdict, badge, dayNumber } from "../modes/commute.js";

const root = document.getElementById("stats-root");
const K = "changeherefor:statskey";
const fromHash = new URLSearchParams(location.hash.slice(1)).get("key");
if (fromHash) { try { localStorage.setItem(K, fromHash); } catch {} history.replaceState(null, "", location.pathname + location.search); }
let key; try { key = fromHash || localStorage.getItem(K); } catch { key = fromHash; }

async function show(day) {
  if (!key) { root.innerHTML = `<p>Open this page as <code>stats.html#key=YOUR_KEY</code>.</p>`; return; }
  root.innerHTML = `<p class="quiet">Loading…</p>`;
  const [res, data, sched] = await Promise.all([
    fetch(`/api/stats?key=${encodeURIComponent(key)}${day ? `&day=${day}` : ""}`),
    loadData(), fetch("data/daily.json").then(r => r.json()),
  ]);
  if (res.status === 403) { root.innerHTML = `<p>Wrong key.</p>`; try { localStorage.removeItem(K); } catch {} return; }
  if (!res.ok) { root.innerHTML = `<p>Couldn't load the stats (${res.status}).</p>`; return; }
  const s = await res.json(), { byId, fullName, lineById, sortLines } = data;
  const qs = sched.days[s.day] || [];
  const maxB = Math.max(1, ...s.buckets);
  const prompt = q => !q ? "" : q.type === "line" ? "Station on" : q.type === "cross" ? (q.match === "atleast" ? "Station where these meet (+more)" : "Station with only") : "Unique bonus:";
  const lines = q => q ? sortLines(q.lines).map(id => lineById[id].name).join(" + ") : "";
  root.innerHTML = `
    <h2 class="section-title">By day</h2>
    <ol class="archive">${s.days.map(d => `<li><a href="#" data-day="${d.day}"><span class="an">#${dayNumber(d.day)}</span>
      <span>${d.day}${d.day === s.day ? " ◀" : ""}</span><span class="as"><b>${d.plays} plays</b> · avg ${d.avg} · best ${d.best}</span></a></li>`).join("") || "<li>No results yet.</li>"}</ol>
    <h2 class="section-title">Commute #${dayNumber(s.day)} · ${s.day} · ${s.plays} plays</h2>
    <ul class="bars">${s.buckets.map((n, i) => `<li><span>${i === 7 ? "700" : `${i * 100}–${i * 100 + 99}`}</span><i style="--w:${n / maxB * 100}%"></i><b>${n}</b></li>`).join("")}</ul>
    ${s.answers.map((list, i) => `
      <h3 class="section-title">Q${i + 1}. ${esc(prompt(qs[i]))} ${esc(lines(qs[i]))}</h3>
      <p class="quiet">${Object.entries(s.verdicts[i]).sort((a, b) => b[1] - a[1]).map(([v, n]) => `${verdict(v).emoji} ${verdict(v).name} ${n}`).join(" · ")}</p>
      <ul class="tierkey">${list.map(([id, n]) => `<li><span></span><b>${id === "(none)" ? "No answer" : esc(byId[id] ? fullName(byId[id]) : id)}</b><em>${n} (${Math.round(n / s.plays * 100)}%)</em></li>`).join("")}</ul>`).join("")}`;
  root.querySelectorAll("[data-day]").forEach(a => a.onclick = e => { e.preventDefault(); show(a.dataset.day); });
}
show();
