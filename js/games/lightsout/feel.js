// LIGHTS OUT — THE FEEL (P2, NET FEEL — docs/lightsout.md "THE FEEL RULE"). VIEW-ONLY math, PURE (no DOM, no clock, no database): what
// the picture adds on top of the world so that a thumb is answered at once and a correction is never a jump. NOTHING here is read by the
// rules: it never writes a state, the hash or the log (tests/lightsout-feel.test.mjs hashes the world before + after).
//   · THE INSTANT OWN TROOPER (ownAhead): the picture's own trooper = the world's + this player's own PENDING inputs (sampled, not yet
//     played: the input delay) re-applied on a scratch copy with the engine's own move (engine.js#moveTrooper — no rule forked) + the
//     thumb's direction NOW for the part of the tick that is on. A trooper's walk depends only on its own inputs and the boxes, so the
//     world arrives exactly there `delay` ticks later — unless something stopped it (downed, marked idle): then the picture eases back.
//   · THE EASE (createEase / createOwn): when the truth moves under something that is drawn (a rollback's correction, a blocked own
//     trooper), the drawn spot keeps its place and eases to the truth in at most FEEL.easeMs; a gap over FEEL.snapPt snaps.
// Floats are fine here (a view); every array is made once — a frame makes no garbage (HIGH RISE's LAG RULES).
import { moveTrooper, packInput, STOP } from './engine.js';
import { FP, TROOPER, FEEL } from './tuning.js';

const sx = new Int32Array(1), sy = new Int32Array(1);   // THE SCRATCH COPY: one trooper's place — never the world's arrays
/**
 * THE INSTANT OWN TROOPER → out[0], out[1] (sub-units; floats). `W` = the world that is drawn (read only) · `me` = the seat · `mine` =
 * this phone's own input bytes by tick · `to` = the first tick not sampled yet · `move` = the thumb's direction now (0 … 15, STOP; −1 = none to read) ·
 * `phase` = how much of the clock's current tick has passed (0 … 1).
 */
export function ownAhead(W, me, mine, to, move, phase, out) {
  const f = phase > 1 ? 1 : phase > 0 ? phase : 0, last = move < 0 && to > W.tick ? to - 1 : to;
  sx[0] = W.tx[me]; sy[0] = W.ty[me];
  for (let t = W.tick; t < last; t++) moveTrooper(sx, sy, 0, mine[t], W, me);
  const x = sx[0], y = sy[0];
  out[0] = x; out[1] = y;
  // (the part of a tick that is on: the thumb's direction now — or, with no thumb to read (`move` < 0: a bot brain), the last sampled tick blended in)
  if (last < to) moveTrooper(sx, sy, 0, mine[last], W, me); else if (move >= 0 && move !== STOP) moveTrooper(sx, sy, 0, packInput(move), W, me); else return out;
  out[0] = x + (sx[0] - x) * f; out[1] = y + (sy[0] - y) * f;
  return out;
}

const SNAP = FEEL.snapPt * FP, SNAP2 = SNAP * SNAP;
/**
 * createEase(n) → n drawn offsets (sub-units): push(i, dx, dy, now) = the truth just moved by (−dx, −dy) under thing i — keep the picture
 * where it was · tick(prev, now) once a frame = every offset runs out, gone at its own end time · ox / oy = what to add when drawing.
 * eased / snapped = how many corrections were drawn each way.
 */
export function createEase(n) {
  const ox = new Float64Array(n), oy = new Float64Array(n), end = new Float64Array(n);
  const E = {
    ox, oy, eased: 0, snapped: 0,
    push(i, dx, dy, now) {
      if (dx === 0 && dy === 0) return;
      const x = ox[i] + dx, y = oy[i] + dy;
      if (x * x + y * y > SNAP2) { ox[i] = 0; oy[i] = 0; E.snapped++; return; }
      ox[i] = x; oy[i] = y; end[i] = now + FEEL.easeMs; E.eased++;
    },
    tick(prev, now) {
      for (let i = 0; i < n; i++) {
        if (ox[i] === 0 && oy[i] === 0) continue;
        const left = end[i] - prev, dt = now - prev;
        if (left <= dt || left <= 0) { ox[i] = 0; oy[i] = 0; } else { const k = 1 - dt / left; ox[i] *= k; oy[i] *= k; }
      }
    },
    drop(i) { ox[i] = 0; oy[i] = 0; },
  };
  return E;
}

const SPEED = TROOPER.speed * FP / 1000;   // sub-units a millisecond
/**
 * createOwn() → THE DRAWN OWN TROOPER: aim(x, y, now) hands it this frame's target (ownAhead's, or the world's own trooper when nothing
 * is predicted) → x / y = where to draw. A target that moves further in one frame than a walk could take it is a CORRECTION (the world
 * stopped the trooper; a mid-tick turn of the thumb): the drawn spot stays and eases over (≤ FEEL.easeMs; a big gap snaps).
 */
export function createOwn() {
  const e = createEase(1);
  let on = false, lx = 0, ly = 0, lt = 0;
  const O = {
    x: 0, y: 0, ease: e, fixes: 0,
    aim(x, y, now) {
      if (on) {
        // (a walk covers SPEED × dt; more than that in one frame = the target JUMPED: the drawn spot takes one frame's walk of it — so it
        //  still answers in this very frame — and eases over the rest)
        const dt = now - lt > 0 ? now - lt : 0, jx = x - lx, jy = y - ly, walk = SPEED * dt, legit = walk * 1.5 + FP / 2, j2 = jx * jx + jy * jy;
        e.tick(lt, now);
        if (j2 > legit * legit) { const rest = 1 - walk / Math.sqrt(j2); e.push(0, -jx * rest, -jy * rest, now); O.fixes++; }
      }
      on = true; lx = x; ly = y; lt = now;
      O.x = x + e.ox[0]; O.y = y + e.oy[0];
    },
    reset() { on = false; e.drop(0); },
  };
  return O;
}
