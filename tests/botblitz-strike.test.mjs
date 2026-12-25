// BOT BLITZ P4C — STORM WORLD's lightning (docs/botblitz.md "STORM WORLD"): when, which, where; the picture only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { createStorm, flickerOf, cloudOf, STORM, FOOT } from '../js/games/botblitz/strike.js';
import { ZONES } from '../js/games/botblitz/look.js';

const DT = 1 / 60;
const watch = (S, secs, calm) => { const L = []; let bolt = 0, cloud = 0, was = 0, ups = []; for (let i = 0; i < secs * 60; i++) { const t = i * DT; S.frame(t, calm); if (S.fresh) L.push({ t, kind: S.kind, x: S.x, flip: S.flip }); if (S.bolt > was + 0.2) ups.push(t); was = S.bolt; bolt = Math.max(bolt, S.bolt); cloud = Math.max(cloud, S.cloud); } return { L, bolt, cloud, ups }; };

test('A STRIKE: every 5 to 8 s, every third one the clouds alone, all three bolts, never in the middle behind the score, never the same bolt twice running, sometimes mirrored', () => {
  const { L } = watch(createStorm(), 1800); assert.ok(L.length > 220, `${L.length}`);
  for (let i = 1; i < L.length; i++) assert.ok(L[i].t - L[i - 1].t > STORM.min - 0.03 && L[i].t - L[i - 1].t < STORM.max + 0.03);
  L.forEach((s, i) => { assert.equal(s.kind < 0, i % 3 === 2); assert.ok(Math.abs(s.x - 0.5) >= 0.24 && s.x >= 0.1 && s.x <= 0.9, `${s.x}`); });
  const B = L.filter(s => s.kind >= 0); for (let i = 1; i < B.length; i++) assert.notEqual(B[i].kind, B[i - 1].kind);
  for (const k of [0, 1, 2]) assert.ok(B.filter(s => s.kind === k).length > B.length / 5); assert.ok(B.some(s => s.flip) && B.some(s => !s.flip));
  for (const s of B) { const foot = s.x + (s.flip ? -1 : 1) * FOOT[s.kind] * 0.17; assert.ok(foot > 0.02 && foot < 0.98 && Math.abs(foot - 0.5) > 0.2, `${s.kind} at ${foot}`); }
});

test('ONE FLICKER: on, half, on, gone in 0.35 s; the clouds never flicker and fade over 0.8 s; never more than two flashes in one second, in the lab neither', () => {
  assert.deepEqual([flickerOf(-0.01), flickerOf(0), flickerOf(0.12), flickerOf(0.2), flickerOf(0.35)], [0, 1, 0.5, 1, 0]);
  let up = 0, down = false; for (let t = 0; t < 3; t += 0.005) { const c = cloudOf(t, false); if (c < up - 1e-9) down = true; else if (down) assert.ok(c <= up + 1e-9, `the clouds rise again at ${t}`); up = c; } assert.equal(cloudOf(0.05 + 0.175 + 0.8, false), 0); assert.ok(cloudOf(0.5, false) > 0.3);
  for (const every of [0, 2]) { const { ups } = watch(createStorm({ every }), 300); assert.ok(ups.length > 20); for (let i = 2; i < ups.length; i++) assert.ok(ups[i] - ups[i - 2] > 1, `${ups[i - 2]} … ${ups[i]}`); }
  const lab = watch(createStorm({ every: 2 }), 60).L; assert.ok(lab.length >= 29);
});

test('REDUCED MOTION and the end card: no bolt at all, only the soft light in the clouds', () => {
  const soft = watch(createStorm({ soft: true }), 200); assert.equal(soft.bolt, 0); assert.ok(soft.cloud > 0.9 && soft.L.every(s => s.kind === -1)); assert.ok(cloudOf(0.05, true) < 0.2, 'and it comes up slowly');
  assert.equal(watch(createStorm(), 200, true).bolt, 0);
});

test('IN THE SKY\'S OWN SHADER: added light, above the horizon only, loaded + freed with the painting; the painting + its bolts are small; no sound, no rule', () => {
  const w = readFileSync(new URL('../js/games/botblitz/world.js', import.meta.url), 'utf8');
  assert.match(w, /texture2D\(tBolt, [^;]*\* up \* /); assert.match(w, /load\('bolts\.webp', true\)/); assert.match(w, /if \(t\.bolts\) t\.bolts\.dispose\(\)/); assert.doesNotMatch(w, /uFar/);
  assert.equal(ZONES[5].sky, 'storm.webp'); assert.equal(ZONES[5].row, 0.521);
  const kb = f => statSync(new URL(`../assets/botblitz/sky/${f}`, import.meta.url)).size / 1024; assert.ok(kb('storm.webp') < 160 && kb('bolts.webp') < 30);
  for (const f of ['engine', 'course', 'fight', 'sound', 'ears', 'cues']) assert.doesNotMatch(readFileSync(new URL(`../js/games/botblitz/${f}.js`, import.meta.url), 'utf8'), /strike\.js/);
});
