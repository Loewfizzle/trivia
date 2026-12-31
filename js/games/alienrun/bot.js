// THE ALIEN RUNNER — THE BOTS (docs/alienrun.md "THE PROOF"): they play with swipes only, by the rows of the track.
//   THE PERFECT ONE makes every move at the first moment it is safe · `late` = the same moves that many ticks later (18 = 0.3 s), every one of them
//   `safe` = an open lane whenever there is one · `bold` = every big cell + every cow (R2: what the risk is worth)
//   `mug` = touches the mugger + runs after him · `cow` = bounces on every cow
import { HZ, STAGES, MOON, FLIGHT, JUMP, BOUNCE, SHIP, DUCK_T, DEEP, J, D, X, B, KINDS, KIND, MUGGER, MUG } from './tuning.js';
import { rngOf } from './course.js';
import { arcAt, shipAt, swipe, RUN, DUCKING, BOUNCING, airborne } from './engine.js';

export function createBot({ seed = 'bot', late = 0, mug = false, cow = false, lazy = false, safe = false, bold = false } = {}) {
  const rng = rngOf(`bot/${seed}`), queue = []; let row = null, lane = 1, moved = false, trip = -1, i = 0, last = -999;
  /** what the bots tell: the forced moves (their ticks + their stage) */
  const moves = [];
  const say = (run, k) => queue.push([run.t + late, k]);
  const note = run => { if (run.t - last > 3) { moves.push([run.t, run.stage]); last = run.t; } };
  const rule = ch => (ch === '.' ? 0 : KINDS[KIND[ch]].rule);
  function choose(run, r) {
    let best = lane, score = 1e9;
    for (let l = 0; l < 3; l++) {
      const ch = r.l[l], q = rule(ch); let s = Math.abs(l - lane) * 10 + rng.int(6);
      if (q === X) { if (mug && ch === 'M' && run.cells >= MUG.min) s -= 100; else continue; }
      if (q === B) { if (!cow && !bold) continue; s -= 60; }
      if (q === J || q === D) s += safe ? 1000 : lazy ? 8 : 2;
      if (bold && r.big === l) s -= 500;
      if (mug && run.mug && r.m === l) s -= 60;
      if (s < score) { score = s; best = l; }
    }
    return best;
  }
  return {
    moves,
    act(run) {
      const R = run.course.rows;
      if (run.trip !== trip) { trip = run.trip; i = 0; row = null; }
      while (i < R.length && R[i].end + 260 * HZ < run.d) { i++; row = null; }
      if (i < R.length) {
        const r = R[i];
        if (row !== r) {   // (the row before is behind him: the lane for this one)
          if (r.d - run.d < 4 * run.v * HZ || run.t < 2) { row = r; moved = false; const to = choose(run, r); if (to !== lane) { for (let k = Math.abs(to - lane); k > 0; k--) say(run, to < lane ? 'l' : 'r'); lane = to; note(run); } }
        }
        if (row && !moved && r.l[lane] !== '.' && rule(r.l[lane]) !== X) {
          const K = KINDS[KIND[r.l[lane]]], v = run.v || 1, k = 100 + (K.k || 0), ta = (r.d - run.d - DEEP * 6000 / k) / v, tb = (r.d - run.d + (K.len + DEEP) * 6000 / k) / v, fly = run.stage === FLIGHT;
          let go = false;
          if (K.rule === B) { const A = JUMP.earth; let e = A.t; while (arcAt(A, e) * 2 < K.h1) e--; go = ta <= e - 3 - late; if (go && ta < 3) go = true; }
          else {
            // the last tick of the move that still holds, from now on: the whole prop must be behind him by then
            let e;
            if (fly) { e = SHIP.t; const g = K.rule === J ? SHIP.climb : SHIP.dive, ok = y => (K.rule === J ? SHIP.y - SHIP.half + y >= K.h1 : SHIP.y + SHIP.half + y <= K.h0); while (e > 0 && !ok(shipAt(g, 0, e))) e--; }
            else if (K.rule === J) { const A = run.stage === MOON ? JUMP.moon : JUMP.earth; e = A.t - 1; while (arcAt(A, e) < K.h1) e--; }
            else e = DUCK_T - 1;
            go = tb <= e - 1;
          }
          if (go && (run.st === RUN || run.st === DUCKING || (fly && run.st !== RUN && run.at > SHIP.t - 4) || (airborne(run) && run.st !== BOUNCING && false))) { say(run, K.rule === D ? 'd' : 'u'); moved = true; note(run); }
        }
      }
      while (queue.length && queue[0][0] <= run.t) swipe(run, queue.shift()[1]);
    },
  };
}
void STAGES; void BOUNCE; void MUGGER;
