// BREACH's DAILY on the server (P4a — docs/breach.md "THE DAILY"): THE DAILY CARTRIDGE that JUDGES THE RUN BY REPLAY. Every rule is the pure
// js/games/breach/daily.js (the engine's own replay — the same 15 layers, speed steps, tap clock, GRACE and one free return as the game); this
// file only wires it to /api/daily (api/daily.js stays game-agnostic) + THE SECRET FILES' hand-out (./breach-files.js).
//
//   THE DAY      dly/breach/{day}/b = { v, seed } — the day's code for EVERYONE that BREACH day: dailySeed('breach', day) (THE DAILY SECRET) MARKED as a daily's (engine.js#dailySeedOf — the lab refuses it), stored
//                ONCE (a transaction: two first STARTs keep one; a later reseed never moves a day already played)
//   start        → { run: { seed, ev (the log so far — a resume), done, end? } } — `begin` records a dead page's LEAVE first (THE FREE RETURN)
//   checkpoint { add: the whole log, fin? } → { n, done, layer?, points?, end? } — kept only when it EXTENDS the stored log and replays cleanly
//   finish       → the score from the SERVER's record (never the phone's claim): the points, 10 … 100
//   ended        → THE LOCKED SCREEN's numbers + (a judged full crack only) THE FILE — the same file on every reopen that day
//   P4b (P4a's reviewer note) — THE RUN's OWN DAY: `ended` may name the run's day (`endedDay`): yesterday's (a crack that finished just past 4 am)
//                or an older day the owner RELEASED (THE HOLD) whose file the player hasn't seen — `bseen/{pid}/r/{day}` (set by `onRelease`, taken off
//                when that file is handed: the phone's one-time FILE UNLOCKED); START's view lists those days (`unlocked`)
// ONE TRY a player a BREACH day (api/daily.js: the start stamp s/{pid}, the score r/{pid}); registered by dailies.js — its row ships OFF with no
// go-live: production answers no_daily until P4b sets BREACH's switch (js/core/alt-pairs.js#BREACH_SWITCH) + the row's liveFrom.
import { ref, val } from './fb.js';
import { ApiError } from './http.js';
import { dayNum, dayOf } from '../../js/core/streak.js';
import { KEEP_DAYS } from '../../js/core/daily-points.js';
import { dailySeed } from './dailies.js';   // (a cycle — dailies.js lists this cartridge; the seed is only read inside a call)
import { beginRecord, runViewOf, checkpoint, scoreRecord, tieOf, flagsOf, endViewOf, abandonedRecord, abandonRecord, crackedRecord, BR_HOLD, DAILY_V } from '../../js/games/breach/daily.js';
import { dailySeedOf } from '../../js/games/breach/engine.js';
import { fileForRun, SEEN } from './breach-files.js';

export const GAME = 'breach';
const DAYS = new Map();
/** THE DAY's record — read, or made + stored once (memoised per warm function) */
export async function breachDay(day) {
  if (!DAYS.has(day)) {
    const p = (async () => {
      const path = `dly/${GAME}/${day}/b`;
      const had = await val(path);
      if (had && Number.isInteger(had.seed)) return had;
      // THE FABLE REVIEW (the owner, Dec 20 — THE LAB NEVER PLAYS A REAL DAY'S CODE): a day's seed is MARKED (engine.js "THE SEED SPACES" — its top
      // bit set); /breach-lab + /breach-test refuse every marked seed, so a day's code can never be rehearsed there
      const made = { v: DAILY_V, seed: dailySeedOf(await dailySeed(GAME, day)) };
      const tx = await ref(path).transaction(cur => (cur && Number.isInteger(cur.seed) ? undefined : made));
      const kept = tx.snapshot && tx.snapshot.val();
      return kept && Number.isInteger(kept.seed) ? kept : made;
    })().catch(e => { DAYS.delete(day); throw e; });
    DAYS.set(day, p);
    for (const k of [...DAYS.keys()].slice(0, -4)) DAYS.delete(k);
  }
  return DAYS.get(day);
}
export const forgetBreachDays = () => DAYS.clear();
const seedOf = data => { if (!data || !Number.isInteger(data.seed)) throw new Error('breach: the day (its seed) is required'); return data.seed; };

/** the score buckets: the points 10 … 100, one a point */
export const BREACH_BUCKETS = 91;
export const BREACH_DAILY = {
  id: GAME, name: 'BREACH', better: 'high', buckets: BREACH_BUCKETS,
  bucket: s => Math.max(0, Math.min(BREACH_BUCKETS - 1, Math.round(Number(s)) - 10)),
  judged: true,                                                   // the server holds the record: start returns the run, its move exists, finish ignores the claim
  moves: ['checkpoint'],                                          // (api/daily.js's moves case — ONE transaction on the record each)
  load: day => breachDay(day),
  /** START, inside a transaction on the record: a new record · a dead page's LEAVE recorded (THE FREE RETURN) · else as it is */
  begin: ({ record, startedAt, now, data }) => beginRecord(record, { seed: seedOf(data), startedAt, now }),
  /** what the phone gets at START: the day's seed (the same code for everyone), the log so far, finished or not (+ P4b: `unlocked` — the older
   *  days whose RELEASED crack's file this player hasn't seen yet: the phone reads the first back on its own day, once) */
  resume: async ({ record, data, pid, day }) => {
    const v = runViewOf(record, seedOf(data));
    const r = pid ? await val(`${SEEN}/${pid}/r`).catch(() => null) : null;
    const back = d => dayNum(day) - dayNum(d);   // (a mark past the days a release may reach is never asked for — the review: it blocked newer ones)
    const days = r && typeof r === 'object' ? Object.keys(r).filter(d => /^d\d{8}$/.test(d) && d !== day && back(d) > 0 && back(d) < KEEP_DAYS).sort() : [];
    return days.length ? { ...v, unlocked: days.slice(-3) } : v;
  },
  /** P4b — the day `ended` reads (the phone's `day`): today · yesterday (a run that crossed 4 am finishes on ITS day — DFIX1) · an older day
   *  whose released file is still to show (bseen r) — else 400 bad_day */
  async endedDay({ pid, asked, today }) {
    if (asked == null || asked === today) return today;
    if (typeof asked !== 'string' || !/^d\d{8}$/.test(asked)) throw new ApiError(400, 'bad_day', 'That day isn’t open.');
    const back = dayNum(today) - dayNum(asked);
    if (back === 1 && asked === dayOf(dayNum(today) - 1)) return asked;
    if (back > 1 && back < KEEP_DAYS && (await val(`${SEEN}/${pid}/r/${asked}`)) != null) return asked;
    throw new ApiError(400, 'bad_day', 'That day isn’t open.');
  },
  /** P4b — THE RELEASE of a HELD crack (api/daily.js#releaseDay, the owner's /admin): its file waits for the player's next open (bseen r) */
  async onRelease({ pid, day, now }) {
    const [record, data] = await Promise.all([val(`dly/${GAME}/${day}/p/${pid}`), breachDay(day)]);
    if (record && !record.hh && crackedRecord(record, seedOf(data))) await ref(`${SEEN}/${pid}/r/${day}`).set(Number(now) || Date.now());
  },
  act: ({ action, body, record, startedAt, now, data }) => (action === 'checkpoint' ? checkpoint(record, body, { seed: seedOf(data), startedAt, now }) : { refused: 'bad_action', status: 400 }),
  /** THE SCORE from the server's record — the points, 10 … 100 (null = not finished / a log no run makes) */
  verify: (seed, result, { record, data } = {}) => scoreRecord(record, data && Number.isInteger(data.seed) ? data.seed : seed >>> 0),
  /** THE TIE-BREAK (the dailies chat, Dec 19): { t: the run's total answer time from the replay — faster recall wins, at: the finish stamp } */
  tieData: true,
  tie: ({ record, data } = {}) => (data && Number.isInteger(data.seed) ? tieOf(record, data.seed) : null),
  /** THE CARD "IT SEES YOU" (catalog.js): `breach-crack` in pa.gf — a judged FULL CRACK of a real daily run, the server's own replay */
  flags: ({ record, data } = {}) => (data && Number.isInteger(data.seed) ? flagsOf(record, data.seed) : null),
  /** THE HOLD (daily.js#BR_HOLD): a run answered faster than the best humans — its XP + streak paid, its row, points, place + card wait for the RELEASE */
  heldDay: ({ record }) => !!(record && record.hh),
  heldRow: (record, pid) => { const ms = Number(record && record.hm) || 0; return { uid: pid, board: 'breach-daily', v: 'held', g: GAME, f: ms, ff: '', so: 0, hm: ms, hl: BR_HOLD.avgMs }; },   // (`hm` = the run's average answer a tap, ms — the line beside it)
  /** TAP A TICKET → THE LOCKED SCREEN: the numbers (never the taps) + — for a judged full crack only — THE FILE (the same one every reopen that day,
   *  read on the run's OWN day); a HELD crack → `held` (no file until the RELEASE); a released file handed for the first time → `unlocked` (once) */
  async endView({ record, data, pid, day, now, ack = false }) {
    const seed = seedOf(data), v = endViewOf(record, seed);
    if (!v) return null;
    const cracked = v.granted && crackedRecord(record, seed);
    if (cracked && record.hh) return { ...v, held: true };
    const file = cracked ? await fileForRun({ pid, day, now }).catch(e => { console.warn('breach file', e && e.message); return null; }) : null;
    if (!file) return v;
    const mark = `${SEEN}/${pid}/r/${day}`;
    // (the mark comes off only when the PHONE says it SHOWED it — `ended { day, seen: 1 }` — a leave during the intro never loses the file: the review)
    if ((await val(mark).catch(() => null)) != null) { if (ack) { await ref(mark).remove().catch(() => {}); return { ...v, file }; } return { ...v, file, unlocked: true }; }
    return { ...v, file };
  },
  /** SHARE TODAY's inputs (spoiler-free — never the code, the taps, a place or coordinates) */
  share: ({ record, data }) => { const v = endViewOf(record, seedOf(data)); return v ? { layer: v.layer, points: v.points, granted: v.granted } : null; },
  abandoned: ({ record, now }) => abandonedRecord(record, now),
  abandon: ({ record, now }) => abandonRecord(record, { now }),
};
