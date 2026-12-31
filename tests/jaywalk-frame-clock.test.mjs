// JAYWALK DAY SMOOTH — ONE CLOCK PER FRAME (js/games/jaywalk/frame-clock.js — docs/jaywalk.md "DAY SMOOTH"): a frame's tick + part come from the
// frame's OWN timestamp on the server's line, never from the moment the code ran; monotonic; the wake's steps count; a re-read clock never jitters.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createFrameClock, tickAt, partAt } from '../js/games/jaywalk/frame-clock.js';

const HZ = 60, SRV = 1798700000000, PERF = 5000, GO = SRV + 100;
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('a frame\'s clock depends ONLY on its own timestamp: the same frame gives the same place however late its code ran', () => {
  const a = createFrameClock(), b = createFrameClock();
  for (let i = 1; i < 600; i++) { const now = PERF + i * 1000 / HZ; assert.equal(a.at(now, SRV, PERF), b.at(now, SRV, PERF)); assert.equal(a.at(now, SRV, PERF), SRV + (now - PERF)); }
});

test('even frames = even movement (the bug: the code\'s own moment 0–9 ms into the frame made the steps uneven)', () => {
  const steps = clockOf => { let p = null, out = []; for (let i = 20; i < 400; i++) { const c = tickAt(clockOf(i), GO, HZ), x = c.t + c.a; if (p !== null) out.push(x - p); p = x; } return Math.max(...out) - Math.min(...out); };
  const F = createFrameClock(), late = i => (i * 7919) % 9;   // (ms of work before the step, a different one each frame)
  const fresh = steps(i => F.at(PERF + i * 1000 / HZ, SRV, PERF)), old = steps(i => SRV + i * 1000 / HZ + late(i));
  assert.ok(fresh < 0.001, `${fresh}`); assert.ok(old > 0.5, `${old}`);
});

test('monotonic: an earlier timestamp never takes the clock back', () => {
  const F = createFrameClock(); let top = -Infinity;
  for (const now of [5000, 5016, 5010, 5033, 5033, 5020, 5050]) { const v = F.at(now, SRV, PERF); assert.ok(v >= top); top = v; }
});

test('the wake stepped the run past the frame that follows: the frame stands at the wake\'s moment, then goes on', () => {
  const F = createFrameClock();
  F.at(5000, SRV, PERF); F.saw(SRV + 420);               // (a wake at performance.now() = 5420)
  assert.equal(F.at(5410, SRV, PERF), SRV + 420);        // (the frame's own stamp is 10 ms older: no step back)
  assert.equal(F.at(5427, SRV, PERF), SRV + 427);
});

test('anchor() starts it again: a server clock re-read EARLIER is taken as it is — and the run, already past it, is drawn whole on its tick', () => {
  const F = createFrameClock();
  const c0 = tickAt(F.at(6000, SRV, PERF), GO, HZ), runT = c0.t;
  F.reset();
  const c1 = tickAt(F.at(6016, SRV - 200, PERF), GO, HZ);
  assert.ok(c1.t < runT); assert.equal(partAt(runT, c1), 0);
});

test('partAt: the clock\'s part only when the run stands ON the clock\'s tick', () => {
  assert.equal(partAt(10, { t: 10, a: 0.4 }), 0.4);
  assert.equal(partAt(9, { t: 10, a: 0.4 }), 0); assert.equal(partAt(11, { t: 10, a: 0.4 }), 0); assert.equal(partAt(-3, { t: -3, a: 0.4 }), 0);
});

test('tickAt = the game\'s own tickNow, to the bit', () => {
  for (let i = 0; i < 500; i++) { const srv = GO - 200 + i * 7.3, x = (srv - GO) * HZ / 1000, t = Math.floor(x); assert.deepEqual(tickAt(srv, GO, HZ), { t, a: x - t }); }
});

test('view.js: the frame steps on its own timestamp, the wake on performance.now(), anchor() lets the held clock go; &jwclock=old = the code before', () => {
  const v = read('js/games/jaywalk/view.js');
  assert.ok(v.includes('const c = JW_CLOCK_OLD ? tickNow() : tickAt(framed ? FC.at(now, t0srv, t0perf) : FC.saw(srvNow()), go, TICK_HZ);'));
  assert.ok(v.includes('const anchor = () => { t0srv = serverNow(); t0perf = performance.now(); FC.reset(); };'));
  assert.ok(v.includes(": partAt(run.t, c);") && v.includes("isOld('jwclock')"));
  // the hop log's contract: a hop is still logged with the tick it is taken on, inside tick()
  assert.match(v, /function tick\(\) \{[\s\S]{0,600}?t: run\.t/);
});
