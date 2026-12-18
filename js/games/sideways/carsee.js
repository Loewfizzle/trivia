// SIDEWAYS — THE CARS YOU SEE (THE INVISIBLE CAR HOTFIX, Dec 11 — docs/sideways.md "TRAFFIC" → "EVERY CAR YOU CAN HIT IS DRAWN"): WHICH of
// the course's traffic cars the picture draws, WHERE and HOW SOLID — ONE place, no three.js (cars.js draws what this picks; the view's chaser
// asks it for a pattern car's place; tests/sideways-carsee.test.mjs proves it against the engine in Node). VIEW ONLY: it reads the course,
// decides nothing the rules see — the engine, the judge and every board are untouched.
//
// THE RULE: EVERY CAR THE ENGINE CAN HIT IS DRAWN, FULLY VISIBLE, WHERE THE ENGINE HAS IT — always, at every quality tier.
//   (1) THE CHASE HIDE (7B): the lit cop is not drawn as a pattern car only while it is HIS stage's car (the slot still holds the chase's
//       stage — a slot is reused every 4 stages, and a car of a later stage with the same id was hidden for the rest of the run: THE CAUSE
//       of the live "HIT A CAR" with no car on screen) AND the chaser covers it (drawn whole on its place) or it is out of reach behind you
//   (2) THE FADES: the exit fade only on a car out of reach BEHIND you; the far fade only past the hittable zone (it ends ≥ 56 m out)
//   (3) THE CAP: a kind's slots are filled NEAREST FIRST (the hittable zone, then the rest) — the cap only ever drops the farthest
//   pickCars(C, ft, youA, CH, hit, out) → n rows of ROW numbers · poseOf(C, id, ft, out) → the pattern car's drawn place
//   (v13 — SMART TRAFFIC: a braking semi drawn where it has dropped to (slipAt) · a lane changer where it is across the road (latAt) — the engine's
//   slipOf / latOf as floats at the picture's tick; a row's SIGNAL (its blinker's side · the semi's caution · + its brake lights) for cars.js)
import { FP, DS, RING, A16, CAR_FAR, SMART } from './tuning.js';
import { TRAFFIC_SLOTS, TRAFFIC_MAX, TRAFFIC_REACH } from './traffic.js';

const RAD_A = Math.PI * 2 / A16, MASK = RING - 1;
/** how many of a kind can be on screen at once (the real worst case, every stage to 200+ corners: 3 a kind, 5 in all — the guard test) */
export const PER_KIND = 24;
/** the cars drawn: from this far behind your car to this far ahead (m) */
export const VIEW_BACK = 45, VIEW_AHEAD = 170;
/** THE FADE out over the last metres before a car's exit (only out of reach behind you — the rule) · in, before THE SEE LINE (v7 and older) */
export const FADE_IN = 22, FADE_OUT = 16;
/** P6 — THE FAR FADE (tuning.js#CAR_FAR): invisible FAR_IN metres ahead, whole by FAR_IN − FAR_D */
export const FAR_IN = CAR_FAR[0], FAR_D = CAR_FAR[1];
/** a car this far (m) along from your car can still be hit (the engine's reach + a sample + the interpolation's slack) — behind you, out of it
 *  = a fade may thin it; inside it, never */
export const HIT_BACK = TRAFFIC_REACH / FP + 2;
/** THE HITTABLE ZONE ahead (m): the cap fills these first (the far fade is whole by FAR_IN − FAR_D = 56 m: every car here is drawn whole) */
export const HIT_AHEAD = FAR_IN - FAR_D;
/** the chaser covers the lit pattern car when drawn whole within this (m) of its place */
const COVER = 0.6;
/** a picked car's row: id · kind (the DRAWN kind: a chase cop before he lights = the cop car) · x · y (m, the engine's axes) · th (three's
 *  rotation.y) · fd (0 … 1 — 1 = solid) · rel (m along, ahead of you +) · h (rad, the road's heading there) */
export const ROW = 9;   // (v13: + [8] the SIGNAL — 0 none · −1 / +1 the blinker, left / right · 2 the semi's caution · 3 … and braking)
export const ROWS_MAX = PER_KIND * 5;
/** the chase record's slots (cars.js#CH_N — the view writes it a frame): [5] the lit car's id · [CH_STAGE] its stage · [0] the chaser's
 *  alpha · [1] x · [2] y · [6 … 9] each slot's chase cop */
export const CH_STAGE = 11 + 7 * 4, CH_N = CH_STAGE + 4;
/** v12 — THE WRECK's pose (the view writes it): [CH_STAGE + 1] his lift (m) · [+ 2] his roll (rad) · [+ 3] his pitch (rad) — the bar + lamps go dark
 *  once he is wrecked (CH[4] = 0). The tumbling cop is no pattern car: the picker never hides one for him */
export const CH_LIFT = CH_STAGE + 1, CH_ROLL = CH_STAGE + 2, CH_PITCH = CH_STAGE + 3;
/** v12 — THE WRECK (THE SHAKE — docs/sideways.md "THE LATE GAME (v12)"): the near miss put him on your line — he lunges at the car you threaded
 *  (`hit` s: from his place to its tail, eased), THE HIT (fx.wreck: the flash, the sparks, the fireball, the smoke — the crunch + the boom,
 *  the siren cut), then he TUMBLES off behind you: his speed bleeding off (`brake` a second — he falls back as you drive on), `side` m to the
 *  side away from the car, up `lift` m and down, `roll` rad over, his lights out, fading over the last `fade` s of `life` (reduced motion: no
 *  roll, no lift — a slide + the fade). view.js#wreckFrame draws it — the numbers here, so the Node guard reads the same ones. he meets the car on its FLANK on your line's side, `back` m at most behind its centre (a car's rear corner — beside a semi, never inside its 15 m), `flank` m past its side */
export const WRECK = Object.freeze({ hit: 0.24, life: 1.7, fade: 0.55, brake: 1.4, side: 3.4, lift: 2.2, roll: 5.4, pitch: 0.45, back: 4, flank: 0.7 });

const Q = new Float64Array(4), SW = SMART.warn, SM = SMART.move, SDROP = SMART.brakeCm * FP / 100;
/** v13 — THE BRAKE as the picture sees it at the fractional tick ft (FP behind the pattern — engine: traffic.js#slipOf) */
export function slipAt(C, s, id, ft) {
  const t0 = C.tbt ? C.tbt[id] : -1;
  if (t0 < 0 || C.tbh[id] !== 2) return 0;
  const u = ft - t0 - SW, db = C.tsB[s], B = SMART.brakeT;
  if (u <= 0) return 0;
  const d = u <= B ? db * u * u / (2 * B) : db * B / 2 + db * (u - B);
  return d > SDROP ? SDROP : d;
}
/** v13 — THE LANE CHANGE as the picture sees it (FP from the centre line — engine: traffic.js#latOf) */
export function latAt(C, s, id, ft) {
  const L = C.tsL[s], c = C.tcl[id] * L, t0 = C.tbt ? C.tbt[id] : -1;
  if (t0 < 0 || C.tbh[id] !== 1) return c;
  const u = (ft - t0 - SW) / SM;
  return u <= 0 ? c : u >= 1 ? C.tbl[id] * L : c + (C.tbl[id] * L - c) * u * u * (3 - 2 * u);
}
/** a pattern car's DRAWN place at the fractional tick ft (floats — the picture's: the road's samples eased, the heading's own curve) →
 *  out [x, y, h, a] (m, rad, FP along) · false when it is not on the built road (the engine's carPose is the integer twin) */
export function poseOf(C, id, ft, out = Q) {
  const s = Math.floor(id / TRAFFIC_MAX), j = id - s * TRAFFIC_MAX;
  if (s < 0 || s >= TRAFFIC_SLOTS || C.tsK[s] < 0) return false;
  const a = C.tsA[s] * DS + C.tco[id] + C.tsV[s] * (ft - C.tsT[s]) - slipAt(C, s, id, ft), i = Math.floor(a / DS);
  if (i + 1 >= C.n || i <= C.n - RING) return false;
  const m = i & MASK, m1 = (i + 1) & MASK, f = (a - i * DS) / DS, h = (C.ph[m] + C.pc[m] * f) * RAD_A, lat = latAt(C, s, id, ft) / FP;
  out[0] = (C.px[m] + (C.px[m1] - C.px[m]) * f) / FP + lat * Math.cos(h); out[1] = (C.py[m] + (C.py[m1] - C.py[m]) * f) / FP - lat * Math.sin(h); out[2] = h; out[3] = a;
  return true;
}

const counts = new Int32Array(5);
/**
 * THE CARS DRAWN THIS FRAME → n rows (ROW numbers each) in `out`. `ft` the world's fractional tick · `youA` your car's distance up the road
 * (FP) · `CH` the chase record (null = none) · `hit` [hitId, hitAge s, side] (the car you hit jolts — after the out)
 * Nothing allocated.
 */
export function pickCars(C, ft, youA, CH, hit, out) {
  for (let k = 0; k < 5; k++) counts[k] = 0;
  if (!C || !C.tsK) return 0;
  let n = 0;
  const line = C.T && C.T.line ? 1 : 0, hitId = hit ? hit[0] : -1, hitAge = hit ? hit[1] : -1;
  // (1) THE CHASE HIDE: only HIS stage's car (the slot still holds it)
  let lit = -1;
  if (CH && CH[5] >= 0) { const ls = Math.floor(CH[5] / TRAFFIC_MAX); if (ls >= 0 && ls < TRAFFIC_SLOTS && C.tsK[ls] >= 0 && C.tsK[ls] === CH[CH_STAGE]) lit = CH[5]; }
  // (3) NEAREST FIRST: pass 0 = the hittable zone, pass 1 = the rest
  for (let pass = 0; pass < 2; pass++) {
    for (let s = 0; s < TRAFFIC_SLOTS; s++) {
      if (C.tsK[s] < 0) continue;
      const A = C.tsA[s] * DS, E0 = C.tsE[s], V = C.tsV[s], T0 = C.tsT[s], L = C.tsL[s], base = s * TRAFFIC_MAX;
      const cj = CH ? CH[6 + s] : -1;
      for (let j = 0; j < C.tsN[s]; j++) {
        let kind = C.tck[base + j];
        if (kind < 0) continue;
        if (line && C.tlv[base + j] !== 1) continue;   // (P6B — THE SEE LINE: only the cars your own car saw come on far up the road — the engine's own word)
        const id = base + j, a0 = A + C.tco[id] + V * (ft - T0), sl = slipAt(C, s, id, ft), a = a0 - sl;
        if (a0 < A || a > E0) continue;   // (v13: a braking semi came onto the road by the pattern's own place — the engine's carAlong)
        const rel = (a - youA) / FP;
        if (rel < -VIEW_BACK || rel > VIEW_AHEAD) continue;
        const zone = rel >= -HIT_BACK && rel <= HIT_AHEAD;
        if ((pass === 0) !== zone) continue;
        const i = Math.floor(a / DS);
        if (i + 1 >= C.n || i <= C.n - RING) continue;
        if (j === cj && kind !== 4) kind = 3;           // (7B — the stage's CHASE COP looks like the cop car before he lights up)
        const m = i & MASK, m1 = (i + 1) & MASK, f = (a - i * DS) / DS;
        const h = (C.ph[m] + C.pc[m] * f) * RAD_A, sn = Math.sin(h), cs = Math.cos(h);
        let lat = latAt(C, s, id, ft) / FP, yaw = 0, sg = 0;
        const t0 = C.tbt ? C.tbt[id] : -1;
        if (t0 >= 0) {
          const u = ft - t0;
          // v13 — THE SIGNAL: the blinker from the start to a moment after the move (+ the nose turned a touch into it) · the semi's caution, braking
          if (C.tbh[id] === 1) { if (u < SW + SM + 12) sg = C.tbl[id] > C.tcl[id] ? 1 : -1; const w = (u - SW) / SM; if (w > 0 && w < 1) yaw = -(C.tbl[id] - C.tcl[id]) * 0.55 * w * (1 - w); }
          else sg = sl > 0 && sl < SDROP ? 3 : 2;
        }
        if (id === hitId && hitAge >= 0) {
          // THE HIT: shoved away from you, a twist — easing out over a second
          const side = hit[2] < 0 ? -1 : 1, e = (1 - Math.exp(-hitAge * 9)) * Math.exp(-hitAge * 0.9);
          lat -= side * 1.1 * e; yaw = side * 0.32 * e * Math.exp(-hitAge * 2);
        }
        const x = (C.px[m] + (C.px[m1] - C.px[m]) * f) / FP + lat * cs, y = (C.py[m] + (C.py[m1] - C.py[m]) * f) / FP - lat * sn;
        if (id === lit) {
          // 7B — the lit cop IS the chaser: drawn by himself while he covers this place whole, or once it is out of reach behind you
          const dx = x - CH[1], dy = y - CH[2];
          if (rel < -HIT_BACK || (CH[0] >= 0.999 && dx * dx + dy * dy <= COVER * COVER)) continue;
        }
        if (counts[kind] >= PER_KIND) continue;
        counts[kind]++;
        // (2) THE FADES — never inside the hittable zone: the exit's only out of reach behind you · the far fade (it ends where the zone
        //     begins) · the entry's (v7 and older — no SEE LINE)
        const into = line ? FADE_IN : (a - A) / FP, left = rel < -HIT_BACK ? (E0 - a) / FP : FADE_OUT;
        const fd = zone ? 1 : Math.max(0, Math.min(1, into / FADE_IN, left / FADE_OUT, (FAR_IN - rel) / FAR_D));
        const o = n * ROW;
        out[o] = id; out[o + 1] = kind; out[o + 2] = x; out[o + 3] = y; out[o + 4] = Math.PI - h + yaw; out[o + 5] = fd; out[o + 6] = rel; out[o + 7] = h; out[o + 8] = sg;
        n++;
      }
    }
  }
  return n;
}
