// LIGHTS OUT P1 — THE PURE ENGINE (js/games/lightsout/engine.js · tuning.js · rng.js — docs/lightsout.md "THE ENGINE"): the rules are
// PURE + INTEGERS ONLY + CROSS-ENGINE SAFE, the spike's rules do what the plan says, the hash sees every change, a tick makes no garbage.
// (The 2,000-seed sweep: tests/lightsout-seeds-*.test.mjs · Node vs Chromium: tests/integration/lightsout-cross.mjs.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState, resetState, stepInto, hashOf, DX, DY, DIRS, STOP, STOP_BYTE, packInput, lockHalves, LOCK_RELEASE, UP, DOWNED, OUT, CAUSE_DOWN, CAUSE_CAP, causeName } from '../js/games/lightsout/engine.js';
import { FP, ARENA, BOXES, BEAMS, STARTS, TROOPER, ALIEN, SHOT, WAVE, CEILING_TICKS, TICK_HZ, TICK_MS, HASH_EVERY, NET, MAX_TROOPERS } from '../js/games/lightsout/tuning.js';
import { seedRng, nextRng } from '../js/games/lightsout/rng.js';
import { botInput, botMemory } from '../js/games/lightsout/bot.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const LO = 'js/games/lightsout/';
const PURE = ['engine.js', 'tuning.js', 'rng.js', 'lockstep.js', 'replay.js', 'bot.js'];
const run = (S, n, byte = STOP_BYTE) => { const inp = new Uint8Array(4).fill(byte); for (let i = 0; i < n && !S.over; i++) stepInto(S, inp); return S; };
const fresh = (seed = 1, n = 1) => resetState(createState(), seed, n);
/** a world with nothing coming (the first wave pushed far away) — for the rules that need quiet */
const quiet = (n = 1) => { const S = fresh(1, n); S.cd = 1e9; return S; };
const spawn = (S, a, x, y, hp = 20) => { S.aon[a] = 1; S.ax[a] = x * FP; S.ay[a] = y * FP; S.ahp[a] = hp; S.asr[a] = ++S.serial; S.acd[a] = 0; S.asp[a] = 0; S.avx[a] = 0; S.avy[a] = 0; S.alive++; };

test('PURE: the rules import only their own files — no view, no DOM, no database, no clock, no dice but the seed\'s', () => {
  const allow = { 'engine.js': ['./tuning.js', './rng.js'], 'tuning.js': [], 'rng.js': [], 'lockstep.js': ['./engine.js', './tuning.js'], 'replay.js': ['./lockstep.js', './engine.js', './tuning.js'], 'bot.js': ['./tuning.js', './engine.js'] };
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
  for (const [k, v] of Object.entries({ FP, ARENA, BOXES, BEAMS, STARTS, TROOPER, ALIEN, SHOT, WAVE, CEILING_TICKS, TICK_HZ, TICK_MS, HASH_EVERY, NET, MAX_TROOPERS })) walk(v, k);
  assert.deepEqual([TICK_HZ, TICK_MS, CEILING_TICKS, HASH_EVERY, NET.delay, NET.chunk, DIRS, STOP], [20, 50, 36000, 10, 1, 2, 16, 16], '20 ticks a second · THE CEILING 30:00 · a hash every 10 ticks · delay 1 (P2, with rollback — P1 ran on 4) · a chunk = 2 ticks');
  assert.equal(DX.length, 16); assert.equal(DY.length, 16);
  for (let d = 0; d < 16; d++) {
    assert.ok(Number.isInteger(DX[d]) && Number.isInteger(DY[d]));
    assert.equal(DX[(d + 8) % 16] + DX[d], 0, 'the opposite direction is the exact mirror'); assert.equal(DY[(d + 8) % 16] + DY[d], 0);
    assert.equal(DX[(d + 4) % 16] + DY[d], 0, 'a quarter turn swaps the axes'); assert.equal(DY[(d + 4) % 16], DX[d]);
    const len = Math.sqrt(DX[d] ** 2 + DY[d] ** 2); assert.ok(Math.abs(len - 1024) < 1.5, `direction ${d} is a unit step (× 1024): ${len}`);
  }
  assert.ok(ARENA.w * FP < 2 ** 31 && ARENA.h * FP < 2 ** 31 && (ARENA.w * FP) ** 2 + (ARENA.h * FP) ** 2 < 2 ** 53, 'positions fit an Int32; a squared distance is an exact double');
});

test('THE ARENA: the starts + the beam points (with their jitter) are clear of every box and the edge', () => {
  const clear = (x, y, r) => x - r >= 0 && x + r <= ARENA.w && y - r >= 0 && y + r <= ARENA.h && BOXES.every(([bx, by, bw, bh]) => x + r <= bx || x - r >= bx + bw || y + r <= by || y - r >= by + bh);
  for (const [x, y] of STARTS) assert.ok(clear(x, y, TROOPER.r), `a start at ${x}, ${y}`);
  for (const [x, y] of BEAMS) for (const jx of [-12, 12]) for (const jy of [-12, 12]) assert.ok(clear(x + jx, y + jy, ALIEN.r), `a beam at ${x}, ${y} (${jx}, ${jy})`);
  assert.equal(BEAMS.length, 3); assert.equal(STARTS.length, MAX_TROOPERS);
});

test('THE DICE: xorshift32 — 32-bit whole numbers, never 0, the same stream for the same seed', () => {
  let x = seedRng(0); assert.ok(x > 0);
  const seen = new Set();
  for (let i = 0; i < 5000; i++) { x = nextRng(x); assert.ok(Number.isInteger(x) && x > 0 && x <= 0xffffffff); seen.add(x); }
  assert.equal(seen.size, 5000);
  assert.equal(nextRng(seedRng(42)), nextRng(seedRng(42))); assert.notEqual(seedRng(42), seedRng(43));
});

test('THE INPUT = ONE BYTE: a move (16 directions or stop) × a lock-on half; a lock-on is two ticks wide', () => {
  assert.equal(STOP_BYTE, 240); assert.equal(packInput(0), 0); assert.equal(packInput(15, 14), 239); assert.equal(packInput(STOP, 14), 254); assert.equal(packInput(99), STOP_BYTE); assert.equal(packInput(-1), STOP_BYTE);
  assert.deepEqual(lockHalves(0), [1, 1]); assert.deepEqual(lockHalves(63), [5, 8]); assert.deepEqual(lockHalves(LOCK_RELEASE), [14, 14]);
  assert.ok(ALIEN.max <= LOCK_RELEASE, 'every alien slot has an id; the last id = let go');
  // a far alien locked: the trooper fires at IT, not at the nearer one
  const S = quiet(1), inp = new Uint8Array(4).fill(STOP_BYTE);
  spawn(S, 5, 70, 340, 1000); spawn(S, 9, 150, 180, 1000);   // (5 is the nearer one, off to the side; 9 the far one, straight up)
  const [a, b] = lockHalves(9);
  inp[0] = packInput(STOP, a); stepInto(S, inp); assert.equal(S.tls[0], -1, 'half a lock-on is nothing yet');
  inp[0] = packInput(STOP, b); stepInto(S, inp); assert.equal(S.tls[0], 9, 'the second half, the very next tick → locked'); assert.equal(S.tlq[0], S.asr[9]);
  inp[0] = STOP_BYTE; run(S, SHOT.ttl + 1);   // (a shot already in the air when the lock landed flies out)
  const hp5 = S.ahp[5]; run(S, 40);
  assert.ok(S.ahp[9] < 1000 && S.ahp[5] === hp5, 'the lock-on overrides the nearest');
  const [c, d] = lockHalves(LOCK_RELEASE);
  inp[0] = packInput(STOP, c); stepInto(S, inp); inp[0] = packInput(STOP, d); stepInto(S, inp); assert.equal(S.tls[0], -1, 'the release id → back to auto-aim');
  inp[0] = STOP_BYTE; run(S, 40); assert.ok(S.ahp[5] < hp5, '… the nearest again');
  // a half with no second half right behind it is dropped; an empty slot can not be locked; 255 = stop
  inp[0] = packInput(STOP, a); stepInto(S, inp); inp[0] = STOP_BYTE; stepInto(S, inp); inp[0] = packInput(STOP, b); stepInto(S, inp); assert.equal(S.tls[0], -1);
  inp[0] = STOP_BYTE; stepInto(S, inp);
  const [e, f] = lockHalves(30); inp[0] = packInput(STOP, e); stepInto(S, inp); inp[0] = packInput(STOP, f); stepInto(S, inp); assert.equal(S.tls[0], -1, 'no alien in that slot');
  const x = S.tx[0]; inp[0] = 255; stepInto(S, inp); assert.equal(S.tx[0], x);
});

test('THE SPIKE RULES: a trooper moves at its speed, stops at the edge, slides along a box', () => {
  const S = quiet(1), inp = new Uint8Array(4).fill(STOP_BYTE), per = Math.floor(TROOPER.speed * FP / TICK_HZ);
  const x0 = S.tx[0], y0 = S.ty[0];
  inp[0] = packInput(0); stepInto(S, inp); assert.equal(S.tx[0] - x0, per, 'one tick east = speed / 20, in sub-units'); assert.equal(S.ty[0], y0);
  for (let i = 0; i < 400; i++) stepInto(S, inp);
  assert.equal(S.tx[0], (ARENA.w - TROOPER.r) * FP, 'the railing stops it');
  // into a box from the left, heading down-right: x is held at the box, y keeps going (it slides)
  S.tx[0] = 40 * FP; S.ty[0] = 265 * FP; inp[0] = packInput(1);
  for (let i = 0; i < 12; i++) stepInto(S, inp);
  assert.equal(S.tx[0], (BOXES[0][0] - TROOPER.r) * FP, 'held at the box\'s edge'); assert.ok(S.ty[0] > 265 * FP + 10 * FP, '… and still moving along it');
  for (let i = 0; i < 400; i++) { inp[0] = packInput((i * 7) % 16); stepInto(S, inp); const x = S.tx[0] / FP, y = S.ty[0] / FP; assert.ok(BOXES.every(([bx, by, bw, bh]) => x + TROOPER.r <= bx || x - TROOPER.r >= bx + bw || y + TROOPER.r <= by || y - TROOPER.r >= by + bh), 'never inside a box'); }
});

test('THE SPIKE RULES: auto-aim + auto-fire kill an alien in range; out of range nothing fires', () => {
  const S = quiet(1);
  spawn(S, 0, 150, 340 - TROOPER.range - 30, 20);
  run(S, 30); assert.equal(S.ahp[0], 20, 'out of range: no shot'); assert.equal(S.son.reduce((a, b) => a + b, 0), 0);
  S.ay[0] = (340 - 100) * FP; run(S, 30);
  assert.deepEqual([S.aon[0], S.alive, S.kills, S.tkl[0]], [0, 0, 1, 1], 'two hits of 10 kill a 20-health alien; the kill is the shooter\'s');
});

test('THE SPIKE RULES: a touch hurts; at 0 → DOWNED; 15 s alone → out; a teammate beside you 3 s → back at half health', () => {
  const S = quiet(2);
  S.thp[0] = ALIEN.touch; spawn(S, 0, 150, 340, 100000);
  run(S, 1); assert.equal(S.tst[0], DOWNED, 'the last health gone → downed'); assert.equal(S.over, 0, 'one still stands: the run goes on');
  S.aon[0] = 0; S.alive = 0; S.tx[1] = 300 * FP; S.ty[1] = 600 * FP;   // (the teammate far away)
  run(S, TROOPER.bleed - 2); assert.equal(S.tst[0], DOWNED); run(S, 2); assert.equal(S.tst[0], OUT, '15 s of bleed-out → out');
  // again, with the teammate beside: the bleed-out waits, 60 ticks → up at half health, untouchable for 2 s
  const R = quiet(2); R.tst[0] = DOWNED; R.thp[0] = 0; R.tx[1] = R.tx[0] + 20 * FP; R.ty[1] = R.ty[0];
  run(R, TROOPER.revive - 1); assert.deepEqual([R.tst[0], R.trv[0], R.tbl[0]], [DOWNED, TROOPER.revive - 1, 0], 'counting up; the bleed-out waits');
  run(R, 1); assert.deepEqual([R.tst[0], R.thp[0], R.tin[0]], [UP, TROOPER.reviveHp, TROOPER.inv], 'back at half health');
  // the helper steps away mid-revive: the count starts over
  const Q = quiet(2); Q.tst[0] = DOWNED; Q.tx[1] = Q.tx[0] + 20 * FP; Q.ty[1] = Q.ty[0]; run(Q, 30); Q.tx[1] = 330 * FP; run(Q, 1); assert.equal(Q.trv[0], 0);
  // everyone down = the run is over (a downed player is not standing)
  const E = quiet(2); E.thp[0] = 1; E.thp[1] = 1; spawn(E, 0, 150, 340, 1e5); spawn(E, 1, 210, 340, 1e5); run(E, 3);
  assert.deepEqual([E.over, E.cause, causeName(E.cause)], [1, CAUSE_DOWN, 'down']);
  const t = E.tick, h = hashOf(E); run(E, 10); assert.deepEqual([E.tick, hashOf(E)], [t, h], 'a run that is over does not move');
});

test('THE SPIKE RULES: SOLO has one SECOND WIND — the first fall is a save at half health, the second ends the run', () => {
  const S = quiet(1);
  assert.equal(S.tsw[0], 1); assert.equal(fresh(1, 2).tsw[0], 0, 'co-op has none');
  S.thp[0] = 1; spawn(S, 0, 150, 340, 1e5); run(S, 1);
  assert.deepEqual([S.tst[0], S.thp[0], S.tsw[0], S.tin[0], S.over], [UP, TROOPER.reviveHp, 0, TROOPER.inv, 0]);
  run(S, TROOPER.inv + ALIEN.hitCd * Math.ceil(TROOPER.reviveHp / ALIEN.touch) + 5);
  assert.deepEqual([S.over, S.cause], [1, CAUSE_DOWN]);
});

test('THE SPIKE RULES: waves grow from the seed\'s dice at the 3 beam points, a breather between; THE CEILING ends a run', () => {
  const S = fresh(7, 4);
  S.tin.fill(1e9);   // (nobody can be touched: the waves are watched to the end)
  const seen = new Set(), sizes = {};
  let last = 0;
  for (let i = 0; i < 6000 && S.wave < 4; i++) {
    run(S, 1);
    for (let a = 0; a < ALIEN.max; a++) if (S.aon[a] && S.asr[a] > last) { last = S.asr[a]; sizes[S.wave] = (sizes[S.wave] || 0) + 1; seen.add(BEAMS.findIndex(([x, y]) => Math.abs(S.ax[a] / FP - x) <= 12 && Math.abs(S.ay[a] / FP - y) <= 12)); }
  }
  assert.deepEqual([sizes[1], sizes[2], sizes[3]], [WAVE.base, WAVE.base + WAVE.grow, WAVE.base + 2 * WAVE.grow], 'wave n beams down base + grow × (n − 1) aliens');
  assert.deepEqual([...seen].sort(), [0, 1, 2], 'all three beam points, nothing anywhere else');
  const C = quiet(1); C.tick = CEILING_TICKS - 2; run(C, 1); assert.equal(C.over, 0); run(C, 1);
  assert.deepEqual([C.over, C.cause, causeName(C.cause), C.tick], [1, CAUSE_CAP, 'cap', CEILING_TICKS], 'THE CEILING: 30:00 — the run ends as it stands');
});

test('THE HASH: a uint32 over everything the rules read — equal worlds agree, any change shows', () => {
  const A = fresh(5, 3), B = fresh(5, 3), mem = [0, 1, 2].map(botMemory), inp = new Uint8Array(4);
  for (let i = 0; i < 600; i++) { for (let k = 0; k < 3; k++) inp[k] = botInput(A, k, mem[k], 2); stepInto(A, inp); stepInto(B, inp); }
  const h = hashOf(A);
  assert.ok(Number.isInteger(h) && h >= 0 && h <= 0xffffffff); assert.equal(hashOf(B), h);
  assert.notEqual(hashOf(fresh(6, 3)), hashOf(fresh(5, 3)), 'another seed'); assert.notEqual(hashOf(fresh(5, 2)), hashOf(fresh(5, 3)), 'another seat count');
  const fields = ['tick', 'rng', 'wave', 'phase', 'left', 'cd', 'alive', 'kills', 'serial', 'acur', 'scur'];
  for (const f of fields) { B[f]++; assert.notEqual(hashOf(B), h, `S.${f}`); B[f]--; }
  for (const f of ['tx', 'ty', 'thp', 'tst', 'tbl', 'trv', 'tcd', 'tls', 'tlq', 'tpd', 'tin', 'tsw', 'tdir', 'tkl']) { B[f][1]++; assert.notEqual(hashOf(B), h, `trooper ${f}`); B[f][1]--; }
  const a = B.aon.indexOf(1); assert.ok(a >= 0, 'the fixture: an alien is alive');
  for (const f of ['ax', 'ay', 'ahp', 'asr', 'acd', 'asp', 'avx', 'avy']) { B[f][a]++; assert.notEqual(hashOf(B), h, `alien ${f}`); B[f][a]--; }
  const s = B.son.indexOf(1); assert.ok(s >= 0, 'the fixture: a shot is flying');
  for (const f of ['sx', 'sy', 'svx', 'svy', 'stl', 'sow']) { B[f][s]++; assert.notEqual(hashOf(B), h, `shot ${f}`); B[f][s]--; }
  assert.equal(hashOf(B), h);
  // (every array the state holds is in the hash — a new one must be added to both)
  const src = code(`${LO}engine.js`), hashSrc = src.slice(src.indexOf('export function hashOf'));
  for (const k of Object.keys(createState())) assert.ok(new RegExp(`S\\.${k}\\b`).test(hashSrc), `S.${k} is hashed`);
});

test('ZERO GARBAGE IN A TICK: the world is typed arrays made once; stepInto + hashOf allocate nothing', () => {
  const S = createState();
  for (const [k, v] of Object.entries(S)) assert.ok(typeof v === 'number' || ArrayBuffer.isView(v), `S.${k} is a number or a typed array`);
  const src = code(`${LO}engine.js`);
  const body = name => { const i = src.indexOf(`function ${name}(`), j = src.indexOf('\n}\n', i); assert.ok(i >= 0 && j > i, name); return src.slice(i, j); };
  for (const fn of ['stepInto', 'hashOf', 'moveBody', 'walk', 'moveTrooper', 'hurt', 'isqrt']) assert.doesNotMatch(body(fn), /\bnew \w|=>|\[\s*\]|\{\s*\}|\.\.\.|\.(map|filter|slice|concat|push|forEach|keys|entries)\(|`/, `${fn}: no object, array, closure or string is made`);
  // … and it holds at run time: 4,000 ticks of a full 4-player world leave every array the SAME object
  const R = fresh(3, 4), before = Object.entries(R).filter(([, v]) => ArrayBuffer.isView(v)), mem = [0, 1, 2, 3].map(botMemory), inp = new Uint8Array(4);
  for (let i = 0; i < 4000 && !R.over; i++) { for (let k = 0; k < 4; k++) inp[k] = botInput(R, k, mem[k], 2); assert.equal(stepInto(R, inp), R); }
  for (const [k, v] of before) assert.equal(R[k], v, `S.${k} is still the array it was`);
});
