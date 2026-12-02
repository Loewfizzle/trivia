// LIGHTS OUT — THE BOT BRAIN (P1 — docs/lightsout.md "THE LAB"). PURE: a state + a seat → one input byte. The lab's `?bots=N` workers,
// the sims and the tests all play through it. Not a rule: a bot only READS the engine's state and answers the byte a thumb would send
// (it still goes through the input log like any player's). Integers only, so a sim's run is the same in every engine.
import { FP, ARENA, BOXES, TROOPER, ALIEN } from './tuning.js';
import { DX, DY, DIRS, STOP, UP, DOWNED, STOP_BYTE, packInput, LOCK_BASE, LOCK_RELEASE } from './engine.js';

const AW = ARENA.w * FP, AH = ARENA.h * FP, TR = TROOPER.r * FP, STEP = 24 * FP;
const FLEE = 96 * FP, FLEE2 = FLEE * FP * 96, CX = AW >> 1, CY = AH >> 1;
const BXS = BOXES.map(([bx, by, bw, bh]) => [bx * FP - TR, by * FP - TR, (bx + bw) * FP + TR, (by + bh) * FP + TR]).flat();
const blocked = (x, y) => {
  if (x < TR || x > AW - TR || y < TR || y > AH - TR) return true;
  for (let b = 0; b < BXS.length; b += 4) if (x > BXS[b] && x < BXS[b + 2] && y > BXS[b + 1] && y < BXS[b + 3]) return true;
  return false;
};
const ROUND = Object.freeze([0, 2, -2, 4, -4]);
const toward = (dx, dy) => { let d = 0, top = dx * DX[0] + dy * DY[0]; for (let k = 1; k < DIRS; k++) { const v = dx * DX[k] + dy * DY[k]; if (v > top) { top = v; d = k; } } return d; };

/** a bot's own memory (the second half of a lock-on waits a tick) — one a seat */
export const botMemory = () => ({ half: 0 });

/**
 * botInput(S, seat, mem, skill) → the byte. skill −1 = gives up (walks into the aliens) · 0 = stands still (auto-fire only) · 1 = wanders on a fixed pattern · 2 = KITES: steps
 * to where the nearest alien is farthest, drifts back to the middle, walks to a downed teammate to revive them; now and then it locks
 * the nearest alien / lets go again (so the lock-on bytes are in every log).
 */
export function botInput(S, seat, mem, skill = 2) {
  if (seat >= S.n || S.tst[seat] !== UP) { mem.half = 0; return STOP_BYTE; }
  let half = 0;
  if (mem.half) { half = mem.half; mem.half = 0; }
  const x = S.tx[seat], y = S.ty[seat];
  let near = -1, nd = 0;
  for (let a = 0; a < ALIEN.max; a++) {
    if (!S.aon[a]) continue;
    const dx = S.ax[a] - x, dy = S.ay[a] - y, d2 = dx * dx + dy * dy;
    if (near < 0 || d2 < nd) { nd = d2; near = a; }
  }
  // (a lock-on now and then: the nearest alien at one beat, back to auto at another)
  if (!half && skill > 0) {
    const beat = (S.tick + seat * 37) % 160;
    if (beat === 0 && near >= 0) { half = 1 + Math.floor(near / LOCK_BASE); mem.half = 1 + (near % LOCK_BASE); }
    else if (beat === 90) { half = 1 + Math.floor(LOCK_RELEASE / LOCK_BASE); mem.half = 1 + (LOCK_RELEASE % LOCK_BASE); }
  }
  // skill −1 = GIVES UP (a measured session's time is up): walks at the nearest alien — the run ends soon. Dead against a box (the alien
  // pushing at its far side: the stand-off a kiting run can live in to THE CEILING) it takes the first of that direction, 45° and 90°
  // either side whose next step is free — always the same side first, so it walks round the corner.
  if (skill < 0) {
    if (near < 0) { const dx = CX - x, dy = CY - y; return packInput(dx * dx + dy * dy < (30 * FP) * (30 * FP) ? STOP : toward(dx, dy), 0); }
    const d = toward(S.ax[near] - x, S.ay[near] - y);
    for (let k = 0; k < 5; k++) { const c = (d + ROUND[k] + DIRS) % DIRS; if (!blocked(x + Math.trunc(STEP * DX[c] / 1024), y + Math.trunc(STEP * DY[c] / 1024))) return packInput(c, 0); }
    return packInput(d, 0);
  }
  if (skill === 0) return packInput(STOP, half);
  if (skill === 1) return packInput((Math.floor(S.tick / 12) * 5 + seat * 3) % 20, half);   // (16 … 19 = a pause)
  // a downed teammate, and nothing right on top of this bot → go and stand beside them
  if (near < 0 || nd > FLEE2) {
    for (let j = 0; j < S.n; j++) {
      if (j === seat || S.tst[j] !== DOWNED) continue;
      const dx = S.tx[j] - x, dy = S.ty[j] - y;
      if (dx * dx + dy * dy < (20 * FP) * (20 * FP)) return packInput(STOP, half);
      return packInput(toward(dx, dy), half);
    }
  }
  if (near < 0) { const dx = CX - x, dy = CY - y; return packInput(dx * dx + dy * dy < (30 * FP) * (30 * FP) ? STOP : toward(dx, dy), half); }
  // KITE: of the 16 steps (and standing), the one whose spot is farthest from its nearest alien — a soft pull to the middle
  let best = -1, top = -Infinity;
  for (let k = 0; k <= DIRS; k++) {
    const px = k < DIRS ? x + Math.trunc(STEP * DX[k] / 1024) : x, py = k < DIRS ? y + Math.trunc(STEP * DY[k] / 1024) : y;
    if (k < DIRS && blocked(px, py)) continue;
    let m = FLEE2 * 4;
    for (let a = 0; a < ALIEN.max; a++) {
      if (!S.aon[a]) continue;
      const dx = S.ax[a] - px, dy = S.ay[a] - py, d2 = dx * dx + dy * dy;
      if (d2 < m) m = d2;
    }
    const cx = CX - px, cy = CY - py, score = m - Math.floor((cx * cx + cy * cy) / 6);
    if (score > top) { top = score; best = k; }
  }
  return packInput(best < 0 || best === DIRS ? STOP : best, half);
}
