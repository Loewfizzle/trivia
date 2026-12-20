// BREACH — THE DAILY's RECORD + THE JUDGE (P4a — docs/breach.md "THE DAILY"; the owner's decisions: docs/games/plan.md "BREACH — P4a").
// PURE (integers only, no clock, no DOM): the server's cartridge (api/_lib/breach-daily.js) runs every rule here; P4b's phone builds the same
// log; tests/breach-daily.test.mjs proves it. The judge is THE ENGINE itself (engine.js#replay) — the same 15 layers, the speed steps, the tap
// clock, THE GRACE, the one free return — so the server and the game can never disagree about a run.
//
//   THE LOG       the run's events, one comma-separated string: `s<at>` the touch that starts it · `k<key>.<at>` a tap · `l<at>` a leave ·
//                 `b<at>` the return. `at` = whole ms since the SERVER's start stamp (dly/breach/{day}/s/{pid}) — the phone maps its touch
//                 times onto it with its server offset, so a reload / another device carries on the same clock.
//   THE RECORD    dly/breach/{day}/p/{pid} = { st, ev (the log), n (its events), at (the last write), e? (finished), hh? + hm? (HELD + its average answer, ms) }
//                 — server-only (the rules' default deny). Written only by the server: START (`begin`) and the CHECKPOINT move (`act`).
//   CHECKPOINTS   the phone sends the WHOLE log so far (P4b: at the run's start, at each cleared layer — in the breath, never while the code
//                 plays or the taps run — at a leave, with keepalive, and at the end). The server keeps it only when it EXTENDS what it holds
//                 (the stored log a prefix of it: nothing already told is ever taken back) and the engine replays it cleanly; an older,
//                 shorter copy arriving late changes nothing. The judge replays the whole log again at the finish.
//   THE FREE RETURN  a leave is the engine's own `leave`: the first = AWAY (that round replays from its line), the second = LOCKED OUT. A START
//                 that finds a run still LIVE in its log (the page died before its leave reached the server) records the leave HERE, at the
//                 last moment the server heard — so every reopen costs the one return, and a second one ends the run. Never an undo: what
//                 the server holds is never taken back, and a round the server never heard is replayed from its line, as any leave is.
//   THE SCORE     the points (10 … 100 — engine.js#pointsOf; 100 only for the whole code, 15 layers): the day's board, THE RACE, the place.
//   THE TIE-BREAK `t` = the run's TOTAL ANSWER TIME from the replay (each good tap's time from its clock's start — the playback's end, then
//                 the last good tap: faster recall wins), `at` = the finish stamp.
//   IMPOSSIBLE    refused (never stored): a log that doesn't read · a time out of order · an event later than the server's own clock allows
//                 (its start stamp → now, + SLACK) · anything after the run has ended · two good taps closer than MIN_GAP (no thumb does it).
//   THE HOLD      a run answered faster than the best humans (BR_HOLD: an average under 170 ms a tap over 30+ taps) is HELD for /admin's
//                 review (api/daily.js#finishRun: its XP + streak paid, its points, place + card wait for the RELEASE) — never refused.
import { CONFIG, newRun, step, advance, judgedAt, scoreOf, layerOf, pointsOf, codeOf } from './engine.js';

export const DAILY_V = 1;
/** the log's bounds: the events (150 good taps + a few that did nothing + the returns), its characters, the longest a run can last, the server
 *  clock's slack (the phone's offset, the trip), the closest two good taps can be */
export const LOG = Object.freeze({ maxEvents: 900, maxChars: 12000, maxMs: 26 * 3600_000, slackMs: 15_000, minGapMs: 40 });   // (maxMs: the day + its slack — the free return may come back hours later; the SERVER's clock bounds every time anyway — the review)
/** THE HOLD: an average answer under `avgMs` a tap over at least `taps` good taps — faster than any honest run (the bots' human rhythm:
 *  0.26–0.68 s a tap; scripts/breach-sim.mjs) */
export const BR_HOLD = Object.freeze({ taps: 30, avgMs: 170 });
/** a run left unfinished this long after the server last heard from it is settled as it stands (the day's close settles the rest) */
export const ABANDON_MS = 2 * 3600_000;

const TOK = /^(?:s(\d{1,8})|k([0-9])\.(\d{1,8})|l(\d{1,8})|b(\d{1,8}))$/;
/** events → the log string */
export function packLog(events) {
  return (events || []).map(e => (e.t === 'start' ? `s${e.at}` : e.t === 'tap' ? `k${e.k}.${e.at}` : e.t === 'leave' ? `l${e.at}` : e.t === 'back' ? `b${e.at}` : '?')).join(',');
}
/** the log string → events, or null (a token that doesn't read) */
export function parseLog(str) {
  if (typeof str !== 'string' || str.length > LOG.maxChars) return null;
  if (str === '') return [];
  const out = [];
  for (const t of str.split(',')) {
    const m = TOK.exec(t);
    if (!m) return null;
    if (m[1] != null) out.push({ t: 'start', at: +m[1] });
    else if (m[2] != null) out.push({ t: 'tap', k: +m[2], at: +m[3] });
    else if (m[4] != null) out.push({ t: 'leave', at: +m[4] });
    else out.push({ t: 'back', at: +m[5] });
  }
  return out;
}
const over = s => s.phase === 'locked' || s.phase === 'granted';
const live = s => s.phase === 'line' || s.phase === 'play' || s.phase === 'input' || s.phase === 'clear';

/**
 * THE JUDGE: the day's seed + the events → { ok: true, state, ans (the total answer time, ms), good (good taps) } or { ok: false, why }.
 * `elapsed` = the server's own clock since its start stamp (now − startedAt): no event may be later than it + SLACK.
 */
export function judgeLog(seed, events, { elapsed = Infinity, cfg = CONFIG } = {}) {
  if (!Array.isArray(events)) return { ok: false, why: 'bad_log' };
  if (events.length > LOG.maxEvents) return { ok: false, why: 'too_long' };
  let s = newRun(seed, cfg), ans = 0, good = 0, prevTap = -Infinity, prevAt = 0, leaves = 0, backs = 0;
  for (let i = 0; i < events.length; i++) {
    const e = events[i], at = e && e.at;
    if (!e || !Number.isInteger(at) || at < 0 || at > LOG.maxMs) return { ok: false, why: 'bad_time' };
    if (at < prevAt) return { ok: false, why: 'out_of_order' };
    if (at > elapsed + LOG.slackMs) return { ok: false, why: 'ahead_of_clock' };
    if ((e.t === 'start') !== (i === 0)) return { ok: false, why: 'bad_start' };   // (the run's ONE start, first)
    if (over(s)) return { ok: false, why: 'after_end' };
    prevAt = at;
    if (e.t === 'tap') {
      if (!Number.isInteger(e.k) || e.k < 0 || e.k >= cfg.keys) return { ok: false, why: 'bad_key' };
      const j = judgedAt(s, at);
      if (j >= 0) {
        const pre = advance(advance(s, at), j), next = step(s, e);
        if (next.phase !== 'locked' || next.end !== 'wrong') {
          if (at - prevTap < LOG.minGapMs) return { ok: false, why: 'too_fast' };
          ans += Math.max(0, j - pre.last); good += 1; prevTap = at;
        }
        s = next;
      } else s = step(s, e);
      continue;
    }
    if (e.t === 'leave') { if (++leaves > cfg.returns + 1) return { ok: false, why: 'bad_leave' }; }
    else if (e.t === 'back') { if (++backs > leaves) return { ok: false, why: 'bad_back' }; }
    else if (e.t !== 'start') return { ok: false, why: 'bad_log' };
    s = step(s, e);
  }
  return { ok: true, state: s, ans, good };
}
/** the run as it ENDS when it is closed now: over = as it is · away = the second leave (LOCKED OUT) · never started = nothing played · live =
 *  told the time far ahead (the tap clock runs out: LOCKED OUT where it stood) */
export function finalOf(s) {
  if (over(s) || s.phase === 'idle') return s;
  // (the engine's leave() ignores a run that is AWAY — it is not live: an away run never back is its SECOND leave, LOCKED OUT where it stood)
  if (s.phase === 'away') return Object.freeze({ ...s, returns: s.returns + 1, phase: 'locked', end: 'left', endAt: s.t });
  return advance(s, s.t + 4 * s.cfg.tapMs + s.cfg.clearMs + s.cfg.lineMs + 60_000);
}
/** a finished run's numbers (never the taps on a screen — the code's length stays hidden: docs/breach.md "THE RULES") */
export function resultOf(s) {
  const f = finalOf(s), taps = scoreOf(f);
  return { taps, layer: layerOf(f), points: pointsOf(taps, f.cfg), end: f.phase === 'idle' ? 'none' : f.end, granted: f.phase === 'granted' };
}
/** is this run faster than the best humans? (THE HOLD) */
export const tooFast = ({ ans, good }) => good >= BR_HOLD.taps && ans < BR_HOLD.avgMs * good;

// ------------------------------------------------------------------------------------------------ THE RECORD's steps (the server's cartridge)
export const newRecord = startedAt => ({ st: Number(startedAt) || 0, ev: '', n: 0 });
const judgeRecord = (record, seed, elapsed = Infinity) => { const ev = parseLog((record && record.ev) || ''); return ev ? { ev, ...judgeLog(seed, ev, { elapsed }) } : { ok: false, why: 'bad_log' }; };
/**
 * START (`begin`, inside the server's transaction on the record) → the record to keep (the SAME object = nothing to write):
 * none → a new one · a run still LIVE in its log → its LEAVE recorded at the last moment the server heard (THE FREE RETURN — a second one = LOCKED
 * OUT, the run finished) · a run over in its log but not marked finished → marked (a repair) · anything else as it is.
 */
export function beginRecord(record, { seed, startedAt, now }) {
  if (!record) return newRecord(startedAt);
  if (record.e) return record;
  const j = judgeRecord(record, seed);
  if (!j.ok) return record;                                   // (never stored — a record only ever holds a log that passed)
  if (over(j.state)) return { ...record, e: now };
  if (!live(j.state)) return record;                           // (not started yet, or already AWAY: nothing to add)
  const ev = [...j.ev, { t: 'leave', at: j.state.t }], s = step(j.state, ev[ev.length - 1]);
  return { ...record, ev: packLog(ev), n: ev.length, at: now, ...(over(s) ? { e: now } : {}) };
}
/**
 * THE CHECKPOINT move (`act`) → { record (the same object = nothing written), resp } | { refused, status }. body = { add: the whole log so far,
 * fin?: 1 (the phone closes the run — its end screen) }
 */
export function checkpoint(record, body, { seed, startedAt, now }) {
  if (!record) return { refused: 'not_started', status: 409 };
  if (record.e) return { refused: 'done', status: 409 };
  // P4b — THE GO (the review: a phone that held the day's code before the server heard its start could play it OFFLINE, reopen and play again):
  // the run's START is the SERVER's — `go` on a record with no log writes `s<now − startedAt>` (its own clock) and only THEN hands the day's code
  // with the log; a run already started answers its code + log as they are (another device, a lost answer: the phone carries on from it)
  if (body && body.go) {
    if ((record.ev || '') !== '') return { record, resp: { n: record.n || 0, done: false, seed: seed >>> 0, ev: record.ev } };
    const ev = `s${Math.max(0, Math.round(Number(now) - Number(startedAt)))}`;
    return { record: { ...record, ev, n: 1, at: now }, resp: { n: 1, done: false, seed: seed >>> 0, ev } };
  }
  const add = body && body.add, fin = !!(body && body.fin);
  if (typeof add !== 'string' || add.length > LOG.maxChars) return { refused: 'bad_log', status: 422 };
  const had = record.ev || '';
  const extends_ = had === '' || add === had || (add.startsWith(had) && add[had.length] === ',');
  const older = add === '' || (had.startsWith(add) && had[add.length] === ',');
  if (!extends_ && !older) return { refused: 'out_of_step', status: 409 };
  const log = extends_ ? add : had;
  const ev = parseLog(log);
  if (!ev) return { refused: 'bad_log', status: 422 };
  const j = judgeLog(seed, ev, { elapsed: now - Number(startedAt) });
  if (!j.ok) return extends_ && log !== had ? { refused: j.why, status: 422 } : { refused: 'bad_log', status: 422 };
  const done = over(j.state) || fin;
  if (log === had && !done) return { record, resp: { n: ev.length, done: false } };
  const next = { ...record, ev: log, n: ev.length, at: now };
  // THE HOLD on EVERY stored log, never only at its end (the review: a superhuman run that simply stopped sending was settled 2 h later as it
  // stood, unheld) — the mark follows the run's average as it stands; START's leave + the settle keep it (`hm` — /admin's HELD LIST line)
  if (tooFast(j)) { next.hh = 1; next.hm = Math.round(j.ans / Math.max(1, j.good)); } else { delete next.hh; delete next.hm; }
  if (done) {
    next.e = now;
    const r = resultOf(j.state);
    return { record: next, resp: { n: ev.length, done: true, layer: r.layer, points: r.points, end: r.end } };
  }
  return { record: next, resp: { n: ev.length, done: false } };
}
/** THE SCORE of a finished record (the points — the phone's claim is never read) | null (not finished / a log no run makes) */
export function scoreRecord(record, seed) {
  if (!record || !record.e) return null;
  const j = judgeRecord(record, seed);
  return j.ok ? resultOf(j.state).points : null;
}
/** THE TIE-BREAK → { t: the total answer time (ms), at: the finish stamp } | null */
export function tieOf(record, seed) {
  if (!record || !(Number(record.e) > 0)) return null;
  const j = judgeRecord(record, seed);
  return j.ok ? { t: j.ans, at: Number(record.e) } : null;
}
/** the flags a finished run earns (the award engine keys them `breach-<flag>`): `crack` = the whole code (THE CARD "IT SEES YOU") */
export function flagsOf(record, seed) {
  if (!record || !record.e) return null;
  const j = judgeRecord(record, seed);
  return j.ok && resultOf(j.state).granted ? { crack: 1 } : null;
}
/** a judged FULL CRACK? (the file's gate — api/_lib/breach-files.js) */
export const crackedRecord = (record, seed) => !!flagsOf(record, seed);
/** the end view (TAP A TICKET — THE LOCKED SCREEN, P4b): { layer, points, end, at } — never the taps */
export function endViewOf(record, seed) {
  if (!record || !record.e) return null;
  const j = judgeRecord(record, seed);
  if (!j.ok) return null;
  const r = resultOf(j.state);
  return { v: DAILY_V, layer: r.layer, points: r.points, end: r.end, granted: r.granted, at: Number(record.e) };
}
/** a run nobody has touched for ABANDON_MS (settled as it stands) */
export const abandonedRecord = (record, now) => !!record && !record.e && now - (Number(record.at) || Number(record.st) || 0) > ABANDON_MS;
/** settle a run that can't come back: marked finished — it is SCORED where it stood (finalOf: a live run's tap clock runs out, an AWAY run
 *  never back = its second leave) */
export function abandonRecord(record, { now }) {
  if (!record || record.e) return record;
  return { ...record, e: now, at: now };
}
/** the phone's view at START (a resume): the log so far, finished or not, + the day's seed (the same code for everyone that day) ONCE the run has
 *  STARTED on the server (P4b — before it the code comes only with THE GO: `checkpoint { go }`) */
export function runViewOf(record, seed) {
  const done = !!(record && record.e), ev = (record && record.ev) || '';
  return { v: DAILY_V, ...(ev || done ? { seed: seed >>> 0 } : {}), ev, n: (record && record.n) || 0, done, ...(done ? { end: endViewOf(record, seed) } : {}) };
}
/** the day's code (the tests + the server's own checks) */
export const dayCode = seed => codeOf(seed >>> 0);
