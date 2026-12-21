// COAST CLEAR — THE RADAR: THE SCENE (the owner, Dec 20 — docs/coastclear.md "THE RADAR"): Grok's PAINTED radar console fills the screen (art.js
// #PICS — night / day); the game draws only the live pieces into it (view.js). ONE LAYER A LOOK (`.cc-pic`), crossfaded on opacity at a look
// switch, each made of:
//   the BLUR — the same picture, tiny + pre-blurred + darkened, scaled to COVER the screen (seen past the composition: a desktop's sides, a band
//     under an inset) · three SLICES of the picture (fit.js): TOP (the name plate, the windows, the lamps, the face's upper half) · MID (the face's
//     lower half → the wells' seam) · BOT (the wells' lower half → the foot; narrowed by the night panel's lean) — at the still's own shape the
//     three are the same pixels (MID + BOT hidden); on a shorter screen they meet in seams the board + the glass cover · the LIT LAMPS — the -lit
//     painting's three domes (one sprite), each faded in on opacity as a spot lands (`lit(n)`).
// THE LAMPS BREATHE (RADAR POLISH — the owner, Dec 20 late: "a little built-in distraction — you deserve it if you get caught once"): while a
//   lamp is lit, its look's lamp GROUP breathes — opacity 100 % → 25 % (15 % by day) → 100 %, a sine, 2.5 s a cycle, forever (the lit domes + their glow on
//   the metal; the unlit ones sit at 0.4 % so only the lit show it). ONE CLOCK: every look's breath is a Web Animation pinned to the SAME start
//   time (the first lamp's lighting — it starts bright), so a lamp that lights later joins the others' phase and a look switch never jumps.
//   Opacity only, on the compositor; through the end screen (CAUGHT: all three); reduced motion = steady lit.
// NEVER REVEAL UNBAKED: a look's layer turns on only once its pictures have DECODED (the screen's base shows until then); the layer on stays on
// until its successor is ready. THE QUALITY STEP: the full 3x picture (`src`) where the composition needs it (430·s·dpr > 900 device px) on a
// phone that isn't weak; else the 2x one (`src2`).
//   createScene({ onShown }) → { el, set(look), layout(fit), lit(n, { instant }), preload(look), name(), ready(), breath(), destroy() }
import { h } from '../../ui/dom.js';
import { PICS, PX_PT } from './art.js';
import { COMP_W, COMP_H } from './fit.js';

/** the tier: 'src' (3x) or 'src2' (2x) — from the composition's device px + the phone's own hints (read once a mount) */
export function tierOf(fit, nav = globalThis.navigator || {}, dpr = globalThis.devicePixelRatio || 1) {
  const c = nav.connection || {};
  if (c.saveData || (nav.deviceMemory && nav.deviceMemory <= 2)) return 'src2';
  return COMP_W * (fit ? fit.s : 1) * dpr > 900 ? 'src' : 'src2';
}
const BLEND = 4;   // a seam's soft edge (px each side) — inside the face (under the board) or a well (under its glass)
export const BREATH = Object.freeze({ ms: 2500, low: Object.freeze({ night: 0.25, day: 0.15 }) });   // (by day a touch deeper: the cream console + the brighter unlit dome wash a 25 % low out — the fresh-eyes review)
const SINE = 'cubic-bezier(0.37, 0, 0.63, 1)';   // (easeInOutSine: each half of the cycle a half sine)
const stillMotion = () => { try { return !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { return false; } };

export function createScene({ onShown = null } = {}) {
  const el = h('div.cc-scene', { 'aria-hidden': 'true' });
  const layers = new Map();
  let look = 'night', gone = false, fit = null, tier = null, shown = '', litN = 0, breathT0 = null;
  function layer(name) {
    if (layers.has(name)) return layers.get(name);
    const p = PICS[name], url = p[tier || 'src'];
    const blur = h('i.cc-pic-blur'), top = h('i.cc-sl.cc-sl-top'), mid = h('i.cc-sl.cc-sl-mid'), bot = h('i.cc-sl.cc-sl-bot');
    const lamps = p.lamps.map((_, i) => h('i.cc-lamp-lit', { dataset: { i: String(i) } }));
    const grp = h('div.cc-pic-lamps', ...lamps);
    const L = h('div.cc-pic', { dataset: { k: name } }, blur, h('div.cc-pic-comp', top, mid, bot, grp));
    el.append(L);
    const img = new Image(); img.decoding = 'async'; img.src = url;
    const small = new Image(); small.src = p.blur;
    const lit = new Image(); lit.decoding = 'async'; lit.src = p.lampSprite;
    const dec = i => Promise.race([(i.decode ? i.decode() : new Promise((res, rej) => { i.onload = res; i.onerror = rej; })).catch(() => {}), new Promise(res => setTimeout(res, 6000))]);   // (a download that HANGS: shown as it is after 6 s — never a board hidden while its clock runs)
    const done = () => {
      if (gone) return;
      blur.style.backgroundImage = `url("${p.blur}")`;
      top.style.backgroundImage = mid.style.backgroundImage = bot.style.backgroundImage = `url("${url}")`;
      for (const l of lamps) l.style.backgroundImage = `url("${p.lampSprite}")`;
      L.classList.add('is-ready');
    };
    const rec = { el: L, top, mid, bot, grp, lamps, name, ready: Promise.all([dec(img), dec(small), dec(lit)]).then(done) };
    layers.set(name, rec);
    if (fit) place(rec);
    breathe();
    return rec;
  }
  /** a look's slices at the fit (static styles: set on a resize, never in play) */
  function place(rec) {
    const f = fit, s = f.s, w = COMP_W * s, hh = COMP_H * s, k = s / PX_PT, p = PICS[rec.name], b = f.bot[rec.name];
    const comp = rec.top.parentNode;
    Object.assign(comp.style, { left: `${f.ox}px`, width: `${w}px` });
    const framed = f.ox > 0.5 || f.top > 0.5;
    if (framed) {
      const T = Math.max(0, f.top), B = Math.min(f.H, b.y + hh), fade = 14;
      const m = `linear-gradient(90deg, transparent, #000 ${fade}px, #000 calc(100% - ${fade}px), transparent), linear-gradient(180deg, transparent ${T.toFixed(1)}px, #000 ${(T + (f.top > 0.5 ? fade : 0)).toFixed(1)}px, #000 ${(B - (B < f.H - 0.5 ? fade : 0)).toFixed(1)}px, transparent ${B.toFixed(1)}px)`;
      Object.assign(comp.style, { webkitMaskImage: m, maskImage: m, webkitMaskComposite: 'source-in', maskComposite: 'intersect' });
    } else Object.assign(comp.style, { webkitMaskImage: '', maskImage: '', webkitMaskComposite: '', maskComposite: '' });
    const size = { width: `${w}px`, height: `${hh}px` };
    const cutF = f.mid !== f.top, cutW = b.give > 0.25;
    // TOP: down to the face's seam (or everything, when nothing gave)
    Object.assign(rec.top.style, size, { transform: `translate3d(0,${f.top}px,0)` });
    // (a seam: the upper slice stays SOLID to the seam's far side, the lower one fades in OVER it — two half-faded layers would let the dark
    //  behind them show through as a band)
    const mTop = cutF ? `linear-gradient(180deg, #000 ${(f.seamF - f.top + BLEND).toFixed(1)}px, transparent ${(f.seamF - f.top + BLEND).toFixed(1)}px)` : '';
    Object.assign(rec.top.style, { webkitMaskImage: mTop, maskImage: mTop });
    // MID: from the face's seam down to the wells' seam
    rec.mid.hidden = !cutF && !cutW;
    if (!rec.mid.hidden) {
      const a = cutF ? f.seamF - f.mid : -1e4, z = cutW ? f.seamW[rec.name] - f.mid : 1e5;
      const m = `linear-gradient(180deg, transparent ${(a - BLEND).toFixed(1)}px, #000 ${(a + BLEND).toFixed(1)}px, #000 ${(z + BLEND).toFixed(1)}px, transparent ${(z + BLEND).toFixed(1)}px)`;
      Object.assign(rec.mid.style, size, { transform: `translate3d(0,${f.mid}px,0)`, webkitMaskImage: m, maskImage: m });
    }
    // BOT: the wells' lower half + the foot — moved up by this look's give, narrowed about the panel's centre by its lean
    rec.bot.hidden = !cutW;
    if (cutW) {
      const z = f.seamW[rec.name] - b.y;
      const m = `linear-gradient(180deg, transparent ${(z - BLEND).toFixed(1)}px, #000 ${(z + BLEND).toFixed(1)}px)`;
      Object.assign(rec.bot.style, size, { transformOrigin: `${(b.cx - f.ox).toFixed(2)}px 0`, transform: `translate3d(0,${b.y}px,0) scaleX(${b.f.toFixed(5)})`, webkitMaskImage: m, maskImage: m });
    }
    // THE LIT LAMPS (the TOP slice's places): each its swap box, the sprite cropped to it
    const sw = p.lamps.length ? p.lamps.reduce((n, q) => n + q.lit[3], 0) : 0;
    Object.assign(rec.grp.style, { transform: `translate3d(0,${f.top}px,0)` });
    p.lamps.forEach((q, i) => {
      const [sx, x, y, lw, lh] = q.lit;
      Object.assign(rec.lamps[i].style, { left: `${x * k}px`, top: `${y * k}px`, width: `${lw * k}px`, height: `${lh * k}px`,
        backgroundSize: `${sw * k}px ${lh * k}px`, backgroundPosition: `${-sx * k}px 0` });
    });
  }
  function show() {
    const want = look;
    const L = layer(want);
    L.ready.then(() => {
      if (gone || look !== want) return;
      for (const x of layers.values()) x.el.classList.toggle('is-on', x === L);
      if (shown !== want) { shown = want; if (onShown) onShown(want); }
    });
  }
  function paintLit(instant) {
    for (const rec of layers.values()) rec.lamps.forEach((l, i) => { l.classList.toggle('is-lit', i < litN); l.classList.toggle('is-instant', !!instant); });
    breathe();
  }
  /** THE BREATH: on while a lamp is lit (every look's group, one start time), off (cancelled, the clock forgotten) when none is */
  function breathe() {
    const on = litN > 0 && !gone && !stillMotion();
    if (on && breathT0 == null) { let ct = null; try { ct = document.timeline.currentTime; } catch { /* no timeline */ } breathT0 = ct == null ? 0 : ct; }
    for (const rec of layers.values()) {
      if (on && !rec.breath && rec.grp.animate) {
        try {
          rec.breath = rec.grp.animate([{ opacity: 1, easing: SINE }, { opacity: BREATH.low[rec.name] ?? 0.25, easing: SINE }, { opacity: 1 }], { duration: BREATH.ms, iterations: Infinity });
          rec.breath.startTime = breathT0;
        } catch { rec.breath = null; }
      } else if (!on && rec.breath) { try { rec.breath.cancel(); } catch { /* gone */ } rec.breath = null; }
    }
    if (!on) breathT0 = null;
  }
  return {
    el,
    /** the look (night | day) — a crossfade once its picture has decoded */
    set(lk) {
      const next = lk === 'day' ? 'day' : 'night';
      if (next === look && layers.size) return;
      look = next;
      if (fit) { show(); paintLit(true); }
    },
    /** the fit (view.js, from its ResizeObserver): every layer placed; the first one picks THE QUALITY STEP's tier */
    layout(f) {
      fit = f;
      if (!tier) tier = tierOf(f);
      el.classList.toggle('is-framed', !!f.framed || f.top > 0.5);
      for (const rec of layers.values()) place(rec);
      show(); paintLit(true);
    },
    /** n warning lamps lit (a spot lands: the next one lights — css .cc-lamp-lit, opacity only) */
    lit(n, { instant = false } = {}) { litN = Math.max(0, Math.min(3, n | 0)); paintLit(instant); },
    /** fetch + decode the other look before it is needed — never shown by this */
    preload(lk) { if (!gone && fit) layer(lk === 'day' ? 'day' : 'night'); },
    name: () => shown || look,
    tier: () => tier,
    ready: () => Promise.all([...layers.values()].filter(x => x.el.classList.contains('is-on')).map(x => x.ready)),
    /** the test hook: is the breath on, its start, each look's animation's start (one clock) + the lit count */
    breath: () => ({ on: breathT0 != null, t0: breathT0, starts: [...layers.values()].map(x => (x.breath ? x.breath.startTime : null)), lit: litN }),
    destroy() { gone = true; for (const rec of layers.values()) if (rec.breath) { try { rec.breath.cancel(); } catch { /* gone */ } } el.remove(); layers.clear(); },
  };
}
