// SIDEWAYS U2 — THE NEW CAR (scripts/build-sideways-car.mjs → assets/sideways/models/car-e.glb · js/games/sideways/car.js#loadCar): the FILE's own
// numbers (its size over the rules' box, its weight, one picture with only paint or fixed colour) + the promises as source. Pure: no browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CAR_BOX } from '../js/games/sideways/tuning.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const buf = readFileSync(new URL('../assets/sideways/models/car-e.glb', import.meta.url)), jl = buf.readUInt32LE(12), json = JSON.parse(buf.subarray(20, 20 + jl).toString('utf8')), E = json.asset.extras;
const acc = (mesh, k) => json.accessors[k === 'i' ? json.meshes.find(m => m.name === mesh).primitives[0].indices : json.meshes.find(m => m.name === mesh).primitives[0].attributes[k]];

test('THE FILE: under 350 KB with its picture, five pieces, one 1024 atlas', () => {
  assert.ok(buf.length <= 350 * 1024, `${buf.length} bytes`);
  assert.deepEqual(json.meshes.map(m => m.name), ['body', 'hull', 'pods', 'glass', 'tail']);
  assert.equal(json.images.length, 1); assert.equal(json.images[0].mimeType, 'image/webp');
});
test('THE RULES\' BOX NEVER CHANGES: the car + its outline (11 cm a side) = today\'s 5.5 m long, at most 3.0 m wide', () => {
  assert.deepEqual([...CAR_BOX], [260, 115], 'cm: half');
  const a = acc('body', 'POSITION'), wide = a.max[0] - a.min[0] + 0.22, long = a.max[2] - a.min[2] + 0.22;
  assert.ok(wide <= 3.001, `${wide} m wide`); assert.ok(Math.abs(long - 5.5) < 0.01, `${long} m long`);
  assert.ok(Math.abs(a.min[1]) < 0.02, 'it stands on the road'); assert.ok(a.min[2] < -2.6 && a.max[2] > 2.1, 'the nose is −Z');
});
test('WHAT THE GAME ASKS OF A CAR: the hinge, the lamps, the tail, the two round pipes 0.5 m either side, the wheels', () => {
  for (const k of ['hinge', 'head', 'tail', 'pipes', 'rear', 'front', 'radius', 'half', 'uv']) assert.ok(E[k], k);
  assert.ok(E.pipes.every(p => Math.abs(Math.abs(p[0]) - 0.5) < 0.05)); assert.ok(E.head.every(p => p[2] < -2.5));
  const car = read('js/games/sideways/car.js');
  for (const k of ['group', 'paint', 'lampMat', 'lamps', 'meshes', 'pods', 'podGlass', 'glassMat', 'rear', 'head', 'tail', 'half', 'pipes', 'cel']) assert.match(car.slice(car.indexOf('return { group, paint, lampMat, lamps, meshes: [body]')), new RegExp(`\\b${k}\\b`), k);
});
test('ONE CAR (U3: the old one is gone, its file too); a car that fails = the box', () => {
  assert.doesNotMatch(read('js/games/sideways/car.js'), /loadOld|uSpin|aHub|car\.glb/); assert.ok(!existsSync(new URL('../assets/sideways/models/car.glb', import.meta.url)));
  assert.match(read('js/games/sideways/stage.js'), /car = CAR === 'box' \? boxCar\(\) : await loadCar\(\); \} catch \{ car = boxCar\(\);/);
});
test('ONE DRAW: the body + its outline are one mesh; the outline has no shadow of its own (the push is the shader\'s) and is pale pink by night; the rivals read the same picture in their own paint', () => {
  const car = read('js/games/sideways/car.js'), view = read('js/games/sideways/view.js');
  assert.match(car, /add\(group, geo\(\['body', 'hull'\], \[0, 1\]\), paint\)/); assert.match(car, /meshes: \[body\]/);
  assert.match(view, /for \(const m of car\.meshes\) carOcc\.push/, 'every piece hides the glow');
  assert.match(view, /swCar\(vUv, p, vN\)/); assert.match(view, /uK > 1\.1 \? swPale\(p\)/, 'a rival\'s night outline: a pale tint of his own colour');
  const pale = c => Math.round((c / 255 + (1 - c / 255) * 0.514) * 255); assert.deepEqual([255, 0x2f, 0xa0].map(pale), [255, 0x9a, 0xd1], '#FF2FA0 → #FF9AD0 (± 1)');
});
test('THE COMIC BEAMS: one shape (the cones never double), two flat steps, the far end melts, on the road under cars + gems; the score keeps 65 % by day in fog + snow', () => {
  const view = read('js/games/sideways/view.js');
  // (U3: from the lamps, in the glass's own mesh — no draw of their own; they slope down to the road, end before the barrier, and never write the car's stencil)
  const car = read('js/games/sideways/car.js'), cars = read('js/games/sideways/cars.js');
  assert.match(car, /len: 10\.2, inner: 0\.56, a: \[0\.14, 0\.3\]/); assert.match(car, /abs\(vUv\.x \* 2\.0 - 1\.0\)/, 'mirrored: the nearer cone alone answers');
  assert.match(car, /w\.y = mix\(l\.y, 0\.05, uv\.y\);/, 'at the lamp\'s own height at its start, on the road at its end'); assert.match(car, /blendSrc: THREE\.OneFactor, blendDst: THREE\.OneMinusSrcAlphaFactor/);
  assert.match(view, /if \(car\.beam\.x > 0\) beamEnd\(didx, cx, cz, Math\.sin\(dh\), -Math\.cos\(dh\)\);/); assert.match(view, /!\(car\.beam && o === car\.podGlass\)/); assert.match(view, /gg\.setDrawRange\(0, g0\.userData\.solid\)/);
  assert.match(view, /gl_Position\.z = -0\.999 \* gl_Position\.w;/, 'the tail flares + the underglow are pulled to the front');
  // (U3: the traffic's + the cop's: two cones in ONE quad, by night, under cars — half as bright while the car signals; the chaser has them too)
  assert.match(cars, /if \(\(aL\.a >= 0\.0 && aL\.a < 8\.0\) \|\| aL\.a >= 16\.0\) gl_Position\.z/); assert.match(cars, /if \(night\) beams\(nl\+\+, x, -y, th, lp, kind === 3 \? COLD : CREAM, CAR_BEAM\.k \* k1 \* \(PK\[o \+ 8\] !== 0 \? CAR_BEAM\.sig : 1\)\);/); assert.match(cars, /if \(night\) \{ beams\(nl\+\+, x, -y, th, lp, COLD,/);
  assert.doesNotMatch(cars, /E\.order = /, 'the shared rotation keeps ONE order (YXZ): a beam tilts after it turns');
  assert.match(read('js/games/sideways/hudgl.js'), /lo: 0\.45, mist: 0\.65,/); assert.match(view, /get mistDay\(\) \{ return look === 'day' &&/);
  // the owner's add-on: the glow under the car = its own paint, half as bright (0.5 → 0.25), a third smaller, a soft edge — never the road's neon
  assert.match(view, /underC\.copy\(paintC\)\.multiplyScalar\(0\.25\)/); assert.match(view, /pow\(max\(1\.0 - r \* r, 0\.0\), 2\.0\)/); assert.doesNotMatch(view, /NEON\.under/); assert.match(view, /ch \* 2\.27;[^\n]*fwx \* 3\.47;/);
  // (fresh eyes) in a chase the cop hides the glow layer behind him, your tail lights' streaks lie on the road, the fire starts a step behind the tail light
  assert.match(view, /ride\(copOcc, TR\.meshes\[3\], true\)/); assert.match(view, /copOcc\.count = TR\.meshes\[3\]\.count; copOcc\.visible = copOcc\.count > 0;/);
  const fx = readFileSync(new URL('../js/games/sideways/fx.js', import.meta.url), 'utf8'); assert.match(fx, /y = Math\.min\(p\[1\], 0\.4\)/); assert.match(fx, /PZ = c\.pipes \? 0\.3 : 0;/);
});
