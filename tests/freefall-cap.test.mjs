// FREEFALL — THE TWO REDS + THE CAP (Dec 16 — the server review's D6; docs/freefall.md "THE CAP"): a NEW run's proof — a room's node
// (rooms/{CODE}/ff/{match}/{uid}: a match or a room's solo run) and a daily try's legs (dly/freefall/…, all of a try's legs together) — holds at
// most CLOCK.chunks chunks of at most CLOCK.chunkMax characters, in the rules AND the judge (proof.js#writeBound — only for a run whose GO is at /
// after CAP_AT: a run stored before THE CAP replays exactly as before). THE MEASURE: the REAL writer (kit/proof-writer.js, wired as FREEFALL
// wires it — a room: view.js, chunks wait in flight; the daily: daily-run.js, `pipe`, a node a leg) driven through THE CEILING (30:00 of play)
// with the WORST honest input — a move EVERY tick at full spin ('+4r' / '-4r': 3 characters, the densest the packed log gets: 180 a second) —
// × frames (60 fps · a 4× phone · a 6× phone with 2 s stalls) × lines (good · jittery · NO SIGNAL 20 s + THE DROPPED SIGNAL's 75 s). Every chunk
// is checked against the rules' CHUNK CLOCK as it lands, and THE CAP; the judge's own ceiling (core/proof.js) on the whole node.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createProofWriter } from '../js/games/kit/proof-writer.js';
import { overChunkCeiling } from '../js/core/proof.js';
import { CLOCK, CHUNKS_PER_SEC, CHUNK_READ_MAX, CAP_AT, writeBound, capped, logFromChunks, judgeSolo } from '../js/games/freefall/proof.js';
import { logOf } from '../js/games/freefall/legs.js';
import { CEILING_TICKS, TICK_HZ, MAX_LOG, ENTRY_CHARS_MAX, MAX_SPIN } from '../js/games/freefall/tuning.js';
import { RULES, clockOf } from './integration/kit/chunk-clock.mjs';

const FF_ROOM = RULES.rooms.$code.ff.$match.$uid.c.$i, FF_DAILY = RULES.dly.freefall.$day.w.$uid.$try.$leg.c.$i;
const ROOM = clockOf(FF_ROOM['.write']), DAILY = clockOf(FF_DAILY['.write']);
const keyOk = rule => { const m = /\$i\.matches\((\/.*?\/)\)/.exec(rule['.validate']); const re = eval(m[1]); return i => re.test(String(i)); };   // (the rules' own key regex)
const lenMax = rule => Number(/newData\.val\(\)\.length <= (\d+)/.exec(rule.s['.validate'])[1]);

// ---- THE SIM: a fake clock, the real writer, a line with its own latency + NO SIGNAL windows (one socket: what was sent lands in order)
async function simulate({ mode, frame, net, playMs, holds = [], split = CLOCK.chunkMax, seed = 1 }) {
  let T = 0, rng = seed >>> 0;
  const rand = () => ((rng = (Math.imul(rng ^ (rng >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0) / 4294967296);
  const allow = mode === 'daily' ? DAILY : ROOM, refusals = [], timers = [], legs = [];
  let lastLand = 0, events = 0, played = 0, held = false, hi = 0, W = null, node = null, go = 0;
  const backAt = t => { for (const [a, d] of net.off || []) if (t >= a && t < a + d) return a + d; return t; };
  const send = apply => new Promise((res, rej) => {
    const land = Math.max(lastLand, backAt(T) + net.lat + (net.jit ? rand() * net.jit : 0));
    lastLand = land; timers.push({ at: land, fn: () => (apply(land) ? res() : rej(new Error('permission_denied'))) });
  });
  function newLeg() {
    const me = { c: {}, go: T }, b0 = events; node = me; go = T; legs.push(me);
    W = createProofWriter({
      count: () => (node === me ? events - b0 : 0), pack: (a, b) => { let s = ''; for (let i = a; i < b; i++) s += (i + b0) % 2 ? '-4r' : '+4r'; return s; },
      entriesOf: () => -1, chunkMax: split, chunks: CLOCK.chunks, flushMs: () => CLOCK.flushMs, pipe: mode === 'daily',
      io: {
        now: () => T, timer: (fn, ms) => timers.push({ at: T + Math.max(0, ms), fn }),
        chunk: (i, s) => send(at => {
          if (me.c[i] || !allow(i, at - me.go)) { refusals.push({ i, age: at - me.go, why: me.c[i] ? 'taken' : 'THE CHUNK CLOCK' }); return false; }
          me.c[i] = { s, at }; return true;
        }),
        end: () => send(() => true), read: () => Promise.resolve(me.c),
      },
    });
  }
  newLeg();
  let nextFrame = 0, hk = 0;
  for (let guard = 0; guard < 5e6; guard++) {
    timers.sort((a, b) => a.at - b.at);
    const tNext = Math.min(nextFrame, timers.length ? timers[0].at : Infinity);
    if (tNext === Infinity) break;
    T = tNext;
    for (let k = 0; k < 8; k++) await null;
    if (timers.length && timers[0].at <= T) { timers.shift().fn(); continue; }
    const dt = frame(rand, T); nextFrame = T + dt;
    if (played >= playMs) { W.end({}); W.flush(true); nextFrame = Infinity; continue; }
    // the daily's holds: the hold's `!` urgent (the leg ends), the time away, then a NEW LEG (its own node, keys from 0)
    const h = holds[hk];
    if (h && !held && played >= h.at) { held = true; events++; W.flush('now'); W.end({}); }
    if (h && held && T >= h.from + h.ms) { held = false; hk++; newLeg(); }
    if (h && held && !h.from) h.from = T;
    if (held) continue;
    const ticks = Math.min(dt, playMs - played) / (1000 / TICK_HZ);
    hi += ticks; const k = Math.floor(hi); hi -= k; events += k; played += Math.min(dt, playMs - played);
    W.flush(false);
  }
  const all = legs.flatMap(L => Object.values(L.c)), longest = all.reduce((m, c) => Math.max(m, c.s.length), 0);
  return { legs, keys: all.length, perLeg: legs.map(L => Object.keys(L.c).length), longest, refusals, events, whole: legs.every(L => Object.keys(L.c).map(Number).sort((a, b) => a - b).every((x, j) => x === j)), dead: W.state().dead, tooMany: legs.some(L => overChunkCeiling({ go: L.go, c: L.c }, CHUNKS_PER_SEC)) };
}

const FRAMES = {
  '60 fps': () => 1000 / 60,
  '4× phone (25 fps, jitter)': r => 30 + r() * 25,
  '6× phone (stalls of 2 s)': (r, T) => (Math.floor(T / 30_000) !== Math.floor((T + 100) / 30_000) ? 2000 : 60 + r() * 190),
};
const LINES = {
  'a good line (60 ms)': { lat: 60 },
  'a jittery line (0.3–0.9 s)': { lat: 300, jit: 600 },
  'NO SIGNAL 20 s, then 75 s (THE DROPPED SIGNAL)': { lat: 80, off: [[45_000, 20_000], [300_000, 75_000]] },
};
const CEILING_MS = CEILING_TICKS * 1000 / TICK_HZ;
const HOLDS = () => [{ at: 70_000, ms: 4000 }, { at: 600_000, ms: 9 * 60_000 }, { at: 1_200_000, ms: 30_000 }];   // (the daily's 3 player holds = 4 legs)

test('THE CAP — the numbers: 8,000 chunks × 200 characters a NEW run (was 10,000 × 400); a stored run reads as before (400, no count); CAP_AT = the 4 am New York line of Dec 17 2026', () => {
  assert.deepEqual([CLOCK.chunks, CLOCK.chunkMax, CHUNK_READ_MAX], [8000, 200, 400]);
  assert.equal(new Date(CAP_AT).toISOString(), '2026-12-17T09:00:00.000Z');
  assert.equal(CEILING_TICKS, 30 * 60 * TICK_HZ, 'THE CEILING ends every run at 30:00');
  assert.equal(MAX_SPIN, 171, 'full spin = 171 units a tick = "4r": a move every tick packs to 3 characters ("+4r") — the densest log there is');
  assert.ok(ENTRY_CHARS_MAX * MAX_LOG > 0);
  // the rules carry the same numbers on BOTH nodes
  for (const rule of [FF_ROOM, FF_DAILY]) {
    const ok = keyOk(rule);
    assert.ok(ok(0) && ok(9) && ok(10) && ok(999) && ok(1000) && ok(7199) && ok(7999), 'keys 0 … 7999');
    assert.ok(!ok(8000) && !ok(9999) && !ok(10000) && !ok('01') && !ok(-1), 'never 8000 on, never a leading zero');
    assert.equal(lenMax(rule), CLOCK.chunkMax, '≤ 200 characters a chunk');
  }
});

for (const mode of ['room', 'daily']) {
  test(`THE CAP — MEASURED: a whole 30:00 run (THE CEILING), a move EVERY tick, ${mode === 'room' ? 'a room\'s node (a match / a room\'s solo run)' : 'a daily try (3 holds = 4 legs, a node each — counted together)'} × every frame rate × line: inside 8,000 × 200, never refused`, async t => {
    let most = 0, longest = 0, natural = 0;
    for (const [fn, frame] of Object.entries(FRAMES)) for (const [ln, net] of Object.entries(LINES)) {
      const r = await simulate({ mode, frame, net, playMs: CEILING_MS, holds: mode === 'daily' ? HOLDS() : [], seed: fn.length * 31 + ln.length });
      const at = `${fn} · ${ln}`;
      assert.deepEqual(r.refusals, [], `${at}: ${JSON.stringify(r.refusals.slice(0, 3))}`);
      assert.ok(r.whole && !r.dead && !r.tooMany, `${at}: whole, alive, inside the judge's ceiling`);
      assert.ok(r.keys < CLOCK.chunks && r.longest <= CLOCK.chunkMax, `${at}: ${r.keys} chunks, the longest ${r.longest} characters`);
      // the judge on it: a NEW run (GO past CAP_AT) — every leg / the node inside THE CAP, the try counted whole
      let n0 = 0; for (const L of r.legs) { assert.equal(writeBound(L.c, n0), '', `${at}: writeBound`); n0 += Object.keys(L.c).length; }
      most = Math.max(most, r.keys); longest = Math.max(longest, r.longest);
      // … and what the writer makes with NO split (THE CAP's characters measured, not assumed): the steady flush vs a stall / a backlog
      const u = await simulate({ mode, frame, net, playMs: 120_000, split: 1e9, seed: 7 });
      natural = Math.max(natural, u.longest);
      t.diagnostic(`${at}: ${r.keys} chunks (${r.perLeg.join(' + ')}), the longest ${r.longest} characters · unsplit, 2:00: the longest ${u.longest}`);
    }
    assert.ok(most <= 30 * 60 * 4 + 10, `the most: ${most} chunks — one a 250 ms flush at the most (7,200 in 30:00) + the holds' own`);
    t.diagnostic(`THE MEASURE (${mode}): the most chunks ${most} · the longest chunk ${longest} (split at ${CLOCK.chunkMax}) · unsplit the longest ${natural}`);
  });
}

test('THE CAP — a 60 fps phone on a good line: the steady chunk = one 250 ms flush = 15 – 17 moves × 3 ≤ 51 characters; the writer stops at its own cap past THE CEILING', async () => {
  const r = await simulate({ mode: 'room', frame: FRAMES['60 fps'], net: LINES['a good line (60 ms)'], playMs: 60_000, split: 1e9 });
  assert.ok(r.longest <= 51, `the longest ${r.longest}`);
  const over = await simulate({ mode: 'room', frame: FRAMES['60 fps'], net: LINES['a good line (60 ms)'], playMs: CEILING_MS + 4 * 60_000 });
  assert.deepEqual(over.refusals, []); assert.equal(over.keys, Math.min(CLOCK.chunks, over.keys)); assert.ok(over.keys <= CLOCK.chunks);
});

// ---- the judge: a NEW run past THE CAP is refused by name; a stored run (GO before CAP_AT) reads exactly as before
const big = (n, len = 3, at0 = 0) => { const c = {}; for (let i = 0; i < n; i++) c[i] = { s: (i % 2 ? '-4r' : '+4r').repeat(Math.ceil(len / 3)).slice(0, len), at: at0 + i * 250 }; return c; };
test('THE CAP — writeBound + capped: one chunk over the count → \'too many chunks\'; one character over → \'chunk too long\'; a try\'s legs counted together; a GO before CAP_AT never measured', () => {
  assert.equal(writeBound(big(8000)), '', '8,000 chunks — taken');
  assert.equal(writeBound(big(8001)), 'too many chunks', '8,001 — refused');
  assert.equal(writeBound({ ...big(10), 8000: { s: '+1', at: 1 } }), 'too many chunks', 'a key past 7,999 — refused');
  assert.equal(writeBound({ 0: { s: '+4r'.repeat(66) + '+1', at: 1 } }), '', '200 characters — taken');
  assert.equal(writeBound({ 0: { s: '+4r'.repeat(67), at: 1 } }), 'chunk too long', '201 — refused');
  assert.equal(writeBound(big(3000), 5000), '', 'legs so far 5,000 + 3,000 = 8,000 — taken');
  assert.equal(writeBound(big(3001), 5000), 'too many chunks', '… + 3,001 — refused');
  assert.equal(writeBound(null), ''); assert.equal(writeBound(undefined), '');
  assert.ok(capped(CAP_AT) && capped(CAP_AT + 1) && !capped(CAP_AT - 1) && !capped(0) && !capped(undefined));
});

test('THE CAP — the judge: a NEW room run over the count / with a 201-character chunk is refused by name; the SAME stored run with its GO before CAP_AT judges exactly as it always did', () => {
  // a room's solo run: 8,001 chunks of a full-spin move (the log's clock: one every 250 ms — inside the judge's 7 a second)
  const mk = (go, c) => ({ go, rs: 'deep', c });
  for (const [what, c] of [['8,001 chunks', big(8001, 3, 0)], ['a 201-character chunk', { ...big(4, 3, 0), 4: { s: '+4r'.repeat(67), at: 1000 } }]]) {
    const NEW = CAP_AT + 3_600_000, OLD = CAP_AT - 86_400_000;
    const shift = (c, go) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, { ...v, at: go + 700 + v.at }]));
    const vNew = judgeSolo({ code: 'ABCD', matchId: 'm1', node: mk(NEW, shift(c, NEW)) });
    assert.equal(vNew.ok, false); assert.match(vNew.why, /too many chunks|chunk too long/, `${what}, a NEW run: refused (${vNew.why})`);
    const vOld = judgeSolo({ code: 'ABCD', matchId: 'm1', node: mk(OLD, shift(c, OLD)) });
    assert.doesNotMatch(String(vOld.why || ''), /too many chunks|chunk too long/, `${what}, a run STORED before THE CAP: never refused by it (${vOld.ok ? `floor ${vOld.floor}` : vOld.why})`);
  }
  // a stored chunk of 201 … 400 characters (an old writer's backlog split at 400) is still READ
  assert.ok(logFromChunks({ 0: { s: '+4r'.repeat(133), at: 1 } }), 'a 399-character stored chunk is read');
  assert.equal(logFromChunks({ 0: { s: '+4r'.repeat(134), at: 1 } }), null, '402 — never was');
});

test('THE CAP — a daily try: its legs counted TOGETHER (legs.js#logOf) for a NEW try; a stored try (its legs\' GO before CAP_AT) as before', () => {
  const tryOf = go0 => ({ i: 0, go: go0, l: { 0: { i: 0, u: 'u1', go: go0, t: 0, z: go0 + 2_000_000 }, 1: { i: 1, u: 'u1', go: go0 + 100_000, t: 6000, z: go0 + 2_100_000 } } });
  const legNodes = (go0, a, b) => ({ 0: { go: go0, c: Object.fromEntries(Object.entries(big(a)).map(([k, v]) => [k, { ...v, at: go0 + 700 + v.at }])) }, 1: { go: go0 + 100_000, c: Object.fromEntries(Object.entries(big(b)).map(([k, v]) => [k, { ...v, at: go0 + 100_700 + v.at }])) } });
  const NEW = CAP_AT + 3_600_000, OLD = CAP_AT - 86_400_000;
  const over = logOf(tryOf(NEW), legNodes(NEW, 5000, 3001)), ok = logOf(tryOf(NEW), legNodes(NEW, 5000, 3000));
  assert.equal(over.why, 'too many chunks', 'a new try\'s legs 5,000 + 3,001: refused');
  assert.ok(!/too many chunks|chunk too long/.test(ok.why || ''), `a new try's legs 5,000 + 3,000: never THE CAP's (${ok.why || 'read'})`);
  const old = logOf(tryOf(OLD), legNodes(OLD, 5000, 3001));
  assert.ok(!/too many chunks|chunk too long/.test(old.why || ''), `the same STORED try (before THE CAP): never THE CAP's (${old.why || 'read'})`);
  const tooLong = legNodes(NEW, 10, 10); tooLong[1].c[3] = { s: '+4r'.repeat(67), at: tooLong[1].c[3].at };
  assert.equal(logOf(tryOf(NEW), tooLong).why, 'chunk too long', 'a new try: a 201-character chunk in its 2nd leg — refused');
});

// ---- A ROOM's PODIUM: THE SERVER's freefallMatch (api/report.js reads it) + THE HOST's own judge (director.js#scoreMatchNode — the podium
//      every phone shows) on the WORST honest run (kit/ff-cap.mjs: 30:00, a move every tick) — a NEW match (THE FIRST GO past CAP_AT): the
//      phone's flush (7,200 chunks) and the exact edges (8,000 · 200 characters) taken, one over refused by name; the SAME nodes in a match
//      STORED before THE CAP (its GO before CAP_AT): every one judged exactly as before — never refused after the fact
test('THE CAP — a room\'s podium (the server\'s freefallMatch + the host\'s scoreMatchNode): the worst 30:00 run taken; 8,001 chunks / a 201-character chunk refused in a NEW match; a STORED match over THE CAP judged as before', async () => {
  const { freefallMatch } = await import('../api/_lib/freefall.js');
  const { scoreMatchNode } = await import('../js/games/freefall/director.js');
  const { matchStart } = await import('../js/games/freefall/match.js');
  const { worstRun, cutsFlush, cutsN, cutsWithOne, chunksOf, shapeOf } = await import('./integration/kit/ff-cap.mjs');
  for (const [when, g0] of [['NEW', CAP_AT + 3_600_000], ['STORED', CAP_AT - 2 * 86_400_000]]) {
    const code = 'CAPS', matchId = `cap${when.length}`, S = matchStart(code, matchId, { A: { go: g0, rs: 'deep' } });
    const run = worstRun(S.seed, 'match'), R = { f: run.floor, w: 'cap' };
    assert.equal(run.st, 'cap'); assert.ok(run.lt.length > 100_000, `${run.lt.length} moves`);
    // B: a rival with a short honest-looking run of its own (one bounce, then the red) — a match needs two
    const B = { go: g0 + 40, rs: 'deep', c: { 0: { s: '+1', at: S.playAt + 200 } }, e: { f: 0, t: 30, w: 'dark' } };
    for (const [what, cuts, want] of [['the phone\'s flush', cutsFlush(run), ''], ['exactly 8,000 chunks', cutsN(run, 8000), ''], ['8,001 chunks', cutsN(run, 8001), 'too many chunks'], ['a chunk of exactly 200', cutsWithOne(run, 200), ''], ['a chunk of 201', cutsWithOne(run, 201), 'chunk too long']]) {
      const c = chunksOf(run, cuts, S.playAt), A = { go: g0, rs: 'deep', c };
      const M = freefallMatch({ code, matchId, uids: ['A', 'B'], nodes: { A, B } }), row = M.game.results.A;
      const game = { seed: S.seed, playAt: S.playAt, g0: S.g0, rs: S.rs }, host = scoreMatchNode(game, A);
      const at = `${when} · ${what} (${JSON.stringify(shapeOf(c))})`;
      if (when === 'NEW' && want) {
        assert.equal(row.bad, want, `${at}: the server refuses it by name`); assert.equal(host.bad, want, `${at}: the host's podium too`);
      } else {
        assert.ok(!row.bad && row.f === R.f && row.w === R.w, `${at}: the server's row = the run (${JSON.stringify(row)})`);
        assert.ok(!host.bad && host.f === R.f && host.w === R.w, `${at}: the host's podium = the run (${JSON.stringify(host)})`);
      }
    }
  }
});
