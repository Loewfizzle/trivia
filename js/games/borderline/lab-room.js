// BORDERLINE — THE LAB's ROOM (/borderline-lab?room=4, 2 … 8; docs/borderline.md "THE LAB"): a whole match on one phone, no server: the real director (match/room.js) at the host's own pace, four times a second, and pretend players who
// answer like people. The room's two corner buttons stand there so the header is as wide as it will be; they do nothing. The end: the rows of match/podium.js on a plain page; AGAIN = the next match of the same room.
// IT STANDS SOMEWHERE (?at=reveal: a country's answer with mixed picks · ?at=states: the five states being told · ?at=final: the scoreboard, a whole match played ahead of it): everybody's answers are made up here, the clock is moved by hand and stops
// there. ?picks=one (all on one wrong button) | right (nobody misses) | tie (the first two end level) · ?gone=1 (the last one leaves half-way) · ?tell=0 … 4 (which of the five states; 5: all are told).
import { h, HTML } from '../../ui/dom.js';
import { colorHex } from '../../config.js';
import { mountMatch } from './match/screen.js';
import { createRoom, botAnswer } from './match/room.js';
import { deckOf, askAt, packPut, FIND_AT, choiceIn } from './match/logic.js';
import { stepOf } from './steps.js';
import { rng } from './questions.js';
import { podiumRows } from './match/podium.js';
import { unsealed } from '../kit/seal.js';
import { NODE } from './match/director.js';

const PEOPLE = [['YOU', 'cyan'], ['MIA', 'magenta'], ['BEN', 'green'], ['MIKE', 'yellow'], ['ZOE', 'violet'], ['OLIVIA', 'red'], ['SAM', 'blue'], ['ANA', 'orange']];
const NOTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>';
/** the console's own two buttons, without a life of their own */
export function corners() { document.body.classList.add('bl-in-room'); return [h('div.menu-btn', { 'aria-hidden': 'true' }, h('span.mb-bars', h('i'), h('i'), h('i'))), h('div.music-btn', { 'aria-hidden': 'true', [HTML]: NOTE })]; }

export function labRoom(app, { n, seed, what = null, look = null, stage = {}, onBack, at = null, picks = 'mix', gone = false, tell = 0 }) {
  const people = PEOPLE.slice(0, n).map(([name, c], i) => ({ uid: `p${i}`, name: i ? name : 'BO', color: colorHex(c) })), me = 'p0', used = {}, none = {}; let R = null, M = null, last = 0, round = 0, box = null, from = 0;
  /** what player i says at step k when the page has to stand somewhere */
  function madeUp(g, i, k) {
    const D = deckOf(g), r = rng(`${g.seed} made ${i} ${k}`); if (k !== FIND_AT) { const w = askAt(D, k).right; if (picks === 'right') return w; if (picks === 'one') return (w + 1) % 4; if (at === 'final') return picks === 'tie' && i < 2 ? (k ? w : (w + 1) % 4) : r() < 0.9 - i * 0.07 ? w : (w + 1 + (r() * 3 | 0)) % 4; return (w + [0, 1, 0, 2, 1, 3, 1, 0][i]) % 4; }
    const S = M.stage.usaInfo().states, five = D.states.map(s => s.key), put = [...five]; if (picks === 'right' || (picks === 'tie' && i < 2)) return packPut(put);
    five.forEach((key, j) => { if ((i + j) % 3 === 1 || (at === 'states' && j === tell && i % 4 !== 3)) { const near = Object.keys(S).filter(q => q !== key && !put.includes(q)).map(q => [q, Math.hypot(S[q].label[0] - S[key].label[0], S[q].label[1] - S[key].label[1]) + (S[q].ne === S[key].ne ? 0 : 9)]).sort((a, b) => a[1] - b[1]); put[j] = near[r() * 3 | 0][0]; } }); return packPut(put);
  }
  const bots = t => { const g = R.game; for (let i = 1; i < n; i++) { const u = `p${i}`; if (g.phase === 'ready') { if (t > from + 300 + i * 170) R.ready[u] = true; } else if (g.phase === 'play' && !unsealed(g, NODE, g.k) && !(R.done[g.k] || none)[u]) { if (!R.online[u]) continue; const b = at ? { ms: 300 + i * 90, a: madeUp(g, i, g.k) } : botAnswer(g, u, i - 1, g.k); if (t >= g.at + b.ms) R.lock(u, g.k, b.a, t); } } };
  function tick(t) { if (!last) from = last = t; if (t - last < 250) return; last = t; bots(t); R.tick(t); if (R.game.phase === 'final' && !box) end(); }
  function end() {
    box = h('div.bl-final', h('div.bl-lab-end', h('h2', 'THE MATCH IS OVER'), podiumRows(R.game, { me, colorOf: u => people.find(p => p.uid === u).color }), h('div.bl-keys', { 'data-armed': '' }, h('button.bl-start.bl-key', { type: 'button', onclick: () => next() }, 'NEXT MATCH'), h('button.bl-key.is-share', { type: 'button', onclick: onBack }, 'BACK')))); app.append(box);
  }
  function next() {
    if (M) M.destroy(); if (box) box.remove(); box = null; last = 0; round++; R = createRoom({ people, seed: `${seed} ${round}`, matchId: `lab${round}`, used, settings: { what: what || 'full' }, now: Date.now() }); if (look) R.game.look = look;
    M = mountMatch(app, { me, people, game: () => R.game, online: () => R.online, ready: () => R.ready, done: () => R.done[R.game.k], mine: k => (R.seal[k] || none)[me] || null, lock: (k, a) => R.lock(me, k, a, M.stage.clock()), here: () => { R.ready[me] = true; }, skew: () => 0, tick }, { stage });
    return M;
  }
  /** on to `at`, by hand: this phone answers too */
  async function stand() {
    const s = M.stage; await s.ready; while (!s.loaded()) await new Promise(r => setTimeout(r, 30)); const done = () => { const r = s.run(), t = s.clock() - r.at; return at === 'reveal' ? r.phase === 'tell' && t > 1100 : at === 'states' ? r.phase === 'show' && t > tell * 2000 + 900 : R.game.phase === 'final'; };
    for (let i = 0; i < 9000 && !done(); i++) {
      const r = s.run(), k = R.game.k; if (gone && k >= choiceIn(R.game).last * 0.6) delete R.online[`p${n - 1}`];
      if (r.phase === 'q') s.answer(madeUp(R.game, 0, stepOf(r))); if (r.phase === 'find') { const put = madeUp(R.game, 0, FIND_AT).split(','); put.forEach((key, j) => { if (r.find.put[j] !== key) { s.name(j); s.put(key); } }); s.lock(); } s.play(100); if (i % 40 === 39) await new Promise(q => setTimeout(q, 0));
    }
  }
  next(); return { stand, get R() { return R; }, get M() { return M; }, get stage() { return M.stage; }, get box() { return box; }, next, people };
}
