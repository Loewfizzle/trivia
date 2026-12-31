// NOTHING CUT OFF (the owner, Dec 24 — docs/coastclear.md "THE SHORT PAGE"; js/daily/foot.js): the rules + where they are switched on. A painted daily is laid
// out only in the height the phone really shows. The boxes, the taps, the shrinking window, the way back: tests/integration/daily-tall.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEMES } from '../js/games/password/themes.js';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { mayPress, TAIL_MS } from '../js/daily/end-keys.js';
import { seenHeight, footColour, veiled, shortBy, reportText, keepFoot, FOOT } from '../js/daily/foot.js';
import { FOOT_COLOURS } from '../js/daily/foot-colours.js';
import { cleanReport, reportRoute } from '../api/_lib/log-pure.js';
import { groupReports } from '../js/admin/groups.js';

const src = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), code = p => src(p).replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
const ON = ['js/games/coastclear/view.js', 'js/games/glow/daily-run.js', 'js/games/password/view.js'];   // THE LIST: who keeps to the window

test('NOTHING CUT OFF: the smaller of the window + the visual viewport wins — never more than the layer, a rounding is nothing', () => {
  assert.equal(seenHeight({ layer: 812, inner: 812, visual: 812 }), 0, 'the layer is the window: its own height');
  assert.equal(seenHeight({ layer: 874, inner: 812, visual: 874 }), 812);
  assert.equal(seenHeight({ layer: 874, inner: 874, visual: 812 }), 812);
  assert.equal(seenHeight({ layer: 874, inner: 812, visual: 500 }), 500);
  assert.equal(seenHeight({ layer: 812, inner: 874, visual: 874 }), 0, 'never taller than the layer');
  assert.equal(seenHeight({ layer: 874, inner: 873.4, visual: 873.4 }), 0);
  assert.equal(seenHeight({ layer: 874, inner: NaN, visual: undefined }), 0);
  assert.equal(seenHeight(), 0);
});

test('NOTHING CUT OFF: no painted daily, no daily kit file, places anything by the SCREEN (screen.height · 100lvh); the old stretch is gone', () => {
  assert.ok(!existsSync(new URL('../js/daily/tall.js', import.meta.url)));
  const files = [];
  const walk = d => { for (const e of readdirSync(new URL(`../${d}`, import.meta.url), { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else if (p.endsWith('.js')) files.push(p); } };
  for (const d of ['js/daily', 'js/games/coastclear', 'js/games/password', 'js/games/glow']) walk(d);
  for (const f of [...files, 'css/coastclear.css', 'css/password.css', 'css/glow.css', 'css/daily.css']) {
    const s = code(f);
    assert.ok(!/fillScreen/.test(s), f);
    if (f !== 'js/daily/foot.js') { assert.ok(!/\blvh\b|\d+lvh/.test(s), `${f}: lvh`); assert.ok(!/screen\.height/.test(s), `${f}: screen.height`); }
  }
  // (foot.js reads both for the REPORT only: neither ever reaches a style)
  const F = code('js/daily/foot.js'), styles = [...F.matchAll(/(?:stage|over|root)\.style[^;]*;/g)].map(m => m[0]);
  assert.ok(styles.length >= 3); for (const s of styles) assert.ok(!/screen|lvh/.test(s), s);
});

test('NOTHING CUT OFF: on in the three painted dailies — called once at the mount, undone at the unmount; no frame loop, no import but its colours', () => {
  for (const f of ON) { const s = src(f); assert.equal((s.match(/= keepFoot\(/g) || []).length, 1, f); assert.match(s, /if \(foot\) \{ foot\.off\(\); foot = null; \}/, f); assert.match(s, /foot\.paint\(/, f); assert.match(s, /footColour\('/, f); }
  const s = code('js/daily/foot.js');
  assert.deepEqual([...s.matchAll(/from '([^']+)'/g)].map(m => m[1]), ['./foot-colours.js']); assert.ok(!/requestAnimationFrame|setInterval/.test(s));
  for (const r of [null, undefined, {}, { closest: () => null }]) assert.doesNotThrow(() => { const k = keepFoot(r); k.paint('#fff'); k.off(); });
});

test('THE STRIP\'S COLOUR: every painted picture has its row of colours; the one where the screen cuts it', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(FOOT_COLOURS).map(([g, v]) => [g, Object.keys(v)])), { coastclear: ['night', 'day'], password: ['front-night', 'back-night'], glow: ['night', 'day'] });
  for (const [g, v] of Object.entries(FOOT_COLOURS)) for (const [k, row] of Object.entries(v)) {
    const c = row.split(' '); assert.equal(c.length, 33, `${g} ${k}`); for (const x of c) assert.match(x, /^#[0-9a-f]{6}$/);
    assert.equal(footColour(g, k), c[32]); assert.equal(footColour(g, k, 5000), c[32]); assert.equal(footColour(g, k, 0), c[0]); assert.equal(footColour(g, k, 752), c[2]);
  }
  assert.equal(veiled('#3c143c', [3, 4, 8, 0.58]), '#1b0b1e'); assert.equal(veiled('', [0, 0, 0, 1]), '');
  const css = src('css/glow.css'), veil = src('js/games/glow/fit.js');   // (the veil's numbers = the css's own; ONE copy, the daily's + ANY TIME's)
  for (const v of ['3, 4, 8, 0.58', '40, 28, 16, 0.42']) { assert.ok(css.includes(`rgba(${v})`), v); assert.ok(veil.includes(`[${v}]`), v); }
  const any = src('js/games/glowany/view.js'), final = /const FINAL_VEIL = \[([^\]]*)\];/.exec(any)[1];
  assert.ok(css.includes(`.ga-final { position: absolute; inset: 0; z-index: 8; display: flex; flex-direction: column; background: rgba(${final})`), 'the end of a match'); for (const f of ['daily-run.js', '../glowany/view.js']) { const t = src(`js/games/glow/${f}`); assert.match(t, /import \{[^}]*END_VEIL[^}]*\} from '\.\/fit\.js'|import \{ END_VEIL \} from '\.\.\/glow\/fit\.js'/, f); assert.doesNotMatch(t, /const END_VEIL/, f); }
  // THE PASSWORD by day (THE JAPANESE MORNING, Dec 27): its foot is the key tray, so the strip is ONE constant = the tray's last colour
  const pv = src('js/games/password/view.js'), foot = THEMES.japan.foot;   // (NORDHOUSE, Dec 30: a day look's own = its row in themes.js)
  assert.ok(src('css/password.css').includes(`background: linear-gradient(#2a0f0c, #150706 30%, ${foot})`), 'the tray ends in it');
  assert.ok(src('css/password.css').includes(`background: linear-gradient(#1c1f23, #15181b 38%, ${THEMES.nordhouse.foot})`), 'NORDHOUSE\'s too');
  assert.match(pv, /foot\.paint\(isDay\(\) \? TH\.foot : footColour\('password', pic,/); assert.equal(footColour('password', 'front-day'), '');
  assert.equal(footColour('glow', 'dusk'), ''); assert.equal(footColour('nope', 'day'), '');
});

const app = { iphone: true, standalone: true, sw: 402, sh: 874, vw: 402, inner: 812 };
test('THE PHONE\'S OWN NUMBERS: only an upright iPhone\'s home-screen app, 8 pt or more short', () => {
  assert.equal(shortBy(app), 62); assert.equal(shortBy({ ...app, sw: 430, sh: 932, vw: 430, inner: 873 }), 59); assert.equal(shortBy({ ...app, inner: 874 - FOOT.short }), 8);
  for (const o of [{ inner: 874 }, { inner: 867 }, { standalone: false }, { iphone: false }, { vw: 874 }, { sw: 874, sh: 402, vw: 874 }, { inner: NaN }]) assert.equal(shortBy({ ...app, ...o }), 0, JSON.stringify(o));
  assert.equal(shortBy(), 0);
});

test('THE PHONE\'S OWN NUMBERS: one row in /admin\'s phone reports, readable, nothing about the player', () => {
  const read = { s: 3.1, inner: 812, visual: 812, top: 0, screen: '402 × 874', vh: 812, dvh: 812, svh: 812, lvh: 874, safe: '62 0 34 0', layer: '0 0 402 × 812', game: '0 0 402 × 812' };
  const text = reportText({ gap: 62, ios: '26.1', build: 'abc1234', reads: [read, { ...read, s: 3.9 }], life: { back: 2, backAgo: 40, keyboard: 1 } });
  for (const w of ['62 pt', 'iOS 26.1', 'abc1234', 'innerHeight 812', 'visual 812 + 0', 'screen 402 × 874', 'dvh 812', 'svh 812', 'lvh 874', 'vh 812', 'safe 62 0 34 0', 'at 3.1 s', 'at 3.9 s', 'background: 2 ×, last 40 s ago', 'keyboard shown: 1 ×']) assert.ok(text.includes(w), `${w}\n${text}`);
  assert.match(reportText({ gap: 62 }), /background: no · a keyboard shown: no/);
  assert.deepEqual(cleanReport({ kind: 'shortpage', text }), { kind: 'shortpage', text }); assert.equal(reportRoute({ kind: 'shortpage', text }), 'row');
  assert.equal(groupReports([{ id: 'a', kind: 'shortpage', at: 1, text }])[0].title, 'SHORT PAGE');
  assert.match(src('api/log.js'), /r\.kind === 'shortpage' \? 'short'/, 'its own buckets: it never eats the hang reports\'');
  assert.match(src('js/errlog.js'), /life: pageLife, report: phoneReport/);
});

// ---- TWO END SCREENS (the owner, Dec 24 — docs/games/passes/dailies-ends.md)
test('THE TAP GUARD: nothing acts before the keys are fully in + every finger has lifted once; a late click of an early press never', () => {
  assert.equal(mayPress({ open: false, early: false, sinceUp: 1e9 }), false, 'not open yet: a key, a controller, a script — nothing');
  assert.equal(mayPress({ open: true, early: true, sinceUp: 20 }), false, 'the press began before they opened: its click comes late');
  assert.equal(mayPress({ open: true, early: true, sinceUp: TAIL_MS + 1 }), true, '… later: a controller\'s B, long after that finger');
  assert.equal(mayPress({ open: true, early: false, sinceUp: 1 }), true, 'a fresh tap');
  const s = src('js/daily/end-keys.js');
  assert.match(s, /'data-end': 'share', 'data-gesture': true/); assert.match(s, /'data-end': 'back', 'data-press': true, 'data-pad': 'b'/);
  for (const [g, css] of [['coastclear', '.cc-end:not([data-armed]) .cc-mode-b { pointer-events: none; }'], ['password', '.pw-endscr:not([data-armed]) .pw-end-key { pointer-events: none; }']]) {
    const v = src(`js/games/${g}/view.js`);
    assert.equal(v.match(/guard = tapGuard\(els\.end\)/g).length, 1, g); assert.match(v, /guard\.arm\(/); assert.match(v, /if \(guard\) \{ guard\.off\(\); guard = null; \}/); assert.doesNotMatch(v, /tubeButton|endActions/, 'no site button');
    assert.ok(src(`css/${g}.css`).includes(css), g);
  }
});

const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), con = (a, b) => { const [x, y] = [lum(hex(a)), lum(hex(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
test('THE KEYS\' LABELS ≥ 4.5 : 1 on their own face', () => {
  const cc = src('css/coastclear.css'), pw = src('css/password.css'), one = (s, re) => re.exec(s)[1];
  const rows = [['COAST CLEAR SHARE', one(cc, /\[data-m="dig"\] \.cc-gl-dark \.cc-gl-t \{ color: (#\w{6})/), [one(cc, /\[data-m="dig"\] \.cc-gl-dark \.cc-gl-face \{ fill: (#\w{6})/)]],
    ['COAST CLEAR BACK', one(cc, /\[data-m="buoy"\] \.cc-gl-lit \.cc-gl-t \{ color: (#\w{6})/), [one(cc, /\[data-m="buoy"\] \.cc-gl-lit \.cc-gl-face \{ fill: (#\w{6})/)]],
    ['THE PASSWORD SHARE', one(pw, /--pw-key-ink: (#\w{6})/), [one(pw, /\.pw-key-glass \{[^}]*background: (#\w{6})/)]],
    ['THE PASSWORD BACK', one(pw, /\.pw-key\.dy-endback \{ color: (#\w{6})/), one(pw, /\.dy-endback \.pw-key-glass \{ background: radial-gradient\(([^;]*)\);/).match(/#\w{6}/g)],
    ['THE PASSWORD SHARE by day', one(pw, /--pw-key-ink: (#\w{6})/), [one(pw, /\[data-lk="day"\] \.pw-key-glass \{ --k: (#\w{6})/)]],
    ['THE PASSWORD BACK by day', one(pw, /\[data-lk="day"\] \.pw-end-kp \.dy-endback \{ color: (#\w{6})/), [one(pw, /\[data-lk="day"\] \.pw-end-kp \.dy-endback \.pw-key-glass \{ --k: (#\w{6})/)]]];
  for (const [n, ink, faces] of rows) for (const f of faces) assert.ok(con(ink, f) >= 4.5, `${n}: ${ink} on ${f} = ${con(ink, f).toFixed(2)}`);
});

test('THE PASSWORD\'s RESULT fills its panel: every length fits, the squares ≥ 18 pt on every phone (≥ 14 at 375 × 548), the words ≥ 14; two keys ≥ 54 pt inside the plate', async () => {
  const { fitOf, endFitOf, endKeysOf } = await import('../js/games/password/fit.js'), { PICS, PLATE, PX_PT } = await import('../js/games/password/art.js');
  const phones = [[375, 548, 0, 0], [375, 667, 0, 0], [390, 664, 0, 0], [390, 844, 47, 34], [402, 714, 0, 0], [402, 812, 62, 34], [402, 874, 62, 34], [430, 873, 59, 34], [430, 932, 59, 34], [1440, 900, 0, 0]];
  for (const [W, H, safeT, safeB] of phones) {
    const fit = fitOf({ W, H, safeT, safeB }), s = fit.s, k = s / PX_PT, q = endKeysOf(fit), P = PLATE.h / PX_PT * s;
    assert.ok(q.h >= 54 && q.y[0] >= 5 && q.y[1] + q.h <= P - 5 && q.y[1] >= q.y[0] + q.h + 8 && q.x > 0, `${W} × ${H}: the keys ${q.h.toFixed(1)} at ${q.y.map(v => v.toFixed(1))} of ${P.toFixed(1)}`);
    for (const [name, p] of Object.entries(PICS)) for (const rec of [false, true]) for (const crack of [true, false]) for (let a = 1; a <= 6; a++) for (let c = crack ? 1 : 0; c <= 6; c++) {
      if (!crack && (c ? c !== 6 : a !== 6)) continue;   // (locked out = the last door played took all six)
      const w = (p.cols[4] + p.w - p.cols[0]) * k + 8 * s, h = (p.rows[5] + p.h - p.rows[0]) * k + 8 * s, rows = c ? [a, c] : [a], e = endFitOf({ w, h, s, rows, crack, rec }), at = `${W} × ${H} ${name} ${rows}${crack ? '' : ' lost'}${rec ? ' not recorded' : ''}`;
      assert.ok(e.used <= e.room + 0.01, `${at}: ${e.used.toFixed(1)} in ${e.room.toFixed(1)}`);
      const wide = e.stack || rows.length === 1 ? 5 * e.cell + 4 * e.gap : 10 * e.cell + 8 * e.gap + e.door;
      assert.ok(wide <= w - 2 * e.pad + 0.01, `${at}: ${wide.toFixed(1)} wide`);
      assert.ok(e.cell >= (H < 600 ? (rec ? 13 : 14) : rec ? 15 : 18) && e.word >= 14 && e.line >= 12, `${at}: squares ${e.cell}`);
    }
  }
});
