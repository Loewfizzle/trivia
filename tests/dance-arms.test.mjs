// THE DANCERS' ARMS NEVER JUMP — the deterministic proof (THE NO-RED PASS, Dec 10 2026 — docs/testing.md "NO RED IS EVER CARRIED"). The harbor
// `motion` group samples the drawn rigs at whatever frame rate the machine gives (the cloud's ~20 fps read a legal fast swing as a "jump");
// here the dance itself (js/screens/harbor/wands.js#danceMoves — PURE) is walked at fine BEAT steps for every dancer key, both dance kinds and
// the song-end energy (en), and a jump is a DISCONTINUITY: the largest step must shrink with the step (a continuous pose: ×10 finer → ~×10 smaller).
import test from 'node:test';
import assert from 'node:assert/strict';
import { danceMoves } from '../js/screens/harbor/wands.js';

const wrap = d => Math.atan2(Math.sin(d), Math.cos(d));
const vec = m => [m.arms[0][0], m.arms[0][1], m.arms[1][0], m.arms[1][1], m.spin, m.sway, m.dip];
function worstStep(step, beats = 96, en = null) {
  let mx = 0, at = null;
  for (let key = 0; key < 24; key++) for (const kind of [null, 'bounce']) {
    let prev = null;
    for (let i = 0; i * step < beats; i++) {
      const b = i * step, e = en ? en(b) : null, a = vec(danceMoves(key % 8, b, key, e, kind));
      if (prev) for (let j = 0; j < a.length; j++) { const d = Math.abs(j < 5 ? wrap(a[j] - prev[j]) : a[j] - prev[j]); if (d > mx) { mx = d; at = { key, kind, b: +b.toFixed(3), j }; } }
      prev = a;
    }
  }
  return { mx, at };
}

test('every dancer, every move, both kinds: the arms are CONTINUOUS — no step survives a finer step (a jump would)', () => {
  const c = worstStep(0.01), f = worstStep(0.001);
  assert.ok(f.mx < c.mx * 0.2, `a finer step must shrink the largest step (0.01 beat: ${c.mx.toFixed(4)} at ${JSON.stringify(c.at)} · 0.001 beat: ${f.mx.toFixed(4)} at ${JSON.stringify(f.at)})`);
  // (1 rad in one 60-fps frame at 130 bpm = 0.036 beat — the whole dance moves under a fifth of that in a 0.01-beat step)
  assert.ok(c.mx < 0.2, `the largest 0.01-beat step ${c.mx.toFixed(4)} rad`);
});

test('the song-end energy (the slow-down to the idle stance + the cheer): continuous too', () => {
  // (one song's end, itself continuous: dk falls 1 → 0 over beats 8 – 24, the cheer swells + settles over beats 20 – 28 — core/harbor-dance.js's shape)
  const en = b => ({ dk: Math.max(0, Math.min(1, 1 - Math.max(0, b - 8) / 16)), cheer: b > 20 && b < 28 ? Math.sin(Math.PI * (b - 20) / 8) : 0, t: b * 0.5 });
  const c = worstStep(0.01, 32, en), f = worstStep(0.001, 32, en);
  assert.ok(f.mx < c.mx * 0.2, `0.01: ${c.mx.toFixed(4)} · 0.001: ${f.mx.toFixed(4)} at ${JSON.stringify(f.at)}`);
});
