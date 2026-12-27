// BORDERLINE — A MATCH, ON ONE PHONE (docs/borderline.md "A MATCH"): PURE. The shared state (logic.js) → the run that stage.js shows. Every phone works out for itself where the match is from the server's times alone: a
// refresh, a locked phone or a slow line changes nothing, it lands where everybody is. This is stage.js's `source` with `live: true`; the page (view.js) says what is known and how an answer is sent.
//   env = { me, game() → the shared state, mine() → { k, a } (what this phone has locked in for a step) or null, draft() → the five states as they stand (not sent yet), lock(k, a, moved) → send it (`moved`: another answer than the one that was sent), may() → can a pick be moved at all, skew() → the server's clock minus this phone's }
import { LONG, STEPS, FIND_AT, createRun, enterAt, limitOf } from '../stop.js';
import { mark, hear, stepOf } from '../steps.js';
import { deckOf, askAt, tellMs, arriveMs, packPut, unpackPut, choiceIn, closeOf } from './logic.js';
import { timesOf } from '../choices.js';

const ASKING = ['ask', 'q', 'fask', 'find'], WAITING = ['held', 'fheld'];
/** WHERE THE MATCH IS at the server's moment `s` → { k, phase, at (the server's), told }, or null: it has not begun. A reveal that is running (and the change that starts from it) is taken up from its question */
export function placeOf(game, s) {
  if (!game || game.phase === 'ready' || game.at == null) return null; const k = Number(game.k) || 0;
  if (game.phase === 'last' || game.phase === 'final') { const tl = Number(game.tl) || tellMs(k); return s < game.ta + tl && game.phase === 'last' ? { k, phase: 'held', at: game.at, told: true } : { k, phase: 'home', at: game.ta + tl }; }
  const from = game.at - arriveMs(k, choiceIn(game)), ask = k === FIND_AT ? LONG.fask : LONG.ask;
  if (s >= game.at - ask) return { k, phase: k === FIND_AT ? 'fask' : 'ask', at: game.at - ask };
  if (k > 0 && (s < from || (k < FIND_AT && k & 1))) return { k: k - 1, phase: 'held', at: game.ta, told: true };
  if (k === FIND_AT) return { k, phase: 'fly', at: from }; return k < FIND_AT ? { k, phase: 'spin', at: from } : { k, phase: 'hop', at: game.at - ask - (k === FIND_AT + 1 ? LONG.hop.first : LONG.hop.then) };
}
/** what a phone hears about step k, once it is told (steps.js#hear's words) */
export function verdictOf(game, k, me) {
  const v = game.res && game.res[k] && game.res[k][me], D = deckOf(game), all = limitOf(k);
  if (k === FIND_AT) { const r = String((v && v.r) || '').padEnd(5, '0'); return { ok: [...r].slice(0, 5).map(c => c === '1'), right: D.states.map(s => s.key), put: unpackPut(v && v.a), ms: v ? v.t : all, late: !v || v.t >= all }; }
  const pick = v && Number.isInteger(v.a) ? v.a : -1; return { ok: !!(v && v.r), right: askAt(D, k).right, pick, ms: v ? v.t : all, late: pick < 0 };
}
/** the run's own pace: this phone's clock (tell: how long the answer that is told now stands: the director's word) */
const paceOf = (game, skew, due = null) => ({ open: game.at - skew, ends: game.ends - skew, due: due == null ? null : due - skew, tell: Number(game.tl) || null });

export function createMatchSource(env) {
  const G = () => env.game(), skew = () => env.skew(), toldStep = (g, k) => !!(g.res && g.res[k]), isShut = (g, k) => toldStep(g, k) || !!(g.unseal && String(g.unseal.bl) === String(k));
  let sent = -1; const pick = (r, i) => { r.pick = i; r.late = i < 0; if (r.leg) r.spicks[r.order[r.j]] = i; else r.picks[r.i][r.q] = i; };
  const S = {
    live: true, lost: () => false,
    /** a run with the whole match's questions in it: nobody is told anything before its time */
    deal(now) { const g = G(), D = deckOf(g), copy = q => ({ ...q, asks: q.asks && q.asks.map(a => ({ ...a })), ask: q.ask && { ...q.ask } }), r = createRun({ stops: D.stops.map(copy), states: D.states.map(copy), far: true, pace: { open: Infinity, ends: Infinity, due: null }, times: timesOf(choiceIn(g)) }, now); return r; },
    where: t => { const g = G(); return g ? placeOf(g, t + skew()) : null; },
    /** THE LANDING: the run stands where the match is → { phase (what the picture starts with), held: … and then it waits, answered } */
    land(r, t) {
      const g = G(), z = skew(), P = placeOf(g, t + z); if (!P) return null; for (let k = 0; k < P.k + (P.phase === 'home' ? 1 : 0); k++) if (toldStep(g, k)) mark(r, k, verdictOf(g, k, env.me));
      const k = P.k, find = k === FIND_AT; if (env.knows && !env.knows(k)) return null;      // (this phone does not know yet whether it has answered: a moment)
      const set = () => { if (k < FIND_AT) { r.leg = 0; r.i = k >> 1; r.q = k & 1; } else { r.leg = r.q = 1; r.i = 4; r.j = find ? 0 : k - FIND_AT - 1; } }; set(); r.pace = paceOf(g, z); r.told = false;
      if (P.phase === 'home') { if (r.states.length) { r.leg = 1; r.j = 4; } enterAt(r, 'home', t, t); return { phase: 'home', held: false }; }
      if (!P.told && !['ask', 'fask'].includes(P.phase)) { if (P.phase === 'spin') r.q = 0; enterAt(r, P.phase, P.at - z, t); return { phase: P.phase, held: false }; }
      const mine = env.mine(k), locked = !P.told && !!mine, v = P.told ? verdictOf(g, k, env.me) : null; if (find) { r.find.put = v ? v.put : unpackPut(locked ? mine.a : env.draft(k)); r.find.cur = r.find.put.indexOf(null); }
      enterAt(r, find ? 'fask' : 'ask', P.told ? t : P.at - z, t); return { phase: r.phase, held: P.told || locked || isShut(g, k), pick: find ? null : v ? v.pick : mine ? mine.a : -1 };
    },
    /** … it has its answer already: it stands as it was sent */
    hold(r, i, t) { r.told = false; if (stepOf(r) === FIND_AT) { r.find.cur = -1; r.find.late = !r.find.put.every(Boolean); enterAt(r, 'fheld', t, t); return 'fheld'; } pick(r, i); r.ok = false; enterAt(r, 'held', t, t); return 'held'; },
    /** once a frame, before the run's own step: the clock, the verdict → 'land' (this phone is somewhere else than the match: it lands anew) or null */
    follow(r, t) {
      const g = G(), z = skew(); if (!g || g.at == null) return null; const P = r.phase; if (P === 'open') return 'land'; if (P === 'home' || P === 'end') return null;
      const s = stepOf(r), k = Number(g.k) || 0, over = g.phase === 'last' || g.phase === 'final';
      if (WAITING.includes(P) || ASKING.includes(P)) {
        if (toldStep(g, s) && (k === s + 1 || (over && k === s))) { if (!WAITING.includes(P)) { r.pace.ends = Math.min(r.pace.ends, t); return null; } if (!r.told) { const N = placeOf(g, t + z); if (N && !N.told) return 'land'; /* (its reveal is over: it is never played, or a phone that wakes is told the capital in its own question) */ hear(r, s, verdictOf(g, s, env.me), null); r.pace = paceOf(g, z, g.ta); } else r.pace.due = g.ta - z; return null; }
        if (k !== s) return 'land'; if (P === 'held') { const m = env.mine(s); if (m && m.a >= 0 && m.a !== r.pick) pick(r, m.a); }      // (what the database has counts: a change it would not take falls back to the pick before it)
        r.pace = paceOf(g, z); if (isShut(g, s) && !WAITING.includes(P)) r.pace.ends = Math.min(r.pace.ends, t); return null;
      }
      const next = ['tell', 'turn', 'show', 'gold'].includes(P) ? s + 1 : s; if (over ? k !== s : k !== next) return 'land'; if (!over) r.pace = paceOf(g, z, r.pace.due == null ? null : r.pace.due + z); return null;
    },
    /**
     * CHANGE YOUR ANSWER: a question this phone has answered, not told yet → { free: a tap on another button moves the pick now, all: when the last chance began (this phone's clock; null: somebody is still waited for), end: when the question closes, shut }
     * or null: there is nothing of the kind (the five states, nothing picked)
     */
    chance(r, t) {
      const g = G(), k = stepOf(r); if (!g || r.phase !== 'held' || k === FIND_AT) return null; if (r.told) return { free: false, all: null, end: t, shut: true }; if (r.late || !(r.pick >= 0)) return null; const z = skew(), on = Number(g.k) === k && g.phase === 'play', end = on ? closeOf(g) - z : t, shut = !on || isShut(g, k) || t >= end;
      return { free: !shut && (!env.may || env.may()), all: on && g.allIn ? g.allIn - z : null, end, shut };
    },
    /** … → true: it stands on another button, and is on its way */
    change(r, i, t) { const C = S.chance(r, t); if (!C || !C.free || i === r.pick || !(i >= 0 && i < 4)) return false; pick(r, i); env.lock(stepOf(r), i, true); return true; },
    /** an answer goes out, once a step (then `change`) */
    lock(r) { const g = G(), k = stepOf(r), id = `${g.matchId} ${k}`; if (sent === id || Number(g.k) !== k || isShut(g, k) || env.mine(k)) return; sent = id; env.lock(k, k === FIND_AT ? packPut(r.find.put) : r.pick); },
    /** what the small line says while this phone waits (null: nothing) · `miss`: the map of the step that is on is not here yet */
    note: (r, miss) => (env.note ? env.note(r, miss) : null),
  };
  return S;
}
export { STEPS };
