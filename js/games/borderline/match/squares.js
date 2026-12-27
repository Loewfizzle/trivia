// BORDERLINE — WHO IS IN (docs/borderline.md "A MATCH"): one square per player inside the header's band. Thinking = dark · locked in = the look's `placed` · right = its answer colour, full · missed = hollow · offline = dimmed, a line through the letters once it lasts (he has left);
// at the end of the five states it grows downward: the letters, and his "3/5" under them;
// the player's own colour is only a bar along the bottom. What a square says is worked out by `faceOf` (PURE); a word for each state goes to screen readers. Yours stands first.
import { h } from '../../../ui/dom.js';
import { contrast } from '../ink.js';
import { stepOf } from '../steps.js';
import { shownOf, toldAt } from '../stop.js';
import { FIND_AT, AWAY_MS } from './logic.js';

const SAYS = { think: 'thinking', in: 'locked in', right: 'right', miss: 'missed' };
/** what one player's square says while this phone's run `r` stands where it stands → { s, n (their count of the five states) } · `ready`: before the first question (their maps are here) · `bell`: its clock is out: who was in before (line.js#createBell), nobody after */
export function faceOf(game, r, t, uid, { done = null, ready = null, bell = null } = {}) {
  const P = r.phase, k = stepOf(r), v = game.res && game.res[k] && game.res[k][uid]; if (P === 'open') return { s: ready && ready[uid] ? 'in' : 'think' };
  if (P === 'tell') return { s: v && v.r ? 'right' : 'miss' };
  if (P === 'show') { const all = r.states.length, g = String((v && v.r) || '').padEnd(all, '0'); if (t - r.at >= toldAt(r, all)) { const n = [...g].filter(c => c === '1').length; return { s: n ? 'right' : 'miss', n: `${n}/${all}` }; } return { s: g[shownOf(r, t) - 1] === '1' ? 'right' : 'miss' }; }
  if (['q', 'held', 'find', 'fheld', 'ask', 'fask'].includes(P)) { if (bell) return { s: bell.in[uid] ? 'in' : 'think' }; if (v) return { s: k === FIND_AT ? (/[A-Z]/.test(v.a) ? 'in' : 'think') : v.a >= 0 ? 'in' : 'think' }; return { s: Number(game.k) === k && done && done[uid] ? 'in' : 'think' }; }
  return { s: 'think' };
}
/** how a square jumps when its player has locked in: so much bigger, for so long (ms) */
export const POP = Object.freeze({ by: 1.15, ms: 200 });
/** `people` = [{ uid, name, color, short }], this phone's own first (or nobody's: a watcher) */
export function createSquares(people, me, calm = false) {
  const row = h('div.bl-who', { role: 'list', style: { '--n': people.length } }), at = people.map(p => { const w = h('b', p.uid === me ? 'YOU' : p.short), num = h('em'), el = h('span.bl-sq', { role: 'listitem', class: p.uid === me ? 'is-me' : null, dataset: { s: 'think' }, style: { '--c': p.color } }, w, num); row.append(el); return { ...p, el, num, was: '', s: '', since: null }; });
  return {
    el: row,
    /** the letters on `placed`: whichever of the half's own two reads on it */
    wear(l) { for (const [k, half] of Object.entries({ '--bl-a-in': l.a, '--bl-b-in': l.b })) row.style.setProperty(k, contrast(half.hotInk, half.placed) >= contrast(half.text, half.placed) ? half.hotInk : half.text); },
    /** `t` = this phone's clock · `asking`: a question is on (then a square that goes from thinking to locked in jumps once) · `gone` = { uid: true }: who had left when the last question closed (director.js) */
    paint(faces, online, { t = 0, asking = false, gone = null } = {}) {
      at.forEach(p => {
        const f = faces[p.uid] || { s: 'think' }, off = !online[p.uid]; if (!off) p.since = null; else p.since ??= t; const away = off && ((gone && gone[p.uid]) || t - p.since >= AWAY_MS), sig = `${f.s} ${f.n || ''} ${off} ${away}`; if (sig === p.was) return;
        if (asking && p.s === 'think' && f.s === 'in' && !calm && p.el.animate) p.el.animate([{ transform: 'none' }, { transform: `scale(${POP.by})`, offset: 0.4 }, { transform: 'none' }], { duration: POP.ms, easing: 'ease-out' });
        p.was = sig; p.s = f.s; p.el.dataset.s = f.s; p.el.classList.toggle('is-off', off); p.el.classList.toggle('is-gone', !!away); p.el.classList.toggle('is-n', !!f.n); p.num.textContent = f.n || ''; p.el.setAttribute('aria-label', `${p.uid === me ? 'You' : p.name}: ${away ? 'left' : off ? 'offline' : f.n ? `${f.n} right` : SAYS[f.s]}`);
      });
    },
  };
}
