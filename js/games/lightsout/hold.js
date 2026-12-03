// LIGHTS OUT — THE HOLD + THE COPYCAT (P4 — docs/lightsout.md "THE BOARD"). PURE (the SERVER's, as js/games/highrise/hold.js + copycat.js
// are HIGH RISE's): it reads a replayed run's numbers + its input log, and says which seats really PLAYED, which seat only COPIES
// another, and whether the run is TOO PERFECT to go on THE BOARD unseen. Nothing here is a rule of the game: the engine never imports it.
//   A SEAT IS NOT A PLAY: a seat that never moved (or was set aside most of the run) is not a player.
//   THE COPYCAT: in a lockstep room every phone sees every other seat's bytes — a second account can sit beside a real player and send
//     the same bytes a tick or two later. Two seats whose moves agree almost always = ONE player; the LATER one is the copy.
//   THE HOLD: a run past THE FAR LINE, an overlord beaten with nobody ever hurt, or a thumb that turns like a machine — the run is paid,
//     its board row waits for the owner (as FREEFALL's / HIGH RISE's / JAYWALK's held runs do). CALIBRATED ON THE SIM's BOTS ONLY (P4):
//     the owner's own runs set the real lines before the go-live — the lab's end card prints these numbers for every run.
import { TICK_HZ } from './tuning.js';
import { moveOf, MOVES, MAGS, MDIRS } from './engine.js';

/** THE HOLD's lines · THE COPYCAT's lines · what "played" means */
export const HOLD = Object.freeze({
  wave: 26,          // THE FAR LINE: 2,000 sim runs of sharp bots top out at wave 20 (scripts/lightsout-sim.mjs)
  turns: 9,          // a seat whose stick changes direction more than this many times a SECOND, a whole run long, is a program (the sim's own bots: 4 – 7.5)
  turn: 4,           // P7 — A TURN = the walk's direction moved by 4 or more of the 64 (a sixteenth of a circle: one step of the old stick) from where it last settled:
                     // an analog thumb wanders a step or two every tick — that is a hand, not a turn
  minTicks: 1200,    // … judged only on a minute or more of play
});
export const COPY = Object.freeze({ same: 92, minMoves: 400, lags: 4 });      // the same move on ≥ 92 % of the ticks one of them moves (≥ 20 s of moving), the copy up to 3 ticks behind
export const PLAYED = Object.freeze({ moves: 5, here: 50 });                   // it moved on ≥ 5 % of its ticks and was there (not set aside) ≥ 50 % of the run

const GONE = MOVES + 1;   // (set aside / no byte)
/** a seat's MOVE CODE at every tick, as the engine reads it (0 … 191 · MOVES = it stands · GONE) — a KEEP byte = the move of the tick before */
function movesOf(byteAt, seat, upTo) {
  const out = new Uint8Array(upTo);
  let prev = MOVES;
  for (let t = 0; t < upTo; t++) { const b = byteAt(seat, t); if (b >= 255) { out[t] = GONE; prev = MOVES; } else { prev = moveOf(b, prev); out[t] = prev; } }
  return out;
}
/**
 * a seat's inputs → { ticks (it had a byte), moves (it walked), turns (its direction changed — HOLD.turn), perSec (turns a second while there) }
 *   byteAt(seat, tick) = the log's byte (255 = none: set aside) — lockstep.js#byteAt
 */
export function inputStats(byteAt, seat, upTo) {
  const mv = movesOf(byteAt, seat, upTo);
  let ticks = 0, moves = 0, turns = 0, last = -1;
  for (let t = 0; t < upTo; t++) {
    const m = mv[t];
    if (m === GONE) continue;
    ticks++;
    if (m < MOVES) {
      const d = (m / MAGS) | 0;
      moves++;
      if (last < 0) last = d;
      else { let off = d - last; if (off < 0) off = -off; if (off > MDIRS / 2) off = MDIRS - off; if (off >= HOLD.turn) { turns++; last = d; } }
    }
  }
  return { ticks, moves, turns, perSec: ticks ? Math.round(turns * TICK_HZ * 100 / ticks) / 100 : 0 };
}
/** how alike two seats' moves are → { same (% of the ticks where either walks and both do the same, at the best lag), lag (b behind a: > 0; a behind b: < 0), moves } */
export function copyScore(byteAt, a, b, upTo) {
  let best = { same: 0, lag: 0, moves: 0 };
  const A = movesOf(byteAt, a, upTo), B = movesOf(byteAt, b, upTo);
  for (let lag = -(COPY.lags - 1); lag < COPY.lags; lag++) {
    let both = 0, any = 0;
    for (let t = Math.max(0, -lag); t < upTo - Math.max(0, lag); t++) {
      const ma = A[t], mb = B[t + lag];
      if (ma >= MOVES && mb >= MOVES) continue;
      any++; if (ma === mb) both++;
    }
    const same = any ? Math.floor(both * 100 / any) : 0;
    if (same > best.same || (same === best.same && Math.abs(lag) < Math.abs(best.lag))) best = { same, lag, moves: any };
  }
  return best;
}
export const isCopy = s => s.moves >= COPY.minMoves && s.same >= COPY.same;
/** the seats that only copy another → a Set (of a pair, the one BEHIND; dead level → the higher seat) */
export function copySeats(byteAt, seats, upTo) {
  const out = new Set();
  for (let a = 0; a < seats; a++) for (let b = a + 1; b < seats; b++) { const s = copyScore(byteAt, a, b, upTo); if (isCopy(s)) out.add(s.lag < 0 ? a : b); }
  return out;
}
/** did this seat really play? (`stats` = inputStats; `ticks` = the run's length) */
export const seatPlayed = (stats, ticks) => ticks > 0 && stats.moves * 100 >= stats.ticks * PLAYED.moves && stats.ticks * 100 >= ticks * PLAYED.here;
/**
 * THE HOLD → null (fine) | { why: 'far' | 'untouched' | 'machine', seat? }
 *   run = { wave, won, tick, hurt: [health lost a seat], stats: [inputStats a seat], real: [the seats that played] }
 */
export function tooPerfect(run) {
  if (run.wave >= HOLD.wave) return { why: 'far' };
  if (run.won && run.real.length && run.real.every(s => run.hurt[s] === 0)) return { why: 'untouched' };
  for (const s of run.real) if (run.stats[s].ticks >= HOLD.minTicks && run.stats[s].perSec > HOLD.turns) return { why: 'machine', seat: s };
  return null;
}
export const holdWhy = h => (!h ? '' : h.why === 'far' ? `past wave ${HOLD.wave}` : h.why === 'untouched' ? 'the overlord beaten, nobody ever hurt' : `a thumb that turns ${HOLD.turns}+ times a second`);
