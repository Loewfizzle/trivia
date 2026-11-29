// THIS WEEK (the owner, Nov 29 — docs/progression.md "THIS WEEK + THE CHAMPION"). PURE (the server + the unit tests; never in the boot graph):
// the dailies' WEEK — Mon–Sun on the 4 am Eastern day line (daily-points.js#weekOfDay = week.js#weekKey).
//   THE RACE  = a player's total DAILY POINTS that week (dp.w[wk].t — pointsStep / pointsRaise keep it) + the TIME that total was reached (`at`):
//               ties = whoever got there first.
//   EACH DAILY = a player's BEST result that week in the daily's own measure (`better` — daily-best.js#BEST_RULES, the cartridges' own word; a lockout /
//               a caught run is a result too, the last of them) + when it was set: ties = the earlier one.
// THE TRUTH is the player's own stats (pstats/{pid}/dp/w/{wk} — { t, g, at, b: { [game]: { s, at, e? } } }), written inside the finish's ONE
// transaction (api/daily.js#finishRun · #raiseRun), a COUNTED result only; THE BOARD's copy beside it (server-only), written right after:
//   week/{wk}/r/{pid}: { t, at } · week/{wk}/b/{game}/{pid}: { s, at, e? } · week/{wk}/full: 1 (the backfill built it whole)
//   progress/champion: { pid, pub: { id, week, pts, at } }   (pub = the ONLY public part — a BOARD id, never a pid: database.rules.json)
import { weekOfDay } from './daily-points.js';
import { BEST_RULES } from './daily-best.js';

export const RACE_SHOW = 10;
/** weeks older than this many back are pruned (the running week + 3 before it stay) */
export const KEEP_WEEKS = 3;
/** the first week whose every finish is recorded as it happens; an earlier one counts only once the BACKFILL built it (week/{wk}/full) */
export const WEEK_FROM = 'w20261130';

const num = v => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const monN = wk => Math.round(Date.UTC(+wk.slice(1, 5), +wk.slice(5, 7) - 1, +wk.slice(7, 9)) / 864e5);
const keyN = (n, c) => { const d = new Date(n * 864e5), p = x => String(x).padStart(2, '0'); return `${c}${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`; };
/** the week `n` weeks before wk (1 = the one before) */
export const weekBack = (wk, n = 1) => keyN(monN(wk) - 7 * n, 'w');
/** a week's seven day keys, Monday first */
export const daysOfWeek = wk => Array.from({ length: 7 }, (_, i) => keyN(monN(wk) + i, 'd'));

/** is score `a` a better WEEK result than `b` (b null = nothing yet) — the daily's own `better`, strictly (a tie keeps the earlier one) */
export function weekBetter(game, a, b) {
  const R = BEST_RULES[game], x = num(a), y = num(b);
  if (!R || x == null) return false;
  if (y == null) return true;
  return R.better === 'low' ? x < y : x > y;
}

/**
 * ONE counted result into the week (PURE, after pointsStep / pointsRaise): dp0 = the points before this result, dp1 = after (or the same when the
 * points did not move — a better score worth no more points still may be the week's best) → the next dp | null (nothing changed).
 * The total moved → `at` = now (the time THIS total was reached: a raised later try moves it); a repeat moves nothing.
 * `late` (THE RELEASE — `now` = when that run finished, not when it was released): the total was reached at the LATER of the two, and the week's best is
 * the earlier of two equal ones — as if the run had counted when it finished.
 */
export function weekStep(dp0, dp1, { game, day, score, now, extra = null, late = false }) {
  const wk = weekOfDay(day), dp = dp1 || dp0, W = dp && dp.w && dp.w[wk];
  if (!W || !(W.t > 0)) return null;
  const was = dp0 && dp0.w && dp0.w[wk], moved = !was || was.t !== W.t;
  const cur = W.b && W.b[game], better = weekBetter(game, score, cur && cur.s) || (late && !!cur && num(cur.s) === num(score) && Number(now) < Number(cur.at || 0));
  if (!moved && !better) return null;
  return { ...dp, w: { ...dp.w, [wk]: { ...W, ...(moved ? { at: late ? Math.max(Number(was && was.at) || 0, Number(now) || 0) : Number(now) || 0 } : {}),
    ...(better ? { b: { ...(W.b || {}), [game]: { s: Number(score), at: Number(now) || 0, ...(extra && typeof extra === 'object' ? { e: extra } : {}) } } } : {}) } } };
}

/** the board's copy of one player's week (paths for a multi-path update) — the truth is the stats', so a later write always heals an earlier one lost */
export function weekPaths(pid, dp, wk) {
  const W = dp && dp.w && dp.w[wk], out = {};
  if (!W || !(W.t > 0)) return out;
  out[`week/${wk}/r/${pid}`] = { t: W.t, at: W.at || 0 };
  for (const [g, b] of Object.entries(W.b || {})) if (BEST_RULES[g]) out[`week/${wk}/b/${g}/${pid}`] = { s: b.s, at: b.at || 0, ...(b.e ? { e: b.e } : {}) };
  return out;
}

/** THE RELEASE: a week the stats no longer keep (the two newest) read back from THE BOARD's copy (r = week/{wk}/r/{pid}, b = { [game]: week/{wk}/b/{game}/{pid} })
 *  + the kept days' points, so a released day is added to the WHOLE week → the dp with that week in it (as it was when the week is still there / never played) */
export function seedWeek(dp, wk, { r = null, b = null } = {}) {
  if (!dp || (dp.w && dp.w[wk])) return dp || null;
  const g = {};
  let t = 0;
  for (const d of daysOfWeek(wk)) for (const [id, p] of Object.entries((dp.d && dp.d[d] && dp.d[d].g) || {})) { t += Number(p) || 0; g[id] = (g[id] || 0) + (Number(p) || 0); }
  t = Math.max(t, num(r && r.t) || 0);
  if (!(t > 0)) return dp;
  const best = Object.fromEntries(Object.entries(b || {}).filter(([id, x]) => BEST_RULES[id] && x && num(x.s) != null).map(([id, x]) => [id, { s: Number(x.s), at: num(x.at) || 0, ...(x.e ? { e: x.e } : {}) }]));
  return { ...dp, w: { ...(dp.w || {}), [wk]: { t, g, ...(num(r && r.at) ? { at: Number(r.at) } : {}), ...(Object.keys(best).length ? { b: best } : {}) } } };
}

const byAt = (a, b) => ((a.at || Infinity) - (b.at || Infinity)) || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0);
/** THE RACE's rows, best first (ties = reached first), without the `out` pids (DON'T COUNT · hidden) — `keep` (the viewer) always stays → [{ k, t, at, rank }] */
export function raceRows(node, { out = new Set(), keep = null } = {}) {
  return Object.entries(node || {}).map(([k, v]) => ({ k, t: num(v && v.t) || 0, at: num(v && v.at) || 0 }))
    .filter(r => r.t > 0 && (r.k === keep || !out.has(r.k))).sort((a, b) => b.t - a.t || byAt(a, b)).map((r, i) => ({ ...r, rank: i + 1 }));
}
/** one daily's week, best first in its own measure (ties = the earlier) → [{ k, s, at, e?, rank }] */
export function bestRows(game, node, { out = new Set(), keep = null } = {}) {
  const R = BEST_RULES[game];
  if (!R) return [];
  const sign = R.better === 'low' ? 1 : -1;
  return Object.entries(node || {}).map(([k, v]) => ({ k, s: num(v && v.s), at: num(v && v.at) || 0, ...(v && v.e ? { e: v.e } : {}) }))
    .filter(r => r.s != null && (r.k === keep || !out.has(r.k))).sort((a, b) => sign * (a.s - b.s) || byAt(a, b)).map((r, i) => ({ ...r, rank: i + 1 }));
}
/** a list cut to the first `n` + the viewer's own row when below them → { rows, me | null } */
export function topAndMe(rows, pid, n = RACE_SHOW) {
  const at = rows.findIndex(r => r.k === pid);
  return { rows: rows.slice(0, n), me: at >= n ? rows[at] : null };
}

/**
 * THE CROWNING's decision (PURE — the body of ONE transaction on progress/champion): cur = the stored record, wk = LAST week, win = { pid, id, t } | null.
 *   already crowned for wk (or later) → undefined (nothing written: two phones, a second run) · a winner → the record · no winner (nobody played) → null
 *   (the old champion's week is over: no record this week). `force` (the owner flagged / un-flagged an account): decided afresh for the same wk.
 */
export function crownStep(cur, { wk, win, now, force = false }) {
  const had = cur && cur.pub && cur.pub.week;
  if (had && (force ? had > wk : had >= wk)) return undefined;
  if (!win) return cur == null ? null : had && had < wk ? null : force ? null : undefined;
  const same = cur && cur.pid === win.pid && cur.pub && cur.pub.week === wk;
  return same ? undefined : { pid: win.pid, pub: { id: win.id, week: wk, pts: win.t, at: Number(now) || 0 } };
}

/**
 * THE BACKFILL (PURE) of ONE player's week from the KEPT numbers: dp = pstats.dp, recs = { [game]: { [day]: { s, at?, e? } } } — the COUNTED results of
 * that week's days. The total = dp's own (its days' points), its time = the stored one, else the latest KNOWN finish of the week (else 0 — unknown);
 * the bests merged with what is stored by the daily's own rule. Idempotent. → { dp (or null: unchanged), t, unknown (no finish time known) }
 */
export function weekFill(dp, wk, recs) {
  const days = daysOfWeek(wk), W0 = dp && dp.w && dp.w[wk];
  let t = 0;
  const g = {};
  for (const d of days) { const D = dp && dp.d && dp.d[d]; if (!D) continue; for (const [id, p] of Object.entries(D.g || {})) { t += Number(p) || 0; g[id] = (g[id] || 0) + (Number(p) || 0); } }
  if (W0 && W0.t > t) { t = W0.t; Object.assign(g, W0.g || {}); }
  if (!(t > 0)) return { dp: null, t: 0, unknown: false };
  let last = 0;
  const b = { ...((W0 && W0.b) || {}) };
  for (const [id, byDay] of Object.entries(recs || {})) {
    if (!BEST_RULES[id]) continue;
    for (const d of days) {
      const r = byDay && byDay[d];
      if (!r || num(r.s) == null) continue;
      if (num(r.at) > last) last = Number(r.at);
      if (weekBetter(id, r.s, b[id] && b[id].s)) b[id] = { s: Number(r.s), at: num(r.at) || 0, ...(r.e ? { e: r.e } : {}) };
    }
  }
  const at = (W0 && W0.t === t && W0.at) || last || 0;
  const W = { t, g, ...(at ? { at } : {}), ...(Object.keys(b).length ? { b } : {}) };
  const same = W0 && JSON.stringify(sortKeys(W)) === JSON.stringify(sortKeys(W0));
  if (same) return { dp: null, t, unknown: !at };
  const w = { ...((dp && dp.w) || {}), [wk]: W };
  for (const k of Object.keys(w).sort().slice(0, -2)) delete w[k];
  return { dp: { ...dp, w }, t, unknown: !at };
}
const sortKeys = o => (o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sortKeys(o[k])])) : o);
