// GLOW WORDS — THE TITLE SIGN (DAILY B — the owner, Dec 9: built in code, never an image). NIGHT = a real neon sign on the dark wall: "GLOW" a
// green tube, "WORDS" a pink tube, a small blue "DAILY" (Tilt Neon), a thin mounting rail; the letters BUZZ ON one by one when the screen opens.
// DAY = a white enamel plaque on the pale wood: navy "GLOW", coral "WORDS", a small "DAILY", a thin border, a slow sun glint now and then.
// Both looks are in the DOM at once (css/glow.css shows the one body[data-look] names — a sunrise mid-screen just swaps them); every motion is
// opacity / transform on the compositor (the buzz, the glint), none under reduced motion.
//   glowSign({ size: 'big' | 'slim', buzz }) → element
import { h } from '../../ui/dom.js';

const word = (text, cls, at, buzz) => h(`span.gl-w.${cls}`, ...[...text].map((ch, i) => h('span.gl-l', { style: buzz ? { '--d': `${at + i * 90 + (i % 2 ? 40 : 0)}ms` } : {} }, ch)));

export function glowSign({ size = 'big', buzz = true } = {}) {
  const neon = h('div.gl-neon', { 'aria-hidden': 'true' },
    h('span.gl-rail'),
    h('span.gl-ln', word('GLOW', 'gl-g', 120, buzz), word('WORDS', 'gl-p', 520, buzz)),
    word('DAILY', 'gl-b', 1020, buzz));
  const plaque = h('div.gl-plaque', { 'aria-hidden': 'true' },
    h('span.gl-ln', h('span.gl-w.gl-n', 'GLOW'), h('span.gl-w.gl-c', 'WORDS')),
    h('span.gl-w.gl-d', 'DAILY'),
    h('span.gl-glint'));
  return h(`div.gl-sign.gl-sign-${size}${buzz ? '.is-buzz' : ''}`, { role: 'img', 'aria-label': 'GLOW WORDS — daily' }, neon, plaque);
}
