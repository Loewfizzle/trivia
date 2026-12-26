// BORDERLINE — THE SMALL LINE OF A MATCH (docs/borderline.md "A MATCH"): PURE. The words above the question: who is waited for, the last one's warning.
import { hereOf } from './director.js';
import { stepOf } from '../steps.js';

const ALL = 'All in';
/** WHAT THE SMALL LINE SAYS (null: nothing): the last one on the map is told so · whoever has answered is told who is waited for: one or two by name (two: if it `fits`), more by their number */
export function lineOf({ game, run, me, done, ready, online, nameOf, watching, fits = () => true }) {
  const P = run.phase, here = hereOf(game, online), names = l => { const two = l.length === 2 ? `Waiting for ${nameOf(l[0])} and ${nameOf(l[1])}` : ''; return l.length === 1 ? `Waiting for ${nameOf(l[0])}` : two && fits(two, P === 'open') ? two : l.length ? `Waiting for ${l.length}` : null; };
  if (P === 'open') { if (game.phase !== 'ready') return 'Joining…'; const w = here.filter(u => u !== me && !ready[u]); return ready[me] && w.length ? names(w) : 'Get ready'; }
  if (watching) return ['q', 'held', 'find', 'fheld'].includes(P) && !run.told ? 'Watching. You play in the next one.' : null;
  const k = stepOf(run), held = P === 'held' || P === 'fheld', v = game.res && game.res[k];
  if (held && v) return Object.keys(v).every(u => (typeof v[u].a === 'number' ? v[u].a >= 0 : /[A-Z]/.test(v[u].a || ''))) ? ALL : null;      // (closed, the answer comes in a moment)
  if (Number(game.k) !== k || game.phase !== 'play') return null;
  if (P === 'find' && game.last === me) return 'Everyone else is in. Hurry!'; if (!held || run.told || !done[me]) return null;
  return names(here.filter(u => u !== me && !done[u])) || ALL;
}
