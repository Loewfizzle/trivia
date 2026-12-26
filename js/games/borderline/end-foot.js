// BORDERLINE — THE FOOT OF AN END (docs/borderline.md "THE END SCREEN"): solo's end and STUDY's finish have the same buttons as every other game's end (END-SCREEN STANDARD A, css/components.css): one big solid bar in the game's blue, the quiet link under it.
// The daily's end keeps its own two keys (js/daily/end-keys.js).
import { h, HTML } from '../../ui/dom.js';
import { finInk } from '../../core/fin-ink.js';
import { ACCENT } from './meta.js';

const ICONS = { again: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M20 3.5v4.8h-4.8"/>', back: '<path d="M14.8 4.6 7.4 12l7.4 7.4"/>' };
const icon = id => h('i.final-ico', { 'aria-hidden': 'true', [HTML]: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[id]}</svg>` });
/** `bar` / `link` = { word, icon: 'again' | 'back', on(e) } (`link` may be missing) → { el, bar, link, say(word) (what the link says now) } */
export function createFoot({ bar, link = null }) {
  const own = f => e => { e.stopPropagation(); f(e); }, word = h('span', link ? link.word : ''), a = h('button.final-bar', { type: 'button', onclick: own(bar.on) }, icon(bar.icon), h('span.final-bar-t', bar.word)), b = link && h('button.final-link', { type: 'button', onclick: own(link.on) }, icon(link.icon), word);
  return { el: h('div.bl-keys.is-foot', { style: { '--fin': ACCENT, '--fin-ink': finInk(ACCENT) } }, a, b ? h('div.final-links', b) : null), bar: a, link: b, say(w) { if (word.textContent !== w) word.textContent = w; } };
}
