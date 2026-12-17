// THE SCHOOL-BOOK FIX (Dec 8 2026) — the school Chromebooks' stall rows (docs/harbor.md "THE SCHOOL-BOOK FIX"): NEVER REVEAL UNBAKED, ONE THING AT A
// TIME after the reveal, the lowest tier's cloud cap, A RE-FIT IN STEPS. The browser half: tests/integration/school-book.mjs (the profile's numbers).
//   node --test tests/school-book.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cloudPlan, cloudMix } from '../js/core/harbor-clouds.js';

const src = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('ONE THING AT A TIME (harbor/turns.js): one job runs at a time, in order; a first-in-line job jumps the line; a failed job never stops the line', async () => {
  delete globalThis.__nsTurns; delete globalThis.__nsTurn;
  const { turn, turnsDebug, turnsSerial } = await import(`../js/screens/harbor/turns.js?t=${Date.now()}`);
  // (a strong phone — not serial: every piece starts at once, as before the line)
  { let live = 0, peak = 0; const j = () => { live++; peak = Math.max(peak, live); return new Promise(r => setTimeout(() => { live--; r(); }, 20)); };
    await Promise.all([turn('x', j), turn('y', j), turn('z', j)]); assert.equal(peak, 3, 'not serial: all at once'); }
  turnsSerial(true);   // (the lowest tier / a weak device: the scene's call)
  assert.equal(typeof globalThis.__nsTurn, 'function', 'the hub a boot module reaches it by');
  let running = 0, most = 0; const order = [];
  const job = (n, ms) => () => { running++; most = Math.max(most, running); order.push(n); return new Promise(r => setTimeout(() => { running--; r(n); }, ms)); };
  const a = turn('a', job('a', 30)), b = turn('b', job('b', 5)), bad = turn('bad', () => { throw new Error('no'); }), c = turn('c', job('c', 5)), f = turn('first', job('first', 5), { first: true });
  assert.equal(await a, 'a'); await assert.rejects(bad, /no/); assert.equal(await c, 'c'); assert.equal(await b, 'b'); assert.equal(await f, 'first');
  assert.equal(most, 1, 'never two pieces at once');
  assert.deepEqual(order, ['a', 'first', 'b', 'c'], 'in line — the first-in-line job straight after the one already running');
  await new Promise(r => setTimeout(r, 250));   // (the line lets go a painted frame — or 120 ms — after the last piece)
  const d = turnsDebug(); assert.equal(d.busy, false); assert.equal(d.waiting.length, 0); assert.ok(d.log.some(l => /^bad /.test(l)), 'the failed one logged + the line went on');
});

test('ONE THING AT A TIME: the Christmas modules, the holiday props, every sign art, the meteors + the settings panel go through the line (never Promise.all-ed together)', () => {
  const hol = src('js/screens/harbor/scene-holiday.js'), sc = src('js/screens/harbor/scene.js'), sky = src('js/screens/harbor/skyfx.js'), dock = src('js/screens/title-dock.js');
  for (const n of ['xmas-wire', 'xmas-sign', 'xmas-prom', 'xmas-build', 'holidayprops']) assert.ok(hol.includes(`'${n}'`), `${n} in its own turn`);
  assert.doesNotMatch(hol, /Promise\.all\(\[lazyImport\(import\('\.\/xmas-wire\.js'\)/, 'the three Christmas modules no longer together');
  for (const id of ['highrise', 'freefall']) assert.ok(sc.includes(`${id}: () => artTurn('${id}'`), `${id}'s sign art`);
  for (const id of ['jaywalk', 'jaywalk-open', 'drop']) assert.ok(sc.includes(`artTurn('${id}', () => lazyImport(`), `${id}'s sign art`);
  assert.match(sc, /const artTurn = \(id, f\) => turn\(`\$\{id\}-art`, f, \{ first: shownAt < 0 && tri\.pick === id \}\)/, 'the board\'s picked face (it holds the reveal) first in line');
  assert.match(sky, /turn\('meteors', \(\) => lazyImport\(import\('\.\/meteors\.js'\)/);
  assert.match(dock, /\(globalThis\.__nsTurn \|\| \(\(n, f\) => f\(\)\)\)\('settings-panel', /, 'the boot\'s title dock reaches the line through its hub (no new import in the boot)');
  assert.doesNotMatch(dock, /from '\.\/harbor\/turns\.js'/);
});

test('NEVER REVEAL UNBAKED: a late reveal waits for the first bake (the city + its lit windows) up to the hard ceiling — the title\'s safety reveal + the boot screen too', () => {
  const sc = src('js/screens/harbor/scene.js'), title = src('js/screens/title.js'), app = src('js/app.js');
  assert.match(sc, /const REVEAL_HARD = 20000;/);
  assert.match(sc, /const firstBaked = \(\) => baker\.bakes >= 1 && litBaker\.bakes >= 1;/);
  assert.match(sc, /if \(late && !firstBaked\(\) && !clock\.force\.has\('old-reveal'\)\) \{\n\s+if \(on < REVEAL_HARD\) \{ late = false; heldAt\('the first bake \(never unbaked\)'\); \}/);
  assert.match(sc, /THE HARD CEILING: \$\{Math\.round\(on\)\} ms on screen and the first bake still not in/, 'a stuck bake that reveals is NAMED in the load log');
  assert.match(sc, /firstBakeDue: \(\) => shownAt < 0 && !firstBaked\(\) && !clock\.force\.has\('old-reveal'\), revealHard: REVEAL_HARD,/);
  assert.match(title, /onScreenWait\(7500\)\.then\(safetyReveal\)/);
  assert.match(title, /wait = !!\(scene && scene\.firstBakeDue && scene\.firstBakeDue\(\)\) && onScreenNow\(\) - mountOn < \(scene\.revealHard \|\| 20000\) \+ 1000;/);
  assert.match(title, /export const cityBaking = \(\) => \{ try \{ return !cityIn && cityBakingNow\(\); \} catch \{ return false; \} \};/);
  assert.match(app, /return cityBaking\(\) && n < 52 \? onScreenWait\(250\)\.then\(\(\) => more\(n \+ 1\)\) : null;/, '≤ 9 + 13 s on screen: a city that never loads never holds the boot screen past it');
});

test('A RE-FIT IN STEPS: the lowest tier\'s resize primes the layout + the crew\'s day, then the neon\'s outlines, in frames of their own; the crowd planned a block a task under the held picture; the hold waits for it', () => {
  const sc = src('js/screens/harbor/scene.js'), pp = src('js/screens/harbor/people.js');
  assert.match(sc, /const stepRefit = why => why === 'the start' \|\| \(shownAt >= 0 && \(\/resize\/\.test\(String\(why\)\) \|\| why === REFIT_DOCK\) && \(tier === 0 \|\| weak\) && !clock\.force\.has\('no-step-refit'\)\);/);   // (THE STALL FIX PASS: + a weak device's settled dock move)
  assert.match(sc, /if \(wantBuild && primeN < 2 && stepRefit\(wantBuild\)\) \{ primeN\+\+; try \{ prime\(\); \}/);
  assert.match(sc, /if \(running\) \{ wantBuild = 'a resize'; if \(stepRefit\('a resize'\)\) \{ primeN = 0; primeL = null; \} \}/);
  assert.match(sc, /if \(shownAt < 0\) \{ W = w; H = h; \}/, 'a re-fit\'s prime never moves the old city\'s size before its build');
  assert.match(sc, /people\.layout\(L, \{ stage: refitStaged && holdOn \}\)/);
  assert.match(sc, /lightKey\(\) === litBaker\.key && fadeFrom < 0 && litFadeFrom < 0 && \(!people\.ready \|\| people\.ready\(\)\) && sceneHoliday\.xmasReady\(\);/, 'the held picture lets go once the staged crowd is in (+ the Christmas pictures: GROUP 3)');
  assert.match(pp, /function layout\(l, \{ stage = false \} = \{\}\) \{ L = l; mapKey = ''; if \(!lived \|\| stage\) \{ staging = true; stageWhole = false; \}/);
});

test('THE CLOUD CAP: the lowest tier plans about a phone\'s count of clouds on a wide screen (box.wideMax 1); every other tier as before', () => {
  const sc = src('js/screens/harbor/scene.js');
  assert.match(sc, /clouds\.wide\(tier === 0 && !clock\.force\.has\('no-cloud-cap'\) \? 1 : 3\);/);
  let capped = 0, full = 0, phone = 0;
  for (const cover of [0.25, 0.45, 0.6, 0.75]) for (const seed of ['a', 'b', 'c']) {
    const M = cloudMix({ cloud: cover }, seed), box = W => ({ W, top: 40, roof: 300, hz: 420 });
    phone += cloudPlan(box(430), M, seed).length; full += cloudPlan(box(1517), M, seed).length; capped += cloudPlan({ ...box(1517), wideMax: 1 }, M, seed).length;
    assert.deepEqual(cloudPlan({ ...box(1517), wideMax: 3 }, M, seed), cloudPlan(box(1517), M, seed), 'wideMax 3 = the plan as it was');
  }
  assert.ok(capped < full, `capped ${capped} < the wide screen's ${full}`);
  assert.ok(capped <= phone * 1.35, `about a phone's count: ${capped} vs the phone's ${phone}`);
});

test('THE HAND-OFF (core/handoff.js): from the tap that opens a game / daily until the city is back in front (+ 2 s), a gap is the opening\'s — PURE', async () => {
  const { handoffOn, HANDOFF_MS, BACK_MS } = await import('../js/core/handoff.js');
  assert.equal(handoffOn(null, true, 1000), false, 'nothing opening');
  const h = { at: 1000, why: 'daily freefall' };
  assert.equal(handoffOn(h, true, 500), false, 'a gap before the tap is not the opening\'s');
  assert.equal(handoffOn(h, true, 1000 + HANDOFF_MS - 1), true, 'the opening\'s own window, even with the city still in front (a slow load)');
  assert.equal(handoffOn(h, false, 1000 + 60000), true, 'the game / the run in front: still the hand-off');
  assert.equal(handoffOn(h, true, 1000 + 61000), true, 'the city back in front: its first seconds');
  assert.equal(handoffOn(h, true, 1000 + 61000 + BACK_MS), false, '… then the city is the city again — a real stall reports');
  assert.equal(handoffOn(h, false, 1000 + 70000), true, 'a new game from there: on again'); assert.equal(h.back, null);
  const { stallCause } = await import('../js/core/harbor-tiers.js');
  assert.equal(stallCause({ handoff: true, sinceReturn: 1e9, show: false, build: 1e9, free: false }), 'a game / daily opening (the hand-off)', 'a KNOWN cause: no tier step');
  assert.equal(stallCause({ handoff: false, sinceReturn: 1e9, show: false, build: 1e9, free: false }), '', 'otherwise it counts, as ever');
  const { QUIET_KINDS } = await import('../js/core/quiet-kinds.js');
  assert.ok(QUIET_KINDS.includes('stall-handoff'), 'a quiet COUNT, never a row');
  // the marks + the reader
  assert.match(src('js/host.js'), /async function startGameNow\(gameId, settings, quick = false\) \{\n  globalThis\.__nsHandoff = \{ at: performance\.now\(\), why: `game \$\{gameId\}` \};/);
  assert.match(src('js/host.js'), /async function playSoloNow\(gameId, settings\) \{\n  globalThis\.__nsHandoff = \{ at: performance\.now\(\), why: `solo \$\{gameId\}` \};/);
  assert.match(src('js/screens/daily.js'), /function openRun\(id\) \{\n  globalThis\.__nsHandoff = \{ at: performance\.now\(\), why: `daily \$\{id\}` \};/);
  assert.match(src('js/app.js'), /const front = \(key === 'title' \|\| key === 'boot'\) && !\(dailyOn\(st0\) && st0\.daily\.v === 'run'\)/);
  const sc = src('js/screens/harbor/scene.js');
  assert.match(sc, /if \(blurGap\(ms, performance\.now\(\)\)\) return;\n    if \(handoffGap\(ms, how\)\) return;/, 'frameGap (a frame gap AND the watchdog\'s loop restart) asks first');
  assert.match(sc, /if \(!\(handoffSeen && Math\.abs\(h\.at - handoffSeen\) < 12000\)\) countQuiet\('stall-handoff'\);/, 'one count an opening');
  assert.match(src('js/app.js'), /if \(!front && globalThis\.__nsFront === true && !\(H && performance\.now\(\) - H\.at < 12000\)\) globalThis\.__nsHandoff = /, 'the route marks it the moment the city leaves the front');
});

test('THE SATELLITE TRAIN\'s NULL (air.js#spawnTrain): no path → no train this time, no throw; a train with a path is marked as before', async () => {
  const { spawnTrain } = await import('../js/screens/harbor/air.js');
  assert.doesNotThrow(() => spawnTrain(() => null, true, 'n'));
  assert.deepEqual(spawnTrain(() => null, true, 'n'), { train: null, night: null });
  assert.deepEqual(spawnTrain(() => undefined, false, 'n'), { train: null, night: null });
  const a = spawnTrain(() => ({ x0: 0 }), true, '2026-12-08'); assert.equal(a.train.forced, true); assert.equal(a.night, 'forced');
  const b = spawnTrain(() => ({ x0: 0 }), false, '2026-12-08'); assert.equal(b.train.forced, false); assert.equal(b.night, '2026-12-08');
  const air = src('js/screens/harbor/air.js');
  assert.doesNotMatch(air, /train = newTrain\([^;]*\); train\.forced/, 'nothing is set on what newTrain() answered before it is checked');
  assert.match(air, /sat = newSat\(s, [^;]*\) \|\| null;/);
});

test('A RETURN SHOWS EVERY CHRISTMAS PIECE IN ITS FIRST FRAME: the promenade\'s pictures fetched again under the held picture, the hold waits for them, no fade-in for a piece back under it (0 MB more kept on hide)', () => {
  const xp = src('js/screens/harbor/xmas-prom.js'), sc = src('js/screens/harbor/scene.js'), hol = src('js/screens/harbor/scene-holiday.js'), wire = src('js/screens/harbor/xmas-wire.js');
  assert.match(xp, /awayHid = h; if \(h\) freeAll\(\); else cutBack = true;/, 'AWAY, LIGHT unchanged: the hide keeps none of it; the return marks a cut');
  assert.match(xp, /if \(treeIn\(\)\) \{ if \(!fade0\) fade0 = cutBack \? e\.t - 1 : e\.t; cutBack = false; \}/, 'back under the hold: no fade-in');
  assert.match(xp, /backReady: \(\) => \{ if \(dead \|\| !E \|\| !E\.prom\) return true; if \(awayHid\) return false; if \(!M\) return !!failed\.get\('meta'\); for \(const n of wantNow\) if \(!P\[n\] && !failed\.get\(n\)\) return false; return true; \}/, 'every picture this frame wants (the tree\'s looks, the presents, the bows, the pool) — a failed one never holds it');
  assert.match(wire, /backReady: \(\) => xprom\.backReady\(\),/);
  assert.match(hol, /const xmasReady = \(\) => !xw \|\| xw\.backReady\(\);/);
  assert.match(sc, /&& sceneHoliday\.xmasReady\(\);/, 'the scene\'s hold waits for them (HOLD_MAX the safety)');
});

test('THE CONTROLLER MARK = ONE LIGHT BLUE (the owner, Dec 2): the rows, the legend + the game cards\' meta all .nd-pad-mark\'s --pad-mark #9fe9ff — never a row\'s accent (--ic / --acc), in both looks', () => {
  const css = src('css/title.css');
  const rule = sel => (css.match(new RegExp(`^${sel.replace(/[.]/g, '\.')} \{[^}]*\}`, 'm')) || [''])[0];
  assert.match(rule('.nd-pad-mark'), /--pad-mark: #9fe9ff;.*color: var\(--pad-mark\);.*drop-shadow\(0 0 4px color-mix\(in srgb, var\(--pad-mark\) 55%, transparent\)\)/);
  for (const sel of ['.nd-pad-mark', '.nd-shelf-pad .nd-pad-mark', '.nd-pv-meta .nd-pad-mark']) assert.doesNotMatch(rule(sel), /var\(--ic|var\(--acc/, `${sel}: never the row's / the game's accent`);
  assert.doesNotMatch(css, /\.nd-pad-mark[^{]*\{[^}]*color: var\(--(ic|acc)/, 'no other rule colours the mark by an accent');
});

test('ONE THING AT A TIME only where it pays: the scene makes the line serial on the lowest tier / a weak device (kept in step a frame); the season\'s big pieces first in line', () => {
  const sc = src('js/screens/harbor/scene.js'), hol = src('js/screens/harbor/scene-holiday.js'), tu = src('js/screens/harbor/turns.js');
  assert.equal((sc.match(/turnsSerial\(weak \|\| tier === 0\);/g) || []).length, 2, 'at the start + every frame');
  assert.match(tu, /if \(!H\.serial\) (\{|return )/, 'a strong phone: every piece at once');
  assert.match(tu, /requestIdleCallback\(\(\) => cb\(\), \{ timeout: 120 \}\)/, '≤ 120 ms of waiting for an idle moment (a city is never idle)');
  assert.match(hol, /turn\(n, \(\) => \(C\.destroyed \? null : f\(\)\), \{ first: true \}\)/, 'the Christmas modules first in line');
});
