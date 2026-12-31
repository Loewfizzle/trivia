// THE PASSWORD — NORDHOUSE (the owner, Dec 30 — docs/password.md "NORDHOUSE"): the second day look, the parts a unit test can hold (the browser's half: tests/integration/password-nordhouse.mjs).
// Every day here is a FIXED one: no test turns red every other day.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { FROM, themeOf, THEMES } from '../js/games/password/themes.js';
import { NH_PICS, NH_SIGN, NH_FRAME, NH_HEADS, NH_FILES, NH_BED, NH_TAKES, NH_LIFE } from '../js/games/password/nordhouse-set.js';
import { PICS, FILES, PX_PT } from '../js/games/password/art.js';
import { SET_BYTES } from '../js/games/password/sfx-set.js';
import { fitOf, dayScene, trayOf, tagOf, tagBoxOf, slideOf, sunDownOf, nhEndFitOf, NH_END } from '../js/games/password/fit.js';
import { SUN, CLOUDS, GLITTER, OWL, FRAME, waveAt, waveFrames, sunWay, cloudFrames, gullAt, gullFits, gullFrames, glowAt, glowFrames, glintFrames, flecks, owlAt } from '../js/games/password/nh-life.js';
import { MELT, MELT_STILL, shareAt, meltFrames } from '../js/games/password/dissolve.js';
import { streakDay, dayStartAt, dayOf, dayNum } from '../js/core/streak.js';

const at = p => new URL(`../${p}`, import.meta.url), read = p => readFileSync(at(p), 'utf8');
const SIZES = [[402, 874, 59], [402, 714, 0], [390, 844, 47], [390, 664, 0], [430, 932, 59]];

test('themeOf: every second day from the first one, by the run\'s own day', () => {
  const F = 'd20261230', t = d => themeOf(d, F);
  assert.equal(t(F), 'nordhouse'); assert.equal(t('d20261231'), 'japan'); assert.equal(t('d20270101'), 'nordhouse', 'over New Year'); assert.equal(t('d20270102'), 'japan');
  for (const d of ['d20261229', 'd20261228', 'd20200101']) assert.equal(t(d), 'japan', `${d}: before the first day`);
  for (let n = dayNum(F), i = 0; i < 800; i++) assert.equal(t(dayOf(n + i)), i % 2 ? 'japan' : 'nordhouse', dayOf(n + i));   // (two years, a leap day, both clock changes)
  // 4 am in New York turns the day
  const turn = dayStartAt('d20261231'); assert.equal(t(streakDay(turn - 1000)), 'nordhouse', '3:59 am: still the beach'); assert.equal(t(streakDay(turn + 1000)), 'japan');
  for (const d of [null, undefined, '', 'today', 'd2026123', 42]) assert.equal(t(d), 'japan', String(d));
});
test('THE SWITCH (set once, Dec 31): the two day looks take turns from January 1, 2027, a day each', () => {
  assert.equal(FROM, 'd20270101'); const of = d => themeOf(d), n = dayNum(FROM);
  assert.equal(of('d20261231'), 'japan', 'the day before'); assert.equal(of('d20270101'), 'nordhouse', 'the first day'); assert.equal(of('d20270102'), 'japan', 'the day after'); assert.equal(of('d20270103'), 'nordhouse');
  for (let i = 1; i < 200; i++) assert.equal(of(dayOf(n - i)), 'japan', dayOf(n - i));
  for (let i = 0; i < 1500; i++) assert.equal(of(dayOf(n + i)), i % 2 ? 'japan' : 'nordhouse', dayOf(n + i));   // (four years: leap day, clock changes)
  // 4 am in New York turns it, wherever the phone is; a run keeps ITS day
  const turn = dayStartAt(FROM); assert.equal(new Date(turn).toISOString(), '2027-01-01T09:00:00.000Z'); assert.equal(of(streakDay(turn - 1)), 'japan', '3:59:59 am'); assert.equal(of(streakDay(turn)), 'nordhouse', '4:00 am');
  const next = dayStartAt('d20270102'); assert.equal(of(streakDay(next - 1)), 'nordhouse', 'still the beach at 3:59 the night after'); assert.equal(of(streakDay(next)), 'japan');
});
test('the share picture + the ticket wear the look of the run\'s OWN day, never today\'s', () => {
  const s = read('js/games/password/share.js'); assert.match(s, /themeOf\(/); assert.doesNotMatch(s, /themeOf\([^)]*(Date\.now|new Date|todayNow)/);
});

test('the table is what lies on disk; nothing of the practice board ships; each file at most 500 KB', () => {
  const disk = readdirSync(at('assets/password-nordhouse')).sort(); assert.deepEqual(disk, Object.keys(NH_FILES).sort());
  for (const f of disk) assert.equal(statSync(at(`assets/password-nordhouse/${f}`)).size, NH_FILES[f], f);
  assert.ok(!disk.some(f => /board|cover/.test(f)));
  assert.deepEqual(readdirSync(at('audio/sfx/password-nordhouse')).sort(), ['campfire.mp3', 'one.mp3', 'out.mp3', 'owl.mp3', 'waves.mp3', 'win.mp3']);
  for (const f of ['waves', 'campfire', 'owl']) assert.ok(statSync(at(`audio/sfx/password-nordhouse/${f}.mp3`)).size <= 500 * 1024, f);
  const bed = ['waves', 'campfire', 'owl'].reduce((s, f) => s + statSync(at(`audio/sfx/password-nordhouse/${f}.mp3`)).size, 0) / 1024; assert.ok(bed <= 850, `the background: ${bed.toFixed(0)} KB`);
  assert.deepEqual(Object.keys(NH_BED).sort(), ['campfire', 'owl', 'waves']); assert.deepEqual(Object.keys(NH_TAKES).sort(), ['one', 'out', 'win']);
});
test('THE BUDGET, both looks: a run at most 1,100 KB high / 640 KB low, its short sounds in it, the background sound not', () => {
  const nh = low => Object.entries(NH_FILES).filter(([f]) => /-blur|^wood\.|^heads|^cloud-|^gull/.test(f) || /-2x/.test(f) === low).reduce((s, [, b]) => s + b, 0) / 1024;
  const own = ['one', 'win', 'out'].reduce((s, f) => s + statSync(at(`audio/sfx/password-nordhouse/${f}.mp3`)).size, 0) / 1024, jp = low => ['garden', 'shrine-path', 'shrine-gate', 'plaque'].reduce((s, f) => s + FILES[`${f}${low ? '-2x' : ''}.webp`], 0) / 1024 + ['garden-blur', 'shrine-path-blur', 'life', 'heads', 'signs'].reduce((s, f) => s + FILES[`${f}.webp`], 0) / 1024;
  for (const [n, v, cap] of [['nordhouse high', nh(false) + own, 1100], ['nordhouse low', nh(true) + own, 640], ['japan high', jp(false), 1100], ['japan low', jp(true), 640]]) assert.ok(v <= cap, `${n}: ${v.toFixed(0)} KB`);
  assert.ok(SET_BYTES > 0);
});
test('one row a look: its own files only, the names the code asks for, by night the same', () => {
  const J = THEMES.japan, N = THEMES.nordhouse, urls = T => JSON.stringify([T.pics['front-day'], T.pics['back-day'], T.sign, T.frame, T.heads]);
  assert.ok(!/password-nordhouse/.test(urls(J))); assert.ok(!/assets\/password\//.test(urls(N))); assert.equal(J.pics, PICS);
  for (const k of ['front-night', 'back-night']) assert.equal(N.pics[k], PICS[k], k);
  for (const st of ['front', 'back']) for (const k of ['cols', 'rows', 'w', 'h', 'foot', 'frame']) assert.deepEqual(NH_PICS[`${st}-day`][k], PICS[`${st}-day`][k], `${st} ${k}: the board, the tiles + the tray where they are`);
  assert.deepEqual(N.names, ['THE BEACH', 'THE BONFIRE']); assert.deepEqual(J.names, ['THE GARDEN', 'THE SHRINE']);
  assert.deepEqual(Object.keys(J).filter(k => !(k in N)), []); assert.equal(NH_SIGN.plank.join(), '285,480,720,120'); assert.equal(NH_HEADS.cap > 0, true); assert.ok(NH_FRAME.box && NH_FRAME.inside);
  const sfx = read('js/games/password/sfx.js'); assert.match(sfx, /pwSfxBytes = \(look, own = false\) => S\.bytes\(pwFilesOf\(look\)\.filter\(f => !\(own && DAY_ONLY\.includes\(f\)\)\)\)/, 'no gate, bell, koto on a Nordhouse day');
});

test('the painting slides up on a short page: the fire, the owl, the sign + the tag whole, the sun clear of BACK, the foot always covered', () => {
  for (const [W, H, safeT] of [...SIZES, [820, 1180, 24]]) {
    const f = fitOf({ W, H, safeT, safeB: safeT ? 34 : 0 }), id = `${W}×${H}`, d = dayScene(f), q = d.c / PX_PT, up = slideOf(f), y = v => (v - up) * q, tray = trayOf(f).y;
    assert.ok(up >= 0 && y(2796) >= H - 0.01, `${id}: covered to the foot`);
    if (W < 500) {
      assert.ok(y(1995) <= tray + 0.5, `${id}: the fire's stones over the tray (${y(1995).toFixed(1)} of ${tray.toFixed(1)})`); assert.ok(y(665) >= safeT, `${id}: the owl's head on the screen`);
      const T = THEMES.nordhouse, t = tagOf(f, 'back-day', T), b = tagBoxOf(f, 'back-day', { T }), left = W / 2 - b.w * b.back / 2, stones = d.x + 326 * q;
      assert.ok(left > stones, `${id}: the tag never touches the stones (${(left - stones).toFixed(1)} pt)`); assert.ok(t.y + b.h < tray, `${id}: the tag whole over the tray`);
      const sx = d.x + 204 * q, sy = y(532 + sunDownOf(f)), gap = Math.hypot(sx - 32, sy - (safeT + 32)) - 20 - 70 * q; assert.ok(gap > 2, `${id}: the sun clear of BACK (${gap.toFixed(1)} pt)`); assert.ok(sunDownOf(f) <= 66, `${id}: never lower than the approved picture lets it sink`);
    }
  }
  assert.equal(sunDownOf(fitOf({ W: 402, H: 874, safeT: 59, safeB: 34 })), 0); assert.equal(sunDownOf(fitOf({ W: 402, H: 714 })), 0);
});
test('the end screen: the owner\'s sizes at 402 wide, everything inside the board at every size', () => {
  assert.deepEqual({ ...NH_END }, { cap: 28, num: 56, label: 13, line: 17, word: 17 });
  for (const [W, H, safeT] of [...SIZES, [375, 548, 0]]) for (const rows of [[1, 1], [3, 2], [6, 6], [2, 6], [6]]) for (const crack of [true, false]) {
    const f = fitOf({ W, H, safeT, safeB: safeT ? 34 : 0 }), k = f.s / PX_PT, e = nhEndFitOf({ w: NH_FRAME.inside[2] * k, h: NH_FRAME.inside[3] * k, s: f.s, rows, crack });
    assert.ok(e.used <= e.room + 0.5, `${W}×${H} ${rows}: ${e.used.toFixed(0)} of ${e.room.toFixed(0)}`); assert.ok(e.cell >= 11, `${W}×${H} ${rows}: a square ${e.cell}`);
  }
  const f = fitOf({ W: 402, H: 874, safeT: 59, safeB: 34 }), e = nhEndFitOf({ w: 280, h: 330, s: f.s, rows: [3, 2] }), r = f.s * 430 / 402;
  for (const [k, v] of [['title', 28], ['num', 56], ['label', 13], ['line', 17], ['word', 17]]) assert.ok(Math.abs(e[k] - v * r) < 0.01, k);
});

test('the tag at the bonfire never touches the fire\'s stones (they reach to 333 picture px), in play + with the countdown', () => {
  for (const [W, H, safeT] of [...SIZES, [375, 548, 0]]) for (const end of [false, true]) {
    const f = fitOf({ W, H, safeT, safeB: safeT ? 34 : 0 }), d = dayScene(f), B = tagBoxOf(f, 'back-day', { end, T: THEMES.nordhouse }), w = B.w * B.back, left = f.ox + (430 * f.s - w) / 2 + B.dx, stones = d.x + 333 * d.c / PX_PT;
    assert.ok(left - stones >= 2, `${W}×${H}${end ? ' end' : ''}: ${(left - stones).toFixed(1)} pt`); assert.ok(left + w < W - 40, `${W}×${H}: inside the screen`);
  }
});
test('the dissolve: the owner\'s times, opacity only, eased at both ends, never backwards', () => {
  assert.deepEqual([MELT.glow, MELT.away, MELT.one.melt, MELT.one.ms, MELT.one.board, MELT.in, MELT.one.keys, MELT.one.done, MELT.two.end, MELT.two.in], [320, 300, 700, 2600, 2150, 300, 2450, 3300, 2620, 350]);
  assert.equal(MELT.one.melt + MELT.one.ms, MELT.one.done); assert.ok(MELT.cut >= MELT.glow + MELT.away && MELT.cut < MELT.one.melt, 'the boards change unseen');
  const F = meltFrames(); assert.equal(F[0].opacity, '0.0000'); assert.equal(F.at(-1).opacity, '1.0000'); assert.ok(F.every(f => Object.keys(f).sort().join() === 'offset,opacity'));
  for (let i = 1; i < F.length; i++) assert.ok(Number(F[i].opacity) >= Number(F[i - 1].opacity)); assert.ok(Number(F[1].opacity) < 0.01 && Number(F.at(-2).opacity) > 0.99, 'both ends'); assert.equal(shareAt(0.5), 0.5);
  assert.deepEqual([MELT_STILL.away, MELT_STILL.in, MELT_STILL.one.ms, MELT_STILL.two.in], [160, 160, 160, 160]); assert.ok(MELT_STILL.one.keys < MELT.one.keys);
});
test('the background: the beach = the waves · the bonfire = the fire + the owl, never both; the owl after 11 s, then every 40 to 70 s', async () => {
  const s = read('js/games/password/bed.js'), { nhMixOf, nhRestOf, NH } = await import(`data:text/javascript,${encodeURIComponent(s.slice(s.indexOf('export const TIMES'), s.indexOf('export function createBed')).replace(/\/\*\* \(the second table[\s\S]*$/, ''))}`);
  assert.deepEqual(nhMixOf('beach'), { waves: 1, campfire: 0, owl: 0 }); assert.deepEqual(nhMixOf('woods'), { waves: 0, campfire: 1, owl: 1 }); assert.deepEqual(nhMixOf(null), { waves: 0, campfire: 0, owl: 0 });
  assert.equal(NH.first, 11); assert.equal(nhRestOf(0), 40); assert.equal(nhRestOf(1), 70); assert.ok(NH_BED.waves.loop && NH_BED.campfire.loop && !NH_BED.owl.loop);
});

test('the skin: the wood is a picture, no pill, only opacity + transform move; by night nothing of it', () => {
  const css = read('css/password.css'), i = css.indexOf('NORDHOUSE (the second DAY look'), block = css.slice(i, css.indexOf('/* the ticket sheet', i)); assert.ok(i > 0 && block.length > 2000);
  assert.doesNotMatch(block, /border-radius/); assert.doesNotMatch(block, /@keyframes|filter:|blend-mode/);
  for (const m of block.matchAll(/transition: ([^;]+);/g)) assert.match(m[1], /^(none|(transform|opacity) )/, m[1]);
  for (const c of ['#1b120c', '#a58463', '#8a6a4c', '#1c110b', '#f6e3b4', '#d9c7a0', '#7a3f1e', '#c98a55', '#2a2440', '#141c30', 'opacity: 0.45', 'opacity: 0.3;']) assert.ok(block.includes(c), c);
  assert.ok(css.includes('#ff9a8c'), 'a missed word');
});
test('THE FINAL SOUNDS (Dec 31): the owner\'s levels by the phone meter; no guitar left in the credits', () => {
  assert.equal(NH_BED.waves.median, -38.8); assert.equal(NH_BED.owl.top, -24.3); assert.equal(NH_BED.campfire.top, -26.9); assert.deepEqual([NH_TAKES.one.phone, NH_TAKES.win.phone, NH_TAKES.out.phone], [-21.9, -20.3, -26.9]);
  assert.ok(NH_BED.waves.len === 46 && NH_BED.owl.len < 4); for (const [n, b] of [...['waves', 'campfire', 'owl'].map(n => [n, NH_BED[n].bytes]), ...['one', 'win', 'out'].map(n => [n, NH_TAKES[n].bytes])]) assert.equal(statSync(at(`audio/sfx/password-nordhouse/${n}.mp3`)).size, b, n);
  const c = read('js/ui/credits.js'); assert.ok(!c.split('\n').some(l => /THE PASSWORD/.test(l) && /guitar/i.test(l))); assert.match(c, /THE PASSWORD’s campfire \+ owl', by: 'Sound effects generated with ElevenLabs'/);
});

// ---- RUN B: WHAT MOVES (nh-life.js), its pure half
test('A SOUND\'S ADDRESS CARRIES ITS CONTENT: `v` = the file\'s md5 in all six rows, and both players ask for it (a phone keeps a sound for good under its address)', () => {
  for (const [n, r] of [...Object.entries(NH_BED), ...Object.entries(NH_TAKES)]) assert.equal(r.v, createHash('md5').update(readFileSync(at(`audio/sfx/password-nordhouse/${n}.mp3`))).digest('hex').slice(0, 8), `${n}.mp3: ?v= is its content (python -P -E scripts/password-nordhouse/build.py - --versions)`);
  assert.match(read('js/games/password/bed.js'), /BED\[name\]\.v \? `\?v=/); assert.match(read('js/daily/sfx.js'), /ver\[file\] \? `\?v=/); assert.match(read('js/games/password/sfx.js'), /sounds: NH_SOUNDS, ver: /);
});

test('THE LIGHT BAR: nothing peach or cream is left lying over the whole screen (the look page wears the tray\'s colour, the cover goes, the wash is hidden)', () => {
  const css = read('css/password.css'), tray = /\[data-th="nordhouse"\] \.pw-tray-body \{ background: linear-gradient\([^)]*(#[0-9a-f]{6})\)/.exec(css)[1];
  assert.equal(tray, '#0d0f11'); assert.match(read('password-look.html'), new RegExp(`<meta name="theme-color" content="${tray}">`));
  assert.match(css, /\[data-th="nordhouse"\]\[data-lk="day"\] > \.pw-wash \{ visibility: hidden; \}/);
  assert.match(read('js/games/password/view.js'), /addEventListener\('transitionend', off, \{ once: true \}\); later\(off, 1500\)/);
});

test('the waves: 16 s, up the sand in 4.2 s; the still picture = copy one at its highest; the second is half a round behind; never a third; never a jump', () => {
  const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m}: ${a} / ${b}`), top = waveAt(4.2, 0);
  for (const [k, v] of [['x', 0], ['y', 0], ['sx', 1], ['sy', 1], ['o', 1]]) near(top[k], v, 1e-9, `the still picture's ${k}`); assert.equal(waveAt(12.2, 1).o, 0, 'the second one unseen at the start');
  for (const c of [0, 1]) { const F = waveFrames(c); assert.equal(F[0].offset, 0); assert.equal(F.at(-1).offset, 1); assert.equal(F[0].opacity, '0.0000'); assert.equal(F.at(-1).opacity, '0.0000', 'it is gone when it starts anew');
    for (const f of F) assert.deepEqual(Object.keys(f).sort(), ['offset', 'opacity', 'transform']); for (let q = 0.05; q <= 16; q += 0.05) { const a = waveAt(q - 0.05, c), b = waveAt(q, c); assert.ok(Math.abs(a.y - b.y) < 0.02 && Math.abs(a.o - b.o) < 0.08, `no jump at ${q.toFixed(2)}`); } }
  let peaks = 0; for (let t = 0; t < 160; t += 0.1) for (const c of [0, 1]) { const q = (t + c * 8) % 16; if (q < 4.2 && q + 0.1 >= 4.2) peaks++; } assert.equal(peaks, 20, 'one wave every 8 s');
  assert.match(waveFrames(0).find(f => Math.abs(f.offset - 4.2 / 16) < 1e-9).transform, /^translate\(0\.000%, -?0\.000%\) scale\(1\.00000, 1\.00000\)$/);
});
test('the sun: from where it rests on this screen down to 66 px, never lower, in 150 s', () => {
  assert.equal(SUN.s, 150); for (const [W, H, safeT] of SIZES) { const f = fitOf({ W, H, safeT, safeB: safeT ? 34 : 0 }); assert.ok(sunWay(f) >= 0 && Math.abs(sunDownOf(f) + sunWay(f) - 66) < 1e-9, `${W}×${H}`); }
  const css = read('css/password.css'); assert.match(css, /\.pw-sun \{[^}]*transition: transform 1\.6s cubic-bezier\(0\.35, 0, 0\.6, 1\)/); assert.equal(SUN.down, 1600); assert.equal(SUN.ease, 'cubic-bezier(0.35, 0, 0.6, 1)', 'LOCKED OUT: css and the moving sun on one curve'); assert.deepEqual([SUN.clip, SUN.box, SUN.set], [NH_PICS['front-day'].sun.clip[3], NH_PICS['front-day'].sun.box[3], NH_PICS['front-day'].sun.down], 'the picture\'s own numbers'); assert.match(css, /\.is-dusk\[data-stage="front"\] \.pw-sun \{ transform: translateY\(41\.67%\); \}/);
});
test('the clouds are gone before they reach a pine; the gull stays under BACK, clear of the sign, gone by x 900, and never flies on a short page', () => {
  for (const [C, right] of [[CLOUDS[0], 0.932], [CLOUDS[1], 0.893]]) { const [x0, x1, y, w, , o, v, fade, at] = C, F = cloudFrames(C); assert.ok(x1 + w * right <= 855, `its right end at ${(x1 + w * right).toFixed(0)}`); assert.equal(F.at(-1).opacity, 0); assert.equal(F[0].opacity, o); assert.ok(x0 + w * right < 0, 'it comes in from outside'); assert.ok(at > x0 && at < x1 - fade); assert.ok([9, 14].includes(v) && y < 300); }
  for (let t = 0; t <= 13; t += 0.05) { const g = gullAt(t); assert.ok(g.y + 90 < 480 && g.y > 200, `the sign: ${g.y}`); if (g.x < 175 && g.x + 150 > 0) assert.ok(g.y >= 353, `BACK at ${t.toFixed(1)}: ${g.y.toFixed(0)}`); if (g.x + 150 > 899.9) assert.ok(g.o < 0.01); }
  assert.ok(gullAt(0).x + 150 < 0); const F = gullFrames(); assert.equal(F.at(-1).offset, 1); assert.ok(F.at(-2).offset - 13 / 34 < 1e-9); assert.equal(Number(F.at(-1).opacity), 0);
  for (const [W, H, safeT, want] of [[402, 874, 59, true], [390, 844, 47, true], [390, 844, 0, true], [430, 932, 59, true], [402, 714, 0, false], [390, 664, 0, false], [820, 1180, 24, false], [1440, 900, 0, false]]) assert.equal(gullFits(fitOf({ W, H, safeT, safeB: 0 })), want, `${W}×${H}`);
});
test('the owl: 5.9 s, its pictures in order, one stands between the turns, the last melt away; at rest nothing is drawn (the painting\'s eyes are open)', () => {
  const O = NH_LIFE.owl; assert.equal(O.len, 5.875); assert.equal(owlAt(0), null); assert.equal(owlAt(5.875), null); assert.equal(owlAt(-3), null); assert.deepEqual([OWL.first, ...OWL.rest], [5, 7, 13]);
  let was = 0; for (let u = 0.01; u < O.len; u += 0.01) { const [a, b, k, all] = owlAt(u); assert.ok(a >= was && b >= a && b - a <= 1 && b < 31 && k >= 0 && k <= 1 && all >= 0 && all <= 1, `${u}`); was = a; }
  assert.ok(owlAt(0.01)[3] < 0.02 && owlAt(5.86)[3] < 0.02, 'in + out softly'); for (let u = 2.4; u < 5.28; u += 0.01) assert.equal(owlAt(u)[2], 0, 'its head turns picture by picture: never two eyes side by side'); assert.ok(owlAt(0.77)[2] > 0, 'the blink melts'); assert.equal(owlAt(3)[0], owlAt(4.5)[0], 'one picture stands while it looks away'); assert.equal(O.hi.n, 31);
});
test('no steps() anywhere in what moves (Safari would play it on the page\'s own thread); each keyframe list is transform + opacity', () => {
  const code = read('js/games/password/nh-life.js').split('\n').filter(l => !/^\s*(\/\/|\*|\/\*\*)/.test(l)).join('\n'); assert.doesNotMatch(code, /steps\(/);
  for (const F of [waveFrames(0), waveFrames(1), ...CLOUDS.map(cloudFrames), gullFrames(), glintFrames(), glowFrames()]) for (const f of F) assert.ok(Object.keys(f).every(k => ['offset', 'transform', 'opacity'].includes(k)));
});
test('the glow + the glitter: soft, closed, opacity only; the fire: 30 pictures, 10 a second, at most 30 draws a second', () => {
  assert.ok(Math.abs(glowAt(0) - glowAt(12)) < 1e-9); for (const f of [...glowFrames(), ...glintFrames()]) { assert.deepEqual(Object.keys(f).sort(), ['offset', 'opacity']); assert.ok(f.opacity >= 0 && f.opacity <= 1.06); }
  assert.equal(GLITTER.rounds.length, 5); assert.equal(new Set(GLITTER.rounds.map(r => r[0])).size, 5); for (const f of flecks) assert.ok(f.x - f.w >= GLITTER.box[0] && f.x + f.w <= GLITTER.box[0] + GLITTER.box[2] && f.y > 623, 'whole on its canvas, on the water');
  assert.deepEqual([NH_LIFE.fire.hi.n, NH_LIFE.fire.hi.fps, NH_LIFE.fire.lo.n, NH_LIFE.fire.box.join(), NH_LIFE.owl.box.join()], [30, 10, 24, '96,1592,150,356', '1125,655,165,235']); assert.ok(FRAME.every(v => v >= 31 && v <= 50));
});
test('what moves lies in its own scene\'s layer and stops where it must', () => {
  const v = read('js/games/password/view.js'), n = read('js/games/password/nh-life.js'), sc = read('js/games/password/scene.js');
  assert.match(sc, /if \(live\) try \{ live\.dress\(name/); assert.match(v, /life\.run\(ending \|\| shut \? null : at, \{ over: !!flying \|\| !pic\.startsWith\(stageOf\(run\)\) \}\)/); assert.match(v, /sting\(\); life\.run\(null\);/); assert.match(v, /life\.dusk\(dusk\)/); assert.match(v, /life\.ahead\(\)/); assert.match(v, /life\.free\(\)/);
  assert.match(n, /if \(!p \|\| still\(\) \|\| !fit\) return;/); assert.doesNotMatch(n, /getBoundingClientRect|clientWidth|offsetWidth|mixBlend|filter:|style\.filter/); assert.equal(THEMES.japan.life, true); assert.equal(THEMES.nordhouse.life, 'nordhouse');
});

test('the day the screen dresses for: the run in flight\'s, else the one started, asked before the start; another look in the answer = one fresh mount', () => {
  const j = read('js/daily/judge.js'); assert.match(j, /expects\(\) \{ const t = todayNow\(\); return rd\.asked\(\) \|\| \(t && t\.startedDay && t\.startedDay\[game\]\) \|\| null; \}/); assert.match(j, /asked = judge\.expects\(\);/);
  const v = read('js/games/password/view.js'); assert.match(v, /themeOf\(d\)/); assert.match(v, /api\.unmount\(\); finished = doneScore = shareH = day = null; api\.mount\(e, s, r\); return true;/);
});
test('THE LOOK PAGE: hidden, linked from nowhere, no server, nothing saved; the credits are on the served page', () => {
  const html = read('password-look.html'); assert.match(html, /noindex, nofollow/); assert.match(html, /Storage\.prototype\.setItem = /); assert.match(html, /startsWith\('\/api'\)/); assert.ok(html.indexOf('Storage.prototype') < html.indexOf('type="module"'));
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', '404.html', 'manifest.webmanifest', 'sw.js', 'vercel.json', 'js/config.js', 'js/app.js', 'js/ui/credits.js']) assert.doesNotMatch(read(f), /password-look/i, f);
  assert.doesNotMatch(read('js/games/password/look-page.js') + read('js/games/password/fake-judge.js'), /fetch\([^)]*\/api|initFirebase|localStorage/);
  assert.match(read('scripts/serve.mjs'), /path === '\/password-look'/); assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/password-look', /);
  const c = read('js/ui/credits.js'); for (const s of ['Lac Butgenbach, Belgique', 'Flavien Gillié', 'https://archive.org/details/aporee_55366_63266', 'National Park', 'Public Domain Mark 1.0', 'THE PASSWORD’s campfire', 'THE PASSWORD’s Nordhouse']) assert.ok(c.includes(s), s);
});
