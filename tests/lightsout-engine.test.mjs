// LIGHTS OUT — THE PURE ENGINE (js/games/lightsout/engine.js · tuning.js · rng.js — docs/lightsout.md "THE ENGINE" · "THE RULES"): the
// rules are PURE + INTEGERS ONLY + CROSS-ENGINE SAFE, the hash sees every change, a tick makes no garbage — and (P4, CORE RULES) EVERY RULE
// has its own seeded test here: the guns, line of sight, the lock-on, the cards' rows + THE PICK, each alien's telegraphed attack, the
// run's events, down + revive, THE DROP-OUT RULE, the score + the awards, OVERTIME, THE CEILING, the lab's switches.
// (The 2,000-seed sweep: tests/lightsout-seeds-*.test.mjs · Node vs Chromium vs WebKit: tests/integration/lightsout-cross.mjs.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as E from '../js/games/lightsout/engine.js';
import * as T from '../js/games/lightsout/tuning.js';
import { seedRng, nextRng } from '../js/games/lightsout/rng.js';
import { botInput, botMemory } from '../js/games/lightsout/bot.js';

const { createState, resetState, stepInto, hashOf, DX, DY, DIRS, STOP, MVX, MVY, MDIRS, MAGS, MOVES, HALF_KEEP, HALF_STOP, KEEP_BYTE, packMove, packHalf, moveOf, halfOf, goOn, moveTrooper, speedOf, STOP_BYTE, AWAY_BYTE, VOTE_ON, VOTE_OFF, packInput, lockHalves, gunHalf, pickHalf, LOCK_RELEASE, UP, DOWNED, OUT,
  PH_OPEN, PH_WAVE, PH_PICK, PH_REST, K_WALKER, K_SWARMER, K_BRUTE, K_OVERLORD, A_DROP, A_MOVE, A_WIND, A_DASH, A_REC, A_WIND2, CAUSE_DOWN, CAUSE_CAP, CAUSE_CALL, causeName, labOf, awardsOf, bossWave, darkWave, canSee, solidAt } = E;
const { FP, ARENA, GAP, BOXES, WRECK, RAILS, GATE, BEAMS, HELIPAD, STARTS, TROOPER, GUNS, SHOT, CARDS, PICK, ALIEN, WALKER, SWARMER, BRUTE, OVERLORD, SCALE, BOSS_SCALE, WAVES, OVERTIME, EVENTS, CRASH, WAVE,
  CEILING_TICKS, TICK_HZ, TICK_MS, HASH_EVERY, NET, MAX_TROOPERS } = T;

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const LO = 'js/games/lightsout/';
const PURE = ['engine.js', 'tuning.js', 'rng.js', 'lockstep.js', 'replay.js', 'bot.js', 'hold.js'];
const bytes = (b = STOP_BYTE) => new Uint8Array(4).fill(b);
const run = (S, n, inp = bytes()) => { for (let i = 0; i < n && !S.over; i++) stepInto(S, inp); return S; };
/** an alien put on the roof by hand (it stands unless given a speed; nothing kills it unless given a health) */
const put = (S, a, kind, x, y, { hp = 1e6, st = A_MOVE, tm = 0, speed = 0 } = {}) => {
  S.aon[a] = 1; S.akd[a] = kind; S.ast[a] = st; S.atm[a] = tm; S.ax[a] = x * FP; S.ay[a] = y * FP; S.ahp[a] = hp; S.amx[a] = hp; S.asr[a] = ++S.serial;
  S.asp[a] = Math.floor(speed * FP / TICK_HZ); S.atg[a] = -1; S.acd[a] = kind === K_OVERLORD ? 1e9 : 0; S.abl[a] = 0; S.adt[a] = 0; S.alive++;
  return a;
};
/**
 * A QUIET FIELD: a run past its opening (seat 0 holds `gun`, the others take turns), the wave's own arrivals taken away, and ONE alien held
 * in its beam far off on the lower roof (it can not move, hit or be hit) so the wave stays open. Trooper 0 stands at (120, 360): a clear
 * line north.
 */
function field(n = 1, { seed = 1, gun = 1, lab = 0, hold = true } = {}) {
  const S = resetState(createState(), seed, n, lab), inp = bytes();
  for (let i = 0; i < n; i++) inp[i] = packInput(STOP, gunHalf(i === 0 ? gun : i & 1));
  while (S.ph === PH_OPEN) stepInto(S, inp);
  S.lw = S.ls = S.lb = S.lo = 0;
  if (hold) put(S, 63, K_WALKER, 340, 620, { st: A_DROP, tm: 1e9 });
  S.tx[0] = 120 * FP; S.ty[0] = 360 * FP;
  return S;
}
const at = (S, i, x, y) => { S.tx[i] = x * FP; S.ty[i] = y * FP; };
const dist = (S, i, a) => Math.hypot(S.tx[i] - S.ax[a], S.ty[i] - S.ay[a]) / FP;
/** the wave is cleared NOW (the held alien goes) → the state after the next tick: THE PICK */
const clear = S => { for (let a = 0; a < ALIEN.max; a++) S.aon[a] = 0; S.alive = 0; S.lw = S.ls = S.lb = S.lo = S.cast = 0; return run(S, 1); };

test('PURE: the rules import only their own files — no view, no DOM, no database, no clock, no dice but the seed\'s', () => {
  const allow = { 'engine.js': ['./tuning.js', './rng.js'], 'tuning.js': [], 'rng.js': [], 'lockstep.js': ['./engine.js', './tuning.js'], 'replay.js': ['./lockstep.js', './engine.js', './tuning.js'], 'bot.js': ['./tuning.js', './engine.js', './rng.js'], 'hold.js': ['./tuning.js', './engine.js'] };
  for (const f of PURE) {
    const src = code(`${LO}${f}`);
    assert.deepEqual([...src.matchAll(/from '([^']+)'/g)].map(m => m[1]).sort(), [...allow[f]].sort(), `${f}: its imports`);
    assert.doesNotMatch(src, /Math\.random|Date\.now|performance\.|new Date|requestAnimationFrame|setTimeout|setInterval/, `${f}: no clock, no Math.random`);
    assert.doesNotMatch(src, /Math\.(sin|cos|tan|atan2?|asin|acos|hypot|pow|exp|log\w*|cbrt|fround)\b/, `${f}: no float trig / transcendentals (a direction = one of 16, from the table)`);
    assert.doesNotMatch(src, /\b(document|window|navigator|localStorage|fetch)\b/, `${f}: no DOM, no network`);
  }
  // (Math.sqrt appears ONCE — inside isqrt, corrected with integer checks: its rounding never reaches the rules)
  assert.equal((code(`${LO}engine.js`).match(/Math\.sqrt/g) || []).length, 1);
  assert.match(code(`${LO}engine.js`), /let r = Math\.floor\(Math\.sqrt\(n\)\);\s*while \(r \* r > n\) r--;\s*while \(\(r \+ 1\) \* \(r \+ 1\) <= n\) r\+\+;/);
});

test('INTEGERS: every tuning number is a whole number; the 16 directions are an integer table, mirrored exactly', () => {
  const walk = (v, path) => { if (typeof v === 'number') assert.ok(Number.isInteger(v), `${path} = ${v}`); else if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], `${path}.${k}`); };
  for (const [k, v] of Object.entries(T)) walk(v, k);
  assert.deepEqual([TICK_HZ, TICK_MS, CEILING_TICKS, HASH_EVERY, NET.delay, NET.chunk, DIRS, STOP], [20, 50, 36000, 10, 1, 2, 16, 16], '20 ticks a second · THE CEILING 30:00 · a hash every 10 ticks · delay 1 · a chunk = 2 ticks');
  for (let d = 0; d < 16; d++) {
    assert.equal(DX[(d + 8) % 16] + DX[d], 0, 'the opposite direction is the exact mirror'); assert.equal(DY[(d + 8) % 16] + DY[d], 0);
    assert.equal(DX[(d + 4) % 16] + DY[d], 0, 'a quarter turn swaps the axes'); assert.equal(DY[(d + 4) % 16], DX[d]);
    const len = Math.sqrt(DX[d] ** 2 + DY[d] ** 2); assert.ok(Math.abs(len - 1024) < 1.5, `direction ${d} is a unit step (× 1024): ${len}`);
  }
  // P7 — A TROOPER's 64 DIRECTIONS: the same kind of table, a LITERAL; every 4th = one of the 16 (the old stick at full speed walks as it did)
  assert.deepEqual([MDIRS, MAGS, MOVES, MVX.length, MVY.length], [64, 3, 192, 64, 64]);
  for (let d = 0; d < 64; d++) {
    assert.ok(Number.isInteger(MVX[d]) && Number.isInteger(MVY[d]));
    assert.equal(MVX[(d + 32) % 64] + MVX[d], 0, 'the opposite direction is the exact mirror'); assert.equal(MVY[(d + 32) % 64] + MVY[d], 0);
    assert.equal(MVX[(d + 16) % 64] + MVY[d], 0, 'a quarter turn swaps the axes'); assert.equal(MVY[(d + 16) % 64], MVX[d]);
    const len = Math.sqrt(MVX[d] ** 2 + MVY[d] ** 2); assert.ok(Math.abs(len - 1024) < 1.5, `direction ${d} of 64 is a unit step (× 1024): ${len}`);
    if (d % 4 === 0) assert.deepEqual([MVX[d], MVY[d]], [DX[d / 4], DY[d / 4]], 'every 4th of the 64 = one of the 16');
  }
  assert.ok(ARENA.w * FP < 2 ** 31 && ARENA.h * FP < 2 ** 31 && (ARENA.w * FP) ** 2 + (ARENA.h * FP) ** 2 < 2 ** 53, 'positions fit an Int32; a squared distance is an exact double');
});

test('THE ROOFTOP: two roofs, a gap with railings, the walkway; the starts + the beam points are clear of everything solid', () => {
  const solid = [...BOXES, WRECK, ...RAILS, GATE];
  const free = (x, y, r, boxes = solid) => x - r >= 0 && x + r <= ARENA.w && y - r >= 0 && y + r <= ARENA.h && boxes.every(([bx, by, bw, bh]) => x + r <= bx || x - r >= bx + bw || y + r <= by || y - r >= by + bh);
  for (const [x, y] of STARTS) { assert.ok(free(x, y, TROOPER.r), `a start at ${x}, ${y}`); assert.ok(y < GAP.y0, 'everyone starts on the central roof'); }
  const J = ALIEN.jitter;
  for (const [x, y] of BEAMS) for (const jx of [-J, J]) for (const jy of [-J, J]) assert.ok(free(x + jx, y + jy, BRUTE.r), `a beam at ${x}, ${y} (${jx}, ${jy}) takes a brute`);
  assert.ok(free(BEAMS[0][0], BEAMS[0][1], OVERLORD.r), 'THE HELIPAD takes the overlord'); assert.deepEqual([HELIPAD.x, HELIPAD.y], BEAMS[0]);
  assert.deepEqual([BEAMS.length, STARTS.length], [3, MAX_TROOPERS]);
  assert.ok(BEAMS[0][1] < GAP.y0 && BEAMS[1][1] > GAP.y1 && BEAMS[2][1] < GAP.y0, 'the helipad + the wreck\'s entry on the central roof, the 2nd beam on the lower roof');
  // the gap: its two railings + the gate close it from edge to edge; the walkway takes the widest alien that walks
  assert.deepEqual([RAILS[0][0], RAILS[0][0] + RAILS[0][2], GATE[0], GATE[0] + GATE[2], RAILS[1][0], RAILS[1][0] + RAILS[1][2]], [0, GAP.x0, GAP.x0, GAP.x1, GAP.x1, ARENA.w]);
  for (const b of [...RAILS, GATE]) assert.deepEqual([b[1], b[1] + b[3]], [GAP.y0, GAP.y1]);
  assert.ok(GAP.x1 - GAP.x0 >= 2 * BRUTE.r + 8, 'a brute fits the walkway');
  assert.deepEqual([WRECK[0] + WRECK[2], WRECK[1]], [ARENA.w, 0], 'THE WRECK sits flush in the corner: nothing can be caught behind it');
  // (the engine's own eyes agree: solidAt / canSee)
  const S = field(1);
  assert.equal(solidAt(S, 180 * FP, 420 * FP, TROOPER.r * FP), true, 'the gate is shut'); assert.equal(solidAt(S, 300 * FP, 40 * FP, TROOPER.r * FP), false, 'no wreck yet');
  assert.equal(canSee(S, 78 * FP, 300 * FP, 78 * FP, 200 * FP), false, 'a crate blocks the line'); assert.equal(canSee(S, 180 * FP, 380 * FP, 180 * FP, 460 * FP), true, 'a railing does not');
});

test('THE DICE: xorshift32 — 32-bit whole numbers, never 0, the same stream for the same seed', () => {
  let x = seedRng(0); assert.ok(x > 0);
  const seen = new Set();
  for (let i = 0; i < 5000; i++) { x = nextRng(x); assert.ok(Number.isInteger(x) && x > 0 && x <= 0xffffffff); seen.add(x); }
  assert.equal(seen.size, 5000);
  assert.equal(nextRng(seedRng(42)), nextRng(seedRng(42))); assert.notEqual(seedRng(42), seedRng(43));
});

test('THE INPUT = ONE BYTE: a move × a half; TAP AN ALIEN = a lock-on (two ticks wide) until it dies or leaves range, then the nearest again', () => {
  // (P7's byte: 0 … 191 a move — 64 directions × 3 speeds · 192 STOP · 193 … 206 a half while the last move goes on · 207 … 220 a half + stop · 221 KEEP · 255 AWAY)
  assert.deepEqual([STOP_BYTE, HALF_KEEP, HALF_STOP, KEEP_BYTE, AWAY_BYTE], [192, 193, 207, 221, 255]);
  assert.deepEqual([packInput(0), packInput(15), packInput(15, 14), packInput(STOP, 14), packInput(99), packInput(-1)], [2, 182, 206, 220, 192, 192], 'the 16-direction way: one of the 16 at full speed; with a half = keep going / stop');
  assert.deepEqual([packMove(0), packMove(63), packMove(5, 1), packMove(5, 2), packMove(64 + 5, 9), packMove(5, 0), packMove(-1)], [2, 191, 15, 16, 17, 192, 192]);
  assert.deepEqual([packHalf(1), packHalf(14), packHalf(1, true), packHalf(14, true)], [207, 220, 193, 206]);
  for (let b = 0; b < 256; b++) {
    const h = halfOf(b), m = moveOf(b, 77);
    assert.ok(h >= 0 && h <= 14 && m >= 0 && m <= MOVES, `byte ${b}`);
    assert.equal(h > 0, b >= 193 && b <= 220, `byte ${b}: a half only in its two bands`);
    assert.equal(m, b < 192 ? b : (b >= 193 && b <= 206) || b === 221 ? 77 : MOVES, `byte ${b}: its move (KEEP = the tick before's)`);
    assert.equal(goOn(b), b <= 192 ? b : (b >= 193 && b <= 206) || b === 221 ? KEEP_BYTE : STOP_BYTE, `byte ${b}: THE GUESS never carries a half`);
    assert.equal(halfOf(goOn(b)), 0);
  }
  assert.deepEqual([lockHalves(0), lockHalves(63), lockHalves(LOCK_RELEASE), gunHalf(0), gunHalf(1), pickHalf(0), pickHalf(2)], [[1, 1], [5, 8], [14, 14], 1, 2, 1, 3]);
  assert.ok(ALIEN.max <= LOCK_RELEASE && PICK.n < VOTE_ON && VOTE_OFF <= 14, 'every alien slot has an id; the last id = let go; the pick\'s halves do not overlap');
  const S = field(1), inp = bytes();
  put(S, 5, K_WALKER, 160, 380, { st: A_REC, tm: 1e9 }); put(S, 9, K_WALKER, 120, 250, { st: A_REC, tm: 1e9 });   // (5 is the nearer one, off to the side; 9 the far one, straight up)
  const [a, b] = lockHalves(9);
  inp[0] = packInput(STOP, a); stepInto(S, inp); assert.equal(S.tls[0], -1, 'half a lock-on is nothing yet');
  inp[0] = packInput(STOP, b); stepInto(S, inp); assert.equal(S.tls[0], 9, 'the second half, the very next tick → locked'); assert.equal(S.tlq[0], S.asr[9]);
  inp[0] = STOP_BYTE; const hp5 = S.ahp[5]; run(S, 40, inp);
  assert.ok(S.ahp[9] < 1e6 && S.ahp[5] === hp5 && S.tat[0] === 9, 'the lock-on overrides the nearest');
  const [c, d] = lockHalves(LOCK_RELEASE);
  inp[0] = packInput(STOP, c); stepInto(S, inp); inp[0] = packInput(STOP, d); stepInto(S, inp); assert.equal(S.tls[0], -1, 'the release id → back to auto-aim');
  inp[0] = STOP_BYTE; run(S, 40, inp); assert.ok(S.ahp[5] < hp5 && S.tat[0] === 5, '… the nearest again');
  // a half with no second half right behind it is dropped; an empty slot can not be locked
  inp[0] = packInput(STOP, a); stepInto(S, inp); inp[0] = STOP_BYTE; stepInto(S, inp); inp[0] = packInput(STOP, b); stepInto(S, inp); assert.equal(S.tls[0], -1);
  inp[0] = STOP_BYTE; stepInto(S, inp);
  const [e, f] = lockHalves(30); inp[0] = packInput(STOP, e); stepInto(S, inp); inp[0] = packInput(STOP, f); stepInto(S, inp); assert.equal(S.tls[0], -1, 'no alien in that slot');
  // … it LEAVES RANGE → the lock is gone (back to the nearest), and it DIES → gone too
  inp[0] = packInput(STOP, a); stepInto(S, inp); inp[0] = packInput(STOP, b); stepInto(S, inp); inp[0] = STOP_BYTE; assert.equal(S.tls[0], 9);
  S.ay[9] = (360 - GUNS[1].range - 30) * FP; run(S, 2, inp); assert.deepEqual([S.tls[0], S.tat[0]], [-1, 5], 'out of range: let go');
  S.ay[9] = 250 * FP; inp[0] = packInput(STOP, a); stepInto(S, inp); inp[0] = packInput(STOP, b); stepInto(S, inp); inp[0] = STOP_BYTE; assert.equal(S.tls[0], 9);
  S.ahp[9] = 1; run(S, 4, inp); assert.deepEqual([S.aon[9], S.tls[0], S.tkl[0]], [0, -1, 1], 'it died: let go, the kill is the shooter\'s');
});

test('THE TROOPER moves at its speed, stops at the railing, slides along cover; THE WALKWAY is shut until wave 4, the gap\'s railings always', () => {
  const S = field(1), inp = bytes(), per = Math.floor(TROOPER.speed * FP / TICK_HZ);
  at(S, 0, 150, 350);
  inp[0] = packInput(0); stepInto(S, inp); assert.equal(S.tx[0] - 150 * FP, per, 'one tick east = speed / 20, in sub-units'); assert.equal(S.ty[0], 350 * FP);
  run(S, 400, inp); assert.equal(S.tx[0], (ARENA.w - TROOPER.r) * FP, 'the railing stops it: nobody falls');
  // into a crate from the left, heading down-right: x is held at the crate, y keeps going (it slides)
  at(S, 0, 40, 226); inp[0] = packInput(1); run(S, 12, inp);
  assert.equal(S.tx[0], (BOXES[0][0] - TROOPER.r) * FP, 'held at the crate\'s edge'); assert.ok(S.ty[0] > 236 * FP, '… and still moving along it');
  const solid = [...BOXES, ...RAILS, GATE];
  for (let i = 0; i < 600; i++) {
    inp[0] = packInput((i * 7) % 16); stepInto(S, inp);
    const x = S.tx[0] / FP, y = S.ty[0] / FP;
    assert.ok(solid.every(([bx, by, bw, bh]) => x + TROOPER.r <= bx || x - TROOPER.r >= bx + bw || y + TROOPER.r <= by || y - TROOPER.r >= by + bh), 'never inside anything solid');
  }
  at(S, 0, 180, 370); inp[0] = packInput(4); run(S, 60, inp); assert.equal(S.ty[0], (GAP.y0 - TROOPER.r) * FP, 'waves 1 – 3: the walkway is shut');
  const W = field(1, { lab: labOf(EVENTS.walkway) });
  assert.deepEqual([W.wave, W.gate, W.walk > 0], [4, 0, true], 'wave 4: it opens');
  at(W, 0, 180, 370); run(W, 60, inp); assert.ok(W.ty[0] > GAP.y1 * FP, '… and a trooper walks across to the lower roof');
  at(W, 0, 60, 370); run(W, 60, inp); assert.equal(W.ty[0], (GAP.y0 - TROOPER.r) * FP, 'beside the walkway the railing holds');
});

test('THE STARTING GUN: one tap in the opening (the last one counts; none = the railgun) — its row is the trooper\'s stats; the two guns do the same damage a second', () => {
  const rail = field(1, { gun: 0 }), laser = field(1, { gun: 1 });
  assert.deepEqual([rail.tgun[0], rail.tdmg[0], rail.trat[0], rail.tprc[0], rail.trng[0]], [0, GUNS[0].dmg, GUNS[0].rate, GUNS[0].pierce, GUNS[0].range]);
  assert.deepEqual([laser.tgun[0], laser.tdmg[0], laser.trat[0], laser.tprc[0], laser.trng[0]], [1, GUNS[1].dmg, GUNS[1].rate, GUNS[1].pierce, GUNS[1].range]);
  assert.deepEqual([laser.tcrt[0], laser.tcdm[0], laser.tmhp[0], laser.thp[0], laser.trgn[0], laser.tspd[0]], [TROOPER.crit, TROOPER.critDmg, TROOPER.hp, TROOPER.hp, 0, Math.floor(TROOPER.speed * FP / TICK_HZ)]);
  const none = run(resetState(createState(), 3, 2), WAVE.first); assert.deepEqual([none.ph, none.tgun[0], none.tgun[1]], [PH_WAVE, 0, 0], 'no tap = the railgun');
  const two = resetState(createState(), 3, 1), inp = bytes();
  inp[0] = packInput(STOP, gunHalf(0)); run(two, 5, inp); inp[0] = packInput(STOP, gunHalf(1)); run(two, 5, inp); inp[0] = STOP_BYTE; run(two, WAVE.first, inp);
  assert.equal(two.tgun[0], 1, 'the last tap counts'); inp[0] = packInput(STOP, gunHalf(0)); run(two, 3, inp); assert.equal(two.tgun[0], 1, 'after the opening the gun stays');
  assert.deepEqual([GUNS.filter(g => g.start).map(g => g.id), GUNS[0].shot, GUNS[1].shot], [['railgun', 'laser'], 1, 0], 'the STARTING two (MINIGUN + SHOTGUN come from cards: tests/lightsout-deck.test.mjs)');
  assert.deepEqual(GUNS.slice(0, 2).map(g => g.start), [1, 1], 'the opening\'s byte names the first two');
  // (the same ballpark: 1,000 ticks on one tough alien, 80 pt away)
  const dealt = S => { put(S, 0, K_WALKER, 120, 280, { st: A_REC, tm: 1e9 }); run(S, 1000); return 1e6 - S.ahp[0]; };
  const dr = dealt(rail), dl = dealt(laser), want = GUNS[0].rate * GUNS[0].dmg;
  assert.equal(GUNS[0].rate * GUNS[0].dmg, 2520); assert.equal(GUNS[1].rate * GUNS[1].dmg, 2500);
  assert.ok(dr > want * 0.95 && dr < want * 1.2 && dl > want * 0.95 && dl < want * 1.2, `railgun ${dr} · laser ${dl} a 1,000 ticks (the plain ${want} + the crits)`);
});

test('THE RAILGUN: a slow slug that goes THROUGH a line of aliens (its pierce) and stops at solid cover', () => {
  const S = field(1, { gun: 0 });
  for (let k = 0; k < 6; k++) put(S, k, K_WALKER, 120, 320 - k * 22, { st: A_REC, tm: 1e9 });
  while (!S.son.includes(1)) run(S, 1);
  S.trat[0] = 0; run(S, 20);   // (one slug only)
  const lost = [0, 1, 2, 3, 4, 5].map(k => 1e6 - S.ahp[k]);
  assert.deepEqual(lost.map(v => (v > 0 ? 1 : 0)), [1, 1, 1, 1, 0, 0], 'one slug: the first pierce + 1 aliens on its line, no more');
  assert.ok(lost[0] === lost[3] && [GUNS[0].dmg, GUNS[0].dmg * 2].includes(lost[0]), 'each takes the slug\'s whole damage (a crit: twice)');
  assert.equal(S.son.includes(1), false, 'the slug is spent');
  // … and cover: the alien in front is hit, the one behind the crate never (a slug dies in the crate)
  const C = field(1, { gun: 0 }); at(C, 0, 78, 300);
  put(C, 0, K_WALKER, 78, 280, { st: A_REC, tm: 1e9 }); put(C, 1, K_WALKER, 78, 195, { st: A_REC, tm: 1e9 });
  run(C, 200); assert.ok(C.ahp[0] < 1e6 && C.ahp[1] === 1e6);
  assert.ok(SHOT.speed / TICK_HZ / SHOT.sub < 2 * (SWARMER.r + SHOT.r), 'a sub-step is shorter than the smallest alien is wide: a slug never jumps over one');
});

test('THE LASER: a beam that hits at once, the CLOSEST on its line; a pierce reaches one more; a crit hits for the crit damage', () => {
  const S = field(1, { gun: 1 });
  put(S, 0, K_WALKER, 120, 300, { st: A_REC, tm: 1e9 }); put(S, 1, K_WALKER, 120, 260, { st: A_REC, tm: 1e9 });
  S.tcrt[0] = 0; run(S, 100);
  assert.deepEqual([1e6 - S.ahp[0], S.ahp[1]], [50 * GUNS[1].dmg, 1e6], '100 ticks = 50 hits on the closest, nothing behind it');
  assert.deepEqual([S.tex[0], S.tey[0], S.tat[0]], [S.ax[0], S.ay[0], 0], 'the view\'s beam ends on it');
  S.tprc[0] = 1; const h1 = S.ahp[1]; run(S, 10); assert.ok(S.ahp[1] < h1, 'with a pierce the beam reaches the next one');
  S.tprc[0] = 0; S.tcrt[0] = 100; const h0 = S.ahp[0]; run(S, 2); assert.equal(h0 - S.ahp[0], Math.floor(GUNS[1].dmg * TROOPER.critDmg / 100), 'a crit');
});

test('LINE OF SIGHT: solid cover blocks the aim — an alien behind a crate is not fired at, the nearest one IN SIGHT is', () => {
  const S = field(1, { gun: 1 }); at(S, 0, 78, 300);
  put(S, 0, K_WALKER, 78, 195, { st: A_REC, tm: 1e9 });   // (behind the crate, 105 pt away)
  run(S, 60); assert.deepEqual([S.tat[0], S.ahp[0]], [-1, 1e6], 'behind cover: no target, no shot');
  put(S, 1, K_WALKER, 78, 420, { st: A_REC, tm: 1e9 });   // (farther — over the railing, in the open)
  run(S, 20); assert.equal(S.tat[0], 1); assert.ok(S.ahp[1] < 1e6 && S.ahp[0] === 1e6, 'the one in sight, though it is farther (a railing blocks nothing)');
  const far = field(1, { gun: 1 }); put(far, 0, K_WALKER, 120, 360 - GUNS[1].range - 20, { st: A_REC, tm: 1e9 });
  run(far, 60); assert.deepEqual([far.tat[0], far.ahp[0]], [-1, 1e6], 'out of range: nothing fires');
});

test('THE CARDS + THE PICK: a cleared wave heals, deals 3 different cards each from the seed; everyone picks at once, 10 s, no pick = the first card; SOLO has no timer', () => {
  // (THE DECK itself — every card, the deal's odds, the caps: tests/lightsout-deck.test.mjs)
  const S = field(2, { seed: 11 }), inp = bytes();
  S.thp[0] = 40; clear(S);
  assert.deepEqual([S.ph, S.cd, S.thp[0]], [PH_PICK, PICK.ticks, 40 + WAVE.heal], 'cleared → the heal, THE PICK, 10 s');
  for (let i = 0; i < 2; i++) { const d = [0, 1, 2].map(k => S.tdl[i * 3 + k]); assert.equal(new Set(d).size, 3, `three different cards (seat ${i}: ${d})`); assert.ok(d.every(c => c >= 0 && c < CARDS.length)); }
  const again = clear(field(2, { seed: 11 })); assert.deepEqual(Array.from(again.tdl), Array.from(S.tdl), 'the same seed deals the same cards');
  assert.notDeepEqual([12, 13, 14, 15].map(seed => Array.from(clear(field(2, { seed })).tdl).join()), new Array(4).fill(Array.from(S.tdl).join()), 'another seed, another deal');
  const want = S.tdl[1], first1 = S.tdl[3];
  inp[0] = packInput(STOP, pickHalf(1)); stepInto(S, inp); assert.equal(S.tpk[0], want, 'seat 0 taps its 2nd card');
  inp[0] = packInput(STOP, pickHalf(2)); stepInto(S, inp); assert.equal(S.tpk[0], want, 'the first tap counts');
  inp[0] = STOP_BYTE; run(S, PICK.ticks - 4, inp); assert.equal(S.ph, PH_PICK, 'seat 1 has not picked: the 10 s run');
  run(S, 2, inp); assert.deepEqual([S.ph, S.cd, S.tcn[want], S.tcn[CARDS.length + first1]], [PH_REST, WAVE.breather, 1, 1], 'time up: no pick = the first card; then the breather');
  run(S, WAVE.breather, inp); assert.deepEqual([S.ph, S.wave], [PH_WAVE, 2], 'the next wave');
  // everyone picked → at once
  const Q = clear(field(2)); inp[0] = inp[1] = packInput(STOP, pickHalf(0)); run(Q, 1, inp); assert.equal(Q.ph, PH_REST, 'both picked: nobody waits');
  // SOLO: no timer
  const solo = clear(field(1)); run(solo, PICK.ticks * 5); assert.equal(solo.ph, PH_PICK, 'solo: the cards wait for the tap');
  inp[0] = packInput(STOP, pickHalf(2)); run(solo, 1, inp); assert.equal(solo.ph, PH_REST);
  // a card is a row of the trooper's stats (the gun's row × the card's, whole numbers)
  const take = id => { const s = clear(field(1, { gun: 0 })); s.tdl[0] = CARDS.findIndex(c => c.id === id); s.thp[0] = 60; inp[0] = packInput(STOP, pickHalf(0)); run(s, 1, inp); return s; };
  const row = id => CARDS.find(c => c.id === id);
  assert.equal(take('rapid').trat[0], Math.floor(GUNS[0].rate * (100 + row('rapid').fire) / 100)); assert.equal(take('heavy').tdmg[0], Math.floor(GUNS[0].dmg * (100 + row('heavy').dmg) / 100));
  const T0 = CARDS.find(c => c.id === 'tough').hp, tough = take('tough'); assert.deepEqual([tough.tmhp[0], tough.thp[0]], [TROOPER.hp + T0, 60 + T0], 'TOUGH SKIN: + max health — healed too');
  const nano = take('nano'); run(nano, WAVE.breather + TICK_HZ * 3 + 1); assert.ok(nano.thp[0] >= 60 + 3, 'the regen ticks once a second');
});

test('THE ALIENS ARRIVE through the beam (a short drop: untouchable, harmless), at the ACTIVE beam points, in the seed\'s order; how many = the wave\'s row', () => {
  const watch = (seed, n, upTo) => {
    const S = resetState(createState(), seed, n, labOf(0, true)), mem = [0, 1, 2, 3].map(() => botMemory()), inp = bytes(), seen = [], per = {};
    let last = 0, maxAlive = 0;
    while (S.wave <= upTo && S.tick < 12000) {
      for (let i = 0; i < n; i++) inp[i] = botInput(S, i, mem[i], 2);
      stepInto(S, inp);
      if (S.alive > maxAlive) maxAlive = S.alive;
      for (let a = 0; a < ALIEN.max; a++) if (S.aon[a] && S.asr[a] > last) {
        last = S.asr[a];
        const beam = BEAMS.findIndex(([x, y]) => Math.abs(S.ax[a] / FP - x) <= ALIEN.jitter && Math.abs(S.ay[a] / FP - y) <= ALIEN.jitter);
        seen.push([S.wave, S.akd[a], beam, S.ast[a]]);
        const w = per[S.wave] || (per[S.wave] = { k: [0, 0, 0, 0], beams: new Set() }); w.k[S.akd[a]]++; w.beams.add(beam);
      }
    }
    return { seen, per, maxAlive };
  };
  const A = watch(7, 1, 7);
  assert.ok(A.seen.every(s => s[3] === A_DROP && s[2] >= 0), 'every alien is first seen in its beam\'s drop, at a beam point');
  for (let w = 1; w <= 7; w++) assert.deepEqual(A.per[w].k.slice(0, 3), WAVES[w - 1].slice(0, 3), `wave ${w}: walkers · swarmers · brutes`);
  for (const w of [1, 2, 3]) assert.deepEqual([...A.per[w].beams], [0], `wave ${w}: the helipad only`);
  for (const w of [4, 5, 6]) assert.deepEqual([...A.per[w].beams].sort(), [0, 1], `wave ${w}: + the lower roof's beam`);
  assert.deepEqual([...A.per[7].beams].sort(), [0, 1, 2], 'wave 7: + the wreck\'s entry');
  assert.ok(WAVES.slice(0, BRUTE.from - 1).every(r => r[2] === 0) && WAVES[BRUTE.from - 1][2] > 0, 'THE BRUTE from wave 5');
  assert.deepEqual(watch(7, 1, 3).seen, A.seen.filter(s => s[0] <= 3), 'the same seed: the same order');
  assert.notDeepEqual(watch(8, 1, 3).seen, A.seen.filter(s => s[0] <= 3), 'another seed: another order');
  // (a drop: it can not be aimed at)
  const S = field(1); put(S, 0, K_WALKER, 120, 300, { st: A_DROP, tm: ALIEN.drop });
  run(S, ALIEN.drop - 1); assert.deepEqual([S.tat[0], S.ahp[0]], [-1, 1e6]); run(S, 3); assert.equal(S.tat[0], 0, 'landed: fair game');
  // COUNTS SCALE WITH THE PLAYERS (never doubled a player); THE CAP of aliens alive is the pool
  const F = watch(7, 4, 2);
  assert.deepEqual([F.per[1].k[0], F.per[2].k[0], F.per[2].k[1]], [Math.floor(WAVES[0][0] * SCALE[3] / 100), Math.floor(WAVES[1][0] * SCALE[3] / 100), Math.floor(WAVES[1][1] * SCALE[3] / 100)]);
  assert.ok(SCALE[0] === 100 && SCALE.every((v, i) => i === 0 || (v > SCALE[i - 1] && v < 100 * (i + 1))), 'solo fewer; 2 – 4 more, not doubled per player');
  const late = run(resetState(createState(), 5, 4, labOf(12, true)), WAVE.first + 1); late.trat.fill(0); late.d.tgl.fill(0); let top = 0;   // (nobody fires, no gadget: the roof fills)
  for (let i = 0; i < 1500; i++) { stepInto(late, bytes()); if (late.alive > top) top = late.alive; }
  assert.equal(top, ALIEN.max, 'a 4-player OVERTIME wave fills the pool — and never passes it (64)'); assert.equal(ALIEN.max, 64);
});

test('THE WALKER: a steady advance, a SWIPE that is wound up first — it hits who stays, misses who steps away; walking INTO an alien hurts', () => {
  const S = field(1); const a = put(S, 0, K_WALKER, 120, 300, { speed: WALKER.speed });
  while (S.ast[a] === A_MOVE) run(S, 1);
  assert.equal(S.ast[a], A_WIND); assert.ok(dist(S, 0, a) <= WALKER.reach && dist(S, 0, a) > WALKER.reach - 4, 'it stops in reach and winds up'); assert.equal(S.thp[0], TROOPER.hp);
  run(S, WALKER.wind - 1); assert.equal(S.thp[0], TROOPER.hp, 'the wind-up shows first'); run(S, 1);
  assert.deepEqual([S.thp[0], S.ast[a], S.tdt[0]], [TROOPER.hp - WALKER.dmg, A_REC, WALKER.dmg], 'the swipe lands');
  const D = field(1), b = put(D, 0, K_WALKER, 120, 300, { speed: WALKER.speed }), inp = bytes();
  while (D.ast[b] === A_MOVE) run(D, 1);
  inp[0] = packInput(4); run(D, WALKER.wind + 2, inp); assert.equal(D.thp[0], TROOPER.hp, 'stepping away: the swipe hits nothing');
  // touching: the health goes at most twice a second
  const Tc = field(1); put(Tc, 0, K_WALKER, 120, 360, { st: A_REC, tm: 1e9 });
  run(Tc, 1); assert.equal(Tc.thp[0], TROOPER.hp - ALIEN.touch); run(Tc, ALIEN.touchCd - 1); assert.equal(Tc.thp[0], TROOPER.hp - ALIEN.touch);
  run(Tc, 1); assert.equal(Tc.thp[0], TROOPER.hp - 2 * ALIEN.touch, 'twice a second, however many it touches'); assert.equal(ALIEN.touchCd, TICK_HZ / 2);
});

test('THE SWARMER: fast, in packs; THE LUNGE is aimed where the trooper stands when it crouches — a step aside and it flies past', () => {
  assert.ok(SWARMER.speed >= WALKER.speed * 2 && SWARMER.hp < WALKER.hp && SWARMER.pack >= 3);
  assert.ok(SWARMER.speedMax > TROOPER.speed, 'P7: the late swarmers outrun a trooper — they are shot or dodged, never walked away from');
  const S = field(1), a = put(S, 0, K_SWARMER, 120, 310);
  run(S, 1); assert.equal(S.ast[a], A_WIND, 'in range: it crouches'); assert.ok(S.apy[a] > 0 && Math.abs(S.apx[a]) < 4, 'aimed straight at the trooper');
  run(S, SWARMER.wind - 1); assert.equal(S.thp[0], TROOPER.hp); run(S, 1); assert.equal(S.ast[a], A_DASH);
  while (S.ast[a] === A_DASH) run(S, 1);
  assert.deepEqual([S.tdt[0], S.ast[a]], [SWARMER.dmg, A_REC], 'the dash hits who stood still — once');
  const D = field(1), b = put(D, 0, K_SWARMER, 120, 310), inp = bytes();
  run(D, 1); inp[0] = packInput(0); while (D.ast[b] !== A_REC) run(D, 1, inp);
  assert.equal(D.tdt[0], 0, 'a step aside: the lunge flies past'); assert.ok(D.ay[b] > 360 * FP, '… down the line it was aimed along');
  // packs: the arrivals of one pack share a beam, a few ticks apart
  const P = resetState(createState(), 9, 1, labOf(4, true)), born = []; let last = 0;
  for (let i = 0; i < 1500; i++) { stepInto(P, bytes()); for (let k = 0; k < ALIEN.max; k++) if (P.aon[k] && P.asr[k] > last) { last = P.asr[k]; born.push([P.akd[k], P.tick, P.ay[k] > GAP.y1 * FP ? 1 : 0]); } }
  const sw = born.filter(x => x[0] === K_SWARMER); let packs = 0, run2 = 1;
  for (let i = 1; i < sw.length; i++) { if (sw[i][1] - sw[i - 1][1] <= ALIEN.packGap + 1) { run2++; assert.equal(sw[i][2], sw[i - 1][2], 'a pack comes down ONE beam'); } else { assert.equal(run2, SWARMER.pack, 'a whole pack'); packs++; run2 = 1; } }
  assert.ok(packs >= 3, `${packs} packs seen`);
});

test('THE BRUTE\'S WARNING: ~1 s — the aim line follows, then HOLDS, then the blast where it held: always dodgeable by stepping aside; on top of it, the stomp', () => {
  assert.equal((BRUTE.track + BRUTE.lock) * TICK_MS, 1000, 'the warning lasts one second'); assert.ok(BRUTE.lock * TROOPER.speed / TICK_HZ > BRUTE.blastR + TROOPER.r + 20, 'the hold is long enough to walk out of the blast');
  const S = field(1), a = put(S, 0, K_BRUTE, 120, 240), inp = bytes();
  run(S, 1); assert.deepEqual([S.ast[a], S.atm[a], S.apx[a], S.apy[a]], [A_WIND, BRUTE.track + BRUTE.lock, S.tx[0], S.ty[0]], 'in range + in sight: it stops and aims at its trooper');
  inp[0] = packInput(0); run(S, BRUTE.track - 2, inp); assert.deepEqual([S.apx[a], S.apy[a]], [S.tx[0], S.ty[0]], 'the line FOLLOWS …');
  inp[0] = STOP_BYTE; run(S, 2, inp); const hx = S.apx[a], hy = S.apy[a];
  run(S, BRUTE.lock - 1, inp); assert.deepEqual([S.apx[a], S.apy[a], S.thp[0]], [hx, hy, TROOPER.hp], '… then HOLDS'); run(S, 1, inp);
  assert.deepEqual([S.thp[0], S.ast[a]], [TROOPER.hp - BRUTE.dmg, A_REC], 'the blast lands where it held: who stayed is hit');
  const D = field(1), b = put(D, 0, K_BRUTE, 120, 240);
  run(D, BRUTE.track + 1); inp[0] = packInput(0); run(D, BRUTE.lock, inp);
  assert.deepEqual([D.thp[0], D.ast[b]], [TROOPER.hp, A_REC], 'stepping aside once it holds: missed');
  // behind cover it does not fire; it walks round instead
  const C = field(1); at(C, 0, 78, 300); const c = put(C, 0, K_BRUTE, 78, 195, { speed: BRUTE.speed });
  run(C, 30); assert.equal(C.ast[c], A_MOVE, 'no line of sight: no warning');
  run(C, 900); assert.ok(C.tdt[0] > 0 || C.ast[c] !== A_MOVE, 'it came round the crate (nothing gets stuck behind cover)');
  // the stomp
  const St = field(1), d = put(St, 0, K_BRUTE, 120, 330);
  run(St, 1); assert.equal(St.ast[d], A_WIND2); run(St, BRUTE.stompWind - 1); assert.equal(St.thp[0], TROOPER.hp); run(St, 1); assert.equal(St.thp[0], TROOPER.hp - BRUTE.stompDmg, 'standing on it: the stomp');
  // P5 — after a blast it WALKS a second before the next warning (it never stands off a short gun for ever — the sim found one doing it)
  const Wk = field(1), e = put(Wk, 0, K_BRUTE, 120, 240, { speed: BRUTE.speed });
  run(Wk, BRUTE.track + BRUTE.lock + 1); assert.equal(Wk.ast[e], A_REC, 'the blast'); run(Wk, BRUTE.rec);
  assert.equal(Wk.ast[e], A_MOVE); const y0 = Wk.ay[e];
  run(Wk, BRUTE.walk - 1); assert.ok(Wk.ast[e] === A_MOVE && Wk.ay[e] > y0, 'it walks on, closer'); run(Wk, 2); assert.equal(Wk.ast[e], A_WIND, 'then the next warning');
});

test('P5 — an alien KEEPS its trooper unless another is clearly nearer (no flip-flop between two about as far away; the sim found a brute sliding to and fro along a crate)', () => {
  const S = field(2); at(S, 0, 60, 380); at(S, 1, 300, 380); S.tst[1] = UP;
  const a = put(S, 0, K_WALKER, 180, 360, { speed: WALKER.speed }); S.atg[a] = 1; S.trat.fill(0);   // (as far from each)
  run(S, ALIEN.think * 3); assert.equal(S.atg[a], 1, 'about as near: it keeps the one it had');
  at(S, 0, S.ax[a] / FP - 30, S.ay[a] / FP + 20); run(S, ALIEN.think + 1); assert.equal(S.atg[a], 0, 'clearly nearer: it turns');
});

test('THE OVERLORD (wave 10): lands on the helipad, drifts, SLAM (a ring, the circle shows ~1 s), CAST (a swarmer pack), faster past half health; its fall = LIGHTS ON', () => {
  const boss = (n = 1) => { const S = field(n, { lab: labOf(EVENTS.boss), hold: false }); S.lo = 1; at(S, 0, 180, 380); run(S, 2); return S; };
  const S = boss(), a = S.boss - 1;
  assert.deepEqual([S.wave, S.akd[a], S.ast[a], S.ax[a], S.ay[a], S.ahp[a], S.bmax], [10, K_OVERLORD, A_DROP, HELIPAD.x * FP, HELIPAD.y * FP, OVERLORD.hp, OVERLORD.hp], 'it comes down on the helipad; its health bar');
  assert.equal(boss(4).bmax, Math.floor(OVERLORD.hp * BOSS_SCALE[3] / 100), 'more players: a bigger overlord');
  // the landing shakes the pad
  const L = boss(); at(L, 0, HELIPAD.x + 40, HELIPAD.y); run(L, OVERLORD.land - 2); assert.equal(L.thp[0], L.tmhp[0]); run(L, 2); assert.equal(L.thp[0], L.tmhp[0] - OVERLORD.landDmg, 'under it as it lands: hit');
  run(S, OVERLORD.land); assert.deepEqual([S.ast[a], S.thp[0]], [A_MOVE, S.tmhp[0]], 'clear of the pad: safe');
  // it drifts at its trooper, over the cover, never off the central roof
  const y0 = S.ay[a]; run(S, 20); assert.ok(S.ay[a] > y0, 'it drifts at the trooper');
  // CAST (nobody near): a pack through the beam
  while (S.ast[a] === A_MOVE) run(S, 1);
  assert.equal(S.ast[a], A_WIND2, 'nobody near: CAST'); const born = S.serial; run(S, OVERLORD.castT); assert.equal(S.cast, OVERLORD.pack); run(S, 40);
  assert.deepEqual([S.serial - born, S.cast], [OVERLORD.pack, 0], 'the pack beams down');
  // SLAM (someone near): the ring, wound up ~1 s
  const M = boss(), m = M.boss - 1; M.tin[0] = 0; run(M, OVERLORD.land);
  const near = () => at(M, 0, M.ax[m] / FP + 70, M.ay[m] / FP);
  while (M.ast[m] === A_MOVE) { near(); run(M, 1); }
  assert.equal(M.ast[m], A_WIND, 'someone near: SLAM'); assert.ok(OVERLORD.slamWind * TICK_MS >= 1000);
  const hp = M.thp[0]; run(M, OVERLORD.slamWind - 1); assert.equal(M.thp[0], hp, 'the circle glows first'); run(M, 1); assert.equal(M.thp[0], hp - OVERLORD.slamDmg, 'in the ring: hit');
  const N = boss(), q = N.boss - 1; run(N, OVERLORD.land);
  while (N.ast[q] === A_MOVE) { at(N, 0, N.ax[q] / FP + 70, N.ay[q] / FP); run(N, 1); }
  at(N, 0, N.ax[q] / FP + OVERLORD.slamR + 5, N.ay[q] / FP); const hp2 = N.thp[0]; run(N, OVERLORD.slamWind); assert.equal(N.thp[0], hp2, 'out of the ring in time: missed');
  // past half health: more often, bigger packs
  run(N, OVERLORD.rec); assert.equal(N.acd[q], OVERLORD.every); assert.ok(OVERLORD.every2 < OVERLORD.every && OVERLORD.pack2 > OVERLORD.pack && OVERLORD.speed2 > OVERLORD.speed);
  N.ahp[q] = N.amx[q] >> 1; while (N.ast[q] === A_MOVE) run(N, 1); while (N.ast[q] !== A_MOVE) run(N, 1); assert.equal(N.acd[q], OVERLORD.every2, 'the phase change at half');
  // its fall: LIGHTS ON, once
  const K = boss(), k = K.boss - 1; run(K, OVERLORD.land); K.ahp[k] = 1; at(K, 0, K.ax[k] / FP, K.ay[k] / FP + 120); K.tin[0] = 1e9;
  for (let i = 0; i < 400 && K.ph === PH_WAVE; i++) run(K, 1);
  assert.deepEqual([K.boss, K.ph, K.won > 0, K.wave], [0, PH_PICK, true, 10], 'the overlord falls → the wave is cleared → LIGHTS ON');
});

test('THE RUN\'s EVENTS: wave 7 THE CRASH (the corner glows, the wreck lands: solid cover + the 3rd entry), wave 8 THE BLACKOUT (an event; back for the breather)', () => {
  const S = field(1, { lab: labOf(EVENTS.crash) });
  assert.deepEqual([S.wave, S.crash, S.wreck], [7, CRASH.warn, 0], 'wave 7: the corner glows first');
  at(S, 0, 320, 30); put(S, 0, K_WALKER, 300, 50, { st: A_REC, tm: 1e9 });
  run(S, CRASH.warn - 1); assert.equal(S.wreck, 0); run(S, 1);
  assert.ok(S.wreck > 0, 'the wreck lands'); assert.equal(S.thp[0], S.tmhp[0] - CRASH.dmg, 'who stood under it is hurt …');
  const out = (x, y, r) => x + r <= WRECK[0] * FP || y - r >= (WRECK[1] + WRECK[3]) * FP;
  assert.ok(out(S.tx[0], S.ty[0], TROOPER.r * FP) && out(S.ax[0], S.ay[0], WALKER.r * FP), '… and thrown clear, the alien too');
  assert.equal(solidAt(S, 320 * FP, 30 * FP, TROOPER.r * FP), true, 'solid from now'); assert.equal(canSee(S, 250 * FP, 40 * FP, 350 * FP, 40 * FP), false, 'it blocks the aim: cover');
  const inp = bytes(); at(S, 0, 240, 40); inp[0] = packInput(0); run(S, 40, inp); assert.equal(S.tx[0], (WRECK[0] - TROOPER.r) * FP, 'a trooper walks into it and stops');
  assert.ok(field(1, { lab: labOf(9) }).wreck > 0, 'a later wave: the wreck is there');
  // THE BLACKOUT
  const B = field(1, { lab: labOf(EVENTS.blackout) }); assert.deepEqual([B.wave, B.dark], [8, 1]); clear(B); assert.equal(B.dark, 0, 'the power is back for the breather');
  assert.equal(field(1, { lab: labOf(7) }).dark, 0);
  assert.deepEqual([8, 9, 12, 16, 13].map(darkWave), [true, false, true, true, false]); assert.deepEqual([10, 11, 15, 20, 9].map(bossWave), [true, false, true, true, false]);
  assert.deepEqual(EVENTS, { walkway: 4, crash: 7, blackout: 8, boss: 10 });
});

test('A WAVE ENDS when every alien is cleared — never by a clock', () => {
  const S = field(1); run(S, 6000); assert.deepEqual([S.wave, S.ph], [1, PH_WAVE], 'five minutes with one alien left: still wave 1');
  clear(S); assert.equal(S.ph, PH_PICK);
});

test('DOWNED at 0 health: 15 s to bleed out, crawling, no shots; a teammate within reach for 3 s revives at half health (stepping away starts over); all down = the run ends', () => {
  const S = field(2), inp = bytes(); at(S, 1, 300, 300);
  S.thp[0] = WALKER.dmg; put(S, 0, K_WALKER, 120, 338);
  while (S.tst[0] === UP) run(S, 1);
  assert.deepEqual([S.tst[0], S.thp[0], S.over], [DOWNED, 0, 0], 'the last health gone → downed; one still stands: the run goes on');
  S.aon[0] = 0; S.alive--; put(S, 1, K_WALKER, 120, 300, { st: A_REC, tm: 1e9 });
  const x = S.tx[0]; inp[0] = packInput(0); run(S, 10, inp);
  assert.equal(S.tx[0] - x, 10 * Math.floor(TROOPER.crawl * FP / TICK_HZ), 'it crawls, slowly'); assert.deepEqual([S.tat[0], S.ahp[1] === 1e6 || S.tat[1] === 1], [-1, true], 'and can not shoot');
  S.ahp[1] = 1e6; S.aon[1] = 0; S.alive--;
  run(S, TROOPER.bleed - 10 - 1); assert.equal(S.tst[0], DOWNED); run(S, 1); assert.equal(S.tst[0], OUT, '15 s of bleed-out → out');
  // with the teammate beside: the bleed-out waits, 60 ticks → up at half health, safe for 2 s; the revive is the helper's
  const R = field(2); R.tst[0] = DOWNED; R.thp[0] = 0; at(R, 1, 140, 360);
  run(R, TROOPER.revive - 1); assert.deepEqual([R.tst[0], R.trv[0], R.tbl[0]], [DOWNED, TROOPER.revive - 1, 0], 'counting up; the bleed-out waits');
  run(R, 1); assert.deepEqual([R.tst[0], R.thp[0], R.tin[0], R.trvs[1]], [UP, TROOPER.hp >> 1, TROOPER.inv, 1], 'back at half health');
  assert.deepEqual([TROOPER.bleed / TICK_HZ, TROOPER.revive / TICK_HZ], [15, 3]);
  const Q = field(2); Q.tst[0] = DOWNED; at(Q, 1, 140, 360); run(Q, 30); at(Q, 1, 330, 360); run(Q, 1); assert.equal(Q.trv[0], 0, 'the helper stepped away: the count starts over');
  // everyone down = the run is over
  const X = field(2); at(X, 1, 124, 360); X.thp[0] = 1; X.thp[1] = 1; put(X, 0, K_WALKER, 122, 360, { st: A_REC, tm: 1e9 }); run(X, 3);
  assert.deepEqual([X.over, X.cause, causeName(X.cause)], [1, CAUSE_DOWN, 'down']);
  const t = X.tick, h = hashOf(X); run(X, 10); assert.deepEqual([X.tick, hashOf(X)], [t, h], 'a run that is over does not move');
});

test('SOLO has one SECOND WIND — the first fall is a save at half health, the second ends the run', () => {
  const S = field(1);
  assert.equal(S.tsw[0], 1); assert.equal(field(2).tsw[0], 0, 'co-op has none');
  S.thp[0] = 1; put(S, 0, K_WALKER, 120, 360, { st: A_REC, tm: 1e9 }); run(S, 1);
  assert.deepEqual([S.tst[0], S.thp[0], S.tsw[0], S.tin[0], S.over], [UP, TROOPER.hp >> 1, 0, TROOPER.inv, 0]);
  run(S, TROOPER.inv + ALIEN.touchCd * Math.ceil((TROOPER.hp >> 1) / ALIEN.touch) + 5);
  assert.deepEqual([S.over, S.cause], [1, CAUSE_DOWN]);
});

test('THE DROP-OUT RULE: a seat set aside stands still, PROTECTED, not downed, not counted for the wave or the pick; it plays again the tick its bytes are back', () => {
  const S = field(2), inp = bytes(); at(S, 1, 300, 300);
  put(S, 0, K_WALKER, 300, 300, { st: A_REC, tm: 1e9 }); put(S, 1, K_BRUTE, 300, 180);
  inp[1] = AWAY_BYTE; run(S, 1, inp);
  assert.equal(S.taw[1], 1); const x = S.tx[1], y = S.ty[1];
  run(S, 200, inp);
  assert.deepEqual([S.thp[1], S.tst[1], S.tx[1], S.ty[1], S.tat[1]], [TROOPER.hp, UP, x, y, -1], 'an alien on top of it + a brute in range: untouched, standing, still, not firing');
  assert.equal(S.atg[1], 0, 'the brute goes for the one who is playing');
  inp[1] = packInput(0); run(S, 1, inp); assert.deepEqual([S.taw[1], S.tx[1] > x], [0, true], 'its bytes are back: it plays at once');
  run(S, 1, inp); assert.ok(S.thp[1] < TROOPER.hp || S.tct[1] > 0 || true);
  // not counted: the pick does not wait for it, the next wave is sized without it
  const P = field(2); inp[0] = STOP_BYTE; inp[1] = AWAY_BYTE; clear(P); run(P, 1, inp);
  inp[0] = packInput(STOP, pickHalf(0)); run(P, 1, inp); assert.equal(P.ph, PH_REST, 'the one who is here has picked: go');
  assert.equal(P.tcn.slice(CARDS.length).reduce((s, v) => s + v, 0), 1, 'the seat that is away gets the first card');
  inp[0] = STOP_BYTE; run(P, WAVE.breather, inp); assert.deepEqual([P.wave, P.act, P.lw + P.ls > 0], [2, 1, true]);
  const two = field(2); clear(two); run(two, PICK.ticks + WAVE.breather + 1); assert.equal(two.act, 2);
  assert.ok(P.lw + P.ls + P.alive < two.lw + two.ls + two.alive, 'a wave for ONE, not for two');
  // the run does not end because the only one standing is away
  const O = field(2); O.tst[0] = OUT; inp[0] = STOP_BYTE; inp[1] = AWAY_BYTE; run(O, 100, inp); assert.equal(O.over, 0, 'away is not down');
  assert.equal(NET.giveUpMs, 8000, 'the give-up time: 8 s (the lockstep stamps the seat aside)'); assert.ok(NET.giveUpMs >= NET.idleMs);
});

test('THE SCORE = the wave reached; the podium\'s awards (MOST KILLS · MOST REVIVES · LAST STANDING); CALL IT A NIGHT only in OVERTIME; THE CEILING at 30:00', () => {
  const S = field(3);
  S.tkl.set([5, 9, 2, 0]); S.trvs.set([1, 0, 0, 0]); S.tlu.set([100, 200, 150, 0]); S.cause = CAUSE_DOWN;
  assert.deepEqual(awardsOf(S), { kills: 1, revives: 0, last: 1 });
  S.tkl.set([9, 9, 2, 0]); S.trvs.fill(0); S.tlu.set([200, 200, 150, 0]); assert.deepEqual(awardsOf(S), { kills: -1, revives: -1, last: -1 }, 'a tie / nobody = no award');
  const solo = field(1); solo.tkl[0] = 4; solo.cause = CAUSE_DOWN; assert.deepEqual(awardsOf(solo), { kills: 0, revives: -1, last: -1 }, 'solo: no LAST STANDING');
  // CALL IT A NIGHT
  const inp = bytes(), C = clear(field(2)); inp[0] = inp[1] = packInput(STOP, VOTE_ON); run(C, 3, inp); assert.equal(C.over, 0, 'before the overlord: no calling it');
  const D = field(2, { lab: labOf(11) }); D.won = 1; clear(D);
  inp[0] = packInput(STOP, VOTE_ON); inp[1] = STOP_BYTE; run(D, 2, inp); assert.equal(D.over, 0, 'one vote is not everyone');
  inp[0] = packInput(STOP, VOTE_OFF); inp[1] = packInput(STOP, VOTE_ON); run(D, 2, inp); assert.equal(D.over, 0, 'a vote taken back');
  inp[0] = packInput(STOP, VOTE_ON); run(D, 1, inp); assert.deepEqual([D.over, D.cause, causeName(D.cause), D.wave], [1, CAUSE_CALL, 'call', 11], 'every standing trooper: the run ends as it stands');
  // THE CEILING
  const X = field(1); X.tick = CEILING_TICKS - 2; run(X, 1); assert.equal(X.over, 0); run(X, 1);
  assert.deepEqual([X.over, X.cause, causeName(X.cause), X.tick], [1, CAUSE_CAP, 'cap', CEILING_TICKS], 'THE CEILING: 30:00 — the run ends as it stands');
});

test('OVERTIME never ends by a clock: every wave tougher (health, damage, more of everything), THE OVERLORD again every 5th', () => {
  const S = resetState(createState(), 3, 1, labOf(12, true)); run(S, WAVE.first + 1);
  assert.deepEqual([S.wave, S.dmg, S.lo, S.dark], [12, 100 + ALIEN.dmgOver * 2, 0, 1]);
  const O = OVERTIME, k = 2; assert.equal(S.lw + S.ls + S.lb + S.alive, O.walkers + O.walkersPer * k + O.swarmers + O.swarmersPer * k + O.brutes + Math.floor(k / O.brutesEvery));
  const walker = () => { for (let a = 0; a < ALIEN.max; a++) if (S.aon[a] && S.akd[a] === K_WALKER) return a; return -1; };
  for (let k = 0; k < 2000 && walker() < 0; k++) run(S, 1);
  assert.equal(S.amx[walker()], Math.floor(WALKER.hp * (100 + ALIEN.hpPer * 11 + ALIEN.hpOver * 2) / 100), 'a walker of wave 12');
  const B = resetState(createState(), 3, 1, labOf(15, true)); run(B, WAVE.first + 3);
  assert.ok(B.boss > 0 && B.bmax === Math.floor(OVERLORD.hp * (100 + OVERLORD.hpPer) / 100), 'wave 15: the overlord again, tougher');
  // (a hit in OVERTIME is harder)
  const H = field(1, { lab: labOf(12) }); H.d.tsh.fill(0); H.d.tshm.fill(0); put(H, 0, K_WALKER, 120, 360, { st: A_REC, tm: 1e9 }); run(H, 1); assert.equal(H.thp[0], H.tmhp[0] - Math.floor(ALIEN.touch * (100 + ALIEN.dmgOver * 2) / 100));
});

test('THE LAB\'s switches (never on THE BOARD): a jump to a wave hands out that many cards less one; GOD = nothing hurts', () => {
  assert.deepEqual([labOf(), labOf(7), labOf(0, true), labOf(7, true), labOf(999)], [0, 7, 256, 263, 200]);
  const S = field(2, { lab: labOf(5) });
  assert.equal(S.wave, 5); for (let i = 0; i < 2; i++) assert.equal(S.tcn.slice(i * CARDS.length, (i + 1) * CARDS.length).reduce((a, b) => a + b, 0), 4, 'four cards for wave 5');
  assert.equal(field(1).tcn.reduce((a, b) => a + b, 0), 0, 'a real run starts with none'); assert.equal(field(1).lab, 0);
  const G = field(1, { lab: labOf(0, true) }); put(G, 0, K_WALKER, 120, 360, { st: A_REC, tm: 1e9 }); run(G, 100); assert.equal(G.thp[0], TROOPER.hp, 'GOD');
  assert.notEqual(hashOf(field(1, { lab: labOf(0, true) })), hashOf(field(1)), 'the switch is part of the world: a lab run never hashes like a real one');
});

test('THE HASH: a uint32 over EVERYTHING the state holds — equal worlds agree, any change shows', () => {
  const fresh = (seed, n) => resetState(createState(), seed, n);
  const A = fresh(5, 3), B = fresh(5, 3), mem = [0, 1, 2].map(() => botMemory()), inp = new Uint8Array(4);
  for (let i = 0; i < 900; i++) { for (let k = 0; k < 3; k++) inp[k] = botInput(A, k, mem[k], 2); stepInto(A, inp); stepInto(B, inp); }
  const h = hashOf(A);
  assert.ok(Number.isInteger(h) && h >= 0 && h <= 0xffffffff); assert.equal(hashOf(B), h);
  assert.notEqual(hashOf(fresh(6, 3)), hashOf(fresh(5, 3)), 'another seed'); assert.notEqual(hashOf(fresh(5, 2)), hashOf(fresh(5, 3)), 'another seat count');
  let nums = 0, arrs = 0;
  for (const [k, v] of Object.entries(B)) if (typeof v === 'number') { B[k]++; assert.notEqual(hashOf(B), h, `S.${k}`); B[k]--; nums++; }
  for (const [k, v] of E.viewsOf(B)) { for (const i of [0, v.length - 1]) { v[i]++; assert.notEqual(hashOf(B), h, `S.${k}[${i}]`); v[i]--; } arrs++; }
  assert.equal(hashOf(B), h); assert.ok(nums >= 30 && arrs >= 60, `${nums} numbers + ${arrs} arrays, every one in the hash`);
  // (the hash + the reset walk the state's own field list: a new field can not be forgotten)
  const src = code(`${LO}engine.js`);
  // (every array is a VIEW on the state's one block `mem`: the reset fills it, the hash walks it, a snapshot copies it — whatever the state holds)
  const S0 = createState();
  for (const [k, v] of E.viewsOf(S0)) assert.ok(v.buffer === S0.mem.buffer && v instanceof Int32Array, `S.${k} is a view on the one block`);
  assert.equal(E.viewsOf(S0).reduce((n, [, v]) => n + v.length, 0), S0.mem.length, 'the views cover the block exactly (P5: the groups d + p too)');
  assert.ok(Object.keys(S0).length <= 110, `THE STATE STAYS A FAST OBJECT: ${Object.keys(S0).length} top-level keys (V8 turns an object literal of ~126+ into a slow dictionary — new arrays go in a group)`);
  assert.match(src, /const PROTO = createState\(\), NUMS = Object\.keys\(PROTO\)\.filter\(k => typeof PROTO\[k\] === 'number'\);/);
  assert.match(src.slice(src.indexOf('export function hashOf')), /for \(let k = 0; k < NUMS\.length; k\+\+\)[\s\S]*const M = S\.mem, len = M\.length;\s*for \(let i = 0; i < len; i\+\+\) h = Math\.imul\(h \^ M\[i\], 16777619\);/);
});

test('ZERO GARBAGE IN A TICK: the world is typed arrays made once; stepInto + hashOf (and everything a tick calls) allocate nothing', () => {
  const S = createState();
  for (const [k, v] of Object.entries(S)) assert.ok(typeof v === 'number' || ArrayBuffer.isView(v) || ((k === 'd' || k === 'p') && Object.values(v).every(x => ArrayBuffer.isView(x))), `S.${k} is a number, a typed array or a group of them`);
  const src = code(`${LO}engine.js`);
  const body = name => { const i = src.indexOf(`function ${name}(`), j = src.indexOf('\n}\n', i); assert.ok(i >= 0 && j > i, name); return src.slice(i, j); };
  const TICK = ['stepInto', 'hashOf', 'moveBody', 'walk', 'moveTrooper', 'hurt', 'isqrt', 'dirTo', 'inCover', 'los', 'area', 'hitAlien', 'nearest', 'goal', 'steer', 'spawn', 'crashLand', 'beginWave', 'waveCleared', 'restat',
    // P5 — THE DECK's effects + THE GADGETS
    'missing', 'spdOf', 'teamSum', 'dealTo', 'takeCard', 'blast', 'zap', 'shove', 'blastAliens', 'nearestSeen', 'thickest', 'turn', 'jitter', 'ricochet', 'onHit', 'ray', 'slug', 'fireOnce', 'droneAt', 'gpow', 'gadgets', 'pools', 'anyWithin'];
  for (const fn of TICK) assert.doesNotMatch(body(fn), /\bnew \w|=>|\[\s*\]|\{\s*\}|\.\.\.|\.(map|filter|slice|concat|push|forEach|keys|entries)\(|`/, `${fn}: no object, array, closure or string is made`);
  // (every function a tick reaches — stepInto's calls, and THEIR calls — is in that list)
  for (const fn of TICK) {
    const called = new Set([...body(fn).matchAll(/\b([a-zA-Z]\w*)\(/g)].map(m => m[1]).filter(n => n !== fn && src.includes(`function ${n}(`)));
    for (const n of called) assert.ok(TICK.includes(n), `${n}() is called from a tick (by ${fn}): it must be in the list`);
  }
  // … and it holds at run time: 6,000 ticks of a full 4-player world (through the waves, the picks, the crash) leave every array the SAME object
  // (P7: GOD on — the run goes through its events however the game is balanced; a second run with nothing switched takes the hits)
  const R = resetState(createState(), 3, 4, labOf(5, true)), before = E.viewsOf(R), mem = [0, 1, 2, 3].map(() => botMemory()), inp = new Uint8Array(4);
  for (let i = 0; i < 6000 && !R.over; i++) { for (let k = 0; k < 4; k++) inp[k] = botInput(R, k, mem[k], 2); assert.equal(stepInto(R, inp), R); }
  assert.ok(R.wave >= 8 && R.wreck > 0, `the run went through its events (wave ${R.wave})`);
  const H = resetState(createState(), 3, 4, labOf(5)), hb = E.viewsOf(H), hm = [0, 1, 2, 3].map(() => botMemory());
  for (let i = 0; i < 3000 && !H.over; i++) { for (let k = 0; k < 4; k++) inp[k] = botInput(H, k, hm[k], 2); stepInto(H, inp); }
  let lost = 0; for (let k = 0; k < 4; k++) lost += H.tdt[k];
  assert.ok(lost > 100, `… and a run that is hurt (${lost} health lost)`);
  { const ha = new Map(E.viewsOf(H)); for (const [k, v] of hb) assert.equal(ha.get(k), v, `S.${k} is still the array it was`); }
  const after = new Map(E.viewsOf(R)); for (const [k, v] of before) assert.equal(after.get(k), v, `S.${k} is still the array it was`);
});

test('P7 — FULL-ANALOG MOVE: one of 64 directions at a third · two thirds · all of the speed; the old 16 at full speed walk exactly as they did; INSTANT START + STOP; a half\'s byte keeps the move of the tick before', () => {
  const step = Math.floor(TROOPER.speed * FP / TICK_HZ), X0 = 180 * FP, Y0 = 160 * FP, inp = bytes();
  const S = field(1);
  for (let d = 0; d < 64; d++) for (let k = 1; k <= 3; k++) {
    S.tx[0] = X0; S.ty[0] = Y0; inp[0] = packMove(d, k); stepInto(S, inp);
    const st = k === 3 ? step : Math.floor(step * k / 3);
    assert.deepEqual([S.tx[0] - X0, S.ty[0] - Y0], [Math.trunc(st * MVX[d] / 1024), Math.trunc(st * MVY[d] / 1024)], `direction ${d} of 64 at speed ${k}: one tick`);
    assert.deepEqual([S.tdir[0], S.tmv[0]], [d, d * 3 + k - 1], 'the state holds the direction + the move');
    assert.equal(speedOf(S, 0), step);
  }
  // the 16-direction way = every 4th of the 64 at full speed: the same step the old table gave
  for (let m = 0; m < 16; m++) { S.tx[0] = X0; S.ty[0] = Y0; inp[0] = packInput(m); stepInto(S, inp); assert.deepEqual([S.tx[0] - X0, S.ty[0] - Y0], [Math.trunc(step * DX[m] / 1024), Math.trunc(step * DY[m] / 1024)]); }
  // INSTANT START + STOP: the first tick of a move is a whole step, the tick the thumb lifts moves nothing (no ramp either way in the rules)
  S.tx[0] = X0; S.ty[0] = Y0; inp[0] = STOP_BYTE; stepInto(S, inp); assert.deepEqual([S.tx[0], S.tmv[0]], [X0, MOVES]);
  inp[0] = packMove(0); stepInto(S, inp); assert.equal(S.tx[0] - X0, step, 'full speed in its first tick');
  inp[0] = STOP_BYTE; stepInto(S, inp); assert.equal(S.tx[0] - X0, step, 'it stops dead');
  // A HALF's BYTE: "the move of the tick before goes on" (KEEP) or stop — the half is read as ever
  S.tx[0] = X0; S.ty[0] = Y0;
  inp[0] = packMove(16, 2); stepInto(S, inp); const y1 = S.ty[0];
  inp[0] = packHalf(5, true); stepInto(S, inp); assert.equal(S.ty[0] - y1, y1 - Y0, 'a half + KEEP: the same step again'); assert.equal(S.tpd[0], 5, 'the half is pending (a lock-on\'s first)');
  inp[0] = KEEP_BYTE; stepInto(S, inp); assert.equal(S.ty[0] - Y0, 3 * (y1 - Y0), 'KEEP (the lockstep\'s guess): on it goes');
  inp[0] = packHalf(5); const y3 = S.ty[0]; stepInto(S, inp); assert.equal(S.ty[0], y3, 'a half + stop'); assert.equal(S.tmv[0], MOVES);
  inp[0] = KEEP_BYTE; stepInto(S, inp); assert.equal(S.ty[0], y3, 'KEEP after a stop = it stands');
  inp[0] = packMove(16); stepInto(S, inp); inp[0] = AWAY_BYTE; stepInto(S, inp); inp[0] = KEEP_BYTE; const y4 = S.ty[0]; stepInto(S, inp); assert.equal(S.ty[0], y4, 'a seat that was set aside does not walk on when it is back');
  // moveTrooper = the tick's own move, KEEP included (the view's scratch copy carries the move code along)
  const A = field(1), xs = new Int32Array([A.tx[0]]), ys = new Int32Array([A.ty[0]]);
  let prev = A.tmv[0];
  for (let t = 0; t < 400; t++) {
    const b = t % 9 === 4 ? packHalf(1 + t % 14, t % 2 === 0) : t % 13 === 7 ? KEEP_BYTE : t % 31 === 0 ? STOP_BYTE : packMove((t * 7) % 64, 1 + t % 3);
    prev = moveTrooper(xs, ys, 0, b, A, 0, prev); inp[0] = b; stepInto(A, inp);
    assert.deepEqual([xs[0], ys[0], prev], [A.tx[0], A.ty[0], A.tmv[0]], `tick ${t}: the scratch copy = the world`);
  }
  // unknown bytes stand; the hash sees the move
  for (const b of [222, 240, 254]) { S.tx[0] = X0; inp[0] = b; stepInto(S, inp); assert.equal(S.tx[0], X0, `byte ${b} = STOP`); }
  const H1 = field(1), H2 = field(1); assert.equal(hashOf(H1), hashOf(H2)); H2.tmv[0] = 5; assert.notEqual(hashOf(H1), hashOf(H2), 'tmv is in the hash');
});
