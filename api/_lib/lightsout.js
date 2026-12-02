// LIGHTS OUT — THE SERVER HALF (P1, THE NETWORK SPIKE — docs/lightsout.md "THE REPLAY"). NOT a function (the 8 stay 8) and PURE: it never
// imports fb.js (THE UNIT JOB INSTALLS NOTHING — tests/lightsout-server.test.mjs runs it in Node). It imports THE SAME lockstep + engine
// the phones run (js/games/lightsout/…): the server's replay IS the phones' run. WIRED into the EXISTING /api/report ({ lo: match } —
// api/report.js#lightsoutReplay reads the tree and hands it here). A run counts ONLY from this replay: the wave reached is the server's
// own; a phone's `e` (its claimed end) and `h` (its hashes) are only compared with it.
import { replayTree, rosterOf } from '../../js/games/lightsout/replay.js';
import { MATCH_RE } from '../../js/games/lightsout/net.js';

/** THE SWITCH (HIGH RISE's + FREEFALL's pattern): OFF — P1 judges and shows the answer in the lab only. Nothing reaches THE BOARD, no XP,
 *  no profile write, no results/ record: /api/report's `lo` branch writes NOTHING. (P8 = the go-live.) */
export const LIGHTSOUT_COUNTS = false;
/** a match id as the rules take it */
export const loMatchId = m => (typeof m === 'string' && MATCH_RE.test(m) ? m : '');

/**
 * loVerdict({ tree, uid, clock }) → { ok: true, lo: 1, wave, tick, over, cause, kills, hash, seats, idle, wakes, chunks, ends, same,
 *                                     hashes: { n, bad, first }, ms, counts: false } | { ok: false, code }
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
  return { ...v, lo: 1, ms: Math.round((clock() - at) * 10) / 10, counts: LIGHTSOUT_COUNTS };
}
