// BOT BLITZ — THE FLOOD, THE PICTURE (P4K — docs/botblitz.md "THE FLOOD"; flood.js has its rules): the road pink from rail to rail, from the horizon down to him, in the rogues' own mesh (one draw with them). ONE ROBOT OF THE RULES IS ONE ROBOT HERE: what a hit takes is what falls, at the spot that was hit.
// They stand in lanes, but loosely, so that no line shows. Who falls topples, bursts + leaves its stain; who comes through bursts on his front or runs on past him. No number, no light, no line on the road.
import { FP, FL, LANE_HALF } from './tuning.js';
import { robotY, laneX, WAIT, PAST } from './flood.js';
import { stands, DEAD } from './giant.js';
import { speedAt } from './army.js';
import { FOE } from './look.js';

/** the bodies it may need at once: what stands between the horizon + him, who falls, who runs past */
export const BODIES = 960;
/** its robots are 1.25 × THE STREAM's (0.98) · how far each stands from its place: aside, in depth · it runs in from this much further away */
export const SIZE = 0.98 * 1.25, ASIDE = 0.3, DEPTH = 0.24, RUSH = 26;
/** a hit one: how much it pops up · its white (botmesh.js: over 1.5 = a flash) */
export const POP = 0.28, HIT_W = 4;
const FALLS = 150, FALL_S = 0.26, NEAR = 0.35, W = LANE_HALF / FP - 0.3, SEE = 47;
/** a chance of its own: 0 … 1 (decoration: the same on every phone, no rule) */
const dice = (a, b) => { let q = Math.imul(a * 7919 + b * 104729 + 77, 2654435761); q = Math.imul(q ^ q >>> 15, 2246822519); return ((q ^ q >>> 13) >>> 0) / 4294967296; };
/** by robot: aside · how far off its place · its phase · its size */
const N = FL.lanes * FL.per, PX = new Float32Array(N), PD = new Float32Array(N), PZ = new Float32Array(N), PS = new Float32Array(N);
for (let l = 0; l < FL.lanes; l++) for (let j = 0; j < FL.per; j++) { const i = l * FL.per + j; PX[i] = Math.max(-W, Math.min(W, laneX(l) / FP + (2 * dice(i, 1) - 1) * ASIDE)); PD[i] = (2 * dice(i, 2) - 1) * DEPTH; PZ[i] = dice(i, 3) * 6.28; PS[i] = 0.93 + 0.16 * dice(i, 4); }

/** `tall` = how big a robot of size 1 is (botmesh.js#BOT_K) · `stain`: what falls here leaves its mark (streamview.js) */
export function createFloodView(rogue, cap, fx, tall = 1, stain = null) {
  let of = null, n0 = 0, sweep = 0; const gone = new Int16Array(FL.lanes), falls = [], by = [];
  return {
    clear() { of = null; falls.length = by.length = 0; },
    /** ONE FRAME: `rn` bodies of the rogues' mesh are taken already → how many now · `y` = the army's distance, `a` the part of a tick · the army's middle + half its width (units) */
    frame(run, y, dt, a, rn, cx, half) {
      const F = run.fl, on = !!F && F.ph !== WAIT, from = rn; if (!on && !falls.length && !by.length) { n0 = 0; return rn; }
      const body = (x, f, ph, s, pitch, up = 0, white = 0) => { if (rn >= cap || s <= 0) return; const o = rn * 4; rn++; rogue.P[o] = x; rogue.P[o + 1] = up; rogue.P[o + 2] = f; rogue.P[o + 3] = ph; rogue.F[o] = 0; rogue.F[o + 1] = tall * SIZE * s; rogue.F[o + 2] = white; rogue.F[o + 3] = pitch ? 10 + pitch : 0; };
      if (on) {
        // (met for the first time — or in the middle of it, after a refresh: who is gone is gone, nobody falls for it)
        if (of !== F.i) { of = F.i; gone.set(F.a); falls.length = by.length = 0; }
        // (P4L: behind THE GIANT they keep their distance · as he dies they burst from the front to the horizon)
        const his = run.gi && run.gi.i === F.i ? run.gi : null, back = stands(his) ? speedAt(run.y) * (1 - a) : FL.v * a, dying = !!his && his.ph === DEAD; sweep = dying ? sweep + dt * 62 : 11;
        const q = Math.max(0, 1 - (F.t + a) / FL.rush), rush = RUSH * q * Math.sqrt(q);
        for (let l = 0; l < FL.lanes; l++) {
          const f0 = (robotY(F, l, 0) - back) / FP - y + rush, b = l * FL.per, to = dying ? Math.max(gone[l], Math.min(F.a[l], Math.ceil((sweep - f0) * FP / FL.gap))) : F.a[l];
          for (let j = gone[l]; j < to; j++) { const i = b + j, f = f0 + j * FL.gap / FP; if (f <= 0) by.push(i, y + f); else if (falls.length < FALLS) falls.push({ i, y: y + f + PD[i], t: -0.06 * dice(i, 5) }); else if (stain) stain(PX[i], y + f); }
          gone[l] = to; if (F.ph === PAST && !dying) continue;
          for (let j = to; j < FL.per; j++) { const i = b + j, f = f0 + j * FL.gap / FP + PD[i]; if (f > SEE) { if (f > SEE + 1) break; continue; } body(PX[i], f, PZ[i], PS[i] * Math.min(1, (SEE - f) / 3), 0); }
        }
      }
      // (who came through: on his front it bursts, beside him it runs on)
      for (let k = by.length - 2; k >= 0; k -= 2) { const i = by[k], f = (by[k + 1] -= FL.v * 60 / FP * dt) - y + PD[i], hit = f <= NEAR && f > -1.5 && Math.abs(PX[i] - cx) < half + 0.25; if (hit || f < -9) { if (hit && falls.length < FALLS) falls.push({ i, y: y + f, t: FALL_S * 0.55 }); by[k] = by[by.length - 2]; by[k + 1] = by[by.length - 1]; by.length -= 2; continue; } body(PX[i], f, PZ[i], PS[i], 0); }
      let burst = 0; for (let k = falls.length - 1; k >= 0; k--) {
        const g = falls[k], i = g.i; g.t += dt; g.y -= FL.v * 60 / FP * dt * 0.4; const u = Math.max(0, g.t / FALL_S), f = g.y - y;
        if (u >= 1) { if (burst++ < 7) fx.sparks(3, PX[i], 0.5, f, 4, FOE.magenta, { up: 3.8, life: 0.38, chunk: k & 1 ? 0.24 : 0 }); if (stain) stain(PX[i], g.y, 1.2); falls[k] = falls[falls.length - 1]; falls.pop(); continue; }
        body(PX[i], f - 0.5 * u, PZ[i], PS[i] * (1 + POP * Math.sin(Math.min(1, u * 1.6) * 3.14)), 1.45 * u * u + 0.001, (0.14 + POP) * Math.sin(u * 3.14), g.t >= 0 && u < 0.4 ? HIT_W : 0);   // (P4L: who is hit is white for a moment + pops up: a kill is seen, pink on pink)
      }
      n0 = rn - from; return rn;
    }, drawn: () => n0,
  };
}
