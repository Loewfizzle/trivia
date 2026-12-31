// BOT BLITZ — THE STREAM + THE AMBUSH, THE PICTURE (P4I — docs/botblitz.md "THE STREAM", "THE AMBUSH"; stream.js + ambush.js have their rules): the small pink groups that keep running at him and the solid wall from rail to rail, in the rogues' own
// mesh (one draw with them and THE FLOOD). ONE ROBOT OF THE RULES IS ONE ROBOT HERE (P4K): the one that was hit falls, where it stood; what reaches him bursts there. No glow, no number (a group is never 30). What dies leaves A STAIN: flat, matt, darker than a living
// robot, under everything; it rolls past him and is gone in 3 s. One mesh, 64 at most.
import * as THREE from 'three';
import { FP, SM, AM, LANE_HALF } from './tuning.js';
import { gapOf } from './stream.js';
import { BEND, ADDITIVE, instanced, still, upload } from './glsl.js';
import { FOE } from './look.js';
import { POP, HIT_W } from './floodview.js';

export const STAINS = 64, STAIN_S = 3, PLUS_S = 0.75;
const SIZE = 0.98, FALLS = 150, FALL_S = 0.26, NEAR = 0.35, RUSH = 24, INK = [0.27, 0.02, 0.18], W = LANE_HALF / FP;
/** THE WALL: so many side by side, so many rows, so far apart; on its front rows a second layer stands on their shoulders */
const WIDE = 17, DEEP = 9, STEP = 0.5, UPPER = 4, UP = 0.62;
export const WALL_N = WIDE * DEEP + (WIDE - 1) * UPPER;
/** a chance of its own: 0 … 1 (decoration: the same on every phone, no rule) */
const dice = (a, b) => { let q = Math.imul(a * 7919 + b * 104729 + 77, 2654435761); q = Math.imul(q ^ q >>> 15, 2246822519); return ((q ^ q >>> 13) >>> 0) / 4294967296; };
/** the wall's places, the first to fall first: [x, how far behind its front, how high, phase, size] */
const PLACES = (() => {
  const L = []; for (let j = 0; j < DEEP; j++) { for (let i = 0; i < WIDE; i++) L.push([((i + 0.5 + (j & 1 ? 0.22 : -0.22)) / WIDE * 2 - 1) * (W - 0.25), j * STEP + 0.12 * dice(i, j), 0, dice(j, i) * 6, 1.08 + 0.2 * dice(i + 40, j)]); if (j < UPPER) for (let i = 0; i < WIDE - 1; i++) L.push([((i + 1) / WIDE * 2 - 1) * (W - 0.3), j * STEP + 0.2, UP + 0.08 * dice(i, j + 60), dice(j + 9, i) * 6, 1.08]); }
  return L.sort((p, q) => p[1] - q[1]);
})();
const V = `attribute vec4 aP, aS; ${BEND} varying vec2 vP; varying vec4 vS; void main() { vP = position.xy * 2.0; vS = aS; float f = aP.y + position.y * aP.w; gl_Position = projectionMatrix * viewMatrix * vec4(aP.x + position.x * aP.z, 0.018 - drop(f), -f, 1.0); }`;
const F = `precision highp float; varying vec2 vP; varying vec4 vS; void main() { float r = length(vP), an = atan(vP.y, vP.x), s = vS.x, q = r * (1.25 + 0.2 * sin(an * 3.0 + s) + 0.16 * sin(an * 5.0 - s * 1.7) + 0.1 * sin(an * 9.0 + s * 2.3)); float a = (1.0 - smoothstep(0.78, 0.86, q));
  vec2 d = vP - 0.8 * vec2(cos(s * 2.1), sin(s * 2.1)); a = max(a, 1.0 - smoothstep(0.1, 0.14, length(d))); a *= vS.y; if (a < 0.01) discard; gl_FragColor = vec4(mix(vec3(0.62, 0.07, 0.34), vec3(0.47, 0.03, 0.25), smoothstep(0.35, 0.8, q)) * a, a); }`;

/** `tall` = how big a robot of size 1 is (botmesh.js#BOT_K) */
export function createStreamView(rogue, cap, fx, labels, S, tall = 1) {
  const { geo, a: A } = instanced(new THREE.PlaneGeometry(1, 1), STAINS, { aP: 4, aS: 4 }), mesh = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uBend: S.uBend }, vertexShader: V, fragmentShader: F, side: THREE.DoubleSide, ...ADDITIVE })));
  mesh.renderOrder = 1.5; mesh.visible = false;
  const st = Array.from({ length: STAINS }, () => ({ t: 9, x: 0, y: 0, w: 1, s: 0 })), falls = [], by = [], plus = [], met = new Map(), at = [0, 0]; let si = 0, dist = 0, tick = 0, wall = null, k = 0, pop = 0, was = 0;
  /** it died here (y = along the run) */
  function stain(x, y, size = 1) { const s = st[si]; if (s.t < STAIN_S * 0.6 && s.y > dist - 4) return; si = (si + 1) % STAINS; s.t = 0; s.x = x; s.y = y; s.w = (0.62 + 0.3 * dice(si, 3)) * size; s.s = dice(si, Math.round(x * 97)) * 6.28; }
  const fall = (x, y, h, t, z, s) => { if (falls.length < FALLS) falls.push({ x, y, h, t, z, s }); else stain(x, y); };
  /** robot `i` of a group: aside · behind its front */
  const px = (g, i) => { const row = Math.floor(i / g.per), n = Math.min(g.per, g.n - row * g.per), c = i - row * g.per; return (g.x + ((c + 0.5) / n * 2 - 1) * g.w * (n < g.per ? n / g.per : 1)) / FP + (dice(g.id, i) - 0.5) * 0.36; };
  const pf = (g, i) => (Math.floor(i / g.per) * gapOf(g.n)) / FP + dice(i, g.id) * 0.5;
  /** who stood here + does not any more: shot down on the spot (P4K: the very one that was hit) — or its row went by him: it runs on past him until it is out of the picture */
  function drop(M, g) { const L = M.g; for (let r = 0; r < M.z.length; r++) { const was = M.z[r], now = g && r >= g.r ? g.z[r] : 0, off = was & ~now; if (!off) continue; const by1 = g && r < g.r; M.z[r] = now; for (let c = 0; c < L.per; c++) if (off >> c & 1) { const i = r * L.per + c; if (by1) pass(M, i); else fall(px(L, i), M.y + pf(L, i), 0, 0, i, 1); } } }
  const pass = (M, i) => { if (by.length < 90) by.push({ x: px(M.g, i), y: M.y + pf(M.g, i), z: dice(i, 21) * 9, s: 0.92 + 0.22 * dice(i, 33) }); };
  return {
    mesh, stain, fall, clear() { for (const s of st) s.t = 9; falls.length = by.length = plus.length = 0; met.clear(); wall = null; k = 0; was = 0; },
    /** a row of a group touched him: it bursts on his front */
bump(e) { const M = met.get(e.id), v = M ? M.z[e.j] || 0 : 0; if (!v) return; M.z[e.j] = 0; for (let c = 0; c < M.g.per; c++) if (v >> c & 1) { const n = e.j * M.g.per + c; fall(px(M.g, n), dist + Math.max(0.2, e.f / FP) + 0.5 * dice(c, e.j), 0, FALL_S * 0.5, n, 1); } },
    /** the last of a group fell */
    freed(e) { if (e.n) { if (plus.length > 2) plus.shift(); plus.push({ n: e.n, x: e.x / FP, y: dist + Math.max(0.6, e.f / FP), t: 0 }); } const M = met.get(e.id); if (!M || !M.on) return; drop(M, null); M.on = 0; },
    /** THE WALL: it stands on the horizon · its `n` left run on through him · it is down, all of it at once */
    smite(e) { if (wall) { wall.on = 2; wall.half = Math.min(W, e.half); } },
    melted() { if (!wall) return; for (let i = wall.fell; i < WALL_N; i++) { const p = PLACES[i]; fall(p[0], wall.y + p[1], p[2], -0.18 * dice(i, 5), p[3], p[4]); } wall = null; },
    /** ONE FRAME: `rn` bodies of the rogues' mesh are taken already → how many now · `y` = the army's distance, `a` the part of a tick, `half` = how wide the army stands (units), `cx` its middle */
    frame(run, y, dt, a, place, rn, cx, half) {
      dist = y; tick++; const body = (x, f, ph, s, pitch, h = 0, white = 0) => { if (rn >= cap || s <= 0) return; const o = rn * 4; rn++; rogue.P[o] = x; rogue.P[o + 1] = h; rogue.P[o + 2] = f; rogue.P[o + 3] = ph; rogue.F[o] = 0; rogue.F[o + 1] = tall * SIZE * s; rogue.F[o + 2] = white; rogue.F[o + 3] = pitch ? 10 + pitch : 0; };
      for (const g of run.sg) {
        if (g.y / FP - y > 48) continue; let M = met.get(g.id); if (!M) { M = { g, z: g.z.map((v, r) => (r < g.r ? 0 : v)), y: 0, on: 0 }; met.set(g.id, M); }
        const q = g.k ? Math.max(0, 1 - (g.t + a) / SM.rush) : 0; M.y = g.y / FP - (g.y - run.y <= g.at ? SM.v * a / FP : 0) + RUSH * q * Math.sqrt(q); M.g = g; M.on = 1; M.t = tick; drop(M, g);
        for (let r = g.r; r < M.z.length; r++) for (let c = 0, v = M.z[r]; v; c++, v >>= 1) if (v & 1) { const i = r * g.per + c, f = M.y + pf(g, i) - y; if (f < 47 && f > -9) body(px(g, i), f, dice(i, 21) * 9, (0.92 + 0.22 * dice(i, 33)) * Math.min(1, (47 - f) / 6), 0); }
      }
      for (const M of met.values()) if (M.on && M.t < tick) { M.on = 0; for (let r = 0; r < M.z.length; r++) for (let c = 0; c < M.g.per; c++) { const i = r * M.g.per + c; if (M.z[r] >> c & 1 && M.y + pf(M.g, i) - y < 1) pass(M, i); } M.z.fill(0); }   // (a ship or the wall's road took the ones ahead: they are just gone)
      for (let i = by.length - 1; i >= 0; i--) { const g = by[i]; g.y -= SM.v * 60 / FP * dt; if (g.y - y < -9) { by[i] = by[by.length - 1]; by.pop(); continue; } body(g.x, g.y - y, g.z, g.s, 0); }
      if (tick % 90 === 0) for (const [id, M] of met) if (M.t < tick - 60) met.delete(id);
      // THE AMBUSH: rail to rail, its one big number over it; what he left of it runs on through him
      const Q = run.wl; if (Q && Q.k === 1) {
        if (!wall) { wall = { y: 0, fell: 0, on: 1, half: W }; pop = 0; k = 0; was = Q.n; } const q = Math.max(0, 1 - (Q.t - AM.land + a) / 45); wall.y = (Q.y - AM.v * a) / FP + 12 * q * Math.sqrt(q); const fell = WALL_N - Math.ceil(WALL_N * Q.n / Math.max(1, Q.n0));
        for (; wall.fell < fell; wall.fell++) { const p = PLACES[wall.fell]; fall(p[0], wall.y + p[1], p[2], -0.05 * dice(wall.fell, 5), p[3], p[4]); }
        if (Q.n < was) pop = 1; was = Q.n; pop = Math.max(0, pop - dt * 6); k = Math.min(1, k + dt * 5); const f = wall.y + (PLACES[Math.min(WALL_N - 1, wall.fell)][1]) - y; place(0, 2.0, f, at); const c = Math.max(38, Math.min(66, 78 - f * 1.3)); labels.num(Q.n, at[0], at[1] - c * 0.5, c * (1 + 0.06 * pop), INK, k);
      } else if (wall && wall.on === 1 && !Q) wall = null;
      if (wall) { if (wall.on === 2) wall.y -= AM.v * 60 / FP * dt; let some = 0; for (let i = wall.fell; i < WALL_N; i++) { const p = PLACES[i], f = wall.y + p[1] - y; if (f < -8) continue; if (wall.on === 2 && f <= NEAR && Math.abs(p[0] - cx) < half + 0.4 && f > -3) { if (!(p.gone === wall)) { p.gone = wall; fall(p[0], y + f, p[2], FALL_S * 0.5, p[3], p[4]); } continue; } if (p.gone === wall) continue; some++; body(p[0], f, p[3], p[4] * Math.max(0, Math.min(1, (47 - f) / 5)), 0, p[2]); } if (wall.on === 2 && !some) wall = null; }
      let burst = 0; for (let i = falls.length - 1; i >= 0; i--) {
        const g = falls[i]; g.t += dt; const u = Math.max(0, g.t / FALL_S), f = g.y - y; if (u >= 1) { if (burst++ < 6) fx.sparks(3, g.x, 0.4, f, 3.4, FOE.magenta, { up: 3.4, life: 0.36, chunk: i & 1 ? 0.2 : 0 }); stain(g.x, g.y); falls[i] = falls[falls.length - 1]; falls.pop(); continue; }
        body(g.x, f - 0.5 * u, g.z * 3, g.s * (1 + POP * Math.sin(Math.min(1, u * 1.6) * 3.14)), 1.45 * u * u + 0.001, g.h * (1 - u) + (0.12 + POP) * Math.sin(u * 3.14), g.t >= 0 && u < 0.4 ? HIT_W : 0);   // (P4L: white for a moment + up a little: a kill is seen)
      }
      // (WHAT IT GAVE, P4I-2: "+4 BOTS" lies on the road where the last of it fell + goes by with it: it never lies on the pair behind it; a pair's numbers win)
      for (let i = plus.length - 1; i >= 0; i--) { const g = plus[i], f = g.y - y; g.t += dt; if (g.t > PLUS_S) { plus.splice(i, 1); continue; } place(g.x, 0.1, f, at); const px0 = at[0], py0 = at[1]; let free = 1; for (const r of run.rows) { const q = r.y / FP - y; if (!r.l || q < -1 || q > 30) continue; place(0, 3.05, Math.max(0, q), at); const top = at[1]; place(0, 0, Math.max(0, q), at); if (py0 > top - 14 && py0 < at[1] + 10) free = 0; } labels.plus(g.n, px0, py0, 0.75 + 0.25 * Math.min(1, g.t / 0.12), free * Math.min(1, (PLUS_S - g.t) / 0.2)); }
      let n = 0; for (const s of st) if (s.t < STAIN_S) { s.t += dt; const f = s.y - y; if (f < -9 || f > 46) continue; const o = n * 4; n++; A.aP.array[o] = s.x; A.aP.array[o + 1] = f; A.aP.array[o + 2] = s.w * 1.15; A.aP.array[o + 3] = s.w; A.aS.array[o] = s.s; A.aS.array[o + 1] = 0.92 * Math.min(1, (STAIN_S - s.t) / 0.9, (46 - f) / 5); }
      geo.instanceCount = n; mesh.visible = n > 0; if (n) { upload(A.aP, n * 4); upload(A.aS, n * 4); }
      return rn;
    },
    warm() { A.aP.array.set([0, 8, 0.01, 0.01]); A.aS.array.set([0, 0.01, 0, 0]); geo.instanceCount = 1; mesh.visible = true; upload(A.aP, 4); upload(A.aS, 4); return () => { geo.instanceCount = 0; mesh.visible = false; }; },
    dispose() { geo.dispose(); mesh.material.dispose(); }, stains: () => geo.instanceCount,
  };
}
