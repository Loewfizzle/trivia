// THE PASSWORD — THE SCENE (THE LOOK REDO — the owner, Dec 19; docs/password.md "THE LOOK REDO"): Grok's PAINTED scene fills the screen —
// THE FRONT DOOR / THE BACK ROOM × NIGHT / DAY (art.js#PICS: the owner's approved stills with nothing drawn on them). The game draws only the
// live pieces into it (view.js). ONE LAYER A PICTURE (`.pw-pic`), crossfaded on opacity (a look switch, THE DOOR REVEAL), each made of:
//   the BLUR — the same picture, tiny + pre-blurred + darkened, scaled to COVER the screen (only seen past the composition: a wider screen /
//     a desktop's sides, a tall iPad's bands) · the TOP layer — the picture at the fit's scale, the TOP GROUP's place (the scene + the panel) ·
//     the BOTTOM layer — the same picture at the BOTTOM GROUP's place (the plate), shown only below a soft seam in the painted door (fit.js
//     #seamOf): on a shorter screen the door between gives, the two layers meet in it. At the still's own shape the two coincide exactly.
// NEVER REVEAL UNBAKED: a picture's layer turns on only once it has DECODED (until then the screen's base shows); the layer on stays on until
// its successor is ready. THE QUALITY STEP: the full 3x picture (`src`) where the composition needs it (430·s·dpr > 900 device px) on a phone
// that isn't weak; else the 2x one (`src2` — a 2x screen, Save-Data, ≤ 2 GB of memory). The look is the console's (body[data-look]).
// THE JAPANESE MORNING (the owner, Dec 27): BY DAY a picture has no two halves (the lacquer tray covers the foot, so nothing has to give): THE GARDEN is
// one layer; THE SHRINE is TWO, the path behind + the gate in front (kept apart: the flight goes through the gates), and the writing on the gate's posts is
// one canvas in the gate's layer (signs.js — drawn once: `sign(day)`). Each is a plain <img> layer of its own from the mount (will-change, an identity transform, its
// aim point as the origin: flight.js), with no mask over it: on a wide screen the soft sides are two strips of the blurred picture laid OVER the column's edges. The scene has its own cover scale (fit.js#dayScene). THE MEMORY: only the look on
// screen is held; the other one is fetched when the look changes, then the old one's layers go (`drop(look)`).
// NORDHOUSE (Dec 30): `T` = the day's look (themes.js): its own pictures; THE BEACH = the painting + the sun behind the horizon's edge + one wave + the driftwood (each a piece of its own: nh-life.js moves
// them + lays its own between them: `live`), THE BONFIRE = one painting; both slide up on a short page (fit.js#slideOf). melt(stage) = the bonfire fading in OVER the beach, which stays whole under it (fading both would show the black behind).
//   createScene({ onShown, T }) → { el, set({ stage, look }), layout(fit), preload(stage, look), warm(stage, look), name(), ready(), isReady(stage, look), sign(day),
//     drop(look), flies() → { pic, gate }, destroy() }
import { h } from '../../ui/dom.js';
import { SIGNS, PX_PT, PIC_W, PIC_H } from './art.js';
import { COMP_W, COMP_H, seamOf, dayScene, trayOf, slideOf, sunDownOf } from './fit.js';
import { THEMES } from './themes.js';
import { columnFit, writePosts, MOST_SIGNS } from './signs.js';
import { originOf, fresh } from './flight.js';

const SOFT = 10;   // (px: the column's soft side on a wide screen)

/** the tier: 'src' (3x) or 'src2' (2x) — from the composition's device px + the phone's own hints (read once a mount) */
export function tierOf(fit, nav = globalThis.navigator || {}, dpr = globalThis.devicePixelRatio || 1) {   // (by day: its own cover scale, { s: dayScene(fit).c })
  const c = nav.connection || {};
  if (c.saveData || (nav.deviceMemory && nav.deviceMemory <= 2)) return 'src2';
  return COMP_W * (fit ? fit.s : 1) * dpr > 900 ? 'src' : 'src2';
}

const pct = (v, of) => `${(v / of * 100).toFixed(4)}%`, boxed = (e, [x, y, w, hh], W = PIC_W, H = PIC_H) => (Object.assign(e.style, { left: pct(x, W), top: pct(y, H), width: pct(w, W), height: pct(hh, H) }), e);   // (a piece's place, in shares of its painting: a resize moves nothing by hand)

export function createScene({ onShown = null, T = THEMES.japan, live = null } = {}) {   // (live = nh-life.js: it lays what moves into a day layer)
  const PICS = T.pics;
  const el = h('div.pw-scene', { 'aria-hidden': 'true' });
  const layers = new Map();
  let stage = 'front', look = 'night', gone = false, fit = null, tier = null, dayTier = null, shown = '', signDay = '', melting = null;
  const nameOf = (st, lk) => `${st}-${lk}`;
  const isDay = name => name.endsWith('-day');
  const dec = i => Promise.race([(i.decode ? i.decode() : new Promise((res, rej) => { i.onload = res; i.onerror = rej; })).catch(() => {}), new Promise(res => setTimeout(res, 6000))]);   // (a download that HANGS: shown as it is after 6 s — never a board hidden while its clock runs)
  function layer(name) {
    if (layers.has(name)) return layers.get(name);
    if (isDay(name)) return dayLayer(name);
    const p = PICS[name], url = p[tier || 'src'];
    const blur = h('i.pw-pic-blur'), top = h('i.pw-pic-top'), bot = h('i.pw-pic-bot');
    const L = h('div.pw-pic', { dataset: { k: name } }, blur, h('div.pw-pic-comp', top, bot));
    el.append(L);
    const img = new Image(); img.decoding = 'async'; img.src = url;
    const small = new Image(); small.src = p.blur;
    const done = () => {
      if (gone) return;
      blur.style.backgroundImage = `url("${p.blur}")`;
      top.style.backgroundImage = bot.style.backgroundImage = `url("${url}")`;
      L.classList.add('is-ready');
    };
    const rec = { el: L, top, bot, name, ready: Promise.all([dec(img), dec(small)]).then(done) };
    layers.set(name, rec);
    if (fit) place(rec);
    return rec;
  }
  /** BY DAY: one picture, or the path + the gate (the gate's layer carries the writing) */
  function dayLayer(name) {
    const p = PICS[name], t = dayTier || 'src', load = src => { const i = new Image(); i.decoding = 'async'; i.src = src; return i; };
    const pic = (cls, src) => h(`img.${cls}`, { alt: '', draggable: 'false', decoding: 'async', src });
    const blur = h('i.pw-pic-blur'), top = pic('pw-pic-top', p[t]);
    const cv = p.gate ? h('canvas.pw-signs') : null, front = p.gate ? pic('pw-gate-pic', p[t === 'src2' ? 'gate2' : 'gate']) : null, gate = p.gate ? h('div.pw-gate', front, cv) : null;
    const S = p.sun, sunk = S ? h('div.pw-sunk', boxed(h('i.pw-sun'), S.box, S.clip[2], S.clip[3])) : null, sun = S ? boxed(h('div.pw-sunbox', sunk), S.clip) : null, parts = (p.parts || []).map(q => boxed(pic(`pw-part.is-${q.k}`, q[t]), q.box));
    const comp = h('div.pw-pic-comp', top, sun, parts, gate), sides = [0, 1].map(() => h('canvas.pw-side', { hidden: true }));
    const L = h('div.pw-pic.is-day', { dataset: { k: name } }, blur, comp, sides);
    el.append(L);
    const small = load(p.blur), atlas = gate ? load(SIGNS.src) : null;
    const rec = { el: L, comp, sun, top, gate, cv, name, sides, small, atlas: null, drawn: '' };
    if (atlas) dec(atlas).then(() => { rec.atlas = atlas; write(rec); });
    rec.ready = Promise.all([dec(top), dec(small), front ? dec(front) : null, atlas ? dec(atlas) : null, ...parts.map(dec)]).then(() => {
      if (gone) return;
      blur.style.backgroundImage = `url("${p.blur}")`;
      write(rec); soften(rec); rec.ok = true;
      L.classList.add('is-ready');
      if (gate) requestAnimationFrame(() => requestAnimationFrame(() => fresh([gate])));
    });
    layers.set(name, rec);
    if (fit) place(rec);
    if (live) try { live.dress(name, { top, sun, sunk, parts, low: t === 'src2' }); } catch (e) { console.warn('[password] what moves', e); }   // (polish: without it the still picture)
    return rec;
  }
  /** a wide screen: the column's two soft sides = the blurred picture behind, laid over its edges (nothing masks a layer that flies) */
  function soften(rec) {
    const d = fit && dayScene(fit), im = rec.small;
    if (!d || !im.naturalWidth) return;
    const k = Math.max(fit.W / im.naturalWidth, fit.H / im.naturalHeight), w = im.naturalWidth * k, hh = im.naturalHeight * k;
    rec.sides.forEach((cv, i) => {
      cv.hidden = !d.wide; if (!d.wide) return;
      const x = i ? d.x + d.w - SOFT : d.x - 1, W = SOFT + 1, H = Math.round(fit.H);
      cv.width = W; cv.height = H; Object.assign(cv.style, { left: `${x}px`, width: `${W}px`, height: `${H}px` });
      const g = cv.getContext('2d'), m = g.createLinearGradient(0, 0, W, 0);
      g.imageSmoothingQuality = 'high'; g.drawImage(im, (fit.W - w) / 2 - x, (fit.H - hh) / 2, w, hh);
      m.addColorStop(i ? 1 : 0, '#000'); m.addColorStop(i ? 0 : 1, '#0000');
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, W, H);
    });
  }
  /** the writing on the posts: once the run's day + the signs are in (again only at a new size) */
  function write(rec) {
    if (gone || !rec.cv || !rec.atlas || !rec.atlas.naturalWidth || !fit || !signDay) return;
    const d = dayScene(fit), t = trayOf(fit), K = d.c / PX_PT, dpr = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1));
    const at = columnFit(MOST_SIGNS, t.y / K), top = at.y - 60, rows = (MOST_SIGNS - 1) * at.step + 120;
    const W = Math.round(d.w * dpr), H = Math.round(rows * K * dpr), key = `${signDay} ${W} ${H} ${top.toFixed(1)}`;
    if (rec.drawn === key) return;
    rec.drawn = key;
    rec.cv.width = W; rec.cv.height = H;
    Object.assign(rec.cv.style, { top: `${(top * K).toFixed(2)}px`, width: `${d.w}px`, height: `${(rows * K).toFixed(2)}px` });
    writePosts(rec.cv.getContext('2d'), rec.atlas, signDay, at, K * dpr, top);
    rec.cv.dataset.day = signDay;
  }
  /** a picture's two layers at the fit (static styles: set on a resize, never in play) */
  function place(rec) {
    if (isDay(rec.name)) {
      const d = dayScene(fit);
      rec.el.classList.toggle('is-wide', d.wide);
      Object.assign(rec.comp.style, { left: `${d.x}px`, width: `${d.w}px` });
      if (T.slide) Object.assign(rec.comp.style, { top: `${(-slideOf(fit) * d.c / PX_PT).toFixed(2)}px`, bottom: 'auto', height: `${d.h}px` });
      if (rec.sun) rec.sun.style.setProperty('--sd', `${(sunDownOf(fit) * d.c / PX_PT).toFixed(2)}px`);
      const [ax, ay] = originOf(rec.gate ? 'two' : 'one', d.c);
      for (const e of [rec.top, rec.gate]) if (e) Object.assign(e.style, { width: `${d.w + (T.slide && !d.wide ? 0.5 : 0)}px`, height: `${d.h}px`, transformOrigin: `${ax.toFixed(2)}px ${ay.toFixed(2)}px` });
      soften(rec);
      return write(rec);
    }
    const f = fit, s = f.s, w = COMP_W * s, hh = COMP_H * s;
    const comp = rec.top.parentNode;
    Object.assign(comp.style, { left: `${f.ox}px`, width: `${w}px` });
    // a tall screen (an iPad): the painting is centred with the blurred picture above + below — its top + foot fade into it too
    if (f.band > 0.5) {
      const t = f.topOff, b = f.botOff + hh, m = `linear-gradient(90deg, transparent, #000 10px, #000 calc(100% - 10px), transparent), linear-gradient(180deg, transparent ${t.toFixed(1)}px, #000 ${(t + 16).toFixed(1)}px, #000 ${(b - 16).toFixed(1)}px, transparent ${b.toFixed(1)}px)`;
      Object.assign(comp.style, { webkitMaskImage: m, maskImage: m, webkitMaskComposite: 'source-in', maskComposite: 'intersect' });
    } else Object.assign(comp.style, { webkitMaskImage: '', maskImage: '', webkitMaskComposite: '', maskComposite: '' });
    Object.assign(rec.top.style, { transform: `translate3d(0,${f.topOff}px,0)`, width: `${w}px`, height: `${hh}px` });
    const [a, b] = seamOf(f, rec.name), ra = a - f.botOff, rb = b - f.botOff;
    const m = `linear-gradient(180deg, transparent ${ra.toFixed(1)}px, #000 ${rb.toFixed(1)}px)`;
    Object.assign(rec.bot.style, { transform: `translate3d(0,${f.botOff}px,0)`, width: `${w}px`, height: `${hh}px`, webkitMaskImage: m, maskImage: m });
    rec.bot.hidden = Math.abs(f.give) < 0.5;   // (at the still's own shape the two layers are the same pixels — one is enough)
  }
  function show() {
    if (melting) return;   // (the dissolve owns the two layers: its end shows the new one)
    const want = nameOf(stage, look);
    const L = layer(want);
    L.ready.then(() => {
      if (gone || nameOf(stage, look) !== want) return;
      for (const x of layers.values()) x.el.classList.toggle('is-on', x === L);
      if (shown !== want) { shown = want; if (onShown) onShown(want); }
    });
  }
  return {
    el,
    /** the stage (front | back) + the look (night | day) — a crossfade once the new picture has decoded */
    set(o = {}) {
      const st = o.stage === 'back' ? 'back' : o.stage === 'front' ? 'front' : stage;
      const lk = o.look === 'day' ? 'day' : o.look === 'night' ? 'night' : look;
      if (st === stage && lk === look && layers.size) return;
      stage = st; look = lk; el.dataset.stage = stage;
      if (fit) show();
    },
    /** the fit (view.js, from its ResizeObserver): every layer placed; the first one picks THE QUALITY STEP's tier */
    layout(f) {
      fit = f;
      if (!tier) { tier = tierOf(f); dayTier = tierOf({ s: dayScene(f).c }); }
      el.classList.toggle('is-framed', f.ox > 0.5 || f.band > 0.5);
      for (const rec of layers.values()) place(rec);
      show();
    },
    /** fetch + decode a picture before it is needed (THE BACK ROOM while THE FRONT DOOR is played; the other look) — never shown by this */
    preload(st, lk) { if (!gone && fit) layer(nameOf(st, lk)); },
    /** LOOK PASS 2: keep a preloaded picture PAINTED under the one on (0.4 % — never seen) so the reveal's crossfade decodes nothing */
    warm(st, lk) { if (gone || !fit) return; const want = nameOf(st, lk); layer(want); for (const x of layers.values()) x.el.classList.toggle('is-warm', x.name === want); },
    /**
     * NORDHOUSE: the other stage fades in OVER the one on screen (`frames`, `ms`; from `wait` ms on, never before its picture has decoded) → { begun(), over (a Promise), stop() = the end state at once }.
     * Its layer has stood painted at 0.4 % since the start (warm): nothing decodes in the middle.
     */
    melt(st, { ms, frames, wait = 0 }) {
      const want = nameOf(st, look), to = layer(want), t0 = performance.now(); let a = null, done = false, t = 0, tell;
      stage = st; el.dataset.stage = st;
      const me = melting = {
        begun: () => !!a, anims: () => (a && !done ? [a] : []), over: new Promise(r => { tell = r; }),
        stop() {
          if (done) return;
          done = true; clearTimeout(t); melting = null; tell();
          if (gone) return;
          if (!to.el.classList.contains('is-ready')) return show();
          el.classList.add('is-cut');   // (no crossfade of its own on top: the two change places in one frame)
          for (const x of layers.values()) x.el.classList.toggle('is-on', x === to);
          if (a) a.cancel(); to.el.classList.remove('is-over');
          if (shown !== want) { shown = want; if (onShown) onShown(want); }
          let q = 0; const free = () => { clearTimeout(q); if (!melting) el.classList.remove('is-cut'); }; q = setTimeout(free, 120); requestAnimationFrame(() => requestAnimationFrame(free));
        },
      };
      to.ready.then(() => { if (done || gone) return; t = setTimeout(() => { if (done || gone) return; to.el.classList.add('is-over'); a = to.el.animate(frames, { duration: ms, easing: 'linear', fill: 'both' }); a.finished.then(() => me.stop(), () => {}); }, Math.max(0, wait - (performance.now() - t0))); });
      return me;
    },
    melting: () => !!melting,
    /** the picture on screen now (its name — the view places the tiles + the tag on it) */
    name: () => shown || nameOf(stage, look),
    tier: () => (look === 'day' ? dayTier : tier) || tier,
    isReady: (st, lk) => { const x = layers.get(nameOf(st, lk)); return !!x && x.el.classList.contains('is-ready'); },
    /** THE WRITING's day (the RUN's own — the server's start has answered) */
    sign(day) { if (!day || day === signDay) return; signDay = day; for (const x of layers.values()) write(x); },
    /** a look that left the screen: its layers go (their pictures with them) */
    drop(lk) { for (const [n, x] of [...layers]) if (n.endsWith(`-${lk}`) && n !== shown && n !== nameOf(stage, look)) { x.el.remove(); layers.delete(n); } },
    /** BY DAY: the layers of the picture on screen that fly */
    flies() { const x = layers.get(nameOf(stage, look)); return x && x.comp && x.ok ? { pic: x.top, gate: x.gate } : null; },
    /** THE GARDEN's box (the pond is drawn in it) */
    ready: () => Promise.all([...layers.values()].filter(x => x.el.classList.contains('is-on')).map(x => x.ready)),
    destroy() { gone = true; el.remove(); layers.clear(); },
  };
}
