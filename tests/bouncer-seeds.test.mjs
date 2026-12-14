// THE BOUNCER B1 — THE SWEEP (docs/bouncer.md "THE PROOFS"): 250 seeded nights, every bot, the night's own house rule and every forced
// one, the daily's count and B4's match clock — REPLAY = LIVE on every one (the flat log and the packed line), three strikes end every
// run, and nothing a run does ever breaks the line's own rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, resetRun, tick, replay, resultOf, logOf, isOver, packLog, unpackLog, MODE_CLOCK, MODE_COUNT, END_STRIKES, EV_RIGHT, EV_WRONG, EV_SLOW } from '../js/games/bouncer/engine.js';
import { createBot, resetBot, botInput, SKILLS, SKILL_IDS } from '../js/games/bouncer/bot.js';
import { HOUSES, FAMILIES } from '../js/games/bouncer/night.js';
import { TUNE, CEILING_TICKS } from '../js/games/bouncer/tuning.js';

const seedOf = n => (Math.imul(n + 1, 2654435761) ^ 0x5eed) >>> 0;

test('250 nights × the five bots: replay = live (the log + the packed line); every run ends on its third strike; the counts add up', () => {
  const R = createRun(), V = createRun(), B = createBot('decent', 1);
  let runs = 0, calls = 0;
  for (let s = 0; s < 250; s++) {
    const seed = seedOf(s), skill = SKILL_IDS[s % 5];
    const conf = { house: s % 4 === 0 ? s % HOUSES.length : -1, family: s % 4 === 0 ? (s >> 2) % FAMILIES.length : -1, mode: s % 7 === 3 ? MODE_CLOCK : MODE_COUNT, take: s % 11 === 5 ? 2 : 0 };
    resetRun(R, seed, conf); B.S = SKILLS[skill]; resetBot(B, seed ^ s);
    let rights = 0, wrongs = 0, slows = 0, last = 0;
    while (!isOver(R)) {
      tick(R, botInput(B, R));
      if (R.ev & EV_RIGHT) rights++; if (R.ev & EV_WRONG) wrongs++; if (R.ev & EV_SLOW) slows++;
      assert.ok(R.score >= last); last = R.score;
    }
    const r = resultOf(R), log = logOf(R);
    assert.equal(r.cause, END_STRIKES); assert.ok(r.endTick < CEILING_TICKS);
    assert.deepEqual([r.rights, r.wrongs, r.slows], [rights, wrongs, slows]);
    assert.equal(r.wrongs + r.slows, TUNE.strikes); assert.equal(r.guests, r.rights + r.wrongs + r.slows); assert.equal(r.lets + r.aways, r.rights + r.wrongs);
    assert.equal(log.length, (r.rights + r.wrongs) * 3);
    for (let k = 5; k < log.length; k += 3) assert.ok(log[k] - log[k - 3] >= 1 && log[k - 2] >= log[k - 5], 'ticks rise, the guests never go back');
    assert.deepEqual(replay(seed, log, conf, V), { ok: true, ...r }, `seed ${seed} (${skill}, ${JSON.stringify(conf)})`);
    assert.deepEqual(replay(seed, unpackLog(packLog(log)), conf, V), { ok: true, ...r });
    runs++; calls += log.length / 3;
  }
  assert.equal(runs, 250); assert.ok(calls > 20000, `${calls} calls replayed`);
});
