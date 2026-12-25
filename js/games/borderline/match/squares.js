// BORDERLINE — WHO IS IN (docs/borderline.md "A MATCH"): one square per player inside the header's band. Thinking = dark · locked in = the look's `placed` · right = its answer colour, full · missed = hollow · offline = dimmed;
// the player's own colour is only a bar along the bottom. What a square says is worked out by `faceOf` (PURE); a word for each state goes to screen readers. Yours stands first.
import { h } from '../../../ui/dom.js';
import { contrast } from '../ink.js';
import { stepOf } from '../steps.js';
import { shownOf, toldAt } from '../stop.js';
import { FIND_AT } from './logic.js';

const SAYS = { think: 'thinking', in: 'locked in', right: 'right', miss: 'missed' };
/** what one player's square says while this phone's run `r` stands where it stands → { s, n (their count of the five states) } · `ready`: before the first question (their maps are here) */
export function faceOf(game, r, t, uid, { done = null, ready = null } = {}) {
  const P = r.phase, k = stepOf(r), v = game.res && game.res[k] && game.res[k][uid]; if (P === 'open') return { s: ready && ready[uid] ? 'in' : 'think' };
  if (P === 'tell') return { s: v && v.r ? 'right' : 'miss' };
  if (P === 'show') { const all = r.states.length, g = String((v && v.r) || '').padEnd(all, '0'); if (t - r.at >= toldAt(r, all)) { const n = [...g].filter(c => c === '1').length; return { s: n ? 'right' : 'miss', n: `${n}/${all}` }; } return { s: g[shownOf(r, t) - 1] === '1' ? 'right' : 'miss' }; }
  if (['q', 'held', 'find', 'fheld', 'ask', 'fask'].includes(P)) { if (v) return { s: k === FIND_AT ? (/[A-Z]/.test(v.a) ? 'in' : 'think') : v.a >= 0 ? 'in' : 'think' }; return { s: Number(game.k) === k && done && done[uid] ? 'in' : 'think' }; }
  return { s: 'think' };
}
/** `people` = [{ uid, name, color, short }], this phone's own first (or nobody's: a watcher) */
export function createSquares(people, me) {
  const row = h('div.bl-who', { role: 'list', style: { '--n': people.length } }), at = people.map(p => { const w = h('b', p.uid === me ? 'YOU' : p.short), el = h('span.bl-sq', { role: 'listitem', class: p.uid === me ? 'is-me' : null, dataset: { s: 'think' }, style: { '--c': p.color } }, w); row.append(el); return { ...p, el, w, was: '' }; });
  return {
    el: row,
    /** the letters on `placed`: whichever of the half's own two reads on it */
    wear(l) { for (const [k, half] of Object.entries({ '--bl-a-in': l.a, '--bl-b-in': l.b })) row.style.setProperty(k, contrast(half.hotInk, half.placed) >= contrast(half.text, half.placed) ? half.hotInk : half.text); },
    paint(faces, online) { at.forEach(p => { const f = faces[p.uid] || { s: 'think' }, off = !online[p.uid], sig = `${f.s} ${f.n || ''} ${off}`; if (sig === p.was) return; p.was = sig; p.el.dataset.s = f.s; p.el.classList.toggle('is-off', off); p.el.classList.toggle('is-n', !!f.n); p.w.textContent = f.n || (p.uid === me ? 'YOU' : p.short); p.el.setAttribute('aria-label', `${p.uid === me ? 'You' : p.name}: ${off ? 'offline' : f.n ? `${f.n} right` : SAYS[f.s]}`); }); },
  };
}
