// COAST CLEAR ANY TIME (docs/coastclear.md "ANY TIME") — PURE: the three levels, the board of a seed, what counts, the best per level, the pop-up's buttons, the
// phone's own judge, the server's check, and THE DAILY MUST NOT MOVE's parts that need no browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { LEVELS, RULES, boardOf, playOf, worth, secondsOf, bestLine, clockOf, MOVES_MAX } from '../js/games/ccsolo/logic.js';
import { bestStep } from '../js/core/level-best.js';
import { META } from '../js/games/metas.js';
import { GAMES, DAILIES, gameRow, isPlayable } from '../js/config.js';
import { cardActions } from '../js/core/room-logic.js';
import { createLocalJudge } from '../js/games/ccsolo/judge.js';
import * as D from '../js/games/ccsolo/director.js';
import { goStep, endOf, judge, serverRow, ccsoloSolo, ccsoloMatch, ticketOf, ticketOk, CLOCK_SLACK_MS, KEEP } from '../api/_lib/ccsolo.js';
import * as OLD from '../api/_lib/cc-solve.js';
import * as MAKER from '../js/games/coastclear/maker.js';
import { buildBoard, packBoard } from '../api/_lib/cc-board.js';
import { countsOf, safeCount, finalMs, runFlags, runView, LIGHTS } from '../js/games/coastclear/logic.js';
import { W, H } from '../js/games/coastclear/meta.js';
import { extractMatch } from '../js/core/match-report.js';
import { matchStep } from '../js/core/progress.js';
import { VERIFIED_SOLO } from '../js/core/proof.js';
import { movesOf, caughtMoves } from './fixtures/ccsolo-play.mjs';
import { endFitOf } from '../js/games/coastclear/fit.js';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const T0 = Date.UTC(2026, 11, 26, 18), SEED = 'c0123456789abcdef01234567';

test('THE LEVELS: 12 · 18 · 24 searchlights on the same 9 x 12 harbor; the console\'s three buttons say the same numbers', () => {
  assert.deepEqual(Object.values(LEVELS).map(L => L.lights), [12, 18, 24]); assert.equal(LEVELS.normal.lights, LIGHTS);
  assert.deepEqual(META.ccsolo.SOLO_RUNS, Object.entries(LEVELS).map(([mode, L]) => ({ mode, label: L.name, sub: `${L.lights} LIGHTS` })));
  assert.equal(new Set(Object.values(LEVELS).map(L => L.k)).size, 3); assert.deepEqual(META.ccsolo.cleanSettings({ mode: 'constructor' }), { mode: 'normal' });
});

test('THE BOARDS: a seed + a level = one board, on every phone; EASY needs 18 digs or more, EXPERT 3 steps past a lone number; every one opens without a guess', () => {
  for (const [lv, L] of Object.entries(LEVELS)) for (let i = 0; i < 40; i++) {
    const b = boardOf(`${SEED}${i}`, lv); assert.deepEqual(boardOf(`${SEED}${i}`, lv), b);
    assert.equal(b.lights.length, L.lights); assert.deepEqual([b.w, b.h], [W, H]);
    const s = MAKER.solve(b, undefined, undefined, { trace: true }); assert.ok(s.solved, `${lv} ${i} solves by thought`);
    if (lv === 'easy') assert.ok(s.digs >= 18, `EASY ${i}: ${s.digs} digs`);
    if (lv === 'expert') assert.ok(MAKER.hardRounds(s) >= 3, `EXPERT ${i}`);
  }
  assert.notDeepEqual(boardOf(SEED, 'easy').lights, boardOf(SEED, 'normal').lights);
});

test('THE DAILY MUST NOT MOVE — THE BOARDS: 1,200 days from the moved maker = the very boards of before the move (one fingerprint, taken before it)', () => {
  const h = createHash('sha256');
  for (let i = 0; i < 1200; i++) { const day = dayAt(i), b = buildBoard(day, 'test-pepper'); h.update(JSON.stringify([day, packBoard(b.board, b.attempts), b.board.open])); }
  assert.equal(h.digest('hex'), '6954659bef77378496396f2c2d5775382116c769d7d81fff6f62c44841b9a5b5');
  for (const k of ['OPEN_MIN', 'OPEN_MAX', 'candidate', 'solve', 'makeBoard']) assert.equal(OLD[k], MAKER[k], `${k}: one maker`);
  assert.doesNotMatch(read('api/_lib/cc-board.js'), /minDigs|minHard/, 'the daily asks for neither filter');
});
const dayAt = i => { const d = new Date(Date.UTC(2026, 10, 1) + i * 864e5); return `d${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`; };

test('A RUN REPLAYED: a clear, a caught run, its digs; a move no run makes, a move too many or an unfinished run = nothing', () => {
  const b = boardOf(SEED, 'expert'), M = movesOf(b).moves, P = playOf(b, M);
  assert.equal(P.out, 'clear'); assert.equal(P.spots, 0); assert.equal(P.digs, M.length); assert.equal(P.safeLeft, 0);
  assert.equal(playOf(b, movesOf(b, { spots: 2 }).moves).spots, 2);
  const c = playOf(b, caughtMoves(b, 12)); assert.deepEqual([c.out, c.spots, c.digs], ['caught', 3, 12]); assert.ok(c.safeLeft > 0 && c.safeLeft < safeCount(b));
  for (const bad of [[], null, M.slice(0, -1), [...M, 'd0'], [M[0], M[0], ...M.slice(1)], ['d999'], ['x'], Array(MOVES_MAX + 1).fill('d1')]) assert.equal(playOf(b, bad), null, JSON.stringify(bad && bad.slice(0, 3)));
});

test('WHAT COUNTS: every clear; a caught run from 20 s AND 10 digs that opened something', () => {
  assert.ok(worth({ out: 'clear', ms: 1, digs: 1 }));
  for (const [ms, digs, yes] of [[20_000, 10, true], [19_999, 10, false], [20_000, 9, false], [3000, 0, false]]) assert.equal(worth({ out: 'caught', ms, digs }), yes, `${ms} ${digs}`);
  assert.equal(worth({ out: null, ms: 1e6, digs: 99 }), false);
});

test('THE TIME SHOWN is one number everywhere: the phone\'s last dig + 30 s a searchlight, whole seconds — the end screen\'s own sum', () => {
  for (const [ms, spots] of [[47_400, 0], [47_500, 0], [71_499, 1], [100, 2]]) {
    const v = runView({ st: T0, mv: [], e: T0 + ms, o: 'clear' }, boardOf(SEED, 'easy')); v.spots = spots;
    assert.equal(secondsOf(ms, spots), Math.round(finalMs(v) / 1000), `${ms} + ${spots}`);
  }
  assert.equal(clockOf(101), '1:41'); assert.equal(clockOf(48), '0:48');
});

test('THE BEST PER LEVEL: the first, a new one, an equal time (not new), a slower one, a caught run; a level never touches another; the four lines', () => {
  let S = bestStep(null, { k: 'x', lv: 'expert', s: 92 }); assert.deepEqual(S, { next: { x: 92 }, r: { lv: 'expert', s: 92, best: 92, nb: 1, first: 1 } }); assert.equal(bestLine(S.r), 'YOUR FIRST EXPERT CLEAR');
  S = bestStep(S.next, { k: 'x', lv: 'expert', s: 92 }); assert.equal(S.r.nb, undefined); assert.equal(bestLine(S.r), 'BEST 1:32');
  S = bestStep(S.next, { k: 'x', lv: 'expert', s: 101 }); assert.deepEqual(S.next, { x: 92 }); assert.equal(bestLine(S.r), 'BEST 1:32');
  S = bestStep(S.next, { k: 'x', lv: 'expert', s: 80 }); assert.equal(bestLine(S.r), 'NEW BEST · WAS 1:32'); assert.deepEqual(S.next, { x: 80 });
  S = bestStep(S.next, { k: 'e', lv: 'easy', s: 30 }); assert.deepEqual(S.next, { x: 80, e: 30 });
  S = bestStep(S.next, { k: 'x', lv: 'expert', s: null }); assert.equal(bestLine(S.r), 'BEST 1:20'); assert.deepEqual(S.next, { x: 80, e: 30 });
  assert.equal(bestLine(bestStep(null, { k: 'n', lv: 'normal', s: null }).r), '', 'caught, no clear yet: nothing');
});

test('THE POP-UP: three equal buttons with their small lines, nothing for friends; in a room only the note; a solo-only game without a list keeps PLAY NOW', () => {
  const runs = META.ccsolo.SOLO_RUNS, A = cardActions({ inRoom: false, isHost: false, solo: true, only: true, runs });
  assert.deepEqual([A.main, ...A.more].map(a => [a.id, a.label, a.sub, a.mode]), runs.map(r => ['solo', r.label, r.sub, r.mode])); assert.ok(A.equal); assert.equal(A.second, null);
  const R = cardActions({ inRoom: true, isHost: true, solo: true, only: true, runs }); assert.equal(R.main, null); assert.match(R.note, /Solo only/);
  assert.equal(cardActions({ inRoom: false, solo: true, only: true, runs: null }).main.label, 'PLAY NOW');
  const g = gameRow('ccsolo'); assert.deepEqual([g.name, g.tag, g.theme, g.playable, g.preview], ['COAST CLEAR', 'THE NIGHT HARBOR', 'coastclear', false, true]); assert.equal(isPlayable('ccsolo'), false, 'hidden from everyone but the owner');
  assert.equal(META.ccsolo.estimateMinutes(), 2);
});

test('THE DAILY IS A GAME OF ITS OWN: its id, its row, its 18 lights; this one never speaks to /api/daily, never reads the daily\'s keys', () => {
  assert.ok(DAILIES.some(d => d.id === 'coastclear') && !GAMES.some(g => g.id === 'coastclear')); assert.equal(LIGHTS, 18);
  for (const f of readdirSync(new URL('../js/games/ccsolo/', import.meta.url))) { const s = read(`js/games/ccsolo/${f}`).replace(/\/\/[^\n]*/g, ''); assert.doesNotMatch(s, /createApiJudge|'daily'|cc:buoys|daily-best|dailyKey/, f); }
  const v = read('js/games/coastclear/view.js'); assert.match(v, /: `cc:buoys:\$\{day \|\| 'today'\}:/, 'the daily\'s own beacons, its own key');
});

test('NO LIGHTHOUSE, NO GHOST RUN from a 40-second clean clear here: the report carries no feat, no card, no board, no record — the daily\'s own flags are asked by the daily alone', () => {
  const b = boardOf(SEED, 'normal'), M = movesOf(b).moves, node = { go: T0, sd: SEED, lv: 'normal', rs: RULES, l: M.join(' '), t: 40_000, at: T0 + 41_000 };
  assert.deepEqual(runFlags({ out: 'clear', spots: 0, score: 40 }), { clear: 1, ghost: 1 }, 'the daily WOULD call it both');
  const { game, v } = ccsoloSolo({ matchId: 's1', uid: 'u', node }); assert.ok(v.ok); const ex = extractMatch(game, {}), row = ex.rows.u;
  assert.deepEqual(row.rec, {}); assert.equal(row.sv, 1); assert.deepEqual(row.cb, { k: 'n', lv: 'normal', s: 40 }); assert.deepEqual(row.ct, [40_000, 41_000]);
  const r = matchStep(null, { key: 'k', gid: 'ccsolo', row, n: 1, now: T0, gap: 0 });
  assert.deepEqual([...r.ach, ...r.items].filter(x => /light|ghost/i.test(String(x))), []); assert.deepEqual(r.pbs, []); assert.equal(r.cb.first, 1); assert.deepEqual(r.next.ccb, { n: 40 });
  for (const f of ['js/core/achievements.js', 'js/core/items.js']) assert.doesNotMatch(read(f), /ccsolo/, f);
});

test('XP + THE STREAK as every solo game: 15 a run for the first four of a day; an EMPTY caught run takes none of it', () => {
  const node = (l, t) => ({ go: T0, sd: SEED, lv: 'easy', rs: RULES, l: l.join(' '), t, at: T0 + t + 500 }), b = boardOf(SEED, 'easy');
  let s = null; const xp = [];
  for (let i = 0; i < 5; i++) { const { game } = ccsoloSolo({ matchId: `s${i}`, uid: 'u', node: node(movesOf(b).moves, 60_000 + i) }); const r = matchStep(s, { key: `k${i}`, gid: 'ccsolo', row: extractMatch(game, {}).rows.u, n: 1, now: T0 + i * 1000, gap: 0 }); assert.ok(!r.skip, r.skip); xp.push(r.xp.total); s = r.next; if (i === 1) {
    const e = ccsoloSolo({ matchId: 'e', uid: 'u', node: node(caughtMoves(b, 0), 2500) }); assert.ok(e.v.ok); const row = extractMatch(e.game, {}).rows.u; assert.equal(row.empty, 1); assert.equal(matchStep(s, { key: 'e', gid: 'ccsolo', row, n: 1, now: T0 + 1500, gap: 0 }).skip, 'empty'); } }
  assert.deepEqual(xp, [15, 15, 15, 15, 0]); assert.ok(s.st && s.st.n >= 1); assert.ok(VERIFIED_SOLO.includes('ccsolo'));
});

test('THE SERVER\'S CHECK: the phone\'s time stands when it fits between the two stamps — a slow line costs nothing; too long, a wrong move, another seed / level / rules: refused', () => {
  const b = boardOf(SEED, 'expert'), l = movesOf(b).moves.join(' '), ok = { go: T0, sd: SEED, lv: 'expert', rs: RULES, l, t: 90_000, at: T0 + 90_100 };
  assert.equal(judge(ok).s, 90); const slow = judge({ ...ok, at: T0 + 700_000 }); assert.deepEqual([slow.ok, slow.s, slow.srv], [true, 90, 700_000]);
  assert.equal(judge({ ...ok, at: T0 + 90_000 - CLOCK_SLACK_MS }).ok, true); assert.equal(judge({ ...ok, at: T0 + 90_000 - CLOCK_SLACK_MS - 1 }).why, 'bad clock');
  assert.equal(judge({ ...ok, sd: `${SEED}x` }).ok, false); assert.equal(judge({ ...ok, lv: 'easy' }).ok, false); assert.equal(judge({ ...ok, rs: RULES + 1 }).why, 'old rules'); assert.equal(judge({ ...ok, l: l.split(' ').slice(1).join(' ') }).why, 'bad moves'); assert.equal(judge(null).why, 'no go');
  for (const t of [-1, 1.5, '90000', null, NaN, 864e5 + 1]) assert.equal(endOf({ l, t }), null, String(t)); for (const x of ['', 'd1;', 'd1'.repeat(3000), null, 5]) assert.equal(endOf({ l: x, t: 1 }), null);
  assert.equal(serverRow({ ok: false, why: 'bad moves' }, 'easy').bad, 'bad moves'); assert.equal(ccsoloMatch().game, null);
});

test('THE START: once; the last few stamps kept; THE TICKET: only the server\'s own, nothing in it can be changed', () => {
  let cur = null; const put = (m, i) => { const S = goStep(cur, { m, uid: 'u', seed: `s${i}`, lv: 'easy', now: T0 + i }); if (S.next) cur = S.next; return S; };
  assert.equal(put('m0', 0).again, false); const S = put('m0', 9); assert.ok(S.again && S.node.sd === 's0' && S.next === undefined);
  for (let i = 1; i < 7; i++) put(`m${i}`, i); assert.deepEqual(Object.keys(cur).sort(), Array.from({ length: KEEP }, (_, i) => `m${7 - KEEP + i}`));
  const w = { code: 'ABCD', m: 'm1', uid: 'u', go: T0, sd: SEED, lv: 'easy', rs: 1 }, tk = ticketOf('p', w); assert.ok(ticketOk('p', tk, w));
  for (const x of [{ go: T0 - 1 }, { sd: 'c1' }, { lv: 'expert' }, { uid: 'v' }, { m: 'm2' }, { code: 'ABCE' }, { rs: 2 }]) assert.equal(ticketOk('p', tk, { ...w, ...x }), false, JSON.stringify(x));
  assert.equal(ticketOk('q', tk, w), false); assert.equal(ticketOk('p', null, w), false);
});

test('THE PHONE\'S JUDGE: a dig answers at once from the board it holds; what is kept after every move; over() once; a reload goes on with the same run', async () => {
  let now = T0, saved = null, over = 0, begun = 0;
  const make = kept => createLocalJudge({ now: () => now, begin: async () => { begun++; return kept || { key: 'k', seed: SEED, lv: 'easy', st: now, mv: [] }; }, kept: r => { saved = JSON.parse(JSON.stringify(r)); }, over: () => { over++; } });
  const b = boardOf(SEED, 'easy'), M = movesOf(b).moves, J = make(); const a = await J.start(); assert.equal(a.startedAt, T0); assert.equal(a.run.lights ?? 12, 12); assert.equal(a.day, null);
  now += 5000; const r = await J.dig(Number(M[0].slice(1))); assert.ok(!r.refused); assert.deepEqual(saved.mv, [M[0]]);
  now += 60_000; const K = make(saved), again = await K.start(); assert.equal(again.startedAt, T0, 'the clock ran on'); assert.equal(begun, 2);
  assert.ok(again.run.open.length > a.run.open.length); assert.equal((await K.start()).startedAt, T0); assert.equal(begun, 2, 'one start');
  for (const m of M.slice(1)) { now += 100; const q = await K.dig(Number(m.slice(1))); assert.ok(!q.refused, m); }
  assert.equal(over, 1); assert.equal(saved.o, 'clear'); assert.equal(saved.e - saved.st, now - T0); assert.deepEqual(saved.mv, M); assert.equal(countsOf(b).length, W * H);
});

test('THE DIRECTOR: play → final when the phone says so; PLAY AGAIN = the same level, a match of its own; the level is in the game itself', () => {
  const g = D.createGame({ matchId: 's1', participants: { u: true }, settings: { mode: 'expert' }, now: T0 }); assert.deepEqual([g.id, g.mode, g.settings.mode, g.phase], ['ccsolo', 'expert', 'expert', 'play']);
  assert.equal(D.nextStep(g, { now: T0 }), null); const p = D.nextStep({ ...g, x: { u: { o: 'clear' } } }, { now: T0 + 1 }); assert.equal(p.phase, 'final'); assert.equal(D.nextStep({ ...g, ...p }, { now: T0 + 2 }), null);
  const n = D.nextRun({ ...g, ...p, x: { u: { o: 'clear' } } }, { matchId: 's2', now: T0 + 3 }); assert.deepEqual([n.matchId, n.mode, n.phase, n.x], ['s2', 'expert', 'play', undefined]); assert.equal(D.nextRun(g, { matchId: 's2', now: 1 }), null);
  assert.equal(D.createGame({ matchId: 'a', participants: {}, settings: null, now: 1 }).mode, 'normal');
});

test('THE END STACK: the two lines have their room in the fit — the harbor\'s squares give, the lines never do', () => {
  const fit = { face: { x: 0, y: 0, w: 300, h: 400 }, board: { c: 30, g: 2 }, s: 1 }, d = endFitOf(fit), a = endFitOf(fit, { any: true });
  assert.ok(a.cell < d.cell && a.cell >= 8); assert.ok(a.h <= 400 - 12 + 0.5 && a.text - d.text === 57 - 20, `${a.h} ${a.text - d.text}`);
  const css = read('css/coastclear.css'); assert.match(css, /\.cc-end-best \{[^}]*margin: calc\(10px[^}]*height: calc\(13px/); assert.match(css, /\.cc-end-xp \{[^}]*margin: calc\(6px[^}]*height: calc\(28px/);   // 10 + 13 + 6 + 28 = 57
});
