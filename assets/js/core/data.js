// Loads the line and station data once and builds the lookups every mode needs.
// Data lives in /data/*.json — edit those files to change stations or lines.

export const norm = s => s.toLowerCase()
  .replace(/&/g, " and ")
  .replace(/['’.]/g, "")
  .replace(/[,()\-]/g, " ")
  .replace(/\bst\b/g, "saint")
  .replace(/\s+/g, " ")
  .trim();

// Attributes for every answer box: no browser or keyboard suggestions, since they give answers away.
export const ANSWER_BOX = `name="answer-${Math.random().toString(36).slice(2, 7)}" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="go"`;

// Letters to change to turn a into b (swapped neighbours count as one).
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

let cache;

export async function loadData(base = "") {
  if (cache) return cache;
  const [linesRes, stationsRes] = await Promise.all([
    fetch(base + "data/lines.json"),
    fetch(base + "data/stations.json"),
  ]);
  if (!linesRes.ok || !stationsRes.ok) throw new Error("Couldn't load the station data.");
  const { lines } = await linesRes.json();
  const { stations } = await stationsRes.json();

  const lineById = Object.fromEntries(lines.map(l => [l.id, l]));
  const order = lines.map(l => l.id);
  const sortLines = ids => order.filter(id => ids.includes(id));
  const byId = Object.fromEntries(stations.map(s => [s.id, s]));

  // Name the player sees, and the full name with qualifier where two stations share a name.
  const displayName = s => s.name;
  const fullName = s => s.qualifier ? `${s.name} (${s.qualifier})` : s.name;
  const keysFor = s => [norm(s.name), norm(fullName(s)), ...(s.aliases || []).map(norm)];

  // normalised guess -> stations it could mean
  const lookup = {};
  for (const s of stations) for (const k of keysFor(s)) (lookup[k] ||= []).includes(s) || lookup[k].push(s);

  // For misspellings: the one station name that's clearly closest to what was typed, or null.
  // It never says whether that station is a right answer.
  function nearest(text) {
    const g = norm(text);
    if (g.length < 4 || lookup[g]) return null;
    const allowed = g.length < 7 ? 1 : g.length < 12 ? 2 : 3;
    let best = allowed + 1, names = new Set();
    for (const [k, list] of Object.entries(lookup)) {
      if (Math.abs(k.length - g.length) > allowed) continue;
      const n = distance(g, k);
      if (n < best) { best = n; names = new Set(); }
      if (n === best && n <= allowed) list.forEach(s => names.add(s.name));
    }
    if (!names.size) for (const [k, list] of Object.entries(lookup)) if (k.startsWith(g + " ")) list.forEach(s => names.add(s.name));
    return names.size === 1 ? [...names][0] : null;
  }

  // stations grouped by their exact set of lines
  const groups = {};
  for (const s of stations) (groups[sortLines(s.lines).join("+")] ||= []).push(s);

  cache = { lines, lineById, order, sortLines, stations, byId, lookup, groups, keysFor, displayName, fullName, nearest };
  return cache;
}
