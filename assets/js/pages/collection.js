// The Logbook's station collection. Missing stations show only their zone: a list of names would be a cheat sheet.
import * as store from "../core/store.js";
import { esc, isHollow } from "../core/ui.js";
import { foundIn, progress, makeCode, readCode, mergeCode } from "../core/collection.js";
import { ukDate } from "../modes/commute.js";
import { play } from "../core/sound.js";

const zoneName = z => z === "out" ? "outside the zones" : `Zone ${z}`;
const zoneRank = z => z === "out" ? 99 : parseFloat(z) + (z.includes("/") ? .5 : 0);

export function drawCollection(root, data, onChange) {
  const { stations, lines, byId, fullName } = data, m = store.getMode("commute");
  const found = foundIn(m, byId), n = found.size, all = stations.length;
  const rows = lines.map(l => ({ l, ...progress(l.id, stations, found) }));
  const golds = rows.filter(r => r.got.length === r.all.length);
  const row = ({ l, all, got }) => {
    const done = got.length === all.length, missing = all.filter(s => !found.has(s.id)).sort((a, b) => zoneRank(a.zone) - zoneRank(b.zone));
    return `<li><details class="cl${done ? " gold" : ""}"><summary>
        <span class="cn"><span class="sw${isHollow(l) ? " hollow" : ""}" style="--c:${l.colour};background:${l.colour}"></span><b>${esc(l.name)}</b><em>${done ? "Complete" : `${got.length} of ${all.length}`}</em></span>
        <i class="cbar" style="--w:${got.length / all.length * 100}%;--c:${l.colour}"></i></summary>
      <ul class="cst">${got.map(s => `<li>${esc(fullName(s))}</li>`).join("")}${missing.map(s => `<li class="no"><b>???</b> ${zoneName(s.zone)}</li>`).join("")}</ul></details></li>`;
  };
  root.innerHTML = `
    <h2 class="section-title" id="collection">Station collection</h2>
    <p class="ctotal"><b>${n}</b> of ${all} stations</p>
    <i class="cbar big" style="--w:${n / all * 100}%;--c:var(--amber)" role="img" aria-label="${n} of ${all} stations found"></i>
    <p class="quiet">Name a station correctly in The Commute to collect it. Archive games count too. Finish a line to turn it gold.</p>
    ${golds.length ? `<h3 class="ctrophy">Lines completed</h3><ul class="trophies">${golds.map(({ l }) => `<li><span style="--c:${l.colour}"><img src="assets/img/px/mouse-crown.png" alt="" width="24" height="28"></span>${esc(l.name)}</li>`).join("")}</ul>` : ""}
    <ul class="clines">${rows.map(row).join("")}</ul>
    <details class="panel beck csave"><summary><b>Move to a new phone</b></summary>
      <p>Your collection lives in this browser. If you clear your browser or change phone, it goes. A save code brings back your collection and streak. It doesn't include past scores.</p>
      <button type="button" class="primary" id="mkcode">Copy my save code</button>
      <textarea id="mycode" rows="3" readonly hidden aria-label="Your save code"></textarea>
      <p class="fb" id="mkmsg" aria-live="polite"></p>
      <form id="usecode"><label for="code">Got a code?</label>
        <textarea id="code" rows="3" placeholder="CHF1-…" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
        <button type="submit">Add it to this phone</button><p class="fb" id="usemsg" aria-live="polite"></p></form>
    </details>`;
  const $ = id => root.querySelector("#" + id);
  $("mkcode").onclick = async () => {
    const c = makeCode(m, data), box = $("mycode");
    box.hidden = false; box.value = c; box.select();
    try { await navigator.clipboard.writeText(c); $("mkmsg").textContent = "Copied. Send it to yourself, then paste it in here on your new phone."; }
    catch { $("mkmsg").textContent = "Copy the code above and keep it safe."; }
  };
  $("usecode").onsubmit = e => {
    e.preventDefault();
    const c = readCode($("code").value, data, ukDate());
    if (!c) { $("usemsg").className = "fb bad"; $("usemsg").textContent = "That code isn't right. Check you copied all of it."; return; }
    store.updateMode("commute", m => mergeCode(m, c));
    const added = foundIn(store.getMode("commute"), byId).size - n;
    play("operator");
    onChange(`Code added. ${added ? `${added} new station${added === 1 ? "" : "s"} for this phone.` : "You already had all of those stations."}`);
  };
}
