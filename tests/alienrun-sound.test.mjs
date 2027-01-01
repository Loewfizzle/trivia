// THE ALIEN RUNNER — THE SOUNDS (docs/alienrun.md "THE SOUNDS"): the 38 files against their list, each with its moment; over real runs at trips 1, 2 and 6 the loudest moment lands where it belongs;
// the player on a stand-in audio engine: muted, held, away = nothing, never more than 16 voices. What it SOUNDS like: the owner's ears.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SET, SET_V } from '../js/games/alienrun/sfx-set.js';
import { MIX, MOST, VOICES, LOOPS, LOOP, SMALL, GIVES, NOTES, noteOf, lin, ceiling, CEIL, DUCK } from '../js/games/alienrun/mix.js';
import { createSfx } from '../js/games/alienrun/sfx.js';
import { createEars } from '../js/games/alienrun/ears.js';
import { stationOf, SHUT, DOWN, OUT } from '../js/games/alienrun/places.js';
import { createRun, step, EV } from '../js/games/alienrun/engine.js';
import { createBot } from '../js/games/alienrun/bot.js';
import { SEG, TRIP_LEN, speedAt } from '../js/games/alienrun/course.js';
import { KINDS, M, MOON, FLIGHT, CRASH, FARM, NY, TS, BEAM } from '../js/games/alienrun/tuning.js';

const url = p => new URL(`../${p}`, import.meta.url), read = p => readFileSync(url(p), 'utf8'), DIR = 'assets/alienrun/sound/';
// THE PICKS (the owner, Jan 1)
const PICKS = Object.fromEntries('step-moon 2, step-ground 2, jump 1, land 1, slam 2, slide 3, lane 1, hit 3, shield-back 1, knockout 1, cell 1, cell-big 2, near-miss 2, ship-board 3, ship-engine 1, ship-turn 1, ship-climb 1, ship-dive 1, station-door 2, station-exit 1, field-on 2, field-flare 2, meteor 2, ship-crash 3, cow-bounce 1, cow-moo 3, fence-break 3, combine 1, plane 1, taxi-horn 2, bus-pass 3, wrecking-ball 2, drone 4, barricade-break 3, crowd 1, beam 1, run-over 2, new-best 2'.split(', ').map(p => p.split(' ')));

test('THE FILES: the 38 the owner picked, as built, under 900 KB together; each has its place in the mix + its moment; the credit stands on the page', () => {
  const names = Object.keys(SET); assert.equal(names.length, 38); assert.deepEqual(Object.fromEntries(names.map(n => [n, String(SET[n].take)])), PICKS); assert.deepEqual(readdirSync(url(DIR)).sort(), names.map(n => `${n}.mp3`).sort()); assert.deepEqual(Object.keys(MIX).sort(), names.slice().sort());
  let all = 0; for (const n of names) { const b = readFileSync(url(`${DIR}${n}.mp3`)); all += b.length; assert.equal(createHash('sha1').update(b).digest('hex').slice(0, 8), SET[n].h, `${n}: the bytes of the list`); assert.equal(typeof MIX[n][2], 'string', `${n} has its moment`); assert.equal(!!SET[n].loop, MIX[n][0] === LOOP, n); if (!SET[n].loop) assert.ok(SET[n].peak < SET[n].dur); }
  assert.ok(all < 900 * 1024, `${all}`); assert.deepEqual(names.filter(n => SET[n].loop).sort(), ['combine', 'crowd', 'drone', 'ship-engine']);
  assert.match(read('js/games/alienrun/lab.js'), /generated with ElevenLabs/); assert.doesNotMatch(read('scripts/build-alienrun-sounds.py'), /xi-api-key|sk_[a-z0-9]/i);
  const ears = read('js/games/alienrun/ears.js').replace(/\/\/.*$/gm, ''); for (const n of names) assert.ok(ears.includes(`'${n}'`) || (/-break$/.test(n) && ears.includes('-break`')), `${n} is played`);
});

test('THE MIX: steps, lane + cells clearly quieter than a jump and a landing; the hits + the big cell on top; what gives way; 16 voices in all', () => {
  const db = n => MIX[n][1]; for (const q of ['step-moon', 'step-ground', 'lane', 'cell']) { assert.equal(MIX[q][0], SMALL); for (const l of ['jump', 'land']) assert.ok(db(l) - db(q) >= 6, `${q} against ${l}`); }
  for (const n in MIX) { if (!/^(hit|knockout|cell-big|ship-crash)$/.test(n)) assert.ok(db(n) <= db('cell-big'), `${n} is no louder than the big cell`); assert.ok(db(n) <= 0); }
  assert.deepEqual(GIVES, [false, false, false, true, true]); assert.equal(DUCK.hit[0], -6); assert.equal(DUCK.warn[0], -4); assert.equal(VOICES, 16); assert.equal(LOOPS, 4); for (const x of [-9, -1, -0.2, 0.5, 3]) assert.ok(Math.abs(ceiling(x)) <= CEIL + 1e-9);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8].map(noteOf), [-9, -7, -5, -2, 0, -2, 0, -2, 0]); assert.equal(NOTES[0], -9);
});

/** a stand-in for the player: writes down what was asked, in the run's ticks */
function book() { const B = { t: 0, calls: [], loops: {}, quiets: 0, ducks: [] }; B.out = { play(n, o = {}) { const c = { n, t: B.t, lands: o.lands == null ? null : B.t + o.lands * 60, rate: o.rate || 1, retime(s) { c.lands = B.t + s * 60; c.re = true; } }; B.calls.push(c); return c; }, loop(n, v) { (B.loops[n] ||= []).push([B.t, v > 0 ? v : 0]); return v > 0; }, duck(d, at = 0) { B.ducks.push([B.t, d[0], at]); }, quiet() { B.quiets++; } }; B.of = n => B.calls.filter(c => c.n === n); return B; }
/** a bot's run with the ears on it, up to the end of `to` → { B, run, when(d): the tick he was at d, evs } */
function ride(seed, { stage = MOON, trip = 0, to = BEAM, bold = true, ticks = 14000, drive = null } = {}) {
  const run = createRun(seed, { stage, trip }), bot = createBot({ seed, bold, cow: bold }), B = book(), ears = createEars(B.out), D = [run.d], evs = []; let courses = [[run.course, trip]];
  while (!run.over && run.trip === trip && run.stage <= to && run.t < ticks) { if (drive) drive(run, bot); else bot.act(run); step(run); B.t = run.t; D[run.t] = run.d; for (const e of run.ev) evs.push([run.t, ...e]); ears.tick(run); }
  const when = d => { let a = 0, b = run.t; if (d > D[b]) return null; while (b - a > 1) { const m = (a + b) >> 1; if (D[m] >= d) b = m; else a = m; } return a + (d - D[a]) / (D[b] - D[a]); };
  return { B, run, ears, when, evs, course: courses[0][0], base: trip * TRIP_LEN };
}
/** every sound of `name` against the ticks where its moment was: each within 50 ms, each row once */
function lands(R, name, moments, { all = true, why = '' } = {}) {
  const got = R.B.of(name).map(c => c.lands), want = moments.filter(t => t != null && t > 0).sort((a, b) => a - b); let worst = 0;
  for (const g of got) { const d = Math.min(...want.map(w => Math.abs(w - g))); worst = Math.max(worst, d); assert.ok(d <= 3, `${name}${why}: ${(d / 60 * 1000).toFixed(0)} ms off at tick ${g.toFixed(0)}`); }
  if (all) { const rows = new Set(want.map(w => Math.round(w))); assert.equal(got.length, rows.size, `${name}${why}: once a row (${got.length} for ${rows.size})`); } return got.length;
}
for (const trip of [0, 1, 5]) test(`THE TIMING, trip ${trip + 1}: the loudest moment lands within 50 ms of the thing itself, once a row`, () => {
  const seen = {}, n = (k, v) => { seen[k] = (seen[k] || 0) + v; };
  for (const seed of ['a', 'b', 'c']) {
    const R = ride(seed, { trip, stage: MOON }), O = R.course.obs, by = f => O.filter(f).map(o => o.d), at = (i, p = 0) => R.when(R.base + SEG[i].from + Math.floor(SEG[i].len * p)), late = t => t != null && t > 60, why = ` (trip ${trip + 1}, ${seed})`;
    if (R.evs.some(e => e[1] === EV.HIT)) assert.ok(trip === 5, `the bot is not hit${why}`);
    const uniq = a => [...new Set(a)], ofKind = id => uniq(by(o => KINDS[o.k].id === id)).map(R.when);
    n('plane', lands(R, 'plane', ofKind('duster'), { why })); n('meteor', lands(R, 'meteor', ofKind('fire'), { why })); n('bus-pass', lands(R, 'bus-pass', ofKind('bus'), { why }));
    n('door', lands(R, 'station-door', uniq(O.filter(o => KINDS[o.k].id.startsWith('door')).map(o => o.d - Math.floor(o.v * SHUT) * 60)).map(R.when), { why }));
    n('ball', lands(R, 'wrecking-ball', R.evs.filter(e => e[1] === EV.WARN && KINDS[e[2]].id === 'ball').map(e => e[0]), { why }));
    n('horn', lands(R, 'taxi-horn', O.filter(o => KINDS[o.k].c === 'T').map(o => R.when(o.d - Math.floor(o.v * 1.6) * 60)), { why, all: false })); const H = R.B.of('taxi-horn').map(c => c.t); for (let i = 1; i < H.length; i++) assert.ok(H[i] - H[i - 1] >= 240, 'at most one horn in 4 s');
    n('moo', lands(R, 'cow-moo', ofKind('cow').map(t => t && t - 60), { why, all: false })); { const k = ofKind('cow').length; if (k > 1) assert.ok(R.B.of('cow-moo').length < k, `not every cow (${k})`); };
    n('board', lands(R, 'ship-board', [at(FLIGHT)], { why })); n('crash', lands(R, 'ship-crash', [at(CRASH, DOWN)], { why })); n('beam', lands(R, 'beam', [at(BEAM, 0.9)], { why }));
    const exit = R.when(R.base + SEG[FLIGHT].from + Math.floor(stationOf(R.course).m1 * M)); lands(R, 'station-exit', [exit], { why }); lands(R, 'field-on', [exit && exit + 21], { why }); assert.ok(late(exit));
  }
  for (const k of ['plane', 'meteor', 'bus-pass', 'door', 'ball', 'horn', 'moo', 'board', 'crash', 'beam']) assert.ok(seen[k] > 0, `${k} was heard at trip ${trip + 1}`);
});

test('WHAT HE DOES: a jump, a landing, a slam at its landing, a slide, a lane, in the ship a turn, a climb, a dive; the knockout alone; a fence, a barricade break with the hit', () => {
  const seq = (stage, moves, ticks) => { const run = createRun('x', { stage }), B = book(), E = createEars(B.out); run.course.obs.length = run.course.cells.length = run.course.rows.length = 0; for (let t = 0; t < ticks; t++) { if (moves[t]) run.log.push([run.t, moves[t]]); step(run); B.t = run.t; E.tick(run); } return B.calls.map(c => c.n).join(' '); };
  assert.equal(seq(MOON, { 5: 'u', 90: 'l' }, 120), 'jump land lane'); assert.equal(seq(FARM, { 5: 'u', 15: 'd' }, 60), 'jump slam slide'); assert.equal(seq(FARM, { 5: 'd' }, 60), 'slide'); assert.equal(seq(FLIGHT, { 5: 'r', 20: 'u', 80: 'd' }, 130), 'ship-turn ship-climb ship-dive');
  for (const [id, stage] of [['fence', FARM], ['barricade', NY]]) { const R = ride('hit', { stage, to: stage, drive() {} }), h = R.evs.filter(e => e[1] === EV.HIT && e[3] > 0), k = h.filter(e => KINDS[e[2]].id === id).length; assert.equal(R.B.of('hit').length, h.length); assert.equal(R.B.of(`${id}-break`).length, k); assert.ok(R.run.over); assert.equal(R.B.of('knockout').length, 1); assert.equal(R.B.quiets, 1, 'everything stops for it'); const last = R.B.calls.at(-1); assert.equal(last.n, 'knockout'); assert.ok(R.B.calls.filter(c => c.t === last.t && c !== last).length === 0 || !R.B.calls.some(c => c.t === last.t && c.n === 'hit'), 'the last hit: the knockout only'); assert.ok(R.B.ducks.some(d => d[1] === -6)); }
  let broke = 0; for (const s of ['a', 'b', 'c', 'd']) broke += ride(s, { stage: FARM, to: FARM, drive() {} }).B.of('fence-break').length; assert.ok(broke > 0, 'a fence breaks');
});

test('AFTER A HIT what was on its way lands later: still within 50 ms; the shield of the crash at the leap out, never without one owed', () => {
  let moved = 0, back = 0; for (let s = 0; s < 12; s++) { const R = ride(`late${s}`, { stage: FLIGHT, to: FARM, drive: (run, bot) => { if (run.stage === FLIGHT && run.shields === 3 && run.t > 1330) return; bot.act(run); } });   // (he lets one hit him in the re-entry, then plays on)
    const due = R.evs.some(e => e[1] === EV.SHIELD); if (due) { back++; lands(R, 'shield-back', [R.when(R.base + SEG[CRASH].from + Math.floor(SEG[CRASH].len * OUT))]); } else assert.equal(R.B.of('shield-back').length, 0); }
  assert.ok(back > 2, `${back} shields came back`);
  for (let s = 0; s < 40; s++) { const R = ride(`plane${s}`, { stage: FARM, to: FARM, drive: (run, bot) => { const O = run.course.obs; for (let i = run.o0; i < O.length && O[i].d < run.d + 70 * M; i++) if (KINDS[O[i].k].id === 'duster' && O[i].d > run.d + run.v * 42 && run.shields > 1) return; bot.act(run); } });   // (a hit just before a plane, its sound already on its way)
    const t = R.course.obs.filter(o => KINDS[o.k].id === 'duster').map(o => R.when(o.d)).filter(Boolean); for (const c of R.B.calls.filter(c => c.re && c.n === 'plane' && c.lands < R.run.t)) { moved++; assert.ok(Math.min(...t.map(w => Math.abs(w + 3 - c.lands))) <= 3.5, 'the plane waits for him'); } }   // (+ 3: the picture stands still for 0.05 s at a hit, the run's own ticks don't know it)
  assert.ok(moved > 2, `${moved} were moved`);
});

test('THE CELLS climb, the same two in turn at the top, from the bottom after 0.35 s, never two within 55 ms; the loops: the nearest one, 1.6 s ahead, 0.4 s behind, the engine from take-off to touchdown, the crowd to the beam', () => {
  const R = ride('cells'), C = R.B.of('cell'); assert.ok(C.length > 100); for (let i = 1; i < C.length; i++) { const gap = C[i].t - C[i - 1].t; assert.ok(gap / 60 >= 0.055); const s = Math.round(12 * Math.log2(C[i].rate)), p = Math.round(12 * Math.log2(C[i - 1].rate)); if (gap > 21) assert.equal(s, -9); else assert.ok(s !== p && (s > p || p === 0), `${p} then ${s}`); }
  const O = R.course.obs, L = R.B.loops, near = (id, t) => O.some(o => KINDS[o.k].id === id && R.when(o.d) != null && t > R.when(o.d) - 1.6 * 60 - 2 && t < (R.when(o.d + KINDS[o.k].len * 60) ?? 1e9) + 0.4 * 60 + 2);
  for (const id of ['combine', 'drone']) { assert.ok(L[id].some(q => q[1] === 1), `${id} is heard in full`); for (const [t, v] of L[id]) if (v > 0) assert.ok(near(id, t), `${id} at ${t}`); const V = L[id].map(q => q[1]); for (let i = 1; i < V.length; i++) assert.ok(V[i] - V[i - 1] < 0.6, 'it fades in'); }
  const up = R.when(R.base + SEG[FLIGHT].from), down = R.when(R.base + SEG[CRASH].from + Math.floor(SEG[CRASH].len * DOWN)); for (const [t, v] of L['ship-engine']) assert.equal(v > 0, t >= up && t < down, `the engine at ${t}`);
  const a = R.when(R.base + SEG[TS].from - 60 * M), b = R.when(R.base + SEG[BEAM].from); for (const [t, v] of L.crowd) { if (t < a - 1 || t > b + 31) assert.equal(v, 0, `the crowd at ${t}`); if (t > a + 2 && t < b) assert.ok(v > 0); }
});

// ---- the player on a stand-in engine: its clock is ours, a source lasts as long as it lasts
function desk({ up = true, fail = [] } = {}) {
  const S = { t: 0, up, hush: null, bed: null, srcs: [], lows: null }, param = () => ({ value: 1, calls: [], setValueAtTime(v, t) { this.value = v; this.calls.push(['set', v, t]); }, linearRampToValueAtTime(v, t) { this.calls.push(['ramp', v, t]); }, setTargetAtTime(v, t) { this.value = v; this.calls.push(['target', v, t]); }, cancelScheduledValues() { this.calls.push(['cancel']); } });
  const node = o => ({ connect() {}, disconnect() {}, ...o }), ctx = { get currentTime() { return S.t; }, outputLatency: 0, destination: {}, createGain: () => node({ gain: param() }), createWaveShaper: () => node({}), createDynamicsCompressor: () => node(Object.fromEntries(['threshold', 'knee', 'ratio', 'attack', 'release'].map(k => [k, param()]))), createBufferSource() { const s = node({ playbackRate: param(), from: 0, at: null, off: null, start(t, from) { s.at = t; s.from = from; }, stop(t = S.t) { s.off = t; } }); S.srcs.push(s); return s; } };
  const eng = { getContext: () => ctx, getSfxBus: () => ({}), isUnlocked: () => S.up, effects: () => !S.muted, onRebuild() {}, onUnlock() {}, onHush(f) { S.hush = f; }, holdBed(b) { S.bed = b; } }; S.ctx = ctx;
  S.sfx = createSfx({ eng, fetchFn: async u => { const n = u.match(/([a-z-]+)\.mp3\?v=/)[1]; return fail.includes(n) ? { ok: false } : { ok: true, arrayBuffer: async () => n }; }, decode: async n => ({ duration: SET[n].dur + (SET[n].loop ? 0.4 : 0), sampleRate: 48000, name: n, getChannelData: () => new Float32Array([1, 1]) }) });
  S.on = () => S.srcs.filter(s => s.at != null && (s.off == null || s.off > S.t) && (s.loop || s.at + (s.buffer.duration - s.from) / s.playbackRate.value > S.t)).length; return S;
}
test('THE PLAYER: too late = it starts inside the file; locked, muted, held, away, switched off, a missing file = nothing, nothing queued; leaving stops everything, what was to come too', async () => {
  const S = desk({ fail: ['plane'] }); assert.equal(await S.sfx.load(), 37); const P = SET.meteor.peak; let v = S.sfx.play('meteor', { lands: 1 }); assert.ok(Math.abs(v.at + (P - v.from) / v.rate - 1) < 0.002, 'its loudest moment is a second away'); v = S.sfx.play('meteor', { lands: 0.1 }); assert.equal(v.at, 0); assert.ok(Math.abs((P - v.from) / v.rate - 0.1) < 0.002 && v.from > 0.2, 'inside the file');
  S.ctx.outputLatency = 0.2; v = S.sfx.play('meteor', { lands: 1 }); assert.ok(Math.abs(v.at + (P - v.from) / v.rate - 0.8) < 0.002, 'a slow speaker gets it sooner'); S.ctx.outputLatency = 0;
  assert.equal(S.sfx.play('plane', { lands: 1 }), null, 'a missing file is silent'); assert.ok(S.sfx.loop('ship-engine', 1)); S.sfx.duck(DUCK.hit); S.t = 0.1; assert.ok(Math.abs(S.sfx.stats().duck - lin(-6)) < 1e-6); S.t = 0.45 + 0.125; assert.ok(Math.abs(S.sfx.stats().duck - (1 + lin(-6)) / 2) < 0.01, 'half the way back'); S.t = 0.75; assert.equal(S.sfx.stats().duck, 1);
  v = S.sfx.play('beam', { lands: 3 }); assert.ok(v.at > S.t); S.sfx.rest(true); S.t += 0.05; assert.equal(S.on(), 0, 'held: all stopped, the one to come too'); const n = S.srcs.length, mute = () => { assert.equal(S.sfx.play('hit'), null); assert.equal(S.sfx.loop('crowd', 1), false); assert.equal(S.srcs.length, n); }; mute(); S.sfx.rest(false);
  S.up = false; mute(); S.up = true; S.muted = true; mute(); S.muted = false; S.bed.pause(); mute(); S.bed.resume(); S.sfx.on = false; mute(); S.sfx.on = true; assert.ok(S.sfx.play('hit'));
});
test('NEVER MORE THAN 16 VOICES, never more than 4 loops, the small ones go first, a stopped sound frees its voice', async () => {
  const S = desk(); await S.sfx.load(); const names = Object.keys(SET).filter(n => !SET[n].loop); let k = 7; for (let i = 0; i < 3000; i++) { S.t += 0.016; k = k * 48271 % 2147483647; for (const l of ['ship-engine', 'combine', 'drone', 'crowd']) S.sfx.loop(l, (k >> 9) % 5 ? 1 : 0); for (let q = 0; q < 3; q++) S.sfx.play(names[(k >> (q * 5)) % names.length], q ? {} : { lands: 1 }); assert.ok(S.sfx.stats().voices <= VOICES, `${S.sfx.stats().voices}`); } assert.ok(S.sfx.stats().most > 12); assert.equal(MOST.length, 4);
});
test('A REAL RUN through the player: 38 sounds loaded, never over 16 voices, a hit\'s own file always starts', async () => {
  const S = desk(), B = {}; await S.sfx.load(); for (const [seed, drive] of [['r1', null], ['r2', (run, bot) => { if (run.t % 1500 < 1400) bot.act(run); }]]) { const run = createRun(seed), bot = createBot({ seed, bold: true, cow: true }), E = createEars(S.sfx); S.sfx.quiet(); while (!run.over && run.trip === 0) { if (drive) drive(run, bot); else bot.act(run); step(run); S.t += 1 / 60; E.tick(run); if (run.t % 18 === 0 && run.st === 0 && run.stage !== FLIGHT) E.step(run.stage === MOON); assert.ok(S.sfx.stats().voices <= 16); } B[seed] = S.sfx.stats(); }
  assert.ok(B.r1.most <= 16); assert.ok(B.r2.played.hit > 0);
});
test('HELD AND BACK: everything stops, after 3 2 1 the coming props are armed again, the ones behind him are not', () => {
  const run = createRun('again', { stage: FARM }), bot = createBot({ seed: 'again' }), B = book(), E = createEars(B.out); while (!B.of('plane').length && !run.over) { bot.act(run); step(run); B.t = run.t; E.tick(run); } const first = B.of('plane')[0]; for (let i = 0; i < 20; i++) { bot.act(run); step(run); B.t = run.t; E.tick(run); } E.again(); const n = B.calls.length; bot.act(run); step(run); B.t = run.t; E.tick(run); const p = B.of('plane'); assert.equal(p.length, 2, 'the plane that is still to come'); assert.ok(Math.abs(p[1].lands - first.lands) < 3); assert.ok(B.calls.length - n <= 2);
  const lab = read('js/games/alienrun/lab.js'); assert.match(lab, /function away\(\) \{ if \(sfx\) sfx\.rest\(true\)/); assert.match(lab, /ears\.again\(\)/); assert.match(lab, /toggle\('SOUND'/); assert.match(lab, /kept\.set\('sound'/);
});
