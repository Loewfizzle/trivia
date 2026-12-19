// THE PASSWORD — THE SCENE (LOOK PASS 1 — docs/password.md "THE NEW LOOK"): the RENDERED backdrop behind everything — THE FRONT DOOR (a riveted
// plank door in a brick alley) or THE BACK ROOM (the vault door in its velvet wall), by NIGHT or by DAY (scripts/password-render/ → assets/password/).
// FOUR LAYERS, one per stage × look, each a picture 430 × 960 pt at 3x (THE FIT: its top is the screen's top, its middle the screen's middle;
// a narrower phone loses its sides, a taller screen scales it up to cover — `--k` from a ResizeObserver, never a layout read). NEVER REVEAL
// UNBAKED: a layer is made visible only once its picture has DECODED (until then the screen's own base colour shows); the layer that is on
// stays on until its successor is ready, so a look switch or THE DOOR REVEAL's stage change is a crossfade (opacity only), never a blank.
// The look is the console's (body[data-look] — kit/look.js); the game draws no switch. Desktop / iPad: THE WIDE PICTURE (the same scene through
// a wider window) behind the phone's — the doorway carries on into the alley / the room on both sides.
//   createScene() → { el, set({ stage, look }), preload(stage, look), stage(), destroy() }
import { h } from '../../ui/dom.js';
import { SCENE, WIDE, BACK_W, BACK_H, WIDE_W } from './art.js';

export function createScene() {
  const el = h('div.pw-scene', { 'aria-hidden': 'true' });
  const wide = h('div.pw-scene-wide'); const phone = h('div.pw-scene-phone');
  el.append(wide, phone); el.dataset.stage = 'front';
  const layers = new Map();
  let stage = 'front', look = 'night', gone = false, ro = null;
  const layer = (kind, st, lk) => {
    const k = `${kind}:${st}-${lk}`;
    if (layers.has(k)) return layers.get(k);
    const url = (kind === 'wide' ? WIDE : SCENE)[st][lk];
    const L = h('div.pw-scene-l', { dataset: { k: `${st}-${lk}` } });
    (kind === 'wide' ? wide : phone).append(L);
    const img = new Image(); img.decoding = 'async'; img.src = url;
    const done = () => { if (gone) return; L.style.backgroundImage = `url("${url}")`; L.classList.add('is-ready'); };
    const ready = (img.decode ? img.decode() : new Promise((res, rej) => { img.onload = res; img.onerror = rej; })).then(done, () => { done(); });
    const rec = { el: L, ready, img };
    layers.set(k, rec);
    return rec;
  };
  const isWide = () => el.classList.contains('is-wide');
  function show() {
    const want = `${stage}-${look}`;
    const kinds = isWide() ? ['phone', 'wide'] : ['phone'];
    for (const kind of kinds) {
      const L = layer(kind, stage, look);
      L.ready.then(() => {
        if (gone || `${stage}-${look}` !== want) return;
        for (const [k, x] of layers) if (k.startsWith(kind + ':')) x.el.classList.toggle('is-on', x === L);
      });
    }
  }
  // THE FIT (sizes from a ResizeObserver — never a layout read in a frame): the picture covers a screen taller than 960 pt; past 470 pt wide the
  // wide picture carries the scene out to both sides
  ro = new ResizeObserver(([e]) => {
    const { width: w, height: hh } = e.contentRect;
    const wasWide = isWide(), wideNow = w > BACK_W * Math.max(1, hh / BACK_H) + 40;
    // ONE scale for both pictures (the wide one is the same camera's wider window: at the same scale they line up exactly)
    const k = Math.max(1, hh / BACK_H, wideNow ? w / WIDE_W : 0);
    el.style.setProperty('--k', String(k));
    el.classList.toggle('is-wide', wideNow);
    if (!wasWide && isWide()) show();
  });
  ro.observe(el);
  show();
  return {
    el,
    /** the stage (front | back) + the look (night | day) on screen — a crossfade once the new picture is decoded */
    set(o = {}) {
      const st = o.stage === 'back' ? 'back' : o.stage === 'front' ? 'front' : stage;
      const lk = o.look === 'day' ? 'day' : o.look === 'night' ? 'night' : look;
      if (st === stage && lk === look) return;
      stage = st; look = lk; el.dataset.stage = stage; show();
    },
    /** fetch + decode a picture before it is needed (THE BACK ROOM while THE FRONT DOOR is played; the other look) — never shown by this */
    preload(st, lk) { if (!gone) layer('phone', st, lk); },
    stage: () => stage,
    ready: () => Promise.all([...layers.values()].filter(x => x.el.classList.contains('is-on')).map(x => x.ready)),
    destroy() { gone = true; if (ro) ro.disconnect(); ro = null; el.remove(); layers.clear(); },
  };
}
