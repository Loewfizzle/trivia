// CITY FIX PASS 1 (Dec 20) — WHAT RAN BETWEEN FRAMES (ui/long-tasks.js): the owner's iPhone stall rows ("the page was BUSY", no long frame)
// named nothing — the busy stretch was between frames, where Safari timed only its timers. Now every callback outside a frame is stamped past
// RAN_MS and a stall's row lists what ran in the 3 s before its gap through its end, with its REAL ms, + the ms nothing claimed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ranMark, ranAround, ranLines, ranTop, RAN_MS, RAN_BEFORE, listen, causeState } from '../js/ui/long-tasks.js';

test('a stamp only past RAN_MS; the ring keeps its last seconds', () => {
  const L = [];
  ranMark('timer', 'a', 1000, RAN_MS - 1, L);
  assert.equal(L.length, 0);
  ranMark('timer', 'b', 1000, RAN_MS, L);
  ranMark('event', 'c', 20000, 30, L);   // 19 s later: the first one is past the ring's window
  assert.deepEqual(L.map(x => x.name), ['c']);
});

test('ranAround: the stamps in the 3 s before the gap + in it, the gap covered once (overlaps merged), the rest UNNAMED', () => {
  const L = [];
  ranMark('timer', 'too early', 10000 - RAN_BEFORE - 500, 100, L);       // ends before the window
  ranMark('interval', '1000: tick', 9000, 40, L);                       // in the 3 s before
  ranMark('event', 'message WebSocket: onmessage', 10000, 1200, L);     // the gap's first 1200 ms
  ranMark('turn', 'xmas-wire', 10500, 300, L);                          // nested inside the socket's (merged, not counted twice)
  const r = ranAround(10000, 11716, L);
  assert.deepEqual(r.list.map(x => x.name), ['1000: tick', 'message WebSocket: onmessage', 'xmas-wire']);
  assert.equal(r.named, 1200);
  assert.equal(r.unnamed, 516);
  assert.equal(ranTop(10000, 11716, L), 'event message WebSocket: onmessage');
});

test('ranLines: the REAL ms on every item (never a bucket), the unnamed ms, ≤ max lines', () => {
  const L = [];
  ranMark('event', 'pointerdown Window: unlock', 23100, 1653, L);
  ranMark('timer', '0: x', 22000, 17, L);
  const lines = ranLines(23100, 24816, L);
  assert.ok(lines.length <= 3);
  assert.match(lines[0], /^gap 1716 ms from 23\.1 s up · named 1653 ms · unnamed 63 ms$/);
  assert.match(lines[1], /22\.00 s timer 0: x 17 ms · 23\.10 s event pointerdown Window: unlock 1653 ms/);
  // nothing ran: the line says so
  assert.match(ranLines(5000, 6600, [])[1], /nothing ≥ 16 ms/);
  assert.match(ranLines(5000, 6600, [])[0], /unnamed 1600 ms/);
  // many items wrap onto at most `max` lines
  const M = []; for (let i = 0; i < 30; i++) ranMark('timer', `${i}: a-long-name-for-the-wrap-check`, 9000 + i * 30, 20 + i, M);
  const ml = ranLines(9000, 11000, M);
  assert.equal(ml.length, 3);
  assert.ok(ml.every(l => l.length <= 240), ml.map(l => l.length).join());
  // no line looks like a stack frame (errlog's place is the first "url:line:col")
  assert.ok(ml.every(l => !/https?:\/\/[^\s)]+?:\d+:\d+/.test(l)));
});

test('listen() (the Safari path): a slow listener / timer / on-handler is stamped; removeEventListener + once still work', async () => {
  class ET2 extends EventTarget {}
  class WS { set onmessage(fn) { this._m = fn; } get onmessage() { return this._m; } }
  Object.defineProperty(WS.prototype, 'onmessage', { configurable: true, enumerable: true, ...Object.getOwnPropertyDescriptor(WS.prototype, 'onmessage') });
  const win = new ET2();
  win.EventTarget = ET2; win.WebSocket = WS; win.PerformanceObserver = null;
  win.setTimeout = setTimeout; win.setInterval = setInterval;
  listen(win);
  const spin = ms => { const t = performance.now(); while (performance.now() - t < ms) { /* busy */ } };
  const t = new ET2();
  let n = 0;
  const slow = () => { n++; spin(25); };
  t.addEventListener('message', slow);
  t.addEventListener('message', slow);            // the same listener twice = once (the browser's rule, kept)
  t.dispatchEvent(new Event('message'));
  assert.equal(n, 1);
  t.removeEventListener('message', slow);
  t.dispatchEvent(new Event('message'));
  assert.equal(n, 1, 'removeEventListener finds the wrapper');
  let o = 0; t.addEventListener('ping', () => { o++; }, { once: true });
  t.dispatchEvent(new Event('ping')); t.dispatchEvent(new Event('ping'));
  assert.equal(o, 1, 'once still once');
  const s = { handleEvent() { o++; } }; t.addEventListener('obj', s); t.dispatchEvent(new Event('obj')); assert.equal(o, 2, 'an object listener passes through');
  const w = new WS(); w.onmessage = function () { spin(20); return this; };
  assert.equal(w.onmessage.call(w), w, 'an on-handler keeps its this');
  await new Promise(r => win.setTimeout(function later() { spin(18); r(); }, 0));
  const names = causeState().ran.map(x => `${x.k} ${x.name}`);
  assert.ok(names.some(x => /^event message ET2: slow$/.test(x)), names.join(' | '));
  assert.ok(names.some(x => /^on WebSocket\.onmessage:/.test(x)), names.join(' | '));
  assert.ok(names.some(x => /^timer 0: later$/.test(x)), names.join(' | '));
});
