// YESTERDAY's RUN FINISHED AFTER TODAY'S FIRST PLAY (THE DAILIES — BUG HUNT, Dec 21; found by the cold review): the dailies offer an unfinished run back past
// 4 am; finishing it second used to leave the night "missed" — the streak broken, or a freeze gone. js/core/streak.js#streakPlay, PURE.
import test from 'node:test';
import assert from 'node:assert/strict';
import { streakPlay, dayOf, dayNum } from '../js/core/streak.js';
const D = i => dayOf(dayNum('d20261221') + i);
const play = (st, ...days) => days.reduce((s, d) => streakPlay(s, D(d)).st, st);
const nights = n => { let st = null; for (let i = -n; i < 0; i++) st = streakPlay(st, D(i)).st; return st; };
const pick = s => ({ n: s.n, d: s.d, f: s.f, fn: s.fn, w: s.w, b: s.b });

test('the same nights in either order = the same streak: with no freeze left (a break) and with one (a freeze given back)', () => {
  for (const len of [2, 6, 30]) for (const f of [0, 1, 2]) {
    const st = { ...nights(len), f };
    assert.deepEqual(pick(play(st, 1, 0)), pick(play(st, 0, 1)), `${len} nights, ${f} freezes`);
    assert.deepEqual(pick(play(st, 1, 0, 2)), pick(play(st, 0, 1, 2)), '… and the night after');
  }
});
test('nothing is paid twice: no milestone passed again, the late night once only, a second late game changes nothing', () => {
  const st = { ...nights(30), f: 0 }, a = streakPlay(st, D(1)); assert.deepEqual(a.ev.broke, { lost: 30 });
  const b = streakPlay(a.st, D(0)); assert.equal(b.st.n, 32); assert.deepEqual(b.ev.milestones, []);
  assert.deepEqual(streakPlay(b.st, D(0)).st, b.st);
});
test('only THAT night: a night further back, a longer gap, a clock from the past change nothing', () => {
  const st = { ...nights(10), f: 0 }, late = play(st, 1);
  assert.deepEqual(pick(streakPlay(late, D(-20)).st), pick(late));
  const gap = play(st, 2);   // (two nights missed: the run was lost on the first of them)
  assert.deepEqual(pick(streakPlay(gap, D(1)).st), pick(gap));
});
