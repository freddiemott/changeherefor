// Archive: every Commute from #1 to yesterday, with your score if you played it.
import * as store from "../core/store.js";
import { LAUNCH, ukDate, addDays, dayNumber, rankFor } from "../modes/commute.js";

const list = document.getElementById("archive");
const days = store.getMode("commute").days || {};
const today = ukDate();
const fmt = d => new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const items = [];
for (let d = today; d >= LAUNCH; d = addDays(d, -1)) {
  const g = days[d], href = d === today ? "index.html" : `index.html?date=${d}`;
  const status = g?.done ? `<b>${g.total ?? g.answers.reduce((s, a) => s + a.pts, 0)} pts</b> · ${rankFor(g.total ?? 0)}`
    : g?.answers?.length ? "In progress" : "Not played";
  items.push(`<li><a href="${href}"><span class="an">#${dayNumber(d)}</span><span>${fmt(d)}${d === today ? " · today" : ""}</span><span class="as">${status}</span></a></li>`);
}
list.innerHTML = items.join("");
if (items.length === 1) list.insertAdjacentHTML("afterend", `<p class="quiet">The Commute started today, so the archive fills up from tomorrow.</p>`);
