"""Builds data/daily.json: the seven questions for every day.

Run from the repo root:  python3 tools/build-daily.py [start-date] [days]
Defaults: start 2026-12-01, 365 days. Same input always gives the same schedule (fixed seed).

Question types
  line   "Name a station on this line"           rarity-scored, any station with that line
  cross  "Name a station where these lines meet"  rarity-scored; match "atleast" (may have more lines)
                                                  or "only" (exactly these lines)
  either "Name a station on either line"          two lines that never meet; rarity-scored across both
  zone   "Name any station in Zone N"             rarity-scored; a 2/3 station counts in both zones
  unique "Name the one station with exactly these lines"  one guess, right or wrong

Day shape before NEW_FROM: Q1-4 line (busiest lines first), Q5-6 cross, Q7 unique.
From NEW_FROM: Q1 a famous line, Q2-4 lines with at most one Overground (last), Q5 cross, Q6 either or zone, Q7 unique.
"""
import json, sys, random, itertools, collections, datetime as dt

START = dt.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else dt.date(2026, 12, 1)
DAYS = int(sys.argv[2]) if len(sys.argv) > 2 else 365
MIN_LINE = 8          # a line needs this many stations to be a rarity question
MIN_CROSS = 4         # a crossover needs this many valid answers
NEW_FROM = "2027-01-01"  # easier days and the newer Q6 types start here; earlier days never change
MIN_ZONE, GAP_EITHER = 15, 20
GAP_LINE, GAP_CROSS, GAP_UNIQUE = 2, 10, 35   # days before the same question can come back

S = json.load(open("data/stations.json"))["stations"]
rng = random.Random(20261201)

per_line = collections.Counter(l for s in S for l in s["lines"])
line_pool = [l for l, n in per_line.items() if n >= MIN_LINE]

atleast, exact = collections.Counter(), collections.Counter()
for s in S:
    ls = tuple(sorted(s["lines"]))
    exact[ls] += 1
    for k in (2, 3):
        for c in itertools.combinations(ls, k):
            atleast[c] += 1
cross_pool = [("atleast", c) for c, n in atleast.items() if n >= MIN_CROSS]
cross_pool += [("only", c) for c, n in exact.items() if len(c) >= 2 and n >= 3]
unique_pool = [c for c, n in exact.items() if len(c) >= 2 and n == 1]

last = {}
def fresh(key, day, gap): return day - last.get(key, -999) > gap

def pick(pool, key_of, day, gap, used, weight=lambda x: 1):
    cands = [x for x in pool if fresh(key_of(x), day, gap) and key_of(x) not in used]
    if not cands:
        cands = sorted(pool, key=lambda x: last.get(key_of(x), -999))[:5]
    x = rng.choices(cands, weights=[weight(c) for c in cands])[0]
    last[key_of(x)] = day; used.add(key_of(x))
    return x

out = {}
for d in range(DAYS):
    date = (START + dt.timedelta(days=d)).isoformat()
    used = set()
    lines = [pick(line_pool, lambda l: ("line", l), d, GAP_LINE, used) for _ in range(4)]
    lines.sort(key=lambda l: -per_line[l])           # most stations (easiest) first
    qs = [{"type": "line", "lines": [l]} for l in lines]
    for _ in range(2):
        m, c = pick(cross_pool, lambda x: ("cross",) + x, d, GAP_CROSS, used)
        qs.append({"type": "cross", "match": m, "lines": list(c)})
    u = pick(unique_pool, lambda c: ("unique", c), d, GAP_UNIQUE, used, weight=lambda c: 2 if len(c) >= 3 else 1)
    qs.append({"type": "unique", "lines": list(u)})
    out[date] = qs

# From NEW_FROM every day is built by the easier rules. Separate random stream, applied last, so
# days before NEW_FROM stay exactly as published.
#   Q1    a famous line (STARTERS), never the same two days running
#   Q2-4  no more than one Overground line, and if there is one it's Q4
#   Q5-6  no more than one of the two uses the Overground, and never two Overground lines at once
#   Q7    any unique station, Overground included
#   A line comes up in Q1-4 no more than MONTH_SHARE of its stations in a month, so hard mode never runs dry.
OVERGROUND = {"liberty", "lioness", "mildmay", "suffragette", "weaver", "windrush"}
STARTERS = {"victoria": 3, "jubilee": 3, "northern": 3, "central": 3, "piccadilly": 2, "bakerloo": 2, "district": 1}
OG_DAYS = .5          # share of days with an Overground line at Q4
MONTH_SHARE = .5
og = lambda ls: len(OVERGROUND & set(ls))
rng = random.Random(20270101)
last = {}              # when each question was last asked, from the published days only
for d, (date, qs) in enumerate(out.items()):
    if date >= NEW_FROM: break
    for q in qs:
        ls = tuple(q["lines"])
        last[("line", ls[0]) if q["type"] == "line" else ("unique", ls) if q["type"] == "unique" else ("cross", q["match"], ls)] = d
either_pool = [p for p in itertools.combinations(sorted(line_pool), 2) if not atleast[p] and og(p) < 2]
in_zone = collections.Counter(z for s in S for z in s["zone"].split("/") if z.isdigit())
zone_pool = [z for z, n in in_zone.items() if n >= MIN_ZONE]
prev, month = None, collections.Counter()
for d, date in enumerate(out):
    if date < NEW_FROM: continue
    used, ym = set(), date[:7]
    room = lambda l: month[ym, l] < per_line[l] * MONTH_SHARE
    def line(pool, weight=lambda l: 1):
        l = pick([x for x in pool if room(x)], lambda l: ("line", l), d, 1, used, weight)
        month[ym, l] += 1
        return l
    first = line(STARTERS, STARTERS.get)
    mid, tube = [], [l for l in line_pool if l not in OVERGROUND]
    has_og = rng.random() < OG_DAYS
    for _ in range(2 if has_og else 3):
        got = {first, *mid}
        # Circle and H&C share most of their stops, so never both in one day.
        mid.append(line([l for l in tube if l not in got and not (l in ("circle", "hammersmith-city") and got & {"circle", "hammersmith-city"})],
                        weight=lambda l: per_line[l] ** .5))
    mid.sort(key=lambda l: -per_line[l])
    if has_og: mid.append(line([l for l in line_pool if l in OVERGROUND]))
    today = {first, *mid}
    qs = [{"type": "line", "lines": [l]} for l in (first, *mid)]
    m, c = pick(cross_pool, lambda x: ("cross",) + x, d, GAP_CROSS, used)
    qs.append({"type": "cross", "match": m, "lines": list(c)})
    kind = "zone" if prev != "zone" and rng.random() < .6 else "either"
    if kind == "zone":
        qs.append({"type": "zone", "zone": pick(zone_pool, lambda z: ("zone", z), d, 6, used), "lines": []})
    else:
        ok = [p for p in either_pool if not (og(c) and og(p))]
        qs.append({"type": "either", "lines": list(pick([p for p in ok if not today & set(p)] or ok, lambda p: ("either", p), d, GAP_EITHER, used))})
    prev = kind
    u = pick(unique_pool, lambda c: ("unique", c), d, GAP_UNIQUE, used, weight=lambda c: 2 if len(c) >= 3 else 1)
    qs.append({"type": "unique", "lines": list(u)})
    out[date] = qs

json.dump({"version": 1, "start": START.isoformat(), "days": out}, open("data/daily.json", "w"), separators=(",", ":"))
print(f"{len(out)} days from {START}; pools: {len(line_pool)} lines, {len(cross_pool)} crossovers, {len(unique_pool)} unique, {len(either_pool)} never-meet pairs, {len(zone_pool)} zones")
