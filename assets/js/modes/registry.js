// Every game mode is listed here. To add a mode:
//   1. write assets/js/modes/<id>.js exporting default { mount(root, ctx) }
//   2. add an entry below with status "live" and a load() import
// It then plays at play.html?mode=<id>. Add it to the menu in core/menu.js.

export const MODES = [
  {
    id: "commute",
    title: "The Commute",
    blurb: "Seven questions a day, the same for everyone. Name the quiet stations to go furthest.",
    status: "live",
    load: () => import("./commute.js"),
  },
  {
    id: "which-station",
    title: "Practice: Which Station?",
    blurb: "You see the lines, name the only zone 1–2 station they all serve. No timer.",
    status: "live",
    load: () => import("./which-station.js"),
  },
  {
    id: "route-learning",
    title: "Route Learning",
    blurb: "Flash cards for the Overground: name the line, its ends and some stops, then see the whole route.",
    status: "live",
    load: () => import("./route-learning.js"),
  },
];

const ALIASES = { daily: "commute" };
export const findMode = id => MODES.find(m => m.id === (ALIASES[id] || id));
