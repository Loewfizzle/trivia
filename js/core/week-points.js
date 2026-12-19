// THE POINTS BREAKDOWN (THE PLAYERS' PASS — the owner, Dec 15: "players asked" — docs/progression.md "THE POINTS BREAKDOWN"). PURE (the server +
// the unit tests + the previews' samples; never in the boot graph): ONE player's week of THE RACE, by daily and by day, from the SAME stats THE RACE
// is made from (pstats/{pid}/dp — js/core/weekly.js#raceTotal): THE RACE drops whole DAYS (the best BEST_DAYS day totals of 7), never single games, so
//   · each daily's points over the WHOLE week (every day's `dp.d[day].g[game]` — the points the finish stored: daily-points.js#dailyPoints, never
//     re-scored here) — a daily not played this week = null ("—");
//   · the 7 days (Monday first): each day's total (weekly.js#raceDays — THE RACE's own rule) + `c` = counted (one of the best 5);
//   · the dropped days: how many + their points; · the TOTAL = THE RACE's number (raceTotal — the same function the row is written from).
// THE RULE CHECK (tests/week-points.test.mjs): the daily rows − the dropped points = the TOTAL = raceTotal(dp, wk).t, always. A week before BEST_FROM
// (the sum of every day): nothing dropped (`sum`). A day's points no daily can be named for (a seeded old week's day the stats no longer keep) =
// `other` (so the rows still add up) — never in the running week (the stats keep 16 days).
import { raceDays, raceTotal, daysOfWeek, BEST_FROM, BEST_DAYS } from './weekly.js';
import { RESCORE_WEEK, POINTS_MAX, bonusOf } from './daily-points.js';

const num = v => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));

/**
 * dp = pstats/{pid}/dp ({ d: { [day]: { g: { game: pts }, t } }, w: { [wk]: { t, … } } }) · wk = the week · games = the dailies to list, in the
 * tickets' order (a daily with points this week that isn't listed is added after them — the rows always add up)
 * → { games: [{ id, p | null }], days: [{ d, t, c }], drop: { n, t }, total, sum?, other? }
 */
// THE RESCORE (Dec 17 — docs/games/plan.md "THE RESCORE"):
//   · TAP A DAY: every played day carries its breakdown `g` ({ game: pts } — the points each finish stored; they sum to the day's `t`), sent with
//     the sheet (a tap loads nothing);
//   · THE OUT OF — only from RESCORE_WEEK on (never on a week scored with the old curves): `live` = { [day]: [the dailies on that day's own list] }
//     for the days of this week up to today (the SERVER's — api/daily.js#weekLive) → `of: 1` + each daily's `mx` = 100 × the days it was live so
//     far (none yet = no `mx`: "—") + each such day's `mx` = 100 × its own list, `on` = that list. The phone multiplies nothing.
// THE PLACE BONUS (the owner, Dec 18–19 — daily-points.js#placesOf): a day's total = its dailies' points + its places (`pb`, the server's settle) —
//   · each played day with a place carries `b` = [{ id, n: the place, p: its points }] (the tickets' order) — TAP A DAY's "1ST · THE PASSWORD +15" —
//     and `bt` = their sum (the PLACE BONUS row on that day: the phone adds nothing);
//   · `bonus` = the week's places summed (the dropped days in, as every daily row) — the sheet's PLACE BONUS row; the dropped line takes a dropped
//     day's places with it (whole days). The rows add up: the dailies + `bonus` (+ `other`) − the dropped = the TOTAL.
export function pointsOf(dp, wk, { games = [], live: lists = null } = {}) {
  const W = dp && dp.w && dp.w[wk], live = !!(W && W.t > 0);
  const all = daysOfWeek(wk), raced = live ? raceDays(dp, wk) : {};
  const per = {}, order = [...games];
  let named = 0, bonus = 0;
  for (const day of all) {
    if (!raced[day]) continue;
    const b = bonusOf(dp.d && dp.d[day]);
    bonus += b; named += b;
    const g = (dp.d && dp.d[day] && dp.d[day].g) || {};
    for (const [id, p] of Object.entries(g)) {
      const v = num(p);
      if (!(v > 0)) continue;
      per[id] = (per[id] || 0) + v; named += v;
      if (!order.includes(id)) order.push(id);
    }
  }
  const sum = wk < BEST_FROM;
  // (the counted days: the highest totals first; equal totals → the EARLIER day counts, the later one is the one dropped)
  const played = all.filter(d => raced[d]).map((d, i) => ({ d, t: raced[d].t, i })).sort((a, b) => b.t - a.t || a.i - b.i);
  const counted = new Set((sum ? played : played.slice(0, BEST_DAYS)).map(x => x.d));
  const of = !!lists && wk >= RESCORE_WEEK;
  const placesOn = d => { const pb = (dp.d && dp.d[d] && dp.d[d].pb) || {}; return Object.entries(pb).filter(([, v]) => v && num(v.p) > 0).map(([id, v]) => ({ id, n: num(v.n) || 0, p: Number(v.p) })).sort((a, b) => ((order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99)) || a.n - b.n); };
  const dayG = d => { const g = (dp.d && dp.d[d] && dp.d[d].g) || {}, o = {}; for (const [id, p] of Object.entries(g)) { const v = num(p); if (v > 0) o[id] = v; } return o; };
  const days = all.map(d => {
    const x = { d, t: raced[d] ? raced[d].t : 0, c: counted.has(d) ? 1 : 0 };
    if (raced[d]) { const g = dayG(d); if (Object.keys(g).length) x.g = g; const b = placesOn(d); if (b.length) { x.b = b; x.bt = bonusOf(dp.d[d]); } }
    const on = of && Array.isArray(lists[d]) ? lists[d] : null;
    if (on && on.length) { x.on = on; x.mx = POINTS_MAX * on.length; }
    return x;
  });
  const kept = days.filter(x => x.c).reduce((a, x) => a + x.t, 0), whole = days.reduce((a, x) => a + x.t, 0);
  const total = live ? raceTotal(dp, wk).t : 0;
  const dropped = days.filter(x => x.t > 0 && !x.c);
  const other = whole - named;
  // (THE OUT OF: a daily's max = 100 × the days on whose list it was — so far, today in)
  const mxOf = id => days.filter(x => x.on && x.on.includes(id)).length * POINTS_MAX;
  return {
    games: order.map(id => { const mx = of ? mxOf(id) : 0; return { id, p: per[id] > 0 ? per[id] : null, ...(mx > 0 ? { mx } : {}) }; }),
    days, drop: { n: dropped.length, t: whole - kept }, total,
    ...(bonus > 0 ? { bonus } : {}), ...(sum ? { sum: 1 } : {}), ...(other > 0 ? { other } : {}), ...(of ? { of: 1, pm: POINTS_MAX } : {}),   // (pm: one daily's max on a day — TAP A DAY's "/ 100")
  };
}

/** THE RULE CHECK (the tests + the server's own guard): the daily rows (+ the PLACE BONUS + `other`) − the dropped points = the TOTAL; every day =
 *  its dailies + its places → true | false */
export function addsUp(b) {
  if (!b) return false;
  const rows = (b.games || []).reduce((a, g) => a + (Number(g.p) || 0), 0) + (Number(b.bonus) || 0) + (Number(b.other) || 0);
  for (const x of b.days || []) if (x.g && x.t !== Object.values(x.g).reduce((a, v) => a + (Number(v) || 0), 0) + (x.b || []).reduce((a, v) => a + (Number(v.p) || 0), 0)) return false;
  const days = (b.days || []).reduce((a, x) => a + (Number(x.t) || 0), 0), kept = (b.days || []).filter(x => x.c).reduce((a, x) => a + (Number(x.t) || 0), 0);
  return rows === days && rows - (b.drop ? b.drop.t : 0) === b.total && kept === b.total;
}

/** "2 LOWEST DAYS DROPPED" / "1 LOWEST DAY DROPPED" | '' (nothing dropped) */
export const dropLine = n => (n > 0 ? `${n} LOWEST ${n === 1 ? 'DAY' : 'DAYS'} DROPPED` : '');
