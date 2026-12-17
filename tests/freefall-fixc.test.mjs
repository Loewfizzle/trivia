// FREEFALL — THE FIX PASS, PART C (Nov 27 — docs/games/passes/freefall-fixc.md): THE SCORING. S3 THE HOLD (a too-perfect row) · S2 THE
// COPYCAT (a match's twin landings) · S4 a match's END-BURST · S5 a hold's longest · N7 THE RULE-SET LEAF. Pure (the server's half included:
// api/_lib/freefall.js imports no package). The wider sims are in the pass log (200 seeds a bot · 1,680 room pairs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRun, turn, stepTo, isOver, resultOf, logOf, floorNow } from '../js/games/freefall/engine.js';
import { MAX_SPIN, SLICES, MODES, RULES_DEFAULT } from '../js/games/freefall/tuning.js';
import { sliceStart, wrap, angDiff } from '../js/games/freefall/tower-gen.js';
import { BOT_IDS, makeBot, playBot } from '../js/games/freefall/bot.js';
import { botRun } from '../js/games/freefall/matchsim.js';
import { matchStart, matchRules } from '../js/games/freefall/match.js';
import { gameStandings } from '../js/games/freefall/logic.js';
import { judgeMatch, judgeNode, clockProblem, finalCount, packRange, START_LEAD_MS, HOLD_MAX_MS, END_BURST_MS, RESUME_LEAD_MS } from '../js/games/freefall/proof.js';
import { ffTooPerfect, FF_HOLD, extractMatch } from '../js/core/match-report.js';
import { freefallMatch, copyScore, isCopy, COPY, prefixFloor } from '../api/_lib/freefall.js';

const MS = 1000 / 60, CODE = 'TEST', G0 = 1_800_000_000_000;
/** THE PERFECT SCRIPT (the review's p1): reads the tower, spins toward the nearest gap at `spin` a tick */
function perfectRun(seed, mode, { spin = MAX_SPIN, maxFloor = Infinity, rules = 'classic' } = {}) {
  const run = createRun({ seed, mode, rules }), cap = run.R.modes[mode].capTicks;
  for (let T = 0; !isOver(run) && T < cap && run.floor < maxFloor; T++) {
    const fl = floorNow(run);
    let best = null;
    for (let s = 0; s < SLICES; s++) { if (!((fl.gap >> s) & 1)) continue; const a = wrap(-Math.floor((sliceStart(s) + sliceStart(s + 1)) / 2) - fl.twist), d = angDiff(a, run.a); if (best === null || Math.abs(d) < Math.abs(best)) best = d; }
    if (best) turn(run, T, Math.max(-spin, Math.min(spin, best)));
    stepTo(run, T);
  }
  if (!isOver(run)) stepTo(run, cap);
  return run;
}
// (FREEFALL ENDLESS: the bots play the deep row — what new matches play — and their nodes name it, as the phone's do)
const nodeOfBot = (B, S, lagMs = 0, go = S.g0) => ({ go, rs: S.rs, c: Object.fromEntries(B.chunks.map((k, i) => [i, { s: k.s, at: Math.round(S.playAt + k.at * MS) + lagMs }])), e: B.end.e });

test('S3 THE HOLD: no sim bot is ever held (4 bots × solo + match × 30 seeds); the scripts always are', () => {
  assert.deepEqual(FF_HOLD, { bestRun: 40, from: 100, rate: 0.3, slam: 5 });   // (MAGMA A: + the slam's floors — the lines count the player's OWN floors)
  // (FREEFALL ENDLESS: both rows, every mode — the deep row's match + daily fall past floor 200 now: the line still holds no honest run there)
  for (const rules of ['classic', 'deep', 'magma', 'magma2']) for (const mode of ['solo', 'match', 'daily']) for (const id of BOT_IDS) for (let i = 0; i < 30; i++) {
    const run = createRun({ seed: `fxh-${mode}-${id}-${i}`, mode, rules });
    playBot(run, makeBot(id, `b${i}`));
    const r = resultOf(run), row = { f: r.floor, b: r.bounces, br: r.bestRun, od: r.ods, sb: r.slamBounces };
    assert.equal(ffTooPerfect(row), false, `${mode} ${id} #${i}: floor ${r.floor} · ${r.bounces} bounces · best run ${r.bestRun} — never held`);
  }
  // (the scripts on magma: tests/freefall-magma.test.mjs — THE HOLD on honest OVERDRIVE runs)
  for (const rules of ['classic', 'deep']) for (const mode of ['solo', 'match']) for (const [spin, why] of [[MAX_SPIN, 'MAX SPIN'], [68, 'a human\'s spin'], [40, 'a slow spin']]) for (let i = 0; i < 6; i++) {
    const r = resultOf(perfectRun(`fxs-${i}`, mode, { spin, maxFloor: 400, rules }));
    if (r.floor < 60) continue;   // (a slow script that died early earns nothing worth holding)
    assert.equal(ffTooPerfect({ f: r.floor, b: r.bounces, br: r.bestRun }), true, `the script at ${why}: floor ${r.floor} · ${r.bounces} bounces · best run ${r.bestRun} — HELD`);
  }
  // held = no board row, no average, no cards — named for /admin; the XP is the step's (not here)
  const game = { id: 'freefall', matchId: 'm1', phase: 'final', mode: 'solo', sv: 1, participants: { u1: true }, settings: {}, results: { u1: { f: 401, t: 7000, w: 'dark', e: 7100, b: 1, br: 401, ft: 'reachedHarbor terminal reachedBottom' } } };
  const ex = extractMatch(game);
  assert.equal(ex.rows.u1.rec && ex.rows.u1.rec.freefall, undefined); assert.equal(ex.rows.u1.f, undefined); assert.equal(ex.rows.u1.av, undefined);
  assert.ok(ex.rejected.some(r => r.uid === 'u1' && r.v === 'held' && r.f === 401 && r.br === 401), JSON.stringify(ex.rejected));
});

test('S2 THE COPYCAT: the review\'s probes — a copy 400 ms behind, a copy 1.5 s behind (+ the copy + ONE landing: the pass log) — are refused as `copy` (still PLAYED); honest rooms never', () => {
  for (let m = 0; m < 6; m++) {
    const matchId = `cp${m}`, S = matchStart(CODE, matchId, { A: { go: G0, rs: RULES_DEFAULT } });
    const A = botRun(S.seed, 1, { bot: 'great' }), nodeA = nodeOfBot(A, S);
    const copy = { go: G0 + 30, rs: RULES_DEFAULT, c: Object.fromEntries(Object.entries(nodeA.c).map(([i, k]) => [i, { s: k.s, at: k.at + 400 }])) };
    const M = freefallMatch({ code: CODE, matchId, uids: ['A', 'B'], nodes: { A: nodeA, B: copy } });
    assert.equal(M.game.results.B.bad, 'copy', `room ${m}: the copy is refused`); assert.ok(!M.game.results.A.bad);
    assert.ok(M.played.includes('B'), '… it still PLAYED (prefixFloor)'); assert.equal(gameStandings(M.game)[0].uid, 'A');
    // a copy of A's moves 1.5 s behind on its own clock: the same landings — refused
    const late = { go: G0 + 30, rs: RULES_DEFAULT, c: Object.fromEntries(Object.entries(nodeA.c).map(([i, k]) => [i, { s: k.s, at: k.at + 1500 }])) };
    assert.equal(freefallMatch({ code: CODE, matchId, uids: ['A', 'B'], nodes: { A: nodeA, B: late } }).game.results.B.bad, 'copy');
  }
  // honest rooms (8 bots, the same tower): no pair is a copy — the pass's sims ran 60 rooms / 1,680 pairs (most alike: 17 in a row, 73 %)
  for (let m = 0; m < 6; m++) {
    const matchId = `hn${m}`, S = matchStart(CODE, matchId, { b0: { go: G0, rs: RULES_DEFAULT } }), nodes = {}, uids = [];
    for (let k = 0; k < 8; k++) { const B = botRun(S.seed, k, { bot: ['great', 'great', 'good', 'human', 'great', 'good', 'human', 'sloppy'][k] }); nodes[B.uid] = nodeOfBot(B, S, 0, G0 + k); uids.push(B.uid); }
    const M = freefallMatch({ code: CODE, matchId, uids, nodes });
    for (const u of uids) assert.notEqual(M.game.results[u].bad, 'copy', `room ${m}: ${u} is never called a copy`);
  }
  assert.deepEqual(COPY, { run: 30, tol: 24, min: 60, share: 0.9 });
  // the score itself: a ±1-unit jitter changes nothing; a different landing breaks the row
  const L = Array.from({ length: 40 }, (_, i) => [i, i * 30, (i * 97) % 4096]);
  assert.equal(isCopy(copyScore(L, L.map(([f, t, a]) => [f, t, (a + 1) % 4096]))), true);
  assert.equal(isCopy(copyScore(L, L.map(([f, t, a], i) => [f, t, i % 20 === 19 ? (a + 900) % 4096 : a]))), false, 'a landing far off every 20: no row of 30, and the shorter is under 60');
  assert.equal(typeof prefixFloor, 'function');
});

test('S4 A MATCH\'s END-BURST: a run that ends inside a burst counts it only after ≤ 20 s of silence; a solo keeps the old rule', () => {
  assert.equal(END_BURST_MS, 20000);
  const S = matchStart(CODE, 'eb1', { A: { go: G0, rs: RULES_DEFAULT } });
  const B = botRun(S.seed, 2, { bot: 'great' }), honest = nodeOfBot(B, S);
  const whole = judgeMatch({ seed: S.seed, node: honest, playAt: S.playAt });
  assert.ok(whole.ok && !whole.cut, whole.why);
  // the last 10 s of play arrive together, `silence` ms after the chunk before them
  const keys = Object.keys(honest.c).map(Number), endAt = honest.c[keys[keys.length - 1]].at, from = endAt - 10000;
  const burst = gap => { const c = {}; let first = null; for (const k of keys) { const v = honest.c[k]; if (v.at < from) c[k] = v; else { if (first === null) first = k; c[k] = { s: v.s, at: honest.c[first - 1].at + gap }; } } return { ...honest, c }; };
  const short = judgeMatch({ seed: S.seed, node: burst(14000), playAt: S.playAt });
  assert.ok(short.ok && short.floor === whole.floor, `a 14 s silence, then the burst: taken whole (${short.floor} of ${whole.floor}, ${JSON.stringify(short.cut)})`);
  const long = judgeMatch({ seed: S.seed, node: burst(40000), playAt: S.playAt });
  assert.ok(long.ok && long.cut && long.cut.why === 'behind' && long.floor < whole.floor, `a 40 s silence: CUT where it began (${long.floor} of ${whole.floor})`);
  // a SOLO never cuts a burst at its end (endBurst 0 — the old rule)
  const lastTimes = [{ at: G0 + START_LEAD_MS + 100, n: 1, t0: 1, t1: 1, s0: 0, s1: 0, hn: 0 }, { at: G0 + START_LEAD_MS + 60000, n: 1, t0: 600, t1: 600, s0: 0, s1: 0, hn: 0 }];
  assert.equal(clockProblem(G0, lastTimes), null); assert.equal(clockProblem(G0, lastTimes, [], [], END_BURST_MS).why, 'behind');
});

test('S5 A HOLD\'s LONGEST: a way back stamped more than 10 min after the hold = the run is CUT at that hold', () => {
  assert.equal(HOLD_MAX_MS, 600000);
  // (the judge's own path: judgeNode with a hold in the log is the proof tests' business — here the clock rule alone)
  const go = G0, holdTicks = [600], paused = go + START_LEAD_MS + 600 * MS, at = paused + 500;
  const times = [{ at, n: 1, t0: 600, t1: 600, s0: 0, s1: 0, hn: 1 }, { at: paused + 11 * 60000 + RESUME_LEAD_MS + 1000, n: 2, t0: 610, t1: 620, s0: 1, s1: 1, hn: 0 }];
  const ok = clockProblem(go, [times[0], { ...times[1], at: paused + 9 * 60000 + RESUME_LEAD_MS + 1000 }], holdTicks, [paused + 9 * 60000]);
  assert.equal(ok, null, 'a 9-minute hold: its way back has a clock');
  const cut = clockProblem(go, times, holdTicks, [paused + 11 * 60000]);
  assert.deepEqual(cut && [cut.why, cut.tick], ['hold', 600], 'an 11-minute hold: no way back — cut at the hold');
});

test('N7 THE RULE-SET LEAF: a node\'s `rs` (none = classic); unknown → refused; a match refuses a node naming another set; the rules file holds the leaf', () => {
  const S = matchStart(CODE, 'rs1', { A: { go: G0 } });
  const B = botRun(S.seed, 1, { bot: 'good' }), node = nodeOfBot(B, S);
  // (FREEFALL ENDLESS: a MATCH's first GO that names no set YET = the default (MAGMA A: 'magma' — its `rs` lands right behind its GO: the start never races it);
  //  a lone NODE without `rs` is still judged as classic — an old phone's run)
  assert.equal(matchRules({ A: { go: G0 } }), 'magma2'); assert.equal(matchRules({ A: { go: G0, rs: 'zz' } }), 'magma2', 'a set nobody knows is never the match’s');
  // (SIDEWAYS P5 — the inbox: a match's set from the ALLOW-LIST only — a first GO naming the old 'classic' can never make it the match's set)
  assert.equal(matchRules({ A: { go: G0, rs: 'classic' } }), 'magma2', 'an old set named by the first GO is never the match’s (the ALLOW-LIST)');
  assert.equal(matchRules({ A: { go: G0, rs: 'deep' } }), 'magma2', 'MAGMA A: past the switch an old phone\'s deep is never the match\'s');
  assert.equal(matchRules({ A: { go: G0, rs: 'magma' } }), 'magma2', 'MAGMA B: past its switch an old phone\'s magma is never the match\'s');
  assert.equal(S.rs, 'magma2');
  assert.ok(judgeMatch({ seed: S.seed, node, playAt: S.playAt, rules: 'magma2' }).ok);
  assert.deepEqual(judgeMatch({ seed: S.seed, node: { ...node, rs: undefined }, playAt: S.playAt, rules: 'magma2' }), { ok: false, why: 'rules' }, 'a node naming none = classic: not this match');
  assert.deepEqual(judgeMatch({ seed: S.seed, node: { ...node, rs: 'turbo' }, playAt: S.playAt, rules: 'magma' }), { ok: false, why: 'rules' });
  assert.deepEqual(judgeMatch({ seed: S.seed, node: { ...node, rs: 'deep' }, playAt: S.playAt, rules: 'magma' }), { ok: false, why: 'rules' }, 'MAGMA A: an old phone\'s deep node in a magma match');
  assert.equal(judgeNode({ seed: 's', mode: 'solo', node: { go: G0, rs: 'zz', c: {} } }).why, 'rules', 'a set the table does not hold');
  const rules = readFileSync('database.rules.json', 'utf8');
  assert.match(rules, /"ff": \{[\s\S]*"rs": \{\s*"\.write": "auth != null && auth\.uid === \$uid && newData\.exists\(\) && !data\.exists\(\) && root\.child\('rooms\/' \+ \$code \+ '\/ff\/'/);
  const view = readFileSync('js/games/freefall/view.js', 'utf8');
  assert.match(view, /dbSet\(dbRef\(path\), RULES_DEFAULT\)/);
});

test('GROUP 3 — THE TEST PAGE: the bot match (botmatch.js — lazy, page only; rivals ≤ MATCH_MAX − 1), &room=1 the old room, ☰ HOW TO PLAY through the one opener, SHARE on a click (lab.js: DELETED at THE GO-LIVE)', async () => {
  const { RIVALS_MAX, COUNT_MS } = await import('../js/games/freefall/botmatch.js');
  const { MATCH_MAX } = await import('../js/games/freefall/match.js');
  assert.equal(RIVALS_MAX, MATCH_MAX - 1); assert.equal(COUNT_MS, 3600);
  const play = readFileSync('js/games/freefall/play.js', 'utf8'), stage = readFileSync('js/games/freefall/stage.js', 'utf8');
  assert.match(play, /const BOT_MATCH = MODE === 'match' && !Q\.has\('room'\) && \(OPTS\.rivals > 0 \|\| Q\.get\('spectate'\) === '1'\);/);
  assert.match(play, /lazyImport\(import\('\.\/botmatch\.js'\), '\.\/botmatch\.js'(?:, import\.meta\.url)?\)/);
  assert.doesNotMatch(readFileSync('js/games/freefall/index.js', 'utf8') + readFileSync('js/games/freefall/view.js', 'utf8'), /botmatch/, 'never in the cartridge');
  assert.match(stage, /lazyImport\(import\('\.\.\/\.\.\/ui\/help-open\.js'\), '\.\.\/\.\.\/ui\/help-open\.js'(?:, import\.meta\.url)?\)\.then\(m => m\.openHelp\('freefall', \{ only: true \}\)\)/);
  assert.ok(!existsSync('js/games/freefall/lab.js'), 'THE GO-LIVE: /freefall-lab is gone (its listeners with it)');
  assert.match(readFileSync('js/ui/help.js', 'utf8'), /'Multiplayer never pauses\.'/, 'N5 (FIX D: the owner\'s words)');
});

test('GROUP 4 — THE FINISH CARD: bigger coloured bursts (gold + cyan by night, gold + teal by day) where the words are not, a dark vignette by day — fixed shapes, only on THE BOTTOM\'s gold card', () => {
  return import('../js/games/freefall/card.js').then(({ BURSTS }) => {
    assert.deepEqual(BURSTS.night, ['#ffc83c', '#00f0ff', '#ffc83c']); assert.deepEqual(BURSTS.day, ['#ffc83c', '#14d6cf', '#ffc83c']);
    // (in px of THE HERO FRAME, 984 × 792: inside its top (the review: the top-right one was clipped), above the foot's words, off the tab)
    for (const [fx, fy, fr] of BURSTS.at) { const W = 984, H = 792, R = fr * W; assert.ok(fy * H - R >= 0 && fy * H + R <= H - 210 && !(fx < 0.55 && fy < 0.3), `a burst at ${fx}, ${fy} (r ${R.toFixed(0)} px) keeps clear of the frame's top, the cause's tab + the floors`); }
    assert.equal(BURSTS.ring, 0.12, 'the gold ring round the ball');
    const src = readFileSync('js/games/freefall/card.js', 'utf8');
    assert.match(src, /if \(gold\) celebrate\(c, box, shot\);/); assert.doesNotMatch(src.slice(src.indexOf('function celebrate'), src.indexOf('/** the middle')), /Math\.random/);
  });
});

test('GROUP 5 — N1 the call\'s picks (on-time GO, not lost; no sheet past the window) · N2 no SHARE on a misleading podium · N10 a refresh keeps the call line, the OUT card shown once, "waited"', async () => {
  const v = readFileSync('js/games/freefall/view.js', 'utf8');
  assert.ok(v.includes('cands = live.filter(x => !x.lost && onTime(runs && runs[x.uid], g0)).map(x => x.uid)') && v.includes('cands.length && inWindow'), 'N1');
  const { shareOk } = await import('../js/games/freefall/index.js').catch(() => ({ shareOk: null }));
  if (shareOk) {
    assert.equal(shareOk({ results: { a: { f: 9 } } }, 'a'), true);
    assert.equal(shareOk({ unproven: 1, results: { a: { f: 9 } } }, 'a'), false); assert.equal(shareOk({ results: { a: { f: 0, bad: 'late go' } } }, 'a'), false);
  }
  assert.match(readFileSync('js/ui/final.js', 'utf8'), /typeof mod\.shareOk !== 'function' \|\| mod\.shareOk\(g, me\) !== false/, 'N2: the shared podium asks');
  assert.ok(v.includes("if (node && node.e) { wroteE = true; callDone = true; outShown = true; }") && v.includes('callLine = `YOUR CALL · ${nameOf(node.k.w)}`') && v.includes('if (waiting) lwKeep(true);'), 'N10');
});

test('S2 — WHO CAME LATER is judged PER SHARED LANDING (the review: a mean over chunks can be gamed): an honest leader whose last chunks came in a 5 s burst is never the one refused', async () => {
  const { laterOf } = await import('../api/_lib/freefall.js');
  const S = matchStart(CODE, 'lt1', { A: { go: G0, rs: RULES_DEFAULT } });
  const A = botRun(S.seed, 1, { bot: 'great' }), nodeA = nodeOfBot(A, S), keys = Object.keys(nodeA.c).map(Number), cut = keys.length - 20;
  for (const k of keys) if (k >= cut) nodeA.c[k] = { ...nodeA.c[k], at: nodeA.c[k].at + 5000 };   // (A's own dropped signal at the end)
  const copy = { go: G0 + 30, rs: RULES_DEFAULT, c: Object.fromEntries(keys.map(k => [k, { s: nodeA.c[k].s, at: nodeA.c[k].at + 400 }])) };
  const M = freefallMatch({ code: CODE, matchId: 'lt1', uids: ['A', 'B'], nodes: { A: nodeA, B: copy } });
  assert.equal(M.game.results.B.bad, 'copy'); assert.ok(!M.game.results.A.bad, JSON.stringify(M.game.results.A));
  assert.equal(typeof laterOf, 'function');
  assert.doesNotMatch(readFileSync('api/_lib/freefall.js', 'utf8'), /function lagOf/, 'the chunk-average rule is gone');
});

test('S4 — an honest LOCK in a match: the tail played BEFORE the silence (sent when the phone wakes, 40 s later) is never cut; moves played during the silence are', () => {
  const at0 = G0 + START_LEAD_MS;
  const before = [{ at: at0 + 100, n: 1, t0: 1, t1: 1, s0: 0, s1: 0, hn: 0 }, { at: at0 + 10000, n: 1, t0: 595, t1: 600, s0: 0, s1: 0, hn: 0 }];
  // the tail: moves at ticks 610 – 640 (played ~0.5 s after the last chunk landed), arriving 40 s later — the run ended in the dark meanwhile
  const tail = [...before, { at: at0 + 50000, n: 2, t0: 610, t1: 640, s0: 0, s1: 0, hn: 0 }];
  assert.equal(clockProblem(G0, tail, [], [], END_BURST_MS), null, 'the pre-lock tail is taken');
  // slow motion: moves at ticks 610 … 3000 (40 s of play) arriving in the burst → cut where play passed the silence's start + 8 s
  const slow = [...before, { at: at0 + 50000, n: 2, t0: 610, t1: 640, s0: 0, s1: 0, hn: 0 }, { at: at0 + 50050, n: 3, t0: 1500, t1: 3000, s0: 0, s1: 0, hn: 0 }];
  const c = clockProblem(G0, slow, [], [], END_BURST_MS);
  assert.deepEqual(c && [c.why, c.tick, c.events], ['behind', 1500, 4]);
});

test('S3 — a HELD row in a MATCH: no wins-board credit, no verified play (sv) toward THE BOARD\'s listing; the honest rival is untouched', () => {
  const game = { id: 'freefall', matchId: 'm2', phase: 'final', mode: 'match', sv: 1, participants: { u1: true, u2: true }, settings: {}, results: { u1: { f: 200, t: 6000, w: 'made', e: 6000, b: 0, br: 200 }, u2: { f: 150, t: 7000, w: 'red', e: 7050, b: 110, br: 9 } } };
  const ex = extractMatch(game);
  assert.equal(ex.rows.u1.win, false); assert.equal(ex.rows.u1.c.w, undefined); assert.equal(ex.rows.u1.sv, undefined); assert.equal(ex.rows.u1.held, undefined);
  assert.ok(ex.rejected.some(r => r.uid === 'u1' && r.v === 'held'));
  assert.equal(ex.rows.u2.rec['freefall-solo'], 150, 'the honest rival keeps the row');
});
