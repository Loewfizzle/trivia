// BREACH P2 + P3 — THE ENGINE (js/games/breach/engine.js — docs/breach.md "THE ENGINE"): pure, deterministic, integers; the owner's rules
// (docs/games/plan.md "BREACH — P2 PLAYABLE" + "BREACH — P3 THE ENDINGS + THE SOUND": LAYER 15, 150 taps, the steps at 5 · 9 · 13, THE GRACE,
// the line between rounds). A replay (seed + timed events) must give the same run every time: P4's server judges with it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONFIG, configWith, codeOf, newRun, start, tap, leave, back, advance, replay, step, scoreOf, pointsOf, playMs, lengthOf,
  roundsOf, totalTaps, stepOf, speedOf, viewOf, litAt, graceOf, judgedAt } from '../js/games/breach/engine.js';
import { playBot } from '../scripts/breach-sim.mjs';

/** plays round after round perfectly from `s` (the next key `gap` ms after the last) until round `upTo` is reached / the run ends */
function perfect(s, upTo = 99, gap = 400) {
  while (s.phase !== 'locked' && s.phase !== 'granted' && s.round < upTo) {
    if (s.phase === 'line') { s = advance(s, s.at + s.cfg.lineMs); continue; }
    if (s.phase === 'play') { s = advance(s, s.at + playMs(lengthOf(s.round), s.cfg)); continue; }
    if (s.phase === 'clear') { s = advance(s, s.at + s.cfg.clearMs); continue; }
    if (s.phase !== 'input') break;
    let now = s.last; const n = lengthOf(s.round);
    for (let i = s.idx; i < n; i++) { now += gap; s = tap(s, s.code[i], now); }
  }
  return s;
}
const inPlay = s => (s.phase === 'line' ? advance(s, s.at + s.cfg.lineMs) : s);
const inInput = s => { s = inPlay(s); return advance(s, s.at + playMs(lengthOf(s.round), s.cfg)); };

test('THE ONE CONFIG: the owner\'s numbers — LAYER 15 the ONE length (3 → 17 symbols, 150 taps), 5 s a tap, the warning at 3 s, THE GRACE 150 ms, ONE return, the speed steps at 5 · 9 · 13', () => {
  assert.equal(CONFIG.start, 3); assert.equal(CONFIG.layers, 15); assert.equal(CONFIG.max, 17); assert.equal(roundsOf(), 15); assert.equal(totalTaps(), 150);
  assert.equal(CONFIG.tapMs, 5000); assert.equal(CONFIG.warnMs, 3000); assert.equal(CONFIG.graceMs, 150); assert.equal(CONFIG.returns, 1); assert.equal(CONFIG.maxRepeat, 2);
  assert.deepEqual(CONFIG.steps, [5, 9, 13]); assert.equal(CONFIG.speeds.length, 4);
  assert.ok(Object.isFrozen(CONFIG) && Object.isFrozen(CONFIG.speeds), 'the one config is never changed in place (the panel overrides a copy)');
  for (const v of [CONFIG.tapMs, CONFIG.warnMs, CONFIG.graceMs, CONFIG.bootMs, CONFIG.leadMs, CONFIG.clearMs, CONFIG.lineMs, ...CONFIG.speeds.flatMap(s => [s.lit, s.gap])]) assert.ok(Number.isInteger(v));
  // THE LENGTH is ONE number: the final layer — the longest code, the rounds, the taps + the points all follow it
  const c = configWith({ layers: 8, tapMs: 4000.4 }); assert.equal(c.max, 10); assert.equal(roundsOf(c), 8); assert.equal(c.tapMs, 4000); assert.equal(totalTaps(c), 3 + 4 + 5 + 6 + 7 + 8 + 9 + 10);
  assert.equal(configWith({ max: 10 }).layers, 8, 'a P2 phone\'s kept code LENGTH reads as its last layer');
  assert.equal(configWith({ layers: 12 }).max, 14); assert.equal(pointsOf(totalTaps(configWith({ layers: 12 })), configWith({ layers: 12 })), 100);
  assert.throws(() => configWith({ layers: 0 }));
});

test('THE ENGINE IS PURE: no DOM, no clock, no Math.random — integers only (the points in BigInt)', () => {
  const src = readFileSync(new URL('../js/games/breach/engine.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(src, /Math\.random|Date\.|performance|window|document|setTimeout|requestAnimationFrame|Math\.pow|\*\*\s*0?\./);
  assert.doesNotMatch(src, /^\s*import /m, 'it imports nothing');
});

test('THE CODE: seeded, the same for the same seed, 0 … 5, NEVER the same symbol three times in a row (twice is fine)', () => {
  assert.deepEqual(codeOf(12345), codeOf(12345)); assert.notDeepEqual(codeOf(12345), codeOf(12346));
  let twice = 0;
  for (let seed = 0; seed < 30000; seed++) {
    const c = codeOf(seed * 2654435761);
    assert.equal(c.length, 17);
    for (let j = 0; j < c.length; j++) {
      assert.ok(Number.isInteger(c[j]) && c[j] >= 0 && c[j] < 6);
      if (j >= 2) assert.ok(!(c[j] === c[j - 1] && c[j] === c[j - 2]), `seed ${seed}: three in a row at ${j}`);
      if (j >= 1 && c[j] === c[j - 1]) twice++;
    }
  }
  assert.ok(twice > 30000, 'a symbol twice in a row does happen');
  const counts = new Array(6).fill(0); for (let seed = 0; seed < 5000; seed++) for (const k of codeOf(seed)) counts[k]++;
  for (const n of counts) assert.ok(Math.abs(n / (5000 * 17) - 1 / 6) < 0.01, 'every key about as often');
  const s = newRun(7); assert.equal(s.round, 0); assert.equal(lengthOf(0), 3); assert.equal(lengthOf(14), 17);
});

test('THE SPEED STEPS: after the 5th, 9th and 13th signal (no step at 17 — the longest code is 17); each step faster; the playback timeline', () => {
  assert.deepEqual([3, 4, 5, 6, 9, 10, 13, 14, 17].map(n => stepOf(n)), [0, 0, 0, 1, 1, 2, 2, 3, 3]);
  for (let i = 1; i < CONFIG.speeds.length; i++) assert.ok(CONFIG.speeds[i].lit < CONFIG.speeds[i - 1].lit && CONFIG.speeds[i].gap <= CONFIG.speeds[i - 1].gap);
  const sp = speedOf(3); assert.equal(playMs(3), CONFIG.leadMs + 3 * sp.lit + 2 * sp.gap);
  const s = inPlay(start(newRun(99), 1000 - CONFIG.bootMs - CONFIG.lineMs));
  assert.equal(s.phase, 'play'); assert.equal(s.at, 1000);
  assert.equal(litAt(s, 0), -1, 'the lead is dark'); assert.equal(litAt(s, CONFIG.leadMs), s.code[0]);
  assert.equal(litAt(s, CONFIG.leadMs + sp.lit - 1), s.code[0]); assert.equal(litAt(s, CONFIG.leadMs + sp.lit), -1, 'ONE KEY LIT AT A TIME: a gap between two');
  assert.equal(litAt(s, CONFIG.leadMs + sp.lit + sp.gap), s.code[1]); assert.equal(litAt(s, playMs(3)), -1);
  assert.equal(viewOf(s, 1000 + CONFIG.leadMs + 5).lit, s.code[0]);
});

test('A RUN OPENS WITH THE BOOT, THEN LAYER 01\'s LINE; BETWEEN ROUNDS: CLEAR (the slam) -> the next LINE -> the beat -> the playback (the owner\'s order, fixed times)', () => {
  let s = start(newRun(5), 1000);
  assert.equal(s.phase, 'line'); assert.equal(s.at, 1000 + CONFIG.bootMs, 'the line types after the boot');
  assert.equal(tap(s, s.code[0], 1500).phase, 'line', 'a tap in the boot or the line does nothing');
  s = advance(s, s.at + CONFIG.lineMs - 1); assert.equal(s.phase, 'line');
  s = advance(s, s.at + CONFIG.lineMs); assert.equal(s.phase, 'play'); assert.equal(s.at, 1000 + CONFIG.bootMs + CONFIG.lineMs);
  assert.equal(litAt(s, CONFIG.leadMs - 1), -1, 'the beat (leadMs) before the first key'); assert.equal(CONFIG.leadMs, 300);
  s = inInput(s); for (let i = 0; i < 3; i++) s = tap(s, s.code[i], s.last + 300);
  assert.equal(s.phase, 'clear'); assert.equal(s.round, 0, 'CLEAR: still the cleared round (the bar slams full)');
  const c = s.at; s = advance(s, c + CONFIG.clearMs); assert.equal(s.phase, 'line'); assert.equal(s.round, 1, 'then the NEXT round\'s line');
  s = advance(s, c + CONFIG.clearMs + CONFIG.lineMs); assert.equal(s.phase, 'play'); assert.equal(s.round, 1);
  assert.equal(CONFIG.clearMs + CONFIG.lineMs + CONFIG.leadMs, 2500, 'the last good tap to the next code\'s first key: 2.5 s');
});

test('THE GRACE: a tap in the last 150 ms of the LAST key\'s light = the FIRST answer (judged at the playback\'s end); -151 ms does nothing, -149 ms counts; the replay agrees', () => {
  const base = inPlay(start(newRun(41), 0)), g = graceOf(base), e = base.at + playMs(3);
  assert.equal(g.end, e); assert.equal(g.from, e - 150);
  const early = tap(base, base.code[0], e - 151); assert.equal(early.phase, 'play'); assert.equal(early.idx, 0); assert.equal(scoreOf(early), 0, '-151 ms: ignored');
  const held = tap(base, base.code[0], e - 149); assert.equal(held.phase, 'input'); assert.equal(held.idx, 1, '-149 ms: the first answer'); assert.equal(held.last, e, 'judged at the playback\'s end (the clock starts there)');
  assert.equal(tap(base, base.code[0], e - 150).idx, 1, '-150 ms: inside');
  const wrong = tap(base, (base.code[0] + 1) % 6, e - 100); assert.equal(wrong.end, 'wrong'); assert.equal(wrong.endAt, e, 'a WRONG key in the grace is wrong too');
  const two = tap(held, held.code[1], e - 60); assert.equal(two.idx, 2, 'a second tap still in the window (nothing told past the end) is held too');
  const told = tap(advance(held, e + 20), held.code[1], e - 60); assert.equal(told.idx, 1, 'once the run was told past the end, an earlier time is the past');
  assert.equal(judgedAt(base, e - 151), -1); assert.equal(judgedAt(base, e - 149), e); assert.equal(judgedAt(base, e + 5), e + 5);
  // the grace is the LAST key's: a key lit only 100 ms keeps its window to its own light
  const short = inPlay(start(newRun(41, configWith({ speeds: CONFIG.speeds.map(() => ({ lit: 100, gap: 50 })) })), 0)), gs = graceOf(short);
  assert.equal(gs.end - gs.from, 100);
  const ev = [{ t: 'start', at: 0 }, { t: 'tap', k: base.code[0], at: e - 149 }, { t: 'tap', k: base.code[1], at: e + 400 }, { t: 'tap', k: base.code[2], at: e + 800 }];
  const r = replay(41, ev); assert.equal(r.phase, 'clear'); assert.equal(scoreOf(r), 3);
  assert.deepEqual(replay(41, ev.flatMap(x => [{ t: 'tick', at: x.at - 1 }, x])), { ...r, t: r.t }, 'the replay with ticks between gives the same run');
});

test('A TAP DURING THE PLAYBACK DOES NOTHING (before THE GRACE); the clock starts when the code has finished playing', () => {
  let s = inPlay(start(newRun(5), 0)); const p0 = s.at;
  const before = s; s = tap(s, s.code[0], p0 + CONFIG.leadMs + 10);
  assert.equal(s.phase, 'play'); assert.equal(s.idx, 0); assert.equal(scoreOf(s), 0); assert.equal(s.round, before.round);
  s = tap(s, (s.code[0] + 1) % 6, p0 + CONFIG.leadMs + 20); assert.equal(s.phase, 'play', 'even a WRONG key in the playback is nothing');
  s = advance(s, p0 + playMs(3)); assert.equal(s.phase, 'input'); assert.equal(s.last, p0 + playMs(3), 'the clock runs from the playback\'s end');
});

test('THE TAP CLOCK: 5 s a tap — a tap AT the deadline counts, 1 ms past it is LOCKED OUT; the warning from 3 s; each good tap resets it', () => {
  let s = inInput(start(newRun(11), 0)); const e = s.last;
  assert.equal(viewOf(s, e + 2999).warn, false); assert.equal(viewOf(s, e + 3000).warn, true); assert.equal(viewOf(s, e + 3000).left, 2000);
  const edge = tap(s, s.code[0], e + 5000); assert.equal(edge.phase, 'input'); assert.equal(edge.idx, 1, 'AT the deadline: it counts');
  const late = tap(s, s.code[0], e + 5001); assert.equal(late.phase, 'locked'); assert.equal(late.end, 'clock'); assert.equal(late.endAt, e + 5000); assert.equal(scoreOf(late), 0);
  assert.equal(advance(s, e + 5000).phase, 'input'); assert.equal(advance(s, e + 5001).end, 'clock', 'no tap at all: the clock alone locks it');
  let t = tap(s, s.code[0], e + 4000); t = tap(t, t.code[1], e + 8900); assert.equal(t.idx, 2, 'each good tap restarts the 5 s');
  assert.equal(advance(t, e + 8900 + 5001).end, 'clock');
});

test('ONE LIFE: a wrong key ends the run at once; the score keeps the good taps before it', () => {
  let s = inInput(start(newRun(21), 0)); const e = s.last;
  s = tap(s, s.code[0], e + 300); s = tap(s, (s.code[1] + 1) % 6, e + 600);
  assert.equal(s.phase, 'locked'); assert.equal(s.end, 'wrong'); assert.equal(scoreOf(s), 1); assert.equal(s.wrong, (s.code[1] + 1) % 6);
  const after = tap(s, s.code[1], e + 900); assert.equal(after.phase, 'locked', 'over is over'); assert.equal(scoreOf(after), 1); assert.equal(advance(s, e + 99999).phase, 'locked');
});

test('ONE FREE RETURN: the first leave replays THAT round from its start (its best attempt counts once); the second leave = LOCKED OUT', () => {
  let s = perfect(start(newRun(31), 0), 2);  // round 2 (LAYER 03, 5 symbols) is playing
  s = inInput(s); assert.equal(s.round, 2); assert.equal(scoreOf(s), 3 + 4);
  s = tap(s, s.code[0], s.last + 300); s = tap(s, s.code[1], s.last + 300); s = tap(s, s.code[2], s.last + 300); assert.equal(scoreOf(s), 3 + 4 + 3);
  s = leave(s, s.last + 100); assert.equal(s.phase, 'away'); assert.equal(s.returns, 1);
  assert.equal(advance(s, s.t + 600000).phase, 'away', 'AWAY: no clock runs while gone');
  const away = tap(s, s.code[3], s.t + 10); assert.equal(away.phase, 'away', 'a tap while away does nothing'); assert.equal(scoreOf(away), scoreOf(s));
  s = back(s, s.t + 60000); assert.equal(s.phase, 'line'); assert.equal(s.round, 2, 'THAT round replays (from its line)'); assert.equal(s.idx, 0);
  s = inInput(s); s = tap(s, s.code[0], s.last + 300); assert.equal(scoreOf(s), 3 + 4 + 3, 'the replay\'s first taps do not count twice');
  for (let i = 1; i < 5; i++) s = tap(s, s.code[i], s.last + 300);
  assert.equal(s.phase, 'clear'); assert.equal(scoreOf(s), 3 + 4 + 5);
  // a leave in CLEAR replays the round that was NEXT … and a second leave ends the run
  let c = leave(s, s.last + 50); assert.equal(c.end, 'left', 'the second leave in the same run = LOCKED OUT'); assert.equal(c.phase, 'locked');
  let f = perfect(start(newRun(31), 0), 1); f = inInput(f); for (let i = 0; i < 4; i++) f = tap(f, f.code[i], f.last + 300);
  assert.equal(f.phase, 'clear'); f = leave(f, f.last + 100); f = back(f, f.t + 5000); assert.equal(f.round, 2, 'away in the breath: the next round plays from its start');
  assert.equal(leave(start(newRun(1), 0), 10).phase, 'away', 'a leave during the boot / the very first line counts too');
  assert.equal(leave(newRun(1), 10).phase, 'idle', 'before the run starts: nothing'); assert.equal(back(newRun(1), 10).phase, 'idle');
  const two = configWith({ returns: 2 }); let g = leave(start(newRun(1, two), 0), 10); g = back(g, 20); g = leave(g, 30); assert.equal(g.phase, 'away', 'the number of returns is a config number');
});

test('THE SCORE + THE POINTS at every round: 10 + 89 × (taps / 150)^0.6, rounded EXACTLY; 100 only for the whole code', () => {
  for (let t = 0; t < 150; t++) {
    const want = Math.round(10 + 89 * Math.pow(t / 150, 0.6)), got = pointsOf(t);
    assert.ok(Math.abs(got - want) <= (Math.abs((10 + 89 * Math.pow(t / 150, 0.6)) % 1 - 0.5) < 1e-9 ? 1 : 0), `${t} taps: ${got} (the float says ${want})`);
    assert.ok(got < 100, `${t} taps is not the whole code`); if (t) assert.ok(got >= pointsOf(t - 1), 'farther always scores at least as well');
  }
  assert.equal(pointsOf(0), 10); assert.equal(pointsOf(150), 100); assert.equal(pointsOf(149), 99); assert.equal(pointsOf(9999), 100);
  // out at the start of the n-symbol round (every round before it whole), on the 150-tap code
  const before = n => { let t = 0; for (let k = 3; k < n; k++) t += k; return t; };
  assert.deepEqual([4, 8, 10, 12, 15, 17].map(n => before(n)), [3, 25, 42, 63, 102, 133]);
  assert.deepEqual([4, 8, 10, 12, 15, 17].map(n => pointsOf(before(n))), [19, 40, 51, 63, 81, 93]);
  // every round, played perfectly: the score is every tap so far
  let s = start(newRun(77), 0), sum = 0;
  for (let r = 0; r < 15; r++) {
    s = perfect(s, r + 1); sum += lengthOf(r);
    if (r < 14) { assert.equal(s.round, r + 1); assert.equal(scoreOf(s), sum, `after LAYER ${r + 1}`); }
  }
});

test('A FULL RUN: 15 layers, 150 taps, GRANTED, 100 points; nothing after it', () => {
  const s = perfect(start(newRun(2026), 0));
  assert.equal(s.phase, 'granted'); assert.equal(s.end, 'granted'); assert.equal(s.round, 14); assert.equal(scoreOf(s), 150); assert.equal(pointsOf(scoreOf(s)), 100);
  assert.ok(s.endAt / 60000 > 2 && s.endAt / 60000 < 3.2, `a perfect run (0.4 s a tap) takes ${(s.endAt / 60000).toFixed(2)} min (the owner: ~2.5)`);
  const after = tap(s, 0, s.t + 100); assert.equal(after.phase, 'granted'); assert.equal(scoreOf(after), 150); assert.equal(advance(s, s.t + 1e7).phase, 'granted');
});

test('THE REPLAY: seed + the timed events give the same run every time — bots, leaves, stalls, ticks in between', () => {
  for (let i = 0; i < 400; i++) {
    const seed = (i * 2246822519) >>> 0, { s, ev } = playBot(seed, i + 1);
    assert.deepEqual(replay(seed, ev), s, `bot ${i}`);
    const ticked = ev.flatMap(e => [{ t: 'tick', at: e.at - 1 }, e]);         // being told the time more often changes nothing
    assert.deepEqual({ ...replay(seed, ticked), t: 0 }, { ...s, t: 0 });
  }
  assert.throws(() => step(newRun(1), { t: 'nope', at: 0 }));
  assert.equal(advance(advance(start(newRun(3), 1000), 2000), 1500).t, 2000, 'the past is never re-told');
});
