// GLOW WORDS ANY TIME — THE END OF A MATCH (docs/glow.md "ANY TIME"): everybody's points inside the console's own end frame (js/ui/final.js, unchanged), each on the player's own slim card. The rows light up from the
// last place to the first; the winner's row waits for the console's `.crowned`, like his name. A tap on a player shows the words he found. Only the list scrolls.
import { h } from '../../ui/dom.js';
import { colorHex } from '../../config.js';
import { state } from '../../store.js';
import { openSheet } from '../../ui/sheet.js';
import { rankMedal } from '../../ui/medal.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { pubOf } from '../../profile/public.js';
import { isAllTied } from '../../core/night.js';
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
let hues = {};
export const keepColours = h => { hues = h; };
/** THE ROWS = the players' SLIM CARDS (ui/strip-board.js, the one card system) in the end-screen board's layout (css .eb-list): the place, the card, the points with the words under them.
 *  The row itself holds the tap, the uid, the moment it lights up and its height, all from the first frame; the card comes later (or never) and only takes the plain name's place in its slot. */
export function finalScene(el, game, st) {
  const P = (st && st.players) || {}, me = st && st.uid, rows = gameStandings(game), at = litAt(rows.map(r => r.rank)), tied = isAllTied(rows);
  // (who has left the room is on its players list no more: his name is the match's, his colour the one this phone saw)
  const who = u => { const p = P[u]; return { name: (p && p.name) || (game.names || {})[u] || 'GHOST', color: (p && p.color) || hues[u], avatar: p && p.avatar }; }, gone = u => u !== me && !isOnline(st && st.presence, u);
  const list = h('ol.eb-list.ga-pods', { class: tied ? 'is-tied' : null, style: { '--n': String(rows.length) }, tabindex: '0', 'aria-label': 'everybody’s points' }, rows.map((r, i) => {
    const p = who(r.uid), color = colorHex(p.color), n = ((game.results || {})[r.uid] || {}).n || 0, mine = r.uid === me;
    return h('li', { class: mine ? 'is-me' : null }, h('button.ga-pod', { type: 'button', class: [mine ? 'is-me' : '', r.rank === 1 ? 'is-first' : ''].filter(Boolean).join(' ') || null, style: { '--c': color, '--at': `${at[i]}ms` }, dataset: { uid: r.uid }, 'aria-label': `${tied ? '' : `${r.rank}. `}${p.name}, ${r.score} points, ${n} words. Show the words`,
      onclick: () => openWords({ uid: r.uid, name: p.name, color, words: state.game && state.game.matchId === game.matchId && state.live ? state.live.words : null }) },
    h('span.eb-n', tied ? '=' : rankMedal(r.rank, { size: 30, cls: 'eb-medal' }) || String(r.rank)),
    h('span.eb-card', h('span.ga-plain', h('span', p.name), gone(r.uid) ? h('small', 'LEFT') : null)),
    h('b.eb-v', String(r.score), h('small', `${n} ${n === 1 ? 'WORD' : 'WORDS'}`))));
  }));
  el.dataset.podium = 'all'; el.classList.add('ga-pod-body'); el.append(list, h('i.ga-more', { 'aria-hidden': 'true' }));
  // (a short screen can end exactly after a whole row: a small arrow says that more of them stand below)
  const more = () => el.classList.toggle('is-down', el.scrollHeight - el.clientHeight - el.scrollTop > 12); el.addEventListener('scroll', more, { passive: true }); if (typeof ResizeObserver === 'function') new ResizeObserver(more).observe(el);
  lazyImport(import('../../ui/strip-board.js'), '../../ui/strip-board.js').then(async SB => {
    const K = await SB.stripKit(), lane = K.liveList(list, { label: 'glowany-end' });   // (a strip that leaves the page frees itself: ui/live-lane.js)
    rows.forEach((r, i) => {
      try {
        const p = who(r.uid), pub = pubOf(P[r.uid]), s = SB.stripFor(K, pub, p), lv = s.el.querySelector('.vl-lv'); if (gone(r.uid) && lv) lv.replaceChildren(...(pub ? [`${lv.textContent} · `] : []), h('span.ga-left', 'LEFT'));
        SB.markMine(s.el, r.uid === me); list.children[i].querySelector('.eb-card').replaceChildren(s.el); SB.stripFx(K, lane, s, i + 1);
      } catch { /* this player keeps the plain row */ }
    });
    list.dataset.cards = '1';
  }).catch(() => { /* no line: the plain rows stay */ });
}
/** the frame on the page: `all` = everything stands at once (a refresh, reduced motion). The first tap before the winner stands shows all of it and is a tap on nothing else */
export function standFinal(el, { all = false } = {}) {
  const box = h('div.ga-final', { class: all ? 'is-all' : null }, el), stands = () => box.classList.contains('is-all') || el.classList.contains('crowned'); let shown = -1e9;
  const show = () => { if (!stands()) { shown = performance.now(); box.classList.add('is-all'); } };
  box.addEventListener('pointerup', e => { if (!e.target.closest('.final-back')) show(); });
  box.addEventListener('click', e => { if (e.target.closest('.final-bar, .ga-pod') && (!stands() || performance.now() - shown < 400)) { e.stopImmediatePropagation(); e.preventDefault(); show(); } }, true);
  return { el: box, all: show };
}
