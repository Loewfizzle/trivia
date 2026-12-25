// BOT BLITZ — THE END CARD (docs/botblitz.md "THE END CARD"; P3F, the owner): made for Safari on his iPhone (402 × 676 free). From top to bottom: the header, the cause, THE SCORE, the record
// line, THE TIME, the picture (the stage's own: the zone he died in, the broken leader on his road), the zone + the biggest army, PLAY AGAIN · SHARE | CITY (the console's own buttons). Every line is
// ONE line, everything is seen without scrolling. Built ONCE, before the first run (it cost 0.1 s in the moment he broke): fill() writes the numbers, show() lets it be seen.
import { h, HTML } from '../../ui/dom.js';
import { SUB, DIV, BY, BLOB, UFO, BRUTE, ROGUES, ROCK, STEEL, LASER, TICK_HZ } from './tuning.js';

/** the game's neon (metas.js NEON's shape): BOT cyan, BLITZ gold */
export const NEON = Object.freeze({ name: [['BOT', '#3fe8ff', '#1aa6ff'], ['BLITZ', '#ffc23d', '#ff8a1a']], mode: ['#b9d3ff', '#4a7dff'], line: ['#9ff3ff', '#22b8ff'] });
export const ACCENT = '#22d3f5', ACCENT_INK = '#04121c';
const ICONS = {
  board: '<path d="M8 4h8v4.5a4 4 0 0 1-8 0z"/><path d="M8 5.5H4.5a3 3 0 0 0 3.6 3.4M16 5.5h3.5a3 3 0 0 1-3.6 3.4"/><path d="M12 12.5v3.5M8.5 20h7l-1-4h-5z"/>',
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

/** THE RECORD LINE: the first one that fits. `fight` = how his fight ended (null: he never met THE BOSS, or it was won): { away, claws (left, 0 = the core was open), core (% left) } */
export function recordLine({ score, best = 0, isNew = false, was = 0, counts = true, boss = 0, fight = null, overtime = 0 }) {
  if (isNew) return was > 0 ? `NEW RECORD · WAS ${num(was)}` : 'NEW RECORD';
  if (boss === 1 && fight) return fight.away ? 'HE GOT AWAY' : fight.claws === 2 ? 'BOTH CLAWS LEFT' : fight.claws === 1 ? 'ONE CLAW LEFT' : `CORE ${fight.core}% LEFT`;
  if (boss === 2) return `OVERTIME ${clockOf(overtime)}`;
  if (!counts) return 'A LAB RUN · NOT KEPT';
  if (best > score && best - score <= best / 4) return `${num(best - score)} SHORT OF YOUR BEST`;
  return best > 0 ? `YOUR BEST ${num(best)}` : 'YOUR BEST · –';
}
/** THE CAUSE's words: his fight comes first (P3F) */
export const titleOf = (by, boss = 0) => (boss === 2 ? 'BOSS DESTROYED' : boss === 1 ? 'REACHED THE BOSS' : causeOf(by));

/** the card, built once: fill({ score, ticks (how long the run was), peak, place, by, best, isNew, was, counts, boss, fight, overtime }) → show() / hide() · onAgain · the CITY link goes home */
export function endCard({ onAgain, onCity = null, onBoard = null }) {
  let t = 0, turn = 0; const word = h('span', 'SHARE'), share = h('button.final-link', { type: 'button', 'aria-label': 'Share — comes with the full game', onclick: () => { word.textContent = 'SOON'; clearTimeout(t); t = setTimeout(() => { word.textContent = 'SHARE'; }, 1400); } }, icon('share'), word);
  const cause = h('div.bb-fin-cause.fn-line', { style: { '--fn': NEON.line[0], '--fn-g': NEON.line[1] } }, 'DIVIDED AWAY'), score = h('b', '0'), best = h('div.bb-fin-best', 'NEW RECORD'), time = h('b', '0:00'), place = h('b', 'DEEP SPACE'), peak = h('b', '0');
  const again = h('button.final-bar', { type: 'button', onclick: () => onAgain() }, icon('again'), h('span.final-bar-t', 'PLAY AGAIN'));
  const el = h('div.bb-final', { 'aria-hidden': 'true', inert: '', style: { '--fin': ACCENT, '--fin-ink': ACCENT_INK } }, h('div.bb-fin',
    h('div.bb-fin-hd', header('SOLO')), cause,
    h('div.bb-fin-n', score), best,
    h('div.bb-fin-time', h('span', 'TIME '), time),
    h('div.bb-fin-two', place, h('i', { 'aria-hidden': 'true' }), h('span', 'BIGGEST ARMY '), peak),
    h('div.bb-fin-go', again), h('div.final-links', onBoard ? h('button.final-link.bb-fin-board', { type: 'button', onclick: () => onBoard() }, icon('board'), h('span', 'BOARD')) : share, h('i.final-div', { 'aria-hidden': 'true' }), onCity ? h('button.final-link.bb-fin-city', { type: 'button', onclick: () => onCity() }, icon('city'), h('span', 'CITY')) : h('a.final-link', { href: '/' }, icon('city'), h('span', 'CITY')))));
  /** a line as big as it may be on ONE line: `k` = how wide one of its letters is (em) */
  const line = (n, text, k) => { n.textContent = text; n.style.setProperty('--n', String((text.length * k).toFixed(2))); };
  const api = {
    /** WARMED UP while the game loads (its glows cost the graphics chip 0.2 s the first time they are drawn): drawn once, all but unseen, with every letter it may need */
    async warm() { for (const boss of [0, 2]) { api.fill({ score: 1234567, best: 890, by: 0, boss, overtime: 60, isNew: !boss, was: 890, peak: 1234, place: 'WARP TUNNEL', ticks: 4000 }); el.classList.add('is-warm'); await new Promise(r => { const t = setTimeout(r, 250); requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); r(); }))); }); } el.classList.remove('is-warm'); },
    el, fill(d) {
      line(cause, titleOf(d.by, d.boss), 0.86); cause.classList.toggle('is-gold', d.boss === 2); line(score, num(d.score), 0.62); api.say(d.line || { text: recordLine(d), isNew: d.isNew });
      time.textContent = clockOf(d.ticks || 0); place.textContent = d.place; peak.textContent = num(d.peak);
    },
    /** THE RECORD LINE (P4A): it changes once, when the server has answered: in its own place, a breath of a fade, nothing moves */
    say(L, soft = false) {
      const put = () => { line(best, L.text, L.isNew ? 0.8 : 0.78); best.classList.toggle('is-new', !!L.isNew); best.classList.toggle('is-plain', !!L.plain); best.classList.toggle('is-long', L.text.length > 26); best.classList.remove('is-turn'); }; clearTimeout(turn);
      if (!soft || best.textContent === L.text) { put(); return; } best.classList.add('is-turn'); turn = setTimeout(put, 130);
    },
    show() { el.inert = false; el.removeAttribute('aria-hidden'); el.classList.add('is-on'); }, hide() { clearTimeout(t); word.textContent = 'SHARE'; el.inert = true; el.setAttribute('aria-hidden', 'true'); el.classList.remove('is-on'); },
    dispose() { clearTimeout(t); clearTimeout(turn); el.remove(); },
  };
  return api;
}
