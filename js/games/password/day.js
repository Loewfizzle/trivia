// THE PASSWORD — THE JAPANESE MORNING's own pieces (the DAY look — the owner, Dec 27; docs/password.md "THE JAPANESE MORNING"): ONE lacquer board with its
// 30 slots, the same place over both scenes · the name plate (合言葉 · THE PASSWORD: one picture, art.js#PLAQUE) · THE KEY TRAY over the whole foot of
// the screen (one gold line, the faint waves) · the dusk over the scene (LOCKED OUT) · the cream wash (a word solved). All of it css/password.css's
// "THE JAPANESE MORNING", copied from the approved screens' own CSS; shown by the picture ON SCREEN ([data-lk="day"] on the screen's root), so by
// night none of it is ever painted. The plate's picture is fetched only by day.
//   createDay() → { dusk, board, tray, wash, layout(fit), load(tier), drop(), ready() }
import { h } from '../../ui/dom.js';
import { PICS, PLAQUE, PX_PT } from './art.js';
import { trayOf, dayScene } from './fit.js';

const SLOT = 162, INSET = 3;   // (a tile lies 3 px inside its slot, all round)

export function createDay() {
  const slots = Array.from({ length: 30 }, () => h('i.pw-sl'));
  const lac = h('div.pw-lac'), box = h('div.pw-slots', slots), plate = h('img.pw-plaque', { alt: '', draggable: 'false', decoding: 'async' });
  const board = h('div.pw-grp.pw-grp-top.pw-day.pw-day-board', { 'aria-hidden': 'true' }, lac, box, plate);
  const body = h('i.pw-tray-body'), waves = h('i.pw-tray-wv'), tray = h('div.pw-day.pw-tray', { 'aria-hidden': 'true' }, body, waves);
  const dusk = h('i.pw-day.pw-dusk', { 'aria-hidden': 'true' }), wash = h('i.pw-day.pw-wash', { 'aria-hidden': 'true' });
  let ready = null;
  return {
    dusk, board, tray, wash,
    /** everything at the fit (a resize only) */
    layout(fit) {
      const K = fit.s / PX_PT, p = PICS['front-day'], [x0, y0, x1, y1] = p.frame;
      const put = (el, x, y, w, hh) => Object.assign(el.style, { left: `${(x * K).toFixed(2)}px`, top: `${(y * K).toFixed(2)}px`, width: `${(w * K).toFixed(2)}px`, height: `${(hh * K).toFixed(2)}px` });
      put(lac, x0, y0, x1 - x0, y1 - y0);
      slots.forEach((s, i) => put(s, p.cols[i % 5] - INSET, p.rows[Math.floor(i / 5)] - INSET, SLOT, SLOT));
      put(plate, ...PLAQUE.box);
      const t = trayOf(fit);
      Object.assign(tray.style, { left: `${t.x}px`, top: `${t.y}px`, width: `${t.w}px`, height: `${Math.max(0, t.h)}px` });
      tray.classList.toggle('is-wide', dayScene(fit).wide);
    },
    /** the plate's picture (by day only) — `tier` 'src' | 'src2' */
    load(tier) {
      if (ready) return ready;
      plate.src = PLAQUE[tier] || PLAQUE.src;
      ready = (plate.decode ? plate.decode() : Promise.resolve()).catch(() => {}).then(() => { plate.classList.add('is-ready'); });
      return ready;
    },
    drop() { ready = null; plate.classList.remove('is-ready'); plate.removeAttribute('src'); },
    ready: () => ready || Promise.resolve(),
  };
}
