// SIDEWAYS P2C add-on — THE NEON PALETTES (docs/sideways.md "THE NEON PALETTES"; the owner, Dec 4: "always the same pink + cyan"):
// the neon is a PAIR, a new one every GEAR UP; WHICH pair a stage wears is PURE (scenery.js#neonAt — f(the run's seed, the stage, the
// look): the same colours for everyone on a seed in a look), from THE TABLE (a pair only in the zones where it stays clear); every neon in the
// view is a UNIFORM (nothing is rebuilt). COSMETIC ONLY: the engine, the replay and the hash never read it.
// P3A: a run's FIRST stage — the one the TITLE shows — wears one of THE TITLE's PAIRS (no cyan, aqua or violet beside the logo).
// The browser's half (the table measured off the finished picture, the wave, the shots): tests/integration/sideways-lab.mjs --only=neon.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { neonAt, neonRow, NEON_PAIRS, NEON_OK, NEON_TITLE } from '../js/games/sideways/scenery.js';
import { NEONS, bridgeBlocks, bridgeTemplates, towerTemplates } from '../js/games/sideways/world.js';
import { createCourse, resetCourse } from '../js/games/sideways/course.js';
import { playBot } from '../js/games/sideways/bot.js';
import { tuneOf, replay } from '../js/games/sideways/engine.js';
import { LOG_V } from '../js/games/sideways/tuning.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const SW = 'js/games/sideways/', LOOKS = ['night', 'day'];
const rgb = hex => [hex >> 16 & 255, hex >> 8 & 255, hex & 255];
/** sRGB → CIE Lab (D65) + ΔE76 — how far two colours are apart to an eye */
const lab = hex => { const f = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, [r, g, b] = rgb(hex).map(f), t = u => (u > 0.008856 ? Math.cbrt(u) : 7.787 * u + 16 / 116);
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505, y = 0.2126 * r + 0.7152 * g + 0.0722 * b, z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089; return [116 * t(y) - 16, 500 * (t(x) - t(y)), 200 * (t(y) - t(z))]; };
const dE = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };

test('THE PAIRS: eight of them, MIAMI one of many — every colour its own, bright enough to be a tube, the day\'s pastels softer', () => {
  assert.equal(NEONS.length, NEON_PAIRS); assert.ok(NEON_PAIRS >= 6, 'the owner named six: there are at least those');
  assert.deepEqual(NEONS.map(n => n.name), ['MIAMI', 'SUNSET', 'ULTRAVIOLET', 'TOXIC', 'GOLD RUSH', 'ICE', 'LAGOON', 'EMBER']);
  assert.deepEqual([NEONS[0].a, NEONS[0].b], [0xff3fc0, 0x2fe9ff], 'MIAMI is P2B\'s pink + cyan, to the bit');
  const all = NEONS.flatMap(n => [n.a, n.b]);
  for (const c of all) assert.ok(Math.max(...rgb(c)) >= 0xe6, `#${c.toString(16)}: a tube is bright (its strongest channel)`);
  // no two PAIRS look alike: at least one of their two tubes is clearly another colour (TOXIC's teal + LAGOON's aqua are near — their
  // first colours, lime + coral, are not)
  for (const [i, p] of NEONS.entries()) for (const [j, q] of NEONS.entries()) if (j > i) assert.ok(Math.max(dE(p.a, q.a), dE(p.b, q.b)) > 30, `${p.name} and ${q.name} are two looks (ΔE ${Math.max(dE(p.a, q.a), dE(p.b, q.b)).toFixed(0)})`);
  for (const n of NEONS) {
    assert.ok(dE(n.a, n.b) > 30, `${n.name}: its two tubes are clearly two colours (ΔE ${dE(n.a, n.b).toFixed(0)}) — left and right never read as one`);
    // DAY: pastels — lighter + greyer than the night's tube, never darker than the bridge's own cream by much
    for (const [night, day] of [[n.a, n.da], [n.b, n.db]]) {
      const sat = c => { const [r, g, b] = rgb(c); return Math.max(r, g, b) - Math.min(r, g, b); };
      // (a tube that is all but white already — ICE's — has no colour left to soften: its pastel is the bridge's own cream)
      assert.ok((sat(night) < 40 || sat(day) < sat(night) * 0.75) && Math.min(...rgb(day)) >= 0x70, `${n.name}: #${day.toString(16)} is a pastel of #${night.toString(16)}`);
    }
  }
  assert.deepEqual([NEONS[0].da, NEONS[0].db], [0xf4a68c, 0x8fd6bf], 'MIAMI\'s day = the paintings\' salmon + mint');
});

test('THE TABLE (U3 — the owner\'s; U4: no EMBER by day): the pairs each zone may wear, by look — two at least, never one twice', () => {
  const N = ['MIAMI', 'SUNSET', 'ULTRAVIOLET', 'TOXIC', 'GOLD RUSH', 'ICE', 'LAGOON', 'EMBER'], names = l => l.map(k => N[k]).sort(), set = (...w) => w.sort(), cold = set('SUNSET', 'GOLD RUSH', 'LAGOON');
  assert.deepEqual(NEON_OK.day.map(names), [set('SUNSET', 'GOLD RUSH'), set('SUNSET', 'GOLD RUSH', 'LAGOON', 'TOXIC'), set('ULTRAVIOLET', 'MIAMI', 'TOXIC'), cold, set(...N.slice(0, 7))]);
  assert.deepEqual(NEON_OK.night.map(names), [set('GOLD RUSH', 'EMBER'), set('EMBER', 'TOXIC'), set('MIAMI', 'TOXIC', 'GOLD RUSH'), cold, set(...N)]);
  for (const look of LOOKS) for (const l of NEON_OK[look]) { assert.ok(Object.isFrozen(l) && l.length >= 2 && new Set(l).size === l.length, `${look}: ${l}`); assert.ok(l.every(k => k >= 0 && k < NEON_PAIRS)); }
  // a stage's row = its ZONE's (districts.js): clear's two gears · fog · snow · the storm + the tunnel
  assert.deepEqual([0, 1, 2, 3, 4, 6, 7, 14, 15, 40].map(neonRow), [0, 1, 2, 2, 3, 3, 4, 4, 4, 4]);
  // (whether a pair stands out is the browser's to measure, off the finished picture: sideways-lab.mjs --only=neon, ΔE 32)
});

test('THE PROGRESSION: the pair + the order are the SEED\'s + the look\'s — the same for everyone on them; a new pair every GEAR UP, from its zone\'s list, wherever a run starts', () => {
  for (const look of LOOKS) {
    const first = new Array(NEON_PAIRS).fill(0), orders = new Set();
    for (let seed = 1; seed <= 600; seed++) {
      const sd = resetCourse(createCourse(), seed).sd;
      // (THE TRAP: a day that starts in the fog has no warm pair at all — a start outside CLEAR takes the zone's whole list)
      for (const from of seed <= 200 ? [0, 1, 2, 4, 7, 15] : [0]) {
        let last = -1; const seq = [];
        for (let st = from; st < from + 20; st++) {
          const k = neonAt(sd, st, from, look), ok = NEON_OK[look][neonRow(st)];
          assert.ok(ok.includes(k), `${look} seed ${seed} from ${from} stage ${st}: pair ${k} is in its zone's list`); assert.notEqual(k, last, 'never the same pair twice running');
          if (st === from && from < 2) assert.ok(NEON_TITLE.includes(k), 'a run that starts in CLEAR opens on a warm pair');
          assert.equal(k, neonAt(sd, st, from, look), 'the same answer whenever it is asked'); last = k; seq.push(k);
        }
        assert.equal(neonAt(sd, from - 1, from, look), seq[0], 'before the first stage = the first stage');
        if (from === 0) { first[seq[0]]++; orders.add(seq.slice(0, 6).join()); }
      }
    }
    for (const k of NEON_OK[look][0]) assert.ok(first[k] > 200, `${look}: pair ${k} opens ${first[k]} of 600 runs`);
    assert.ok(orders.size > 60, `${look}: ${orders.size} different first-six orders in 600 seeds`);
  }
  // a run started in the fog, the storm …: every pair of the zone's list gets its turn at the start
  for (const look of LOOKS) for (const from of [2, 4, 7, 15]) { const seen = new Set(); for (let seed = 1; seed <= 200; seed++) seen.add(neonAt(resetCourse(createCourse(), seed).sd, from, from, look)); assert.equal(seen.size, NEON_OK[look][neonRow(from)].length); }
  // a string seed (a match's, the daily's) and a number seed are both a seed
  assert.equal(neonAt(resetCourse(createCourse(), 'daily-2026-12-04').sd, 3), neonAt(resetCourse(createCourse(), 'daily-2026-12-04').sd, 3));
});

test('THE TITLE\'s PAIRS: no cyan, aqua or violet beside the logo; the view asks with the run\'s own first stage + its look (one pair, no jump at the tap)', () => {
  assert.deepEqual([...NEON_TITLE], [1, 4, 7], 'SUNSET · GOLD RUSH · EMBER');
  // measured, not named: neither colour of a title pair is a cyan, an aqua or a violet (its hue: a red, an orange, a yellow or a hot pink)
  const hue = hex => { const [r, g, b] = rgb(hex).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn || 1; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
  for (const k of NEON_TITLE) for (const c of [NEONS[k].a, NEONS[k].b]) { const h = hue(c); assert.ok(h <= 62 || h >= 318, `${NEONS[k].name}: #${c.toString(16)} is warm (hue ${h.toFixed(0)}°)`); }
  const view = read(`${SW}view.js`);
  assert.match(view, /const sd = C \? C\.sd : 1, first = C \? C\.T\.from : 0, st = stage < first \? first : stage;/);
  assert.match(view, /const n1 = NEON_PIN >= 0 \? NEON_PIN : neonAt\(sd, st, first, look\), n0 = NEON_PIN >= 0 \|\| st <= first \? n1 : neonAt\(sd, st - 1, first, look\), P0 = PAIRS\[look\]\[n0\], P1 = PAIRS\[look\]\[n1\];/, 'the stage\'s pair + the one before it: the seed\'s (or the pinned one)');
  // THE ONE CALLER: the view draws every road — mine, a rival's I watch, the daily's, the share picture's, the title's — so they all agree
  for (const g of ['stage', 'screen', 'daily-run', 'ghosts', 'daily-share', 'card', 'share', 'play', 'lab']) assert.doesNotMatch(read(`${SW}${g}.js`), /neonAt/, `${g}.js asks the view`);
});

test('U3 — THE COLOURS: ULTRAVIOLET lighter, EMBER\'s right side pale (the gem\'s yellow is the gem\'s) · the day\'s stripes are the night\'s tubes but ICE\'s · the fog by night under the tubes', () => {
  const by = n => NEONS.find(x => x.name === n);
  assert.deepEqual([by('ULTRAVIOLET').a, by('ULTRAVIOLET').b, by('EMBER').b], [0xb866ff, 0x4d9bff, 0xfff08a]);
  for (const n of NEONS) assert.deepEqual([n.sa, n.sb], n.name === 'ICE' ? [0x2b3a8c, 0x5cc8ff] : [n.a, n.b], n.name);
  const dv = read(`${SW}district-view.js`);
  assert.match(dv, /dim: 0\.6 \}\);/); assert.match(dv, /fogA\.copy\(night \? neon\.a : neon\.da\)\.multiplyScalar\(night \? MIST\.dim : 1\);/);
});

test('COSMETIC ONLY: the engine, the replay and the hash never read the neon — and nothing in a shape names a colour of it', () => {
  // the five rule files do not import the scenery, and the scenery's neon reads nothing of a run but its seed
  for (const f of ['tables.js', 'tuning.js', 'course.js', 'engine.js', 'bot.js']) assert.doesNotMatch(read(`${SW}${f}`), /from '\.\/(scenery|world)\.js'|neon/i, `${f} knows nothing of the neon`);
  assert.equal(LOG_V, 15, 'the log is V14 (BUSIER SMART TRAFFIC · v13: GOLD GEMS + SMART TRAFFIC · THE LATE GAME: THE RAMP + BIG GEAR + THE LATE CHASE + THE SHAKE · 7B: THE COP CHASE · 7A: JUMPS · P3A: TWO THUMBS only + PERFECT · P4B: no straighten · P4C: traffic · P6: fair traffic + the meaner curve II · P6B: THE SEE LINE · FIX A: THE CURVE KEEPS CLIMBING — nothing of the neon)');
  // a run + its replay: the same tick · corners · hash as ever (the cross-engine sweep's fixture holds the numbers; here: replay = live)
  const T = tuneOf({}), r = playBot('decent', 12, T, 20000), v = replay(12, r.log, T);
  assert.ok(v.ok && v.hash === r.hash && v.corners === r.corners && v.outTick === r.outTick);
  // the shapes: a block's neon is a ROLE ([first, second, 0]), a trim's day colour an accent ROLE (a negative first number) or a fixed colour
  const world = read(`${SW}world.js`), shape = world.slice(world.indexOf('function bridgeShape(row) {'), world.indexOf('/** a bridge\'s template:'));
  assert.doesNotMatch(shape, /0x[0-9a-fA-F]{6}|\b(PINK|CYAN|MINT|SALMON)\b/, 'the bridge\'s shape names no neon colour and no accent colour');
  for (const [row, t] of bridgeTemplates().entries()) {
    const rows = bridgeBlocks(row);
    for (let i = 0; i < t.n; i++) {
      const g = [t.glow[i * 3], t.glow[i * 3 + 1], t.glow[i * 3 + 2]], kind = t.info[i * 4];
      assert.ok(g.join() === '0,0,0' || g.join() === '1,0,0' || g.join() === '0,1,0', `row ${row} block ${i}: its neon is a role (${g})`);
      if (kind === 4) assert.ok(g[0] + g[1] === 0, 'U7: the foam round a leg (by day) glows in none');
      else if (kind >= 1) assert.ok(g[0] + g[1] === 1, 'a trim, a cable piece, a hanger glows in ONE of the pair\'s colours');
      if (t.col[i * 3] < 0) assert.ok((t.col[i * 3] === -1 || t.col[i * 3] === -2) && rows[i].kind === 1, 'an accent role is a trim\'s');
    }
    assert.ok(Array.from({ length: t.n }, (_, i) => t.col[i * 3]).filter(c => c < 0).length > 60, `row ${row}: the rims + the fins + the rays take the pair's pastels by day`);
    // both colours are on the bridge — it wears the PAIR
    let a = 0, b = 0; for (let i = 0; i < t.n; i++) { a += t.glow[i * 3]; b += t.glow[i * 3 + 1]; }
    assert.ok(a > 40 && b > 40, `row ${row}: ${a} blocks in the pair's first colour, ${b} in its second`);
  }
  const { neon } = towerTemplates();
  assert.deepEqual([...neon], [1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0], 'a tower\'s two trims: the pair as it is · the other way round · all first · all second');
});

test('EVERY NEON IS A UNIFORM (the view, as source): a GEAR UP writes colours — nothing is rebuilt; THE WAVE; ?neon= pins one', () => {
  const view = read(`${SW}view.js`), world = read(`${SW}world.js`), lab = (read(`${SW}lab.js`) + read(`${SW}stage.js`));
  assert.doesNotMatch(view, /\bPINK\b|\bCYAN\b|0xff3fc0|0x2fe9ff|uPink|uCyan/, 'the view names no pink, no cyan');
  // the pair's colours: made once, copied into uniforms that are already there
  assert.match(view, /PAIRS = \{ night: pairs\('a', 'b'\), day: pairs\('sa', 'sb'\) \};/);
  assert.match(view, /NEON\.a0\.copy\(P0\.a\); NEON\.b0\.copy\(P0\.b\); NEON\.a1\.copy\(P1\.a\); NEON\.b1\.copy\(P1\.b\);/);
  // who reads it: the tubes (+ their twin), the road's gloss, the bridge, the towers, the lamps + pools, the chevrons, the ember (U2: the underglow = the car's own paint)
  assert.match(view, /const tubeU = \{ \.\.\.NU, uA0: \{ value: NEON\.a0 \}, uB0: \{ value: NEON\.b0 \}, uA1: \{ value: NEON\.a1 \}, uB1: \{ value: NEON\.b1 \}, uWave: waveU, uT: timeU, uChase: chaseU, uBreak: \{ value: new THREE\.Vector3\(0, 0, 0\) \} \};/);
  assert.match(view, /uNA0: \{ value: NEON\.a0 \}, uNB0: \{ value: NEON\.b0 \}, uNA1: \{ value: NEON\.a1 \}, uNB1: \{ value: NEON\.b1 \}, uWave: waveU \};/, 'the wet gloss');
  assert.match(view, /uSeq: waveU, uNeonA0: \{ value: NEON\.a0 \}, uNeonB0: \{ value: NEON\.b0 \}, uNeonA1: \{ value: NEON\.a1 \}, uNeonB1: \{ value: NEON\.b1 \}, uAccA: \{ value: NEON\.da \}, uAccB: \{ value: NEON\.db \},/, 'the bridge: the pair + the day\'s pastels');
  assert.match(view, /skyDecoU\.uNeonA0 = skyDecoU\.uNeonA1 = \{ value: NEON\.a \}; skyDecoU\.uNeonB0 = skyDecoU\.uNeonB1 = \{ value: NEON\.b \};/, 'the towers: the pair crossfaded with the sky');
  assert.match(view, /uGlassA: \{ value: NEON\.glassA \}, uGlassB: \{ value: NEON\.glassB \}/);
  assert.match(view, /uInk: \{ value: NEON\.ink \}/); assert.match(view, /uniforms: \{ uUnder: \{ value: underC \} \}/);
  // (U3: the drift ribbons — by night each wheel's in ITS SIDE's colour of the pair)
  assert.match(read(`${SW}fx.js`), /const ribU = \{ uT: timeU, uA: \{ value: neon\.a \}, uB: \{ value: neon\.b \},/);
  assert.match(view, /const fx = createFx\(THREE, \{ scene, ride, timeU, nightU, up: cloudU\.uUp\.value, neon: NEON,/);
  assert.match(view, /M4\.toArray\(sLamp, nl \* 16\); sLampSide\[nl\] = sd;/, 'a lamp knows its side: its glass + its pool take that tube\'s colour');
  // the tubes' vertices carry their SIDE, never a colour
  assert.match(view, /col\[o\] = v < 2 \? 1 : 0; col\[o \+ 1\] = v < 2 \? 0 : 1; col\[o \+ 2\] = 0;/);
  // THE WAVE: one vector; behind its front the new pair, ahead the old — in the tubes, the gloss and the bridge's blocks
  assert.match(view, /waveU\.value\.z = NUM\[2\] < 0 \? 1e6 : NUM\[2\] \* WAVE; waveU\.value\.w = NUM\[2\] < 0 \? 0 : flashK;/);
  assert.match(view, /vec3 c = mix\(uA1, uA0, old\) \* vSide\.x \+ mix\(uB1, uB0, old\) \* vSide\.y;/);
  assert.match(world, /vGlow = mix\(uNeonA1, uNeonA0, old\) \* aGlow\.r \+ mix\(uNeonB1, uNeonB0, old\) \* aGlow\.g;/);
  assert.match(world, /vCol = aCol\.r < -1\.5 \? uAccB : aCol\.r < -0\.5 \? uAccA : aCol;/, 'DAY: a trim\'s accent = the pair\'s pastel');
  // DAY (U7): one lighter plum on every pair's barrier top (the kerb's blocks carry the pair), the bridge's trims a colour of their own; the night's as it was
  assert.match(view, /if \(night\) \{ NEON\.ta\.copy\(NEON\.da\)\.lerp\(cA\.set\(0xfff6e6\), 0\.25\); NEON\.tb\.copy\(NEON\.db\)\.lerp\(cA, 0\.25\); NEON\.xa\.copy\(NEON\.da\); NEON\.xb\.copy\(NEON\.db\); \}/);
  assert.match(view, /else \{ NEON\.ta\.set\(L\.trim\); NEON\.tb\.set\(L\.trim\); NEON\.xa\.set\(L\.bridgeTrim\); NEON\.xb\.copy\(NEON\.xa\); \}/); assert.match(view, /trim: 0x8a6a94, bridge: 0xe2b3b0, bridgeTrim: 0x8e4a62,/);
  assert.match(view, /uNight < 0\.5 \? vec3\(\$\{DAY_ROAD\.line\.join\(', '\)\}\) : diffuse, swPaint\);/, 'the edge lines: the road\'s own white by night, one cream by day — never the pair\'s');
  // a hairpin's chevrons stay hot red in every pair (the one warning colour)
  assert.match(view, /cell\(CW, CH, '#0b0a14', '#ff3355', '#2a2238'\);/);
  // ZERO GARBAGE: the stage's paint makes no object (colours copied + mixed in place)
  const paint = view.slice(view.indexOf('  function paintStage(stage, fade) {') + 36, view.indexOf('  // ---- the window: the road\'s samples'));
  assert.ok(paint.length > 1500); assert.doesNotMatch(paint.replace(/\/\/.*$/gm, ''), /=>|\bnew \w|`|\.map\(|\.push\(|=\s*\[[^\]]|\.clone\(/, 'paintStage: no closure, no new, no list, no clone');
  // the lab: ?neon=1..N pins one; the wave runs at every GEAR UP
  // (P4A: the run is the shared stage's — it reads the pin on the lab only; the lab's panel + the view each hold it to the palettes there are)
  assert.match(lab, /const pinNeon = LAB && \/\^\[1-9\]\$\/\.test\(q\.get\('neon'\) \|\| ''\) \? Number\(q\.get\('neon'\)\) - 1 : -1;/);
  assert.match(lab, /const pinNeon = \/\^\[1-9\]\$\/\.test\(q\.get\('neon'\) \|\| ''\) && Number\(q\.get\('neon'\)\) <= NEONS\.length \? Number\(q\.get\('neon'\)\) - 1 : -1,/);
  assert.match(view, /const NEON_PIN = Number\.isInteger\(neonPin\) && neonPin >= 0 && neonPin < NEON_PAIRS \? neonPin : -1;/);
  assert.match(lab, /neon: pinNeon, flash: SOFT \? 0\.35 : 0\.9,/, 'P3A: the wave\'s front is THE BRIDGE\'s FLASH — bright; ?gear=soft = P2C\'s');
});
