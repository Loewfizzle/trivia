// LIGHTS OUT P3 — THE MODELS, read as files + source (docs/lightsout.md "THE PACKER" · "DRAWING THE HORDE" · "THE MODELS LAB"): the packed files
// are the packer's own output (the manifest's sha256), each under its budget; no raw clip ships (no Mixamo file anywhere, no glTF animation in
// a packed file — the clips live ONLY as baked poses); THE CAST's clips + speeds + the owner's rules (THE SWARMER NEVER STANDS UP, deaths ≤ 1 s,
// the revive = the engine's 3 s); the view never reaches the rules; ZERO GARBAGE in the frame code (source); the lab page is unlisted.
// The browser half: tests/integration/lightsout-models.mjs (fps, draw calls, the allocation sampler, the shots); the packer run twice:
// tests/integration/lightsout-packer.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const bytes = f => readFileSync(new URL(`../${f}`, import.meta.url));
const LO = 'js/games/lightsout/', AS = 'assets/lightsout/';
const CAST = ['trooper', 'walker', 'swarmer', 'brute', 'overlord', 'mothership', 'scout'];
/** a packed GLB → its JSON chunk */
const glbJson = f => { const b = bytes(f); assert.equal(b.readUInt32LE(0), 0x46546c67, `${f}: a GLB`); const jl = b.readUInt32LE(12); return JSON.parse(b.subarray(20, 20 + jl).toString('utf8')); };
/** a method's body by brace matching, from the first `{` after `head` */
function body(src, head) {
  const at = src.indexOf(head); assert.ok(at >= 0, `found: ${head}`);
  let i = src.indexOf('{', at), d = 0;
  for (let j = i; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) return src.slice(i, j + 1); }
  throw new Error(`unclosed: ${head}`);
}

test('THE PACKED FILES = the packer\'s own output (the manifest\'s sha256), every one under its budget (game-budget.json "lightsout")', () => {
  const man = JSON.parse(read(`${AS}manifest.json`));
  assert.deepEqual(Object.keys(man).sort(), [...CAST.map(n => `models/${n}.glb`), 'fx/burst.webp', 'lab/roof.webp', 'world/sky-day.webp', 'world/sky-night.webp'].sort(), 'the manifest names every file the packer writes');
  for (const [f, sha] of Object.entries(man)) assert.equal(createHash('sha256').update(bytes(`${AS}${f}`)).digest('hex'), sha, `${f}: byte-identical to the packer's last run`);
  assert.deepEqual(readdirSync(new URL(`../${AS}models/`, import.meta.url)).sort(), CAST.map(n => `${n}.glb`).sort(), 'nothing else under models/');
  const B = JSON.parse(read('tests/integration/game-budget.json')).games.lightsout;
  let all = 0;
  for (const [f, kb] of Object.entries(B.assets)) { const s = statSync(new URL(`../${AS}${f}`, import.meta.url)).size; all += s; assert.ok(s <= kb * 1024, `${f}: ${Math.round(s / 1024)} KB ≤ its ${kb} KB`); }
  assert.ok(all <= B.assetsKb * 1024, `all the packed files: ${Math.round(all / 1024)} KB ≤ ${B.assetsKb} KB`);
  for (const n of ['trooper', 'walker', 'swarmer', 'brute', 'overlord']) assert.ok(statSync(new URL(`../${AS}models/${n}.glb`, import.meta.url)).size < 512 * 1024, `${n}: under the owner's ~0.5 MB a character`);
  assert.ok(statSync(new URL(`../${AS}lab/roof.webp`, import.meta.url)).size < 100 * 1024, 'the lab floor stays small');
});

test('THE LICENCES: no raw clip ships — no Mixamo / FBX / BVH file in git, no glTF animation in a packed file (the clips live only as BAKED POSES)', () => {
  const files = execSync('git ls-files', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n').filter(Boolean);
  assert.deepEqual(files.filter(f => /\.(fbx|bvh|anim|blend)$/i.test(f) || /mixamo/i.test(f.split('/').pop())), [], 'no raw clip file tracked');
  for (const n of CAST) {
    const j = glbJson(`${AS}models/${n}.glb`);
    assert.ok(!j.animations && !j.skins, `${n}: no glTF animation, no skin node — the poses are baked`);
    assert.deepEqual(j.extensionsUsed, ['KHR_mesh_quantization']);
    assert.ok(!(j.images || []).some(im => im.uri), `${n}: every picture inside the file`);
    assert.ok(!JSON.stringify(j).includes('mixamorig'), `${n}: no Mixamo rig name left`);
  }
  // (the brute's credit + the CC0 names where the site lists credits)
  const credits = read('js/ui/credits.js');
  assert.match(credits, /3D model generated with Meshy/, 'the brute\'s Meshy line is in the credits');
  assert.match(read(`${AS}CREDITS.md`), /3D model generated with Meshy/);
});

test('THE CAST: the kept clips + their in-place speeds (NOTES.md), THE SWARMER NEVER STANDS UP, deaths ≤ 1 s, the revive = the engine\'s 3 s', () => {
  const lo = n => glbJson(`${AS}models/${n}.glb`).extras.lo;
  const T = lo('trooper'), W = lo('walker'), S = lo('swarmer'), B = lo('brute');
  assert.deepEqual(Object.keys(T.clips).sort(), ['downed', 'idle', 'revive', 'run', 'runBack', 'runLeft', 'runRight', 'runShoot']);
  assert.deepEqual(Object.keys(W.clips).sort(), ['attack', 'death', 'walk'], 'the walker: no hit clip (a flash + a knockback)');
  assert.deepEqual(Object.keys(S.clips), ['run'], 'THE SWARMER NEVER STANDS UP: its upright Attack / Hit / Death are not packed');
  assert.deepEqual(Object.keys(B.clips).sort(), ['aim', 'death', 'fire', 'idle', 'walk'], 'THE BRUTE (P8): its clips are built in code');
  assert.deepEqual([B.clips.aim.len, B.clips.aim.loop, B.clips.fire.loop], [1, false, false], 'the aim = the 1 s warning (tuning.js BRUTE.track + lock = 20 ticks), then the kick: one-shots');
  assert.ok(B.nrm != null && B.rough != null && B.muzzle && B.boneNames.includes('Chest'), 'THE BRUTE\'s surface (the bent normal, the roughness), its barrel\'s mouth, its chest (the burst goes off there)');
  assert.ok(statSync(new URL(`../${AS}models/brute.glb`, import.meta.url)).size <= 345 * 1024, 'the brute ≤ 345 KB with its surface');
  assert.deepEqual([T.clips.run.speed, T.clips.runShoot.speed, W.clips.walk.speed, S.clips.run.speed, B.clips.walk.speed], [3.1, 3.08, 0.64, 2.4, 0.83], 'the in-place speeds from NOTES.md');
  for (const c of [W.clips.death, B.clips.death]) assert.ok(c.len <= 1.0 && !c.loop, `a death ≤ 1 s (${c.len})`);
  assert.equal(T.clips.revive.len, 3, 'THE REVIVE is 3 s — the engine\'s revive (tuning.js TROOPER.revive = 60 ticks): the view plays it by the revive\'s progress');
  assert.match(read(`${LO}tuning.js`), /revive: 60,/);
  for (const [m, rows] of [[T, T.rows], [W, W.rows], [S, S.rows], [B, B.rows]]) {
    const need = Object.values(m.clips).reduce((s, c) => s + c.frames + 1, 0);
    assert.equal(rows, need, 'every clip = its frames + one wrap row');
    assert.equal(m.pose.w, m.bones * 2); assert.equal(m.pose.h, rows); assert.equal(m.pose.type, 'rgba16f');
  }
  // real sizes (metres) — the delivery's heights
  for (const [n, h] of [['trooper', 1.85], ['walker', 1.4], ['swarmer', 1.9], ['brute', 2.59], ['overlord', 5.55]]) assert.ok(Math.abs(lo(n).size[1] - h) < 0.06, `${n}: ${lo(n).size[1]} m`);
  assert.ok(lo('overlord').size && !lo('overlord').clips, 'the overlord is not rigged: code motion');
  assert.ok(glbJson(`${AS}models/overlord.glb`).meshes[0].primitives[0].attributes._SWAY != null, 'the cape\'s sway weight a vertex');
});

test('THE BOSSES\' LOOK FIX (P4): the brute + the overlord ship THE FULL DELIVERED MESH (never collapsed — the collapse tore their cracked shells), the horde\'s two keep theirs; the sway in the normal\'s spare byte', () => {
  const lo = n => glbJson(`${AS}models/${n}.glb`).extras.lo, py = read('scripts/build-lightsout-assets.py');
  assert.ok(lo('brute').tris >= 7643 && lo('brute').tris < 8200, `the brute: every delivered triangle + the ones that close its slits (P8): ${lo('brute').tris}`); assert.equal(lo('overlord').tris, 14503, 'the overlord: every delivered triangle (only one of each is ever on screen)');
  assert.deepEqual([lo('walker').tris, lo('swarmer').tris, lo('trooper').tris], [1800, 1600, 8794], 'the horde\'s two stay decimated, the trooper as delivered');
  assert.ok(lo('overlord').double === 1 && !lo('brute').double, 'the overlord\'s hairline slits are not capped: double-sided; the brute\'s are all closed (P8): one side is enough');
  assert.match(py, /'brute': dict\(src='bosses\/models\/brute\.glb'[^\n]*rig='lightsout_brute_rig'/); assert.ok(!/'brute': dict\([^\n]*rigged/.test(py), 'P8: the delivery\'s own rig is not used'); assert.match(py, /'overlord': dict\(src='bosses\/models\/overlord\.glb', tris=None,/);
  assert.match(py, /'walker': dict\(src='rigged\/walker\.glb', fps=20, tris=1800,/); assert.match(py, /'swarmer': dict\(src='rigged\/swarmer\.glb', fps=30, tris=1600,/);
  // the overlord's sway = the 4th byte of its normals (the same view, 3 bytes in): 4 bytes a vertex saved — models.js reads it by the view's stride
  const j = glbJson(`${AS}models/overlord.glb`), A = j.meshes[0].primitives[0].attributes, sw = j.accessors[A._SWAY], nr = j.accessors[A.NORMAL];
  assert.deepEqual([sw.bufferView, sw.byteOffset, sw.componentType, sw.normalized, sw.count], [nr.bufferView, 3, 5121, true, nr.count]);
  assert.equal(j.bufferViews[nr.bufferView].byteStride, 4);
  assert.match(read(`${LO}models.js`), /const \{ off, stride \} = at\(A\._SWAY\), st = stride \|\| 4, q = new Uint8Array\(buf\)/);
  assert.match(read(`${LO}models.js`), /export const MODELS_REV = 3;/, 'a model file replaced → the rev bumped');
  assert.match(read(`${LO}models-lab.js`), /export const HORDE = Object\.freeze\(\{ count: 64, max: 128 \}\);/, 'the stress scene: 64 unless asked, ?count= up to 128');
});

test('A VIEW ONLY: the engine, the lockstep, the net, the replay, the bot never import the models, the horde, three.js', () => {
  for (const f of ['engine.js', 'lockstep.js', 'net.js', 'replay.js', 'bot.js', 'tuning.js', 'rng.js', 'feel.js'])
    assert.ok(![...read(`${LO}${f}`).matchAll(/from '([^']+)'/g)].some(m => /models|horde|bosses|three/.test(m[1])), `${f} imports no view`);
  assert.ok(!existsSync(new URL(`../${LO}view.js`, import.meta.url)) && !existsSync(new URL(`../${LO}index.js`, import.meta.url)), 'still no cartridge (P4+)');
  // (SIDEWAYS P4A — a hidden cartridge now: its engine's integer dice ARE js/games/lightsout/rng.js (since P1), so the preload graph names
  //  exactly that ONE file of LIGHTS OUT — SIDEWAYS's dice, never LIGHTS OUT itself)
  const loNamed = f => (f === 'js/games/preload-graph.js' ? read(f).replace(/"js\/games\/lightsout\/rng\.js",?/g, '') : read(f));
  assert.deepEqual(read('js/games/preload-graph.js').match(/lightsout[^"]*/gi) || [], ['lightsout/rng.js'], 'the preload graph names ONE lightsout file: rng.js (SIDEWAYS\'s dice)');
  for (const f of ['js/config.js', 'js/games/metas.js', 'js/games/registry.js', 'js/games/preload-graph.js', 'js/app.js']) assert.ok(!/lightsout/i.test(loNamed(f)), `${f} does not name it`);
});

test('ZERO GARBAGE in the frame code (source — the browser\'s sampler is the run-time half): no object made in update · place · spawn · frame · prepare', () => {
  const h = read(`${LO}horde.js`), b = read(`${LO}bosses.js`), lab = read(`${LO}models-lab.js`);
  const bodies = [body(h, 'update(dt) {'), body(h, 'place(i, x, y, z, yaw, s, pitch = 0, squash = 1) {'), body(h, 'spawn(x, y, z, big, now, core = 1) {'), body(h, 'frame(now, scale) {'), body(h, 'put(i, x, z, r, cr, cg, cb, a) {'), body(h, 'foot(i, q, p, out) {'), body(h, 'mouth(i, out) {'), body(b, 'frame(now) {'),
    body(lab, 'function stressStep(dt, now) {'), body(lab, 'function lineupStep(dt, now) {'), body(lab, 'function measure() {'), body(lab, 'function hitAlien(a, fx, fz, now) {')];
  for (const s of bodies) {
    const code = s.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(code, /\bnew\s+[A-Z]/, 'no new object');
    assert.doesNotMatch(code, /=>|\bfunction\b/, 'no closure made');
    assert.doesNotMatch(code, /[=(,]\s*\[|[=(,]\s*\{(?!\s*$)/m, 'no list / record literal');
    assert.doesNotMatch(code, /\.(map|filter|slice|concat|subarray|sort|join|split)\(|`/, 'no copying call, no string built');
  }
  assert.match(h, /const key = `lo-skin-[^`]+`;[^\n]*\n\s+m\.customProgramCacheKey = \(\) => key;/, 'the program key is made ONCE (three asks for it at every draw — a new string each time was 36 KB a second)');
  assert.match(lab, /for \(let k = 0; k < KINDS\.length; k\+\+\) KINDS\[k\]\.update\(dt\);/, 'no iterator in the frame');
});

test('DRAWING THE HORDE: ONE draw call per enemy type (an instanced mesh + its glow twin on layer 1, the same buffers); the skin from the pose texture; the burst pre-warmed', () => {
  const h = read(`${LO}horde.js`), m = read(`${LO}models.js`), lab = read(`${LO}models-lab.js`);
  assert.match(h, /const mesh = new THREE\.InstancedMesh\(geo, mat, max\);/);
  assert.match(h, /twin\.instanceMatrix = mesh\.instanceMatrix;[^\n]*twin\.layers\.set\(1\);/, 'the twin shares the instance buffer, on the bloom\'s layer');
  assert.match(h, /vec4 q0 = texelFetch\(uPose, c, 0\); vec4 q1 = texelFetch\(uPose, c \+ ivec2\(0, 1\), 0\);/, 'a bone = 2 texels a row, the next row blended');
  assert.match(m, /new THREE\.DataTexture\(data, X\.pose\.w, X\.pose\.h, THREE\.RGBAFormat, THREE\.HalfFloatType\)/);
  assert.match(m, /export const rateFor = \(c, mps\) => \(c && c\.speed \? mps \/ c\.speed : 1\);/, 'THE SPEED RULE: the rate from the move speed + the clip\'s in-place speed');
  assert.match(lab, /renderer\.compile\(scene, cam\);\n\s*burst\.spawn\(0, -50, 0, false, -10\);/, 'NOTHING STARTS COLD: every program compiled + the burst drawn once before the first frame');
  assert.match(lab, /export const PLAYER_RGB = Object\.freeze\(\[\[0\.05, 0\.85, 1\.0\], \[0\.12, 0\.32, 1\.0\], \[0\.5, 0\.18, 1\.0\], \[0\.9, 0\.93, 1\.0\]\]\);/, 'CYAN · BLUE · VIOLET · WHITE on the armour — no red, no gold');
  assert.match(lab, /export const CAM = Object\.freeze\(\{ tilt: 50, fov: 30, thumbPt: 100 \}\);/, 'THE CAMERA: tilted ~50°, the trooper ≈ a thumb-width tall (a tuning number)');
});

test('THE MODELS LAB: noindex, linked from nowhere, zero server calls, mapped like Vercel\'s cleanUrls, in THE PAGES LOAD', () => {
  const html = read('lightsout-models.html'), lab = read(`${LO}models-lab.js`);
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /"three": "https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/build\/three\.module\.js"/, 'three.js from its CDN, the version every 3D page uses');
  assert.match(html, /<script type="module" src="js\/games\/lightsout\/models-lab\.js"/);
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', 'lightsout-lab.html', '404.html', 'manifest.webmanifest', 'sw.js', 'vercel.json']) assert.ok(!/lightsout-models/.test(read(f)), `${f} does not link it`);
  const imports = [...lab.matchAll(/from '([^']+)'/g)].map(x => x[1]);
  assert.ok(!imports.some(i => /firebase|api|errlog/.test(i)), 'no database, no /api, no error report: zero server calls');
  assert.match(read('scripts/serve.mjs'), /path === '\/lightsout-models'/);
  assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/lightsout-models', /);
});

test('THE PACKER: reads the delivery through THE ONE PATH SETTING, writes only under assets/lightsout, deterministic by construction', () => {
  const py = read('scripts/build-lightsout-assets.py');
  assert.ok(py.includes("art_src.source_dir('lightsout', r'C:\\Users\\benja\\Downloads\\grok\\last-call')"), 'the sources through scripts/art_src.py');
  assert.doesNotMatch(py, /extractall|os\.remove|shutil\.move|\.unlink\(/, 'the originals are only read');
  assert.match(py, /json\.dumps\(j, separators=\(',', ':'\), sort_keys=True\)/, 'the JSON chunk in a fixed order');
  assert.match(py, /heapq\.heappush\(heap, \(cost\(u, v\), u, v,/, 'the collapse order breaks a tie by the vertex numbers (never by an object\'s id)');
  assert.doesNotMatch(py, /random\.|time\.time|datetime/, 'nothing random, no clock');
});

test('P8 — THE BARREL ON ITS SPOT: whatever way the barrel points in the body\'s own space and however far beside it runs, the yaw (view3d.js#yawGun) lays its line through the spot — in front of the body, never behind; the same sum points the cannon down', () => {
  const v = read(`${LO}view3d.js`), src = v.slice(v.indexOf('export function yawGun'), v.indexOf('\n}\n', v.indexOf('export function yawGun')) + 2);
  const yawGun = new Function(`${src.replace('export ', '')}; return yawGun;`)();
  let worst = 0, n = 0;
  for (let q = 0; q < 24; q++) for (let g = 0; g < 9; g++) for (const beside of [-0.8, -0.3, 0, 0.45]) for (const D of [1.2, 3, 5.6]) {
    const an = q * Math.PI / 12, dx = Math.sin(an) * D, dz = Math.cos(an) * D, ga = (g - 4) * 0.3, bx = Math.sin(ga), bz = Math.cos(ga);
    const mx = beside * bz + 0.6 * bx, mz = -beside * bx + 0.6 * bz, off = mx * bz - mz * bx;   // (the mouth 0.6 m out along the barrel, `beside` m off the middle)
    const y = yawGun(dx, dz, bx, bz, off), c = Math.cos(y), s = Math.sin(y), X = c * mx + s * mz, Z = -s * mx + c * mz, BX = c * bx + s * bz, BZ = -s * bx + c * bz;
    worst = Math.max(worst, Math.abs(BX * (dz - Z) - BZ * (dx - X))); n++;
    assert.ok(BX * (dx - X) + BZ * (dz - Z) > 0, 'the spot lies ahead of the mouth');
  }
  assert.ok(n > 2500 && worst < 1e-9, `${n} ways: the line passes the spot by ${worst} m at the most`);
  const near = yawGun(0.1, 0, 0, 1, 0.6); assert.ok(Number.isFinite(near), 'a spot nearer than the barrel is beside the body: as near as it gets, never NaN');
  const f = v.slice(v.indexOf('function bruteAim'), v.indexOf('const mixSh')); assert.ok(f.length > 500 && !/\bnew \w|=>|\[\s*\.\.\./.test(f), 'the turn makes nothing new in a frame');
  assert.ok(v.indexOf('K[k].update(dt)') < v.indexOf('bruteAim(S, now, dt, big); bruteFeet(S); bruteFire('), 'it turns by the pose of THIS frame, before the line is drawn');
});
