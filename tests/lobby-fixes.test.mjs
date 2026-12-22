// LOBBY FIXES (Nov 4 — the owner's real-phone test of the room): the PURE parts. docs/harbor/passes/lobby-fixes.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { overlaps, matchStep, OV_KEEP, dedupePids } from '../js/core/progress.js';

const src = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('ONE ACCOUNT, ONE ROOM: a match overlapping one counted in ANOTHER room is never credited; the same room + back-to-back are', () => {
  const A = [{ c: 'MINT', s: 1000, e: 5000 }];
  assert.equal(overlaps(A, { c: 'SODA', s: 2000, e: 6000 }), true, 'two rooms at once');
  assert.equal(overlaps(A, { c: 'SODA', s: 3000, e: 3000 }), true, 'a snapshot report (its end only) inside the other');
  assert.equal(overlaps(A, { c: 'SODA', s: 5000, e: 9000 }), false, 'back to back');
  assert.equal(overlaps(A, { c: 'MINT', s: 2000, e: 6000 }), false, 'the same room (a rematch) is never an overlap');
  assert.equal(overlaps(null, { c: 'SODA', s: 1, e: 2 }), false);
  assert.equal(overlaps(A, null), false, 'no window (an old caller): no check');
  // through the step: the window is kept (the last OV_KEEP), an overlap skips the whole match
  const row = { rank: 1, win: true, c: { p: 1, w: 1 } };
  const a = matchStep(null, { key: 'MINT_m1', gid: 'overclock', row, n: 2, now: 5000, ctx: { win: { c: 'MINT', s: 1000, e: 5000 } } });
  assert.deepEqual(a.next.ov, [{ c: 'MINT', s: 1000, e: 5000 }]);
  const b = matchStep(a.next, { key: 'SODA_m1', gid: 'overclock', row, n: 2, now: 99_000, ctx: { win: { c: 'SODA', s: 2000, e: 6000 } } });
  assert.equal(b.skip, 'overlap');
  let s = a.next;
  for (let i = 0; i < OV_KEEP + 3; i++) s = matchStep(s, { key: `MINT_x${i}`, gid: 'overclock', row, n: 2, now: 200_000 + i * 100_000, ctx: { win: { c: 'MINT', s: 150_000 + i * 100_000, e: 200_000 + i * 100_000 } } }).next;
  assert.equal(s.ov.length, OV_KEEP, 'a small list');
});

// PAY THE WINNER WHO LEAVES (Dec 22): the row's `lv` = when a player whose seat was gone last wrote his own board
test('A LEAVER: paid once for the time, never costs him the match he went on to, never holds up the table he left', () => {
  const M = 60_000, win = { rank: 1, win: true, c: { p: 1, w: 1 } }, third = { rank: 3, win: false, c: { p: 1 } };
  const step = (s, key, row, now, w) => matchStep(s, { key, gid: 'prism', row, n: 3, now, at: w.e, gap: 45_000, ctx: { win: w } });
  const A = { c: 'MINT', s: 1, e: 10 * M }, B = { c: 'SODA', s: 3 * M, e: 10 * M + 4000 };   // he left MINT after 2 minutes and sat down at SODA
  for (const [what, row] of [['a leaver who lost', third], ['a leaver who won all the same', win]]) {
    const a = step(null, 'A', { ...row, lv: 2 * M }, 10 * M, A);
    assert.deepEqual(a.next.ov, [{ ...A, u: 2 * M }], what); assert.ok(!a.next.last, `${what}: the gap's clock not moved`); assert.ok(a.xp.total > 0);
    const b = step(a.next, 'B', win, 10 * M + 5000, B);
    assert.ok(!b.skip && b.next.g.prism.w === (row.win ? 2 : 1), `${what}: the match he sat in counts, seconds later`);
    // … the other way round: SODA first → MINT is not paid, and nobody waits for it
    const b1 = step(null, 'B', win, 9 * M, { ...B, e: 9 * M });
    assert.equal(step(b1.next, 'A', { ...row, lv: 2 * M }, 10 * M, A).skip, 'overlap', what);
    assert.equal(step(b1.next, 'A', { ...row, lv: 2 * M }, 9 * M + 5000, { ...A, e: 9 * M + 5000 }).skip, 'overlap', `${what}: at once, never a wait`);
    // two devices, two tables at the same time: he was still playing at MINT when SODA ran → SODA is refused, as ever
    assert.equal(step(step(null, 'A', { ...row, lv: 9 * M }, 10 * M, A).next, 'B', win, 12 * M, { ...B, e: 12 * M }).skip, 'overlap', what);
    // a chain of tables, each left after a minute: one is paid — also when the host writes a start after his last board
    assert.equal(step(a.next, 'C', { ...row, lv: 4 * M }, 11 * M, { c: 'LIME', s: 3 * M, e: 11 * M }).skip, 'overlap', what);
    assert.equal(step(a.next, 'C', { ...row, lv: 4 * M }, 11 * M, { c: 'LIME', s: 11 * M, e: 11 * M }).skip, 'overlap', what);
  }
  // THE GAP (45 s): one who left at the END moves its clock like anyone — short matches one after the other are not a way round it
  const a = step(null, 'A', { ...third, lv: 10 * M - 1000 }, 10 * M, A), next = { c: 'LIME', s: 10 * M + 1000, e: 10 * M + 5000 };
  assert.equal(a.next.last, 10 * M);
  assert.equal(step(a.next, 'D', { ...third, lv: next.e }, next.e, next).skip, 'gap', 'not paid, and not a wait (RETRY_SKIPS)');
  assert.equal(step(a.next, 'D', { ...win, lv: next.e }, next.e, next).skip, 'too_soon', 'a win waits, as ever');
  // boards of many matches written at once in ONE room, all left, all finished a minute later: one is paid (a rematch after it is no overlap)
  const q1 = step(null, 'Q1', { ...win, lv: 1000 }, 60_000, { c: 'MINT', s: 900, e: 60_000 });
  assert.equal(step(q1.next, 'Q2', { ...win, lv: 1100 }, 60_100, { c: 'MINT', s: 1050, e: 60_100 }).skip, 'overlap');
  assert.ok(!step(q1.next, 'Q3', { ...win, lv: 70_000 }, 200_000, { c: 'MINT', s: 60_500, e: 200_000 }).skip);
  // he quit MINT, sat down at SODA, won there to the end and left at the podium; MINT was counted in between → his win is his
  const m = step(null, 'A', { ...third, lv: 2 * M }, 6 * M, { ...A, e: 6 * M });
  assert.ok(!step(m.next, 'B', { ...win, lv: 10 * M }, 10 * M + 4000, B).skip, 'the winner who left at the podium');
  // past THE DAILY CEILING: the same rules, 0 XP
  const full = matchStep(null, { key: 'A', gid: 'prism', row: { ...third, lv: 2 * M }, n: 3, now: 10 * M, gap: 45_000, ceiling: 0, ctx: { win: A } });
  assert.deepEqual([full.capped, full.xp.total, full.next.ov, full.next.last], [true, 0, [{ ...A, u: 2 * M }], 0]);
});
test('A LEAVER named BATTLE\'s winner must have been playing: silent longer than an honest host waits = he quit', async () => {
  const { prismQuitWin, PRISM_LEFT_WIN_MS } = await import('../js/core/match-report.js'), { OFFLINE_OUT_MS, END_MS } = await import('../js/games/prism/logic.js');
  assert.ok(PRISM_LEFT_WIN_MS >= OFFLINE_OUT_MS + END_MS + 20_000, 'the 30 s, the end show, a new host');
  const g = mode => ({ settings: { mode } }), w = { win: true };
  assert.deepEqual([prismQuitWin(g('battle'), w, 290_000), prismQuitWin(g('survival'), w, 290_000), prismQuitWin(g('battle'), w, 40_000), prismQuitWin(g('battle'), { win: false }, 290_000), prismQuitWin(g('rush'), w, 290_000)], [true, true, false, false, false]);
});

test('ONE PROFILE, ONE SEAT: two seats of one profile in a match keep only the WORSE row', () => {
  const rows = { u1: { rank: 1 }, u2: { rank: 3 }, u3: { rank: 2 } };
  const pids = dedupePids(rows, { u1: 'pA', u2: 'pA', u3: 'pB' });
  assert.deepEqual(pids, { u2: 'pA', u3: 'pB' });
});

test('ONE ACCOUNT, ONE ROOM: HOST, JOIN + a resume ask the seat first; leaving gives it back; the rules hold the seat', () => {
  const room = src('js/room.js');
  assert.ok(/createRoom = moving\(async profile => \{[\s\S]*?claimSeatFor\(null\)[\s\S]*?takeSeat\(code\)[\s\S]*?writePlayer/.test(room), 'HOST: the question, then the seat, then the player node');
  assert.ok(/joinRoom = moving\([\s\S]*?claimSeatFor\(code, \{ net \}\)[\s\S]*?takeSeat\(code\)[\s\S]*?writePlayer/.test(room), 'JOIN: the same order');
  assert.ok(/resumeSaved[\s\S]*?seatConflict\(session\.code\)[\s\S]*?return 'moved'/.test(room), 'a resume never takes a seat another device holds');
  assert.ok(/watchSeat\(code/.test(room) && /freeSeat\(code\)/.test(room), 'watched while in the room; freed on the way out');
  const rules = JSON.parse(src('database.rules.json')).rules;
  assert.ok(rules.seats && rules.seats.$pid['.write'].includes("root.child('uids/' + auth.uid).val() === $pid"), 'seats/{pid}: the profile’s own devices');
  assert.ok(rules.rooms.$code.players.$uid.pid['.validate'].includes("seats/"), 'a player node with the pid needs the seat');
});

test('THE NEW GAME START: the FULL start (~5 s — the sign ignites, holds, the walk-in, the fade) and the QUICK one (a same-game rematch, ~3 s) — read from the match id on every phone', async () => {
  const { START, startKind, startShow, newMatchId } = await import('../js/core/room-show.js');
  assert.equal(startKind('qab12c'), 'quick'); assert.equal(startKind('ab12cd'), 'full'); assert.equal(startKind(null), 'full');
  let r = 0; const seq = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 400; i++) { const f = newMatchId(false, seq), q = newMatchId(true, seq); assert.ok(/^[a-z0-9]{6}$/.test(f) && f[0] !== 'q', f); assert.ok(/^q[a-z0-9]{5}$/.test(q), q); }
  const F = START.full, Q = START.quick;
  assert.ok(F.sign < F.walkAt && F.walkAt < F.fadeAt && F.fadeAt < F.len, 'the sign lights, THEN the walk-in under it, THEN the fade');
  assert.ok(F.fadeAt - F.sign >= 3000, 'the lit sign HOLDS long enough to read (≥ 3 s before the fade)');
  assert.ok(Q.sign === 0 && Q.walkAt < Q.fadeAt && Q.fadeAt < Q.len, 'the quick start: the sign lit at once, the walk-in, the fade');
  const meta = m => ({ status: 'playing', go: { at: 1000, m, g: 'overclock' } });
  assert.equal(startShow(meta('abc123'), { matchId: 'abc123' }, 1000 + 4999).on, true);
  assert.equal(startShow(meta('qbc123'), { matchId: 'qbc123' }, 1000 + 3000).on, false, 'the quick start is over at 3 s');
  // the old rules' fallback (game.go): the same kind from the same id
  assert.equal(startShow({ status: 'playing' }, { matchId: 'qbc123', go: 1000, id: 'overclock' }, 2000).kind, 'quick');
  const host = src('js/host.js');
  assert.ok(/newMatchId\(quick\)/.test(host) && /\{ quick: true, inPlace: inPlace && /.test(host), 'host.js: a REMATCH starts quick (in place from the end screen — CITY G), every other start full');
  // CITY G — REMATCH IN PLACE: the 'r' id never shows a start (no city, no room, no walk) — the end screen gives way to the game itself
  assert.equal(startKind(newMatchId('inplace')), 'inplace');
  assert.equal(newMatchId('inplace')[0], 'r');
  for (let i = 0; i < 300; i++) assert.ok(!/^[qsr]/.test(newMatchId(false)), 'a full start\'s id never leads with q / s / r');
  assert.deepEqual(startShow({ status: 'playing', go: { at: 1000, m: 'rbc123', g: 'prism' } }, { matchId: 'rbc123', id: 'prism' }, 1100), { on: false, done: false, inplace: true });
  assert.equal(startShow({ status: 'playing', go: { at: 1000, m: 'qbc123', g: 'prism' } }, { matchId: 'qbc123', id: 'prism' }, 1100).on, true, 'the ring\'s quick start keeps its walk-in');
  const city = src('js/screens/room-city.js'), css = src('css/title.css');
  assert.ok(!/rc-pushing|getBoundingClientRect\(\); el\.style\.transformOrigin/.test(city) && !/rc-pushb|@keyframes rc-push/.test(css), 'no camera push any more');
  assert.ok(/tint: T\.NEON_PINK/.test(city) && /@keyframes rc-tube-on/.test(css), 'the game’s sign in the NEON pink, tube by tube');
});
