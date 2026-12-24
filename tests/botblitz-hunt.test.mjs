// BOT BLITZ — WHO GOES HOW FAR (docs/botblitz.md "THE AUTOPILOT" + "THE HUNT"): whole runs of the careful bot and of the human-like player (js/games/botblitz/bot.js).
// A file of its own: these are the long ones. The rules, one by one: tests/botblitz-engine.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, steer, isOver, hashOf } from '../js/games/botblitz/engine.js';
import { SPEED, TICK_HZ, GATE_FIRST, GATE_EVERY } from '../js/games/botblitz/tuning.js';
import { autopilot, createHuman } from '../js/games/botblitz/bot.js';

const auto = (seed, opt) => { const run = createRun({ seed }); while (!isOver(run)) { steer(run, autopilot(run, opt)); step(run); } return run; };

test('THE MATH IS THE GAME: 95 % right goes further than 75 %, that further than 55 %; always the + side or (P3C: the ÷ of two reds is right every second time) always the locked side is worse than doing the sums; nobody dies in the safe opening', () => {
  const med = opt => { const L = Array.from({ length: 41 }, (_, i) => auto(`r${i}`, opt).t / TICK_HZ).sort((p, q) => p - q); assert.ok(L[0] > (GATE_FIRST + 3 * GATE_EVERY) / SPEED / TICK_HZ); return L[20]; };
  const [a, b, c, plus, lock] = [{ rule: 0.95 }, { rule: 0.75 }, { rule: 0.55 }, { rule: 'live' }, { rule: 'lock' }].map(med), all = `${[a, b, c, plus, lock].map(Math.round)}`;
  assert.ok(a > 1.2 * b && b > 1.2 * c && a > 1.5 * plus && a > 1.1 * lock && c > 55, all);
});

test('THE HUMAN (P3B, what the game is tuned with): his median run is about 2:30, nobody is dead before a minute; dodging everything goes clearly further, never dodging clearly less far', () => {
  const lives = (blind, n) => Array.from({ length: n }, (_, i) => { const run = createRun({ seed: `hunt-${i}` }), H = createHuman({ blind }); while (!isOver(run)) { steer(run, H(run)); step(run); } return run.t / TICK_HZ; }).sort((p, q) => p - q);
  const h = lives(3, 81), all = lives(0, 31), none = lives(10, 31), m = L => L[L.length >> 1], say = `${[h, all, none].map(L => Math.round(m(L)))}`;
  assert.ok(m(h) > 130 && m(h) < 180, say); assert.ok(h[8] >= 60, `a tenth is gone by ${h[6]}`); assert.ok(m(all) > 1.3 * m(h) && m(none) < 0.85 * m(h), say);
  const a = createRun({ seed: 'same' }), b = createRun({ seed: 'same' }), A = createHuman({ who: 'x' }), B = createHuman({ who: 'x' }); for (let i = 0; i < 3000; i++) { steer(a, A(a)); step(a); steer(b, B(b)); step(b); } assert.equal(hashOf(a), hashOf(b), 'the same hand, the same run');
});
