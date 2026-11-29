// The Daily — seven questions a day, the same for everyone, reset at midnight UK time.
//
// Q1–4  "Name a station on this line"            rarer (quieter) answers score more
// Q5–6  "Name a station where these lines meet"   rarer answers score more
// Q7    "Name the one station with exactly these lines"   bonus, right or wrong
//
// Rarity: valid answers are ranked by 2025 entries + exits (TfL). Quieter = rarer.
// One answer per question, 30 seconds each. Typing something that isn't a station
// doesn't use up your answer.

import { crossingLines, esc } from "../core/ui.js";
import { norm } from "../core/data.js";

const SECONDS = 30;
const LAUNCH = "2026-12-01";

// Per-answer verdicts, worst to best. "p" = how far down the busiest-to-quietest list the answer sits.
export const VERDICTS = [
  { id: "tourist", name: "Tourist", pts: 10, emoji: "🟥", line: "Everyone says that one." },
  { id: "daytripper", name: "Day Tripper", pts: 30, emoji: "🟧", line: "Off the beaten track. Just." },
  { id: "commuter", name: "Commuter", pts: 55, emoji: "🟨", line: "You've done this journey before." },
  { id: "operator", name: "Train Operator", pts: 80, emoji: "🟩", line: "You know every tunnel." },
  { id: "beck", name: "Harry Beck", pts: 100, emoji: "⭐", line: "The man who drew the map would be proud." },
];
const V = Object.fromEntries(VERDICTS.map(v => [v.id, v]));
const MISS = { id: "miss", name: "Missed it", pts: 0, emoji: "⬛" };
const BONUS = { id: "bonus", name: "Bonus", pts: 100, emoji: "✅", line: "The only station with exactly these lines." };

// Final ranks by total (max 700). Tune once there's real play data.
const RANKS = [
  [600, "Harry Beck"], [450, "Train Operator"], [300, "Commuter"], [150, "Day Tripper"], [0, "Tourist with a Tote Bag"],
];
const rankFor = t => RANKS.find(([min]) => t >= min)[1];

// The journey: Epping to Oxford Circus on the Central line. Your score moves the train.
const JOURNEY = ["Epping", "Theydon Bois", "Debden", "Loughton", "Buckhurst Hill", "Woodford", "South Woodford",
  "Snaresbrook", "Leytonstone", "Leyton", "Stratford", "Mile End", "Bethnal Green", "Liverpool Street", "Bank",
  "St Paul's", "Chancery Lane", "Holborn", "Tottenham Court Road", "Oxford Circus"];
const FULL_JOURNEY = 560; // points needed to reach Oxford Circus
const stopFor = t => Math.min(JOURNEY.length - 1, Math.floor(t / FULL_JOURNEY * (JOURNEY.length - 1)));

export const ukDate = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(d);
const dayNumber = date => Math.round((Date.parse(date) - Date.parse(LAUNCH)) / 864e5) + 1;
const addDays = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);

export default {
  async mount(root, { data, store, mode }) {
    const { lineById, sortLines, stations, lookup, fullName } = data;
    const res = await fetch("data/daily.json");
    const schedule = (await res.json()).days;
    const today = new URLSearchParams(location.search).get("date") || ukDate();
    const qs = schedule[today];
    if (!qs) { root.innerHTML = `<section class="panel start"><h2>No game for ${esc(today)}.</h2></section>`; return; }

    const saved = () => store.getMode(mode.id);
    const day = () => (saved().days ||= {})[today] ||= { answers: [], qStart: null, done: false };
    const save = fn => store.updateMode(mode.id, m => fn(m));
    const $ = id => root.querySelector("#" + id);
    let timer;

    // ---------- question logic ----------
    function validFor(q) {
      const L = q.lines;
      if (q.type === "line") return stations.filter(s => s.lines.includes(L[0]));
      const has = s => L.every(l => s.lines.includes(l));
      if (q.type === "cross" && q.match === "atleast") return stations.filter(has);
      return stations.filter(s => has(s) && s.lines.length === L.length);
    }
    function score(q, st) {
      if (q.type === "unique") return BONUS;
      const valid = validFor(q).sort((a, b) => (b.entries2025 ?? 0) - (a.entries2025 ?? 0));
      if ((st.limited || []).some(l => q.lines.includes(l))) return V.beck;
      const i = valid.findIndex(s => s.id === st.id), n = valid.length;
      if (i === n - 1) return V.beck;
      const p = n > 1 ? i / (n - 1) : 1;
      return p >= .8 ? V.operator : p >= .5 ? V.commuter : p >= .2 ? V.daytripper : V.tourist;
    }
    const prompt = q => q.type === "line" ? "Name a station on this line"
      : q.type === "cross" ? "Name a station where these lines meet"
      : "Name the one station with exactly these lines";
    const tag = q => q.type === "line" ? "" : (q.type === "cross" && q.match === "atleast")
      ? `<span class="dtag more">These lines and maybe more</span>` : `<span class="dtag only">These lines only</span>`;

    // ---------- screens ----------
    function render() {
      clearInterval(timer);
      const d = day();
      if (d.done) return showEnd();
      if (!d.answers.length && !d.qStart) return showStart();
      showQuestion();
    }

    function journeyStrip(total, animateFrom) {
      const at = stopFor(total), n = JOURNEY.length;
      const x = i => 16 + i * (668 / (n - 1));
      const dots = JOURNEY.map((s, i) => `<circle cx="${x(i)}" cy="22" r="${i === n - 1 ? 7 : 4.5}" fill="${i <= at ? "#DC241F" : "#fff"}" stroke="#DC241F" stroke-width="2.5"/>`).join("");
      const from = animateFrom == null ? at : stopFor(animateFrom);
      return `<div class="journey" aria-label="Your train is at ${esc(JOURNEY[at])}">
        <svg viewBox="0 0 700 40" preserveAspectRatio="none"><line x1="16" y1="22" x2="684" y2="22" stroke="#DC241F" stroke-width="5"/>${dots}
        <g class="train" style="--from:${x(from)}px;--to:${x(at)}px"><rect x="-13" y="9" width="26" height="12" rx="4" fill="#15181D"/></g></svg>
        <div class="jlabels"><span>${esc(JOURNEY[0])}</span><b>${esc(JOURNEY[at])}</b><span>${esc(JOURNEY[n - 1])}</span></div></div>`;
    }
    const total = () => day().answers.reduce((s, a) => s + a.pts, 0);

    function showStart() {
      const m = saved();
      root.innerHTML = `<section class="panel start">
        <h2>Daily #${dayNumber(today)}</h2>
        <p style="margin:0">Seven questions. One answer each, 30 seconds each. The quieter the station you name, the more it scores, and the further your train gets from Epping towards Oxford Circus.</p>
        <ul class="howlist"><li><b>1–4</b> Name a station on the line</li><li><b>5–6</b> Name a station where the lines meet</li><li><b>7</b> Bonus: the one station with exactly these lines</li></ul>
        ${m.streak ? `<p class="quiet" style="margin:0">Streak: ${m.streak} day${m.streak > 1 ? "s" : ""}</p>` : ""}
        <div class="row"><button class="primary" id="go">Start</button></div></section>`;
      $("go").onclick = () => { save(() => { day().qStart = Date.now(); }); render(); };
      $("go").focus();
    }

    function showQuestion() {
      const d = day(), qi = d.answers.length, q = qs[qi];
      if (!d.qStart) save(() => { d.qStart = Date.now(); });
      const lines = sortLines(q.lines).map(id => lineById[id]);
      root.innerHTML = `
        <div class="dhead"><span>Daily #${dayNumber(today)}</span><span>Question <b>${qi + 1}</b> of 7</span><span><b id="tot">${total()}</b> pts</span></div>
        ${journeyStrip(total())}
        <section class="panel dq">
          <p class="dprompt">${prompt(q)}</p>${tag(q)}
          <div class="tile">${crossingLines(lines, { more: q.type === "cross" && q.match === "atleast" })}</div>
          <div class="tbar"><i id="tbar"></i></div>
          <form class="guess" id="form" autocomplete="off">
            <input type="text" id="guess" list="station-list" placeholder="Type a station" aria-label="Your answer" enterkeyhint="go">
            <button class="primary" type="submit">Go</button>
          </form>
          <div class="fb" id="fb" aria-live="polite"></div>
        </section>
        <datalist id="station-list">${[...new Set(stations.map(s => s.name))].sort().map(n => `<option value="${esc(n)}">`).join("")}</datalist>`;
      $("form").onsubmit = e => { e.preventDefault(); guess($("guess").value); };
      $("guess").focus({ preventScroll: true });
      const tick = () => {
        const left = SECONDS - (Date.now() - d.qStart) / 1000;
        $("tbar").style.width = Math.max(0, left / SECONDS * 100) + "%";
        $("tbar").classList.toggle("low", left < 8);
        if (left <= 0) answer(null);
      };
      tick(); timer = setInterval(tick, 100);
    }

    function guess(text) {
      const g = norm(text);
      if (!g) return;
      const matches = lookup[g];
      if (!matches) {
        $("fb").className = "fb bad"; $("fb").textContent = "That's not a station on the map. Pick one from the list.";
        const i = $("guess"); i.classList.remove("shake"); void i.offsetWidth; i.classList.add("shake"); i.select();
        return;
      }
      const q = qs[day().answers.length];
      const valid = new Set(validFor(q).map(s => s.id));
      answer(matches.find(s => valid.has(s.id)) || matches[0]);
    }

    function answer(st) {
      clearInterval(timer);
      const d = day(), qi = d.answers.length, q = qs[qi];
      const ok = !!st && validFor(q).some(s => s.id === st.id);
      const v = ok ? score(q, st) : MISS;
      const before = total();
      save(() => { d.answers.push({ station: st?.id ?? null, ok, verdict: v.id, pts: v.pts }); d.qStart = null; });
      const valid = validFor(q).sort((a, b) => (b.entries2025 ?? 0) - (a.entries2025 ?? 0));
      const quietest = valid[valid.length - 1];
      const why = !st ? "Out of time." : !ok ? `${esc(fullName(st))} isn't one of them.` : "";
      const reveal = q.type === "unique" ? `The answer: <b>${esc(fullName(valid[0]))}</b>`
        : `${valid.length} stations counted. Busiest: <b>${esc(fullName(valid[0]))}</b>. Quietest: <b>${esc(fullName(quietest))}</b>.`;
      root.querySelector(".dq").innerHTML = `
        <div class="stamp v-${v.id}"><span>${v.emoji}</span><b>${v.name}</b>${v.pts ? `<em>+${v.pts}</em>` : ""}</div>
        <p class="dverdict">${ok ? esc(fullName(st)) + " — " + (v.line || "") : why}</p>
        <p class="quiet dreveal">${reveal}</p>
        <div class="row"><button class="primary" id="next">${qi === 6 ? "See where you got to" : "Next question"}</button></div>`;
      root.querySelector(".journey").outerHTML = journeyStrip(total(), before);
      countUp($("tot"), before, total());
      if (v.pts >= 80 && navigator.vibrate) navigator.vibrate(v.pts === 100 ? [30, 40, 60] : 30);
      $("next").onclick = () => {
        if (qi === 6) finishDay(); else save(() => { day().qStart = Date.now(); });
        render();
      };
      $("next").focus();
    }

    function countUp(el, from, to) {
      if (!el || from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) { if (el) el.textContent = to; return; }
      const t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 600); el.textContent = Math.round(from + (to - from) * k); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function finishDay() {
      save(m => {
        const d = m.days[today]; d.done = true;
        if (m.lastDone !== today) {
          m.streak = m.lastDone === addDays(today, -1) ? (m.streak || 0) + 1 : 1;
          m.bestStreak = Math.max(m.bestStreak || 0, m.streak);
          m.lastDone = today; m.runs = (m.runs || 0) + 1;
          const t = d.answers.reduce((s, a) => s + a.pts, 0);
          if (m.best == null || t > m.best) m.best = t;
        }
      });
    }

    function shareText() {
      const d = day(), t = total();
      const marks = d.answers.map(a => (V[a.verdict] || (a.verdict === "bonus" ? BONUS : MISS)).emoji).join("");
      return `Change Here For… Daily #${dayNumber(today)}\n${marks}\n${rankFor(t)} · ${t} pts · reached ${JOURNEY[stopFor(t)]}\nchangeherefor.com`;
    }

    function showEnd() {
      const d = day(), t = total(), m = saved();
      const dest = JOURNEY[stopFor(t)];
      root.innerHTML = `
        ${journeyStrip(t)}
        <section class="board" aria-label="Departure board">
          <p class="b1">This train terminates at</p>
          <p class="b2">${esc(dest)}</p>
          <p class="b3">${esc(rankFor(t))} · ${t} pts</p>
        </section>
        <section class="panel end">
          <ul class="results">${d.answers.map((a, i) => {
            const v = V[a.verdict] || (a.verdict === "bonus" ? BONUS : MISS);
            const st = a.station && stations.find(s => s.id === a.station);
            return `<li><span>${i + 1}. ${st ? esc(fullName(st)) : "—"}</span><span>${v.emoji} ${v.name}${a.pts ? ` +${a.pts}` : ""}</span></li>`;
          }).join("")}</ul>
          <p class="quiet" style="margin:0">Streak: ${m.streak || 1} · Best streak: ${m.bestStreak || 1} · Next Daily at midnight</p>
          <div class="row"><button class="primary" id="share">Share</button><a class="btn" href="play.html?mode=which-station">Practise</a></div>
          <p class="fb" id="sharefb"></p>
        </section>`;
      $("share").onclick = async () => {
        const text = shareText();
        try {
          if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text });
          else { await navigator.clipboard.writeText(text); $("sharefb").textContent = "Copied. Paste it anywhere."; }
        } catch { /* cancelled */ }
      };
    }

    render();
  },
};
