// GLOW WORDS ANY TIME (docs/glow.md "ANY TIME") — THE PURE HALF: the rounds, the points, the ties, the server's boards + its judge, and WHOLE MATCHES with bots (2 to 8, leavers, a new
// host, a dead line), played through the very functions the server (api/_lib/glowany.js) and the host's phone (director.js) run. The daily's own files are pinned at the end.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from '../js/games/glowany/logic.js';
import { createLine, askBoard, ROOM_MS, REST_MS } from '../js/games/glowany/line.js';
import { createGame, nextStep, nextRun } from '../js/games/glowany/director.js';
globalThis.location ||= { search: '', hostname: 'localhost', href: 'http://localhost/' };
const { standRows } = await import('../js/games/glowany/stand.js');
import * as S from '../api/_lib/glowany.js';
import { solve, gridProblem, rudeOn } from '../api/_lib/glow.js';
import { isEasy } from '../api/_lib/glow-easy.js';
import { RUN_MS, packWord, ptsFor, fingerprint, pathOk, spell } from '../js/games/glow/rules.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const SECRET = 'a-test-pepper', U = n => Array.from({ length: n }, (_, i) => `u${i}`), parts = us => Object.fromEntries(us.map(u => [u, true]));
const packed = (path, w, t) => packWord(w, path, t);
/** a deterministic coin */
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** THE SERVER in memory: the room's two nodes, through dealStep + endStep */
function server(code, m, uids) {
  const rounds = uids.length === 1 ? 1 : L.ROUNDS, B = S.boardsOf(SECRET, { code, m, go: 7, rounds }).map(b => ({ grid: b.grid, salt: b.salt, fp: S.fingerprintsOf(b) }));
  const X = { gwb: {}, gw: {}, here: new Set(uids), boards: () => X.gwb[m] || null, words: () => X.gw[m] || null,
    go(r, now) { const d = S.dealStep(X.gwb, { m, r, uids, board: B[r], words: X.words(), now }); if (d.next) X.gwb = d.next; return d; },
    end(uid, r, list, now) {
      const b = X.boards()[r], wait = S.tooEarly(b, now); if (wait > 0) return { wait }; const chunks = S.listOf(list.join(',')); assert.ok(chunks, 'a list the server reads');
      const d = S.endStep(X.gw[m], { uid, r, row: S.judgeRound({ grid: b.grid, go: b.go, chunks, now }), board: b, go0: X.boards()[0].go, here: uids.filter(u => u === uid || X.here.has(u)), now, solo: uids.length === 1 }); if (d.next) X.gw[m] = d.next; return d; } };
  return X;
}
const put = (game, patch) => { const g = structuredClone(game); for (const [k, v] of Object.entries(patch)) { const p = k.split('/'), last = p.pop(); let o = g; for (const x of p) o = o[x] ||= {}; if (v === null) delete o[last]; else o[last] = structuredClone(v); } return g; };

/** A WHOLE MATCH in steps of 250 ms: `plan(uid, r)` → { n (words), gone (never comes back), late (ms after the 80 s his words arrive) } · the host changes when `hostGone` says so */
function play(uids, { seed = 1, plan = () => ({ n: 6 }), hostGone = null, leave = {} } = {}) {
  const m = `m${seed}`, X = server('ABCD', m, uids), R = rng(seed); let now = 1_000_000, game = createGame({ matchId: m, participants: parts(uids), names: Object.fromEntries(uids.map(u => [u, u.toUpperCase()])), now });
  const log = { steps: [], told: {}, silent: 0 }, sent = {}, lists = {};
  for (let i = 0; i < 40 * 60 * 4 && game.phase !== 'final'; i++) {
    now += 250;
    for (const [u, at] of Object.entries(leave)) if (now - 1_000_000 >= at) X.here.delete(u);
    // (the phones: the host asks for the first board at once, for the next one while the standings are up; the others 2 s later; nobody else needs to)
    const want = game.phase === 'play' && !(X.boards() || {})[game.r] ? game.r : game.phase === 'stand' ? game.r + 1 : -1, from = game.phase === 'stand' ? L.ASK_AT_MS : 0;
    const quiet = hostGone && now - 1_000_000 >= hostGone.from && now - 1_000_000 < hostGone.to;
    if (want >= 0 && now >= game.phaseStartAt + from + (quiet ? L.OTHERS_ASK_MS : 0)) X.go(want, now);
    for (const u of uids) for (let r = 0; r <= game.r; r++) {
      const b = (X.boards() || {})[r], k = `${u}${r}`; if (!b || sent[k] || !X.here.has(u)) continue; const P = plan(u, r); if (P.gone) continue; if (now < b.go + RUN_MS + (P.late || 100)) continue;
      const all = [...solve(b.grid)], pick = P.words ? P.words(all, b) : Array.from({ length: Math.min(P.n ?? 6, all.length) }, () => all[Math.floor(R() * all.length)]).filter((x, j, a) => a.findIndex(y => y[0] === x[0]) === j);
      sent[k] = now; lists[k] = pick.map(x => x[0]); X.end(u, r, pick.map(([w, p], j) => packed(p, w, 4000 + j * 4000)), now);
    }
    if (quiet) { log.silent++; continue; }        // (nobody is host: the room stands still, the clocks do not)
    const patch = nextStep(game, { now, boards: X.boards(), words: X.words() }); if (!patch) continue;
    assert.ok(!patch.lobby, 'never back to the room'); game = put(game, patch); log.steps.push([game.phase, game.r, now]);
    if (game.phase === 'stand') log.told[game.r] = structuredClone(L.standingsAfter(game, game.r + 1));
  }
  return { game, X, log, lists, m };
}
/** what the points must be, counted another way: from the words themselves */
const byHand = (lists, u, late = () => false) => { let p = 0, n = 0, lg = 0; for (let r = 0; r < 3; r++) for (const w of late(u, r) ? [] : lists[`${u}${r}`] || []) { p += ptsFor(w.length); n++; lg = Math.max(lg, w.length); } return { p, n, lg }; };

test('THE BOARDS: three clean ones a match, the fewest possible points first; the same for the same match, new for every other; nothing of them can be guessed without the secret', () => {
  const a = S.boardsOf(SECRET, { code: 'ABCD', m: 'x1', go: 7 }); assert.equal(a.length, 3); assert.deepEqual(a, S.boardsOf(SECRET, { code: 'ABCD', m: 'x1', go: 7 }));
  assert.ok(a[0].pp <= a[1].pp && a[1].pp <= a[2].pp); assert.equal(new Set(a.map(b => b.grid)).size, 3); assert.equal(new Set(a.map(b => b.salt)).size, 3);
  for (let i = 0; i < 12; i++) for (const b of S.boardsOf(SECRET, { code: 'WXYZ', m: `y${i}`, go: 7 })) { assert.equal(gridProblem(b.grid), null, 'the daily\'s own rules for a good board'); assert.deepEqual(rudeOn(b.grid), []); assert.equal(b.pp, [...solve(b.grid).keys()].reduce((s, w) => s + ptsFor(w.length), 0)); }
  for (const other of [S.boardsOf('another', { code: 'ABCD', m: 'x1', go: 7 }), S.boardsOf(SECRET, { code: 'ABCE', m: 'x1', go: 7 }), S.boardsOf(SECRET, { code: 'ABCD', m: 'x2', go: 7 }), S.boardsOf(SECRET, { code: 'ABCD', m: 'x1', go: 8 })]) assert.ok(other.every(b => !a.some(q => q.grid === b.grid)));
  assert.equal(S.boardsOf(SECRET, { code: 'ABCD', m: 'x1', go: 7, rounds: 1 }).length, 1);
});

test('A BOARD OPENS ONCE, 4 s ahead, for everybody; never before the round before is closed and told; the room keeps the last few matches only', () => {
  const uids = ['a', 'b'], board = { grid: 'G', salt: 's', fp: 'f' }, one = S.dealStep(null, { m: 'm1', r: 0, uids, board, words: null, now: 1000 });
  assert.deepEqual(one.next, { m1: { 0: { ...board, go: 1000 + L.LEAD_MS }, p: { a: 1, b: 1 } } });
  const again = S.dealStep(one.next, { m: 'm1', r: 0, uids, board: { grid: 'OTHER' }, words: null, now: 9000 }); assert.equal(again.next, undefined); assert.deepEqual(again.node, one.node, 'the first asking stands');
  const go = one.node.go, soon = (now, words) => S.dealStep(one.next, { m: 'm1', r: 1, uids, board, words, now });
  assert.deepEqual(S.dealStep(null, { m: 'm1', r: 1, uids, board, words: null, now: 5e6 }), { no: 'no_round' }); assert.deepEqual(S.dealStep(one.next, { m: 'm1', r: 2, uids, board, words: null, now: 5e6 }), { no: 'no_round' });
  const open = go + RUN_MS + L.CLOSE_MS + L.DEAL_AFTER_MS; assert.deepEqual(soon(go + 1000, null), { no: 'too_soon', wait: open - go - 1000 }); assert.equal(soon(open - 1, null).no, 'too_soon'); assert.equal(soon(open, null).node.go, open + L.LEAD_MS);
  const x = { x: { 0: go + RUN_MS + 300 } }; assert.equal(soon(go + RUN_MS + 300 + L.DEAL_AFTER_MS - 1, x).no, 'too_soon'); assert.ok(soon(go + RUN_MS + 300 + L.DEAL_AFTER_MS, x).node, 'closed early: earlier');
  let tree = null; for (let i = 0; i < 9; i++) tree = S.dealStep(tree, { m: `k${i}`, r: 0, uids, board, words: null, now: 1000 * (i + 1) }).next; assert.deepEqual(Object.keys(tree).sort(), ['k5', 'k6', 'k7', 'k8']);
});

test('THE JUDGE is the daily\'s: only real words on real paths, each once, found inside the 80 s; words that arrive late are judged like the others', () => {
  const [{ grid }] = S.boardsOf(SECRET, { code: 'ABCD', m: 'j', go: 7 }), all = [...solve(grid)], go = 5_000_000, J = (list, now = go + RUN_MS + 200) => S.judgeRound({ grid, go, chunks: S.listOf(list.join(',')), now });
  const good = all.slice(0, 30).map(([w, p], i) => packed(p, w, 1000 + i * 2000)), base = J(good); assert.equal(base.n, 30); assert.equal(base.p, all.slice(0, 30).reduce((s, [w]) => s + ptsFor(w.length), 0)); assert.equal(base.w, all.slice(0, 30).map(x => x[0]).join(' '));
  assert.deepEqual(J(good, go + 9 * 60_000), base, 'nine minutes later (the signal was gone): the same'); assert.equal(S.listOf(good.join(',')).length, 3, 'cut into the daily\'s chunks of 12');
  const [w0, p0] = all[0], twice = J([packed(p0, w0, 1000), packed(p0, w0, 3000)]); assert.equal(twice.n, 1, 'a word counts once');
  const wrong = [...'QXZJVKWY'].map(c => c.repeat(4)); assert.equal(J([packed(p0.slice().reverse(), w0, 1000)]).n, spell(grid, p0.slice().reverse()) === w0 ? 1 : 0, 'the letters its path does not spell'); for (const w of wrong) assert.equal(J([`${w}.0123.${(100).toString(36)}`]).n, 0);
  assert.equal(J([packed(p0, w0, RUN_MS + 5000)]).n, 0, 'found after the 80 s');
  assert.equal(S.listOf('hello; drop'), null); assert.equal(S.listOf({}), null); assert.deepEqual(S.listOf(''), []); assert.equal(S.listOf('A'.repeat(1e6)), null);
  assert.ok(pathOk(p0));
});

test('WHAT YOU MISSED: at most three, five letters or more, everyday words, the longest first, none you found', () => {
  let some = 0; for (let i = 0; i < 40; i++) { const [{ grid }] = S.boardsOf(SECRET, { code: 'MISS', m: `q${i}`, go: 7, rounds: 1 }), all = [...solve(grid).keys()], m = S.missedOf(grid, []); some += m.length ? 1 : 0; assert.ok(m.length <= 3); for (const w of m) assert.ok(w.length >= 5 && isEasy(w) && all.includes(w), w); assert.deepEqual(m, [...m].sort((a, b) => b.length - a.length)); const left = S.missedOf(grid, m); assert.ok(left.every(w => !m.includes(w))); assert.deepEqual(S.missedOf(grid, all), []); }
  assert.ok(some >= 38, `nearly every board has one: ${some} of 40`);
});

test('THE POINTS: the daily\'s table; two players who find the same word both score it; the match = the rounds added up', () => {
  assert.deepEqual([3, 4, 5, 6, 7, 8, 9, 12].map(ptsFor), [1, 1, 2, 3, 5, 11, 11, 11]);
  const same = (all) => all.filter(([w]) => w.length >= 5).slice(0, 4), { game, lists } = play(['a', 'b', 'c'], { seed: 5, plan: u => (u === 'c' ? { words: all => all.filter(([w]) => w.length === 3).slice(0, 2) } : { words: same }) });
  assert.deepEqual(lists.a0, lists.b0); assert.deepEqual(game.res[0].a, game.res[0].b); assert.ok(game.res[0].a.p >= 8); for (const u of ['a', 'b', 'c']) assert.deepEqual(game.results[u], byHand(lists, u));
  assert.deepEqual(game.bw[0].by, ['a', 'b'], 'the best word: both found it'); assert.equal(L.byLine(['a', 'b', 'c'], u => u.toUpperCase()), 'A AND 2 MORE'); assert.equal(L.byLine(['a'], u => u.toUpperCase()), 'A');
});

test('A TIE: more words, then the longest word, then a shared place', () => {
  const R = rows => L.ranked(rows.map(([uid, p, n, lg]) => ({ uid, p, n, lg }))).map(r => `${r.rank}${r.uid}`).join(' ');
  assert.equal(R([['a', 10, 5, 4], ['b', 10, 6, 4]]), '1b 2a'); assert.equal(R([['a', 10, 5, 7], ['b', 10, 5, 6]]), '1a 2b'); assert.equal(R([['b', 10, 5, 6], ['a', 10, 5, 6], ['c', 9, 9, 9]]), '1a 1b 3c'); assert.equal(R([['a', 0, 0, 0], ['b', 0, 0, 0]]), '1a 1b');
  assert.equal(R([['a', 9, 1, 8], ['b', 10, 1, 3]]), '1b 2a', 'the points first');
  assert.ok(L.beats({ p: 5, n: 1 }, null) && L.beats({ p: 5, n: 3 }, { p: 5, n: 2 }) && !L.beats({ p: 5, n: 2 }, { p: 5, n: 2 }) && !L.beats({ p: 4, n: 9 }, { p: 5, n: 2 }), 'the private best: points, then words');
});

test('WHOLE MATCHES, 2 to 8 players: three rounds, the points told are the words\' own, about five minutes, every step in its order', () => {
  for (let n = 2; n <= 8; n++) for (let k = 0; k < 3; k++) {
    const us = U(n), { game, log, lists, X } = play(us, { seed: n * 10 + k, plan: (u, r) => ({ n: (Number(u.slice(1)) * 3 + r + k) % 11 }) });
    assert.equal(game.phase, 'final'); assert.deepEqual(log.steps.map(s => `${s[0]}${s[1]}`), ['stand0', 'play1', 'stand1', 'play2', 'final2']);
    for (const u of us) assert.deepEqual(game.results[u], byHand(lists, u), `${n} players: ${u}`);
    const ms = log.steps.at(-1)[2] - 1_000_000; assert.ok(ms > 260_000 && ms < 300_000, `${Math.round(ms / 1000)} s`);
    for (const r of [0, 1]) { const up = log.steps.find(s => s[0] === 'stand' && s[1] === r)[2], go = X.boards()[r + 1].go; assert.ok(go - 3000 - up >= L.STAND_MS - 300 && go - 3000 - up <= L.STAND_MS + 600, `the standings are up ${go - 3000 - up} ms before the next 3 · 2 · 1`); }
    // (the server's own result for the pay = the podium's)
    const J = S.glowanyMatch({ matchId: game.matchId, uids: us, nodes: X.words() }); assert.deepEqual(J.game.results, game.results); assert.deepEqual(J.played, us.filter(u => game.results[u].n >= 3)); assert.deepEqual(J.gave, us.filter(u => game.results[u].n >= 1));
    assert.deepEqual(L.gameStandings(J.game).map(r => [r.uid, r.rank]), L.gameStandings(game).map(r => [r.uid, r.rank]));
  }
});

test('THE NEXT BOARD stands nowhere before its time: the room holds only the boards that were opened, each opened after the round before was told', () => {
  const { X, log } = play(U(3), { seed: 77 }), B = X.boards(); assert.deepEqual(Object.keys(B).sort(), ['0', '1', '2', 'p']);
  for (const r of [0, 1]) { const told = log.steps.find(s => s[0] === 'stand' && s[1] === r)[2]; assert.ok(B[r + 1].go - L.LEAD_MS > told); }
  assert.doesNotMatch(JSON.stringify(createGame({ matchId: 'z', participants: parts(U(2)), now: 1 })), /grid|seed|salt/);
});

test('A LEAVER, A DEAD PHONE: the round closes without him — at once when he is gone from the room, 4 s after the 80 when he only fell silent; his rounds before stay his', () => {
  const gone = play(U(4), { seed: 21, leave: { u3: 120_000 } }), go1 = gone.X.boards()[1].go; assert.ok(gone.X.words().x[1] - go1 - RUN_MS < 600, 'nobody waits for a seat that is empty'); assert.deepEqual(gone.game.res[1].u3, { p: 0, n: 0, lg: 0 }); assert.deepEqual(gone.game.results.u3, byHand(gone.lists, 'u3')); assert.ok(gone.game.results.u3.n > 0);
  const mute = play(U(3), { seed: 22, plan: (u, r) => (u === 'u2' && r === 1 ? { gone: true } : { n: 5 }) }), t = mute.log.steps.find(s => s[0] === 'stand' && s[1] === 1)[2] - mute.X.boards()[1].go - RUN_MS; assert.ok(t >= L.CLOSE_MS && t <= L.CLOSE_MS + L.HEAR_MS + 300, `${t} ms`); assert.ok(mute.game.results.u2.n > 0, 'he loses that round only');
});

test('POINTS ONCE SHOWN NEVER CHANGE: words that come later are kept, count in no standings and no result, and show that he played', () => {
  const late = play(U(3), { seed: 31, plan: (u, r) => (u === 'u1' && r === 0 ? { n: 6, late: 9000 } : { n: 5 }) }), W = late.X.words(); assert.equal(W.u1.r[0].lt, 1); assert.ok(W.u1.r[0].p > 0); assert.deepEqual(late.game.res[0].u1, { p: 0, n: 0, lg: 0 });
  assert.deepEqual(late.game.results.u1, byHand(late.lists, 'u1', (u, r) => u === 'u1' && r === 0)); assert.deepEqual(late.log.told[0].find(r => r.uid === 'u1').p, 0);
  const J = S.glowanyMatch({ matchId: late.m, uids: U(3), nodes: W }); assert.deepEqual(J.game.results, late.game.results);
  // (a second list never replaces the first)
  const before = structuredClone(W.u0), d = late.X.end('u0', 0, [], 9e9); assert.equal(d.again, true); assert.deepEqual(late.X.words().u0, before);
});

test('A NEW HOST goes on from the room: a silence in a round, in the standings and around the end changes no points', () => {
  const us = U(4), plain = play(us, { seed: 41 }); for (const [from, to] of [[30_000, 42_000], [84_000, 97_000], [88_000, 101_000], [270_000, 283_000]]) { const g = play(us, { seed: 41, hostGone: { from, to } }); assert.ok(g.log.silent > 40); assert.equal(g.game.phase, 'final'); assert.deepEqual(g.game.results, plain.game.results, `${from}`); }
});

test('NO BOARD AT ALL: before the first one back to the room, later the match ends with the rounds it has; alone the screen says it itself', () => {
  const g = createGame({ matchId: 'n', participants: parts(U(2)), now: 1000 }); assert.equal(nextStep(g, { now: 1000 + L.NO_BOARD_MS - 1 }), null); assert.deepEqual(nextStep(g, { now: 1000 + L.NO_BOARD_MS }), { lobby: true });
  const s = createGame({ matchId: 'n', participants: parts(['a']), now: 1000 }); assert.equal(s.rounds, 1); assert.equal(s.mode, 'solo'); assert.equal(nextStep(s, { now: 9e9 }), null);
  const mid = { ...g, phase: 'stand', r: 0, phaseStartAt: 5000, res: { 0: { u0: { p: 4, n: 3, lg: 4 }, u1: { p: 1, n: 1, lg: 3 } } } }, end = nextStep(mid, { now: 5000 + L.NO_BOARD_MS, boards: { 0: { go: 1 } } }); assert.equal(end.phase, 'final'); assert.deepEqual(end.results, { u0: { p: 4, n: 3, lg: 4 }, u1: { p: 1, n: 1, lg: 3 } });
  assert.equal(nextStep({ id: 'other' }, { now: 1 }), null); assert.equal(nextStep(null, { now: 1 }), null);
});

test('ALONE: one board, the end as soon as the words are in; PLAY AGAIN = a match of its own; three good words or it was no run', () => {
  const { game, X, m } = play(['me'], { seed: 51 }); assert.equal(game.phase, 'final'); assert.equal(game.rounds, 1); const v = S.glowanySolo({ matchId: m, uid: 'me', node: X.words().me }); assert.ok(v.v.ok); assert.deepEqual(L.gwPlayed(v.game.results.me), true);
  assert.equal(L.gwPlayed({ p: 2, n: 2 }), false); assert.equal(L.gwPlayed({ p: 3, n: 3, bad: 'x' }), false); assert.equal(L.gwPlayed(null), false);
  const next = nextRun(game, { matchId: 'again1', now: 9e6 }); assert.deepEqual([next.id, next.matchId, next.phase, next.r, next.results], ['glowany', 'again1', 'play', 0, undefined]); assert.equal(nextRun({ ...game, phase: 'play' }, { matchId: 'q', now: 1 }), null); assert.equal(nextRun({ ...game, participants: parts(U(2)) }, { matchId: 'q', now: 1 }), null);
  assert.equal(S.glowanySolo({ matchId: m, uid: 'me', node: null }).v.ok, false); assert.equal(S.glowanySolo({ matchId: m, uid: 'me', node: { go: 5 } }).v.wait, true);
});

test('THE TICKET: only the server\'s own; for this room, this match, this player, this GO', () => {
  const what = { code: 'ABCD', m: 'm', uid: 'u', go: 5 }, tk = S.ticketOf(SECRET, what); assert.ok(S.ticketOk(SECRET, tk, what)); for (const bad of [{ ...what, code: 'ABCE' }, { ...what, m: 'n' }, { ...what, uid: 'v' }, { ...what, go: 6 }]) assert.ok(!S.ticketOk(SECRET, tk, bad)); for (const t of [null, '', 'x', tk.slice(1), {}]) assert.ok(!S.ticketOk(SECRET, t, what)); assert.ok(!S.ticketOk('other', tk, what));
});

test('THE STANDINGS\' ROWS: up to eight, the old order first, then the new one; every total = what was there + this round', () => {
  const { game } = play(U(8), { seed: 61, plan: (u, r) => ({ n: r === 1 ? 9 - Number(u.slice(1)) : Number(u.slice(1)) }) });
  for (const r of [0, 1]) { const rows = standRows({ ...game, r }, u => u.toUpperCase()); assert.equal(rows.length, 8); assert.deepEqual(rows.map(x => x.was.at), [0, 1, 2, 3, 4, 5, 6, 7]); assert.deepEqual(rows.map(x => x.now.at).sort(), [0, 1, 2, 3, 4, 5, 6, 7]); const was = L.standingsAfter(game, r), is = L.standingsAfter(game, r + 1); for (const x of rows) { const a = r ? was.find(q => q.uid === x.uid).p : 0, b = is.find(q => q.uid === x.uid); assert.equal(b.p - a, game.res[r][x.uid].p); assert.deepEqual([x.was.p, x.now.p, x.now.rank], [a, b.p, b.rank]); } }
});

test('A BOARD SEEN ONCE NEVER COMES BACK: another first GO, other boards; no first GO, none at all; a match id used before by others is refused', () => {
  assert.throws(() => S.boardsOf(SECRET, { code: 'ABCD', m: 'x1' }), /first GO/); const solo = S.boardsOf(SECRET, { code: 'ABCD', m: 'x1', go: 100, rounds: 1 })[0].grid; assert.ok(S.boardsOf(SECRET, { code: 'ABCD', m: 'x1', go: 101 }).every(b => b.grid !== solo));
  const gwb = S.dealStep(null, { m: 'x1', r: 0, uids: ['a'], board: { grid: 'G' }, words: null, now: 5 }).next; assert.equal(S.dealStep(gwb, { m: 'x1', r: 0, uids: ['a', 'b'], board: { grid: 'H' }, words: null, now: 9 }).no, 'no_match'); assert.equal(S.dealStep(gwb, { m: 'x1', r: 0, uids: ['a'], board: { grid: 'H' }, words: null, now: 9 }).node.grid, 'G');
});

test('WHOM A ROUND WAITS FOR: everybody with a seat; a phone that dropped a moment ago has its 4 s; not who has left, nor who has been gone for long', () => {
  const now = 100_000, on = { v: 2, online: true, lastSeen: now - 60_000, c: { x: 1 } }, off = ms => ({ v: 2, online: false, lastSeen: now - ms }), players = { a: {}, b: {}, c: {}, d: {} };
  assert.deepEqual(S.waitedFor({ uids: ['a', 'b', 'c', 'd', 'e'], uid: 'a', players, pres: { a: off(90_000), b: on, c: off(3000), d: off(S.AWAY_MS + 1), e: on }, now }), ['a', 'b', 'c']); assert.deepEqual(S.waitedFor({ uids: ['a', 'b'], uid: 'a', players: null, pres: null, now }), ['a']);
});

test('THE SQUARES\' LETTERS: two each, the same for the whole match, no two alike', () => {
  const of = (...n) => Object.values(L.shorts(n.map((name, i) => ({ uid: `u${i}`, name })))).join(' '); assert.equal(of('ALICE', 'BOB', 'CHARLIE'), 'AL BO CH'); assert.equal(of('MIA', 'MIKE', 'ANNA'), 'MA MK AN'); assert.equal(of('BEN', 'BEN', 'BEN'), 'B1 B2 B3'); assert.equal(of('', '7', 'Zoë'), '? 7 ZO');
  for (const l of [['ANNA', 'ANNE', 'ANN', 'AN', 'A', 'ANNABEL', 'ANNIKA', 'A1'], ['MAXIMILIANOS', 'MAXIMILIANA', 'MAX', 'MAX', 'MA', 'M', 'MX', 'MAXI']]) { const w = Object.values(L.shorts(l.map((name, i) => ({ uid: i, name })))); assert.equal(new Set(w).size, 8, w.join(' ')); assert.ok(w.every(x => [...x].length <= 2), w.join(' ')); }
});

test('THE DAILY DOES NOT MOVE: the any-time game never touches its id, its server, its records, its secret or its run screen', () => {
  for (const f of ['logic', 'director', 'index', 'view', 'table', 'solo', 'match', 'stand', 'podium', 'live', 'glass', 'keep', 'card', 'line']) { const s = read(`js/games/glowany/${f}.js`).replace(/^\s*\/\/.*$/gm, ''); assert.doesNotMatch(s, /daily-run|daily-share|api\(['"]daily/, f); for (const word of ['TODAY', 'ONE RUN', 'ADMITTED', 'DAILY BEST', 'BACK TO THE DAILIES', 'SHARE']) assert.ok(!s.includes(`'${word}`) && !s.includes(`${word}'`), `${f}: ${word}`); }
  const srv = read('api/_lib/glowany.js').replace(/^\s*\/\/.*$/gm, ''); assert.doesNotMatch(srv, /daySecret|DAILY_SECRET|glow-daily|dsecret|fb\.js/); const rep = read('api/report.js'), mine = rep.slice(rep.indexOf('export const gwKey'), rep.indexOf('export const gwKey') + 9000); assert.doesNotMatch(mine.slice(0, mine.indexOf('\n}\n', mine.indexOf('async function gwEnd'))), /daySecret|DAILY_SECRET|dly\//);
  assert.match(read('js/config.js'), /\{ id: 'glow', name: 'GLOW WORDS', theme: 'glow', hook: '80 seconds\. One run\.', daily: true, /, 'the daily\'s own row');
});

test('NO DATABASE RULE knows its nodes, and no clean-up of a host names them: the server alone writes them', () => {
  const room = JSON.parse(read('database.rules.json')).rules.rooms.$code; for (const n of ['gw', 'gwb']) assert.ok(!(n in room), n);
  const reg = read('js/games/registry.js'); for (const list of ['NEW_PLAYER_NODES', 'PROOF_NODE_LIST', 'ALL_PLAYER_NODES', 'LOCKED_PROOF_NODES']) { const m = new RegExp(`${list} = [^\\n]*`).exec(reg); assert.ok(m, list); assert.doesNotMatch(m[0], /'gw|'gwb/, list); }
});

test('NEXT ROUND IN n: from the length of the standings, then from the next board\'s GO minus 3 s; it never counts up, at 0 it says GET READY', () => {
  const at = 1_000_000; let was; const say = (now, go) => { was = L.nextIn({ now, at, go, was }); return L.nextLine(was); };
  assert.equal(say(at, 0), `NEXT ROUND IN ${L.STAND_MS / 1000}`); assert.equal(say(at + L.STAND_MS - 1200, 0), 'NEXT ROUND IN 2');
  assert.equal(say(at + L.STAND_MS - 1200, at + L.STAND_MS + 9000), 'NEXT ROUND IN 2', 'a board that opens later than thought never makes it jump up');
  assert.equal(say(at + L.STAND_MS, 0), 'GET READY'); assert.equal(say(at + L.STAND_MS + 5000, at + L.STAND_MS + 60_000), 'GET READY', 'no number comes back');
  assert.equal(L.nextIn({ now: at, at, go: at + 7000 }), 4, 'the next board is there: its own 3 · 2 · 1');
});

/** askBoard on a clock of its own: `answers(t)` = what the server says t ms after the first question (it may throw) */
async function board(answers, { goneAt = Infinity } = {}) {
  let t = 0, asked = 0, slow = 0; const out = await askBoard({ ask: async () => { asked++; t += 40; return answers(t); }, wait: async ms => { t += ms; }, now: () => t, gone: () => t >= goneAt, slow: () => { slow++; } });
  return { out, t, asked, slow };
}
const NO = { ok: false, code: 'no_match' }, YES = { ok: true, grid: 'x' };
test('PLAY AGAIN ON A WEAK LINE: the room\'s write is still on its way (no_match) → asked again for up to 6 s, then given up; every other refusal at once', async () => {
  const late = await board(t => (t < 3000 ? NO : YES)); assert.equal(late.out.r, YES, 'the write arrives after 3 s: the run starts'); assert.ok(late.asked <= 8 && late.t < 3700, `${late.asked} questions, ${late.t} ms`);
  const never = await board(() => NO); assert.deepEqual(never.out, { no: true }); assert.ok(never.t >= ROOM_MS && never.t < ROOM_MS + 1200, `given up after ${never.t} ms`); assert.ok(never.asked <= 14, `${never.asked} questions`);
  for (const x of [{ ok: false, code: 'not_yours' }, { ok: false }]) { const r = await board(() => x); assert.deepEqual(r.out, { no: true }); assert.equal(r.asked, 1); }
  const bad = await board(() => { throw Object.assign(new Error('x'), { status: 400 }); }); assert.deepEqual(bad.out, { no: true }); assert.equal(bad.asked, 1);
});
test('...no line at all is no refusal: it is asked until there is one, NO SIGNAL from the second time on; the 6 s begin with the first no_match; a closed screen stops it', async () => {
  const back = await board(t => { if (t < 20_000) throw new Error('offline'); return t < 23_000 ? NO : YES; }); assert.equal(back.out.r, YES); assert.ok(back.slow >= 1);
  const retry = await board(t => (t < 4000 ? { ok: false, retry: true, retryAfter: 900 } : YES)); assert.equal(retry.out.r, YES);
  const shut = await board(() => NO, { goneAt: 1500 }); assert.equal(shut.out, null);
});

/** the line on a clock of its own, a tick every 250 ms; `answer(t)` = ms until the database answers a write, or null (never) */
async function line(ms, answer, due = () => 0) {
  let t = 0, writes = 0, dials = 0, counted = 0; const open = [];
  const l = createLine({ due, ask: () => { writes++; const a = answer(t); return new Promise(r => { if (a != null) open.push([t + a, r]); }); }, again: () => { dials++; }, count: () => { counted++; } });
  let deadAt = null; for (; t <= ms; t += 250) { for (const x of open.splice(0)) if (x[0] <= t) x[1](); else open.push(x); await null; await null; await null; l.tick(t); await null; if (l.dead && deadAt == null) deadAt = t; }
  return { writes, dials, counted, deadAt, dead: l.dead };
}
test('A ROUND THAT IS OVERDUE (the host gone, a slow server): after an answer the phone rests 4 s before it writes again; a dead line is noticed as before', async () => {
  const slow = await line(13_000, () => 60); assert.ok(slow.writes >= 2 && slow.writes <= 3, `${slow.writes} writes in 13 s (it was about 40)`); assert.equal(slow.dials, 0); assert.equal(slow.deadAt, null);
  assert.ok(REST_MS === 4000);
  const dead = await line(13_000, () => null); assert.equal(dead.writes, 1); assert.equal(dead.dials, 1); assert.ok(dead.deadAt >= 6500 && dead.deadAt <= 7000, `dead after ${dead.deadAt} ms`);
  const dies = await line(20_000, t => (t < 5000 ? 60 : null)); assert.equal(dies.dead, true, 'alive at first, then dead: noticed after the rest'); assert.ok(dies.deadAt <= 11_500, `${dies.deadAt}`);
  const fine = await line(13_000, () => 60, () => null); assert.equal(fine.writes, 0, 'nothing overdue: not one write');
});
