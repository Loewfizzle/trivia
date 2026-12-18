// HIGH RISE — THE ANTI-CHEAT PASS (Nov 29 — docs/highrise.md "THE HOLD" + "THE COPYCAT"; FREEFALL FIX C's S2–S4, JAYWALK's port): THE HOLD on the FULL
// sim sweep (every bot of bot.js + matchsim.js, 500 seeds, solo + match + daily: never held; the scripts always) and through the server's judge
// (solo · match · daily) into the report + /admin's HELD LIST + its RELEASE · THE COPYCAT (honest rooms never, a copy always — the LATER node
// refused, still PLAYED) · A MATCH's END-BURST · the daily's words. The sweep's table: node scripts/highrise-hold-sim.mjs 1000 (+ --copy).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../api/_lib/catalog.js';   // (the server-only catalog — the achievements' checks)
import { HONEST, SIM_SIGMAS, SCRIPTS, honestBot, playLog, judged, sweep, copySweep, copyOf } from '../scripts/highrise-hold-sim.mjs';
import { HOLD, HOLD_MIN_FLOORS, dropsOf, holdStats, tooPerfect, holdWhy } from '../js/games/highrise/hold.js';
import { COPY, copyScore, isCopy, laterOf } from '../js/games/highrise/copycat.js';
import { BOTS, gaussBot } from '../js/games/highrise/bot.js';
import { SIM } from '../js/games/highrise/matchsim.js';
import { packFrom, clockProblem, judgeNode, chunkTimes, END_BURST_MS, CLOCK, matchRules } from '../js/games/highrise/proof.js';
import { seedOf, matchStart, towerScore, floorOf } from '../js/games/highrise/logic.js';
import { scoreMatchNode } from '../js/games/highrise/director.js';
import { judgeHeld, legEnd, markToken } from '../js/games/highrise/held.js';
import { judgeRun } from '../js/games/highrise/replay.js';
import { highriseSolo, highriseMatch, holdFields } from '../api/_lib/highrise.js';
import { extractMatch, heldNode } from '../js/core/match-report.js';
import { releaseStep } from '../js/core/progress.js';
import { TICK_HZ } from '../js/games/highrise/tuning.js';
import { RULES_DEFAULT } from '../js/games/highrise/rules.js';
import { hrInputs, statOf, shareLine, fiveLine } from '../js/games/highrise/daily-share.js';
import { ticketState, BEING_CHECKED, COUNTS_FROM_TOMORROW } from '../js/daily/today-logic.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const GO = 1_800_000_000_000, CODE = 'HOLD', ms = t => Math.round(t * 1000 / TICK_HZ);
/** the proof node a phone writes (a chunk a tap, stamped `lag` ms after it; t0 = tick 0's server time) */
function nodeOf(taps, go, t0 = go, lag = 250) { const c = {}; taps.forEach((t, i) => { c[i] = { s: packFrom(taps, i, i + 1), at: t0 + ms(t) + lag }; }); return { go, c }; }
const soloSeed = (m, go) => seedOf(CODE, m, go);

test('THE HOLD — THE FULL SWEEP: no sim bot is EVER held (bot.js\'s four + matchsim.js\'s seven, 500 seeds each, solo · match · daily — the daily ones held + resumed); the scripts ALWAYS are', () => {
  assert.deepEqual([...SIM_SIGMAS], SIM.map(x => x[2]), 'matchsim.js\'s own timing errors'); assert.deepEqual(Object.keys(HONEST).slice(0, 4), Object.keys(BOTS));
  const top = { all: 0, even: 0, streak: 0, loose: 0, zero: 1 };
  let runs = 0;
  for (const id of Object.keys(HONEST)) for (const mode of ['solo', 'match', 'daily']) {
    const o = sweep(s => honestBot(id, s), mode, 500, 'ut');
    runs += 500;
    assert.equal(o.held, 0, `${id} ${mode}: ${JSON.stringify(o.by)}`);
    if (o.j40) top.all = Math.max(top.all, o.all[1]); if (o.e40) top.even = Math.max(top.even, o.even[1]); top.streak = Math.max(top.streak, o.streak); if (o.s80) top.zero = Math.min(top.zero, o.zero[0]);
    if (o.w190 && mode !== 'solo') top.loose = Math.max(top.loose, o.loose[1]);
  }
  assert.equal(runs, 16500);
  assert.ok(top.all < HOLD.exact.share - 0.1 && top.even < HOLD.even.share - 0.05 && top.streak < HOLD.streak - 20 && top.loose < HOLD.window.loose && top.zero > HOLD.spread.zero + 0.02, `the margins: ${JSON.stringify(top)}`);
  for (const id of ['perfect', 'late', 'coin', 'slip', 'window']) for (const mode of ['solo', 'match', 'daily']) assert.equal(sweep(SCRIPTS[id], mode, 150, 'ut').held, 150, `the script "${id}" (${mode}): always held`);
  // (± 1 tick at random round dead-on plays no better than the best honest bot: caught by its missing tail, nearly always — the docs say so)
  for (const mode of ['solo', 'match', 'daily']) assert.ok(sweep(SCRIPTS.jit1, mode, 150, 'ut').held >= 140, `the ± 1 jitter (${mode}): nearly always`);
  assert.deepEqual(JSON.parse(JSON.stringify(HOLD)), { exact: { from: 40, share: 0.85 }, even: { from: 40, share: 0.9 }, streak: 340, window: { streak: 190, floors: 200, loose: 0.085 }, spread: { from: 80, zero: 0.42 } }, 'the lines (scripts/highrise-hold-sim.mjs calibrated them)');
  assert.equal(HOLD_MIN_FLOORS, 40);
  // a perfect script that stops on its own at floor 60 (ABOVE THE CLOUDS) is held too; THE FUSE's drops are no player's
  for (let i = 0; i < 40; i++) { const P = playLog(`stop${i}`, 'solo', SCRIPTS.perfect(), { maxFloor: 60 }); assert.ok(judged(`stop${i}`, 'solo', P).h, 'stopped at floor 60'); }
  assert.deepEqual(dropsOf({ seed: 'idle', mode: 'match', taps: [] }), []); assert.equal(tooPerfect(holdStats([], 0)), null); assert.equal(tooPerfect(null), null);
});

test('THE HOLD reads the return sweep too: a drop on the way back (k > S) is measured from ITS dead-on tick', () => {
  const P = playLog('back', 'solo', r => Math.round(r.s0 + (3 * r.S) / 2), { maxFloor: 80 }), d = dropsOf({ seed: 'back', mode: 'solo', taps: P.taps });
  assert.equal(P.floor, 80); assert.ok(d.every(x => Math.abs(x.e) <= 1)); assert.ok(tooPerfect(holdStats(d, P.maxStreak)), 'a script on the return sweep is held');
});

test('THE HOLD through the judge: a SOLO script run → `hh` on the server\'s row → HELD in the report (XP paid: a played row; no board row, no AVERAGE, no cards, no sv) + the /admin row + RELEASE once; an honest run\'s row is EXACTLY the row it was', () => {
  const uid = 'u1', m = 'm1', go = GO, seed = soloSeed(m, go), P = playLog(seed, 'solo', SCRIPTS.perfect(), { maxFloor: 230 });
  const J = highriseSolo({ code: CODE, matchId: m, uid, node: nodeOf(P.taps, go) });
  assert.ok(J.v.ok, J.v.why);
  const r = J.game.results[uid];
  assert.equal(r.hh, 1); assert.equal(r.hy, 'exact'); assert.ok(r.f >= 230);
  const ex = extractMatch(J.game), row = ex.rows[uid];
  assert.deepEqual(row.rec, {}, 'no best'); assert.equal(row.f, undefined, 'no cards'); assert.equal(row.av, undefined, 'no average'); assert.equal(row.sv, undefined, 'no verified play'); assert.ok(row.c.p === 1 && !row.empty, 'a PLAYED row: the XP + the streak are paid');
  const hr = ex.rejected.find(x => x.v === 'held');
  assert.deepEqual([hr.uid, hr.board, hr.g, hr.f, hr.p, hr.k, hr.so, hr.ff], [uid, 'highrise-solo', 'highrise', r.f, r.p, r.t, 1, 'clouds top']);
  const node = heldNode({ key: `${CODE}_${m}`, pid: 'p1', name: 'MIA', r: hr, gid: 'highrise', at: go, now: go + 9000 });
  assert.deepEqual([node.g, node.bd, node.f, node.bv, node.p, node.dy], ['highrise', 'highrise-solo', r.f, towerScore(r.f, r.p, r.t), r.p, undefined]);
  assert.match(node.why, /^\d+ OF \d+ DROPS ON THE SAME TICK \(THE LINE: 85 % FROM 40\)$/);
  // RELEASE = as if it had counted: YOUR BEST (the tower's sort number), this week's, THE AVERAGE (the FLOORS), the cards' flags, a counted play; never twice
  const h = { id: 'x1', b: node.bd, v: node.bv || node.f, a: node.f, solo: !!node.so, ft: node.ff, gid: node.g, at: GO };
  const rel = releaseStep({ xp: 100 }, h, GO + 10_000);
  assert.equal(rel.next.b['highrise-solo'].a, towerScore(r.f, r.p, r.t)); assert.equal(floorOf(rel.next.b['highrise-solo'].w), r.f); assert.equal(rel.next.xp, 100, 'never XP');
  const day = Object.values(rel.next.av['highrise-solo'])[0]; assert.ok(JSON.stringify(rel.next.av['highrise-solo']).includes(String(r.f)) && !JSON.stringify(rel.next.av['highrise-solo']).includes(String(node.bv)), `THE AVERAGE takes the floors (${JSON.stringify(day)})`);
  assert.equal(rel.next.pa.gf['highrise-clouds'], 1); assert.equal(rel.next.pa.gf['highrise-top'], 1); assert.ok(rel.items.includes('card-abovetheclouds') && rel.items.includes('card-topoftheworld'), JSON.stringify(rel.items));
  assert.equal(releaseStep(rel.next, h, GO + 20_000).skip, 'released');
  const FF = releaseStep({ xp: 1 }, { id: 'f', b: 'freefall-solo', v: 120, a: 120, solo: true, gid: 'freefall', at: GO }, GO); assert.equal(FF.next.b['freefall-solo'].a, 120, 'FREEFALL\'s + JAYWALK\'s releases unchanged');
  assert.match(read('api/_lib/held.js'), /v: h\.bv \|\| h\.f, a: h\.f, solo: !!h\.so/);
  // an honest run (every skill, the near-perfect one too): the same row as ever — no new field — and it counts
  for (const id of ['good', 'nearPerfect', 'sim9']) {
    const Q = playLog(seed, 'solo', honestBot(id, 'honest')), node2 = nodeOf(Q.taps, go), H = highriseSolo({ code: CODE, matchId: m, uid, node: node2 }), x = extractMatch(H.game);
    assert.deepEqual(Object.keys(H.game.results[uid]).filter(k => k !== 'ft').sort(), ['e', 'f', 'p', 's', 't', 'w'], `${id}: no new field`);
    assert.equal(x.rows[uid].rec['highrise-solo'], towerScore(Q.floor, H.game.results[uid].p, H.game.results[uid].t)); assert.equal(x.rows[uid].sv, 1); assert.deepEqual(x.rows[uid].av, { 'highrise-solo': Q.floor }); assert.deepEqual(x.rejected, []);
  }
  // other games' held rows are unchanged
  const ff = heldNode({ key: 'K', pid: 'p', name: 'X', r: { f: 120, b: 3, br: 50, ff: 'harbor', so: 1 }, gid: 'freefall', at: GO, now: GO });
  assert.deepEqual([ff.g, ff.bd, ff.bv, ff.b, ff.br], ['freefall', undefined, undefined, 3, 50]);
  const a = read('js/admin/admin.js'); assert.match(a, /HIGH RISE \$\{x\.f\} FL/); assert.match(a, /\$\{x\.p\} perfects · best streak \$\{x\.ms\}/);
  for (const hy of ['exact', 'even', 'streak', 'window', 'spread']) assert.match(holdWhy({ hy, hn: 90, hm: 100 }), /THE LINE/);
});

test('A HELD run that placed FIRST in a match: the best non-held run wins it (THE HELD WINNER, Nov 30 — every game\'s) — every row is played + paid; THE HOLD is off for nobody else; `setAntiCheat` is the suites\' alone', () => {
  const gos = { a: GO + 1000, b: GO + 1100, c: GO + 1200 }, S = matchStart(CODE, 'mh', Object.fromEntries(Object.entries(gos).map(([u, g]) => [u, { go: g }])));
  const bots = { a: SCRIPTS.window('s'), b: honestBot('good', 'b'), c: honestBot('casual', 'c') }, nodes = {};
  for (const u of Object.keys(gos)) nodes[u] = nodeOf(playLog(S.seed, 'match', bots[u]).taps, gos[u], S.playAt);
  const J = highriseMatch({ code: CODE, matchId: 'mh', uids: ['a', 'b', 'c'], nodes });
  assert.equal(J.game.results.a.f, 200); assert.equal(J.game.results.a.hh, 1); assert.equal(J.game.results.a.hy, 'window'); assert.ok(!J.game.results.b.hh && !J.game.results.c.hh);
  const ex = extractMatch(J.game);
  assert.equal(ex.rows.a.rank, 1); const two = ['b', 'c'].find(u => ex.rows[u].win); assert.deepEqual([ex.rows.a.win, ex.rows.a.c.w, ex.rows[two].rank, ex.rows[two].c.w], [false, undefined, 1, 1], 'the honest best wins'); assert.deepEqual(ex.hw, { w: [two], h: ['a'] }); assert.ok(J.game.results[two].f >= J.game.results[two === 'b' ? 'c' : 'b'].f); assert.ok(Object.values(ex.rows).every(x => x.c.p === 1) && Object.values(ex.rows).filter(x => x.c.w).length === 1);
  assert.ok(ex.rows.b.rec['highrise-solo'] > 0 && ex.rows.b.sv === 1, 'the honest players count as ever'); assert.deepEqual(J.played.sort(), ['a', 'b', 'c']);
  assert.match(read('api/report.js'), /if \(night\.g === 'highrise' && emulated\(\)\) setHrAntiCheat\(/); assert.match(read('api/_lib/highrise-daily.js'), /if \(emulated\(\)\) setAntiCheat\(/);
});

test('THE COPYCAT: honest rooms of 8 on one tower are never a copy (every skill · the near-perfect clones); a copy — exact, or every tap ± 1 tick — always is, from 60 floors', () => {
  for (const sg of [undefined, [9, 9, 10, 10, 9, 10, 9, 10], [25, 25, 22, 22, 25, 22, 28, 25]]) { const o = copySweep(40, sg, 'utc'); assert.equal(o.flagged, 0, JSON.stringify(o)); assert.ok(o.row < COPY.run - 8 && o.near < COPY.near - 10 && o.shared < COPY.share - 0.05, JSON.stringify(o)); }
  for (const j of [0, 1]) for (const sg of [10, 15, 25]) for (let i = 0; i < 20; i++) { const c = copyOf(`uc${i}`, sg, j, `L${i}`); if (c.C.length >= COPY.min) assert.ok(isCopy(c.s), `± ${j} of σ ${sg}: ${JSON.stringify(c.s)}`); }
  // (a copy of the leader's CUTS a constant 40 ticks behind — the same offsets, other ticks — is one too)
  const A = playLog('shift', 'match', gaussBot({ sigmaMs: 15, seed: 'A' })), dA = dropsOf({ seed: 'shift', mode: 'match', taps: A.taps });
  assert.ok(isCopy(copyScore(dA, dA.map(d => ({ ...d, t: d.t + 40 }))))); assert.ok(!isCopy(copyScore([], [])) && !isCopy(null));
  assert.deepEqual(JSON.parse(JSON.stringify(COPY)), { run: 30, near: 75, min: 60, share: 0.9, tick: 1 });
});

test('THE COPYCAT in highriseMatch: the LATER node is refused `copy` — still PLAYED; the leader + the honest rival untouched; per shared drop (a leader\'s late burst never makes the LEADER the copy); an honest 8-bot match never trips copy or burst; the copy never wins, the leader does', () => {
  const gos = { a: GO + 1000, b: GO + 1100, c: GO + 1200 }, S = matchStart(CODE, 'mc', Object.fromEntries(Object.entries(gos).map(([u, g]) => [u, { go: g }])));
  // (FUN PASS A: the bots play the row the match is judged on — nodes that name none = the match's own: RULES_DEFAULT, THE COMEBACK's)
  const A = playLog(S.seed, 'match', gaussBot({ sigmaMs: 20, seed: 'lead' }), { rules: RULES_DEFAULT }), B = playLog(S.seed, 'match', gaussBot({ sigmaMs: 34, seed: 'riv' }), { rules: RULES_DEFAULT });
  assert.ok(A.floor >= 90 && B.floor < A.floor, `${A.floor} / ${B.floor}`);
  const nodes = { a: nodeOf(A.taps, gos.a, S.playAt), b: nodeOf(B.taps, gos.b, S.playAt), c: nodeOf(A.taps, gos.c, S.playAt, 900) };
  const J = highriseMatch({ code: CODE, matchId: 'mc', uids: ['a', 'b', 'c'], nodes });
  assert.deepEqual(J.game.results.c, { f: 0, t: 0, w: '', e: -1, p: 0, s: 0, bad: 'copy' }); assert.equal(J.game.results.a.f, A.floor); assert.ok(!J.game.results.b.bad);
  assert.ok(J.played.includes('c'), 'still PLAYED: the count + the winner\'s pay never shrink');
  const ex = extractMatch(J.game); assert.equal(ex.rows.a.win, true, 'the leader wins'); assert.equal(ex.rows.c.win, false); assert.deepEqual(ex.rejected.filter(x => x.uid === 'c').map(x => x.v), ['copy']);
  // WHO CAME LATER: the leader's last quarter 5 s late (a lost line's burst) — still not the copy
  const d = dropsOf({ seed: S.seed, mode: 'match', taps: A.taps, rules: RULES_DEFAULT }), TA = chunkTimes(nodes.a.c), TC = chunkTimes(nodes.c.c), n = TA.length;
  assert.equal(laterOf(TA, TC, d, d), 'b'); assert.equal(laterOf(TA.map((x, i) => (i >= n - Math.floor(n / 4) ? { ...x, at: x.at + 5000 } : x)), TC, d, d), 'b');
  assert.equal(laterOf(TC, TA, d, d), 'a');
  // AN HONEST 8-BOT MATCH (three towers, every skill): nothing held, refused or cut — the rows = the host's podium rows
  for (const mid of ['h8a', 'h8b', 'h8c']) {
    const us = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8'], sg = [...SIM_SIGMAS, 10], g8 = Object.fromEntries(us.map((u, i) => [u, GO + 100 * i])), S8 = matchStart(CODE, mid, Object.fromEntries(us.map(u => [u, { go: g8[u] }])));
    const N8 = Object.fromEntries(us.map((u, i) => [u, nodeOf(playLog(S8.seed, 'match', gaussBot({ sigmaMs: sg[i], seed: `${mid}${u}` }), { rules: RULES_DEFAULT }).taps, g8[u], S8.playAt, 150 + 90 * i)]));
    const J8 = highriseMatch({ code: CODE, matchId: mid, uids: us, nodes: N8 }), game = { mode: 'match', seed: S8.seed, playAt: S8.playAt, g0: S8.g0, participants: Object.fromEntries(us.map(u => [u, true])) };
    for (const u of us) { const r = J8.game.results[u], host = scoreMatchNode(game, N8[u], matchRules(N8)); assert.ok(!r.bad && !r.hh && !r.cut, `${mid} ${u}: ${JSON.stringify(r)}`); assert.equal(r.f, host.f); assert.equal(r.p, host.p); assert.equal(r.t, host.t); }
    assert.deepEqual(extractMatch(J8.game).rejected, []); assert.equal(Object.values(extractMatch(J8.game).rows).filter(x => x.win).length, 1);
  }
});

test('A MATCH\'s END-BURST: a run that ENDS inside a dropped-signal burst takes it after ≤ 20 s of silence, is CUT where the silence\'s play began after more (the honest tail before it kept); a solo run + the daily keep the old rule', () => {
  assert.equal(END_BURST_MS, 20000);
  const go = GO, tap = (t, at) => ({ at, n: 1, t0: t, t1: t });
  const times = gap => {
    const out = [];
    for (let t = 60; t <= 600; t += 60) out.push(tap(t, go + ms(t) + 120));
    const back = go + ms(600) + gap * 1000;
    out.push(tap(620, back), tap(650, back + 3));                                  // (the tail: played just before the silence)
    for (let k = 1; k <= 4; k++) out.push(tap(600 + gap * 10 * k, back + 3 + k * 3));   // (played DURING it, still behind the clock)
    return out;
  };
  assert.equal(clockProblem(go, times(14), END_BURST_MS), null, '14 s of silence: the whole burst');
  const c = clockProblem(go, times(40), END_BURST_MS);
  assert.deepEqual([c.why, c.taps, c.tick], ['behind', 13, 1400], 'cut at the first tap PLAYED during the silence (past its start + 8 s)');
  assert.equal(clockProblem(go, times(40)), null, 'solo / the daily: the old rule');
  assert.ok(CLOCK.drop === 75000);
  assert.match(read('js/games/highrise/proof.js'), /clockProblem\(Number\(node\.go\), times, mode === 'match' \? END_BURST_MS : 0\)/); assert.match(read('js/games/highrise/held.js'), /clockProblem\(L\.go, R\.times\)/, 'the daily: the old rule');
  // through the judge: a real match run whose last 25 s arrive in one burst 10 s after a 30 s silence — cut; the same run SOLO is whole; 12 s = whole
  const S = matchStart(CODE, 'mb', { u: { go: GO } }), P = playLog(S.seed, 'match', gaussBot({ sigmaMs: 25, seed: 'burst' })), N = P.taps.length;
  const burst = silence => {
    const last = P.taps[N - 1], from = last - 60 * silence, back = S.playAt + ms(last) + 8600, c2 = {};   // (the line dies `silence` s before the last tap; everything after lands at once, 8.6 s behind)
    P.taps.forEach((t, i) => { c2[i] = { s: packFrom(P.taps, i, i + 1), at: t <= from ? S.playAt + ms(t) + 200 : back + i }; });
    return { go: S.playAt, c: c2 };
  };
  const long = judgeNode({ seed: S.seed, mode: 'match', node: burst(30) }), whole = judgeRun({ seed: S.seed, mode: 'match', taps: P.taps });
  assert.equal(whole.floor, P.floor);
  assert.ok(long.ok && long.cut && long.floor < P.floor && long.floor > 0, `cut: ${JSON.stringify(long)}`);
  const short = judgeNode({ seed: S.seed, mode: 'match', node: burst(9) }); assert.ok(short.ok && !short.cut && short.floor === P.floor, `a short silence: whole (${JSON.stringify(short)})`);
});

test('THE DAILY: a script\'s day is HELD (`hh` on the judge\'s answer, holds or not); an honest HELD RUN (lock + resume) never — and never says COUNTS FROM TOMORROW nor BEING CHECKED', () => {
  const seed = 'hdayseed', review = (v, events) => holdFields(v, () => dropsOf({ seed, mode: 'daily', taps: events }));
  const day = (bot, holdAt) => {
    const P = playLog(seed, 'daily', bot, { holdAt }), rec = { st: GO, l: {}, e: 1 }, nodes = {};
    let go = GO, T = 0, i = 0, local = [];
    // (THE SECURITY PASS: a leg with a next one ends in the phone's HOLD MARK — the hide at the next slab's entry, stamped 250 ms later)
    const close = H => { nodes[i] = nodeOf(local, go); if (H != null) { const k = local.length; nodes[i].c[k] = { s: markToken(H - T), at: go + ms(H - T) + 250 }; } rec.l[i] = { u: 'u', go, z: legEnd(go, T), t: T }; };
    for (const x of P.taps) { if (typeof x === 'number') { local.push(x - T); continue; } close(x.t); go += ms(x.t - T) + 60_000; T = x.t; i++; local = []; }
    close();
    return { P, J: judgeHeld({ seed, record: rec, nodes, review }), plain: judgeHeld({ seed, record: rec, nodes }) };
  };
  const cheat = day(SCRIPTS.perfect(), 0), cheatH = day(SCRIPTS.perfect(), 30);
  assert.deepEqual([cheat.J.hh, cheat.J.hy, cheat.J.f], [1, 'exact', 200]); assert.deepEqual([cheatH.J.hh, cheatH.J.h, cheatH.J.f], [1, 3, 200], 'the holds never hide it');
  for (const id of ['good', 'nearPerfect', 'sim9']) { const H = day(honestBot(id, 'd'), 12); assert.equal(H.J.h, 3, 'held three times'); assert.equal(H.J.f, H.P.floor); assert.deepEqual(H.J, H.plain, `${id}: exactly the answer it was`); }
  // the words: the ticket · the end card · SHARE
  const row = { id: 'highrise', measure: 'floors', holds: 3, hook: 'One shot.' }, lineOf = (id, v) => `${v} FLOORS`, t = { day: 'd20261129', mine: { highrise: 84 }, gated: {}, best: {}, place: {}, stand: {} };
  assert.equal(BEING_CHECKED, 'YOUR SCORE IS BEING CHECKED');
  assert.equal(ticketState({ ...t, gated: { highrise: true }, checked: { highrise: true } }, row, { lineOf }).line.text, BEING_CHECKED); assert.equal(ticketState({ ...t, gated: { highrise: true } }, row, { lineOf }).line.text, COUNTS_FROM_TOMORROW);
  assert.equal(ticketState({ ...t, gated: { jaywalk: true }, checked: { jaywalk: true }, tries: { jaywalk: { left: 0, tries: [{ i: 0, l: 90 }] } }, mine: { jaywalk: 9 } }, { id: 'jaywalk', tries: 3, allDay: true }, { lineOf }).line.text, BEING_CHECKED, 'the shared ticket: JAYWALK\'s + FREEFALL\'s too');
  for (const x of [{}, { prog: { highrise: { f: 4 } } }, { held: { highrise: true } }]) assert.ok(![BEING_CHECKED, COUNTS_FROM_TOMORROW].includes(ticketState({ ...t, ...x }, row, { lineOf }).line.text), 'THE HELD RUN that is not review-held says neither');
  const I = hrInputs({ f: 84, p: 32, w: [], x: [], pf: [], chk: 1 }); assert.equal(statOf(I), BEING_CHECKED); assert.match(shareLine({ f: 84, chk: 1 }), /BEING CHECKED/); assert.equal(fiveLine({ inputs: { f: 84, p: 32, chk: 1 } }).stat, BEING_CHECKED); assert.equal(statOf(hrInputs({ f: 84, p: 32 })), 'ONE SHOT · 32 PERFECTS');
  assert.match(read('js/games/highrise/daily-run.js'), /C\.note\.textContent = r\.held \? BEING_CHECKED :/); assert.match(read('js/games/jaywalk/daily-run.js'), /note\.textContent = r\.held \? 'YOUR SCORE IS BEING CHECKED' :/);
  assert.match(read('js/screens/daily.js'), /gatedLine\(r\.held \? 'YOUR SCORE IS BEING CHECKED' : COUNTS_FROM_TOMORROW\)/);
  for (const f of ['js/games/highrise/daily-run.js', 'js/games/highrise/daily-share.js', 'js/screens/daily.js', 'js/games/jaywalk/daily-run.js']) { assert.match(read(f), /YOUR SCORE IS BEING CHECKED/, f); assert.doesNotMatch(read(f), /import \{[^}]*BEING_CHECKED/, `${f}: THE STALE-MODULE RULE`); }
  const d = read('api/daily.js');
  assert.ok(d.includes('const review = held && countsOn(createdAt, day) && !preReset;') && d.includes('if (review && !cart.tries && typeof cart.heldRow === \'function\'') && d.includes("if (gated[g] === 'held') checked[g] = true;") && d.includes('review ? 2 : 1'));   // (THE RESCORE PASS: x = 2 only when the day would have counted — a same-day profile's held run = 1)
  assert.match(read('api/_lib/highrise-daily.js'), /board: 'highrise-daily', v: 'held'/);
  const n = heldNode({ key: 'dly_highrise_d1_0', pid: 'p', name: 'X', r: { uid: 'p', board: 'highrise-daily', v: 'held', g: 'highrise', f: 200, p: 200, k: 9000, ms: 200, so: 0, hy: 'exact', hn: 200, hm: 200 }, gid: 'highrise', at: GO, now: GO });
  assert.deepEqual([n.bd, n.dy, n.f], ['highrise-daily', 1, 200]); assert.deepEqual(releaseStep({ xp: 5 }, { id: 'd', b: n.bd, v: n.bv, a: n.f, solo: false, ft: '', gid: 'highrise', at: GO }, GO).pbs, [], 'a daily RELEASE writes no board');
});

test('SERVER-SIDE: hold.js + copycat.js are in nobody\'s cartridge graph; the engine, the rules + the replay import nothing of them; the cartridge\'s proof.js did not grow', () => {
  for (const f of ['js/games/preload-graph.js', 'js/games/highrise/index.js', 'js/games/highrise/view.js', 'js/games/highrise/stage.js', 'js/games/highrise/engine.js', 'js/games/highrise/replay.js', 'js/games/highrise/rules.js', 'js/games/highrise/proof.js', 'js/games/highrise/director.js', 'js/games/highrise/held.js', 'js/games/highrise/daily-run.js']) assert.doesNotMatch(read(f), /highrise\/(hold|copycat)\.js|'\.\/(hold|copycat)\.js'/, f);
  assert.ok(Buffer.byteLength(read('js/games/highrise/proof.js')) <= 11800, 'proof.js: ~9,553 bytes before this pass · FUN PASS A + THE NEW ROWS\' majority, its candidates + tie-break + COMEBACK_AT (matchRules — the review\'s fixes): never hold.js / copycat.js');
});
