import { getSetting, setSetting } from "../core/settings.js";
import { play } from "../core/sound.js";
import * as store from "../core/store.js";
import { UNLOCK_ORDER, LINE_NAMES, route, unlockedLines, liveStreak, lineFor } from "../modes/commute.js";

const m = store.getMode("commute");
const streak = liveStreak(m);
const open = unlockedLines(streak);
const current = lineFor(m, getSetting("route"));
const f = document.getElementById("settings");
f.innerHTML = `
  <fieldset><legend>Your line</legend>
    <p class="quiet">The line your train runs along in The Commute. A new line unlocks each day you keep your streak; miss a day and you're back to Central. You're on a ${streak}-day streak.</p>
    ${UNLOCK_ORDER.map((id, i) => { const r = route(id), ok = open.includes(id);
      return `<label class="routeopt${ok ? "" : " locked"}"><input type="radio" name="route" value="${id}" ${id === current ? "checked" : ""} ${ok ? "" : "disabled"}>
        <span class="sw${r.hollow ? " hollow" : ""}" style="--c:${r.colour};background:${r.colour}"></span>
        <span><b>${LINE_NAMES[id]}</b><br><span class="quiet">${ok ? `${r.stops[0]} → ${r.stops.at(-2)}` : `🔒 Unlocks at a ${i + 1}-day streak`}</span></span></label>`; }).join("")}
  </fieldset>
  <fieldset><legend>Mode</legend>
    ${[["easy", "Easy", "40 seconds a question. No time penalties, and hints are free."], ["hard", "Hard", "30 seconds a question. Wrong stations cost 5 seconds and hints cost time. On questions 1–4 you can't use a station on the same line twice in a month, but the quietest one you have left is always worth 100."]].map(([v, l, t]) =>
      `<label class="routeopt"><input type="radio" name="mode" value="${v}" ${getSetting("mode") === v ? "checked" : ""}><span><b>${l}</b><br><span class="quiet">${t}</span></span></label>`).join("")}
    <p class="quiet">Changes apply from your next Commute.</p>
  </fieldset>
  <fieldset><legend>Sound and vibration</legend>
    <label><input type="checkbox" name="sound" ${getSetting("sound") ? "checked" : ""}> Sound effects</label>
    <label><input type="checkbox" name="vibrate" ${getSetting("vibrate") ? "checked" : ""}> Vibration (Android only: iPhones don't let websites vibrate)</label>
  </fieldset>
  <fieldset><legend>Your progress</legend>
    <p class="quiet">Your games, streak and stats are saved in this browser. When you finish a Commute, an anonymous copy of the result is sent for the daily stats. <a href="privacy.html">Privacy</a></p>
    <button type="button" id="reset">Delete my progress</button>
  </fieldset>`;
f.onchange = e => {
  if (e.target.name === "route") setSetting("route", e.target.value);
  if (e.target.name === "mode") setSetting("mode", e.target.value);
  if (e.target.name === "sound") { setSetting("sound", e.target.checked); play("commuter"); }
  if (e.target.name === "vibrate") setSetting("vibrate", e.target.checked);
};
document.getElementById("reset").onclick = () => {
  if (confirm("Delete all your saved games, streak and stats on this device? This can't be undone.")) { store.resetAll(); location.href = "index.html"; }
};
