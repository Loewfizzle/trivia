// BORDERLINE — THE END OF A MATCH, SIMPLE (docs/borderline.md "A MATCH"; the globe's own scoreboard is the second pass): one row a player inside the console's podium frame (js/ui/final.js): place, name, "16 of 20" ("8 of 10"); a time only where
// it broke a tie. The lab shows the same rows.
import { h } from '../../../ui/dom.js';
import { colorHex } from '../../../config.js';
import { clockLine } from '../meta.js';
import { ranking, questionsOf } from './logic.js';

/** PURE: what the rows say → [{ uid, rank, name, right, time }] */
export const rowsOf = (game, nameOf = () => '') => ranking(game).map(p => ({ uid: p.uid, rank: p.rank, name: nameOf(p.uid) || (game.names || {})[p.uid] || 'GHOST', right: p.right, time: p.tie ? clockLine(p.ms, true) : '' }));
export function podiumRows(game, { me, nameOf, colorOf }) {
  const rows = rowsOf(game, nameOf); return h('div.bl-board', h('ol.bl-podium', rows.map(r => h('li.bl-pod', { class: [r.uid === me ? 'is-me' : '', r.rank === 1 ? 'is-first' : ''].filter(Boolean).join(' ') || null, style: { '--c': colorOf(r.uid) || '' } }, h('b.bl-pod-n', String(r.rank)), h('span.bl-pod-w', r.name, r.uid === me ? h('small', 'YOU') : null), h('span.bl-pod-s', h('span', `${r.right} of ${questionsOf(game)}`), r.time ? h('small', r.time) : null)))), rows.some(r => r.time) ? h('p.bl-pod-why', 'Same score: the faster one is ahead') : null);
}
/** the cartridge's own body in the frame */
export function finalScene(el, game, st) {
  const P = (st && st.players) || {}; el.dataset.podium = 'all'; el.append(podiumRows(game, { me: st && st.uid, nameOf: u => (P[u] || {}).name, colorOf: u => colorHex((P[u] || {}).color) }));
}
