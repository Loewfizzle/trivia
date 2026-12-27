// BOT BLITZ — THE HORDE, THE PICTURE (P4G — docs/botblitz.md "THE HORDE"; horde.js has its rules): eight rows of 45 small pink robots, 22 left + 23 right of an empty middle, in the rogues' own mesh (one draw with them).
// They come over the horizon, fall forwards + burst from the front as the rules count them down, the captured blue bots stand behind the thick half's rows. TWO NUMBERS over the two front rows, "+43" over the thick one's.
import { FP, HD, LANE_HALF } from './tuning.js';
import { rowY, rowLeft, frontOf, freedBy, WAIT, COMING, TOLD, PAST } from './horde.js';
import { BOT_K } from './botmesh.js';
import { FOE, BLUE } from './look.js';

/** the bodies of a row: three staggered lines a half · all of them */
export const LINES = Object.freeze([[7, 8, 7], [8, 7, 8]]), ROW = 45, BODIES = ROW * HD.rows;
const G = HD.gap / FP, W = LANE_HALF / FP, DEEP = 0.92, SIZE = 0.98, FALLS = 120, FALL_S = 0.26, RUSH = 26, RUSH_T = 50, INK = [0.27, 0.02, 0.18];
/** the middle of a half, from the middle of the road */
export const MID = (G + W) / 2;
/** a half's places [x, f], the first to fall first: the front line, then the next, in no order inside it */
const SPOTS = LINES.map((L, right) => { const o = []; L.forEach((n, k) => { for (let i = 0; i < n; i++) { const z = (i * 0.618 + k * 0.37) % 1, x = G + 0.3 + (i + 0.5) / n * (W - G - 0.55) + (z - 0.5) * 0.12; o.push([right ? x : -x, (k - 1) * DEEP + ((z * 7) % 1 - 0.5) * 0.3, k + z]); } }); return o.sort((p, q) => p[2] - q[2]); });

export function createHordeView(rogue, cap, fx, labels, target) {
  let of = null, alive = null, side = null, falls = [], n0 = 0; const num = [{ f: 0, v: 0, w: 60 }, { f: 0, v: 0, w: 60 }], herd = Array.from({ length: HD.rows }, () => ({})), at = [0, 0], b2 = [0, 0];
  const fresh = H => { of = H.i; alive = SPOTS.map(S => new Int16Array(HD.rows).fill(S.length)); side = new Int8Array(HD.rows).fill(-1); falls = []; num[0].f = num[1].f = 0; num[0].v = num[1].v = 0; };
  return {
    clear() { of = null; falls = []; },
    /** a row arrived: his side of it is gone, the other half runs past */
    row(e) { if (side) side[e.j] = e.right; },
    /** ONE FRAME: `rn` bodies of the rogues' mesh are taken already → how many now · `y` = the army's distance, `a` the part of a tick · `strays` ← the captured bots */
    frame(run, y, dt, time, a, place, strays, rn, v) {
      const H = run.hd; if (!H || H.ph === WAIT || (H.ph === PAST && of !== H.i)) return rn; if (of !== H.i) fresh(H);
      const told = H.ph !== COMING, q = Math.max(0, 1 - (H.t + a) / RUSH_T), rush = H.ph === COMING ? RUSH * q * Math.sqrt(q) : 0, f0 = j => rowY(H, j) / FP - HD.v * a / FP - y + rush; let burst = 0, far = 0;
      const body = (x, f, ph, s, pitch, up = 0) => { if (rn >= cap) return; const o = rn * 4; rn++; rogue.P[o] = x; rogue.P[o + 1] = up; rogue.P[o + 2] = f; rogue.P[o + 3] = ph; rogue.F[o] = 0; rogue.F[o + 1] = BOT_K * s; rogue.F[o + 2] = 0; rogue.F[o + 3] = pitch ? 10 + pitch : 0; };
      for (let j = 0; j < HD.rows; j++) {
        const f = f0(j); if (f > 47 || f < -9) continue; const come = Math.min(1, (47 - f) / 6), gone = j < H.r; far = Math.max(far, f);
        for (let r = 0; r < 2; r++) {
          const S = SPOTS[r], N = r ? H.b0 : H.a0, full = N ? Math.floor(N * (j + 1) / HD.rows) - Math.floor(N * j / HD.rows) : 1, live = gone ? (side[j] === r ? 0 : alive[r][j]) : told ? (rowLeft(H, r, j) ? Math.max(1, Math.ceil(S.length * rowLeft(H, r, j) / Math.max(1, full))) : 0) : S.length;
          for (; alive[r][j] > live; alive[r][j]--) if (falls.length < FALLS) { const s = S[S.length - alive[r][j]]; falls.push({ x: s[0], y: f + s[1] + y, t: -0.05 * Math.random(), z: s[2] }); }
          const from = S.length - alive[r][j]; for (let i = from; i < S.length; i++) { const s = S[i]; body(s[0], f + s[1], s[2] * 9 + j, SIZE * come * (0.94 + (s[2] % 1) * 0.12), 0); }
        }
        // (the captured ones: behind the thick half's row, waving)
        if (told && !gone && f < 34 && H.c) { const g = herd[j]; g.x = H.s * MID; g.f = f + 1.75; g.n = Math.min(8, freedBy(H, j)); g.t = time; g.id = j; g.s = 1.2 * come; if (g.n) strays.push(g); }
      }
      for (let i = falls.length - 1; i >= 0; i--) { const g = falls[i]; g.t += dt; g.y -= HD.v * 60 / FP * dt * 0.4; const u = Math.max(0, g.t / FALL_S), f = g.y - y; if (u >= 1) { if (burst++ < 7) fx.sparks(3, g.x, 0.4, f, 3.4, FOE.magenta, { up: 3.4, life: 0.36, chunk: i & 1 ? 0.2 : 0 }); falls.splice(i, 1); continue; } body(g.x, f - 0.5 * u, g.z * 9, SIZE, 1.45 * u * u + 0.001, 0.12 * Math.sin(u * 3.14)); }
      const first = Math.max(-7, f0(H.r) - 1.4); if (H.ph !== PAST && far > first) target.line(first, far + 1.2, 1);
      // THE TWO NUMBERS: the robots that half still has, over its front row · the captured bots still to be had, over the thick half's
      if (H.ph === TOLD) { v.k = Math.min(1, (v.k || 0) + dt * 6); for (let r = 0; r < 2; r++) {
        const left = r ? H.b : H.a, thick = (r ? 1 : -1) === H.s, more = thick ? H.c - Math.floor(H.c * H.r / HD.rows) : 0; let j = frontOf(H, r); if (j < 0) j = Math.min(HD.rows - 1, H.r); const M = num[r], want = Math.max(1.3, f0(j)); M.f = M.f ? M.f + (want - M.f) * Math.min(1, dt * 9) : want; M.v = Math.max(0, M.v - dt * 7); if (M.was > left) M.v = 1; M.was = left;
        const x = r ? MID : -MID; place(x, 1.75, M.f, at); place(x + (W - G) / 2, 0, M.f, b2); const wide = 2 * Math.abs(b2[0] - at[0]) * 0.8, cap1 = Math.min(Math.max(22, Math.min(36, 41 - M.f * 0.95)), wide / Math.max(1.2, M.w)), c = cap1 * (1 + 0.07 * M.v);
        if (left > 0) { const w = labels.num(left, at[0], at[1] - c * 0.4, c, INK, v.k); if (w) M.w = w / c; } if (more > 0) labels.num(more, at[0], at[1] - (left > 0 ? c * 1.52 : 0), Math.max(17, cap1 * 0.7), BLUE, v.k, 10);
      } } else v.k = 0;
      n0 = rn; return rn;
    }, drawn: () => n0,
  };
}
