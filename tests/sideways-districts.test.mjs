// SIDEWAYS — THE DISTRICTS (Dec 16 — docs/sideways.md "THE DISTRICTS"): the pure half — WHICH district a stage is, THE MOMENT's stages, the
// end card's REACHED line + the share's ONE stat line, the tunnel's colours, NO STROBING (the lightning + every pulse: slow + smooth),
// LOOK ONLY (the rule files never read a district), the assets (six skies, four sounds — never an .exr, never a backup sky) + the credits.
// The browser's half (every district on a real page, THE FAIRNESS RULE off the picture, THE SOFT LIGHTS, the fps): tests/integration/sideways-districts.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { DISTRICTS, districtOf, districtFrom, enters, reachedLine, reachedShort, statLine, tunnelLight, TUNNEL_LIGHTS, TUNNEL_DAY, CALM, breathe, BOLT, boltAt, boltLight, DST, BEATS, DOWNTOWN, DOCKS, DESERT, STORM, TUNNEL } from '../js/games/sideways/districts.js';
import { DISTRICT_SKY, DISTRICT_SOUND, DISTRICT_REV } from '../js/games/sideways/district-data.js';
import { LATE, STORM_SND, ECHO, SOUNDS, MIX } from '../js/games/sideways/sounds.js';
import { SKY, SKY_W, SKY_H } from '../js/games/sideways/sky-data.js';
import { roadsideSets, portalTemplate, PORTAL_TINT, TUN, RAIN } from '../js/games/sideways/district-view.js';
import { towerTemplates, SKY_MAX } from '../js/games/sideways/world.js';
import { STAGES, COL } from '../js/games/sideways/tuning.js';
import { endWords, perfectsLine } from '../js/games/sideways/logic.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const SW = 'js/games/sideways/';

test('THE ORDER: DOWNTOWN 1–5 · THE DOCKS 6–10 · THE DESERT HIGHWAY 11–15 · THE STORM 16–20 · THE TUNNEL CITY 21 + — THE FINAL DISTRICT, no loop back', () => {
  assert.deepEqual(DISTRICTS.map(d => [d.id, d.name, d.from]), [['downtown', 'DOWNTOWN', 0], ['docks', 'THE DOCKS', 5], ['desert', 'THE DESERT HIGHWAY', 10], ['storm', 'THE STORM', 15], ['tunnel', 'THE TUNNEL CITY', 20]]);
  assert.deepEqual([DOWNTOWN, DOCKS, DESERT, STORM, TUNNEL], [0, 1, 2, 3, 4]);
  const want = s => (s < 5 ? 0 : s < 10 ? 1 : s < 15 ? 2 : s < 20 ? 3 : 4);
  for (let s = 0; s < 400; s++) assert.equal(districtOf(s), want(s), `stage ${s + 1}`);
  // (a run past the tunnel stays inside: stage 26 — the traffic's floor — 100, 1,000)
  for (const s of [25, 26, 99, 999, 1e6]) assert.equal(districtOf(s), TUNNEL);
  // (never a throw, never off the table: what a drawn record or a judge's row could ever hold)
  for (const s of [-1, -40, NaN, undefined, null, '', 'x', 4.9, Infinity]) assert.ok(districtOf(s) >= 0 && districtOf(s) <= 4, String(s));
  assert.equal(districtOf(4.9), 0); assert.equal(districtOf('7'), 1);
  // the difficulty it is matched to (the owner's brief): the chase peaks in the Desert (stage 14), the top speed in the Storm (18), the traffic's floor in the Tunnel (26)
  assert.equal(districtOf(14 - 1), DESERT); assert.equal(districtOf(18 - 1), STORM); assert.equal(districtOf(26 - 1), TUNNEL);
  assert.ok(STAGES.length >= 26, 'v12\'s table reaches the tunnel');
});

test('THE MOMENT: a district is announced on the ONE GEAR UP that enters it (stages 6 · 11 · 16 · 21) — DOWNTOWN never, a stage inside one never', () => {
  const at = []; for (let s = 0; s < 60; s++) if (enters(s)) at.push([s, enters(s)]);
  assert.deepEqual(at, [[5, 1], [10, 2], [15, 3], [20, 4]]);
  assert.equal(enters(0), 0); assert.equal(enters(-3), 0); assert.equal(enters(NaN), 0);
  // the lab switch: ?district=docks|desert|storm|tunnel → the stage a run starts in; anything else = no switch
  assert.deepEqual(['docks', 'desert', 'storm', 'tunnel', 'downtown'].map(districtFrom), [5, 10, 15, 20, 0]);
  for (const w of ['', 'DOCKS', 'moon', '__proto__', 'constructor']) assert.equal(districtFrom(w), -1, w);
  const st = read(`${SW}stage.js`);
  assert.match(st, /if \(!CLOCKED\) \{ const f = districtFrom\(q\.get\('district'\) \|\| ''\); if \(f > 0\) over\.from = f; \}/, 'the switch is never a clocked run\'s (a counted run is the table\'s)');
  assert.match(st, /const e = enters\(K\.stage \+ T\.from\)/, 'the name is shown from the run\'s own stage');
  // every name fits a phone: two lines at the most, each ≤ 10 letters (GEAR UP's style, 33 px at 390)
  for (const d of DISTRICTS.slice(1)) { const w = d.name.split(' '), a = w.slice(0, 2).join(' '), b = w.slice(2).join(' '); assert.ok(a.length <= 10 && b.length <= 10, d.name); }
});

test('BRAGGING: the end card\'s ONE line "REACHED THE DESERT" (the judge\'s own stage) — nothing in DOWNTOWN; the share folds it into ITS ONE STAT LINE', () => {
  assert.equal(reachedLine(0), ''); assert.equal(reachedLine(4), '');
  assert.equal(reachedLine(5), 'REACHED THE DOCKS'); assert.equal(reachedLine(12), 'REACHED THE DESERT'); assert.equal(reachedLine(19), 'REACHED THE STORM');
  assert.equal(reachedLine(20), 'REACHED THE TUNNEL CITY'); assert.equal(reachedLine(31), 'REACHED THE TUNNEL CITY');
  for (const bad of [undefined, null, NaN, -1, 'x']) assert.equal(reachedLine(bad), '');
  assert.equal(reachedShort(11), 'THE DESERT');
  // the share: ONE line — the run's own stat, the district, NEW BEST (never a second line)
  assert.equal(statLine(perfectsLine(12), 3, false), perfectsLine(12));
  assert.equal(statLine(perfectsLine(12), 11, false), `${perfectsLine(12)} · THE DESERT`);
  assert.equal(statLine(perfectsLine(12), 22, true), `${perfectsLine(12)} · THE TUNNEL CITY · NEW BEST`);
  assert.ok(!statLine('A', 20, true).includes('\n'));
  // the end card reads the JUDGE's row (`g` — director.js#scoreNode: v.stage), never the phone's own memory of the run
  assert.match(read(`${SW}director.js`), /g: v\.stage/);
  const fin = read(`${SW}final.js`), es = read(`${SW}endscreen.js`), card = read(`${SW}card.js`), share = read(`${SW}share.js`);
  assert.match(fin, /reached: unproven \? -1 : r\.g/, 'final.js hands the judged stage to the card');
  assert.match(es, /reachedLine\(reached\)/); assert.match(card, /statLine\(/); assert.match(share, /stage: whole\(r\.g\)/);
  assert.ok(endWords('out') !== undefined);
});

test('THE TUNNEL CITY\'s LIGHT: a colour pair a stage past 21, never the same twice running; white-gold by day', () => {
  assert.ok(TUNNEL_LIGHTS.length >= 5);
  for (let s = 20; s < 200; s++) { const a = tunnelLight(s), b = tunnelLight(s + 1); assert.ok(a && b && (a.a !== b.a || a.b !== b.b), `stage ${s + 1} → ${s + 2}`); assert.notEqual(a.a, a.b); }
  assert.equal(tunnelLight(20), TUNNEL_LIGHTS[0]); assert.equal(tunnelLight(20 + TUNNEL_LIGHTS.length), TUNNEL_LIGHTS[0]);
  assert.ok(tunnelLight(3) && tunnelLight(-5) && tunnelLight(NaN), 'never off the list');
  for (const c of [TUNNEL_DAY.a, TUNNEL_DAY.b]) { const r = c >> 16, g = c >> 8 & 255, b = c & 255; assert.ok(r > 240 && g > 200 && b > 100 && r >= g && g >= b, 'white-gold'); }
  assert.ok(BEATS.night > 0.4 && BEATS.night < 0.8 && BEATS.day > 0.4 && BEATS.day < 1);
});

test('NO STROBING — every pulse slow + smooth: the strips\' breath is a raised cosine; LIGHTNING at most once every few seconds, a slow swell, never a step', () => {
  // the breath: 1 … 1 − CALM.breathe, a beat's period, no step (its steepest change over a 120th of a beat is tiny)
  let lo = 9, hi = -9, step = 0;
  for (let i = 0; i <= 2400; i++) { const p = i / 1200, v = breathe(p); lo = Math.min(lo, v); hi = Math.max(hi, v); step = Math.max(step, Math.abs(breathe(p + 1 / 120) - v)); assert.ok(Math.abs(breathe(p + 1) - v) < 1e-9); }
  assert.ok(Math.abs(hi - 1) < 1e-6 && Math.abs(lo - (1 - CALM.breathe)) < 1e-4 && CALM.breathe <= 0.3, `the strips breathe ${lo.toFixed(2)} … ${hi.toFixed(2)}`);
  assert.ok(step < 0.012, `the breath's steepest 120th of a beat: ${step.toFixed(4)}`);
  assert.equal(breathe(-0.25), breathe(0.75));
  // a bolt's light: 0 before it, 0 … 1, back to 0 — and never faster than CALM.rise for a whole swell (a strobe is a step)
  assert.equal(boltLight(0), 0); assert.equal(boltLight(-1), 0);
  let top = 0, steep = 0, was = 0;
  for (let i = 1; i <= 4000; i++) { const t = i / 1000, v = boltLight(t); assert.ok(v >= 0 && v <= 1, `${t}: ${v}`); top = Math.max(top, v); steep = Math.max(steep, Math.abs(v - was) * 1000); was = v; }
  assert.ok(top > 0.9 && boltLight(BOLT.again + 0.1 + BOLT.fall + 0.01) < 1e-9 && boltLight(3.9) === 0, `a bolt swells to ${top.toFixed(2)} and is gone in ${(BOLT.again + 0.1 + BOLT.fall).toFixed(1)} s`);
  assert.ok(BOLT.rise >= CALM.rise && steep <= 1.5 / CALM.rise + 1e-6, `its steepest second: ${steep.toFixed(1)} of light — a whole swell never takes under ${CALM.rise} s (${BOLT.rise} s here)`);
  // AT MOST ONE EVERY FEW SECONDS: an hour of clock on many seeds — one bolt a window, never two closer than 4 s; the thunder comes after it
  const B = new Float64Array(4);
  for (const seed of [1, 7, 99991, 123456789, 0, -5]) {
    let last = -1e9, n = 0;
    for (let w = 0; w < 400; w++) {
      boltAt(w * BOLT.every + 0.01, seed, B);
      const again = boltAt(w * BOLT.every + BOLT.every - 0.01, seed, new Float64Array(4));
      assert.equal(again[0], B[0], 'one bolt a window, the same all window long');
      assert.ok(B[0] >= w * BOLT.every && B[0] + BOLT.again + 0.1 + BOLT.fall <= (w + 1) * BOLT.every + 1e-9, 'a bolt lives + dies inside its own window');
      assert.ok(B[0] - last >= 4, `two bolts ${(B[0] - last).toFixed(2)} s apart (seed ${seed})`);
      assert.ok(B[1] >= 0 && B[1] <= 1 && B[2] >= BOLT.thunder[0] && B[2] <= BOLT.thunder[1] && B[3] >= 0.6 && B[3] <= 1);
      last = B[0]; n++;
    }
    assert.equal(n, 400);
  }
  assert.ok(BOLT.every >= 6, 'a few seconds, at the least');
  // the rings + a window: a ring every 48 m, a window to the city a second or so at the tunnel's speeds
  assert.equal(CALM.ring, 48); assert.ok(TUN.win / 40.5 > 1 && TUN.win / 40.5 < 1.6 && TUN.winEvery >= 300, `a window = ${(TUN.win / 40.5).toFixed(2)} s at the top speed`);
  // the view's pulses are these functions (never a square wave of its own)
  const dv = read(`${SW}district-view.js`);
  assert.match(dv, /wallU\.uPulse\.value = reduced \? 0\.9 : breathe\(ph\)/); assert.match(dv, /boltLight\(dtb\)/);
  assert.ok(!/step\([^)]*fract\([^)]*uT/.test(dv), 'no on / off flash on the clock in the districts\' shaders');
});

test('LOOK ONLY: the rules never read a district — the engine, the course, the traffic, the judge + the proof do not import one', () => {
  for (const f of ['tables', 'tuning', 'course', 'engine', 'bot', 'scenery', 'traffic', 'streak', 'proof', 'logic', 'match', 'director', 'carsee', 'signature', 'sigline', 'ghosts', 'matchsim']) {
    const s = read(`${SW}${f}.js`);
    assert.ok(!/district/i.test(s), `${f}.js never names a district`);
  }
  for (const f of ['api/_lib/sideways.js', 'api/_lib/swrun-pure.js']) assert.ok(!/district/i.test(read(f)), `${f}: the server's judge never names a district`);
  // (the pure module itself: no DOM, no three.js, no clock, no dice of its own)
  const d = read(`${SW}districts.js`);
  assert.ok(!/from 'three'|document\.|window\.|Date\.now|performance\.now|Math\.random/.test(d));
  assert.match(d, /^\/\/ SIDEWAYS — THE DISTRICTS/);
  assert.deepEqual(Object.keys(DST), ['d', 'rain', 'thunders', 'thK', 'thPan', 'inside', 'flash', 'n']); assert.equal(DST.n, 7);
  // NOTHING IS LOADED IN A RUN: the look's three district skies are warmed with its own four (the view's warm awaits them)
  assert.match(read(`${SW}view.js`), /for \(const j of DV\.warm\(l\)\) jobs\.push\(j\);\s*await Promise\.all\(jobs\);/);
  assert.match(read(`${SW}district-view.js`), /warm\(look\) \{ return \[1, 2, 3\]\.map\(d => ask\(look, d\)\); \}/);
});

test('THE ROADSIDE: the docks\' cranes + stacks and the desert\'s mesas are the towers\' kind of template — a block budget each, never over the road', () => {
  const TT = towerTemplates(), S = roadsideSets(TT);
  assert.equal(S.length, 5); assert.equal(S[0].T, TT.T); assert.equal(S[3], S[0]); assert.equal(S[4], S[0]);
  for (const [name, set, roles] of [['THE DOCKS', S[1], 6], ['THE DESERT', S[2], 3]]) {
    assert.equal(set.T.length, 4, `${name}: four shapes`); assert.equal(set.w, roles * 3); assert.equal(set.nt, 5); assert.equal(set.tint.length, 5 * roles * 3);
    for (const [i, T] of set.T.entries()) {
      // (≈ 20 shapes stand in the window: each within the towers' own budget — the instanced draw never runs out)
      assert.ok(T.n >= 3 && T.n <= 32 && T.n * 20 <= SKY_MAX, `${name} ${i}: ${T.n} blocks`);
      // (scenery.js keeps a shape's middle 14 m + its half clear of the road: nothing here reaches further than that from its middle at deck height)
      assert.ok(T.half <= 21, `${name} ${i}: half ${T.half.toFixed(1)} m`);
      for (let b = 0; b < T.n; b++) { assert.ok(T.role[b * 2] < roles, `${name} ${i}: a colour role off its table`); assert.ok(T.role[b * 2 + 1] <= 2); }
      assert.ok(Array.from(T.floor).some(Boolean), `${name} ${i}: it stands on something that runs down into the mist`);
    }
  }
  // THE PORTAL: its mouth is wider than the deck (never a block over the road under the arch's clearance), within its blocks
  const o = STAGES[20][COL.w] / 10 + 1.6 + 0.55, P = portalTemplate(o);
  assert.ok(P.n > 30 && P.n <= 96, `the portal: ${P.n} blocks`); assert.equal(PORTAL_TINT.length, 3);
  for (let b = 0; b < P.n; b++) {
    const m = P.m, q = b * 16, x = m[q + 12], y = m[q + 13], sx = Math.hypot(m[q], m[q + 1]), sy = Math.hypot(m[q + 4], m[q + 5]), flag = P.info[b * 4 + 3];
    const lowest = y - (Math.abs(m[q + 5]) + Math.abs(m[q + 1])) / 2, inner = Math.abs(x) - (Math.abs(m[q]) + Math.abs(m[q + 4])) / 2;
    // (a block is either OUTSIDE the deck — or over it, above a semi's roof: the car + the traffic drive under it)
    assert.ok(inner >= o - 0.4 || lowest >= 6.2, `the portal's block ${b}: ${inner.toFixed(1)} m from the centre line, its foot at ${lowest.toFixed(1)} m (the deck's edge: ${o.toFixed(1)})`);
    assert.ok(sx > 0 && sy > 0 && (flag === 0 || flag === 1));
  }
  assert.deepEqual([RAIN.n.length, RAIN.n[0] < RAIN.n[1], RAIN.n[1] < RAIN.n[2], RAIN.n[2] <= 240], [3, true, true, true], 'the lowest tier drops the rain first');
});

test('THE ASSETS: six skies (the chosen JPGs, cropped, .webp — never an .exr, never a backup) + four sounds, sized like the game\'s own; the credits ride with them', () => {
  const dir = new URL('../assets/sideways/sky/', import.meta.url), files = readdirSync(dir);
  assert.ok(!files.some(f => /\.(exr|jpe?g|png|hdr)$/i.test(f)), 'no source picture in the repo');
  assert.ok(!files.some(f => /-b\./.test(f)), 'no backup sky in the repo');
  let total = 0;
  for (const d of ['docks', 'desert', 'storm']) for (const look of ['night', 'day']) {
    const r = DISTRICT_SKY[d][look];
    assert.equal(r.file, `${d}-${look}.webp`); assert.equal(r.horizon, SKY[look][0].horizon > 560 ? 577 : 551, 'the horizon on the look\'s own row');
    assert.ok(Math.abs(r.horizon - SKY[look][0].horizon) <= 2, `${r.file}: its horizon (${r.horizon}) = the look's (${SKY[look][0].horizon}) — the band never jumps`);
    const b = readFileSync(new URL(r.file, dir)); total += b.length;
    assert.equal(b.subarray(0, 4).toString('latin1'), 'RIFF'); assert.equal(b.subarray(8, 12).toString('latin1'), 'WEBP');
    assert.ok(b.length < 120 * 1024, `${r.file}: ${Math.round(b.length / 1024)} KB (the game's own skies: 80 – 168 KB)`);
    for (const k of ['top', 'mid', 'hor', 'sun', 'sea']) assert.ok(Number.isInteger(r[k]) && r[k] >= 0 && r[k] <= 0xffffff, `${r.file}: ${k}`);
  }
  assert.ok(total < 400 * 1024, `the six skies: ${Math.round(total / 1024)} KB`);
  assert.equal(SKY_W, 1280); assert.equal(SKY_H, 720); assert.ok(Number.isInteger(DISTRICT_REV));
  // the sounds: LATE — never in the table every run decodes before its first drive
  assert.deepEqual(LATE.map(s => s.id), ['rain', 'rain-b', 'thunder', 'thunder-b']);
  assert.ok(LATE.every(s => !SOUNDS.some(x => x.id === s.id || x.file === s.file)), 'a late sound is not one of the thirty');
  let akb = 0;
  for (const s of LATE) {
    const f = new URL(`../assets/sideways/audio/${s.file}.mp3`, import.meta.url);
    assert.ok(existsSync(f), s.file); akb += statSync(f).size;
    assert.equal(readFileSync(f).subarray(0, 2).toString('hex').slice(0, 3), 'fff', `${s.file}.mp3 is an MP3`);
    assert.ok(s.data && s.data === DISTRICT_SOUND[s.file] && s.data.peak <= -0.9, `${s.id}: its numbers, a peak under −1 dB (${s.data && s.data.peak})`);
  }
  assert.ok(akb < 300 * 1024, `the four sounds: ${Math.round(akb / 1024)} KB`);
  for (const id of ['rain-loop', 'rain-loop-b']) { const d = DISTRICT_SOUND[id]; assert.ok(d.loop === 8 && d.at === 0.15 && Math.abs(d.s - (d.loop + 2 * d.at)) < 0.01, `${id}: saved PADDED — any window of 8 s is the loop`); }
  // THE MIX: the rain WELL UNDER THE ENGINE's bed (−25.5 … −22.5 dB) · the thunder with the other moments · the echo short
  const dB = g => 20 * Math.log10(g), rain = DISTRICT_SOUND['rain-loop'].loud + dB(STORM_SND.rain), engine = -9.0 + dB(MIX.engine[0]);
  assert.ok(rain < engine - 3 && rain > -36, `the rain at ${rain.toFixed(1)} dB under the engine's ${engine.toFixed(1)}`);
  for (const [id, g] of [['thunder', STORM_SND.thunder], ['thunder-b', STORM_SND.thunderB]]) { const lv = DISTRICT_SOUND[id].loud + dB(g); assert.ok(lv > -14 && lv < -8, `${id} at ${lv.toFixed(1)} dB (THE WRECK −12.7 · the touchdown −7.7)`); }
  assert.ok(ECHO.delay > 0.05 && ECHO.delay < 0.2 && ECHO.feedback < 0.5 && ECHO.wet <= 0.6, 'a short, cheap echo');
  // THE CREDITS — on the page that serves them (a .md never ships) + the repo's copies
  const cr = read('js/ui/credits.js');
  assert.ok(cr.includes('"Ambience, Rain, Heavy, A.wav" by InspectorJ (www.jshaw.co.uk) of Freesound.org') && cr.includes('https://freesound.org/s/321173/') && cr.includes('CC BY 4.0'), 'the rain\'s REQUIRED credit line, exactly');
  assert.ok(cr.includes('"Dry Thunder3.wav" by juskiddink') && cr.includes('freesound.org/s/101948'), 'thunder-b\'s CC BY credit (the backup ships: ?thunder=b)');
  assert.ok(/Poly Haven/.test(cr) && /ambientCG/.test(cr) && /Greg Zaal/.test(cr), 'the skies\' authors (CC0 — a thank-you)');
  const lab = read(`${SW}lab.js`);
  assert.ok(lab.includes('InspectorJ') && lab.includes('juskiddink'), 'the lab page plays them: it credits them');
  assert.ok(read('assets/sideways/sky/CREDITS.md').includes('kloofendal_overcast_puresky') && read('assets/sideways/audio/CREDITS.md').includes('InspectorJ'));
});
