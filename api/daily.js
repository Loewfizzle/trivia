// POST /api/daily { action, … } — THE DAILY CONTRACT (PROGRESSION A; core/daily.js) + THE DAILY MODULE's ENGINE (DM1). Signed-in players with
// a profile; no database socket on the phone (THE PARKED DATABASE — a solo daily is /api only).
//   start  { game }            → { day, seed, startedAt, done? }      ONE OFFICIAL TRY: the first start is recorded (a refresh = the same try)
//                                 a JUDGED daily (PW1 — THE PASSWORD, _lib/pw.js: cart.judged) gets { day, startedAt, done?, run } instead — the run so
//                                 far from the SERVER's record (a resume), and NO seed (a seed a phone holds must say nothing about the answers)
//   ended  { game }            → { day, done, run, e? }   FIXES R2 — TAP A TICKET: YOUR OWN finished run of today for its end screen (read-only;
//                                 409 not_finished while unfinished — never a start; THE DROP: its final board, never its log)
//   guess  { game, word }      → { door, n, marks, solved?, failed?, word? (that door just closed), next?, done? }   a judged daily only: the server
//                                 judges every guess inside a transaction on its record; a word that isn't one is refused with NO cost (422 not_a_word)
//   dig / chord / pause / resume { game, … }  (CC1 — COAST CLEAR, _lib/cc.js: a judged cartridge's `moves`) → the cartridge's answer, ONE transaction
//                                 on its record each (a repeat is free: nothing written); every judged answer carries the server's `now` (the phone's clock)
//                                 DM1 — THE ROOM WINS: `pause { room? }` only while the player's room has really started a game (_lib/daily-room.js) — else 409 no_room_game
//   finish { game, result }    → { day, score, counted, stand: { n, pct, top, band }, outcome: { streak, items, ach, xp, lv, swept } }   checked + stored
//                                 server-side (a judged daily scores from ITS record — the phone's result is ignored; an unfinished run → 409 not_done)
//                                 PFIX-3: a finish THE DROP's replay refuses is scored at the last point its log can prove → + rf: true (`today` then
//                                 carries rf: { drop: true }) — never a 422 dead end
//                                 DM1 — THE THROWAWAY GATE: counted = the profile existed before that day's 4 am Eastern start (ppriv/{pid}/at — server-written
//                                 at creation). A non-counting result is kept (one try, the player's own score, the streak + the XP as usual) but is NOT in
//                                 the histogram / the band, YOUR TABLE, THE BOARD or any reward; `countsFrom` = when this profile's dailies start counting
//   today  { pids? }           → { day, dailies: [row…], mine: { game: score }, gated: { game: 'held' | 'new' }, started: { game: true } (in flight — DFIX2: yesterday's
//                                 unfinished run too, its day in startedDay: { game: yday }), stand: { game:
//                                 { n, top, pct } } (a counted score's place once ≥ BAND_MIN), lessons: { game: 1 }, countsFrom? (a same-day profile), friends: { pid: { game: { done } | { score } } }, table: [pid] }
//                                 (YOUR TABLE's TODAY — FRIENDS A: only YOUR FRIENDS (pfr/{pid}/f), ≤ 12; a friend's NON-COUNTING result is left out)
//   moves  { game, list: [{ a: 'dig' | 'chord', cell, buoys? }…] } → { day, answers: [resp | { refused }], now }   DFIX3 — COALESCED MOVES: the taps a
//                                 phone queued while an answer was in flight go out TOGETHER (≤ MAX_BATCH), applied in order inside ONE transaction on
//                                 the record (one invocation answers several cells; a refused move is its own { refused } slot, the rest still land)
//   lesson { game }            → { ok }   DM2 — a daily's first-time lesson seen (pstats/{pid}/ls/{game} — once per player, every device; DFIX3: THE
//                                 ONE-TIME HINT reads the same flag — `hint` rows)
//   room   { room }            → { mid: [uid…] }   DM1 — which players of YOUR room have a daily in flight (uids only — nothing about a run; DM2's host line)
//   today  { share: true }     → + share: { [game]: its share card's spoiler-free inputs } (BOARD 2.0 B — SHARE TODAY's tap only; your finished runs)
//   DAILY A — A `tries` CARTRIDGE (JAYWALK — _lib/jaywalk-daily.js): start → a NEW try { run: { seed, try, go, z, path, left, tries } } (an open
//                                 try closed first, scored as it stands; a 4th → 409 no_tries) · finish → the open try closed + replayed, the day's
//                                 score = the best closed try (the FIRST counts the day; a better one RAISES it) · roomWins { game, room } → THE
//                                 ROOM WINS ends the open try (the room checked: this player in it, 2+ players) · no pause, ever
//   DAILY A — DAILY BEST: a finish answers { best, newBest, first } for its daily; `today` carries best: { game: { best, newBest, first } }
//                                 (pstats/{pid}/db — js/core/daily-best.js: each daily's own rule)
//   week   {}                  → { day, week, ends, champ, faces, race, games, friends }   THIS WEEK (_lib/week.js#weekView — server-only `week/{wk}`)
//   weekPoints { id? | pid? }  → { week, day, face, me?, games: [{ id, name, ticket, p, mx? }], days: [{ d, t, c, g?, mx?, on? }], drop: { n, t }, total, of? }   THE POINTS
//                                 BREAKDOWN (THE PLAYERS' PASS — _lib/week.js#pointsView): a RACE row's player by daily + by day; never a pid
//   weekFinal { week }         → { week, rows: [{ id, rank, t, me?, …face }] (top 10), me?, n, out? }   THE FINAL RACE (Dec 28 — _lib/week.js#finalView): last
//                                 week's list as it was frozen at the crowning; any other week / no champion on show = 404; never a pid
//   points { pids? }           → { mine, friends: { pid: … }, table }   BOARD 2.0 A — DAILY POINTS for YOU + YOUR TABLE (the same friends `today` reads):
//                                 per board (daily · daily-<game>) { week, all, avg, days } — the values THE DAILIES' BOARDS hold (core/overall.js)
//
//   dly/{game}/{day}/s/{pid}: startedAt · r/{pid}: score · x/{pid}: 1 (DM1 — a non-counting result; 2 = HELD; a time = being counted: THE RELEASE) · h/{bucket}: count · n: finishers · p/{pid}: a judged
//   daily's record · b: the day's data (THE 4 AM PICKER — the pair / the board) · c: THE DAY'S CLOSE marker (DFIX2 — _lib/daily-close.js: PENTHOUSE
//   decided once the day is over, by the first start / today after 4 am)      (server only — the rules' default deny)
//   DM1 — THE CALL BUDGET: CALLS.max calls a uid per CALLS.windowMs (rl/dc_{uid} — a COAST CLEAR run is ~50–110 calls, a PASSWORD run ≤ 15) → 429 slow_down
//   DFIX3 — THE DIG PATH (docs/coastclear.md "The dig path + its timings"): a move waits on the database TWICE — the reads (the record + the start +
//   the board memo, in parallel) and ONE transaction attempt (the record is held in the SDK's cache by a listener for the call, so the transaction's
//   first run sees the real value — no "first null" round trip); the budget is a per-instance counter with the shared rl/ count written BEHIND it;
//   uid → pid memoised a minute. Every answer carries `Server-Timing` (auth · pre · load · tx;desc=attempts · total · region — no secrets).
import { withShow } from './_lib/catalog.js';   // (THE VAULT 1B: registers the server-only catalog + names only to owners)
import { route, send, readBody, requireUser, clientIp, ApiError } from './_lib/http.js';
import { ref, val, adminPids, emulated } from './_lib/fb.js';
import { keyOf } from './_lib/start-key.js';
import { pidOf } from './_lib/profiles.js';
import { bumpOwners } from './_lib/owners.js';
import { callBudget } from './_lib/budget.js';
import { dailySeed, openDailies, pickDay, liveFor, pairLiveOn, livePairs } from './_lib/dailies.js';
import { roomStarted, midDaily, roomGameProof } from './_lib/daily-room.js';
import { closeDays, recloseDay, sweepRuns } from './_lib/daily-close.js';
import { dailyOf, bucketOf, standing, todayView, todaysDailies, dailyRow, BAND_MIN, altPairOf, switchedOn } from '../js/core/daily.js';
import { streakDay, dayNum, dayOf, dayStartAt, countsOn } from '../js/core/streak.js';
import { dailyStep, countHeldStep, lastOf } from '../js/core/progress.js';
import { levelOf, emblemRank } from '../js/core/levels.js';
import { easternParts, weekKey } from '../js/core/week.js';
import { isPid } from './_lib/profiles.js';
import { tablePids } from '../js/core/friends.js';
import { dailyPoints, weekOfDay, POINTS, RESCORE_DAY } from '../js/core/daily-points.js';
import { weekStep, weekPaths, seedWeek, daysOfWeek } from '../js/core/weekly.js';   // (THIS WEEK — the week's numbers)
import { releaseProblem, unhold, finishedAt, bestLate } from '../js/core/daily-release.js';   // (THE RELEASE)
const weekLib = () => import('./_lib/week.js');   // (lazy — it pulls the boards: a dig never needs it)
const crownWeek = o => weekLib().then(m => m.crownWeek(o));
// THE PLACE BONUS (the owner, Dec 18–19 — _lib/daily-places.js): a day that is over settled ONCE (after its close + the sweep, BEFORE the crowning);
// a counting finish / a raise / a release that lands on a day already over RE-SETTLES that day (lazy: a dig never needs it)
const settlePublished = (...a) => import('./_lib/publish.js').then(m => m.settlePublished(...a));   // (lazy — it pulls the boards; THE ONE PUBLISH: what everybody sees = the newest stats)
const placesLib = () => import('./_lib/daily-places.js');
const settleDays = o => placesLib().then(m => m.settleDays(o));
const resettleDay = o => placesLib().then(m => m.resettleDay(o)).catch(() => null);
const forgetWeek = () => { weekLib().then(m => m.forgetWeek()).catch(() => {}); };
import { timing, noTiming } from './_lib/timing.js';
import { ensureTop, addTop, extraOf, tieKey, tieKeyOn, tieDataOf } from './_lib/every.js';
import { everyView, placeIn, placePast, dropFlagged, countWithout, TOP_KEEP, TOP_SHOW } from '../js/core/every.js';
import { noCountSet } from './_lib/nocount.js';
/** CITY I — DON'T COUNT: how many flagged accounts (not the viewer) counted a finish on this daily's day (one small read each — the set is tiny) */
async function flaggedFinished(base, nc, viewer) {
  if (!nc || !nc.size) return 0;
  const n = await Promise.all([...nc].filter(f => f !== viewer).map(async f => { const [r, x] = await Promise.all([val(`${base}/r/${f}`), val(`${base}/x/${f}`)]); return r != null && !x ? 1 : 0; }));
  return n.reduce((a, b) => a + b, 0);
}
import { saveShareCard, readShare, sharePage, sweepShares, CODE_RE, cardType, shareBase, shareImgQuery } from './_lib/share-card.js';   // (CITY E — THE TAPPABLE SHARE CARD)
import { housekeeping } from './_lib/housekeeping.js';   // (THE HOTFIX PASS: the log prune + the old nodes' sweep, on a week without errors too)
import { sweepRoomsIfDue } from './_lib/room-sweep.js';   // (THE FIX PASS — S2)
import { sweepSeen } from './_lib/seen.js';   // (THE FIX PASS — S9)
import { compactResults } from './_lib/results-sweep.js';   // (CITY G — results/ compacted past 14 days)
import { sweepKept } from './_lib/bbrun.js';   // (BOT BLITZ P4D)
import { sweepRuns as sweepSwRuns } from './_lib/swrun.js';   // (SIDEWAYS v12 — KEEP CRASHED RUNS: swrun/ past 7 days)
import { bestStep, bestView, pointsRaise, isBetter, BEST_DAILIES } from '../js/core/daily-best.js';   // (DAILY A — DAILY BEST + a better try's points)
import { roomJoined } from './_lib/daily-room.js';
const boardLib = () => import('./_lib/daily-board.js');   // (DAILY RUNS COUNT ON THE BOARDS — the one per-run board writer; lazy: it pulls every game's report rules, a dig never needs them)
import { daySplits, dayBoard, tableSplits } from './_lib/jaywalk-times.js';   // (J3 — THE TIME BOARDS: the day's split board)
import { timeView } from '../js/core/jw-times.js';

/** DM1 — THE CALL BUDGET: generous for real play (both dailies, retries, refreshes), a flood refused */
export const CALLS = { max: 400, windowMs: 10 * 60_000 };
/** DFIX3 — a coalesced call carries at most this many moves (a phone queues taps only while one answer is in flight) */
export const MAX_BATCH = 12;

/** DFIX3 — Server-Timing (no secrets) — HE2: moved to _lib/timing.js (THE HOLD'EM DEALER shares it); re-exported for the tests */
export { timing };

// DFIX3 — THE BUDGET OFF THE DIG PATH: a per-instance window counter decides AT ONCE; the shared count (rl/dc_{uid} — every warm instance) is
// written behind it, never waited for, and its refusal lifts the local count so a flood across instances still stops within one round trip
// (THE FIX PASS: ONE helper — api/_lib/budget.js — /api/report has its own)
const budget = callBudget('dc', CALLS);
export const forgetBudgets = () => budget.forget();

// DFIX3 — uid → pid memoised a minute per warm instance (uids/{uid} is written once at the profile's creation; a restore re-links a device from the
// profile screen, never mid-dig — the memo is short and only ever a HIT, a miss asks the database)
const PIDS = new Map(), PID_TTL = 60_000;
async function mine(uid, fresh = false) {   // (`fresh` — START + FINISH: a phone that just took its own card back (BRING YOUR CARD) never plays under the old one)
  const m = PIDS.get(uid);
  if (!fresh && m && Date.now() - m.at < PID_TTL) return m.pid;
  const pid = await pidOf(uid);
  if (!pid) throw new ApiError(404, 'no_profile');
  PIDS.set(uid, { pid, at: Date.now() });
  if (PIDS.size > 5000) for (const k of [...PIDS.keys()].slice(0, 1000)) PIDS.delete(k);
  return pid;
}
export const forgetPids = () => PIDS.clear();

// DFIX5 — THE HELD RUN (the owner: "noticeable lag on every dig"): a warm instance KEEPS the runner's record listener between moves (keyed by
// the player + the run's day — never the phone's word: the pid is the token's, the day dayOfCall's), and the run's start once it exists (written
// ONCE by `start` — one try), both through listeners held on the instance. A warm dig then reads NOTHING before its transaction — the record is already in the SDK's cache,
// pushed by the server on every change — and the transaction is its ONE database round trip (cle1 ↔ Iowa ≈ 20 ms, was two). Every guarantee is
// the transaction's, as before: a stale cached value is checked by the database and retried (the server's record is the truth), a repeat / a
// reorder free, the replay score, the throwaway gate, THE ROOM WINS. Idle runs are let go after HOLD_IDLE_MS; at most HOLD_MAX at once.
// THE DROP's moves (a cartridge with a `stash`) keep their own per-call read (PFIX-3 — the record read fresh before a chunk is stored).
export const HOLD_IDLE_MS = 3 * 60_000, HOLD_MAX = 300;
const HELD = new Map();   // `${base}/p/${pid}` → { ref (the record), sref (the start), at }
const noop = () => {};
const letGo = h => { h.ref.off('value', noop); h.sref.off('value', noop); };
function heldRun(base, pid, now) {
  const key = `${base}/p/${pid}`;
  for (const [k, h] of HELD) { if (now - h.at < HOLD_IDLE_MS && HELD.size <= HOLD_MAX) break; if (k !== key) { letGo(h); HELD.delete(k); } }
  let h = HELD.get(key);
  if (!h) { h = { ref: ref(key), sref: ref(`${base}/s/${pid}`), at: now }; h.ref.on('value', noop); h.sref.on('value', noop); HELD.set(key, h); }
  else { HELD.delete(key); HELD.set(key, h); }   // (the newest at the end — the sweep above lets the oldest go first)
  h.at = now;
  return h;
}
/** a value through a listener already held (the SDK's cache answers at once once the first value is in) */
const heldVal = r => new Promise((res, rej) => r.once('value', snap => res(snap.val()), rej));
/** the tests: let every held run go (a test that rewrites a record behind the server's back starts clean) */
export const forgetHeld = () => { for (const h of HELD.values()) letGo(h); HELD.clear(); };
export const heldCount = () => HELD.size;
/** DFIX5 — the OWNER (ADMIN_PIDS — the same test /admin uses; on the emulators also `testAdmins/{pid}`, like the dealer's): COAST CLEAR's dig
 *  readout is shown to him only — the phone hears it from `start`, never decides it */
async function ownerOf(pid) {
  if (!pid) return false;
  if (adminPids().includes(pid)) return true;
  return emulated() ? !!(await val(`testAdmins/${pid}`)) : false;
}
const cartOf = id => { const c = dailyOf(id); if (!c) throw new ApiError(404, 'no_daily'); return c; };
const DAY_KEY = /^d\d{8}$/;
/** the streak day before `dk` */
export const prevDay = dk => dayOf(dayNum(dk) - 1);
/**
 * DFIX1 — A RUN KEEPS ITS OWN DAY: every call after `start` names the day its start returned (`body.day`). Today's, or YESTERDAY's (a run
 * that crossed 4 am Eastern finishes on its own day — the caller then checks the player has a start there, else 409 not_started); no day =
 * today (an old phone). Anything else (a made-up day, two back, tomorrow) → 400 bad_day. The server never re-reads the clock for a run in flight.
 */
export function dayOfCall(body, now) {
  const today = streakDay(now);
  const d = body && body.day;
  if (d == null || d === today) return today;
  if (typeof d === 'string' && DAY_KEY.test(d) && d === prevDay(today)) return d;
  throw new ApiError(400, 'bad_day', 'That day isn’t open.');
}
/** DM1 — THE THROWAWAY GATE: core/streak.js#countsOn (pure — re-exported for the tests that import it from here) */
export { countsOn };
/** the profile's server-side creation time (ppriv/{pid}/at — written once, by the server, when the profile is made) */
const createdAtOf = pid => val(`ppriv/${pid}/at`);
/**
 * THE ANSWER GATE (THE SERVER-REVIEW PASS — D3, the owner, Dec 15): a NON-COUNTING profile (a same-day account — THE THROWAWAY GATE) gets its
 * MARKS but never the day's answer while that day is open — THE PASSWORD's shut-door word, COAST CLEAR's board (a cartridge's showsAnswer /
 * hideAnswer). A counting profile keeps it (seeing it after your own run is the payoff). A day is OVER only once no run of it can still be finished:
 * yesterday's stays gated today (a START is a 48-hour ticket — DFIX1: a run that crossed 4 am still finishes + counts on its own day; THE FRESH-EYES
 * REVIEW #1). A DON'T COUNT profile (the owner's flag on a second account — nocount/{pid}, read as every list reads it) is gated too (#2).
 * The profile's creation time is read only when an answer would carry one (never on a plain dig) — and kept per warm function: it never changes.
 */
const MADE = new Map();
async function hidesAnswer(pid, day, now) {
  const today = streakDay(now);
  if (day !== today && day !== prevDay(today)) return false;
  if ((await noCountSet(now)).has(pid)) return true;
  let at = MADE.get(pid);
  if (at == null) {
    at = Number(await createdAtOf(pid)) || 0;
    MADE.set(pid, at);
    if (MADE.size > 2000) MADE.delete(MADE.keys().next().value);
  }
  return !countsOn(at, day);
}
/** an answer / a run view through THE ANSWER GATE (unchanged for a counting profile, a daily without an answer to keep, or nothing to hide) */
export async function gateAnswer(cart, x, { pid, day, now }) {
  if (!x || !cart || typeof cart.hideAnswer !== 'function' || !cart.showsAnswer(x)) return x;
  return (await hidesAnswer(pid, day, now)) ? cart.hideAnswer(x) : x;
}
/** the tests: forget the remembered creation times */
export const forgetMade = () => MADE.clear();

export async function dailyAction(uid, body, now = Date.now(), T = noTiming, ip = '') {
  body = body && typeof body === 'object' ? body : {};
  const ms0 = T.ms ? T.ms() : 0;
  // THE CALL BUDGET (in memory — DFIX3: it never adds a wait to a dig) + the live dailies (THE GO-LIVE SWITCH, cached ~30 s)
  // (THE HARDENING PASS — B9: + the caller's ADDRESS — a fresh anonymous uid is no fresh budget)
  if (!budget(uid, now, ip)) throw new ApiError(429, 'slow_down', 'Too many moves — wait a minute.');
  // (CITY D — SCORES SHOWS INSTANTLY: `every` asks for its pid + the faces module WHILE the switch is read — one trip, not three)
  const early = body.action === 'every' ? { pid: mine(uid), lb: import('./_lib/lb.js') } : null;
  if (early) { early.pid.catch(() => {}); early.lb.catch(() => {}); }
  await openDailies(now);
  T.mark('pre');
  const today = streakDay(now);
  // (THE BUG HUNT, Dec 21: a run on the SERVER's clock gets its GO from when its START is ANSWERED — the day's first call closes yesterday in front of
  //  it, seconds on a cold function: GO had passed before the phone had its grid)
  const goNow = () => now + Math.max(0, Math.round((T.ms ? T.ms() : 0) - ms0));
  switch (body.action) {
    case 'start': {
      const pid = await mine(uid, true), cart = cartOf(body.game);
      // a run in flight on YESTERDAY's day (the phone remembers its day) resumes there until it is finished — never a start on yesterday's day,
      // never a second try: with no start there, or its score already in, the start is today's
      let day = today, startedAt = null;
      const asked = body.day;
      if (!cart.tries && typeof asked === 'string' && DAY_KEY.test(asked) && asked === prevDay(today)) {   // (DAILY A: a try is never resumed — tries are today's)
        const [s0, r0] = await Promise.all([val(`dly/${cart.id}/${asked}/s/${pid}`), val(`dly/${cart.id}/${asked}/r/${pid}`)]);
        if (s0 && r0 == null) { day = asked; startedAt = s0; }
      }
      const base = `dly/${cart.id}/${day}`;
      // (GLOW WORDS DAILY A — THE PAIR SCHEDULE: a paired daily on a day that isn't its own is not in the day's set — no start, nothing written)
      if (!liveFor(day).includes(cart.id)) throw new ApiError(404, 'no_daily', 'That daily isn’t on today.');
      // THE 4 AM PICKER: the day's set fixed for EVERY live daily on its first start (lazy, idempotent — a memo per warm function)
      const picked = pickDay(day, now).catch(() => null);
      // DFIX2 — THE DAY'S CLOSE (PENTHOUSE for yesterday's final finishers): lazy too, a memo per warm function (never on a move)
      const closed = closeDays({ games: todaysDailies(), now }).then(() => sweepRuns({ games: todaysDailies(), now, settle: settleRun })).then(() => settleDays({ games: todaysDailies(), now }).catch(() => null)).then(() => crownWeek({ now })).catch(() => null);
      sweepShares({ now }).catch(() => null);   // (CITY E: the share cards past 7 days — once a day per warm function, never waited on)
      // (DFIX2 — OPTIONAL: the day's first start while the database hiccups — the picker's failure was swallowed above; the second load's →
      //  503 `busy`, which the phone retries, never a 500)
      const loadDay = () => (cart.load ? cart.load(day, now).catch(e => { throw new ApiError(503, 'busy', 'The dailies are waking up — try again in a moment.', { cause: String(e && e.message || e) }); }) : null);
      // (BEN'S ANSWERS, Dec 21 — A SLOW START NEVER COSTS CLOCK TIME: `answerStart` (THE PASSWORD, COAST CLEAR) — the run's clock IS the start stamp, and it
      //  was the moment the call came IN: the day's close + the picker + a cold board, seconds on the day's first call, were on the player's time. All of
      //  that runs FIRST now and the stamp is the last thing before the answer — the SERVER's clock alone, before the phone has seen anything of the run.
      //  A stamp already there is never moved: a refresh, a RESUME, an answer that got lost keep the first start)
      let fresh = null;
      if (cart.answerStart && startedAt == null && !(startedAt = await val(`${base}/s/${pid}`))) {
        await Promise.all([picked, closed]);
        const [data, owner] = await Promise.all([loadDay(), cart.diag ? ownerOf(pid) : false]);
        let at = 0;
        const tx = await ref(`${base}/s/${pid}`).transaction(cur => (cur ? cur : (at = goNow())));
        startedAt = tx.committed ? tx.snapshot.val() : await val(`${base}/s/${pid}`);
        if (tx.committed && startedAt === at) fresh = { data, owner };   // (OUR stamp: a run nobody has played yet — nothing more to read)
      }
      if (fresh) {
        const run = cart.resume({ record: null, day, startedAt, data: fresh.data, now, pid, base });
        return { day, startedAt, done: null, run, now: goNow(), took: goNow() - now, ...(fresh.owner ? { owner: true } : {}) };
      }
      if (startedAt == null) {
        // (THE SERVER-REVIEW PASS — D5 a's twin (the review's E6): a parallel start ABORTED on another call's not-yet-confirmed stamp and answered a
        //  `startedAt` the database never kept. The claim never aborts now: a stamp already there is written back (a compare-and-set — a stale or
        //  unconfirmed value is retried on the real one), and a claim that still did not commit reads the stamp afresh)
        const tx = await ref(`${base}/s/${pid}`).transaction(cur => (cur ? cur : now));
        startedAt = tx.committed ? tx.snapshot.val() : await val(`${base}/s/${pid}`);
      }
      const done = await val(`${base}/r/${pid}`);
      await Promise.all([picked, closed]);
      // DAILY A — A `tries` CARTRIDGE (JAYWALK): a NEW try every start (the open one closed first — condition 1 — and the day's score settled
      // from it); a 4th refused. Never a resume, never a pause.
      if (cart.tries) {
        const r = await cart.startTry({ pid, uid, day, now: goNow(), startedAt, cvs: body.cvs, cvr: body.cvr, today, resume: body.resume === 1, k: keyOf(body.k) });   // (J2: `cvs` — the newest JAYWALK course version the phone knows · J2 FIX: `cvr` — its v2 numbers' revision)
        const fin = r.prior ? await finishRun({ pid, cart, day, now, today }).catch(e => { console.warn('try settle', e && e.code); return null; }) : null;
        if (r.prior) await creditQuiet({ pid, cart, day, now, closed: r.prior });
        const score = fin ? fin.score : done;
        // (Nov 28 — THE HELD TRIES: a `tries` cartridge whose tries HOLD (legs): START on a try in flight RESUMES it — or, when it can't come back
        //  (the hold did not count, none left, the run over), that try ENDED + scored here: the phone shows its end card, no new try opened)
        if (r.ended) {
          const view = cart.resume({ record: await val(`${base}/p/${pid}`), data: null });
          return { day, startedAt, done: score ?? null, run: null, ended: r.ended, now, fin: { ...(fin ? { score: fin.score, counted: fin.counted, ...(fin.held ? { held: true } : {}), ...bestBits(fin), stand: fin.stand, outcome: fin.outcome, raised: !!fin.raised } : { score: score ?? null }), try: r.prior || r.last || null, left: view.left, tries: view.tries } };
        }
        if (r.refused === 'no_tries') throw new ApiError(409, 'no_tries', 'No tries left today.', { day, done: score ?? null, run: r.run });
        if (r.refused === 'old_version') throw new ApiError(409, 'old_version', 'Refresh the page to play today\'s course.');
        if (r.refused) throw new ApiError(409, 'refused', 'Try that again.');
        return { day, startedAt, done: score ?? null, run: r.run, now, ...(fin ? { prior: { score: fin.score, counted: fin.counted, ...bestBits(fin) } } : {}) };
      }
      // HIGH RISE DAILY A — A `held` CARTRIDGE (THE HELD RUN — ONE SHOT a day in LEGS): a fresh run, a RESUME (a hold used — the open leg
      // closed first, the slab's entry picked from what the SERVER has) or, once it can't come back, the run ENDED + scored here
      if (cart.held) {
        if (done != null) return { day, startedAt, done, run: null, now };
        const r = await cart.startHeld({ pid, uid, day, now: goNow(), startedAt, today, k: keyOf(body.k) });
        if (r.refused) throw new ApiError(409, 'busy', 'Try that again.');
        if (r.ended) {
          const fin = await finishRun({ pid, cart, day, now, today }).catch(e => { console.warn('held settle', e && e.code); return null; });
          return { day, startedAt, done: fin ? fin.score : null, run: null, ended: r.ended, now, ...(fin ? { fin: { score: fin.score, counted: fin.counted, ...(fin.held ? { held: true } : {}), ...bestBits(fin), stand: fin.stand, outcome: fin.outcome } } : {}) };
        }
        return { day, startedAt, done: null, run: r.run, now };
      }
      if (cart.judged) {
        let [record, data] = await Promise.all([val(`${base}/p/${pid}`), loadDay()]);
        // (THE DROP A — a cartridge's `begin`: the start on its record inside ONE transaction — THE DROP's first start makes it, a later one is a
        //  RESUME at the latest checkpoint that costs one of its pauses; a finished run is left alone)
        if (cart.begin && done == null) {
          const tx = await ref(`${base}/p/${pid}`).transaction(cur => { const b = cart.begin({ record: cur, startedAt, now, data }); return b === cur ? undefined : b; });
          record = tx.snapshot.val();
        }
        const [run, owner] = await Promise.all([Promise.resolve(cart.resume({ record, day, startedAt, data, now, pid, base })).then(v => gateAnswer(cart, v, { pid, day, now })), cart.diag ? ownerOf(pid) : false]);
        return { day, startedAt, done: done ?? null, run, ...(cart.answerStart ? { now: goNow(), took: goNow() - now } : { now }), ...(owner ? { owner: true } : {}) };   // (answerStart: `now` = the ANSWER's instant, `took` = the ms this call worked before it — the phone sets the clock it SHOWS by them)
      }
      return { day, seed: await dailySeed(cart.id, day), startedAt, done: done ?? null };
    }
    // FIXES R2 — TAP A TICKET: a player's OWN FINISHED run of TODAY, read back for its end screen (read-only — never a start: no s/ write, no
    // begin, no clock). Refused while the run is unfinished (its answers + board stay server-side until then) and for a daily with no judged
    // record. THE DROP answers its final board (cart.endView — the share's replay, junk SOLID), never its log.
    case 'ended': {
      // (BREACH P4b — a cartridge with `endedDay` may read the run's OWN day: a crack that finished just past 4 am, a released hold's file; every other daily = today)
      const pid = await mine(uid), cart = cartOf(body.game), day = cart.endedDay ? await cart.endedDay({ pid, asked: body.day == null ? null : body.day, today, now }) : today, base = `dly/${cart.id}/${day}`;
      const done = await val(`${base}/r/${pid}`);
      if (done == null) throw new ApiError(409, 'not_finished', 'That run isn’t finished yet.');
      if (!cart.judged) throw new ApiError(404, 'no_screen', 'That daily has no end screen to show.');
      const [record, data, startedAt] = await Promise.all([val(`${base}/p/${pid}`), cart.load ? cart.load(day, now) : null, val(`${base}/s/${pid}`)]);
      if (!record) throw new ApiError(404, 'no_screen', 'That run has no record to show.');
      const ctx = { record, day, startedAt, data, now, pid, base, ack: body.seen === 1 };   // (BREACH P4b: `seen` — the phone SHOWED a released file: its mark comes off)
      const run = await gateAnswer(cart, cart.endView ? await cart.endView(ctx) : await cart.resume(ctx), { pid, day, now });
      if (!run) throw new ApiError(404, 'no_screen', 'That run has no record to show.');
      return { day, done, run, now, ...(cart.id === 'coastclear' ? { e: await val(`${base}/e/${pid}`) } : {}) };   // (BREACH P4b: + `now` — the locked terminal's countdown on the server's clock)
    }
    case 'guess': {
      const day = dayOfCall(body, now);
      const pid = await mine(uid), cart = cartOf(body.game), base = `dly/${cart.id}/${day}`;
      if (!cart.judged || typeof cart.judge !== 'function') throw new ApiError(400, 'bad_action', 'This daily has no such move.');
      // (FR7 FIXES A — DY2: with the guess's place `k`, the record is read too — a REPEAT of a guess whose answer was lost is answered from it,
      // nothing written; an old phone sends no k = the old path)
      const k = body.k == null ? null : body.k;
      const [startedAt, result, data, rec0] = await Promise.all([val(`${base}/s/${pid}`), val(`${base}/r/${pid}`), cart.load ? cart.load(day, now) : null,
        k != null ? val(`${base}/p/${pid}`) : null]);
      if (!startedAt) throw new ApiError(409, 'not_started', 'Start today’s daily first.');
      // the word's spelling first — refused before anything is written (no cost); then the guess inside ONE transaction on the record
      const pre = cart.judge({ record: null, word: body.word, day, startedAt, now, data });
      if (pre.refused === 'not_a_word') throw new ApiError(422, 'not_a_word', 'Not in the word list.');
      if (k != null) {
        const a = cart.judge({ record: rec0, word: body.word, k, day, startedAt, now, data });
        if (a.again) return { day, ...(await gateAnswer(cart, a.again, { pid, day, now })), again: true };
        if (a.refused === 'out_of_step') throw new ApiError(409, 'out_of_step', 'That guess is out of step.');
      }
      if (result != null) throw new ApiError(409, 'finished', 'Today’s run is done.');
      let out = null, refused = null, again = false;
      const tx = await ref(`${base}/p/${pid}`).transaction(cur => {
        // (a first attempt on an empty cache sees null: judged without k, so it never aborts there — the SDK retries on the real value)
        const r = cart.judge({ record: cur, word: body.word, k: cur == null ? null : k, day, startedAt, now, data });
        if (r.again) { again = true; refused = null; out = r.again; return undefined; }
        again = false;
        if (r.refused) { refused = r.refused; out = null; return undefined; }
        refused = null; out = r.resp;
        return r.record;
      });
      if (again && out) return { day, ...(await gateAnswer(cart, out, { pid, day, now })), again: true };
      if (refused === 'out_of_step') throw new ApiError(409, 'out_of_step', 'That guess is out of step.');
      if (!tx.committed || !out) throw new ApiError(409, refused === 'done' ? 'finished' : refused === 'closed' ? 'closed' : 'refused', refused === 'done' ? 'Today’s run is done.' : 'That door is closed.');
      return { day, ...(await gateAnswer(cart, out, { pid, day, now })) };
    }
    case 'dig': case 'chord': case 'pause': case 'resume': case 'moves': case 'checkpoint': case 'ppause': case 'open': case 'answer': {
      // CC1 — a judged cartridge's MOVES (COAST CLEAR): the record + the start + the day's data (its board) in parallel, then ONE transaction on the
      // record. DFIX3 — `moves` = several queued taps in ONE call (applied in order, one transaction, one answer each); THE DIG PATH = two waits
      const day = dayOfCall(body, now);
      const pid = await mine(uid), cart = cartOf(body.game), base = `dly/${cart.id}/${day}`;
      const batch = body.action === 'moves';
      if (!cart.judged || typeof cart.act !== 'function') throw new ApiError(400, 'bad_action', 'This daily has no such move.');
      let list;
      if (batch) {
        list = Array.isArray(body.list) ? body.list : null;
        if (!list || !list.length || list.length > MAX_BATCH || !list.every(m => m && typeof m === 'object' && (m.a === 'dig' || m.a === 'chord') && (cart.moves || []).includes(m.a))) throw new ApiError(400, 'bad_moves', 'Those moves don’t read.');
        list = list.map(m => ({ a: m.a, cell: m.cell, ...(m.a === 'chord' ? { buoys: m.buoys } : {}) }));
      } else {
        if (!(cart.moves || []).includes(body.action)) throw new ApiError(400, 'bad_action', 'This daily has no such move.');
        list = [{ a: body.action, cell: body.cell, buoys: body.buoys, at: body.at, add: body.add, k: body.k, fin: body.fin, aw: body.aw, ...(body.go === 1 ? { go: 1 } : {}), ...(body.i != null ? { i: body.i } : {}), ...(body.put != null ? { put: body.put } : {}) }];   // (BORDERLINE: `i` = the choice, `put` = the five states � THE DROP A: a run's chunk; THE DROP B: `aw` — away past the bound, no pause left; BREACH P4b: `go` — THE GO)
      }
      // the record HELD in the SDK's cache for this call (a listener): the transaction's first attempt then runs on the real value — ONE round
      // trip, not the "first null" two (the listener goes in `finally`, whatever happens)
      // DFIX5 — THE HELD RUN (heldRun above): a cartridge without a `stash` (COAST CLEAR) keeps its listener + its start between calls — a warm
      // move then waits on the database ONCE (the transaction); THE DROP keeps the per-call listener exactly as before
      const held = cart.stash ? null : heldRun(base, pid, now);
      const recRef = held ? held.ref : ref(`${base}/p/${pid}`), hold = () => {};
      if (!held) recRef.on('value', hold);
      let outs = [], attempts = 0;
      try {
        let [rec0, startedAt, data, room] = await Promise.all([
          heldVal(recRef),
          held ? heldVal(held.sref) : val(`${base}/s/${pid}`), cart.load ? cart.load(day, now) : null,
          body.action === 'pause' ? roomStarted({ uid, pid, code: body.room, now }) : null]);
        // (HIGH RISE DAILY B — a `held` cartridge's FREE hold needs the game start's identity + a real party: roomGameProof)
        // (THE FIX PASS — S6: EVERY cartridge's room pause — THE DROP's + COAST CLEAR's paused free for a room one person made with an incognito
        //  tab: now the same proof, and refused unless ANOTHER player with a counted profile is in that game; THE DROP keys its pause to the
        //  game start — ONE pause a start, as HIGH RISE's free hold)
        const roomProof = body.action === 'pause' && room ? await roomGameProof({ uid, pid, code: room, now }) : null;
        if (body.action === 'pause' && room && !cart.held && !(roomProof && roomProof.others >= 1)) room = null;
        T.mark('load');
        if (!startedAt) throw new ApiError(409, 'not_started', 'Start today’s daily first.');
        // (THE DROP A — a cartridge's `stash`: the upload's own data written beside the record — THE DROP's log chunk. PFIX-3 (FABLE REVIEW 2 —
        //  M2, S1): the RECORD IS READ FIRST — a chunk is stored only for a run in flight, when its judge would take it (never from a profile
        //  with no run, never a shorter chunk over a longer one); a chunk that was NOT stored is marked `ns`, so the move never counts a log
        //  the store doesn't hold (the record moved in between → the phone sends it again))
        if (!batch && cart.stash && typeof body.add === 'string' && body.add) {
          const stash = await cart.stash({ action: body.action, body, base, pid, record: rec0, now });
          if (stash) await ref('/').update(stash); else list[0].ns = 1;
          T.mark('stash');
        }
        // DM1 — THE ROOM WINS: a pause only for a room that really started a game (the clock keeps running otherwise)
        if (body.action === 'pause' && !room) throw new ApiError(409, 'no_room_game', 'The clock only stops when your room starts a game.');
        await recRef.transaction(cur => {
          attempts++; outs = [];
          let rec = cur;
          for (const mv of list) {
            const r = cart.act({ action: mv.a, body: mv, record: rec, day, startedAt, now, data, room: !!room, roomProof });
            if (r.refused) outs.push({ refused: r.refused, status: r.status || 409 });
            else outs.push({ resp: r.resp });
            if (r.record) rec = r.record;                          // (a refusal may still close a pause — the record it hands back is kept)
          }
          // a transaction's first call could still see null (a cold cache): never abort on it — write what the moves made (or the fresh record), so
          // the server checks it against the stored one and retries with the real record
          if (cur == null) return rec || { st: startedAt };
          // nothing changed (a repeat, a refusal) → nothing written. THE BEFORE-LAUNCH PASS — REVIEW A9: a HELD run's first attempt ran on the
          // listener's CACHED record — an abort there was never checked against the database (another instance may have moved the run): the
          // unchanged record goes back ONCE (a compare-and-set — a stale copy makes the database retry on the real record, then the answer stands)
          if (rec === cur) return held && attempts === 1 ? cur : undefined;
          return rec;
        });
        T.mark('tx', attempts);
      } finally { if (!held) recRef.off('value', hold); }
      const wording = code => (code === 'finished' ? 'Today’s run is done.' : code === 'pause_limit' ? 'No more pauses this run — the clock is running.' : code === 'paused' ? 'The run is paused.' : 'That move doesn’t work there.');
      if (batch) return { day, answers: await Promise.all(outs.map(o => (o.refused ? { refused: o.refused === 'done' ? 'finished' : o.refused } : gateAnswer(cart, o.resp, { pid, day, now })))), now };
      const o = outs[0];
      if (!o) throw new ApiError(409, 'refused', 'Try that again.');
      if (o.refused) { const code = o.refused === 'done' ? 'finished' : o.refused; throw new ApiError(o.status, code, wording(code)); }
      return { day, ...(await gateAnswer(cart, o.resp, { pid, day, now })), now };
    }
    case 'finish': {
      const day = dayOfCall(body, now);
      const pid = await mine(uid, true), cart = cartOf(body.game);
      if (cart.tries) return finishTry({ pid, cart, day, now, today, why: 'fin', T, tri: Number.isInteger(body.try) ? body.try : null });
      // (HIGH RISE DAILY A — a `held` cartridge: FINISH ends the run first — its open leg closed: the judge reads every leg as it stands)
      if (cart.held) {
        await cart.endRun({ pid, day, now, why: 'fin' });
        const out = await finishRun({ pid, cart, day, now, today, result: body.result, T });
        // (DAILY RUNS COUNT ON THE BOARDS: the run on its game's per-run board too — once; a finish sent again finds it credited)
        const credit = await creditOneRun({ pid, cart, day, now }).catch(e => { console.warn('run credit', e && e.message); return null; });
        return credit ? { ...out, credit } : out;
      }
      return finishRun({ pid, cart, day, now, today, result: body.result, T });
    }
    // DAILY A — THE ROOM WINS for a `tries` cartridge (JAYWALK): joining a room (2+ players, this player in it) ENDS the open try — scored as it
    // stands; the room's dy flag stays the phone's. Refused (403 not_in_room) when the room isn't real — the try runs on.
    case 'roomWins': {
      const pid = await mine(uid), cart = cartOf(body.game);
      if (!cart.tries) throw new ApiError(400, 'bad_action', 'This daily has no such move.');
      if (!(await roomJoined({ uid, pid, code: body.room }))) throw new ApiError(403, 'not_in_room', 'Only a room you are in, with someone else in it.');
      const day = dayOfCall(body, now);
      return finishTry({ pid, cart, day, now, today, why: 'room', T });
    }
    case 'today': {
      const day = today;
      const games = liveFor(day);   // (GLOW WORDS DAILY A — the DAY's set: THE PAIR SCHEDULE's other daily is not on today's list)
      // the list for the DAILY screen (DM2 — TODAY's rows, the SCORES sections, the dock badge): the LIVE dailies, in order — answered WITHOUT a
      // profile too (a new phone still sees the dock button; THE GO-LIVE SWITCH off → an empty list → no button)
      const dailies = games.map(id => { const r = dailyRow(id) || {}, c = dailyOf(id) || {}; return { id, name: r.name || c.name, order: r.order ?? 99, ticket: r.ticket || id, lesson: !!r.lesson, better: c.better || 'high', hook: r.hook || r.tag || '', ...(c.tries ? { tries: c.tries } : {}), ...(typeof c.tie === 'function' ? { tie: 1 } : {}) }; });   // (`tie` — THE PASSWORD TIE-BREAK: its places are never shared — today-logic.js#tableFor)
      const pid = await pidOf(uid);
      // DFIX2 — THE DAY'S CLOSE runs from `today` too (the title's first call of the day): a memo per warm function
      const closing = closeDays({ games: todaysDailies(), now }).then(() => sweepRuns({ games: todaysDailies(), now, settle: settleRun }))   /* (every registered daily: yesterday's other half of THE PAIR closes too) */.then(() => settleDays({ games: todaysDailies(), now }).catch(() => null))   /* (THE PLACE BONUS — before the crowning: Sunday's places are in the week it crowns) */.then(() => crownWeek({ now })).catch(() => null);   // (THIS WEEK — Monday 4 am: last week's CHAMPION, after the runs that can't come back are scored)
      sweepShares({ now }).catch(() => null);   // (CITY E: the share cards past 7 days — THE DAY'S CLOSE's sweep, no idle poll)
      compactResults({ now }).catch(() => null);   // (CITY G: results/ past 14 days compacted — js/core/results-compact.js — once a day, never waited on)
      sweepKept({ now }).catch(() => null);   // (BOT BLITZ P4D — THE KEPT RUNS: past 30 days + past 200 a player)
      sweepSwRuns({ now }).catch(() => null);   // (SIDEWAYS v12 — KEEP CRASHED RUNS: every replay record past 7 days goes — once a day, never waited on)
      sweepRoomsIfDue(now).catch(() => null);   // (THE FIX PASS — S2: the stale rooms swept on the server, at most hourly — never waited on)
      housekeeping(now);   // (THE HOTFIX PASS: the logs + the old nodes - their own windows, never waited on)
      sweepSeen(now).catch(() => null);   // (THE FIX PASS — S9: the hashed addresses past 14 days, once a day — never waited on)
      if (!pid) { await closing; const champ = await weekLib().then(m => m.championPub(now)).catch(() => null); return { day, dailies, ...(champ ? { champ } : {}), mine: {}, gated: {}, started: {}, stand: {}, lessons: {}, friends: {}, table: [], noProfile: true }; }
      const mineScores = {}, gated = {}, started = {}, startedDay = {}, stand = {}, shareOf = {}, rfOf = {}, placeOf = {}, extraMine = {}, progOf = {}, checked = {}, tieMine = {};
      // (HIGH RISE FUN PASS A — THE DAY's TWIST: a cartridge with a `twist(day)` names its day's twist ('GOLD FLOORS' …) — the ticket says it; PURE, no read)
      const twOf = {};
      for (const g of games) { const C = dailyOf(g); const n = C && typeof C.twist === 'function' ? C.twist(day) : ''; if (n) twOf[g] = String(n).slice(0, 24); }
      // (CITY D — SCORES SHOWS INSTANTLY: the profile's own reads + YOUR TABLE's friends list start NOW, beside the dailies' reads — never after)
      const lsP = Promise.all([val(`pstats/${pid}/ls`), createdAtOf(pid)]), pfrP = val(`pfr/${pid}`), dbP = val(`pstats/${pid}/db`);
      const triesOut = {};
      const yday = prevDay(day);
      // (PRISM WRAP — THE OPEN RUN: the daily whose run the asking phone has on its screen right now (js/daily/today.js) — settleRun leaves it to
      //  that phone: its own last upload is on its way and the judge's rule ends the run (THE DROP: the checkpoint + 15 s), never this read)
      const openId = typeof body.open === 'string' ? body.open : null;
      await Promise.all(games.map(async g => {
        const base = `dly/${g}/${day}`;
        // (CITY D: the result, the start + the NOT COUNTED mark in ONE trip)
        let [v, s0, xg] = await Promise.all([val(`${base}/r/${pid}`), val(`${base}/s/${pid}`), val(`${base}/x/${pid}`)]);
        // (THE DROP A: a run in flight that can never come back — or ended with no finish — is scored now, at its last checkpoint)
        if (s0 && dailyOf(g) && dailyOf(g).tries) {
          // (DAILY A — condition 1: an open try that can't be in play any more is closed + counted here; the tries' state for the ticket)
          // (THE LID PASS — G2: + `open` — the asking phone's own try, on its screen or with its writes still owed (js/daily/today.js), is never
          //  closed by its own `today`: a woken phone asked before its socket came back and its queued chunks met a closed node)
          const f = await settleRun({ pid, cart: dailyOf(g), day, now, today, open: g === openId }).catch(() => null);
          if (f && f.score != null) { v = f.score; xg = await val(`${base}/x/${pid}`); }
          const rec = await val(`${base}/p/${pid}`), C = dailyOf(g), view = C.resume({ record: rec, data: null });
          triesOut[g] = { used: view.used, left: view.left, tries: view.tries, open: view.tries.some(x => x.open) };
          if (triesOut[g].open) started[g] = true;
        } else if (s0 && v == null && dailyOf(g)) { const f = await settleRun({ pid, cart: dailyOf(g), day, now, today, open: g === openId }).catch(() => null); if (f && f.score != null) { v = f.score; xg = await val(`${base}/x/${pid}`); } }
        if (s0 && v == null && !(dailyOf(g) && dailyOf(g).tries)) started[g] = true;   // (IN PROGRESS → RESUME)
        // (HIGH RISE DAILY B — a HELD run's ticket: "FLOOR 47 · ONE SHOT" — the floor the SERVER's own log stands on (the cartridge's `progress`))
        if (started[g] && dailyOf(g) && typeof dailyOf(g).progress === 'function') { const p = await dailyOf(g).progress({ pid, day, now }).catch(() => null); if (p) progOf[g] = p; }
        // DFIX2 (FABLE REVIEW #2, finding 7): YESTERDAY's run still in flight (DFIX1's yesterday-key rule — a tap resumes it) reads RESUME too
        if (!s0 && v == null && !(dailyOf(g) && dailyOf(g).tries)) {   // (DAILY A: a try never resumes — yesterday's is closed by THE DAY'S CLOSE)
          const [s1, r1] = await Promise.all([val(`dly/${g}/${yday}/s/${pid}`), val(`dly/${g}/${yday}/r/${pid}`)]);
          const gone = s1 && r1 == null && dailyOf(g) ? await settleRun({ pid, cart: dailyOf(g), day: yday, now, today, open: g === openId }).catch(() => null) : null;
          if (s1 && r1 == null && !(gone && gone.score != null)) { started[g] = true; startedDay[g] = yday; }
        }
        if (v == null) return;
        mineScores[g] = v;
        // (CITY D: the finished run's pieces SIDE BY SIDE — the spot icons, the rescue mark, the share inputs + the EVERYONE line's numbers)
        const shareIn = async () => { let cart = null; try { cart = cartOf(g); } catch { /* not a judged daily */ } if (cart && cart.share) { try { const [record, data] = await Promise.all([val(`${base}/p/${pid}`), cart.load ? cart.load(day, now) : null]); const s = await cart.share({ record, day, startedAt: s0, data, base, pid }); if (s) shareOf[g] = s; } catch { /* the card falls back to the line */ } } };
        const [ex, rf, , H, tieRec] = await Promise.all([
          // (DFIX5 — THE SPOT ICONS: your finished run's extra from the server's record — COAST CLEAR's spots)
          dailyOf(g) && dailyOf(g).extra ? extraOf(dailyOf(g), base, pid, { day, now }).catch(() => null) : null,
          // (PFIX-3: a run its finish could not check — the ticket says so; one small read, only for a cartridge that can rescue)
          dailyOf(g) && dailyOf(g).rescue ? val(`${base}/p/${pid}/rf`) : null,
          // (BOARD 2.0 B — SHARE TODAY: the finished run's spoiler-free share inputs from the SERVER's record, only when asked — the share tap)
          body.share ? shareIn() : null,
          // THE EVERYONE LINE (DM2): where a COUNTED score stands — only once the day has BAND_MIN counting finishers (never a stranger's data)
          xg ? null : Promise.all([val(`${base}/h`), val(`${base}/n`), dailyOf(g) ? ensureTop(dailyOf(g), base, { day, now }).catch(() => null) : null]),
          // (THE PASSWORD TIE-BREAK — YOUR TABLE's order: your own run's verified time, from the SERVER's record + start stamp — a tie daily only)
          !xg && dailyOf(g) && typeof dailyOf(g).tie === 'function' ? val(`${base}/p/${pid}`).catch(() => null) : null]);
        if (ex) extraMine[g] = ex;
        { const tk = tieRec ? await tieKeyOn(dailyOf(g), tieRec, s0, day).catch(() => null) : null; if (tk) tieMine[g] = tk; }
        if (rf) rfOf[g] = true;
        // (THIS WEEK — WHY it doesn't count, the server's word: x = 2 = THE HOLD → 'held' (YOUR SCORE IS BEING CHECKED) · 1 = a same-day profile → 'new'
        //  (COUNTS FROM TOMORROW); `checked` stays for a phone on the deploy before)
        // (GLOW WORDS DAILY A — a held day /admin REJECTED (rj/{pid}, held.js#heldReject) → 'rejected': NOT COUNTED TODAY, never "being checked")
        if (xg) { gated[g] = xg === 1 ? 'new' : (await val(`${base}/rj/${pid}`)) ? 'rejected' : 'held'; if (gated[g] === 'held') checked[g] = true; return; }   // (a time = a held day being counted right now: THE RELEASE)
        const [hist, n, top] = H;
        if ((n || 0) >= BAND_MIN) { const st = standing(dailyOf(g), hist || {}, n, v); stand[g] = { n, top: Math.round(st.top * 10) / 10, pct: st.pct }; }
        // DFIX5 — THE TICKET LINE = the EVERYONE place among the day's counting finishers ("4TH OF 12 TODAY"): exact inside the kept top; below it
        // (a day of more than TOP_KEEP), from the histogram (the finishers strictly better + 1)
        // (CITY I — DON'T COUNT: the flagged accounts take no place and are not in the N — the viewer's own result always counts for itself)
        { const nc = await noCountSet(now), topC = top ? dropFlagged(top, nc, pid) : null, fin = await flaggedFinished(base, nc, pid);
          const above = (top || []).filter(r => r.k !== pid && nc.has(r.k)).length;
          // (THE PASSWORD TIE-BREAK — a TIE daily only: past the kept top its place is never above the kept rows — every one of them is ahead by
          //  the list's own order; every other daily: the histogram's place exactly as before)
          const past = () => { const b = standing(dailyOf(g), hist || {}, n, v).better; return typeof dailyOf(g).tie === 'function' ? placePast(b, topC ? topC.length : 0, above) : b + 1 - above; };
          const at = topC ? placeIn(topC, pid) : null; const p = at || ((n || 0) > TOP_KEEP ? past() : null); if (p) placeOf[g] = { p, n: countWithout(n, fin, p) }; }
      }));
      // (THE BUG HUNT, Dec 21 — YESTERDAY's run of a daily that is NOT on today's list — a pair's other game: named too, so the phone can offer it back.
      //  Only a daily whose run never ends by itself (COAST CLEAR: no `abandon`) — every other one is scored by THE DAY'S CLOSE)
      const offDay = liveFor(yday).filter(g => !games.includes(g) && dailyOf(g) && dailyOf(g).judged && !dailyOf(g).tries && !dailyOf(g).abandon);
      await Promise.all(offDay.map(async g => {
        const [s1, r1] = await Promise.all([val(`dly/${g}/${yday}/s/${pid}`), val(`dly/${g}/${yday}/r/${pid}`)]);
        if (s1 && r1 == null && !(await settleRun({ pid, cart: dailyOf(g), day: yday, now, today }).catch(() => null))) { started[g] = true; startedDay[g] = yday; }
      }));
      const friends = {};
      // (FRIENDS A — YOUR TABLE reads YOUR FRIENDS LIST on the server: a stranger's daily is never readable by naming their id; ≤ 12 —
      //  the phone's own pick kept to friends, else the friends you PLAYED WITH most recently, then the newest friendships)
      const picked = (Array.isArray(body.pids) ? body.pids : []).map(String).filter(isPid);
      const pids = tablePids((await pfrP) || {}, pid, picked.length ? picked : null, now);
      await Promise.all(pids.map(async p => {
        const theirs = {}, ex = {}, tks = {};
        await Promise.all(games.map(async g => {
          const [v, xp] = await Promise.all([val(`dly/${g}/${day}/r/${p}`), val(`dly/${g}/${day}/x/${p}`)]);   // (CITY D: one trip)
          if (v == null) return;
          if (xp) return;          // (DM1 — THE THROWAWAY GATE: a non-counting result never ranks at YOUR TABLE)
          theirs[g] = v;
          // (THE PASSWORD TIE-BREAK — a tie daily: their run's verified time rides with their score (once you have played — the score's own rule),
          //  from the SERVER's record + start stamp: YOUR TABLE sorts by the list's own compare — core/every.js#cmpRows)
          if (mineScores[g] != null && dailyOf(g) && typeof dailyOf(g).tie === 'function') { const [s1, rec] = await Promise.all([val(`dly/${g}/${day}/s/${p}`), val(`dly/${g}/${day}/p/${p}`)]).catch(() => [null, null]); const tk = await tieKeyOn(dailyOf(g), rec, s1, day).catch(() => null); if (tk) tks[g] = tk; }
          // (DFIX5 — their spot icons, once you have played that daily too — the score's own rule)
          if (mineScores[g] != null && dailyOf(g) && dailyOf(g).extra) { const e = await extraOf(dailyOf(g), `dly/${g}/${day}`, p, { day, now }).catch(() => null); if (e) ex[g] = e; }
        }));
        const tv = todayView(mineScores, theirs);
        for (const [g, e] of Object.entries(ex)) if (tv[g] && tv[g].score != null) tv[g].e = e;
        for (const [g, k] of Object.entries(tks)) if (tv[g] && tv[g].score != null) Object.assign(tv[g], k);
        friends[p] = tv;
      }));
      // J3 — THE TIME BOARDS at YOUR TABLE: you + the friends with a COUNTED result there, each one's day split bests — once you have played;
      // built here (core/jw-times.js#timeView — the phone only draws: { tabs, b: { lane: { list: [{ k: pid, t, rank, me? }], mine } } })
      const jt = {};
      await Promise.all(games.filter(g => mineScores[g] != null && dailyOf(g) && dailyOf(g).splits).map(async g => {
        const got = await tableSplits(g, day, [pid, ...pids.filter(p => friends[p] && friends[p][g] && friends[p][g].score != null)]).catch(() => null);
        if (got && Object.keys(got).length) jt[g] = timeView(got, { pid, unranked: !!gated[g], limit: 99 });
      }));
      const [ls, createdAt] = await lsP;
      // DAILY A — DAILY BEST per live daily (one read — pstats/{pid}/db): { best: { s, day }, newBest, first } (DAILY B draws it)
      const db = (await dbP.catch(() => null)) || {}, best = {};
      for (const g of games) { const b = bestView(db[g], day); if (b.best) best[g] = b; }
      await closing;
      const champ = await weekLib().then(m => m.championPub(now)).catch(() => null);   // (THE CHAMPION LOOK: the record rides on the dock's own call)
      return { day, dailies, ...(champ ? { champ } : {}), ...(pairLiveOn(day, 'glow') && !switchedOn(altPairOf('glow'), day) ? { pair: 1 } : {})   /* (THE SIDEWAYS DAILY A: `pair` = THE GLOW WORDS PAIR — an older phone's PAIR_RULE, its WEEKDAYS: never sent once the pair takes turns — THE PAIRS SWITCH, Dec 28) */, ...((P2 => (P2.length ? { pairs: P2 } : {}))(livePairs(day)))   /* (SIDEWAYS DAILY B: every live pair — week-text.js#pairRules names each one's line) */, best, ...(Object.keys(triesOut).length ? { tries: triesOut } : {}), mine: mineScores, gated, started, startedDay, stand, place: placeOf, ...(Object.keys(extraMine).length ? { extra: extraMine } : {}), ...(Object.keys(rfOf).length ? { rf: rfOf } : {}), ...(Object.keys(progOf).length ? { prog: progOf } : {}), ...(Object.keys(twOf).length ? { tw: twOf } : {}), ...(Object.keys(checked).length ? { checked } : {}), ...(Object.keys(tieMine).length ? { tie: tieMine } : {}), lessons: ls || {}, friends, table: pids, ...(Object.keys(jt).length ? { jt } : {}), ...(body.share ? { share: shareOf } : {}),
        ...(countsOn(createdAt, day) ? {} : { countsFrom: dayStartAt(dayOf(dayNum(day) + 1)) }) };
    }
    case 'every': {
      // DFIX5 — EVERYONE ON SCORES (the DAILY screen's SCORES, once a visit — never the dock's `today`): per live daily, the day's top COUNTING
      // finishers as public slim-card faces (the board id, the username — never a pid), each with its PLACE; the scores (+ COAST CLEAR's spots)
      // only once YOU have finished that daily (the YOUR TABLE rule); your friends marked; your own row when below them; `all` = up to TOP_KEEP
      const pid = await (early ? early.pid : mine(uid)), day = today;
      const games = liveFor(today).filter(g => !body.game || g === body.game);   // (GLOW WORDS DAILY A: the day's set — THE PAIR SCHEDULE)
      // (CITY D: the friends list + the profile's age beside the dailies' reads, never before them)
      const fP = Promise.all([val(`pfr/${pid}`), createdAtOf(pid)]), lbP = early ? early.lb : import('./_lib/lb.js');
      fP.catch(() => {});
      const out = {};
      await Promise.all(games.map(async g => {
        const cart = dailyOf(g), base = `dly/${g}/${day}`;
        if (!cart) return;
        const [top0, n0, mineV, gatedX, nc] = await Promise.all([ensureTop(cart, base, { day, now }).catch(() => []), val(`${base}/n`), val(`${base}/r/${pid}`), val(`${base}/x/${pid}`), noCountSet(now)]);
        // (CITY I — DON'T COUNT: the flagged accounts out of the list + its N — every place below them moves up; the viewer's own row stays)
        const top = dropFlagged(top0, nc, pid), n = countWithout(n0, await flaggedFinished(base, nc, pid));
        const played = mineV != null;
        const [[pfr, createdAt], { publicFaces }] = await Promise.all([fP, lbP]);
        const friendsOf = new Set(Object.keys((pfr && pfr.f) || {}));
        const faces = await publicFaces(top.map(r => r.k));
        const hidden = new Set(top.filter(r => !faces[r.k]).map(r => r.k));
        const limit = body.all === true || (Array.isArray(body.all) && body.all.includes(g)) ? TOP_KEEP : TOP_SHOW;
        const v = everyView(top, { pid, friends: friendsOf, played, hidden, limit });
        const face = r => { const f = faces[r.k] || {}; return { id: f.id, n: f.n, a: f.a, c: f.c, r: f.r, l: f.l, cd: f.cd, es: f.es, tb: f.tb, g: f.g, ...(f.cw ? { cw: f.cw } : {}), rank: r.rank, ...(r.s != null ? { v: r.s } : {}), ...(r.e ? { e: r.e } : {}), ...(r.t != null && cart.tieShow ? { t: r.t } : {}), ...(r.me ? { me: 1 } : {}), ...(r.f ? { f: 1 } : {}) }; };   // (THE PLAYERS' PASS — `t`: a `tieShow` daily's run time on EVERY row — THE PASSWORD's "9 GUESSES · 3:09")
        // YOU: your row when below the shown ones; a same-day profile's own result (never ranked) — NOT COUNTED; a counted one past the kept top
        let me = v.mine ? face(v.mine) : null;
        if (!me && played && !top.some(r => r.k === pid)) {
          const e = cart.extra ? await extraOf(cart, base, pid, { day, now }).catch(() => null) : null;
          me = { v: mineV, ...(e ? { e } : {}), me: 1, ...(gatedX || !countsOn(createdAt, day) ? { gated: 1 } : {}) };
        }
        // J3 — THE TIME BOARDS (a `splits` cartridge — JAYWALK): per 50 lanes the day's fastest SERVER split of each counted player, from ONE read
        // of the day's split board; only once YOU have played (the scores' own rule); DON'T COUNT + THE THROWAWAY GATE out (your own row stays —
        // a gated YOU unranked); the same top cut + your place below it; equal times share a place
        const times = cart.splits && played ? await timesFor({ pid, game: g, base, day, limit, friendsOf, nc, meGated: !!(gatedX || !countsOn(createdAt, day)), publicFaces }).catch(e => { console.warn('time boards', e && e.message); return null; }) : null;
        out[g] = { n: Number(n) || 0, played, rows: v.list.map(face), ...(me ? { me } : {}), more: v.more, ...(times ? { times } : {}) };
      }));
      return { day, every: out };
    }
    case 'week': {
      // THIS WEEK (SCORES' middle tab — asked once a visit, as `every`): last week's CHAMPION · THE RACE · each daily's week · YOUR TABLE's week — ONE call
      const pid = await mine(uid);
      // (THE BUG HUNT, Dec 21: the SAME order as `today` + `start` — asked first on a Monday, THIS WEEK crowned the week before Sunday's runs that can't come back were scored)
      await closeDays({ games: todaysDailies(), now }).then(() => sweepRuns({ games: todaysDailies(), now, settle: settleRun })).catch(() => null).then(() => settleDays({ games: todaysDailies(), now }).catch(() => null)).then(() => crownWeek({ now })).catch(() => null);   // (THE PLACE BONUS: a day over is settled before THE RACE is read / the week crowned)
      return (await weekLib()).weekView({ pid, now, games: todaysDailies() });
    }
    case 'weekPoints': {
      // THE POINTS BREAKDOWN (THE PLAYERS' PASS — the owner, Dec 15): a RACE row tapped → that player's week by daily + by day (_lib/week.js#pointsView —
      // the stats THE RACE is made from; a stranger only by the row's BOARD id, a friend by YOUR TABLE's pid, {} = you). The call budget = `week`'s (CALLS)
      const pid = await mine(uid);
      const target = typeof body.id === 'string' && body.id ? { id: body.id.slice(0, 32) } : typeof body.pid === 'string' && body.pid ? { pid: body.pid.slice(0, 64) } : {};
      const v = await (await weekLib()).pointsView({ pid, target, now, games: weekDailies(now), live: weekLive(now) });   // (THE RESCORE: + each day's own list — the sheet's OUT OF)
      // (each daily's row: its name + ticket — the same two `today` sends — so the phone draws its mark + its ink; the numbers are the server's)
      return { ...v, games: v.games.map(g => { const r = dailyRow(g.id) || {}, c = dailyOf(g.id) || {}; return { ...g, name: r.name || c.name || String(g.id).toUpperCase(), ticket: r.ticket || g.id }; }) };
    }
    // THE FINAL RACE (Dec 28): the gold box's SEE THE FINAL RACE — last week's frozen list (the same call budget)
    case 'weekFinal': return (await weekLib()).finalView({ pid: await mine(uid), week: String(body.week || '').slice(0, 16), now });
    case 'lesson': {
      // DM2 — THE PRACTICE HARBOR (any daily's first-time lesson): seen once per PLAYER — remembered on the profile (pstats/{pid}/ls/{game}), so a
      // new device never repeats it. Never scored, never the day's board — only the flag.
      const pid = await mine(uid), row = dailyRow(body.game);
      if (!row || !row.lesson) throw new ApiError(400, 'no_lesson');
      await ref(`pstats/${pid}/ls/${row.id}`).set(1);
      return { ok: true };
    }
    case 'points': {
      // BOARD 2.0 A — YOUR TABLE's ALL TIME (B draws it): you + your friends' DAILY POINTS — from YOUR friends list only (a stranger's never read)
      const pid = await mine(uid);
      const picked = (Array.isArray(body.pids) ? body.pids : []).map(String).filter(isPid);
      const pids = tablePids((await val(`pfr/${pid}`)) || {}, pid, picked.length ? picked : null, now);
      const { overallValues } = await import('../js/core/overall.js');
      const view = async p => { const v = overallValues({ dp: await val(`pstats/${p}/dp`) }, now); return Object.fromEntries(Object.entries(v).filter(([b]) => b !== 'xp').map(([b, x]) => [b, { week: x.week, all: x.all, avg: x.avg, days: x.days }])); };
      const [me0, ...rest] = await Promise.all([view(pid), ...pids.map(view)]);
      // (DFIX5 — the EVERYONE board on SCORES · ALL TIME marks YOU + your FRIENDS: their BOARD ids — the public rows' own id, an HMAC that names
      //  nobody — never a pid in a public row; every friend, not only the table's 12)
      const { boardId } = await import('./_lib/lb.js');
      const fr = Object.keys(((await val(`pfr/${pid}`)) || {}).f || {}).filter(isPid).slice(0, 300);
      return { mine: me0, friends: Object.fromEntries(pids.map((p, i) => [p, rest[i]])), table: pids, ids: { me: boardId(pid), f: fr.map(boardId) } };
    }
    case 'shareCard': {
      // CITY E — THE TAPPABLE SHARE CARD: the day's card (540 × 675 PNG) uploaded when SHARE TODAY is PREPARED (never at the tap) — api/_lib/share-card.js
      const pid = await mine(uid);
      // (JAYWALK H4B's add-on: `run: { room, m }` = A RUN's CARD — accepted only from a player that match's own counted result names)
      const { code, v, same } = await saveShareCard({ pid, day: body.day, games: body.games, png: body.png, run: body.run && typeof body.run === 'object' ? body.run : null, now });
      return { code, v, path: `/api/daily?s=${code}`, ...(same ? { same: true } : {}) };
    }
    case 'room': {
      const mid = await midDaily({ uid, code: body.room, games: todaysDailies(), now });
      if (!mid) throw new ApiError(403, 'not_in_room', 'Only someone in the room can ask.');
      return { mid };
    }
    default: throw new ApiError(400, 'bad_action');
  }
}

/** J3 — one daily's TIME BOARDS for `every` (see the call): the faces fetched only for the rows that can show (each tab's top + a margin) */
async function timesFor({ pid, game, base, day, limit, friendsOf, nc, meGated, publicFaces }) {
  const [map0, xs] = await Promise.all([dayBoard(game, day), val(`${base}/x`)]);
  const gated = new Set(Object.keys(xs || {}));
  const map = Object.fromEntries(Object.entries(map0).filter(([k]) => k === pid || (!nc.has(k) && !gated.has(k))));
  const opts = { pid, friends: friendsOf, unranked: meGated };
  const wide = timeView(map, { ...opts, limit: limit + 10 }), cands = new Set();
  for (const t of Object.values(wide.b)) { for (const r of t.list) cands.add(r.k); if (t.mine) cands.add(t.mine.k); }
  const faces = cands.size ? await publicFaces([...cands]) : {};
  const hidden = new Set([...cands].filter(k => !faces[k] && k !== pid));
  const V = timeView(map, { ...opts, hidden, limit });
  const pub = (k, x) => { const f = faces[k] || {}; return { id: f.id, n: f.n, a: f.a, c: f.c, r: f.r, l: f.l, cd: f.cd, es: f.es, tb: f.tb, g: f.g, ...(f.cw ? { cw: f.cw } : {}), t: x.t, ...(x.rank ? { rank: x.rank } : {}), ...(x.me ? { me: 1 } : {}), ...(x.f ? { f: 1 } : {}), ...(x.gated ? { gated: 1 } : {}) }; };
  const b = {};
  // (a row past the faces' margin with no public face = a hidden profile too: left out — never a blank strip; the places stay as ranked)
  for (const lane of V.tabs) { const t = V.b[lane]; b[lane] = { rows: t.list.filter(x => faces[x.k] || x.k === pid).map(x => pub(x.k, x)), ...(t.mine ? { me: pub(t.mine.k, t.mine) } : {}), more: t.more }; }
  return { tabs: V.tabs, b };
}

/**
 * THE DROP A — A RUN THAT CAN'T COME BACK (a cartridge with `abandon`): its record ENDED at its last checkpoint (or already ended — the final
 * upload landed but the finish never came) and SCORED like a finish. Called by the player's next `today` and by THE DAY'S CLOSE's sweep
 * (daily-close.js#sweepRuns). → the finish's answer | null (nothing to settle)
 */
export async function settleRun({ pid, cart, day, now, today = streakDay(now), force = false, open = false }) {
  if (!cart || !(cart.abandon || cart.judged)) return null;
  // (THE BUG HUNT, Dec 21 — THE PASSWORD + COAST CLEAR (no `abandon`): a run the player ENDED whose FINISH never came — left on the end's animation, a
  //  lost signal — is scored here too; it was lost for good once the day after was over. Only a run already ended — never ended FOR the player — and
  //  never a day before the fix: days already played stay as they are)
  if (!cart.abandon && day < RESCORE_DAY) return null;
  // HIGH RISE DAILY A — a `held` cartridge: a run that can't come back ENDED at its last server tap (force: THE DAY'S CLOSE), then scored
  if (cart.held) {
    if (open && !force) return null;   // (THE LID PASS — G2: THE OPEN RUN, as THE DROP's — its phone ends it)
    const [ended, r] = await Promise.all([cart.settle({ pid, day, now, force, today }).catch(e => { console.warn('settle held', e && e.message); return null; }), val(`dly/${cart.id}/${day}/r/${pid}`)]);
    if (!ended || r != null) return null;
    const fin = await finishRun({ pid, cart, day, now, today }).catch(e => { console.warn('settle', cart.id, day, e && e.code); return null; });
    if (fin) await creditOneRun({ pid, cart, day, now }).catch(e => console.warn('run credit', e && e.message));   // (DAILY RUNS COUNT ON THE BOARDS)
    return fin;
  }
  // DAILY A — a `tries` cartridge: its open try closed when it can't be in play (force: THE DAY'S CLOSE — whatever its state), then the day's score
  if (cart.tries) {
    if (open && !force) return null;   // (THE LID PASS — G2: THE OPEN RUN, as THE DROP's — its phone ends it)
    const closed = await cart.settle({ pid, day, now, force }).catch(e => { console.warn('settle try', e && e.message); return null; });
    // (THE BUG HUNT, Dec 21: a run CLOSED by a call that died before its score was written — a database hiccup, a killed function, another profile's START on
    //  this phone — was skipped here for ever: LAST TRY · 0. Closed with no score yet → scored now, like any other)
    if (!closed) {
      if (day < RESCORE_DAY) return null;
      const [rec, r] = await Promise.all([val(`dly/${cart.id}/${day}/p/${pid}`), val(`dly/${cart.id}/${day}/r/${pid}`)]);
      return rec && rec.e && r == null ? finishRun({ pid, cart, day, now, today }).catch(e => { console.warn('settle', cart.id, day, e && e.code); return null; }) : null;
    }
    const fin = await finishRun({ pid, cart, day, now, today }).catch(e => { console.warn('settle', cart.id, day, e && e.code); return null; });
    await creditQuiet({ pid, cart, day, now, closed });
    return fin;
  }
  const base = `dly/${cart.id}/${day}`;
  const [rec, r] = await Promise.all([val(`${base}/p/${pid}`), val(`${base}/r/${pid}`)]);
  if (!rec || r != null) return null;
  if (!rec.e) {
    if (!cart.abandon || (open && !force)) return null;   // (PRISM WRAP — THE OPEN RUN)
    // (force: THE DAY'S CLOSE's sweep of a day whose run window is over — whatever the run's state, it can't be resumed any more)
    const gone = cur => force || cart.abandoned({ record: cur, now });
    if (!gone(rec)) return null;
    // (a cold cache's first attempt sees null: never abort on it — null writes nothing new, and the database retries with the real record)
    const tx = await ref(`${base}/p/${pid}`).transaction(cur => (cur == null ? null : !cur.e && gone(cur) ? cart.abandon({ record: cur, now }) : undefined));
    if (!tx.committed && !(tx.snapshot.val() && tx.snapshot.val().e)) return null;
  }
  return finishRun({ pid, cart, day, now, today }).catch(e => { console.warn('settle', cart.id, day, e && e.code); return null; });
}

/** DAILY A — a finish's DAILY BEST bits (bestView's) */
const bestBits = f => (f && f.best ? { best: f.best, newBest: !!f.newBest, first: !!f.first } : {});

/**
 * DAILY B — A CLOSED TRY's CARDS + YOUR BEST (the owner, Nov 18 — docs/games/plan.md "DAILY B") → DAILY RUNS COUNT ON THE BOARDS (the owner, Dec 7):
 * EVERY try the server closes (FINISH, the next START, THE ROOM WINS, `today`, THE DAY'S CLOSE) — and a ONE-SHOT daily's run at its finish — of a
 * `runBoard` cartridge credits its REPLAYED result as a proven SOLO run on its game's per-run board (core/match-report.js#dailyRun names it): the
 * record, THE AVERAGE + the cards, once a try (api/_lib/daily-board.js#creditRun — the ONE writer; + a cartridge's `boardAlso` in the same
 * transaction: JAYWALK's best splits).
 * A COUNTED result only (THE THROWAWAY GATE; nothing before THE PROGRESS RESET); a refused try (`bad`) credits nothing; a HELD try goes on /admin's
 * HELD LIST and waits for its RELEASE (releaseDay credits it then). Never XP, the streak or the daily's own numbers. Never fails the caller.
 */
async function creditTry({ pid, cart, day, now, closed }) {
  // (GLOW WORDS DAILY A: a HELD try reaches /admin's HELD LIST even for a daily with no per-run board — only the board's credit needs `runBoard`)
  if (!closed || closed.bad || (!cart.runBoard && !closed.hh)) return null;
  const { creditRun, dayCounts } = await boardLib();
  if (!(await dayCounts(pid, cart.id, day))) return null;
  // (Nov 28 — THE HELD TRIES: a HELD try (THE HOLD) goes on /admin's HELD LIST — its own row (once a try: a resend finds it); nothing on a board
  //  until its RELEASE. A ONE-SHOT daily (HIGH RISE) puts its held day on the list in finishRun itself)
  if (closed.hh) {
    if (!cart.tries) return null;
    const startedAt = await val(`dly/${cart.id}/${day}/s/${pid}`);
    const { recordHeld } = await import('./_lib/held.js');
    const row = typeof cart.heldRow === 'function' ? { ...cart.heldRow(closed, pid), g: cart.id } : null;
    if (row) await recordHeld({ key: `dly_${cart.id}_${day}_${closed.i}`, ex: { gid: cart.id, rejected: [row] }, pids: { [pid]: pid }, at: Number(startedAt) || now, now });
    return null;
  }
  // (a cartridge's own part of the SAME stats transaction — JAYWALK's best splits, J1: jaywalk-daily.js#boardAlso)
  const also = typeof cart.boardAlso === 'function' ? cart.boardAlso(closed, now) : null;
  const c = await creditRun({ pid, game: cart.id, day, i: closed.i || 0, run: closed, now, also });
  const sp = c.also && c.also.sp ? { sp: c.also.sp } : {};
  if (c.skip) return c.also ? { pbs: [], items: [], ach: [], ...sp } : null;
  return { pbs: c.pbs, items: c.items, ach: c.ach, ...(c.av ? { av: c.av } : {}), ...sp };
}
/** a ONE-SHOT `held` daily (HIGH RISE): its one run on the per-run board, from the record the finish's judge wrote (try 0) — the same writer */
async function creditOneRun({ pid, cart, day, now }) {
  if (!cart || !cart.held || !cart.runBoard) return null;
  const rec = await val(`dly/${cart.id}/${day}/p/${pid}`);
  if (!rec || !rec.e || rec.f == null || rec.bad || rec.hh) return null;
  return creditTry({ pid, cart, day, now, closed: { ...rec, i: 0 } });
}
// (J3 — THE TIME BOARDS: every close also raises the player's day split board from the try's SERVER splits — a VIEW: the lanes, the points,
//  ALL TIME + DAILY BEST never read it; written for every proven try, the THROWAWAY GATE + DON'T COUNT applied when it is read)
const creditQuiet = o => Promise.all([
  o && o.cart && o.cart.splits ? daySplits(o).catch(e => { console.warn('time board', e && e.message); return null; }) : null,
  creditTry(o).catch(e => { console.warn('try credit', e && e.message); return null; })]).then(([, c]) => c);

/**
 * DAILY A — FINISH for a `tries` cartridge (JAYWALK — the `finish` action + THE ROOM WINS): the open try CLOSED (its proof node replayed — as it
 * stands), then the day's score from the best closed try (finishRun: the first claims the day, a better one raises it). No open try and none
 * closed → 409 not_done; no open try but one closed → the day's answer again (idempotent).
 */
async function finishTry({ pid, cart, day, now, today, why, T = noTiming, tri = null }) {
  const closed = await cart.closeOpen({ pid, day, now, why, tri });
  T.mark('close');
  const out = await finishRun({ pid, cart, day, now, today, T });
  const credit = await creditQuiet({ pid, cart, day, now, closed });
  const rec = await val(`dly/${cart.id}/${day}/p/${pid}`);
  const view = cart.resume({ record: rec, data: null });
  return { ...out, try: closed, left: view.left, tries: view.tries, ...(credit ? { credit } : {}) };
}

/**
 * A DAY THAT ALREADY HAS A SCORE CHANGES (dly/{g}/{day}/r/{pid}: `was` → `kept`) — the ONE writer of:
 *   DAILY A — A BETTER TRY (a `tries` cartridge): the histogram moves the player's bucket, the day's top re-sorts, the points + DAILY BEST rise (ONE
 *     pstats transaction — pointsRaise adds only the difference: the day was already counted), the points boards re-written.
 *   `first` — a HELD (non-counting) day COUNTS NOW: an HONEST TRY over it (Nov 28 — THE HELD TRIES) or THE RELEASE (the owner, Nov 29 — /admin): into
 *     the histogram + the N (in the one update that takes x/{pid} away — a bucket is never moved that was never counted), EVERYONE, and everything a
 *     counted finish writes but the streak + the XP that finish paid (progress.js#countHeldStep — idempotent by the stats themselves).
 *   `release` = { at } — THE RELEASE: every time written is when the run FINISHED (THE RACE's reached-at, the lists' ties, DAILY BEST's day order), an
 *     older day's week is read back whole (weekly.js#seedWeek). The weekly CROWN is never touched.
 * A day already closed re-ranks (PENTHOUSE can only be ADDED). The streak, the daily XP: never again.
 */
async function raiseRun({ pid, cart, day, now, today, ended = () => now, base, kept, was, counts, startedAt, preReset, held = false, review = held && !preReset /* (THE RESCORE PASS: every caller passes finishRun's `review` — held AND the day would have counted; this default is the old meaning) */, first = false, record = null, data = null, release = null }) {
  const { ServerValue } = await import('firebase-admin/database');
  const at = (release && release.at) || now;
  if (!counts) await ref(`${base}/x/${pid}`).set(review ? 2 : 1);   // (THIS WEEK — the reason follows the KEPT try: held → 2 only when the day would have counted (THE RESCORE PASS — a same-day profile's held run = 1: COUNTS FROM TOMORROW))
  // (THE PASSWORD TIE-BREAK: a tie daily's row keeps its verified time + its own finish stamp — COAST CLEAR's from its board; THE PASSWORD'S TIME: the
  //  same verified time moves its points — daily-points.js#PW_TIME)
  const tk = counts ? tieKey(cart, record, startedAt, data || await tieDataOf(cart, day)) : null;
  if (counts) {
    const b0 = bucketOf(cart, was), b1 = bucketOf(cart, kept);
    if (first) await ref('/').update({ [`${base}/h/${b1}`]: ServerValue.increment(1), [`${base}/n`]: ServerValue.increment(1), [`${base}/x/${pid}`]: null });
    else if (b0 !== b1) await ref('/').update({ [`${base}/h/${b0}`]: ServerValue.increment(-1), [`${base}/h/${b1}`]: ServerValue.increment(1) });
    await addTop(cart, base, { pid, score: kept, at: (tk && tk.at) || at, ...(tk ? { t: tk.t } : {}), e: release && cart.extra ? await val(`${base}/e/${pid}`) : null, day, now }).catch(e => console.warn('every', cart.id, e && e.message));   // (THE FRESH-EYES REVIEW #5: EVERYONE ON SCORES too)
  }
  let next = null, got = null;
  if (!preReset) {
    const pts = counts ? dailyPoints(cart.id, kept, day, tk) : null, wk = weekOfDay(day);   // (THE RESCORE: the curve of the run's OWN day — a released old day keeps the old one; THE PASSWORD'S TIME: the run's verified time)
    const [fOpen, seed] = await Promise.all([first || release ? import('./_lib/founder.js').then(m => m.founderOpen(now)).catch(() => false) : false, release ? weekSeed(pid, wk) : null]);
    const flags = counts && cart.judged && cart.flags && record ? cart.flags({ record, day, startedAt, data }) : null;
    const tx = await ref(`pstats/${pid}`).transaction(cur => {
      if (cur == null) return null;
      let nx = cur, changed = false;
      const cur0 = seed && cur.dp ? { ...cur, dp: seedWeek(cur.dp, wk, seed) } : cur;
      got = null;
      if (pts != null) {
        // (the day's FIRST counted result: its FULL points + the counters — else only a better score's difference)
        const c = !(first || release) ? { skip: 'counted' } : countHeldStep(cur0, { game: cart.id, day, now, hourET: easternParts(streakDay(at) === day ? at : Number(startedAt) || at).h, flags, today: liveFor(day), points: pts, founderOpen: fOpen });
        if (!c.skip) { nx = c.next; got = c; changed = true; } else { const dp = pointsRaise(cur0.dp, { game: cart.id, day, pts }); if (dp) { nx = { ...nx, dp }; changed = true; } }
      }
      // (THIS WEEK: the RACE total's time + the week's best, in this same transaction — points != null = a COUNTED result)
      const wdp = pts != null ? weekStep(cur0.dp, changed ? nx.dp : cur0.dp, { game: cart.id, day, score: kept, now: at, extra: null, late: !!release }) : null;
      if (wdp) { nx = { ...nx, dp: wdp }; changed = true; }
      const db = held ? null : (release ? bestLate : bestStep)(cur.db, { game: cart.id, score: kept, day, now: at });   // (a HELD day's score is never DAILY BEST)
      if (db) { nx = { ...nx, db }; changed = true; }
      next = nx;
      return changed ? nx : undefined;
    });
    if (next && counts) {
      const [{ overallPaths, hiddenOf, playCount, minMatches, syncBoards }, prof] = await Promise.all([import('./_lib/lb.js'), val(`profiles/${pid}`)]);
      const xp = next.xp || 0;
      // (an older week that came back for a release is on THE RACE's history alone — the weekly boards keep to the two newest)
      const two = next.dp && next.dp.w ? { ...next, dp: { ...next.dp, w: Object.fromEntries(Object.entries(next.dp.w).sort((x, y) => (x[0] < y[0] ? -1 : 1)).slice(-2)) } } : next;
      await ref('/').update({ ...overallPaths(pid, two, { hidden: hiddenOf(prof, next), now }), ...weekPaths(pid, next.dp, wk), ...(prof && (got || release) ? { [`profiles/${pid}/m`]: playCount(next) } : {}),
        ...(prof && got && got.xp ? { [`profiles/${pid}/x`]: xp, [`profiles/${pid}/l`]: levelOf(xp), [`profiles/${pid}/r`]: emblemRank(xp) } : {}) }).catch(e => console.warn('raise boards', e && e.message));
      await settlePublished(pid, tx.snapshot.val(), { hidden: prof && prof.h, now, wks: [wk] });   // (Dec 22: another payment in the same moment — the newest numbers last)
      forgetWeek();
      if (got) {
        // (the counted play that crosses the listing floor puts every board up at once — the finish's rule)
        if (prof && !prof.h && playCount(next) >= minMatches() && playCount(next) - 1 < minMatches()) await syncBoards(pid, { now }).catch(() => {});
        await bumpOwners(got.items, false, got.ach).catch(() => {});
      }
    }
  }
  const end = ended();   // (as finishRun's: the day may have turned while this call ran)
  if (counts && day !== streakDay(end)) await recloseDay({ game: cart.id, day, now: end }).catch(e => console.warn('reclose', e && e.message));
  if (counts && day !== streakDay(end)) await resettleDay({ game: cart.id, day, now: end });   // (THE PLACE BONUS: a raise / a RELEASE on a day already over — its places decided again)
  const [hist, n] = await Promise.all([val(`${base}/h`), val(`${base}/n`)]);
  const h = { ...(hist || {}) };
  if (!counts) h[bucketOf(cart, kept)] = (h[bucketOf(cart, kept)] || 0) + 1;
  const stand = standing(cart, h, (n || 0) + (counts ? 0 : 1) || 1, kept);
  return { day, score: kept, again: false, raised: true, from: was, counted: counts, ...bestView(((next && next.db) || {})[cart.id], day), ...(preReset ? { pre: true } : {}), ...(review ? { held: true } : {}),
    stand: { n: stand.n, pct: stand.pct, top: Math.round(stand.top * 10) / 10, band: counts && stand.band ? stand.band.name : null }, outcome: null, ...(release ? { counted1: first, got } : {}) };
}
/** THE POINTS BREAKDOWN's rows (THE PLAYERS' PASS): every daily with a points row that was on a ticket some day of THIS week up to today — the
 *  day's own set (liveFor — THE PAIR SCHEDULE) + both halves of every live pair (a pair = a row each, whatever the day) — in the tickets' order */
function weekDailies(now) {
  const today = streakDay(now), on = new Set();
  for (const d of daysOfWeek(weekKey(now))) { if (d > today) break; for (const id of liveFor(d)) on.add(id); for (const P of livePairs(d)) for (const id of P) on.add(id); }
  return todaysDailies().filter(id => on.has(id) && POINTS[id]);
}

/** THE RESCORE (Dec 17 — the points sheet's OUT OF): each day of THIS week up to today → the dailies on THAT day's own list with a points row
 *  (liveFor — THE PAIR SCHEDULE: a paired daily only on its own days) → { [day]: [id…] } (the sheet's maxes: core/week-points.js#pointsOf — from
 *  RESCORE_WEEK on; a day before it changes nothing) */
function weekLive(now) {
  const today = streakDay(now), out = {};
  for (const d of daysOfWeek(weekKey(now))) { if (d > today) break; out[d] = liveFor(d).filter(id => POINTS[id]); }
  return out;
}

/** THE RELEASE: THE BOARD's copy of one player's week (only read when the stats may no longer keep it — weekly.js#seedWeek) → { r, b } */
async function weekSeed(pid, wk) {
  const [r, ...bs] = await Promise.all([val(`week/${wk}/r/${pid}`), ...BEST_DAILIES.map(g => val(`week/${wk}/b/${g}/${pid}`))]);
  return { r, b: Object.fromEntries(BEST_DAILIES.map((g, i) => [g, bs[i]]).filter(([, v]) => v)) };
}

/** a HELD day is claimed by ONE call before it counts (x/{pid} → the time it was claimed): a call that died before counting it is taken over after this */
const CLAIM_MS = 60_000;

/**
 * THE RELEASE (the owner, Nov 29 — docs/progression.md "THE RELEASE"): /admin's RELEASE of a HELD daily run (api/_lib/held.js — ONE tap holds the row's
 * claim; audited there) puts its DAY back as if it had never been held: the try's hold comes off the SERVER's record, then THE FINISH's own writers run
 * (finishRun → raiseRun — the best of the day's honest tries counts, a released one among them). Every step is idempotent: a second tap, a tap after a
 * call that died half-way, and a later held try of the same day's own release all land on the same numbers.
 * → { day, game, score, first (the day counts only now), pbs } · 409 with a plain message when it can't be put back
 */
export async function releaseDay({ pid, game, day, i = 0, now = Date.now() }) {
  const today = streakDay(now), problem = releaseProblem(day, today);
  if (problem) throw new ApiError(409, 'too_old', problem);
  await openDailies(now);
  const cart = dailyOf(game), base = `dly/${game}/${day}`;
  if (!cart || typeof cart.heldDay !== 'function') throw new ApiError(409, 'daily_off', 'That daily is off right now — its day can’t be put back.');
  const [startedAt, createdAt, resetAt, rec0] = await Promise.all([val(`${base}/s/${pid}`), createdAtOf(pid), val('progress/resetAt'), val(`${base}/p/${pid}`)]);
  if (!startedAt || !rec0) throw new ApiError(409, 'no_day', 'That day’s run is no longer kept — REJECT takes it off the list.');
  if (!countsOn(createdAt, day) || (Number(resetAt) > 0 && Number(startedAt) < Number(resetAt))) throw new ApiError(409, 'never_counts', 'That run can’t count: it is from before the progress reset, or on the profile’s first day.');
  await ref(`${base}/p/${pid}`).transaction(cur => (cur == null ? null : unhold(cur, i, now) || undefined));
  const closed = rec0.t ? rec0.t[i] : null;
  const fin = await finishRun({ pid, cart, day, now, today, release: {} });
  if (!fin.counted) throw new ApiError(409, 'still_held', 'That day is still held — nothing was put back.');
  if (cart.onRelease) await cart.onRelease({ pid, day, now }).catch(e => console.warn('release hook', cart.id, e && e.message));   // (BREACH P4b: a released crack's file waits for the player's next open)
  let credit = null;
  // (a JAYWALK try's own credit — its splits too: held.js's releaseStep pays YOUR BEST + the cards; on the run's own day)
  // (DAILY RUNS COUNT ON THE BOARDS: the released try on its game's per-run board — the record, THE AVERAGE, the cards — once; HIGH RISE's one run the same)
  if (closed && cart.tries) { const { hh, ...c } = closed; void hh; credit = await creditTry({ pid, cart, day, now, closed: { i, ...c } }).catch(e => console.warn('release credit', e && e.message)); }
  else if (cart.held) credit = await creditOneRun({ pid, cart, day, now }).catch(e => console.warn('release credit', e && e.message));
  return { day, game, score: fin.score, first: !!fin.counted1, pbs: (credit && credit.pbs) || [] };
}

/**
 * THE FINISH of one player's run (the `finish` action — and THE DROP A: an ABANDONED run scored at its last checkpoint by the next call or THE
 * DAY'S CLOSE): the score from the cartridge (a judged daily from ITS record), ONE official try kept, the histogram, the player's stats.
 */
async function finishRun({ pid, cart, day, now, today = streakDay(now), result = null, T = noTiming, release = null }) {
  const base = `dly/${cart.id}/${day}`, t0 = performance.now() - T.ms(), ended = () => Math.round(now + performance.now() - t0);   // (the clock as the call ends)
  const [startedAt, createdAt, resetAt] = await Promise.all([val(`${base}/s/${pid}`), createdAtOf(pid), val('progress/resetAt')]);
  if (!startedAt) throw new ApiError(409, 'not_started', 'Start today’s daily first.');
  // THE ONE DAY LINE (FR7 FIXES C — S4): a run STARTED BEFORE THE PROGRESS RESET is never paid in the new epoch (like a match that finished
  // before it): its score is kept for the player, out of the day's histogram + PENTHOUSE (as a non-counting one), and no stats step runs
  const preReset = Number(resetAt) > 0 && Number(startedAt) < Number(resetAt);
  // a JUDGED daily scores from the server's own record — the phone's result is never read (an unfinished run: come back when it's done)
  const record = cart.judged ? await val(`${base}/p/${pid}`) : null;
  if (cart.judged && !(record && record.e)) throw new ApiError(409, 'not_done', 'Finish the run first.');
  const data = cart.judged && cart.load ? await cart.load(day, now) : null;
  let score = await cart.verify(await dailySeed(cart.id, day), cart.judged ? null : result, { startedAt, now, record, day, data, pid, base, T });   // (THE DROP A: a verify may be async — it reads its log)
  // PFIX-3 (FABLE REVIEW 2 — S3) — A REFUSED FINISH IS NEVER A DEAD END (a cartridge's `rescue` — THE DROP): the run is scored at the last
  // point its stored log can prove (or the floor), its record MARKED (`rf` — the reason), the refusal reported to /admin's error log; the
  // phone's ticket then says THIS RUN COULDN'T BE CHECKED — never RESUME all day, never "SENDING YOUR RUN…" for good
  let rescued = null;
  if ((typeof score !== 'number' || !Number.isFinite(score)) && cart.judged && cart.rescue && record && record.e) {
    rescued = await cart.rescue({ record, data, base, pid, day }).catch(e => { console.warn('rescue', cart.id, e && e.message); return null; });
    if (rescued && typeof rescued.score === 'number' && Number.isFinite(rescued.score)) score = rescued.score; else rescued = null;
    T.mark('rescue');
  }
  if (typeof score !== 'number' || !Number.isFinite(score)) throw new ApiError(422, 'refused', 'That result doesn’t check out.');
  // DM1 — THE THROWAWAY GATE: does this profile's result COUNT on this day?
  // (THE JAYWALK ANTI-CHEAT PASS — THE HOLD: a day whose kept try is HELD (too perfect for a human) finishes as a NON-COUNTING result: the XP
  //  + the streak are paid (dailyStep's counts: false), its row stays out of the histogram, the top, the points + DAILY BEST — /admin's HELD LIST)
  const held = !!(typeof cart.heldDay === 'function' && record && cart.heldDay({ record }));   // (`heldDay` — never `held`: that word is THE HELD RUN's flag (HIGH RISE: `held: true`) — the JAYWALK ANTI-CHEAT PASS's `held()` hook collided with it: every HIGH RISE daily finish threw, JAYWALK's settle took the held branch)
  const counts = countsOn(createdAt, day) && !preReset && !held;
  // (THE HIGH RISE ANTI-CHEAT PASS — `review`: the day would have counted but for THE HOLD — its x/{pid} says 2 (`today` → checked: YOUR SCORE IS BEING
  //  CHECKED) where the throwaway gate's says 1 (COUNTS FROM TOMORROW). A ONE-SHOT daily (HIGH RISE) puts its row on /admin's HELD LIST HERE, before
  //  the claim — once (a finish again finds the claim; a `tries` daily's tries go on it as each closes: creditTry))
  const review = held && countsOn(createdAt, day) && !preReset;
  if (review && !cart.tries && typeof cart.heldRow === 'function' && (await val(`${base}/r/${pid}`)) == null) {
    const { recordHeld } = await import('./_lib/held.js');
    await recordHeld({ key: `dly_${cart.id}_${day}_0`, ex: { gid: cart.id, rejected: [{ ...cart.heldRow(record, pid), g: cart.id }] }, pids: { [pid]: pid }, at: Number(startedAt) || now, now });
  }
  // ONE official try: the first finish is the score (a retry gets the stored one back)
  // (DAILY A — a `tries` cartridge: a BETTER later try RAISES the day's score — the same transaction; `was` = the score it replaced)
  let was = null;
  // (Nov 28 — THE HELD TRIES: AN HONEST TRY ALWAYS WINS THE DAY — a `tries` day whose kept claim was a HELD one (non-counting: x/{pid}) and
  //  that now counts takes the honest try's score, lower or higher: `swap`)
  // (THE FRESH-EYES REVIEW #6: ONE winner — the call whose transaction takes x/{pid} away; a racing finish sees it gone and never swaps again)
  // (THE RELEASE: the same swap for a ONE-SHOT daily's released day. The claim WRITES a time, the count takes it away in its own update — a call that died
  //  in between is taken over by the next finish / release after CLAIM_MS; a day being counted right now is left to the call that is counting it)
  let swap = false;
  // (x = 1 here: a day held before HIGH RISE's anti-cheat pass named the reason — this profile's day counts, so it was never the throwaway gate)
  if ((cart.tries || release) && counts && (await val(`${base}/x/${pid}`)) != null) {
    const tx = await ref(`${base}/x/${pid}`).transaction(c => { swap = c != null && !(Number(c) > 2 && Math.abs(now - Number(c)) < CLAIM_MS); return swap ? now : c; }, undefined, false)   // (a cold cache's first pass sees null: written back — never an abort there; the database retries on the real value)
      // (THE CLOUD's RED, Dec 31 — applyLocally FALSE: that first pass's null was what a second FINISH in the same warm instance read — no held day
      //  there, so no wait, and it answered with the HELD score. The database then CANCELS a claim still under way ('set') when the winner takes x/ away:
      //  never committed, so this call lost — it reads the winner's score below)
      .catch(e => { if (e && e.message === 'set') return { committed: false, snapshot: { val: () => 1 } }; throw e; });
    if (!tx.committed) swap = false;
    // (a RELEASE never goes on beside a call that is counting this day — or one that died less than a minute ago: the row stays, the next tap finishes it)
    if (release && !swap && tx.snapshot.val() != null) throw new ApiError(503, 'busy', 'That day is being counted right now — try again in a minute.');
    // (THE CLOUD's RED, Dec 26: … and a second FINISH in that gap — the day claimed, the honest score not written yet — read the HELD score back and
    //  answered with it. It waits for the call that is counting: that one writes the score, then takes x/{pid} away)
    if (!swap && tx.snapshot.val() != null) for (let i = 0; i < 30 && (await val(`${base}/x/${pid}`)) != null; i++) await new Promise(r => setTimeout(r, 100));
  }
  const claim = await ref(`${base}/r/${pid}`).transaction(cur => { was = cur; return cur != null ? (swap || (cart.tries && isBetter(cart.id, score, cur) && score > Number(cur)) ? score : undefined) : score; });
  const kept = claim.snapshot.val();
  if ((claim.committed || release) && was != null) return raiseRun({ pid, cart, day, now, today, ended, base, kept, was, counts, startedAt, preReset, held, review, first: swap, record, data, release: release && { at: finishedAt(record, kept) || now } });
  if (rescued && claim.committed) {
    await ref(`${base}/p/${pid}`).update(rescued.mark || { rf: 'refused' }).catch(() => {});
    // (no id, no name — the reason + the run's shape; one entry per reason, counted: api/log.js#logServer)
    import('./log.js').then(m => m.logServer({ m: `${cart.name || cart.id}: a finish the replay refused (${rescued.why}) — scored at its last provable point`, s: 'api/daily.js', w: `${cart.id}-refused`, k: `${day} · ${rescued.note || ''}` }, { now })).catch(e => console.warn('logServer', e && e.message));
  }
  const rf = rescued ? true : !!(record && record.rf);
  // DFIX5 — THE SPOT ICONS: the run's extra from the SERVER's record (COAST CLEAR's spots), stored beside its score in the same update
  const extra = claim.committed && typeof cart.extra === 'function' ? (() => { try { return cart.extra({ record, data, startedAt, day }); } catch { return null; } })() : null;
  if (claim.committed) {
    const { ServerValue } = await import('firebase-admin/database');
    await ref('/').update({ ...(counts
      ? { [`${base}/h/${bucketOf(cart, kept)}`]: ServerValue.increment(1), [`${base}/n`]: ServerValue.increment(1) }
      : { [`${base}/x/${pid}`]: review ? 2 : 1 }),   // (THE RESCORE PASS — GROUP 4: a SAME-DAY profile's held run = 1 → COUNTS FROM TOMORROW, never BEING CHECKED)                         // (a non-counting result: kept for the player, out of the day's histogram)
      ...(extra ? { [`${base}/e/${pid}`]: extra } : {}) });
    // DFIX5 — EVERYONE ON SCORES: a COUNTING finish → its row in the day's top (one transaction; a failure never fails the finish — the node is
    // rebuilt from the day's scores when it is missing, and a later finish re-sorts it)
    // (THE PASSWORD TIE-BREAK — a tie daily: the row carries the run's VERIFIED time (`t` — the server's start stamp → its finish stamp) and
    //  that finish stamp as its `at` (the run's own end — not the moment this call landed: a finish sent late over a weak line ranks the same))
    const tk = counts ? tieKey(cart, record, startedAt, data) : null;
    if (counts) await addTop(cart, base, { pid, score: kept, at: (tk && tk.at) || now, ...(tk ? { t: tk.t } : {}), e: extra, day, now }).catch(e => console.warn('every', cart.id, e && e.message));
  }
  const [hist, n] = await Promise.all([val(`${base}/h`), val(`${base}/n`)]);
  // the standing: a counted result is IN the histogram; a non-counting one is shown where it WOULD stand (never a band, never stored)
  const h = { ...(hist || {}) };
  if (!counts) h[bucketOf(cart, kept)] = (h[bucketOf(cart, kept)] || 0) + 1;
  const stand = standing(cart, h, (n || 0) + (counts ? 0 : 1) || 1, kept);
  if (!counts) stand.band = null;
  // the player's stats: THE STREAK + the DAILY XP (+ the dailies' counters + THE SWEEP + the rewards, counted only) — idempotent by the day's key
  // (DFIX3 — lazy: stats.js + founder.js pull the boards, friends + push modules a dig never needs — loaded on the first finish of a warm function)
  const [{ outageDays }, { founderOpen }] = await Promise.all([import('./_lib/stats.js'), import('./_lib/founder.js')]);
  const outage = await outageDays().catch(() => ({}));
  const fOpen = await founderOpen(now).catch(() => false);
  let res = null;
  // (PW2 — a judged daily's FLAGS come from the server's own record, never the phone: THE PASSWORD's crack / safe → KEYHOLE / SAFECRACKER)
  const flags = counts && cart.judged && cart.flags ? cart.flags({ record, day, startedAt, data }) : null;
  // (THE DROP B — THE SCHEDULED GO-LIVE: THE SWEEP / the XP cap read the set of the RUN's day — a run that crossed 4 am into a go-live day
  //  keeps its own day's set, and a day before a go-live is swept with the dailies it had)
  const live = liveFor(day);
  // BOARD 2.0 A — DAILY POINTS from the KEPT score (the server's own — never the phone's claim), a COUNTED result only
  // (THE RESCORE: by the run's own DAY — daily-points.js#RESCORE_DAY; THE PASSWORD'S TIME: a `timed` row reads the run's VERIFIED time — the tie key)
  const ptk = counts && POINTS[cart.id] && POINTS[cart.id].timed ? tieKey(cart, record, startedAt, data) : null;
  const points = counts ? dailyPoints(cart.id, kept, day, ptk) : null;
  let cur0 = null, told = null;
  let db = null;
  const paid = preReset ? null : await ref(`pstats/${pid}`).transaction(cur => {
    cur0 = cur; res = dailyStep(cur, { game: cart.id, day, now, top: stand.top, rank: stand.better + 1, n: stand.n, hourET: easternParts(day === today ? now : startedAt).h, outage, founderOpen: fOpen, flags, today: live, counts, points });
    // DAILY A — DAILY BEST in the SAME transaction (the player's own result, counted or not — each daily's own rule: core/daily-best.js)
    db = (cur && cur.db) || null;
    if (res.skip) return undefined;
    const nb = held ? null : bestStep(res.next.db, { game: cart.id, score: kept, day, now });
    if (nb) res.next.db = nb;
    // (THIS WEEK — the RACE total's time + the week's best in the SAME transaction: js/core/weekly.js; a COUNTED result only — `points`)
    const wdp = points != null ? weekStep(cur && cur.dp, res.next.dp, { game: cart.id, day, score: kept, now, extra }) : null;
    if (wdp) res.next.dp = wdp;
    db = res.next.db || null;
    return res.next;
  });
  if (res && !res.skip) {
    const st = res.next.st, xp = res.next.xp || 0;
    // (BOARD 2.0 A — THE OVERALL BOARD in the SAME update as the XP: listed like every board — the 3-match floor, the opt-out, the admin's hide)
    // (+ DAILY POINTS' boards from the same stats — a counted result's points were added in the transaction above; the daily boards list a
    //  player from their 3rd day played — lb.js#hiddenOf)
    const [{ overallPaths, hiddenOf, playCount, minMatches, syncBoards }, prof] = await Promise.all([import('./_lib/lb.js'), val(`profiles/${pid}`)]);
    await ref('/').update({ [`profiles/${pid}/s`]: st.n, [`profiles/${pid}/sd`]: st.d, [`profiles/${pid}/x`]: xp, [`profiles/${pid}/l`]: levelOf(xp), [`profiles/${pid}/r`]: emblemRank(xp), [`profiles/${pid}/m`]: playCount(res.next), ...overallPaths(pid, res.next, { hidden: hiddenOf(prof, res.next), now }), ...(points != null ? weekPaths(pid, res.next.dp, weekOfDay(day)) : {}) });
    await settlePublished(pid, paid.snapshot.val(), { hidden: prof && prof.h, now, wks: [weekOfDay(day)] });   // (Dec 22: another payment, or the switch, in the same moment — the newest numbers last)
    if (points != null) forgetWeek();
    // (PD-3 Group 0 — WHO GETS LISTED: a counted daily finish is a counted play — the one that crosses the floor puts every board up at once)
    if (prof && !prof.h && counts && playCount(res.next) >= minMatches() && playCount(cur0) < minMatches()) await syncBoards(pid, { now }).catch(() => {});
    await bumpOwners(res.items, !(res.next.g && Object.keys(res.next.g).length) && res.dl.n === 1, res.ach).catch(() => {});
    if (res.next.fd) await ref(`profiles/${pid}/fd`).set(true);
  }
  // (XP, LEVELS + ACCOUNTS — BUG HUNT, Dec 22: … and one whose first call DIED between the pay and the profile — the profile still shows the old XP — puts
  //  everything shown right and answers with what that payment wrote down: progress.js#keepLast)
  else if (res && cur0) {
    if (await stale(pid, cur0)) { await settlePublished(pid, null, { now, wks: [weekOfDay(day)] }); forgetWeek(); told = lastOf(cur0, `daily_${cart.id}_${day}`); }
    // (THIS WEEK: a finish sent again — its first answer lost after the stats landed — writes the week's copy once more: the same numbers)
    else if (points != null) { const wp = weekPaths(pid, cur0.dp, weekOfDay(day)); if (Object.keys(wp).length) { await ref('/').update(wp).catch(() => {}); forgetWeek(); } }
  }
  // THE ONE DAY LINE (S2): a counting finish on a day already CLOSED (the run crossed 4 am) re-ranks it once more — it can only ADD a PENTHOUSE
  // (THE BUG HUNT, Dec 21: asked at the END of the call — a finish in at 3:59:59 whose day was settled by another call between its writes left its place
  //  out for good)
  const end = ended();
  if (counts && claim.committed && day !== streakDay(end)) await recloseDay({ game: cart.id, day, now: end }).catch(e => console.warn('reclose', e && e.message));
  if (counts && claim.committed && day !== streakDay(end)) await resettleDay({ game: cart.id, day, now: end });   // (THE PLACE BONUS: a counting finish that crossed 4 am — that day's places decided again)
  return { day, score: kept, again: !claim.committed, counted: counts, ...bestView((db || {})[cart.id], day), ...(rf ? { rf: true } : {}), ...(preReset ? { pre: true } : {}), ...(counts || preReset || review ? {} : { countsFrom: dayStartAt(dayOf(dayNum(streakDay(Number(createdAt) || now)) + 1)) }), ...(review ? { held: true } : {}),
    stand: { n: stand.n, pct: stand.pct, top: Math.round(stand.top * 10) / 10, band: stand.band ? stand.band.name : null },
    outcome: res && !res.skip ? { streak: res.streak, items: res.items, ach: res.ach, xp: res.xp, lv: res.lv, swept: res.swept, run: res.swept ? res.week || 0 : 0, points: res.points } : told ? { streak: told.streak, items: told.items || [], ach: told.ach || [], xp: told.xp, lv: told.lv, swept: !!told.swept, run: told.swept ? told.week || 0 : 0, points: told.points ?? null } : null };
}
/** the profile's copy is behind the stats: the call that paid them never wrote it */
async function stale(pid, stats) {
  const p = await val(`profiles/${pid}`);
  return !!p && ((Number(p.x) || 0) !== (Number(stats.xp) || 0) || (stats.st && stats.st.d && p.sd !== stats.st.d));
}

/** CITY E — THE TAPPABLE SHARE CARD's two GETs (no sign-in: a link preview fetches them): ?s=<code> → the link-preview page (an unknown /
 *  expired code → the site's home, never an error page) · ?si=<code>&v=<h> → the PNG with an HOUR's edge cache (FIXES R1 A5 — was 7 days
 *  immutable: a card the owner deletes stops showing within the hour; the page names the picture by its hash, so a re-shared card is a new
 *  URL; a gone card → the site's link picture) */
export async function shareGet(req, res, now = Date.now()) {   // (THE BEFORE-LAUNCH PASS: the clock a parameter — the tests' own day)
  const q = new URL(req.url || '/', 'http://x').searchParams;
  // (THE BEFORE-LAUNCH PASS — REVIEW A17: the page's own links from ONE canonical origin — a request's Host header is never echoed into a
  //  link preview; localhost + this deployment's own preview host stay themselves — share-card.js#shareBase)
  const base = shareBase(req.headers['x-forwarded-host'] || req.headers.host, process.env);
  const redirect = (to, cache) => { res.statusCode = 302; res.setHeader('Location', to); res.setHeader('Cache-Control', cache); res.end(); };
  if (q.has('si')) {
    const code = q.get('si');
    // (THE FIX PASS — D4: ONE edge copy a picture — the small fields first (its hash), and any OTHER query (a `v` that is not its hash, any
    //  extra value) is answered with a redirect to the ONE canonical URL, never a fresh read of the picture: an unauthenticated download
    //  multiplier before — every new `v` skipped the edge cache and read the whole stored picture)
    const head = CODE_RE.test(code || '') ? await readShare(code, { now }).catch(() => null) : null;
    if (!head) return redirect('/assets/og.jpg', 'public, max-age=300, s-maxage=300');
    const canon = shareImgQuery(code, head.h);
    if (new URL(req.url || '/', 'http://x').search !== canon) return redirect(`/api/daily${canon}`, 'public, max-age=3600, s-maxage=3600');
    const r = await readShare(code, { img: true, now }).catch(() => null);
    if (!r || !r.img) return redirect('/assets/og.jpg', 'public, max-age=300, s-maxage=300');
    const buf = Buffer.from(r.img, 'base64');
    res.statusCode = 200;
    res.setHeader('Content-Type', cardType(r.t || (buf[0] === 0xff ? 'j' : 'p')));   // (A4 step 3: a JPEG since THE BEFORE-LAUNCH PASS)
    res.setHeader('Content-Length', String(buf.length));
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');   // (FIXES R1 A5 — ≤ 1 h: a deleted card stops showing within the hour)
    return res.end(buf);
  }
  const code = q.get('s');
  const r = CODE_RE.test(code || '') ? await readShare(code, { now }).catch(() => null) : null;
  if (!r) return redirect('/', 'public, max-age=60, s-maxage=60');
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600');
  return res.end(sharePage({ code, name: r.n, games: r.g, day: r.d, base, v: r.h || '', k: r.k || '', t: r.t || '' }));
}

export default route(['POST', 'GET'], async (req, res) => {
  if (req.method === 'GET') return shareGet(req, res);
  const T = timing();
  const uid = await requireUser(req);
  T.mark('auth');
  const body = await readBody(req);
  const out = withShow(await dailyAction(uid, body, Date.now(), T, clientIp(req)));
  send(res, 200, out, { 'Server-Timing': T.header() });
});
