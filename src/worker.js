// changeherefor.com Worker. Static files are served by Cloudflare's asset layer;
// this only handles /api/*. Anonymous Commute results and player feedback go into D1 (binding DB).
//
//   POST /api/result   { day, total, answers: [stationId|null x7], verdicts: [id x7], mode: "easy"|"hard" }
//   GET  /api/rank?day=YYYY-MM-DD&total=N    how a score compares with everyone who finished that day
//   GET  /api/stats?key=...&day=YYYY-MM-DD   plays, scores and top answers (key = STATS_KEY secret)
//   POST /api/feedback         { text, page }
//   GET  /api/feedback?key=... latest messages (key = STATS_KEY)
//   POST /api/feedback/delete  { key, id }
//
// Nothing about the player is stored: no IP, no ID, no cookies.

let ready;
const init = env => ready ||= env.DB.batch([
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS results (
    id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL, total INTEGER NOT NULL,
    answers TEXT NOT NULL, verdicts TEXT NOT NULL, created TEXT NOT NULL DEFAULT (datetime('now')))`),
  env.DB.prepare("CREATE INDEX IF NOT EXISTS results_day ON results(day)"),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, page TEXT NOT NULL,
    created TEXT NOT NULL DEFAULT (datetime('now')))`),
]).then(async () => {
  // Added 28 Dec 2026. Results from before then have no mode. The table only needs changing once.
  const { results } = await env.DB.prepare("SELECT name FROM pragma_table_info('results')").all();
  if (!results.some(c => c.name === "mode")) {
    await env.DB.prepare("ALTER TABLE results ADD COLUMN mode TEXT").run()
      .catch(e => { if (!/duplicate column/i.test(String(e))) throw e; }); // another copy got there first
  }
}).catch(e => { ready = null; throw e; });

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
  await env.DB.prepare("INSERT INTO results (day, total, answers, verdicts, mode) VALUES (?, ?, ?, ?, ?)")
    .bind(b.day, b.total, JSON.stringify(b.answers), JSON.stringify(b.verdicts), b.mode === "easy" || b.mode === "hard" ? b.mode : null).run();
  return json({ ok: true });
}

// Open to anyone, so it only ever gives counts and an average. Today and yesterday only, like results.
async function getRank(url, env) {
  const day = url.searchParams.get("day"), total = Number(url.searchParams.get("total") || NaN);
  if (day !== ukDate() && day !== ukDate(new Date(Date.now() - 864e5))) return json({ error: "wrong day" }, 400);
  if (!Number.isInteger(total) || total < 0 || total > 700) return json({ error: "bad total" }, 400);
  await init(env);
  const r = await env.DB.prepare("SELECT COUNT(*) AS plays, COALESCE(SUM(total < ?), 0) AS below, ROUND(AVG(total)) AS avg FROM results WHERE day = ?").bind(total, day).first();
  return json({ plays: r.plays, below: r.below, avg: r.avg });
}

async function getStats(url, env) {
  if (!env.STATS_KEY || url.searchParams.get("key") !== env.STATS_KEY) return json({ error: "not allowed" }, 403);
  await init(env);
  const days = (await env.DB.prepare(
    "SELECT day, COUNT(*) AS plays, ROUND(AVG(total)) AS avg, MAX(total) AS best, MIN(total) AS worst FROM results GROUP BY day ORDER BY day DESC LIMIT 60"
  ).all()).results;
  const day = url.searchParams.get("day") || days[0]?.day || ukDate();
  const rows = (await env.DB.prepare("SELECT total, answers, verdicts FROM results WHERE day = ?").bind(day).all()).results;
  const byMode = async (where, ...args) => (await env.DB.prepare(
    `SELECT mode, COUNT(*) AS plays, ROUND(AVG(total)) AS avg, MAX(total) AS best FROM results ${where} GROUP BY mode`).bind(...args).all()).results;
  const modes = { day: await byMode("WHERE day = ?", day), all: await byMode("WHERE mode IS NOT NULL") };
  const buckets = Array(8).fill(0);           // 0-99, 100-199 … 700
  const answers = Array.from({ length: 7 }, () => ({}));
  const verdicts = Array.from({ length: 7 }, () => ({}));
  for (const r of rows) {
    buckets[Math.min(7, Math.floor(r.total / 100))]++;
    JSON.parse(r.answers).forEach((a, i) => { const k = a || "(none)"; answers[i][k] = (answers[i][k] || 0) + 1; });
    JSON.parse(r.verdicts).forEach((v, i) => { verdicts[i][v] = (verdicts[i][v] || 0) + 1; });
  }
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 10);
  return json({ day, plays: rows.length, buckets, answers: answers.map(top), verdicts, days, modes });
}

// Feedback is open to anyone and we keep no IPs, so spam is held off with a hidden form field,
// a same-site check, a length limit and a daily cap for the whole site.
const FEEDBACK_MAX = 500, FEEDBACK_PER_DAY = 200;
async function postFeedback(request, env, url) {
  if (request.headers.get("origin") !== url.origin) return json({ error: "not allowed" }, 403);
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
  const text = typeof b?.text === "string" ? b.text.trim() : "";
  if (!text || text.length > FEEDBACK_MAX) return json({ error: "bad text" }, 400);
  if (b.website) return json({ ok: true }); // the hidden field: only bots fill it in
  const page = typeof b.page === "string" && /^[\w #-]{1,40}$/.test(b.page) ? b.page : "";
  await init(env);
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM feedback WHERE created > datetime('now', '-1 day')").first();
  if (n >= FEEDBACK_PER_DAY) return json({ error: "too many today" }, 429);
  await env.DB.prepare("INSERT INTO feedback (text, page) VALUES (?, ?)").bind(text, page).run();
  return json({ ok: true });
}
const allowed = (key, env) => !!env.STATS_KEY && key === env.STATS_KEY;
async function getFeedback(url, env) {
  if (!allowed(url.searchParams.get("key"), env)) return json({ error: "not allowed" }, 403);
  await init(env);
  return json({ feedback: (await env.DB.prepare("SELECT id, text, page, created FROM feedback ORDER BY id DESC LIMIT 200").all()).results });
}
async function deleteFeedback(request, env) {
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
  if (!allowed(b?.key, env)) return json({ error: "not allowed" }, 403);
  if (!Number.isInteger(b.id)) return json({ error: "bad id" }, 400);
  await init(env);
  await env.DB.prepare("DELETE FROM feedback WHERE id = ?").bind(b.id).run();
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/result" && request.method === "POST") return await postResult(request, env);
      if (url.pathname === "/api/rank" && request.method === "GET") return await getRank(url, env);
      if (url.pathname === "/api/stats" && request.method === "GET") return await getStats(url, env);
      if (url.pathname === "/api/feedback" && request.method === "POST") return await postFeedback(request, env, url);
      if (url.pathname === "/api/feedback" && request.method === "GET") return await getFeedback(url, env);
      if (url.pathname === "/api/feedback/delete" && request.method === "POST") return await deleteFeedback(request, env);
      if (url.pathname.startsWith("/api/")) return json({ error: "not found" }, 404);
    } catch (e) {
      console.error(e);
      return json({ error: "server error" }, 500);
    }
    return env.ASSETS.fetch(request);
  },
};
