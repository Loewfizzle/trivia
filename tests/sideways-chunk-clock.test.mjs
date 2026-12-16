// SIDEWAYS — THE LOCKDOWN CHECK (Dec 13): THE CHUNK CLOCK (THE LOCKDOWN PASS — database.rules.json, `rooms/{CODE}/sw/…/c/$i` +
// `dly/sideways/…/c/$i`: an index of 2+ digits only once its GO is old enough for its leading digit + length) NEVER refuses an HONEST
// SIDEWAYS run. The bound is read out of the REAL rules file (never a copy); the writer is the REAL kit/proof-writer.js, wired as SIDEWAYS
// wires it (a room: screen.js — in-flight chunks wait; the daily: daily-run.js — `pipe`, K0 + i on the node, a writer a page); the run's
// events come as SIDEWAYS makes them (≈ 2 characters an event — proof.js#packRange — at most one a tick). What a phone can do to it:
//   · its frames (60 fps · a 4× phone · a 6× phone with 2-second stalls) — the writer is pumped from the frame, as onFrame does
//   · its thumbs (the ace's 4.6 events a second · THE THUMB cap's bursts, 30 a second · every tick an event, 60 a second — the ceiling)
//   · its line (60 ms · 0.3–0.9 s of jitter · 20 s with NO SIGNAL, then the backlog at once · 75 s — THE DROPPED SIGNAL's longest)
//   · the daily's pauses (all 3, one of 9 minutes — HOLD_MAX_MS is 10) + a FRESH PAGE rebuilding the try after a pause (K0 = what landed)
//   · a room's refresh / rejoin (the writer reset to what the node holds)
//   · the digits: 9 → 10, 99 → 100, 999 → 1000 and on to the writer's own cap (CLOCK.chunks — THE CAP's 7,500: a whole 30:00 run at a chunk
//     every flush is 7,200) — and THE CAP (THE HOLD + THE CAP, D6): every landed chunk inside 7,500 keys × 200 characters, as the rules ask
// Every chunk is checked against the RULE at the moment it LANDS (the server's `now`); the judge's own ceiling (core/proof.js) on the node.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createProofWriter } from '../js/games/kit/proof-writer.js';
import { overChunkCeiling, chunkCeiling, CHUNK_SLACK } from '../js/core/proof.js';
import { CLOCK, CHUNKS_PER_SEC, HOLD_MAX_MS, HOLDS_MAX, writeBound } from '../js/games/sideways/proof.js';
import { CEILING_TICKS, TICK_HZ } from '../js/games/sideways/tuning.js';

import { clockOf, needOf, SW_ROOM_RULE, SW_DAILY_RULE } from './integration/kit/chunk-clock.mjs';

const ROOM = clockOf(SW_ROOM_RULE), DAILY = clockOf(SW_DAILY_RULE);

test('THE CHUNK CLOCK in the rules file: the same bound on the room\'s `sw` and the daily\'s `dly/sideways` — 7 a second (SIDEWAYS\'s CHUNKS_PER_SEC), the judge\'s ceiling less 2 s, by leading digit', () => {
  assert.equal(CHUNKS_PER_SEC, 7);
  for (let i = 0; i < CLOCK.chunks; i++) for (const age of [0, 999, 5000, 60_000, 1_000_000]) assert.equal(ROOM(i, age), DAILY(i, age), `index ${i} at ${age} ms`);
  for (let i = 0; i <= 39; i++) assert.ok(ROOM(i, 0), `index ${i}: at once (the first chunks right after GO)`);
  // the class of index i asks for (its smallest index − the judge's slack) / 7 s less 2 s — never more than the judge's own ceiling
  for (const lead of [40, 50, 90, 100, 200, 900, 1000, 2000, 9000]) {
    const need = needOf(ROOM, lead), judge = Math.max(0, Math.floor(((lead - CHUNK_SLACK) / CHUNKS_PER_SEC - 2) * 1000 / 1000) * 1000);
    assert.equal(need, judge, `index ${lead}: ${need} ms after GO`);
    // the judge (core/proof.js#chunkCeiling) takes `lead` chunks once floor(age) * 7 + 10 ≥ lead — the rule is never later than that
    assert.ok(chunkCeiling({ go: 1, c: { 0: { at: 1 + need + 2000 } } }, CHUNKS_PER_SEC) >= lead - CHUNKS_PER_SEC, `index ${lead}: the rule ≤ the judge's ceiling + 1 s`);
  }
  assert.ok(!ROOM(10000, 1e9), 'five digits: never (the .write clause takes ≤ 4 digits; THE CAP — the .validate — stops at 7,499: rules.test.mjs)');
  // and it is a REAL bound: a burst of 100 chunks in the first second is refused from index 40 on
  assert.ok(!ROOM(40, 1000) && !ROOM(99, 1000) && !ROOM(100, 9000) && !ROOM(1000, 138_000));
});

// ---- THE SIM: a fake clock, the real writer, a line with its own latency + NO SIGNAL windows (one socket: what was sent lands in order)
async function simulate({ mode, frame, evPerSec, net, minutes, pauses = [], freshAfterPause = -1, refreshAt = -1, seed = 1 }) {
  let T = 0, rng = seed >>> 0;
  const rand = () => ((rng = (Math.imul(rng ^ (rng >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0) / 4294967296);
  const allow = mode === 'daily' ? DAILY : ROOM;
  const GO = 1, node = {}, refusals = [], timers = [];
  let lastLand = 0, landed = 0, events = 0, evAcc = 0, paused = false, minMargin = Infinity, maxIdx = -1;
  const offline = t => (net.off || []).some(([a, d]) => t >= a && t < a + d);
  const backAt = t => { for (const [a, d] of net.off || []) if (t >= a && t < a + d) return a + d; return t; };
  /** a write: it lands once the line has it (after any NO SIGNAL window), in order behind the last one */
  function send(path, apply) {
    return new Promise((res, rej) => {
      const lat = net.lat + (net.jit ? rand() * net.jit : 0);
      const land = Math.max(lastLand, backAt(T) + lat);
      lastLand = land;
      timers.push({ at: land, fn: () => (apply(land) ? res() : rej(new Error('permission_denied'))) });
    });
  }
  let page = 0, W = null, K0 = 0, B0 = 0;
  const pageNo = () => page;
  function newWriter() {
    const me = ++page, k0 = K0, b0 = B0;
    W = createProofWriter({
      count: () => (me === pageNo() ? Math.max(0, events - b0) : 0),
      pack: (a, b) => 'x1'.repeat(Math.max(1, b - a)),   // (≈ 2 characters an event, as packRange makes them)
      entriesOf: c => (c ? Object.values(c).reduce((n, x) => n + x.s.length / 2, 0) - b0 : 0), chunkMax: CLOCK.chunkMax, chunks: CLOCK.chunks, flushMs: () => CLOCK.flushMs, pipe: mode === 'daily',
      io: {
        now: () => T, timer: (fn, ms) => timers.push({ at: T + Math.max(0, ms), fn }),
        chunk: (i, s) => send('c', at => {
          if (me !== pageNo()) return true;   // (a page gone: its socket is gone with it — nothing more lands from it)
          const idx = k0 + i, age = at - GO;
          if (node[idx] || !allow(idx, age)) { refusals.push({ idx, age, why: node[idx] ? 'taken' : 'THE CHUNK CLOCK' }); return false; }
          if (idx >= CLOCK.chunks || s.length > CLOCK.chunkMax) { refusals.push({ idx, age, len: s.length, why: 'THE CAP' }); return false; }   // (D6 — the rules' bound)
          node[idx] = { s, at }; landed++; if (idx > maxIdx) maxIdx = idx;
          const need = needOf(allow, idx); if (need > 0 && age - need < minMargin) minMargin = age - need;   // (0 – 39 land at once: no margin to keep)
          return true;
        }),
        end: () => send('e', () => true),
        read: () => Promise.resolve(node),
      },
    });
  }
  newWriter();
  const endT = minutes * 60_000;
  let nextFrame = 0, pi = 0, freshDone = false, refreshed = false;
  while (T < endT + 120_000) {
    // the earliest of: the next frame, the next timer
    timers.sort((a, b) => a.at - b.at);
    const tNext = Math.min(nextFrame, timers.length ? timers[0].at : Infinity);
    if (tNext > endT + 120_000) break;
    T = tNext;
    for (let k = 0; k < 8; k++) await null;   // (the writer's own promise hops: its chunk call + its settle)
    if (timers.length && timers[0].at <= T) { const t = timers.shift(); t.fn(); continue; }
    // ---- a frame
    const dt = frame(rand, T);
    nextFrame = T + dt;
    if (T >= endT) { if (W) { W.end({}); W.flush(true); } nextFrame = Infinity; continue; }
    // the daily's pauses: the page hidden → the hold's `!` NOW (urgent), the run stands; back → on
    const p = pauses[pi];
    if (p && !paused && T >= p.at) { paused = true; events++; W.flush('now'); }
    if (p && paused && T >= p.at + p.ms) {
      paused = false; pi++;
      if (pi - 1 === freshAfterPause && !freshDone) {
        // A FRESH PAGE rebuilds the try: what was still in its pipe never lands; the server's node → K0 (chunks) + B0 (events)
        freshDone = true; page++; timers.length = 0; lastLand = T; K0 = Object.keys(node).length; B0 = Object.values(node).reduce((n, c) => n + c.s.length / 2, 0); events = B0; newWriter();
      }
    }
    if (refreshAt >= 0 && !refreshed && T >= refreshAt) {
      // a room's rejoin: the writer goes on from what the node holds (screen.js — W.reset({ sent, next, verify }))
      refreshed = true; const n = Object.keys(node).length, sent = Object.values(node).reduce((k, c) => k + c.s.length / 2, 0);
      W.reset({ sent, next: n, verify: true });
    }
    if (!paused) { evAcc += (dt / 1000) * evPerSec(T); const k = Math.min(Math.floor(evAcc), Math.ceil(dt / (1000 / 60))); events += k; evAcc -= Math.floor(evAcc); }
    if (!paused) W.flush(false);
  }
  const judgeNode = { go: GO, c: node }, keys = Object.keys(node).map(Number).sort((a, b) => a - b);
  return { whole: keys.every((k, i) => k === i), clock: refusals.filter(r => r.why === 'THE CHUNK CLOCK'), cap: refusals.filter(r => r.why === 'THE CAP'), bound: writeBound(node), longest: Object.values(node).reduce((m, c) => Math.max(m, c.s.length), 0), refusals, landed, maxIdx, minMargin, judgeTooMany: overChunkCeiling(judgeNode, CHUNKS_PER_SEC), keys: Object.keys(node).length, dead: W.state().dead, offline: (net.off || []).length };
}

const FRAMES = {
  '60 fps': () => 1000 / 60,
  '4× phone (25 fps, jitter)': (r) => 30 + r() * 25,
  '6× phone (stalls of 2 s)': (r, T) => (Math.floor(T / 30_000) !== Math.floor((T + 100) / 30_000) ? 2000 : 60 + r() * 190),
};
const THUMBS = {
  'the ace (4.6 a second)': () => 4.6,
  'THE THUMB cap bursts (30 a second, 3 s in 10)': T => (T % 10_000 < 3000 ? 30 : 4.6),
  'an event every tick (60 a second — the ceiling)': () => 60,
};
const LINES = {
  'a good line (60 ms)': { lat: 60 },
  'a jittery line (0.3–0.9 s)': { lat: 300, jit: 600 },
  'NO SIGNAL 20 s, then 75 s (THE DROPPED SIGNAL)': { lat: 80, off: [[45_000, 20_000], [300_000, 75_000]] },
};

for (const mode of ['room', 'daily']) {
  test(`SIDEWAYS ${mode === 'room' ? 'ROOM (rooms/{CODE}/sw — solo + match)' : 'DAILY (dly/sideways — pipe, K0 + i)'}: an honest run is NEVER refused by THE CHUNK CLOCK — every frame rate × thumb × line, 12 minutes of driving`, async t => {
    const lines = [];
    for (const [fn, frame] of Object.entries(FRAMES)) for (const [tn, ev] of Object.entries(THUMBS)) for (const [ln, net] of Object.entries(LINES)) {
      const pauses = mode === 'daily' ? [{ at: 70_000, ms: 4000 }, { at: 200_000, ms: 9 * 60_000 }, { at: 600_000, ms: 30_000 }] : [];
      const r = await simulate({ mode, frame, evPerSec: ev, net, minutes: mode === 'daily' ? 22 : 12, pauses, freshAfterPause: mode === 'daily' ? 2 : -1, refreshAt: mode === 'room' ? 150_000 : -1, seed: fn.length * 31 + tn.length * 7 + ln.length });
      assert.deepEqual(r.clock, [], `${fn} · ${tn} · ${ln}: refused ${JSON.stringify(r.clock.slice(0, 3))}`);
      assert.deepEqual(r.cap, [], `${fn} · ${tn} · ${ln}: past THE CAP ${JSON.stringify(r.cap.slice(0, 3))}`); assert.equal(r.bound, '', 'the judge\'s writeBound takes it');
      assert.ok(r.whole, `${fn} · ${tn} · ${ln}: the node is whole — no hole (a rejoin's 'taken' answer is the writer's own resync)`);
      assert.ok(!r.dead, `${fn} · ${tn} · ${ln}: the writer is alive (${r.dead})`);
      assert.ok(!r.judgeTooMany, `${fn} · ${tn} · ${ln}: the judge's ceiling holds the node too (${r.keys} chunks)`);
      assert.ok(r.maxIdx >= 1000, `${fn} · ${tn} · ${ln}: 999 → 1000 crossed (the last index ${r.maxIdx})`);
      lines.push(`${fn} · ${tn} · ${ln}: ${r.keys} chunks, the closest ${(r.minMargin / 1000).toFixed(1)} s inside the clock`);
    }
    const worst = lines.map(l => Number(/the closest (-?[\d.]+) s/.exec(l)[1])).reduce((a, b) => Math.min(a, b), Infinity);
    assert.ok(worst > 0, `the closest any chunk came: ${worst} s`);
    t.diagnostic(`${lines.length} runs — the closest any chunk came: ${worst} s inside the clock`);
  });
}

test('SIDEWAYS: the digits on a long run — 9 → 10, 99 → 100, 999 → 1000 — a WHOLE 30:00 run (THE CEILING) at a chunk every flush fits THE CAP, never refused; past it the writer stops at its cap', async t => {
  assert.deepEqual([CLOCK.chunks, CLOCK.chunkMax], [7500, 200], 'THE CAP (D6): 7,500 chunks × 200 characters');
  assert.equal(CEILING_TICKS, 30 * 60 * TICK_HZ, 'THE CEILING ends every run at 30:00');
  for (const mode of ['room', 'daily']) {
    const r = await simulate({ mode, frame: FRAMES['60 fps'], evPerSec: THUMBS['an event every tick (60 a second — the ceiling)'], net: LINES['a good line (60 ms)'], minutes: 30 });
    assert.deepEqual(r.refusals, [], `${mode}: ${JSON.stringify(r.refusals.slice(0, 3))}`);
    assert.ok(r.keys <= 30 * 60 * 4 + 1 && r.keys < CLOCK.chunks, `${mode}: a whole 30:00 run = ${r.keys} chunks (one a 250 ms flush at the most) — inside THE CAP`);
    assert.equal(r.bound, ''); assert.ok(r.longest <= CLOCK.chunkMax);
    assert.ok(r.minMargin > 5000, `${mode}: the closest chunk ${(r.minMargin / 1000).toFixed(1)} s inside the clock`);
    t.diagnostic(`${mode}: ${r.keys} chunks in 30:00 at an event every tick — the closest ${(r.minMargin / 1000).toFixed(1)} s inside the clock`);
    const over = await simulate({ mode, frame: FRAMES['60 fps'], evPerSec: THUMBS['an event every tick (60 a second — the ceiling)'], net: LINES['a good line (60 ms)'], minutes: 33 });
    assert.deepEqual(over.refusals, [], `${mode}: the writer never sends past its cap`);
    assert.equal(over.keys, CLOCK.chunks, `${mode}: the writer stops at CLOCK.chunks`); assert.equal(over.maxIdx, CLOCK.chunks - 1);
  }
});

test('SIDEWAYS DAILY: a try\'s 3 pauses (one of HOLD_MAX_MS less a minute) + a fresh page after EACH of them — the K0 offset never lands early', async () => {
  assert.equal(HOLDS_MAX, 3);
  for (let fresh = 0; fresh < 3; fresh++) {
    const pauses = [{ at: 9_000, ms: 2000 }, { at: 40_000, ms: HOLD_MAX_MS - 60_000 }, { at: 700_000, ms: 1000 }];
    const r = await simulate({ mode: 'daily', frame: FRAMES['6× phone (stalls of 2 s)'], evPerSec: THUMBS['THE THUMB cap bursts (30 a second, 3 s in 10)'], net: LINES['NO SIGNAL 20 s, then 75 s (THE DROPPED SIGNAL)'], minutes: 16, pauses, freshAfterPause: fresh });
    assert.deepEqual(r.refusals, [], `a fresh page after pause ${fresh + 1}: ${JSON.stringify(r.refusals.slice(0, 3))}`);
  }
});
