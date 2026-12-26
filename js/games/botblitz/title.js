// BOT BLITZ — ITS NAME in its two neons (the loading picture, the opening, the end card)
import { h } from '../../ui/dom.js';

/** the game's neon (metas.js NEON's shape): BOT cyan, BLITZ gold */
export const NEON = Object.freeze({ name: [['BOT', '#3fe8ff', '#1aa6ff'], ['BLITZ', '#ffc23d', '#ff8a1a']], mode: ['#b9d3ff', '#4a7dff'], line: ['#9ff3ff', '#22b8ff'] });
/** the header: BOT BLITZ · SOLO in its colours (also the opening's title, with no mode) */
export function header(mode = 'SOLO') {
  const word = ([w, c, g], i) => h(`b.fn-w.fn-w${i + 1}`, { 'aria-hidden': 'true', style: { '--fn': c, '--fn-g': g } }, w);
  return h('span.fn-hd', { role: 'heading', 'aria-level': '1', 'aria-label': `Bot Blitz${mode ? `, ${mode.toLowerCase()}` : ''}` }, word(NEON.name[0], 0), ' ', word(NEON.name[1], 1), mode ? h('i.fn-m', { 'aria-hidden': 'true', style: { '--fn': NEON.mode[0], '--fn-g': NEON.mode[1] } }, ` · ${mode}`) : null);
}
