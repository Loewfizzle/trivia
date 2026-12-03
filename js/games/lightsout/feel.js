// LIGHTS OUT — THE FEEL (P2, NET FEEL · P7, FEEL — docs/lightsout.md "THE FEEL RULE"). VIEW-ONLY math, PURE (no DOM, no clock, no database):
// what the picture adds on top of the world so that a thumb is answered at once and a correction is never a jump. NOTHING here is read by
// the rules: it never writes a state, the hash or the log (tests/lightsout-feel.test.mjs hashes the world before + after).
//   · THE THUMB'S INTEGRAL (P7 — createThumb · ownNow): "your trooper goes exactly where your thumb says, the moment you move it". The
//     thumb's vector (a direction × how far it is dragged, 0 … 1) is ADDED UP frame by frame into what it WALKED since the last sampled
//     tick. A tick's byte = that walk, said as one of 64 directions × 3 speeds; what the byte could not say is CARRIED to the next tick
//     (so the direction averages out EXACT — finer than the 64 — and a thumb lifted mid-tick leaves a part step, not a full one). The
//     drawn own trooper = the world's + the pending bytes + that carry: the thumb's whole walk up to THIS frame. It starts in the frame
//     the thumb moves, STOPS DEAD in the frame it lifts, never slides back: the world arrives there by itself.
//   · THE INSTANT OWN TROOPER, P2's way (ownAhead — the lab's `?accel=eased` / `?dirs=16`, the A/B): the pending bytes + the thumb's
//     direction NOW for the part of the tick that is on; a mid-tick stop / turn is a small jump that eases.
//   · THE EASE (createEase / createOwn): when the truth moves under something that is drawn (a rollback's correction, a blocked own
//     trooper), the drawn spot keeps its place and eases to the truth in at most FEEL.easeMs; a gap over FEEL.snapPt snaps.
// Floats are fine here (a view); every array is made once — a frame makes no garbage (HIGH RISE's LAG RULES).
import { moveTrooper, slideTrooper, packHalf, STOP_BYTE, MOVES, MAGS, MDIRS, MVX, MVY } from './engine.js';
import { FP, TROOPER, FEEL, TICK_MS } from './tuning.js';

const sx = new Int32Array(1), sy = new Int32Array(1);   // THE SCRATCH COPY: one trooper's place — never the world's arrays
const QX = Int32Array.from(MVX), QY = Int32Array.from(MVY), TURN = MDIRS / 6.283185307179586;
/** the walk of every sampled tick the world has not run yet → the scratch copy (the engine's own move: no rule forked) */
function pending(W, me, mine, to) {
  let prev = W.tmv[me];
  sx[0] = W.tx[me]; sy[0] = W.ty[me];
  for (let t = W.tick; t < to; t++) prev = moveTrooper(sx, sy, 0, mine[t], W, me, prev);
  return prev;
}
/**
 * THE INSTANT OWN TROOPER, P2's way → out[0], out[1] (sub-units; floats). `W` = the world that is drawn (read only) · `me` = the seat ·
 * `mine` = this phone's own input bytes by tick · `to` = the first tick not sampled yet · `now` = the thumb's move byte now (−1 = none to
 * read) · `phase` = how much of the clock's current tick has passed (0 … 1).
 */
export function ownAhead(W, me, mine, to, now, phase, out) {
  const f = phase > 1 ? 1 : phase > 0 ? phase : 0, last = now < 0 && to > W.tick ? to - 1 : to;
  const prev = pending(W, me, mine, last);
  const x = sx[0], y = sy[0];
  out[0] = x; out[1] = y;
  // (the part of a tick that is on: the thumb's direction now — or, with no thumb to read (`now` < 0: a bot brain), the last sampled tick blended in)
  if (last < to) moveTrooper(sx, sy, 0, mine[last], W, me, prev); else if (now >= 0 && now < MOVES) moveTrooper(sx, sy, 0, now, W, me, prev); else return out;
  out[0] = x + (sx[0] - x) * f; out[1] = y + (sy[0] - y) * f;
  return out;
}
/**
 * P7 — THE DRAWN OWN TROOPER = the thumb's WHOLE WALK up to this frame → out[0], out[1] (sub-units): the world's own trooper + every
 * sampled tick it has not run yet + what the thumb has walked since (`thumb.ax` / `ay` — createThumb), through the same boxes.
 */
export function ownNow(W, me, mine, to, thumb, out) {
  pending(W, me, mine, to);
  if (thumb.ax !== 0 || thumb.ay !== 0) slideTrooper(sx, sy, 0, thumb.ax, thumb.ay, W);
  out[0] = sx[0]; out[1] = sy[0];
  return out;
}

/**
 * P7 — THE THUMB'S INTEGRAL. One per player:
 *   set(x, y, now, spd)   the thumb's vector from NOW on (a direction × 0 … 1; 0, 0 = lifted) — what it walked until now is counted first
 *   feed(now, spd)        once a frame: the walk since the last call is added (`spd` = the trooper's speed, sub-units a tick — engine.js#speedOf)
 *   take(now, spd, half, late)  A TICK IS SAMPLED → its byte: the walk UP TO THE TICK'S OWN BOUNDARY (`late` ms ago — a pump runs once a
 *                         frame, up to a frame after it: what was walked since stays in the count) as one of 64 directions × 3 speeds; what
 *                         the byte could not say is carried. With a HALF (a lock-on, a gun, a card: the byte holds no move) the move of
 *                         the tick before goes on, or stops
 *   plain(half)           the thumb as it is NOW → a byte (no integral: a downed trooper's crawl, P2's way)
 *   ax, ay                what is walked and not yet in a byte (sub-units) — the drawn own trooper adds it
 *   vx, vy · on           the vector now · is the thumb pushing
 */
export function createThumb() {
  let at = -1, last = MOVES;
  const T = {
    ax: 0, ay: 0, vx: 0, vy: 0, on: false,
    set(x, y, now, spd) { T.feed(now, spd); T.vx = x; T.vy = y; T.on = x !== 0 || y !== 0; },
    feed(now, spd) {
      if (at >= 0 && now > at && now - at <= FEEL.gapMs && spd > 0) { const k = (now - at) / TICK_MS * spd; T.ax += T.vx * k; T.ay += T.vy * k; }
      at = now;
    },
    take(now, spd, half = 0, late = 0) {
      T.feed(now, spd);
      if (spd <= 0) { T.ax = 0; T.ay = 0; last = MOVES; return half ? packHalf(half, false) : STOP_BYTE; }
      // (what the thumb walked AFTER this tick's boundary is the next tick's: set aside, put back below)
      const lk = (late > 0 ? (late < FEEL.gapMs ? late : FEEL.gapMs) : 0) / TICK_MS * spd, lx = T.vx * lk, ly = T.vy * lk;
      T.ax -= lx; T.ay -= ly;
      let byte = STOP_BYTE, k = 0;
      if (half) {
        // (a half's tick: the last move goes on while the thumb still pushes — that step is taken off the count like any other)
        const keep = last < MOVES && T.on;
        byte = packHalf(half, keep);
        if (keep) { const d = (last / MAGS) | 0; k = last - d * MAGS + 1; const st = k === MAGS ? spd : Math.floor(spd * k / MAGS); T.ax -= Math.trunc(st * QX[d] / 1024); T.ay -= Math.trunc(st * QY[d] / 1024); } else last = MOVES;
      } else {
        const m = Math.hypot(T.ax, T.ay);
        k = Math.round(m * MAGS / spd); if (k > MAGS) k = MAGS;
        if (k > 0) {
          let d = Math.round(Math.atan2(T.ay, T.ax) * TURN); d = ((d % MDIRS) + MDIRS) % MDIRS;
          const st = k === MAGS ? spd : Math.floor(spd * k / MAGS);
          T.ax -= Math.trunc(st * QX[d] / 1024); T.ay -= Math.trunc(st * QY[d] / 1024);
          last = d * MAGS + k - 1; byte = last;
        } else last = MOVES;
      }
      // (THE CARRY: at most FEEL.carry ticks' walk; past FEEL.keep it LEAKS — a byte never walks more than a tick, so a rounding lead must not pile up)
      let r = Math.hypot(T.ax, T.ay);
      const cap = spd * FEEL.carry / 100, keep = spd * FEEL.keep / 100;
      if (r > cap) { T.ax *= cap / r; T.ay *= cap / r; r = cap; }
      if (k === MAGS && r > keep) { const to = keep + (r - keep) * FEEL.leak / 100; T.ax *= to / r; T.ay *= to / r; }
      T.ax += lx; T.ay += ly;
      return byte;
    },
    plain(half = 0) {
      const m = Math.hypot(T.vx, T.vy);
      T.ax = 0; T.ay = 0;
      if (half) { const keep = last < MOVES && m > 0; if (!keep) last = MOVES; return packHalf(half, keep); }
      if (m <= 0) { last = MOVES; return STOP_BYTE; }
      let d = Math.round(Math.atan2(T.vy, T.vx) * TURN); d = ((d % MDIRS) + MDIRS) % MDIRS;
      let k = Math.ceil(m * MAGS - 1e-6); if (k > MAGS) k = MAGS; else if (k < 1) k = 1;
      last = d * MAGS + k - 1;
      return last;
    },
    /** the thumb as it is NOW as a move byte — nothing changes (P2's way reads it for the part of the tick that is on) */
    peek() {
      const m = Math.hypot(T.vx, T.vy);
      if (m <= 0) return STOP_BYTE;
      let d = Math.round(Math.atan2(T.vy, T.vx) * TURN); d = ((d % MDIRS) + MDIRS) % MDIRS;
      let k = Math.ceil(m * MAGS - 1e-6); if (k > MAGS) k = MAGS; else if (k < 1) k = 1;
      return d * MAGS + k - 1;
    },
    reset() { T.ax = 0; T.ay = 0; T.vx = 0; T.vy = 0; T.on = false; at = -1; last = MOVES; },
  };
  return T;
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
 * createOwn() → THE DRAWN OWN TROOPER: aim(x, y, now) hands it this frame's target (ownNow's / ownAhead's, or the world's own trooper
 * when nothing is predicted) → x / y = where to draw. A target that moves further in one frame than a walk could take it is a CORRECTION
 * (the world stopped the trooper; P2's way: a mid-tick turn of the thumb): the drawn spot stays and eases over (≤ FEEL.easeMs; a big gap snaps).
 */
export function createOwn() {
  const e = createEase(1);
  let on = false, lx = 0, ly = 0, lt = 0;
  const O = {
    x: 0, y: 0, ease: e, fixes: 0,
    aim(x, y, now) {
      if (on) {
        // (a walk covers SPEED × dt; more than that in one frame = the target JUMPED: the drawn spot takes one frame's walk of it — so it
        //  still answers in this very frame — and eases over the rest. × 2: QUICK BOOTS + BERSERK walk up to 1.4 × as fast)
        const dt = now - lt > 0 ? now - lt : 0, jx = x - lx, jy = y - ly, walk = SPEED * dt, legit = walk * 2 + FP / 2, j2 = jx * jx + jy * jy;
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
