// THE TWO GIFTS PASS (the owner's iPhone, Dec 10 7:41 pm — ☰ STATS: "Couldn't read the numbers (undefined is not an object (evaluating
// 'L.rows.slice'))", the whole sheet dead). PURE — the server (api/admin.js#statsSheet, its STORED copy) + the phone (js/admin/stats-view.js) both
// read the STATS snapshot through it: the Realtime Database DROPS an empty array when it stores one (a daily nobody played today came back
// `{ n: 0 }`, no `rows`) and keeps an array with holes as an object — so every list the sheet reads is made a real array here, never assumed.
/** any stored list → an array ([] for missing, an object's values in key order) */
export const listOf = x => (Array.isArray(x) ? x : x && typeof x === 'object' ? Object.keys(x).sort((a, b) => (+a) - (+b)).map(k => x[k]) : []);
/** a WHO list (a daily's TODAY / THIS WEEK) → { n, rows } — n never under the rows kept */
export const whoList = L => { const rows = listOf(L && L.rows); return { n: Math.max(Number(L && L.n) || 0, rows.length), rows }; };
/** the STATS sheet's snapshot with every list it reads put back (in place + returned); anything else untouched */
export function sheetShape(X) {
  if (!X || typeof X !== 'object') return X;
  const W = X.who;
  if (W && typeof W === 'object') {
    W.dailies = listOf(W.dailies).filter(g => g && typeof g === 'object').map(g => ({ ...g, today: whoList(g.today), week: whoList(g.week) }));
    W.faces = listOf(W.faces);
  }
  if (X.daily && typeof X.daily === 'object') X.daily.dailies = listOf(X.daily.dailies).filter(g => g && typeof g === 'object').map(g => ({ ...g, days: listOf(g.days) }));
  const S = X.S;
  if (S && typeof S === 'object') {   // (the stats blocks: an empty map / list is dropped the same way — a quiet week, a new day at 4 am)
    const G = S.games = S.games && typeof S.games === 'object' ? S.games : {};
    for (const k of ['today', 'week', 'last30', 'all', 'avgPlayers']) if (!G[k] || typeof G[k] !== 'object') G[k] = {};
    for (const k of ['today', 'week', 'last30', 'all']) if (!G.avgPlayers[k] || typeof G.avgPlayers[k] !== 'object') G.avgPlayers[k] = {};   // (THE SMALL FIXES PASS: one average per tab — an older flat copy shows none)
    G.daily = listOf(G.daily);
    const P = S.players = S.players && typeof S.players === 'object' ? S.players : {};
    for (const k of ['topToday', 'topWeek', 'topAll', 'topXp', 'newByWeek', 'newList']) if (k in P || k !== 'newList') P[k] = listOf(P[k]);
    const T = S.times = S.times && typeof S.times === 'object' ? S.times : {};
    T.grid = listOf(T.grid).map(listOf);
  }
  if ('week' in X) X.week = listOf(X.week);
  if ('spotted' in X) X.spotted = listOf(X.spotted);
  return X;
}
/** THE SMALL FIXES PASS — GAMES PLAYED's line under a game's bar: "N avg players" ("1 avg player"); none when the tab has no match of it */
export const avgLine = (n, avg) => (n > 0 && avg > 0 ? `${avg} avg player${avg === 1 ? '' : 's'}` : '');
