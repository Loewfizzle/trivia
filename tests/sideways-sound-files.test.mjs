// SIDEWAYS U4 — THE SOUND FILES (docs/sideways.md "THE SOUND"): what the build (scripts/build-sideways-assets.py --only=audio + build-sideways-
// districts.py) leaves in assets/sideways/audio: every file named, none left over · THE TWO SIZE LINES (the owner, Dec 28: at most 560 KB for what
// the first drive waits for, 760 KB for all but the rain + the thunder) · the loops padded · nothing clips · the two engines matched through a
// phone's speaker · the credits on the served pages. The list here is its own (never sounds.js's: that table's test holds the two together).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { SOUND_DATA, SOUND_KB, SOUND_REV } from '../js/games/sideways/sound-data.js';
import { DISTRICT_SOUND } from '../js/games/sideways/district-data.js';

const at = p => new URL(`../${p}`, import.meta.url), read = p => readFileSync(at(p), 'utf8');
const DIR = 'assets/sideways/audio/', kb = p => statSync(at(p)).size / 1024;
const FIRST = ['engine-on', 'engine-off', 'engine-surge', 'engine-rev', 'screech-loop', 'grip-chirp', 'corner-blip', 'scrape-loop', 'pop-small', 'pop-big', 'crackle',
  'perfect-blast-1', 'perfect-blast-5', 'perfect-blast-3', 'gear-up', 'car-crash', 'barrier-hit', 'glass', 'gem', 'near-miss', 'horn-car', 'horn-truck', 'jump', 'landing', 'pop-ups'];
const SECOND = ['siren-loop', 'explosion', 'double-bang', 'nuke-ignite', 'streak-up', 'flame-out', 'fall', 'splash', 'air-brake', 'whoop', 'cop-wreck', 'say-nuclear', 'say-tunnel', 'say-busted', 'say-record'];
const STORM = ['rain-loop', 'thunder'], REUSED = ['audio/jaywalk/new-best.mp3', 'audio/sfx/overclock/19-starting-bell.mp3'];
const KEPT = ['screech-loop', 'grip-chirp', 'corner-blip'], LOOPS = ['engine-on', 'engine-off', 'screech-loop', 'scrape-loop', 'siren-loop'];

test('THE FILES: each named one is there, an MP3 with its numbers — and nothing else is in the folder (the replaced ones are gone)', () => {
  const files = readdirSync(at(DIR)).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).sort();
  assert.deepEqual(files, [...FIRST, ...SECOND, ...STORM].sort());
  assert.deepEqual(Object.keys(SOUND_DATA).sort(), [...FIRST, ...SECOND].sort()); assert.deepEqual(Object.keys(DISTRICT_SOUND), STORM);
  for (const f of files) assert.equal(readFileSync(at(`${DIR}${f}.mp3`)).subarray(0, 2).toString('hex').slice(0, 3), 'fff', `${f}: an MP3 (no tag before it)`);
  assert.equal(SOUND_REV, 2, 'a phone never plays an old file of the same name');
});

test('THE TWO SIZE LINES: the first set ≤ 560 KB (+ YOUR BEST) · all but the rain + the thunder ≤ 760 KB (+ YOUR BEST + THE BELL)', () => {
  const sum = l => l.reduce((a, f) => a + kb(f.includes('/') ? f : `${DIR}${f}.mp3`), 0);
  const first = sum([...FIRST, REUSED[0]]), all = sum([...FIRST, ...SECOND, ...REUSED]);
  assert.ok(first <= 560, `the first set: ${first.toFixed(1)} KB`); assert.ok(all <= 760, `all: ${all.toFixed(1)} KB`);
  assert.ok(Math.abs(sum([...FIRST, ...SECOND]) - SOUND_KB) < 1, `sound-data.js names it (${SOUND_KB} KB)`);
});

test('THE LOOPS are saved PADDED: any window of a loop\'s own length is seamless, whatever lead-in a decoder leaves', () => {
  for (const f of LOOPS) { const d = SOUND_DATA[f]; assert.ok(d.loop > 1 && d.at === 0.15 && Math.abs(d.s - d.loop - 0.4) < 0.002, `${f}: ${d.loop} s in ${d.s} s`); }
  { const d = DISTRICT_SOUND['rain-loop']; assert.ok(d.loop === 8 && d.at === 0.15 && Math.abs(d.s - 8.3) < 0.002); }
  for (const f of [...FIRST, ...SECOND]) if (!LOOPS.includes(f)) assert.ok(!SOUND_DATA[f].loop, `${f}: a one-shot`);
});

test('THE LEVELS: no peak over −1 dB; the engine on + off the throttle matched THROUGH A PHONE; the three blasts + the announcer\'s four lines at one level', () => {
  for (const [f, d] of [...Object.entries(SOUND_DATA), ...Object.entries(DISTRICT_SOUND)]) assert.ok(d.peak <= -0.9 && d.loud > -20 && d.phone > -20, `${f}: peak ${d.peak} · loud ${d.loud} · phone ${d.phone}`);
  assert.ok(Math.abs(SOUND_DATA['engine-on'].phone - SOUND_DATA['engine-off'].phone) <= 0.5);
  for (const set of [['perfect-blast-1', 'perfect-blast-5', 'perfect-blast-3'], ['say-nuclear', 'say-tunnel', 'say-busted', 'say-record']]) { const l = set.map(f => SOUND_DATA[f].loud); assert.ok(Math.max(...l) - Math.min(...l) <= 0.6, `${set}: ${l}`); }
  assert.ok(SOUND_DATA.crackle.s <= 0.7, 'the crackle: cut where it goes quiet');
  assert.match(read('scripts/build-sideways-assets.py'), /assert two - one >= 2\.0, "DOUBLE BANG's second is the bigger"/, 'the build checks the second bang');
});

test('THE CREDITS: ElevenLabs (the sounds + the announcer) on the lab\'s page, the credits page + in the repo; the three kept files\' too; the replaced sounds\' are gone', () => {
  const page = read('js/ui/credits.js').split('\n').filter(l => /game: 'sideways'/.test(l)).join('\n'), lab = read('js/games/sideways/lab.js'), md = read(`${DIR}CREDITS.md`);
  for (const t of [page, lab, md]) {
    assert.match(t, /made with ElevenLabs/i); assert.match(t, /ANNOUNCER/);
    for (const who of ['audible-edge', 'loganzsound']) assert.ok(t.includes(who), who);
    for (const who of ['klankbeeld', 'TurboTheSergal', 'JustInvoke', 'zenosounds', 'SoundLover16', 'InspectorJ', 'juskiddink', 'erik90', 'conleec', 'Sadiquecat']) assert.ok(!t.includes(who), `${who}: his file is gone`);
  }
  assert.ok(page.includes('TommasoMotteran') && page.includes('CC BY 4.0'), 'YOUR BEST (reused): its required credit');
  for (const f of [...FIRST, ...SECOND, ...STORM]) assert.ok(md.includes(`\`${f}.mp3\``), `${f} has its line`);
  assert.equal(md.split('\n').filter(l => /^\| `/.test(l) && !/ElevenLabs/.test(l)).length, KEPT.length);
});
