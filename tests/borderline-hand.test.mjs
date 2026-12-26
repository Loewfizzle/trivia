// BORDERLINE — YOUR FINGERS MOVE THE GLOBE (js/games/borderline/hand.js): the limits, the pinch's middle, the way back, the ring; for all 147 countries on three pages
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WIDE, askPose, spacePose, eyeOf, spot, ground, between } from '../js/games/borderline/camera.js';
import { limitsOf, createHand, place, ringed, ringWide, NEAR, BACK, GLIDE, HOME } from '../js/games/borderline/hand.js';
import { stopOf } from '../js/games/borderline/maps.js';
import { STOPS } from '../js/games/borderline/questions.js';
import { inEurope } from '../js/games/borderline/choices.js';
import { createHint, HINT, HINT_KEY } from '../js/games/borderline/hint.js';
import { tall } from '../js/games/borderline/look.js';

const maps = JSON.parse(readFileSync(new URL('../assets/borderline/maps.json', import.meta.url))), codeOf = n => Object.keys(maps.countries).find(k => maps.countries[k][1] === n);
const headOf = key => { const f = readFileSync(new URL(`../assets/borderline/c/${key}.bin`, import.meta.url)); return stopOf(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)).head; };
const PAGES = [{ w: 402, h: 700, top: 56, bottom: 505 }, { w: 375, h: 667, top: 56, bottom: 469 }, { w: 430, h: 932, top: 56, bottom: 693 }], heads = new Map(STOPS.map(s => [s.key, headOf(s.key)]));
const made = new Map(), limits = (key, v) => { const id = `${key} ${v.w}`; if (!made.has(id)) { const s = STOPS.find(q => q.key === key), H = heads.get(key), space = spacePose(v.w, v.h, 0.3, 0.2); made.set(id, limitsOf(H, askPose(H, v, { space, must: s.countries.slice(1).map(n => maps.countries[codeOf(n)][0]), km: inEurope(key) ? WIDE.europe : WIDE.far }), v, space, tall(H.r, H.rings.length))); } return made.get(id); };
const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), at = (g, p, v) => spot(g, eyeOf(p), p, v.w, v.h);
/** the country as drawn (every point of its frame, on the ground and on its step), really on the free page and on the side of the globe that is seen */
const whole = (L, p, v) => { const B = L.box(p); return !!B && B[0] > -0.4 && B[1] < v.w + 0.4 && B[2] > v.top - 0.4 && B[3] < v.bottom + 0.4 && B[4] > 0; };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
/** a drag or a pinch, sixty frames a second: `f(u)` → [[x, y], …] the fingers at u = 0 … 1 */
function gesture(H, t, f, ms, each = () => {}, n = Math.round(ms / 16)) { f(0).forEach(([x, y], i) => H.down(i + 1, x, y, t)); let p = H.frame(t); for (let i = 1; i <= n; i++) { const k = ms * i / n; f(k / ms).forEach(([x, y], i) => H.move(i + 1, x, y, t + k)); p = H.frame(t + k); each(p, t + k); } return [p, t + ms]; }
const lift = (H, t, n = 1) => { for (let i = 1; i <= n; i++) H.up(i, t); };

test('THE LIMITS: in to 0.6 of the start, or until the country fills the free page (Canada and Russia); out to the whole globe, whole on the free page', () => {
  for (const v of PAGES) { const full = []; for (const s of STOPS) {
    const L = limits(s.key, v), d = L.start.dist, name = `${s.key} ${v.w}`; assert.ok(L.least >= d * NEAR - 1e-9 && L.least <= d, name); if (L.least > d * NEAR * 1.001) full.push(s.key); assert.ok(L.most >= spacePose(v.w, v.h, 0, 0).dist - 1e-9 && L.most > d, name); assert.ok(whole(L, L.start, v), `${name}: the start`);
    const p = L.centred(L.most); assert.ok(whole(L, p, v) && whole(L, L.centred(L.least), v), name); for (const [x, y] of [[v.w / 2, v.top + 1], [v.w / 2, v.bottom - 1], [1, (v.top + v.bottom) / 2], [v.w - 1, (v.top + v.bottom) / 2]]) assert.equal(ground(p, x, y, v.w, v.h), null, `${name}: the sky all round the globe`); assert.ok(p.tilt === L.start.tilt);
  } assert.ok(full.includes('canada') && full.includes('russia') && full.length < 12, `${v.w}: ${full}`); }
});
test('AT NO PLACE THAT CAN BE REACHED does a country leave the free page: every country, three pages, dragged to all sides and pinched in and out anywhere, beyond the limits too; nothing jumps on the way', () => {
  for (const v of PAGES) for (const s of STOPS) {
    const L = limits(s.key, v), H = createHand(); let t = 0; H.open(L, L.start); H.frame(t); let was = at(L.c, L.start, v);
    const see = (p, most = 90) => { assert.ok(whole(L, p, v), `${s.key} ${v.w}: ${L.box(p).map(n => n.toFixed(2))} at ${(p.dist / L.start.dist).toFixed(2)}`); const c = at(L.c, p, v); assert.ok(apart(c, was) < most, `${s.key} ${v.w}: a jump of ${apart(c, was).toFixed(0)}`); was = c; };
    for (let n = 0; n < 7; n++) {
      const x = 40 + rnd() * (v.w - 80), y = v.top + 20 + rnd() * (v.bottom - v.top - 40), a = rnd() * 6.28, far = 100 + rnd() * 220, two = n % 2 === 1, k = n === 1 ? 0.06 : n === 3 ? 5 : 0.3 + rnd() * 3, r0 = 60, dx = Math.cos(a), dy = Math.sin(a);
      const [, t1] = gesture(H, t, two ? u => [1, -1].map(q => [x + dx * r0 * q * k ** u + 30 * u, y + dy * r0 * q * k ** u]) : u => [[x + dx * far * u, y + dy * far * u]], 260, p => see(p, 40), 80); lift(H, t1, two ? 2 : 1); for (t = t1; t < t1 + 480; t += 16) see(H.frame(t)); const p = H.frame(t);
      assert.ok(p.dist >= L.least * 0.999 && p.dist <= L.most * 1.001 && L.fine(p, { ...L.soft, face: L.soft.face - 0.01 }), `${s.key} ${v.w}: back inside the limits`); assert.equal(p.tilt, L.start.tilt);
    }
  }
});
test('THE GROUND STICKS: to one finger, and to the middle of two; a pinch keeps its middle, whatever the fingers do', () => {
  const v = PAGES[0]; for (const key of ['slovenia', 'rwanda', 'qatar', 'iceland', 'newzealand', 'brazil']) {
    const L = limits(key, v), H = createHand(); H.open(L, L.start); H.frame(0); const g = ground(L.start, 150, 240, v.w, v.h); const [p] = gesture(H, 0, u => [[150 + 40 * u, 240 + 30 * u]], 200); assert.ok(apart(at(g, p, v), [190, 270]) < 0.5, `${key}: ${at(g, p, v)}`); assert.ok(H.used); lift(H, 400); H.frame(1000);
    const q = H.frame(1000) || p, m = ground(q, 200, 260, v.w, v.h); const [z] = gesture(H, 1000, u => [[200 - 50 * 0.75 ** u, 260], [200 + 50 * 0.75 ** u, 260]], 200); assert.ok(apart(at(m, z, v), [200, 260]) < 0.5 && Math.abs(z.dist / q.dist - 1 / 0.75) < 0.01, `${key}: the pinch ${at(m, z, v)} ${z.dist / q.dist}`);
  }
});
test('BEYOND A LIMIT the globe follows a third of the way and is back in 200 ms; the glide after a finger is over in 250 ms; one finger of two lifted, a third one, a new one in the middle of a glide: nothing jumps', () => {
  const v = PAGES[0], L = limits('slovenia', v), H = createHand(); H.open(L, L.start); H.frame(0); const [p, t] = gesture(H, 0, u => [[200 - 80 * 0.25 ** u, 280], [200 + 80 * 0.25 ** u, 280]], 300); const want = L.start.dist * 4; if (want < L.most) assert.ok(Math.abs(p.dist / want - 1) < 0.02);
  const H2 = createHand(); H2.open(L, L.start); H2.frame(0); const [q, t2] = gesture(H2, 0, u => [[200 - 30 * 3 ** u, 280], [200 + 30 * 3 ** u, 280]], 300), least = L.least; assert.ok(Math.abs(Math.log(q.dist / least) / Math.log(L.start.dist / 3 / least) - 1 / 3) < 0.02, `${q.dist} ${least}`); lift(H2, t2, 2); H2.frame(t2 + BACK - 20); assert.ok(H2.busy()); assert.ok(Math.abs(H2.frame(t2 + BACK).dist / least - 1) < 1e-6);
  let was = at(L.c, p, v); const near = (z, w) => { const c = at(L.c, z, v); assert.ok(apart(c, was) < 17, `${w}: ${apart(c, was)}`); was = c; }; H.up(1, t); near(H.frame(t), 'one lifted'); H.move(2, 230, 280, t + 16); near(H.frame(t + 16), 'the other goes on'); H.move(2, 238, 280, t + 32); H.move(2, 246, 280, t + 48); near(H.frame(t + 48), 'on'); H.up(2, t + 50); near(H.frame(t + 66), 'the glide'); assert.ok(H.busy());
  H.down(3, 100, 200, t + 90); const a = H.frame(t + 90); near(a, 'a finger in the glide'); assert.deepEqual(H.frame(t + 160), a, 'it stands still under it'); H.down(4, 200, 200, t + 170); H.down(5, 250, 300, t + 180); H.move(3, 300, 400, t + 200); near(H.frame(t + 200), 'a third finger'); assert.equal(H.busy(), false); lift(H, t + 300, 5);
  const [b, tb] = gesture(H, t + 400, u => [[100 + 60 * u, 200]], 160), c0 = at(L.c, b, v); H.up(1, tb); const c1 = at(L.c, H.frame(tb + GLIDE), v), c2 = at(L.c, H.frame(tb + GLIDE + 100), v); assert.ok(apart(c0, c1) > 10, 'it glides on'); assert.ok(apart(c1, c2) < 1e-6 && !H.busy(), 'and stands');
});
test('THE WAY BACK: from anywhere to the start, to the number, straight over the page, by ratio, slowing, in 280 ms or in what is left; a finger still down does nothing until it is lifted; a finger that lies there when the choices come takes over without a jump', () => {
  for (const v of PAGES) for (const s of STOPS) {
    const L = limits(s.key, v), H = createHand(); H.open(L, L.start); H.frame(0); const k = 0.1 + rnd() * 2, [p, t] = gesture(H, 0, u => [[150 - 40 * k ** u, 250 + 60 * u], [240 + 40 * k ** u, 250 + 60 * u]], 200); H.close(t); H.move(1, 20, 80, t + 10); let was = Infinity, c = at(L.c, p, v); const home = at(L.c, L.start, v);
    for (let u = 0; u < HOME; u += 20) { const q = H.frame(t + u); assert.ok(whole(L, q, v), `${s.key} ${v.w} on the way back ${L.box(q)}`); const e = Math.abs(Math.log(q.dist / L.start.dist)) + apart(at(L.c, q, v), home) / 100; assert.ok(e <= was + 1e-6, `${s.key}: never away from it`); assert.ok(apart(at(L.c, q, v), c) < 130); c = at(L.c, q, v); was = e; }
    assert.deepEqual(H.frame(t + HOME), { ...L.start }); assert.equal(H.frame(t + HOME + 16), null); H.open(L, L.start); H.frame(t + 900); H.move(1, 300, 400, t + 910); assert.deepEqual(H.frame(t + 920), { ...L.start }, 'it is still the old finger');
  }
  const v = PAGES[0], L = limits('rwanda', v), H = createHand(); H.down(1, 100, 200, 0); H.move(1, 160, 260, 50); assert.equal(H.frame(60), null); H.open(L, L.start); assert.deepEqual(H.frame(70), { ...L.start }); const g = ground(L.start, 160, 260, v.w, v.h); H.move(1, 180, 280, 80); assert.ok(apart(at(g, H.frame(90), v), [180, 280]) < 0.5);
  H.close(100); H.frame(150); H.due(220, 150); const a = H.frame(150), b = H.frame(166); assert.ok(apart(at(L.c, a, v), at(L.c, b, v)) < 30); assert.deepEqual(H.frame(220), { ...L.start }, 'there when the answer is told');
  const C = createHand(true); C.open(L, L.start); C.frame(0); const [, tc] = gesture(C, 0, u => [[100 + 80 * u, 200]], 100); C.up(1, tc); const still = C.frame(tc); assert.deepEqual(C.frame(tc + 100), still, 'reduced motion: no glide'); gesture(C, 500, u => [[200 - 30 * 4 ** u, 280], [200 + 30 * 4 ** u, 280]], 100, z => assert.ok(z.dist >= L.least - 1e-9, 'no spring')); C.close(700); assert.deepEqual(C.frame(700), { ...L.start }, 'a cut back');
});
test('A CAMERA THAT STILL MOVED: a finger ends that move where it is, without a jump; the way back brings the lean back too', () => {
  const v = PAGES[0], L = limits('kenya', v), now_ = { ...L.start, tilt: L.start.tilt * 0.8, sy: L.start.sy + 0.02, dist: L.start.dist * 1.3 }, H = createHand(); H.down(1, 100, 200, 0); H.open(L, now_); const p = H.frame(0); assert.ok(apart(at(L.c, p, v), at(L.c, now_, v)) < 0.5 && Math.abs(p.tilt - now_.tilt) < 1e-9); H.move(1, 102, 200, 16); assert.ok(apart(at(L.c, H.frame(16), v), at(L.c, now_, v)) < 4); H.close(30); H.frame(40); assert.deepEqual(H.frame(30 + HOME), { ...L.start });
});
test('THE WHEEL: out and in about the mouse, never beyond a limit, and it settles', () => {
  const v = PAGES[0], L = limits('laos', v), H = createHand(); H.open(L, L.start); H.frame(0); const g = ground(L.start, 250, 220, v.w, v.h); H.wheel(250, 220, 1.2, 0); let p; for (let t = 0; t < 900; t += 16) p = H.frame(t); assert.ok(Math.abs(p.dist / L.start.dist - 1.2) < 0.01 && apart(at(g, p, v), [250, 220]) < 0.5); assert.ok(!H.busy() && H.used); for (let i = 0; i < 40; i++) H.wheel(250, 220, 1.3, 1000); for (let t = 1000; t < 2500; t += 16) { p = H.frame(t); assert.ok(whole(L, p, v)); } assert.ok(Math.abs(p.dist - L.most) < 1e-6);
});
test('THE RING: under 34 pt long or 13 short it comes, above 37 and 14.5 it goes, in between it stays as it was; round a longer one it is large; at the start nobody has one, seen from space almost everybody', () => {
  const R = WIDE.ring; assert.equal(ringed(33.9, 30, false, R), true); assert.equal(ringed(60, 12.9, false, R), true); assert.equal(ringed(35, 20, false, R), false); assert.equal(ringed(35, 20, true, R), true); assert.equal(ringed(37.1, 14.4, true, R), true); assert.equal(ringed(37.1, 14.6, true, R), false); assert.equal(ringWide(54), 68); assert.equal(ringWide(30), 0); assert.equal(ringWide(90), 104);
  for (const v of PAGES) { let far = 0; for (const s of STOPS) { const L = limits(s.key, v), size = p => { const B = L.box(p); return [Math.max(B[1] - B[0], B[3] - B[2]), Math.min(B[1] - B[0], B[3] - B[2])]; }; assert.equal(ringed(...size(L.start), false, R), false, `${s.key} ${v.w}`); if (ringed(...size(L.centred(L.most)), false, R)) far++; } assert.ok(far > 80, `${v.w}: ${far}`); }
});
test('the place that is held: exact, everywhere on the globe', () => {
  const v = PAGES[0], p = limits('kenya', v).at(5); let worst = 0; for (let i = 0; i < 400; i++) { const g = ground({ ...p, lon: rnd() * 6 - 3, lat: rnd() * 1.6 - 0.8 }, 201 + (rnd() - 0.5) * 120, 280 + (rnd() - 0.5) * 120, v.w, v.h); if (!g || Math.abs(g[1]) > 0.75) continue; const x = 201 + (rnd() - 0.5) * 100, y = 285 + (rnd() - 0.5) * 100, q = place(p, g, x, y, v), h = ground(q, x, y, v.w, v.h); worst = Math.max(worst, between(g, h)); } assert.ok(worst < 1e-6, String(worst));
});
test('THE HINT: with a country question, gone at the pick, back in the next, three questions of a game at most; for good at the first pinch or drag, on this phone; a store that throws breaks nothing', () => {
  const mem = new Map(), store = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) }, A = createHint({ store }); assert.equal(A.words(0), HINT.touch); assert.equal(A.words(0), HINT.touch); assert.equal(A.words(null), null); assert.equal(A.words(1), HINT.touch); assert.equal(A.words(2), HINT.touch); assert.equal(A.words(3), null); assert.equal(A.words(2), HINT.touch); A.fresh(); assert.equal(A.words(0), HINT.touch);
  A.learned(); assert.equal(A.words(0), null); assert.equal(mem.get(HINT_KEY), '1'); assert.equal(createHint({ store }).words(0), null); assert.equal(createHint({ mouse: true }).words(0), HINT.mouse); const B = createHint({ store: { getItem() { throw new Error('private'); }, setItem() { throw new Error('private'); } } }); assert.equal(B.words(0), HINT.touch); B.learned(); assert.equal(B.words(0), null);
});
