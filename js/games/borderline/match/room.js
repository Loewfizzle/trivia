// BORDERLINE — A ROOM WITHOUT A SERVER (docs/borderline.md "A MATCH"): PURE. The real director over a shared state in memory, with the database's own rules for an answer: the lab's `?room=4` and the unit tests play whole
// matches in it. Its clock is the caller's.
import { FIND_AT, GRACE, deckOf, askAt, packPut, limitOf } from './logic.js';
import { createGame, nextStep, NODE } from './director.js';
import { unsealed } from '../../kit/seal.js';
import { rng } from '../questions.js';

export function apply(obj, patch) { for (const [k, v] of Object.entries(patch)) { const p = k.split('/'); let o = obj; for (const q of p.slice(0, -1)) o = (o[q] ??= {}); if (v === null) delete o[p.at(-1)]; else o[p.at(-1)] = v; } return obj; }
/** `people` = [{ uid, name, color }] · `settings` = { what }: what is played (choices.js) · `used` = the room's memory so far (it goes on from match to match) */
export function createRoom({ people, seed, matchId = 'm1', used = {}, now, settings = {} }) {
  const participants = Object.fromEntries(people.map(p => [p.uid, true])), names = Object.fromEntries(people.map(p => [p.uid, p.name])), { $room, ...game } = createGame({ matchId, settings, participants, names, seed, used, now });
  const memory = side => { for (const [k, v] of Object.entries(side || {})) { const w = k.split('/').at(-1); if (v === null) delete used[w]; else used[w] = v; } }; memory($room);
  const R = {
    game, used, people, online: { ...participants }, ready: {}, seal: {}, done: {}, steps: [],
    /** what the host's phone knows: the envelopes only once the step is closed */
    ctx(t) { const k = R.game.k; return { now: t, online: R.online, ready: R.ready, done: R.done[k] || {}, picks: unsealed(R.game, NODE, k) ? R.seal[k] || {} : {} }; },
    tick(t) { const p = nextStep(R.game, R.ctx(t)); if (!p) return null; const { $room: side, ...patch } = p; memory(side); R.game = apply(structuredClone(R.game), patch); R.steps.push({ t, p }); return p; },
    /** an answer, as the database takes it: for the step that is on, not after it was closed; a second one moves the pick (never "nothing", never the five states; `old`: rules that know no change) → did it go in */
    lock(uid, k, a, t) { const g = R.game; if (!g.participants[uid] || g.phase !== 'play' || g.k !== k || unsealed(g, NODE, k) || (R.done[k] && R.done[k][uid] && (k === FIND_AT || a === -1 || R.old)) || t < g.at - 1000 || t > g.ends + GRACE + 1000) return false; (R.seal[k] ??= {})[uid] = { a, at: t }; (R.done[k] ??= {})[uid] = true; return true; },
  };
  return R;
}
/** THE PRETEND PLAYERS (the lab's): some quick, some late, one now and then the last on the map → when each of them answers step k (ms after it opens; more than the clock: never) and what */
export function botAnswer(game, uid, n, k) {
  const r = rng(`${game.seed} ${uid} ${k}`), D = deckOf(game), slow = [0.32, 0.55, 0.44, 0.7, 0.25, 0.6, 0.5][n % 7], good = [0.85, 0.6, 0.72, 0.5, 0.78, 0.66, 0.55][n % 7], all = limitOf(k), x = r();
  if (k === FIND_AT) { const late = rng(`${game.seed} last`)() * 7 | 0, ms = n === late % 7 ? 31000 : 8000 + slow * 14000 + x * 5000, keys = D.states.map(s => s.key); if (r() > good) { const i = r() * 5 | 0, j = (i + 1) % 5; [keys[i], keys[j]] = [keys[j], keys[i]]; } return { ms, a: packPut(keys) }; }
  const q = askAt(D, k), ms = x > 0.95 ? all + 5000 : 900 + (slow + x * 0.4) * all * 0.62; return { ms, a: r() < good ? q.right : (q.right + 1 + (r() * 3 | 0)) % 4 };
}
/** … and now and then one of them thinks again (never on the five states) → { after: ms after the first answer, a } or null */
export function botMove(game, uid, k, first) { const r = rng(`${game.seed} again ${uid} ${k}`); return k === FIND_AT || r() > 0.4 ? null : { after: 500 + r() * 2200, a: (first + 1 + (r() * 3 | 0)) % 4 }; }
