// BOT BLITZ — WHO GOES HOW FAR (docs/botblitz.md "THE AUTOPILOT" + "THE HUNT"): whole runs of the careful bot and of the human-like player (js/games/botblitz/bot.js).
// A file of its own: these are the long ones. The rules, one by one: tests/botblitz-engine.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, steer, isOver, hashOf, scoreOf } from '../js/games/botblitz/engine.js';
import { SPEED, TICK_HZ, GATE_FIRST, GATE_EVERY } from '../js/games/botblitz/tuning.js';
import { autopilot, createHuman, BEN } from '../js/games/botblitz/bot.js';

const auto = (seed, opt) => { const run = createRun({ seed }); while (!isOver(run)) { steer(run, autopilot(run, opt)); step(run); } return run; };

test('THE MATH IS THE GAME: 95 % right goes further than 75 %, that further than 55 % (P3E: by the score too); always the + side or always the locked side is worse than doing the sums; nobody dies in the safe opening', () => {
  const med = opt => { const L = Array.from({ length: 61 }, (_, i) => auto(`r${i}`, opt)), of = f => L.map(f).sort((p, q) => p - q), t = of(r => r.t / TICK_HZ); assert.ok(t[0] > (GATE_FIRST + 3 * GATE_EVERY) / SPEED / TICK_HZ); return [t.reduce((p, q) => p + q) / 61, of(scoreOf)[30]]; };
  const R = [{ rule: 0.95 }, { rule: 0.75 }, { rule: 0.55 }, { rule: 'live' }, { rule: 'lock' }].map(med), [a, b, c, plus, lock] = R.map(r => r[0]), [A, B, C, Plus, Lock] = R.map(r => r[1]), all = JSON.stringify(R.map(r => r.map(Math.round)));
  assert.ok(a > 1.1 * b && b > 1.05 * c && a > 1.15 * plus && a > 1.05 * lock && c > 55, all); assert.ok(A > 1.25 * B && B > C && A > 1.25 * Plus && A > 1.25 * Lock, all);
});

const lives = (opt, n) => Array.from({ length: n }, (_, i) => { const run = createRun({ seed: `hunt-${i}` }), H = createHuman(opt); while (!isOver(run)) { steer(run, H(run)); step(run); } return { t: run.t / TICK_HZ, by: run.by }; }).sort((p, q) => p.t - q.t), m = L => L[L.length >> 1].t, most = L => { const n = {}; for (const { by } of L) n[by] = (n[by] || 0) + 1; return Math.max(...Object.values(n)) / L.length; };
test('BEN (P3E, one of the two the game is tuned with): his typical run is 3:20 to 3:55 (P4C), at most half go past 4:00 (where THE BOSS stands), none ends before a minute, gray steel ends two in three, never more', () => {
  const L = lives(BEN, 121), over = L.filter(q => q.t > 240).length / 121, mean = L.reduce((p, q) => p + Math.min(q.t, 240), 0) / 121, say = `${m(L)} s, ${mean} on average · ${over} past 4:00 · ${most(L)}`;
  // (his runs end in clumps, at the avalanches: the middle one of only 121 jumps between 2:48 and 3:27, the average does not. A run counts up to 4:00, where THE BOSS stands: with his two minutes in it the same code gave 218 or 244 s, by which 121 seeds were asked; so it gives 212 – 214 on any of them: P4B, 191 – 202 before. 500 runs: scripts/botblitz-hunt.mjs)
  assert.ok(mean > 203 && mean < 222 && m(L) > 200 && m(L) < 235, say); assert.ok(over > 0.25 && over < 0.5, say); assert.ok(L[1].t >= 60, `${L[1].t}`); assert.ok(most(L) < 0.7, say);   // (P4C, on purpose: THE EVEN SHUFFLE puts more avalanches early — steel ends 67 % of his 500 runs, 59 % before; the same line as the human's)
});
test('THE HUMAN (P3B; the other one): his typical run is 2:10 to 2:50 (P4B), hardly any is dead before a minute; dodging everything goes clearly further, never dodging clearly less far', () => {
  const h = lives({}, 81), all = lives({ blind: 0 }, 41), none = lives({ blind: 10 }, 41), say = `${[h, all, none].map(L => Math.round(m(L)))}`;
  assert.ok(m(h) > 130 && m(h) < 170, say); assert.ok(h[6].t >= 60, `a twelfth is gone by ${h[6].t}`); assert.ok(most(h) < 0.7, `${most(h)}`); assert.ok(m(all) > 1.15 * m(h) && m(none) < 0.85 * m(h), say);
  const a = createRun({ seed: 'same' }), b = createRun({ seed: 'same' }), A = createHuman({ who: 'x' }), B = createHuman({ who: 'x' }); for (let i = 0; i < 3000; i++) { steer(a, A(a)); step(a); steer(b, B(b)); step(b); } assert.equal(hashOf(a), hashOf(b), 'the same hand, the same run');
});
