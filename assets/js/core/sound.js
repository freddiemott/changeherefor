// Sounds, made on the fly with Web Audio: short chip-style blips, no audio files. All original tunes:
// don't imitate TfL's chimes or announcements. Nothing plays before the player's first tap, and never if Sound is off.
import { getSetting } from "./settings.js";

let ctx, out;
function ready() {
  if (!getSetting("sound")) return false;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  if (!ctx) { ctx = new AC(); out = ctx.createGain(); out.gain.value = 1.2; out.connect(ctx.destination); }
  if (ctx.state !== "running") ctx.resume().catch(() => {});
  return true;
}
const hz = n => 440 * 2 ** ((n - 69) / 12); // MIDI note to pitch
function note(n, at, len, { type = "square", vol = .12, to } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(hz(n), t);
  if (to) o.frequency.exponentialRampToValueAtTime(hz(to), t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
}
function noise(at, len, freq, vol) {
  const t = ctx.currentTime + at, b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = "bandpass"; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t);
}
const run = (notes, step, len, o) => notes.forEach((n, i) => note(n, i * step, len, o));
const clack = (at, vol = .35) => { noise(at, .05, 900, vol); noise(at + .09, .05, 700, vol * .8); }; // wheels over a rail joint

const SOUNDS = {
  depart() { note(79, 0, .18, { type: "triangle", vol: .3 }); note(83, .16, .32, { type: "triangle", vol: .3 }); [.55, .95, 1.27, 1.52].forEach(t => clack(t)); },
  ride() { [.75, 1.0, 1.3, 1.7].forEach((t, i) => clack(t, .3 - i * .05)); },
  tourist() { run([67, 72], .09, .16); },
  daytripper() { run([67, 72, 76], .08, .16); },
  commuter() { run([67, 72, 76, 79], .075, .18); },
  operator() { run([67, 72, 76, 79, 84], .07, .22); },
  beck() { run([72, 76, 79, 84, 88, 91], .07, .3); [96, 100, 103].forEach((n, i) => note(n, .45 + i * .06, .5, { type: "triangle", vol: .16 })); },
  miss() { note(55, 0, .22, { type: "triangle", vol: .3, to: 52 }); note(50, .2, .4, { type: "triangle", vol: .3, to: 45 }); },
  wrong() { note(50, 0, .12, { vol: .1 }); note(47, .1, .16, { vol: .1 }); },
  tick() { note(84, 0, .04, { vol: .06 }); },
  arrive() { run([60, 64, 67, 72], .13, .3, { type: "triangle", vol: .28 }); [60, 64, 67, 72].forEach(n => note(n, .6, .9, { type: "triangle", vol: .13 })); },
  complete() { // a whole line collected
    [[67, 0], [72, .12], [76, .24], [79, .36], [76, .52], [79, .64], [84, .78]].forEach(([n, t]) => { note(n, t, .24, { vol: .11 }); note(n - 12, t, .24, { type: "triangle", vol: .2 }); });
    [72, 76, 79, 84].forEach(n => note(n, .95, 1.1, { type: "triangle", vol: .12 }));
  },
  perfect() {
    [[72, 0], [72, .14], [72, .28], [76, .42], [74, .7], [76, .84], [79, .98], [84, 1.26]].forEach(([n, t]) => { note(n, t, .26, { vol: .11 }); note(n - 12, t, .26, { type: "triangle", vol: .2 }); });
    [72, 76, 79, 84].forEach(n => note(n, 1.4, 1.5, { type: "triangle", vol: .12 }));
    [1.5, 1.95, 2.3, 2.8].forEach((t, i) => { note(70 + i * 4, t - .25, .25, { type: "sine", vol: .12, to: 94 }); noise(t, .55, 1600 + i * 500, .3); }); // fireworks
  },
};
SOUNDS.bonus = SOUNDS.beck;

export function play(name) { try { if (SOUNDS[name] && ready()) SOUNDS[name](); } catch { /* sound is never worth breaking the game for */ } }

// Buzzes. Android browsers only: iPhones don't let websites vibrate.
const BUZZ = {
  tourist: 15, daytripper: 20, commuter: 25, operator: [30, 40, 30], beck: [30, 40, 60], bonus: [30, 40, 60],
  wrong: 15, miss: 60, arrive: [20, 60, 20, 60, 20, 60, 40], complete: [30, 50, 30, 50, 30, 50, 160], perfect: [40, 60, 40, 60, 40, 60, 250],
};
export function buzz(name) { if (BUZZ[name] && getSetting("vibrate") && navigator.vibrate) navigator.vibrate(BUZZ[name]); }
export const feel = name => { play(name); buzz(name); };
