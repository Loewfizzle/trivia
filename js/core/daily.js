// THE DAILY CONTRACT (PROGRESSION A), PURE — how a DAILY plugs into the console (PLUG AND PLAY: a cartridge says only how it talks to it).
// The dailies themselves come later (the WORDLE-type, COAST CLEAR, the smallest OVERCLOCK — before launch); this is the slot + the rules:
//   · the DAY = the streak's day (4 am Eastern); the SEED is made on the server from a secret (the puzzle never reaches a phone early)
//   · ONE OFFICIAL TRY per player per day (START is recorded; a refresh continues the same try, its clock still running)
//   · the score is CHECKED on the server (the cartridge's `verify` replays the result against the seed) and stored there only
//   · → the day's PERCENTILE ("better than 72 % today") + the BANDS (PENTHOUSE top 1 % · VIP ROOM 10 % · LOUNGE 25 % · BAR 50 % · FLOOR),
//     the bands shown only from ~50 finishers; YOUR TABLE's TODAY (BOARD 2.0 shows it — friends' scores hidden until you've played)
//   · a daily keeps THE STREAK like a match; no database socket for a solo daily (THE PARKED DATABASE — /api only)
//
// A CARTRIDGE: { id, name, better: 'high' | 'low', buckets (the histogram's size), bucket(score) → 0…buckets−1, verify(seed, result,
//   { startedAt, now }) → a score (a finite number) | null (refused) }. Register with registerDaily(); the server lists its cartridges in
//   api/_lib/dailies.js (+ a TEST-ONLY fake behind DAILY_TEST=1).
import { DAILIES } from '../config.js';
import { streakDay, dayNum, dayOf } from './streak.js';
import { ALT_PAIRS, altPlays, altPairOf, dayBefore } from './alt-pairs.js';
export * from './alt-pairs.js';   // (BREACH P4a — THE ALTERNATING PAIRS: one source for the phone + the server)

export const BAND_MIN = 50;
export const BANDS = [
  { id: 'penthouse', name: 'PENTHOUSE', top: 1 },
  { id: 'vip', name: 'VIP ROOM', top: 10 },
  { id: 'lounge', name: 'LOUNGE', top: 25 },
  { id: 'bar', name: 'BAR', top: 50 },
  { id: 'floor', name: 'FLOOR', top: 100 },
];

// ------------------------------------------------------------------ THE LIST (DM1 — PLUG-AND-PLAY: no fixed count anywhere)
// ONE registry the server + the phone share: config.js#DAILIES (each row: id · name · order · ticket (its ticket art key) · lesson (a first-time
// lesson — DFIX3's one-time hint, the cartridge's HINT line) · on (in the set)) + the TEST-ONLY rows a test adds (addDailyRow). Adding a daily = its cartridge (D2) + one row.
//   dailyRows()     → every row, in order (the phone's picker, the TODAY rows, the SCORES tabs — DM2)
//   listedDailies() → the rows switched on (`on` !== false)
//   todaysDailies() → the dailies LIVE on this server: the registered cartridges, in the list's order (the server registers exactly the list's
//                     switched-on rows while THE GO-LIVE SWITCH is on, + under DAILY_TEST=1 the test ones — api/_lib/dailies.js#openDailies).
//                     THE SWEEP, the daily XP cap, the 4 am picker and `today` all read it.
const EXTRA = new Map();
/** a TEST-ONLY row (the server takes one only under DAILY_TEST=1 — api/_lib/dailies.js#registerTestDaily) */
export function addDailyRow(row) {
  if (!row || !/^[a-z0-9-]{2,16}$/.test(row.id)) throw new Error('bad daily row');
  EXTRA.set(row.id, { name: row.id.toUpperCase(), order: 90, ticket: row.id, lesson: false, on: true, test: true, ...row });
  return EXTRA.get(row.id);
}
export const removeDailyRow = id => EXTRA.delete(id);
const ord = r => (r && Number.isFinite(r.order) ? r.order : 99);
export const dailyRows = () => [...DAILIES, ...EXTRA.values()].sort((a, b) => ord(a) - ord(b));
export const dailyRow = id => dailyRows().find(r => r.id === String(id)) || null;
export const listedDailies = () => dailyRows().filter(r => r.on !== false).map(r => r.id);
/** THE DROP B — THE SCHEDULED GO-LIVE (PURE): is a row in the set on `day`? An ON row always; an OFF row only from its scheduled day
 *  (sched = { from: 'dYYYYMMDD' } — api/_lib/dailies.js reads progress/dlive) — whole days: a day key is compared, never a time */
export function rowOpenOn(row, sched, day) {
  if (!row) return false;
  if (row.on !== false) return true;
  const sc = schedOf(row, sched);
  return !!(sc && /^d\d{8}$/.test(String(day || '')) && String(day) >= String(sc.from));
}
/** HIGH RISE DAILY B — THE SCHEDULED GO-LIVE IN CODE (the owner: "goes live by itself at the first 4 am after this deploy — no /admin step"): a row
 *  may carry its own `liveFrom: 'dYYYYMMDD'` (config.js#DAILIES — set by the pass that ships it to the next 4 am turn after its deploy); the
 *  owner's /admin schedule (progress/dlive) wins where both exist. → { from } | null */
export function schedOf(row, sched) {
  const K = /^d\d{8}$/;
  if (sched && K.test(String(sched.from || ''))) return sched;
  return row && K.test(String(row.liveFrom || '')) ? { from: String(row.liveFrom), code: true } : null;
}
/** CITY C 0a — a daily's GO-LIVE DAY (PURE — the roof board's DROP face counts its 14 days from it; api/_lib/dailies.js#goLive reads it):
 *  "live" exactly as the daily screen has it — THE GO-LIVE SWITCH on AND the row in the set (its own on-switch, or THE SCHEDULED GO-LIVE).
 *  The day: the scheduled day (sched.from — a future one too: the face waits for it, as the daily does) · else, for a switched-on row, the
 *  day its switch flipped on (onDay) · else its first counted finish (firstDay) · else today. → a day key 'dYYYYMMDD' | null */
export function goLiveDay({ row, switchOn, sched, onDay, firstDay, today }) {
  const K = /^d\d{8}$/, ok = d => K.test(String(d || ''));
  if (!switchOn || !row || !ok(today)) return null;
  const sc = schedOf(row, sched);
  if (sc) return String(sc.from);
  if (row.on === false) return null;
  for (const d of [onDay, firstDay]) if (ok(d) && String(d) <= String(today)) return String(d);
  return String(today);
}
/** GLOW WORDS DAILY A — THE PAIR SCHEDULE (the owner, Dec 8; PURE): a row's `days` = the weekdays it is in the set (0 = Sunday … 6 — the streak day
 *  key's own calendar date: THE ONE DAY LINE, 4 am Eastern). COAST CLEAR [0, 1, 3, 5] · GLOW WORDS [2, 4, 6] — ONE slot, so the day's count never
 *  changes. Honoured ONLY while ITS PAIR is live (THE SIDEWAYS DAILY A: per pair — pairOf / pairLiveIn below; api/_lib/dailies.js#pairLiveOn);
 *  until then `days` changes nothing. THE DROP [0, 2, 4, 6] · SIDEWAYS [1, 3, 5] = the second pair (order 3). */
export const weekdayOf = day => new Date(Date.UTC(+String(day).slice(1, 5), +String(day).slice(5, 7) - 1, +String(day).slice(7, 9))).getUTCDay();
export const onItsDay = (row, day, pairLive) => !pairLive || !row || !Array.isArray(row.days) || row.days.includes(weekdayOf(day));
/** THE SIDEWAYS DAILY A — THE PAIR SWITCH, PER PAIR (the owner, Dec 11 — docs/games/plan.md "THE SIDEWAYS DAILY"): a PAIR = the rows that share an
 *  `order` AND carry `days` (COAST CLEAR + GLOW WORDS at 2 · THE DROP + SIDEWAYS at 3). Each pair's `days` turn on when ITS OWN rows are all live —
 *  i.e. when its NEWER member goes live; another pair's state never touches it. → the row's pair (≥ 2 rows) | [] (not paired) */
export function pairOf(row, rows = dailyRows()) {
  if (!row || !Array.isArray(row.days) || !row.days.length) return [];
  const P = rows.filter(r => Array.isArray(r.days) && r.days.length && ord(r) === ord(row));
  return P.length > 1 ? P : [];
}
/** is the row's PAIR live? `isLive(id)` = that row answers on the day (registered + in the set by its own go-live) — PURE (api/_lib/dailies.js#pairLiveOn) */
export const pairLiveIn = (row, isLive, rows = dailyRows()) => { const P = pairOf(row, rows); return P.length > 1 && P.every(r => !!isLive(r.id)); };
/** BREACH P4a — A DAY's RULE for one row (PURE — api/_lib/dailies.js#liveFor): from its ALTERNATING PAIR's switch day, that pair's one game of
 *  the day REPLACES the old weekdays (a pair the dailies chat moves keeps no `days` in force); before the switch, or unpaired, its old pair's
 *  weekdays (onItsDay) exactly as before */
export const playsOn = (row, day, pairLive, pairs = ALT_PAIRS) => { const a = row ? altPlays(row.id, day, pairs) : null; return a !== null ? a : onItsDay(row, day, pairLive); };
/** THE PAIRS SWITCH (Dec 20) — the alternating pairs IN FORCE on `day`: BOTH games live (`isLive(id)` — registered + in the set by its own
 *  go-live), as the weekday pairs only ever counted while their pair was live (pairLiveIn). A pair with one game off (not registered, paused,
 *  before its go-live) does NOT alternate — the live one plays every day (never an empty slot every other day). PURE (api/_lib/dailies.js#liveFor) */
export const altPairsLive = (isLive, pairs = ALT_PAIRS) => (pairs || []).filter(p => p && Array.isArray(p.games) && p.games.every(id => !!isLive(id)));
/** BREACH P4a — the games of an alternating pair that play on `day` under the OLD schedule (PURE — the switch's check, alt-pairs.js#switchClash):
 *  each row in the set by its own go-live (its switch / liveFrom / the owner's /admin schedule `sched`), on its old pair's weekdays */
export function oldGamesOn(p, day, rows = dailyRows(), sched = null) {
  const R = id => rows.find(r => r.id === id) || null, isLive = id => rowOpenOn(R(id), sched && sched[id], day);   // (sched = /admin's go-lives { id: { from } } — THE DROP's, JAYWALK's)
  return (p && Array.isArray(p.games) ? p.games : []).filter(id => isLive(id) && onItsDay(R(id), day, pairLiveIn(R(id), isLive, rows)));
}
/** BREACH P4a — every pair's switch is clean: the switch day's game did not play the day before (→ [why…], [] = fine) */
export const switchProblems = (pairs = ALT_PAIRS, rows = dailyRows(), sched = null) => (pairs || []).filter(p => p && p.from).map(p => (oldGamesOn(p, dayBefore(p.from), rows, sched).includes(p.first) ? `${p.first} would play on ${dayBefore(p.from)} AND on its switch day ${p.from}` : '')).filter(Boolean);
/** an alternating pair's member with NO switch set yet (BREACH until P4b): it is never opened by /admin's schedule — its go-live IS the switch */
export const awaitsSwitch = (id, pairs = ALT_PAIRS) => { const p = altPairOf(id, pairs); return !!(p && !p.from && p.first === String(id)); };
/** the next 4 am turn's day key (the day a GO LIVE AT THE NEXT 4 AM opens on) — from any time of today (never today itself) */
export const nextLiveDay = now => dayOf(dayNum(streakDay(now)) + 1);

/** DM2 — PENTHOUSE (the owner, Step 0): the top 1 % of a daily's COUNTING finishers that day by PLACE — rank ≤ max(1, floor(n × 1 %)) — and
 *  only once the day has BAND_MIN (50) counting finishers (dormant below). rank = 1-based (1 + the finishers strictly better). */
export const penthouseCut = n => Math.max(1, Math.floor(n / 100));
export const isPenthouse = (rank, n) => n >= BAND_MIN && rank >= 1 && rank <= penthouseCut(n);
/**
 * DFIX2 — PENTHOUSE at THE DAY'S CLOSE (FABLE REVIEW #2, finding 2 → Ben's decision 2): the winners among a day's FINAL counting finishers
 * — scores = { pid: score } (the non-counting ones already left out), better = 'high' | 'low'. Rank = 1 + the finishers strictly better;
 * every finisher at or inside the cut wins (a tie AT the cutoff: all of them). Nobody below BAND_MIN finishers. → [pid…] sorted.
 */
export function penthouseWinners(scores, better = 'high') {
  const rows = Object.entries(scores || {}).filter(([, v]) => typeof v === 'number' && Number.isFinite(v));
  const n = rows.length;
  if (n < BAND_MIN) return [];
  const cut = penthouseCut(n), sign = better === 'low' ? 1 : -1;
  rows.sort((a, b) => sign * (a[1] - b[1]));
  const out = [];
  let place = 0, prev = null;
  rows.forEach(([pid, v], i) => { if (prev === null || v !== prev) { place = i + 1; prev = v; } if (place <= cut) out.push(pid); });
  return out.sort();
}
/** DM2 — THE SWEEP BONUS: +10 XP on the day every daily is finished (on top of DAILY_XP each), once a day, counted results only */
export const SWEEP_XP = 10;
/** PERFECT WEEK (FREEFALL DAILY A — the owner, Nov 26): THE SWEEP (THE GAUNTLET) on this many days of ONE Mon–Sun week (the 4 am day line) */
export const PERFECT_WEEK_N = 5;

/** THE SWEEP: every one of today's dailies finished (dayG = { game: 1 } — the day's COUNTED finishes); an empty list never sweeps */
export const sweptDay = (dayG, today) => Array.isArray(today) && today.length > 0 && today.every(id => !!(dayG && dayG[id]));
/** THE DAILY XP (DM1): a small XP per finished daily — the solo lane's size (ranks.js#SOLO_XP = 15: never more than a match played) — capped at
 *  ONE credit per daily on today's list (credited = the day's credits so far) */
export const DAILY_XP = 15;
export function dailyXp(credited, today) {
  const cap = Math.max(1, Array.isArray(today) ? today.length : 1);
  const v = (credited || 0) < cap ? DAILY_XP : 0;
  return { total: v, cap, parts: [{ k: 'daily', label: v ? 'DAILY' : 'DAILY · TODAY’S XP DONE', v }] };
}

const CARTS = new Map();
export function registerDaily(c) {
  if (!c || !/^[a-z0-9-]{2,16}$/.test(c.id) || typeof c.verify !== 'function' || typeof c.bucket !== 'function' || !(c.buckets > 0)) throw new Error('bad daily cartridge');
  CARTS.set(c.id, { better: 'high', ...c });
  return c;
}
export const dailyOf = id => CARTS.get(String(id)) || null;
export const dailyIds = () => [...CARTS.keys()];
/** the LIVE dailies, in the list's order (a cartridge with no row — a unit test's — after the rows) */
export function todaysDailies() {
  const at = new Map(dailyRows().map((r, i) => [r.id, i]));
  const pos = id => (at.has(id) ? at.get(id) : 1e3);
  return dailyIds().sort((a, b) => pos(a) - pos(b) || (a < b ? -1 : 1));
}
export const unregisterDaily = id => CARTS.delete(id);

/** The bucket a score falls in (clamped). */
export const bucketOf = (cart, score) => Math.max(0, Math.min(cart.buckets - 1, Math.floor(cart.bucket(score))));

/**
 * Where a score stands among the day's finishers. hist = { bucket: count } (INCLUDING this score), n = finishers (including it).
 * Buckets are ordered low → high score; for a 'low' daily (fewer is better) the order flips.
 * → { n, better, worse, pct (0–100: the share of the OTHER finishers you beat), top (your place from the top, as a % of n), band | null }
 */
export function standing(cart, hist, n, score) {
  const b = bucketOf(cart, score);
  let above = 0, below = 0;
  for (const [k, c] of Object.entries(hist || {})) {
    const kb = Number(k);
    if (kb > b) above += c; else if (kb < b) below += c;
  }
  const better = cart.better === 'low' ? below : above, worse = cart.better === 'low' ? above : below;
  const pct = n <= 1 ? 100 : Math.round((100 * worse) / (n - 1));
  const top = Math.max(0, Math.min(100, (100 * (better + 1)) / Math.max(1, n)));
  return { n, better, worse, pct, top, band: n >= BAND_MIN ? bandFor(top) : null };
}
export const bandFor = top => BANDS.find(b => top <= b.top) || BANDS[BANDS.length - 1];

/** YOUR TABLE's TODAY for one friend: their score only once YOU have finished that daily (before, a tick). */
export function todayView(mine, theirs) {
  const out = {};
  for (const [g, v] of Object.entries(theirs || {})) out[g] = mine && mine[g] != null ? { score: v } : { done: true };
  return out;
}
