// BORDERLINE — THE END OF A MATCH (docs/borderline.md "A MATCH"): the scoreboard inside the console's own end frame (js/ui/final.js, never changed for it): one row a player: place, name, "16 of 20" ("8 of 10"), "left"; a time only where it
// broke a tie. Every row has its place from the start; they light up from the last to the first, the winner last. A tap shows all of it, and so does a refresh. The lab shows the same (lab-room.js).
import { h } from '../../../ui/dom.js';
import { colorHex } from '../../../config.js';
import { clockLine } from '../meta.js';
import { ranking, questionsOf } from './logic.js';

/** WHEN THE ROWS LIGHT UP (ms after the frame stands): the winner (the console says his name 0.1 s later) · the second, so long before him · the others before that: as far apart, or all of them in what time there is */
export const LIT = Object.freeze({ first: 2400, gap: 400, from: 500 });
/** PURE: what the rows say → [{ uid, rank, name, right, time, left }] */
export const rowsOf = (game, nameOf = () => '') => ranking(game).map(p => ({ uid: p.uid, rank: p.rank, name: nameOf(p.uid) || (game.names || {})[p.uid] || 'GHOST', right: p.right, time: p.tie ? clockLine(p.ms, true) : '', left: !!(game.gone || {})[p.uid] }));
/** PURE: → the moment of every row, best first (all who share the first place: together) */
export function litAt(rows) { const w = rows.filter(r => r.rank === 1).length, m = rows.length - w - 1, second = LIT.first - LIT.gap, step = m > 0 ? Math.min(LIT.gap, (second - LIT.from) / m) : 0; return rows.map((r, i) => (i < w ? LIT.first : Math.round(second - (i - w) * step))); }
export function podiumRows(game, { me, nameOf, colorOf }) {
  const rows = rowsOf(game, nameOf), at = litAt(rows); return h('div.bl-board', h('ol.bl-podium', rows.map((r, i) => h('li.bl-pod', { class: [r.uid === me ? 'is-me' : '', r.rank === 1 ? 'is-first' : ''].filter(Boolean).join(' ') || null, style: { '--c': colorOf(r.uid) || '', '--at': `${at[i]}ms` } }, h('b.bl-pod-n', String(r.rank)), h('i.bl-pod-lit', { 'aria-hidden': 'true' }),
    h('span.bl-pod-w', r.name, r.uid === me ? h('small', 'YOU') : null, r.left ? h('small.is-left', 'left') : null), h('span.bl-pod-s', h('span', `${r.right} of ${questionsOf(game)}`), r.time ? h('small', r.time) : null)))), rows.some(r => r.time) ? h('p.bl-pod-why', 'Same score: the faster one is ahead') : null);
}
/** the cartridge's own body in the frame */
export function finalScene(el, game, st) {
  const P = (st && st.players) || {}; el.dataset.podium = 'all'; el.append(podiumRows(game, { me: st && st.uid, nameOf: u => (P[u] || {}).name, colorOf: u => colorHex((P[u] || {}).color) }));
}
/** THE FRAME ON THE PAGE: `el` = the console's end frame · `all`: everything stands at once (a refresh, reduced motion) · `width` = the page's. A tap anywhere shows all; ROOM works from the first moment, REMATCH once the winner stands: a quick host never cuts him off → { el, all() } */
export function standFinal(el, { all = false, width = 375 } = {}) {
  const box = h('div.bl-final', { class: all ? 'is-all' : null }, el), name = el.querySelector('.winner-name'), stands = () => box.classList.contains('is-all') || el.classList.contains('crowned'); let shown = -1e9;
  const fit = () => { if (!name) return; const pen = document.createElement('canvas').getContext('2d'), room = Math.min(width, 560) - 40, most = el.classList.contains('is-alltied') ? 30 : 44; /* (all level: ALL TIED is the headline) */ pen.font = "800 44px 'Saira Condensed', sans-serif"; name.style.setProperty('--px', `${Math.max(22, Math.min(most, Math.floor(44 * room / Math.max(1, pen.measureText(name.textContent).width))))}px`); }; fit(); if (document.fonts && document.fonts.load) document.fonts.load("800 44px 'Saira Condensed'").then(fit, () => {});
  const show = () => { if (!stands()) { shown = performance.now(); box.classList.add('is-all'); } };
  box.addEventListener('pointerup', e => { if (!e.target.closest('.final-back')) show(); });
  // (the tap that shows all is not a tap on REMATCH, wherever it was; nor is a key pressed before he stands)
  box.addEventListener('click', e => { if (e.target.closest('.final-bar') && (!stands() || performance.now() - shown < 400)) { e.stopImmediatePropagation(); e.preventDefault(); show(); } }, true);
  return { el: box, all: show };
}
