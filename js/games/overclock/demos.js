// OVERCLOCK — THE RULES DEMOS (OC3: the hard challenges · OC9: every challenge but DUMB LUCK — a ~3 s looping demo). Shown INSIDE the rules card
// (kit/slam.js's `demo` slot) the first time a type comes up — BRIEF_MS 7 s unchanged: the demo just loops while the card is up.
//   PATTERN LOCK: a short sequence fills itself in chip by chip, the step shows between them (+3), then the next number DROPS into the
//                 glowing slot.
//   MISSING LINK: three clue words come in, the link TYPES ITSELF into the slot letter by letter, then the three JOINS light up one by one
//                 (SUN ═ FLOWER · CORN ═ FLOWER · WALL ═ FLOWER — OC3B: a lit tube joins them, never an arrow: it can't read backwards).
//   HIGHER OR LOWER (OC3B): BIG BEN 96 m over EIFFEL TOWER ? with the VS slamming in between, a finger taps HIGHER (it turns hot), 330 m
//                 FLIPS in, the card lights --good, the first streak segment lights.
// Each piece runs its OWN keyframes on ONE shared 3-s loop (the Web Animations API — transform + opacity only, on the compositor), so every
// piece's timing is exact whatever the others do. Reduced motion: the finished picture, still.
import { h, reducedMotion } from '../../ui/dom.js';
import { joinedWord } from './shared.js';
import { tubeLayers, rwSource, rwCore } from './ui/rewire.js';
import { compassDial } from './ui/compass.js';
import { shapeEl } from './ui/count.js';
import { STROOP_COLORS } from './challenges.js';

export const DEMO_MS = 3000;
const HIDE = { opacity: 0, transform: 'translateY(10px)' }, SHOW = { opacity: 1, transform: 'none' };

/** run `el` through key moments on the shared loop: keys = [[ms, { opacity, transform }], …] (the last key holds to the loop's end) */
function loop(el, keys, anims) {
  const frames = keys.map(([t, f]) => ({ ...f, offset: Math.max(0, Math.min(1, t / DEMO_MS)) }));
  if (frames[0].offset > 0) frames.unshift({ ...keys[0][1], offset: 0 });
  if (frames[frames.length - 1].offset < 1) frames.push({ ...keys[keys.length - 1][1], offset: 1 });
  anims.push(el.animate(frames, { duration: DEMO_MS, iterations: Infinity, easing: 'linear' }));
}
/** a piece that appears at `at` (rising in), holds, and goes with the rest at the loop's end */
const appear = (el, at, anims, from = HIDE, dur = 220) => loop(el, [[at, from], [at + dur, SHOW], [2620, SHOW], [2860, { ...SHOW, opacity: 0 }]], anims);

function demoBox(cls, kids, run) {
  const el = h(`div.oc-demo.${cls}`, { 'aria-hidden': 'true' }, h('span.oc-demo-tag', 'WATCH'), ...kids);
  const anims = [];
  if (!reducedMotion()) run(anims); else el.classList.add('is-still');
  return { el, destroy() { anims.forEach(a => a.cancel()); } };
}

/** PATTERN LOCK: 3 · 6 · 9 · ? — the "+3" between each, then 12 drops into the slot */
export function patternDemo() {
  const SEQ = [3, 6, 9], NEXT = 12;
  const chips = SEQ.map(v => h('span.oc-seq-chip', h('b', String(v))));
  const steps = SEQ.map(() => h('span.oc-demo-step', '+3'));
  const q = h('b.oc-demo-q', '?');
  const ans = h('b.oc-demo-ans', String(NEXT));
  const glow = h('span.oc-seq-glow');
  const slot = h('span.oc-seq-chip.is-slot', glow, q, ans);
  const row = h('div.oc-seq.oc-demo-seq', chips.flatMap((c, i) => [c, steps[i]]), slot);
  const hit = h('span.oc-demo-hit');
  slot.append(hit);
  return demoBox('oc-demo-pat', [row, h('div.oc-demo-cap', 'SAME STEP EACH TIME → ', h('b', 'TYPE THE NEXT'))], anims => {
    chips.forEach((c, i) => appear(c, 120 + i * 300, anims));
    steps.forEach((s, i) => appear(s, 330 + i * 300, anims, { opacity: 0, transform: 'scale(0.6)' }, 160));
    appear(slot, 1020, anims);
    loop(q, [[0, { opacity: 1 }], [1820, { opacity: 1 }], [1900, { opacity: 0 }], [2860, { opacity: 0 }]], anims);
    loop(ans, [[0, { opacity: 0, transform: 'translateY(-34px) scale(1.25)' }], [1820, { opacity: 0, transform: 'translateY(-34px) scale(1.25)' }], [2000, { opacity: 1, transform: 'translateY(2px) scale(0.96)' }], [2100, { opacity: 1, transform: 'none' }], [2620, { opacity: 1, transform: 'none' }], [2860, { opacity: 0, transform: 'none' }]], anims);
    loop(hit, [[0, { opacity: 0, transform: 'scale(0.7)' }], [1990, { opacity: 0, transform: 'scale(0.7)' }], [2060, { opacity: 1, transform: 'scale(1)' }], [2500, { opacity: 0, transform: 'scale(1.35)' }]], anims);
  });
}

/** MISSING LINK: SUN · CORN · WALL — FLOWER types itself into the slot, then each clue becomes its WHOLE word (OC7: SUN|FLOWER, the link part
 *  lit — the same join THE ANSWER draws: shared.js#joinedWord) */
export function linkDemo() {
  const WORDS = ['SUN', 'CORN', 'WALL'], LINK = 'FLOWER';
  const lines = WORDS.map(w => {
    const lit = h('i.oc-demo-join-lit');
    const [word, , link] = joinedWord(w, LINK, { side: 'after', sep: '' });
    const tail = h('span.oc-demo-tail', link);
    return { el: h('span.oc-demo-join.is-whole', lit, word, tail), lit, tail };
  });
  const letters = [...LINK].map(ch => h('b', ch));
  const slot = h('div.oc-ml-slot.oc-demo-slot', { style: { '--n': LINK.length } }, h('span.oc-ml-glow'), ...letters.map(b => h('span.oc-ml-cell', b)));
  return demoBox('oc-demo-link', [slot, h('div.oc-demo-joins', lines.map(l => l.el))], anims => {
    lines.forEach((l, i) => appear(l.el, 100 + i * 170, anims));
    appear(slot, 560, anims);
    letters.forEach((c, i) => loop(c, [[0, { opacity: 0, transform: 'translateY(-8px) scale(1.3)' }], [800 + i * 120, { opacity: 0, transform: 'translateY(-8px) scale(1.3)' }], [880 + i * 120, { opacity: 1, transform: 'none' }], [2620, { opacity: 1, transform: 'none' }], [2860, { opacity: 0, transform: 'none' }]], anims));
    lines.forEach((l, i) => {
      const at = 1640 + i * 200;
      loop(l.tail, [[0, { opacity: 0, transform: 'translateX(-12px)' }], [at, { opacity: 0, transform: 'translateX(-12px)' }], [at + 160, { opacity: 1, transform: 'none' }], [2620, { opacity: 1, transform: 'none' }], [2860, { opacity: 0, transform: 'none' }]], anims);
      loop(l.lit, [[0, { opacity: 0 }], [at + 80, { opacity: 0 }], [at + 160, { opacity: 1 }], [at + 520, { opacity: 0.6 }], [2620, { opacity: 0.6 }], [2860, { opacity: 0 }]], anims);
    });
  });
}

/** HIGHER OR LOWER: BIG BEN 96 m · VS · EIFFEL TOWER ? — a tap on HIGHER, 330 m flips in, the first streak segment lights */
export function hlDemo() {
  const card = (name, val, unit, hidden) => {
    const ok = h('span.oc-tile-ok');
    const q = hidden ? h('b.oc-hl-q', '?') : null;
    const num = h('span.oc-hl-num', h('b', val), h('small', unit));
    return { el: h(`div.oc-hl-card.oc-demo-hl-card.${hidden ? 'is-unknown' : 'is-known'}`, h('span.oc-hl-glass'), ok, h('span.oc-hl-name', name), h('span.oc-hl-val', q, num)), ok, q, num };
  };
  const A = card('BIG BEN', '96', 'm', false), B = card('EIFFEL TOWER', '330', 'm', true);
  const vs = h('div.oc-hl-vs', h('span.oc-hl-vs-glow'), h('b', 'VS'));
  const hot = h('span.oc-demo-hl-hot', h('i.oc-hl-arrow'), h('b', 'HIGHER')), tap = h('span.oc-demo-tap');
  const up = h('div.oc-demo-hl-btn.is-up', hot, h('i.oc-hl-arrow'), h('b', 'HIGHER'), tap);
  const down = h('div.oc-demo-hl-btn.is-down', h('i.oc-hl-arrow'), h('b', 'LOWER'));
  const lit = h('span.oc-demo-hl-lit');
  const bar = h('div.oc-segbar.oc-demo-hl-bar', Array.from({ length: 10 }, () => h('i')), lit);
  return demoBox('oc-demo-hl', [bar, h('div.oc-demo-hl-cards', A.el, vs, B.el), h('div.oc-demo-hl-btns', up, down)], anims => {
    const HOLD = { opacity: 1, transform: 'none' }, END = { opacity: 0, transform: 'none' };
    appear(A.el, 80, anims);
    appear(B.el, 200, anims);
    loop(vs, [[0, { opacity: 0, transform: 'scale(2.3) rotate(-8deg)' }], [360, { opacity: 0, transform: 'scale(2.3) rotate(-8deg)' }], [500, { opacity: 1, transform: 'scale(0.9)' }], [580, HOLD], [2620, HOLD], [2860, END]], anims);
    appear(up, 520, anims);
    appear(down, 580, anims);
    loop(tap, [[0, { opacity: 0, transform: 'scale(0.4)' }], [1000, { opacity: 0, transform: 'scale(0.4)' }], [1060, { opacity: 0.95, transform: 'scale(0.75)' }], [1420, { opacity: 0, transform: 'scale(1.6)' }]], anims);
    loop(hot, [[0, { opacity: 0 }], [1040, { opacity: 0 }], [1100, { opacity: 1 }], [2620, { opacity: 1 }], [2860, { opacity: 0 }]], anims);
    loop(B.q, [[0, HOLD], [1180, HOLD], [1300, { opacity: 0, transform: 'scaleY(0.05)' }], [2860, { opacity: 0, transform: 'scaleY(0.05)' }], [2861, HOLD]], anims);
    loop(B.num, [[0, { opacity: 0, transform: 'scaleY(0.05)' }], [1290, { opacity: 0, transform: 'scaleY(0.05)' }], [1430, { opacity: 1, transform: 'scaleY(1.14)' }], [1520, HOLD], [2620, HOLD], [2860, END]], anims);
    loop(B.ok, [[0, { opacity: 0 }], [1500, { opacity: 0 }], [1620, { opacity: 1 }], [2620, { opacity: 1 }], [2860, { opacity: 0 }]], anims);
    loop(lit, [[0, { opacity: 0, transform: 'scaleY(0.3)' }], [1660, { opacity: 0, transform: 'scaleY(0.3)' }], [1780, { opacity: 1, transform: 'scaleY(1.45)' }], [1900, HOLD], [2620, HOLD], [2860, END]], anims);
  });
}

/** REWIRE (OC4): SOURCE → three tube tiles → CORE: a finger turns the first (the tube lights through the second), then the third — the
 *  surge races to the core and it blazes */
export function wireDemo() {
  const tiles = ['I', 'I', 'I'].map(s => { const rot = tubeLayers(s); return { rot, el: h('i.oc-wire-tile', h('i.oc-wire-glass'), rot) }; });
  const taps = [0, 2].map(() => h('span.oc-demo-tap'));
  tiles[0].el.append(taps[0]); tiles[2].el.append(taps[1]);
  const core = rwCore(0, 3);
  const board = h('div.oc-wire-board.oc-demo-wire', { style: { '--n': 3 } }, rwSource(0, 3), h('div.oc-wire-grid', { style: { '--n': 3 } }, tiles.map(t => t.el)), core);
  return demoBox('oc-demo-rw', [board, h('div.oc-demo-cap', 'TAP TO TURN → ', h('b', 'POWER THE CORE'))], anims => {
    const HOLD = { opacity: 1, transform: 'none' };
    appear(board, 60, anims);
    const R = (deg, t0) => [[0, { transform: `rotate(${deg}deg)` }], [t0, { transform: `rotate(${deg}deg)` }], [t0 + 150, { transform: 'rotate(90deg)' }], [2860, { transform: 'rotate(90deg)' }]];
    loop(tiles[0].rot, R(0, 640), anims);
    loop(tiles[1].rot, [[0, { transform: 'rotate(90deg)' }]], anims);
    loop(tiles[2].rot, R(0, 1300), anims);
    const lit = (el, t) => loop(el, [[0, { opacity: 0 }], [t, { opacity: 0 }], [t + 90, { opacity: 1 }], [2620, { opacity: 1 }], [2860, { opacity: 0 }]], anims);
    const q = sel => tiles.map(t => t.rot.querySelector(sel));
    const L = q('.oc-wire-lit'), S = q('.oc-wire-surge');
    lit(L[0], 760); lit(L[1], 820); lit(L[2], 1420);
    S.forEach((s, i) => loop(s, [[0, { opacity: 0 }], [1560 + i * 70, { opacity: 0 }], [1640 + i * 70, { opacity: 1 }], [1900 + i * 70, { opacity: 0.08 }], [2620, { opacity: 0 }]], anims));
    lit(core.querySelector('.oc-wire-lead'), 1760);
    lit(core.querySelector('.oc-wire-ring-glow'), 1780);
    loop(core.querySelector('.oc-wire-ring-hot'), [[0, { opacity: 0, transform: 'scale(0.4)' }], [1780, { opacity: 0, transform: 'scale(0.4)' }], [1900, { opacity: 1, transform: 'scale(1.3)' }], [2300, { opacity: 0.35, transform: 'scale(1.05)' }], [2620, { opacity: 0.35, transform: 'scale(1.05)' }], [2860, { opacity: 0, transform: 'scale(1)' }]], anims);
    taps.forEach((t, i) => { const at = i ? 1240 : 580; loop(t, [[0, { opacity: 0, transform: 'scale(0.4)' }], [at, { opacity: 0, transform: 'scale(0.4)' }], [at + 60, { opacity: 0.95, transform: 'scale(0.75)' }], [at + 420, { opacity: 0, transform: 'scale(1.6)' }]], anims); });
    void HOLD;
  });
}

/** COMPASS (OC4): "FACING N" → TURN RIGHT → TURN RIGHT — the arrow sweeps a quarter each time, then S lights */
export function compassDemo() {
  const dial = compassDial('.oc-demo-dial');
  const card = (small, big) => h('span.oc-demo-cp-card', small ? h('small', small) : null, h('b', big));
  const cards = [card('YOU’RE FACING', 'NORTH'), card('', 'TURN RIGHT'), card('', 'TURN RIGHT'), card('', 'WHICH WAY NOW?')];
  const dirs = ['N', 'E', 'S', 'W'].map(d => h(`span.oc-demo-cp-dir.is-${d.toLowerCase()}`, h('b', d)));
  const lit = h('span.oc-demo-cp-lit'), tap = h('span.oc-demo-tap');
  dirs[2].append(lit, tap);
  const grid = h('div.oc-demo-cp-grid', dirs[0], dirs[3], dial.el, dirs[1], dirs[2]);
  return demoBox('oc-demo-cp', [h('div.oc-demo-cp-cards', cards), grid], anims => {
    const HOLD = { opacity: 1, transform: 'none' }, OFF = { opacity: 0, transform: 'translateY(6px)' };
    const slot = (el, a, b) => loop(el, [[0, OFF], [a, OFF], [a + 120, HOLD], [b, HOLD], [b + 100, { opacity: 0, transform: 'translateY(-6px)' }]], anims);
    slot(cards[0], 60, 800); slot(cards[1], 900, 1420); slot(cards[2], 1520, 2040); slot(cards[3], 2140, 2860);
    loop(dial.arrow, [[0, { transform: 'rotate(0deg)' }], [960, { transform: 'rotate(0deg)' }], [1260, { transform: 'rotate(90deg)' }], [1580, { transform: 'rotate(90deg)' }], [1880, { transform: 'rotate(180deg)' }], [2860, { transform: 'rotate(180deg)' }]], anims);
    loop(tap, [[0, { opacity: 0, transform: 'scale(0.4)' }], [2230, { opacity: 0, transform: 'scale(0.4)' }], [2290, { opacity: 0.95, transform: 'scale(0.75)' }], [2650, { opacity: 0, transform: 'scale(1.6)' }]], anims);
    loop(lit, [[0, { opacity: 0 }], [2270, { opacity: 0 }], [2350, { opacity: 1 }], [2700, { opacity: 1 }], [2860, { opacity: 0 }]], anims);
  });
}

// ---------------------------------------------------------------------------------------------- OC9 — THE OTHER THIRTEEN
// The same 3-s loop, the same box. Pieces: a TILE (slanted graphite glass, like the challenge's own) with a HOT layer (picked) and an OK layer
// (the green edge — right), each its own layer (opacity only); a finger = the ring the other demos use.
const S0 = { opacity: 0, transform: 'scale(0.4)' };
/** a finger's press on `host` at ms t */
function press(host, t, anims) {
  const ring = h('span.oc-demo-tap');
  host.append(ring);
  loop(ring, [[0, S0], [t, S0], [t + 60, { opacity: 0.95, transform: 'scale(0.75)' }], [t + 420, { opacity: 0, transform: 'scale(1.6)' }]], anims);
}
/** a layer that comes on at t and stays to the loop's end (until = its own end) */
const lit = (el, t, anims, until = 2620) => loop(el, [[0, { opacity: 0 }], [t, { opacity: 0 }], [t + 90, { opacity: 1 }], [until, { opacity: 1 }], [until + 200, { opacity: 0 }]], anims);
/** a piece shown only between a and b */
const during = (el, a, b, anims, fade = 80) => loop(el, [[0, { opacity: 0 }], [Math.max(0, a - 1), { opacity: 0 }], [a + fade, { opacity: 1 }], [b, { opacity: 1 }], [b + fade, { opacity: 0 }]], anims);
/** a piece that drops in at t and holds (a typed digit, a letter) */
const drop = (el, t, anims) => { const A = { opacity: 0, transform: 'translateY(-9px) scale(1.3)' }, B = { opacity: 1, transform: 'none' }; loop(el, [[0, A], [t, A], [t + 90, B], [2620, B], [2860, { opacity: 0, transform: 'none' }]], anims); };
/** a tile: { el, hot, ok } — the label drawn again (dark) on the hot layer */
function tile(label, cls = '') {
  const face = () => h('b', typeof label === 'function' ? label() : label);
  const ok = h('span.oc-dm-ok'), hot = h('span.oc-dm-hot', face());
  return { el: h(`span.oc-dm-tile${cls}`, face(), hot, ok), hot, ok };
}
const cap = (...kids) => h('div.oc-demo-cap', ...kids);

/** TRIVIA LIGHTNING: the question, four answers, one tap */
export function triviaDemo() {
  const q = h('div.oc-dm-q', 'Which planet has rings?');
  const T = ['MARS', 'SATURN', 'VENUS', 'EARTH'].map((t, i) => tile(t, i === 1 ? '.is-win' : ''));
  return demoBox('oc-demo-tv', [q, h('div.oc-dm-grid', T.map(t => t.el)), cap('ONE TAP EACH · ', h('b', 'FASTER = MORE'))], anims => {
    appear(q, 80, anims);
    T.forEach((t, i) => appear(t.el, 360 + i * 90, anims));
    press(T[1].el, 1240, anims);
    loop(T[1].hot, [[0, { opacity: 0 }], [1290, { opacity: 0 }], [1350, { opacity: 1 }], [1640, { opacity: 1 }], [1780, { opacity: 0 }]], anims);
    lit(T[1].ok, 1660, anims);
  });
}

/** TRUE OR FALSE: a sum that is wrong → FALSE */
export function trueFalseDemo() {
  const q = h('div.oc-dm-big', '7 × 8 = 54');
  const yes = tile(() => [h('i.oc-dm-v', '✓'), 'TRUE']), no = tile(() => [h('i.oc-dm-x', '✕'), 'FALSE'], '.is-win');
  return demoBox('oc-demo-tf', [q, h('div.oc-dm-grid', yes.el, no.el), cap('BE SURE · ', h('b', 'WRONG COSTS POINTS'))], anims => {
    appear(q, 80, anims);
    appear(yes.el, 420, anims); appear(no.el, 500, anims);
    press(no.el, 1240, anims);
    loop(no.hot, [[0, { opacity: 0 }], [1290, { opacity: 0 }], [1350, { opacity: 1 }], [1640, { opacity: 1 }], [1780, { opacity: 0 }]], anims);
    lit(no.ok, 1660, anims);
  });
}

/** QUICK MATH: 2 + 3 × 4 — the × part lights first, 14 is typed */
export function mathDemo() {
  const mul = h('b.oc-dm-mul', '3 × 4'), glow = h('i.oc-dm-mulglow');
  const digits = ['1', '4'].map(d => h('b', d)), q = h('b.oc-dm-ghost', '?'), ok = h('span.oc-dm-ok');
  const slot = h('span.oc-dm-slot', q, h('span.oc-dm-digits', digits), ok);
  const sum = h('div.oc-dm-sum', h('b', '2'), h('b', '+'), h('span.oc-dm-mulbox', glow, mul), h('b', '='), slot);
  return demoBox('oc-demo-ma', [sum, cap('MULTIPLY FIRST · ', h('b', 'TYPE THE ANSWER'))], anims => {
    appear(sum, 80, anims);
    during(glow, 620, 1280, anims, 120);
    loop(q, [[0, { opacity: 1 }], [1380, { opacity: 1 }], [1440, { opacity: 0 }], [2990, { opacity: 0 }]], anims);
    digits.forEach((d, i) => drop(d, 1420 + i * 240, anims));
    lit(ok, 1960, anims);
  });
}

/** CLOSEST CALL: two guesses on the line, the answer drops between them — the closer one lights */
export function closestDemo() {
  const q = h('div.oc-dm-q', 'How tall is the Eiffel Tower?');
  const pin = (cls, at, name, v) => h(`span.oc-dm-pin${cls}`, { style: { left: `${at}%` } }, h('small', name), h('b', v), h('i'));
  const you = pin('.is-you', 34, 'YOU', '310 m'), maya = pin('', 80, 'MAYA', '390 m'), ans = pin('.is-ans', 47, 'ANSWER', '330 m'), ok = h('span.oc-dm-ok');
  you.append(ok);
  const line = h('div.oc-dm-line', h('i.oc-dm-rail'), you, maya, ans);
  return demoBox('oc-demo-cc', [q, line, cap('BEST GUESS · ', h('b', 'CLOSEST WINS'))], anims => {
    appear(q, 80, anims);
    appear(line, 300, anims);
    appear(you, 620, anims); appear(maya, 860, anims);
    drop(ans, 1420, anims);
    lit(ok, 1880, anims);
  });
}

/** UNSCRAMBLE: R O Z E → Z E R O, a letter a tap */
export function unscrambleDemo() {
  const WORD = 'ZERO', MIX = 'ROZE';
  const slots = [...WORD].map(c => h('span.oc-dm-let.is-slot', h('b', c)));
  const keys = [...MIX].map(c => h('span.oc-dm-let', h('b', c)));
  const ok = h('span.oc-dm-ok');
  const top = h('div.oc-dm-lets', slots, ok);
  return demoBox('oc-demo-us', [top, h('div.oc-dm-lets.is-keys', keys), cap('TAP THE LETTERS ', h('b', 'IN ORDER'))], anims => {
    appear(top, 60, anims);
    keys.forEach((k, i) => appear(k, 120 + i * 60, anims));
    [...WORD].forEach((c, i) => {
      const t = 720 + i * 330, k = keys[MIX.indexOf(c)];
      press(k, t, anims);
      loop(k.firstChild, [[0, { opacity: 1 }], [t + 60, { opacity: 1 }], [t + 120, { opacity: 0.14 }], [2990, { opacity: 0.14 }]], anims);
      drop(slots[i].firstChild, t + 70, anims);
    });
    lit(ok, 2090, anims);
  });
}

/** SPELLCHECK: four spellings, one is right */
export function spellDemo() {
  const T = ['SEPERATE', 'SEPARATE', 'SEPARETE', 'SEPPARATE'].map((t, i) => tile(t, i === 1 ? '.is-win' : ''));
  return demoBox('oc-demo-sp', [h('div.oc-dm-grid', T.map(t => t.el)), cap('ONE IS SPELLED RIGHT · ', h('b', 'TAP IT'))], anims => {
    T.forEach((t, i) => appear(t.el, 80 + i * 110, anims));
    press(T[1].el, 1200, anims);
    loop(T[1].hot, [[0, { opacity: 0 }], [1250, { opacity: 0 }], [1310, { opacity: 1 }], [1600, { opacity: 1 }], [1740, { opacity: 0 }]], anims);
    lit(T[1].ok, 1620, anims);
  });
}

/** TIMELINE: tap them from the first to the last — 1 2 3 4 */
export function timelineDemo() {
  const ROWS = [['Television', 3], ['The wheel', 1], ['The internet', 4], ['The telephone', 2]];
  const rows = ROWS.map(([name, n]) => { const num = h('b.oc-dm-num', String(n)); return { n, num, ok: h('span.oc-dm-ok'), el: h('span.oc-dm-row.is-win', h('span.oc-dm-sock', num), h('b', name)) }; });
  rows.forEach(r => r.el.append(r.ok));
  const dir = h('div.oc-tl-dir.oc-dm-dir', h('span.oc-tl-end', h('b', '1'), 'EARLIEST'), h('i.oc-tl-rail'), h('span.oc-tl-end.is-to', h('b', '4'), 'LATEST'));
  return demoBox('oc-demo-tl', [dir, h('div.oc-dm-rows', rows.map(r => r.el))], anims => {
    appear(dir, 60, anims);
    rows.forEach((r, i) => appear(r.el, 140 + i * 80, anims));
    rows.forEach(r => { const t = 620 + (r.n - 1) * 370; press(r.el, t, anims); drop(r.num, t + 70, anims); lit(r.ok, 2060 + (r.n - 1) * 50, anims); });
  });
}

/** SORT IT: a card swiped to its side, then the next the other way */
export function sortDemo() {
  const L = tile('MAMMAL', '.is-left'), R = tile('FISH', '.is-right');
  const cards = ['DOLPHIN', 'SHARK'].map(t => h('span.oc-dm-card', h('b', t)));
  return demoBox('oc-demo-so', [h('div.oc-dm-grid', L.el, R.el), h('div.oc-dm-deck', cards), cap('SWIPE THE CARD ', h('b', '— OR TAP ITS SIDE'))], anims => {
    appear(L.el, 60, anims); appear(R.el, 140, anims);
    const go = (card, a, b, dx, side) => {
      const IN = { opacity: 0, transform: 'translateY(16px) scale(0.9)' }, AT = { opacity: 1, transform: 'none' }, OUT = { opacity: 0, transform: `translateX(${dx}px) translateY(-14px) rotate(${dx > 0 ? 9 : -9}deg)` };
      loop(card, [[0, IN], [a, IN], [a + 180, AT], [b, AT], [b + 300, OUT], [2990, OUT]], anims);
      const ring = h('span.oc-demo-tap'); card.append(ring);
      loop(ring, [[0, S0], [b - 160, S0], [b - 80, { opacity: 0.95, transform: 'scale(0.8)' }], [b + 160, { opacity: 0.8, transform: 'scale(0.8)' }], [b + 260, { opacity: 0, transform: 'scale(0.9)' }]], anims);
      during(side.ok, b + 200, b + 680, anims);
    };
    go(cards[0], 260, 900, -84, L);
    go(cards[1], 1400, 2040, 84, R);
  });
}

/** MEMORY SEQUENCE: three lights, then a finger on the same three */
export function memoryDemo() {
  const SEQ = [0, 4, 5];
  const nodes = Array.from({ length: 9 }, (_, i) => { const on = h('i.oc-dm-node-on'), ok = h('i.oc-dm-node-ok'); return { on, ok, el: h('span.oc-dm-node', { class: SEQ.includes(i) ? 'is-win' : null }, on, ok) }; });
  const watch = h('b', 'REMEMBER'), rep = h('b', 'NOW REPEAT');
  return demoBox('oc-demo-me', [h('div.oc-dm-mode', watch, rep), h('div.oc-dm-nodes', nodes.map(n => n.el))], anims => {
    during(watch, 40, 1140, anims); during(rep, 1280, 2700, anims);
    const on = new Map();
    SEQ.forEach((i, k) => on.set(i, 200 + k * 320));
    nodes.forEach((n, i) => { if (on.has(i)) during(n.on, on.get(i), on.get(i) + 220, anims, 50); });
    SEQ.forEach((i, k) => { const t = 1420 + k * 330; press(nodes[i].el, t, anims); lit(nodes[i].ok, t + 60, anims); });
  });
}

/** COLOR CLASH: RED written in blue → the word BLUE (the one rule: TAP THE TEXT COLOR) */
export function clashDemo() {
  const C = { red: STROOP_COLORS.red.hex, blue: STROOP_COLORS.blue.hex, green: STROOP_COLORS.green.hex, yellow: STROOP_COLORS.yellow.hex };
  const word = h('div.oc-dm-clash', { style: { color: C.blue } }, 'RED');
  const T = [['RED', 'green'], ['BLUE', 'yellow'], ['GREEN', 'blue'], ['YELLOW', 'red']].map(([t, c], i) => { const x = tile(t, i === 1 ? '.is-win' : ''); x.hot.remove(); x.el.firstChild.style.color = C[c]; return x; });
  const rule = h('div.oc-dm-rule', 'TAP THE ', h('b', 'TEXT COLOR'));
  const tell = cap('THE TEXT IS BLUE → ', h('b', 'TAP BLUE'));
  return demoBox('oc-demo-ccl', [rule, word, h('div.oc-dm-grid', T.map(t => t.el)), tell], anims => {
    appear(rule, 60, anims);
    appear(word, 320, anims, { opacity: 0, transform: 'scale(1.2)' });
    T.forEach((t, i) => appear(t.el, 520 + i * 70, anims));
    appear(tell, 1000, anims);
    press(T[1].el, 1560, anims);
    lit(T[1].ok, 1700, anims);
  });
}

/** ODD ONE OUT: nine E's, one F */
export function oddDemo() {
  const AT = 5;
  const cells = Array.from({ length: 9 }, (_, i) => h('span.oc-dm-cell', h('b', i === AT ? 'F' : 'E')));
  const ok = h('span.oc-dm-ok');
  cells[AT].append(ok);
  return demoBox('oc-demo-od', [h('div.oc-dm-cells', cells), cap('TAP THE ONE ', h('b', 'THAT IS DIFFERENT'))], anims => {
    cells.forEach((c, i) => appear(c, 60 + i * 40, anims));
    press(cells[AT], 1360, anims);
    lit(ok, 1430, anims);
  });
}

/** QUICK COUNT: the shapes flash, they are gone — HOW MANY triangles? 3 */
export function countDemo() {
  const CELLS = ['tri', 'dot', 'tri', 'sq', 'dot', 'tri', 'sq', 'dot'];
  const shapes = h('div.oc-dm-shapes', CELLS.map(s => shapeEl(s)));
  const ask = h('div.oc-dm-ask', 'HOW MANY ', shapeEl('tri'), ' ?');
  const T = ['2', '3', '4', '5'].map((t, i) => tile(t, i === 1 ? '.is-win' : ''));
  const step = h('div.oc-dm-count', h('div.oc-dm-flash', shapes), h('div.oc-dm-then', ask, h('div.oc-dm-grid.is-four', T.map(t => t.el))));
  return demoBox('oc-demo-qc', [step, cap('THEY VANISH — ', h('b', 'COUNT FAST'))], anims => {
    during(shapes, 120, 1100, anims, 40);
    during(ask, 1300, 2700, anims);
    T.forEach((t, i) => during(t.el, 1360 + i * 40, 2700, anims));
    press(T[1].el, 1960, anims);
    lit(T[1].ok, 2040, anims);
  });
}

/** SIGNAL LOCK: WAIT… — the flash — a finger at once: 218 ms */
export function reflexDemo() {
  const wait = h('b.oc-dm-wait', 'WAIT…'), flash = h('span.oc-dm-goflash', h('b', 'TAP!')), ms = h('b.oc-dm-ms', '218', h('small', ' ms'));
  const pad = h('div.oc-dm-pad', wait, flash, ms);
  return demoBox('oc-demo-rx', [pad, cap('TOO EARLY = ', h('b', 'A MISS'))], anims => {
    during(wait, 60, 1180, anims);
    during(flash, 1240, 1560, anims, 30);
    press(pad, 1460, anims);
    during(ms, 1640, 2700, anims, 120);
  });
}

/** the demo for a type (null = none: DUMB LUCK's odds board explains itself) */
const DEMOS = {
  pattern: patternDemo, missinglink: linkDemo, higherlower: hlDemo, rewire: wireDemo, compass: compassDemo,
  trivia: triviaDemo, truefalse: trueFalseDemo, math: mathDemo, closest: closestDemo, unscramble: unscrambleDemo, spellcheck: spellDemo, timeline: timelineDemo,
  sortit: sortDemo, memory: memoryDemo, stroop: clashDemo, oddone: oddDemo, count: countDemo, reflex: reflexDemo,
};
export const demoFor = type => (DEMOS[type] ? DEMOS[type]() : null);
