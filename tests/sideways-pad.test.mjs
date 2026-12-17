// SIDEWAYS P4B — THE CONTROLLER (docs/sideways.md "THE CONTROLLER"; the shared kit: js/games/kit/gamepad.js's HOLD channel): left = LT · LB ·
// D-pad left · the left stick left; right = RT · RB · D-pad right · the stick right; both held = two thumbs (the newest speaks); a change only
// when it changes; the pad's side goes through the stage's ONE input (the same tick, the same log as a thumb); THE CONTROLLER MARK.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readPad, SHOULDER, TRIGGER, DEADZONE, STD } from '../js/games/kit/gamepad.js';
import { META } from '../js/games/metas.js';

const pad = (on = {}, axes = [0, 0]) => ({ id: 'Xbox Wireless Controller', mapping: 'standard', axes, buttons: Array.from({ length: 17 }, (_, i) => (i in on ? { pressed: on[i] === true, value: on[i] === true ? 1 : on[i] || 0 } : { pressed: false, value: 0 })) });
const seq = frames => { const m = {}, out = []; for (const f of frames) out.push(readPad(f, m).hold); return out; };

test('THE HOLD CHANNEL: each of the four on a side holds it; a change only when it changes; let go = \'\'', () => {
  for (const [name, f] of [['LB', pad({ [SHOULDER.lb]: true })], ['LT', pad({ [SHOULDER.lt]: 0.8 })], ['D-pad left', pad({ [STD.left]: true })], ['the stick left', pad({}, [-0.9, 0])]])
    assert.deepEqual(seq([pad(), f, f, pad()]), [null, 'l', null, ''], name);
  for (const [name, f] of [['RB', pad({ [SHOULDER.rb]: true })], ['RT', pad({ [SHOULDER.rt]: 0.6 })], ['D-pad right', pad({ [STD.right2]: true })], ['the stick right', pad({}, [0.7, 0.1])]])
    assert.deepEqual(seq([pad(), f, pad()]), [null, 'r', ''], name);
  assert.deepEqual(seq([pad(), pad({ [SHOULDER.lt]: TRIGGER - 0.05 }), pad({}, [-(DEADZONE - 0.1), 0])]), [null, null, null], 'a trigger barely touched, a stick in its deadzone: nothing');
});

test('BOTH HELD = TWO THUMBS: the NEWEST press speaks; let it go → the other (still held) speaks again', () => {
  const L = SHOULDER.lb, R = SHOULDER.rt;
  assert.deepEqual(seq([pad(), pad({ [L]: true }), pad({ [L]: true, [R]: 1 }), pad({ [L]: true }), pad({}), pad({ [R]: 1 }), pad({ [R]: 1, [L]: true }), pad({ [L]: true })]),
    [null, 'l', 'r', 'l', '', 'r', 'l', null]);
});

test('THE ZERO-GARBAGE POLL: readPad refills a record it is handed (the stage\'s frame makes nothing); the old shape still answers dirs / a / b', () => {
  const m = {}, rec = { dirs: [], a: false, b: false, hold: null };
  const r1 = readPad(pad({ [STD.bottom]: true, [STD.left]: true }), m, rec);
  assert.equal(r1, rec); assert.deepEqual([r1.dirs.slice(), r1.a, r1.hold], [['l'], true, 'l']);
  const r2 = readPad(pad({ [STD.left]: true }), m, rec);
  assert.equal(r2, rec); assert.deepEqual([r2.dirs.length, r2.a, r2.hold], [0, false, null]);
});

test('THE STAGE: the pad\'s side is the SAME input a thumb gives (inputNow → tick → the log); A = the main button; unplugged = a release; THE CONTROLLER MARK', () => {
  const st = readFileSync(new URL('../js/games/sideways/stage.js', import.meta.url), 'utf8'), kit = readFileSync(new URL('../js/games/kit/gamepad.js', import.meta.url), 'utf8');
  assert.match(st, /const inputNow = \(\) => \(!armed \? IN_NONE : newest >= 0 \? PSIDE\[newest\] : padInp !== IN_NONE \? padInp : keyInp\);/, 'ONE input: a thumb, else the pad, else a key');
  assert.match(st, /hold: s => api\.pad\(s === 'l' \? IN_LEFT : s === 'r' \? IN_RIGHT : IN_NONE\),/);
  assert.match(kit, /if \(m && m\.hs && hold\) hold\('', performance\.now\(\)\);/, 'a pad unplugged mid-hold = a release');
  assert.match(st, /lazyImport\(import\('\.\.\/kit\/gamepad\.js'\), '\.\.\/kit\/gamepad\.js'(?:, import\.meta\.url)?\)/, 'lazy: fetched on the first pad');
  assert.equal(META.sideways.CONTROLLER, true, 'THE CONTROLLER MARK on its cartridge (docs/cartridge.md)');
});
