// BORDERLINE — STUDY, THE FINISH's PAGE (docs/borderline.md "STUDY"): under the whole continent, lit and named: how many, how many of them at the first go, what a tapped country is called, and two buttons. No colour is written here.
import { h } from '../../ui/dom.js';

/** a tap in the page's first moment was meant for the question before it (ms) */
const FRESH = 350, OVER = ['START OVER', 'TAP AGAIN TO START OVER'];
export const HINT = 'Tap a country to see its name';
export function createDone({ onAgain, onBack }) {
  let since = Infinity; const ok = f => e => { e.stopPropagation(); if (performance.now() - since >= FRESH) f(); };
  const sum = h('b.bl-done-n'), first = h('p.bl-done-f'), one = h('b'), two = h('span'), told = h('p.bl-done-t', { role: 'status', 'aria-live': 'polite' }, one, two);
  // (BACK is the way on; START OVER wipes a finished map: it is the quiet one, and it asks once more)
  let sure = false; const over = h('button.bl-key.is-share', { type: 'button', onclick: ok(() => { if (!sure) ask(true); else { ask(false); onAgain(); } }) }, OVER[0]), ask = v => { sure = v; over.textContent = OVER[v ? 1 : 0]; over.classList.toggle('is-sure', v); };
  const el = h('div.bl-done', sum, first, told, h('div.bl-keys', { 'data-armed': '' }, h('button.bl-start.bl-key', { type: 'button', onclick: ok(() => { ask(false); onBack(); }) }, 'BACK'), over));
  const tell = (a, b = '') => { ask(false); one.textContent = a || ''; two.textContent = a == null ? HINT : b; };
  return { el, tell, fill(n, k) { sum.textContent = `${n} of ${n}`; first.textContent = `Practice · ${k} right first time`; tell(null); since = performance.now(); }, shut() { since = Infinity; } };
}
