// LIGHTS OUT P8 — THE CUES (js/games/lightsout/cues.js — docs/lightsout.md "THE SOUND"): which sound, when — proven on whole runs of the REAL
// engine: every moment is heard, once, on its frame; a run played with ROLLBACK hears the same run; a refresh hears nothing old; a wall of deaths is
// one ask a frame; nothing is made in a frame. (The player's half — caps, gaps, ducks — tests/lightsout-sfx.test.mjs; a real browser: tests/integration/lightsout-sound.mjs.)
import { SOUNDS, BY, BUSY, FREE, admit } from '../js/games/lightsout/sounds.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState, resetState, stepInto, labOf, giveCard, STOP_BYTE, UP, DOWNED, K_WALKER, K_BRUTE, A_MOVE, A_WIND, A_WIND2, A_REC, PH_WAVE, CAUSE_CALL } from '../js/games/lightsout/engine.js';
import { TICK_MS, FP, CARDS, BRUTE, ALIEN, TROOPER } from '../js/games/lightsout/tuning.js';
import { createCues, apartShot, KINDS, CHARGE_S, LATE, HEAR } from '../js/games/lightsout/cues.js';
import { ears, hear, plainRun, lateRun } from './fixtures/lightsout-cues.mjs';

const src = readFileSync(new URL('../js/games/lightsout/cues.js', import.meta.url), 'utf8');
/** a quiet roof by hand: n troopers in wave w, no aliens to come but one far away that keeps the wave open */
function roof({ n = 1, w = 5, gun = 0 } = {}) {
  const S = resetState(createState(), 7, n);
  for (let i = 0; i < n; i++) { S.tgun[i] = gun; giveCard(S, i, CARDS.findIndex(c => c.id === 'boots')); S.tx[i] = 180 * FP; S.ty[i] = (350 + i * 10) * FP; }
  S.wave = w; S.ph = PH_WAVE; S.gate = 1; S.act = n; S.lw = 1; S.cd = 1e6; S.tick = 100;
  return S;
}
function put(S, a, kd, x, y, { st = A_MOVE, atm = 0, hp = 1000, atg = -1 } = {}) {
  S.aon[a] = 1; S.akd[a] = kd; S.ast[a] = st; S.atm[a] = atm; S.ax[a] = x * FP; S.ay[a] = y * FP; S.ahp[a] = S.amx[a] = hp; S.asr[a] = ++S.serial; S.atg[a] = atg; S.asp[a] = 0; S.alive++;
  return a;
}
const inp = new Uint8Array(4).fill(STOP_BYTE);

test('THE BRUTE, THE CRASH, THE WAVES — a real run from wave 5 to 8: every moment once, and the two that must LAND do, inside one drawn frame', () => {
  const blasts = [], land = { at: -1 };
  let kills = 0;
  const r = plainRun({ seed: 5, n: 2, lab: labOf(6, true), max: 5200, impact: 0.6, each(S) {
    for (let a = 0; a < ALIEN.max; a++) if (S.aon[a] && S.akd[a] === K_BRUTE && S.ast[a] === A_REC && S.atm[a] === BRUTE.rec) blasts.push({ t: S.tick * TICK_MS, charge: S.acd[a] === BRUTE.walk });
    if (S.wreck && land.at < 0) land.at = S.tick * TICK_MS;
    kills = S.kills;
  } });
  const c = r.C.count(), of = id => r.e.of(id);
  assert.ok(r.S.wave >= 8, `it got to wave ${r.S.wave}`);
  assert.equal(c.death + c.bruteDeath + c.beaten, kills, 'every kill is a death, once');
  assert.equal(c.drop, r.S.serial, 'every alien that beamed down is a drop, once');
  assert.equal(of('wave-start').length, r.S.wave - 5, 'a wave begins once');
  assert.ok(of('wave-clear').length === c.waveClear && c.waveClear >= 2 && c.pick === c.waveClear, `a wave is cleared once, your card once (${c.waveClear} · ${c.pick})`);
  assert.equal(of('blackout').length, 1, 'THE BLACKOUT once');
  // THE CRASH: the ask's frame + its start + the hit's place in the file = the tick the wreck lands
  const cr = of('crash');
  assert.equal(cr.length, 1);
  assert.ok(Math.abs(cr[0].t + cr[0].at * 1000 + (0.6 - cr[0].offset) * 1000 - land.at) <= 1, `the crash's hit lands on the picture's (${(cr[0].t + cr[0].at * 1000 + (0.6 - cr[0].offset) * 1000 - land.at).toFixed(1)} ms)`);
  // THE CHARGE: every one ends with a blast (unless its brute died: then it was cut)
  assert.equal(of('brute-blast').length, blasts.length, 'every blast + stomp once');
  let landed = 0, cut = 0;
  for (const a of of('brute-charge')) { const end = a.t + (CHARGE_S - a.offset) * 1000; if (blasts.some(b => b.charge && Math.abs(b.t - end) <= 1)) landed++; else cut++; }
  assert.ok(landed > 40 && cut <= r.e.stops, `${landed} charges end on their blast to the millisecond, ${cut} were cut (their brute fell — ${r.e.stops} stops)`);
});

test('THE OVERLORD: its drop, the slam on the ring, the cast, its fall — once each; a boss wave\'s own chime waits for none', () => {
  let slams = 0, casts = 0, was = -1;
  const r = plainRun({ seed: 5, n: 4, lab: labOf(10, true), max: 6000, each(S) {
    const b = S.boss - 1;
    if (b >= 0) { const st = S.ast[b]; if (was === A_WIND && st === A_REC) slams++; if (st === A_WIND2 && was !== A_WIND2) casts++; was = st; } else was = -1;
  } });
  const c = r.C.count();
  assert.ok(r.S.won > 0, 'the overlord fell');
  assert.equal(c.slam, slams); assert.equal(c.cast, casts); assert.equal(c.beaten, 1);
  assert.ok(slams > 2 && casts > 0, `${slams} slams, ${casts} casts`);
  assert.equal(r.e.of('overlord-beaten').length, 1);
  assert.ok(r.e.loopOn.length === 0 || r.e.loopOn.every(l => l.slot < 4), 'the loops sit on the seats');
});

test('YOUR GUN sounds on the frame it fires; a teammate\'s is softer; the laser + the minigun are loops that stop clean', () => {
  for (const [gun, id] of [[0, 'railgun'], [3, 'shotgun']]) {
    const S = roof({ n: 2, gun }), e = ears(), C = createCues(e);
    put(S, 0, 0, 110, 350, { hp: 1e6 });
    hear(C, e, S, 0);
    let shots = 0;
    for (let q = 0; q < 200; q++) { stepInto(S, inp); hear(C, e, S, 0); if (S.tft[0] === S.tick - 1) { shots++; const a = e.of(id).filter(x => x.tick === S.tick && x.k === 1); assert.equal(a.length, 1, `${id}: heard on its own tick`); assert.ok(a[0].t - S.tick * TICK_MS < 0.01, '… its first frame'); } }
    assert.ok(shots >= 9, `${shots} shots`);
    const mate = e.of(id).filter(x => x.k !== 1);
    assert.ok(mate.length >= 9 && mate.every(x => x.k <= HEAR.mateGun), 'the teammate\'s: heard, softer');
  }
  for (const [gun, id] of [[1, 'laser'], [2, 'minigun']]) {
    const S = roof({ gun }), e = ears(), C = createCues(e);
    put(S, 0, 0, 110, 350, { hp: 1e6 });
    hear(C, e, S, 0);
    for (let q = 0; q < 120; q++) { stepInto(S, inp); hear(C, e, S, 0); }
    assert.equal(e.loopOn.length, 1, `${id}: ONE start for 6 s of fire`); assert.equal(e.loopOn[0].id, id); assert.equal(e.asks.filter(a => /gun|laser/.test(a.id)).length, 0);
    S.aon[0] = 0; S.alive = 0; S.serial = 0;   // (its alien is gone)
    let off = -1;
    for (let q = 0; q < 20 && off < 0; q++) { stepInto(S, inp); hear(C, e, S, 0); if (!e.loops.get(`${id}:0`)) off = q; }
    assert.ok(off >= 2 && off <= 12, `${id}: off ${off} ticks after its last shot`);
  }
});

test('YOU: a hit, down, up again — once each, a teammate\'s softer; the second wind is heard as a revive', () => {
  const S = roof({ n: 2 }), e = ears(), C = createCues(e);
  hear(C, e, S, 0);
  // (a trooper hit by the rules' own hand: a brute's blast over it)
  const hit = i => { const a = put(S, 5, K_BRUTE, 20, 20, { st: A_WIND, atm: 1, atg: -1 }); S.apx[a] = S.tx[i]; S.apy[a] = S.ty[i]; stepInto(S, inp); hear(C, e, S, 0); S.aon[a] = 0; S.alive--; S.serial--; };
  S.tx[1] = 40 * FP; S.ty[1] = 380 * FP; S.tx[0] = 300 * FP;
  hit(0); assert.equal(e.of('player-hurt').length, 1); assert.equal(e.of('player-hurt')[0].k, 1);
  for (let q = 0; q < 10; q++) { stepInto(S, inp); hear(C, e, S, 0); }
  hit(1); assert.equal(e.of('player-hurt').length, 2); assert.ok(e.of('player-hurt')[1].k <= HEAR.mateHurt);
  for (let q = 0; q < 10; q++) { stepInto(S, inp); hear(C, e, S, 0); }
  S.thp[0] = 1; hit(0); assert.equal(S.tst[0], DOWNED); assert.equal(e.of('downed').length, 1); assert.equal(e.of('downed')[0].k, 1);
  S.tx[1] = S.tx[0]; S.ty[1] = S.ty[0];
  for (let q = 0; q < TROOPER.revive + 4; q++) { stepInto(S, inp); hear(C, e, S, 0); }
  assert.equal(S.tst[0], UP); assert.equal(e.of('revive').length, 1);
  // solo: the second wind
  const B = roof({ n: 1 }), f = ears(), D = createCues(f);
  hear(D, f, B, 0); B.thp[0] = 1;
  const a = put(B, 5, K_BRUTE, 20, 20, { st: A_WIND, atm: 1 }); B.apx[a] = B.tx[0]; B.apy[a] = B.ty[0]; stepInto(B, inp); hear(D, f, B, 0);
  assert.equal(B.tst[0], UP); assert.equal(f.of('revive').length, 1); assert.equal(f.of('downed').length, 0); assert.equal(f.of('player-hurt').length, 1);
  B.tin[0] = 0; B.thp[0] = 1; B.aon[a] = 0; B.alive--;
  for (let q = 0; q < 50; q++) { stepInto(B, inp); hear(D, f, B, 0); }
  const b = put(B, 6, K_BRUTE, 20, 20, { st: A_WIND, atm: 1 }); B.apx[b] = B.tx[0]; B.apy[b] = B.ty[0]; stepInto(B, inp);
  assert.equal(B.over, 1);
  hear(D, f, B, 0, false); assert.equal(f.of('run-over').length, 0, 'the picture\'s own word never ends a run …');
  hear(D, f, B, 0, true); hear(D, f, B, 0, true); assert.equal(f.of('run-over').length, 1, '… the confirmed world\'s does, once'); assert.equal(f.of('downed').length, 1);
});

test('A ROLLBACK NEVER REPLAYS, NEVER EATS: whole runs on a bad line hear what the straight run hears', () => {
  const sum = {}, add = (k, f, v) => { (sum[k] || (sum[k] = { plain: 0, late: 0, more: 0, less: 0 }))[f] += v; };
  let runs = 0, back = 0, deepest = 0;
  for (let seed = 1; seed <= 60; seed++) {
    if (seed % 4 === 0) continue;   // (solo: nobody else's input can be guessed wrong)
    const r = lateRun(seed, { spike: 0 }); runs++; back += r.rollbacks; deepest = Math.max(deepest, r.deepest);
    for (const k of KINDS) { const d = r.late[k] - r.plain[k]; add(k, 'plain', r.plain[k]); add(k, 'late', r.late[k]); add(k, d > 0 ? 'more' : 'less', Math.abs(d)); }
  }
  console.log(`    ${runs} runs, ${back} rollbacks (the deepest ${deepest} ticks): ${KINDS.filter(k => sum[k].plain).map(k => `${k} ${sum[k].plain}/${sum[k].late}`).join(' · ')}`);
  assert.ok(back > 3000, `${back} rollbacks`);
  // (exact: what can happen once is heard once)
  for (const k of ['drop', 'waveStart', 'waveClear', 'pick', 'crash', 'blackout', 'over', 'beaten', 'bruteDeath', 'blast', 'slam', 'cast', 'revive']) assert.deepEqual([sum[k].more, sum[k].less], [0, 0], `${k}: exact`);
  // (a moment that never came true was heard — the picture showed it too: under 1 in 100; nothing real is missed)
  for (const k of ['shot', 'death', 'downed', 'hurt', 'charge']) { assert.equal(sum[k].less, 0, `${k}: nothing eaten`); assert.ok(sum[k].more <= Math.max(1, sum[k].plain * 0.03), `${k}: ${sum[k].more} more of ${sum[k].plain}`); }
  assert.ok(sum.hit.more + sum.hit.less < sum.hit.plain * 0.01, `hits: ${sum.hit.more} more, ${sum.hit.less} less of ${sum.hit.plain}`);
  // … and on a line that HANGS (12 in 1,000 chunks up to a second and a half late — past the window the picture jumps: what it jumped over is not played after it)
  let shots = 0, more = 0;
  for (let seed = 1; seed <= 30; seed++) { if (seed % 4 === 0) continue; const r = lateRun(seed, { spike: 12 }); shots += r.plain.shot + r.plain.hurt + r.plain.death; more += Math.max(0, r.late.shot - r.plain.shot) + Math.max(0, r.late.hurt - r.plain.hurt) + Math.max(0, r.late.death - r.plain.death); assert.ok(r.late.waveStart <= r.plain.waveStart && r.late.over === r.plain.over && r.late.drop <= r.plain.drop); }
  assert.ok(more < shots * 0.01, `a hanging line: ${more} heard twice / for nothing of ${shots}`);
});

test('THE RULE of a moment that moves: closer than a reload = the same shot; the next real one is never eaten', () => {
  const S = roof({ n: 2 }), e = ears(), C = createCues(e);
  assert.equal(apartShot(S, 1), 16, 'the railgun: 60 ‰ a tick → 16 ticks at least');
  const at = (tick, t) => { S.tick = tick; S.tft[1] = t; e.t = tick * TICK_MS; e.tick = tick; C.frame(S, 0, e.t); return e.of('railgun').length; };
  at(100, 83); assert.equal(at(101, 100), 1);
  assert.equal(at(102, 83), 1, 'taken back'); assert.equal(at(104, 103), 1, '… and brought again 3 ticks later: heard already');
  assert.equal(at(105, 97), 1, '… no, 3 earlier: still the same'); assert.equal(at(114, 113), 2, 'the next one, 16 after where it REALLY stands: heard');
  assert.equal(at(120, 113), 2); assert.equal(at(131, 130), 3);
  assert.equal(at(131 + LATE + 20, 147), 3, 'first seen long after its tick: not played late');
});

test('A REFRESH MID-WAVE plays nothing old: only what is ON — the loops, a charge at its place, the crash at its place', () => {
  const r = plainRun({ seed: 5, n: 2, lab: labOf(7, true), max: 1400 }), S = r.S;
  assert.equal(S.ph, PH_WAVE); assert.ok(S.alive > 3 && S.kills > 10);
  // (a brute in its warning + a teammate on the laser at this very moment)
  for (let a = 0; a < ALIEN.max; a++) if (S.aon[a] && S.akd[a] === K_BRUTE) S.ast[a] = A_MOVE;
  put(S, 63, K_BRUTE, 180, 200, { st: A_WIND, atm: 8, atg: 0 }); S.tgun[1] = 1; S.tst[1] = UP; S.tft[1] = S.tick - 1;
  const e = ears(), C = createCues(e);
  hear(C, e, S, 0);
  assert.deepEqual(e.asks.map(a => a.id).filter(x => x !== 'brute-charge'), [], 'silence for everything that was');
  const ch = e.asks.filter(a => Math.abs(a.offset - (CHARGE_S - 8 * TICK_MS / 1000)) < 1e-6);
  assert.equal(ch.length, 1, 'the charge joins at its place in the file: 0.6 s in, 0.4 s to go');
  assert.equal(e.loops.get('laser:1'), true);
  // (… a jump in the middle of a run — a tab that comes back — the same)
  const before = e.asks.length; for (let q = 0; q < 200; q++) stepInto(S, inp); S.aon[63] = 0;
  for (let a = 0; a < ALIEN.max; a++) if (S.aon[a] && S.akd[a] === K_BRUTE) S.ast[a] = A_MOVE;
  hear(C, e, S, 0); assert.equal(e.asks.length, before, 'a jump of 200 ticks: nothing');
  // THE CRASH joined late: 0.4 s before it lands, the file's hit at 0.6 s
  const B = roof({ w: 7 }), f = ears(), D = createCues(f, { impact: 0.6 }); B.crash = 8; hear(D, f, B, 0);
  assert.equal(f.of('crash').length, 1); assert.ok(Math.abs(f.of('crash')[0].offset - 0.2) < 1e-9);
});

test('64 ALIENS AT ONCE: one ask a frame for the hits, one for the deaths — every one counted', () => {
  const S = roof({ w: 10 }), e = ears(), C = createCues(e);
  for (let a = 0; a < 64; a++) put(S, a, a % 2, 40 + (a % 8) * 40, 100 + (a >> 3) * 30, { hp: 100 });
  hear(C, e, S, 0); e.asks.length = 0;
  for (let a = 0; a < 64; a++) S.ahp[a] = 50; S.tick++; hear(C, e, S, 0);
  assert.equal(e.of('alien-hit').length, 1); assert.equal(C.count().hit, 64);
  for (let a = 0; a < 64; a++) S.aon[a] = 0; S.alive = 0; S.tick++; hear(C, e, S, 0);
  assert.equal(e.of('alien-death').length, 1); assert.equal(C.count().death, 64);
  assert.ok(e.of('alien-death')[0].k > 0.8, 'the nearest one is the one you hear');
});

test('TWO CHARGES at most, the ones that mean you; one that falls is cut and the other goes on where it was', () => {
  const S = roof({ w: 9 }), e = ears(), C = createCues(e);
  hear(C, e, S, 0);
  put(S, 0, K_BRUTE, 180, 120, { st: A_WIND, atm: 20, atg: 1 }); put(S, 1, K_BRUTE, 20, 60, { st: A_WIND, atm: 20, atg: 1 }); S.tick++; hear(C, e, S, 0);
  assert.equal(e.of('brute-charge').length, 2);
  put(S, 2, K_BRUTE, 200, 300, { st: A_WIND, atm: 20, atg: 0 }); S.tick++; S.atm[0]--; S.atm[1]--; hear(C, e, S, 0);
  assert.equal(e.stops, 1, 'a third, aimed at you: the furthest gives way'); assert.equal(e.of('brute-charge').at(-1).k > 0.8, true);
  S.tick++; S.atm[0]--; S.atm[2]--; S.atm[1]--; S.aon[2] = 0; S.alive--; const n = e.of('brute-charge').length; hear(C, e, S, 0);
  assert.equal(e.stops, 2); assert.equal(e.of('brute-death').length, 1);
  assert.ok(e.of('brute-charge').slice(n).some(a => Math.abs(a.offset - (CHARGE_S - S.atm[0] * TICK_MS / 1000)) < 0.001), 'the other one goes on at its place');
});

test('CALLED IT A NIGHT = a win\'s sound; the end is played once', () => {
  const S = roof({ w: 10 }), e = ears(), C = createCues(e);
  hear(C, e, S, 0); S.over = 1; S.cause = CAUSE_CALL; S.won = 50; S.tick++; hear(C, e, S, 0, true); S.tick++; hear(C, e, S, 0, true);
  assert.equal(e.of('overlord-beaten').length, 1); assert.equal(e.of('run-over').length, 0);
});

test('A HORDE DYING IN A ROW is thinned by THE PLAYER\'s own rule (sounds.js#admit): 64 aliens over 8 frames = a few voices', () => {
  const S = roof({ w: 9 }), pool = [], D = BY['alien-death'], heard = []; let last = -1e9, lastK = 0, t = 0;
  const sink = { play(id, k) { if (id !== 'alien-death') return true; const q = admit(pool, BUSY.voices, D, k, t, last, lastK); if (q < FREE) return false; if (q >= 0) pool.splice(q, 1); pool.push({ on: true, n: D, k, pri: SOUNDS[D].pri, at: t }); last = t; lastK = k; heard.push(t); return true; }, loop() {}, stop() {}, quiet() {} }, C = createCues(sink);
  for (let a = 0; a < 64; a++) put(S, a, K_WALKER, 30 + (a % 8) * 40, 60 + (a >> 3) * 40);
  S.tick++; C.frame(S, 0, 0);
  for (let f = 1; f <= 8; f++) { t = f * 50; for (let a = (f - 1) * 8; a < f * 8; a++) { S.aon[a] = 0; S.alive--; } S.tick++; C.frame(S, 0, t); assert.ok(pool.length <= SOUNDS[D].cap); }
  assert.equal(C.count().death, 64); assert.ok(heard.length >= 2 && heard.length <= 1 + Math.ceil(400 / SOUNDS[D].gap) + 1, `${heard.length} of 64 heard`);
});

test('THE BEAMS LET GO: the end is said for a while (the player\'s hang), a frozen world rests them, rest() stops them at once', () => {
  const S = roof({ w: 9 }), off = [], stops = [], on = [], C = createCues({ play: () => true, loop(id, slot, w) { (w ? on : off).push(id); }, stop(id) { stops.push(id); }, quiet() {} });
  let t = 0; const go = () => { S.tick++; t += 50; C.frame(S, 0, t); };
  S.tgun[0] = 1; go(); S.tft[0] = S.tick; go(); assert.ok(on.length > 0, 'the laser is on');
  const n = on.length; for (let i = 0; i < 12; i++) go(); assert.ok(on.length > n - 1 && off.length >= 4 && off.every(id => id === 'laser'), 'off is said frame after frame');
  const m = off.length; for (let i = 0; i < 12; i++) go(); assert.equal(off.length, m, '… and then no more');
  S.tft[0] = S.tick; go(); const k = on.length, z = off.length; for (let i = 0; i < 40; i++) { t += 16; C.frame(S, 0, t); } assert.ok(off.length > z, 'the world stands still (a wait for a line): the beam rests'); assert.ok(on.length > k);
  C.rest(); assert.deepEqual(stops, ['laser', 'minigun']);
});

test('PURE + ZERO GARBAGE, as source: the tuning + the engine\'s words only; the frame\'s code makes no object, no array, no closure', () => {
  assert.deepEqual([...src.matchAll(/from '([^']+)'/g)].map(m => m[1]).sort(), ['./engine.js', './tuning.js']);
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.ok(!/Math\.random|Date\.now|performance\.|document|window|AudioContext/.test(code));
  const body = code.slice(code.indexOf('function once('), code.indexOf('reset();\n  return'));
  assert.ok(body.length > 4000);
  assert.ok(!/\bnew \w|=>|\[\]|`|\.map\(|\.filter\(|\.\.\.|\[[^\]]*,[^\]]*\]|= \{|\(\{|, \{/.test(body.replace(/const isDead = s => [^\n]*\n/, '')), 'nothing is made in a frame');
});
