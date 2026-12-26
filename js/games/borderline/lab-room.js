// BORDERLINE — THE LAB's ROOM (/borderline-lab?room=4, 2 … 8; docs/borderline.md "THE LAB"): a whole match on one phone, no server: the real director (match/room.js) at the host's own pace, four times a second, and pretend players who
// answer like people (and now and then think again). The room's two corner buttons stand there so the header is as wide as it will be; they do nothing. The end: the scoreboard (match/podium.js) in a frame like the console's (js/ui/final.js needs the shop's room + database, which
// never load here: the same pieces under the same names, `.crowned` after the same 2.5 s); REMATCH = the next match of the same room, ROOM = the lab's own page.
// IT STANDS SOMEWHERE (?at=picked&step=0 … : this phone has just answered that question, half of the others still think · ?at=chance&step=0 …: everybody has, the last chance to change is half over · ?at=reveal: a country's answer with mixed picks · ?at=states: the five states being told · ?at=final: the scoreboard, a whole match played ahead of it): everybody's answers are made up here, the clock is moved by hand and stops
// there. ?picks=one (all on one wrong button) | right (nobody misses) | tie (the first two end level) | none (nobody answers: all are level) · ?gone=1 (the last one leaves half-way) · ?tell=0 … 4 (which of the five states; 5: all are told) · ?line=dead: see `wire` · &mine=AR (the state this phone took for it).
import { h, HTML, reducedMotion } from '../../ui/dom.js';
import { colorHex } from '../../config.js';
import { mountMatch } from './match/screen.js';
import { createRoom, botAnswer, botMove } from './match/room.js';
import { deckOf, askAt, packPut, FIND_AT, choiceIn, dueOf } from './match/logic.js';
import { stepOf } from './steps.js';
import { rng } from './questions.js';
import { podiumRows, standFinal, rowsOf } from './match/podium.js';
import { finHeader, finFrame, fitHeader } from '../../ui/fin-neon.js';
import { ACCENT } from './meta.js';
import { finInk } from '../../core/fin-ink.js';
import { unsealed } from '../kit/seal.js';
import { createSignal } from './match/signal.js';
import { NODE } from './match/director.js';

const PEOPLE = [['YOU', 'cyan'], ['MIA', 'magenta'], ['BEN', 'green'], ['MIKE', 'yellow'], ['ZOE', 'violet'], ['OLIVIA', 'red'], ['SAM', 'blue'], ['ANA', 'orange']];
const NOTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>';
/** the console's own two buttons, without a life of their own */
export function corners() { document.body.classList.add('bl-in-room'); return [h('div.menu-btn', { 'aria-hidden': 'true' }, h('span.mb-bars', h('i'), h('i'), h('i'))), h('div.music-btn', { 'aria-hidden': 'true', [HTML]: NOTE })]; }

export function labRoom(app, { n, seed, what = null, look = null, stage = {}, onBack, at = null, picks = 'mix', gone = false, tell = 0, mine = null, step = 0, line = null }) {
  const people = PEOPLE.slice(0, n).map(([name, c], i) => ({ uid: `p${i}`, name: i ? name : 'BO', color: colorHex(c) })), me = 'p0', used = {}, none = {}, again = new Set(); let R = null, M = null, last = 0, round = 0, box = null, from = 0;
  /** what player i says at step k when the page has to stand somewhere */
  function madeUp(g, i, k) {
    const D = deckOf(g), r = rng(`${g.seed} made ${i} ${k}`); if (k !== FIND_AT) { const w = askAt(D, k).right; if (picks === 'right') return w; if (picks === 'one') return (w + 1) % 4; if (at === 'final') return picks === 'tie' && i < 2 ? (k ? w : (w + 1) % 4) : r() < 0.9 - i * 0.07 ? w : (w + 1 + (r() * 3 | 0)) % 4; return (w + [0, 1, 0, 2, 1, 3, 1, 0][i]) % 4; }
    const S = M.stage.usaInfo().states, five = D.states.map(s => s.key), put = [...five]; if (picks === 'right' || (picks === 'tie' && i < 2)) return packPut(put);
    five.forEach((key, j) => { if ((i + j) % 3 === 1 || (at === 'states' && j === tell && i % 4 !== 3)) { const near = Object.keys(S).filter(q => q !== key && !put.includes(q)).map(q => [q, Math.hypot(S[q].label[0] - S[key].label[0], S[q].label[1] - S[key].label[1]) + (S[q].ne === S[key].ne ? 0 : 9)]).sort((a, b) => a[1] - b[1]); put[j] = near[r() * 3 | 0][0]; } }); if (mine && !i && at === 'states' && tell < 5) { const j = put.indexOf(mine); if (j >= 0) put[j] = put[tell]; put[tell] = mine; } return packPut(put);
  }
  const bots = t => { const g = R.game; for (let i = 1; i < n; i++) { const u = `p${i}`; if (g.phase === 'ready') { if (t > from + 300 + i * 170) R.ready[u] = true; } else if (g.phase === 'play' && !unsealed(g, NODE, g.k) && (R.done[g.k] || none)[u]) { const e = R.seal[g.k][u], id = `${g.matchId} ${g.k} ${u}`; if (at || !R.online[u] || again.has(id)) continue; const b = botMove(g, u, g.k, e.a); if (!b) again.add(id); else if (t >= e.at + b.after) { again.add(id); R.lock(u, g.k, b.a, t); } } else if (g.phase === 'play' && !unsealed(g, NODE, g.k)) { if (!R.online[u] || (at && picks === 'none') || (at === 'picked' && g.k >= step && i >= n / 2)) continue; const b = at ? { ms: 300 + i * 90, a: madeUp(g, i, g.k) } : botAnswer(g, u, i - 1, g.k); if (t >= g.at + b.ms) R.lock(u, g.k, b.a, t); } } };
  function tick(t) { if (at && !(M && M.stage.loaded())) return; /* (the room waits at the opener for ALL the maps: a slow phone would be past the first country, and lands in the middle without the rest) */ if (!last) from = last = t; if (t - last < 250) return; last = t; bots(t); wire(t); R.tick(t); if (R.game.phase === 'final' && !box) end(); }
  // ?line=dead: IN QUESTION 3 THIS PHONE's LINE DIES for 30 s, one second after it opened (tap before that or after): the room goes on, this phone sees what it saw last; what it sends waits, and is judged when the line is back
  let cut = null, waits = [], heard = []; const CUT = 30000, clock = () => M.stage.clock(), see = f => (cut ? cut[f] : f === 'game' ? R.game : f === 'online' ? R.online : f === 'ready' ? R.ready : f === 'done' ? R.done[R.game.k] : null);
  function wire(t) {
    if (line !== 'dead') return; const g = R.game; if (!cut && !cut_ && g.phase === 'play' && g.k === 2 && t >= g.at + 1000) { cut_ = true; cut = { until: t + CUT, ...JSON.parse(JSON.stringify({ game: g, online: R.online, ready: R.ready, done: R.done[g.k] || {}, seal: (R.seal[2] || none)[me] || null })) }; delete R.online[me]; }
    if (cut && t >= cut.until) { const was = cut; cut = null; R.online[me] = true; for (const w of waits) { w.ok = R.lock(me, w.k, w.a, t); w.done = true; } lost = waits.some(w => w.a >= 0) ? (waits.every(w => w.ok) ? null : was.seal ? 'change' : 'answer') : null; for (const f of heard) f(); heard = []; if (lost) for (const w of waits) mineNow[w.k] = was.seal; waits = []; }
  }
  let cut_ = false, lost = null, mineNow = {};
  const signal = line === 'dead' ? createSignal({ visible: () => true, pending: () => (waits.length ? waits[0].at : null), due: () => { const d = dueOf(see('game')); return d == null || !Number.isFinite(d) ? null : d - (clock() - Date.now()); }, ask: () => (cut ? new Promise(r => heard.push(r)) : Promise.resolve()), again: () => {}, back: async () => lost, count: () => {} }) : null;
  const send = (k, a) => { if (!cut) { R.lock(me, k, a, clock()); return; } waits.push({ k, a, at: Date.now() }); cut.done = { ...cut.done, [me]: true }; };
  const own = k => { const w = waits.filter(x => x.k === k).at(-1); return w ? { a: w.a } : (R.seal[k] || none)[me] || (k in mineNow ? mineNow[k] : null) || null; };
  function end() {
    const rows = rowsOf(R.game, u => (u === me ? 'BO' : people.find(p => p.uid === u).name)), tie = rows.filter(r => r.rank === 1).length, all = tie === rows.length, word = all ? 'ALL TIED' : tie > 1 ? 'DEADLOCK' : 'WINNER', drawn = (d, w, cls, on) => h(`button.${cls}`, { type: 'button', onclick: on }, h('i.final-ico', { [HTML]: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>` }), h(cls.includes('bar') ? 'span.final-bar-t' : 'span', w));
    const el = h('div.panel-full.final.has-accent', { class: all ? 'is-alltied' : null, style: { '--fin': ACCENT, '--fin-ink': finInk(ACCENT) } }, h('div.sheet-kicker.fn-kick', finHeader('borderline', 'MATCH')), h('div.winner', h('div.winner-title', { class: tie > 1 ? 'is-tied' : null }, word), h('div.winner-name', all ? 'NOBODY TAKES FIRST' : tie > 1 ? 'SHARED VICTORY' : rows[0].name)), h('div.final-body', podiumRows(R.game, { me, nameOf: u => rows.find(r => r.uid === u).name, colorOf: u => people.find(p => p.uid === u).color, here: u => !!R.online[u] })),
      h('div.final-actions', h('div.final-foot', drawn('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M20 3.5v4.8h-4.8"/>', 'REMATCH', 'final-bar.final-rematch', () => next()), h('div.final-links', drawn('<path d="M6 20V4h12v16"/><path d="M3.5 20h17"/><path d="M14.6 12.4h.01"/>', 'ROOM', 'final-link.final-back', onBack)), h('div.final-xp')))); finFrame(el, 'borderline'); document.body.classList.add('bl-over-now');
    const calm = reducedMotion(); box = standFinal(el, { all: calm, width: app.clientWidth || 375, look: R.game.look }).el; app.append(box); fitHeader(el.firstChild); setTimeout(() => el.classList.add('crowned'), calm ? 0 : 2500);
  }
  function next() {
    if (M) M.destroy(); if (box) box.remove(); box = null; document.body.classList.remove('bl-over-now'); last = 0; round++; R = createRoom({ people, seed: `${seed} ${round}`, matchId: `lab${round}`, used, settings: { what: what || 'full' }, now: Date.now() }); if (look) R.game.look = look;
    M = mountMatch(app, { me, people, game: () => see('game'), online: () => see('online'), ready: () => see('ready'), done: () => see('done'), mine: own, lock: send, ...(signal ? { signal } : {}), here: () => { R.ready[me] = true; }, skew: () => 0, tick }, { stage });
    return M;
  }
  /** on to `at`, by hand: this phone answers too */
  async function stand() {
    const s = M.stage; await s.ready; while (!s.loaded()) await new Promise(r => setTimeout(r, 30)); const done = () => { const r = s.run(), t = s.clock() - r.at; return at === 'picked' ? r.phase === 'held' && stepOf(r) >= step && t > 700 : at === 'chance' ? r.phase === 'held' && stepOf(r) >= step && R.game.allIn && s.clock() - R.game.allIn >= 600 : at === 'reveal' ? r.phase === 'tell' && t > 1100 : at === 'states' ? r.phase === 'show' && t > tell * 2000 + 900 : R.game.phase === 'final'; };
    for (let i = 0; i < 9000 && !done(); i++) {
      const r = s.run(), k = R.game.k; if (gone && k >= choiceIn(R.game).last * 0.6) delete R.online[`p${n - 1}`];
      if (r.phase === 'q' && picks !== 'none') s.answer(madeUp(R.game, 0, stepOf(r))); if (r.phase === 'find' && picks !== 'none') { const put = madeUp(R.game, 0, FIND_AT).split(','); put.forEach((key, j) => { if (r.find.put[j] !== key) { s.name(j); s.put(key); } }); s.lock(); } s.play(100); if (i % 40 === 39) await new Promise(q => setTimeout(q, 0));
    }
    if (at === 'chance') for (const e of app.querySelectorAll('.bl-burn *')) for (const a of e.getAnimations()) { a.pause(); a.currentTime = s.clock() - R.game.allIn; }
  }
  next(); return { stand, get R() { return R; }, get M() { return M; }, get stage() { return M.stage; }, get box() { return box; }, next, people };
}
