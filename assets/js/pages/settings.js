import { getSetting, setSetting } from "../core/settings.js";
import * as store from "../core/store.js";
import { UNLOCK_ORDER, LINE_NAMES, route, unlockedLines, liveStreak, lineFor } from "../modes/commute.js";

const m = store.getMode("commute");
const streak = liveStreak(m);
const open = unlockedLines(streak);
const current = lineFor(m, getSetting("route"));
const f = document.getElementById("settings");
f.innerHTML = `
  <fieldset><legend>Appearance</legend>
    ${[["auto", "Match my device"], ["light", "Light"], ["dark", "Dark"]].map(([v, l]) =>
      `<label><input type="radio" name="theme" value="${v}" ${getSetting("theme") === v ? "checked" : ""}> ${l}</label>`).join("")}
  </fieldset>
  <fieldset><legend>Your line</legend>
    <p class="quiet">The line your train runs along in The Commute. A new line unlocks each day you keep your streak; miss a day and you're back to Central. You're on a ${streak}-day streak.</p>
    ${UNLOCK_ORDER.map((id, i) => { const r = route(id), ok = open.includes(id);
      return `<label class="routeopt${ok ? "" : " locked"}"><input type="radio" name="route" value="${id}" ${id === current ? "checked" : ""} ${ok ? "" : "disabled"}>
        <span class="sw${r.hollow ? " hollow" : ""}" style="--c:${r.colour};background:${r.colour}"></span>
        <span><b>${LINE_NAMES[id]}</b><br><span class="quiet">${ok ? `${r.stops[0]} → ${r.stops.at(-1)}` : `🔒 Unlocks at a ${i + 1}-day streak`}</span></span></label>`; }).join("")}
  </fieldset>
  <fieldset><legend>Hard mode</legend>
    <label><input type="checkbox" name="hard" ${getSetting("hard") ? "checked" : ""}> Punch my tickets</label>
    <p class="quiet">On questions 1–4, you can't use a station on the same line twice in a month. The quietest one you have left is always worth 100. Changes apply from your next Commute.</p>
  </fieldset>
  <fieldset><legend>Feedback</legend>
    <label><input type="checkbox" name="vibrate" ${getSetting("vibrate") ? "checked" : ""}> Vibrate on great answers and wrong guesses (Android only)</label>
  </fieldset>
  <fieldset><legend>Your progress</legend>
    <p class="quiet">Your games, streak and stats are saved in this browser only. Nothing is sent anywhere.</p>
    <button type="button" id="reset">Delete my progress</button>
  </fieldset>`;
f.onchange = e => {
  if (e.target.name === "theme") setSetting("theme", e.target.value);
  if (e.target.name === "route") setSetting("route", e.target.value);
  if (e.target.name === "hard") setSetting("hard", e.target.checked);
  if (e.target.name === "vibrate") setSetting("vibrate", e.target.checked);
};
document.getElementById("reset").onclick = () => {
  if (confirm("Delete all your saved games, streak and stats on this device? This can't be undone.")) { store.resetAll(); location.href = "index.html"; }
};
