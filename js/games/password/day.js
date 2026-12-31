// THE PASSWORD — THE JAPANESE MORNING's own pieces (the DAY look — the owner, Dec 27; docs/password.md "THE JAPANESE MORNING"): ONE lacquer board with its
// 30 slots, the same place over both scenes · the name plate (合言葉 · THE PASSWORD: one picture, art.js#PLAQUE) · THE KEY TRAY over the whole foot of
// the screen (one gold line, the faint waves) · the dusk over the scene (LOCKED OUT) · the cream wash + the light (a word solved: flight.js). All of it css/password.css's
// "THE JAPANESE MORNING", copied from the approved screens' own CSS; shown by the picture ON SCREEN ([data-lk="day"] on the screen's root), so by
// night none of it is ever painted. The plate's picture is fetched only by day.
// NORDHOUSE (Dec 30): the same board in another skin (themes.js's row): the wooden frame round it, the carved trail sign on it, dark wood inside at the end.
//   createDay(T) → { dusk, board, tray, light, wash, layout(fit), aim(fit, kind), load(tier), heads(), drop(), ready() }
import { h } from '../../ui/dom.js';
import { PX_PT } from './art.js';
import { trayOf, dayScene, slideOf } from './fit.js';
import { THEMES } from './themes.js';
import { originOf, paintLight, LIGHT_PX } from './flight.js';

const SLOT = 162, INSET = 3;   // (a tile lies 3 px inside its slot, all round)

export function createDay(T = THEMES.japan) {
  const slots = Array.from({ length: 30 }, () => h('i.pw-sl'));
  const lac = h('div.pw-lac'), box = h('div.pw-slots', slots), plate = h('img.pw-plaque', { alt: '', draggable: 'false', decoding: 'async' });
  const F = T.frame, pic = cls => (F ? h(`img.${cls}`, { alt: '', draggable: 'false', decoding: 'async' }) : null), wood = pic('pw-wood'), frame = pic('pw-frame'), shade = F ? h('i.pw-inside') : null;
  const board = h('div.pw-grp.pw-grp-top.pw-day.pw-day-board', { 'aria-hidden': 'true' }, lac, wood, shade, box, frame, plate);
  const body = h('i.pw-tray-body'), waves = h('i.pw-tray-wv'), tray = h('div.pw-day.pw-tray', { 'aria-hidden': 'true' }, body, waves);
  const dusk = h('i.pw-day.pw-dusk', { 'aria-hidden': 'true' }), wash = h('i.pw-day.pw-wash', { 'aria-hidden': 'true' });
  const light = h('canvas.pw-day.pw-light', { 'aria-hidden': 'true', style: { width: `${LIGHT_PX}px`, height: `${LIGHT_PX}px` } });
  let ready = null, lit = false, heads = null;
  return {
    dusk, board, tray, light, wash,
    /** everything at the fit (a resize only) */
    layout(fit) {
      const K = fit.s / PX_PT, p = T.pics['front-day'], [x0, y0, x1, y1] = p.frame;
      const put = (el, x, y, w, hh) => Object.assign(el.style, { left: `${(x * K).toFixed(2)}px`, top: `${(y * K).toFixed(2)}px`, width: `${(w * K).toFixed(2)}px`, height: `${(hh * K).toFixed(2)}px` });
      put(lac, x0, y0, x1 - x0, y1 - y0);
      slots.forEach((s, i) => put(s, p.cols[i % 5] - INSET, p.rows[Math.floor(i / 5)] - INSET, SLOT, SLOT));
      put(plate, ...T.sign.box);
      if (F) { put(frame, ...F.box); put(wood, ...F.inside); put(shade, ...F.inside); }
      const t = trayOf(fit);
      Object.assign(tray.style, { left: `${t.x}px`, top: `${t.y}px`, width: `${t.w}px`, height: `${Math.max(0, t.h)}px` });
      tray.classList.toggle('is-wide', dayScene(fit).wide);
      if (T.fire) { const d = dayScene(fit), q = d.c / PX_PT, [x, y, r] = T.fire; for (const [k, v] of [['x', d.x + x * q], ['y', (y - slideOf(fit)) * q], ['r', r * q]]) dusk.style.setProperty(`--f${k}`, `${v.toFixed(1)}px`); }   // (LOCKED OUT: where the fire is on this screen)
    },
    /** where THE LIGHT goes for a flight: the point it aims at, from its place at rest (css: the middle, 45 % down) → a transform, never a layout in play */
    aim(fit, kind) { const d = dayScene(fit), [x, y] = originOf(kind, d.c); return `translate(${(d.x + x - fit.W * 0.5).toFixed(1)}px, ${(y - fit.H * 0.45).toFixed(1)}px)`; },
    /** the plate's picture (by day only) — `tier` 'src' | 'src2' */
    load(tier) {
      if (!lit) { lit = true; if (!T.melt) paintLight(light); }   // (a dissolve has no light)
      if (ready) return ready;
      const dec = i => (i.decode ? i.decode() : Promise.resolve()).catch(() => {});
      plate.src = T.sign[tier] || T.sign.src;
      if (F) { frame.src = F[tier] || F.src; wood.src = F.wood; dec(wood); }
      ready = Promise.all([dec(plate), F ? dec(frame) : null]).then(() => { plate.classList.add('is-ready'); if (F) frame.classList.add('is-ready'); });
      return ready;
    },
    /** THE END's two headlines in the plate's lettering (one picture), decoded long before an end screen → its address, or null (then the real text shows) */
    heads() { if (!heads) { const i = new Image(); i.src = T.heads.src; heads = (i.decode ? i.decode() : Promise.resolve()).then(() => T.heads.src, () => null); heads.pic = i; } return heads; },
    drop() { ready = null; for (const e of [plate, frame, wood]) if (e) { e.classList.remove('is-ready'); e.removeAttribute('src'); } lit = false; light.width = light.height = 0; },
    ready: () => ready || Promise.resolve(),
  };
}
