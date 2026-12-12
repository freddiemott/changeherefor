import { getSetting, setSetting } from "../core/settings.js";
import * as store from "../core/store.js";
import { ROUTES, route } from "../modes/commute.js";

const NAMES = { central: "Central", jubilee: "Jubilee", piccadilly: "Piccadilly", victoria: "Victoria", bakerloo: "Bakerloo", elizabeth: "Elizabeth line" };
const current = route(getSetting("route")).id;

const f = document.getElementById("settings");
f.innerHTML = `
  <fieldset><legend>Appearance</legend>
    ${[["auto", "Match my device"], ["light", "Light"], ["dark", "Dark"]].map(([v, l]) =>
      `<label><input type="radio" name="theme" value="${v}" ${getSetting("theme") === v ? "checked" : ""}> ${l}</label>`).join("")}
  </fieldset>
  <fieldset><legend>Your line</legend>
    <p class="quiet">The line your train runs along in The Commute. Takes effect from your next game.</p>
    ${Object.keys(ROUTES).map(id => { const r = route(id);
      return `<label class="routeopt"><input type="radio" name="route" value="${id}" ${id === current ? "checked" : ""}>
        <span class="sw${r.hollow ? " hollow" : ""}" style="--c:${r.colour};background:${r.colour}"></span>
        <span><b>${NAMES[id]}</b><br><span class="quiet">${r.stops[0]} → ${r.stops.at(-1)}</span></span></label>`; }).join("")}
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
  if (e.target.name === "vibrate") setSetting("vibrate", e.target.checked);
};
document.getElementById("reset").onclick = () => {
  if (confirm("Delete all your saved games, streak and stats on this device? This can't be undone.")) { store.resetAll(); location.href = "index.html"; }
};
