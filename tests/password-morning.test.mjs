// THE PASSWORD — THE JAPANESE MORNING, RUN B (the owner, Dec 27 — docs/password.md "THE FLIGHTS" … "THE SHARE CARD BY DAY"): what a unit test can hold of the flights, the
// background sound, the koi, the leaves, the day's keys, the headline and the share card. The browser half: tests/integration/password-moments.mjs (the states, the switches in
// the middle of a flight) + password-look.mjs (the looks, the speed).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FLIGHT, glide, scaleAt, poseAt, framesOf, originOf } from '../js/games/password/flight.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const GLOW = Number(/REVEAL = Object\.freeze\(\{ glow: (\d+)/.exec(read('js/games/password/view.js'))[1]);
const view = read('js/games/password/view.js'), css = read('css/password.css'), day = css.slice(css.indexOf('THE JAPANESE MORNING'));

test('THE FLIGHTS: the owner\'s numbers — where they aim, how far, how long, when the light starts + is full', () => {
  const { one, two } = FLIGHT;
  assert.deepEqual([...one.aim], [630, 1100]); assert.equal(one.to, 2); assert.equal(one.ms, 1500);
  assert.deepEqual(one.light.map(t => t / one.ms), [0.35, 0.9]);
  assert.deepEqual([...two.aim], [657, 1410]); assert.equal(two.to, 3); assert.equal(two.ms, 2200); assert.equal(two.gate, 1.8); assert.equal(two.gone, 1.8);
  assert.ok(Math.abs(scaleAt('two', two.light[0]) - 1.6) < 0.01 && Math.abs(scaleAt('two', two.light[1]) - 2.8) < 0.03, 'the light starts at path 1.6, full by 2.8');
  for (const F of [one, two]) assert.ok(F.cut > F.light[1] && F.open > F.cut && F.open - F.light[1] >= 100, 'THE CUT inside the full light, held 0.1 s');
  assert.equal(FLIGHT.ui, 350); assert.equal(FLIGHT.out, 600); assert.equal(FLIGHT.most, 6000);
  // from the last tile to free keys: never longer than the night's reveal (it counts in the tie-break time)
  assert.ok(GLOW + one.open <= 2600, `${GLOW + one.open} ms`);
});

test('THE CURVE: a constant ratio (never a linear scale), eased in over the first quarter, never slower before the light has it; one picture px never jumps', () => {
  for (const k of ['one', 'two']) {
    const F = FLIGHT[k], n = 200, L = Array.from({ length: n + 1 }, (_, i) => Math.log(scaleAt(k, i / n * F.ms))), v = L.slice(1).map((x, i) => x - L[i]);
    assert.ok(Math.abs(L[0]) < 1e-12 && Math.abs(Math.exp(L[n]) - F.to) < 1e-9);
    for (let i = 1; i < n; i++) assert.ok(v[i] >= v[i - 1] - 1e-9, `${k}: never slower (${i})`);
    const flat = v.slice(n * 0.26); assert.ok(Math.max(...flat) - Math.min(...flat) < 1e-9, `${k}: an even ratio after the first quarter`);
    assert.ok(v[0] < flat[0] * 0.05, `${k}: it starts from rest`);
  }
  assert.equal(glide(0), 0); assert.equal(glide(1), 1);
});

test('NOTHING CUT, NOTHING SHOWN TWICE: the picture always covers the screen, the gate is off the screen before it goes, the light is over everything at THE CUT', () => {
  for (const k of ['one', 'two']) for (let t = 0; t <= FLIGHT[k].open; t += 10) {
    const P = poseAt(k, t); assert.ok(P.pic >= 1 && P.gate >= 1, 'only ever nearer: no picture\'s edge comes in');
    if (t >= FLIGHT[k].light[1]) assert.ok(P.wash >= 0.999, `${k} ${t}: the whole light`);
    if (t <= FLIGHT[k].light[0]) assert.equal(P.wash + P.lightOn, 0);
  }
  // the gate's posts (their inner edges at picture x 104 + 1186) have left a phone's screen before the gate starts to go
  const [ax] = FLIGHT.two.aim, at = FLIGHT.two.gone * 0.9 ** 1, g = at ** FLIGHT.two.gate;
  assert.ok(ax + (104 - ax) * g < 0 && ax + (1186 - ax) * g > 1290, 'no cut post');
  assert.equal(poseAt('two', FLIGHT.two.ms).gateOn, 0);
  assert.deepEqual(originOf('one', 3), [630, 1100], 'the aim point on a scene at 3 css px a pt');
});

test('TRANSFORM + OPACITY ONLY, baked: 40 or more keyframes, plain layers (no mask, filter or blend on what flies), the light a warm cream', () => {
  for (const k of ['one', 'two']) for (const [n, f] of Object.entries(framesOf(k))) { if (!f) continue; assert.ok(f.length >= 41, `${k} ${n}`); for (const x of f) for (const p of Object.keys(x)) assert.ok(['offset', 'transform', 'opacity'].includes(p), p); }
  assert.match(day, /\.pw-pic\.is-day \.pw-pic-top, \.pw-gate \{[^}]*transform: scale\(1\); will-change: transform; \}/, 'layers of their own from the mount, at rest an identity');
  assert.match(day, /\.pw-scene\.is-framed \.pw-pic\.is-day \.pw-pic-comp \{ -webkit-mask-image: none; mask-image: none; \}/);
  assert.doesNotMatch(read('js/games/password/flight.js').replace(/\/\/.*/g, ''), /mask|filter:|blend/i);
  assert.match(read('js/games/password/flight.js'), /d\[i\] = 255; d\[i \+ 1\] = 243; d\[i \+ 2\] = 214;/, 'the light\'s own cream (#fff3d6)');
});

test('THE END STATE ALWAYS STANDS: 6 s after the last tile whatever failed; a tap; a look change; an app switch; leaving', () => {
  assert.match(view, /t\(launch, REVEAL\.glow\);\n\s+t\(me\.stop, FLIGHT\.most\);/, 'the timer that ends every flight');
  assert.match(view, /document\.visibilityState === 'hidden' && flight\) flight\.stop\(\);/); assert.match(view, /addEventListener\('visibilitychange', onHide\)/); assert.match(view, /removeEventListener\('visibilitychange', onHide\)/);
  assert.match(view, /if \(flight && wish\(\) === 'night'\) flight\.stop\(\);\n/, 'a look change');
  assert.match(view, /if \(flight\) \{ for \(const a of flight\.anims\(\)\) a\.cancel\(\); flight = null; \}/, 'leaving');
  assert.match(view, /pwSfx\(next \? 'gate' : 'bell'\);\n\s+t\(cut, F\.cut\);/, 'word one: the gate · word two: the bell, as the flight starts');
  assert.match(view, /if \(!L\) return me\.stop\(\);/, 'no picture to fly through: the end state');
});

// ---------------------------------------------------------------- RUN B, GROUPS 2 TO 5
const { statSync, readdirSync } = await import('node:fs');
const file = p => new URL(`../${p}`, import.meta.url), src = p => readFileSync(file(p), 'utf8');
const { fitOf: FIT, trayOf: TRAY, PLATE_L: PL } = await import('../js/games/password/fit.js');

test('THE BACKGROUND SOUND: three files of its own (mono, under 500 KB each, 1,000 KB in all), at the levels the owner liked, the loops padded; never in the game\'s own sound table', async () => {
  const { BED } = await import('../js/games/password/bed-set.js');
  assert.deepEqual(readdirSync(file('audio/sfx/password-bed/')).sort(), ['birds.mp3', 'brook.mp3', 'drops.mp3']);
  let all = 0;
  for (const [k, f] of Object.entries(BED)) { const n = statSync(file(`audio/sfx/password-bed/${k}.mp3`)).size; assert.equal(n, f.bytes, k); assert.ok(n < 500 * 1024, `${k}: ${n}`); all += n; }
  assert.ok(all <= 1000 * 1024, `${Math.round(all / 1024)} KB`);
  assert.ok(Math.abs(BED.brook.median + 41) < 0.3 && Math.abs(BED.drops.top + 37) < 0.3 && Math.abs(BED.birds.top + 35) < 0.3, 'the levels of BACKGROUND.md');
  assert.ok(BED.brook.loop && BED.drops.loop && BED.brook.at === 0.25 && BED.drops.at === 0.25 && !BED.birds.loop, 'the birds are never a plain loop');
  assert.doesNotMatch(src('js/games/password/sfx.js'), /brook|drops|birds/);
  const bed = src('js/games/password/bed.js');
  assert.match(bed, /__nsAudioBeds/); assert.match(bed, /isUnlocked\(\)/); assert.match(bed, /onRebuild\(/); assert.match(bed, /onSettings\(/);
});
test('THE BACKGROUND SOUND by scene: the brook in the garden, the drops at the shrine, the birds through both, the brook out during the flight; half as loud under the end screen; a rest of 3 to 12 s', async () => {
  const s = src('js/games/password/bed.js'), at = s.indexOf('export const TIMES'), to = s.indexOf('export function createBed');
  const { mixOf, restOf, TIMES } = await import(`data:text/javascript,${encodeURIComponent(s.slice(at, to))}`);   // (its pure part: the rest needs a page)
  assert.deepEqual(mixOf('garden'), { brook: 1, drops: 0, birds: 1 }); assert.deepEqual(mixOf('flight'), { brook: 0, drops: 0, birds: 1 });
  assert.deepEqual(mixOf('shrine', true), { brook: 0, drops: 0.5, birds: 0.5 }); assert.deepEqual(mixOf(null), { brook: 0, drops: 0, birds: 0 });
  assert.equal(restOf(0), 3); assert.equal(restOf(1), 12); assert.equal(TIMES.in, 2); assert.equal(TIMES.out, 0.6);
});
test('THE KOI: used as they were tried: never closer than 56 pt over a whole round, always in the pond; water only where the tray leaves some', async () => {
  const K = await import('../js/games/password/koi.js'), s = src('js/games/password/life.js');
  assert.match(s, /len: Object\.freeze\(\[74, 66\]\), alpha: 1, density/); assert.match(src('scripts/password-pack/pack.py'), /\(20, 90, 100\)\), \.10\)/);   // (THE KOI READ: not faded, a light tint)
  assert.match(s, /oy: POND\.y/);
  assert.equal(typeof K.drawKoi, 'function');
  const P = K.TRACK.pts, L = K.lengthOf(K.TRACK), on = q => { const u = (((q / L) % 1) + 1) % 1 * 600, i = Math.floor(u), a = P[i % 600], b = P[(i + 1) % 600]; return [a[0] + (b[0] - a[0]) * (u - i), a[1] + (b[1] - a[1]) * (u - i)]; }, spine = (j, t, len) => Array.from({ length: 11 }, (_, i) => on(K.sOf(K.TRACK, j, t) - i * len / 10));
  let near = 1e9; for (let t = 0; t < 400; t += 0.5) { const a = spine(0, t, 74), b = spine(1, t, 66); for (const p of a) for (const q of b) near = Math.min(near, Math.hypot(p[0] - q[0], p[1] - q[1])); }
  assert.ok(Math.round(near) >= 56, `the two never closer than ${near.toFixed(1)} pt`);
  assert.ok(P.every(([x, y]) => x > 8 && x < 394 && y > 505 && y < 655), 'the round stays inside its window');
  const w = s.slice(s.indexOf('const WATER'), s.indexOf('/** PURE: a ring')).replace('export const hasWater', 'const hasWater');
  const F = await import('../js/games/password/fit.js'), { PX_PT } = await import('../js/games/password/art.js');
  const hasWater = new Function('trayOf', 'dayScene', 'PX_PT', `${w}; return hasWater;`)(F.trayOf, F.dayScene, PX_PT);
  for (const [W, H, on] of [[402, 874, true], [402, 812, true], [390, 844, true], [430, 932, true], [1440, 900, true], [375, 667, false], [375, 548, false]]) assert.equal(hasWater(FIT({ W, H })), on, `${W} x ${H}`);
});
test('A LEAF: in its side strip, it only falls, lies down at its end, fades; transform + opacity are all it moves', async () => {
  const s = src('js/games/password/life.js'), at = s.indexOf('export function leafWay'), to = s.indexOf('export function createLife');
  const { leafWay } = await import(`data:text/javascript,${encodeURIComponent(s.slice(at, to))}`);
  for (const how of ['water', 'ground', 'air']) for (const side of [-1, 1]) for (let i = 0; i < 12; i++) {
    const x = side < 0 ? 402 - 18 - i * 0.8 : 18 + i * 0.8, w = leafWay({ x, side, y0: 66, y1: 590, fall: 6 + i / 12, how, turn: i % 2 ? 1 : -1, r: i / 12 }), F = w.frames;
    assert.ok(F.every(f => Math.min(f.X, 402 - f.X) <= 46 && Math.min(f.X, 402 - f.X) >= 6), `${how} ${side}: ${F.map(f => f.X.toFixed(0))}`);
    for (let j = 1; j < F.length; j++) assert.ok(F[j].Y >= F[j - 1].Y - 1.2, `${how}: never up`);
    assert.equal(F[0].opacity, '0.000'); assert.equal(F.at(-1).opacity, '0.000'); assert.ok(w.ms >= 6000 && w.ms <= 12500);
    assert.ok(Math.max(...F.map(f => f.Y)) < 593, `${how}: never under the tray's line`);
  }
});
test('THE LEAF\'S RING opens where the leaf lies, on every screen (it once sat 10 pt over it on the owner\'s phone)', async () => {
  const s = src('js/games/password/life.js'), line = s.match(/export const onPage = .*/)[0], num = n => Number(s.match(new RegExp(`${n} = ([\\d.]+)`))[1]);
  const { onPage } = await import(`data:text/javascript,${encodeURIComponent(`const MID = ${num('MID')};\n${line}`)}`);
  // the pond's canvas lies at (tag's middle - (MID - POND.y)) on the screen: a page height p shows at tagMid - MID + p
  for (const tagMid of [540, 569, 584.5, 601]) for (const y of [560, 590, 612]) assert.ok(Math.abs(tagMid - num('MID') + onPage(y, tagMid) - y) < 1e-9);
  assert.match(s, /ringAtPt\(way\.frames\.find\([^;]*onPage\(y1 \+ 1, mid \/ k\)\)/);
});
test('THE KEYS BY DAY: like a normal iPhone keyboard: 7 pt from both sides, a letter 34.6 wide with ~4.7 between at 402, the plate\'s heights; the tap cells meet and reach the sides', async () => {
  const { dayKeyBoxes, keyBoxes } = await import('../js/games/password/keypad.js');
  for (const [W, H] of [[402, 874], [402, 812], [390, 844], [430, 932], [375, 667], [375, 548], [1440, 900]]) {
    const f = FIT({ W, H }), t = TRAY(f), left = f.ox + PL * f.s, B = dayKeyBoxes({ x: t.x, w: t.w, left, s: f.s }), z = t.w / 402, N = keyBoxes(), at = b => left + b.face[0];
    assert.equal(B.length, 28);
    for (let r = 0; r < 3; r++) {
      const row = B.filter(b => b.row === r), a = row[0], e = row.at(-1);
      if (r !== 1) { assert.ok(Math.abs(at(a) - t.x - 7 * z) < 0.05, `${W}: row ${r} left`); assert.ok(Math.abs(at(e) + e.face[2] - (t.x + t.w - 7 * z)) < 0.05, `${W}: row ${r} right`); }
      assert.ok(Math.abs(left + a.cell[0] - t.x) < 0.01 && Math.abs(left + e.cell[0] + e.cell[2] - t.x - t.w) < 0.01, 'the cells reach the sides');
      for (let i = 1; i < row.length; i++) { assert.ok(Math.abs(row[i].cell[0] - row[i - 1].cell[0] - row[i - 1].cell[2]) < 0.01, 'the cells meet'); const g = row[i].face[0] - row[i - 1].face[0] - row[i - 1].face[2]; assert.ok(Math.abs(g - 4.7 * z) < 0.05, `the gap ${g}`); }
      assert.ok(Math.abs((at(a) + at(e) + e.face[2]) / 2 - t.x - t.w / 2) < 0.05, 'centred');
    }
    const q = B.find(b => b.k === 'Q'); assert.ok(Math.abs(q.face[2] / z - 34.57) < 0.1, `${q.face[2]}`);
    B.forEach((b, i) => { assert.ok(Math.abs(b.face[1] - N[i].face[1] * f.s) < 1e-6 && Math.abs(b.face[3] - N[i].face[3] * f.s) < 1e-6, 'the same height'); assert.ok(b.cell[2] >= 32 && b.cell[3] >= 38, `${W} x ${H} ${b.k}: ${b.cell[2]} x ${b.cell[3]}`); });
  }
});
test('THE HEADLINE + THE CARD by day: the lettering is a picture over the real text; the card\'s panel covers under 60 %, the gate whole above it; the ticket sheet untouched', async () => {
  const css = src('css/password.css'), card = src('js/games/password/end-card.js'), sh = src('js/games/password/share.js');
  assert.match(css, /\.pw-screen\[data-lk="day"\]\.has-heads \.pw-endscr \.pw-end-t::before/); assert.match(card, /h\('h2\.pw-end-t', headline\(run\)\)/);
  const m = sh.match(/DAY_CARD = Object\.freeze\(\{ from: (\d+), panel: Object\.freeze\(\[(\d+), (\d+), (\d+), (\d+)\]\), gate: Object\.freeze\(\[(\d+), (\d+)\]\)/).slice(1).map(Number), k = 1080 / 860;
  assert.ok(m[3] * m[4] <= 0.6 * 1080 * 1350); assert.ok((m[5] - m[0]) * k > 0 && (m[6] - m[0]) * k <= m[2], 'the gate whole, over the panel'); assert.ok(m[2] + m[4] <= 1350 && m[1] + m[3] <= 1080);
});
