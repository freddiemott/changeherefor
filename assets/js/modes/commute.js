// The Commute — seven questions a day, the same for everyone, reset at midnight UK time.
//
// Q1–4  "Name a station on this line"            rarer (quieter) answers score more
// Q5    "Name a station where these lines meet"   rarer answers score more
// Q6    from 1 Jan 2027: "Name a station on either line" (two lines that never meet) or
//       "Name any station in Zone N"; before that, another where-they-meet question
// Q7    "Name the one station with exactly these lines"   bonus, one guess, right or wrong
//
// Rarity: valid answers are ranked by 2025 entries + exits (TfL). Quieter = rarer.
// Q1–6: a wrong station and you try again. Typing something that isn't a station costs nothing.
// The end screen gives Q7's answer and the busiest answer for Q1–6. It never names the best (quietest) one.
//
// Easy mode (the default): 40 seconds a question, no time penalties, hints are free.
// Hard mode: 30 seconds. A wrong station costs 5 seconds and hints cost time. A station you've named
// for a line in Q1–4 is "punched" and can't be used for that line again until the 1st of the next
// month. What's left is re-ranked, so the quietest station you haven't used is always worth 100.
// Archive games are always easy mode.

import { isHollow, esc } from "../core/ui.js";
import { norm, ANSWER_BOX } from "../core/data.js";
import { getSetting, setSetting } from "../core/settings.js";
import { play, feel } from "../core/sound.js";
import { foundIn, gained } from "../core/collection.js";

const MODES = {
  easy: { name: "Easy", seconds: 40, wrong: 0, hintsCost: false, note: "40 seconds each. No penalties, free hints." },
  hard: { name: "Hard", seconds: 30, wrong: 5, hintsCost: true, note: "30 seconds each. Mistakes and hints cost time. Used stations stay used until the 1st." },
};
// Shown on the end screen; how-to-play.html has the same text.
const BECK = `<p>Harry Beck (1902–1974) designed the diagram that London's network map is still based on.</p>
<p>He was a draughtsman who drew electrical circuits for the Underground. In 1931, while out of work, he tried drawing the railway the same way: straight lines, neat angles and evenly spaced stops. His thinking was that passengers need to know where to change, not how far they've gone.</p>
<p>It was turned down at first for being too radical. A trial of 500 copies in 1932 changed minds, and it was published properly in 1933. Today's map still credits him.</p>
<p>So in this game, the best answer you can give is a Harry Beck.</p>`;
export const LAUNCH = "2026-12-12"; // Commute #1

// Hints point at a mid-ranked station (never the quietest), so they can't hand out a Harry Beck.
const HINTS = [
  { id: "zone", label: "Zone", cost: 5 },
  { id: "first", label: "First letter", cost: 10 },
];

// Per-answer verdicts. Answers sit in ten equal brackets from busiest to quietest, worth 10 to 100:
// Tourist is bracket 1, Day Tripper 2–3, Commuter 4–7, Train Operator 8–9, Harry Beck 10 (the quietest left).
export const VERDICTS = [
  { id: "tourist", name: "Tourist", from: 10, to: 10, emoji: "🟥", line: "Correct! A busy one, though." },
  { id: "daytripper", name: "Day Tripper", from: 20, to: 30, emoji: "🟧", line: "Correct! Starting to explore." },
  { id: "commuter", name: "Commuter", from: 40, to: 70, emoji: "🟨", line: "Nice. A proper local's answer." },
  { id: "operator", name: "Train Operator", from: 80, to: 90, emoji: "🟩", line: "Brilliant. You know every tunnel." },
  { id: "beck", name: "Harry Beck", from: 100, to: 100, emoji: "⭐", line: "The quietest of the lot. The man who drew the map would be proud." },
];
const bracketFor = p => Math.min(9, Math.floor(p * 10 + 1e-9) + 1); // 1 to 9; 10 is only ever the quietest
const verdictFor = pts => VERDICTS.find(v => pts <= v.to);
export const MISS = { id: "miss", name: "Missed it", pts: 0, emoji: "⬛", line: "" };
export const BONUS = { id: "bonus", name: "Bonus", pts: 100, emoji: "✅", line: "The only station with exactly these lines." };
const V = Object.fromEntries([...VERDICTS, MISS, BONUS].map(v => [v.id, v]));
export const verdict = id => V[id] || MISS;
// Badge image for a verdict: the station mouse, drawn by tools/art/badges.py.
const BADGES = { tourist: 1, daytripper: 1, commuter: 1, operator: 1, beck: 1, miss: 1, bonus: 1 };
export const badge = (v, cls = "") => BADGES[v.id]
  ? `<img class="badge ${cls}" src="assets/img/px/badge-${v.id}.png" alt="" width="32" height="32">`
  : `<span class="badge emoji ${cls}" aria-hidden="true">${v.emoji}</span>`;

// Final ranks by total (max 700). Set so a casual player usually gets Day Tripper and a decent one
// Commuter. Tune with the stats page once there's real play data on the ten brackets.
export const RANKS = [
  [600, "Harry Beck"], [400, "Train Operator"], [180, "Commuter"], [80, "Day Tripper"], [0, "Tourist with a Tote Bag"],
];
export const rankFor = t => RANKS.find(([min]) => t >= min)[1];

// The journey: your score moves the train along your chosen line (Settings). Lines without
// branches only, each a straight run into central London. Central is the default.
// Stops 1–20 are the ride in. The 21st is the far end of the line, reached only with a perfect 700.
export const ROUTES = {
  central: ["Epping", "Theydon Bois", "Debden", "Loughton", "Buckhurst Hill", "Woodford", "South Woodford",
    "Snaresbrook", "Leytonstone", "Leyton", "Stratford", "Mile End", "Bethnal Green", "Liverpool Street", "Bank",
    "St Paul's", "Chancery Lane", "Holborn", "Tottenham Court Road", "Oxford Circus", "West Ruislip"],
  jubilee: ["Stanmore", "Canons Park", "Queensbury", "Kingsbury", "Wembley Park", "Neasden", "Dollis Hill",
    "Willesden Green", "Kilburn", "West Hampstead", "Finchley Road", "Swiss Cottage", "St John's Wood", "Baker Street",
    "Bond Street", "Green Park", "Westminster", "Waterloo", "Southwark", "London Bridge", "Stratford"],
  piccadilly: ["Cockfosters", "Oakwood", "Southgate", "Arnos Grove", "Bounds Green", "Wood Green", "Turnpike Lane",
    "Manor House", "Finsbury Park", "Arsenal", "Holloway Road", "Caledonian Road", "King's Cross St Pancras",
    "Russell Square", "Holborn", "Covent Garden", "Leicester Square", "Piccadilly Circus", "Green Park", "Hyde Park Corner", "Heathrow Terminal 5"],
  bakerloo: ["Harrow & Wealdstone", "Kenton", "South Kenton", "North Wembley", "Wembley Central", "Stonebridge Park",
    "Harlesden", "Willesden Junction", "Kensal Green", "Queen's Park", "Kilburn Park", "Maida Vale", "Warwick Avenue",
    "Paddington", "Edgware Road", "Marylebone", "Baker Street", "Regent's Park", "Oxford Circus", "Piccadilly Circus", "Elephant & Castle"],
  elizabeth: ["Shenfield", "Brentwood", "Harold Wood", "Gidea Park", "Romford", "Chadwell Heath", "Goodmayes",
    "Seven Kings", "Ilford", "Manor Park", "Forest Gate", "Maryland", "Stratford", "Whitechapel", "Liverpool Street",
    "Farringdon", "Tottenham Court Road", "Bond Street", "Paddington", "Acton Main Line", "Reading"],
  "hammersmith-city": ["Hammersmith", "Goldhawk Road", "Shepherd's Bush Market", "Wood Lane", "Latimer Road",
    "Ladbroke Grove", "Westbourne Park", "Royal Oak", "Paddington", "Edgware Road", "Baker Street",
    "Great Portland Street", "Euston Square", "King's Cross St Pancras", "Farringdon", "Barbican", "Moorgate",
    "Liverpool Street", "Aldgate East", "Whitechapel", "Barking"],
};
// Every route is 21 stops, so "stop 15 of 21" means the same on every line.
// Lines unlock with your streak: Central at day 1, one more each day, all six at a 6-day streak.
// Lose the streak and you're back to Central only.
export const UNLOCK_ORDER = ["central", "jubilee", "piccadilly", "bakerloo", "hammersmith-city", "elizabeth"];
export const LINE_NAMES = { central: "Central", jubilee: "Jubilee", piccadilly: "Piccadilly", bakerloo: "Bakerloo", "hammersmith-city": "Hammersmith & City", elizabeth: "Elizabeth line" };
export const fullLine = id => id === "elizabeth" ? "Elizabeth line" : `${LINE_NAMES[id]} line`;
export const unlockedLines = streak => UNLOCK_ORDER.slice(0, Math.max(1, Math.min(UNLOCK_ORDER.length, streak)));
export const liveStreak = (m, today = ukDate()) => m.lastDone && m.lastDone >= addDays(today, -1) ? m.streak || 0 : 0;
export const lineFor = (m, chosen) => unlockedLines(liveStreak(m)).includes(chosen) ? chosen : "central";
const COLOURS = { central: "#DC241F", jubilee: "#A0A5A9", piccadilly: "#0019A8", bakerloo: "#B26300", "hammersmith-city": "#F4A9BE", elizabeth: "#6950A1" };
export const routeId = id => ROUTES[id] ? id : "central";
export const route = id => ({ id: routeId(id), stops: ROUTES[routeId(id)], colour: COLOURS[routeId(id)], hollow: routeId(id) === "elizabeth" });
// The scene at each stop. Lower case = above ground, capital = in a tunnel.
// c country, s suburb, t high street, o new towers, e East End, y the City, w West End.
const SCENES = {
  central: "ccsssssstt" + "oEEYYYYWWW",
  jubilee: "ssssostttt" + "tTTWWWWWYY",
  piccadilly: "csSsTTTTTT" + "TTWWWWWWWW",
  bakerloo: "ssssostttt" + "TTTWWWWWWW",
  elizabeth: "ccsssssstt" + "ttoEYYWWWt",
  "hammersmith-city": "tteotttt" + "WWWWWWYYYYEE",
};
const AREA = { c: "country", s: "suburb", t: "high", o: "towers", e: "east", y: "city", w: "west" };
const AREA_ALT = { country: "a country station and a church", suburb: "1930s semis with the city far off", high: "a Victorian high street",
  towers: "new tower blocks, cranes and a stadium", east: "a pub and a street market", city: "St Paul's and glass towers", west: "a theatre and shops" };
export const sceneFor = (t, id) => {
  const s = SCENES[routeId(id)], i = stopFor(t, ROUTES[routeId(id)]), c = s[Math.min(i, s.length - 1)], // stop 21 keeps the last scene; the end screen has its own gold one
    area = AREA[c.toLowerCase()], under = c !== c.toLowerCase();
  return { area, under, img: `assets/img/px/${area}${under ? "-under" : ""}.png`, alt: `Your train ${under ? "in a tunnel under" : "passing"} ${AREA_ALT[area]}` };
};
// Points to journey: [points, stop index]. Bent so that ordinary scores travel a long way:
// 200 reaches stop 11 (Stratford on the Central), 300 is central London (Liverpool Street),
// 525 (75%) is the end of the ride in (Oxford Circus). Only a perfect 700 reaches the far end of the line.
const CURVE = [[0, 0], [100, 6], [200, 10], [300, 13], [525, 19], [700, 20]];
export const CENTRAL = 300, ARRIVED = 525, PERFECT = 700;
const pointsAt = i => { // points needed to reach stop i
  const k = CURVE.findIndex(([, s]) => s >= i), [p1, s1] = CURVE[k], [p0, s0] = CURVE[k - 1] || CURVE[0];
  return s1 === s0 ? p1 : Math.ceil(p0 + (i - s0) * (p1 - p0) / (s1 - s0));
};
export const stopFor = (t, stops = ROUTES.central) => { let i = 0; while (i < stops.length - 1 && t >= pointsAt(i + 1)) i++; return i; };
// Part-way progress: how far towards the next stop (0 to 1), its name, and the points still needed. Null at the end of the line.
export const nextStop = (t, id) => {
  const s = ROUTES[routeId(id)], i = stopFor(t, s), at = pointsAt;
  return i >= s.length - 1 ? null : { name: s[i + 1], pts: at(i + 1) - t, frac: (t - at(i)) / (at(i + 1) - at(i)) };
};
export const destination = (t, id) => { const s = ROUTES[routeId(id)]; return s[stopFor(t, s)]; };
export const stopLabel = (t, id) => { const s = ROUTES[routeId(id)]; return `stop ${stopFor(t, s) + 1} of ${s.length}`; };

export const ukDate = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(d);
export const dayNumber = date => Math.round((Date.parse(date) - Date.parse(LAUNCH)) / 864e5) + 1;
export const addDays = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);
const zoneText = z => z === "out" ? "outside the zones" : `zone ${z}`;

export default {
  async mount(root, { data, store, mode }) {
    const { lineById, sortLines, stations, byId, lookup, fullName, nearest } = data;
    const [res, facts] = await Promise.all([fetch("data/daily.json"),
      fetch("data/stops.json").then(r => r.json()).catch(() => ({}))]); // a missing fact never stops the game
    const schedule = (await res.json()).days;
    const real = ukDate();
    const asked = new URLSearchParams(location.search).get("date");
    // Archive: any past Commute. No peeking at future days.
    const today = asked && asked >= LAUNCH && asked <= real ? asked : real;
    const isArchive = today !== real;
    const qs = schedule[today];
    const num = dayNumber(today);
    const label = `Commute #${num}`;
    if (!qs) { root.innerHTML = `<section class="panel start"><h2>No Commute for ${esc(today)}.</h2></section>`; return; }

    document.body.classList.add("px"); document.body.classList.remove("page"); // the game draws its own scenes
    const saved = () => store.getMode(mode.id);
    const day = () => (saved().days ||= {})[today] ||= { answers: [], qStart: null, done: false };
    const save = fn => store.updateMode(mode.id, m => fn(m));
    const $ = id => root.querySelector("#" + id);
    let timer;
    const R = () => route(day().route || lineFor(saved(), getSetting("route")));

    // ---------- question logic ----------
    const busiestFirst = list => list.sort((a, b) => (b.entries2025 ?? 0) - (a.entries2025 ?? 0));
    function validFor(q) {
      const L = q.lines;
      let out;
      if (q.type === "line") out = stations.filter(s => s.lines.includes(L[0]));
      else if (q.type === "either") out = stations.filter(s => L.some(l => s.lines.includes(l)));
      else if (q.type === "zone") out = stations.filter(s => s.zone.split("/").includes(q.zone));
      else {
        const has = s => L.every(l => s.lines.includes(l));
        out = q.type === "cross" && q.match === "atleast" ? stations.filter(has)
          : stations.filter(s => has(s) && s.lines.length === L.length);
      }
      return busiestFirst(out);
    }
    // Hard mode. Stations already named for this line in Q1–4 of earlier Commutes this month.
    const isHard = () => !isArchive && !!day().hard;
    const rules = () => MODES[isHard() ? "hard" : "easy"];
    function punchedFor(q) {
      if (q.type !== "line" || !isHard()) return [];
      const ids = new Set();
      for (const [date, d] of Object.entries(saved().days || {})) {
        if (date.slice(0, 7) !== today.slice(0, 7) || date >= today || d.archive || d.hard === undefined) continue; // hard is unset on games from before hard mode existed
        (d.answers || []).slice(0, 4).forEach((a, i) => { if (a.ok && schedule[date]?.[i]?.lines[0] === q.lines[0]) ids.add(a.station); });
      }
      return [...ids].map(id => byId[id]).filter(Boolean);
    }
    // What this player can still use, busiest first. Everything (scores, hints, end screen) ranks against this.
    function openFor(q) {
      const all = validFor(q), used = punchedFor(q);
      const left = all.filter(s => !used.includes(s));
      return left.length ? left : all;
    }
    function score(q, st) {
      if (q.type === "unique") return { v: BONUS, pts: 100, p: 1 };
      const valid = openFor(q), n = valid.length;
      const i = valid.findIndex(s => s.id === st.id);
      const p = n > 1 ? i / (n - 1) : 1;
      if ((st.limited || []).some(l => q.lines.includes(l)) || i === n - 1) return { v: V.beck, pts: 100, p: 1 };
      const pts = bracketFor(p) * 10;
      return { v: verdictFor(pts), pts, p };
    }
    const hintTarget = q => { const v = openFor(q); return v[Math.floor((v.length - 1) / 2)]; };
    const hintText = (q, id) => {
      const s = hintTarget(q), who = q.type === "unique" ? "The station" : "One station that counts";
      return id === "zone" ? `${who} is in ${zoneText(s.zone)}.` : `${who} starts with “${s.name[0]}”.`;
    };
    const lineTitle = l => /line$/i.test(l.name) || l.id === "dlr" ? l.name : `${l.name} line`;
    const prompt = q => q.type === "line" ? `Name ${/^[AEIOU]/.test(lineTitle(lineById[q.lines[0]])) ? "an" : "a"} ${lineTitle(lineById[q.lines[0]])} station`
      : q.type === "either" ? "Name a station on either line"
      : q.type === "zone" ? `Name any station in Zone ${q.zone}`
      : q.type === "cross" ? "Name a station where these lines meet"
      : "Name the one station with exactly these lines";
    const tag = q => q.type === "line" || q.type === "zone" ? ""
      : q.type === "either" ? `<span class="dtag only">These lines never meet</span>` : (q.type === "cross" && q.match === "atleast")
      ? `<span class="dtag more">These lines and maybe more</span>` : `<span class="dtag only">These lines only</span>`;
    const timeLeft = d => rules().seconds - (Date.now() - d.qStart) / 1000 - (d.penalty || 0);

    // Phones keep tabs open for days. Coming back after midnight loads the new Commute, unless a game is part-way through.
    if (!asked) document.addEventListener("visibilitychange", () => {
      const d = day();
      if (!document.hidden && ukDate() !== real && (d.done || (!d.answers.length && !d.qStart))) location.reload();
    });

    // ---------- screens ----------
    function render() {
      clearInterval(timer);
      const d = day();
      if (d.done) return showEnd();
      if (!d.answers.length && !d.qStart) return showStart();
      showQuestion();
    }

    function journeyStrip(total, animateFrom) {
      const { stops, colour, hollow } = R(), n = stops.length;
      const at = stopFor(total, stops);
      const x = i => 16 + i * (668 / (n - 1));
      const pc = i => (x(i) / 700 * 100).toFixed(2) + "%";
      const track = `<line x1="16" y1="30" x2="684" y2="30" stroke="${colour}" stroke-width="${hollow ? 7 : 5}"/>` + (hollow ? `<line x1="16" y1="30" x2="684" y2="30" stroke="#fff" stroke-width="2.5"/>` : "");
      // Stops are HTML dots, not SVG circles: the SVG stretches to fit the width, which turned circles into ovals on phones.
      const dots = stops.map((s, i) => `<i class="jstop${i >= n - 2 ? " jend" : ""}" style="left:${pc(i)};background:${i <= at ? colour : "#fff"};border-color:${colour}"></i>`).join("");
      const from = animateFrom == null ? at : stopFor(animateFrom, stops);
      return `<div class="journey" aria-label="Your train is at ${esc(stops[at])}">
        <div class="jtrack"><svg viewBox="0 0 700 40" preserveAspectRatio="none">${track}</svg>${dots}
        <img class="train" src="assets/img/px/train.png" alt="" width="195" height="31" style="--from:${pc(from)};--to:${pc(at)};--kf:${from / (n - 1)};--kt:${at / (n - 1)}"></div>
        <div class="jlabels"><span>${esc(stops[0])}</span><b>${esc(stops[at])}</b><span>${esc(stops[n - 1])}</span></div></div>`;
    }
    // The picture at the top: where your train has got to. arrive = the end-screen version.
    function scene(t, { from = null, arrive = false, typing = false } = {}) {
      const sc = sceneFor(t, R().id), gold = arrive && t >= PERFECT, big = arrive && (gold || (["city", "west"].includes(sc.area) && sc.under));
      const i = stopFor(t, R().stops), next = nextStop(t, R().id);
      // The train sits part-way across the picture according to how close the next stop is.
      const x = arrive ? 0 : -45 + 50 * (next ? next.frac : 1);
      const before = from == null ? null : nextStop(from, R().id);
      const move = arrive || (from != null && stopFor(from, R().stops) !== i) ? "ride" : from == null ? "" : from === t ? "held" : "creep";
      const now = t >= ARRIVED ? `You made it: <b>${esc(R().stops[i])}</b>` : next?.frac ? `Next: <b>${esc(next.name)}</b> in ${next.pts} pts` : `${i ? "Now at" : "Leaving"} <b>${esc(R().stops[i])}</b>`;
      return `<div class="scene${big ? " arrive" : sc.under ? " under" : ""}${typing ? " typing" : ""}"><div class="pan">
        <picture><source media="(min-width: 700px)" srcset="${(big ? `assets/img/px/arrive${gold ? "-gold" : ""}.png` : sc.img).replace("/px/", "/px/wide/")}"><img class="view" src="${big ? `assets/img/px/arrive${gold ? "-gold" : ""}.png` : sc.img}" alt="${esc(gold ? "Fireworks over a golden London skyline as your train arrives" : big ? "Your train at a tiled platform under the London skyline" : sc.alt)}" width="195" height="${big ? 190 : 152}"></picture>
        <picture class="ptrain ${move}" style="--x:${x.toFixed(1)}%;--from:${(before ? -45 + 50 * before.frac : -45).toFixed(1)}%"><source media="(min-width: 700px)" srcset="assets/img/px/wide/train.png"><img src="assets/img/px/train.png" alt="" width="195" height="31"></picture></div>
        ${arrive ? "" : `<p class="now">${now}</p>`}</div>`;
    }
    const speaker = () => `<button type="button" class="spk" id="spk" aria-pressed="${!!getSetting("sound")}" aria-label="Sound"><svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="M1 6h3v4H1zM4 5h2v6H4zM6 3h2v10H6z"/>${getSetting("sound") ? '<path d="M10 6h1v4h-1zM12 4h1v8h-1z"/>' : '<path d="M10 6h1v1h-1zM11 7h1v2h-1zM12 6h1v1h-1zM10 9h1v1h-1zM12 9h1v1h-1z"/>'}</svg></button>`;
    // One listener covers every screen, because each screen redraws the button.
    root.addEventListener("click", e => {
      const b = e.target.closest("#spk"); if (!b) return;
      setSetting("sound", !getSetting("sound")); b.outerHTML = speaker(); $("spk").focus({ preventScroll: true }); play("commuter");
    });
    const total = () => day().answers.reduce((s, a) => s + a.pts, 0);

    function showStart() {
      const m = saved(), stops = R().stops, live = !isArchive && m.streak && m.lastDone >= addDays(today, -1);
      const newYear = !isArchive && today.endsWith("-01-01"); // New Year's Day only: night sky and fireworks
      root.innerHTML = `<section class="hero${newYear ? " newyear" : ""}">
        <div class="hero-top">
          <h2 class="logo">Change <br>Here For…</h2>
          <p class="pitch">7 questions a day. <br>The quieter the station, <br>the further you ride.</p>
          <button class="primary big" id="go">Catch the train</button>
          ${isArchive ? `<p class="chipnote">Archive game: easy mode, no streak.</p>`
            : `<div class="modes" role="group" aria-label="Mode">${Object.entries(MODES).map(([k, x]) => `<button type="button" data-mode="${k}">${x.name}</button>`).join("")}</div><p class="chipnote" id="modenote"></p>`}
        </div>
        <div class="hero-spk">${speaker()}</div>
        <div class="hero-soil"><b>${label}</b><span>${live ? `${m.streak}-day streak` : newYear ? `Happy New Year ${today.slice(0, 4)}` : "The daily London station quiz"}</span></div>
      </section>
      <section class="panel start">
        <h2>How it works</h2>
        <p style="margin:0">Your train runs from ${esc(stops[0])} towards ${esc(stops.at(-2))}. <a href="settings.html">Change line</a></p>
        <ul class="howlist"><li><b>1–4</b> Name a station on the line</li>${qs[5].type === "cross" ? "<li><b>5–6</b> Name a station where the lines meet</li>" : "<li><b>5</b> Name a station where the lines meet</li><li><b>6</b> Two lines that never meet, or a whole zone</li>"}<li><b>7</b> Bonus: the one station with exactly these lines. One guess.</li></ul>
        <p class="quiet" style="margin:0">Any right answer moves your train. Get it wrong and you can try again.</p>
        ${getSetting("route") && getSetting("route") !== "central" && lineFor(m, getSetting("route")) === "central" ? `<p class="quiet" style="margin:0">Your streak ended, so you're back on the Central line. Build it up again to unlock the others.</p>` : ""}
      </section>`;
      const drawMode = () => {
        root.querySelectorAll("[data-mode]").forEach(b => { const on = b.dataset.mode === getSetting("mode"); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
        if ($("modenote")) $("modenote").textContent = MODES[getSetting("mode")].note;
      };
      drawMode();
      root.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { setSetting("mode", b.dataset.mode); drawMode(); });
      $("go").onclick = () => { play("depart"); save(() => { Object.assign(day(), { qStart: Date.now(), penalty: 0, guesses: [], hints: [], hard: !isArchive && getSetting("mode") === "hard", route: lineFor(saved(), getSetting("route")) }); }); scrollTo(0, 0); render(); };
      $("go").focus({ preventScroll: true });
    }

    function showQuestion() {
      const d = day(), qi = d.answers.length, q = qs[qi];
      if (!d.qStart) save(() => Object.assign(d, { qStart: Date.now(), penalty: 0, guesses: [], hints: [] }));
      const lines = sortLines(q.lines).map(id => lineById[id]);
      const hintBtns = HINTS.filter(h => !(q.type === "zone" && h.id === "zone")).map(h => `<button type="button" data-hint="${h.id}" ${(d.hints || []).includes(h.id) ? "disabled" : ""}>${h.label}${rules().hintsCost ? ` <span class="cost">−${h.cost}s</span>` : ""}</button>`).join("");
      root.innerHTML = `
        <div class="dhead"><span>Question <b>${qi + 1}</b> of 7</span><span><b id="tot">${total()}</b> pts</span>${speaker()}</div>
        ${scene(total(), { typing: true })}
        <section class="panel dq">
          <div class="tbar"><i id="tbar"></i></div>
          <div class="qcols"><div>
          <p class="dprompt">${prompt(q)}</p>${tag(q)}
          <div class="lbars">${q.type === "zone" ? `<p class="zoneband">Zone ${q.zone}<small>Any line. Stations on the edge of the zone count.</small></p>` : ""}${lines.map(l => `<div><i class="${isHollow(l) ? "hollow" : ""}" style="--c:${l.colour}"></i>${lines.length > 1 ? `<span>${esc(l.name)}</span>` : ""}</div>`).join("")}</div>
          </div><div>
          <form class="guess" id="form" autocomplete="off">
            <input type="text" id="guess" ${ANSWER_BOX} placeholder="Type a station" aria-label="Your answer">
            <button class="primary" type="submit">Go</button>
          </form>
          <div class="fb" id="fb" aria-live="polite"></div>
          <div class="hintrow"><span class="quiet">${rules().hintsCost ? "Hints" : "Free hints"}</span>${hintBtns}</div>
          <p class="hinttext" id="hinttext">${(d.hints || []).map(h => esc(hintText(q, h))).join(" ")}</p>
          <p class="tried" id="tried">${triedList(d)}</p>
          ${tickets(q)}
          </div></div>
        </section>`;
      $("form").onsubmit = e => { e.preventDefault(); guess($("guess").value); };
      root.querySelectorAll("[data-hint]").forEach(b => b.onclick = () => useHint(b.dataset.hint));
      $("guess").focus({ preventScroll: true });
      let beep = 5;
      const tick = () => {
        const left = timeLeft(d);
        if (left > 0 && left <= beep) { play("tick"); beep = Math.ceil(left) - 1; } // last five seconds
        $("tbar").style.width = Math.max(0, left / rules().seconds * 100) + "%";
        $("tbar").classList.toggle("low", left < 8);
        if (left <= 0) answer(null);
      };
      tick(); timer = setInterval(tick, 100);
    }

    function tickets(q) {
      if (q.type !== "line" || !isHard()) return "";
      const used = punchedFor(q);
      if (!used.length) return "";
      return `<div class="tickets"><h3><img src="assets/img/px/mouse.png" alt="" width="20" height="20">Tickets already punched</h3>
        <ul>${used.map(s => `<li>${esc(fullName(s))}</li>`).join("")}</ul>
        <p>You've used these on this line this month. The quietest one you have left is worth 100.</p></div>`;
    }

    const triedList = d => (d.guesses || []).length
      ? "Not these: " + d.guesses.map(id => `<s>${esc(fullName(byId[id]))}</s>`).join(", ") : "";

    function useHint(id) {
      const d = day(), q = qs[d.answers.length], cost = rules().hintsCost ? HINTS.find(x => x.id === id).cost : 0;
      if ((d.hints || []).includes(id)) return;
      save(() => { d.hints = [...(d.hints || []), id]; d.penalty = (d.penalty || 0) + cost; });
      root.querySelector(`[data-hint="${id}"]`).disabled = true;
      $("hinttext").textContent = d.hints.map(x => hintText(q, x)).join(" ");
      flashCost(cost);
    }

    function flashCost(s) {
      if (!s) return;
      const bar = root.querySelector(".tbar");
      bar.classList.remove("hit"); void bar.offsetWidth; bar.classList.add("hit");
      bar.dataset.cost = `−${s}s`;
    }

    function guess(text) {
      const g = norm(text);
      if (!g) return;
      const matches = lookup[g];
      const shake = () => { const i = $("guess"); i.classList.remove("shake"); void i.offsetWidth; i.classList.add("shake"); i.select(); };
      if (!matches) {
        const near = nearest(text);
        $("fb").className = `fb ${near ? "ask" : "bad"}`;
        $("fb").textContent = near ? `Did you mean ${near}? Press Go again.` : "That's not a station on the map. No time lost, check the spelling.";
        shake();
        if (near) $("guess").value = near;
        return;
      }
      const d = day(), q = qs[d.answers.length];
      const valid = new Set(openFor(q).map(s => s.id));
      const hit = matches.find(s => valid.has(s.id));
      if (hit) return answer(hit);
      const used = punchedFor(q).find(s => matches.includes(s));
      if (used) {
        $("fb").className = "fb bad"; $("fb").textContent = `${fullName(used)} is already punched. No time lost, try another.`;
        return shake();
      }
      const st = matches[0], { wrong } = rules();
      if (q.type === "unique") { save(() => { d.guesses = [...(d.guesses || []), st.id]; }); return answer(null, "wrong"); }
      if ((d.guesses || []).includes(st.id)) {
        $("fb").className = "fb bad"; $("fb").textContent = `You've already tried ${fullName(st)}.`;
        return shake();
      }
      save(() => { d.guesses = [...(d.guesses || []), st.id]; d.penalty = (d.penalty || 0) + wrong; });
      $("fb").className = "fb bad"; $("fb").textContent = `${fullName(st)} doesn't count. ${wrong ? `−${wrong}s, try` : "Try"} again.`;
      $("tried").innerHTML = triedList(d);
      $("guess").value = "";
      flashCost(wrong);
      shake();
      feel("wrong");
    }

    function answer(st, why = st ? "" : "time") {
      clearInterval(timer);
      const d = day(), qi = d.answers.length, q = qs[qi];
      const { v, p, pts } = st ? score(q, st) : { v: MISS, pts: 0, p: null };
      const before = total();
      save(() => {
        d.answers.push({ station: st?.id ?? null, ok: !!st, verdict: v.id, pts, p, guesses: d.guesses || [], hints: d.hints || [] });
        Object.assign(d, { qStart: null, penalty: 0, guesses: [], hints: [] });
      });
      const msg = st ? `${esc(fullName(st))}. ${v.line}` : why === "wrong" ? "Not that one. The answer's on the end screen." : "Out of time.";
      root.querySelector(".dq").innerHTML = `
        <div class="stamp v-${v.id}">${badge(v, "big")}<b>${v.name}</b>${pts ? `<em>+${pts}</em>` : ""}</div>
        <p class="dverdict">${msg}</p>
        <p class="moved">${moveNote(before, total())}</p>
        <div class="row"><button class="primary big" id="next">${qi === 6 ? "See where you got to" : "Next question"}</button></div>`;
      root.querySelector(".scene").outerHTML = scene(total(), { from: before });
      scrollTo(0, 0);
      countUp($("tot"), before, total());
      feel(v.id);
      if (stopFor(total(), R().stops) > stopFor(before, R().stops)) play("ride");
      $("next").onclick = () => {
        if (qi === 6) { finishDay(); feel(total() >= PERFECT ? "perfect" : day().gained?.lines.length ? "complete" : "arrive"); } else save(() => Object.assign(day(), { qStart: Date.now(), penalty: 0, guesses: [], hints: [] }));
        render();
      };
      $("next").focus({ preventScroll: true });
    }

    // Says what the train just did, so a low score never looks like nothing happened.
    function moveNote(before, now) {
      const stops = R().stops, a = stopFor(before, stops), b = stopFor(now, stops), next = nextStop(now, R().id);
      if (!next) return `<b>A perfect score.</b> All the way to ${esc(stops[b])}!`;
      if (now >= ARRIVED) return before < ARRIVED ? `<b>You made it to ${esc(stops[b])}!</b> Everything from here is a bonus.` : `You've made it to ${esc(stops[b])}. This is all bonus.`;
      const need = `<b>${next.pts} more point${next.pts === 1 ? "" : "s"}</b> to ${esc(next.name)}.`;
      if (now === before) return `Held at a red signal. ${need}`;
      if (b === a) return `Your train crept forward. ${need}`;
      if (before < CENTRAL && now >= CENTRAL) return `<b>You're in central London!</b> Now at ${esc(stops[b])}. ${need}`;
      return `${b - a} stop${b - a > 1 ? "s" : ""} further, to <b>${esc(stops[b])}</b>. ${need}`;
    }

    function countUp(el, from, to) {
      if (!el || from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) { if (el) el.textContent = to; return; }
      const t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 600); el.textContent = Math.round(from + (to - from) * k); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    // "You beat X% of players today". Works on everyone's anonymous results for the day, easy and hard together.
    // Needs 5 other players, or one person would swing it wildly. Never says you came last.
    const OTHERS = 5;
    let sending = Promise.resolve();
    const compares = () => !isArchive && (location.hostname === "localhost" || /(^|\.)changeherefor\.com$/.test(location.hostname));
    async function showBeat(t) {
      const el = $("beat"); if (!el || !compares()) return;
      try {
        await sending; // so your own result is in the count
        const res = await fetch(`/api/rank?day=${today}&total=${t}`);
        if (!res.ok) return;
        const { plays, below, avg } = await res.json(), others = plays - 1;
        if (!el.isConnected || others < 1) return;
        const pct = others >= OTHERS ? Math.floor(below / others * 100) : 0;
        el.innerHTML = pct >= 100 ? `<b>Top score so far!</b> You beat all ${others} other players today.`
          : pct ? `<b>You beat ${pct}% of players today</b> ${others} others have finished so far. Average score: ${avg}.`
          : others >= OTHERS ? `<b>${plays} players today</b> The average score so far is ${avg}.`
          : `<b>You're one of the first today</b> Come back later to see how your score compares.`;
        el.hidden = false;
      } catch { /* offline: the end screen works without it */ }
    }

    function finishDay() {
      save(m => {
        const d = m.days[today]; d.done = true; d.finished = new Date().toISOString();
        d.total = d.answers.reduce((s, a) => s + a.pts, 0);
        d.gained = gained(m, today, data); // what this game added to the station collection
        if (isArchive) { d.archive = true; return; }
        // Anonymous result for the daily stats: the day, score and stations named. Nothing about the player.
        // Only the live site sends results, so test copies don't muddy the real stats.
        if (!d.sent && /(^|\.)changeherefor\.com$/.test(location.hostname)) {
          d.sent = true;
          sending = fetch("/api/result", { method: "POST", headers: { "content-type": "application/json" }, keepalive: true,
            body: JSON.stringify({ day: today, total: d.total, answers: d.answers.map(a => a.station), verdicts: d.answers.map(a => a.verdict), mode: d.hard ? "hard" : "easy" }) })
            .catch(() => {});
        }
        if (m.lastDone !== today) {
          m.streak = m.lastDone === addDays(today, -1) ? (m.streak || 0) + 1 : 1;
          m.bestStreak = Math.max(m.bestStreak || 0, m.streak);
          m.lastDone = today; m.runs = (m.runs || 0) + 1;
          if (m.best == null || d.total > m.best) m.best = d.total;
        }
      });
    }

    function shareText() {
      const d = day(), t = total();
      const marks = d.answers.map(a => verdict(a.verdict).emoji).join("");
      return `Change Here For… ${label}${d.hard ? " · Hard mode" : " · Easy mode"}\n${marks}\n${rankFor(t)} · ${t} pts\n${t >= PERFECT ? `🏆 PERFECT. All the way to ${destination(t, R().id)}` : `Reached ${destination(t, R().id)} (${stopLabel(t, R().id)})`} on the ${fullLine(R().id)}\nchangeherefor.com`;
    }

    // ---------- the commute log: one column per question, quieter answers sit lower ----------
    function commuteLog(answers) {
      // Five equal bands, Tourist at the top to Harry Beck at the bottom. Within a band, quieter sits lower.
      const W = 700, G = 170, top = 34, BH = 62, H = top + BH * 5 + 44;
      const cuts = [0, .1, .3, .7, 1];
      const names = VERDICTS.map(v => v.name);
      const colX = i => G + 26 + i * ((W - G - 46) / 6);
      const y = (p, v) => {
        const b = v === "bonus" ? 4 : Math.max(0, VERDICTS.findIndex(x => x.id === v));
        const f = b === 4 ? .5 : Math.max(0, Math.min(1, (p - cuts[b]) / (cuts[b + 1] - cuts[b])));
        return top + BH * b + 14 + f * (BH - 28);
      };
      let out = names.map((n, i) => `<rect x="0" y="${top + BH * i}" width="${W}" height="${BH}" fill="var(--band${i % 2 + 1})"/>
        <text x="12" y="${top + BH * i + BH / 2 + 7}" class="lb">${n}</text>`).join("");
      out += `<line x1="0" x2="${W}" y1="${top}" y2="${top}" stroke="var(--ink)" stroke-width="3"/>`;
      answers.forEach((a, i) => {
        const q = qs[i], x = colX(i), cols = sortLines(q.lines).map(id => lineById[id]);
        const yy = a.ok ? y(a.p ?? 1, a.verdict) : top;
        if (!cols.length) out += `<line x1="${x}" x2="${x}" y1="${top - 22}" y2="${yy}" stroke="#9AA3AC" stroke-width="10" stroke-dasharray="8 5"/>`;
        const wide = cols.length > 1, off = (cols.length - 1) * 4.5;
        cols.forEach((l, k) => {
          const lx = x - off + k * 9;
          out += `<line x1="${lx}" x2="${lx}" y1="${top - 22}" y2="${yy}" stroke="${l.colour}" stroke-width="${wide ? 7 : 10}"/>`;
          if (l.type !== "underground") out += `<line x1="${lx}" x2="${lx}" y1="${top - 22}" y2="${yy}" stroke="#fff" stroke-width="${wide ? 2.5 : 3.5}"/>`;
        });
        out += a.ok
          ? `<circle cx="${x}" cy="${yy}" r="${a.verdict === "beck" || a.verdict === "bonus" ? 15 : 12}" fill="#fff" stroke="#15181D" stroke-width="5"/>${a.verdict === "beck" ? `<text x="${x}" y="${yy + 7}" text-anchor="middle" class="star">★</text>` : ""}`
          : `<text x="${x}" y="${top + 34}" text-anchor="middle" class="miss">✕</text>`;
        out += `<text x="${x}" y="${H - 12}" text-anchor="middle" class="qn">${i + 1}</text>`;
      });
      return `<svg class="clog" viewBox="0 0 ${W} ${H}" role="img" aria-label="Commute log: how rare each answer was">${out}</svg>`;
    }

    function unlockNote(m) {
      if (isArchive || m.lastDone !== today) return "";
      const s = m.streak || 1, n = UNLOCK_ORDER.length;
      if (s >= 2 && s <= n) return `<p class="unlock"><b>${s}-day streak: the ${esc(fullLine(UNLOCK_ORDER[s - 1]))} is unlocked.</b> ${s === n ? "That's every line." : `Come back tomorrow for the ${esc(fullLine(UNLOCK_ORDER[s]))}.`} <a href="settings.html">Choose your line</a></p>`;
      if (s === 1) return `<p class="unlock">Play again tomorrow to unlock the ${esc(fullLine(UNLOCK_ORDER[1]))}. A new line unlocks every day you keep your streak.</p>`;
      return "";
    }

    // One line of history about the stop you reached (data/stops.json). Two stations are called Edgware Road.
    const fact = name => { const f = facts[`${R().id}:${name}`] || facts[name]; return f ? `<p class="fact"><b>${esc(name)}</b> ${esc(f)}</p>` : ""; };

    // The end screen leads with the player's best answer. Q7 only counts if nothing else did.
    function bestFind(answers) {
      const ok = answers.map((a, i) => ({ ...a, i })).filter(a => a.ok && a.station);
      const best = (ok.some(a => a.i < 6) ? ok.filter(a => a.i < 6) : ok)
        .sort((a, b) => b.pts - a.pts || (byId[a.station].entries2025 ?? 0) - (byId[b.station].entries2025 ?? 0))[0];
      return best ? `<p class="find">${badge(verdict(best.verdict))}<span>Your best find<b>${esc(fullName(byId[best.station]))}</b></span><em>+${best.pts}</em></p>` : "";
    }

    // What today added to the station collection. Games finished before the collection existed say nothing.
    function collected(d, m) {
      if (!d.gained) return "";
      const { stations: ids, lines } = d.gained, n = ids.length;
      const gold = lines.map(l => `<div class="linedone" style="--c:${lineById[l].colour}"><img src="assets/img/px/mouse-crown.png" alt="" width="24" height="28"><p><b>${esc(lineTitle(lineById[l]))} complete!</b>You've found every station on it.</p></div>`).join("");
      return `${gold}<a class="panel nudge got" href="logbook.html#collection"><span><b>${n ? `${n} new station${n === 1 ? "" : "s"} for your collection` : "No new stations today"}</b>
        ${n ? `${ids.map(id => esc(fullName(byId[id]))).join(", ")}. ` : ""}You've found ${foundIn(m, byId).size} of ${stations.length}.</span><span aria-hidden="true">→</span></a>`;
    }

    // Easy-mode players get offered hard mode at a 3-day streak, then once a week.
    function hardOffer(d, m) {
      const s = m.streak || 0;
      if (isArchive || d.hard || getSetting("mode") === "hard" || m.lastDone !== today || !(s === 3 || (s && s % 7 === 0))) return "";
      return `<div class="unlock"><b>${s} days in a row. Ready for hard mode?</b> 30 seconds each, mistakes cost time, and stations can only be used once a month. <button type="button" id="tryhard">Turn on hard mode</button></div>`;
    }

    // Link to Line Practice. If today had an Overground line, point at that line,
    // preferring one the player scored nothing on.
    const OVERGROUND = ["liberty", "lioness", "mildmay", "suffragette", "weaver", "windrush"];
    function routeNudge(answers) {
      const og = qs.map((q, i) => ({ i, ids: q.lines.filter(id => OVERGROUND.includes(id)) })).filter(x => x.ids.length);
      const pick = (og.find(x => !answers[x.i]?.pts) || og[0])?.ids[0];
      const l = pick && lineById[pick];
      const href = "play.html?mode=line-practice" + (l ? `&line=${pick}` : "");
      const text = l ? `Today had the <b>${esc(l.name)}</b>. Can you name every station on it?` : "Can you name every station on a line? Try Line Practice.";
      return `<a class="panel nudge" href="${href}"><span class="sw hollow" style="--c:${l ? l.colour : "#9AA3AC"}"></span><span>${text}</span><span aria-hidden="true">→</span></a>`;
    }

    function showEnd() {
      const d = day(), t = total(), m = saved();
      const dest = destination(t, R().id);
      const rows = d.answers.map((a, i) => {
        const q = qs[i], v = verdict(a.verdict), st = a.station && byId[a.station];
        const valid = openFor(q), gone = punchedFor(q).length;
        const chips = sortLines(q.lines).map(id => `<span class="sw${lineById[id].type !== "underground" ? " hollow" : ""}" style="--c:${lineById[id].colour};background:${lineById[id].colour}"></span>`).join("");
        const tried = (a.guesses || []).map(id => `<s>${esc(fullName(byId[id]))}</s>`).join(" ");
        const reveal = q.type === "unique"
          ? `The answer: <b>${esc(fullName(valid[0]))}</b>`
          : `${valid.length} stations ${gone ? `left to you (${gone} already punched)` : "counted"}. The busiest was <b>${esc(fullName(valid[0]))}</b>.`;
        return `<li><details><summary>
            <span class="qi">${i + 1}</span>
            <span class="qa"><span class="qp">${chips} ${prompt(q)}</span>
              <b>${st ? esc(fullName(st)) : "—"}</b>${tried ? `<span class="qt">${tried}</span>` : ""}</span>
            <span class="qv v-${v.id}">${badge(v)}<span>${v.name}</span><em>${a.pts ? `+${a.pts}` : "0"}</em></span>
          </summary><p class="quiet">${reveal}${a.hints?.length ? ` You used ${a.hints.length} hint${a.hints.length > 1 ? "s" : ""}.` : ""}</p></details></li>`;
      }).join("");
      const key = VERDICTS.slice().reverse().map(v => `<li>${badge(v)}<b>${v.name}</b><em>${v.from === v.to ? v.to : `${v.from}–${v.to}`}</em></li>`).join("");
      root.innerHTML = `
        <div class="dhead"><span>${esc(label)}</span><span><b>${t}</b> pts</span>${speaker()}</div>
        ${scene(t, { arrive: true })}
        <div class="ecols"><div>
        <p class="beat" id="beat" role="status" hidden></p>
        ${bestFind(d.answers)}
        <section class="board${t >= PERFECT ? " perfect" : ""}" aria-label="Departure board">
          <p class="b1"><span>${t >= PERFECT ? "Perfect! All the way to" : t >= ARRIVED ? "You made it to" : t >= CENTRAL ? "Central London! You reached" : "Your train reached"}</span>${d.hard ? `<span class="hardtag">Hard mode</span>` : ""}</p>
          <p class="b2">${esc(dest)}</p>
          <p class="b3">${esc(rankFor(t))} · ${t} pts · ${stopLabel(t, R().id)}</p>
          ${fact(dest)}
        </section>
        <ol class="tiles" aria-label="Points for each question">${d.answers.map(a => `<li class="t-${a.verdict}">${a.pts}</li>`).join("")}</ol>
        <div class="endbtns">
          <button class="primary" id="share">Share your ride</button>
          <button id="copy">Copy result</button>
        </div>
        <p class="fb" id="sharefb" aria-live="polite"></p>
        ${collected(d, m)}
        <details class="panel beck"><summary>${badge(V.beck)}<b>Who was Harry Beck?</b></summary>${BECK}</details>
        ${unlockNote(m)}${hardOffer(d, m)}
        ${journeyStrip(t)}
        <h2 class="section-title">Commute log <span class="quiet">quieter = lower</span></h2>
        <div class="panel">${commuteLog(d.answers)}</div>
        <aside class="tip"><img src="assets/img/px/mouse.png" alt="" width="20" height="20"><div><b>Help fund my travel card</b><p>I make this game for free, but I still have to pay for the train.</p><a class="btn primary" href="https://ko-fi.com/changeherefor" target="_blank" rel="noopener">Buy me a train ticket</a></div></aside>
        </div><div>
        <h2 class="section-title">Your answers <span class="quiet">tap one for more</span></h2>
        <ol class="catch">${rows}</ol>
        <p class="quiet">${isArchive ? "Archive game: doesn't count towards your streak." : `Streak: ${m.streak || 1} · Best streak: ${m.bestStreak || 1} · Next Commute at midnight`}</p>
        <div class="endbtns three"><a class="btn" href="archive.html">Archive</a><a class="btn" href="logbook.html">Logbook</a><a class="btn" href="play.html?mode=which-station">Practice</a></div>
        ${routeNudge(d.answers)}
        <a class="btn fblink" href="feedback.html?from=${encodeURIComponent(label)}">Send feedback</a>
        <h2 class="section-title">How answers score</h2>
        <ul class="tierkey">${key}<li>${badge(BONUS)}<b>Bonus (Q7)</b><em>100</em></li><li>${badge(MISS)}<b>Missed it</b><em>0</em></li></ul>
        <p class="quiet">Rarity is based on how many people used each station in 2025 (TfL entry and exit counts). Powered by TfL Open Data.</p>
        </div></div>`;
      showBeat(t);
      const copy = async () => { await navigator.clipboard.writeText(shareText()); $("sharefb").textContent = "Copied. Paste it anywhere."; };
      if ($("tryhard")) $("tryhard").onclick = () => { setSetting("mode", "hard"); $("tryhard").parentElement.innerHTML = "<b>Hard mode is on from tomorrow.</b> You can switch back on the start screen."; };
      $("share").onclick = async () => {
        try { if (navigator.share) await navigator.share({ text: shareText() }); else await copy(); } catch { /* cancelled */ }
      };
      $("copy").onclick = () => copy().catch(() => { $("sharefb").textContent = "Couldn't copy on this browser."; });
    }

    render();
  },
};
