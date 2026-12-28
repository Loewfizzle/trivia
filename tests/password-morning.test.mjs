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
