// Private stats page: stats.html#key=YOUR_KEY (the key is remembered on this device).
import { loadData } from "../core/data.js";
import { esc } from "../core/ui.js";
import { verdict, badge, dayNumber } from "../modes/commute.js";

const root = document.getElementById("stats-root");
const K = "changeherefor:statskey";
const fromHash = new URLSearchParams(location.hash.slice(1)).get("key");
if (fromHash) { try { localStorage.setItem(K, fromHash); } catch {} history.replaceState(null, "", location.pathname + location.search); }
let key; try { key = fromHash || localStorage.getItem(K); } catch { key = fromHash; }

// Each browser needs the key once, so ask for it rather than expecting a special link.
function askKey(msg = "") {
  root.innerHTML = `<form class="fbform" id="keyform"><label for="key">Your stats key</label>
    <input type="password" id="key" autocomplete="current-password" autocapitalize="off" spellcheck="false">
    ${msg ? `<p class="fb bad" role="alert">${msg}</p>` : ""}<p class="quiet">It's remembered in this browser, so you only need it once on each device.</p>
    <button class="primary" type="submit">Show my stats</button></form>`;
  root.querySelector("#keyform").onsubmit = e => {
    e.preventDefault();
    key = root.querySelector("#key").value.trim(); if (!key) return;
    try { localStorage.setItem(K, key); } catch {}
    show();
  };
}

async function show(day) {
  try { await load(day); }
  catch (e) {
    console.error(e);
    root.innerHTML = `<p>The stats couldn't load. Check your connection and try again.</p><p class="quiet">${esc(e.message || e)}</p><button type="button" class="primary" id="retry">Try again</button>`;
    root.querySelector("#retry").onclick = () => show(day);
  }
}

async function load(day) {
  if (!key) return askKey();
  root.innerHTML = `<p class="quiet">Loading…</p>`;
  const [res, data, sched] = await Promise.all([
    fetch(`/api/stats?key=${encodeURIComponent(key)}${day ? `&day=${day}` : ""}`),
    loadData(), fetch("data/daily.json").then(r => r.json()),
  ]);
  if (res.status === 403) { key = null; try { localStorage.removeItem(K); } catch {} return askKey("That key isn't right. Check for typos and capital letters."); }
  if (!res.ok) throw new Error(`The server answered with error ${res.status}.`);
  const fb = await fetch(`/api/feedback?key=${encodeURIComponent(key)}`).then(r => r.ok ? r.json() : null).catch(() => null);
  const s = await res.json(), { byId, fullName, lineById, sortLines } = data;
  const qs = sched.days[s.day] || [];
  const maxB = Math.max(1, ...s.buckets);
  const prompt = q => !q ? "" : q.type === "line" ? "Station on" : q.type === "cross" ? (q.match === "atleast" ? "Station where these meet (+more)" : "Station with only") : q.type === "either" ? "Station on either (never meet):" : q.type === "zone" ? `Any station in Zone ${q.zone}` : "Unique bonus:";
  const modeRows = rows => ["easy", "hard", null].map(m => rows.find(r => r.mode === m)).filter(Boolean)
    .map(r => `<li><span></span><b>${r.mode === "easy" ? "Easy" : r.mode === "hard" ? "Hard" : "Not recorded"}</b><em>${r.plays} play${r.plays === 1 ? "" : "s"} · avg ${r.avg} · best ${r.best}</em></li>`).join("");
  const lines = q => q ? sortLines(q.lines).map(id => lineById[id].name).join(" + ") : "";
  root.innerHTML = `
    <h2 class="section-title">Feedback${fb ? ` <span class="quiet">${fb.feedback.length}${fb.feedback.length === 200 ? "+" : ""}</span>` : ""}</h2>
    ${!fb ? `<p class="quiet">Couldn't load the feedback.</p>` : fb.feedback.length ? `<ul class="fblist">${fb.feedback.map(m => `<li><p>${esc(m.text)}</p>
      <div><span class="quiet">${new Date(m.created.replace(" ", "T") + "Z").toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}${m.page ? ` · ${esc(m.page)}` : ""}</span><button type="button" data-del="${m.id}">Delete</button></div></li>`).join("")}</ul>` : `<p class="quiet">Nothing yet.</p>`}
    <h2 class="section-title">Easy or hard <span class="quiet">every day since 28 Dec 2026</span></h2>
    ${s.modes.all.length ? `<ul class="tierkey">${modeRows(s.modes.all)}</ul>` : `<p class="quiet">Nothing yet.</p>`}
    <h2 class="section-title">By day</h2>
    <ol class="archive">${s.days.map(d => `<li><a href="#" data-day="${d.day}"><span class="an">#${dayNumber(d.day)}</span>
      <span>${d.day}${d.day === s.day ? " ◀" : ""}</span><span class="as"><b>${d.plays} plays</b> · avg ${d.avg} · best ${d.best}</span></a></li>`).join("") || "<li>No results yet.</li>"}</ol>
    <h2 class="section-title">Commute #${dayNumber(s.day)} · ${s.day} · ${s.plays} plays</h2>
    <ul class="tierkey">${modeRows(s.modes.day)}</ul>
    <ul class="bars">${s.buckets.map((n, i) => `<li><span>${i === 7 ? "700" : `${i * 100}–${i * 100 + 99}`}</span><i style="--w:${n / maxB * 100}%"></i><b>${n}</b></li>`).join("")}</ul>
    ${s.answers.map((list, i) => `
      <h3 class="section-title">Q${i + 1}. ${esc(prompt(qs[i]))} ${esc(lines(qs[i]))}</h3>
      <p class="quiet">${Object.entries(s.verdicts[i]).sort((a, b) => b[1] - a[1]).map(([v, n]) => `${verdict(v).emoji} ${verdict(v).name} ${n}`).join(" · ")}</p>
      <ul class="tierkey">${list.map(([id, n]) => `<li><span></span><b>${id === "(none)" ? "No answer" : esc(byId[id] ? fullName(byId[id]) : id)}</b><em>${n} (${Math.round(n / s.plays * 100)}%)</em></li>`).join("")}</ul>`).join("")}`;
  root.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
    if (!confirm("Delete this message?")) return;
    const r = await fetch("/api/feedback/delete", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key, id: +b.dataset.del }) }).catch(() => null);
    if (r?.ok) b.closest("li").remove(); else alert("Couldn't delete that. Try again.");
  });
  root.querySelectorAll("[data-day]").forEach(a => a.onclick = e => { e.preventDefault(); show(a.dataset.day); });
}
show();
