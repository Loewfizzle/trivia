// SIDEWAYS — THE TEST PAGE's SWITCHES (THE WEATHER ZONES, Dec 17 — GROUP 0; docs/sideways.md "THE TEST PAGE's SWITCHES"):
// /sideways-play copies ONLY play-keys.js#PAGE_KEYS into the stage's query — a key missing there never reaches the stage (until this pass
// every /sideways-play?district=… link started a plain run: `district`, `rain`, `thunder`, `from`, `wreck` … were not in the page's list).
// Held here: every switch the stage answers OFF A CLOCKED RUN is on the list · every DOCUMENTED test-page switch is · the lab's tuning
// switches never are. The browser's half: tests/integration/sideways-weather.mjs --only=play (/sideways-play?district=tunnel starts in the tunnel).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAGE_KEYS, PAGE_OWN, LAB_ONLY, MOUTH_CORNERS, mouthTune } from '../js/games/sideways/play-keys.js';
import { createRun, resetRun, tick, tuneOf } from '../js/games/sideways/engine.js';
import { TUNE, STAGES, COL, RULE_SETS } from '../js/games/sideways/tuning.js';
import { TUNNEL_FROM, districtFrom, districtOf, STORM } from '../js/games/sideways/districts.js';
import { MASK } from '../js/games/sideways/course.js';
import { createBot } from '../js/games/sideways/bot.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const SW = 'js/games/sideways/';
const uniq = a => [...new Set(a)].sort();

test('THE LIST: one of each, never a lab tuning switch, the zone + the two levels by ear in it', () => {
  assert.equal(new Set(PAGE_KEYS).size, PAGE_KEYS.length, 'no key twice');
  for (const k of PAGE_KEYS) { assert.match(k, /^[a-z]+$/); assert.ok(!LAB_ONLY.includes(k), `${k}: a lab-only switch is never handed on`); assert.ok(!PAGE_OWN.includes(k), `${k}: the page's own`); }
  // (the ones the page dropped until this pass — the brief's list + the others the docs name for the test page)
  for (const k of ['district', 'from', 'music']) assert.ok(PAGE_KEYS.includes(k), `${k} reaches the stage`);
  // (U4: the backup takes are gone with their files — nothing reads those keys any more; `?gear=soft` is a LOOK, the lab's alone)
  for (const k of ['rain', 'thunder', 'wreck', 'landing', 'whoop', 'sirenfade', 'gem', 'crash']) assert.ok(!PAGE_KEYS.includes(k) && !LAB_ONLY.includes(k), `${k}: gone`);
  assert.ok(LAB_ONLY.includes('gear'));
  // (… and what it always handed on)
  for (const k of ['fps', 'road', 'skid', 'fx', 'fire', 'chase', 'clouds', 'water', 'hud', 'gearvol', 'enginevol', 'tier', 'dpr', 'look', 'seed', 'traffic', 'streak', 'cardburst', 'bridge']) assert.ok(PAGE_KEYS.includes(k), k);
  // (U2: the pinned chase — the test page's, never a run that counts · U3: ?car=box is the lab's alone · U8: `?sky=starry` is gone, an old link opens the normal game)
  assert.ok(PAGE_KEYS.includes('chaseon')); assert.ok(!PAGE_KEYS.includes('sky') && !LAB_ONLY.includes('sky'));
  // (U7: the day's sun held — never in a run that counts)
  assert.ok(PAGE_KEYS.includes('sun')); assert.match(read(`${SW}stage.js`), /const SUN_Q = !CLOCKED \? int\('sun', -1\) : -1,/);
  // (the lab's TUNING never: a test-page run is the table's road)
  for (const k of ['turn', 'grip', 'assist', 'speed', 'lead', 'line', 'anchor', 'soft', 'stage']) assert.ok(!PAGE_KEYS.includes(k), `${k} stays the lab's`);
});

test('THE PAGE copies exactly that list — its own copy is gone', () => {
  const play = read(`${SW}play.js`);
  assert.match(play, /import \{ PAGE_KEYS, mouthTune \} from '\.\/play-keys\.js';/);
  assert.match(play, /for \(const k of PAGE_KEYS\) if \(Q\.has\(k\)\) q\.set\(k, Q\.get\(k\)\);/);
  assert.ok(!/const PAGE_KEYS = \[/.test(play), 'no second list in play.js');
  // (the stage gets `q` — never the page's own address)
  assert.match(play, /createStage\(app, \{\s*q, hook: '__swPlay'/);
});

test('EVERY SWITCH THE STAGE READS is either on the page\'s list or the lab\'s own — a new switch has to pick', () => {
  const files = ['stage.js', 'drive-music.js'].map(f => read(`${SW}${f}`)).join('\n');
  const keys = uniq([...files.matchAll(/\bq\.(?:get|has)\('([a-z]+)'\)/g), ...files.matchAll(/\b(?:int|off|dbOf)\('([a-z]+)'/g)].map(m => m[1]));
  assert.ok(keys.length > 30, `the stage's switches: ${keys.length}`);
  // (the lab's tuning rows are a table: [['turn', 'turn'], …] — read it too)
  const tune = /if \(LAB\) for \(const \[k, key\] of \[(.*?)\]\) \{/.exec(files);
  assert.ok(tune, 'the lab\'s tuning table');
  const tuning = [...tune[1].matchAll(/\['([a-z]+)', '/g)].map(m => m[1]);
  assert.deepEqual(tuning.filter(k => k !== 'from').filter(k => !LAB_ONLY.includes(k)), [], 'every tuning switch is the lab\'s');
  const known = new Set([...PAGE_KEYS, ...LAB_ONLY]);
  assert.deepEqual(keys.filter(k => !known.has(k)), [], 'a switch the stage reads that neither list names');
  // (… and nothing on the page's list the stage never reads: a dead key)
  const read1 = new Set([...keys, 'inputlog']);
  assert.deepEqual(PAGE_KEYS.filter(k => !read1.has(k)), [], 'a key on the list the stage never reads');
  assert.match(files, /const CHASE_ON = !CLOCKED && q\.get\('chaseon'\) === '1', CAR = LAB \? q\.get\('car'\) \|\| '' : '';/, 'U2: neither in a run that counts');
  assert.match(files, /const MARK_DEMO = \(!CLOCKED && DEMO && q\.get\('streak'\) === 'unstoppable' && SAY\.marks\[0\]\) \|\| \(!CLOCKED && DEMO && q\.get\('streak'\) === 'impossible' && SAY\.marks\[1\]\) \|\| 0;/, 'U9: the test page\'s alone');
  assert.match(files, /const DEMO = !LAB \|\| q\.get\('demo'\) === '1';/, 'U11: … or the lab with its own `&demo=1`');
  // every switch the stage gates on "not a clocked run" is the test page's too
  const open = uniq([...files.matchAll(/!CLOCKED && (?:!LAB && |DEMO && )?q\.get\('([a-z]+)'\)/g)].map(m => m[1]));
  assert.ok(open.includes('chaseon') && open.includes('streak') && open.includes('traffic'));
  for (const k of open) assert.ok(PAGE_KEYS.includes(k), `?${k}= (the lab + the test page) reaches the stage`);
  assert.match(files, /if \(!CLOCKED\) \{ const f = districtFrom\(q\.get\('district'\) \|\| ''\); if \(f > 0\) over\.from = f; \}/);
  assert.match(files, /if \(!CLOCKED && !LAB\) \{ const f = int\('from', -1\);/);
});

test('THE DOCS: every documented test-page switch is on the list — the page\'s own header + docs/sideways.md\'s section', () => {
  const play = read(`${SW}play.js`), head = play.slice(0, play.indexOf('import '));
  const all = new Set([...PAGE_KEYS, ...PAGE_OWN]);
  const inHead = uniq([...head.matchAll(/[?&]([a-z]+)=/g)].map(m => m[1]));
  assert.ok(inHead.length >= 20, `the header names ${inHead.length} switches`);
  assert.deepEqual(inHead.filter(k => !all.has(k)), [], 'a switch the page\'s header documents that the page drops');
  const doc = read('docs/sideways.md'), at = doc.indexOf('### THE TEST PAGE\'s SWITCHES');
  assert.ok(at > 0, 'docs/sideways.md "THE TEST PAGE\'s SWITCHES"');
  const sec = doc.slice(at, doc.indexOf('\n### ', at + 10) > 0 ? doc.indexOf('\n### ', at + 10) : at + 6000);
  const inDoc = uniq([...sec.matchAll(/`\?([a-z]+)=?/g)].map(m => m[1]));
  assert.deepEqual(inDoc.filter(k => !all.has(k)), [], 'a switch the docs list for the test page that the page drops');
  assert.deepEqual(PAGE_KEYS.filter(k => !inDoc.includes(k)), [], 'a key on the list the docs do not name');
  // (every other line of the doc that says "the lab + the test page" names only switches that reach the stage)
  for (const line of doc.split('\n')) {
    if (!/the lab \+ the test page/.test(line)) continue;
    for (const m of line.matchAll(/`\?([a-z]+)=/g)) assert.ok(all.has(m[1]) || LAB_ONLY.includes(m[1]), `"${line.slice(0, 80)}…": ?${m[1]}=`);
  }
});

test('U10 — ?district=mouth: TWO corners, no jump, then THE TUNNEL CITY\'s bridge; a COPY of the table, the test page\'s alone', () => {
  const T0 = tuneOf({}), T = mouthTune(T0), row = TUNNEL_FROM - 1;
  assert.equal(MOUTH_CORNERS, 2); assert.equal(T.from, row); assert.equal(districtOf(row), STORM); assert.equal(districtFrom('mouth'), -1, 'no zone of its own: the real switch does not know the word');
  // the copy: that one number; the real table, its rows + every rule set stay (frozen)
  assert.notEqual(T.stages, STAGES); assert.equal(T.stages.length, STAGES.length); assert.ok(Object.isFrozen(T) && Object.isFrozen(T.stages) && Object.isFrozen(T.stages[row]));
  T.stages.forEach((r, i) => { if (i !== row) assert.equal(r, STAGES[i]); else assert.deepEqual([...r], STAGES[i].map((v, k) => (k === COL.n ? 2 : v)), 'the bridge, the speed, the deck: as they are'); });
  assert.equal(STAGES[row][COL.n], 11); assert.equal(TUNE.stages, STAGES); assert.equal(TUNE.from, 0); assert.equal(RULE_SETS.v15, TUNE);
  for (const k of Object.keys(TUNE)) if (k !== 'from' && k !== 'stages') assert.equal(T[k], T0[k], k);
  // driven: the GEAR UP into the city comes right after the second corner, on every road; no jump before it
  let far = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const R = createRun(), bot = createBot('great', seed, { lite: true }); resetRun(R, seed, T); const C = R.course;
    assert.ok(![0, 1, 2, 3].some(s => C.jK[s] === 0), `seed ${seed}: no jump in the row before the city`);
    let k = R.car.idx; while (k < C.n && C.pb[k & MASK] !== 1) k++;
    assert.ok(k < C.n && k / 2 < 420, `seed ${seed}: the bridge ${k / 2} m up the road`);
    while (R.car.st === 0 && R.car.stage === 0 && R.car.t < 3600) tick(R, bot.held(R));
    if (R.car.stage === 1) { far++; assert.ok(R.car.rk === 2 && R.car.t < 1200, `seed ${seed}: ${R.car.rk} corners, ${(R.car.t / 60).toFixed(1)} s`); }
  }
  assert.ok(far >= 36, `${far} of 40 drives get there`);
  // who may reach it: play.js alone, on its own stage; the stage takes a table off a clocked run + off the lab only; the game, a match, the daily + the judge never load the file
  assert.match(read(`${SW}play.js`), /tune: q\.get\('district'\) === 'mouth' \? mouthTune : null,/);
  assert.match(read(`${SW}stage.js`), /const T = o\.tune && !CLOCKED && !LAB \? o\.tune\(tuneOf\(over\)\) : tuneOf\(over\);/);
  for (const f of ['stage.js', 'screen.js', 'lab.js', 'botmatch.js', 'index.js', 'daily-run.js', 'daily.js', 'proof.js', 'logic.js', 'match.js']) assert.doesNotMatch(read(`${SW}${f}`), /play-keys\.js';|mouthTune\(|\btune:/, f);
});
