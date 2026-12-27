// THE PROGRESSION STEP (PROGRESSION A), PURE — one counted match applied to a player's server-side stats (pstats/{pid}). The server runs
// it inside ONE transaction per player (api/_lib/stats.js#applyMatch), so it must be deterministic + idempotent: the match key (m/{key})
// makes a replayed report a no-op. The year sim (tests/levels.test.mjs) runs this exact function.
//
//   pstats/{pid}: { xp, g{game:{p,w,…}}, wk, gw{game:{…}} (this week), b{board:{a, w, wk}} (records), day{k, g{game:1}}, last, m{key: at},
//                   gd (the week whose goal was paid), it{item: at} (THE VAULT — owned items, server-granted only), st (THE STREAK —
//                   core/streak.js), fv (FAVOR tokens held — PROGRESSION B spends them), xw (BOARD 2.0 A — the XP earned THIS WEEK: { wk, x }) … }
import { boardDef, better, BOARD_GAMES, goalGames } from './boards.js';
import { matchXp, soloXp, weeklyGoal, goalProgress, GOAL_XP, SOLO_DAY_XP } from './ranks.js';
import { levelOf, rewardsBetween, rewardsUpTo } from './levels.js';
import { weekKey } from './week.js';
import { streakDay, streakPlay, dayNum, dayOf, dayStartAt, trueSeed, TRUE_PROOF } from './streak.js';
import { noteMatch, noteEvent, awardAll } from './achievements.js';
import { todaysDailies, sweptDay, dailyXp, SWEEP_XP } from './daily.js';
import { pointsStep, weekOfDay } from './daily-points.js';
import { splitBests } from './splits.js';
import { bestStep, wordBestStep } from './level-best.js';
import { avgStep, avgOf } from './board-avg.js';
const prevDayKey = d => dayOf(dayNum(d) - 1);

export const KEEP_KEYS = 60;
/**
 * THE PAID KEYS (pstats.m — { key: when it was paid }), pruned (PURE). XP, LEVELS + ACCOUNTS — BUG HUNT (Dec 22 2026): a match, a daily and a PENTHOUSE
 * shared the 60 newest: 60 quick solo runs later the same day pushed a daily's key out, and its finish sent again was paid again.
 *   · a day's keys (`daily_…` / `ph_…`) are kept by their DAY — DAY_KEYS_KEEP days, longer than a day can come back (daily-release.js: 16) — and never
 *     take a match's place;
 *   · a match's: the 60 newest + every one younger than MATCH_KEYS_MS (a report can come 6 h late), at most MATCH_KEYS_MAX
 */
export const DAY_KEYS_KEEP = 21, MATCH_KEYS_MS = 24 * 3600_000, MATCH_KEYS_MAX = 300;
const DAY_KEY = /^(?:daily|ph)_.+_(d\d{8})$/;
export function pruneKeys(m, now) {
  const floor = dayOf(dayNum(streakDay(now)) - DAY_KEYS_KEEP), matches = [];
  for (const k of Object.keys(m)) { const d = DAY_KEY.exec(k); if (!d) matches.push(k); else if (d[1] < floor) delete m[k]; }
  matches.sort((a, b) => m[b] - m[a]).forEach((k, i) => { if (i >= MATCH_KEYS_MAX || (i >= KEEP_KEYS && now - m[k] > MATCH_KEYS_MS)) delete m[k]; });
  return m;
}
/**
 * WHAT THE LAST PAYMENTS SAID (pstats.lo — { key: JSON }, the newest LAST_KEEP of the past hour): written in the payment's OWN transaction, so a function that
 * dies right after it can still be answered for: the retry finds the key paid AND what it paid (api/_lib/stats.js, api/daily.js). (Dec 22 2026)
 */
export const LAST_KEEP = 3, LAST_MS = 3600_000;
function keepLast(next, s, key, now, o) {
  const old = Object.entries(s.lo || {}).map(([k, v]) => { try { return [k, v, JSON.parse(v).at || 0]; } catch { return [k, v, 0]; } }).filter(([k, , t]) => k !== key && now - t < LAST_MS).sort((a, b) => b[2] - a[2]).slice(0, LAST_KEEP - 1);
  next.lo = Object.fromEntries([...old.map(([k, v]) => [k, v]), [key, JSON.stringify({ at: now, ...o })]]);
}
/** what the payment `key` said, while it is kept → the object | null */
export function lastOf(s, key) { try { return s && s.lo && s.lo[key] ? JSON.parse(s.lo[key]) : null; } catch { return null; } }

/**
 * BOARD 2.0 A — THE ONE XP PAYMENT (PURE): every step that pays XP goes through here (tests/board-xp.test.mjs greps for a stray `.xp =`).
 * next.xp = from + gain, and THE OVERALL BOARD's week counter xw = { wk (the Eastern week of the payment — Monday 00:00 ET), x (the XP earned
 * that week) } — a new week starts at 0. Inside the step's own transaction, so a replayed report (skipped by its key) pays nothing.
 */
export function payXp(next, from, gain, now) {
  const g = Math.max(0, Math.round(gain || 0)), wk = weekKey(now);
  next.xp = (from || 0) + g;
  // THE ONE DAY LINE (FR7 FIXES C — S1): `now` = the PLAY's time (a match's MATCH TIME, a daily's run day), so a late payment can belong to
  // the week BEFORE the counter's — xw keeps that one week back as `p` ({ wk, x }): a Sunday-night match credited on Monday lands on its own
  // week's board, never on the new week's, and never wipes the new week's count
  const cur = next.xw && next.xw.wk ? next.xw : null;
  if (cur && wk < cur.wk) {
    const p = cur.p && cur.p.wk === wk ? cur.p : null;
    if (!cur.p || cur.p.wk <= wk) next.xw = { ...cur, p: { wk, x: ((p && p.x) || 0) + g } };
    return next;
  }
  const same = cur && cur.wk === wk ? cur : null;
  const back = same ? same.p : cur && cur.x > 0 ? { wk: cur.wk, x: cur.x } : null;
  next.xw = { ...(same || {}), wk, x: ((same && same.x) || 0) + g, ...(back ? { p: back } : {}) };
  if (!back) delete next.xw.p;
  return next;
}
/** the XP a stats object earned in the week of `now` (0 when its counter is from another week) */
export const weekXp = (s, now) => (s && s.xw && s.xw.wk === weekKey(now) ? s.xw.x || 0 : 0);
export const DEFAULT_GAP_MS = 45_000;
/**
 * WHO GETS LISTED (PD-3 Group 0 — the owner, Nov 9): a profile is on the public boards from its 3rd COUNTED PLAY — a counted ROOM match (2+
 * players), a counted DAILY finish (THE THROWAWAY GATE's `counts`), or (THE PROOF PASS, Nov 20) a SOLO run THE SERVER VERIFIED — replayed from
 * the player's own proof node and counted (JAYWALK, HIGH RISE: matchStep, the row's `sv`); any other solo run never counts. pstats.cp keeps the count, written by matchStep +
 * dailyStep in the same transaction as the rest; a profile from before it has none yet → the best estimate from what its stats hold (every match
 * counted in `g` + every counted daily finish in DAILY POINTS' tally) — /admin → THE BOARDS' back-fill sets it exactly from the records.
 */
export function countedPlays(s) {
  if (s && typeof s.cp === 'number') return s.cp;
  const matches = Object.values((s && s.g) || {}).reduce((n, g) => n + ((g && g.p) || 0), 0);
  const dailies = Object.values((s && s.dp && s.dp.a && s.dp.a.g) || {}).reduce((n, g) => n + ((g && g.n) || 0), 0);
  return matches + dailies;
}
/** why a profile is off the public boards: 'opt' (the opt-out / the admin's hide) · 'matches' (under `min` counted plays) · false (listed) */
export const boardHidden = (prof, stats, min) => (!prof || prof.h ? 'opt' : countedPlays(stats) < min ? 'matches' : false);

const add = (o, c) => { const x = { ...(o || {}) }; for (const [k, v] of Object.entries(c || {})) x[k] = (x[k] || 0) + v; return x; };

/** THE SEASONAL EMBLEMS (THE VAULT 2B): holiday id → its emblem — the SERVER's (api/_lib/catalog.js registers it; names only to owners) */
export const SEASONAL = {};
export function registerSeasonalItems(map) { Object.assign(SEASONAL, map || {}); }

/** Items into `it` (only the new ones; never a second time): → the ids actually added. */
export function grant(next, ids, now) {
  next.it = { ...(next.it || {}) };
  const got = [];
  for (const id of ids) if (id && !next.it[id]) { next.it[id] = now; got.push(id); }
  return got;
}

/**
 * One counted match. s = the stats as they are (or null); { key, gid, row: { rank, win, c, rec }, n, now, gap, outage (streak days the
 * owner marked), ctx (the achievements' facts the server knows: { hosted, roomKey, party, hourET, holiday, friends, founderOpen }) } →
 * { skip } | { next, pbs, xp, from, prevStats, wk, lv: { from, to }, streak: { n, ev }, items: [ids new to this player], ach: [ids] }
 */
export function matchStep(s0, { key, gid, row, n, now, at = now, gap = DEFAULT_GAP_MS, outage = null, ctx = {}, ceiling = DAILY_CEILING }) {   // (ceiling: the server always takes the default — a simulation of many matches in one day lifts it)
  const s = s0 || {};
  // THE ONE DAY LINE (FR7 FIXES C — M1): `at` = the MATCH TIME (the server-stamped finish — night.at / the dealer's end; ≤ now, inside the
  // server's 6 h cap): the streak day, the week, THE DAILY CEILING, NEW GAME TONIGHT + VARIETY and the boards' week are ITS — never the report's
  // (a Friday-night match reported at 4:30 am used to land on Saturday). `now` stays the report's clock: the 45 s gap, the keys' order.
  at = Math.min(Number(at) || now, now);
  if (s.m && s.m[key]) return { skip: 'counted' };
  // (PAY THE WINNER WHO LEAVES, Dec 22 — `row.lv` = when he last wrote his own board: his seat was gone when the match was counted.
  //  He left AT THE END (his last write within the gap of it) = a match like any other: the gap, its clock, the windows. He QUIT before = he is paid
  //  only when no counted match of his, in this room or another, ran until this one's END (so touching many tables is paid once, and never faster than
  //  the gap), and it moves nothing of his: the match he went on to meets only the time he really played here (keepWin's `u`).
  //  Both: the windows are asked FIRST (a match he can't have is no reason to wait), and inside the gap one who did not win is simply not paid — a
  //  wait holds up every phone of the table he left. His window opens at his last write at the latest: `go` is the host's number)
  const left = row && row.lv > 0 ? row.lv : 0, quit = !!left && at - left >= gap;
  if (left && ctx.win) ctx = { ...ctx, win: { ...ctx.win, s: Math.min(Number(ctx.win.s) || left, left) } };
  if (left && overlaps(s.ov, ctx.win, quit)) return { skip: 'overlap' };
  // (XP, LEVELS + ACCOUNTS — BUG HUNT, Dec 22: the gap's own clock, `lg`. A QUICK SOLO run has no gap (`gap` 0) and never starts it: the winner who left and
  //  tapped PLAY on a solo run held his whole old table up for 47 s, again with every run. Two ROOM matches keep their gap; a lone room's run is one.
  //  `last` = the last match of any kind, as ever: events.js reads it)
  const gapAt = Number(s.lg ?? s.last) || 0;
  if (gapAt && now - gapAt < gap && now >= gapAt) return { skip: left && !row.win ? 'gap' : 'too_soon' };
  const last = quit ? Number(s.last) || 0 : Math.max(Number(s.last) || 0, now);
  const lg = quit || (n === 1 && !gap && !(row && row.lr)) ? gapAt : Math.max(gapAt, now);
  // (THE CARD PASS — B1: AN EMPTY SOLO RUN NEVER COUNTS — nothing answered, nothing scored: no solo XP, no streak, no solo-lane count;
  //  core/match-report.js#soloEmpty marks the row)
  if (n === 1 && row && row.empty) return { skip: 'empty' };
  // (LOBBY FIXES — ONE ACCOUNT, ONE ROOM: a match that OVERLAPS one already counted from ANOTHER room — the same profile seated in two rooms
  //  at once from two devices — is never credited; `ctx.win` = { c: the room, s: its start, e: its end }, the last OV_KEEP windows kept)
  if (overlaps(s.ov, ctx.win)) return { skip: 'overlap' };
  const wk = weekKey(at), dk = streakDay(at);
  // FR7 FIXES A — THE DAILY CEILING (the owner's decision 2, Nov 12 — the win farms, FR7-A C2 + FR7-B HE3): past DAILY_CEILING counted ROOM
  // matches in a day (all games together) a match still plays + shows its podium, but pays 0 XP, moves no board (no win, no record, no
  // counter) and earns nothing; the 45 s gap stays. A real game night never meets it. Solo runs have their own cap.
  // (THE ONE DAY LINE — M2: the day = THE STREAK DAY of the match time — the ceiling, NEW GAME TONIGHT, VARIETY + the solo cap turn at 4 am,
  //  never at midnight; the day before keeps its own counters as `pd`, so a late report for it is capped + counted on ITS day)
  const box = dayBox(s, dk);
  const roomsToday = Number(box.n) || 0;
  // (FREEFALL LONE ROOM, Dec 2: a proof game's lone ROOM run — the row's `lr`, core/match-report.js#loneExtras — is paid as a solo run, but it was a
  //  ROOM match: THE DAILY CEILING still applies to it and it counts toward it — a lone room is never a way round the 20)
  const room = n !== 1 || !!(row && row.lr);
  if (room && roomsToday >= ceiling) return ceilingStep(s, { key, now, dk, wk, ctx, box, outage, left, last, lg });
  const next = { ...s, g: { ...(s.g || {}) }, b: { ...(s.b || {}) }, m: { ...(s.m || {}) } };
  // (S1: a match of the week BEFORE the stats' week — a late report across the Monday 4 am line — never resets this week's counters)
  const oldWeek = !!(s.wk && wk < s.wk);
  if (oldWeek) { next.gw = { ...(s.gw || {}) }; next.gs = { ...(s.gs || {}) }; }
  else if (next.wk !== wk) { next.wk = wk; next.gw = {}; next.gs = {}; } else { next.gw = { ...(s.gw || {}) }; next.gs = { ...(s.gs || {}) }; }
  const day = { k: dk, g: { ...(box.g || {}) }, ...(box.so ? { so: box.so } : {}), ...(box.n ? { n: box.n } : {}) };
  const solo = n === 1;   // (SHELL 2.0 B1 — THE SOLO LANE: a room of one)
  if (room) day.n = roomsToday + 1;   // (THE DAILY CEILING's count — + a lone room's run)
  // (PD-3 Group 0 — WHO GETS LISTED: a room match counts. THE PROOF PASS, Nov 20 — A VERIFIED SOLO RUN IS A COUNTED PLAY: a solo run counts
  //  ONLY when THE SERVER replayed it itself from the player's proof node and did not refuse it — the row's `sv`, core/match-report.js#
  //  VERIFIED_SOLO: JAYWALK, HIGH RISE. Any other solo run (a game the host grades): never.)
  next.cp = countedPlays(s) + (solo ? (row && row.sv === 1 ? 1 : 0) : 1);
  const firstToday = !day.g[gid];
  day.g[gid] = 1;
  const gamesToday = Object.keys(day.g).length;
  putDay(next, s, day);
  next.g[gid] = add(next.g[gid], row.c);
  if (!oldWeek) next.gw[gid] = add(next.gw[gid], row.c);
  // (HOLD'EM IN THE CITY: a tie-break board's WHEN — the moment this player's standing on it last moved: boards.js#tieSort, the earlier ranks higher)
  if (row.reach) { next.g[gid].ra = at; if (!oldWeek) next.gw[gid].ra = at; }
  const pbs = [];
  for (const [board, v] of Object.entries(row.rec || {})) {
    const def = boardDef(board);
    if (!def) continue;
    const old = s.b && s.b[board];
    const b = { ...(old || {}) };
    const prevAll = old ? old.a : null;
    const prevWeek = old && old.wk === wk ? old.w : null;
    if (better(def, v, prevAll)) { b.a = v; pbs.push({ b: board, v, prev: prevAll, first: prevAll == null }); }
    if (!(old && old.wk && wk < old.wk) && better(def, v, prevWeek)) { b.w = v; b.wk = wk; }   // (S1: an older week's record never replaces this week's)
    next.b[board] = b;
  }
  // J1 — SPLIT TIMES (JAYWALK): the player's BEST tick per 50 lanes (pstats.jsp — [to 50, to 100, …]) from the server's own replay of this
  // counted run (row.sp — core/match-report.js#jaywalkExtra; solo, match + the daily's tries all count — the daily: api/_lib/jaywalk-credit.js).
  // The outcome carries { r: this run's splits, b: the bests after it, n: the splits it made faster } — the end card's NEW BEST marks
  let sp = null;
  if (Array.isArray(row.sp)) { const S = splitBests(s.jsp, row.sp); if (S.changed) next.jsp = S.next; sp = { r: row.sp, b: S.next, n: S.news }; }
  // COAST CLEAR ANY TIME — the private best of the level (pstats.ccb; core/level-best.js): the splits' way
  let cb = null;
  if (row.cb) { const S = bestStep(s.ccb, row.cb); if (S.next !== (s.ccb || null) && S.next) next.ccb = S.next; cb = S.r; }
  // GLOW WORDS ANY TIME — its one private best (pstats.gwa), the same way
  let gb = null;
  if (row.gb) { const S = wordBestStep(s.gwa, row.gb); if (S.next !== (s.gwa || null) && S.next) next.gwa = S.next; gb = S.r; }
  // JT2 — THE BOARD's AVERAGE (core/board-avg.js): a COUNTED SOLO run the server replayed (`sv`) adds its value to its board's box — the last
  // 14 PLAYED days (pstats.av/{board} = { day: [runs, total] }); api/_lib/stats.js writes the average beside the profile's best
  let av = null;
  if (solo && row.sv === 1 && row.av && typeof row.av === 'object') for (const [board, v] of Object.entries(row.av)) {
    const def = boardDef(board);
    if (!def || !def.avg || !(Number(v) >= 0)) continue;
    next.av = { ...(next.av || s.av || {}), [board]: avgStep(s.av && s.av[board], dk, v, def.avg.days) };
    (av ||= {})[board] = avgOf(next.av[board], def.avg.min).avg;
  }
  const xp = solo ? soloXp(day.so || 0) : matchXp({ rank: row.rank, win: row.win, n, pbs: pbs.filter(p => !p.first).length, firstToday, gamesToday });
  if (solo) { day.so = (day.so || 0) + 1; if (!oldWeek) next.gs[gid] = (next.gs[gid] || 0) + 1; }   // (CITY FIXES: the week's solo plays — never the goal)
  // (PROGRESSION A: NO streak XP — the owner kept Grok's "streaks pay in milestones"; the old +10 % a night is gone)
  // the weekly goal: paid once, the match that completes it
  const goal = weeklyGoal(wk, goalGames(wk));
  if (!solo && !oldWeek && next.gd !== wk && goalProgress(goal, next.gw, next.gs).done) { xp.parts.push({ k: 'goal', label: 'WEEKLY GOAL', v: GOAL_XP }); xp.total += GOAL_XP; next.gd = wk; }
  const from = s.xp || 0;
  payXp(next, from, xp.total, at);   // (BOARD 2.0 A: + this week's XP — THE OVERALL BOARD; THE ONE DAY LINE: the MATCH's week)
  next.last = last; next.lg = lg;
  next.m[key] = now;
  if (ctx.win) next.ov = keepWin(s.ov, ctx.win, left);
  pruneKeys(next.m, now);
  // LEVELS: the rewards of every level crossed — and the CARRY-OVER: a profile from before levels (no `it` yet) gets every reward its
  // XP had already earned, at once, the first time it is touched
  const lv = { from: levelOf(from), to: levelOf(next.xp) };
  // (XP, LEVELS + ACCOUNTS — BUG HUNT, Dec 22: every reward of the level reached that he does not own yet — grant() adds only the new ones. It was "the levels
  //  just crossed" for anyone who owned an item already: a new player whose first play was a DAILY that brought a card never got level 1's here)
  const items = grant(next, rewardsUpTo(lv.to), now);
  const streak = playDay(next, now, outage, dk);   // (THE ONE DAY LINE — M1: the MATCH's streak day)
  items.push(...streak.items);
  // THE ACHIEVEMENTS: the match into the counters, then the award engine (+ FOUNDER while the window is open)
  next.pa = noteMatch(s.pa, { gid, rank: solo ? 0 : row.rank, win: !solo && row.win, n, night: next.st.d, flags: row.f, hosted: !!ctx.hosted, roomKey: ctx.roomKey || null,
    party: !!ctx.party, hourET: ctx.hourET ?? 20, holiday: ctx.holiday || null, friends: ctx.friends || [] });
  // THE SEASONAL EMBLEMS (2B): a counted match during the holiday's own days → its emblem (once; kept forever)
  if (ctx.holiday && SEASONAL[ctx.holiday]) items.push(...grant(next, [SEASONAL[ctx.holiday]], now));
  const aw = awardAll(next, now, { founderOpen: !!ctx.founderOpen });
  items.push(...aw.items);
  // (PD-6 ADD-ON — THE SOLO PODIUM SAYS WHAT IT PAID: a solo run's place in the streak day's solo count — n = this run's count (1 = the first),
  //  max = the runs that pay — the server's outcome carries it as `so`; the phone never computes it)
  const res = { next, pbs, xp, from, prevStats: s, wk, lv, items, ach: aw.ach, streak: { n: next.st.n, ev: streak.ev }, ...(solo ? { solo: { n: day.so, max: SOLO_DAY_XP } } : {}), ...(sp ? { sp } : {}), ...(av ? { av } : {}), ...(cb ? { cb } : {}), ...(gb ? { gb } : {}) };
  keepLast(next, s, key, now, { from, xp, lv, items, ach: res.ach, pbs, ev: streak.ev, ...(res.solo ? { solo: res.solo } : {}), ...(sp ? { sp } : {}), ...(av ? { av } : {}), ...(cb ? { cb } : {}), ...(gb ? { gb } : {}) });
  return res;
}

/** THE DAILY CEILING (FR7 FIXES A): counted room matches a profile is PAID for in a streak day (4 am Eastern) — the 21st on plays for nothing */
export const DAILY_CEILING = 20;
export const CEILING_LINE = 'TODAY’S LIMIT · XP AGAIN AFTER 4 AM';
/**
 * THE ONE DAY LINE (M2) — the day's counters of streak day `dk`: `day` = the newest day's ({ k, g, so?, n? }), `pd` = the day before it (kept
 * so a late report for yesterday is capped + counted on ITS day — never on today's, never reset today's). → the box for `dk` (a copy) — empty
 * for a new day.
 */
function dayBox(s, dk) {
  const cur = s.day && s.day.k ? s.day : null, prev = s.pd && s.pd.k ? s.pd : null;
  const hit = cur && cur.k === dk ? cur : prev && prev.k === dk ? prev : null;
  return hit ? { ...hit, g: { ...(hit.g || {}) } } : { k: dk, g: {} };
}
/** the day's counters back into next: a newer day moves the old `day` to `pd`; an older day (a late report) only ever writes `pd` */
function putDay(next, s, box) {
  const cur = s.day && s.day.k ? s.day : null;
  if (!cur || box.k === cur.k) { next.day = box; return; }
  if (box.k > cur.k) { next.day = box; next.pd = cur; return; }
  next.day = cur;
  if (!(s.pd && s.pd.k && s.pd.k > box.k)) next.pd = box;
}
/** the step for a match past THE DAILY CEILING (PURE): counted (never twice — `m`), the gap's clock, the day's count, THE STREAK (M2: a
 *  capped match still marks the night — 0 XP, no board, no counted play, no item) — and nothing else */
function ceilingStep(s, { key, now, dk, wk, ctx, box, outage, left, last, lg }) {
  const next = { ...s, m: { ...(s.m || {}), [key]: now }, last, lg };
  putDay(next, s, { ...box, k: dk, n: (Number(box.n) || 0) + 1 });
  if (ctx.win) next.ov = keepWin(s.ov, ctx.win, left);
  pruneKeys(next.m, now);
  const lvl = levelOf(s.xp || 0);
  // (the streak's own milestones are cosmetic + FAVOR — a capped night is still a night played: they come as on any other play)
  const streak = playDay(next, now, outage, dk);
  const xp = { total: 0, parts: [{ k: 'ceiling', label: CEILING_LINE, v: 0 }] };
  keepLast(next, s, key, now, { from: s.xp || 0, xp, lv: { from: lvl, to: lvl }, items: streak.items, ach: [], pbs: [], ev: streak.ev, cap: 1 });
  return { next, pbs: [], xp, from: s.xp || 0, prevStats: s, wk, lv: { from: lvl, to: lvl }, items: streak.items, ach: [],
    streak: { n: next.st.n, ev: streak.ev }, capped: true };
}

/** LOBBY FIXES — ONE ACCOUNT, ONE ROOM: how many counted matches' windows a profile keeps (pstats.ov) */
export const OV_KEEP = 8;
const cleanWin = w => ({ c: String(w.c || ''), s: Number(w.s) || 0, e: Number(w.e) || 0 });
/** the windows with this match's added (`u` — a leaver: when he last played in it; `e` stays the match's own end) */
const keepWin = (list, win, left) => { const w = cleanWin(win); return [...(Array.isArray(list) ? list : []), left && left < w.e ? { ...w, u: Math.max(w.s, left) } : w].slice(-OV_KEEP); };
/** true when `win` (a match in room win.c, from win.s to win.e) overlaps a counted match from ANOTHER room (PURE — the tests). Against a leaver's
 *  window (`u`) a match counts only the time he played there; a match he QUIT (`whole`) meets it whole, in its own room too — touching many tables is paid once */
export function overlaps(list, win, whole = false) {
  if (!win || !Array.isArray(list)) return false;
  const w = cleanWin(win);
  if (!w.e) return false;
  if (w.s > w.e) w.s = w.e;
  // (a match known only by its end — a snapshot report, s = e — overlaps when that moment is inside the other one's window)
  return list.some(o => o && o.c && (whole || o.c !== w.c) && Number(o.s) < w.e && w.s < Number(!whole && o.u > 0 ? o.u : o.e));
}

/** ONE PROFILE, ONE SEAT: a profile holding two seats in one match keeps only its WORSE row — the same rank: the one that did not win (THE HELD WINNER) (PURE — api/report.js + the tests) */
export function dedupePids(rows, pids) {
  const by = {};
  for (const [u, pid] of Object.entries(pids)) (by[pid] ||= []).push(u);
  for (const us of Object.values(by)) {
    if (us.length < 2) continue;
    us.sort((a, b) => ((rows[b] && rows[b].rank) || 0) - ((rows[a] && rows[a].rank) || 0) || (rows[a] && rows[a].win ? 1 : 0) - (rows[b] && rows[b].win ? 1 : 0) || (a < b ? -1 : 1));
    for (const u of us.slice(1)) delete pids[u];
  }
  return pids;
}

/** THE STREAK's day for a play (a match / a daily): the run, its milestones' items (+ a FAVOR token) — into next. */
export function playDay(next, now, outage, day = streakDay(now)) {
  const { st, ev } = streakPlay(next.st, day, outage);
  next.st = st;
  const items = grant(next, ev.milestones.flatMap(m => m.items), now);
  const fav = ev.milestones.reduce((a, m) => a + (m.favor || 0), 0);
  if (fav) next.fv = (next.fv || 0) + fav;
  return { ev, items };
}

/**
 * FREEFALL GO-LIVE — THE /admin RELEASE (PURE; api/_lib/held.js): a run THE HOLD kept off (core/match-report.js#ffTooPerfect — its XP WAS
 * paid) reaches its board, THE AVERAGE (a solo run — + its counted play) and the cards AS IF it had counted — exactly once (pstats.rl/{id});
 * never XP, never the streak, never a win. h = { id, b (the board), v (the floors), solo, ft ('harbor terminal bottom' — the replay's
 * feats), gid, at (THE MATCH TIME — the board's week, the average's day) } → { skip } | { next, pbs, av, items, ach, prevStats }
 */
export const RELEASE_KEEP = 40;
export function releaseStep(s0, h, now, { founderOpen = false } = {}) {
  const s = s0 || {};
  if (!h || !h.id || (s.rl && s.rl[h.id])) return { skip: 'released' };
  const at = Math.min(Number(h.at) || now, now), wk = weekKey(at), dk = streakDay(at), def = boardDef(h.b), v = Math.max(0, Math.floor(Number(h.v) || 0));
  const next = { ...s, b: { ...(s.b || {}) }, rl: { ...(s.rl || {}), [h.id]: now } };
  const keys = Object.keys(next.rl);
  if (keys.length > RELEASE_KEEP) keys.sort((a, b) => next.rl[a] - next.rl[b]).slice(0, keys.length - RELEASE_KEEP).forEach(k => delete next.rl[k]);
  const { pbs, av } = runOnBoard(s, next, h, { wk, dk, def, v, play: true });
  const aw = awardAll(next, now, { founderOpen });
  return { next, pbs, av, items: aw.items, ach: aw.ach, prevStats: s };
}
/** THE PER-RUN BOARD's half of ONE proven run (RELEASE + A DAILY RUN share it — never XP, never the streak): the record (all time + its week —
 *  an older week's never replaces this week's), THE AVERAGE (a solo run — + its counted play when `play`), the cards' flags. Writes into `next`. */
function runOnBoard(s, next, h, { wk, dk, def, v, play }) {
  const pbs = [];
  let av = null;
  if (def && v > 0) {
    const old = s.b && s.b[h.b], b = { ...(old || {}) }, prevAll = old ? old.a : null, prevWeek = old && old.wk === wk ? old.w : null;
    if (better(def, v, prevAll)) { b.a = v; pbs.push({ b: h.b, v, prev: prevAll, first: prevAll == null }); }
    if (!(old && old.wk && wk < old.wk) && better(def, v, prevWeek)) { b.w = v; b.wk = wk; }
    next.b = { ...(next.b || s.b || {}), [h.b]: b };
  }
  const a = h.a == null ? v : Math.max(0, Math.floor(Number(h.a) || 0));   // (HIGH RISE: THE AVERAGE takes the FLOORS — `v` is the tower's sort number)
  if (h.solo && def && def.avg && v > 0) { next.av = { ...(s.av || {}), [h.b]: avgStep(s.av && s.av[h.b], dk, a, def.avg.days) }; av = { [h.b]: avgOf(next.av[h.b], def.avg.min).avg }; if (play) next.cp = countedPlays(s) + 1; }
  const flags = String(h.ft || '').split(' ').filter(Boolean);
  if (flags.length) next.pa = { ...(s.pa || {}), gf: { ...((s.pa && s.pa.gf) || {}), ...Object.fromEntries(flags.map(k => [`${h.gid}-${k}`, 1])) } };
  return { pbs, av };
}

/**
 * DAILY RUNS COUNT ON THE BOARDS (the owner, Dec 7 — docs/games/plan.md): a COUNTED daily try (FREEFALL · JAYWALK · HIGH RISE — the server's own
 * replay) is ALSO a proven solo run on its game's per-run board: the record (all time + the try's week), THE AVERAGE (the try's streak day) and the
 * cards' flags — exactly once a try (pstats.dr/{id}, id = `<game>_<day>_<try>`: the close, a RELEASE and THE RECOUNT all land on the same key).
 * NEVER XP, the streak, a counted play (the daily's finish already counted one) or anything of the daily's own. The keys are kept DAILY_RUN_DAYS
 * streak days (a try is credited on its own day or by THE RECOUNT — which reads proofs kept ≤ PROOF_DAYS + 3 days).
 * h = { id, b (the board), v (its value), a (THE AVERAGE's value — HIGH RISE's floors), ft (the cards' feats), gid, at (the try's time) }
 * → { skip: 'counted' } | { next, pbs, av, items, ach, prevStats }   (PURE — tests/daily-run-boards.test.mjs)
 */
export const DAILY_RUN_DAYS = 21;
const drDay = id => { const m = /_(d\d{8})_/.exec(String(id)); return m ? m[1] : null; };
export function dailyRunStep(s0, h, now, { founderOpen = false } = {}) {
  const s = s0 || {};
  if (!h || !h.id || !h.b || (s.dr && s.dr[h.id])) return { skip: 'counted' };
  const at = Math.min(Number(h.at) || now, now), wk = weekKey(at), dk = streakDay(at), def = boardDef(h.b), v = Math.max(0, Math.floor(Number(h.v) || 0));
  const floor = dayOf(dayNum(streakDay(now)) - DAILY_RUN_DAYS);
  const dr = Object.fromEntries(Object.entries(s.dr || {}).filter(([k]) => { const d = drDay(k); return !d || d >= floor; }));
  const next = { ...s, dr: { ...dr, [h.id]: now } };
  const { pbs, av } = runOnBoard(s, next, { ...h, solo: true }, { wk, dk, def, v, play: false });
  const aw = awardAll(next, now, { founderOpen });
  return { next, pbs, av, items: aw.items, ach: aw.ach, prevStats: s };
}

/**
 * THE CARRY-OVER outside a match (the `me` call): the level rewards an XP total has earned, the achievements its stats already prove
 * (wins, the streak …), FOUNDER while the window is open — whatever `it` / `ac` lack → { next, items, ach } | null (nothing new).
 */
export function carryOver(s0, now, { founderOpen = false } = {}) {
  const s = s0 || {};
  const next = { ...s };
  const items = grant(next, rewardsUpTo(levelOf(s.xp || 0)), now);
  const aw = awardAll(next, now, { founderOpen });
  items.push(...aw.items);
  return items.length || aw.ach.length ? { next, items, ach: aw.ach } : null;
}

/**
 * THE LEGENDS PASS — THE TRUE RUN's SEED outside a match (the `me` call — "on the first read"): a streak whose records were never LOOKED UP (st.tg
 * below TRUE_PROOF — THE SMOKE FIX: none, or 1 = seeded from its own record by a play that came first) takes its TRUE run + best from the records
 * (core/streak.js#trueSeed — its own day record ∪ `proven`, the days the server looked up; the owner's OUTAGE days stepped over), then the award
 * engine (UNBROKEN → THE SMOKE TUBE at a proven 30). A run already carried since a tg-1 seed is a floor (the records only add to it); the best never
 * drops. → { next, items, ach, seed } | null (nothing to seed).
 */
export function seedStep(s0, proven, now, { founderOpen = false, outage = null } = {}) {
  const st = s0 && s0.st;
  if (!st || !st.d || (Number(st.tg) || 0) >= TRUE_PROOF) return null;
  const seed = trueSeed(st, proven, outage);
  const t = st.tg ? Math.max(seed.t, Math.min(Number(st.t) || 0, Number(st.n) || 0)) : seed.t, tb = Math.max(seed.tb, t, Number(st.tb) || 0);
  const next = { ...s0, st: { ...st, t, tb, tg: TRUE_PROOF } };
  const aw = awardAll(next, now, { founderOpen });
  return { next, items: aw.items, ach: aw.ach, seed };
}

/**
 * An event outside a match (THE KNOCK, THE WATCHER's hour, the real weather, a SIGHTING, a birthday): the counters + the award engine.
 * → { next, items, ach } | null (nothing new — a second knock is a no-op).
 */
export function eventStep(s0, ev, now, { founderOpen = false } = {}) {
  const s = s0 || {};
  const pa = noteEvent(s.pa, ev);
  if (!pa) return null;
  const next = { ...s, pa };
  const aw = awardAll(next, now, { founderOpen });
  return { next, items: aw.items, ach: aw.ach };
}

/**
 * One finished DAILY (the daily contract — core/daily.js): it keeps THE STREAK like a match + the dailies' counters (the achievements read
 * them). Idempotent by its key (m/daily_<game>_<day>). { game, day (the streak day), now, top (% from the top), n (finishers), hourET,
 * flags (PW2 — the game's flags from the SERVER's record, keyed `<game>-<flag>` in pa.gf like a match's: THE PASSWORD's crack / safe) } →
 * { skip } | { next, items, streak: { n, ev }, dl, xp, lv: { from, to }, swept, counts }
 *   dl = { n (different days with a counted daily), last (day), day: { k, g: { game: 1 } (COUNTED finishes), x (XP credits that day), sw? (swept) },
 *          early (dailies before 8 am), ph (PENTHOUSE finishes), sw (days swept — THE SWEEP), wk: { [week (daily-points.js#weekOfDay — Mon–Sun on
 *          the 4 am day line)]: { [day]: 1 } } (the days swept in each of the two newest weeks — PERFECT WEEK at 5 in one week, FREEFALL DAILY A),
 *          wb (the most swept days in one week) · sr / sb (the OLD 7-in-a-row chain — no longer written; kept for who earned it) }
 * DM2: rank = the place among the day's COUNTING finishers (PENTHOUSE — isPenthouse); a sweep adds SWEEP_XP (+10, once a day, counted only).
 * DM1: today = the LIVE dailies (core/daily.js#todaysDailies — the list, never a fixed count): THE SWEEP = all of them finished on one day; the
 * DAILY XP (core/daily.js#dailyXp, capped at one credit per daily on the list) + the level rewards it crosses. counts = THE THROWAWAY GATE
 * (api/daily.js — the profile existed before that day's 4 am Eastern start): false → the STREAK + the XP as usual, but NO counters, NO flags,
 * NO award (no achievement, no FOUNDER, no sweep) — the rewards are for counted results only.
 */
export function dailyStep(s0, { game, day, now, top = 100, rank = null, n = 0, hourET = 12, outage = null, founderOpen = false, flags = null, today = todaysDailies(), counts = true, points = null }) {
  const s = s0 || {};
  const key = `daily_${game}_${day}`;
  if (s.m && s.m[key]) return { skip: 'counted' };
  const next = { ...s, m: pruneKeys({ ...(s.m || {}), [key]: now }, now) };
  next.cp = countedPlays(s) + (counts ? 1 : 0);   // (PD-3 Group 0 — WHO GETS LISTED: a counted daily finish is a counted play)
  const dl = { n: 0, early: 0, ph: 0, ...(s.dl || {}) };
  // DFIX2 (FABLE REVIEW #2, finding 1) — EACH DAY KEEPS ITS OWN COUNTERS: dl.days = { [dayKey]: { g, x, sw? } }, the two newest days kept
  // (a run that crossed 4 am finishes on YESTERDAY's day — DFIX1 — after today's finishes have landed: it must never wipe today's, nor today's
  // wipe its). dl.day stays as a MIRROR of the newest day for anything that reads it.
  const days = dayCounters(dl, day);
  const D = days[day];
  // THE DAILY XP (counted or not — "the streak / XP as usual")
  const xp = dailyXp(D.x, today);
  D.x = (D.x || 0) + 1;
  const from = s.xp || 0;
  let swept = false, ach = [], weekN = 0;
  if (counts) {
    void top; void rank; void n;
    const c = countDay(next, s, dl, D, { game, day, hourET, flags, today, points });
    swept = c.swept; weekN = c.weekN;
    if (swept) { xp.total += SWEEP_XP; xp.parts = [...xp.parts, { k: 'sweep', label: 'THE GAUNTLET', v: SWEEP_XP }]; }
  }
  dl.days = days;
  const newest = Object.keys(days).sort().pop();
  dl.day = { k: newest, ...days[newest] };
  payXp(next, from, xp.total, Math.min(now, dayStartAt(day)));   // (BOARD 2.0 A: + this week's XP — THE ONE DAY LINE, S1: on the RUN's week, like its points)
  const lv = { from: levelOf(from), to: levelOf(next.xp) };
  const items = grant(next, rewardsUpTo(lv.to), now);   // (Dec 22: as a match — a daily as the first play ever brings level 1's too)
  next.dl = dl;
  const streak = playDay(next, now, outage, day);   // (DFIX1: the RUN's day — a run that crossed 4 am keeps its streak day)
  items.push(...streak.items);
  if (counts) { const aw = awardAll(next, now, { founderOpen }); items.push(...aw.items); ach = aw.ach; }
  keepLast(next, s, key, now, { streak: { n: next.st.n, ev: streak.ev }, items, ach, xp, lv, swept, week: weekN, points: counts && points != null ? points : null });
  return { next, items, ach, streak: { n: next.st.n, ev: streak.ev }, dl, xp, lv, swept, week: weekN, counts: !!counts, points: counts && points != null ? points : null };
}

/**
 * ONE COUNTED RESULT into a player's dailies (written into `next`, `dl` + its day `D`): the days played, the day's finishes, EARLY, THE SWEEP, the game's
 * flags, DAILY POINTS — the ONE copy: dailyStep (a counted finish) + countHeldStep (THE RELEASE / an honest try over a held one: `late` — the streak +
 * the XP were paid at the finish, the day may be an old one: its other counted games are read from its points, which are kept longer than `dl.days`).
 */
function countDay(next, s, dl, D, { game, day, hourET, flags, today, points, late = false }) {
  const was = (s.dp && s.dp.d && s.dp.d[day] && s.dp.d[day].g) || null;
  let swept = false, weekN = 0;
  if (late) {
    for (const g of Object.keys(was || {})) D.g[g] = 1;
    if (!was) dl.n += 1;
    if (!dl.last || day > dl.last) dl.last = day;
  } else if (dl.last !== day) { dl.n += 1; dl.last = day; }
  D.g[game] = 1;
  if (hourET >= 4 && hourET < 8) dl.early += 1;
  // (DM2's PENTHOUSE used to be decided HERE, at finish time, against the finishers so far — DFIX2 (finding 2 → Ben's decision 2): it is
  //  decided at THE DAY'S CLOSE against the day's FINAL counting finishers: penthouseStep below, run by api/_lib/daily-close.js)
  // THE SWEEP (the player reads THE GAUNTLET — FREEFALL DAILY B; the code's names + ids stay): the day's last daily on the list — once a day (D.sw) — + DM2's SWEEP
  // BONUS (+10 XP) + PERFECT WEEK's week (FREEFALL DAILY A — the owner, Nov 26: 5 swept days in ONE Mon–Sun week, the 4 am day line —
  // replacing DM2's 7-in-a-row chain: dl.wk / dl.wb, sweepWeek below; a run that crossed 4 am lands on its own day's week, in any order)
  // (late: a day swept without this game had a list without it — never swept again)
  if (!D.sw && sweptDay(D.g, today) && (!late || today.includes(game))) {
    swept = true; D.sw = 1; dl.sw = (dl.sw || 0) + 1;
    weekN = sweepWeek(dl, day);
    delete dl.pw;                                              // (DM1's week counter — replaced long ago)
  }
  const gf = Object.entries(flags || {}).filter(([, v]) => v).map(([k]) => `${game}-${k}`);   // (a DASH — never a dot in a database key)
  if (gf.length) next.pa = { ...(s.pa || {}), gf: { ...((s.pa && s.pa.gf) || {}), ...Object.fromEntries(gf.map(k => [k, 1])) } };
  // BOARD 2.0 A — DAILY POINTS (core/daily-points.js): the day's points from the SERVER's stored score (api/daily.js passes `points`), on THE
  // RUN's OWN DAY (DFIX1), a COUNTED result only — in this same transaction, idempotent (a day + game already scored is a no-op)
  if (points != null) { const dp = pointsStep(s.dp, { game, day, pts: points }); if (dp) next.dp = dp; }
  return { swept, weekN };
}

/**
 * THE RELEASE (the owner, Nov 29 — docs/progression.md "THE RELEASE") + AN HONEST TRY over a HELD one: a day finished as NON-COUNTING because it was HELD
 * counts after all — everything dailyStep writes for a counted finish EXCEPT what that finish already paid (the streak, the daily XP): the counted play,
 * the days played, the day's finishes, THE GAUNTLET (its +10 was never paid — paid here, once), the flags, the points, the awards. PURE + IDEMPOTENT by
 * the stats themselves: a day + game that already has its points → { skip }. → { skip } | { next, items, ach, xp, swept }
 */
export function countHeldStep(s0, { game, day, now, hourET = 12, flags = null, today = todaysDailies(), points, founderOpen = false }) {
  const s = s0 || {};
  if (points == null || (s.dp && s.dp.d && s.dp.d[day] && s.dp.d[day].g && s.dp.d[day].g[game] != null)) return { skip: 'counted' };
  const next = { ...s, cp: countedPlays(s) + 1 };
  const dl = { n: 0, early: 0, ph: 0, ...(s.dl || {}) }, days = dayCounters(dl, day);
  const { swept } = countDay(next, s, dl, days[day], { game, day, hourET, flags, today, points, late: true });
  dl.days = days;
  const newest = Object.keys(days).sort().pop();
  dl.day = { k: newest, ...days[newest] };
  next.dl = dl;
  const from = s.xp || 0, items = [];
  if (swept) {
    payXp(next, from, SWEEP_XP, Math.min(now, dayStartAt(day)));
    const a = levelOf(from), b = levelOf(next.xp);
    if (b > a) items.push(...grant(next, rewardsBetween(a, b), now));
  }
  const aw = awardAll(next, now, { founderOpen });
  items.push(...aw.items);
  return { next, items, ach: aw.ach, xp: swept ? SWEEP_XP : 0, swept };
}

/** the per-day counters with `day`'s entry (a copy — safe to write), the two newest days kept; DM1's single `dl.day` migrates in */
function dayCounters(dl, day) {
  const days = {};
  for (const [k, v] of Object.entries(dl.days || {})) days[k] = { ...v, g: { ...((v && v.g) || {}) } };
  if (dl.day && dl.day.k && !days[dl.day.k]) days[dl.day.k] = { g: { ...(dl.day.g || {}) }, x: dl.day.x || 0, ...(dl.day.sw ? { sw: 1 } : {}) };
  if (!days[day]) days[day] = { g: {}, x: 0 };
  // (PFIX-3 — FABLE REVIEW 2's N4: never the run's OWN day — a run settled two days late found its day deleted here and the step threw)
  for (const k of Object.keys(days).sort().slice(0, -2)) if (k !== day) delete days[k];
  return days;
}
/**
 * PERFECT WEEK's week after a sweep on `day` (FREEFALL DAILY A — the owner, Nov 26): the day joins its Mon–Sun week's set (dl.wk — the two
 * newest weeks kept: a run that crossed 4 am into Monday still lands on Sunday's week), dl.wb = the most swept days in one week.
 * → the days swept in `day`'s week so far (PERFECT WEEK at core/daily.js#PERFECT_WEEK_N)
 */
function sweepWeek(dl, day) {
  const w = weekOfDay(day), wk = {};
  for (const [k, v] of Object.entries(dl.wk || {})) if (v && typeof v === 'object') wk[k] = { ...v };
  wk[w] = { ...(wk[w] || {}), [day]: 1 };
  for (const k of Object.keys(wk).sort().slice(0, -2)) if (k !== w) delete wk[k];
  dl.wk = wk;
  const n = Object.keys(wk[w]).length;
  dl.wb = Math.max(dl.wb || 0, n);
  return n;
}

/**
 * DFIX2 — PENTHOUSE at THE DAY'S CLOSE (FABLE REVIEW #2, finding 2 → Ben's decision 2): one winner's grant, PURE + idempotent by its key
 * (m/ph_<game>_<day>) — the server runs it inside ONE pstats transaction per winner (api/_lib/daily-close.js) once the day is over and its
 * COUNTING finishers are final. → { skip } | { next, items, ach }
 */
export function penthouseStep(s0, { game, day, now, founderOpen = false }) {
  const s = s0 || {};
  const key = `ph_${game}_${day}`;
  if (s.m && s.m[key]) return { skip: 'counted' };
  const next = { ...s, m: { ...(s.m || {}), [key]: now }, dl: { n: 0, early: 0, ...(s.dl || {}), ph: ((s.dl && s.dl.ph) || 0) + 1 } };
  pruneKeys(next.m, now);
  const aw = awardAll(next, now, { founderOpen });
  return { next, items: aw.items, ach: aw.ach };
}
