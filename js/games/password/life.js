// THE PASSWORD BY DAY — WHAT LIVES ROUND THE BOARD (the owner, Dec 27 — docs/password.md "THE KOI", "THE LEAVES"): two koi in THE GARDEN's pond, one maple leaf now and then in
// both scenes. All of it under the board, the tag and the keys, in the scene's own scale; nothing here is ever needed to play.
//   THE KOI     koi.js: a fixed calm round, a pure function of the time, its middle on the tag's middle. One small canvas a fish (2x density) that travels by
//               transform, the two drawn in turn, one a frame, each 30 times a second (one canvas over the whole pond cost ten frames of a run); a ring = a tiny one. The pictures scaled to their drawn size once. 120 s without a touch: they slow down and rest, and wake at the next. A guess with a green letter = ONE soft ring.
//               No water between the board and the tray (Safari with its bars, small phones): no koi, no ring.
//   THE LEAF    one at a time in a side strip (never over the board), swaying and turning for 6 to 7 s: keyframes the compositor plays by itself. In the garden it lands on the
//               water (a ring, a drift), at the shrine on the ground over the tray; then it fades.
// Nothing runs hidden, with Reduce Motion (the koi stand still, no leaf), on an end screen or by night.
//   createLife({ off, random }) → { el, load(), layout(fit, tagMid), run('garden' | 'shrine' | null), hold(), ring(), touch(), destroy(), … (the tests' hooks) }
import { h, reducedMotion } from '../../ui/dom.js';
import { LIFE, PX_PT } from './art.js';
import { dayScene, trayOf, COMP_W } from './fit.js';
import { drawKoi, sOf, lengthOf, TRACK } from './koi.js';

const W0 = 402, MID = 584.5, POND = Object.freeze({ y: 500, h: 160 });            // (koi.js's own page: 402 wide, the tag's middle, the pond's window)
export const KOI = Object.freeze({ len: Object.freeze([74, 66]), alpha: 1, density: 2, frame: 31, idle: 120, slow: 6, wake: 1.6 });
export const RING = Object.freeze({ ms: 1600, from: 10, to: 44, line: 1.25, alpha: 0.35, flat: 0.36 });
export const LEAF = Object.freeze({ size: 20, garden: Object.freeze([20, 35]), shrine: Object.freeze([35, 60]), first: 15, fall: Object.freeze([6, 7]) });
const WATER = 1880;   // (picture px: a tray's line over this shows no water to swim in)
/** PURE: is there water to show at this fit? */
export const hasWater = fit => trayOf(fit).y / dayScene(fit).c * PX_PT >= WATER;
/** PURE: a ring's look at the share p of its life */
export const ringAt = p => ({ w: RING.from + (RING.to - RING.from) * (1 - (1 - p) ** 2.2), a: RING.alpha * (1 - p) ** 1.5 * Math.min(1, p * 12) });
/** PURE: a height on the screen (402-wide pt) → the same one on koi.js's own page, where the tag's middle always lies at MID (tagMid = where it lies on this screen) */
export const onPage = (y, tagMid) => y - tagMid + MID;
/**
 * PURE: one leaf's whole way as keyframes. o = { x, side (1 = to the right: which way it drifts), y0, y1, fall (s), how: 'water' | 'ground' | 'air', turn, r (0..1) } in 402-wide pt → { frames, ms, land }
 *   'water' = it lands, drifts, fades · 'ground' = it settles, lies a moment, fades · 'air' = it is gone before it reaches the tray
 */
export function leafWay({ x, side, y0, y1, fall, how, turn = 1, r = 0 }) {
  const lie = how === 'air' ? 0 : how === 'water' ? 5.2 : 4.6, all = fall + lie, n = 72, frames = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n * all, p = Math.min(1, t / fall), q = Math.max(0, t - fall), down = Math.min(1, Math.max(0, (t - fall + 0.7) / 0.7)), sw = 1 - down ** 2;   // (down: it lies down over its last 0.7 s)
    const a = t * 2.3 + r * 6, X = x + Math.sin(a) * 6.5 * sw + (how === 'water' ? side * 9 * (1 - Math.exp(-q / 3)) : 0);
    const Y = y0 + (y1 - y0) * (p + 0.012 * Math.sin(2 * a) * (1 - p) * Math.min(1, p * 8)) + (how === 'water' ? 1.5 * Math.sin(q * 1.4) * Math.min(1, q) * 0.5 : 0);
    const rot = r * 360 + turn * (Math.min(t, fall) * 34 + (how === 'water' ? q * 4 : 0)) + Math.cos(a) * 22 * sw, flat = how === 'air' ? 1 : 1 - 0.42 * down, side3 = 1 - 0.38 * sw * (0.5 - 0.5 * Math.cos(t * 1.9 + r * 4));
    const o = Math.min(1, t / 0.7, how === 'air' ? Math.max(0, (fall - t) / 1.4) : Math.max(0, (all - t) / 1.8));
    frames.push({ offset: i / n, X, Y, transform: '', opacity: o.toFixed(3), rot, flat, side3 });
  }
  return { frames, ms: all * 1000, land: how === 'air' ? 0 : fall * 1000 };
}

export function createLife({ off = false, random = Math.random } = {}) {
  const swim = [0, 1].map(() => h('canvas.pw-koi')), ripples = [0, 1, 2].map(() => h('canvas.pw-ring')), pond = h('i.pw-pond', swim, ripples), leaf = h('canvas.pw-leaf'), el = h('div.pw-day.pw-life', { 'aria-hidden': 'true' }, pond, leaf);
  const G = new Map([...swim, ...ripples].map(c => [c, c.getContext('2d')])), g = [...G.values()].every(Boolean), drawn = [0, 0], tmps = [{}, {}];   // (tmps: koi.js's own helper canvases, a pair a fish)
  let fit = null, k = 1, ox = 0, mid = 0, water = false, atlas = null, leaves = null, fish = null, baked = '', scene = null, gone = false, held = false;
  let raf = 0, last = 0, hushed = 0, T = 20 + random() * 200, speed = 1, touched = 0, rings = [], leafT = 0, fall = null, landT = 0, stopT = 0;
  const still = () => reducedMotion(), seen = () => document.visibilityState !== 'hidden';
  const cv = (w, hh) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(hh)) });
  /** the two fish at their drawn size (once a size) */
  function bake() {
    if (!g || !atlas || !fit || !water) return;
    const M = KOI.density * k, key = M.toFixed(3); if (baked === key) return; baked = key;
    const cut = ([x, y, w, hh], j, m = M) => { const c = cv(KOI.len[j] * m * 3 / 7, KOI.len[j] * m), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(atlas, x, y, w, hh, 0, 0, c.width, c.height); return c; };
    fish = [0, 1].map(j => ({ pic: cut(LIFE.koi[j], j), shade: cut(LIFE.shade[j], j, M / 2) }));   // (the shade is blurred and at 14 %: half the density)
  }
  /** the three leaves at their drawn size (once a size: a leaf in play decodes nothing) */
  function cutLeaves() {
    if (!g || !atlas || !leaf.width || (leaves && leaves[0].width === leaf.width)) return;
    leaves = LIFE.leaf.map(([x, y, w, hh]) => { const c = cv(leaf.width, leaf.width), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(atlas, x, y, w, hh, 0, 0, c.width, c.height); return c; });
  }
  const wipe = () => { for (const [c, q] of G) if (q) q.clearRect(0, 0, c.width, c.height); };
  /** a small canvas with its middle at (x, y) pt of koi.js's page, on whole css px → its top left in pt */
  function carry(c, x, y) {
    const M = KOI.density * k, D = KOI.density, X = Math.round((x * M - c.width / 2) / D), Y = Math.round(((y - POND.y) * M - c.height / 2) / D);
    c.style.transform = `translate3d(${X}px, ${Y}px, 0)`;
    return { ox: X * D / M, oy: POND.y + Y * D / M };
  }
  function drawFish(j, now) {
    drawn[j] = now;
    const c = swim[j], n = TRACK.pts.length, s = (sOf(TRACK, j, T) - KOI.len[j] / 2) / lengthOf(TRACK), p = TRACK.pts[Math.floor(((s % 1) + 1) % 1 * n) % n], at = carry(c, p[0], p[1]);
    G.get(c).clearRect(0, 0, c.width, c.height);
    drawKoi(G.get(c), j, T, fish[j].pic, fish[j].shade, tmps[j], { len: KOI.len[j], alpha: KOI.alpha, m: KOI.density * k, ...at });
  }
  function drawRings(now) {
    const M = KOI.density * k;
    for (const r of rings) {
      const q = G.get(r.c), p = (now - r.at) / RING.ms, { ox, oy } = carry(r.c, r.x, r.y);
      q.clearRect(0, 0, r.c.width, r.c.height); if (p >= 1) continue;
      const { w, a } = ringAt(p);
      q.beginPath(); q.ellipse((r.x - ox) * M, (r.y - oy) * M, w / 2 * M, w / 2 * RING.flat * M, 0, 0, 7); q.lineWidth = RING.line * M; q.strokeStyle = `rgba(255, 243, 214, ${a.toFixed(3)})`; q.stroke();
    }
    rings = rings.filter(r => now - r.at < RING.ms);
  }
  function draw() {
    wipe();
    if (!g || scene !== 'garden' || !water) return;   // (no canvas to be had — iOS over its memory: nothing lives here, the game goes on)
    const now = performance.now();
    if (fish) for (const j of [0, 1]) drawFish(j, now);
    drawRings(now);
  }
  const live = () => scene === 'garden' && water && !gone && seen() && !still();
  function tick(now) {
    raf = 0;
    if (!live()) return;
    const dt = Math.max(0, Math.min(100, now - last)), idle = (now - touched) / 1000 - KOI.idle, want = idle < 0 ? 1 : Math.max(0, 1 - idle / KOI.slow);
    last = now;
    speed = want > speed ? Math.min(want, speed + dt / 1000 / KOI.wake) : want;
    T += dt / 1000 * speed;
    const j = drawn[0] <= drawn[1] ? 0 : 1;   // (never both in one frame: the keys come first)
    if (now >= hushed) {   // (a frame that draws a key or a tile draws no fish: they swim on, and are drawn a moment later)
      if (g && fish && now - drawn[j] >= KOI.frame) drawFish(j, now);
      if (g && rings.length) drawRings(now);
    }
    if (speed <= 0 && !rings.length) return;   // (they rest: no loop until the next touch)
    raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && live()) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  const rest = () => { cancelAnimationFrame(raf); raf = 0; };

  // ---------------------------------------------------------------- THE LEAF
  const between = ([a, b]) => a + (b - a) * random();
  function next(s) { clearTimeout(leafT); leafT = 0; if (!scene || off || gone || still()) return; leafT = setTimeout(() => { leafT = 0; if (seen() && !held) drop(); next(between(LEAF[scene || 'garden']) + LEAF.fall[1]); }, s * 1000); }
  function drop(o = {}) {
    if (fall || !leaves || !fit || !leaf.animate || !scene) return false;
    const tray = trayOf(fit).y / k, side = o.side || (random() < 0.5 ? -1 : 1), wet = scene === 'garden' && water, how = scene === 'shrine' ? 'ground' : wet ? 'water' : 'air';
    const x = (side < 0 ? 0 : W0) - side * between([18, 28]), y0 = (fit.safeT || 0) / k + 66, y1 = how === 'water' ? Math.min(tray - 15, mid / k + between([-14, 18])) : how === 'ground' ? tray - 9 : tray - 26;
    const way = leafWay({ x, side: -side, y0, y1, fall: between(LEAF.fall), how, turn: random() < 0.5 ? -1 : 1, r: random() });
    const q = leaf.getContext('2d'); q.clearRect(0, 0, leaf.width, leaf.height); q.drawImage(leaves[o.kind ?? Math.floor(random() * 3) % 3], 0, 0);
    if (how === 'ground') { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(96, 0, 14, 0.42)'; q.fillRect(0, 0, leaf.width, leaf.height); q.globalCompositeOperation = 'source-over'; }   // (at the shrine a deeper red: it reads in front of the orange post)
    const half = LEAF.size / 2, frames = way.frames.map(f => ({ offset: f.offset, opacity: f.opacity, transform: `translate3d(${(ox + (f.X - half) * k).toFixed(2)}px, ${((f.Y - half) * k).toFixed(2)}px, 0) scale(1, ${f.flat.toFixed(3)}) rotate(${f.rot.toFixed(1)}deg) scale(${f.side3.toFixed(3)}, 1)` }));
    const a = fall = leaf.animate(frames, { duration: way.ms, easing: 'linear', fill: 'both' });
    a.way = way; const end = () => { if (fall === a) { fall = null; a.cancel(); } }; a.finished.then(end, () => {});
    if (how === 'water') landT = setTimeout(() => { if (fall === a) ringAtPt(way.frames.find(f => f.offset * way.ms >= way.land).X, onPage(y1 + 1, mid / k)); }, way.land);
    return true;
  }
  const noLeaf = () => { clearTimeout(leafT); clearTimeout(landT); leafT = 0; if (fall) { const a = fall; fall = null; a.cancel(); } };
  /** a ring at a place of koi.js's own page (its y: the tag's middle = MID) */
  function ringAtPt(x, y) { if (off || !g || !live() || held) return; const c = ripples.find(c => !rings.some(r => r.c === c)); if (!c) return; rings.push({ x, y, c, at: performance.now() }); wake(); }

  function onSee() { if (seen()) { touched = performance.now(); wake(); } else { rest(); rings = []; for (const c of ripples) c.width = c.width; if (fall) { const a = fall; fall = null; clearTimeout(landT); a.cancel(); } } }
  document.addEventListener('visibilitychange', onSee);
  return {
    el,
    /** the pictures (by day only) */
    load() { if (off || atlas) return Promise.resolve(); const i = new Image(); i.decoding = 'async'; i.src = LIFE.src; return (i.decode ? i.decode() : Promise.resolve()).then(() => { if (gone) return; atlas = i; bake(); cutLeaves(); draw(); wake(); }).catch(() => {}); },
    /** the fit (a resize only); tagMid = the tag's middle on the screen */
    layout(f, tagMid) {
      fit = f; const d = dayScene(f); k = d.w / W0; ox = d.x; mid = tagMid; water = hasWater(f);
      const M = KOI.density * k, size = (c, w, hh) => { w = Math.ceil(w * M / 2) * 2; hh = Math.ceil(hh * M / 2) * 2; if (c.width === w && c.height === hh) return; c.width = w; c.height = hh; c.style.width = `${w / KOI.density}px`; c.style.height = `${hh / KOI.density}px`; };
      swim.forEach((c, j) => size(c, KOI.len[j] * 1.45 + 32, KOI.len[j] * 1.45 + 32)); for (const c of ripples) size(c, RING.to + 6, RING.to * RING.flat + 6);
      Object.assign(pond.style, { left: `${ox}px`, top: `${(tagMid - (MID - POND.y) * k).toFixed(2)}px`, width: `${W0 * k}px`, height: `${POND.h * k}px` });
      const s = LEAF.size * k, p = Math.round(s * Math.min(3, globalThis.devicePixelRatio || 1)); if (leaf.width !== p) leaf.width = leaf.height = p;
      leaf.style.width = leaf.style.height = `${s.toFixed(2)}px`;
      if (fall) { const a = fall; fall = null; a.cancel(); }
      bake(); cutLeaves(); draw(); wake();
    },
    run(s) {
      if (off || gone) return;
      held = false;
      if (s === scene) return;
      const was = scene; scene = s; clearTimeout(stopT); noLeaf(); rings = [];
      if (!s) { stopT = setTimeout(() => { rest(); wipe(); }, was ? 480 : 0); return; }   // (it fades with css, then nothing is left on it)
      touched = performance.now(); speed = 1; rest(); draw(); wake();
      next(s === 'shrine' ? LEAF.first : between(LEAF.garden));
    },
    /** a flight starts: everything here goes with the board (view.js fades `el`); no new leaf, no ring */
    hold() { held = true; hushed = performance.now() + 400; clearTimeout(leafT); leafT = 0; },
    /** the soft ring of a guess with a green letter, beside the tag */
    ring() { const side = random() < 0.5 ? -1 : 1; ringAtPt(W0 / 2 + side * between([106, 132]), MID + between([-14, 16])); },
    touch() { touched = performance.now(); hushed = touched + 50; wake(); },
    /** the game has a frame's work of its own now (a tile lands, the keys change colour): no fish is drawn for `ms` */
    hush(ms = 60) { hushed = Math.max(hushed, performance.now() + ms); },
    drop, state: () => ({ scene, water, loop: !!raf, T, speed, rings: rings.length, leaf: !!fall, waits: !!leafT, held }),
    /** the tests: the koi at a fixed time, standing */
    at(t) { T = t; rest(); draw(); },
    age(s) { touched = performance.now() - s * 1000; },
    fall: () => fall,
    destroy() { gone = true; rest(); noLeaf(); clearTimeout(stopT); document.removeEventListener('visibilitychange', onSee); },
  };
}
