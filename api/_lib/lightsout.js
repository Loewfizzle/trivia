// LIGHTS OUT — THE SERVER HALF (P1, THE NETWORK SPIKE — docs/lightsout.md "THE REPLAY"). NOT a function (the 8 stay 8) and PURE: it never
// imports fb.js (THE UNIT JOB INSTALLS NOTHING — tests/lightsout-server.test.mjs runs it in Node). It imports THE SAME lockstep + engine
// the phones run (js/games/lightsout/…): the server's replay IS the phones' run. WIRED into the EXISTING /api/report ({ lo: match } —
// api/report.js#lightsoutReplay reads the tree and hands it here). A run counts ONLY from this replay: the wave reached is the server's
// own; a phone's `e` (its claimed end) and `h` (its hashes) are only compared with it.
import { replayTree, rosterOf } from '../../js/games/lightsout/replay.js';
import { MATCH_RE } from '../../js/games/lightsout/net.js';
import { inputStats, copySeats, seatPlayed, tooPerfect, holdWhy } from '../../js/games/lightsout/hold.js';

/** THE SWITCH (HIGH RISE's + FREEFALL's pattern): OFF — P1 judges and shows the answer in the lab only. Nothing reaches THE BOARD, no XP,
 *  no profile write, no results/ record: /api/report's `lo` branch writes NOTHING. (P9 = the go-live.) */
export const LIGHTSOUT_COUNTS = false;
/** THE BOARDS (P4 — named here, REGISTERED at the go-live: js/core/boards.js takes only games in config.js#GAMES): the wave reached, solo · team */
export const LO_BOARDS = Object.freeze({ solo: 'lightsout-solo', team: 'lightsout-team' });
/**
 * loJudge(v) — the replay's own result → THE RUN AS THE BOARD WOULD TAKE IT (pure; P4, docs/lightsout.md "THE BOARD"):
 *   { board ('' = none), why (when none: 'lab' · 'unfinished' · 'nobody_played' · 'not_a_team'), value (the wave reached), players: [the seats that
 *     really played], seats: [{ played, copy, turns (a second), moves, ticks }], held: null | { why, seat?, text }, would: null | { board, value, t, won, held, who } }
 *   A SEAT IS NOT A PLAY (a seat that never moved / was set aside most of the run) · THE COPYCAT (a seat that sends another's bytes a tick or
 *   two later) · THE HOLD (too perfect: paid, its row waits for the owner). TEAM SCORE = the wave reached; no individual ranking.
 *   SOLO → the solo board · two or more REAL players → the team board · a room where ONE seat really played → neither (its aliens were
 *   sized for more, a second gun fired beside it) · THE LAB's switches / a log that stops before the run does → never.
 */
export function loJudge(v) {
  const ticks = v.tick, stats = [], players = [];
  for (let s = 0; s < v.seats; s++) stats.push(inputStats(v.byteAt, s, ticks));
  const copies = v.seats > 1 ? copySeats(v.byteAt, v.seats, ticks) : new Set();
  const seats = stats.map((st, s) => ({ played: seatPlayed(st, ticks), copy: copies.has(s), turns: st.perSec, moves: st.moves, ticks: st.ticks }));
  for (let s = 0; s < v.seats; s++) if (seats[s].played && !seats[s].copy) players.push(s);
  const hold = tooPerfect({ wave: v.wave, won: v.won, tick: ticks, hurt: v.troopers.map(t => t.hurt), stats, real: players });
  let board = '', why = '';
  if (v.lab) why = 'lab'; else if (!v.over) why = 'unfinished'; else if (!players.length) why = 'nobody_played';
  else if (v.seats === 1) board = LO_BOARDS.solo; else if (players.length >= 2) board = LO_BOARDS.team; else why = 'not_a_team';
  return { board, why, value: board ? v.wave : 0, players, seats, held: hold ? { ...hold, text: holdWhy(hold) } : null,
    would: board ? { board, value: v.wave, t: ticks, won: v.won, held: !!hold, who: players } : null };
}
/** a match id as the rules take it */
export const loMatchId = m => (typeof m === 'string' && MATCH_RE.test(m) ? m : '');

/**
 * loVerdict({ tree, uid, clock }) → { ok: true, lo: 1, wave, tick, over, cause, kills, hash, seats, idle, wakes, chunks, ends, same,
 *                                     hashes: { n, bad, first }, won, wonAt, lab, awards, troopers, ms, counts: false, run (loJudge) } | { ok: false, code }
 *   tree = lo/{match} as the database holds it · uid = who asks (a seat of that match, or its host — nobody else is answered)
 *   wave / tick / hash = THE SERVER'S OWN replay · same = every phone's own end (`e`) is exactly the replay's · ms = what the replay took
 *   `clock` = a stopwatch (ms) for `ms` only (the caller's: this file reads no clock of its own)
 * REFUSED (`code`): 'no_match' (nothing there) · 'not_in_match' (the asker has no seat and is not the host) · 'not_started' (no stamp) ·
 * 'bad_log' (no roster / no seed — the replay's own `why` rides along). NOTHING THROWS.
 */
export function loVerdict({ tree, uid, clock = () => 0 } = {}) {
  if (!tree || typeof tree !== 'object') return { ok: false, code: 'no_match' };
  const roster = rosterOf(tree.seat), host = tree.meta && tree.meta.host;
  if (typeof uid !== 'string' || !uid || (!roster.includes(uid) && host !== uid)) return { ok: false, code: 'not_in_match' };
  if (typeof tree.t0 !== 'number') return { ok: false, code: 'not_started' };
  const at = clock();
  let v;
  try { v = replayTree(tree); } catch { v = { ok: false, why: 'threw' }; }
  if (!v.ok) return { ok: false, code: 'bad_log', why: String(v.why || '') };
  // (P4: the judged run rides along — `run.would` = the board row this run WOULD write. The switch is OFF: /api/report writes nothing.)
  const { byteAt, ...out } = v;
  let run = null;
  try { run = loJudge(v); } catch { run = null; }
  void byteAt;
  return { ...out, lo: 1, ms: Math.round((clock() - at) * 10) / 10, counts: LIGHTSOUT_COUNTS, run };
}
