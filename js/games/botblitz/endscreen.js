// BOT BLITZ — THE END CARD (docs/botblitz.md "THE END CARD"): JAYWALK's end-screen layout on the console's own classes (css/components.css: the frame, THE END
// NEON's header, STANDARD A's foot): the header, the cause, THE SCORE, YOUR BEST, the zone reached + the biggest army, YOUR TABLE (empty until it counts), PLAY AGAIN · SHARE | CITY. No flash.
import { h, HTML } from '../../ui/dom.js';
import { SUB, DIV, BY, BLOB, UFO, BRUTE, ROGUES, ROCK, STEEL, LASER, TICK_HZ } from './tuning.js';

/** the game's neon (metas.js NEON's shape): BOT cyan, BLITZ gold */
export const NEON = Object.freeze({ name: [['BOT', '#3fe8ff', '#1aa6ff'], ['BLITZ', '#ffc23d', '#ff8a1a']], mode: ['#b9d3ff', '#4a7dff'], line: ['#9ff3ff', '#22b8ff'] });
export const ACCENT = '#22d3f5', ACCENT_INK = '#04121c';
const ICONS = {
  again: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M20 3.5v4.8h-4.8"/>',
  share: '<path d="M12 15V3.8"/><path d="M7.6 8 12 3.6 16.4 8"/><path d="M5 12.5v6.5h14v-6.5"/>',
  city: '<path d="M3.8 11.2 12 4l8.2 7.2"/><path d="M6.3 9.4V20h11.4V9.4"/><path d="M10 20v-5.2h4V20"/>',
};
const icon = id => h('i.final-ico', { 'aria-hidden': 'true', [HTML]: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[id]}</svg>` });
export const num = n => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** the header: BOT BLITZ · SOLO in its colours (also the opening's title, with no mode) */
export function header(mode = 'SOLO') {
  const word = ([w, c, g], i) => h(`b.fn-w.fn-w${i + 1}`, { 'aria-hidden': 'true', style: { '--fn': c, '--fn-g': g } }, w);
  return h('span.fn-hd', { role: 'heading', 'aria-level': '1', 'aria-label': `Bot Blitz${mode ? `, ${mode.toLowerCase()}` : ''}` }, word(NEON.name[0], 0), ' ', word(NEON.name[1], 1), mode ? h('i.fn-m', { 'aria-hidden': 'true', style: { '--fn': NEON.mode[0], '--fn-g': NEON.mode[1] } }, ` · ${mode}`) : null);
}
/** how it ended, in words (the enemies have no names yet: only what they did) */
const CAUSE = { [SUB]: 'SUBTRACTED', [DIV]: 'DIVIDED AWAY', [BY + BLOB]: 'SWALLOWED', [BY + UFO]: 'BLASTED', [BY + BRUTE]: 'TRAMPLED', [BY + ROGUES]: 'OVERRUN', [BY + ROCK]: 'FLATTENED', [BY + STEEL]: 'FLATTENED', [BY + LASER]: 'SLICED' };
/** (every way a run can end has its word; what has none yet is still a death) */
export const causeOf = by => CAUSE[by] || 'DESTROYED';

/** THE TIME of a run, out of its own ticks (60 = a second; the stops + the rides are in them): 9,660 → "2:41" */
export const clockOf = ticks => { const s = Math.floor(ticks / TICK_HZ); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** the card: { score, ticks (how long the run was), peak, place, by, best, isNew, was } · onAgain · the CITY link goes home → { el, dispose } */
export function endCard({ score, ticks = 0, peak, place, by, best, isNew, was, counts = true, onAgain }) {
  let t = 0;
  const word = h('span', 'SHARE'), share = h('button.final-link', { type: 'button', 'aria-label': 'Share — comes with the full game', onclick: () => { word.textContent = 'SOON'; clearTimeout(t); t = setTimeout(() => { word.textContent = 'SHARE'; }, 1400); } }, icon('share'), word);
  const bestLine = isNew ? (was > 0 ? `NEW RECORD · WAS ${num(was)}` : 'NEW RECORD') : best > 0 ? `YOUR BEST · ${num(best)}` : counts ? 'YOUR BEST · –' : 'A LAB RUN · NOT KEPT';
  const row = i => h('li.bb-tb-row', h('span.bb-tb-n', String(i)), h('span.bb-tb-line', { 'aria-hidden': 'true' }), h('span.bb-tb-v', '–'));
  const fin = h('div.bb-fin',
    h('div.bb-fin-cause.fn-line', { style: { '--fn': NEON.line[0], '--fn-g': NEON.line[1] } }, causeOf(by)),
    h('div.bb-fin-n', h('b', num(score)), h('span', 'SCORE')),
    h('div.bb-fin-time', { 'aria-label': `Time ${clockOf(ticks)}` }, h('span', 'TIME'), ' ', h('b', clockOf(ticks))),
    h(`div.bb-fin-best${isNew ? '.is-new' : ''}`, bestLine), h('dl.bb-fin-two', h('div', h('dt', 'ZONE REACHED'), h('dd', place)), h('div', h('dt', 'BIGGEST ARMY'), h('dd', num(peak)))));
  const foot = h('div.final-foot', h('button.final-bar', { type: 'button', onclick: onAgain }, icon('again'), h('span.final-bar-t', 'PLAY AGAIN')),
    h('div.final-links', share, h('i.final-div', { 'aria-hidden': 'true' }), h('a.final-link', { href: '/' }, icon('city'), h('span', 'CITY'))));
  const el = h('div.bb-final', { style: { '--fin': ACCENT, '--fin-ink': ACCENT_INK } }, h('div.panel-full.final.is-solo.has-neon.has-accent',
    h('div.sheet-kicker.fn-kick', header('SOLO')), fin,
    h('section.bb-tb', { 'aria-label': 'Your table, empty for now' }, h('h2.bb-tb-h', 'YOUR TABLE'), h('ol.bb-tb-list', row(1), row(2), row(3))),
    h('div.final-actions', foot)));
  return { el, dispose() { clearTimeout(t); el.remove(); } };
}
