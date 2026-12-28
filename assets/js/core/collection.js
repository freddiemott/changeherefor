// The station collection: every station named correctly in The Commute, archive games included.
// Practice doesn't count. It's worked out from the saved games plus m.found, which keeps stations
// brought in with a save code. Nothing is sent anywhere.

const named = d => (d?.answers || []).filter(a => a.ok && a.station).map(a => a.station);

// Station ids found so far. skip = a date to leave out, to see what a day's game added.
export function foundIn(m, byId, skip) {
  const s = new Set(Object.keys(m.found || {}));
  for (const [date, d] of Object.entries(m.days || {})) if (date !== skip) named(d).forEach(id => s.add(id));
  return new Set([...s].filter(id => byId[id]));
}
export const progress = (lineId, stations, found) => {
  const all = stations.filter(s => s.lines.includes(lineId));
  return { all, got: all.filter(s => found.has(s.id)) };
};
// What one day's game added: new stations, and any lines they finished off.
export function gained(m, date, { stations, order, byId }) {
  const before = foundIn(m, byId, date), after = foundIn(m, byId);
  const fresh = [...after].filter(id => !before.has(id));
  const lines = !fresh.length ? [] : order.filter(l => {
    const { all, got } = progress(l, stations, after);
    return got.length === all.length && progress(l, stations, before).got.length < all.length;
  });
  return { stations: fresh, lines };
}

// ---------- save codes ----------
// "CHF1-" then base64url of: last day played, streak, best streak (two bytes each), one bit per station
// (its "num" in stations.json, which never changes), and a two-byte checksum.
const EPOCH = Date.parse("2026-12-12"), DAY = 864e5, HEAD = 6;
const sum = b => b.reduce((s, x, i) => (s * 31 + x + i) % 65521, 7);

export function makeCode(m, { stations, byId }) {
  const found = foundIn(m, byId), bits = Math.ceil((Math.max(...stations.map(s => s.num)) + 1) / 8);
  const b = new Uint8Array(HEAD + bits + 2), put = (at, n) => { b[at] = n >> 8 & 255; b[at + 1] = n & 255; };
  put(0, m.lastDone ? Math.round((Date.parse(m.lastDone) - EPOCH) / DAY) + 1 : 0);
  put(2, m.streak || 0); put(4, m.bestStreak || 0);
  for (const id of found) { const n = byId[id].num; b[HEAD + (n >> 3)] |= 1 << (n & 7); }
  put(b.length - 2, sum(b.subarray(0, -2)));
  return "CHF1-" + btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
// Null if the code isn't complete and correct.
export function readCode(text, { stations }, today) {
  const t = String(text).replace(/\s+/g, "").match(/CHF1-([\w-]+)/);
  if (!t) return null;
  let b;
  try { b = Uint8Array.from(atob(t[1].replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)); } catch { return null; }
  if (b.length < HEAD + 3) return null;
  const get = at => b[at] << 8 | b[at + 1];
  if (get(b.length - 2) !== sum(b.subarray(0, -2))) return null;
  const day = get(0), lastDone = day ? new Date(EPOCH + (day - 1) * DAY).toISOString().slice(0, 10) : null;
  if (lastDone && lastDone > today) return null;
  return { lastDone, streak: get(2), bestStreak: get(4),
    ids: stations.filter(s => HEAD + (s.num >> 3) < b.length - 2 && b[HEAD + (s.num >> 3)] >> (s.num & 7) & 1).map(s => s.id) };
}
// Adds to what's here and never takes anything away.
export function mergeCode(m, c) {
  m.found = { ...m.found }; c.ids.forEach(id => m.found[id] = 1);
  m.bestStreak = Math.max(m.bestStreak || 0, c.bestStreak);
  if (c.lastDone && (!m.lastDone || c.lastDone > m.lastDone || (c.lastDone === m.lastDone && c.streak > (m.streak || 0)))) {
    m.lastDone = c.lastDone; m.streak = c.streak;
  }
}
