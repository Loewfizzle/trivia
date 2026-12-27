// BORDERLINE — STUDY, THE FINISH's PAGE (docs/borderline.md "STUDY"): under the whole continent, lit and named: how many, how many of them at the first go, what a tapped country is called, and two buttons. No colour is written here.
import { h } from '../../ui/dom.js';
import { createFoot } from './end-foot.js';

/** a tap in the page's first moment was meant for the question before it (ms) */
const FRESH = 350, OVER = ['START OVER', 'YES, START OVER'];
export const HINT = 'Tap a country to see its name', LEFT_OUT = 'Unlit countries aren’t asked';
export function createDone({ onAgain, onBack }) {
  let since = Infinity, hint = HINT; const ok = f => () => { if (performance.now() - since >= FRESH) f(); };
  const sum = h('b.bl-done-n'), first = h('p.bl-done-f'), one = h('b'), two = h('span'), told = h('p.bl-done-t', { role: 'status', 'aria-live': 'polite' }, one, two);
  // (BACK is the way on; START OVER wipes a finished map: it is the quiet one, and it asks once more)
  let sure = false; const ask = v => { sure = v; foot.say(OVER[v ? 1 : 0]); foot.link.classList.toggle('is-sure', v); }, foot = createFoot({ bar: { word: 'BACK', icon: 'back', on: ok(() => { ask(false); onBack(); }) }, link: { word: OVER[0], icon: 'again', on: ok(() => { if (!sure) ask(true); else { ask(false); onAgain(); } }) } }); foot.el.dataset.armed = '';
  const el = h('div.bl-done', sum, first, told, foot.el);
  const tell = (a, b = '') => { ask(false); one.textContent = a || ''; two.textContent = a == null ? hint : b; };
  return { el, tell, /** what stands there while nothing is tapped */ hint(t) { hint = t; tell(null); }, /** `out`: does this continent have countries that are left out? They stand there unlit · `own`: other words (the 50 states) */ fill(n, k, out = false, own = '') { hint = own || (out ? `${HINT}\n${LEFT_OUT}` : HINT); sum.textContent = `${n} of ${n}`; first.textContent = `Practice · ${k} right first time`; tell(null); since = performance.now(); }, shut() { since = Infinity; } };
}
