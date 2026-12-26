// BORDERLINE — A MATCH, ITS DIRECTOR (docs/borderline.md "A MATCH"): PURE. The host's phone asks it four times a second what comes next; any phone that takes over goes on from the shared state. Every time is the server's.
//   ready (question 1 waits for the maps) → play: a question opens → everyone here has answered: `allIn`, the last chance to change (not on the five states), or its clock is out → CLOSED (the seal is broken: nobody writes any more, only now the host reads) → the answer goes out with the next
//   question's own opening → … → last (the last answer is told) → final
import { FIND_AT, GAME_ID, READY_MAX, GRACE, BEAT, LEAD, LAST_ONE, LAST_OF_TWO, RISE, AWAY_MS, CHANCE, BEAT_ALL, closeOf, limitOf, arriveMs, tellFor, openAfter, dealMatch, marksAt, grade, choiceIn } from './logic.js';
import { unsealed } from '../../kit/seal.js';
import { markUsed } from '../../kit/night.js';

export const NODE = 'bl';
/** a step's marks in the room's memory (kit/night.js), a group that starts over with the ones it forgets */
const room = marks => { const o = {}; for (const [k, v] of Object.entries(marks)) { const key = Object.keys(markUsed(GAME_ID, [k]))[0]; o[key] = v; } return o; };

export function createGame({ matchId, settings = {}, participants, names = {}, now, seed, used = {} }) {
  const D = dealMatch(seed, used, choiceIn({ settings })), game = { id: GAME_ID, matchId, settings, participants, names, seed, look: D.look, keys: D.keys, laps: D.laps, ...(D.round ? { round: D.round } : {}), k: 0, ck: '0', phase: 'ready', phaseStartAt: now };
  return { ...game, $room: room({ [`l-${D.first}`]: true, [`m-${matchId}`]: true, ...marksAt(game, 0) }) };
}
/** ONE PLAYER: the lab's own path (view.js): the console's frame and nothing else. It never reaches `final`: nothing is told to anybody */
export const createSolo = ({ matchId, settings = {}, participants, now }) => ({ id: GAME_ID, matchId, settings, participants, mode: 'solo', phase: 'solo', phaseStartAt: now });

/** who is waited for: the players of this match who are here now */
export const hereOf = (game, online) => Object.keys(game.participants || {}).filter(u => online && online[u]);
/** A REFRESH IS NOT GOING AWAY: a phone that dropped a moment ago is still waited for (presence keeps the server's time of the drop) */
export const waitedFor = (game, online, presence, now) => { const on = { ...online }; for (const u of Object.keys(game.participants || {})) { const p = presence && presence[u]; if (!on[u] && p && p.lastSeen && now - p.lastSeen < AWAY_MS) on[u] = true; } return on; };
/** ctx = { now, online: { uid: true }, ready: { uid: true } (their maps are here), done: { uid: true } (who has locked in), picks: { uid: { a, at } } (the envelopes: only once the step is closed) } → a patch, { lobby }, or null */
export function nextStep(game, ctx) {
  if (!game || game.id !== GAME_ID) return null; const C = choiceIn(game), { now, online = {}, ready = {}, done = {}, picks = {} } = ctx, k = Number(game.k) || 0, here = hereOf(game, online);
  switch (game.phase) {
    case 'ready': {
      if (now < game.phaseStartAt) return null; if (!(here.length && here.every(u => ready[u])) && now < game.phaseStartAt + READY_MAX) return null;
      const at = now + LEAD + arriveMs(0, C); return { phase: 'play', phaseStartAt: now, ta: now + LEAD, at, ends: at + limitOf(0) };
    }
    case 'play': {
      if (!unsealed(game, NODE, k)) {
        if (now < game.at) return null; const wait = here.filter(u => !done[u]);
        const shut = { [`unseal/${NODE}`]: String(k), ca: now, phaseStartAt: now };
        // THE LAST CHANCE: stamped once, and it never moves: a change, a player who drops or comes back, another host: the question closes when it is over, or with its clock
        if (game.allIn) return now >= closeOf(game) ? shut : null; if (here.length && !wait.length && k !== FIND_AT && now < game.ends) return { allIn: now, phaseStartAt: now };
        if ((here.length && !wait.length) || now >= game.ends + GRACE) return shut;
        // THE LAST ONE ON THE MAP: only when the clock had more left; somebody who comes back while the last one places becomes the last one in turn (no new seconds)
        const two = Object.keys(game.participants).length === 2, most = two ? LAST_OF_TWO : LAST_ONE; if (k === FIND_AT && here.length > 1 && wait.length === 1 && wait[0] !== game.last && (game.last != null || game.ends - now > most)) return { last: wait[0], ends: Math.min(game.ends, now + most), phaseStartAt: now };
        return null;
      }
      const res = {}; for (const u of Object.keys(game.participants)) res[u] = grade(game, k, picks[u]); const ca = Number(game.ca) || now, ta = Math.max(ca + (game.allIn && ca >= Number(game.allIn) + CHANCE ? BEAT_ALL : BEAT), now + LEAD), tl = tellFor(k, res, here), out = { [`res/${k}`]: res, [`tms/${k}`]: [game.at, game.ends], ta, tl, phaseStartAt: now, last: null, allIn: null };      // (its own times stay beside its answers: `at` and `ends` are the next question's in a moment, and the server grades by them)
      if (k >= C.last) { const gone = Object.keys(game.participants).filter(u => !here.includes(u)); return { ...out, phase: 'last', fa: ta + tl + RISE, gone: gone.length ? Object.fromEntries(gone.map(u => [u, true])) : null }; }      // (who has left: `res` cannot tell it from "no answer")
      const at = openAfter(k, ta, C, tl), n = k + 1; return { ...out, k: n, ck: String(n), at, ends: at + limitOf(n), $room: room(marksAt(game, n)) };
    }
    case 'last': return now >= game.fa ? { phase: 'final', phaseStartAt: now, endAt: now } : null;      // (the podium stands until somebody moves on, as in the newer games)
    default: return null;
  }
}
