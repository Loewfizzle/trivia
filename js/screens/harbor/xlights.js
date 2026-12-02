// CITY 2.0 — THE HARBOR, PART 11a-2: THE SPEAKEASY's CHRISTMAS STRINGS (the first of Christmas — core/harbor-xmas.js). Big old-fashioned
// C9 bulbs (red, green, gold, blue, orange) on a dark green wire, swagged in shallow scallops along every upper sill, under the cornice
// and along the awning's edge. By day the coloured glass catches the light; after dark each lit bulb glows with a soft halo. Drawn two ways
// with ONE painter: while the Black Friday crew hangs them (core/harbor-crew.js#PLAN.xlights → workers.js: each string as far as it's
// hung) and every evening after (scene.js: all of them).
// THE CHRISTMAS RAMP (Dec 2 2026 — core/harbor-holiday.js#xmasRamp, docs/harbor.md "THE CHRISTMAS RAMP"): the night's share of the STRANDS lit (whole runs of
// a string — xlRuns), BOTTOM-UP (the awning, the lower windows, the upper ones, the cornice; left → right on a row) — the rest hang dark. THE CHRISTMAS LIGHT RULE: the halo is ONE baked glow a
// colour (drawn with its alpha), the geometry is cached a camera, the colours a step — nothing allocated in a running frame.
import { SPEAK_V } from '../../core/harbor-speakeasy.js';
import { xlightSegments } from '../../core/harbor-xmas.js';
import { rampRanks } from '../../core/harbor-holiday.js';
import { safeCtx } from '../../ui/canvas-safe.js';

const TAU = Math.PI * 2;
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const BULBS = [[255, 52, 44], [40, 214, 92], [255, 190, 52], [64, 120, 255], [255, 128, 36]];
/** the bulbs' size (wall units: exaggerated a little so they read on a phone) + the halo's reach after dark */
const XL = Object.freeze({ r: 0.085, len: 0.15, halo: 0.42, hook: 1.05 });
/** THE RAMP's STRANDS (a string's runs, switched on whole): the awning's string in two, a sill's in two (each from its own end), the cornice's in four */
const RUNS = g => (g.awning ? 2 : g.id === 'cornice' ? 4 : 2);
/** the colour steps (a bulb's light, the night) the cached fills are made at */
const QL = 32, QD = 32;

/** every string fully hung */
export const XL_ALL = Object.freeze(new Proxy({}, { get: () => 1 }));

// ---- THE LAYOUT (once a building): the segments, every bulb's place along its wire, its colour, its RANK in the ramp's order
let LY = null;
function layoutOf(s) {
  if (LY && LY.x0 === s.x0 && LY.z0 === s.z0) return LY;
  const aw = s.awning, segs = xlightSegments(s.windows, s.rows, SPEAK_V.cornice[0], aw ? { u0: aw.u0, u1: aw.u1, v: aw.y1 - 0.36 } : null);
  let N = 0; for (const g of segs) N += g.n;
  const seg0 = new Int16Array(segs.length + 1), bu = new Float32Array(N), ci = new Uint8Array(N), run = new Int16Array(N), rank = new Int16Array(N), hs = new Float32Array(segs.length);
  const ry = [], rx = [];
  let b = 0;
  segs.forEach((g, j) => {
    seg0[j] = b; const span = g.u1 - g.u0, nr = RUNS(g), r0 = ry.length; hs[j] = span / Math.max(1, Math.round(span / XL.hook));
    for (let q = 0; q < nr; q++) { ry.push(g.v); rx.push(g.u0 + span * q / nr); }
    for (let i = 0; i < g.n; i++, b++) { bu[b] = g.u0 + (i + 0.5) / g.n * span; ci[b] = (i + (g.floor || 0) * 2 + (g.win || 0)) % BULBS.length; run[b] = r0 + Math.floor(i * nr / g.n); }
  });
  seg0[segs.length] = N;
  // (THE RAMP's ORDER: whole STRANDS — a run of a string — bottom-up, left → right on a row; every bulb of a strand at its strand's rank)
  const R = ry.length, rr = rampRanks(ry, rx, new Int16Array(R));
  for (let k = 0; k < N; k++) rank[k] = rr[run[k]];
  LY = { x0: s.x0, z0: s.z0, segs, N, R, seg0, bu, ci, rank, hs, px: new Float32Array(N), py: new Float32Array(N), cam: null, F: 0, VPX: 0, VPY: 0, CAMH: 0 };
  return LY;
}
/** a segment's wire height at u (the scallops) */
const vOf = (g, hs, u) => { const f = ((u - g.u0) / hs) % 1; return g.v - g.sag * Math.sin(Math.PI * f); };
const zOf = (g, s) => (g.awning ? s.awning.z - 0.04 : s.z0 - 0.07);
/** the bulbs' screen places — again only when the camera moves */
function placeOf(Y, cam, s) {
  if (Y.cam === cam && Y.F === cam.F && Y.VPX === cam.VPX && Y.VPY === cam.VPY && Y.CAMH === cam.CAMH) return;
  Y.cam = cam; Y.F = cam.F; Y.VPX = cam.VPX; Y.VPY = cam.VPY; Y.CAMH = cam.CAMH;
  for (let j = 0; j < Y.segs.length; j++) {
    const g = Y.segs[j], z = zOf(g, s);
    for (let b = Y.seg0[j]; b < Y.seg0[j + 1]; b++) { const u = Y.bu[b], v = vOf(g, Y.hs[j], u) - 0.03; Y.px[b] = cam.VPX + cam.F * (s.x0 + u) / z; Y.py[b] = cam.VPY + cam.F * (cam.CAMH - v) / z; }
  }
}

// ---- THE COLOURS (made once a step, then reused): the glass at a light level × the night, the wire + the glint by the night
const FILL = new Array(BULBS.length * (QL + 1) * (QD + 1)), WIRE = new Array(QD + 1), GLINT = new Array(QD + 1);
function fillOf(c, ql, qd) {
  const k = (c * (QL + 1) + ql) * (QD + 1) + qd; let f = FILL[k];
  if (f === undefined) {
    const lit = ql / QL, dark = qd / QD, day = 1 - dark, col = BULBS[c];
    const ch = j => { const base = col[j] * (0.55 + 0.35 * day) * (1 - 0.6 * dark * (1 - lit)), on = Math.min(255, col[j] * 0.55 + 140); return (base + (on - base) * lit) | 0; };
    f = FILL[k] = `rgb(${ch(0)},${ch(1)},${ch(2)})`;
  }
  return f;
}
const wireOf = qd => WIRE[qd] || (WIRE[qd] = (() => { const day = 1 - qd / QD; return `rgba(${Math.round(30 + 30 * day)},${Math.round(52 + 40 * day)},${Math.round(36 + 26 * day)},0.95)`; })());
const glintOf = qd => GLINT[qd] || (GLINT[qd] = `rgba(255,255,255,${(0.55 * (1 - qd / QD)).toFixed(3)})`);
// ---- THE HALO: one baked glow a colour (the old live gradient at full light: its alpha now = the bulb's light)
let HALO = null;
function haloOf(c) {
  if (!HALO) {
    HALO = [];
    for (const col of BULBS) {
      const cv = typeof document !== 'undefined' ? document.createElement('canvas') : null; if (!cv) { HALO.push(null); continue; }
      cv.width = cv.height = 64; const x = safeCtx(cv); if (!x) { HALO.push(null); continue; }
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},0.5)`); g.addColorStop(0.35, `rgba(${col[0]},${col[1]},${col[2]},0.16)`); g.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
      x.fillStyle = g; x.fillRect(0, 0, 64, 64); HALO.push(cv);
    }
  }
  return HALO[c];
}

/** THE CHRISTMAS RAMP → how many strands are lit tonight (whole: at least one; all of them from the full share) — the caller eases toward it */
export function xlRuns(s, share) { const Y = layoutOf(s); return share >= 1 ? Y.R : Math.max(1, Math.round(clamp01(share) * Y.R)); }
/** the strands in the ramp's order (tests + debug): [{ id (its string), rank, n (its bulbs) }] by rank */
export function xlOrder(s) {
  const Y = layoutOf(s), out = [];
  for (let j = 0; j < Y.segs.length; j++) for (let b = Y.seg0[j]; b < Y.seg0[j + 1]; b++) { const q = out.find(o => o.rank === Y.rank[b]); if (q) q.n++; else out.push({ id: Y.segs[j].id, rank: Y.rank[b], n: 1 }); }
  return out.sort((a, b) => a.rank - b.rank);
}
/** the last paint (debug: __district.harbor().xmas) */
export const XL_STAT = { n: 0, runs: 0, lit: 0, on: 0 };

/**
 * paint the strings: prog[id] = the share of each string hung (0..1; XL_ALL = all of them); o: { lit 0..1 (switched on × the power),
 * dark 0..1 (the night: unlit glass goes dim), runs (THE CHRISTMAS RAMP: the strands lit, bottom-up — xlRuns(), eased by the caller; a strand between
 * two whole numbers is fading in; none = all) }
 */
export function paintXLights(c, cam, s, prog, o) {
  const Y = layoutOf(s), lit = clamp01(o.lit || 0), dark = clamp01(o.dark || 0), day = 1 - dark, qd = Math.round(dark * QD), all = prog === XL_ALL;
  const litN = o.runs == null ? Y.R : o.runs, a0 = c.globalAlpha;
  placeOf(Y, cam, s);
  let nLit = 0;
  c.save(); c.lineCap = 'round';
  for (let j = 0; j < Y.segs.length; j++) {
    const g = Y.segs[j], k = all ? 1 : clamp01(prog[g.id] || 0);
    if (k <= 0.001) continue;
    const z = zOf(g, s), sp = cam.F / z, span = g.u1 - g.u0, hs = Y.hs[j];
    // (the hung part runs from its start side: g.from 0 = left → right, 1 = right → left)
    const ua = g.from ? g.u1 - span * k : g.u0, ub = g.from ? g.u1 : g.u0 + span * k;
    // the wire: scallop by scallop
    c.strokeStyle = wireOf(qd); c.lineWidth = Math.max(0.55, 0.028 * sp);
    c.beginPath();
    const steps = Math.max(6, Math.ceil((ub - ua) / 0.12));
    for (let i = 0; i <= steps; i++) { const u = ua + (ub - ua) * i / steps, x = cam.VPX + cam.F * (s.x0 + u) / z, y = cam.VPY + cam.F * (cam.CAMH - vOf(g, hs, u)) / z; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    c.stroke();
    // the bulbs, hanging from the wire (pointing down), in their colours — lit in the ramp's order
    const rr = Math.max(0.7, XL.r * sp), ln = Math.max(1.1, XL.len * sp);
    for (let b = Y.seg0[j]; b < Y.seg0[j + 1]; b++) {
      const u = Y.bu[b]; if (u < ua - 1e-6 || u > ub + 1e-6) continue;
      const x = Y.px[b], y = Y.py[b], bl = lit * clamp01(litN - Y.rank[b]);
      // the socket
      c.fillStyle = 'rgba(28,44,30,0.95)'; c.fillRect(x - rr * 0.55, y - rr * 0.2, rr * 1.1, rr * 0.7);
      // the glass: unlit — the colour in daylight (dim after dark); lit — a hot core
      c.fillStyle = fillOf(Y.ci[b], Math.round(bl * QL), qd);
      c.beginPath(); c.ellipse(x, y + ln * 0.45, rr, ln * 0.55, 0, 0, TAU); c.fill();
      if (day > 0.3 && bl < 0.5) { c.fillStyle = glintOf(qd); c.beginPath(); c.arc(x - rr * 0.35, y + ln * 0.3, Math.max(0.35, rr * 0.3), 0, TAU); c.fill(); }
      if (bl > 0.02) nLit++;
    }
  }
  // after dark: each lit bulb's halo on the wall + the air ('lighter') — the baked glow, its alpha = the bulb's light
  if (nLit) {
    c.globalCompositeOperation = 'lighter';
    for (let j = 0; j < Y.segs.length; j++) {
      const g = Y.segs[j], k = all ? 1 : clamp01(prog[g.id] || 0); if (k <= 0.001) continue;
      const z = zOf(g, s), sp = cam.F / z, span = g.u1 - g.u0, ua = g.from ? g.u1 - span * k : g.u0, ub = g.from ? g.u1 : g.u0 + span * k, R = XL.halo * sp, ln = Math.max(1.1, XL.len * sp);
      for (let b = Y.seg0[j]; b < Y.seg0[j + 1]; b++) {
        const u = Y.bu[b]; if (u < ua - 1e-6 || u > ub + 1e-6) continue;
        const bl = lit * clamp01(litN - Y.rank[b]), h = bl > 0.02 ? haloOf(Y.ci[b]) : null; if (!h) continue;
        c.globalAlpha = a0 * bl; c.drawImage(h, Y.px[b] - R, Y.py[b] + ln * 0.5 - R, R * 2, R * 2);
      }
    }
  }
  c.restore();
  XL_STAT.n = Y.N; XL_STAT.runs = Y.R; XL_STAT.on = +litN.toFixed(3); XL_STAT.lit = nLit;
  return nLit;
}
