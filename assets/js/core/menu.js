// The menu: top-left button on every page opens a grid of everything on the site.
import { applyTheme } from "./settings.js";
applyTheme();

const I = {
  commute: `<path d="M6 26h20M9 26l-2 4M23 26l2 4"/><rect x="8" y="5" width="16" height="17" rx="4"/><path d="M8 14h16"/><circle cx="12" cy="18.5" r="1.3"/><circle cx="20" cy="18.5" r="1.3"/>`,
  practice: `<circle cx="16" cy="16" r="5"/><path d="M3 9l26 14M3 23L29 9"/>`,
  routes: `<circle cx="7" cy="8" r="3"/><circle cx="25" cy="24" r="3"/><path d="M10 8h8a5 5 0 0 1 0 10h-4a5 5 0 0 0 0 10h8"/>`,
  archive: `<path d="M6 16a10 10 0 1 0 3-7.1"/><path d="M5 4v6h6"/><path d="M16 10v6l4 3"/>`,
  logbook: `<rect x="7" y="4" width="18" height="24" rx="2"/><path d="M11 11h10M11 16h10M11 21h6"/>`,
  how: `<circle cx="16" cy="16" r="12"/><path d="M12.5 12.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.3-1.5 2.3v1"/><circle cx="16" cy="23" r=".6"/>`,
  settings: `<circle cx="16" cy="16" r="4"/><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8"/>`,
  about: `<circle cx="16" cy="16" r="12"/><path d="M16 14v8"/><circle cx="16" cy="10" r=".6"/>`,
  feedback: `<path d="M5 6h22v16H15l-6 5v-5H5z"/><path d="M11 12h10M11 16h6"/>`,
};
const ITEMS = [
  ["commute", "The Commute", "index.html", true],
  ["practice", "Which Station?", "play.html?mode=which-station"],
  ["routes", "Line Practice", "play.html?mode=line-practice"],
  ["archive", "Archive", "archive.html"],
  ["logbook", "Logbook", "logbook.html"],
  ["how", "How to play", "how-to-play.html"],
  ["settings", "Settings", "settings.html"],
  ["about", "About", "about.html"],
  ["feedback", "Feedback", "feedback.html"],
];
const icon = k => `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;

const btn = document.getElementById("menu-btn");
const dlg = document.createElement("dialog");
dlg.className = "menu";
dlg.setAttribute("aria-label", "Menu");
dlg.innerHTML = `<div class="menu-head"><div><p class="menu-kicker">Change Here For…</p><h2>Menu</h2></div>
  <button class="menu-x" type="button" aria-label="Close menu">✕</button></div>
  <ul class="menu-grid">${ITEMS.map(([k, label, href, hero]) =>
    `<li><a href="${href}" class="${hero ? "hero" : ""}">${icon(k)}<span>${label}</span></a></li>`).join("")}</ul>
  <p class="menu-foot">A fan-made game. Not affiliated with TfL.</p>`;
document.body.append(dlg);
btn?.addEventListener("click", () => dlg.showModal());
dlg.querySelector(".menu-x").onclick = () => dlg.close();
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
