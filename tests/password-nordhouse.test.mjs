// THE PASSWORD — NORDHOUSE (the owner, Dec 30 — docs/password.md "NORDHOUSE"): the second day look, the parts a unit test can hold (the browser's half: tests/integration/password-nordhouse.mjs).
// Every day here is a FIXED one: no test turns red every other day.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { FROM, themeOf, THEMES } from '../js/games/password/themes.js';
import { NH_PICS, NH_SIGN, NH_FRAME, NH_HEADS, NH_FILES, NH_BED, NH_TAKES } from '../js/games/password/nordhouse-set.js';
import { PICS, FILES, PX_PT } from '../js/games/password/art.js';
import { SET_BYTES } from '../js/games/password/sfx-set.js';
import { fitOf, dayScene, trayOf, tagOf, tagBoxOf, slideOf, sunDownOf, nhEndFitOf, NH_END } from '../js/games/password/fit.js';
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
test('NORDHOUSE IS OFF in this run: no day at all wears it', () => {
  assert.equal(FROM, null); for (let i = 0; i < 400; i++) assert.equal(themeOf(dayOf(dayNum('d20261228') + i)), 'japan');
});

test('the table is what lies on disk; nothing of the practice board ships; each file at most 500 KB', () => {
  const disk = readdirSync(at('assets/password-nordhouse')).sort(); assert.deepEqual(disk, Object.keys(NH_FILES).sort());
  for (const f of disk) assert.equal(statSync(at(`assets/password-nordhouse/${f}`)).size, NH_FILES[f], f);
  assert.ok(!disk.some(f => /board|cover/.test(f)));
  assert.deepEqual(readdirSync(at('audio/sfx/password-nordhouse')).sort(), ['campfire.mp3', 'one.mp3', 'out.mp3', 'owl.mp3', 'waves.mp3', 'win.mp3']);
  for (const f of ['waves', 'campfire', 'owl']) assert.ok(statSync(at(`audio/sfx/password-nordhouse/${f}.mp3`)).size <= 500 * 1024, f);
  const bed = ['waves', 'campfire', 'owl'].reduce((s, f) => s + statSync(at(`audio/sfx/password-nordhouse/${f}.mp3`)).size, 0) / 1024; assert.ok(bed <= 830, `the background: ${bed.toFixed(0)} KB (about 800)`);
  assert.deepEqual(Object.keys(NH_BED).sort(), ['campfire', 'owl', 'waves']); assert.deepEqual(Object.keys(NH_TAKES).sort(), ['one', 'out', 'win']);
});
test('THE BUDGET, both looks: a run at most 1,100 KB high / 640 KB low, its short sounds in it, the background sound not', () => {
  const nh = low => Object.entries(NH_FILES).filter(([f]) => /-blur|^wood\.|^heads/.test(f) || /-2x/.test(f) === low).reduce((s, [, b]) => s + b, 0) / 1024;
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
  assert.doesNotMatch(block, /border-radius/); assert.doesNotMatch(block, /@keyframes|filter:/);
  for (const m of block.matchAll(/transition: ([^;]+);/g)) assert.match(m[1], /^(none|(transform|opacity) )/, m[1]);
  for (const c of ['#1b120c', '#a58463', '#8a6a4c', '#1c110b', '#f6e3b4', '#d9c7a0', '#7a3f1e', '#c98a55', '#2a2440', '#141c30', 'opacity: 0.45', 'opacity: 0.3;']) assert.ok(block.includes(c), c);
  assert.ok(css.includes('#ff9a8c'), 'a missed word');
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
