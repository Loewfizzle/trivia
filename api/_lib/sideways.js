// SIDEWAYS — THE SERVER HALF (P4A — docs/sideways.md "THE JUDGE"). NOT a function (the 8 stay 8) and PURE: it never imports fb.js (THE UNIT
// JOB INSTALLS NOTHING — tests/sideways-proof.test.mjs runs it in Node). It imports the SAME engine modules the phone runs
// (js/games/sideways/…): the judge's replay IS the phone's run. WIRED into /api/report (a SOLO run's proof node — FREEFALL F4A's way); THE
// MATCH is 4B (a stub: a room of two can not start SIDEWAYS yet). BEHIND THE SWITCH (SIDEWAYS_COUNTS — OFF until go-live: judged, never
// awarded).
import { judgeSolo } from '../../js/games/sideways/proof.js';

/**
 * THE SWITCH (the owner — COUNTING STAYS OFF UNTIL GO-LIVE; FREEFALL F4A's switch is the pattern): ONE server-side flag. OFF → /api/report
 * still JUDGES every cartridge run (the proof node replayed, the speed check, the holds' clock, THE THUMB) and answers what it WOULD award
 * (corners, XP, a best) — and WRITES NOTHING: no pstats, no profile, no board row, no streak day, no results/ record. (On the LOCAL EMULATORS a
 * test may flip it through the database switch `testSidewaysCounts` — api/report.js#sidewaysCounts; never honoured in production.)
 */
export const SIDEWAYS_COUNTS = false;

/** ONE player's PROOF NODE → the judge's answer for a SOLO run (the seed = seedOf(code, matchId, go): picked after the tap). Strict: never the host's mirror. */
export const verifyRun = ({ code, matchId, node } = {}) => judgeSolo({ code, matchId, node });

/** the result row a report reads: { c: corners, p: perfects, t: the out tick, w: the cause, d: metres, g: GEAR UPs, h?, cut? } · a refused run = no corners */
export const serverRow = v => (v && v.ok
  ? { c: v.corners, p: v.perfects, t: v.outTick, w: v.cause, d: v.distance, g: v.stage, ...(v.holds ? { h: v.holds } : {}), ...(v.cut ? { cut: 1 } : {}) }
  : { c: 0, p: 0, t: 0, w: '', bad: String((v && v.why) || 'refused').slice(0, 24) });

/**
 * THE SERVER'S OWN RESULT (PURE): a SOLO run as a match the report can read — built ONLY from the server's replay of the player's proof node
 * (never the room's game.results — the host wrote those; never a phone's claim). `sv` marks it. → { game, v }
 */
export function sidewaysSolo({ code, matchId, uid, node }) {
  const v = verifyRun({ code, matchId, node });
  return { game: { id: 'sideways', matchId, phase: 'final', mode: 'solo', sv: 1, participants: { [uid]: true }, settings: {}, results: { [uid]: serverRow(v) } }, v };
}
/** THE MATCH (4B — not built): a room of two can not start SIDEWAYS, so no match reaches here; refused by name if one ever does */
export const sidewaysMatch = () => ({ game: null, why: 'players' });
/** … its live runs: none (solo runs only) */
export const sidewaysLive = () => ({ uids: [], until: 0 });
/** … Call the Winner: none in 4A */
export const sidewaysCalls = () => ({});

/**
 * THE COPYCAT (FREEFALL FIX C's S2 — JAYWALK's + HIGH RISE's port; PURE, ready for 4B's MATCH, where every phone mirrors the others' nodes):
 * two runs on ONE road whose INPUT EVENTS are the same — `run` of them in a row at the same tick ±`tol` with the same side, or `share` of the
 * shorter log's events (at least `min`) — are a COPY; the later-arriving node is refused ('copy'). A solo run has no rival on its seed (every
 * run's road is its own: seedOf(code, matchId, its own GO)) — a copied log replays a different road and earns what it drives there.
 */
export const COPY = Object.freeze({ run: 40, tol: 2, min: 60, share: 0.9 });
/** two logs (tick * 4 + the input) → { row, shared, m } */
export function copyScore(A, B) {
  let row = 0, n = 0, j = 0, cur = 0;
  for (let i = 0; i < A.length; i++) {
    const ta = A[i] >> 2, ia = A[i] & 3;
    while (j < B.length && (B[j] >> 2) < ta - COPY.tol) j++;
    let hit = false;
    for (let k = j; k < B.length && (B[k] >> 2) <= ta + COPY.tol; k++) if ((B[k] & 3) === ia) { hit = true; break; }
    if (hit) { n++; cur++; if (cur > row) row = cur; } else cur = 0;
  }
  const m = Math.min(A.length, B.length);
  return { row, shared: m ? n / m : 0, m };
}
export const isCopy = s => s.row >= COPY.run || (s.m >= COPY.min && s.shared >= COPY.share);
