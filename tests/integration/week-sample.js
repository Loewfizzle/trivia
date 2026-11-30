// THIS WEEK — sample answers for daily-preview.html (&scope=week) + the e2e's FIT checks: the REAL server shape (api/_lib/week.js#weekView) built through the
// REAL pure rules (js/core/weekly.js) from a made-up week of results — public faces (board ids), you, your friends. PURE (no DOM).
//   weekSample({ faces, me, friends, games, rank, champ, empty, solo }) → the `week` answer
import { raceRows, dailyRows, reRank, topAndMe, daysOfWeek } from '../../js/core/weekly.js';

const WK = 'w20261207';   // (a week of the averages — w20261130 on)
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
