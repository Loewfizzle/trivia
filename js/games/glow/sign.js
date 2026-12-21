// GLOW WORDS — THE TITLE IN THE PLATE (THE PAD MACHINE, Dec 21 — docs/glow.md "THE PAD MACHINE"; was DAILY B's free-standing sign): the game
// writes GLOW WORDS into the painted title plate (machine.js places it). NIGHT = neon tubes on the black glass (Tilt Neon — GLOW green, WORDS
// pink, glowing); DAY = Rubik 800 on the brushed plate (GLOW green, WORDS pink). The welcome's moment (sign.js's buzz-on, moved into the plate):
// the letters BUZZ ON one by one — opacity only (css/glow.css .gl-l), none under reduced motion. The plate's own font size is set by the fit.
//   plateTitle({ buzz }) → [nodes]   (the plate's children: two words, each letter its own span)
import { h } from '../../ui/dom.js';

const word = (text, cls, at, buzz) => h(`span.gl-w.${cls}`, ...[...text].map((ch, i) => h('span.gl-l', { style: buzz ? { '--d': `${at + i * 90 + (i % 2 ? 40 : 0)}ms` } : {} }, ch)));

export function plateTitle({ buzz = true } = {}) {
  return [h(`span.gl-tt${buzz ? '.is-buzz' : ''}`, word('GLOW', 'gl-g', 160, buzz), word('WORDS', 'gl-p', 560, buzz))];
}
