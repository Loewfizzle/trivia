// BOT BLITZ — THE SOUND (docs/botblitz.md "THE SOUND"): the files against their list, the mix's numbers, the ding's climb, what plays when over real runs, the ears that
// only read the run, and the player on a stand-in audio engine (its rate limits, voices, priorities, duck, the leave, a missing file). What it SOUNDS like: the owner's ears.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SET, SET_V, LATER } from '../js/games/botblitz/sfx-set.js';
import { MIX, CLASSES, DUCK, VOICES, SAY, WARN, BIG, DING, FOE, GUN, TOP, ceiling, noteOf, rateOf, gunEvery, lin, DING_GAP, RED_NOTES, BLUE_NOTES } from '../js/games/botblitz/mix.js';
import { CUES } from '../js/games/botblitz/cues.js';
import { createEars, metalOf } from '../js/games/botblitz/ears.js';
import { createSound, LATE_MS } from '../js/games/botblitz/sound.js';
import { createSfx } from '../js/games/botblitz/sfx.js';
import { createRun, steer, step, hashOf, isOver, isLive } from '../js/games/botblitz/engine.js';
import { autopilot } from '../js/games/botblitz/bot.js';
import { TOUR_SEED, ONLY } from '../js/games/botblitz/course.js';
import { STEEL, LIT, UFO, BRUTE, UF, BR, ROGUES, ROCK, SHIELD, MINIGUN, RIFLE, MEGA, MG } from '../js/games/botblitz/tuning.js';

const url = p => new URL(`../${p}`, import.meta.url), read = p => readFileSync(url(p), 'utf8');
const DIR = 'assets/botblitz/sound/';

test('THE FILES: every sound of the set is there, small, as built; every one has its place in the mix; nothing built for later is ever asked for', () => {
  const names = Object.keys(SET), later = Object.keys(LATER), all = [...names, ...later].sort();
  assert.deepEqual(readdirSync(url(DIR)).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).sort(), all);
  assert.deepEqual(Object.keys(MIX).sort(), names.slice().sort(), 'the mix = the wired set'); assert.equal(names.length, 67); assert.equal(later.length, 0);
  let kb = 0; for (const n of names) { const s = statSync(url(`${DIR}${n}.mp3`)).size; assert.ok(s < 45_000, `${n}: ${s}`); kb += s / 1024; }
  // (P3E: 800 → 890 on purpose: the owner's two new words + the avalanche's roar are 84 KB)
  // (P3F: 890 → 1,080 on purpose, the owner's number: THE BOSS's six sounds + two words are 180 KB)
  // (P4F: 1,080 → 1,110 on purpose: the owner's longer BOT BLITZ!, HE'S GETTING AWAY! + the button's sound are 38 KB)
  assert.ok(kb < 1110, `${kb.toFixed(0)} KB for the game`);
  for (const [n, f] of Object.entries({ ...SET, ...LATER })) { assert.ok(Math.abs(f.phone + 20) < (n === 'alone-heart' ? 3 : 2.6), `${n}: one loudness (${f.phone} dB)`); assert.equal(!!f.loop, ['gun-minigun', 'rock-roll', 'saucer-beam', 'laser-hum', 'alone-heart', 'avalanche-rumble'].includes(n)); }
  const js = readdirSync(url('js/games/botblitz/')).filter(f => f.endsWith('.js') && f !== 'sfx-set.js').map(f => read(`js/games/botblitz/${f}`)).join('\n');
  assert.doesNotMatch(js, /\bLATER\b/); for (const n of later) assert.ok(!js.includes(`'${n}'`), `${n} is not wired yet`);
  assert.match(read('assets/botblitz/CREDITS.md'), /ElevenLabs/); assert.match(read('js/games/botblitz/lab.js'), /generated with ElevenLabs/);
  assert.doesNotMatch(read('scripts/build-botblitz-sounds.py'), /xi-api-key|sk_[a-z0-9]/i, 'no key, no request');
});

test('EVERY CUE THAT SOUNDS HAS ITS FILE: each name sound.js asks for is in the set, and each sound of the set is asked for', () => {
  const s = read('js/games/botblitz/sound.js').replace(/^\s*\/\/.*$/gm, ''), asked = new Set([...s.matchAll(/'(lightning|[a-z]+(?:-[a-z0-9]+)+)'/g)].map(m => m[1]));
  for (const n of asked) assert.ok(SET[n], `${n} has a file`);
  for (const n of Object.keys(SET)) assert.ok(asked.has(n), `${n} is played`);
});

test('THE DING climbs a scale, starts again on each new gate, is lower on a red one, and stops climbing before it turns shrill', () => {
  for (const red of [true, false]) {
    const N = red ? RED_NOTES : BLUE_NOTES, L = Array.from({ length: 200 }, (_, k) => noteOf(k, red)); let top = -99; const tops = L.map(n => (top = Math.max(top, n)));
    assert.equal(L[0], N[0]); assert.deepEqual(L.slice(0, 3), N.slice(0, 3), 'one bot\'s first dings already climb');
    assert.equal(Math.max(...L), N[N.length - 1], 'the cap'); assert.equal(tops[199], N[N.length - 1]); for (const n of L) assert.ok(N.includes(n));
    for (let k = 1; k < 60; k++) assert.ok(L[k] !== L[k - 1], 'never one note drilled');
  }
  assert.ok(Math.max(...RED_NOTES) < Math.min(...BLUE_NOTES)); assert.ok(3009 * rateOf(BLUE_NOTES.at(-1)) < 3500, 'the bell\'s strongest tone stays under 3.5 kHz');
  assert.ok(1 / DING_GAP <= 14); assert.ok(gunEvery(0, 2.5) === 0.4 && gunEvery(0, 99) >= 1 / 6 && gunEvery(1, 99) >= 1 / 8);
});

/** a stand-in for sfx.js: takes everything, writes it down */
function book() {
  const B = { t: 0, up: true, calls: [], loops: {}, quiets: 0, cuts: [] };
  B.out = { play: (n, o = {}) => { if (!B.up) return false; B.calls.push({ n, t: B.t, ...o }); return true; }, loop: (n, v) => { B.loops[n] = B.up ? v : 0; return B.up && v > 0; }, hold() {}, cut(c) { B.cuts.push(c); }, quiet() { B.quiets++; }, live: () => B.up, now: () => B.t };
  B.of = n => B.calls.filter(c => c.n === n);
  return B;
}
const sing = (B, S, list) => { for (const [t, e] of list) { B.t = t; S.cue(CUES.COUNT, e); } return B.of('gate-ding').map(c => +(12 * Math.log2(c.rate)).toFixed(1)); };

test('THE DING over a pair: one a count-up at most 14 a second, the faced side only, from the bottom at a new pair, the jackpot through 0 and from there the higher notes', () => {
  let B = book(), S = createSound(B.out); const fast = Array.from({ length: 240 }, (_, i) => [i / 120, { i: 4, side: 0, n: 3 + i, face: true }]);
  sing(B, S, fast); const D = B.of('gate-ding'); assert.ok(D.length >= 24 && D.length <= 28, `${D.length} in 2 s`); for (let i = 1; i < D.length; i++) assert.ok(D[i].t - D[i - 1].t >= DING_GAP - 1e-9);
  B = book(); S = createSound(B.out);
  assert.deepEqual(sing(B, S, [[0, { i: 1, side: 0, n: 5, face: true }], [0.2, { i: 1, side: 0, n: 6, face: true }], [0.4, { i: 2, side: 1, n: 9, face: true }]]), [-12, -10, -12], 'a new gate: from the bottom');
  B = book(); S = createSound(B.out); sing(B, S, [[0, { i: 1, side: 0, n: -3, face: true }], [0.2, { i: 1, side: 0, n: -2, face: true }]]);
  B.t = 0.4; S.cue(CUES.FLIP, { n: 0 }); assert.equal(B.of('gate-flip').length, 0, 'white does nothing'); B.t = 0.6; S.cue(CUES.FLIP, { n: 1 }); assert.equal(B.of('gate-flip').length, 1);
  assert.deepEqual(sing(B, S, [[0.65, { i: 1, side: 0, n: 2, face: true }], [0.8, { i: 1, side: 0, n: 3, face: true }]]), [-24, -22, -12], 'the flip alone for a moment, then blue\'s own notes');
  B = book(); S = createSound(B.out); sing(B, S, [[0, { i: 1, side: 0, n: 5, face: true }], [0.1, { i: 1, side: 1, n: 5, face: false }], [0.5, { i: 1, side: 1, n: 6, face: false }]]); assert.equal(B.of('gate-ding').length, 2, 'the other side only while the faced one is still');
  B = book(); S = createSound(B.out); sing(B, S, [[500, { i: 1, side: 0, n: 5, face: true }], [0.1, { i: 1, side: 0, n: 6, face: true }]]); assert.equal(B.of('gate-ding').length, 2, 'a clock that starts again (the phone built its audio anew) silences nothing');
});

/** a whole run through the ears + sound.js, as the stage does it */
function played({ seed, count, gun = 0, special = 0, ticks = 3600, hear = true, rule = 1 }) {
  const run = createRun({ seed, count, gun, special }), ev = [], B = book(), S = createSound(B.out, () => B.t * 1000), cues = {}, tell = (n, e) => { (cues[n] ||= []).push({ t: run.t, ...e }); S.cue(n, e); }, ears = createEars(tell), was = { count: 0, shots: 0 }, hashes = [];
  if (hear) S.cue(CUES.START);
  for (let i = 0; i < ticks && !isOver(run); i++) { B.t = run.t / 60; steer(run, autopilot(run, { from: run.x, rate: 90, rule })); ev.length = 0; was.count = run.count; was.shots = run.shots; step(run, ev); if (hear) ears.hear(run, ev, was); if (i % 60 === 0) hashes.push(hashOf(run)); }
  return { run, B, cues, hash: hashOf(run), hashes };
}

test('THE EARS ONLY READ: a run that is listened to is the same run, tick for tick; a frozen copy of it can be heard too', () => {
  for (const o of [{ seed: TOUR_SEED, count: 1, ticks: 4000 }, { seed: 'bb-stress-combat', count: 900, gun: MINIGUN, special: 3, ticks: 900 }]) { const a = played({ ...o, hear: true }), b = played({ ...o, hear: false }); assert.deepEqual(a.hashes, b.hashes); assert.equal(a.hash, b.hash); }
  for (const f of ['ears.js', 'sound.js', 'mix.js', 'sfx.js']) assert.doesNotMatch(read(`js/games/botblitz/${f}`), /\b(?:run|T|r|g)\.(?:hp|st|tm|count|cx|x|y|n|op|gun|mini|shots|hits)\s*(?:[-+*/]?=(?!=)|\+\+|--)/, `${f} writes nothing into the run`);
});

test('THE HOOKS over real courses: shots on metal only while a locked gate is lit, a half-broken rock once, the brute\'s steps + his roar, the lock with its missile, the blast 1.0 s later, the beam from the moment the UFO comes down, the charge once an army', () => {
  const T = played({ seed: TOUR_SEED, count: 1, ticks: 6000 });
  assert.ok(T.cues[CUES.COUNT].length > 50); assert.ok(T.cues[CUES.METAL].length > 5);
  const R = played({ seed: `${ONLY}rock`, count: 300, gun: RIFLE, ticks: 2400 }); assert.ok(R.cues[CUES.CHIP].length > 10); const half = R.cues[CUES.CHIP].filter(e => e.half).map(e => e.id); assert.equal(new Set(half).size, half.length); assert.ok(half.length > 0 && R.B.of('rock-crack').length === half.length);
  assert.ok(R.cues[CUES.ROLL].some(e => e.near > 0.5) && R.cues[CUES.ROLL].some(e => e.near === 0));
  const W = played({ seed: `${ONLY}brute`, count: 200, gun: RIFLE, ticks: 3600 }); assert.ok(W.cues[CUES.STEP].length >= 8); const n = [W.B.of('tripod-step-1').length, W.B.of('tripod-step-2').length]; assert.ok(Math.abs(n[0] - n[1]) <= 1, `the two steps in turn: ${n}`);
  const roars = W.cues[CUES.ROAR]; assert.ok(roars.length >= 1); assert.equal(W.B.of('tripod-warn').length, roars.length); for (const s of [...(W.cues[CUES.TRAMPLE] || []), ...(W.cues[CUES.SLAM] || [])]) assert.ok(roars.some(w => s.t - w.t === BR.roar + BR.run), 'each charge was warned of'); assert.equal(W.B.of('gate-metal').filter(c => (W.cues[CUES.SLAM] || []).some(s => Math.abs(s.t / 60 - c.t) < 0.02)).length, 0, 'never the clang');
  const S = played({ seed: `${ONLY}ufo`, count: 200, gun: RIFLE, ticks: 3000 }), lock = S.cues[CUES.SWOOP][0].t, on = S.cues[CUES.BEAM].filter(e => e.on > 0); assert.ok(Math.abs(on[0].t - lock) <= 1 && on[0].on < 0.6, 'it swells as he comes down'); const K = S.cues[CUES.LOCK], P = S.cues[CUES.BLAST]; assert.ok(K.length >= 3); assert.deepEqual([S.B.of('missile-lock').length, S.B.of('rocket-boom').length], [K.length, P.length]); P.forEach((e, i) => assert.equal(e.t - K[i].t, UF.fall)); const beep = SET['missile-lock'].dur / S.B.of('missile-lock')[0].rate; assert.ok(beep >= UF.fall / 60 - 0.05, `its tone lasts until the bang: ${beep} s`); assert.ok(on.some(e => e.on === 1));
  const C = played({ seed: `${ONLY}rogues`, count: 300, gun: RIFLE, ticks: 2400 }); assert.ok(C.cues[CUES.CHARGE].length >= 1); assert.equal(C.B.of('rogue-charge').length, C.cues[CUES.CHARGE].length);
});

test('THE FLIP: a red gate shot through 0 = its dings low, then the one jackpot, then the high ones — no ding on top of it', () => {
  const run = createRun({ seed: 'bb-test-1', count: 300, gun: MINIGUN }), B = book(), S = createSound(B.out), ears = createEars((n, e) => S.cue(n, e)), was = { count: 0, shots: 0 }, ev = []; let row = null;
  for (let i = 0; i < 1200; i++) { if (!row) { row = run.rows.find(r => r.l); if (row) row.l = { op: 2, n: 12, gun: null }; } B.t = run.t / 60; steer(run, -1200); ev.length = 0; was.count = run.count; was.shots = run.shots; step(run, ev); ears.hear(run, ev, was); if (run.gate) break; }
  assert.equal(B.of('gate-flip').length, 1); const at = B.of('gate-flip')[0].t, D = B.of('gate-ding'), low = D.filter(d => d.t <= at), high = D.filter(d => d.t > at);
  assert.ok(low.length > 2 && high.length > 5); assert.ok(Math.max(...low.map(d => d.rate)) < Math.min(...high.map(d => d.rate))); assert.ok(high[0].t - at >= 0.099); assert.equal(B.of('gate-good').length, 1, 'and it is a good gate now');
});

test('METAL: a shot rings on the side it hit, on a locked gate or on gray steel (P3B) — read back against what the rules did to the live gate beside it', () => {
  let metal = 0, gray = 0; const run = createRun({ seed: TOUR_SEED, count: 60, gun: RIFLE });
  for (let i = 0; i < 5000 && !isOver(run); i++) {
    steer(run, autopilot(run, { from: run.x, rate: 90 })); const before = { count: run.count, shots: run.shots }, row = run.rows.find(r => r.l), n = row && [row.l.n, row.r.n, row.l.op, row.r.op]; step(run, []);
    const side = metalOf(run, before); if (side < 0) continue; if (run.things.some(T => T.k === STEEL && T.st < 9 && T.y - run.y < LIT)) { gray++; continue; }
    metal++; const g = side ? row.r : row.l; assert.ok(!isLive(g.op), 'only a locked gate rings'); assert.equal(g.n, n[side], 'and it never moved');
  }
  assert.ok(metal > 20 && gray > 5, `${metal} on gates, ${gray} on steel`);
  // steel alone: it rings while it is shot at, and only on its own side
  const S = createRun({ seed: `${ONLY}steel`, count: 60, gun: RIFLE }); let rings = 0; for (let i = 0; i < 2000 && !isOver(S); i++) { steer(S, 0); const before = { count: S.count, shots: S.shots }; step(S, []); const side = metalOf(S, before); if (side < 0) continue; const G = S.things.filter(T => T.k === STEEL && T.st < 9 && T.y > S.y - 1000); if (!G.length) continue; rings++; assert.ok(G.some(T => (T.x > 0 ? 1 : 0) === side)); }
  assert.ok(rings > 20, `${rings}`);
});

test('THE HUNT IS HEARD (P3B): the better of two reds sounds good, never bad; gray steel is a clang when it hits you and a crash under MEGA BOT; no new files', () => {
  const say = (k, e) => { const B = book(), S = createSound(B.out); S.cue(k, e); return B.calls.map(c => c.n); };
  for (const k of [CUES.MINUS, CUES.DIVIDE]) { const good = say(k, { from: 100, to: 60, best: 1, miss: 0 }), bad = say(k, { from: 100, to: 60, best: 0, miss: 20 }); assert.ok(good.includes('gate-good') && !good.includes('gate-bad'), `${good}`); assert.ok(bad.includes('gate-bad') && !bad.includes('gate-good'), `${bad}`); }
  const hit = say(CUES.CRASH, { kind: STEEL, n: 20 }); assert.ok(hit.includes('rock-hit') && hit.includes('gate-metal')); assert.ok(!say(CUES.CRASH, { kind: ROCK, n: 20 }).includes('gate-metal'));
  assert.deepEqual(say(CUES.CRUSH, { kind: STEEL, whole: 1, rain: 3 }).filter(n => ['gate-metal', 'rock-boom', 'mega-stomp'].includes(n)).sort(), ['gate-metal', 'mega-stomp', 'rock-boom']);
});

test('THE GUN: one steady voice, whatever the army\'s size; the minigun is a loop that ends with its ring; the run\'s end stops what lasts', () => {
  const G = (gun, hits) => { const B = book(), S = createSound(B.out); for (let i = 0; i < 300; i++) { B.t = i / 60; S.cue(CUES.FIRE, { gun, hits }); } return B; };
  for (const [gun, hits, a, z] of [[0, 2.5, 12, 14], [0, 8, 29, 31], [1, 16, 39, 41]]) { const c = G(gun, hits).of(gun ? 'gun-rifle' : 'gun-pistol').map(e => e.t + e.at), gaps = c.slice(1).map((t, i) => t - c[i]); assert.ok(c.length >= a && c.length <= z, `${c.length}`); assert.ok(Math.max(...gaps) - Math.min(...gaps) < 0.002, 'as steady as a clock'); }
  const M = G(MINIGUN, 30); assert.equal(M.loops['gun-minigun'], 1); assert.equal(M.calls.length, 0);
  const S = createSound(M.out); S.cue(CUES.SPENT, { s: 0 }); assert.equal(M.loops['gun-minigun'], 0); assert.equal(M.of('gun-down').length, 1); S.cue(CUES.SPENT, { s: SHIELD }); assert.equal(M.of('shield-down').length, 1);
  M.loops['rock-roll'] = M.loops['saucer-beam'] = 1; S.cue(CUES.OUT, {}); assert.deepEqual([M.loops['rock-roll'], M.loops['saucer-beam'], M.loops['gun-minigun']], [0, 0, 0]); assert.equal(M.of('run-over').length, 1);
});

test('MEGA BOT + THE LASER GATES are heard: the join, his name as he stands, a soft step every MG.step ticks, his cannon in place of the army\'s gun, the burst; the hum swells to the gate and stops with it, the slice only when some are lost', () => {
  const hear = (o, n) => { const B = book(), S = createSound(B.out, () => 0), run = createRun(o), E = createEars((k, e) => S.cue(k, e)), hum = [], was = {}; for (let i = 0; i < n && !isOver(run); i++) { steer(run, autopilot(run, { from: run.x })); was.count = run.count; was.shots = run.shots; const ev = []; step(run, ev); B.t = run.t / 60; E.hear(run, ev, was); hum.push([run.t, B.loops['laser-hum'] || 0, ev.filter(e => e.k === 'slice' || e.k === 'clean').map(e => e.k)]); } return { B, hum, run }; };
  const { B } = hear({ seed: 'bb-test-1', count: 300, gun: RIFLE, special: MEGA }, 700), at = n => B.of(n).map(c => c.t);
  assert.equal(at('say-megabot').length, 1); assert.equal(at('mega-burst').length, 1); assert.ok(at('say-megabot')[0] < 1); assert.ok(Math.abs(at('mega-burst')[0] - 8) < 0.1);
  const steps = at('mega-stomp'), shots = at('mega-cannon'); assert.ok(steps.length >= 16 && steps.length <= 19, `${steps.length} steps`); for (let i = 1; i < steps.length; i++) assert.ok(Math.abs(steps[i] - steps[i - 1] - MG.step / 60) < 0.02);
  assert.ok(shots.length >= 14 && shots.length <= 19, `${shots.length} shots`); assert.equal(at('gun-rifle').filter(t => t > shots[0] + 0.05 && t < shots.at(-1)).length, 0, 'one gun at a time');
  const L = hear({ seed: `${ONLY}laser`, count: 300, gun: RIFLE }, 2400), cut = L.hum.filter(h => h[2].length); assert.ok(cut.length >= 2); assert.equal(L.B.of('laser-slice').length, cut.filter(h => h[2][0] === 'slice').length);
  const t = cut[0][0], v = k => L.hum[t - 1 - k][1]; assert.ok(v(1) > 0.8 && v(1) > v(60) && v(60) > v(120) && v(120) > 0, `${v(120)} ${v(60)} ${v(1)}`); const quiet = L.hum.find(h => h[0] > t && !h[1]); assert.ok(v(0) > 0.8, 'the drones are through, his own turn is still to come: it hums on'); assert.ok(quiet && quiet[0] - t < 60, 'he is past it, its beams go out: silence');
});

test('THE ANNOUNCER: his BOT BLITZ with the run\'s start; a new best after the run\'s own end; a first touch that has not lifted yet (an iPhone) is waited for a moment only', () => {
  let B = book(), ms = 0, S = createSound(B.out, () => ms); S.cue(CUES.START); assert.deepEqual(B.calls.map(c => c.n), ['run-start', 'say-botblitz']); assert.equal(B.quiets, 1, 'the last run\'s sounds are gone first');
  B.t = 10; S.cue(CUES.OUT, {}); B.t = 11.15; S.cue(CUES.RECORD, {}); const [r, n] = [B.of('say-record')[0], B.of('new-best')[0]]; assert.ok(Math.abs(r.t + r.at - 11.6) < 0.01 && n.t + n.at >= r.t + r.at);
  assert.match(read('js/games/botblitz/stage.js'), /if \(isNew && was > 0\) cue\(CUES\.RECORD/, 'only when there was a best to beat');
  for (const [wait, n] of [[LATE_MS - 100, 1], [LATE_MS + 100, 0]]) { B = book(); B.up = false; ms = 0; S = createSound(B.out, () => ms); S.cue(CUES.START); ms = wait; B.up = true; S.cue(CUES.FIRE, { gun: 0, hits: 2 }); assert.equal(B.of('say-botblitz').length, n); }
});

test('THE PRIORITIES: announcer, warnings, flips + booms, dings, enemies, guns — the guns quieter than the dings, the minigun the loudest gun, and each gives way to all above it', () => {
  assert.deepEqual([SAY, WARN, BIG, DING, FOE, GUN], [0, 1, 2, 3, 4, 5]);
  const cls = n => MIX[n][0], db = n => MIX[n][1]; assert.deepEqual(['say-record', 'missile-lock', 'tripod-warn', 'saucer-beam', 'rogue-charge', 'gate-flip', 'rock-boom', 'gate-ding', 'blob-splat', 'gun-minigun'].map(cls), [SAY, WARN, WARN, WARN, WARN, BIG, BIG, DING, FOE, GUN]); assert.ok(db('missile-lock') >= db('tripod-warn'), 'the lock stands clear over the rest');
  assert.ok(db('gun-pistol') < db('gun-minigun') && db('gun-rifle') < db('gun-minigun') && db('gun-minigun') < db('gate-ding') && db('gate-ding') < db('gate-flip') && db('gate-flip') < db('say-botblitz'));
  for (const d of DUCK) { assert.equal(d.down.length, CLASSES.length); for (let c = 0; c < d.down.length; c++) { assert.ok(c <= d.by ? d.down[c] === 0 : d.down[c] <= 0); if (c > d.by + 1) assert.ok(d.down[c] <= d.down[c - 1]); } }
  assert.ok(CLASSES.reduce((n, c) => n + c.most, 0) <= VOICES); for (const n of ['gate-metal', 'bot-lost', 'rogue-clash', 'bot-chirp', 'blob-splat']) assert.ok(MIX[n][2] >= 80 && MIX[n][3] > 0, `${n}: a limit + a stray pitch`); assert.ok(MIX['bot-chirp'][2] >= 5000);
  for (let x = -4; x <= 4; x += 0.01) assert.ok(Math.abs(ceiling(x)) <= TOP + 1e-9); assert.ok(Math.abs(ceiling(0.5) - 0.5) < 1e-9);
});

/** a stand-in audio engine: a context whose clock the test moves, every node written down */
function desk({ fail = [], unlocked = true, effects = true } = {}) {
  const P = () => ({ value: 1, sets: [], setValueAtTime(v) { this.value = v; }, setTargetAtTime(v, t) { this.sets.push([v, t]); }, linearRampToValueAtTime(v) { this.sets.push([v]); }, cancelScheduledValues() { this.sets.length = 0; } });
  const node = o => ({ connect() {}, disconnect() {}, ...o }), srcs = [], ctx = { currentTime: 0, destination: node(), createGain: () => node({ gain: P() }), createWaveShaper: () => node({}), createDynamicsCompressor: () => node({ threshold: P(), knee: P(), ratio: P(), attack: P(), release: P() }),
    createBufferSource: () => { const s = node({ playbackRate: P(), at: null, stopped: null, start(t) { this.at = t; }, stop(t = ctx.currentTime) { this.stopped = t; } }); srcs.push(s); return s; } };
  const S = { ctx, srcs, unlocked, effects, bed: null, asked: [], hush: null }, buf = d => ({ duration: d, sampleRate: 1000, getChannelData: () => new Float32Array(80).fill(0.5) });
  const eng = { getContext: () => ctx, getSfxBus: () => node(), isUnlocked: () => S.unlocked, effects: () => S.effects, onRebuild() {}, onUnlock() {}, onHush(f) { S.hush = f; }, holdBed(b) { S.bed = b; } };
  S.sfx = createSfx({ eng, fetchFn: async u => { S.asked.push(u); const n = u.match(/([a-z0-9-]+)\.mp3/)[1]; return fail.includes(n) ? { ok: false } : { ok: true, arrayBuffer: async () => n }; }, decode: async n => { if (n === 'gate-bad') throw new Error('broken'); return buf(SET[n].dur); } });
  S.playing = () => srcs.filter(s => s.at != null && s.stopped == null && (s.loop || s.at + s.buffer.duration > ctx.currentTime)).length;
  return S;
}

test('THE PLAYER: all of it fetched + decoded before a run, addresses that change with the files; a missing or broken file, a locked or muted phone = silence, nothing queued, nothing thrown', async () => {
  const S = desk({ fail: ['gate-ding'] }); assert.equal(await S.sfx.load(), 65); assert.equal(S.asked.length, 67); for (const u of S.asked) { assert.match(u, new RegExp(`\\?v=${SET_V}$`)); assert.ok(existsSync(url(`${DIR}${u.match(/([a-z0-9-]+)\.mp3/)[1]}.mp3`))); }
  assert.equal(S.sfx.play('gate-ding'), false); assert.equal(S.sfx.play('gate-bad'), false); assert.equal(S.sfx.play('no-such'), false); assert.equal(S.sfx.play('gate-flip'), true); assert.equal(S.srcs.length, 1);
  S.unlocked = false; assert.equal(S.sfx.play('rock-boom'), false); assert.equal(S.sfx.loop('gun-minigun', 1), false); S.unlocked = true; S.effects = false; assert.equal(S.sfx.play('rock-boom'), false); S.effects = true; assert.equal(S.srcs.length, 1, 'nothing was kept for later');
  S.sfx.on = false; assert.equal(S.sfx.play('rock-boom'), false); assert.equal(S.playing(), 0, 'off = everything stops'); S.sfx.on = true; assert.equal(S.sfx.play('rock-boom'), true);
  const off = desk(); off.sfx.on = false; await off.sfx.load(); assert.equal(off.asked.length, 0, 'switched off: nothing is even loaded');
});

test('THE RATE LIMITS + THE VOICES: a sound never follows itself too soon, a full class drops its own oldest, never a warning for a small one', async () => {
  const S = desk(); await S.sfx.load(); let n = 0;
  for (let i = 0; i < 600; i++) { S.ctx.currentTime = i / 60; if (S.sfx.play('bot-lost')) n++; } assert.ok(n > 70 && n <= 10 / 0.11 + 1, `${n} in 10 s`);
  const T = desk(); await T.sfx.load(); T.sfx.play('tripod-warn'); T.sfx.play('say-botblitz'); for (let k = 0; k < 40; k++) for (const m of ['gate-ding', 'gate-good', 'bots-join', 'rocket-launch', 'lightning', 'pod-open', 'shield-up', 'rock-crack', 'gun-rifle', 'rock-boom', 'gate-flip', 'rocket-boom', 'rock-gold', 'saucer-crash']) T.sfx.play(m, { gap: false });
  assert.ok(T.sfx.stats().voices <= VOICES); assert.equal(T.srcs[0].stopped, null, 'the warning still sounds'); assert.equal(T.srcs[1].stopped, null, 'so does the announcer'); assert.ok(T.sfx.stats().most <= VOICES);
});

test('THE DUCK: the guns go down under the announcer and come back; LEAVING stops everything, the loops too, and coming back plays nothing old', async () => {
  const S = desk(); await S.sfx.load(); S.sfx.play('gun-rifle'); assert.deepEqual(S.sfx.stats().duck, [1, 1, 1, 1, 1, 1]); S.sfx.play('say-botblitz');
  S.ctx.currentTime = 0.2; assert.deepEqual(S.sfx.stats().duck.map((v, c) => Math.abs(v - lin(DUCK[0].down[c])) < 0.001), Array(6).fill(true), 'under the announcer');
  S.ctx.currentTime = SET['say-botblitz'].dur + 1; assert.deepEqual(S.sfx.stats().duck, [1, 1, 1, 1, 1, 1], 'and all the way back, played through or not');
  S.sfx.loop('gun-minigun', 1); S.sfx.loop('rock-roll', 0.5); assert.deepEqual(S.sfx.stats().loops, ['gun-minigun', 'rock-roll']); S.sfx.play('new-best', { at: 1 });
  const before = S.srcs.length; S.bed.pause(); assert.equal(S.playing(), 0, 'all of it, what was still to come too'); assert.equal(S.sfx.play('gate-flip'), false, 'away: nothing starts'); S.bed.resume(); assert.equal(S.srcs.length, before, 'nothing comes back by itself'); assert.equal(S.sfx.play('gate-flip'), true);
  S.sfx.loop('gun-minigun', 1); S.hush(true); assert.equal(S.playing(), 0, 'the one mute');
});

test('A STOP + A RIDE are heard: the ship as it comes, the bank as the number goes up, the warp once and only on a ride; no gun while it is there, no new sound', () => {
  // (P3E: nearly every ship is a ride: the plain stop is the one after the 5th sector — from the Storm World, an army kept whole)
  const told = [], was = {}, run = createRun({ seed: 'heard', zone: 5 }), B = book(), S = createSound(B.out, () => 0), E = createEars((k, e) => S.cue(k, e));
  for (let i = 0; i < 9000 && told.filter(t => t[0] === 'undock').length < 2; i++) { run.count = Math.max(run.count, 200); run.cr = 0; run.sf = 9; steer(run, autopilot(run, { from: run.x, rate: 90 })); was.count = run.count; was.shots = run.shots; const ev = []; step(run, ev); B.t = run.t / 60; E.hear(run, ev, was); for (const e of ev) if (['dock', 'bank', 'undock'].includes(e.k)) told.push([e.k, B.t, e.ride || 0]); }
  assert.deepEqual(told.map(t => t[0]), ['dock', 'bank', 'undock', 'dock', 'bank', 'undock']); const T = k => told.filter(t => t[0] === k).map(t => t[1]), at = n => B.of(n).map(c => c.t);
  assert.deepEqual(at('ship-arrive'), T('dock')); assert.deepEqual(at('ship-bank'), T('bank')); assert.deepEqual(at('zone-warp'), [T('dock')[1]]);
  for (const i of [0, 1]) for (const c of B.calls) if (/^gun-|gate-metal/.test(c.n)) assert.ok(c.t <= T('dock')[i] || c.t > T('undock')[i] - 0.02, `${c.n} at ${c.t}`);
});

test('THE LEADER is heard (P3C): the crack is a warning, the plates\' repair one sound, his heart beats quietly for as long as he is cracked + stops with the run', () => {
  assert.equal(MIX['armor-crack'][0], WARN); assert.ok(MIX['alone-heart'][1] + SET['alone-heart'].phone < -30 + 0.5, 'quiet under everything (its file is almost all bass: 2.6 dB short on a phone, given back here)'); assert.ok(SET['alone-heart'].loop);
  const B = book(), S = createSound(B.out, () => 0), run = createRun({ seed: 'bb-heart', count: 40 }), E = createEars((k, e) => S.cue(k, e)), was = { count: 40, shots: 0 };
  E.hear(run, [{ k: 'crack', by: STEEL }], was); assert.equal(B.of('armor-crack').length, 1); assert.ok(!B.loops['alone-heart']);
  run.cr = 1; E.hear(run, [], was); assert.equal(B.loops['alone-heart'], 1); S.cue(CUES.STILL); assert.equal(B.loops['alone-heart'], 0, 'a page that stands still is silent'); E.hear(run, [], was); assert.equal(B.loops['alone-heart'], 1);
  run.cr = 0; E.hear(run, [{ k: 'repair', how: 0 }], was); assert.equal(B.of('armor-fix').length, 1); assert.equal(B.loops['alone-heart'], 0);
  run.cr = 1; E.hear(run, [], was); S.cue(CUES.OUT, {}); assert.equal(B.loops['alone-heart'], 0, 'the run is over');
});

test('THE ARMY SAVES HIM is heard (P4B) with the game\'s own sounds: the blow, then those who go, then the rest close round him — never his armour cracking, never the SHIELD', () => {
  const B = book(), S = createSound(B.out, () => 0); B.t = 5; S.cue(CUES.SAVE, { n: 160, left: 1 }); assert.deepEqual([B.of('rock-hit').length, B.of('gate-flip').length, B.of('bot-lost').length], [1, 1, 3]); assert.equal(B.of('armor-crack').length + B.of('shield-down').length, 0);
});

test('AVALANCHE, RAMPAGE, THE DOOR, HIS THREE WEAPONS are heard (P3E): two words are never said at once, a pick climbs one note at a time, the roar stops with its last row, his fists + his missiles instead of his cannon', () => {
  let B = book(), S = createSound(B.out, () => 0); const ends = () => B.calls.filter(c => c.n.startsWith('say-')).map(c => [c.t + (c.at || 0), c.t + (c.at || 0) + SET[c.n].dur]);
  B.t = 5; S.cue(CUES.AVALANCHE, { n: 5 }); B.t = 6; S.cue(CUES.MEGA, {}); const [a, b] = ends(); assert.ok(b[0] >= a[1] - 0.1, `${a} ${b}: the second waits`); B.t = 6.2; S.cue(CUES.AVALANCHE, { n: 5 }); assert.equal(ends().length, 2, 'one that would come far too late is left out');
  B.t = 6.5; S.cue(CUES.RAMPAGE, { n: 1 }); assert.deepEqual([ends()[2][0], B.cuts], [6.5, ['say']], 'RAMPAGE! (P4F): the press ends what he was saying');
  B = book(); S = createSound(B.out, () => 0); for (let k = 1; k <= 7; k++) { B.t += 1; S.cue(CUES.PICK, { k }); } const r = B.of('gate-ding').map(c => c.rate); assert.equal(r.length, 7); for (let k = 1; k < 7; k++) assert.ok(r[k] > r[k - 1], 'one note higher');
  S.cue(CUES.RUMBLE, { on: 1 }); assert.equal(B.loops['avalanche-rumble'], 1); S.cue(CUES.STILL); assert.equal(B.loops['avalanche-rumble'], 0); S.cue(CUES.CLANG, { x: 0, n: 1 }); assert.equal(B.of('gate-metal').length, 1);
  S.cue(CUES.WAVE, { wp: 1, n: 1 }); assert.equal(B.of('mega-stomp').length, 1); S.cue(CUES.WAVE, { wp: 2, n: 1 }); assert.equal(B.of('rocket-launch').length, 1); assert.ok(B.of('rocket-boom').length >= 2);
  // over a real run: the roar from the shout to the last row, and nothing after it
  const run = createRun({ seed: 'roar11', zone: 4 }), L = book(), P = createSound(L.out, () => 0), E = createEars((k, e) => P.cue(k, e)), was = {}; let on = 0, off = 0, hd = 0; for (let i = 0; i < 9000 && !off; i++) { run.count = Math.max(run.count, 200); run.sf = 9; steer(run, autopilot(run, { from: run.x })); was.count = run.count; was.shots = run.shots; const ev = [], live = run.ac && run.ae > run.y; step(run, ev); L.t = run.t / 60; E.hear(run, ev, was); const R = L.loops['avalanche-rumble'] || 0; if (run.hd && run.hd.ph > 0 && run.hd.ph < 3) { hd++; assert.equal(run.ac, 0, 'never both'); assert.ok(R > 0 && R < 0.6, `THE HORDE, quieter: ${R}`); continue; } if (R > 0) on++; else if (on) { off = 1; assert.ok(live, 'to its last row'); } }
  assert.ok(on > 170 && off, `${on} ticks`); assert.ok(hd > 200, `THE HORDE: ${hd} ticks`);   // (three beats long since P4B, four before)
  assert.equal(L.of('say-avalanche').length, 1);
  for (const [weapon, n] of [[0, 14], [1, 0], [2, 0]]) { const M = createRun({ seed: 'bb-test-1', count: 300, gun: RIFLE, special: MEGA, weapon }), Q = book(), D = createSound(Q.out, () => 0), H = createEars((k, e) => D.cue(k, e)); for (let i = 0; i < 480; i++) { steer(M, autopilot(M, { from: M.x })); was.count = M.count; was.shots = M.shots; const ev = []; step(M, ev); Q.t = M.t / 60; H.hear(M, ev, was); } assert.ok(n ? Q.of('mega-cannon').length >= n : !Q.of('mega-cannon').length, `weapon ${weapon}`); assert.equal(!!Q.of('rocket-boom').length, weapon === 2); }
});
