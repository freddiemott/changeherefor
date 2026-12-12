// changeherefor.com Worker. Static files are served by Cloudflare's asset layer;
// this only handles /api/*. Anonymous Commute results go into D1 (binding DB).
//
//   POST /api/result   { day, total, answers: [stationId|null x7], verdicts: [id x7] }
//   GET  /api/stats?key=...&day=YYYY-MM-DD   plays, scores and top answers (key = STATS_KEY secret)
//
// Nothing about the player is stored: no IP, no ID, no cookies.

let ready;
const init = env => ready ||= env.DB.batch([
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS results (
    id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL, total INTEGER NOT NULL,
    answers TEXT NOT NULL, verdicts TEXT NOT NULL, created TEXT NOT NULL DEFAULT (datetime('now')))`),
  env.DB.prepare("CREATE INDEX IF NOT EXISTS results_day ON results(day)"),
]).catch(e => { ready = null; throw e; });

const ukDate = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(d);
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json", "cache-control": "no-store" },
});
const ID = /^[a-z0-9-]{1,60}$/;
const VERDICTS = new Set(["tourist", "daytripper", "commuter", "operator", "beck", "bonus", "miss"]);

async function postResult(request, env) {
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
  const today = ukDate();
  // Only today's Commute (allow yesterday for games finished just after midnight).
  const yesterday = ukDate(new Date(Date.now() - 864e5));
  if (b?.day !== today && b?.day !== yesterday) return json({ error: "wrong day" }, 400);
  if (!Number.isInteger(b.total) || b.total < 0 || b.total > 700) return json({ error: "bad total" }, 400);
  if (!Array.isArray(b.answers) || b.answers.length !== 7 || !b.answers.every(a => a === null || ID.test(a))) return json({ error: "bad answers" }, 400);
  if (!Array.isArray(b.verdicts) || b.verdicts.length !== 7 || !b.verdicts.every(v => VERDICTS.has(v))) return json({ error: "bad verdicts" }, 400);
  await init(env);
  await env.DB.prepare("INSERT INTO results (day, total, answers, verdicts) VALUES (?, ?, ?, ?)")
    .bind(b.day, b.total, JSON.stringify(b.answers), JSON.stringify(b.verdicts)).run();
  return json({ ok: true });
}

async function getStats(url, env) {
  if (!env.STATS_KEY || url.searchParams.get("key") !== env.STATS_KEY) return json({ error: "not allowed" }, 403);
  await init(env);
  const days = (await env.DB.prepare(
    "SELECT day, COUNT(*) AS plays, ROUND(AVG(total)) AS avg, MAX(total) AS best, MIN(total) AS worst FROM results GROUP BY day ORDER BY day DESC LIMIT 60"
  ).all()).results;
  const day = url.searchParams.get("day") || days[0]?.day || ukDate();
  const rows = (await env.DB.prepare("SELECT total, answers, verdicts FROM results WHERE day = ?").bind(day).all()).results;
  const buckets = Array(8).fill(0);           // 0-99, 100-199 … 700
  const answers = Array.from({ length: 7 }, () => ({}));
  const verdicts = Array.from({ length: 7 }, () => ({}));
  for (const r of rows) {
    buckets[Math.min(7, Math.floor(r.total / 100))]++;
    JSON.parse(r.answers).forEach((a, i) => { const k = a || "(none)"; answers[i][k] = (answers[i][k] || 0) + 1; });
    JSON.parse(r.verdicts).forEach((v, i) => { verdicts[i][v] = (verdicts[i][v] || 0) + 1; });
  }
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 10);
  return json({ day, plays: rows.length, buckets, answers: answers.map(top), verdicts, days });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/result" && request.method === "POST") return await postResult(request, env);
      if (url.pathname === "/api/stats" && request.method === "GET") return await getStats(url, env);
      if (url.pathname.startsWith("/api/")) return json({ error: "not found" }, 404);
    } catch (e) {
      console.error(e);
      return json({ error: "server error" }, 500);
    }
    return env.ASSETS.fetch(request);
  },
};
