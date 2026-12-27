// GLOW WORDS ANY TIME — THE END OF A MATCH (docs/glow.md "ANY TIME"): everybody's points inside the console's own end frame (js/ui/final.js, unchanged). The rows light up from the last
// place to the first; the winner's row waits for the console's `.crowned`, like his name. A tap on a player shows the words he found. Only the list scrolls.
import { h } from '../../ui/dom.js';
import { colorHex } from '../../config.js';
import { state } from '../../store.js';
import { openSheet } from '../../ui/sheet.js';
import { isOnline } from '../../core/room-logic.js';
import { ptsFor } from '../glow/rules.js';
import { gameStandings, ROUNDS, wordsOf } from './logic.js';

/** when a row lights up (ms after the frame stands): the winner = the moment the console crowns him, the second a breath before, the others evenly before that */
export const LIT = Object.freeze({ first: 2500, gap: 450, from: 400 });
export function litAt(ranks) {
  const w = ranks.filter(r => r === 1).length, m = ranks.length - w - 1, second = LIT.first - LIT.gap, step = m > 0 ? Math.min(LIT.gap, (second - LIT.from) / m) : 0;
  return ranks.map((r, i) => (i < w ? LIT.first : Math.round(second - (i - w) * step)));
}
/** a player's words, round by round, as the server judged them (none here: the room is gone) */
export function openWords({ uid, name, color, words }) {
  const all = Array.from({ length: ROUNDS }, (_, r) => wordsOf(words, uid, r)), any = all.some(a => a.length);
  const part = (list, r) => h('section.ga-ws', h('h3', `ROUND ${r + 1}`), list.length ? h('div.ga-ws-l', list.slice().sort((a, b) => b.length - a.length || (a < b ? -1 : 1)).map(w => h('span.ga-ws-w', { class: w.length >= 6 ? 'is-long' : null }, w, h('small', `+${ptsFor(w.length)}`)))) : h('p.ga-ws-0', 'NO WORDS'));
  return openSheet({ title: name, cls: 'ga-words', label: `the words ${name} found`, body: [h('div.ga-ws-all', { style: { '--c': color } }, any ? all.map(part) : h('p.ga-ws-0', 'NO WORDS'))] });
}
/** the colours this phone saw during the match: who has left before the end keeps his */
let hues = {}; export const keepColours = h => { hues = h; };
export function finalScene(el, game, st) {
  const P = (st && st.players) || {}, me = st && st.uid, rows = gameStandings(game), at = litAt(rows.map(r => r.rank)), nameOf = u => (P[u] || {}).name || (game.names || {})[u] || 'GHOST';
  el.dataset.podium = 'all'; el.classList.add('ga-pod-body');
  el.append(h('ol.ga-pods', { tabindex: '0', 'aria-label': 'everybody’s points' }, rows.map((r, i) => { const color = colorHex((P[r.uid] || {}).color || hues[r.uid]), n = ((game.results || {})[r.uid] || {}).n || 0; return h('li', h('button.ga-pod', {
    type: 'button', class: [r.uid === me ? 'is-me' : '', r.rank === 1 ? 'is-first' : ''].filter(Boolean).join(' ') || null, style: { '--c': color, '--at': `${at[i]}ms` }, dataset: { uid: r.uid }, 'aria-label': `${r.rank}. ${nameOf(r.uid)}, ${r.score} points, ${n} words. Show the words`,
    onclick: () => openWords({ uid: r.uid, name: nameOf(r.uid), color, words: state.game && state.game.matchId === game.matchId && state.live ? state.live.words : null }) },
  h('i.ga-pod-lit', { 'aria-hidden': 'true' }), h('span.ga-pod-n', String(r.rank)), h('span.ga-pod-w', nameOf(r.uid), r.uid !== me && !isOnline(st && st.presence, r.uid) ? h('small', 'LEFT') : null), h('span.ga-pod-c', `${n} ${n === 1 ? 'WORD' : 'WORDS'}`), h('span.ga-pod-s', String(r.score)), h('i.ga-pod-go', { 'aria-hidden': 'true' }))); })));
}
/** the frame on the page: `all` = everything stands at once (a refresh, reduced motion). The first tap before the winner stands shows all of it and is a tap on nothing else */
export function standFinal(el, { all = false } = {}) {
  const box = h('div.ga-final', { class: all ? 'is-all' : null }, el), stands = () => box.classList.contains('is-all') || el.classList.contains('crowned'); let shown = -1e9;
  const show = () => { if (!stands()) { shown = performance.now(); box.classList.add('is-all'); } };
  box.addEventListener('pointerup', e => { if (!e.target.closest('.final-back')) show(); });
  box.addEventListener('click', e => { if (e.target.closest('.final-bar, .ga-pod') && (!stands() || performance.now() - shown < 400)) { e.stopImmediatePropagation(); e.preventDefault(); show(); } }, true);
  return { el: box, all: show };
}
