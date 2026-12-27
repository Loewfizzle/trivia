// BORDERLINE — THE SMALL LINE OF A MATCH (docs/borderline.md "A MATCH"): PURE. The words above the question: who is waited for, the last one's warning.
import { hereOf } from './director.js';
import { FIND_AT, stepOf } from '../steps.js';

const ALL = 'All in', TAP = '. Tap to change', LAST = 'Last chance to change', OVER = 'Time’s up';
/**
 * THE CLOCK'S END: at zero every phone sends that it has nothing, and with that everybody would be "in". So who was in is kept as it stood at the last moment before it.
 * → ({ game, k: the step this phone is at, now: the server's time, done, online }) → null (its clock runs, or it closed before it) · { in: { uid: true }, all: was everybody who is here }
 */
export function createBell() {
  let id = '', seen = null, rung = null;
  return ({ game, k, now, done, online }) => {
    const id_ = `${game.matchId} ${k}`; if (id_ !== id) { id = id_; seen = rung = null; } if (rung || Number(game.k) !== k || game.phase !== 'play') return rung;
    if (now < Number(game.ends) || !seen) { const here = hereOf(game, online); seen = { in: { ...done }, all: !!game.allIn || (here.length > 0 && here.every(u => done[u])) }; } return now < Number(game.ends) ? null : (rung = seen);
  };
}
/**
 * WHAT THE LINE SAYS (null: nothing): the last one on the map is told so · whoever has answered is told who is waited for, one or two by name if it `fits`, else their number — and, while a pick may still be moved (`free`), that a tap moves it.
 * `fits(words, where)`: 'own' = the line's own place over a question, 'small' = the small line over the five states, 'open' = across the opener
 */
export function lineOf({ game, run, me, done, ready, online, nameOf, watching, free = false, bell = null, fits = () => true }) {
  const P = run.phase, k = stepOf(run), here = hereOf(game, online), where = P === 'open' ? 'open' : k === FIND_AT ? 'small' : 'own', tail = free ? TAP : '', first = l => l.find(w => w && fits(w, where));
  const names = l => (!l.length ? null : (l.length === 1 ? first([`Waiting for ${nameOf(l[0])}${tail}`]) || `Waiting for 1 more${tail}` : (l.length === 2 && first([`Waiting for ${nameOf(l[0])} and ${nameOf(l[1])}${tail}`])) || `Waiting for ${l.length}${tail}`));
  if (P === 'open') { if (game.phase !== 'ready') return 'Joining…'; const w = here.filter(u => u !== me && !ready[u]); return ready[me] && w.length ? names(w) : 'Get ready'; }
  if (watching) return ['q', 'held', 'find', 'fheld'].includes(P) && !run.told ? 'Watching. You play in the next one.' : null;
  const held = P === 'held' || P === 'fheld', v = game.res && game.res[k];
  if (held && bell && !bell.all) return OVER; if (held && v) return Object.keys(v).every(u => (typeof v[u].a === 'number' ? v[u].a >= 0 : /[A-Z]/.test(v[u].a || ''))) ? ALL : null;      // (closed, the answer comes in a moment)
  if (Number(game.k) !== k || game.phase !== 'play') return null;
  if (P === 'find' && game.last === me) return 'Everyone else is in. Hurry!'; if (!held || run.told || !done[me]) return null;
  if (game.allIn && k !== FIND_AT) return free ? LAST : ALL; return names(here.filter(u => u !== me && !done[u])) || (free ? LAST : ALL);
}
