// BOT BLITZ — P4H: THE GOLD GUN'S ENTRANCE + the slow motion of its first times (docs/botblitz.md "THE ENTRANCE"): entrance.js on a clock of its own — free, blocked, blocked until it was pressed; three times at most, until
// his first press; a refresh, a locked phone; a finger on the big gun; and THE GOLD itself. The real page with real touches: tests/integration/botblitz-press.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createEntrance, GUN_KEY, TIMES, HANG, FIRST, LEAST, FLY, EASE, SLOW, WAIT, HEAR_MS, LATE, POP, LEAP } from '../js/games/botblitz/entrance.js';
import { GOLD, lightOf } from '../js/games/botblitz/goldgun.js';
import { createRun, step, steer, press, canPress, hashOf, replay, nextRow, isLit } from '../js/games/botblitz/engine.js';
import { autopilot } from '../js/games/botblitz/bot.js';
import { RG } from '../js/games/botblitz/tuning.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), box = (K = {}) => ({ K, getItem: k => K[k] ?? null, setItem(k, v) { K[k] = v; } }), F = 1 / 60, near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
/** until it is over: { s: seconds on the page, game: seconds the game got, slow: seconds at the slow speed } */
const through = E => { let s = 0, game = 0, slow = 0; while (E.on() && s < 9) { const k = E.slow(); game += k * F; if (k === SLOW) slow += F; E.step(F); s += F; } return { s, game, slow }; };
const pressed = () => box({ [GUN_KEY]: '{"n":1,"p":1}' });

test('THE MIDDLE IS FREE: it comes at once, once a fill, hangs 0.35 s, flies 0.3 s, and the game keeps its speed', () => {
  const E = createEntrance({ store: pressed() }); assert.equal(E.wants(), false); assert.equal(E.tick(true, true), false, 'nothing is full'); E.fill(); assert.equal(E.wants(), true); assert.equal(E.first(), false);
  assert.equal(E.tick(true, false), true, 'nothing has to be in reach'); assert.equal(E.on(), true); assert.equal(E.slowed(), false); const r = through(E); near(r.s, HANG + FLY, 0.02); near(r.game, r.s); for (let i = 0; i < 900; i++) assert.equal(E.tick(true, true), false, 'never twice'); E.off(); E.fill(); assert.equal(E.tick(true, false), true, 'the next fill');
});
test('BLOCKED: it waits as long as it takes, then leaps out of its plate; pressed before it could = no entrance; something comes while it hangs = it leaves at once', () => {
  const E = createEntrance({ store: pressed() }); E.fill(); for (let i = 0; i < 2000; i++) assert.equal(E.tick(false, true), false); assert.equal(E.wants(), true); assert.equal(E.tick(true, false), true); assert.ok(E.pose().v < 0.01 && E.pose().u < 0.01, 'it starts on the plate'); for (let i = 0; i < 13; i++) E.step(F); near(E.pose().u, 1); near(E.pose().v, 1); through(E); near(E.pose().v, 0, 0.02);
  E.fill(); for (let i = 0; i < 100; i++) E.tick(false, false); E.press(); assert.equal(E.wants(), false); assert.equal(E.tick(true, true), false);
  E.fill(); E.tick(true, false); near(E.pose().v, 1, 1e-9); for (let i = 0; i < 10; i++) E.step(F); assert.equal(E.hanging(), true); E.cut(); assert.equal(E.hanging(), false); near(through(E).s, FLY, 0.02);
});
test('THE FIRST TIME: free AND something in reach, after 4 s only free; 1.6 s at about a third of the speed, a quarter second back; a tap ends it', () => {
  const b = box(), E = createEntrance({ store: b }); E.fill(); assert.equal(E.first(), true); for (let i = 0; i < 60; i++) assert.equal(E.tick(true, false), false, 'nothing to shoot at yet'); assert.equal(E.tick(false, true), false); assert.equal(E.tick(true, true), true); assert.deepEqual(JSON.parse(b.K[GUN_KEY]), { n: 1, p: 0 }, 'kept as it starts');
  assert.equal(E.slowed(), true); assert.equal(E.slow(), SLOW); const r = through(E); near(r.s, FIRST + FLY, 0.02); near(r.slow, FIRST, 0.03); near(r.game, FIRST * SLOW + EASE * (1 + SLOW) / 2 + FLY - EASE, 0.03); assert.equal(E.slow(), 1);
  E.off(); E.fill(); for (let i = 1; i < WAIT; i++) assert.equal(E.tick(true, false), false); assert.equal(E.tick(true, false), true, 'four seconds: it comes without a target'); for (let i = 0; i < 30; i++) E.step(F); E.press(); assert.equal(E.on(), false); assert.equal(E.slow(), 1, 'the tap: full speed at once'); assert.equal(JSON.parse(b.K[GUN_KEY]).p, 1);
  E.fill(); assert.equal(E.first(), false, 'after his first press: never again'); E.tick(true, false); assert.equal(E.slow(), 1); assert.ok(SLOW > 0.3 && SLOW < 0.4);
});
test('THREE TIMES AT MOST, over runs and refreshes; a key of its own; a phone that keeps nothing, a broken note', () => {
  const b = box({ 'bb:first-runs': '{"n":9,"p":1}' }); let slow = 0; for (let k = 0; k < 6; k++) { const E = createEntrance({ store: b }); E.fill(); if (E.first()) slow++; E.tick(true, true); assert.equal(E.slowed(), k < TIMES); E.step(0.5); /* (the page is loaded again in the middle of it) */ } assert.equal(slow, TIMES); assert.equal(JSON.parse(b.K[GUN_KEY]).n, TIMES);
  const E = createEntrance({ store: b }); E.fill(true); for (let i = 0; i < 500; i++) assert.equal(E.tick(true, true), false, 'it stood there before the refresh: no second entrance');
  const dead = createEntrance({ store: { getItem() { throw new Error('private'); }, setItem() { throw new Error('private'); } } }); let n = 0; for (let k = 0; k < 6; k++) { dead.fill(); dead.tick(true, true); if (dead.slowed()) n++; through(dead); } assert.equal(n, TIMES); for (const v of ['x', '7', 'null', '{"n":-3}', '{"n":"a","p":null}']) assert.equal(createEntrance({ store: box({ [GUN_KEY]: v }) }).first(), true);
});
test('A LOCKED PHONE stops both + both go on where they were: one clock, no timer, no css animation', () => {
  const E = createEntrance({ store: box() }); E.fill(); E.tick(true, true); for (let i = 0; i < 40; i++) E.step(F); const v = { ...E.pose() }, k = E.slow(); /* (locked: nobody calls step) */ assert.deepEqual({ ...E.pose() }, v); assert.equal(E.slow(), k); near(through(E).s, FIRST + FLY - 40 * F, 0.02);
  const src = read('js/games/botblitz/entrance.js'); assert.doesNotMatch(src, /setTimeout|performance|Date\./); const st = read('js/games/botblitz/stage.js'); assert.match(st, /if \(state === 'run' && !skip\) dt \*= rage\.step\(real\);/); assert.match(st, /if \(hold\) \{ last = 0; return; \}/); assert.doesNotMatch(read('css/botblitz.css'), /bb-rage-f 0|is-fly/);
});
test('A FINGER ON IT: heard 0.2 s after it came, as long as it is there + a breath after it left; less motion: it stays where it is, the same slow motion without the ease', () => {
  assert.equal(HEAR_MS, 200); const E = createEntrance({ store: pressed() }); E.fill(); E.tick(true, true); assert.equal(E.open(), true); while (E.hanging()) E.step(F); assert.equal(E.open(), true); for (let s = 0; s < LATE + F; s += F) E.step(F); assert.equal(E.open(), false); assert.equal(E.on(), true);
  const r = read('js/games/botblitz/rage.js'); assert.match(r, /spot\.contains\(on\) \? t - bigAt >= HEAR_MS : t - since >= DEAF_MS/); assert.match(read('css/botblitz.css'), /\.bb-rage-o \{[^}]*width: 170px; height: 110px; pointer-events: none/); assert.match(read('js/games/botblitz/controls.js'), /button\.hears\(e\.timeStamp, e\.target\)/);
  const S = createEntrance({ store: box(), still: true }); S.fill(); S.tick(true, true); for (let t = 0; S.on(); t += F) { const p = S.pose(); assert.equal(p.u + p.v + p.s, 3); assert.ok([SLOW, 1].includes(S.slow())); S.step(F); }
});
test('ITS WAY: it never jumps, it ends on its plate, out to its side before it goes down (never over him)', () => {
  for (const [store, wait] of [[pressed(), 0], [pressed(), 50], [box(), 0], [box(), 50]]) { const E = createEntrance({ store }); E.fill(); for (let i = 0; i < wait; i++) E.tick(false, true); E.tick(true, true); let p = { ...E.pose() }, first = true, left = false; while (E.on()) { E.step(F / 2); if (!E.on()) break; const q = { ...E.pose() }; if (!first) for (const k of 'uvs') assert.ok(Math.abs(q[k] - p[k]) < 0.2, `${k} ${p[k]} → ${q[k]}`); if (!E.hanging()) { left = true; if (q.v < 0.75) assert.ok(q.u < 0.15); } p = q; first = false; } assert.ok(left && p.u < 0.03 && p.v < 0.05 && p.s < 0.05); }
  assert.ok(LEAP > POP);
});
test('THE RULES KNOW NOTHING OF IT: the same steps + presses, whatever the page\'s clock did = the same run (the replay is the server\'s)', () => {
  // (a page that loses two of three frames for a while, as in the slow motion: the ticks stay the rules' own)
  const go = slow => { const run = createRun({ seed: 'slow-1', count: 60, gun: 1 }), E = createEntrance({ store: box() }); let acc = 0, f = 0; while (run.t < 900) { let dt = F; if (run.t === 200 && !E.on() && slow) { E.fill(); E.tick(true, true); } dt *= E.slow(); E.step(F); acc += dt; f++; while (acc >= F && run.t < 900) { acc -= F; steer(run, run.t % 240 < 120 ? 1500 : -1500); if (run.t === 199) run.rg = RG.need; if (run.t === 260 && canPress(run)) press(run); step(run); } } return [hashOf(run), f]; };
  const [a, fa] = go(false), [b, fb] = go(true); assert.equal(a, b); assert.ok(fb > fa + 40, 'it did take longer on the page'); assert.equal(typeof replay, 'function'); for (const f of ['engine', 'flood', 'ambush', 'army', 'fight', 'course']) assert.doesNotMatch(read(`js/games/botblitz/${f}.js`), /entrance/);
});
test('THE GOLD (P4H): brighter than P4G\'s in every light, golden all the way: never cream before the last glint, a bright band + a darker one round every barrel', () => {
  const old = [[0, 0x8a4a00], [0.16, 0xb86a00], [0.34, 0xf09c08], [0.48, 0xffc21a], [0.66, 0xffd84e]], at = (L, t) => { let i = 1; while (i < L.length - 1 && L[i][0] < t) i++; const k = Math.max(0, Math.min(1, (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return [16, 8, 0].map(s => (L[i - 1][1] >> s & 255) * (1 - k) + (L[i][1] >> s & 255) * k); }, lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
  for (let t = 0; t <= 0.66; t += 0.02) assert.ok(lum(at(GOLD, t)) > lum(at(old, t)), `at ${t}`); for (let t = 0; t <= 0.68; t += 0.02) { const [r, , b] = at(GOLD, t); assert.ok(b < 0.33 * r, `golden at ${t}`); }
  assert.ok(lightOf(0.62) > 0.3 + 0.62 * 0.62 + 0.1); assert.ok(lightOf(0.18) < 0.3 + 0.62 * 0.18); assert.match(read('js/games/botblitz/goldgun.js'), /DARK = 0\.7;/);
  const r = read('js/games/botblitz/rage.js'), css = read('css/botblitz.css'); for (const c of ['#1a1206', '#fff6c8', '#ffd21f', '#ffb800', '#fff0a0', '#ffc21a', '#ffe27a']) assert.ok(r.includes(c), c); assert.match(css, /bb-rage-n 1\.2s linear infinite/); assert.match(r, /STAR = 35/); assert.match(read('js/games/botblitz/stage.js'), /rage\.tip\(rage\.shows\(\) >= READY && !floodOn\(run\) && \(walled\(run\) \|\| \(packAt\(run\) !== null && run\.nb\.n0 > run\.count\) \|\| \(teach\.tap\(\) && \(!run\.kp \|\| coreOpen\(run\)\)\)\)\)/);
});
test('A SHORT WINDOW IS ENOUGH (P4H): in every perfect run the first gun is full at 0:47 (P4K, on purpose: THE FLOOD stands at 0:36 where two pairs were; P4I-2: five right picks, 0:39), 0.7 s before the next pair lights up — it comes there and then, a second long, and leaves as the pair needs the place (not 12 s later)', () => {
  assert.ok(LEAST >= 0.8 && LEAST < FIRST); const s = readFileSync(new URL('../js/games/botblitz/stage.js', import.meta.url), 'utf8'); assert.match(s, /S \? SLOW \* LEAST \+ FLY : HANG \+ FLY/); assert.match(s, /import \{[^}]*\bSHIELD\b[^}]*\} from '\.\/tuning\.js'/, 'a dodge asks for the SHIELD: a name that is not there would end the run');
  for (const seed of ['fill1', 'fill2', 'a', 'b']) { const run = createRun({ seed }); let full = 0; while (run.rg < RG.need && run.t < 4000) { steer(run, autopilot(run, {})); step(run); } full = run.t; assert.equal(Math.round(full / 60), 47, seed); assert.deepEqual([run.am, canPress(run)], [1, false], 'the first gun of a run waits for the next ship (P4I: tests/botblitz-ambush.test.mjs)'); run.am = 3; assert.ok(canPress(run)); const v = run.y; let lit = 0; while (!lit) { steer(run, autopilot(run, {})); step(run); const R = nextRow(run); if (R && isLit(run, R)) lit = run.t; } assert.ok((lit - full) / 60 >= SLOW * LEAST + FLY - 0.05, `${seed}: ${(lit - full) / 60} s`); assert.ok(run.y > v); }
});
