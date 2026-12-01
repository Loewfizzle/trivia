// JAYWALK TAP (Nov 30) — QUICK TAPS COUNT, THE MASH TRIMMED (docs/jaywalk.md "THE CONTROLS"; controls.js#createTapQueue). The engine's one
// buffered hop used to eat a third quick tap (logged + sent, never played). The view now holds a tap until the engine can take it; what it
// drops it drops BEFORE the log — the engine, the log's format and the judge are exactly what they were.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TICK_HZ, HOP_TICKS, MAX_INPUTS_PER_SEC, MIN_INPUT_GAP } from '../js/games/jaywalk/tuning.js';
import { createCourse } from '../js/games/jaywalk/course.js';
import { createRun, step, isOver, canLog, resultOf } from '../js/games/jaywalk/engine.js';
import { replay, logProblem, judgeRun, packLog, unpackLog } from '../js/games/jaywalk/replay.js';
import { tapLine } from '../js/games/jaywalk/lab-hud-stats.js';
import { createTapQueue, TAPS_WAIT, TAP_WAIT_TICKS } from '../js/games/jaywalk/controls.js';

const MS = 1000 / TICK_HZ;
/** the OLD loop (view.js before this pass, word for word): a queue of two, handed over the moment the recorder allows */
function oldQueue() {
  const q = [];
  return { ask: (run, d) => (q.length < 2 ? (q.push(d), true) : false), take: (run, log) => (q.length && canLog(log, run.t, q[0], run.mode) ? q.shift() : '') };
}
/** a phone at 60 frames a second: `taps` = [[ms after tick 0, way], …] → the run, its log, every hop's start (ms) + the taps the engine dropped.
 *  `stall(ms)` = true while the page stands still (its frames are caught up in one) */
function phone({ taps, queue = createTapQueue(), ms = 3000, seed = 'tap', cv = 2, mode = 'solo', stall = () => false }) {
  const course = createCourse(seed, { cv }), run = createRun({ seed, mode }), log = [], starts = [];
  let i = 0, dropped = 0, inEngine = 0;
  for (let t = 0; t <= ms && !isOver(run); t += MS) {
    for (; i < taps.length && taps[i][0] <= t; i++) if (!queue.ask(run, taps[i][1] || 'u', taps[i][0] / MS)) dropped++;
    if (stall(t)) continue;
    while (run.t < Math.floor(t / MS + 1e-6) && !isOver(run)) {
      const d = queue.take(run, log);
      if (d) { log.push({ t: run.t, d }); if (run.st === 'hop' && run.buf) inEngine++; }
      const ev = [], at = run.t;
      step(run, course, d, ev);
      for (const e of ev) if (e.e === 'hop') starts.push(at * MS);
    }
  }
  return { run, log, starts, dropped, inEngine, queue, course };
}
const every = (gap, n, from = 100) => Array.from({ length: n }, (_, k) => [from + k * gap, 'u']);
const sameRun = (P, what) => {
  const j = replay({ seed: P.run.seed, mode: P.run.mode, log: P.log, cv: 2, until: P.run.t });
  assert.equal(j.used, P.log.length, `${what}: every logged hop is played`);
  const { used, ...r } = j; void used;
  assert.deepEqual(r, resultOf(P.run), `${what}: REPLAY = LIVE`);
};

test('(a) THREE QUICK TAPS ~90 ms apart → three hops, nothing dropped (and 60 · 50 · 40 ms apart — where the old loop lost the third)', () => {
  for (const gap of [90, 75, 60, 50, 40, 20]) {
    const P = phone({ taps: every(gap, 3) });
    assert.equal(P.starts.length, 3, `${gap} ms: three hops`); assert.equal(P.run.best, 3);
    assert.equal(P.log.length, 3); assert.equal(P.dropped + P.queue.eaten() + P.inEngine, 0, `${gap} ms: nothing dropped`);
    sameRun(P, `${gap} ms`);
  }
  const O = phone({ taps: every(50, 3), queue: oldQueue() });
  assert.deepEqual([O.starts.length, O.log.length, O.inEngine], [2, 3, 1], 'before: the third was logged, sent, and never played');
});

test('(b) A MASH, THEN NOTHING: 6 taps 30 ms apart → no tap is taken past 200 ms after the last lift; its hop starts at the landing, no later; the log holds only the hops that happen', () => {
  for (const gap of [10, 20, 30, 45, 60]) for (const n of [4, 6, 12]) {
    const taps = every(gap, n), last = taps[n - 1][0];
    let P = null;
    for (let k = 0; !P || isOver(P.run); k++) { assert.ok(k < 400); P = phone({ taps, seed: `tapb${k}`, ms: last + 900 }); }   // (a course whose kid lives through it: a hit drops the engine's own buffered hop)
    assert.equal(P.log.length, P.starts.length, `${n} × ${gap} ms: every logged tap hopped`); assert.equal(P.inEngine, 0);
    for (const e of P.log) assert.ok(e.t * MS - last <= 200 + MS + 1e-6, `${n} × ${gap} ms: handed over ≤ 200 ms after the last lift`);
    assert.ok(P.starts[P.starts.length - 1] - last <= 2 * HOP_TICKS * MS + 2 * MS, `${n} × ${gap} ms: the last hop starts ${Math.round(P.starts[P.starts.length - 1] - last)} ms after the last lift — two landings at most`);
    assert.equal(P.starts.length + P.queue.eaten(), n, 'every tap either hopped or was dropped before the log');
    sameRun(P, `${n} × ${gap}`);
  }
});

test('THE CAP: never more than 2 hops wait (the engine\'s buffer counted) · A WAITING TAP EXPIRES 200 ms after its lift · in order, a swipe like a tap', () => {
  assert.deepEqual([TAPS_WAIT, TAP_WAIT_TICKS * MS], [2, 200]);
  const run = { t: 50, st: 'hop', buf: '', mode: 'solo' }, q = createTapQueue(), log = [];
  assert.ok(q.ask(run, 'u', 50)); assert.ok(q.ask(run, 'l', 50.5)); assert.equal(q.ask(run, 'u', 51), false); assert.equal(q.eaten(), 1);
  assert.equal(q.take(run, log), 'u'); log.push({ t: 50, d: 'u' }); run.buf = 'u';
  assert.equal(q.ask(run, 'r', 51), false, 'the buffer + one queued = two'); assert.equal(q.length, 1);
  run.t = 55; assert.equal(q.take(run, log), '', 'the buffer is full: it stays queued');
  run.t = 58; run.buf = ''; assert.equal(q.take(run, log), 'l', 'in order: the swipe');
  assert.ok(q.ask(run, 'u', 58)); run.buf = 'l'; run.t = 70; assert.equal(q.take(run, log), ''); assert.equal(q.length, 1, '12 ticks = 200 ms: still waiting');
  run.t = 71; run.buf = ''; assert.equal(q.take(run, log), '', 'past 200 ms: dropped'); assert.equal(q.length, 0); assert.equal(q.eaten(), 3);
  // a swipe mid-run: up · right · up, 40 ms apart → played in that order
  const P = phone({ taps: [[100, 'u'], [140, 'r'], [180, 'u']] });
  assert.equal(P.log.map(e => e.d).join(''), 'uru'); sameRun(P, 'a swipe in the queue');
});

test('A STALLED PHONE loses no tap to the expiry (the clock is the run\'s ticks, never the frame\'s)', () => {
  const P = phone({ taps: [[300, 'u'], [380, 'u']], stall: t => t > 200 && t < 900 });
  assert.equal(P.starts.length, 2); assert.equal(P.queue.eaten(), 0); sameRun(P, 'a 0.7 s stall');
});

test('(c) THE REPLAY OF A NEW LOG = THE LIVE RUN, TICK FOR TICK (taps at every rate, ways mixed, 60 runs) — and the judge takes every log', () => {
  let s = 4242; const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  let hops = 0;
  for (let k = 0; k < 60; k++) {
    const taps = []; for (let t = 100; t < 9000; t += 25 + rnd() * 260) taps.push([t, rnd() < 0.75 ? 'u' : 'lrd'[Math.floor(rnd() * 3)]]);
    const P = phone({ taps, ms: 9000, seed: `tapc${k}`, mode: ['solo', 'match', 'daily'][k % 3] });
    const R = createRun({ seed: P.run.seed, mode: P.run.mode }), C = createCourse(P.run.seed, { cv: 2 }), L = unpackLog(packLog(P.log));
    const T = createRun({ seed: P.run.seed, mode: P.run.mode });   // (the live run again from its own log, beside the replay: every tick's state)
    let i = 0, j = 0;
    while (R.t < P.run.t && !isOver(R)) {
      step(R, C, i < L.length && L[i].t === R.t ? L[i++].d : '');
      step(T, C, j < P.log.length && P.log[j].t === T.t ? P.log[j++].d : '');
      assert.deepEqual(R, T);
    }
    assert.deepEqual(R, P.run, `run ${k}: the whole state, hop for hop`);
    assert.equal(logProblem(P.log, P.run.mode), null);
    assert.ok(judgeRun({ seed: P.run.seed, mode: P.run.mode, log: P.log, cv: 2, until: P.run.t }).ok);
    assert.equal(P.inEngine, 0); hops += P.log.length;
  }
  assert.ok(hops > 600, `${hops} hops`);
});

test('(d) AN OLD LOG (with eaten taps) replays exactly as before: the engine drops what it dropped', () => {
  // made by the code BEFORE this pass (git 25364c77's loop): 14 taps in four bursts; 4 of them in the log and never played
  const log = unpackLog(OLD.log);
  assert.equal(log.length, OLD.n);
  const { used, ...r } = replay({ seed: OLD.seed, mode: 'solo', log, cv: 2 });
  assert.equal(used, OLD.n);
  assert.deepEqual([r.lanes, r.tick, r.end, r.cause, r.x, r.y], OLD.want);
  const run = createRun({ seed: OLD.seed, mode: 'solo' }), C = createCourse(OLD.seed, { cv: 2 });
  let i = 0, starts = 0, eaten = 0;
  while (!isOver(run) && i < log.length + 1 && run.t < 2000) { let d = ''; if (i < log.length && log[i].t === run.t) { d = log[i++].d; if (run.st === 'hop' && run.buf) eaten++; } const ev = []; step(run, C, d, ev); for (const e of ev) if (e.e === 'hop') starts++; }
  assert.ok(eaten > 0 && starts === OLD.n - eaten, `${eaten} eaten by the engine, ${starts} hops`);
});
const OLD = { seed: 'tapold', log: 'U5U3U2U3U15U3U3U15U3U3U1dU3U4U3', n: 14, want: [10, 180, 366, 'car', 4500, 10] };

test('(e) TAPPING AT ~10 A SECOND (and at 20 · 40 · 60) never puts more than MAX_INPUTS_PER_SEC in the log', () => {
  for (const gap of [100, 95, 50, 25, 16]) {
    const P = phone({ taps: every(gap, Math.floor(4000 / gap)), ms: 4200, seed: 'tape' });
    for (let i = 1; i < P.log.length; i++) assert.ok(P.log[i].t - P.log[i - 1].t >= MIN_INPUT_GAP);
    for (let i = MAX_INPUTS_PER_SEC; i < P.log.length; i++) assert.ok(P.log[i].t - P.log[i - MAX_INPUTS_PER_SEC].t >= TICK_HZ);
    assert.equal(logProblem(P.log, 'solo'), null); sameRun(P, `${gap} ms`);
  }
});

test('the game AND the lab hold their taps in the ONE queue — and the old hand-over is gone', () => {
  for (const f of ['view', 'lab']) {
    const s = readFileSync(new URL(`../js/games/jaywalk/${f}.js`, import.meta.url), 'utf8');
    assert.match(s, /const queue = createTapQueue\(\);/, f);
    assert.match(s, /const d = queue\.take\(run, log\);\n {4}if \(d\) log\.push\(\{ t: run\.t, d \}\);/, f);
    assert.doesNotMatch(s, /queue\.shift|queue\[0\]|queue\.length >= 2/, f);
  }
  const v = readFileSync(new URL('../js/games/jaywalk/view.js', import.meta.url), 'utf8');
  assert.match(v, /queue.ask\(run, d, c\.t \+ c\.a\)/, 'a tap keeps the tick its lift fell in');
});

test('THE TAP METER — its line (the lab, &hud=1): avg + worst (lift → the first drawn frame with the kid moving) + EATEN', () => {
  assert.equal(tapLine([10, 20, 33], 2), 'TAP avg 21 ms\nworst 33 · EATEN 2'); assert.equal(tapLine([10, 33, 20], 0, [4, 52, 60]), 'TAP avg 21 ms\nworst 33 @ L52 · EATEN 0', 'SEASONS 2: the worst tap names its lane');
  { const lab = readFileSync('js/games/jaywalk/lab.js', 'utf8'); assert.match(lab, /if \(e\.e === 'bump'\) liftAt = 0;/, 'a refused hop is never timed'); assert.match(lab, /meter\.tap\(performance\.now\(\) - liftAt, liftLane\)/); } assert.equal(tapLine([], 0), 'TAP avg — ms\nworst — · EATEN 0');
});

test('THE TAP FRAME — its fixes are wired in the game AND the lab: no forced layout at a landing, the count baked ahead, the sounds armed, a live touch taken whole', () => {
  const src = f => readFileSync(new URL(`../js/games/jaywalk/${f}.js`, import.meta.url), 'utf8'), c = src('controls');
  for (const f of ['view', 'lab']) { const s = src(f); assert.doesNotMatch(s, /void lanes(El)?\.offsetWidth/, f); assert.match(s, /createCount\(lanes(El)?\)/); assert.match(s, /count\.bake\(\)/); assert.match(s, /\.armNext\(\)/); assert.match(s, /wireControls\(play, \{ live: \(\) =>/); }
  assert.match(c, /const look = \(\) => \{ own = live\(\) && !inField\(\); \};/); assert.match(c, /const whole = e => \{ if \(own && e\.cancelable\) e\.preventDefault\(\); \};/);
  for (const k of ['touchstart', 'touchend']) assert.ok(c.includes(`el.addEventListener('${k}', whole, { passive: false })`) && c.includes(`el.removeEventListener('${k}', whole)`));
  const css = readFileSync(new URL('../css/jaywalk.css', import.meta.url), 'utf8');
  assert.match(css, /\.jw-two \{ position: relative; height: 1em; \}/); assert.doesNotMatch(css, /\.jw-two::before/, 'never an empty glyph: it would carry the glow');
});
