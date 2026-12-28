// SIDEWAYS — PASS 5: GO-LIVE (Dec 6 — docs/games/passes/sideways-p5.md; FREEFALL's GO-LIVE is the model: tests/freefall-golive.test.mjs).
// GROUP 0's look fixes as source (THE BRIDGE AHEAD · THE SHARE CARD's BURST · CARS UNDER THE SCORE — their browser checks: the lab E2E's `p5`
// section; HOT STREAK + GEAR UP: sideways-streak / sideways-sound) · GROUP 1: THE TWO FLIPS + what follows them (the board's tab, the weekly
// goal's pin, the city's sign — SIDE / WAYS + its day paint + THE WEEK REMEMBERS —, the tile, the smoke start, the pages that stay).
// The emulators' side: tests/integration/server.test.mjs + e2e-sideways (a counted run, a counted match, a refused forged run).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAMES, isPlayable, FROZEN_IDS } from '../js/config.js';
import { GOAL_GAMES, GOAL_FROM, goalGames, boardDef, RETIRED_BOARDS } from '../js/core/boards.js';
import { weekKey } from '../js/core/week.js';
import { SIGN_HOLD, SIGN_SPLIT, signRoster } from '../js/core/harbor-neon.js';
import { VERIFIED_SOLO } from '../js/core/proof.js';
import { META } from '../js/games/metas.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('GROUP 1 — THE TWO FLIPS: playable for everyone (NEW from Dec 6), never a TEST; counting ON with the kill switch kept + the emulators\' two-way flip', () => {
  const g = GAMES.find(x => x.id === 'sideways');
  assert.ok(g.playable && !g.preview && g.live === '2026-12-06' && isPlayable('sideways') && !FROZEN_IDS.includes('sideways'));
  assert.match(read('api/_lib/sideways.js'), /export const SIDEWAYS_COUNTS = true;/);
  assert.match(read('api/report.js'), /export const sidewaysCounts = async \(\) => \{ if \(emulated\(\)\) \{ const t = await val\('testSidewaysCounts'\); if \(t === true \|\| t === false\) return t; \} return SIDEWAYS_COUNTS; \};/, 'the OFF path stays testable');
  assert.ok(VERIFIED_SOLO.includes('sideways'), 'a judged solo run is a counted play');
  assert.equal(META.sideways.SOLO, true); assert.equal(META.sideways.CONTROLLER, true);
});

test('GROUP 1 — THE BOARD: its tab (P6: `sideways-v7` — THE FRESH BOARD; `sideways-solo` RETIRED) (MOST CORNERS · CORNERS, AVG from 5 runs over 14 days) RIGHT AFTER FREEFALL\'s (P5B — the owner; the row\'s right end at the GO-LIVE); no tab hidden', () => {
  const v = read('js/board/view.js');
  assert.match(v, /export const TABS = Object\.freeze\(\['race', 'xp', 'freefall', 'sideways', 'jaywalk', 'highrise', 'overclock', 'prism', 'holdem'\]\);/);
  assert.match(v, /export const HIDDEN_TABS = Object\.freeze\(\['botblitz'\]\);/);
  const d = boardDef('sideways-v13');
  assert.equal(boardDef('sideways-v11'), null, 'THE LATE GAME: ONE FRESH BOARD — the v11 board RETIRED (its rows kept)'); assert.ok(RETIRED_BOARDS.includes('sideways-v11'));
  assert.equal(boardDef('sideways-v7'), null, '7B: ONE FRESH BOARD — the v7 … v10 board RETIRED (its rows kept)'); assert.ok(RETIRED_BOARDS.includes('sideways-v7'));
  assert.equal(boardDef('sideways-solo'), null, 'P6: the v6 board RETIRED (its rows kept)'); assert.ok(RETIRED_BOARDS.includes('sideways-solo'));
  assert.ok(d && d.short === 'CORNERS' && d.avg && d.avg.days === 14 && d.avg.min === 5, 'the board + THE AVERAGE');
  assert.match(read('js/games/sideways/index.js'), /export const END_BOARD = Object\.freeze\(\{ b: BOARD, word: 'CORNERS', avg: true \}\);/, 'THE END-SCREEN BOARD fills (GLOBAL TOP 10 · FRIENDS ONLY; a match: THIS MATCH — the console\'s shared block)');
});

test('GROUP 1 — THE WEEKLY GOAL: SIDEWAYS joins by its row, PINNED out of the week it went live (Sun Dec 6) — in from the Monday 4 am line, Dec 7', () => {
  assert.ok(GOAL_GAMES.includes('sideways'));
  assert.equal(GOAL_FROM.sideways, 'w20261207');
  const live = weekKey(Date.UTC(2026, 11, 6, 18)), before4 = weekKey(Date.UTC(2026, 11, 7, 8)), next = weekKey(Date.UTC(2026, 11, 7, 10));
  assert.deepEqual([live, before4, next], ['w20261130', 'w20261130', 'w20261207']);
  assert.ok(!goalGames(live).includes('sideways') && goalGames(next).includes('sideways'));
});

test('GROUP 1 — THE CITY: on the signs at once (no SIGN HOLD) — SIDE / WAYS stacked, its violet, its day face PAINT; THE WEEK REMEMBERS (seven names on four signs)', () => {
  assert.ok(!SIGN_HOLD.includes('sideways'));
  assert.ok(signRoster(GAMES).some(x => x.id === 'sideways'));
  assert.deepEqual(SIGN_SPLIT.sideways, ['SIDE', 'WAYS']);
  const signs = read('js/screens/harbor/signs.js');
  assert.match(signs, /export const SIGN_ACC = \{[^}]*sideways: '#9a5cff'/);
  assert.match(signs, /sideways: \{ face: \[56, 26, 104\], ink: \[248, 234, 206\], edge: GOLD_LEAF \},/, 'the day face = paint (cream on a sun-faded violet enamel, gold leaf)');
  assert.match(read('js/ui/tube-logo.js'), /LOGO_ACC = \{[^}]*sideways: '#9a5cff'/);
  const hn = read('js/core/harbor-neon.js');
  assert.match(hn, /function assignNight\(games, spots, key, avoid, up\) \{/, 'one night laid by itself');
  assert.match(hn, /\(up && order\.find\(id => free\(id\) && !bad\.includes\(id\) && !up\.has\(id\)\)\)/, 'a roof takes a name not yet up this week first');
  // (the year of nights — every playable game up each week at 390 / 402 / 430: tests/city-b-signs.test.mjs)
});

test('GROUP 1 — THE TILE, THE END NEON, THE SMOKE START, THE PAGES THAT STAY', () => {
  const art = read('js/ui/game-art.js');
  assert.match(art, /const ART = \{ sideways: \(\) => SIDEWAYS,/, 'its tile (P5B: its CHEVRONS mark — the owner)');
  assert.match(art, /const SW_TUBES = MARKS\.sideways\.tubes\.map\(/, 'P5B — the tile draws its ONE mark from core/marks.js (as HIGH RISE + FREEFALL)');
  assert.doesNotMatch(art.slice(art.indexOf('const SIDEWAYS ='), art.indexOf('const ART =')), /rotate\(-58\)|#ff3ec8/, 'P5B — the road + car drawing is gone');
  assert.match(art, /const SIDEWAYS = `<svg viewBox="0 0 120 120"/);
  assert.equal(META.sideways.NEON.name[0][1], '#a874ff', 'the end neon\'s violet reads ≥ 4.5 : 1 by night (tests/city-part2-endneon)');
  assert.match(read('tests/integration/e2e-smoke.mjs'), /\['sideways', \{\}\],/);
  const serve = read('scripts/serve.mjs'), loads = read('tests/integration/kit/page-loads.mjs');
  assert.ok(serve.includes("'/sideways-play'") && serve.includes("'/sideways-lab'"), '/sideways-play + /sideways-lab stay (unlisted, the owner\'s A/B)');
  assert.ok(loads.includes("['/sideways-lab'") && loads.includes("['/sideways-play'"));
  for (const f of ['sideways-play.html', 'sideways-lab.html']) assert.match(read(f), /<meta name="robots" content="noindex/, `${f}: noindex`);
  assert.match(read('js/games/sideways/play.js'), /TEST PAGE — NOTHING COUNTS YET/, 'the test page never counts (its words stay)');
});

test('GROUP 0 — THE LOOK FIXES as source: THE BRIDGE AHEAD (slices, the commit shows it) · THE BURST on the card (posed, the pool put back) · CARS UNDER THE SCORE (one uniform box, per pixel)', () => {
  const view = read('js/games/sideways/view.js'), fx = read('js/games/sideways/fx.js'), cars = read('js/games/sideways/cars.js'), stage = read('js/games/sideways/stage.js');
  assert.match(view, /const PB = new Int32Array\(\[-1, 0, 0, 0, -1, 0\]\), PB_SCAN = 96, PB_SLICE = 48;/);
  assert.match(view, /if \(PRE && PB\[0\] === SC\[BR\.k0\] && PB\[1\] === row\) \{ if \(PB\[2\] < PB\[3\]\) \{ bridgeB\.flushRange\(PB\[2\], PB\[3\]\); PB\[5\]\+\+; \} \}/, 'staged + sent → the commit copies nothing');
  assert.match(view, /bridge\.count = 0; bridge\.visible = true;/, 'drawn with no instance while its buffers go up');
  assert.match(read('js/games/sideways/world.js'), /flushRange\(a, b\) \{/);
  assert.match(fx, /heroBurst\(d, age = 0\.05\) \{/); assert.match(fx, /try \{ pop\(POP\.bang\); \} finally \{ timeU\.value = t; \}\s*setJets\(lvl, jetLength\(lvl, 0, 1\) \+ JETS\.long\); jets\.visible = true;/, 'U5: the run\'s own highest flame, shot out'); assert.match(fx, /IBR\.whole\(\); jets\.visible = lit;/, '… put back');
  assert.match(fx, /return \(\) => \{ data\.set\(keep\);/, 'the pool put back after the one render');
  assert.match(view, /unBurst = BURST_ON \? fx\.heroBurst\(d\) : null;/); assert.match(view, /if \(unBurst\) unBurst\(\);/);
  assert.match(cars, /export const HUD_GLSL = 'uniform vec4 uHudR; uniform vec2 uHudF; float swHud\(\)/);
  assert.match(cars, /float swF = \(vF > 1\.5 \? vF - 2\.0 : vF\) \* swHud\(\);/, 'the traffic\'s screen-door thins under the score');
  assert.match(cars, /gl_FragColor = vec4\(vL\.rgb \* k \* swHud\(\), 0\.0\);/, 'its lamps too'); assert.match(cars, /swShade\(p \* \(vL\.rg \+ 1\.0\), vL\.rg\) \* swHud\(\)\)/, 'U6: its shadow too');
  assert.match(view, /vA \* swHud\(\)/, 'the ghosts too');
  assert.match(stage, /for \(const el of \[numEl, capEl, tallyEl, streakEl\]\)/, 'the box = the score\'s block (measured at the HUD\'s bake)');
  assert.match(stage, /cardBurst: q\.get\('cardburst'\) !== '0', bridgeAhead: q\.get\('bridge'\) !== 'old'/, 'the two A/B switches');
});
