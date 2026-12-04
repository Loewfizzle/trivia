// SIDEWAYS P2C — THE WORLD (docs/sideways.md "THE WORLD"): where its pieces stand is PURE (scenery.js — f(the course): the same bridge
// towers, skyscraper tops and billboards for every player), what they are is world.js's shapes (numbers: read here in Node), how they are
// drawn is the view's (read as source). The browser's half: tests/integration/sideways-lab.mjs --only=world,title.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createCourse, resetCourse, ensure, MASK, stageRow } from '../js/games/sideways/course.js';
import { tuneOf } from '../js/games/sideways/engine.js';
import { STAGES, COL, FP, AHEAD, PER_M, DEG } from '../js/games/sideways/tuning.js';
import { bridgeAt, towerAt, boardAt, BR, TW, BD, REACH, TOWER_EVERY, TOWER_KINDS, TOWER_TINTS, TOWER_A, TOWER_B, BOARD_EVERY, BOARD_AT, BOARD_FACES } from '../js/games/sideways/scenery.js';
import { bridgeTemplates, bridgeBlocks, towerTemplates, BRIDGE, BRIDGE_MAX, SKY_MAX, SKY_FLOOR } from '../js/games/sideways/world.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const SW = 'js/games/sideways/';
const SHOULDER = 1.6, WALL_T = 0.55;
/** a road built `n` samples long */
const road = (seed, n, over) => { const C = resetCourse(createCourse(), seed, over ? tuneOf(over) : undefined); ensure(C, n); return C; };

test('THE SCENERY — the bridge: every sample of a bridge names the SAME bridge (its first sample, its row\'s length, its two towers)', () => {
  let bridges = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const C = road(seed, 4000, seed % 3 === 0 ? { from: 5 } : null), out = new Int32Array(8), first = new Int32Array(8);
    for (let k = 0; k < 3700; k++) {
      const on = C.pb[k & MASK] === 1;
      assert.equal(bridgeAt(C, k, out), on, `seed ${seed}, sample ${k}`);
      if (!on) continue;
      if (k === 0 || C.pb[(k - 1) & MASK] !== 1) {
        bridges++; first.set(out);
        const row = stageRow(C.pg[k & MASK] + C.T.from);
        assert.equal(out[BR.k0], k); assert.equal(out[BR.len], row[COL.b] * PER_M, 'its length is its stage\'s row\'s');
        assert.equal(out[BR.a], k + Math.floor(out[BR.len] * TOWER_A / 100)); assert.equal(out[BR.b], k + Math.floor(out[BR.len] * TOWER_B / 100));
        assert.equal(C.pb[(k + out[BR.len] - 1) & MASK], 1); assert.equal(C.pb[(k + out[BR.len]) & MASK], 0, 'it ends where the row says');
        // straight up the screen, the whole way: the towers stand square to the road
        for (let j = k; j < k + out[BR.len]; j++) { assert.equal(C.ph[j & MASK], 0); assert.equal(C.px[j & MASK], C.px[k & MASK]); }
      } else assert.deepEqual([...out.slice(0, BR.n)], [...first.slice(0, BR.n)], 'the same bridge from every one of its samples');
    }
  }
  assert.ok(bridges >= 60, `${bridges} bridges read`);
  assert.equal(TOWER_A + TOWER_B, 100, 'the two towers mirror each other across the span');
});

test('THE SCENERY — the towers through the clouds: f(the seed, the slot) — never under the road, never the same twice by chance, all six variants', () => {
  const out = new Int32Array(8), kinds = new Array(TOWER_KINDS).fill(0), tints = new Array(TOWER_TINTS).fill(0);
  let slots = 0, towers = 0, nearest = 1e9, lowTip = 0, highTip = 1e9;
  for (let seed = 1; seed <= 16; seed++) {
    const C = road(seed, 4000, seed % 4 === 0 ? { from: 8 } : null), again = road(seed, 4000, seed % 4 === 0 ? { from: 8 } : null), o2 = new Int32Array(8);
    for (let slot = 0; slot * TOWER_EVERY < 3600; slot++) for (const side of [-1, 1]) {
      slots++;
      const has = towerAt(C, slot, side, out);
      assert.equal(towerAt(again, slot, side, o2), has); if (has) assert.deepEqual([...o2.slice(0, TW.n)], [...out.slice(0, TW.n)], 'the same answer on the same road');
      if (!has) continue;
      towers++; kinds[out[TW.kind]]++; tints[out[TW.tint]]++;
      assert.ok(out[TW.kind] >= 0 && out[TW.kind] < TOWER_KINDS && out[TW.tint] >= 0 && out[TW.tint] < TOWER_TINTS && out[TW.neon] >= 0 && out[TW.neon] <= 3 && out[TW.size] >= 82 && out[TW.size] <= 124);
      lowTip = Math.max(lowTip, out[TW.tip]); highTip = Math.min(highTip, out[TW.tip]);
      // its nearest EDGE to the road: the whole footprint (the widest variant's half × its size) clear of the deck's own outer edge
      const half = 7.2 * out[TW.size] / 100, k = slot * TOWER_EVERY;
      let best = 1e9;
      for (let j = Math.max(0, k - 400); j < k + 400; j++) best = Math.min(best, Math.hypot(C.px[j & MASK] - out[TW.x], C.py[j & MASK] - out[TW.y]) / FP);
      nearest = Math.min(nearest, best - half);
      // on its own side of the road at its slot
      const m = k & MASK, m8 = (k + 8) & MASK, cross = (C.px[m8] - C.px[m]) * (out[TW.y] - C.py[m]) - (C.py[m8] - C.py[m]) * (out[TW.x] - C.px[m]);
      assert.ok(side > 0 ? cross < 0 : cross > 0, `seed ${seed} slot ${slot}: on the ${side > 0 ? 'right' : 'left'}`);
    }
  }
  const widest = Math.max(...STAGES.map(r => r[COL.w] / 10)) + SHOULDER + WALL_T;
  assert.ok(nearest >= widest + 2.5, `the nearest tower EDGE is ${nearest.toFixed(1)} m from the centre line — the widest deck's barrier is at ${widest.toFixed(2)} m: a tower is never under the road or its barriers`);
  assert.ok(towers / slots > 0.45 && towers / slots < 0.72, `${towers} towers in ${slots} slots (${(towers / slots * 100).toFixed(0)} %)`);
  assert.ok(kinds.every(n => n > towers / 14) && tints.every(n => n > towers / 12), `every variant + every tint comes up — variants ${kinds}, tints ${tints}`);
  assert.ok(highTip >= 80 && lowTip <= 240, `every tip is 8 … 24 m BELOW the deck (${highTip / 10} … ${lowTip / 10} m): a tower never rises through the road's level`);
});

test('THE SCENERY — the view\'s promise: every slot of its window has its road built (the same towers + billboards whoever asks, whenever)', () => {
  // the view's window ends 448 samples past (the car − 96) rounded down to 8; the engine keeps the car + AHEAD built
  const far = 448 - 96 + 7;
  assert.ok(far + REACH < AHEAD, `the window's far end + REACH (${far + REACH}) is short of what the engine keeps built (${AHEAD})`);
  const out = new Int32Array(8), o2 = new Int32Array(8);
  for (const seed of [2, 9, 31]) {
    // (`full` is built far past the window — the ring keeps 4,096 samples: both stay inside it)
    const full = resetCourse(createCourse(), seed), C = resetCourse(createCourse(), seed);
    for (let idx = 48; idx < 5200; idx += 37) {
      ensure(C, idx + AHEAD); ensure(full, idx + 2400);  // (C: what a run has built when the car is at idx — nothing more)
      const k0 = Math.floor(idx / 8) * 8 - 96;
      for (let slot = Math.max(0, Math.ceil(k0 / TOWER_EVERY)); slot * TOWER_EVERY < k0 + 448; slot++) for (const side of [-1, 1]) {
        const a = towerAt(C, slot, side, out), b = towerAt(full, slot, side, o2);
        assert.equal(a, b); if (a) assert.deepEqual([...out.slice(0, TW.n)], [...o2.slice(0, TW.n)]);
      }
      for (let q = Math.max(0, Math.ceil((k0 - BOARD_AT) / BOARD_EVERY)); q * BOARD_EVERY + BOARD_AT < k0 + 448; q++) {
        const a = boardAt(C, q, out), b = boardAt(full, q, o2);
        assert.equal(a, b); if (a) assert.deepEqual([...out.slice(0, BD.n)], [...o2.slice(0, BD.n)]);
      }
    }
  }
});

test('THE SCENERY — the billboards: now and then, never by a bridge, on the inside of the corner that comes next, where the road runs up the screen', () => {
  const out = new Int32Array(8), faces = new Array(BOARD_FACES).fill(0);
  let boards = 0, metres = 0, sides = [0, 0];
  for (let seed = 1; seed <= 40; seed++) {
    const C = road(seed, 4000, seed % 5 === 0 ? { from: 6 } : null);
    let last = -1e9;
    metres += 1800;
    for (let q = 0; q * BOARD_EVERY + BOARD_AT < 3600; q++) {
      if (!boardAt(C, q, out)) continue;
      const k = out[BD.k];
      boards++; faces[out[BD.face]]++; sides[out[BD.side] > 0 ? 1 : 0]++;
      assert.equal(k, q * BOARD_EVERY + BOARD_AT); assert.ok(k >= 88, 'never on the start line\'s first metres');
      assert.ok(k - last >= 3 * BOARD_EVERY, `seed ${seed}: two boards ${(k - last) / 2} m apart (never within 144 m)`); last = k;
      for (let j = k - 48; j <= k + 48; j++) assert.equal(C.pb[j & MASK], 0, 'never within 24 m of a bridge');
      assert.equal(out[BD.side], C.ps[k & MASK] < 0 ? -1 : 1, 'the inside of the corner that comes next (the chevrons own the outside)');
      assert.ok(Math.abs(C.ph[k & MASK]) <= 22 * DEG, 'the road runs within 22° of up the screen there');
      if (C.pt[k & MASK] !== 0) assert.equal(Math.sign(C.pt[k & MASK]), out[BD.side], 'a chevron at its sample stands on the OTHER side (the outside of the corner)');
      assert.ok(k % 96 !== 0 && k % 96 !== 48, 'never at a street lamp\'s sample');
    }
  }
  const per = metres / boards;
  assert.ok(per > 180 && per < 700, `one billboard every ${per.toFixed(0)} m (${boards} in ${metres / 1000} km) — now and then`);
  assert.ok(faces.every(n => n > boards * 0.12) && faces[0] > faces[1] && faces[0] > faces[2], `all three faces, the flamingo the most often — ${faces}`);
  assert.ok(sides[0] > boards * 0.3 && sides[1] > boards * 0.3, `both sides — ${sides}`);
});

test('THE BRIDGE — its shape (world.js): the legs stand OUTSIDE the deck, only THE HEAD spans the road, the cables hang whole, the hangers are evenly spaced', () => {
  const T = bridgeTemplates();
  assert.equal(T.length, STAGES.length, 'a bridge laid for every row of THE STAGES');
  for (const [row, t] of T.entries()) {
    const R = STAGES[row], len = R[COL.b], rows = bridgeBlocks(row), o0 = R[COL.w] / 10 + SHOULDER + WALL_T, oN = STAGES[Math.min(row + 1, STAGES.length - 1)][COL.w] / 10 + SHOULDER + WALL_T;
    assert.equal(t.n, rows.length); assert.ok(t.n <= BRIDGE_MAX && t.n > 300, `row ${row}: ${t.n} blocks (the buffers hold ${BRIDGE_MAX})`);
    assert.equal(t.len, len); assert.equal(t.samples, len * PER_M);
    const head = rows.filter(r => r.flag === 1), rest = rows.filter(r => r.flag !== 1);
    assert.equal(t.head, head.length); assert.ok(head.length > 80);
    // READABILITY: nothing but the head reaches in past the barrier's inner face — nothing stands over the road or its shoulders
    for (const r of rest) {
      const t01 = -r.z / len, o = t01 <= 0.4 ? o0 : o0 + (oN - o0) * (t01 - 0.4) / 0.6, inner = Math.abs(r.x) - r.sx / 2;
      assert.equal(r.rz, 0, 'only the head has parts turned across the road');
      assert.ok(inner >= o - WALL_T - 0.02, `row ${row}: a block of kind ${r.kind} at x ${r.x.toFixed(2)} (${r.sx.toFixed(2)} wide), ${(-r.z).toFixed(0)} m along reaches in to ${inner.toFixed(2)} m — the barrier's inner face is at ${(o - WALL_T).toFixed(2)}`);
    }
    // THE HEAD: all of it over the road's span, all of it above the arch's springing (it clears every car), each tower's the same
    for (const r of head) assert.ok(r.y - r.sy / 2 > BRIDGE.spring - 2.2 && Math.abs(r.x) < o0 + 2, `row ${row}: a head block at y ${r.y.toFixed(1)}`);
    for (const r of head) assert.ok(Math.min(Math.abs(-r.z - len * TOWER_A / 100), Math.abs(-r.z - len * TOWER_B / 100)) < 2, `row ${row}: the heads stand at the two towers (${TOWER_A} % + ${TOWER_B} % of the span)`);
    assert.equal(head.filter(r => Math.abs(-r.z - len * TOWER_A / 100) < 2).length * 2, head.length, 'the two heads are the same');
    assert.ok(Math.max(...head.map(r => r.y + r.sy / 2)) <= BRIDGE.crown + 0.6 && Math.max(...head.map(r => r.y)) > BRIDGE.crown - 4, 'the sunburst crown tops the head');
    // the legs: four, either side of each tower, sinking into the clouds
    const piers = rest.filter(r => r.kind === 0 && r.y < -10);
    assert.equal(piers.length, 4); for (const p of piers) assert.ok(p.y - p.sy / 2 <= -45 && Math.abs(p.x) - p.sx / 2 >= o0 - WALL_T);
    // the cables: two (one a side), each ONE unbroken line from the deck's near end over both saddles to its far end
    for (const sd of [-1, 1]) {
      const cable = rest.filter(r => r.kind === 2 && Math.sign(r.x) === sd).sort((a, b) => b.z - a.z);
      assert.equal(cable.length, 46, 'ten + twenty-six + ten pieces');
      let endY = null, endZ = null, top = 0;
      for (const c of cable) {
        const L = c.sz - 0.06, dy = -Math.sin(c.rx) * L / 2, dz = Math.cos(c.rx) * L / 2, y0 = c.y - dy, z0 = c.z - dz, y1 = c.y + dy, z1 = c.z + dz;      // (its own Z runs along it)
        const [ay, az, by, bz] = z0 > z1 ? [y0, z0, y1, z1] : [y1, z1, y0, z0];
        if (endY !== null) assert.ok(Math.abs(ay - endY) < 0.02 && Math.abs(az - endZ) < 0.02, `row ${row}: the cable is unbroken (${ay.toFixed(2)} / ${endY.toFixed(2)})`);
        else assert.ok(Math.abs(az) < 0.05 && ay < 1, 'it starts at the deck\'s near end');
        endY = by; endZ = bz; top = Math.max(top, ay, by);
      }
      assert.ok(Math.abs(endZ + len) < 0.05 && endY < 1, 'it ends at the deck\'s far end');
      assert.ok(Math.abs(top - BRIDGE.legTop) < 0.05, 'it crosses the saddles');
      assert.ok(Math.min(...cable.map(c => c.y)) > 0.6, 'never below the rail');
      // the hangers: EVEN spacing (every gap a whole number of the one step), under the cable, down to the walk
      const hang = rest.filter(r => r.kind === 3 && Math.sign(r.x) === sd).sort((a, b) => b.z - a.z), step = len / Math.floor(len / BRIDGE.hang);
      assert.ok(hang.length >= 16, `row ${row}: ${hang.length} hangers a side`);
      for (let i = 1; i < hang.length; i++) { const gap = (hang[i - 1].z - hang[i].z) / step; assert.ok(Math.abs(gap - Math.round(gap)) < 1e-6 && Math.round(gap) >= 1, `row ${row}: the hangers are evenly spaced (a gap of ${gap.toFixed(3)} steps)`); }
      assert.ok(hang.filter((h, i) => i > 0 && Math.round((hang[i - 1].z - h.z) / step) === 1).length >= hang.length - 5, 'gaps only at the two towers + where the cable is at the rail');
      for (const h of hang) assert.ok(Math.abs(h.y - h.sy / 2 - 0.25) < 0.01 && h.sy > 1.2, 'a hanger stands on the walk');
    }
  }
  // the head fades before it can be between the camera and the car: gone while its tower is nearer than fadeFrom ahead (and behind)
  assert.ok(BRIDGE.fadeFrom >= 2 && BRIDGE.fadeTo > BRIDGE.fadeFrom + 6 && BRIDGE.fadeTo <= 20);
  assert.ok(BRIDGE.legIn > 0 && BRIDGE.apex > BRIDGE.spring + 3 && BRIDGE.crown > BRIDGE.legTop + 6);
});

test('THE TOWERS THROUGH THE CLOUDS — six variants (world.js): a tip, setbacks, neon trims, windows, a shaft down into the clouds', () => {
  const { T, tint, neon, most } = towerTemplates();
  assert.equal(T.length, TOWER_KINDS); assert.equal(tint.length, TOWER_TINTS * 9); assert.equal(neon.length, 4 * 6);
  for (const [k, t] of T.entries()) {
    let top = -1e9, trims = 0, wins = 0, floors = 0, tapered = 0;
    for (let b = 0; b < t.n; b++) {
      const y = t.m[b * 16 + 13], sy = Math.hypot(t.m[b * 16 + 4], t.m[b * 16 + 5], t.m[b * 16 + 6]), kind = t.info[b * 4], flag = t.info[b * 4 + 3];
      top = Math.max(top, y + sy / 2);
      if (kind === 1) { trims++; assert.ok(t.role[b * 2 + 1] >= 1, 'a trim is a neon tube by night'); }
      if (flag === 2) wins++;
      if (t.floor[b]) floors++;
      if (t.info[b * 4 + 1] !== 1) tapered++;
      assert.ok(flag !== 1, 'no tower part is a bridge\'s head'); assert.ok(t.role[b * 2] <= 2 && t.role[b * 2 + 1] <= 2);
    }
    assert.ok(top <= 0.01 && top > -3, `variant ${k}: its tip is its template's top (${top.toFixed(2)})`);
    assert.ok(trims >= 8 && wins >= 2 && floors >= 1 && tapered >= 1 && t.n >= 15, `variant ${k}: ${t.n} blocks — ${trims} trims, ${wins} windowed bodies, ${floors} shaft(s), ${tapered} tapered`);
    assert.ok(t.half <= 7.25, `variant ${k}: half its footprint is ${t.half.toFixed(2)} m (the scenery keeps 7.2 m × its size clear)`);
  }
  assert.ok(most * 20 <= SKY_MAX, `twenty of the biggest variant (${most} blocks) fit the buffers (${SKY_MAX})`);
  assert.ok(SKY_FLOOR < -70, 'a shaft runs far into the clouds');
});

/** a WebP's size (its VP8L / VP8 header) */
function webpSize(p) {
  const b = readFileSync(new URL(`../${p}`, import.meta.url));
  assert.equal(b.toString('ascii', 0, 4), 'RIFF'); assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { kind, w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 }; }
  if (kind === 'VP8 ') return { kind, w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  return { kind, w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
}

test('THE WORLD\'s FILES: the billboard + its three faces + THE LOGO — built from the delivery (only read), credited in the repo AND on the page', () => {
  const build = read('scripts/build-sideways-assets.py'), view = read(`${SW}view.js`), lab = read(`${SW}lab.js`);
  for (const f of ['assets/sideways/models/billboard.glb', 'assets/sideways/world/boards.webp', 'assets/sideways/title/logo.webp', 'assets/sideways/world/CREDITS.md', 'assets/sideways/title/CREDITS.md']) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
  // the billboard: Kenney's file as it came — a GLB whose face material is still named
  const glb = readFileSync(new URL('../assets/sideways/models/billboard.glb', import.meta.url));
  assert.equal(glb.readUInt32LE(0), 0x46546c67); assert.equal(glb.length, 11972, 'byte for byte');
  const json = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
  assert.deepEqual(json.materials.map(m => m.name).sort(), ['bark', 'grey', 'road', 'tankco']);
  // the faces: three 640 × 360 pictures, one over the other · THE LOGO: the crop at its own size, LOSSLESS (its crisp white edge)
  assert.deepEqual(webpSize('assets/sideways/world/boards.webp'), { kind: 'VP8 ', w: 640, h: 1080 });
  const logo = webpSize('assets/sideways/title/logo.webp');
  assert.equal(logo.kind, 'VP8L', 'the logo is saved lossless'); assert.ok(logo.w <= 1280 && logo.h <= 720, 'a crop of the 1280 × 720 delivery — never resized up');
  assert.match(view, new RegExp(`export const LOGO = Object\\.freeze\\(\\{ w: ${logo.w}, h: ${logo.h}, file: 'logo\\.webp', most: 640 \\}\\);`), 'the view knows the picture\'s own size');
  assert.match(read('css/sideways-lab.css'), new RegExp(`aspect-ratio: ${logo.w} / ${logo.h};`));
  // the build: reads the delivery, never edits it; the logo is CROPPED, never keyed, never resized; its rim is checked to be black
  assert.match(build, /LOGO = 'title\/v3\/title-4-drift\.png'/, 'the owner\'s pick: DRIFT');
  assert.match(build, /shutil\.copyfile\(src, os\.path\.join\(MODELS, 'billboard\.glb'\)\)/);
  assert.match(build, /logo\.save\(out, 'WEBP', lossless=True/); assert.match(build, /assert rim == 0/);
  const fn = build.slice(build.indexOf('def world():'), build.indexOf('ALONE = '));
  assert.doesNotMatch(fn, /\.resize\([^)]*\)[^\n]*logo|logo[^\n]*\.resize\(/, 'the logo is never resized');
  assert.doesNotMatch(build, /os\.remove|os\.rename|shutil\.move|open\(src, 'w/);
  // the credits: in the repo …
  assert.match(read('assets/sideways/world/CREDITS.md'), /billboard art made with Grok for this game/); assert.match(read('assets/sideways/title/CREDITS.md'), /title art made with Grok for this game/);
  assert.match(read('assets/sideways/models/CREDITS.md'), /billboard\.glb[\s\S]*Kenney \(www\.kenney\.nl\), CC0/);
  // … and on the page (a .md never ships)
  assert.ok(lab.includes('THE TITLE + THE BILLBOARDS’ PICTURES: made with Grok for this game.') && lab.includes('THE BRIDGE + THE TOWERS: built in code to the owner’s paintings (bridge concept art made with Grok for this game).'));
});

test('THE WORLD in the view (as source): one or two draws a piece, twins that ride, everything warmed behind the opening, zero garbage', () => {
  const view = read(`${SW}view.js`), world = read(`${SW}world.js`), lab = read(`${SW}lab.js`), props = read(`${SW}props.js`);
  assert.doesNotMatch(world, /from 'three'/, 'the shapes are numbers (three.js is handed in where it is needed)');
  assert.doesNotMatch(view, /PLACEHOLDER BRIDGE|TOWER_H = 12|function part\(/,'the placeholder bridge is gone');
  // THE BRIDGE: ONE instanced draw in the main picture (+ its twin in the glow's scene, + its shadow by day); a new bridge = ONE copy of its template
  assert.match(view, /const bridge = bridgeB\.mesh\(new THREE\.ShaderMaterial\(\{ vertexShader: DECO_V, fragmentShader: DECO_F, uniforms: bridgeU, transparent: true \}\)\);/);
  assert.match(view, /bridgeB\.m\.set\(T\.m\); bridgeB\.col\.set\(T\.col\); bridgeB\.glow\.set\(T\.glow\); bridgeB\.info\.set\(T\.info\); bridgeB\.flush\(\);/, 'laid by a copy');
  assert.match(view, /if \(SC\[BR\.k0\] !== NUMI\[0\]\) \{/, '… once a bridge, not once a rebuild');
  assert.match(view, /bridge\.castShadow = true;/); assert.match(view, /bridge\.customDepthMaterial = bridgeDepth;/);
  // its head fades as the car comes under it — in the picture, in the glow's twin and in its shadow
  assert.match(world, /vFade = aInfo\.w > 0\.5 && aInfo\.w < 1\.5 \? smoothstep\(uHead\.y, uHead\.z, uHead\.x - m\[3\]\.z\) : 1\.0;/);
  assert.match(view, /bridgeU\.uHead\.value\.x = cz;/, 'the car\'s place, every frame');
  assert.match(view, /uHead: \{ value: new THREE\.Vector4\(0, BRIDGE\.fadeFrom, BRIDGE\.fadeTo, 0\) \}/);
  // THE FLASH: P3's hook, wired
  // (the neon palettes: the hook runs at EVERY GEAR UP — it carries the new pair up the bridge; ?gear=flash makes its front a bright one)
  assert.match(view, /bridgeFlash\(t\) \{ NUM\[2\] = t < 0 \|\| t >= 1 \? -1 : t; \}/); assert.match(lab, /const FLASH = q\.get\('gear'\) === 'flash'/);
  assert.match(lab, /view\.bridgeFlash\(state === 'run' && K\.gearTick >= 0 \? \(K\.t - K\.gearTick\) \/ FADE_TICKS : -1\);/); assert.match(lab, /flash: FLASH \? 1 : 0\.35/);
  // THE TOWERS: in THE SOFT PASS (half size, under the road), between the lower clouds and the near ones; their glow kept under the horizon line
  assert.match(view, /skyline\.renderOrder = -4; skyline\.visible = false; soft\.add\(skyline\);/); assert.match(view, /clouds\.renderOrder = -5;/); assert.match(view, /cloudsNear\.renderOrder = -3;/);
  assert.match(view, /const softRT = new THREE\.WebGLRenderTarget\(4, 4, \{ depthBuffer: true,/, 'the towers are solid shapes: the soft pass has a depth buffer');
  assert.match(world, /if \(uCut\.z > 0\.5\) a \*= smoothstep\(uCut\.y - 0\.012, uCut\.y \+ 0\.03, 1\.0 - gl_FragCoord\.y \/ uCut\.x\);/);
  assert.match(view, /if \(WORLD && slot0 !== NUMI\[1\]\) \{ NUMI\[1\] = slot0; laySky\(k0, ox, oz\); \}/, 'laid again only when the window has moved on a whole slot');
  // `?world=0` — the A/B: P2B's bare roadside (the before of the draw calls + the ghost test's strict half)
  assert.match(view, /const WORLD = world !== false;/); assert.match(lab, /world: q\.get\('world'\) !== '0'/);
  // they follow the stage: the same two colours, the same fade
  assert.match(view, /skyDecoU\.uNightBody\.value\.copy\(cA\.set\(a\.top\)\)\.lerp\(cB\.set\(b\.top\), fade\)/); assert.match(view, /skyDecoU\.uTint\.value\.copy\(cA\.set\(a\.hor\)\)\.lerp\(cB\.set\(b\.hor\), fade\)/);
  // windows = a baked picture, never geometry
  assert.match(world, /export function windowTexture\(THREE\) \{/); assert.match(world, /new THREE\.DataTexture\(d, W, W, THREE\.RGBAFormat\)/);
  // THE BILLBOARDS: instanced — the frame, the faces, the faces' twin; ONE picture for the three faces
  assert.match(view, /const boards = new THREE\.InstancedMesh\(props\.board, propM, MAX_BOARDS\);/); assert.match(view, /boardGlow\.instanceMatrix = boards\.instanceMatrix;/);
  assert.match(view, /vUv = vec2\(uv\.x, \(clamp\(uv\.y, 0\.012, 0\.988\) \+ 2\.0 - aFace\) \/ 3\.0\);/);
  assert.match(props, /export const BOARD = Object\.freeze\(\{ w: 5\.2, h: 5\.2 \* 9 \/ 16, hinge: 2\.45, tilt: 0\.6,/, 'a 16 : 9 picture, leaning back to the overhead camera');
  // the twins: each has ITS OWN material and rides its original
  for (const m of ['bridgeGlow', 'skyGlow', 'boardGlow']) assert.match(view, new RegExp(`${m}\\b[^\\n]*ride\\(|ride\\(${m}\\b`), `${m} rides`);
  // behind the opening: the pictures, the layouts run hot, every program compiled with a stand-in bridge + billboard
  assert.match(view, /loadPicture\(`\$\{WORLD_URL\}boards\.webp\?v=\$\{WORLD_REV\}`\)/); assert.match(view, /loadPicture\(`\$\{TITLE_URL\}\$\{LOGO\.file\}\?v=\$\{WORLD_REV\}`\)/);
  assert.match(view, /return skyTex\[l\]\.every\(Boolean\) && !!cloudTex && !!rippleTex && roadPics === 4 && worldPics === 2;/);
  assert.match(lab, /view\.reset\(R\.course\); view\.settle\(K\.idx, settled \? 2 : 60\); settled = true;/, 'the layouts are run behind the opening');
  assert.match(lab, /view\.prime\(true, K\.idx\);\n  view\.frame\(D\);[\s\S]{0,160}view\.frame\(D\);[\s\S]{0,80}view\.prime\(false, K\.idx\);/, 'the warm frames draw a stand-in bridge + billboard');
  // ZERO GARBAGE: the skyline's layout is typed arrays + whole-number scenery — no list, record, closure or call that carries a float
  const lay = view.slice(view.indexOf('  function laySky(k0, ox, oz) {') + 32, view.indexOf('  function noBridge()'));
  assert.ok(lay.length > 1500);
  assert.doesNotMatch(lay.replace(/\/\/.*$/gm, ''), /=>|\bfunction\b|\bnew \w|`|\.map\(|\.push\(|=\s*\[[^\]]|=\s*\{[^}]/, 'laySky: no closure, no new, no list / record literal');
});

test('THE TITLE SCREEN (as source): THE LOGO drawn so its black vanishes, a soft dark backing by day, ONE pink bar, the setting, no pills', () => {
  const view = read(`${SW}view.js`), lab = read(`${SW}lab.js`), css = read('css/sideways-lab.css');
  // the blend: out = logo + (1 − its brightest channel) × the scene — premultiplied; the picture's own bytes (never colour-managed, never keyed)
  assert.match(view, /blending: THREE\.CustomBlending, blendSrc: THREE\.OneFactor, blendDst: THREE\.OneMinusSrcAlphaFactor/);
  assert.match(view, /float top = max\(L\.r, max\(L\.g, L\.b\)\);/); assert.match(view, /gl_FragColor = vec4\(\(L \+ vec3\(0\.03, 0\.018, 0\.065\) \* back \* \(1\.0 - top\)\) \* uA, \(1\.0 - \(1\.0 - back\) \* \(1\.0 - top\)\) \* uA\);/);
  assert.match(view, /titleU\.tLogo\.value = upload\(im, false, false, true\);/, 'its own bytes: no colour space');
  const titleF = view.slice(view.indexOf('const TITLE_F = `'), view.indexOf('}`;', view.indexOf('const TITLE_F = `')));
  assert.doesNotMatch(titleF, /colorspace_fragment/, 'the picture\'s bytes go to the screen as they are');
  // the backing: by DAY only, soft — it is 0 at the quad's edge (never a box)
  assert.match(view, /vec2 e = max\(abs\(q - 0\.5\) - vec2\(0\.46, 0\.3\), 0\.0\) \/ \(vec2\(0\.04, 0\.2\) \+ uPad\);\s*float back = uBack \* \(1\.0 - smoothstep\(0\.0, 1\.0, length\(e\)\)\);/, 'whole behind the word, 0 at the quad\'s edge');
  assert.match(view, /uPad: \{ value: new THREE\.Vector2\(0\.03, 0\.42\) \}/, 'a margin small enough that the quad never leaves the screen (94 vw × 1.06)');
  assert.match(view, /titleBack: 0\.5,/); assert.match(view, /boardK: 1\.05, titleBack: 0,/); assert.match(view, /titleU\.uBack\.value = L\.titleBack;/);
  // its own size, never upscaled: the page caps its box at the picture's own pixels on this screen
  assert.match(lab, /logoEl\.style\.setProperty\('--sw-logo-w', `\$\{Math\.floor\(Math\.min\(LOGO\.most, LOGO\.w \/ view\.info\(\)\.dpr\)\)\}px`\);/);
  assert.match(css, /\.sw-logo \{[^}]*width: min\(94vw, var\(--sw-logo-w, 640px\)\);/);
  assert.match(lab, /const logoEl = h\('h1\.sw-logo', \{ 'aria-label': 'SIDEWAYS' \}\);/, 'the title has a name for a reader');
  // ONE pink main: the shell's end-screen BAR (a rounded rectangle) — never a tube, never a capsule; gold is never a button
  assert.match(lab, /const drive = h\('button\.final-bar\.sw-drive', \{ type: 'button' \}, h\('span\.final-bar-t', 'TAP TO DRIVE'\)\);/);
  assert.equal(lab.split("h('button.final-bar").length - 1, 2, 'two bars in the whole lab: the title\'s + the OUT card\'s (never both on screen)');
  assert.match(css, /\.sw-hint \{ --fin: #ff4fd8; --fin-ink: #1c0519;/, 'hot pink, dark ink');
  assert.match(read('css/components.css'), /\.final-bar \{[^}]*border-radius: 12px;/, 'a rounded RECTANGLE');
  assert.doesNotMatch(css, /border-radius:\s*(999|9999|50%|100px|[2-9]\dpx)/, 'NO PILLS anywhere in the lab');
  assert.match(lab, /drive\.addEventListener\('pointerup', e => \{ e\.stopPropagation\(\); if \(state === 'ready'\) start\(\); \}\);/, 'the bar acts on its own press + lift');
  // the logo shows on the start line only; the score + the split guide come with the run
  assert.match(lab, /if \(state === 'ready'\) \{ if \(N\[TITLE_A\] !== 1\) \{ N\[TITLE_A\] = 1; view\.title\(1\); \} \}/);
  assert.match(css, /\.sw-app\[data-state='ready'\] \.sw-hud,[^{]*\{ opacity: 0; \}/); assert.match(css, /\.sw-app:not\(\[data-state='run'\]\) \.sw-split \{ opacity: 0; transition: none; \}/);
});
