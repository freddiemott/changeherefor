// The menu: top-left button on every page opens a grid of everything on the site.
import { applyTheme } from "./settings.js";
applyTheme();

// Each tile shows a slice of that page's own scene.
const ITEMS = [
  ["start", "The Commute", "index.html", true],
  ["high", "Practice", "play.html?mode=which-station"],
  ["east", "Route Learning", "play.html?mode=route-learning"],
  ["country", "Archive", "archive.html"],
  ["high-under", "Logbook", "logbook.html"],
  ["suburb", "How to play", "how-to-play.html"],
  ["towers", "Settings", "settings.html"],
  ["west-under", "About", "about.html"],
  ["suburb-under", "Feedback", "feedback.html"],
];

const btn = document.getElementById("menu-btn");
const dlg = document.createElement("dialog");
dlg.className = "menu";
dlg.setAttribute("aria-label", "Menu");
dlg.innerHTML = `<div class="menu-head"><div><p class="menu-kicker">Change Here For…</p><h2>Menu</h2></div>
  <button class="menu-x" type="button" aria-label="Close menu">✕</button></div>
  <ul class="menu-grid">${ITEMS.map(([k, label, href, hero]) =>
    `<li><a href="${href}" class="${hero ? "hero" : ""}"><i style="background-image:url(assets/img/px/${k}.png)"></i><span>${label}</span></a></li>`).join("")}</ul>
  <p class="menu-foot">A fan-made game. Not affiliated with TfL.</p>`;
document.body.append(dlg);
btn?.addEventListener("click", () => dlg.showModal());
dlg.querySelector(".menu-x").onclick = () => dlg.close();
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
