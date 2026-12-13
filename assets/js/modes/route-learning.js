// Route Learning — flash cards for learning a line: its name, its ends and its stops.
// No timer, no score. Each card ends with "Got it" (done for this round) or
// "Shaky" (comes back again in a couple of cards).
// Routes come from data/routes.json (built by tools/build-routes.py).

import { chip, swatch, shuffle, esc } from "../core/ui.js";
import { norm } from "../core/data.js";

const LINES = ["liberty", "lioness", "mildmay", "suffragette", "weaver", "windrush"];
const SHAKY_GAP = 2; // a shaky line comes back after this many other cards

export default {
  async mount(root, { data, store, mode }) {
    const { lineById, byId, lookup, stations, fullName, sortLines } = data;
    const res = await fetch("data/routes.json");
    if (!res.ok) throw new Error("Couldn't load the route data.");
    const { routes } = await res.json();

    const info = {};
    for (const id of LINES) {
      const rs = routes[id];
      const stops = [...new Set(rs.flat())];
      const ends = [...new Set([rs[0][0], ...rs.map(r => r[r.length - 1])])];
      info[id] = { line: lineById[id], routes: rs, stops, ends };
    }

    let run;  // { queue: [lineId], learnt: [lineId] }
    let c;    // current card state
    const $ = s => root.querySelector(s);
    const progress = () => store.getMode(mode.id).lines ||= {};

    // ---------- start screen ----------
    function showStart() {
      const p = progress();
      root.innerHTML = `<section class="panel start">
        <h2>Learn the Overground</h2>
        <p style="margin:0">One card per line. Name the line, one of its ends, then a few of its stops. Reveal whenever you're stuck: there's no score.</p>
        <div class="row"><button class="primary" data-go="all">Start all ${LINES.length} lines</button></div>
        <p class="quiet" style="margin:0">Or practise one line:</p>
        <ul class="rl-pick">${LINES.map(id => {
          const l = info[id].line, st = p[id];
          const tag = !st ? `<span class="quiet">new</span>`
            : st.last === "got" ? `<span class="tag g">got it</span>` : `<span class="tag h">shaky</span>`;
          return `<li><button data-go="${id}">${swatch(l)}<span>${esc(l.name)}</span>${tag}</button></li>`;
        }).join("")}</ul>
        ${store.storageAvailable() ? "" : `<p class="quiet" style="margin:0">Your browser is blocking storage, so progress won't be saved this time.</p>`}
      </section>`;
      root.querySelectorAll("[data-go]").forEach(b => b.onclick = () => {
        const g = b.dataset.go;
        run = { queue: g === "all" ? shuffle([...LINES]) : [g], learnt: [] };
        nextCard();
      });
    }

    // ---------- a card ----------
    function nextCard() {
      if (!run.queue.length) return showEnd();
      c = { id: run.queue[0], step: 1, nameOk: null, end: null, stops: [], stopsShown: false };
      render();
    }

    const targetStops = id => Math.min(3, info[id].stops.length - 1);

    function render() {
      const { line, stops, ends } = info[c.id];
      const left = run.queue.length;
      let h = `<div class="game-head"><p>Learn the line: name it, an end, then some stops.</p>
        <div class="score"><span><b>Lines left</b><em>${left}</em></span><span><b>Learnt</b><em>${run.learnt.length}</em></span></div></div>
        <section class="panel">
          <div class="rl-band" style="--c:${line.colour}" role="img" aria-label="A London Overground line"></div>
          <div class="pills rl-meta"><span class="pill">London Overground</span><span class="pill">${stops.length} stops</span><span class="pill">${ends.length} ends</span></div>
          <ol class="rl-steps">`;

      // Step 1: the name
      h += `<li class="${c.step === 1 ? "now" : "done"}"><b>What's this line called?</b>`;
      if (c.step > 1) h += `<div class="rl-out">${chip(line)} ${c.nameOk ? `<span class="tag g">you got it</span>` : `<span class="tag r">revealed</span>`}</div>`;
      h += `</li>`;

      // Step 2: an end
      if (c.step >= 2) {
        h += `<li class="${c.step === 2 ? "now" : "done"}"><b>Name one end of the line.</b> <span class="quiet">It has ${ends.length}; any of them counts.</span>`;
        if (c.step > 2) h += `<div class="rl-out">${ends.map(id => `<span class="pill${id === c.end ? " mine" : ""}">${id === c.end ? "✓ " : ""}${esc(fullName(byId[id]))}</span>`).join(" ")}</div>`;
        h += `</li>`;
      }

      // Step 3: some stops
      if (c.step >= 3) {
        const n = targetStops(c.id);
        h += `<li class="${c.step === 3 ? "now" : "done"}"><b>Name ${n} other stop${n > 1 ? "s" : ""} on it.</b> <span class="quiet">${c.stops.length} of ${n}</span>`;
        if (c.stops.length) h += `<div class="rl-out">${c.stops.map(id => `<span class="pill mine">✓ ${esc(fullName(byId[id]))}</span>`).join(" ")}</div>`;
        h += `</li>`;
      }

      // Step 4: the whole line
      if (c.step >= 4) {
        h += `<li class="now"><b>The whole line</b>${c.stopsShown ? routeHtml() : ""}</li>`;
      }
      h += `</ol></section>`;

      if (c.step <= 3) {
        h += `<form class="guess" id="form" autocomplete="off">
            <input type="text" id="guess" ${c.step > 1 ? `list="station-list"` : ""} placeholder="${c.step === 1 ? "Type the line's name" : "Type a station"}" aria-label="Your answer" enterkeyhint="go">
            <button class="primary" type="submit">Check</button>
          </form>
          <div class="fb" id="fb" aria-live="polite"></div>
          <div class="hints"><button type="button" id="reveal">Reveal</button></div>`;
      } else if (!c.stopsShown) {
        h += `<div class="hints rl-actions"><button type="button" class="primary" id="show">Show the whole line</button></div>`;
      } else {
        h += `<div class="hints rl-actions"><button type="button" id="shaky">Shaky: show me again</button><button type="button" class="primary" id="got">Got it</button></div>`;
      }
      h += `<datalist id="station-list">${[...new Set(stations.map(s => s.name))].sort().map(n => `<option value="${esc(n)}">`).join("")}</datalist>`;
      root.innerHTML = h;

      $("#form")?.addEventListener("submit", onGuess);
      if ($("#reveal")) $("#reveal").onclick = onReveal;
      if ($("#show")) $("#show").onclick = () => { c.stopsShown = true; render(); $(".rl-route")?.scrollIntoView({ block: "nearest" }); };
      if ($("#got")) $("#got").onclick = () => rate("got");
      if ($("#shaky")) $("#shaky").onclick = () => rate("shaky");
      const focus = $("#guess") || $("#show") || $("#got");
      focus?.focus({ preventScroll: true });
    }

    function say(msg, ok) {
      const fb = $("#fb");
      fb.className = ok ? "fb good" : "fb bad";
      fb.innerHTML = msg;
      if (!ok) { const i = $("#guess"); i.classList.remove("shake"); void i.offsetWidth; i.classList.add("shake"); i.select(); }
    }

    const lineKey = s => norm(s).replace(/^the /, "").replace(/ line$/, "").replace(/^london overground /, "");

    function onGuess(e) {
      e.preventDefault();
      const raw = $("#guess").value;
      const g = norm(raw);
      if (!g) return;
      const { line, stops, ends } = info[c.id];

      if (c.step === 1) {
        if (lineKey(raw) === lineKey(line.name)) { c.nameOk = true; c.step = 2; return render(); }
        const other = LINES.map(id => info[id].line).find(l => lineKey(l.name) === lineKey(raw));
        return say(other ? `That's the colour of ${chip(other)}. Not this one.` : "Not quite. Try again or reveal it.", false);
      }

      const matches = lookup[g];
      if (!matches) return say("That's not a station on the map. Pick one from the list.", false);
      const hit = matches.find(s => stops.includes(s.id));
      const others = s => sortLines(s.lines).map(id => lineById[id]);
      if (!hit) return say(matches.map(s => `${esc(fullName(s))} isn't on this line. It has ${others(s).map(chip).join("")}`).join("<br>"), false);

      if (c.step === 2) {
        if (!ends.includes(hit.id)) return say(`${esc(fullName(hit))} is on this line, but it isn't an end. Keep going.`, false);
        c.end = hit.id; c.step = 3; return render();
      }

      if (c.step === 3) {
        if (hit.id === c.end || c.stops.includes(hit.id)) return say(`You've already had ${esc(fullName(hit))}.`, false);
        c.stops.push(hit.id);
        if (c.stops.length >= targetStops(c.id)) c.step = 4;
        render();
        if (c.step === 3) say(`Yes, ${esc(fullName(hit))}.`, true);
      }
    }

    function onReveal() {
      if (c.step === 1) { c.nameOk = false; c.step = 2; }
      else if (c.step === 2) { c.end = null; c.step = 3; }
      else if (c.step === 3) { c.step = 4; c.stopsShown = true; }
      render();
    }

    // The route as text: shared stops once, then each branch where the line splits.
    function routeHtml() {
      const { routes, ends } = info[c.id];
      const mine = new Set([c.end, ...c.stops].filter(Boolean));
      const stop = id => {
        const s = byId[id];
        const other = sortLines(s.lines).filter(l => l !== c.id).map(l => lineById[l]);
        const cls = [ends.includes(id) ? "end" : "", mine.has(id) ? "mine" : ""].join(" ").trim();
        return `<li class="${cls}"><span>${mine.has(id) ? "✓ " : ""}${esc(fullName(s))}</span><span class="rl-sw">${other.map(swatch).join("")}</span></li>`;
      };
      const tree = rs => {
        let n = 0;
        while (rs.every(r => r.length > n) && rs.every(r => r[n] === rs[0][n])) n++;
        let out = `<ul class="rl-route">${rs[0].slice(0, n).map(stop).join("")}</ul>`;
        const rest = rs.map(r => r.slice(n)).filter(r => r.length);
        if (!rest.length) return out;
        const groups = {};
        for (const r of rest) (groups[r[0]] ||= []).push(r);
        out += `<p class="rl-split">The line splits here:</p>`;
        for (const g of Object.values(groups)) {
          const towards = [...new Set(g.map(r => r[r.length - 1]))].map(id => esc(fullName(byId[id]))).join(" / ");
          out += `<div class="rl-branch"><p class="rl-towards">Towards ${towards}</p>${tree(g)}</div>`;
        }
        return out;
      };
      return `<div class="rl-line" style="--c:${info[c.id].line.colour}">${tree(routes)}</div>`;
    }

    function rate(r) {
      const id = run.queue.shift();
      store.updateMode(mode.id, m => {
        const st = (m.lines ||= {})[id] ||= { seen: 0, got: 0, shaky: 0 };
        st.seen++; st[r]++; st.last = r;
        m.lastPlayed = new Date().toISOString();
      });
      if (r === "got") run.learnt.push(id);
      else run.queue.splice(Math.min(SHAKY_GAP, run.queue.length), 0, id);
      nextCard();
    }

    // ---------- end screen ----------
    function showEnd() {
      root.innerHTML = `<section class="panel end">
        <h2>${run.learnt.length === 1 ? "Line learnt" : `All ${run.learnt.length} lines learnt`}</h2>
        <ul class="results">${run.learnt.map(id => `<li>${chip(info[id].line)}<span class="tag g">got it</span></li>`).join("")}</ul>
        <div class="row"><button class="primary" id="again">Back to the lines</button><a class="btn" href="index.html">Play The Commute</a></div>
      </section>`;
      $("#again").onclick = showStart;
      $("#again").focus();
    }

    // play.html?mode=route-learning&line=windrush opens straight on that line.
    const direct = new URLSearchParams(location.search).get("line");
    if (LINES.includes(direct)) { run = { queue: [direct], learnt: [] }; nextCard(); }
    else showStart();
  },
};
