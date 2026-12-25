// THIS WEEK (the owner, Nov 29 — docs/progression.md "THIS WEEK + THE CHAMPION"). PURE (the server + the unit tests; never in the boot graph):
// the dailies' WEEK — Mon–Sun on the 4 am Eastern day line (daily-points.js#weekOfDay = week.js#weekKey).
//   THE RACE  = the player's BEST 5 DAYS of the 7 (`raceOf` — the ONE rule: the finish, the copy, the backfill, the release, the crowning) + the TIME that
//               total was reached (`at`): ties = whoever got there first. A week before BEST_FROM: the sum of all its days (dp.w[wk].t), as it was.
//   EACH DAILY = THE AVERAGE OF THE PLAYER'S BEST 5 DAYS of it (`avgOf` — ONE rule too; ranked from RANK_DAYS days played, 1–2 days listed below). A week
//               before BEST_FROM: the BEST result that week in the daily's own measure (`better` — daily-best.js#BEST_RULES, the cartridges' own word; a
//               lockout / a caught run is a result too, the last of them) + when it was set: ties = the earlier one.
// THE TRUTH is the player's own stats (pstats/{pid}/dp: the days' points d/{day}, the week w/{wk} — { t (the SUM), g, at (THE RACE's), dt: { [day]: when
// that day's points were reached }, d?: { [day]: pts } (a seeded old week's days the stats no longer keep), b: { [game]: { s, at, e? } } (the week's best), ds: { [game]: { [day]: { s, at } } } }), written inside
// the finish's ONE transaction (api/daily.js#finishRun · #raiseRun), a COUNTED result only; THE BOARD's copy beside it (server-only), right after:
//   week/{wk}/r/{pid}: { t, at, d?: { [day]: { t, at } } } · week/{wk}/b/{game}/{pid}: { s, at, e?, d?: { [day]: { s, at } } } · week/{wk}/full: 1 (the backfill built it whole)
//   progress/champion: { pid, pub: { id, week, pts, at }, log: { [wk]: pid } }   (pub = the ONLY public part — a BOARD id, never a pid: database.rules.json;
//     log = THE CROWN COUNT's ledger, server-only: every week's winner, so a player's crowns = the weeks with their name — never counted twice)
import { weekOfDay, bonusOf } from './daily-points.js';
import { DAILIES } from '../config.js';
import { BEST_RULES } from './daily-best.js';
import { turnDay } from './week.js';
import { altWeek } from './alt-pairs.js';   // (BREACH P4a — THE ALTERNATING PAIRS: a pair's games take the pair's 3 / 2 from its switch week)

export const RACE_SHOW = 10;
/** weeks older than this many back are pruned (the running week + 3 before it stay) */
export const KEEP_WEEKS = 3;
/** the first week whose every finish is recorded as it happens; an earlier one counts only once the BACKFILL built it (week/{wk}/full) */
export const WEEK_FROM = 'w20261130';
/** THE CHAMPION'S WEEK (the owner, Nov 29): from this week THE RACE counts each player's best 5 days of the 7 — the weeks before keep the sum */
export const BEST_FROM = 'w20261130', BEST_DAYS = 5;

const num = v => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const monN = wk => Math.round(Date.UTC(+wk.slice(1, 5), +wk.slice(5, 7) - 1, +wk.slice(7, 9)) / 864e5);
const keyN = (n, c) => { const d = new Date(n * 864e5), p = x => String(x).padStart(2, '0'); return `${c}${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`; };
/** the week `n` weeks before wk (1 = the one before) */
export const weekBack = (wk, n = 1) => keyN(monN(wk) - 7 * n, 'w');
/** a week's seven day keys, Monday first */
export const daysOfWeek = wk => Array.from({ length: 7 }, (_, i) => keyN(monN(wk) + i, 'd'));

// ---- EACH DAILY: THE AVERAGE OF YOUR BEST 5 DAYS
/** days played to be ranked (fewer = listed below: 1 OF 3 DAYS · 2 OF 3 DAYS) */
export const RANK_DAYS = 3;
/** a stored score → the number that is averaged, the daily's own measure. A FAILED day counts too, as the worst a finished one can be + a little: THE
 *  PASSWORD locked out = 13 guesses (one door open) / 14 (none) · COAST CLEAR caught = 20:00 (a clear counts 15:00 at most) */
export const MEASURE = Object.freeze({
  password: s => (s < 100 ? s : s < 200 ? 13 : 14), coastclear: s => (s >= 10000 ? 1200 : Math.min(900, s)), drop: s => Math.floor(s / 1000) / 10,
  jaywalk: s => Math.floor(s / 1e5), highrise: s => Math.floor(s / 1e8), freefall: s => Math.floor(s / 1e5),
  glow: s => Math.floor(s / 1e7),   // (GLOW WORDS DAILY A — its POINTS: js/games/glow/rules.js#glowScore)
  breach: s => s,   // (BREACH P4a — its POINTS, 10 … 100: js/games/breach/daily.js)
  borderline: s => s,   // (BORDERLINE DAILY A — its right answers, 0 … 20)
  sideways: s => Math.floor(s / 1e4),   // (THE SIDEWAYS DAILY A — its CORNERS: api/_lib/sideways-tries.js#swScore = corners × 1e4 + PERFECT)
});
// ---- THE PAIR's WEEKLY RULE (GLOW WORDS DAILY A — the owner, Dec 8): GLOW WORDS + COAST CLEAR share one slot (THE PAIR SCHEDULE — 3 or 4 days a week
//      each), so each averages its BEST 3 days, ranked from 2 days played; every other daily keeps 5 / 3. COAST CLEAR's turns from PAIR_FROM — the week
//      OF GLOW WORDS' go-live (its row's `liveFrom` — DAILY B, the owner Dec 9: "best 3 from this week"; DAILY A had the Monday after) — every week
//      before it keeps 5 / 3, exactly as it was. No go-live = none.
export const PAIR_DAYS = Object.freeze({ best: 3, rank: 2 });
export const pairFrom = (row = DAILIES.find(d => d.id === 'glow')) => (row && /^d\d{8}$/.test(String(row.liveFrom || '')) ? weekOfDay(String(row.liveFrom)) : null);
export const PAIR_FROM = pairFrom();
/** THE SIDEWAYS DAILY A — THE SECOND PAIR (the owner, Dec 11): SIDEWAYS + THE DROP share THE DROP's slot — each = its best 3 days, ranked from 2; THE
 *  DROP's turns from SW_PAIR_FROM (the week of SIDEWAYS' go-live — its row's `liveFrom`; none yet = none: THE DROP keeps 5 / 3, every earlier week too) */
export const SW_PAIR_FROM = pairFrom(DAILIES.find(d => d.id === 'sideways'));
/** one daily's week rule → { best: the days averaged, rank: the days to be ranked } */
export function weekRule(game, wk, from = PAIR_FROM, swFrom = SW_PAIR_FROM) {
  const aw = altWeek(game);   // (BREACH P4a: an ALTERNATING pair's two games play every other day from its switch — the pair's 3 / 2 from that week; no switch = no change)
  if (aw && String(wk) >= aw) return PAIR_DAYS;
  if (game === 'glow' || game === 'sideways' || (game === 'coastclear' && from && String(wk) >= from) || (game === 'drop' && swFrom && String(wk) >= swFrom)) return PAIR_DAYS;
  return { best: BEST_DAYS, rank: RANK_DAYS };
}
const sortedBest = (game, list, n) => [...list].sort((a, b) => (weekBetter(game, a.s, b.s) ? -1 : weekBetter(game, b.s, a.s) ? 1 : 0)).slice(0, n).map(x => MEASURE[game](Number(x.s)));
/** one player's days of one daily ({ [day]: { s, at } }) → { v: the average of the best `n` days (weekRule — 5, the pair's 3), n: the days played, at:
 *  when that average was reached } | null (none) — a day outside the best ones changes nothing but n */
export function avgOf(game, days, best = BEST_DAYS) {
  const list = Object.values(days || {}).filter(x => x && num(x.s) != null);
  if (!MEASURE[game] || !list.length) return null;
  const top = sortedBest(game, list, best), sig = top.join(), v = top.reduce((a, x) => a + x, 0) / top.length;
  let at = 0;
  for (const T of [...new Set(list.map(x => Number(x.at) || 0))].sort((a, b) => a - b)) { at = T; if (sortedBest(game, list.filter(x => (Number(x.at) || 0) <= T), best).join() === sig) break; }
  return { v, n: list.length, at };
}
/** the days of one daily out of a player's week (a result from before the days were kept = the week's best, on its own day) */
export function daysOf(W, game, wk) {
  const ds = W && W.ds && W.ds[game], b = W && W.b && W.b[game];
  if (ds || !b || num(b.s) == null) return ds || {};
  const all = daysOfWeek(wk), k = b.at ? turnDay(Number(b.at)) : all[0];
  return { [all.includes(k) ? k : all[0]]: { s: b.s, at: b.at || 0 } };
}

// ---- BEST 5 OF 7 (THE ONE RULE)
/** (game = one daily alone: its own points a day — THE BOARD's daily boards; null = all of them, THE RACE)
 *  a player's days of one week: { [day]: { t, at } } — the points from the kept days (dp.d; a seeded week's own `d` for the days no longer kept), the time
 *  each day's points were reached (`dt`; a day from before it was kept = the week's `at`).
 *  THE PLACE BONUS (the owner, Dec 18–19 — daily-points.js#placesOf): THE RACE's day total = its dailies' points + that day's places (`pb`, settled by
 *  the server once the day is over) — never one daily's own (`game`); a settle never moves a day's time (`dt` — when its RUNS reached it) */
export function raceDays(dp, wk, game = null) {
  const W = (dp && dp.w && dp.w[wk]) || {}, out = {};
  for (const day of daysOfWeek(wk)) {
    const D = dp && dp.d && dp.d[day], g = D && D.g ? Object.values(D.g).reduce((a, p) => a + (Number(p) || 0), 0) : 0;
    if (game) { const p = D && D.g && num(D.g[game]); if (p > 0) out[day] = { t: p, at: num(W.dt && W.dt[day]) || num(W.at) || 0 }; continue; }
    const t = D ? (g || num(D.t) || 0) + bonusOf(D) : num(W.d && W.d[day]) || 0;
    if (t > 0) out[day] = { t, at: num(W.dt && W.dt[day]) || num(W.at) || 0 };
  }
  return out;
}
const best5 = list => list.map(x => x.t).sort((a, b) => b - a).slice(0, BEST_DAYS).reduce((a, t) => a + t, 0);
/** the days → { t: the best 5 days' points, at: when that total was first reached (0 = unknown) } — a later better day replaces a lower one and moves `at`;
 *  a day outside the best 5 changes nothing */
export function raceOf(days) {
  const list = Object.values(days || {}).filter(x => x && x.t > 0), t = best5(list);
  let at = 0;
  for (const T of [...new Set(list.map(x => Number(x.at) || 0))].sort((a, b) => a - b)) { at = T; if (best5(list.filter(x => (Number(x.at) || 0) <= T)) === t) break; }
  return { t, at };
}
/** one player's RACE standing of a week → { t, at } (t 0 = not in it); `game` = the same rule over one daily's points (THE BOARD) */
export function raceTotal(dp, wk, game = null) {
  const W = dp && dp.w && dp.w[wk];
  if (!W || !(W.t > 0)) return { t: 0, at: 0 };
  if (game) { const s = num(W.g && W.g[game]) || 0, b = wk < BEST_FROM ? null : raceOf(raceDays(dp, wk, game)); return b && b.t > 0 ? b : { t: s, at: W.at || 0 }; }
  return wk < BEST_FROM ? { t: W.t, at: W.at || 0 } : raceOf(raceDays(dp, wk));
}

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
 * The RACE total moved → `at` = now (the time THIS total was reached: a raised later try moves it); a repeat, a day outside the best 5, moves nothing.
 * `late` (THE RELEASE — `now` = when that run finished, not when it was released): that day's points were reached at the LATER of the two, and the week's
 * best is the earlier of two equal ones — as if the run had counted when it finished.
 */
export function weekStep(dp0, dp1, { game, day, score, now, extra = null, late = false }) {
  const wk = weekOfDay(day), dp = dp1 || dp0, W = dp && dp.w && dp.w[wk];
  if (!W || !(W.t > 0)) return null;
  const was = dp0 && dp0.w && dp0.w[wk], moved = !was || was.t !== W.t;
  const cur = W.b && W.b[game], better = weekBetter(game, score, cur && cur.s) || (late && !!cur && num(cur.s) === num(score) && Number(now) < Number(cur.at || 0));
  // (the day's own result: the average's days — from BEST_FROM)
  const days = wk >= BEST_FROM && BEST_RULES[game] ? daysOf(W, game, wk) : null, dn = days && days[day];
  const kept = days && (!dn || weekBetter(game, score, dn.s) || (late && num(dn.s) === num(score) && Number(now) < Number(dn.at || 0))) && num(score) != null ? { ...days, [day]: { s: Number(score), at: Number(now) || 0 } } : null;
  if (!moved && !better && !kept) return null;
  let when = {};
  if (moved && wk < BEST_FROM) when = { at: late ? Math.max(Number(was && was.at) || 0, Number(now) || 0) : Number(now) || 0 };
  else if (moved) {
    // (every day's own time kept — the days from before `dt` at the week's old `at` — so the total's time is exact whatever day comes or goes)
    const d0 = raceDays(dp0, wk), d1 = raceDays(dp, wk), n = Number(now) || 0, dt = {};
    for (const [k, x] of Object.entries(d1)) {
      const a = d0[k], at = a && a.t === x.t ? a.at : late ? Math.max((a && a.at) || 0, n) : n;
      x.at = at;
      if (at) dt[k] = at;
    }
    when = { dt, at: raceOf(d1).at };
  }
  return { ...dp, w: { ...dp.w, [wk]: { ...W, ...when, ...(kept ? { ds: { ...(W.ds || {}), [game]: kept } } : {}),
    ...(better ? { b: { ...(W.b || {}), [game]: { s: Number(score), at: Number(now) || 0, ...(extra && typeof extra === 'object' ? { e: extra } : {}) } } } : {}) } } };
}

/** the board's copy of one player's week (paths for a multi-path update) — the truth is the stats', so a later write always heals an earlier one lost */
export function weekPaths(pid, dp, wk) {
  const W = dp && dp.w && dp.w[wk], out = {};
  if (!W || !(W.t > 0)) return out;
  const R = raceTotal(dp, wk);
  if (!(R.t > 0)) return out;
  out[`week/${wk}/r/${pid}`] = { t: R.t, at: R.at, ...(wk < BEST_FROM ? {} : { d: raceDays(dp, wk) }) };
  for (const [g, b] of Object.entries(W.b || {})) if (BEST_RULES[g]) out[`week/${wk}/b/${g}/${pid}`] = { s: b.s, at: b.at || 0, ...(b.e ? { e: b.e } : {}), ...(wk < BEST_FROM ? {} : { d: daysOf(W, g, wk) }) };
  return out;
}

/** THE RELEASE: a week the stats no longer keep (the two newest) read back from THE BOARD's copy (r = week/{wk}/r/{pid}, b = { [game]: week/{wk}/b/{game}/{pid} })
 *  + the kept days' points, so a released day is added to the WHOLE week → the dp with that week in it (as it was when the week is still there / never played) */
export function seedWeek(dp, wk, { r = null, b = null } = {}) {
  if (!dp || (dp.w && dp.w[wk])) return dp || null;
  const g = {};
  let t = 0;
  for (const d of daysOfWeek(wk)) for (const [id, p] of Object.entries((dp.d && dp.d[d] && dp.d[d].g) || {})) { t += Number(p) || 0; g[id] = (g[id] || 0) + (Number(p) || 0); }
  // (best 5 of 7: the copy keeps every day — the ones the stats no longer keep come back from it)
  const rd = wk >= BEST_FROM && r && r.d && typeof r.d === 'object' ? r.d : null, d = {}, dt = {};
  if (rd) for (const k of daysOfWeek(wk)) { const x = rd[k]; if (!x || !(num(x.t) > 0)) continue; if (!(dp.d && dp.d[k])) { d[k] = Number(x.t); t += d[k]; } if (num(x.at)) dt[k] = Number(x.at); }
  t = Math.max(t, num(r && r.t) || 0);
  if (!(t > 0)) return dp;
  const best = Object.fromEntries(Object.entries(b || {}).filter(([id, x]) => BEST_RULES[id] && x && num(x.s) != null).map(([id, x]) => [id, { s: Number(x.s), at: num(x.at) || 0, ...(x.e ? { e: x.e } : {}) }]));
  const ds = wk < BEST_FROM ? {} : Object.fromEntries(Object.entries(b || {}).filter(([id, x]) => BEST_RULES[id] && x && x.d).map(([id, x]) => [id, x.d]));
  return { ...dp, w: { ...(dp.w || {}), [wk]: { t, g, ...(num(r && r.at) ? { at: Number(r.at) } : {}), ...(Object.keys(d).length ? { d } : {}), ...(Object.keys(dt).length ? { dt } : {}), ...(Object.keys(best).length ? { b: best } : {}), ...(Object.keys(ds).length ? { ds } : {}) } } };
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
/** one daily's week from BEST_FROM: THE AVERAGE (avgOf) — the ranked ones best first (ties = reached first), then the players under RANK_DAYS days (no rank),
 *  the most days first → [{ k, v, n, at, rank | null }] */
export function avgRows(game, node, { out = new Set(), keep = null, wk = BEST_FROM } = {}) {
  const R = BEST_RULES[game];
  if (!R || !MEASURE[game]) return [];
  const sign = R.better === 'low' ? 1 : -1;
  const RL = weekRule(game, wk), of = RL.rank !== RANK_DAYS ? { of: RL.rank } : {};   // (GLOW WORDS DAILY A — THE PAIR's 3 / 2: `of` = the days to be ranked)
  const all = Object.entries(node || {}).filter(([k]) => k === keep || !out.has(k)).map(([k, x]) => ({ k, ...(avgOf(game, daysOf({ ds: x && x.d ? { [game]: x.d } : null, b: { [game]: x } }, game, wk), RL.best) || { n: 0 }) })).filter(r => r.n > 0);
  const by = (a, b) => sign * (a.v - b.v) || byAt(a, b), ranked = all.filter(r => r.n >= RL.rank).sort(by);
  return [...ranked.map((r, i) => ({ ...r, rank: i + 1 })), ...all.filter(r => r.n < RL.rank).sort((a, b) => b.n - a.n || by(a, b)).map(r => ({ ...r, rank: null, ...of }))];
}
/** a daily's week rows by the week's own rule */
export const dailyRows = (game, node, wk, o = {}) => (wk < BEST_FROM ? bestRows(game, node, o) : avgRows(game, node, { ...o, wk }));
/** places re-counted after rows were left out (an unranked row keeps none) */
export const reRank = rows => { let n = 0; return rows.map(r => (r.rank == null ? r : { ...r, rank: ++n })); };
/** a list cut to the first `n` + the viewer's own row when below them → { rows, me | null } */
export function topAndMe(rows, pid, n = RACE_SHOW) {
  const at = rows.findIndex(r => r.k === pid);
  return { rows: rows.slice(0, n), me: at >= n ? rows[at] : null };
}

/**
 * THE CROWNING's decision (PURE — the body of ONE transaction on progress/champion): cur = the stored record, wk = LAST week, win = { pid, id, t } | null.
 *   already crowned for wk (or later) → undefined (nothing written: two phones, a second run) · a winner → the record · no winner (nobody played) → null
 *   (the old champion's week is over: no record this week). `force` (the owner flagged / un-flagged an account): decided afresh for the same wk.
 *   THE CROWN COUNT's ledger (`log`) moves in the SAME transaction: the week's winner written, moved or taken away — the old weeks stay for good.
 */
const logOf = cur => (cur && cur.log) || (cur && cur.pid && cur.pub && cur.pub.week ? { [cur.pub.week]: cur.pid } : {});
export function crownStep(cur, { wk, win, now, force = false }) {
  const had = cur && cur.pub && cur.pub.week;
  if (had && (force ? had > wk : had >= wk)) return undefined;
  const log = { ...logOf(cur) };
  if (!win) {
    if (cur == null) return null;
    if (!(had && had < wk) && !force) return undefined;
    delete log[wk];
    return Object.keys(log).length ? { log } : null;
  }
  if (cur && cur.pid === win.pid && had === wk) return undefined;
  return { pid: win.pid, pub: { id: win.id, week: wk, pts: win.t, at: Number(now) || 0 }, log: { ...log, [wk]: win.pid } };
}
/** THE CROWN COUNT's back-fill (PURE — the body of a transaction on the same record): the ledger made whole — the record's own crown, + weeks known to have
 *  been crowned before the ledger existed (`extra` = { [wk]: pid }); a week already in it is never changed → the next record | undefined (nothing new) */
export function crownLogStep(cur, extra = {}) {
  const log0 = (cur && cur.log) || {}, log = { ...extra, ...logOf(cur), ...log0 };
  if (cur && cur.pid && cur.pub && cur.pub.week && !log0[cur.pub.week]) log[cur.pub.week] = cur.pid;
  return Object.keys(log).length === Object.keys(log0).length ? undefined : { ...(cur || {}), log };
}
/** a player's weekly crowns off the ledger */
export const crownCount = (rec, pid) => Object.values((rec && rec.log) || {}).filter(p => p === pid).length;

/**
 * THE BACKFILL (PURE) of ONE player's week from the KEPT numbers: dp = pstats.dp, recs = { [game]: { [day]: { s, at?, e? } } } — the COUNTED results of
 * that week's days. The total = dp's own (its days' points — THE RACE's rule: raceOf), its time = the stored one, else the latest KNOWN finish of each day
 * (else 0 — unknown); the bests merged with what is stored by the daily's own rule. Idempotent. → { dp (or null: unchanged), t (THE RACE's), unknown }
 */
export function weekFill(dp, wk, recs) {
  const days = daysOfWeek(wk), W0 = dp && dp.w && dp.w[wk];
  let t = 0;
  const g = {};
  for (const d of days) { const D = dp && dp.d && dp.d[d]; if (!D) continue; for (const [id, p] of Object.entries(D.g || {})) { t += Number(p) || 0; g[id] = (g[id] || 0) + (Number(p) || 0); } }
  if (W0 && W0.t > t) { t = W0.t; Object.assign(g, W0.g || {}); }
  if (!(t > 0)) return { dp: null, t: 0, unknown: false };
  let last = 0;
  const lastOf = {};
  const b = { ...((W0 && W0.b) || {}) }, ds = {};
  if (wk >= BEST_FROM) for (const id of Object.keys((W0 && W0.b) || {})) { const x = daysOf(W0, id, wk); if (Object.keys(x).length) ds[id] = { ...x }; }
  for (const [id, byDay] of Object.entries(recs || {})) {
    if (!BEST_RULES[id]) continue;
    for (const d of days) {
      const r = byDay && byDay[d];
      if (!r || num(r.s) == null) continue;
      if (num(r.at) > last) last = Number(r.at);
      if (num(r.at) > (lastOf[d] || 0)) lastOf[d] = Number(r.at);
      if (wk >= BEST_FROM) { const x = (ds[id] ||= {}); if (!x[d] || weekBetter(id, r.s, x[d].s)) x[d] = { s: Number(r.s), at: num(r.at) || 0 }; }
      if (weekBetter(id, r.s, b[id] && b[id].s)) b[id] = { s: Number(r.s), at: num(r.at) || 0, ...(r.e ? { e: r.e } : {}) };
    }
  }
  let at = (W0 && W0.t === t && W0.at) || last || 0, race = t, dt = null;
  if (wk >= BEST_FROM) {
    // (each day's time: the stored one; a week recorded before `dt` was kept = its own `at`; else that day's latest known finish)
    const D1 = raceDays({ ...dp, w: { [wk]: { ...(W0 || {}), t } } }, wk), old = W0 && W0.t === t && W0.at;
    dt = {};
    for (const [k, x] of Object.entries(D1)) { x.at = num(W0 && W0.dt && W0.dt[k]) || (old ? Number(W0.at) : 0) || lastOf[k] || 0; if (x.at) dt[k] = x.at; }
    ({ t: race, at } = raceOf(D1));
  }
  const W = { t, g, ...(at ? { at } : {}), ...(dt && Object.keys(dt).length ? { dt } : {}), ...(W0 && W0.d ? { d: W0.d } : {}), ...(Object.keys(b).length ? { b } : {}), ...(Object.keys(ds).length ? { ds } : {}) };
  const same = W0 && JSON.stringify(sortKeys(W)) === JSON.stringify(sortKeys(W0));
  if (same) return { dp: null, t: race, unknown: !at };
  const w = { ...((dp && dp.w) || {}), [wk]: W };
  for (const k of Object.keys(w).sort().slice(0, -2)) delete w[k];
  return { dp: { ...dp, w }, t: race, unknown: !at };
}
const sortKeys = o => (o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sortKeys(o[k])])) : o);
