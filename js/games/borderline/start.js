// BORDERLINE — SOLO's START SCREEN (docs/borderline.md "SOLO"): the daily's own opener (the title, the globe, START), beside START the way out, under it one line that says what is played. A tap on that line: THE LIST (choices.js) takes
// the place of title and globe, START stays. A row is chosen by one tap; that closes the list. No capsules, no colour of its own.
import { h } from '../../ui/dom.js';
import { LIST, sizeLine } from './choices.js';

/** ms the list takes to go · a tap in the screen's first moment was meant for the one before */
export const SHUT = 200, FRESH = 350;
export const SMALL = 'Each round: 5 countries and their capitals. Some are left out, like South Africa with its three capitals.';
/** createStart(opener (hud.js's `.bl-open`), start (its START button), { what() → the choice, onPick(choice), onBack, tap() (a sound) }) → { open(on), paint(), fresh(), get listing } */
export function createStart(opener, start, { what, onPick, onBack, tap = () => {} }) {
  let on = false, since = 0; const ok = f => e => { e.stopPropagation(); if (performance.now() - since < FRESH) return; tap(); f(e); };
  const rows = LIST.map(c => h('button.bl-pickrow', { type: 'button', role: 'radio', dataset: { what: c.id }, onclick: ok(() => { const same = what() === c; if (!same) { onPick(c); paint(); } open(false); }) }, h('b', c.name), h('span', sizeLine(c))));
  const list = h('div.bl-list', { 'aria-hidden': 'true', inert: '', onpointerdown: e => e.stopPropagation() }, h('div.bl-list-in', h('h2', { id: 'bl-list-h' }, 'What do you want to play?'), h('div.bl-pickrows', { role: 'radiogroup', 'aria-labelledby': 'bl-list-h' }, rows), h('p', SMALL)));
  const name = h('b'), more = h('span'), line = h('button.bl-what', { type: 'button', 'aria-expanded': 'false', onclick: ok(() => open(!on)) }, name, h('i', { 'aria-hidden': 'true' }, '\u00b7'), more), back = h('button.bl-open-back', { type: 'button', onclick: ok(onBack) }, 'BACK');
  opener.classList.add('has-list'); start.before(list); start.after(back, line);
  function paint() { const c = what(); name.textContent = c.name; more.textContent = on ? 'Close' : 'Change \u203a'; line.setAttribute('aria-label', `${c.name}. ${on ? 'Close the list' : 'Change what you play'}`); rows.forEach((b, i) => { b.classList.toggle('is-cur', LIST[i] === c); b.setAttribute('aria-checked', String(LIST[i] === c)); }); }
  function open(v) { on = !!v; opener.classList.toggle('is-listing', on); list.toggleAttribute('inert', !on); list.setAttribute('aria-hidden', String(!on)); line.setAttribute('aria-expanded', String(on)); paint(); }
  paint();
  return { open, paint, fresh() { since = performance.now(); }, get listing() { return on; }, el: list, line, back };
}
