// THE CHAMPION LOOK — the art (the owner, Nov 26 — docs/vault.md "THE CHAMPION LOOK"): the WEEKLY CHAMPION's card, slim + full, layered ON TOP of the
// player's own card: the BRUSHED-GOLD SEAL with the crown (a bright glint sweeps it every 3 s) · the gold frame (its glow BREATHES) · one soft gleam
// along the frame in time with the glint. Only transform + opacity ever move (css/vault.css "THE CHAMPION LOOK"): the glow = a static baked shadow whose
// OPACITY breathes, the glint + the gleam = highlights that slide. A slim card moves only in a live slot (.ch-live — ui/live-lane.js); reduced motion =
// a still seal + frame. WHO wears it: core/champ.js (strip-board.js#stripFor + full.js ask it — never a game).
//   champDress(el, { full, n }) — the layers onto a strip / a full card (n = their weekly crowns: ×N on the seal from 2) · champRoom / layChamp — the slim seal's place
//   (strip.js#layStep asks) · crownMark(n) — THE CROWN COUNT's small PLAIN crown beside a past winner's level (one colour, no gold, no glow, no seal)
import { h } from '../ui/dom.js';

/** the seal's size on a slim card: 34 pt, smaller only where the band between the name and the face is narrower (never under MIN — then it hangs on the
 *  card's top-right corner, as on the full card, clear of the name, the face and the gem) */
export const SEAL = 34, SEAL_MIN = 26, GAP = 4, CORNER = 30;
const SVG = 'http://www.w3.org/2000/svg';
const el = (tag, a, ...kids) => { const n = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(a || {})) n.setAttribute(k, v); n.append(...kids); return n; };
/** a 28-point rosette (a struck seal's milled edge), r0 / r1 = its valleys / tips */
export function rosette(n = 28, r0 = 45.4, r1 = 49) {
  let d = '';
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? r0 : r1; d += `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)} `; }
  return `${d}Z`;
}
/** the brushed grain: fine horizontal strokes of uneven length + light (a fixed pattern — the same on every phone) */
export function grain(rows = 34) {
  const out = [];
  let s = 7;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < rows; i++) {
    const y = 10 + (80 * (i + 0.5)) / rows, w = 14 + rnd() * 62, x = 8 + rnd() * (84 - w);
    out.push([+x.toFixed(1), +y.toFixed(1), +w.toFixed(1), rnd() < 0.5 ? 0 : 1, +(0.1 + rnd() * 0.22).toFixed(2)]);
  }
  return out;
}
let uid = 0;
function sealSvg() {
  const k = `chs${++uid}`, u = id => `url(#${k}${id})`;
  const grad = (id, o, ...stops) => el(o.r ? 'radialGradient' : 'linearGradient', { id: k + id, ...o.a }, ...stops.map(([p, c]) => el('stop', { offset: p, 'stop-color': c })));
  const crown = 'M27 62 L24 37 L37.5 48 L50 29 L62.5 48 L76 37 L73 62 Z';
  return el('svg', { viewBox: '0 0 100 100', class: 'vl-ch-svg', 'aria-hidden': 'true', focusable: 'false' },
    el('defs', null,
      grad('e', { a: { x1: 0.1, y1: 0, x2: 0.9, y2: 1 } }, [0, '#fff3c4'], [0.3, '#e9b84a'], [0.58, '#8a5a12'], [0.8, '#d9a136'], [1, '#6d430a']),
      grad('f', { a: { x1: 0.15, y1: 0.05, x2: 0.85, y2: 0.95 } }, [0, '#ffeeb4'], [0.34, '#f2c75a'], [0.62, '#c98d24'], [1, '#8f5c10']),
      grad('i', { a: { x1: 0.15, y1: 0, x2: 0.85, y2: 1 } }, [0, '#8a5a12'], [0.5, '#f7d983'], [1, '#fff3c8']),
      grad('c', { a: { x1: 0.2, y1: 0, x2: 0.6, y2: 1 } }, [0, '#fffbe6'], [0.5, '#ffe39a'], [1, '#e6ae3c']),
      el('clipPath', { id: `${k}p` }, el('circle', { cx: 50, cy: 50, r: 41 }))),
    el('path', { d: rosette(), fill: u('e') }),
    el('circle', { cx: 50, cy: 50, r: 43, fill: '#5d390a' }),
    el('circle', { cx: 50, cy: 50, r: 41.4, fill: u('f') }),
    el('g', { 'clip-path': u('p') }, ...grain().map(([x, y, w, light, o]) => el('rect', { x, y, width: w, height: 0.9, rx: 0.4, fill: light ? '#fff8d8' : '#5a3606', 'fill-opacity': o }))),
    el('circle', { cx: 50, cy: 50, r: 35.5, fill: 'none', stroke: u('i'), 'stroke-width': 2.2 }),
    // the crown: struck INTO the gold — a dark lower edge, the bright face, a lit top line
    el('path', { d: crown, fill: '#4a2c04', transform: 'translate(0 2.6)' }),
    el('rect', { x: 27, y: 65.5, width: 46, height: 6.6, rx: 1.6, fill: '#4a2c04' }),
    el('path', { d: crown, fill: u('c'), stroke: '#5a3606', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }),
    el('rect', { x: 27, y: 63.6, width: 46, height: 6.4, rx: 1.6, fill: u('c'), stroke: '#5a3606', 'stroke-width': 1.4 }),
    ...[[24, 35], [50, 26.5], [76, 35]].map(([cx, cy]) => el('circle', { cx, cy, r: 4.4, fill: u('c'), stroke: '#5a3606', 'stroke-width': 1.4 })),
    el('circle', { cx: 50, cy: 54, r: 3.4, fill: '#8f1230', stroke: '#5a0a1c', 'stroke-width': 0.9 }));
}
/** the seal: the struck gold + its glint (a highlight that slides across, clipped to the seal) */
const seal = (cls, n = 0) => h(`i.vl-ch-seal${cls}`, { 'aria-hidden': 'true' }, sealSvg(), h('i.vl-ch-cut', h('i.vl-ch-glint')), n > 1 ? h('b.vl-ch-n', `×${n}`) : null);
/** THE CROWN COUNT (the owner, Nov 29): a past winner's small plain crown + its count from 2 — the level line's own ink, flat */
export function crownMark(n) {
  return h('span.vl-cr', { 'aria-hidden': 'true' },
    el('svg', { viewBox: '0 0 24 18', class: 'vl-cr-svg', focusable: 'false' }, el('path', { d: 'M3.4 13.2 L1.6 3.4 L7.5 7.6 L12 1 L16.5 7.6 L22.4 3.4 L20.6 13.2 Z M3.6 14.8 H20.4 V17.4 H3.6 Z', fill: 'currentColor' })),
    n > 1 ? h('b', `×${n}`) : null);
}

/** the look onto a slim strip / a full card (once) */
export function champDress(card, { full = false, n = 0 } = {}) {
  if (!card || card.classList.contains('is-champ')) return card;
  card.classList.add('is-champ');
  if (full) card.classList.add('is-champ-full');
  card.append(h('i.vl-ch-glow', { 'aria-hidden': 'true' }), h('i.vl-ch-frame', { 'aria-hidden': 'true' }), h('i.vl-ch-ring', { 'aria-hidden': 'true' }, h('i.vl-ch-gleam')), seal(full ? '.is-full' : '', n));
  return card;
}

/** where the FACE side of the band begins (px from the strip's left): the card's hero (vault/hero.js) — else the tier gem's corner */
const faceX = (strip, hero) => { const W = strip.clientWidth; return Math.min(hero ? hero[0] * W : W, W - 40); };
/** the plate's cap on a champion's strip: the name ends where the seal's band begins — px, or '' (a strip not laid out yet). A card whose face comes so
 *  far left that a 12-letter name + a whole seal can't both fit keeps the NAME whole: the cap never goes under what the name needs at its floor size */
export function champRoom(strip, plate, hero) {
  const W = strip.clientWidth;
  if (!W) return '';
  const want = faceX(strip, hero) - plate.offsetLeft - (SEAL + 2 * GAP), floor = Math.min(NAME_FLOOR, W - 58);
  return `${Math.floor(Math.max(floor, want))}px`;
}
/** the plate's width a 12-letter name needs near fitName's floor (12 px one line): the emblem + the gaps + ~95 px of letters */
export const NAME_FLOOR = 163;
/** PURE: the seal's size + centre in the band [a, b] (px) — as big as fits (34 → 26), in its middle (a wide band: nearer the name, a crest beside it) |
 *  { corner } — the band can't hold it: the card's corner */
export function sealAt(a, b) {
  const band = b - a, s = Math.min(SEAL, Math.floor(band - 2 * GAP));
  if (s < SEAL_MIN) return { s: CORNER, x: 0, corner: true };
  return { s, x: Math.round(Math.min((a + b) / 2, a + 14 + s / 2) * 2) / 2, corner: false };
}
export function layChamp(strip, plate, hero) {
  const s = strip.querySelector(':scope > .vl-ch-seal');
  if (!s || !strip.clientWidth) return;
  const a = plate.offsetLeft + plate.offsetWidth, P = sealAt(a, faceX(strip, hero));
  const v = `${P.s}|${P.x}`;
  if (s.dataset.at === v) return;
  s.dataset.at = v; s.classList.toggle('is-corner', P.corner);
  s.style.setProperty('--cs', `${P.s}px`); s.style.left = P.corner ? '' : `${P.x}px`;
}
