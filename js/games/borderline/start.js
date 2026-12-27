// BORDERLINE — SOLO's START SCREEN (docs/borderline.md "SOLO"): the daily's own opener (the title, the globe, START), beside START the way out, under it one line that says what is played. A tap on that line: THE LIST (choices.js) takes
// the place of title and globe, START stays and starts from there too. A row is chosen by one tap; THE FULL GAME and THE WHOLE WORLD close the list,
// a continent and THE 50 STATES keep it open and show the switch under the rows: five at a time, or STUDY (study.js): all of it until it is known. No capsules, no colour of its own.
import { h } from '../../ui/dom.js';
import { LIST, sizeLine } from './choices.js';
import { begun, doneWith, sizeOf } from './study.js';

/** ms the list takes to go · a tap in the screen's first moment was meant for the one before */
export const SHUT = 200, FRESH = 350;
export const SMALL = 'Each round: 5 countries and their capitals. Some are left out, like South Africa with its three capitals.';
export const SMALL_STATES = 'Each round: 5 states and their capitals.';
export const STUDY = 'Study: every country until you know it. No clock.', STUDY_STATES = 'Study: every state until you know it. No clock.', AGAIN = ['Start over', 'Tap again to start over'];
/** (a continent can be studied, and the fifty states: the kind says it, not the code) */
const land = c => c.kind === 'land' || c.kind === 'states';
/** createStart(opener (hud.js's `.bl-open`), start (its START button), { what() → the choice, loading() → a tap on START is kept until its file is here, onPick(choice), onBack, tap() (a sound), study: { on() → is it STUDY, rec(id) → a continent's record, or the fifty states', set(on), over(id) } }) → { open(on), paint(), fresh(), sure() → may it start (a finished map is wiped by the second tap only), get listing } */
export function createStart(opener, start, { what, onPick, onBack, study, loading = () => false, tap = () => {} }) {
  let on = false, since = 0, sure = false; const ok = f => e => { e.stopPropagation(); if (performance.now() - since < FRESH) return; tap(); f(e); };
  const rows = LIST.map(c => h('button.bl-pickrow', { type: 'button', role: 'radio', dataset: { what: c.id }, onclick: ok(() => { const same = what() === c; sure = false; if (!same) onPick(c); if (land(c)) paint(); else open(false); }) }, h('b', c.name), h('span', sizeLine(c))));
  const how = [false, true].map(v => h('button', { type: 'button', role: 'radio', onclick: ok(() => { sure = false; if (study.on() !== v) study.set(v); paint(); }) }, v ? '' : '5 AT A TIME')), both = h('div.bl-how', { role: 'radiogroup', 'aria-label': 'How many' }, how);
  const small = h('p', SMALL), over = h('button.bl-anew', { type: 'button', onclick: ok(() => { if (!sure) sure = true; else { sure = false; study.over(what().id); } paint(); }) }), foot = h('div.bl-list-foot', small, over);
  const list = h('div.bl-list', { 'aria-hidden': 'true', inert: '', onpointerdown: e => e.stopPropagation() }, h('div.bl-list-in', h('h2', { id: 'bl-list-h' }, 'What do you want to play?'), h('div.bl-pickrows', { role: 'radiogroup', 'aria-labelledby': 'bl-list-h' }, rows), both, foot));
  const name = h('b'), dot = h('i', { 'aria-hidden': 'true' }, '\u00b7'), far = h('em'), more = h('span'), line = h('button.bl-what', { type: 'button', 'aria-expanded': 'false', onclick: ok(() => open(!on)) }, name, dot, far, h('i', { 'aria-hidden': 'true' }, '\u00b7'), more), back = h('button.bl-open-back', { type: 'button', onclick: ok(onBack) }, 'BACK');
  opener.classList.add('has-list'); start.before(list); start.after(back, line);
  function paint() {
    const c = what(), all = land(c) && study.on(), S = all ? study.rec(c.id) : null, done = all && doneWith(S), going = all && !done && begun(S), n = c.count;
    opener.classList.toggle('is-finished', done); start.classList.toggle('is-sure', done && sure); start.textContent = loading() ? 'LOADING' : done ? (sure ? 'TAP AGAIN TO START OVER' : 'START OVER') : going ? 'GO ON' : 'START'; far.textContent = !all ? '' : done ? `all ${n} done` : going ? `${S.won.length} of ${sizeOf(S)}` : `Study all ${n}`; dot.hidden = !all; line.classList.toggle('is-far', all);
    both.toggleAttribute('data-off', !land(c)); how.forEach((b, i) => { b.setAttribute('aria-checked', String(all === !!i)); b.classList.toggle('is-cur', all === !!i); if (!land(c)) b.setAttribute('tabindex', '-1'); else b.removeAttribute('tabindex'); }); if (land(c)) how[1].textContent = `STUDY ALL ${n}`;
    small.textContent = c.kind === 'states' ? (all ? STUDY_STATES : SMALL_STATES) : all ? STUDY : SMALL; small.hidden = going; over.hidden = !going; over.textContent = AGAIN[sure ? 1 : 0];
    name.textContent = c.name; more.textContent = on ? 'Close' : 'Change \u203a'; line.setAttribute('aria-label', `${c.name}. ${all ? `${far.textContent}. ` : ''}${on ? 'Close the list' : 'Change what you play'}`); rows.forEach((b, i) => { b.classList.toggle('is-cur', LIST[i] === c); b.setAttribute('aria-checked', String(LIST[i] === c)); }); }
  function open(v) { on = !!v; sure = false; opener.classList.toggle('is-listing', on); list.toggleAttribute('inert', !on); list.setAttribute('aria-hidden', String(!on)); line.setAttribute('aria-expanded', String(on)); paint(); }
  paint();
  const finished = () => { const c = what(); return land(c) && study.on() && doneWith(study.rec(c.id)); };
  return { open, paint, sure() { if (!finished() || sure) { sure = false; return true; } sure = true; paint(); return false; }, fresh() { since = performance.now(); }, get listing() { return on; }, el: list, line, back };
}
