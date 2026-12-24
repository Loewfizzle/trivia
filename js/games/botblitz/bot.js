// BOT BLITZ — THE AUTOPILOT (docs/botblitz.md "THE AUTOPILOT"; the tests + the lab's ?auto=1): a CAREFUL bot — it takes the good gate, the gun first, shoots what
// is ahead, goes round what it can't shoot, steps out of a locked beam or ring, picks up strays. PURE: a run → where the centre should be (FP).
import { applyGate, reachOf, halfWidth, colsOf, hpOf, isTarget, nextRow, levelUp } from './engine.js';
import { GUN, HPU, GUNS, SPEED, COUNT_MAX, BLOB, ROGUES, SNATCHER, TRIPOD, WALL, POD, STRAY, SN, TR, SHIELD, MAG, ROCKETS, ARC, LANE_HALF } from './tuning.js';

/** what a gate leaves (a gun is worth more than doubling until the army is big enough to need the bots; a shut vault: the bill) */
function worth(run, g) {
  if (g.shut) return run.count * 2 / 3;
  if (g.op === GUN) return run.count * 2.6 + 12;
  let n = g.n;
  if (g.need && !g.done && g.fill * 2 > g.need) n = levelUp(g.op, n);
  return applyGate(run.count, g.op, n);
}
/** the better side of the pair ahead: −1 left · 1 right (a tie: the left) */
export function betterSide(run) {
  const R = nextRow(run);
  return R && worth(run, R.r) > worth(run, R.l) ? 1 : -1;
}
/** the damage a second the army makes now (HP) */
export const firepower = run => colsOf(run.count) * GUNS[run.gun].rate + (run.sp === ROCKETS ? 60 : 0) + (run.sp === ARC ? 30 + 11 * colsOf(run.count) : 0);

/** where the careful bot wants to stand */
export function wants(run) {
  const h = halfWidth(run.count), R = reachOf(run.count), row = nextRow(run), fire = firepower(run), side = betterSide(run), N = 17;
  const tGate = row ? (row.y - run.y) / SPEED / 60 : 9, shield = run.sp === SHIELD;
  // (a wall on the better side: can it be shot down in time?)
  let best = 0, top = -1e9;
  for (let j = 0; j < N; j++) {
    const x = -R + 2 * R * j / (N - 1);
    let s = -Math.abs(x - run.cx) / 4000;
    if (row) {
      const sd = x > 0 ? 1 : -1, g = sd > 0 ? row.r : row.l, o = sd > 0 ? row.l : row.r, a = worth(run, g), b = worth(run, o), swing = (a - b) / Math.max(4, run.count);
      s += Math.max(-4, Math.min(4, swing)) * (tGate < 0.9 ? 3 : tGate < 2 ? 1 : 0.35) + (Math.abs(x) < 260 && tGate < 1 ? -0.5 : 0);
    }
    for (const T of run.things) {
      const f = T.y - run.y, dx = Math.abs(T.x - x), t = f / SPEED / 60, over = Math.max(0, Math.min(x + h, T.x + T.w) - Math.max(x - h, T.x - T.w)) / (2 * Math.max(1, Math.min(h, T.w)));
      if (T.st >= 9 || f < -2500) continue;
      if (T.k === BLOB || T.k === ROGUES) {
        if (f > 20000 || shield) continue;
        const left = Math.max(0, hpOf(T) - fire * Math.max(0, Math.min(t, 2.2)) * over), hit = Math.max(0, Math.min(x + h, T.x + T.w) - Math.max(x - h, T.x - T.w)) / (2 * T.w);
        s -= Math.min(4, left * hit / Math.max(3, run.count) * 5) * (f < 12000 ? 1.5 : 0.7);
        if (left < run.count * 0.1) s += 0.3 * over;
      } else if (T.k === SNATCHER && T.st) {
        const inBeam = Math.max(0, Math.min(x + h, T.ax + SN.beam) - Math.max(x - h, T.ax - SN.beam)) / (2 * h);
        if (T.st === 1) s += dx < T.w + h ? 0.9 : 0; else s -= shield ? 0 : 6 * inBeam;
      } else if (T.k === TRIPOD && T.st) {
        const inRing = Math.max(0, Math.min(x + h, T.ax + TR.ring) - Math.max(x - h, T.ax - TR.ring)) / (2 * h);
        if (T.st === 1) s += dx < T.w + h ? 0.8 : 0; else if (T.st === 2) s -= shield ? 0 : 6 * inRing;
      } else if (T.k === WALL) { const same = (T.x > 0) === (x > 0); if (f > 0 && same) s += isTarget(T) && hpOf(T) < fire * (t + 0.2) * 0.8 ? 4 : -4; }
      else if (T.k === POD) { if (f > 0 && f < 17000) s += dx < T.w + h * 0.4 ? 1.1 : 0; }
      else if (T.k === STRAY) { if (f > -500 && f < 9000 && run.sp !== MAG) s += Math.abs(T.x) - 740 < Math.abs(x) + h && (T.x > 0) === (x > 0) ? Math.min(1.2, 12 * T.v / Math.max(10, run.count)) : 0; }
    }
    if (s > top) { top = s; best = x; }
  }
  return best;
}
/** the ask's next place: `rate` FP a tick from `from` · `worst` = it always takes the worse gate and looks at nothing else */
export function autopilot(run, { rate = 60, away = 2100, worst = false, from = run.x } = {}) {
  const to = worst ? -betterSide(run) * Math.min(away, Math.max(300, reachOf(run.count))) : Math.round(wants(run)), d = to - from;
  return from + (d > rate ? rate : d < -rate ? -rate : d);
}
