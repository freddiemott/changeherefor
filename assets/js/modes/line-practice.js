// Line Practice — pick a line, name every station on it, and watch it fill in.
// No timer and no score. Any order. Stops come from data/routes.json (built by tools/build-routes.py):
// each line is a main run plus branches, and every station appears once.
// Practice never counts towards the station collection.

import { swatch, esc, isHollow } from "../core/ui.js";
import { norm, ANSWER_BOX } from "../core/data.js";
import { feel } from "../core/sound.js";

export default {
  async mount(root, { data, store, mode }) {
    const { lines, lineById, byId, lookup, fullName, sortLines, nearest } = data;
    const res = await fetch("data/routes.json");
    if (!res.ok) throw new Error("Couldn't load the route data.");
    const routes = (await res.json()).lines;
    if (!routes) throw new Error("The route data is out of date."); // an old copy from the browser's cache

    const stopsOn = id => routes[id].flatMap(s => s.stops);
    const saved = id => ((store.getMode(mode.id).lines ||= {})[id] ||= { found: [], clues: [], done: 0 });
    const save = (id, fn) => store.updateMode(mode.id, () => fn(saved(id)));
    const lineTitle = l => /line$/i.test(l.name) || l.id === "dlr" ? l.name : `${l.name} line`;
    const $ = s => root.querySelector(s);
    let id, shown; // the line being played, and whether the rest is showing

    // ---------- pick a line ----------
    function showStart() {
      id = null;
      root.innerHTML = `<p class="lede lp-lede">Name every station on a line. It fills in as you go. No timer, any order.</p>
        <ul class="lp-pick">${lines.map(l => {
          const all = stopsOn(l.id).length, n = saved(l.id).found.length, full = n === all;
          return `<li><button data-line="${l.id}" class="${full ? "full" : ""}"><span class="lp-n">${swatch(l)}<b>${esc(l.name)}</b><em>${full ? "Complete" : `${n} of ${all}`}</em></span>
            <i class="cbar" style="--w:${n / all * 100}%;--c:${l.colour}"></i></button></li>`;
        }).join("")}</ul>
        ${store.storageAvailable() ? "" : `<p class="quiet">Your browser is blocking storage, so progress won't be saved this time.</p>`}`;
      root.querySelectorAll("[data-line]").forEach(b => b.onclick = () => open(b.dataset.line));
    }

    // ---------- play ----------
    function open(line) {
      id = line; shown = false;
      const l = lineById[id];
      root.innerHTML = `<div class="lp-top">
          <div class="lp-head"><button type="button" id="back" aria-label="All lines">←</button><b>${esc(lineTitle(l))}</b><em id="count"></em></div>
          <i class="cbar big" id="bar" style="--c:${l.colour}"></i>
          <form class="guess" id="form" autocomplete="off">
            <input type="text" id="guess" ${ANSWER_BOX} placeholder="Type a station" aria-label="Station name">
            <button class="primary" type="submit">Go</button>
          </form>
          <p class="fb" id="fb" aria-live="polite"></p>
        </div>
        <div id="won"></div>
        <div class="lp-line${isHollow(l) ? " hollow" : ""}" id="line" style="--c:${l.colour}"></div>
        <div class="lp-tools"><button type="button" id="clue">Give me a clue</button><button type="button" id="show"></button><button type="button" id="again">Start again</button></div>`;
      $("#back").onclick = showStart;
      $("#form").onsubmit = guess;
      $("#clue").onclick = clue;
      $("#show").onclick = () => { shown = !shown; draw(); };
      $("#again").onclick = () => { save(id, s => { s.found = []; s.clues = []; }); shown = false; say(""); draw(); $("#guess").focus({ preventScroll: true }); };
      draw();
      scrollTo(0, 0);
      if (matchMedia("(pointer: fine)").matches) $("#guess").focus({ preventScroll: true }); // on phones, wait for a tap before opening the keyboard
    }

    function draw(just) {
      const s = saved(id), all = stopsOn(id), full = s.found.length === all.length;
      const known = x => s.found.includes(x) || shown;
      const label = x => known(x) ? esc(fullName(byId[x])) : "???";
      const stop = x => {
        const st = byId[x], got = s.found.includes(x);
        if (!known(x)) return `<li class="blank${x === just ? " just" : ""}">${s.clues.includes(x) ? `<span class="cl1">${esc(st.name[0])}…</span>` : `<span>&nbsp;</span>`}</li>`;
        return `<li class="${got ? "got" : "told"}${x === just ? " just" : ""}" id="st-${x}"><span>${esc(fullName(st))}</span><span class="lp-sw">${sortLines(st.lines).filter(y => y !== id).map(y => swatch(lineById[y])).join("")}</span></li>`;
      };
      const where = sec => sec.from && sec.to ? `Splits off at <b>${label(sec.from)}</b>, joins again at <b>${label(sec.to)}</b>`
        : sec.from ? `Splits off at <b>${label(sec.from)}</b>` : sec.to ? `Joins at <b>${label(sec.to)}</b>` : "";
      $("#line").innerHTML = routes[id].map((sec, i) => {
        const w = where(sec), n = sec.stops.filter(x => s.found.includes(x)).length;
        return `<section><p class="lp-where"><span>${i ? w : routes[id].length > 1 ? "Main line" : "The whole line"}</span><em>${n} of ${sec.stops.length}</em></p><ol>${sec.stops.map(stop).join("")}</ol>${!i && w ? `<p class="lp-where"><span>${w}</span></p>` : ""}</section>`;
      }).join("");
      $("#count").textContent = `${s.found.length} of ${all.length}`;
      $("#bar").style.setProperty("--w", `${s.found.length / all.length * 100}%`);
      $("#show").textContent = shown ? "Hide them again" : "Show the rest";
      $("#show").hidden = $("#clue").hidden = $("#form").hidden = full;
      $("#clue").disabled = shown;
      $("#won").innerHTML = full ? `<div class="linedone" style="--c:${lineById[id].colour}"><img src="assets/img/px/mouse-crown.png" alt="" width="24" height="28"><p><b>You know the whole ${esc(lineTitle(lineById[id]))}!</b>${s.clues.length ? `All ${all.length} stations, with ${s.clues.length} clue${s.clues.length > 1 ? "s" : ""}.` : `${all.length > 2 ? `All ${all.length}` : "Both"} stations, no clues.`}</p></div>` : "";
    }

    function say(msg, kind = "", shake = false) {
      $("#fb").className = `fb ${kind}`; $("#fb").textContent = msg;
      if (shake) { const i = $("#guess"); i.classList.remove("shake"); void i.offsetWidth; i.classList.add("shake"); i.select(); }
    }

    function guess(e) {
      e.preventDefault();
      const box = $("#guess"), text = box.value, g = norm(text);
      if (!g) return;
      const matches = lookup[g], l = lineById[id];
      if (!matches) {
        const near = nearest(text);
        if (near) box.value = near;
        return say(near ? `Did you mean ${near}? Press Go again.` : "That's not a station on the map. Check the spelling.", near ? "ask" : "bad", true);
      }
      const s = saved(id), hit = matches.find(st => st.lines.includes(id));
      if (!hit) { feel("wrong"); return say(`${fullName(matches[0])} isn't on the ${lineTitle(l).replace(/^the /i, "")}.`, "bad", true); }
      if (s.found.includes(hit.id)) return say(`You've already got ${fullName(hit)}.`, "ask", true);
      save(id, x => { x.found.push(hit.id); if (x.found.length === stopsOn(id).length) x.done++; });
      const full = s.found.length === stopsOn(id).length;
      box.value = "";
      say(`${fullName(hit)}. Yes!`, "good");
      if (full) shown = false;
      draw(hit.id);
      feel(full ? "complete" : "tourist");
      if (full) { box.blur(); $("#won").scrollIntoView({ block: "center" }); }
      else {
        const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        $(`#st-${CSS.escape(hit.id)}`).scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
      }
    }

    // The first letter of the first stop that's still blank and hasn't had a clue.
    function clue() {
      const s = saved(id), next = stopsOn(id).find(x => !s.found.includes(x) && !s.clues.includes(x));
      if (!next) return say("Every missing station already has a clue.", "ask");
      save(id, x => x.clues.push(next));
      draw(next);
      say(`One you're missing starts with ${byId[next].name[0]}. It's marked on the line.`, "ask");
      $(".just").scrollIntoView({ block: "center" });
      $("#guess").focus({ preventScroll: true });
    }

    // play.html?mode=line-practice&line=windrush opens straight on that line.
    const direct = new URLSearchParams(location.search).get("line");
    if (routes[direct]) open(direct); else showStart();
  },
};
