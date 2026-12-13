// CITY 2.0 — 9e: THE CONSTRUCTION TOWER (core/harbor-tower.js) + THE SUN NEVER BREAKS (harbor-layout.js#envelope)
// THE TOWER MOVE (Dec 12 2026): the slot is the far-left EMPIRE; every NEW design THE TALLEST IN THE CITY (its tip level with the SPEAKEASY
// line, clear of its glow), with word windows; wordV a normal building with its words all year. Every date here is a FIXED test clock
// (towerAt's input), never today's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { towerAt, forcedTower, slotShape, towerKey, implosionDay, openingDay, implosionAt, implosionSounds, designFor, DESIGNS, IMPLODE, STAGES, TOWER_ID, FIRST_YEAR, LINE } from '../js/core/harbor-tower.js';
import { cameraFor, harborLayout, roofline, project, tallOf } from '../js/core/harbor-layout.js';
import { layoutText } from '../js/core/harbor-windows.js';

// the title's real rects (measured Dec 12 at 390 / 402 / 430 with the iPhone's safe areas, the same in a plain browser, + the desktop):
// the SPEAKEASY word, its left ornament ("——◇": x0, x1, the line's y, the font), the tagline, the dock
const orn = (x0, x1, y, fs) => ({ x: x0, y: y - 0.3 * fs, w: x1 - x0, h: 0.6 * fs });
const SCREENS = {
  'iPhone 390': [390, 844, { word: { x: 45.2, y: 253, w: 299.6, h: 20.5 }, tag: { x: 39.6, y: 287.5, w: 310.8, h: 13.5 }, dock: { x: 14, y: 728, w: 362, h: 76 }, orn: orn(55.3, 96.3, 263.3, 15.21) }],
  'iPhone 402': [402, 874, { word: { x: 46.7, y: 259.6, w: 308.7, h: 21.2 }, tag: { x: 45.6, y: 294.8, w: 310.8, h: 13.5 }, dock: { x: 14, y: 758, w: 374, h: 76 }, orn: orn(56.9, 99.3, 270.2, 15.678) }],
  'iPhone 430': [430, 932, { word: { x: 49.9, y: 264.7, w: 330.2, h: 22.6 }, tag: { x: 59.6, y: 301.3, w: 310.8, h: 13.5 }, dock: { x: 14, y: 816, w: 402, h: 76 }, orn: orn(60.9, 106.2, 276, 16.77) }],
  'browser 390': [390, 844, { word: { x: 45.2, y: 191, w: 299.6, h: 20.5 }, tag: { x: 39.6, y: 225.5, w: 310.8, h: 13.5 }, dock: { x: 14, y: 748, w: 362, h: 76 }, orn: orn(55.3, 96.3, 201.3, 15.21) }],
  'browser 430': [430, 932, { word: { x: 49.9, y: 202.7, w: 330.2, h: 22.6 }, tag: { x: 59.6, y: 239.3, w: 310.8, h: 13.5 }, dock: { x: 14, y: 836, w: 402, h: 76 }, orn: orn(60.9, 106.2, 214, 16.77) }],
  'desktop 1440': [1440, 900, { word: { x: 483.7, y: 356.5, w: 472.6, h: 32.4 }, tag: { x: 533.5, y: 408.9, w: 373, h: 16.2 }, dock: { x: 510, y: 794, w: 420, h: 86 }, orn: orn(499.5, 564.3, 372.7, 24) }],
  'sideways 874': [874, 402, {}],
};
const camOf = k => { const [W, H, r] = SCREENS[k]; return cameraFor(W, H, r, {}); };
const NEW = DESIGNS.map((d, i) => i).filter(i => DESIGNS[i].tall);
const tipOf = (cam, t) => { const top = t.tiers.at(-1); return project(cam, 0, top.y0 + top.h + (top.crown ? top.crown.h : 0) + (t.needle || 0), top.z0)[1]; };
const slotOf = L => L.towers.find(t => t.id === TOWER_ID);

const at = (y, m, d, h = 12) => towerAt({ y, m, d, h });
test('9e THE TOWER: today stands until the first spring implosion; then the year in order on the real calendar', () => {
  assert.equal(at(2026, 10, 28).stage, 'standing');
  assert.equal(at(2027, 4, 1).stage, 'standing');
  const imp = implosionDay(2027);
  assert.deepEqual([imp.m, new Date(Date.UTC(imp.y, imp.m - 1, imp.d)).getUTCDay()], [4, 0], 'a Sunday in April');
  assert.ok(at(2027, 4, imp.d - 2).announce && !at(2027, 4, imp.d - 5).announce, 'the banner plane the days before');
  assert.equal(at(2027, 4, imp.d, 9.9).stage, 'standing');
  const mid = at(2027, 4, imp.d, 10 + 5 / 3600); assert.equal(mid.stage, 'implosion'); assert.ok(Math.abs(mid.s - 5) < 0.01);
  assert.equal(at(2027, 4, imp.d + 3).stage, 'rubble');
  assert.equal(at(2027, 5, 10).stage, 'cleanup');
  // BNAME (the owner, Oct 28): the rise June 1 → Sept 1 (~3 months), topping Sept 1–8, the crane down mid-September, the opening the
  // FIRST Saturday of October at 7 pm
  assert.equal(at(2027, 5, 31).stage, 'cleanup');
  const r1 = at(2027, 6, 2), r2 = at(2027, 8, 30); assert.equal(r1.stage, 'rising'); assert.ok(r2.k > 0.95 && r2.k > r1.k && r1.crane, 'it rises, the crane up');
  assert.ok(Math.abs(at(2027, 7, 16).k - 0.5) < 0.03, 'half way by mid-July');
  assert.equal(at(2027, 9, 3).stage, 'topping');
  assert.ok(at(2027, 9, 3).crane);
  assert.equal(at(2027, 9, 10).stage, 'finishing');
  assert.ok(at(2027, 9, 10).crane && !at(2027, 9, 20).crane, 'the crane comes down mid-September');
  const op = openingDay(2027); assert.equal(new Date(Date.UTC(op.y, op.m - 1, op.d)).getUTCDay(), 6);
  assert.ok(op.m === 10 && op.d <= 7, 'the first Saturday of October');
  assert.equal(at(2027, 10, op.d, 18.9).stage, 'finishing');
  assert.equal(at(2027, 10, op.d, 20).stage, 'opening');
  assert.equal(at(2027, 10, op.d + 1).stage, 'finished');
  for (const y of [2027, 2028, 2029, 2030, 2031, 2032, 2033]) { const o = openingDay(y); assert.ok(o.m === 10 && o.d >= 1 && o.d <= 7 && new Date(Date.UTC(y, 9, o.d)).getUTCDay() === 6, `${y}`); }
  assert.equal(at(2027, 12, 20).stage, 'finished');
  assert.equal(at(2028, 2, 1).stage, 'finished');
  assert.notEqual(at(2027, 12, 20).design, at(2026, 12, 20).design, 'a new design each cycle');
  assert.equal(at(2028, 2, 1).design, designFor(2027));
  for (const s of STAGES) assert.ok(forcedTower(s), s);
});
test('THE TOWER MOVE: the slot is the far-left EMPIRE; today it stands exactly as laid; every cycle from 2027 a NEW (tall) design, never the EMPIRE again', () => {
  assert.equal(TOWER_ID, 'empire');
  assert.equal(designFor(2026), DESIGNS[0]); assert.equal(DESIGNS[0].form, 'empire'); assert.ok(!DESIGNS[0].tall);
  assert.equal(at(2026, 12, 12).design, DESIGNS[0], 'today: the EMPIRE');
  assert.equal(at(2027, 4, 1).design, DESIGNS[0], 'until the first implosion');
  assert.equal(at(2027, 4, implosionDay(2027).d, 10.1).old, DESIGNS[0], 'the April 2027 implosion takes the EMPIRE down');
  for (let y = FIRST_YEAR; y < FIRST_YEAR + 15; y++) { assert.ok(designFor(y).tall, `${y}: a new design`); assert.notEqual(designFor(y), designFor(y + 1), `${y} → ${y + 1}: a different one`); }
  assert.ok(NEW.length >= 4 && new Set(NEW.map(i => DESIGNS[i].form)).size === NEW.length && new Set(NEW.map(i => DESIGNS[i].crown.t)).size === NEW.length && new Set(NEW.map(i => DESIGNS[i].mat)).size === NEW.length, 'each a different form, crown + stone');
  assert.equal(at(2029, 4, implosionDay(2029).d, 10.1).old, designFor(2028), 'a later implosion takes last cycle’s design down');
  for (const k of Object.keys(SCREENS)) {
    const cam = camOf(k), L0 = harborLayout(cam, 1924, {}), Ls = harborLayout(cam, 1924, { tower: forcedTower('standing') }), Lt = harborLayout(cam, 1924, { tower: towerAt({ y: 2026, m: 12, d: 12, h: 12 }) });
    for (const L of [Ls, Lt]) assert.deepEqual(slotOf(L).tiers, slotOf(L0).tiers, `${k}: the EMPIRE stands as laid (nothing changes before the first implosion)`);
    assert.ok(!slotOf(Ls).word && !slotOf(Ls).works, `${k}: no words on today's EMPIRE`);
  }
});
test('THE TOWER MOVE — THE TALLEST IN THE CITY: every new design’s tip LEVEL with the SPEAKEASY line (desktop: under its glow), taller than every other building, nothing within the line’s glow', () => {
  for (const k of Object.keys(SCREENS)) {
    const cam = camOf(k), L0 = harborLayout(cam, 1924, {}), o = cam.orn, line = o.y + o.h / 2;
    const bx0 = o.x - LINE.glow, bx1 = o.x + o.w + LINE.glow, bBot = o.y + o.h + LINE.glow;
    const best = Math.min(...L0.skyline), ornAbove = slotOf(L0).x0 != null && project(cam, slotOf(L0).x1, 0, slotOf(L0).z0)[0] > bx0 && project(cam, slotOf(L0).x0, 0, slotOf(L0).z0)[0] < bx1;
    for (const d of NEW) {
      const L = harborLayout(cam, 1924, { tower: forcedTower('finished', null, null, d) }), t = slotOf(L), tip = tipOf(cam, t);
      assert.ok(tip < best - 8, `${k} ${DESIGNS[d].name}: the tallest in the city (tip ${tip.toFixed(1)} vs the skyline's highest ${best.toFixed(1)})`);
      for (const tr of t.tiers) {
        const [a, y] = project(cam, tr.x0, tr.y0 + tr.h + (tr.crown ? tr.crown.h : 0), tr.z0), [b] = project(cam, tr.x1, 0, tr.z0);
        if (b > bx0 && a < bx1) assert.ok(y >= bBot - 0.05, `${k} ${DESIGNS[d].name}: a tier at ${y.toFixed(1)} inside the line's glow (x ${a.toFixed(1)}–${b.toFixed(1)})`);
      }
      if (k.startsWith('iPhone') || k.startsWith('browser')) assert.ok(Math.abs(tip - line) < 0.5, `${k} ${DESIGNS[d].name}: the tip ${tip.toFixed(1)} level with the line ${line.toFixed(1)}`);
      else if (k.startsWith('desktop')) assert.ok(ornAbove && Math.abs(tip - bBot) < 0.5, `${k} ${DESIGNS[d].name}: the ornament stands right above the slot — the tip just under its glow (${tip.toFixed(1)} / ${bBot.toFixed(1)})`);
      assert.ok(tip >= line - LINE.tip - 0.5, `${k}: never past the line by more than LINE.tip`);
      assert.ok(Math.abs(tallOf(cam, slotOf(L0), DESIGNS[d]).tip - tip) < 0.5, 'the solver says where it lands');
    }
  }
});
test('THE TOWER MOVE — WORD WINDOWS: every finished new design carries a vertical word face (3 letters fit on a phone); none under construction; wordV keeps its words at every stage', () => {
  for (const k of ['iPhone 390', 'iPhone 402', 'iPhone 430', 'browser 390', 'desktop 1440']) {
    const cam = camOf(k);
    for (const d of NEW) for (const st of ['finished', 'opening']) {
      const L = harborLayout(cam, 1924, { tower: forcedTower(st, null, null, d) }), t = slotOf(L);
      assert.ok(t.word === 'v' && t.face && t.face.rows >= (k.startsWith('desktop') ? 12 : 17), `${k} ${DESIGNS[d].name} ${st}: a word face (${t.face && t.face.rows} rows)`);
      const g = t.tiers[0].win, lay = layoutText('JOY', { wordV: { cols: g.cols, rows: t.face.rows, word: 'v', ar: g.pitch[1] / g.pitch[0] } }, { tower: 'wordV' });
      if (!k.startsWith('desktop')) assert.ok(lay && lay[0].rows <= t.face.rows, `${k} ${DESIGNS[d].name}: JOY stands on its face`);
      // the face is open sky-side: nothing nearer covers its lowest lit row
      const front = roofline(L, b => b.z != null && b.z < t.tiers[0].z0 - 0.5), [s0] = project(cam, t.tiers[0].x0, 0, t.z0), [s1] = project(cam, t.tiers[0].x1, 0, t.z0);
      for (let i = Math.max(0, Math.floor(s0 / 4)); i <= Math.ceil(s1 / 4) && i < front.length; i++) assert.ok(front[i] >= t.face.y - 0.5, `${k}: something nearer covers the face at x ${i * 4}`);
    }
    for (const st of ['standing', 'implosion', 'rubble', 'cleanup', 'rising', 'topping', 'finishing']) {
      const L = harborLayout(cam, 1924, { tower: forcedTower(st) }), t = slotOf(L), v = L.towers.find(x => x.id === 'wordV');
      assert.ok(!t.word && !t.face, `${k} ${st}: no words on the slot`);
      assert.ok(v.word === 'v' && v.face && v.face.rows >= 17 && !v.works, `${k} ${st}: wordV a normal building with its words (${v.face && v.face.rows} rows)`);
    }
  }
});
test('THE TOWER MOVE — the construction follows the new slot: the frame rises to the new design’s own height, the old building at each implosion is the one that stood', () => {
  const cam = camOf('iPhone 402'), L0 = harborLayout(cam, 1924, {}), H = tallOf(cam, slotOf(L0), designFor(FIRST_YEAR)).H;
  const top = harborLayout(cam, 1924, { tower: forcedTower('topping') }), half = harborLayout(cam, 1924, { tower: forcedTower('rising', 0.5) });
  assert.ok(Math.abs(slotOf(top).h - H) < 1e-6 && slotOf(top).works === 'frame', `topping: the full frame = the new design's body (${slotOf(top).h.toFixed(1)} / ${H.toFixed(1)})`);
  assert.ok(Math.abs(slotOf(half).h - H * 0.5) < 1e-6, 'half way up at k 0.5');
  const imp27 = harborLayout(cam, 1924, { tower: towerAt({ y: 2027, m: 4, d: implosionDay(2027).d, h: 10.002 }) }), imp28 = harborLayout(cam, 1924, { tower: towerAt({ y: 2028, m: 4, d: implosionDay(2028).d, h: 10.002 }) });
  assert.equal(slotOf(imp27).orig.form, 'empire', '2027: the EMPIRE implodes');
  assert.equal(slotOf(imp28).orig.form, designFor(2027).form, '2028: last cycle’s tower implodes');
  assert.ok(slotOf(imp28).full0.h > slotOf(imp27).full0.h, 'the charges + the dust span the old tall tower');
});
test('9e THE IMPLOSION: the siren, the horns, the charges, the drop in order; the dust settles over minutes', () => {
  const snd = implosionSounds(-200, 30).map(x => x.slot);
  assert.deepEqual(snd, ['tower-siren', 'tower-horn', 'tower-horn', 'tower-horn', 'implosion-charges', 'implosion-rumble']);
  assert.ok(implosionAt(-10).standing && !implosionAt(-10).flash);
  assert.ok(implosionAt(1.3).flash && implosionAt(1.3).standing);
  assert.ok(implosionAt(5).drop > 0.1 && implosionAt(5).drop < 0.9 && implosionAt(IMPLODE.drop1 + 1).drop === 1);
  assert.ok(implosionAt(30).dust.grow > 0.8 && implosionAt(IMPLODE.dust1 + 1).dust.fade === 0);
});
test('9e + THE TOWER MOVE — THE SUN MUST NOT BREAK: the envelope the sun reads (the slot at its TALL full height all year) + the sky layers’ outline are the same at every stage and every design; today’s winter clearance unchanged', () => {
  for (const k of Object.keys(SCREENS)) {
    const cam = camOf(k), L0 = harborLayout(cam, 1924, {}), ref = Array.from(L0.envelope), sky = Array.from(L0.skyline);
    const cases = [...STAGES.map(s => [s, forcedTower(s)]), ...NEW.map(d => [`design ${d}`, forcedTower('finished', null, null, d)]), ['2027 opening night', towerAt({ y: 2027, m: 10, d: openingDay(2027).d, h: 20 })]];
    for (const [s, st] of cases) {
      const L = harborLayout(cam, 1924, { tower: st });
      assert.deepEqual(Array.from(L.envelope), ref, `${k}: the envelope at ${s}`);
      assert.deepEqual(Array.from(L.skyline), sky, `${k}: the sky layers' outline at ${s}`);
      const sh = slotShape(st), t = slotOf(L);
      if (sh && sh.works === 'gone') assert.ok(t.h < 2 && !t.word, `${s}: the slot empty`);
      if (sh && sh.works === 'frame') assert.ok(t.works === 'frame' && !t.word && !t.crown, `${s}: a steel frame`);
      if (s === 'rubble') assert.ok(roofline(L).some((v, i) => v > ref[i] + 3), 'the gap shows in the drawing');
      // the drawing never stands above the envelope (the sun never meets a tower the fit didn't know)
      assert.ok(Array.from(roofline(L)).every((v, i) => v >= ref[i] - 0.01), `${k}: ${s} stands inside the envelope`);
    }
    // the tall slot is IN the envelope: a new design's tip sets its highest point (the line on a phone)
    const tipT = tipOf(cam, slotOf(harborLayout(cam, 1924, { tower: forcedTower('finished') })));
    assert.ok(Math.abs(Math.min(...ref) - tipT) < 0.5, `${k}: the envelope holds the new tower's tip (${Math.min(...ref).toFixed(1)} / ${tipT.toFixed(1)})`);
    // THE SUN RE-FIT (scene.js#archFor): the winter noon's clearance reads the envelope's MIDDLE half (where the low sun crosses at midday)
    // — on every phone today the same crown as the old 10–90 % span of the old skyline (the sunburst): the arch does not move
    if (!cam.wide) {
      const mid = a => Math.min(...a.slice(Math.floor(a.length * 0.25), Math.ceil(a.length * 0.75))), old = a => Math.min(...a.slice(Math.floor(a.length * 0.1), Math.ceil(a.length * 0.9)));
      assert.equal(mid(ref), old(sky), `${k}: the winter clearance unchanged (${mid(ref)} / ${old(sky)})`);
    }
  }
  assert.ok(towerKey(forcedTower('rising', 0.5)) !== towerKey(forcedTower('rising', 0.6)) && towerKey(forcedTower('finished')) === towerKey(forcedTower('opening')));
  assert.ok(towerKey(forcedTower('finished', null, null, 2)) !== towerKey(forcedTower('finished', null, null, 1)), 'another design = another bake');
});
test('PROM THE IMPLOSION’s NEW TIMELINE (the owner: "it takes way too long"): 10 s after the siren ENDS the horns, 5 s after the last blast ENDS the fall', () => {
  const SIREN = 10.5, HORN = 4.65;   // (tower-siren-2 · warning-horn — HORN B, the default)
  assert.ok(Math.abs(IMPLODE.horns[0] - (IMPLODE.siren + SIREN + 10)) < 0.05);
  assert.ok(Math.abs(IMPLODE.flash0 - (IMPLODE.horns[2] + HORN + 5)) < 0.1);
  for (let i = 1; i < 3; i++) assert.ok(IMPLODE.horns[i] - IMPLODE.horns[i - 1] >= HORN + 1, 'the blasts never overlap');
  assert.ok(IMPLODE.flash0 - IMPLODE.siren < 45, 'the countdown under 45 s (was 60)');
});
test('THE TOWER MOVE — every new design’s setbacks read in neon: each step ≥ MIN_STEP a side (a smaller one merges into a line up the shaft)', async () => {
  const { MIN_STEP } = await import('../js/core/harbor-neon.js');
  const cam = camOf('iPhone 390'), L0 = harborLayout(cam, 1924, {});
  for (const d of NEW) {
    const tiers = tallOf(cam, slotOf(L0), DESIGNS[d]).tiers;
    for (let i = 1; i < tiers.length; i++) assert.ok(tiers[i].x0 - tiers[i - 1].x0 >= MIN_STEP - 1e-9, `${DESIGNS[d].name}: step ${i} is ${(tiers[i].x0 - tiers[i - 1].x0).toFixed(2)} a side`);
  }
});
