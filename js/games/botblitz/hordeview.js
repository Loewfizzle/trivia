// BOT BLITZ — THE HORDE, THE PICTURE (P4G; P4H: A FLOOD — docs/botblitz.md "THE HORDE"; horde.js has its rules): pink from rail to rail in two halves with an empty middle, in the rogues' own mesh (one draw with them). The rules know
// eight rows; here each is six loose lines that fill the road BEHIND its front line up to the next row, no two alike. They fall forwards + burst from the front as the rules count them down; what arrives bursts line by line as it reaches him.
// The captured blue bots stand in a clear pocket behind the thick half's rows. TWO NUMBERS over the two front rows, "+43" over the thick one's.
import { FP, HD, LANE_HALF } from './tuning.js';
import { rowY, rowLeft, frontOf, freedBy, WAIT, COMING, TOLD, PAST } from './horde.js';
import { FOE, BLUE } from './look.js';

/** the bodies of a row: six loose lines a half, 45 bodies in it · all of them */
export const LINES = Object.freeze([[7, 8, 7, 8, 7, 8], [8, 7, 8, 7, 8, 7]]), HALF_N = 45, BODIES = 2 * HALF_N * HD.rows;
const G = HD.gap / FP, W = LANE_HALF / FP, SIZE = 0.98, FALLS = 160, FALL_S = 0.26, RUSH = 26, RUSH_T = 50, INK = [0.27, 0.02, 0.18];
/** the middle of a half, from the middle of the road · how loose they stand: aside, in depth · the smallest + the biggest · how near the middle + the rail a body may stand · it bursts so far in front of him */
export const MID = (G + W) / 2, ASIDE = 0.3, DEPTH = 0.6, SMALL = 0.85, TALL = 1.2, IN = G + 0.32, OUT = W - 0.34, NEAR = 0.35;
/** the captured bots stand so far behind their row's front line; the pocket round them: half as wide, half as deep */
export const HELD_AT = 1.75, POCKET = Object.freeze([1.3, 1.05]);
/** a chance of its own for body `n` of row `j`, half `r`: 0 … 1 (decoration: the same on every phone, no rule) */
const dice = (j, r, n) => { let q = Math.imul(j * 7919 + r * 104729 + n * 1299721 + 77, 2654435761); q = Math.imul(q ^ q >>> 15, 2246822519); return ((q ^ q >>> 13) >>> 0) / 4294967296; };
/** the places of row `j` of the half `r`, the first to fall first: [x, how far behind the front line, its phase, its size, x + depth with the pocket free] · `gap` = units between two rows. The front line scatters backwards only: nobody arrives before his row */
export function placesOf(j, r, gap, thick) {
  const o = [], S = gap / LINES[r].length; let m = 0;
  LINES[r].forEach((n, k) => { for (let i = 0; i < n; i++, m++) {
    const x = Math.max(IN, Math.min(OUT, IN + (i + 0.5) / n * (OUT - IN) + (2 * dice(j, r, 5 * m) - 1) * ASIDE)), z = (i * 0.618 + dice(j, r, 900 + k)) % 1, f = k ? Math.max(0, k * S + (2 * z - 1) * DEPTH) : z * DEPTH; let px = x, pf = f;
    if (thick) { const u = (x - MID) / POCKET[0], v = (f - HELD_AT) / POCKET[1], d = Math.hypot(u, v); if (d < 1) { const c = d > 0.02 ? u / d : 1, e = d > 0.02 ? v / d : 0; px = Math.max(IN, Math.min(OUT, MID + c * POCKET[0])); pf = Math.max(0, HELD_AT + e * POCKET[1]); } }
    o.push([r ? x : -x, f, dice(j, r, 5 * m + 2), SMALL + (TALL - SMALL) * dice(j, r, 5 * m + 3), r ? px : -px, pf]);
  } });
  return o.sort((p, q) => p[1] - q[1]);
}

/** `tall` = how big a robot of size 1 is (botmesh.js#BOT_K) */
export function createHordeView(rogue, cap, fx, labels, target, tall = 1, stain = null) {   // (`stain`: what falls here leaves its mark, P4I — streamview.js)
  let of = null, alive = null, dead = null, spots = null, side = null, falls = [], n0 = 0, pocket = 0; const num = [{ f: 0, v: 0, w: 60 }, { f: 0, v: 0, w: 60 }], herd = Array.from({ length: HD.rows }, () => ({})), at = [0, 0], b2 = [0, 0];
  /** how many bodies of row `j`, half `r` still stand, by the rules' own count */
  const bodies = (H, r, j) => { if (H.ph === COMING) return HALF_N; const N = r ? H.b0 : H.a0, full = Math.floor(N * (j + 1) / HD.rows) - Math.floor(N * j / HD.rows), left = rowLeft(H, r, j); return left ? Math.max(1, Math.ceil(HALF_N * left / Math.max(1, full))) : 0; };
  /** it is met for the first time — or in the middle of it, after a refresh: the rows that are left, as they are, nothing falls for it (P4H) */
  const fresh = H => { of = H.i; spots = [0, 1].map(r => Array.from({ length: HD.rows }, (_, j) => placesOf(j, r, H.gap / FP, (r ? 1 : -1) === H.s))); alive = [0, 1].map(r => Int16Array.from({ length: HD.rows }, (_, j) => (j < H.r ? 0 : bodies(H, r, j)))); dead = [0, 1].map(() => Array.from({ length: HD.rows }, () => new Uint8Array(HALF_N))); side = new Int8Array(HD.rows).fill(-1); falls = []; pocket = H.ph === COMING ? 0 : 1; num[0].f = num[1].f = 0; num[0].v = num[1].v = 0; };
  return {
    clear() { of = null; falls = []; },
    /** a row arrived: his side of it is gone, the other half runs past */
    row(e) { if (side) side[e.j] = e.right; },
    /** ONE FRAME: `rn` bodies of the rogues' mesh are taken already → how many now · `y` = the army's distance, `a` the part of a tick · `strays` ← the captured bots */
    frame(run, y, dt, time, a, place, strays, rn, v) {
      const H = run.hd; if (!H || H.ph === WAIT || (H.ph === PAST && of !== H.i)) return rn; if (of !== H.i) fresh(H);
      const told = H.ph !== COMING, q = Math.max(0, 1 - (H.t + a) / RUSH_T), rush = H.ph === COMING ? RUSH * q * Math.sqrt(q) : 0, f0 = j => rowY(H, j) / FP - HD.v * a / FP - y + rush, face = run.cx > 0 ? 1 : 0; let burst = 0, far = 0; if (told) pocket = Math.min(1, pocket + dt * 3);
      const body = (x, f, ph, s, pitch, up = 0) => { if (rn >= cap) return; const o = rn * 4; rn++; rogue.P[o] = x; rogue.P[o + 1] = up; rogue.P[o + 2] = f; rogue.P[o + 3] = ph; rogue.F[o] = 0; rogue.F[o + 1] = tall * s; rogue.F[o + 2] = 0; rogue.F[o + 3] = pitch ? 10 + pitch : 0; };
      for (let j = 0; j < HD.rows; j++) {
        const f = f0(j), come = Math.min(1, (47 - f) / 6), gone = j < H.r; if (f > 47 || f < -9 - H.gap / FP) continue; far = Math.max(far, f);
        for (let r = 0; r < 2; r++) {
          const S = spots[r][j], D = dead[r][j], live = gone ? alive[r][j] : bodies(H, r, j);
          for (; alive[r][j] > live; alive[r][j]--) if (falls.length < FALLS) { const s = S[HALF_N - alive[r][j]]; falls.push({ x: s[0] + (s[4] - s[0]) * pocket, y: f + s[1] + (s[5] - s[1]) * pocket + y, t: -0.05 * Math.random(), z: s[2], s: s[3] }); }
          for (let i = HALF_N - alive[r][j]; i < HALF_N; i++) {
            if (D[i]) continue; const s = S[i], b = f + s[1] + (s[5] - s[1]) * pocket, x = s[0] + (s[4] - s[0]) * pocket; if (b > 47 || b < -9) continue;
            // (the row is his: what is behind its front line goes on + bursts as it reaches him; the other half runs past)
            if (gone && b <= NEAR && b > -1.5 && (side[j] === r || face === r)) { D[i] = 1; if (falls.length < FALLS) falls.push({ x, y: b + y, t: FALL_S * 0.55, z: s[2], s: s[3] }); continue; }
            body(x, b, s[2] * 9 + j, SIZE * s[3] * Math.max(0, Math.min(come, (47 - b) / 6)), 0);
          }
        }
        // (the captured ones: in their pocket behind the thick half's front line, waving — also in a row that runs past him: an empty hole in the flood said nothing)
        const T = H.s > 0 ? 1 : 0; if (told && (!gone || (side[j] === 1 - T && alive[T][j] > 0)) && f < 34 && H.c) { const g = herd[j]; g.x = H.s * MID; g.f = f + HELD_AT; g.n = Math.min(8, freedBy(H, j)); g.t = time; g.id = j; g.s = 1.2 * come; if (g.n) strays.push(g); }
      }
      for (let i = falls.length - 1; i >= 0; i--) { const g = falls[i]; g.t += dt; g.y -= HD.v * 60 / FP * dt * 0.4; const u = Math.max(0, g.t / FALL_S), f = g.y - y; if (u >= 1) { if (burst++ < 7) fx.sparks(3, g.x, 0.4, f, 3.4, FOE.magenta, { up: 3.4, life: 0.36, chunk: i & 1 ? 0.2 : 0 }); if (stain) stain(g.x, g.y); falls.splice(i, 1); continue; } body(g.x, f - 0.5 * u, g.z * 9, SIZE * g.s, 1.45 * u * u + 0.001, 0.12 * Math.sin(u * 3.14)); }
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
