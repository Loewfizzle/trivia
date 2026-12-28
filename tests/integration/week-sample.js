// THIS WEEK — sample answers for daily-preview.html (&scope=week) + the e2e's FIT checks: the REAL server shape (api/_lib/week.js#weekView) built through the
// REAL pure rules (js/core/weekly.js) from a made-up week of results — public faces (board ids), you, your friends. PURE (no DOM).
//   weekSample({ faces, me, friends, games, rank, champ, empty, solo }) → the `week` answer
import { raceRows, dailyRows, reRank, topAndMe, daysOfWeek, raceTotal } from '../../js/core/weekly.js';
import { pointsOf } from '../../js/core/week-points.js';
import { placeStep, RESCORE_WEEK } from '../../js/core/daily-points.js';

let WK = 'w20261207', WDAY = 'd20261213';   // (a week of the averages — w20261130 on)
/** THE RESCORE (Dec 17): the sample's week — `wpnew` = THE RESCORE's first week (its sheet shows the OUT OF: every daily on every day's list, the
 *  week up to its Sunday) — call before weekSample */
let BIG = false;
export function setSampleWeek(wk = 'w20261207', day = 'd20261213', { big = false } = {}) { WK = wk; WDAY = day; BIG = big; }
/** (THE RESCORE's FRESH-EYES REVIEW #1 — `wpbig`: every sheet = a full week of 3-digit days, two of them DROPPED (201 + 190) — the widest day
 *  line there is; the generated weeks never drop a 3-digit day) */
function bigWeek(games) {
  const T = [312, 288, 201, 330, 276, 190, 298], d = {};
  daysOfWeek(WK).forEach((day, i) => { const g = {}, q = Math.floor(T[i] / games.length); games.forEach((id, k) => { g[id] = q + (k === 0 ? T[i] - q * games.length : 0); }); d[day] = { g, t: T[i] }; });
  // (THE PLACE BONUS: a 1st on Monday (counted) and THREE places on the dropped Wednesday (201 + 30 — still dropped: the busiest day, its lines struck))
  const DAYS = daysOfWeek(WK);
  d[DAYS[0]].pb = { [games[0]]: { n: 1, p: 15 } };
  d[DAYS[2]].pb = Object.fromEntries(games.slice(0, 3).map((id, k) => [id, { n: k + 1, p: [15, 10, 5][k] }]));
  return { d, w: { [WK]: { t: T.reduce((a, x) => a + x, 0), at: T0 } } };
}
const H = 3600e3, T0 = Date.UTC(2026, 10, 9, 15);
/** each daily's made-up week scores, best first (its own measure) — index = the player */
export const SCORES = {
  password: i => [3, 4, 4, 4, 5, 5, 5, 6, 6, 7, 7, 8, 206, 9][i % 14],
  coastclear: i => [58, 66, 71, 74, 81, 90, 97, 104, 118, 133, 141, 160, 10012, 10040][i % 14],
  drop: i => [4800101, 4210088, 3610071, 3124017, 2980040, 2610033, 2210017, 1990012, 1760020, 1510009, 1300007, 1180004, 900002, 600001][i % 14],
  jaywalk: i => [231, 212, 197, 188, 176, 171, 160, 152, 140, 133, 120, 110, 96, 81][i % 14] * 1e5 + 95000 - i,
  highrise: i => [200, 162, 131, 112, 97, 96, 88, 84, 80, 71, 64, 60, 52, 47][i % 14] * 1e8 + 22e5 + 91000 - i,
  freefall: i => [200, 184, 168, 156, 149, 137, 128, 121, 110, 98, 84, 77, 61, 50][i % 14] * 1e5 + 90000 - i,
};
let LAST = null;
/** one player's made-up week (pstats dp — d + w) whose RACE total is exactly `T`: 3–7 days (j picks), the best 5 summing to T, the rest lower;
 *  each day split over one or two of `games` (10–100 points each — the daily points' own range) */
export function dpFor(T, j, games) {
  const DAYS = daysOfWeek(WK), n = Math.min(7, Math.max(3 + (j % 5), Math.ceil(T / 170))), c = Math.max(1, Math.min(n, 5, Math.floor(T / 10)));
  const q = Math.floor(T / c), parts = Array.from({ length: c }, (_, i) => q + (i === 0 ? T - q * c : 0));
  // (some variety that keeps the sum: ± a few between pairs, never under 10)
  for (let i = 0; i + 1 < c; i += 2) { const k = Math.min(9 + (j % 7), parts[i + 1] - 10); if (k > 0) { parts[i] += k; parts[i + 1] -= k; } }
  const low = Math.min(...parts), extra = low > 21 ? n - c : 0;
  const drops = Array.from({ length: extra }, (_, i) => Math.max(10, low - 6 - i * 5));
  const slots = [...parts, ...drops], order = DAYS.slice(0, slots.length);
  // (the dropped days in the middle of the week, not at its end)
  const mid = Math.min(2, c);
  const seq = [...slots.slice(0, mid), ...drops, ...slots.slice(mid, c)];
  const d = {};
  seq.forEach((t, i) => {
    // (as many dailies as the day needs — each 10–100, never the same daily twice a day)
    const k = Math.min(games.length, Math.max(t >= 40 ? 2 : 1, Math.ceil(t / 90))), g = {};
    for (let x = 0; x < k; x++) g[games[(i + j + x * 2) % games.length] in g ? games[(i + j + x) % games.length] : games[(i + j + x * 2) % games.length]] = Math.floor(t / k) + (x === 0 ? t % k : 0);
    d[order[i]] = { g, t };
  });
  const dp = { d, w: { [WK]: { t: Object.values(d).reduce((a, x) => a + x.t, 0), at: T0 } } };
  if (raceTotal(dp, WK).t !== T) throw new Error(`dpFor ${T}: made ${raceTotal(dp, WK).t}`);
  return dp;
}
/** the `weekPoints` answer for a body ({ id } | { pid } | {}) of the LAST weekSample — through the REAL pointsOf; `dailies` = [{ id, name, ticket }] */
export function weekPointsSample(body = {}, dailies = []) {
  if (!LAST) return null;
  const k = body.id ? body.id : body.pid ? LAST.pidOf[body.pid] || null : LAST.me;
  if (!k || !LAST.r[k]) return null;
  const i = Object.keys(LAST.r).indexOf(k), gs = LAST.games.length ? LAST.games : ['password'];
  // (THE PLACE BONUS — a week from the line on: every other row's week has two places on its counted days (a 1st + a 2nd, 25 points), the row's
  //  RACE total unchanged — made from T − 25, then the places added: a counted day only grows, so it stays counted)
  const placed = !BIG && WK >= RESCORE_WEEK && i % 2 === 0 ? withPlaces(LAST.r[k].t, i, gs) : null;
  const dp = BIG ? bigWeek(dailies.map(x => x.id)) : placed || dpFor(LAST.r[k].t, i, gs);
  const live = Object.fromEntries(daysOfWeek(WK).filter(d => d <= WDAY).map(d => [d, dailies.map(x => x.id)]));   // (THE RESCORE: each day's own list — here every daily, every day)
  const b = pointsOf(dp, WK, { games: dailies.map(x => x.id), live });
  const nm = Object.fromEntries(dailies.map(x => [x.id, x]));
  const { f, ...face } = LAST.byId[k] || {}; void f;
  return { week: WK, day: WDAY, face, ...(k === LAST.me ? { me: 1 } : {}), ...b, games: b.games.map(g => ({ ...g, name: (nm[g.id] || {}).name || g.id.toUpperCase(), ticket: (nm[g.id] || {}).ticket || g.id })) };
}
function withPlaces(T, j, games) {
  if (T < 90) return null;
  let dp = dpFor(T - 25, j, games);
  const days = pointsOf(dp, WK, { games }).days.filter(x => x.c && x.g);
  const at = [[days[0], 1, 15], [days[1] || days[0], 2, 10]];
  for (const [x, n, p] of at) { const ids = Object.keys(x.g), id = ids[(n - 1) % ids.length]; const nx = placeStep(dp, { game: id, day: x.d, pl: { n, p } }); if (nx) dp = nx; }
  return raceTotal(dp, WK).t === T ? dp : null;
}
export function weekSample({ faces, me, friends = [], games, rank = 4, champ = true, empty = false, played = null, oneDay = false }) {
  const everyone = [...faces], mine = { id: me.id, k: me.id };
  const order = everyone.slice(0, 22).map(f => f.id);
  if (rank) order.splice(Math.min(rank - 1, order.length), 0, mine.k);
  const r = {}, b = {};
  if (!empty) {
    order.forEach((k, i) => { r[k] = { t: Math.max(38, 612 - i * 23 - (i % 3) * 4), at: T0 + i * H }; });
    games.forEach((g, gi) => {
      b[g] = {};
      order.forEach((k, i) => { if (k === mine.k && played && !played.includes(g)) return; const j = (i + gi * 3) % order.length, n = k === mine.k ? (oneDay ? 2 : 4) : j > 6 ? 1 + (j % 2) : 3 + (j % 4); if (SCORES[g]) b[g][k] = { s: SCORES[g](j), at: T0 + j * H, d: Object.fromEntries(daysOfWeek(WK).slice(0, n).map((d, q) => [d, { s: SCORES[g]((j + q) % 14), at: T0 + (j + q * 24) * H }])) }; });
    });
  }
  const byId = Object.fromEntries([...everyone, me].map(f => [f.id, f])), fr = new Set(everyone.filter(f => f.f).map(f => f.id));
  // THE POINTS BREAKDOWN (THE PLAYERS' PASS): each row's week of points — made so its RACE total IS the row's (weekly.js#raceTotal, checked)
  LAST = { r, byId, me: mine.k, pidOf: Object.fromEntries(friends.map(([id, pid]) => [pid, id])), games };
  const num = x => ({ ...(x.rank != null ? { rank: x.rank } : {}), ...(x.t != null ? { t: x.t } : { v: Math.round(x.v * 100) / 100, dn: x.n }) });
  const pub = x => ({ id: x.k, ...num(x), ...(x.k === mine.k ? { me: 1 } : {}), ...(fr.has(x.k) ? { f: 1 } : {}) });
  const cut = rows0 => { const rows = reRank(rows0), T = topAndMe(rows, mine.k), m = rows.find(x => x.k === mine.k); return { n: rows.length, rows: T.rows.map(pub), ...(T.me ? { me: pub(T.me) } : {}), ...(m ? { mine: num(m) } : {}) }; };
  // YOUR TABLE: you + the friends (their pids — `today`'s own), their numbers the same people's
  const pidOf = Object.fromEntries(friends.map(([id, pid]) => [id, pid]));
  pidOf[mine.k] = 'P_ava';
  const tbl = node => Object.fromEntries(Object.entries(node || {}).filter(([k]) => pidOf[k]).map(([k, v]) => [pidOf[k], v]));
  const row = x => ({ k: x.k, ...num(x), ...(x.k === 'P_ava' ? { me: 1 } : {}) });
  const strip = ({ f, ...x }) => { void f; return x; };
  return { day: 'd20261211', week: WK, ends: Date.UTC(2026, 11, 14, 9),
    champ: champ ? { ...strip(byId[order[2]] || everyone[0] || me), week: 'w20261102', pts: 587 } : null,
    faces: Object.fromEntries(Object.values(byId).map(f => [f.id, strip(f)])),
    race: cut(raceRows(r)), games: Object.fromEntries(games.map(g => [g, cut(dailyRows(g, b[g], WK))])),
    friends: { race: raceRows(tbl(r)).map(row), games: Object.fromEntries(games.map(g => [g, dailyRows(g, tbl(b[g]), WK).map(row)])) } };
}
/**
 * THE FINAL RACE (Dec 28) — the `weekFinal` answer as api/_lib/week.js#finalView sends it + what the `week` answer's champion carries with it ({ by?, fin? }).
 * kind: 1 (you 4th of 14) · 'tie' · 'two' (two players: you second) · 'one' (one player: no `by`, no `fin`) · '14' (you 14th) · 'out' (you have no row) ·
 * 'ahead' (a week frozen late: somebody has more than the champion — no `by`) · 'first' (you won) · 'long' (the winner's name has 12 letters)
 */
export const FINAL_PTS = [1204, 1197, 1141, 1088, 1012, 967, 903, 846, 790, 731, 655, 540, 402, 311, 205];
export function finalSample({ faces, me, kind = '1', week }) {
  const strip = ({ f, ...x }) => { void f; return x; }, P = faces.slice(0, 14).map(strip), mine = { ...strip(me), me: 1 };
  if (kind === 'long') P.unshift(...P.splice(P.findIndex(x => x.n.length === 12), 1));
  const all = kind === 'one' ? [P[0]] : kind === 'two' ? [P[0], mine] : kind === 'out' ? P : (() => { const L = [...P]; L.splice(kind === '14' ? 13 : kind === 'first' ? 0 : 3, 0, mine); return L; })();
  const rows = all.map((x, i) => ({ ...x, rank: i + 1, t: FINAL_PTS[i] }));
  if (kind === 'tie') rows[1].t = rows[0].t;
  if (kind === 'ahead') rows[1].t = rows[0].t + 12;
  const at = rows.findIndex(x => x.me), rest = rows.slice(1), by = rest.length && rest.every(x => x.t <= rows[0].t) ? rows[0].t - rest[0].t : null;
  return { champ: { ...rows[0], rank: undefined, t: undefined, week, pts: rows[0].t, ...(rest.length ? { fin: 1 } : {}), ...(by != null ? { by } : {}) },
    answer: { week, rows: rows.slice(0, 10), ...(at >= 10 ? { me: rows[at] } : {}), n: rows.length, ...(at < 0 ? { out: 1 } : {}) } };
}
