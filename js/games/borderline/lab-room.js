// BORDERLINE — THE LAB's ROOM (/borderline-lab?room=4, 2 … 8; docs/borderline.md "THE LAB"): a whole match on one phone, no server: the real director (match/room.js) at the host's own pace, four times a second, and pretend players who
// answer like people. The room's two corner buttons stand there so the header is as wide as it will be; they do nothing. The end: the rows of match/podium.js on a plain page; AGAIN = the next match of the same room.
import { h, HTML } from '../../ui/dom.js';
import { colorHex } from '../../config.js';
import { mountMatch } from './match/screen.js';
import { createRoom, botAnswer } from './match/room.js';
import { podiumRows } from './match/podium.js';
import { unsealed } from '../kit/seal.js';
import { NODE } from './match/director.js';

const PEOPLE = [['YOU', 'cyan'], ['MIA', 'magenta'], ['BEN', 'green'], ['MIKE', 'yellow'], ['ZOE', 'violet'], ['OLIVIA', 'red'], ['SAM', 'blue'], ['ANA', 'orange']];
const NOTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>';
/** the console's own two buttons, without a life of their own */
export function corners() { document.body.classList.add('bl-in-room'); return [h('div.menu-btn', { 'aria-hidden': 'true' }, h('span.mb-bars', h('i'), h('i'), h('i'))), h('div.music-btn', { 'aria-hidden': 'true', [HTML]: NOTE })]; }

export function labRoom(app, { n, seed, what = null, look = null, stage = {}, onBack }) {
  const people = PEOPLE.slice(0, n).map(([name, c], i) => ({ uid: `p${i}`, name: i ? name : 'BO', color: colorHex(c) })), me = 'p0', used = {}, none = {}; let R = null, M = null, last = 0, round = 0, box = null, from = 0;
  const bots = t => { const g = R.game; for (let i = 1; i < n; i++) { const u = `p${i}`; if (g.phase === 'ready') { if (t > from + 300 + i * 170) R.ready[u] = true; } else if (g.phase === 'play' && !unsealed(g, NODE, g.k) && !(R.done[g.k] || none)[u]) { const b = botAnswer(g, u, i - 1, g.k); if (t >= g.at + b.ms) R.lock(u, g.k, b.a, t); } } };
  function tick(t) { if (!last) from = last = t; if (t - last < 250) return; last = t; bots(t); R.tick(t); if (R.game.phase === 'final' && !box) end(); }
  function end() {
    box = h('div.bl-final', h('div.bl-lab-end', h('h2', 'THE MATCH IS OVER'), podiumRows(R.game, { me, colorOf: u => people.find(p => p.uid === u).color }), h('div.bl-keys', { 'data-armed': '' }, h('button.bl-start.bl-key', { type: 'button', onclick: () => next() }, 'NEXT MATCH'), h('button.bl-key.is-share', { type: 'button', onclick: onBack }, 'BACK')))); app.append(box);
  }
  function next() {
    if (M) M.destroy(); if (box) box.remove(); box = null; last = 0; round++; R = createRoom({ people, seed: `${seed} ${round}`, matchId: `lab${round}`, used, settings: { what: what || 'full' }, now: Date.now() }); if (look) R.game.look = look;
    M = mountMatch(app, { me, people, game: () => R.game, online: () => R.online, ready: () => R.ready, done: () => R.done[R.game.k], mine: k => (R.seal[k] || none)[me] || null, lock: (k, a) => R.lock(me, k, a, M.stage.clock()), here: () => { R.ready[me] = true; }, skew: () => 0, tick }, { stage });
    return M;
  }
  next(); return { get R() { return R; }, get M() { return M; }, get stage() { return M.stage; }, get box() { return box; }, next, people };
}
