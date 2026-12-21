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
//   createScene({ onShown }) → { el, set({ stage, look }), layout(fit), preload(stage, look), warm(stage, look), name(), ready(), destroy() }
import { h } from '../../ui/dom.js';
import { PICS } from './art.js';
import { COMP_W, COMP_H, seamOf } from './fit.js';

/** the tier: 'src' (3x) or 'src2' (2x) — from the composition's device px + the phone's own hints (read once a mount) */
export function tierOf(fit, nav = globalThis.navigator || {}, dpr = globalThis.devicePixelRatio || 1) {
  const c = nav.connection || {};
  if (c.saveData || (nav.deviceMemory && nav.deviceMemory <= 2)) return 'src2';
  return COMP_W * (fit ? fit.s : 1) * dpr > 900 ? 'src' : 'src2';
}

export function createScene({ onShown = null } = {}) {
  const el = h('div.pw-scene', { 'aria-hidden': 'true' });
  const layers = new Map();
  let stage = 'front', look = 'night', gone = false, fit = null, tier = null, shown = '';
  const nameOf = (st, lk) => `${st}-${lk}`;
  function layer(name) {
    if (layers.has(name)) return layers.get(name);
    const p = PICS[name], url = p[tier || 'src'];
    const blur = h('i.pw-pic-blur'), top = h('i.pw-pic-top'), bot = h('i.pw-pic-bot');
    const L = h('div.pw-pic', { dataset: { k: name } }, blur, h('div.pw-pic-comp', top, bot));
    el.append(L);
    const img = new Image(); img.decoding = 'async'; img.src = url;
    const small = new Image(); small.src = p.blur;
    const dec = i => Promise.race([(i.decode ? i.decode() : new Promise((res, rej) => { i.onload = res; i.onerror = rej; })).catch(() => {}), new Promise(res => setTimeout(res, 6000))]);   // (a download that HANGS: shown as it is after 6 s — never a board hidden while its clock runs)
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
  /** a picture's two layers at the fit (static styles: set on a resize, never in play) */
  function place(rec) {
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
      if (!tier) tier = tierOf(f);
      el.classList.toggle('is-framed', f.ox > 0.5 || f.band > 0.5);
      for (const rec of layers.values()) place(rec);
      show();
    },
    /** fetch + decode a picture before it is needed (THE BACK ROOM while THE FRONT DOOR is played; the other look) — never shown by this */
    preload(st, lk) { if (!gone && fit) layer(nameOf(st, lk)); },
    /** LOOK PASS 2: keep a preloaded picture PAINTED under the one on (0.4 % — never seen) so the reveal's crossfade decodes nothing */
    warm(st, lk) { if (gone || !fit) return; const want = nameOf(st, lk); layer(want); for (const x of layers.values()) x.el.classList.toggle('is-warm', x.name === want); },
    /** the picture on screen now (its name — the view places the tiles + the tag on it) */
    name: () => shown || nameOf(stage, look),
    tier: () => tier,
    ready: () => Promise.all([...layers.values()].filter(x => x.el.classList.contains('is-on')).map(x => x.ready)),
    destroy() { gone = true; el.remove(); layers.clear(); },
  };
}
