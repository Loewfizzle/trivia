// BORDERLINE — WHOLE MATCHES FOR THE TESTS (tests/borderline-pay.test.mjs · tests/integration/borderline-match.test.mjs): the real director over a room in memory, players who answer as they are told to.
import assert from 'node:assert/strict';
import { createRoom, botAnswer } from '../../js/games/borderline/match/room.js';
import { FIND_AT, deckOf, askAt, packPut } from '../../js/games/borderline/match/logic.js';

export const NAMES = ['BO', 'MIA', 'BEN', 'MIKE', 'ZOE', 'OLIVIA', 'SAM', 'ANA'];
/** a whole match: `say(game, uid, i, k)` → { ms, a } | null (nothing is sent) · `off(uid, k)` → is that phone gone by step k · `move(game, uid, i, k)` → { ms, a } | null: another answer, that long after the question opened · `late`: how long an envelope is on its way */
export function play({ n = 3, what = 'full', seed = 's', say = null, off = () => false, late = () => 60, move = null, used = {}, matchId = 'm1', start = 1_700_000_000_000 } = {}) {
  let t = start; const R = createRoom({ people: NAMES.slice(0, n).map((name, i) => ({ uid: `u${i}`, name })), seed, matchId, used, now: t, settings: { what } }), sent = new Set();
  for (const p of R.people) R.ready[p.uid] = true; const moved = new Set();
  for (let i = 0; i < 40000 && R.game.phase !== 'final'; i++) {
    t += 250; const g = R.game, k = g.k;
    for (const [j, p] of R.people.entries()) {
      if (off(p.uid, k)) delete R.online[p.uid]; else R.online[p.uid] = true; if (g.phase === 'play' && move && sent.has(`${k} ${p.uid}`) && !moved.has(`${k} ${p.uid}`) && !off(p.uid, k)) { const m = move(g, p.uid, j, k); if (m && t >= g.at + m.ms) { moved.add(`${k} ${p.uid}`); R.lock(p.uid, k, m.a, t); } } if (g.phase !== 'play' || sent.has(`${k} ${p.uid}`) || off(p.uid, k)) continue;
      const b = say ? say(g, p.uid, j, k) : botAnswer(g, p.uid, j, k); if (!b) continue; const ms = Math.min(b.ms, g.ends - g.at), a = b.ms >= g.ends - g.at ? (k === FIND_AT ? ',,,,' : -1) : b.a;      // (the phone seals "nothing" by itself at zero)
      if (t >= g.at + ms + late(j, k)) { sent.add(`${k} ${p.uid}`); R.lock(p.uid, k, a, t); }
    }
    R.tick(t);
  }
  assert.equal(R.game.phase, 'final'); return R;
}
/** what the database hands back: numbered children as a list, empty things gone */
export const stored = v => { if (!v || typeof v !== 'object') return v; const e = Object.entries(v).map(([k, x]) => [k, stored(x)]).filter(([, x]) => x != null); if (!e.length) return null; if (!Array.isArray(v) && e.every(([k]) => /^\d+$/.test(k)) && e.length > Number(e.at(-1)[0]) / 2) { const l = []; for (const [k, x] of e) l[k] = x; return l; } return Array.isArray(v) ? e.map(x => x[1]) : Object.fromEntries(e); };
/** the right answer of step k, as a phone seals it */
export const right = (g, k) => (k === FIND_AT ? packPut(deckOf(g).states.map(s => s.key)) : askAt(deckOf(g), k).right);
