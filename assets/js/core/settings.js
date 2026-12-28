// Player settings, kept on this device. Applied on every page by menu.js.
const KEY = "changeherefor:settings";
const DEFAULTS = { theme: "auto", vibrate: true, sound: true, route: "central", mode: "easy" }; // mode replaced "hard" (on by default) in Jan 2027, so everyone starts on easy

function load() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { ...DEFAULTS }; }
}
let s = load();

export const getSetting = k => s[k];
export function setSetting(k, v) {
  s[k] = v;
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked */ }
  applyTheme();
}
export function applyTheme() {
  const t = s.theme;
  if (t === "auto") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.dataset.theme = t;
}
