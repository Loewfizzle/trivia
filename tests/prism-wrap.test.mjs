// PRISM WRAP (Nov 30 2026 — docs/games/passes/prism-wrap.md): the frame pacing's pins — the speed run's tier pin, the crumbs' one transform, the played
// day skin's own noise warmed. PURE + static reads (THE UNIT JOB INSTALLS NOTHING).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createCrayonFx } from '../js/games/prism/crayonfx.js';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('THE PIN HOLDS: the hook\'s setTier locks the tier + drops a cap probe in flight (a test hook only — the game\'s own steps call setTier(t) unlocked)', () => {
  const v = read('js/games/prism/view.js');
  assert.match(v, /setTier: t => \{ tierLocked = true; capProbe = null; descentFrom = null; setTier\(t\); frameTimes\.length = 0; \},/);
  assert.match(v, /if \(tierLocked\) return;/);
  assert.equal((v.match(/tierLocked = true/g) || []).length, 1, 'nothing a player reaches locks it');
});

test('THE CRUMBS: one setTransform + one drawImage each, never a save / restore; the base matrix read once a frame and put back; dead crumbs leave in place', () => {
  const calls = { save: 0, restore: 0, setTransform: 0, drawImage: 0, getTransform: 0 }, base = { a: 1, b: 0, c: 0, d: 1, e: 5, f: 7 };
  let last = null;
  const ctx = { globalAlpha: 1, save() { calls.save++; }, restore() { calls.restore++; }, getTransform() { calls.getTransform++; return base; },
    setTransform(...m) { calls.setTransform++; last = m; }, drawImage() { calls.drawImage++; }, translate() {}, scale() {}, rotate() {} };
  const D = globalThis.document, spr = { width: 8, height: 8 };
  // (the sprites are canvases: a stand-in document — only their size is read here)
  globalThis.document = { createElement: () => ({ ...spr, getContext: () => new Proxy({}, { get: (o, k) => (k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => ({ addColorStop() {} })), set: () => true }) }) };
  try {
    const fx = createCrayonFx();
    fx.erase([{ gap: 4, y: 100, h: 20 }, { gap: 2, y: 130, h: 20 }], { px: 20, reduced: false });
    fx.over(ctx, { px: 20, sy: y => 400 - y * 20, H: 400 });
    assert.equal(calls.drawImage, 18, 'two rows of nine crumbs');
    assert.equal(calls.save + calls.restore, 0); assert.equal(calls.getTransform, 1); assert.equal(calls.setTransform, 19, 'one each + the base put back');
    assert.deepEqual(last, [base]);
  } finally { if (D === undefined) delete globalThis.document; else globalThis.document = D; }
});

test('THE FIRST CLEAR BY DAY: the PLAYED day skin warms its moments\' noise in idle slices (skins.js `moments`), again for a new cell size', () => {
  const s = read('js/games/prism/skins.js'), v = read('js/games/prism/view.js');
  assert.match(s, /moments: o => \[\(\) => warmTooth\(4, [^\n]*o\.px \|\| 0\)\]/);
  assert.match(v, /const make = own \? ds\.moments : ds\.idle;/);
  assert.match(v, /if \(dayWarm === 2 && dayWarmPx !== board\.px\) dayWarm = 0;/);
});
