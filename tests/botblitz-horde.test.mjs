// BOT BLITZ — P4G: THE HORDE (docs/botblitz.md "THE HORDE") + the two small rules: where it stands, the sum at three armies, whose row it is, the last bot, a RAMPAGE before / during / late / never, a run played again — the
// picture + the button: tests/botblitz-button.test.mjs. Stepped for real, on the lab's own course (bb-only-horde) or on real seeds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, steer, press, canPress, replay, isOver, hashOf, aimOf, hordeAim, hordeOn, reachAt, speedAt, isFull } from '../js/games/botblitz/engine.js';
import { rowY, rowLeft, sumOf, freedBy, WAIT, COMING, TOLD, PAST } from '../js/games/botblitz/horde.js';
import { HD, RG, RANGE, FP, HORDE, SHIELD, ROCKETS, ARC, BRUTE, UFO, ROCK, STEEL, ROGUES, BLOB, SPECIALS } from '../js/games/botblitz/tuning.js';
import { planAt, rowAt, lineOf, firstOf, lenOf, placeOf, handAt, HORDE_K, HORDE_N, BOSS_K, ONLY, MORE } from '../js/games/botblitz/course.js';
import { fighting, GONE, CORE } from '../js/games/botblitz/fight.js';
import { autopilot, createHuman, createPress, BEN } from '../js/games/botblitz/bot.js';

/** up to the moment both numbers stand, with `count` bots and nothing else on the road; `at(run)` may change the run once, just before they are made */
function told({ count = 200, many = 1, thick = 1, at = null, seed = `${ONLY}horde` } = {}) {
  const run = createRun({ seed, count, gun: 1 }); let g = 0; while (!(run.hd && run.hd.ph === COMING) && g++ < 6000) { run.count = count; steer(run, 0); step(run); }
  assert.equal(run.hd.ph, COMING); run.hd.m = many; run.hd.s = thick; while (run.hd.ph === COMING && g++ < 6000) { run.count = count; if (at) at(run); steer(run, run.cx); step(run); }
  assert.equal(run.hd.ph, TOLD); return run;
}
/** … and through it: `x(run)` = where he steers */
const through = (run, x, each = null) => { const all = []; let g = 0; while (run.hd.ph < PAST && !isOver(run) && g++ < 2000) { steer(run, typeof x === 'number' ? x : x(run)); if (each) each(run); const ev = []; step(run, ev); all.push(...ev.map(e => ({ ...e, t: run.t }))); } return all; };
const rows = ev => ev.filter(e => e.k === 'row'), rage = run => { run.rg = RG.need; assert.ok(press(run)); };

test('ONCE A RUN, always in the 4th sector: a pair right before it + right after it, nothing else on the road while it is there; whatever comes after it is as hard as before; THE BOSS a few beats later', () => {
  assert.equal(lenOf(HORDE_K), 13 + HORDE_N + MORE[HORDE_K]); const orders = new Set(), opens = new Set();
  for (let s = 0; s < 400; s++) {
    const seed = `h${s}`, a = firstOf(HORDE_K), at = []; opens.add(handAt(seed, 2, 'O').flat()[0]); for (let i = 0; i < (s < 40 ? 200 : firstOf(HORDE_K + 1)); i++) if (rowAt(seed, i).horde) at.push(i);
    assert.equal(at.length, 1, seed); const i = at[0]; assert.ok(i > a && i + HD.beats < a + lenOf(HORDE_K)); orders.add(i - a);
    assert.ok(planAt(seed, i - 1).l, 'a pair before it'); const after = planAt(seed, i + HD.beats); assert.ok(after.l || after.plan === 'T' || after.plan === 'm', `${seed}: ${after.plan}`);
    for (let j = i; j < i + HD.beats; j++) { const b = planAt(seed, j); assert.ok(!b.l && !b.r && !b.things.length && !b.av && !b.his && !b.stop, `${seed} beat ${j}`); assert.equal(b.plan, j === i ? 'C' : 'c'); }
  }
  assert.ok(orders.size >= 4, 'not always the same beat'); assert.deepEqual([...opens].sort(), ['A', 'H', 'U', 'g'], 'every opener of a run is still possible');
  const more = k => MORE.slice(0, k).reduce((a, b) => a + b, 0); assert.equal(placeOf(firstOf(HORDE_K)), firstOf(HORDE_K) - more(HORDE_K)); assert.equal(placeOf(firstOf(HORDE_K + 1)), firstOf(HORDE_K + 1) - HORDE_N - more(HORDE_K + 1));   // (P4J: nor for the beats a barrier needs)
  for (let i = 1; i < 90; i++) assert.ok(placeOf(i) >= placeOf(i - 1) && placeOf(i) - placeOf(i - 1) <= 1);
});
test('ON THE CLOCK: the word about 3 s ahead, both numbers readable 2.5 s before the first row, eight rows 0.67 s apart, on an empty road (real runs)', () => {
  for (let s = 0; s < 12; s++) {
    const run = createRun({ seed: `clock${s}` }), t = {}, R = []; while (!isOver(run) && !(run.hd && run.hd.ph === PAST) && run.t < 9000) { const ev = []; steer(run, autopilot(run)); step(run, ev); for (const e of ev) if (e.k === 'row') R.push(run.t); else if (e.k === 'horde' || e.k === 'told') { t[e.k] = run.t; }
      if (run.hd && run.hd.ph === TOLD) for (const T of run.things) assert.ok(T.st >= 9 || T.y - run.y < 3000 || T.y > rowY(run.hd, HD.rows - 1), `clock${s}: ${T.k} on the road with it`); }
    assert.equal(R.length, HD.rows, `clock${s}`); assert.ok(R[0] / 60 > 97 && R[0] / 60 < 145, `${R[0] / 60} s`); assert.ok((R[0] - t.horde) / 60 >= 3 && (R[0] - t.horde) / 60 < 4.2); assert.ok((R[0] - t.told) / 60 >= 2.5, `${(R[0] - t.told) / 60} s to read`); R.slice(1).forEach((v, j) => assert.ok(Math.abs(v - R[j] - HD.step) <= 1));
  }
});
test('THE SUM IS TRUE at 60, 200 and 500 (and far below + above): without RAMPAGE the half with the smaller number minus its captured bots leaves him with more; with RAMPAGE always the thick one', () => {
  for (const count of [6, 20, 60, 200, 500, 1200]) for (const many of [0, 1]) for (const thick of [-1, 1]) {
    const end = (side, r) => { const run = told({ count, many, thick }), H = run.hd; through(run, side * 1500, q => { if (r && hordeAim(q) && !q.rams) rage(q); }); return [run.count, H]; }, [a, H] = end(-thick, 0), [b] = end(thick, 0), [ra] = end(-thick, 1), [rb] = end(thick, 1);
    const thin = Math.min(H.a0, H.b0), big = Math.max(H.a0, H.b0); assert.equal(thick > 0 ? H.b0 : H.a0, big); assert.equal(H.c, Math.min(Math.floor((big - thin) * HD.held[many] / 100), Math.max(1, Math.floor(count * HD.most / 100)))); assert.equal(big - H.c < thin, b > a, `${count}: ${thin} | ${big} + ${H.c} → ${a} | ${b}`); if (count <= 500) assert.ok(rb > ra, `${count}, RAMPAGE: ${ra} | ${rb}`); if (count >= 20) assert.ok(rb <= 1.4 * count, `${count}, RAMPAGE on the thick half: ${rb}`);
    if (count >= 60) assert.ok(Math.abs(a - b) >= 0.11 * count - 1 && Math.abs(a - b) <= 0.15 * count + 1, `${count}, a wrong half hurts (P4H; 6 to 7 % before): ${a} | ${b}`);
    if (count >= 60) assert.ok(Math.abs(a - count * 0.75) <= count * 0.04, `the thin half: ${a} of ${count}`);
  }
  for (const [n, s, thin, thick, few, many] of [[60, 74, 89, 104, 7, 22], [200, 99, 149, 199, 25, 75], [500, 99, 224, 349, 62, 187]]) { assert.deepEqual(sumOf(n, s, 0), { thin, thick, held: few }); assert.equal(sumOf(n, s, 1).held, many); }
});
test('ITS NUMBERS ARE HIS REAL ARMY\'s, and true with whatever special still runs as they are made', () => {
  for (const sp of [0, ROCKETS, ARC]) { const run = told({ count: 200, at: r => { if (r.y >= r.hd.y - 200 && !r.sp && sp) { r.sp = sp; r.spT = 300; } } }), H = run.hd, thick = H.s; assert.equal(H.n, 200); const a = replayable(run, -thick), b = replayable(run, thick); assert.equal(b > a, Math.max(H.a0, H.b0) - H.c < Math.min(H.a0, H.b0), `special ${sp}: ${a} | ${b}`); }
  function replayable(run, side) { const q = structuredClone(run); through(q, side * 1500); return q.count; }
});
test('A ROW COUNTS BY THE CENTRE at the moment it arrives, as a pair does: left, right, the exact middle = the left one; the other half costs nothing, also when the army is wider than its half', () => {
  for (const [x, right] of [[-1500, 0], [1500, 1], [0, 0], [1, 1]]) { const ev = rows(through(told(), r => (r.cx = x, x))); assert.equal(ev.length, HD.rows); for (const e of ev) assert.equal(e.right, right, `at ${x}`); }
  // (a change of side between two rows: four on one, four on the other; an eighth of the captured bots for each row of the thick half: nobody gets them all by a jump at the end)
  const run = told({ thick: 1 }), all = rows(through(run, r => (r.hd.r < 4 ? -1500 : 1500))); assert.deepEqual(all.map(e => e.right), [0, 0, 0, 0, 1, 1, 1, 1]); assert.equal(run.hd.f, run.hd.c - Math.floor(run.hd.c / 2)); assert.deepEqual(all.map(e => e.free > 0), [false, false, false, false, true, true, true, true]);
  const late = told({ thick: 1 }); through(late, r => (r.hd.r < 7 ? -1500 : 1500)); assert.ok(late.hd.f <= Math.ceil(late.hd.c / 8), `${late.hd.f} of ${late.hd.c}`); assert.equal(Array.from({ length: 8 }, (_, j) => freedBy(late.hd, j)).reduce((a, b) => a + b), late.hd.c);
  const wide = told({ count: 1500, thick: 1 }), E = rows(through(wide, -1200)); assert.ok(reachAt(wide) < 4500); for (const e of E) { assert.ok(e.n <= e.met, 'only what stood in his own half'); assert.equal(e.right, 0); }
});
test('IT NEVER TAKES THE LAST BOT, never touches the leader, ends no run; under a SHIELD it takes nobody', () => {
  for (const count of [1, 2, 5]) { const run = told({ count, thick: 1, at: r => { r.fa = 0; } }), cr = run.cr; run.hd.a = run.hd.a0 = 400; run.hd.b = run.hd.b0 = 500; run.hd.c = 0; const ev = through(run, 1500); assert.ok(run.count >= 1); assert.equal(isOver(run), false); assert.equal(run.cr, cr); assert.equal(ev.filter(e => e.k === 'direct' || e.k === 'crack').length, 0); for (const e of rows(ev)) assert.ok(e.to >= 1); }
  const safe = told({ count: 50 }); safe.sp = SHIELD; safe.spT = 9999; safe.hd.a = safe.hd.a0 = 900; const n = safe.count; through(safe, -1500); assert.ok(safe.count >= n);
});
test('RAMPAGE before it, in it, late, never: known to the fire, the aim, the button; six times the hits; it may be pressed as long as one row is there; nothing is given', () => {
  const none = told(); assert.equal(isFull(none), false); through(none, 1500, r => assert.equal(canPress(r), false)); assert.equal(none.rams, 0);
  const run = told(); run.rg = RG.need; let seen = 0, last = 0; const probe = structuredClone(run); through(probe, 1500, r => { assert.equal(canPress(r), true); if (hordeAim(r, true)) { const T = aimOf(r); assert.equal(T.k, HORDE); assert.ok(T.y - r.y <= RANGE); seen++; last = r.hd.r; } }); assert.ok(seen > 200 && last === HD.rows - 1, `${seen} ticks, to row ${last}`);
  const end = when => { const r = told({ thick: 1 }); if (when < 0) rage(r); through(r, 1500, q => { if (when >= 0 && q.hd.r >= when && hordeAim(q) && !q.rams) rage(q); }); return r.count; }, never = end(99), before = end(-1), first = end(0), late = end(4); assert.ok(first > late && late > never, `${[before, first, late, never]}`); assert.ok(before > never);
  const a = told(), t0 = a.hd.a + a.hd.b; rage(a); let l = 0, r = 0; const A = a.hd.a, B = a.hd.b; for (let i = 0; i < 90; i++) { steer(a, 1500); step(a); } l = A - a.hd.a; r = B - a.hd.b; assert.ok(l > 0 && r > 0 && t0 > a.hd.a + a.hd.b, 'the fire sweeps over both halves');
});
test('its rows fall from the front; a half never grows; a press, a pick, a pair inside it change nothing of the streak', () => {
  const run = told({ count: 300 }), rg = run.rg; let was = [run.hd.a, run.hd.b]; through(run, -1500, r => { const H = r.hd; assert.ok(H.a <= was[0] && H.b <= was[1]); was = [H.a, H.b]; for (const right of [0, 1]) { let sum = 0, empty = true; for (let j = H.r; j < HD.rows; j++) { const n = rowLeft(H, right, j); assert.ok(n >= 0); if (empty && n) empty = false; sum += n; } assert.equal(sum, right ? H.b : H.a); } }); assert.equal(run.rg, rg, 'neither a right nor a wrong pick');
});
test('A REFRESH IN THE MIDDLE OF IT + the server\'s replay: the same run, number for number; the horde is in the hash', () => {
  let mid = 0; for (const seed of ['again1', 'again2', 'again3']) {
    const run = createRun({ seed }), h = createHuman(BEN), thumb = createPress('horde'); let cut = 0; while (!isOver(run) && !(run.hd && run.hd.ph === PAST && run.t > cut + 900)) { steer(run, h(run)); if (thumb(run)) press(run); step(run); if (!cut && run.hd && run.hd.r === 3) { cut = run.t; const half = replay({ seed, log: run.log, presses: run.presses, until: run.t }); assert.equal(hashOf(half), hashOf(run)); half.hd.a++; assert.notEqual(hashOf(half), hashOf(run)); mid++; } }
    assert.equal(hashOf(replay({ seed, log: run.log, presses: run.presses, until: run.t })), hashOf(run));
  } assert.equal(mid, 3);
});
test('TWO SMALL RULES: while THE BOSS is there no pick counts for the next RAMPAGE, right or wrong; behind him it does; the button stops at the 60th press, as the judge does', () => {
  const run = createRun({ seed: 'b1', count: 60, gun: 1 }), A = firstOf(BOSS_K); run.y = run.y0 = lineOf(A - 1) + 4920; run.next = A; run.rows = []; run.things = []; run.gate = 40; run.stops = 8; run.zone = 6; let g = 0, in1 = 0, open = 0; while (!run.boss && g++ < 9000) { steer(run, autopilot(run)); step(run); } assert.ok(run.boss); run.rg = 3; run.rn = 0;
  while (run.boss.ph !== GONE && !isOver(run) && g++ < 20000) { run.count = Math.max(run.count, 60); run.cr = 0; const ev = []; steer(run, autopilot(run)); step(run, ev); if (run.boss.ph !== GONE) { assert.equal(run.rg, 3); in1 += ev.filter(e => e.k === 'gate').length; } if (run.boss.ph === CORE) open++; }
  assert.ok(in1 >= 3 && open > 0, `${in1} pairs in the fight`); let moved = 0; for (let i = 0; i < 6000 && !isOver(run) && !moved; i++) { run.count = Math.max(run.count, 200); run.cr = 0; steer(run, autopilot(run)); step(run); moved = run.rg !== 3; } assert.ok(moved, 'behind him it counts again');
  const r = createRun({ seed: 'sixty' }); for (let i = 0; i < RG.most; i++) { r.rg = RG.need; r.rt = 0; assert.equal(press(r), true, `${i}`); } r.rg = RG.need; r.rt = 0; assert.equal(canPress(r), false); assert.equal(press(r), false); assert.equal(r.presses.length, RG.most);
});
test('THE FIRST PINK GROUP of a run dies when he faces it (SHOOT PINK! is true), for a small army + a big one', () => {
  let met = 0; for (let s = 0; s < 40; s++) { const run = createRun({ seed: `pink${s}` }); let T = null; while (!isOver(run) && run.t < 9000) { steer(run, T && T.st < 9 && T.hp > 0 ? T.x : autopilot(run)); const ev = []; step(run, ev); if (!T && run.pk) T = run.things.find(q => q.id === run.pk); if (T && (T.st >= 9 || !run.things.includes(T))) break; if (T && T.y - run.y < 0) break; } if (!T) continue; met++; assert.ok(T.hp <= 0, `pink${s}: ${T.hp} of ${T.n0 || T.m} left`); } assert.ok(met > 25, `${met}`);
});
