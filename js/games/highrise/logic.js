// HIGH RISE — THE RUN's WORDS, SEEDS + SCORING (S1 — docs/highrise.md): PURE (no DOM, no clock). The match / the solo run node / the daily
// arrive in S2–S5; what every one of them will share lives here: the end's words, the seed a run is played on, THE RANKING, the feats.
import { hashString } from '../../core/rng.js';
import { firstGo } from '../../core/proof.js';
import { altPlays, dayBefore, dayAfter } from '../../core/alt-pairs.js';   // (THE TWIST REPEAT FIX: the pair's schedule — PURE, one source)
import { TICK_HZ } from './tuning.js';
import { RULES_DEFAULT, TWISTS, TWIST_IDS, twistOf } from './rules.js';
export { twistOf };   // (the server half reads it here — api/_lib/highrise.js imports the phone's own modules only)

/** FUN PASS A — THE DAY LINE (the owner: "the daily's twists start Mon Dec 21, 4 am New York"): from TWIST_DAY every HIGH RISE daily day plays ONE
 *  TWIST (held.js#dayRules — its row; THE COMEBACK included: the daily's comeback starts with its twists, one rule set a day) */
export const TWIST_DAY = 'd20261221';
/** a day id 'dYYYYMMDD' → its day number (days since 1970-01-01 — integers only, no clock: the civil-calendar walk) */
export function dayNum(day) {
  const m = Number(day.slice(5, 7)), d = Number(day.slice(7, 9)), y = Number(day.slice(1, 5)) - (m <= 2 ? 1 : 0);
  const era = Math.floor(y / 400), yoe = y - era * 400, doy = Math.floor((153 * (m > 2 ? m - 3 : m + 9) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
}
/** THE TWIST REPEAT FIX (Dec 21 — the owner, Dec 20: docs/games/plan.md "HIGH RISE — THE TWIST REPEAT FIX"; the pass log
 *  docs/games/passes/highrise-twist-repeat.md): HIGH RISE plays every OTHER day from Mon Dec 21 (it takes turns with BREACH — js/core/alt-pairs.js),
 *  so FUN PASS A's "not yesterday's twist" let two HIGH RISE dailies in a row share one (Tue Dec 22 + Thu Dec 24 were both GOLD FLOORS). From
 *  TWIST_REPEAT_DAY the walk counts ONLY the days HIGH RISE plays by its pair: a day's draw avoids the PREVIOUS HIGH RISE DAY's twist. Every day
 *  BEFORE it returns exactly what it returned before (a stored run replays to the tick): Mon Dec 21 + Tue Dec 22 keep theirs (the owner: "Tue Dec 22
 *  may keep its twist"); Wed Dec 23 is a BREACH day, so the first HIGH RISE day that changes is Thu Dec 24. */
export const TWIST_REPEAT_DAY = 'd20261223';
const HR = 'highrise';
/** THE DAY's DRAW (FUN PASS A's, unchanged): the day number's own hash — re-drawn among the OTHER two when it would repeat `prev` (-1 = nothing before) */
const draw = (d, prev) => { const N = TWIST_IDS.length, h = hashString(`hrtwist:day:${d}`); let k = h % N; if (k === prev) k = (k + 1 + ((h >>> 8) % (N - 1))) % N; return k; };
/** FUN PASS A's CALENDAR WALK (every day counted, TWIST_DAY → `day`) — the days before TWIST_REPEAT_DAY, byte for byte: the twist's index */
function calendarTwist(day) { let prev = -1; for (let d = dayNum(TWIST_DAY), last = dayNum(day); d <= last; d++) prev = draw(d, prev); return prev; }
/** does HIGH RISE play `day` by its pair? (alt-pairs' altPlays — null = not paired / before its switch: every day plays, as before) */
const hrPlays = day => altPlays(HR, day) !== false;
let memo = ['', ''];   // (the last day asked → its twist: the server reads one day's row several times a request — PURE, the same answer either way)
/** the day's twist ('gold' | 'wide' | 'night') — '' = a day before TWIST_DAY (or no day). PURE: the phone (the ticket, the start card, the run), the
 *  server (today's `tw`, the judge's replay, the share inputs) + held.js#dayRules all read THIS one function. THE DAY picks it — its own hash,
 *  re-drawn among the OTHER two when it would repeat the PREVIOUS HIGH RISE DAY's (from TWIST_REPEAT_DAY; before it: the previous calendar day's).
 *  A BREACH day (HIGH RISE does not play it) still answers a twist — the draw it WOULD get, never counted by the next HIGH RISE day: UNUSED (the
 *  callers expect a twist on every day from TWIST_DAY — dayRules → TWISTS[…] is a rule row, never undefined). A walk from TWIST_REPEAT_DAY: a few
 *  hundred day steps a year, integers + one day key each. */
export function dayTwist(day) {
  if (typeof day !== 'string' || !/^d\d{8}$/.test(day) || day < TWIST_DAY) return '';
  if (day < TWIST_REPEAT_DAY) return TWIST_IDS[calendarTwist(day)];
  if (memo[0] === day) return memo[1];
  let p = dayBefore(TWIST_REPEAT_DAY);
  while (p >= TWIST_DAY && !hrPlays(p)) p = dayBefore(p);
  let prev = p >= TWIST_DAY ? calendarTwist(p) : -1;   // (the last HIGH RISE day before the fix — Tue Dec 22's GOLD FLOORS)
  for (let k = TWIST_REPEAT_DAY; k < day; k = dayAfter(k)) if (hrPlays(k)) prev = draw(dayNum(k), prev);
  const out = TWIST_IDS[draw(dayNum(day), prev)];
  memo = [day, out];
  return out;
}
// (THE THIN META — S4A: the console's values live in meta.js, PURE + no imports — one source)
import { DEFAULT_SETTINGS, cleanSettings, chatLocked } from './meta.js';
export { DEFAULT_SETTINGS, cleanSettings, chatLocked };

/** THE END's WORDS — one table (the lab, the end screen, the share card all read it) */
export const END_WORDS = Object.freeze({
  miss: 'MISSED THE STACK',
  thin: 'SLIPPED OFF',
  slow: 'TOO SLOW',
  made: 'MADE IT TO THE MOTHERSHIP',
  cap: 'OFF THE CHARTS',   // (ENDLESS, Dec 1: THE CEILING — rules.js; a classic run's 6:00 / 5:00 cap before it)
});
/** a result → its words ('' = the run is still going) */
/** (PHONE BEHAVIOUR — BUG HUNT: played on past THE DROPPED SIGNAL's window — the judge counts it up to there, and the line says so) */
export const SIGNAL_CUT = 'THE SIGNAL DROPPED';
export const endWords = result => END_WORDS[result && result.cause] || '';

/**
 * THE SEED IS PICKED AFTER GO (JAYWALK's way — docs/jaywalk.md): hash(room code + matchId + a SERVER time the rules enforce). PURE — the
 * phone and the server derive the same seed. (S2 wires the run node; nothing calls this yet but the tests.)
 */
export const seedOf = (code, matchId, go) => `h${hashString(`${code}:${matchId}:${go}`).toString(36)}${hashString(`hi:${go}:${matchId}:${code}`).toString(36)}`;
/** a tick ↔ a clock: tick 0 = `t0` (ms) — the ONE mapping (FAIR TAPS: a touch's event.timeStamp → the nearest tick) */
export const tickOf = (ms, t0) => Math.round((ms - t0) * TICK_HZ / 1000);
/**
 * THE CONTROLLER's EXACT TIMING (HIGH RISE PAD + GO — docs/highrise.md "THE CONTROLLER"): the moment a pad's press COUNTS, on the page's
 * clock (ms). The kit notices a press at its next poll (a frame late at most); the Gamepad's own `timestamp` says when the press reached
 * the browser — the press lies between the poll before (`prev`: the button was still up) and `now`. The stamp is taken ONLY inside that
 * window (+ PAD_SLACK_MS before `prev`: a report stamped a moment before the poll that missed it): never in the future, never an old one —
 * and a browser whose Gamepad clock is not the page's (an older Safari counts seconds) falls back to `now`, the frame it was noticed.
 * `floor` (0 = none) = the time of the last tap already logged: a press never counts before it — the log only rises.
 */
export const PAD_SLACK_MS = 34;
export function padTime(stamp, prev, now, floor = 0) {
  const t = stamp > 0 && prev > 0 && stamp <= now && stamp >= prev - PAD_SLACK_MS ? stamp : now;
  return t < floor ? floor : t;
}

/** a result's feats as a row carries them: 'reachedClouds reachedTop' ('' = none) */
export const featsOf = r => Object.keys((r && r.feats) || {}).filter(k => r.feats[k]).join(' ');

/**
 * THE RANKING (S2 — the owner, Nov 18): THE FLOOR first; at the SAME floor (above all: the Mothership's finishers, who all stand on
 * floor 200 within a second of each other — the curve sets the pace) → THE MOST PERFECTS → then the EARLIER tick. Match + daily alike.
 * (a < 0 = a is ahead; a row without `perfects` counts 0.)
 */
export const rankCompare = (a, b) => (b.floor - a.floor) || ((b.perfects || 0) - (a.perfects || 0)) || (a.tick - b.tick);
/** rows { uid, floor, perfects, tick } → [{ uid, rank, floor, perfects, tick }] — the same height, perfects and tick share the place */
export function standings(rows) {
  const n = v => { const x = Number(v); return Number.isFinite(x) ? x : 0; };
  const list = (rows || []).map(r => ({ uid: r.uid, floor: n(r.floor), perfects: n(r.perfects), tick: n(r.tick) }));
  list.sort((a, b) => rankCompare(a, b) || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0));
  let rank = 0;
  return list.map((r, i) => {
    if (!i || rankCompare(list[i - 1], r) !== 0) rank = i + 1;
    return { uid: r.uid, rank, floor: r.floor, perfects: r.perfects, tick: r.tick };
  });
}
/**
 * S4A — THE MATCH's RESULTS → THE RANKING the console + the report read: game.results[uid] = the judge's row { f: floor, p: perfects, t: the
 * tick the last floor landed, w: the cause, e: the end's tick, s: the best streak, ft?: the feats, cut?, bad? } → [{ uid, rank, score (the
 * floor), floor, perfects, tick }] for every participant (no row = no tower)
 */
export function gameStandings(game) {
  const res = (game && game.results) || {};
  return standings(Object.keys((game && game.participants) || {}).map(uid => { const r = res[uid] || {}; return { uid, floor: r.f, perfects: r.p, tick: r.t }; }))
    .map(r => ({ ...r, score: r.floor }));
}
/** one player = SOLO ENDLESS; a room = THE MATCH (S4B) */
export const modeOf = participants => (Object.keys(participants || {}).length === 1 ? 'solo' : 'match');
/** S4B's shape, ready (JAYWALK's — docs/jaywalk.md "THE MATCH"): a MATCH's tick 0 = THE FIRST GO among its proof nodes + this */
export const GO_LEAD_MS = 2000;
/** THE FIRST GO: the EARLIEST `go` among a match's proof nodes (0 = none yet) — final the moment it lands (the server stamps on arrival) */
export { firstGo };   // (THE PROOF PASS: ONE copy — core/proof.js, JAYWALK's too)
/** a match's clock + seed from its proof nodes (null = no GO yet) — PURE: the phones, the host's director and the server agree */
/** FUN PASS A — TWIST MODE (the host's pick on the start screen: game.settings.tw === 'twist'): the match's twist = THE MATCH's own pick (its room +
 *  match id — the same on every phone, known at the start: the start message names it before the count) · a NORMAL match / SOLO: THE COMEBACK's
 *  plain row. PURE. */
export const twistPick = (code, matchId) => TWIST_IDS[hashString(`hrtwist:${code}:${matchId}`) % TWIST_IDS.length];
export const isTwistMode = settings => !!settings && settings.tw === 'twist';
/** FUN PASS A — the twists' WORDS (ONE place: the start message, the ticket (the server's `today.tw`), the end card, SHARE TODAY + THE BIG FIVE) */
// (in TWIST_IDS' own order — gold · wide · the dark one — keyed by it: the rules' file never names a look)
const WORDS = [
  ['GOLD FLOORS', 'Every 10th slab is gold. Land it PERFECT and your slab grows back.'],
  ['WIDE LOAD', 'Bigger slabs, and they slide faster.'],
  ['NIGHT SHIFT', 'The tower goes dark. Only your slab and the top edges glow.'],
];
export const TWIST_WORDS = Object.freeze(Object.fromEntries(TWIST_IDS.map((id, i) => [id, Object.freeze({ name: WORDS[i][0], line: WORDS[i][1] })])));
export const twistName = t => (Object.prototype.hasOwnProperty.call(TWIST_WORDS, t) ? TWIST_WORDS[t].name : '');
/** the NEW rows a match may be played on: THE COMEBACK's + its OWN twist (a node naming any other voids only itself — the review's find) */
export const matchCands = (code, matchId) => [RULES_DEFAULT, TWISTS[twistPick(String(code), String(matchId))]];
export const matchRow = (settings, code, matchId) => (isTwistMode(settings) ? TWISTS[twistPick(String(code), String(matchId))] : RULES_DEFAULT);
export const matchStart = (code, matchId, runs) => { const g0 = firstGo(runs); return g0 ? { g0, playAt: g0 + GO_LEAD_MS, seed: seedOf(code, matchId, g0) } : null; };
/**
 * S4A — A TOWER AS ONE NUMBER (the board highrise-solo — core/boards.js fmt 'floor'): THE RANKING in one sort value — the FLOOR first,
 * then THE MOST PERFECTS, then the EARLIER tick; higher is always better. floorOf / perfectsOf read it back (a plain floor — a value
 * under TOWER_SPAN — reads as itself).
 */
export const TOWER_SPAN = 1e11, TOWER_P = 1e7;
const whole = (v, hi) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? (n > hi ? hi : n) : 0; };
export const towerScore = (floor, perfects = 0, tick = 0) => whole(floor, 89999) * TOWER_SPAN + whole(perfects, 9999) * TOWER_P + (TOWER_P - 1 - whole(tick, TOWER_P - 1));
export const floorOf = v => { const n = Number(v); return Number.isFinite(n) && n > 0 ? (n >= TOWER_SPAN ? Math.floor(n / TOWER_SPAN) : Math.floor(n)) : 0; };
export const perfectsOf = v => { const n = Number(v); return Number.isFinite(n) && n >= TOWER_SPAN ? Math.floor((n % TOWER_SPAN) / TOWER_P) : 0; };
/** the podium's line under a name: "182 PERFECTS" (1 PERFECT) */
export const perfectsLine = n => `${Number(n) || 0} PERFECT${Number(n) === 1 ? '' : 'S'}`;
