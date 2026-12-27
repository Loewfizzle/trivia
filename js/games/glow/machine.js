// GLOW WORDS — THE PAD MACHINE: THE MACHINE (the owner, Dec 21 — docs/glow.md "THE PAD MACHINE"). Grok's painted 80s sampler fills the screen
// (art.js#PICS — night / day); the game draws ONLY the live parts into the painted shapes:
//   the title plate (GLOW WORDS — night Tilt Neon tubes, GLOW green + WORDS pink; day Rubik 800 green / pink; the welcome's buzz-on) · the LCD
//   (WORD · the word being built big · +N · FOUND NN — night glowing green on the dark glass, day dark on the pale LCD; the 3 · 2 · 1, TIME,
//   the date) · the SCORE in red 7-segment digits with the unlit ghost (COAST CLEAR's segSheet) · the TIME as the 22 painted LED cells, lit +
//   draining (green → yellow → red, no clock number; the last 10 s flicker faster) · the FOUND strip (newest first, the newest pink).
// ZERO LAYOUT + ZERO DECODE IN PLAY (THE PASSWORD's + COAST CLEAR's bar): every live part is a <canvas> redrawn from glyph strips built once a
// fit (drawImage canvas → canvas — no text node changes, no image decodes); the painting's slices + every box are placed on a resize only.
// THE PAINTING: per look a layer of SLICES (fit.js#slicesOf — the plate + the windows squash, the grille band leaves, on a short screen) over a
// tiny pre-blurred copy scaled to cover (a desktop's sides). NEVER REVEAL UNBAKED: a look's layer shows only once its picture decoded; a look
// switch (a sunrise mid-run) crossfades. THE QUALITY STEP: the 3x picture where the composition needs it, else the 2x one.
//   createMachine() → { el, layout(fit), look(), title({ buzz }), lcd: {...}, score(n, { count }), meter(frac, last10), strip(words), sparks(),
//                       ready(), destroy() }
import { h } from '../../ui/dom.js';
import { PICS, PX_PT } from './art.js';
import { COMP_W, COMP_H } from './fit.js';
import { segSheet, drawSeg } from '../coastclear/glyphs.js';

const REDUCED = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const lookNow = () => (document.body && document.body.dataset.look === 'day' ? 'day' : 'night');
const px = v => `${v.toFixed(2)}px`;
export const LCD_FONT = "{w} {s}px 'JetBrains Mono', ui-monospace, Menlo, monospace";
/** the inks, by look (the stills): the LCD's glow green / its dark segments by day, the +N + the newest found word pink, the score red */
export const INK = Object.freeze({
  night: Object.freeze({ lcd: '#8dffb2', lcdGlow: 'rgba(61, 255, 134, 0.75)', label: '#6fd894', pink: '#ff6fd2', pinkGlow: 'rgba(255, 79, 216, 0.7)', ghost: 0.085, weight: 700 }),
  day: Object.freeze({ lcd: '#1c2c12', lcdGlow: '', label: '#33452a', pink: '#c2347e', pinkGlow: '', ghost: 0.075, weight: 400 }),   // (the pale LCD's dark segments: a lighter weight — the still)
});
export const SEG_INK = '#ff3b2f';
/** the LED cells' inks by look: green → yellow → red as the time drains (the leading cell — the one draining — a step ahead); by day a
 *  deeper green + a tighter glow (the still: LEDs in daylight) */
export const CELL_INK = Object.freeze({
  night: Object.freeze({ g: ['#46f774', '#2fe25e'], y: ['#ffcc1f', '#ffbf00'], r: ['#ff4a3a', '#ec2a1c'], glow: 5 }),
  day: Object.freeze({ g: ['#2fbb50', '#24a944'], y: ['#f7bb00', '#eeae00'], r: ['#ef3b2f', '#d82418'], glow: 2 }),
});
export const CELLS = 22;
/** the meter's state for the time left (frac 1 → 0): how many cells are lit + each one's ink — pure (tests/glow-pad.test.mjs) */
export function meterOf(frac) {
  const f = Math.max(0, Math.min(1, frac));
  const n = Math.max(0, Math.ceil(f * CELLS - 1e-9));
  const phase = n > 8 ? 'g' : n > 3 ? 'y' : 'r';                    // (> 8 cells ≈ 29 s: green · > 3 ≈ 11 s: yellow · the last 10 s: red)
  const lead = phase === 'g' ? 'y' : 'r';
  return { n, inks: Array.from({ length: n }, (_, i) => (i === n - 1 && n > 1 ? lead : phase)) };
}

// ---- THE GLYPH STRIPS (a monospace face — every char one cell; built once a fit, drawn by drawImage)
function strip({ size, ink, glow = '', dpr, weight = 700, chars = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-·:,' }) {
  const fs = Math.max(4, size * dpr), pad = Math.ceil(fs * (glow ? 0.45 : 0.12));
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = LCD_FONT.replace('{w}', String(weight)).replace('{s}', String(fs));
  const adv = probe.measureText('M').width, cw = Math.ceil(adv + pad * 2), ch = Math.ceil(fs * 1.25 + pad * 2);
  const cv = document.createElement('canvas');
  cv.width = cw * chars.length; cv.height = ch;
  const g = cv.getContext('2d');
  g.font = probe.font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink;
  [...chars].forEach((c, i) => {
    const x = cw * i + cw / 2, y = ch / 2 + fs * 0.04;
    if (glow) { g.save(); g.shadowColor = glow; g.shadowBlur = fs * 0.32; g.fillText(c, x, y); g.restore(); }
    g.fillText(c, x, y);
  });
  return { cv, cw, ch, adv, pad, chars, dpr };
}
/** draw `str` from a strip at (x, y = the text's middle) in CSS px; `track` = extra advance (em); align 'l' | 'c' | 'r'; `k` = a scale */
function text(g, S, str, x, y, { track = 0, align = 'l', k = 1, sx = 1 } = {}) {
  if (!S || !str) return 0;
  const a = (S.adv * (1 + track)) * k * sx, n = str.length, w = a * n - S.adv * track * k * sx;
  let x0 = (align === 'c' ? x * S.dpr - w / 2 : align === 'r' ? x * S.dpr - w : x * S.dpr);
  for (const c of str) {
    const i = S.chars.indexOf(c);
    if (i > 0) g.drawImage(S.cv, i * S.cw, 0, S.cw, S.ch, x0 - S.pad * k * sx, y * S.dpr - (S.ch * k) / 2, S.cw * k * sx, S.ch * k);
    x0 += a;
  }
  return w / S.dpr;
}
const textW = (S, str, track = 0, k = 1, sx = 1) => (S ? ((S.adv * (1 + track)) * k * sx * str.length - S.adv * track * k * sx) / S.dpr : 0);
/** the LCD's big characters drawn a touch WIDER than the mono face (the stills' LCD lettering) */
const WIDE = 1.12;
const canvasEl = cls => h(`canvas.${cls}`, { 'aria-hidden': 'true' });
function sizeCanvas(cv, w, hh, dpr) {
  const W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(hh * dpr));
  if (cv.width !== W) cv.width = W;
  if (cv.height !== H) cv.height = H;
  return cv.getContext('2d');
}

export function createMachine() {
  const scene = h('div.gl-scene', { 'aria-hidden': 'true' });
  const plate = h('div.gl-plate', { role: 'img', 'aria-label': 'GLOW WORDS' });
  const lcdW = canvasEl('gl-lcd-w'), lcdI = canvasEl('gl-lcd-i'), score = canvasEl('gl-score'), meterC = canvasEl('gl-meter'), stripC = canvasEl('gl-strip');
  const sparkEls = Array.from({ length: 8 }, () => h('span.gl-spark'));
  const sparks = h('div.gl-sparks', { 'aria-hidden': 'true' }, ...sparkEls);
  const live = h('div.gl-live', plate, lcdW, lcdI, score, meterC, stripC, sparks);
  const el = h('div.gl-mach', scene, live);
  const layers = new Map();
  let fit = null, tier = null, shown = '', gone = false, dpr = 1, L = lookNow();
  let S = {};                                                    // the strips (per fit + look)
  const st = { word: '', kind: '', plus: '', found: 0, mode: 'run', label: 'WORD', big: '', score: 0, shownScore: 0, meter: -1, inks: '', words: [], last10: false };
  let countRaf = 0, flick = null, boxes = {};

  // ---- THE PAINTING
  function layer(name) {
    if (layers.has(name)) return layers.get(name);
    const p = PICS[name], url = p[tier || 'src'];
    // (the blur = a canvas drawn once a fit: a 72-px picture magnified 20× by the compositor showed a tile seam as a 1-px hairline — the review)
    const blur = h('canvas.gl-pic-blur'), comp = h('div.gl-pic-comp');
    const Lr = h('div.gl-pic', { dataset: { k: name } }, blur, comp);
    scene.append(Lr);
    const img = new Image(); img.decoding = 'async'; img.src = url;
    const small = new Image(); small.src = p.blur;
    const dec = i => Promise.race([(i.decode ? i.decode() : new Promise((res, rej) => { i.onload = res; i.onerror = rej; })).catch(() => {}), new Promise(res => setTimeout(res, 6000))]);   // (a download that HANGS: shown as it is after 6 s — never a board hidden while its clock runs)
    const rec = { el: Lr, comp, blur, small, url, name, slices: [] };
    rec.ready = Promise.all([dec(img), dec(small)]).then(() => {
      if (gone) return;
      for (const s of rec.slices) s.style.backgroundImage = `url("${url}")`;
      rec.baked = true;
      if (fit) drawBlur(rec);
      Lr.classList.add('is-ready');
    });
    layers.set(name, rec);
    if (fit) place(rec);
    return rec;
  }
  /** the blurred cover (a desktop's / an iPad's sides): the tiny pre-blurred picture drawn ONCE onto a half-resolution canvas, scaled to cover */
  function drawBlur(rec) {
    const f = fit, c = rec.blur, W = Math.max(1, Math.round(f.W / 2)), H = Math.max(1, Math.round(f.H / 2));
    c.width = W; c.height = H;
    if (!f.framed || !rec.small.naturalWidth) return;
    const g = c.getContext('2d'), iw = rec.small.naturalWidth, ih = rec.small.naturalHeight, k = Math.max(W / iw, H / ih);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(rec.small, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k);
  }
  function place(rec) {
    const f = fit, s = f.s, w = COMP_W * s, hh = COMP_H * s;
    if (rec.baked) drawBlur(rec);
    Object.assign(rec.comp.style, { left: px(f.ox), width: px(w), top: '0px', height: px(f.H) });
    const sl = f.slices;
    while (rec.slices.length < sl.length) { const i = h('i.gl-sl'); if (rec.baked) i.style.backgroundImage = `url("${rec.url}")`; rec.comp.append(i); rec.slices.push(i); }
    rec.slices.forEach((e, i) => {
      const q = sl[i];
      e.hidden = !q;
      if (!q) return;
      const hNat = (q.b - q.a) * s;
      Object.assign(e.style, { width: px(w), height: px(hNat + (i < sl.length - 1 ? 1 : 0)), backgroundSize: `${px(w)} ${px(hh)}`, backgroundPosition: `0 ${px(-q.a * s)}`,
        transform: `translate3d(0,${q.y.toFixed(2)}px,0) scaleY(${(q.k / s).toFixed(5)})` });
    });
    if (f.framed) {
      // the picture's own edges feather into the blur — its sides, and its top + foot where it stops short of the screen (an iPad)
      const fade = 18, T = sl[0].y, B = sl[sl.length - 1].y + (sl[sl.length - 1].b - sl[sl.length - 1].a) * s;
      const t0 = T > 0.5 ? `transparent ${T.toFixed(1)}px, #000 ${(T + fade).toFixed(1)}px` : '#000 0px';
      const b0 = B < f.H - 0.5 ? `#000 ${(B - fade).toFixed(1)}px, transparent ${B.toFixed(1)}px` : '#000 100%';
      const m = `linear-gradient(90deg, transparent, #000 ${fade}px, #000 calc(100% - ${fade}px), transparent), linear-gradient(180deg, ${t0}, ${b0})`;
      Object.assign(rec.comp.style, { webkitMaskImage: m, maskImage: m, webkitMaskComposite: 'source-in', maskComposite: 'intersect' });
    } else Object.assign(rec.comp.style, { webkitMaskImage: '', maskImage: '', webkitMaskComposite: '', maskComposite: '' });
  }
  function show() {
    const want = L, rec = layer(want);
    rec.ready.then(() => {
      if (gone || L !== want) return;
      for (const x of layers.values()) x.el.classList.toggle('is-on', x === rec);
      shown = want;
    });
  }

  // ---- THE LIVE PARTS' BOXES (the current look's trace — the two paintings differ by a few px)
  function boxesOf() {
    const p = PICS[L], f = fit;
    const r = b => f.rect(b);
    const c0 = p.cells[0], c21 = p.cells[p.cells.length - 1];
    return { lcd: r(p.lcd), score: r(p.score), strip: r(p.strip), plate: r(p.plate), meter: r([c0[0] - 6, p.meterY[0] - 6, c21[1] + 6, p.meterY[1] + 6]) };
  }
  function placeLive() {
    boxes = boxesOf();
    const put = (e, b) => Object.assign(e.style, { left: px(b.x), top: px(b.y), width: px(b.w), height: px(b.h) });
    put(plate, boxes.plate); put(lcdW, boxes.lcd); put(lcdI, boxes.lcd); put(score, boxes.score); put(meterC, boxes.meter); put(stripC, boxes.strip);
    plate.style.fontSize = px(boxes.plate.h * (L === 'day' ? 0.68 : 0.74));
    const sc = boxes.score;
    sparks.style.transform = `translate3d(${(sc.x + sc.w / 2).toFixed(1)}px,${(sc.y + sc.h / 2).toFixed(1)}px,0)`;
    // the strips at this fit's sizes (built once — a resize or a look switch only)
    // (a squashed LCD on a short screen: the labels keep their floor, the big word gives — never the three lines touching)
    const I = INK[L], lh = boxes.lcd.h, sh = boxes.strip.h, labelPx = Math.max(8.5, lh * 0.135), bigPx = Math.min(lh * 0.46, (lh - labelPx * 2.6 - lh * 0.1) * 0.95);
    S = {
      big: strip({ size: bigPx, ink: I.lcd, glow: I.lcdGlow, dpr, weight: I.weight }),
      huge: strip({ size: lh * 0.62, ink: I.lcd, glow: I.lcdGlow, dpr, weight: I.weight, chars: ' 0123456789' }),
      label: strip({ size: labelPx, ink: I.label, glow: I.lcdGlow ? 'rgba(61, 255, 134, 0.45)' : '', dpr }),
      plus: strip({ size: lh * 0.2, ink: I.pink, glow: I.pinkGlow, dpr }),
      sw: strip({ size: sh * 0.44, ink: I.lcd, glow: I.lcdGlow, dpr, weight: I.weight }),
      sp: strip({ size: sh * 0.44, ink: I.pink, glow: I.pinkGlow, dpr, weight: I.weight }),
      sl: strip({ size: Math.max(8.5, sh * 0.26), ink: I.label, glow: '', dpr }),
      seg: segSheet({ ink: SEG_INK, ghost: I.ghost, glow: 0.55, h: sc.h * 0.6, dpr }),
      cells: cellSprites(),
    };
    st.meter = -1; st.inks = '';
    drawLcd(); drawInfo(); drawScore(st.shownScore); drawMeter(st.frac ?? 1); drawStrip();
  }

  // ---- THE LCD (two canvases: the word — it flashes on its own — and the info: WORD · +N · FOUND NN)
  function drawLcd() {
    const b = boxes.lcd; if (!b) return;
    const g = sizeCanvas(lcdW, b.w, b.h, dpr);
    g.clearRect(0, 0, lcdW.width, lcdW.height);
    const padX = b.h * 0.13, room = b.w - padX * 2;
    if (st.mode === 'count') { text(g, S.huge, st.big, b.w / 2, b.h * 0.52, { align: 'c' }); return; }
    if (st.mode === 'center') { const k = Math.min(1, room / Math.max(1, textW(S.big, st.big, 0.04, 1, WIDE))); text(g, S.big, st.big, b.w / 2, b.h * 0.52, { align: 'c', track: 0.04, k, sx: WIDE }); return; }
    if (!st.word) return;
    const k = Math.min(1, room / Math.max(1, textW(S.big, st.word, 0.04, 1, WIDE)));
    text(g, S.big, st.word, padX, b.h * 0.53, { track: 0.04, k, sx: WIDE });
  }
  function drawInfo() {
    const b = boxes.lcd; if (!b) return;
    const g = sizeCanvas(lcdI, b.w, b.h, dpr);
    g.clearRect(0, 0, lcdI.width, lcdI.height);
    const lp = Math.max(8.5, b.h * 0.135), padX = b.h * 0.13, top = Math.max(b.h * 0.16, lp * 0.6 + 3), bot = Math.min(b.h * 0.83, b.h - lp * 0.6 - 3);
    if (st.label) text(g, S.label, st.label, padX, top, { track: 0.32 });
    if (st.plus) text(g, S.plus, st.plus, b.w - padX, top + b.h * 0.02, { align: 'r' });
    if (st.mode === 'run') text(g, S.label, `FOUND ${String(st.found).padStart(2, '0')}`, padX, bot, { track: 0.32 });
    else if (st.foot && S.label) {   // (a longer line — GLOW WORDS ANY TIME's — stands closer together; one that fits is as it was)
      const n = st.foot.length, t = Math.max(0.03, Math.min(0.32, ((b.w - padX * 2) * dpr / S.label.adv - n) / Math.max(1, n - 1)));
      text(g, S.label, st.foot, padX, bot, { track: t, k: Math.min(1, (b.w - padX * 2) / textW(S.label, st.foot, t)) });
    }
  }
  // ---- THE SCORE (red 7-segment, three positions — the leading zeros lit, as the still's "023")
  const scoreStr = n => String(Math.max(0, Math.min(999, Math.round(n)))).padStart(3, '0');
  function drawScore(n) {
    const b = boxes.score; if (!b || !S.seg) return;
    sizeCanvas(score, b.w, b.h, dpr);
    drawSeg(score, S.seg, scoreStr(n));
  }
  // ---- THE METER (the lit cells drawn from three sprites; the painted cells show where none is lit)
  function cellSprites() {
    const p = PICS[L], f = fit, k = f.s / PX_PT;
    const w = Math.max(...p.cells.map(([a, b]) => b - a)) * k, hh = (p.meterY[1] - p.meterY[0]) * k;
    const pad = Math.ceil(6 * dpr), out = {};
    const C = CELL_INK[L];
    for (const key of ['g', 'y', 'r']) {
      const [hi, lo] = C[key];
      const cv = document.createElement('canvas'), W = Math.ceil(w * dpr) + pad * 2, H = Math.ceil(hh * dpr) + pad * 2;
      cv.width = W; cv.height = H;
      const g = cv.getContext('2d'), r = Math.max(0, Math.min(3 * dpr, w * dpr * 0.14, (H - pad * 2) * 0.16));
      const rr = (x, y, ww, h2) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + h2, r); g.arcTo(x + ww, y + h2, x, y + h2, r); g.arcTo(x, y + h2, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); };
      g.save(); g.shadowColor = hi; g.shadowBlur = C.glow * dpr; rr(pad, pad, W - pad * 2, H - pad * 2);
      const gr = g.createLinearGradient(0, pad, 0, H - pad); gr.addColorStop(0, hi); gr.addColorStop(1, lo); g.fillStyle = gr; g.fill(); g.restore();
      out[key] = { cv, pad, w, h: hh };
    }
    return out;
  }
  function drawMeter(frac) {
    const b = boxes.meter; if (!b || !S.cells) return;
    const m = meterOf(frac), key = `${m.n}:${m.inks.join('')}`;
    if (key === st.inks && st.meter === m.n) return;
    st.inks = key; st.meter = m.n;
    const g = sizeCanvas(meterC, b.w, b.h, dpr);
    g.clearRect(0, 0, meterC.width, meterC.height);
    const p = PICS[L], f = fit;
    for (let i = 0; i < m.n; i++) {
      const [a, z] = p.cells[i], r = f.rect([a, p.meterY[0], z, p.meterY[1]]), sp = S.cells[m.inks[i]];
      g.drawImage(sp.cv, (r.x - b.x) * dpr - sp.pad, (r.y - b.y) * dpr - sp.pad, r.w * dpr + sp.pad * 2, r.h * dpr + sp.pad * 2);
    }
  }
  // ---- THE FOUND STRIP (newest first, the newest pink; past the glass's right edge the canvas clips)
  function drawStrip() {
    const b = boxes.strip; if (!b) return;
    const g = sizeCanvas(stripC, b.w, b.h, dpr);
    g.clearRect(0, 0, stripC.width, stripC.height);
    const padX = b.h * 0.3, mid = b.h * 0.52;
    let x = padX + text(g, S.sl, 'FOUND', padX, mid, { track: 0.3 }) + b.h * 0.42;
    const gapW = textW(S.sw, ' ') * 1.3;
    st.words.forEach((w, i) => { x += text(g, i === 0 ? S.sp : S.sw, w, x, mid, { track: 0.04 }) + gapW; });
  }

  // ---- THE SCORE COUNTS UP (a valid word: the digits roll to the new total — redrawn from the strip each frame, ~400 ms)
  function countTo(n) {
    cancelAnimationFrame(countRaf);
    const from = st.shownScore, t0 = performance.now(), ms = REDUCED() ? 0 : Math.min(520, 120 + (n - from) * 45);
    st.score = n;
    if (!ms || n <= from) { st.shownScore = n; drawScore(n); return; }
    const step = t => {
      const k = Math.min(1, (t - t0) / ms), v = Math.round(from + (n - from) * (1 - (1 - k) ** 2));
      if (v !== st.shownScoreDrawn) { st.shownScoreDrawn = v; drawScore(v); }
      st.shownScore = v;
      if (k < 1 && !gone) countRaf = requestAnimationFrame(step);
    };
    countRaf = requestAnimationFrame(step);
  }

  return {
    el,
    /** the fit (daily-run.js, from its ResizeObserver): the slices + every box placed (static styles — never in play) */
    layout(f) {
      fit = f;
      dpr = Math.min(3, globalThis.devicePixelRatio || 1);
      if (!tier) { const c = (globalThis.navigator && navigator.connection) || {}; tier = c.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2) ? 'src2' : COMP_W * f.s * dpr > 900 ? 'src' : 'src2'; }
      el.classList.toggle('is-framed', !!f.framed);
      for (const rec of layers.values()) place(rec);
      L = lookNow();
      show();
      placeLive();
    },
    /** a look switch (body[data-look] — the sunrise): the painting crossfades once decoded; the live parts' inks + boxes follow */
    relook() { const n = lookNow(); if (n === L || !fit) return; L = n; show(); placeLive(); },
    /** fetch + decode the other look before it is needed — never shown by this */
    preload() { if (!gone && fit) layer(L === 'day' ? 'night' : 'day'); },
    look: () => L,
    shown: () => shown,
    tier: () => tier,
    ready: () => (layers.get(L) ? layers.get(L).ready : Promise.resolve()),
    /** the title in the plate: each letter its own span (the welcome's buzz-on — sign.js's moment, moved into the plate) */
    title(nodes) { plate.replaceChildren(...nodes); },
    lcd: {
      /** the run: the word being built (kind: '' · 'good' · 'long' · 'bad' · 'again') */
      word(w, kind = '') { st.mode = 'run'; st.word = w; st.kind = kind; drawLcd(); },
      plus(t) { if (st.plus !== t) { st.plus = t; drawInfo(); } },
      found(n) { if (st.found !== n || st.mode !== 'run' || st.label !== 'WORD') { st.found = n; st.mode = 'run'; st.label = 'WORD'; drawInfo(); } },
      /** a big centred line (the date, TIME) — or a digit of the 3 · 2 · 1 (`count`) */
      show(big, { label = '', foot = '', count = false } = {}) { st.mode = count ? 'count' : 'center'; st.big = big; st.label = label; st.foot = foot; st.plus = ''; st.word = ''; drawLcd(); drawInfo(); },
      /** the word's moment on the glass: 'good' flashes · 'bad' blinks twice (then the caller clears it) · 'again' a gentle flicker */
      flash(kind) {
        if (REDUCED() || !lcdW.animate) return null;
        const K = kind === 'bad' ? [{ opacity: 1 }, { opacity: 0, offset: 0.2 }, { opacity: 1, offset: 0.4 }, { opacity: 0, offset: 0.6 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]
          : kind === 'again' ? [{ opacity: 1 }, { opacity: 0.45, offset: 0.3 }, { opacity: 1, offset: 0.55 }, { opacity: 0.6, offset: 0.75 }, { opacity: 1 }]
            : [{ opacity: 1 }, { opacity: 0.25, offset: 0.18 }, { opacity: 1, offset: 0.4 }, { opacity: 0.45, offset: 0.62 }, { opacity: 1 }];
        return lcdW.animate(K, { duration: kind === 'bad' ? 560 : 440, easing: 'linear' });
      },
      state: () => ({ ...st }),
    },
    /** the score (count: roll up to it · else set at once) */
    score(n, { count = false } = {}) { if (count) countTo(n); else { cancelAnimationFrame(countRaf); st.score = st.shownScore = n; drawScore(n); } },
    /** the time left (frac 1 → 0) + the last 10 s (the lit cells flicker, faster each second — opacity only) */
    meter(frac, last10 = false, secs = 10) {
      st.frac = frac;
      drawMeter(frac);
      if (last10 && !REDUCED() && meterC.animate) {
        if (!flick) flick = meterC.animate([{ opacity: 1 }, { opacity: 0.35, offset: 0.5 }, { opacity: 1 }], { duration: 900, iterations: Infinity, easing: 'ease-in-out' });
        flick.playbackRate = 1 + Math.max(0, 10 - secs) * 0.35;
      } else if (!last10 && flick) { flick.cancel(); flick = null; }
    },
    /** the found words (newest first) */
    strip(words) { st.words = words.slice(0, 24); drawStrip(); },
    /** THE SPARK BURST at the score window (eight prebuilt sparks, moved by transform) */
    sparks() {
      if (REDUCED() || !boxes.score) return;
      // (from a ring just outside the digits — never a spark sitting on a digit — outward)
      const rx = boxes.score.w * 0.5, ry = boxes.score.h * 0.5;
      sparkEls.forEach((s, i) => {
        if (!s.animate) return;
        const an = (i / sparkEls.length) * Math.PI * 2 + 0.3, c = Math.cos(an), sn = Math.sin(an), out = 1.18 + (i % 3) * 0.14;
        const at = k2 => `translate(calc(-50% + ${(c * rx * k2).toFixed(1)}px), calc(-50% + ${(sn * ry * k2).toFixed(1)}px))`;
        s.animate([{ transform: `${at(1.02)} scale(1)`, opacity: 1 }, { transform: `${at(out)} scale(0.3)`, opacity: 0 }], { duration: 460, easing: 'ease-out' });
      });
    },
    boxes: () => boxes,
    destroy() { gone = true; cancelAnimationFrame(countRaf); if (flick) flick.cancel(); el.remove(); layers.clear(); },
  };
}
