// SIDEWAYS — THE SOUND (U4 … U6 — docs/sideways.md "THE SOUND"): the table + the mix + the small rules (sounds.js — pure: THE ENGINE by its speed + its revs, one
// sound a burst, the chirp, the crackle, THE ANNOUNCER's order), and THE PLAYER (sfx.js) on the REAL js/audio/engine.js over a fake DOM + AudioContext:
// every event plays its sound, two sets, nothing decodes mid-run, mute = silent, the game runs with audio unavailable. The files' own
// numbers + the two size lines: tests/sideways-sound-files.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import * as SN from '../js/games/sideways/sounds.js';
import { SOUND_DATA } from '../js/games/sideways/sound-data.js';
import { EVENTS, BACKFIRE, revNew, revReset, revStep } from '../js/games/sideways/fx.js';
import { STAGES, COL } from '../js/games/sideways/tuning.js';
import { DST } from '../js/games/sideways/districts.js';

const { SOUNDS, LOOPS, VOICES, LEVEL, MIX, DUCK, ENGINE, SLIDE, SLIDE_IN, SLIDE_OUT, SAY, NUKES, SHIMMER, BLASTS, CORNER_STEPS, HEARD, LATE, gainOf, cornerRate, admit } = SN;
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const code = p => read(p).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/([;{},)])\s*\/\/.*$/gm, '$1');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SW = 'js/games/sideways/';
const fileOf = s => (s.dir === 'sw' ? `assets/sideways/audio/${s.file}.mp3` : `audio/${s.dir}/${s.file}.mp3`);
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m}: ${a} against ${b}`);

// ============================================================ the table
test('THE TABLE: every sound is a file with its numbers; two sets — the first drive waits for at most 560 KB, all but the rain + the thunder weigh at most 760 KB', () => {
  assert.equal(new Set(SOUNDS.map(s => s.id)).size, SOUNDS.length, 'an id a sound');
  const kb = l => l.reduce((a, s) => a + statSync(new URL(`../${fileOf(s)}`, import.meta.url)).size, 0) / 1024;
  for (const s of [...SOUNDS, ...LATE]) { assert.ok(existsSync(new URL(`../${fileOf(s)}`, import.meta.url)), fileOf(s)); if (s.dir === 'sw') assert.ok(s.data, `${s.file}: its numbers`); }
  assert.deepEqual(SOUNDS.filter(s => s.dir === 'sw').map(s => s.file).sort(), Object.keys(SOUND_DATA).sort(), 'every built file is in the table, every row was built');
  assert.deepEqual(SOUNDS.filter(s => s.dir !== 'sw').map(s => `${s.dir}/${s.file}`), ['jaywalk/new-best', 'sfx/overclock/19-starting-bell'], 'reused, never copied');
  const first = kb(SOUNDS.filter(s => s.set === 1)), all = kb(SOUNDS);
  assert.ok(first <= 560, `the first set: ${first.toFixed(0)} KB`); assert.ok(all <= 760, `all of them: ${all.toFixed(0)} KB`);
  for (const id of LOOPS) { const s = SOUNDS.find(x => x.id === id); assert.ok(s.set === 1 && s.data.loop > 1, `${id}: a loop of the first set`); }
});

test('THE ORDER OF LOUDNESS (the owner) in the phone band: the crash > the announcer > PERFECT, GEAR UP, NUCLEAR > the whoop, the air brake, the siren up close > the gem, the near miss, the horns > the release pops > the corner note > the engine > the screech; THE BANGS keep their own levels (U6: the engine went down, not they up)', () => {
  const order = [['car-crash', 'barrier-hit'], SAY.ids, [...BLASTS, 'nuke-ignite', 'gear-up', 'double-bang'], ['whoop', 'air-brake'], ['gem', 'near-miss', 'horn-car', 'horn-truck'], ['pop-small', 'pop-big', 'crackle'], ['blip'], ['engine'], ['screech']];
  // (LEVEL is what goes IN; the limiters take a different bite of each file, so the levels inside a group are trimmed by the RECORDED output —
  //  that every sound comes OUT in this order is measured by tests/integration/sideways-ears.mjs. Here: every group's middle over the next one's)
  const mid = g => g.reduce((x, id) => x + LEVEL[id], 0) / g.length;
  for (let i = 1; i < order.length; i++) if (i !== 2) assert.ok(mid(order[i - 1]) > mid(order[i]), `${order[i - 1]} (${mid(order[i - 1])}) over ${order[i]} (${mid(order[i])})`);   // (2: the limiters take 1.3 – 3.8 dB off the bangs, 0.2 – 1.9 off the voice)
  for (let i = 2; i < order.length; i++) for (const a of order[i - 2]) for (const b of order[i]) assert.ok(LEVEL[a] > LEVEL[b], `${a} over ${b}, two places down`);
  assert.ok(MIX.siren[1] > LEVEL.gem && MIX.siren[1] < LEVEL['gear-up'] && MIX.siren[0] < LEVEL.gem, 'the siren: up close with the whoop, far away under the gem');
  // (in bed with headphones a bang must not hurt: what it IS, not how far it stands over a quieter engine — U5's levels, to the tenth)
  assert.deepEqual([...BLASTS, 'nuke-ignite', 'gear-up', 'double-bang', 'explosion', 'car-crash', 'barrier-hit'].map(b => LEVEL[b]), [-7.5, -7.1, -8.9, -8, -8.6, -7.2, -8.6, -2.8, -3], 'no bang moved');
  near(LEVEL.engine - LEVEL.screech, 5.5, 1e-9, 'U7: the screech 5.5 dB under the engine (U6: 9, too far down)'); assert.equal(LEVEL.engine, -26.5, 'the engine did not move');
  // a level is what is HEARD: the gain makes up for the file
  for (const id of Object.keys(LEVEL)) { const s = SOUNDS.find(x => x.id === id); near(20 * Math.log10(gainOf(id)) + s.data.phone, LEVEL[id], 0.01, id); assert.ok(gainOf(id) < 4, `${id}: a gain of ${gainOf(id).toFixed(2)}`); }
  for (const id of [...BLASTS, 'nuke-ignite', 'car-crash', 'barrier-hit', ...SAY.ids]) assert.equal(SOUNDS.find(s => s.id === id).pri, 5, `${id}: the highest priority`);
});

// ============================================================ THE ENGINE by its speed + its revs
/** a drive by hand: [seconds, held, slip] pieces at `fps` frames a second → every frame's { t, rev, rate, level, ev } (the revs: fx.js's own curve) */
const drive = (parts, { fps = 60, rnd = () => 0.5, spd = 25.2 } = {}) => {
  const E = SN.engNew(), V = revNew(), L = SN.slideNew(), out = []; let n = 0; SN.engReset(E, 0); revReset(V, 0);
  for (const [s, held, slip] of parts) for (let i = 0, k = Math.round(s * fps); i < k; i++) { n++; const t = n / fps, rev = revStep(V, held, slip, t), ev = SN.slideStep(L, held, slip, Math.round(t * 60)), rate = SN.engStep(E, rev, spd, 0, t, rnd); out.push({ t, rev, rate, level: E[1], ev, ticks: L[3] }); }
  return out;
};
const when = (o, ev) => o.filter(x => x.ev === ev).map(x => x.t), dice = seed => () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
/** the engine as it stands: rev, speed, lift → [the pitch, its level against its whole one (dB)] */
const still = (rev, spd = 25.2, lift = 0) => { const E = SN.engNew(); SN.engStep(E, rev, spd, lift, 1 / 60, () => 0.5); return [E[0], 20 * Math.log10(E[1] / gainOf('engine'))]; };
const SPEEDS = [...new Set(STAGES.map(r => r[COL.spd] / 10))];
test('THE ENGINE (U6): the loop from before U4, on all the time — the pitch = the speed (0.74 at 25.2 m/s … 1.02 at 40.5) × (0.9 + 0.2 × rev), −26.5 dB at full pull, 3 dB softer at the bottom', () => {
  near(still(0)[0], 0.74 * 0.9, 1e-9, 'the bottom'); near(still(0.5)[0], 0.74, 1e-9, 'the middle'); near(still(1)[0], 0.74 * 1.1, 1e-9, 'the top'); near(still(0.5, 40.5)[0], 1.02, 1e-9, 'the last stage'); near(still(0.5, 99)[0], 1.02, 1e-9, 'never more');
  near(still(0)[1], -3, 1e-9, 'softer'); near(still(1)[1], 0, 1e-9, 'whole at full pull'); assert.equal(LEVEL.engine, -26.5, 'the level at full pull (−26 ordered: over all frequencies that is not 2 dB under U5\'s — sideways-ears.py)');
  near(still(0.5, 25.2, 1)[0], 0.79, 1e-9, 'a GEAR UP lifts it a moment');
  // every stage's speed has a pitch of its own, a step up
  assert.deepEqual([SPEEDS[0], SPEEDS.at(-1)], [25.2, 40.5], 'the table\'s speeds'); for (let i = 1; i < SPEEDS.length; i++) assert.ok(still(0.5, SPEEDS[i])[0] > still(0.5, SPEEDS[i - 1])[0] + 0.003, `${SPEEDS[i]} m/s: higher`);
  assert.ok(!SOUNDS.some(s => /engine-/.test(s.id))); assert.deepEqual(LOOPS, ['engine', 'screech', 'scrape']); assert.equal(SOUNDS.find(s => s.id === 'engine').file, 'engine-loop');
  for (const p of ['sounds.js', 'sfx.js', 'lab.js', 'sound-data.js']) assert.doesNotMatch(read(`${SW}${p}`), /engine-(on|off|rev|surge)|gasRate|\bGAS\b|SURGE|revAgain|engRev|engCut|creep/i, `${p}: nothing of U4's + U5's engine is left`);
});
test('NEVER HIGH: its strongest tone stays under 210 Hz in every gear, in a GEAR UP too — and what is its own above 1.5 kHz lies 20 dB and more under it', () => {
  const d = SOUND_DATA['engine-loop']; near(d.tone, 169, 1, 'the file\'s strongest tone'); let most = 0;
  for (const v of SPEEDS) for (const lift of [0, 1]) most = Math.max(most, still(1, v, lift)[0] * (1 + 3 * ENGINE.flutter));
  assert.ok(d.tone * most < 210, `${(d.tone * most).toFixed(0)} Hz at the most (× ${most.toFixed(3)})`); assert.ok(1500 / most > 1250, 'above 1.5 kHz = above 1250 Hz in the file'); assert.ok(d.hi <= -20, `${d.hi} dB`);
});
test('IT SWELLS, IT NEVER YELPS: the revs through one more ease of 0.12 s, the same at 30 and 120 frames a second; no step over 1.5 % between two frames', () => {
  assert.equal(ENGINE.soft, 0.12); const road = [[1.5, 0, 0], [0.6, 1, 0.3], [0.3, 0, 0.1], [0.5, 1, -0.3], [2, 0, 0]], at = (o, t, fps) => o[Math.round(t * fps) - 1].rate, A = drive(road, { fps: 120 });
  for (const fps of [30, 60]) { const o = drive(road, { fps }); for (const t of [1, 1.8, 2.1, 2.5, 3, 4.5]) near(at(o, t, fps), at(A, t, 120), 0.012, `${fps} frames at ${t} s`); }
  const o = drive(road); for (let k = 1; k < o.length; k++) assert.ok(Math.abs(o[k].rate / o[k - 1].rate - 1) < 0.015, `at ${o[k].t.toFixed(2)}: ${o[k - 1].rate} → ${o[k].rate}`);
  const lo = Math.min(...o.filter(x => x.t > 1.5 && x.t < 2.1).map(x => x.rate)); assert.ok(at(o, 1.5, 60) - lo > 0.03 && at(o, 4.8, 60) - lo > 0.06, `down into a slide, up out of it: ${at(o, 1.5, 60).toFixed(3)} → ${lo.toFixed(3)} → ${at(o, 4.8, 60).toFixed(3)}`);
});
test('THE FLUTTER: very small (0.4 % as it is thrown, less as it lands), never a jump, the same at 30 and 120 frames a second', () => {
  for (const fps of [30, 60, 120]) {
    const o = drive([[24, 0, 0]], { fps, rnd: dice(7) }).filter(x => x.t > 6).map(x => x.rate), mid = o.reduce((a, b) => a + b, 0) / o.length, sd = Math.sqrt(o.reduce((a, b) => a + (b / mid - 1) ** 2, 0) / o.length);
    assert.ok(sd > 0.001 && sd < 0.004, `${fps}: ${(sd * 100).toFixed(2)} %`); for (let k = 1; k < o.length; k++) assert.ok(Math.abs(o[k] / o[k - 1] - 1) < 0.006, `${fps}: step`);
  }
});
test('`?engine=old`: the same loop UNTOUCHED, as before U4 — 0.8 … 1.24 by the speed alone, its own gains × the trim of that time; ONE word says which one plays', () => {
  const E = SN.engNew(), O = SN.ENGINE_OLD, at = (...a) => { SN.engOld(E, ...a); return [E[0], E[1]]; };
  near(at(24, 0, 0)[0], 0.8, 1e-9, 'the first'); near(at(32.6, 0, 0)[0], 1.24, 1e-9, 'whole at 32.6'); near(at(40.5, 0, 0)[0], 1.24, 1e-9, 'and there it stays'); near(at(24, 1, 0)[0], 0.85, 1e-9, 'a slide'); near(at(24, 0, 1)[0], 0.9, 1e-9, 'a GEAR UP');
  near(at(24, 0, 0)[1], 0.15 * 0.8, 1e-9, 'its gain'); near(at(32.6, 0, 0)[1], 0.21 * 0.8, 1e-9, '… at speed'); assert.equal(O.trim, 0.8);
  assert.equal(SN.ENGINE_NOW, 'new'); assert.deepEqual(['old', 'new', null, '', 'x'].map(SN.engineKind), ['old', 'new', SN.ENGINE_NOW, SN.ENGINE_NOW, SN.ENGINE_NOW]);
  assert.equal((code(`${SW}sounds.js`) + code(`${SW}sfx.js`) + code(`${SW}stage.js`)).split(/ENGINE_NOW = '/).length, 2, 'one place');
});
test('THE SLIDE UNDER THE THUMB: real after 8 ticks to one side; its length FROZEN at its first release — a quick tap after it is no release and never counts on', () => {
  assert.deepEqual([SLIDE.slip, SLIDE.ticks], [BACKFIRE.slide, BACKFIRE.hold], 'the drift ribbon\'s own rule');
  const tap = [[0.1, 1, 0.3], [0.1, 1, -0.3]];
  assert.deepEqual(when(drive([[1, 0, 0], ...tap, ...tap, ...tap, [1, 0, 0]]), SLIDE_IN), [], 'left-right-left taps: none'); assert.deepEqual(when(drive([[1, 0, 0], [0.5, 0, 0.2]]), SLIDE_IN), [], 'no thumb: none');
  // THE BUG (U4): 20 ticks became 32, 44, 60 by three quick taps
  const o = drive([[1, 0, 0], [20 / 60, 1, 0.3], [0.1, 0, 0.2], [0.1, 1, 0.2], [0.1, 0, 0.2], [0.1, 1, 0.2], [0.1, 0, 0.1], [0.16, 1, 0.1], [0.5, 0, 0]]);
  assert.equal(when(o, SLIDE_OUT).length, 1, 'ONE release'); near(when(o, SLIDE_OUT)[0], 1 + 21 / 60, 0.02, 'the thumb\'s'); assert.equal(o.at(-1).ticks, 20, 'its length stands');
  const s = drive([[1, 0, 0], [0.5, 1, 0.3], [0.15, 0, 0.1], [0.5, 1, -0.3], [0.15, 0, 0.1], [0.5, 1, 0.3], [1, 0, 0]]); assert.equal(when(s, SLIDE_IN).length, 3); assert.equal(when(s, SLIDE_OUT).length, 3, 'S-bends: each its own');
  assert.equal(when(drive([[0.5, 1, 0.3], [0.5, 1, 0.05], [0.5, 0, 0]]), SLIDE_OUT).length, 0, 'straight again under the thumb: over, no release');
});
test('THE CHIRP + THE CRACKLE + THE EXPLOSIONS: how often each may sound; which pop = THE FIRE\'s word', () => {
  assert.ok(SN.chirps(0.3, 0.45, 2, 0.4)); assert.ok(!SN.chirps(0.29, 1, 9, 9) && !SN.chirps(1, 0.44, 9, 9), 'a tiny tap makes none'); assert.ok(!SN.chirps(1, 1, 1.99, 9), 'one every 2 s'); assert.ok(!SN.chirps(1, 1, 9, 0.39), 'never on a blast');
  assert.deepEqual(SN.POP_OF, ['', 'pop-small', 'pop-big']);
  assert.ok(SN.crackles(54, 0.3, 4) && SN.crackles(54, -0.2, 4)); assert.ok(!SN.crackles(53, 0.3, 9) && !SN.crackles(80, 0.41, 9) && !SN.crackles(80, 0.1, 3.9));
  assert.deepEqual(Array.from({ length: 52 }, (_, n) => n).filter(n => SN.markOf(n - 1, n)), [15, 20, 30, 40, 50]);
  // U9 — THE CROSSING, not the number: over it too (an ESCAPED is +3), the highest alone; standing, falling or below = none
  assert.deepEqual([[19, 22], [29, 32], [0, 30], [14, 15], [13, 16], [12, 21], [38, 41], [99, 102], [0, 14], [20, 22], [22, 22], [30, 0], [32, 19], [20, 29]].map(([a, b]) => SN.markOf(a, b)), [20, 30, 30, 15, 15, 20, 40, 100, 0, 0, 0, 0, 0, 0]);
});
test('THE MUSIC under the car (U6: 3 dB over U4\'s): 1.02 · ON FIRE 1.19 · NUCLEAR 1.33 · a chase 0.78 — inside what the game\'s own player holds (1.5); the ducks stay', () => {
  assert.deepEqual([0, 1, 2, 3].map(SN.streakMusic), [1.02, 1.02, 1.19, 1.33]); assert.equal(MIX.musicChase, 0.78);
  assert.match(read(`${SW}drive-music.js`), /duck\(level, s = 0\.6\) \{ const to = Math\.max\(0, Math\.min\(1\.5, level\)\);/, 'its own player: 1.5'); assert.match(read('js/audio/music.js'), /export function duckMusic\(level, seconds = 0\.6\) \{\s*const to = Math\.max\(0, Math\.min\(1, level\)\);/, 'the shared one (the backup): 1'); assert.deepEqual([DUCK.gear[0], DUCK.crash[0], DUCK.storm[0], DUCK.say], [0.34, 0.3, 0.6, 0.33]);
});
test('THE DIPS: GEAR UP takes the engine down to 0.32 for 0.6 s, then back; `?enginevol=` −9 … +9 dB, `?gearvol=` −12 … +12', () => {
  near(SN.gearDip(0), 0.32, 1e-9, 'down'); near(SN.gearDip(0.59), 0.32, 1e-9, 'held'); assert.ok(SN.gearDip(0.8) > 0.32 && SN.gearDip(0.8) < 1); assert.equal(SN.gearDip(1), 1);
  near(20 * Math.log10(SN.DIP.shot), -4, 1e-9, 'under a one-shot');
  assert.equal(SN.engineVol(null), 1); assert.equal(SN.engineVol(''), 1); assert.equal(SN.engineVol('x'), 1); near(20 * Math.log10(SN.engineVol('4')), 4, 1e-9, '+4'); near(20 * Math.log10(SN.engineVol('-20')), -9, 1e-9, 'the floor'); near(20 * Math.log10(SN.engineVol('99')), 9, 1e-9, 'the top');
  near(20 * Math.log10(SN.gearVol('99')), 12, 1e-9, 'gearvol');
});

// ============================================================ THE ANNOUNCER
const said = (asks, s = 12, len = 1.2) => { const Q = SN.sayNew(), o = []; SN.sayReset(Q, 0); for (let n = 0; n < s * 60; n++) { const t = n / 60; for (const [at, k] of asks) if (n === Math.round(at * 60)) SN.sayAsk(Q, k, t); const k = SN.sayNext(Q, t); if (k >= 0) { o.push([+t.toFixed(1), k]); Q[SN.SAY_END] = t + len; } } return o; };
test('THE ANNOUNCER: never two at once, never in the first 2 s, THE ORDER (U9): BUSTED · TUNNEL CITY · IMPOSSIBLE · UNSTOPPABLE · NUCLEAR · NEW RECORD (3 s of waiting at most); each once a run, but the streak\'s three every time', () => {
  const { busted, nuclear, tunnel, unstoppable, impossible, record } = SAY;
  assert.deepEqual([...SAY.ids], ['say-busted', 'say-tunnel', 'say-impossible', 'say-unstoppable', 'say-nuclear', 'say-record']); assert.deepEqual([busted, tunnel, impossible, unstoppable, nuclear, record], [0, 1, 2, 3, 4, 5], 'the numbers follow the list');
  { const six = [5, 5, 5, 5, 5, 5].map((at, k) => [at, 5 - k]); assert.deepEqual(said(six, 14, 0.3).map(x => x[1]), [busted, tunnel, impossible, unstoppable, nuclear, record], 'all at once: in this order'); }
  assert.deepEqual(said([[5, nuclear], [8, nuclear]]), [[5, nuclear], [8, nuclear]], 'NUCLEAR: every time');
  for (const k of [tunnel, record, busted]) assert.deepEqual(said([[5, k], [8, k]]), [[5, k]], `${SAY.ids[k]}: the first time only`);
  assert.deepEqual(said([[0.5, nuclear], [5, record], [5, nuclear]]).map(x => x[1]), [nuclear, nuclear, record], 'a second one too goes before NEW RECORD'); for (const k of [impossible, unstoppable]) assert.deepEqual(said([[5, k], [8, k]]), [[5, k], [8, k]], `${SAY.ids[k]}: every time`);
  // U10 — TUNNEL CITY at THE MOUTH or not at all: while another line is being said it waits `mouth` s, never the others' 3
  assert.equal(SAY.mouth, 0.8); assert.deepEqual(said([[5, record], [5.7, tunnel]]), [[5, record], [6.3, tunnel]], 'the other line ends in time'); assert.deepEqual(said([[5, record], [5.2, tunnel]]), [[5, record]], 'too late: not said'); assert.deepEqual(said([[5, nuclear], [5.2, tunnel], [5.2, unstoppable]]), [[5, nuclear], [6.3, unstoppable]], '… and the next one does not wait for it');
  assert.deepEqual(said([[5, record], [5, nuclear]]).map(x => x[1]), [nuclear, record], 'NUCLEAR first'); assert.deepEqual(said([[5, record], [5, tunnel], [5, nuclear]]).map(x => x[1]), [tunnel, nuclear, record]);
  { const o = said([[5, nuclear], [5.7, tunnel], [5.8, record]]); assert.equal(o.length, 3); for (let i = 1; i < o.length; i++) assert.ok(o[i][0] - o[i - 1][0] >= 1.2, 'one after the other'); }
  assert.deepEqual(said([[5, nuclear], [5, tunnel], [5, record]], 12, 2).map(x => x[1]), [tunnel, nuclear], 'NEW RECORD waited 3 s: it drops out');
  assert.deepEqual(said([[5, nuclear], [5.4, busted]]), [[5, nuclear], [5.4, busted]], 'BUSTED: at once');
  // U9 — UNSTOPPABLE: after TUNNEL CITY, before NUCLEAR; its slot is nobody else's
  assert.deepEqual(said([[5, record], [5, unstoppable], [5, tunnel], [5, nuclear]], 14, 0.6).map(x => x[1]), [tunnel, unstoppable, nuclear, record]); assert.deepEqual(said([[5, unstoppable], [5.4, busted]]), [[5, unstoppable], [5.4, busted]]);
  { const Q = SN.sayNew(), at = [...SAY.ids.keys(), SN.SAY_END, SN.SAY_RUN, ...SAY.ids.map((_, k) => SN.SAY_WAS + k)]; assert.deepEqual(at, [...Q.keys()], 'every number has a place of its own'); assert.deepEqual([...Q].slice(0, SN.SAY_END + 1), Array(SN.SAY_END + 1).fill(-1)); }
  // … every time a streak gets there; an ESCAPED (+3) jumps over the mark; over both at once: the higher one alone; lost before it was said: silent
  const streak = steps => { const Q = SN.sayNew(), o = []; let was = 0; SN.sayReset(Q, 0); for (let n = 0; n < 1800; n++) { const t = n / 60, s = steps.filter(x => t >= x[0]).at(-1); if (s && s[1] !== was) { SN.sayStreak(Q, was, s[1], t); was = s[1]; } const k = SN.sayNext(Q, t); if (k >= 0) { o.push(+t.toFixed(1), k); Q[SN.SAY_END] = t + 1.6; } } return o; }, U = unstoppable, I = impossible;
  assert.deepEqual(streak([[3, 19], [4, 20], [6, 21], [8, 30], [9, 0], [10, 5], [12, 19], [14, 22], [16, 23]]), [4.6, U, 8.6, I, 14.6, U]);
  assert.deepEqual(streak([[3, 19], [4, 20], [4.3, 0]]), []); assert.deepEqual(streak([[3, 29], [6, 32], [6.4, 0], [8, 29], [11, 30]]), [3.6, U, 8.6, U, 11.6, I], 'lost and reached again');
  assert.deepEqual(streak([[4, 30]]), [4.6, I], '0 → 30: IMPOSSIBLE alone'); assert.deepEqual(streak([[4, 30], [4.3, 0]]), []); assert.deepEqual(streak([[4, 20], [4.3, 30]]), [4.9, I], '20 not said yet as 30 comes: 30 alone'); assert.deepEqual(streak([[4, 30], [6, 0], [8, 31]]), [4.6, I, 8.6, I]); assert.deepEqual([...SAY.marks], [20, 30]);
  const Q = SN.sayNew(); SN.sayAsk(Q, record, 5); SN.sayDrop(Q); assert.equal(SN.sayNext(Q, 6), -1, 'the run is over: nothing but BUSTED');
});

test('A CORNER\'s NOTE rises a step through each stage; WHO KEEPS A VOICE: a free one, else the least important, the oldest', () => {
  for (let i = 1; i < CORNER_STEPS.length; i++) assert.ok(cornerRate(i) > cornerRate(i - 1)); assert.equal(cornerRate(99), cornerRate(CORNER_STEPS.length - 1)); assert.equal(cornerRate(0), 0.5);
  const slots = Array.from({ length: VOICES + 3 }, () => ({ on: false, pri: 0, at: 0 }));
  assert.equal(admit(slots, 1), -1, 'free');
  for (let i = 0; i < VOICES; i++) { slots[i].on = true; slots[i].pri = i < 2 ? 1 : 4; slots[i].at = 100 - i; }
  assert.equal(admit(slots, 2), 1); for (let i = 0; i < VOICES; i++) slots[i].pri = 5;
  assert.equal(admit(slots, 4), -2, 'refused'); assert.equal(admit(slots, 5), VOICES - 1);
});

// ============================================================ THE PLAYER on the real engine, a fake audio
const mkTarget = () => { const L = {}; return { L, addEventListener(t, fn) { (L[t] ||= []).push(fn); }, removeEventListener() {}, fire(t, e = {}) { for (const fn of L[t] || []) fn({ type: t, ...e }); } }; };
const doc = mkTarget(); doc.visibilityState = 'visible'; doc.hidden = false; doc.body = { classList: { contains: () => false }, dataset: {} }; doc.querySelectorAll = () => [];
const win = mkTarget();
globalThis.document = doc; globalThis.window = win;
const store = {};
globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
globalThis.location = { search: '' };
globalThis.matchMedia = q => ({ matches: /coarse/.test(q) });
try { Object.defineProperty(globalThis, 'navigator', { value: { audioSession: { type: '' }, userAgent: 'iPhone OS 18_7', sendBeacon: () => true }, configurable: true }); } catch { /* fine */ }
globalThis.Blob = class { constructor(parts) { this.parts = parts; } };
URL.createObjectURL = () => 'blob:silent';
class Param { constructor(v = 1) { this._v = v; this.sets = 0; } get value() { return this._v; } set value(v) { this._v = v; } cancelScheduledValues() {} setValueAtTime(v) { this._v = v; } linearRampToValueAtTime(v) { this._v = v; } setTargetAtTime(v) { this._v = v; this.sets++; } setValueCurveAtTime(c) { this._v = c[c.length - 1]; } exponentialRampToValueAtTime(v) { this._v = v; } }
const nodes = [];
class Node_ {
  constructor(kind, ctx) { this.kind = kind; this.ctx = ctx; this.outs = []; this.gain = new Param(1); this.pan = new Param(0); this.frequency = new Param(0); this.Q = new Param(0); this.playbackRate = new Param(1); this.threshold = new Param(); this.knee = new Param(); this.ratio = new Param(); this.attack = new Param(); this.release = new Param(); this.context = ctx; this.loop = false; nodes.push(this); }
  connect(x) { this.outs.push(x); return x; } disconnect() { this.gone = true; }
  start(...a) { this.started = a; } stop(...a) { this.stopped = a.length ? a : [0]; }
  addEventListener() {} getFloatTimeDomainData() {}
}
let decodes = 0;
const mkBuf = () => { const d = new Float32Array(4800); for (let i = 480; i < d.length; i++) d[i] = 0.5; return { duration: 1.2, sampleRate: 48000, length: 4800, numberOfChannels: 1, getChannelData: () => d }; };
const decodeFake = function (ab, ok) { decodes++; const b = mkBuf(); return new Promise(res => setTimeout(() => { if (ok) ok(b); res(b); }, 2)); };
class FakeAC {
  get currentTime() { const n = performance.now(); if (this.state === 'running') this._t += (n - this._at) / 1000; this._at = n; return this._t; }
  constructor() { this.state = 'suspended'; this._t = 1; this._at = performance.now(); this.destination = new Node_('dest', this); this.onstatechange = null; this.resumes = 0; this.sampleRate = 48000; this._L = []; }
  createGain() { return new Node_('gain', this); } createDynamicsCompressor() { return new Node_('comp', this); } createBufferSource() { return new Node_('src', this); } createOscillator() { return new Node_('osc', this); }
  createBuffer() { return { blip: true }; } createWaveShaper() { return new Node_('ws', this); } createStereoPanner() { return new Node_('pan', this); } createBiquadFilter() { return new Node_('bq', this); } createAnalyser() { return new Node_('an', this); }
  createMediaElementSource(el) { const n = new Node_('mes', this); n.el = el; return n; }
  decodeAudioData(ab, ok) { return decodeFake(ab, ok); }
  addEventListener(t, fn) { this._L.push(fn); } removeEventListener(t, fn) { this._L = this._L.filter(f => f !== fn); }
  set(s) { this.state = s; if (this.onstatechange) this.onstatechange(); for (const fn of [...this._L]) fn(); }
  resume() { this.resumes++; return new Promise(() => {}); } suspend() { this.set('suspended'); return Promise.resolve(); } close() { this.state = 'closed'; return Promise.resolve(); }
}
win.AudioContext = FakeAC;
let offlineMade = 0;
globalThis.OfflineAudioContext = class { constructor() { offlineMade++; } decodeAudioData(ab, ok) { return decodeFake(ab, ok); } };
const setI = globalThis.setInterval;
globalThis.setInterval = (fn, ms, ...a) => { const t = setI(fn, ms, ...a); if (t && t.unref) t.unref(); return t; };
globalThis.Audio = class { constructor() { this.paused = true; this.src = ''; } addEventListener() {} removeEventListener() {} play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } load() {} setAttribute() {} removeAttribute() {} getAttribute() { return null; } };
const fetched = [];
globalThis.fetch = async u => { fetched.push(String(u)); return { ok: true, status: 200, headers: { get: () => null }, body: null, arrayBuffer: async () => new ArrayBuffer(64), json: async () => ({}), blob: async () => ({}) }; };

const ROOT = new URL('../', import.meta.url).href;
const E = await import(ROOT + 'js/audio/engine.js');
const { updateSettings } = await import(ROOT + 'js/audio/settings.js');
const SFX = await import(ROOT + 'js/games/sideways/sfx.js');
E.installAudio();
updateSettings({ musicOff: false, sfxOff: false, muted: false });

// a fake bus (fx.js's shape) + the drawn car's record
const mkBus = () => { const hs = {}; return { on(n, fn) { (hs[n] ||= []).push(fn); return () => { hs[n] = hs[n].filter(f => f !== fn); }; }, fire(n, p = {}) { for (const fn of hs[n] || []) fn(p); }, names: () => Object.keys(hs) }; };
const DR = { x: 0, y: 1, h: 2, v: 3, spd: 5, t: 7, dt: 8, held: 11, tick: 14, run: 17, sk: 28, skl: 29, ch: 37, cg: 38, rev: 49, n: 50 };
const mkD = (run, t, o = {}) => { const d = new Float64Array(DR.n); d[DR.run] = run; d[DR.spd] = o.spd || 26; d[DR.h] = o.slip || 0; d[DR.held] = o.held ? 1 : 0; d[DR.t] = t; d[DR.tick] = Math.round(t * 60); d[DR.dt] = 1 / 60; d[DR.sk] = o.sk || 0; d[DR.skl] = o.skl || 0; d[DR.rev] = o.rev == null ? 1 : o.rev; d[DR.ch] = o.ch || 0; d[DR.cg] = o.cg || 0; return d; };
const K0 = { corners: 0, pf: 0, pj: 0 };
const ids = (from = 0) => SFX.played().slice(from).map(p => p.id);
/** a one-shot that has played out (the fake sources never end by themselves): its voice is free again */
const endAll = () => { for (const n of nodes) if (n.kind === 'src' && !n.loop && n.onended && !n._done) { n._done = true; n.onended({ target: n }); } };
/** a page's sound under the tests' own clock: go(seconds, look, car) drives it a frame at a time → what started */
const rig = (o = {}) => {
  const bus = mkBus(), snd = SFX.createSound({ fx: bus, D: DR, rnd: () => 0.5, ...o }), K = { ...K0 };
  let n = 0;
  const R = { bus, snd, K, t: () => n / 60, run: 1, X: null, one(o2 = {}) { snd.frame(mkD(R.run, n / 60, o2), K, null, R.X); n++; },
    go(s, o2 = {}) { endAll(); const from = SFX.counts().plays; for (let i = 0, k = Math.round(s * 60); i < k; i++) R.one(o2); return R.since(from); },
    since: from => SFX.played().slice(-(SFX.counts().plays - from) || SFX.played().length).map(p => p.id),
    ev(name, p = {}, o2 = {}) { endAll(); const from = SFX.counts().plays; bus.fire(name, p); R.one(o2); return R.since(from); } };
  return R;
};
const pop = snd => ({ i: 0, n: 3, size: 1, cls: 1, hold: 40, peak: 0.3, snd });

test('THE GAME RUNS WITH AUDIO UNAVAILABLE; THE FIRST SET is fetched + decoded behind the opening, THE SECOND right after it, never waited for', async () => {
  assert.equal(E.getContext(), null, 'no audio context exists yet');
  SFX.fetchSounds(); SFX.fetchSounds();
  const one = SOUNDS.filter(s => s.set === 1).length;
  assert.equal(fetched.filter(u => /\.mp3/.test(u)).length, one, 'the first set, asked for ONCE, as the page opens');
  await SFX.whenReady(2000);
  assert.equal(SFX.ready(), true, 'the first set is decoded BEFORE the first drive, with no tap');
  for (let i = 0; i < 100 && !SFX.ready2(); i++) await sleep(5);
  assert.equal(SFX.ready2(), true, 'the second set follows'); assert.equal(fetched.filter(u => /\.mp3/.test(u)).length, SOUNDS.length); assert.equal(decodes, SOUNDS.length, 'one decode a file'); assert.equal(offlineMade, 1);
  const { bus, snd, go } = rig(), before = SFX.counts().plays;
  assert.deepEqual(bus.names().sort(), [...EVENTS].sort(), 'a handler on every event of THE FIRE\'s bus');
  assert.ok(EVENTS.every(n => HEARD.includes(n)), 'the SOUND line knows them all');
  assert.doesNotThrow(() => { go(0.5, { held: 1, slip: 0.3 }); for (const n of EVENTS) bus.fire(n, { i: 0, n: 1, cls: 1, hold: 40, peak: 0.3, snd: 2, level: 3, how: 1, was: 2, kind: 1, cop: true, on: true }); go(0.5); });
  assert.equal(SFX.counts().plays, before, 'nothing played'); assert.equal(SFX.loopsNow(), null, 'no loop'); assert.equal(snd.state().unlocked, false);
  snd.end();
});

test('EVERY EVENT PLAYS ITS SOUND (after the first tap) — and NOTHING is fetched or decoded in the run', async () => {
  doc.fire('touchend');                                       // THE FIRST TAP (the shared unlock)
  const ctx = E.getContext(); assert.ok(ctx); ctx.set('running'); await sleep(30);
  assert.equal(E.isUnlocked(), true);
  const d0 = decodes, f0 = fetched.length, R = rig(), { ev, go, K } = R;
  const s0 = nodes.filter(n => n.kind === 'src').length;
  assert.deepEqual(go(0.02), [], 'the start: the loop fades in, no rev of its own');
  const L = SFX.loopsNow();
  assert.ok(L && L.src.length === 3 && L.src.every(x => x.loop)); assert.equal(nodes.filter(n => n.kind === 'src').length - s0, 3, 'three loops, ONE source each');
  for (let i = 0; i < 3; i++) { const d = SOUNDS.find(s => s.id === LOOPS[i]).data; near(L.src[i].loopEnd - L.src[i].loopStart, d.loop, 1e-9, 'the padded window'); }
  assert.ok(L.g[0].outs[0] === L.bus && L.g[1].outs[0] !== L.bus && L.g[2].outs[0] !== L.bus, 'the engine alone behind its own gain (the dips, the echo)');
  assert.deepEqual(go(0.3, { held: 1, slip: 0.4 }), [], 'into a slide: no pop');
  go(2); near(L.g[0].gain.value, gainOf('engine'), 0.004, 'at full pull: its whole level'); const top = L.src[0].playbackRate.value;
  go(1, { held: 1, slip: 0.4, rev: 0 }); near(L.g[0].gain.value, gainOf('engine', -3), 0.004, 'at the bottom 3 dB softer — and it never stops'); near(L.src[0].playbackRate.value / top, 0.9 / 1.1, 0.005, 'the pitch down'); near(L.g[1].gain.value, gainOf('screech'), 1e-6, 'the screech is in');
  assert.deepEqual(go(1), [], 'out of it: no surge'); assert.equal(L.g[1].gain.value, 0);
  // the events, one by one
  assert.deepEqual(ev('popups'), ['pop-ups']);
  assert.deepEqual(ev('pop', pop(1)), ['pop-small']); assert.deepEqual(ev('pop', pop(2)), ['pop-big']); assert.deepEqual(ev('pop', pop(0)), [], 'THE FIRE says none: none');
  assert.deepEqual(ev('pop', { ...pop(2), i: 1 }), [], 'ONE SOUND A BURST'); assert.deepEqual(ev('pop', { ...pop(2), cls: 3 }), [], 'PERFECT\'s burst has its own');
  for (const b of [...BLASTS, BLASTS[0]]) assert.deepEqual(ev('perfect', { n: 1 }), [b, 'blip', 'blip', 'blip'], 'PERFECT: the three blasts in turn + the shimmer');
  near(SFX.played().at(-4).gain, gainOf(BLASTS[0]), 1e-9, 'at full size, every time'); assert.deepEqual(SFX.played().slice(-3).map(p => p.rate), SHIMMER.map(x => x[0]));
  assert.deepEqual(ev('gear', { big: false }), ['gear-up', 'pop-big']); near(L.bus.gain.value, SN.DIP.gear, 1e-9, 'the engine dips under it');
  assert.deepEqual(ev('gem'), ['gem']); near(L.bus.gain.value, SN.DIP.gear, 1e-9, 'two dips never multiply: the deepest wins');
  go(1.2); near(L.bus.gain.value, 1, 0.005, 'whole again'); assert.deepEqual(ev('gear', { big: true }), ['gear-up', 'double-bang']); go(1.2);
  assert.deepEqual(ev('gem'), ['gem']); near(L.bus.gain.value, SN.DIP.shot, 1e-9, '−4 dB under the gem'); go(0.5);
  assert.deepEqual(ev('best', { m: 120 }), ['best'], 'no old best: no announcer'); assert.deepEqual(go(4), []);
  K.corners = 1; assert.deepEqual(go(0.02), ['blip']); assert.equal(SFX.played().at(-1).rate, cornerRate(0)); K.corners = 2; go(0.02); assert.equal(SFX.played().at(-1).rate, cornerRate(1));
  ev('scrape', { on: true }); near(L.g[2].gain.value, gainOf('scrape'), 1e-9, 'the scrape'); ev('scrape', { on: false }); assert.equal(L.g[2].gain.value, 0);
  assert.deepEqual(ev('near', { kind: 0 }), ['near-miss', 'horn-car']); assert.deepEqual(ev('near', { kind: 4 }), ['near-miss'], 'no second horn within the gap'); go(3); assert.deepEqual(ev('near', { kind: 4 }), ['near-miss', 'horn-truck']);
  assert.deepEqual(ev('jump'), ['jump']); assert.deepEqual(ev('land'), ['landing']); assert.deepEqual(ev('brake'), ['air-brake']);
  // THE CHASE
  assert.deepEqual(ev('chase', { id: 3 }, { ch: 1, cg: 900 }), ['whoop']); assert.equal(R.snd.state().sirens, 1); const far = R.snd.state().siren; go(0.1, { ch: 1, cg: 50 }); assert.ok(R.snd.state().siren > far, 'louder as he closes');
  assert.deepEqual(ev('escape', {}), []); assert.equal(R.snd.state().siren, 0); assert.deepEqual(ev('wreck', {}), ['cop-wreck']);
  // HOT STREAK
  assert.deepEqual(ev('streak', { level: 1, was: 0, how: 1 }), ['streak-up']); assert.deepEqual(ev('streak', { level: 2, was: 1, how: 1 }), ['streak-up']);
  R.bus.fire('perfect', { n: 5 }); assert.deepEqual(ev('streak', { level: 3, was: 2, how: 1 }), ['nuke-ignite', 'blip', 'blip', 'blip'], 'NUCLEAR: in place of that PERFECT\'s blast, never both');
  assert.deepEqual(go(1), ['say-nuclear'], 'then the announcer'); near(SFX.played().at(-1).when - SFX.played().at(-2).when, 0, 5, 'later');
  assert.deepEqual(ev('streak', { level: 2, was: 3, how: 2 }), ['flame-out']); const lost = SFX.played().at(-1).gain; assert.deepEqual(ev('streak', { level: 0, was: 2, how: 3 }), ['flame-out']); assert.ok(SFX.played().at(-1).gain < lost, 'snuffed: softer');
  assert.deepEqual(ev('streak', { level: 0, was: 0, how: 3 }), []);
  // U7 — EVERY TIME, two takes in turn; THE TEST PAGE's ignition (`demo`) the same
  assert.deepEqual(ev('streak', { level: 3, was: 2, how: 1 }), ['nuke-ignite']); assert.deepEqual(go(1), ['say-nuclear-2'], 'again, the other take'); assert.deepEqual(ev('streak', { level: 3, was: 2, how: 1, demo: true }), ['nuke-ignite']); assert.deepEqual(go(1), ['say-nuclear']);
  // … while it burns the jets shoot out at a near miss + a clean landing: the big pop with them (at HOT, ON FIRE: none)
  go(3, { skl: 3 }); assert.deepEqual(ev('near', { kind: 0 }, { skl: 3 }), ['near-miss', 'horn-car', 'pop-big']); assert.deepEqual(ev('land', {}, { skl: 3 }), ['landing', 'pop-big']); go(3, { skl: 2 }); assert.deepEqual(ev('land', {}, { skl: 2 }), ['landing']); go(0.1);
  assert.deepEqual([14, 15, 16, 20, 21, 30].map(sk => go(0.02, { sk }).length), [0, 0, 0, 0, 0, 0], 'U9: the count alone makes no sound'); go(0.1, { sk: 40 }); assert.deepEqual(ev('mark', { n: 40 }), ['explosion'], 'THE FIRE\'s one event does: an explosion a mark'); assert.deepEqual(ev('mark', { n: 15 }), ['explosion']); assert.deepEqual(go(1), [], 'a voice at 20 and 30 alone');
  assert.deepEqual(ev('streak', { level: 3, was: 0, how: 1, mark: 30 }), [], 'one jump over NUCLEAR and a mark: no bang of its own'); assert.deepEqual(go(1), []); ev('streak', { level: 0, was: 3, how: 3, mark: 0 }); go(0.1, { sk: 0 });
  // THE CRASH
  R.bus.fire('hit', { kind: 2 }); assert.deepEqual(ev('crash', { side: 1 }), ['barrier-hit', 'glass']); assert.deepEqual(SFX.played().slice(-3).map(p => p.id), ['car-crash', 'barrier-hit', 'glass']); assert.ok(SFX.played().at(-2).gain < gainOf('barrier-hit'), 'softer after the crunch');
  assert.ok(L.src.every(x => x.stopped), 'the loops are cut'); R.run = 2; go(0.1);
  assert.deepEqual(ev('fall'), ['fall']); assert.deepEqual(ev('splash'), ['splash']); assert.deepEqual(ev('crash', { gap: true }), ['barrier-hit'], 'MISSED THE JUMP: a clunk, no glass');
  assert.equal(decodes, d0, 'NOTHING decodes in a run'); assert.equal(fetched.length, f0, 'nothing is fetched');
  R.run = 0; go(0.1); await sleep(130); R.run = 1; assert.deepEqual(go(0.1), []); assert.ok(SFX.loopsNow(), 'PLAY AGAIN: the loop, nothing else'); R.snd.end();
});

test('NUCLEAR\'s TWO TAKES (U7): in turn within a run, a run\'s first from run to run; one that was not heard takes no turn; the crash and BUSTED cut either', async () => {
  await sleep(130);
  const R = rig(), up = () => { R.ev('streak', { level: 3, was: 2, how: 1 }); return R.go(1.6); }, again = () => { R.run = 0; R.go(0.1); R.run = 1; R.go(2.2); };
  again(); const first = up(); assert.equal(first.length, 1); assert.ok(NUKES.includes(first[0])); const other = NUKES[1 - NUKES.indexOf(first[0])];
  assert.deepEqual([up(), up(), up()].flat(), [other, first[0], other], 'in turn');
  for (const [i, want] of [other, first[0], other].entries()) { again(); assert.deepEqual(up(), [want], `run ${i + 2} starts with the other one`); }
  again(); again(); assert.deepEqual(up(), [first[0]], 'a run that never got there takes no turn');
  // either take is cut by the crash
  for (let i = 0; i < 2; i++) { again(); R.ev('streak', { level: 3, was: 2, how: 1 }); R.go(0.5); const n = nodes.filter(x => x.kind === 'src').at(-1), id = SFX.played().at(-1).id; assert.ok(NUKES.includes(id)); assert.ok(!n.stopped); R.bus.fire('crash', { side: 1 }); assert.ok(n.stopped, `${id}: cut`); }
  R.snd.end();
});

test('UNSTOPPABLE + IMPOSSIBLE (U9): 0.45 s into the explosion of the mark, every time; a streak lost first: silent; the crash cuts it; no mark (a run picked up again) = no word', async () => {
  await sleep(130);
  const R = rig(), { go, ev } = R, mark = (n, sk = n) => { const a = ev('mark', { n }, { sk }); return [...a, ...go(0.4, { sk })]; }; go(2.5, { sk: 19 });
  assert.deepEqual(mark(20), ['explosion']); assert.deepEqual(go(0.3, { sk: 20 }), ['say-unstoppable']); assert.equal(SFX.played().at(-1).gain, gainOf('say-unstoppable')); assert.deepEqual(go(4, { sk: 29 }), []);
  assert.deepEqual(mark(30, 32), ['explosion']); assert.deepEqual(go(0.3, { sk: 32 }), ['say-impossible']); assert.equal(SFX.played().at(-1).gain, gainOf('say-impossible')); assert.equal(gainOf('say-impossible'), gainOf('say-unstoppable'), 'the same loudness'); go(3, { sk: 32 });
  go(1, { sk: 0 }); go(1, { sk: 29 }); mark(30); assert.deepEqual(go(3, { sk: 0 }), [], 'lost before it was said'); go(1, { sk: 19 }); mark(20, 22); assert.deepEqual(go(1, { sk: 22 }), ['say-unstoppable'], 'a new streak');
  const n = nodes.filter(x => x.kind === 'src').at(-1); assert.ok(!n.stopped); R.bus.fire('crash', { side: 1 }); assert.ok(n.stopped, 'cut by the crash');
  R.run = 0; go(0.1); R.run = 1; assert.deepEqual(go(4, { sk: 25 }), [], 'picked up again at 25'); R.run = 0; go(0.1); R.run = 1; assert.deepEqual(go(4, { sk: 30 }), [], '… at 30'); R.snd.end();
});

test('NO POP INTO A SLIDE · THE CRACKLE (0.9 s and more, judged without a PERFECT, in time, 4 s apart; quick taps after a short slide make none) · a blast cuts it, a release\'s pop and a chirp', async () => {
  await sleep(130);
  const R = rig(), { go, K } = R; go(1);
  for (let i = 0; i < 6; i++) { assert.ok(!go(0.3, { held: 1, slip: 0.2 }).some(x => /^pop/.test(x)), 'into a slide: nothing'); go(1.2); }
  const corner = (s, pf, wait = 0.1) => { go(s, { held: 1, slip: 0.2 }); go(wait); K.pj++; if (pf) K.pf++; const h = go(0.1).includes('crackle'); go(1); return h; };
  go(4); assert.equal(corner(1, 0), true, 'a long slide, no PERFECT'); assert.equal(corner(1, 0), false, 'too soon'); go(4); assert.equal(corner(0.7, 0), false, 'too short'); assert.equal(corner(1, 1), false, 'a PERFECT'); assert.equal(corner(1, 0, 0.45), false, 'judged too late');
  // THE BUG (U4): a short slide, then two quick taps — its length counted on to 0.9 s and more
  go(0.7, { held: 1, slip: 0.2 }); for (let i = 0; i < 2; i++) { go(0.07, { slip: 0.2 }); go(0.05, { held: 1, slip: 0.2 }); } go(0.05); K.pj++; assert.ok(!go(0.2).includes('crackle'), 'a tap never lengthens the slide before it'); go(2);
  assert.equal(corner(1, 0), true); go(4); go(1, { held: 1, slip: 0.2 }); go(0.02); K.pj++; go(0.05); const c = nodes.filter(n => n.kind === 'src').at(-1); assert.equal(SFX.played().at(-1).id, 'crackle'); R.bus.fire('perfect', { n: 2 }); R.one(); assert.ok(c.stopped, 'the blast cuts the crackle');
  const src = () => nodes.filter(n => n.kind === 'src').at(-1), blast = () => { R.bus.fire('perfect', { n: 3 }); R.one(); };
  for (const k of [1, 2]) { go(1); R.bus.fire('pop', pop(k)); const q = src(); assert.ok(!q.stopped); blast(); assert.ok(q.stopped, `… and a release's ${k === 1 ? 'small' : 'big'} pop still ringing`); }
  go(1); R.bus.fire('gear', { big: false }); const g = src(); blast(); assert.ok(BLASTS.includes(SFX.played().at(-4).id)); assert.ok(!g.stopped, 'never GEAR UP\'s own pop beside it');
  // THE CHIRP: one every 2 s, never within 0.4 s of a blast
  const chirp = () => { R.bus.fire('slide', { on: true }); go(0.4, { held: 1, slip: 0.4 }); const n = SFX.counts().plays; R.bus.fire('slide', { on: false }); go(0.16); return R.since(n).slice(0, SFX.counts().plays - n).includes('chirp'); };
  go(3); assert.equal(chirp(), true); go(0.5); assert.equal(chirp(), false, 'too soon'); go(1.7); assert.equal(chirp(), true); const h = src(); assert.ok(!h.stopped); blast(); assert.ok(h.stopped, 'a blast right after it cuts it');
  go(3); R.bus.fire('slide', { on: true }); go(0.4, { held: 1, slip: 0.4 }); blast(); { const n = SFX.counts().plays; R.bus.fire('slide', { on: false }); go(0.3); assert.equal(SFX.counts().plays, n, 'none right after a blast'); }
  go(3); R.bus.fire('slide', { on: true }); go(0.4, { held: 1, slip: 0.4 }); { const n = SFX.counts().plays; R.bus.fire('slide', { on: false }); go(0.1); R.bus.fire('perfect', { n: 4 }); go(0.3); assert.ok(!R.since(n).slice(0, SFX.counts().plays - n).includes('chirp'), 'a PERFECT judged 0.1 s after its slide: the blast alone'); }
  R.snd.end();
});

test('THE ANNOUNCER in a drive: TUNNEL CITY at the mouth, NEW RECORD over an old best of 10, BUSTED over the crash; the music down to a third under it, the deepest duck wins, back over 0.6 s', async () => {
  await sleep(130);
  let level = 1; const calls = [], music = { duck(l, s) { calls.push([l, s]); level = l; }, level: () => level };
  const R = rig({ music, bestNow: () => 9 }), { go, ev } = R;
  go(0.02); assert.deepEqual(calls.at(-1), [MIX.music, MIX.duckOut], 'up from the start line\'s 1'); go(1); assert.equal(calls.length, 1, 'asked once, not a frame');
  ev('best'); assert.ok(!go(5).includes('say-record'), 'an old best of 9: no announcer'); R.snd.end(); await sleep(130);
  const A = rig({ music, bestNow: () => 10 }); A.go(3); A.ev('best'); assert.ok(A.go(5).includes('say-record'));
  // (U10: on THE MOUTH's own frame — districts.js#DST.mouth went up; inside alone, a run that began there, says nothing)
  A.X = new Float64Array(DST.n); A.X[DST.inside] = 1; assert.deepEqual(A.go(0.1), []); A.X[DST.mouth] = 1; assert.deepEqual(A.go(0.1), ['say-tunnel']); assert.deepEqual(calls.at(-1), [DUCK.say, MIX.duckIn]); near(SFX.loopsNow().bus.gain.value, SN.DIP.shot, 1e-9, 'the engine dips');
  A.ev('gear', { big: false }); assert.equal(level, DUCK.say, 'GEAR UP\'s duck is no deeper'); A.ev('crash', { cop: true }); assert.equal(level, DUCK.crash[0], 'the crash\'s is');
  A.run = 2; assert.deepEqual(A.go(1), ['say-busted']); assert.equal(level, DUCK.crash[0]);
  A.run = 0; A.X.fill(0); A.go(0.1); A.run = 1; A.go(3); A.X[DST.mouth] = 1; assert.deepEqual(A.go(2), ['say-tunnel'], 'the next run: again, once');
  A.snd.end(); await sleep(130);
  // THE BACKUP's hands (?music=0: the shared player) hold 1 at the most: asked for 1.33 it would be asked again every frame
  const n0 = calls.length; level = 0.5; const B = rig({ music: { duck(l, s) { calls.push([l, s]); level = Math.min(1, l); }, level: () => level, most: 1 } }); B.go(1, { skl: 3 }); assert.deepEqual(calls.slice(n0), [[1, MIX.duckOut]], 'once, not a frame'); B.snd.end();
});

test('THE START: the engine fades in over 0.25 s, never a rev · `?engine=old` in the player: the pitch by the speed alone, its own gains, no dip under a one-shot, the same dip under a GEAR UP', async () => {
  await sleep(130);
  const taus = [], put = Param.prototype.setTargetAtTime; Param.prototype.setTargetAtTime = function (v, t, tau) { taus.push([this, tau]); return put.call(this, v, t, tau); };
  try {
    const N = rig(); for (let i = 0; i < 20; i++) N.one({ rev: 0.5 + i / 40 }); const g = SFX.loopsNow().g[0].gain, my = taus.filter(x => x[0] === g).map(x => x[1]);
    assert.ok(my.length > 5 && my.slice(0, 5).every(x => Math.abs(x - ENGINE.fadeIn / 3) < 1e-9), 'eased in, though the revs move'); assert.equal(my.at(-1), 0.015, 'then it follows them'); N.snd.end();
  } finally { Param.prototype.setTargetAtTime = put; }
  await sleep(130);
  const O = rig({ engine: 'old' }); O.go(1, { spd: 24, rev: 0 }); const L = SFX.loopsNow(); near(L.src[0].playbackRate.value, 0.8, 0.002, 'at 24 m/s'); near(L.g[0].gain.value, 0.12, 0.004, 'its gain'); O.go(1, { spd: 24, rev: 1 }); near(L.src[0].playbackRate.value, 0.8, 0.002, 'the revs: nothing');
  O.go(1, { spd: 40.5, rev: 1 }); near(L.src[0].playbackRate.value, 1.24, 0.002, 'at speed'); O.ev('gem', {}, { spd: 40.5 }); near(L.bus.gain.value, 1, 0.005, 'no dip under the gem'); O.ev('gear', { big: false }, { spd: 40.5 }); near(L.bus.gain.value, SN.DIP.gear, 1e-9, 'under a GEAR UP: as it was'); O.snd.end();
});

test('MUTE = SILENT: with the site\'s sound off nothing plays, no loop runs, nothing waits — and it all comes back with the sound', async () => {
  updateSettings({ muted: true }); await sleep(250);
  assert.equal(E.audioHushed(), true, 'the site is hushed');
  const R = rig(), before = SFX.counts().plays;
  R.go(0.5, { held: 1, slip: 0.4 }); for (const [n, p] of [['popups'], ['pop', pop(2)], ['perfect', { n: 1 }], ['streak', { level: 3, was: 2, how: 1 }], ['gear', { big: true }], ['chase', {}], ['crash', { cop: true }]]) R.ev(n, p);
  R.K.corners = 4; R.go(1);
  assert.equal(SFX.counts().plays, before, 'nothing played'); assert.equal(SFX.loopsNow(), null, 'no loop runs'); R.snd.end();
  updateSettings({ muted: false }); await sleep(50);
  const ctx = E.getContext(); doc.fire('touchend'); ctx.set('running'); await sleep(250);
  if (E.isUnlocked()) { const b = rig(); assert.deepEqual(b.ev('popups').filter(x => x === 'pop-ups'), ['pop-ups'], 'the sound is back'); b.snd.end(); }
});

test('A LOCKED PHONE + A REBUILT AUDIO CONTEXT in a chase: the engine, the siren and the voices come back by themselves; nothing is decoded again', async () => {
  await sleep(130);
  const R = rig(), d0 = decodes; R.go(1); R.ev('chase', { id: 1 }, { ch: 1, cg: 400 });
  assert.ok(SFX.loopsNow() && R.snd.state().siren > 0);
  // the leave: every bed is cut at once (engine.js); the way back: the first frame starts them
  globalThis.document.visibilityState = 'hidden'; doc.hidden = true; doc.fire('visibilitychange'); for (let i = 0; i < 100 && SFX.loopsNow(); i++) await sleep(20);   // (THE CUT IN ONE ORDER: the master's ramp first, then the beds)
  assert.equal(SFX.loopsNow(), null, 'locked: the engine is cut'); assert.equal(R.snd.state().siren, 0, 'and the siren');
  doc.visibilityState = 'visible'; doc.hidden = false; doc.fire('visibilitychange'); { const c = E.getContext(); c.set('running'); } doc.fire('touchend'); await sleep(250); { const c = E.getContext(); if (c.state !== 'running') c.set('running'); }
  R.go(0.1, { ch: 1, cg: 400 });
  assert.ok(SFX.loopsNow(), 'back: the engine'); assert.ok(R.snd.state().siren > 0, 'and the siren, the chase still on');
  // iOS never gives the context back: the next tap builds a new one
  const old = E.getContext(); E.simulateStuck(); await sleep(20); for (let i = 0; i < 40 && E.getContext() === old; i++) { doc.fire('touchend'); await sleep(100); }
  const ctx = E.getContext(); assert.notEqual(ctx, old, 'a new context'); ctx.set('running'); await sleep(60);
  assert.equal(SFX.loopsNow(), null, 'the old loops are gone with it');
  R.go(0.1, { ch: 1, cg: 400 });
  const L = SFX.loopsNow(); assert.ok(L && L.src.every(x => x.context === ctx) && L.bus.context === ctx, 'the engine on the new one, behind a new shared gain'); assert.ok(R.snd.state().siren > 0, 'the siren too');
  assert.deepEqual(R.ev('gem'), ['gem']); assert.equal(decodes, d0, 'nothing decoded again');
  R.ev('escape', {}); R.go(0.5); assert.equal(R.snd.state().siren, 0); R.snd.end();
});

// ============================================================ the source: zero garbage, the lab's wiring, the docs
test('ZERO GARBAGE (as source): the player\'s frame + its handlers make no list, record, closure or string; a one-shot makes ONE thing — its buffer source', () => {
  const sf = code(`${SW}sfx.js`), body = (from, to) => { const i = sf.indexOf(from); assert.ok(i > 0, from); return sf.slice(i + from.length, sf.indexOf(to, i)); };
  const bad = /=>|\bfunction\b|\bnew \w|\[\s*\.\.\.|\{\s*\.\.\.|`|\.map\(|\.filter\(|\.slice\(|\.push\(|\.concat\(|Object\.\w+\(|JSON\./;
  for (const [a, b] of [['    frame(d, K, C, X = null) {', '    end() {'], ['  function weather(X, run) {', '  function bangs('], ['  function bangs(K, t) {', '  return {'], ['  function ease(param, k, v, min, tau, ctx) {', '  function weather(']]) assert.doesNotMatch(body(a, b), bad, a);
  const start = body('function start(id, rate, vol, delay, late) {', 'let lateId');
  assert.equal((start.match(/ctx\.create\w+\(/g) || []).length, 2, 'its buffer source — and its voice\'s gain, made ONCE a context');
  assert.match(start, /if \(v\.gctx !== ctx\) \{ v\.g = ctx\.createGain\(\); v\.g\.connect\(dst\); v\.gctx = ctx; \}/); assert.match(start, /src\.onended = v\.ended;/, 'no closure a play');
  assert.doesNotMatch(body('  if (fx && fx.on) {', '  function ease(').replace(/on\('\w+', (\(\)|p) =>/g, ''), bad, 'a handler makes nothing');
  assert.doesNotMatch(sf, /\.state === 'running'/); assert.match(sf, /globalThis\.__nsAudioBeds\(\{ pause\(\) \{ stopLoops\(0\.02\); \}, resume\(\) \{\} \}\)/); assert.match(sf, /const f = globalThis\.__nsHoldAwake;/);
  for (const p of ['sounds.js', 'sfx.js']) assert.doesNotMatch(read(`${SW}${p}`), /\?(landing|whoop|wreck|gem|rain|thunder|sirenfade)=|crash=b|GEAR_TAKES|backfire-\d|bf-\d/, `${p}: the old takes + their switches are gone`);
});

test('THE STAGE (as source): the shared engine + the sounds behind THE DOOR (zero server calls), the first set decoded before TAP TO DRIVE; the music by THE GAME LOOK; the page\'s own sound switch', () => {
  const lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), raw = (read(`${SW}lab.js`) + read(`${SW}stage.js`));
  assert.match(lab, /window\.fetch = \(u, o\) => \(toApi\(u\) \? Promise\.reject\(new TypeError\('this page never calls the server'\)\) : pageFetch\(u, o\)\);/);
  assert.match(lab, /if \(pageBeacon\) navigator\.sendBeacon = \(u, d\) => \(toApi\(u\) \? true : pageBeacon\(u, d\)\);/);
  assert.ok(lab.indexOf('window.fetch = (u, o)') < lab.indexOf("import('../../audio/engine.js')"), 'the door stands before the engine is asked for');
  assert.doesNotMatch(lab, /firebase|WebSocket|EventSource/); assert.equal(lab.split('/api/').length, 2, '/api/ is named ONCE on the page: by the door that stops it');
  assert.match(lab, /AE\.installAudio\(\); SF\.fetchSounds\(\);/); assert.match(lab, /await SF\.whenReady\(1500\);/);
  assert.ok(lab.indexOf('await SF.whenReady(1500);') < lab.lastIndexOf("setState('ready');"), '… before the first drive');
  assert.match(lab, /const makeSound = \(\) => SF\.createSound\(\{ fx: view\.fx, D: DRAWN, gearGain: GEAR_GAIN, engineVol: ENGINE_VOL, engine: ENGINE_IS, bestNow: \(\) => best, music: DM \? DM\.hands : \{ duck: MU\.duckMusic, level: MU\.musicDuckLevel, tone: MU\.filterMusic, most: 1 \} \}\);/);
  assert.match(lab, /snd = makeSound\(\);/); assert.match(lab, /if \(snd\) snd\.frame\(D, K, R\.course, lost \? null : view\.district\);/, 'a frame of the sound after the picture\'s');
  assert.match(lab, /MU\.playMusic\(musicFor\(l\)\[0\]\);/); assert.match(lab, /MU\.setListProvider\(`mood:\$\{md\}`,/); assert.ok(raw.includes('SOUND: '), 'the panel\'s SOUND line');
  assert.match(lab, /const off = SS\.soundState\(ST\.settings\) === 'all';\s*if \(!flip\) return off \? 'OFF' : 'ON';\s*ST\.updateSettings\(off \? \{ musicOff: false, sfxOff: false, muted: false \} : \{ musicOff: true, sfxOff: true, muted: false \}\);\s*return off \? 'ON' : 'OFF';/);
  assert.match(lab, /soundBtn\.addEventListener\('pointerup', e => \{ e\.stopPropagation\(\); sayBtn\(S\.sound\(true\)\); paintPanel\(\); \}\);/); assert.match(lab, /S\.ready\.then\(\(\) => \{ sayBtn\(S\.sound\(false\)\);/);
});

test('THE DOC names every sound + its file; the pass log is there', () => {
  const doc_ = read('docs/sideways.md'), at = doc_.indexOf('## THE SOUND');
  assert.ok(at > 0, 'docs/sideways.md "THE SOUND"');
  const sec = doc_.slice(at, doc_.indexOf('\n## ', at + 10));
  for (const s of [...SOUNDS, ...LATE]) assert.ok(sec.includes(s.file), `the doc names ${s.file}`);
  for (const w of ['?enginevol=', '?engine=old', '?gearvol=', 'ElevenLabs', 'mood:day', 'mood:late']) assert.ok(sec.includes(w), w);
  assert.ok(existsSync(new URL('../docs/games/passes/sideways-u4.md', import.meta.url)), 'the pass log');
});

test('U9 — THE WORD\'s TURN: at once on a free place · after ESCAPED! whole, also when GEAR UP comes 73 … 78 ticks after it (a gap of 0 … 3 free ticks) · retaken early: anew · retaken late: seen', async () => {
  const { wordAsk, wordStep, WORD_FREE } = await import('../js/games/sideways/sounds.js'), S = 0.85, T = 1 / 60;
  /** the ticks the word stands on, the place taken on `taken(tick)` */
  const drive = (taken, n = 400) => { const W = new Float64Array(3), on = []; wordAsk(W); for (let i = 0; i < n; i++) if (wordStep(W, 5 + i * T, taken(i), S) >= 0) on.push(i); return on; };
  const free = drive(() => false); assert.equal(free[0], 0); assert.ok(free.length >= 50 && free.length <= 52, `its whole time (${free.length})`);
  for (let gear = 60; gear <= 90; gear++) {
    const on = drive(i => i < 75 || (i >= gear && i < gear + 78)), run = on.filter((x, i) => i === 0 || x === on[i - 1] + 1).length;
    assert.ok(on.length >= 50, `GEAR UP ${gear} ticks after ESCAPED!: the word comes (${on.length} ticks)`); assert.equal(on.at(-1) - on.at(-51 + 1), 49, `… and stands whole at the end (${run})`);
    if (gear < 75 + Math.ceil(WORD_FREE / T)) assert.ok(on[0] >= gear + 78, `no flash of it in the gap (GEAR UP at ${gear})`);
  }
  assert.ok(drive(i => i >= 40 && i < 118).at(-1) < 40, 'seen for more than half its time: not said twice');
  assert.ok(drive(i => i >= 5 && i < 83).at(-1) > 130, 'gone after five ticks: it comes again, whole');
});
