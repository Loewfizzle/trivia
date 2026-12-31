// THE PASSWORD, NORDHOUSE — WHAT MOVES (the owner, Dec 31 — docs/password.md "NORDHOUSE", RUN B). THE BEACH: the waves, the sun going down, its glitter on the water, two faint clouds, a gull now and
// then. THE BONFIRE: the flames, their glow on the sand, the owl. All of it lies INSIDE its own scene's layer (scene.js hands it over: dress()), so it scales, slides + fades with the painting, under the
// board, the sign, the tag + the keys. life.js's interface; nothing here is ever needed to play.
//   · Everything but the fire + the owl = keyframes the compositor plays by itself (transform + opacity only): no key ever stops it. Their places are shares of their own boxes: a resize moves nothing.
//   · THE FIRE + THE OWL = one small canvas each, fed from a sheet of cut-out frames (scripts/password-nordhouse/build.py), two neighbours blended; at most 30 draws a second (the fire 20), never both in one frame, and
//     they step aside while the game has work of its own (hush): the last frame stands.
//   · THE STILL PICTURE of run A = the first moment of every movement: nothing jumps as it starts. Not loaded yet = that still picture. Reduce Motion, a hidden page, an end screen, the night: nothing runs.
//   createNhLife({ off, random }) → { el, dress(name, pieces), load(), ahead(), layout(fit), run('beach' | 'woods' | null, { over }), dusk(), hush(), touch(), free(), at(s), state(), destroy(), … }

import { h, reducedMotion } from '../../ui/dom.js';
import { PIC_W, PIC_H } from './art.js';
import { NH_LIFE } from './nordhouse-set.js';
import { slideOf, sunDownOf, dayScene } from './fit.js';

// (⚠ plain linear keyframes, never steps(): with steps Safari plays an animation on the page's own thread, where every key gets in its way)
const clamp = v => Math.max(0, Math.min(1, v)), soft = v => { v = clamp(v); return v * v * (3 - 2 * v); }, pc = v => `${(v * 100).toFixed(3)}%`;

// ---- THE WAVES: two copies of the one wave, 16 s each, half a round apart. Up the sand in 4.2 s, a short rest, 7.3 s back while it fades. The still picture = copy one at its highest point
export const WAVE = Object.freeze({ round: 16, up: 4.2, rest: 0.3, back: 7.3, box: Object.freeze([-34, 1530, 1144, 630]) });
/** PURE: a copy (0 | 1) at the second q of its round → { x, y (shares of its box), sx, sy, o } */
export function waveAt(q, copy = 0) {
  const d = q - WAVE.up, run = d < 0 ? 1 - (1 - q / WAVE.up) ** 2.2 : 1 - 0.6 * soft((d - WAVE.rest) / WAVE.back);
  const o = q < 1.2 ? soft(q / 1.2) : d < 1.6 ? 1 : 1 - soft((d - 1.6) / 5.8);
  return { x: (copy ? -46 : 0) / WAVE.box[2], y: (150 * (run - 1) - (copy ? 22 : 0)) / WAVE.box[3], sx: copy ? 1.09 / 1.04 : 1, sy: 0.8 + 0.2 * run, o };
}
const waveCss = w => ({ transform: `translate(${pc(w.x)}, ${pc(w.y)}) scale(${w.sx.toFixed(5)}, ${w.sy.toFixed(5)})`, opacity: w.o.toFixed(4) });
/** PURE: a copy's whole round as keyframes */
export function waveFrames(copy = 0) {
  const at = new Set([1.2, WAVE.up, WAVE.up + WAVE.rest, WAVE.up + 1.6, WAVE.up + 7.4]); for (let q = 0; q <= WAVE.round; q += 0.25) at.add(q);
  return [...at].sort((a, b) => a - b).map(q => ({ offset: q / WAVE.round, ...waveCss(waveAt(q, copy)) }));
}
// ---- THE SUN: from where it rests on this screen (fit.js#sunDownOf) down to 66 picture px in 150 s, then it stays
export const SUN = Object.freeze({ low: 66, s: 150, clip: 623, box: 600, set: 250, down: 1600, ease: 'cubic-bezier(0.35, 0, 0.6, 1)' });
export const sunWay = fit => Math.max(0, SUN.low - sunDownOf(fit));
// ---- THE CLOUDS: [x from, x to (its right end meets the first pines there, about x 850), y, w, h, how strong, px a second, how far before the end it starts to fade, where it stands at the start]
export const CLOUDS = Object.freeze([[-860, 13, 70, 900, 193, 0.5, 9, 250, -400], [-620, 243, 250, 680, 146, 0.38, 14, 230, -130]]);
export function cloudFrames([x0, x1, , w, , o, , fade]) { const x = v => ({ transform: `translateX(${pc(v / w)})` }), n = (x1 - fade - x0) / (x1 - x0); return [{ offset: 0, ...x(x0), opacity: o }, { offset: n, ...x(x1 - fade), opacity: o }, { offset: 1, ...x(x1), opacity: 0 }]; }
// ---- THE GULL: 13 s across, every 34 s, on a tall page only: in under BACK (picture y 360), a slow climb once it is past it, gone before the pines (its beak at x 900)
export const GULL = Object.freeze({ box: Object.freeze([0, 0, 150, 90]), way: 13, every: 34, first: 6, y: 360, end: 900 });
export const gullFits = fit => fit.H / fit.W >= 2 && slideOf(fit) < 40 && !dayScene(fit).wide;
/** PURE: the gull at the second t of its way → { x, y, turn, o } (its left top, picture px) */
export function gullAt(t) {
  const [, , w] = GULL.box, x = -w - 10 + (GULL.end + 10) * t / GULL.way, s = Math.sin(t * 1.3), up = Math.max(0, t - 4);
  return { x, y: GULL.y + s * (t < 4 ? 6 : 6 + 8 * soft((t - 4) / 2)) - 13 * up * soft(up / 3), turn: -4 + s * 3, o: 1 - soft((x + w - 760) / (GULL.end - 760)) };
}
export function gullFrames() {
  const [, , w, hh] = GULL.box, f = [], one = (offset, g) => ({ offset, transform: `translate(${pc(g.x / w)}, ${pc(g.y / hh)}) rotate(${g.turn.toFixed(2)}deg)`, opacity: g.o.toFixed(3) });
  for (let i = 0; i <= 52; i++) f.push(one(i / 52 * GULL.way / GULL.every, gullAt(i / 52 * GULL.way)));
  return [...f, one(1, { ...gullAt(GULL.way), o: 0 })];
}
// ---- THE GLITTER on the light path: 34 flecks on five canvases, painted once; each canvas twinkles at its own speed (s a round · where it stands at the start)
export const GLITTER = Object.freeze({ box: Object.freeze([66, 616, 248, 936]), density: 0.5, rounds: Object.freeze([[2.3, 0.1], [2.9, 0.55], [2.6, 0.8], [3.3, 0.3], [2.1, 0.65]].map(Object.freeze)) });
export const flecks = Array.from({ length: 34 }, (_, i) => { const y = (i / 34) ** 1.25, s = 0.4 + 0.6 * ((i * 37 % 11) / 11), x = Math.sin(i * 7.3); return { on: i % 5, x: 190 + x * (16 + y * 52), y: 632 + y * 820, w: 14 + y * 30 * s, h: 1.6 + y * 2.2, a: 0.55 - 0.3 * y }; });
export const glintFrames = () => Array.from({ length: 21 }, (_, i) => ({ offset: i / 20, opacity: Math.max(0, Math.sin(i / 20 * Math.PI * 2)).toFixed(3) }));
// ---- THE GLOW: a plain warm gradient over the sand round the fire; 12 s of flicker that close
export const GLOW = Object.freeze({ box: Object.freeze([-330, 1350, 1100, 820]), s: 12 });
export const glowAt = t => { const w = Math.PI * 2 / GLOW.s; return 0.72 + 0.16 * Math.sin(10 * w * t) + 0.1 * Math.sin(22 * w * t + 1) + 0.07 * Math.sin(4 * w * t); };
export const glowFrames = () => Array.from({ length: 145 }, (_, i) => ({ offset: i / 144, opacity: glowAt(i / 144 * GLOW.s).toFixed(3) }));
// ---- THE OWL: first after 5 s, then a rest of 7 to 13 s. Its eyes are open while it rests (the painting's own: nothing is drawn)
export const OWL = Object.freeze({ first: 5, rest: Object.freeze([7, 13]), in: 0.3, turn: Object.freeze([9, 28]) });   // (turn: the cells of the two turns)
/** PURE: the owl at the second u of its move → [cell, next cell, how much of the next, how strong all of it] or null (it rests). The blink + the last pictures melt into each other; while the head turns
 *  one picture follows the other (two blended ones show two eyes side by side) */
export function owlAt(u) {
  const { at, melt, len } = NH_LIFE.owl; if (u <= 0 || u >= len) return null;
  const a = u < melt ? soft(u / OWL.in) : 1 - soft((u - melt) / (len - melt)); let i = 0; while (i < at.length - 1 && at[i + 1][0] <= u) i++;
  const [t0, c0] = at[i], [t1, c1] = at[i + 1] || at[i]; return [c0, c1, u <= t0 || t1 <= t0 || c0 === c1 || (c0 >= OWL.turn[0] && c0 < OWL.turn[1]) ? 0 : (u - t0) / (t1 - t0), a];
}
export const FRAME = Object.freeze([47, 31]);   // (ms between two draws: the fire on every third frame of a 60 Hz screen: its film has 10 pictures a second · the owl, while it turns, on every second)
const FADE = 400, REST = 900;  // (the end screen: the flames, the sky fade · the wave runs to where the still picture has it)

const cv = (cls, w, hh) => { const c = h(`canvas.${cls}`); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(hh)); return c; };
const boxed = (e, [x, y, w, hh]) => (Object.assign(e.style, { left: `${(x / PIC_W * 100).toFixed(4)}%`, top: `${(y / PIC_H * 100).toFixed(4)}%`, width: `${(w / PIC_W * 100).toFixed(4)}%`, height: `${(hh / PIC_H * 100).toFixed(4)}%` }), e);
/** a picture → a canvas of its own, drawn once: whatever moves later decodes nothing */
async function sheetOf(src, w = 0, hh = 0) { const i = new Image(); i.decoding = 'async'; i.src = src; await (i.decode ? i.decode() : new Promise((res, rej) => { i.onload = res; i.onerror = rej; })); const c = cv('nh-sheet', w || i.naturalWidth, hh || i.naturalHeight), g = c.getContext('2d'); if (!g) throw new Error('no canvas'); g.drawImage(i, 0, 0, c.width, c.height); return c; }

export function createNhLife({ off = false, random = Math.random } = {}) {
  const el = document.createComment('what moves lies in the scene'), P = {}, run = { beach: [], woods: [] }, tasks = {};   // (P: a scene's pieces, while its layer stands · run: its animations)
  let scene = null, fit = null, gone = false, tier = 'hi', sheets = {}, raf = 0, last = 0, hushed = 0, T = 0, owlT = OWL.first, drew = [0, 0], owlOn = false, dark = false, setting = null, held = {}, stops = {};
  const seen = () => document.visibilityState !== 'hidden', still = () => reducedMotion();
  const play = (list, e, frames, o, at = 0) => { const a = e.animate(frames, { easing: 'linear', iterations: Infinity, ...o }); a.currentTime = at; if (!seen()) a.pause(); list.push(a); return a; };
  const cancel = list => { for (const a of list.splice(0)) a.cancel(); };

  /** the pieces laid into a scene's layer, between the painting's own (scene.js#dayLayer) */
  function dress(name, { top, sun, sunk, parts, low }) {
    if (off || gone || !top.animate) return;
    tier = low ? 'lo' : 'hi';
    if (name === 'front-day') {
      const wave = parts.find(e => e.classList.contains('is-wave')), wave2 = boxed(cv('pw-part.nh-wave2', 825, 472), WAVE.box); wave.style.transformOrigin = '0 0';
      const clouds = CLOUDS.map(([, , y, w, hh]) => boxed(cv('nh-cloud', 350, 75), [0, y, w, hh])), gull = boxed(cv('nh-gull', 150, 90), GULL.box), glints = GLITTER.rounds.map(() => cv('nh-glint', GLITTER.box[2] * GLITTER.density, GLITTER.box[3] * GLITTER.density));
      const sky = h('div.nh-on', clouds), path = boxed(h('div.nh-on.nh-path', glints), GLITTER.box), air = h('div.nh-on', gull);
      flecks.forEach(f => { const g = glints[f.on].getContext('2d'), D = GLITTER.density; if (!g) return; g.globalAlpha = f.a; g.fillStyle = '#fff3cf'; g.beginPath(); g.ellipse((f.x - GLITTER.box[0]) * D, (f.y - GLITTER.box[1]) * D, f.w * D, f.h * D, 0, 0, 7); g.fill(); });
      top.after(sky); sun.after(path, air); wave.after(wave2);
      P.beach = { wave, wave2, clouds, gull, glints, sunk, soft: [sky, path, air] };
    } else {
      const S = NH_LIFE.fire[tier].cell, O = NH_LIFE.owl[tier].cell, glow = boxed(h('i.nh-glow'), GLOW.box), fire = boxed(cv('nh-fire', ...S), NH_LIFE.fire.box), owl = boxed(cv('nh-owl', ...O), NH_LIFE.owl.box), on = h('div.nh-on', fire, owl, glow);   // (the glow lies OVER the flames, as in the owner's preview: under them their cut-out would stay cooler than the sand round it)
      top.after(on); P.woods = { glow, fire, owl, g: [fire.getContext('2d'), owl.getContext('2d')], soft: [on] };
    }
    const s = name === 'front-day' ? 'beach' : 'woods'; cancel(run[s]); delete held[s]; if (sheets[s]) fill(s); if (scene === s) { fetchFor(s); start(s); }
  }
  /** its pieces are painted once while nobody sees them (css: 0.2 %), then they lie at nothing */
  function warm(p) { for (const e of p.soft) e.classList.add('is-warm'); setTimeout(() => { for (const e of p.soft) e.classList.remove('is-warm'); }, 500); }
  /** the pictures a scene moves with, once: the beach's small ones as it is laid out, the bonfire's frames after the beach stands (view.js: ahead) */
  function fetchFor(s) {
    if (off || gone || tasks[s] || (s === 'woods' && (!P.woods || still()))) return tasks[s] || Promise.resolve();   // (the bonfire's: once its layer stands, which says how sharp they are: dress())
    const L = NH_LIFE, t = tasks[s] = (s === 'beach' ? Promise.all([...L.clouds.map(u => sheetOf(u)), sheetOf(L.gull)]) : sheetOf(L.fire[tier].src).then(f => sheetOf(L.owl[tier].src).then(o => [f, o])))
      .then(l => { if (gone || tasks[s] !== t) return; sheets[s] = l; fill(s); if (scene === s) start(s); }).catch(() => { if (tasks[s] === t) delete tasks[s]; });
    return t;
  }
  function fill(s) {
    const p = P[s], l = sheets[s]; if (!p || !l) return;
    if (s === 'beach') [...p.clouds, p.gull].forEach((c, i) => { const g = c.getContext('2d'); if (g) { g.clearRect(0, 0, c.width, c.height); g.drawImage(l[i], 0, 0, c.width, c.height); } });
    else { drawFire(); if (p.g[1]) { blend(p.g[1], l[1], NH_LIFE.owl[tier], 0, 0, 0, 0.005); owlOn = true; } }   // (the owl's sheet is used once now, unseen: its first use costs 45 ms on a slow phone. The first tick clears it)
    if (scene !== s) warm(p);
  }
  /** the sun's way + the gull: this screen's (again at a resize, from where they are) */
  function bySize() {
    const p = P.beach; if (!p || !held.beach || !fit) return;
    const was = [held.sun, held.gull].map(a => (a ? a.currentTime : null)), way = sunWay(fit); for (const a of [held.sun, held.gull]) if (a) { a.cancel(); run.beach = run.beach.filter(x => x !== a); } held.sun = held.gull = null;
    if (way > 0 && !dark) held.sun = play(run.beach, p.sunk, [{ transform: 'translateY(0%)' }, { transform: `translateY(${pc(way / SUN.clip)})` }], { duration: SUN.s * 1000, iterations: 1, fill: 'both' }, was[0] || 0);
    if (gullFits(fit) && sheets.beach) held.gull = play(run.beach, p.gull, gullFrames(), { duration: GULL.every * 1000 }, was[1] ?? (GULL.every - GULL.first) * 1000);
  }
  function start(s) {
    const p = P[s]; if (!p || still() || !fit) return;
    if (stops[s]) halt(s);   // (it was coming to rest: from the start)
    if (s === 'beach') {
      if (!held.beach) {
        cancel(run.beach); held.beach = true;
        const g = p.wave2.getContext('2d'), draw = () => { if (!g || !p.wave.naturalWidth) return; g.clearRect(0, 0, 825, 472); g.drawImage(p.wave, 0, 0, 825, 472); }; if (p.wave.complete) draw(); else p.wave.addEventListener('load', draw, { once: true });
        [p.wave, p.wave2].forEach((e, i) => play(run.beach, e, waveFrames(i), { duration: WAVE.round * 1000 }, (WAVE.up + i * WAVE.round / 2) * 1000));
        p.glints.forEach((e, i) => { const [r, at] = GLITTER.rounds[i]; play(run.beach, e, glintFrames(), { duration: r * 1000 }, r * at * 1000); });
        bySize();
      }
      if (sheets.beach && !held.sky) { held.sky = true; p.clouds.forEach((e, i) => { const C = CLOUDS[i]; play(run.beach, e, cloudFrames(C), { duration: (C[1] - C[0]) / C[6] * 1000 }, (C[8] - C[0]) / C[6] * 1000); }); if (!held.gull) bySize(); }
    } else if (sheets.woods && p.g.every(Boolean)) {
      if (!held.woods) { cancel(run.woods); held.woods = true; T = 0; owlT = OWL.first; drawFire(); play(run.woods, p.glow, glowFrames(), { duration: GLOW.s * 1000 }); }
      go();
    } else return;
    for (const e of p.soft) { e.classList.remove('is-warm'); e.classList.add('is-live'); }
  }
  /** nothing of a scene runs, at once (it is covered, or gone) */
  function halt(s) { clearTimeout(stops[s]); delete stops[s]; cancel(run[s]); if (s === 'beach') { delete held.beach; delete held.sky; held.sun = held.gull = setting = null; } else { delete held.woods; cancelAnimationFrame(raf); raf = 0; clearOwl(); } if (P[s]) for (const e of P[s].soft) e.classList.remove('is-live'); }
  /** a scene comes to rest where it is seen (the end screen): what was added fades, the wave runs to the still picture's place; then nothing runs */
  function rest(s) {
    const p = P[s]; if (!p || !held[s]) return halt(s);
    for (const e of p.soft) e.classList.remove('is-live');
    if (s === 'beach') [p.wave, p.wave2].forEach((e, i) => { const q = (run.beach[i].currentTime / 1000) % WAVE.round, to = i ? { ...waveAt(q, 1), o: 0 } : waveAt(WAVE.up); play(run.beach, e, [waveCss(waveAt(q, i)), waveCss(to)], { duration: i ? FADE : REST, iterations: 1, easing: 'ease-in-out', fill: 'both' }); });
    const over = () => { const left = s === 'beach' && setting ? SUN.down - (setting.currentTime || 0) : 0; if (left > 0) stops[s] = setTimeout(over, left + 60); else halt(s); };   // (LOCKED OUT: the sun goes down to the end, asked when the time is up: it may start after this)
    stops[s] = setTimeout(over, (s === 'beach' ? REST : FADE) + 60);
  }

  // ---------------------------------------------------------------- THE FIRE + THE OWL
  /** two cells of a sheet, blended, on their canvas (each its share of ONE picture: 'lighter' adds them up, so nothing pulses) */
  function blend(g, sheet, { cell: [w, hh], cols }, a, b, k, all = 1) {
    g.clearRect(0, 0, w, hh);
    for (const [c, share, op] of [[a, (1 - k) * all, 'source-over'], [b, k * all, 'lighter']]) if (share > 0.004) { g.globalCompositeOperation = op; g.globalAlpha = Math.min(1, share); g.drawImage(sheet, c % cols * w, Math.floor(c / cols) * hh, w, hh, 0, 0, w, hh); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function drawFire() { const p = P.woods, F = NH_LIFE.fire[tier]; if (!p || !sheets.woods || !p.g[0]) return; const f = T * F.fps, i = Math.floor(f); blend(p.g[0], sheets.woods[0], F, i % F.n, (i + 1) % F.n, f - i); }
  function clearOwl() { owlOn = false; const p = P.woods; if (p && p.g[1]) p.g[1].clearRect(0, 0, p.owl.width, p.owl.height); }
  let owlWas = '';
  /** → was anything drawn? (it stands still in the middle of its move, and all through its rest: nothing to draw) */
  function drawOwl() {
    const u = T - owlT, o = owlAt(u);
    if (!o) { if (owlOn) clearOwl(); if (u >= NH_LIFE.owl.len) owlT = T + OWL.rest[0] + (OWL.rest[1] - OWL.rest[0]) * random(); return false; }
    const key = o.map(v => v.toFixed(2)).join(); if (owlOn && key === owlWas) return false;
    owlWas = key; owlOn = true; blend(P.woods.g[1], sheets.woods[1], NH_LIFE.owl[tier], ...o); return true;
  }
  function tick(now) {
    raf = 0; if (!held.woods || gone || !seen()) return;
    T += Math.max(0, Math.min(100, now - last)) / 1000; last = now;
    if (now >= hushed) {   // (a frame that draws a key or a tile draws none of it)
      if (drew[1] <= drew[0] && now - drew[1] >= FRAME[1] && drawOwl()) drew[1] = now;
      else if (now - drew[0] >= FRAME[0]) { drew[0] = now; drawFire(); }
    }
    raf = requestAnimationFrame(tick);
  }
  function go() { if (!raf && held.woods && seen() && !gone) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  function onSee() {
    const on = seen(); for (const a of [...run.beach, ...run.woods]) { try { if (!on) { if (a.playState === 'running') a.pause(); } else if (a.playState === 'paused') { const t = a.currentTime; a.play(); a.currentTime = t; } } catch { /* over */ } }   // (play() sends an animation that has come to its end back to its start: the sun after 150 s)
    if (on) go(); else { cancelAnimationFrame(raf); raf = 0; }
  }
  document.addEventListener('visibilitychange', onSee);
  /** Reduce Motion switched on or off while it runs */
  function onCalm() { if (still()) { halt('beach'); halt('woods'); } else if (scene && !gone) { fetchFor(scene); start(scene); } }
  const calm = globalThis.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null; if (calm && calm.addEventListener) calm.addEventListener('change', onCalm);
  return {
    el, dress,
    load: () => fetchFor('beach'),
    /** the bonfire's frames: after the beach stands, long before the dissolve */
    ahead: () => fetchFor('woods'),
    layout(f) { const was = fit; fit = f; if (!was) { if (scene) start(scene); } else if (held.beach && (was.W !== f.W || was.H !== f.H)) bySize(); },
    /** the scene that lives now; over = the other one lives on under it (the dissolve), until the next call */
    run(s, { over = false } = {}) {
      if (off || gone) return;
      const was = scene; scene = s;
      if (s) { if (s === 'woods') fetchFor('woods'); if (s !== was || stops[s] || !held[s]) start(s); if (!over) halt(s === 'beach' ? 'woods' : 'beach'); } else for (const x of ['beach', 'woods']) if (held[x] && !stops[x]) { if (x === was) rest(x); else halt(x); }
    },
    /** LOCKED OUT: the sun takes the wrapper's height over in the same moment and goes behind the horizon in ONE movement (css's own end, time + curve). ⚠ Never two that add up (the wrapper back to 0 under
     *  css's transition): on a busy phone they start a few frames apart, and the sun hops up 3 to 5 pt */
    dusk(on) {
      if (dark === !!on) return; dark = !!on; const p = P.beach, a = held.sun; if (!dark || !p || !a) return;
      const y = clamp(a.currentTime / 1000 / SUN.s) * sunWay(fit); a.cancel(); run.beach = run.beach.filter(x => x !== a); held.sun = null;
      setting = play(run.beach, p.sunk.firstElementChild, [{ transform: `translateY(calc(var(--sd, 0px) + ${pc(y / SUN.box)}))` }, { transform: `translateY(${pc(SUN.set / SUN.box)})` }], { duration: SUN.down, iterations: 1, easing: SUN.ease, fill: 'both' });
    },
    hold() {}, ring() {}, drop: () => false, fall: () => null, age() {},
    touch() { hushed = Math.max(hushed, performance.now() + 60); },
    hush(ms = 60) { hushed = Math.max(hushed, performance.now() + Math.max(110, ms)); },   // (a flame may stand for one of its pictures)
    /** the day look has left the screen: its pictures' memory back */
    free() { halt('beach'); halt('woods'); sheets = {}; for (const k of Object.keys(tasks)) delete tasks[k]; delete P.beach; delete P.woods; },
    /** the tests: everything at the second t of this scene, standing */
    at(t) {
      for (const s of ['beach', 'woods']) for (const a of run[s]) { a.pause(); }
      if (held.beach) { const p = P.beach, B = run.beach, set = (e, ms) => { const a = B.find(x => x.effect.target === e); if (a) a.currentTime = ms; }; [p.wave, p.wave2].forEach((e, i) => set(e, (WAVE.up + t + i * WAVE.round / 2) * 1000)); p.clouds.forEach((e, i) => set(e, ((CLOUDS[i][8] - CLOUDS[i][0]) / CLOUDS[i][6] + t) * 1000)); set(p.gull, (GULL.every - GULL.first + t) * 1000); set(p.sunk, t * 1000); p.glints.forEach((e, i) => set(e, (GLITTER.rounds[i][1] * GLITTER.rounds[i][0] + t) * 1000)); }
      if (held.woods) { cancelAnimationFrame(raf); raf = 0; T = t; if (run.woods[0]) run.woods[0].currentTime = t * 1000; drawFire(); owlWas = ''; owlT = OWL.first; drawOwl(); }
    },
    state: () => ({ scene, tier, loop: !!raf, T, owl: owlOn, owlAt: owlT, beach: run.beach.length, woods: run.woods.length, live: { beach: !!held.beach && !stops.beach, sky: !!held.sky, gull: !!held.gull, woods: !!held.woods && !stops.woods }, loaded: Object.keys(sheets), dark, playing: [...run.beach, ...run.woods].filter(a => a.playState === 'running').length }),
    destroy() { gone = true; halt('beach'); halt('woods'); sheets = {}; document.removeEventListener('visibilitychange', onSee); if (calm && calm.removeEventListener) calm.removeEventListener('change', onCalm); },
  };
}
