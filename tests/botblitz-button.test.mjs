// BOT BLITZ — P4F: THE RAMPAGE BUTTON on the page (rage.js + controls.js), THE LABELS (teach.js), the spikes, the shrinking pink, the three new sounds. The rules of the press itself: botblitz-avalanche.test.mjs · the log: botblitz-proof.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, steer, press, canPress, isFull } from '../js/games/botblitz/engine.js';
import { CUES } from '../js/games/botblitz/cues.js';
import { createSound } from '../js/games/botblitz/sound.js';
import { MIX, SAY_S, LATE_AWAY, CLASSES } from '../js/games/botblitz/mix.js';
import { SOUNDS as GROUPS } from '../js/games/botblitz/needs.js';
import { createTeach, LABELS, RUNS, DODGES, FROM, LATE } from '../js/games/botblitz/teach.js';
import { ROGUES, BLOB, STEEL, ROCK, RG, MEGA, FL, FP, LANE_HALF } from '../js/games/botblitz/tuning.js';
import { ONLY, lineOf } from '../js/games/botblitz/course.js';
import { newFlood, robotY, floodOn, ON, PAST } from '../js/games/botblitz/flood.js';
import { createFloodView, BODIES, SIZE } from '../js/games/botblitz/floodview.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
/** a page that only knows its listeners */
const stage = () => { const L = {}; return { L, addEventListener(k, f) { (L[k] = L[k] || []).push(f); }, setPointerCapture(id) { this.cap = id; }, fire(k, e) { const ev = { preventDefault() { ev.stopped = true; }, pointerType: 'touch', ...e }; for (const f of L[k] || []) f(ev); return ev; } }; };
globalThis.document = globalThis.document || stage(); if (!globalThis.document.fire) Object.assign(globalThis.document, stage());
const { createDrag, createSide, STARTS, HAND_KEY, SWIPE, TAP_MS, TAP_PX } = await import('../js/games/botblitz/controls.js');
const BTN = { button: true, closest: () => BTN }, ROAD = { closest: () => null }, OTHER = { closest: () => OTHER };
function desk({ from = 0, busy = () => false, side = null } = {}) {
  const app = stage(), S = { taps: 0, moved: 0, moves: 0, downs: 0, ups: 0, lit: false, on: true }, button = { hit: t => S.on && t === BTN, hears: at => at - from >= 500, down: v => { S.lit = v; }, on: () => S.on };
  const d = createDrag(app, { width: () => 390, lane: 9, onDown: x => { S.downs++; if (side) side.from(x, 390); }, onMove: u => { S.moved += u; S.moves++; }, onUp: () => S.ups++, busy, button, onTap: () => S.taps++ });
  const P = (k, id, x, y, t, target = ROAD) => app.fire(k, { pointerId: id, clientX: x, clientY: y, timeStamp: t, target }); return { S, d, app, P };
}
const px = n => n * SWIPE * 9 / 390;

test('THE TAP: it fires as the finger LIFTS (under 0.3 s, under 12 px), it lights up at once, it never moves the army', () => {
  const { S, P } = desk(); P('pointerdown', 1, 50, 780, 1000, BTN); assert.equal(S.lit, true); assert.equal(S.taps, 0, 'not on the press');
  P('pointermove', 1, 55, 786, 1080, BTN); assert.equal(S.moves, 0, 'a wobble does not steer'); P('pointerup', 1, 55, 786, 1000 + TAP_MS - 1, BTN); assert.equal(S.taps, 1); assert.equal(S.lit, false); assert.equal(S.moved, 0); assert.equal(S.ups, 1);
  P('pointerdown', 2, 50, 780, 2000, BTN); P('pointerup', 2, 50, 780, 2000 + TAP_MS, BTN); assert.equal(S.taps, 1, 'one breath longer = no tap');
  P('pointerdown', 3, 50, 780, 3000, BTN); P('pointerup', 3, 50 + TAP_PX, 780, 3100, BTN); assert.equal(S.taps, 1, 'it slid');
  P('pointerdown', 4, 50, 780, 4000, BTN); P('pointercancel', 4, 50, 780, 4050, BTN); assert.equal(S.taps, 1); assert.equal(S.lit, false, 'the phone took the finger away');
});
test('HOLD + DRAG from the button is steering: no jump, no tap, the way it went before it was one is not made up for', () => {
  const { S, P } = desk(); P('pointerdown', 1, 50, 780, 1000, BTN); P('pointermove', 1, 58, 780, 1050, BTN); assert.equal(S.moves, 0); P('pointermove', 1, 70, 780, 1090, BTN); assert.equal(S.moves, 0, 'here it becomes a drag: nothing jumps'); assert.equal(S.lit, false);
  P('pointermove', 1, 100, 780, 1120); assert.ok(Math.abs(S.moved - px(30)) < 1e-9); P('pointerup', 1, 100, 780, 1200); assert.equal(S.taps, 0);
  // (a slow thumb: 0.3 s on it without a move, then it steers from there)
  P('pointerdown', 2, 50, 780, 3000, BTN); P('pointermove', 2, 51, 780, 3000 + TAP_MS, BTN); const was = S.moved; P('pointermove', 2, 61, 780, 3400); assert.ok(Math.abs(S.moved - was - px(10)) < 1e-9); P('pointerup', 2, 61, 780, 3450); assert.equal(S.taps, 0);
});
test('A SECOND FINGER taps it while the first one steers: both work; the first keeps steering', () => {
  const { S, P, d } = desk(); P('pointerdown', 1, 200, 600, 1000); P('pointermove', 1, 210, 600, 1050); P('pointerdown', 2, 50, 780, 1100, BTN); assert.equal(S.lit, true); P('pointermove', 1, 230, 600, 1150); P('pointerup', 2, 52, 781, 1220, BTN);
  assert.equal(S.taps, 1); assert.equal(d.held(), true); P('pointermove', 1, 240, 600, 1250); assert.ok(Math.abs(S.moved - px(40)) < 1e-9); assert.equal(S.downs, 1);
  P('pointerdown', 3, 50, 780, 1300, BTN); P('pointermove', 3, 90, 780, 1330, BTN); P('pointermove', 3, 120, 780, 1360, BTN); assert.ok(Math.abs(S.moved - px(40)) < 1e-9, 'a second finger that slides steers nothing'); P('pointerup', 3, 120, 780, 1380); assert.equal(S.taps, 1); P('pointerup', 1, 240, 600, 1400); assert.equal(d.held(), false);
});
test('its first half second hears nothing (that finger steers); a thumb that rests on it never fires; a stopped world hears no tap', () => {
  const a = desk({ from: 1000 }); a.P('pointerdown', 1, 50, 780, 1499, BTN); a.P('pointerup', 1, 50, 780, 1560, BTN); assert.equal(a.S.taps, 0); assert.equal(a.S.downs, 1); a.P('pointerdown', 2, 50, 780, 1500, BTN); a.P('pointerup', 2, 50, 780, 1560, BTN); assert.equal(a.S.taps, 1);
  const b = desk({ from: 1000 }); b.P('pointerdown', 1, 50, 780, 900); b.P('pointermove', 1, 80, 780, 1700, BTN); b.P('pointerup', 1, 80, 780, 4000, BTN); assert.equal(b.S.taps, 0, 'it was there before the button'); b.P('pointerdown', 2, 50, 780, 5000, BTN); b.P('pointerup', 2, 50, 780, 9000, BTN); assert.equal(b.S.taps, 0);
  const c = desk({ busy: () => true }); c.P('pointerdown', 1, 50, 780, 3000, BTN); c.P('pointerup', 1, 50, 780, 3100, BTN); assert.equal(c.S.taps, 0); assert.equal(c.S.lit, false);
  const e = desk(); e.S.on = false; e.P('pointerdown', 1, 50, 780, 3000, BTN); e.P('pointerup', 1, 50, 780, 3100, BTN); assert.equal(e.S.taps, 0, 'not there: a touch on its place is a touch on a button that is gone');
});
test('the other buttons stay the page’s own; no scroll, no zoom from the RAMPAGE button; the space bar', () => {
  const { S, P, app } = desk(); P('pointerdown', 1, 50, 50, 1000, OTHER); assert.equal(S.downs, 0); assert.equal(app.fire('touchmove', { target: OTHER }).stopped, undefined); assert.equal(app.fire('touchmove', { target: BTN }).stopped, true);
  const n = S.taps, k = document.fire('keydown', { code: 'Space', key: ' ' }); assert.equal(k.stopped, true); assert.equal(S.taps, n + 1); document.fire('keydown', { code: 'Space', key: ' ', repeat: true }); assert.equal(S.taps, n + 1, 'held down = once'); S.on = false; assert.equal(document.fire('keydown', { code: 'Space', key: ' ' }).stopped === true && S.taps > n + 1, false);
  const css = read('css/botblitz.css'); assert.match(css, /\.bb-rage \{[^}]*width: 88px; height: 88px;[^}]*touch-action: none;[^}]*user-select: none/); assert.match(css, /\.bb-rage \{[^}]*safe-area-inset-left, 0px\) \+ 12px[^}]*safe-area-inset-bottom, 0px\) \+ 90px/); assert.match(css, /max-height: 739\.9px\) \{ \.bb-rage \{ bottom: calc\(env\(safe-area-inset-bottom, 0px\) \+ 44px/);
  const mine = css.slice(css.indexOf('.bb-rage {'), css.indexOf('/* THE END CARD (P3F')); assert.doesNotMatch(mine, /border-radius/); for (const m of mine.matchAll(/@keyframes [\w-]+ (\{(?:[^{}]*\{[^{}]*\})*[^{}]*\})/g)) for (const q of m[1].matchAll(/([a-z-]+):/g)) assert.ok(['opacity', 'transform', 'animation-timing-function'].includes(q[1]), q[1]);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s+\.bb-rage[^{}]*is-live \.bb-rage-in \.bb-rage-l[^{}]*\{ animation: none/);
  assert.match(read('js/games/botblitz/rage.js'), /tabindex: '-1'/, 'the space bar is the game’s: the button never takes it twice');
});

test('what it shows: nothing · dim · ready · something in its reach', async () => {
  // (rage.js draws with the page's h(): only its reading of the run is asked here)
  const src = read('js/games/botblitz/rage.js'); assert.match(src, /showsOf = run => \(!isFull\(run\) \|\| run\.am === 1 \? OFF : !canPress\(run\) \? DIM : coreOpen\(run\) \|\| walled\(run\) \|\| \(aimOf\(run\) && !run\.kp && !floodOn\(run\)\) \? LIVE : READY\)/);
  const run = createRun({ seed: 'b1' }); assert.equal(isFull(run), false); run.rg = RG.need; assert.equal(canPress(run), true); run.sp = MEGA; run.spT = 9; assert.equal(canPress(run), false);
  const st = read('js/games/botblitz/stage.js'), i = st.indexOf('steer(run, X[0] * FP);\n    if (combat'), j = st.indexOf('press(run, ev)', i), k = st.indexOf('step(run, ev);', j); assert.ok(i > 0 && j > i && k > j, 'steer, press, step');
  assert.match(st, /F\.room = rage\.on\(\) \? ROOM : 0; F\.side = rage\.at\(\)/); assert.match(src, /SIDE = 88, EDGE = 12, ROOM = EDGE \+ SIDE \+ 12/);
  // (THE COUNT + its small lines make room on the side it stands on)
  const v = read('js/games/botblitz/view.js'); assert.match(v, /Math\.max\(Math\.max\(10, room\), Math\.min\(vw - Math\.max\(10, roomR\) - w, /); assert.match(v, /l = s\.side > 0 \? 0 : s\.room \|\| 0, r = s\.side > 0 \? s\.room \|\| 0 : 0/); assert.match(v, /vw - roomR, room\)/); assert.match(v, /Math\.max\(80 \+ room, Math\.min\(vw - 80 - roomR, /);
});

test('THE LABELS: each kind once a run, as it comes into reach, in the first three runs of this phone; they wait for a free sky, come never too late', () => {
  const K = {}, store = { getItem: k => K[k] ?? null, setItem(k, v) { K[k] = v; } }, foe = (k, f) => ({ k, st: 0, y: f }), R = (...T) => ({ y: 0, t: 5, things: T });
  let T = createTeach({ store }); assert.equal(T.due(R(foe(BLOB, 5e3 + LATE)), () => true), -1, 'no run yet'); T.begin();
  assert.equal(T.due(R(foe(BLOB, FROM + 1)), () => true), -1); assert.equal(T.due(R(foe(BLOB, FROM)), () => false), -1); assert.equal(LABELS[T.due(R(foe(BLOB, FROM - 900)), () => true)][1], 'SHOOT GREEN!'); assert.equal(T.due(R(foe(BLOB, FROM - 950)), () => true), -1, 'once');
  assert.equal(T.due(R(foe(ROGUES, FROM - 1)), () => false), -1); assert.equal(T.due(R(foe(ROGUES, LATE - 1)), () => true), -1, 'too near: dropped'); assert.equal(T.due(R(foe(ROGUES, FROM - 1)), () => true), -1, '… for this run');
  assert.equal(LABELS[T.due(R(foe(ROCK, 9000), foe(STEEL, 9000)), () => true)][1], 'DODGE SPIKES!');
  for (let i = 1; i < RUNS; i++) { T = createTeach({ store }); T.begin(); assert.ok(T.due(R(foe(ROGUES, 9000)), () => true) >= 0, `run ${i + 1}`); assert.equal(T.tap(), true); }
  T = createTeach({ store }); T.begin(); assert.equal(T.due(R(foe(ROGUES, 9000)), () => true), -1, 'the fourth'); assert.equal(T.tap(), true, 'TAP! stands until he has pressed it once in his life (P4G)'); T.pressed(); assert.equal(T.tap(), false);
  const T2 = createTeach({ store: { getItem: () => null, setItem() { throw new Error('private'); } } }); T2.begin(); assert.equal(T2.tap(), true); T2.pressed(); assert.equal(T2.tap(), false, 'he pressed it once');
  const T3 = createTeach({ store: { getItem: () => '{"n":2,"p":1}', setItem() {} } }); T3.again({ y: 0, t: 900, things: [foe(BLOB, 4000)] }); assert.equal(T3.tap(), false); assert.equal(T3.due(R(foe(BLOB, 9000)), () => true), -1); assert.ok(T3.due(R(foe(STEEL, 9000)), () => true) >= 0, 'a refresh: the same run goes on');
  for (const bad of ['x', '7', '{"n":-4}', 'null']) assert.doesNotThrow(() => createTeach({ store: { getItem: () => bad, setItem() {} } }).begin());
});

test('THE SPIKES sit where the bolts sat, straight out of the roll, the drum is no wider, the narrow gap drum has none; PINK falls from the front, its number of bodies follows its health', () => {
  const s = read('js/games/botblitz/foes.js'), n = k => Number(s.match(new RegExp(`SPIKE = \\{[^}]*\\b${k}: ([0-9.]+)`))[1]);
  assert.equal(n('x'), 0.44); assert.ok(n('x') + n('r') < 1.06 * 0.95, 'inside the drum’s own sides'); assert.ok(n('out') >= 0.28); assert.match(s, /if \(aT > 0\.5 && aS\.w > 0\.5\) p \*= 0\.5/); assert.match(s, /\[r \* 0\.8 \* come, 0, fast, 1\]/); assert.doesNotMatch(s, /a bolt a plate/);
  assert.match(s, /Math\.ceil\(v\.spots\.length \* Math\.min\(1, hp \/ v\.n0\)\)/); assert.match(s, /L\.sort\(\(p, q\) => q\[1\] - p\[1\]\)/);
});

test('THE NEW SOUNDS: the button’s own, HE’S GETTING AWAY!, a press ends whatever he says; BOT BLITZ! is over before the first other word can come', () => {
  let t = 0; const P = [], C = [], S = createSound({ play: (n, o = {}) => { P.push([n, +(t + (o.at || 0)).toFixed(3)]); return true; }, loop() {}, quiet() {}, live: () => true, now: () => t, cut: c => C.push([c, t]) }, () => t * 1000);
  const of = n => P.filter(q => q[0] === n).map(q => q[1]); S.cue(CUES.START, null); assert.deepEqual(of('say-botblitz'), [0.12]);
  t = 1; S.cue(CUES.RAMPAGE, { n: 1 }); assert.deepEqual(C, [['say', 1]]); assert.deepEqual(of('say-rampage'), [1], 'at once'); t = 2; S.cue(CUES.CHANCE); assert.deepEqual(of('say-getaway'), [], 'over a second behind RAMPAGE!: left out');
  t = 2.7; S.cue(CUES.CHANCE); assert.deepEqual(of('say-getaway'), [3.1], 'right after it'); t = 3.3; S.cue(CUES.RAMPAGE, { n: 2 }); assert.deepEqual(of('say-rampage'), [1, 3.3], 'RAMPAGE! always wins'); assert.equal(C.length, 2);
  t = 9; S.cue(CUES.READY); assert.equal(of('rampage-ready').length, 1); assert.equal(of('gate-ding').length, 0, 'the seventh pick’s note steps back'); assert.ok(LATE_AWAY < 1);
  assert.equal(CLASSES[MIX['say-getaway'][0]].name, 'say'); assert.ok(GROUPS[1].includes('rampage-ready')); assert.ok(GROUPS[2].includes('say-getaway')); assert.equal(SAY_S['say-botblitz'], 2.78);
  // (no word in a run's first 3 s, whatever the course)
  for (let k = 0; k < 40; k++) { const r = createRun({ seed: `w${k}` }), ev = []; for (let i = 0; i < 180; i++) { ev.length = 0; steer(r, 0); step(r, ev); assert.ok(!ev.some(e => ['mega', 'avalanche', 'boss', 'rampage'].includes(e.k))); } }
});

test('PAINTED ONCE (P4F, the speed): the button is a few small pictures that only move + fade, RAMPAGE! is a big word of its own: no css shape, text or shadow is painted as the pulse begins or as it goes', () => {
  const r = readFileSync(new URL('../js/games/botblitz/rage.js', import.meta.url), 'utf8'), css = readFileSync(new URL('../css/botblitz.css', import.meta.url), 'utf8'), s = readFileSync(new URL('../js/games/botblitz/stage.js', import.meta.url), 'utf8');
  for (const k of 'lswtngbx') assert.ok(r.includes(`pic('bb-rage-${k}')`), k); assert.match(css, /\.bb-rage canvas \{[^}]*will-change: transform, opacity;/); assert.ok(!/\.bb-rage[^{]*\{[^}]*(clip-path|filter|box-shadow)/.test(css), 'no css shape on it');
  assert.match(css, /\.bb-shout\.is-rage, \.bb-shout\.is-boss,[^{]*\{ opacity: 0\.0019; transform: none; \}/, 'painted ahead'); assert.ok(s.includes("rage: h('div.bb-shout.is-gold.is-rage'"));
});

test('THE SIDE (P4G): away from the thumb — five starts left, five right, mixed, none, a new run; it stays for the whole run and is remembered as the next one\'s first guess', () => {
  const box = () => { const K = {}; return { K, getItem: k => K[k] ?? null, setItem(k, v) { K[k] = v; } }; }, go = (S, xs) => { S.begin(); for (const x of xs) S.from(x, 390); return S.judge(); };
  const L = [40, 90, 120, 60, 180], R = [350, 300, 260, 210, 380]; assert.equal(STARTS, 5);
  let b = box(), S = createSide({ store: b }); assert.equal(go(S, L), 1, 'a left thumb: the right side'); for (const x of R) S.from(x, 390); assert.equal(S.judge(), 1, 'it stays there for the whole run'); assert.equal(b.K[HAND_KEY], 'r');
  assert.equal(go(S, []), 1, 'a new run, no drag yet: where it was'); assert.equal(createSide({ store: b }).judge(), 1, 'the phone remembers'); assert.equal(go(S, R), -1); assert.equal(b.K[HAND_KEY], 'l');
  assert.equal(go(createSide({ store: box() }), []), -1, 'nothing known: the left side'); assert.equal(go(createSide({ store: box() }), [40, 350, 60, 300]), -1, 'half + half: unclear'); assert.equal(go(createSide({ store: box() }), [350, 40, 60, 300, 90, 100]), 1, 'only the last five count: four of them left');
  S = createSide({ store: box() }); assert.equal(go(S, [...R, ...L]), 1, 'he changed his thumb'); S = createSide({ store: box() }); S.begin(); S.from(undefined, 390); S.from(NaN, 390); S.from(50, 0); assert.equal(S.judge(), -1, 'the keys say nothing about a thumb');
  S = createSide({ store: { getItem() { throw new Error('private'); }, setItem() { throw new Error('private'); } } }); assert.equal(go(S, L), 1);
});
test('A DRAG THAT CROSSES THE MIDDLE counts where it STARTED: it moves the button nowhere', () => {
  const side = createSide({ store: null }), { P, S } = desk({ side }); side.begin();
  for (let i = 0; i < 5; i++) { P('pointerdown', i, 60, 600, 1000 * i + 1000); for (let x = 90; x < 380; x += 40) P('pointermove', i, x, 600, 1000 * i + 1000 + x); P('pointerup', i, 380, 600, 1000 * i + 1500); }
  assert.equal(S.downs, 5); assert.equal(side.judge(), 1); P('pointerdown', 9, 350, 600, 9000); P('pointermove', 9, 20, 600, 9100); assert.equal(side.judge(), 1);
});
test('THE TAP RULES ON THE RIGHT TOO: tap, wobble, slide, a thumb that rests, a second finger', () => {
  const { S, P, d } = desk(); P('pointerdown', 1, 335, 710, 1000, BTN); P('pointermove', 1, 330, 706, 1080, BTN); P('pointerup', 1, 330, 706, 1200, BTN); assert.equal(S.taps, 1); assert.equal(S.moved, 0);
  P('pointerdown', 2, 335, 710, 2000, BTN); P('pointermove', 2, 315, 710, 2050, BTN); P('pointermove', 2, 285, 710, 2080); assert.ok(Math.abs(S.moved + px(30)) < 1e-9); P('pointerup', 2, 285, 710, 2100); assert.equal(S.taps, 1); P('pointerdown', 3, 335, 710, 3000, BTN); P('pointerup', 3, 335, 710, 3000 + TAP_MS, BTN); assert.equal(S.taps, 1);
  P('pointerdown', 4, 100, 600, 4000); P('pointerdown', 5, 335, 710, 4100, BTN); P('pointerup', 5, 335, 710, 4200, BTN); assert.equal(S.taps, 2); assert.equal(d.held(), true);
});
test('THE UFO\'S TARGET, the picture (P4G): white while it follows, red from the lock, never green; at most three flashes a second, 25 % fill; the ship, his beam + the missile\'s trail stay green', () => {
  const t = read('js/games/botblitz/target.js'), h = read('js/games/botblitz/hunters.js'), s = read('js/games/botblitz/stage.js'), u = h.slice(h.indexOf('export function createUfo'), h.indexOf('export function createBrutes'));
  assert.match(u, /target\.white\(army\.x/); assert.match(u, /target\.red\(T\.ax \/ FP, tm\)/); assert.match(u, /FOE\.green/); const every = Number(t.match(/\(tm - 8\) % (\d+) </)[1]); assert.ok(60 / every <= 3, `${60 / every} flashes a second`); assert.match(t, /0\.25 \* \(1\.0 - smoothstep\(vS\.y/);
  assert.match(t, /R = UF\.blast \/ FP/, 'the ring is as big as the blast'); assert.match(s, /Math\.abs\(e\.ax - run\.cx\) > LEAD\.blast && !run\.sf\) teach\.dodged/); assert.match(s, /teach\.move\(\) && !run\.dk \? run\.things\.find\(q => q\.k === UFO && q\.st === 1 && q\.tm > 0\)/);
});
/** THE FLOOD's picture without a phone: which bodies it draws for a run as the rules have it → [x, ahead, size, does it topple] each */
function drawn(run, V = null, dt = 1 / 60) { const N = 1300, mesh = V ? V.mesh : { P: new Float32Array(N * 4), F: new Float32Array(N * 4) }, view = V ? V.view : createFloodView(mesh, N, { sparks() {} }, 1), out = []; const n = view.frame(run, run.y / FP, dt, 0, 0, run.cx / FP, 2.5); for (let i = 0; i < n; i++) out.push([mesh.P[i * 4], mesh.P[i * 4 + 2], mesh.F[i * 4 + 1], mesh.F[i * 4 + 3]]); return { mesh, view, out, n }; }
/** the flood alone on the road: `each(run)` every tick, he stands at `x` */
function flooded(count, x, each) { const run = createRun({ seed: `${ONLY}flood`, count, gun: 1 }); run.y = lineOf(30) - 1; run.rows = []; run.things = []; run.sg = []; run.next = 1e9; run.av = 0; run.fl = newFlood(30, lineOf(30) - 200); let g = 0; while (run.fl.ph !== PAST && g++ < 900) { steer(run, x); step(run); if (each(run) === false) break; } return run; }
test('THE FLOOD, the picture (P4K, the owner: "just like a whole entire road is full of them"): one robot of the rules is one robot here; rail to rail, from the horizon down to him; NO STRIP OF BARE ROAD a pink robot would fit through; 1.25 × the size of the stream; no line shows', () => {
  assert.ok(BODIES >= 960); assert.equal(SIZE, 0.98 * 1.25);
  for (const count of [30, 200, 1000]) { let V = null, looked = 0, most = 0; flooded(count, 0, run => { V = drawn(run, V); most = Math.max(most, V.n); if (run.fl.t < FL.rush + 10 || robotY(run.fl, 0, FL.per - 1) - run.y < 47000 || run.fl.t % 20) return true; looked++;
      const up = V.out.filter(q => q[3] === 0), W = LANE_HALF / FP; assert.ok(up.length >= 780, `${count}: ${up.length} stand`); for (const q of up) assert.ok(Math.abs(q[0]) <= W - 0.25, `on the rail: ${q[0]}`);
      // (every place of the road behind the front, on a grid of 0.5: somebody stands within 0.75 of it)
      const back = Math.max(...run.fl.a.map((a, l) => robotY(run.fl, l, a) - run.y)) / FP + 1; let bare = 0, all = 0; for (let f = back; f < 40; f += 0.5) for (let x = -W + 0.5; x <= W - 0.5; x += 0.5) { all++; if (!up.some(q => (q[0] - x) ** 2 + (q[1] - f) ** 2 < 0.75 * 0.75)) bare++; } assert.ok(bare <= 0.02 * all, `${count} at ${run.fl.t}: ${bare} of ${all} bare`);
      const xs = new Set(up.map(q => q[0].toFixed(1))); assert.ok(xs.size > 60, 'no lanes to be seen'); return true; });
    assert.ok(looked >= 4); assert.ok(most <= 1200, `${most} bodies`); }
  const v = read('js/games/botblitz/floodview.js'), st = read('js/games/botblitz/stage.js'); assert.doesNotMatch(v, /Math\.random/, 'the same on every phone'); assert.doesNotMatch(v, /labels|num\(/, 'no number'); assert.match(st, /if \(e\.n === 1\) call\('FLOOD!', 'flood', \d+\)/, 'the word at the first one of a run'); assert.match(read('css/botblitz.css'), /\.bb-shout\.is-flood \{[^}]*color: #fff/); assert.doesNotMatch(st + read('js/games/botblitz/lab.js'), /'THE HORDE'/);
});
test('WHO IS HIT FALLS THERE, in the same frame; who comes through bursts on his front or runs on beside him; none stands in him', () => {
  let V = null, fell = 0, was = 0, tips = 0; flooded(200, -2200, run => { V = drawn(run, V); const down = V.out.filter(q => q[3] > 0).length; if (run.fl.d > was) { fell++; if (down) tips++; } was = run.fl.d; for (const q of V.out) if (!q[3] && Math.abs(q[0] - run.cx / FP) < 2.2) assert.ok(q[1] > 0.1 || q[1] < -1.4, `a body stands in him: ${q[1]}`); return true; }); assert.ok(fell > 40 && tips >= fell - 1, `${tips} of ${fell}`);
});
test('A REFRESH INSIDE THE FLOOD draws who is left, nobody falls for it', () => {
  for (const at of [90, 200, 330]) { let run = null; flooded(200, 1500, r => { run = r; return r.fl.t < at; }); assert.ok(floodOn(run) && run.fl.ph === ON); const a = drawn(run); assert.equal(a.out.filter(q => q[3]).length, 0, 'nobody topples'); let want = 0; for (let l = 0; l < FL.lanes; l++) for (let j = run.fl.a[l]; j < FL.per; j++) if (robotY(run.fl, l, j) - run.y < 47300) want++; assert.ok(Math.abs(a.n - want) < 30, `${a.n} of ${want}`); }
});
test('ONE NUMBER UNDER THE COUNT (P4H): a loss, what he smashed gave and what THE FLOOD paid never stand there together; the next one takes its place, nothing for 0', () => {
  const l = read('js/games/botblitz/labels.js'), w = read('js/games/botblitz/view.js'), over = w.slice(w.indexOf("e.k === 'floodover'"), w.indexOf("e.k === 'floodover'") + 420).split('\n')[0]; assert.match(over, /netAt\(e\.n\)/); assert.doesNotMatch(over, /popAt|rainN|tally/);
  // (the four that write there, run as they stand in the file)
  const body = n => { const i = l.indexOf(`    ${n}(`), j = l.indexOf('{', l.indexOf(')', i)); let d = 0, k = j; do { d += l[k] === '{' ? 1 : l[k] === '}' ? -1 : 0; k++; } while (d); return l.slice(i + 4, k); }, make = new Function('gone', 'sumUp', 'net', `const POP_INK = 0, ADD_UP = 0.8, FLY = 0.3, fly = () => {}, api = { bots() {}, ${['loss', 'cost', 'net', 'tally'].map(body).join(', ')} }; return api;`);
  const gone = { v: 0, at: 9 }, sumUp = { v: 0, at: 9 }, net = { v: 0, at: 9 }, A = make(gone, sumUp, net), stand = () => (gone.v && gone.at < 1.15 ? 1 : 0) + (net.at < 1.15 ? 1 : 0) + (sumUp.v && sumUp.at < 1.2 ? 1 : 0), acts = [() => A.loss(5), () => A.net(-3), () => A.net(8), () => A.net(0), () => A.tally(4, 0, 0, 0.016), () => A.cost(9), () => A.cost(0)];
  for (const a of acts) for (const b of acts) for (const c of acts) { a(); b(); c(); assert.ok(stand() <= 1, `${a} ${b} ${c}`); } A.net(-3); assert.equal(net.v, -3); A.net(8); assert.equal(net.v, 8); A.net(0); assert.equal(stand(), 0); A.loss(5); A.loss(4); assert.equal(gone.v, 9, 'losses still add up');
});
test('MOVE! (P4H) stands over the red target until he has got away from three of them in his life, however many runs that takes; kept on the phone; a refresh, a broken note, a phone that keeps nothing', () => {
  const K = { 'bb:first-runs': '{"n":40,"p":1}' }, store = { getItem: k => K[k] ?? null, setItem(k, v) { K[k] = v; } }; let T = createTeach({ store }); assert.equal(T.move(), false, 'no run'); T.begin(); assert.equal(T.move(), true, 'also in his 41st run'); T.dodged(); T.dodged(); T.off(); assert.equal(T.move(), false);
  T = createTeach({ store }); T.again({ t: 900, y: 0, things: [] }); assert.equal(T.move(), true); T.dodged(); assert.equal(T.move(), false); assert.equal(JSON.parse(K['bb:first-runs']).d, DODGES); assert.equal(JSON.parse(K['bb:first-runs']).p, 1); T.dodged(); T = createTeach({ store }); T.begin(); assert.equal(T.move(), false, 'for good');
  for (const bad of ['x', '{"d":-4}', '{"d":"a"}']) { const t = createTeach({ store: { getItem: () => bad, setItem() { throw new Error('private'); } } }); t.begin(); assert.equal(t.move(), true); for (let i = 0; i < 3; i++) t.dodged(); assert.equal(t.move(), false); } assert.equal(DODGES, 3);
});
test('THE PLATE ITSELF IS BIGGER the first times, as long as the big one can not come (a stranger saw it third): bigger, never moved; gone with the entrance, a press, the end', () => {
  const c = read('css/botblitz.css'), r = read('js/games/botblitz/rage.js'); assert.match(r, /waits\(E\.first\(\) && s >= READY\); return; \} waits\(false\)/); assert.match(r, /const away = \(\) => \{ E\.off\(\); show\(\); waits\(false\)/); assert.match(r, /go\(\) \{ E\.press\(\); show\(\); waits\(false\)/); assert.ok(c.indexOf('.bb-rage.is-wait .bb-rage-p') < c.indexOf('.bb-rage.is-down .bb-rage-p'), 'a finger on it still shows'); assert.match(c, /@keyframes bb-rage-wait \{ from \{ transform: scale\(1\.14\); \} to \{ transform: scale\(1\.36\); \} \}/);
});

test('NO PICTURE OF THE BUTTON IS DRAWN FOR THE FIRST TIME AS IT COMES (P4H: the glint at opacity 0 cost 50 ms right before the slow motion): each lies there unseen from the start', () => {
  const css = readFileSync(new URL('../css/botblitz.css', import.meta.url), 'utf8');
  for (const [n, sel] of [['the glint', '.bb-rage-c .bb-rage-n {'], ['the sparkles', '.bb-rage .bb-rage-x {'], ['the light', '.bb-rage .bb-rage-l {'], ['TAP!', '.bb-rage .bb-rage-t {'], ['the big gun', '.bb-rage-f {'], ['the big TAP!', '.bb-rage .bb-rage-u {']]) {
    const i = css.indexOf(sel); assert.ok(i >= 0, n); assert.match(css.slice(i, css.indexOf('}', i)), /opacity: 0\.0019;/, n);
  }
});
