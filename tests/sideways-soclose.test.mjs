// SIDEWAYS U1 — SO CLOSE + YOUR LONGEST STREAK (js/games/sideways/lines.js; docs/sideways.md "SO CLOSE"): PURE — which line, when, its words.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { closeLine, ownsFrom, longestStreak, CLOSE } from '../js/games/sideways/lines.js';
import { ZONE_CORNERS, DISTRICTS } from '../js/games/sideways/districts.js';
import { streakWords } from '../js/games/sideways/endscreen.js';
import { scoreNode, matchRow } from '../js/games/sideways/director.js';
import { withShow, displayOf } from '../api/_lib/catalog.js';
const none = () => false, line = o => closeLine({ owns: none, ...o });

test('YOUR BEST: 1 to 3 short of a best of 10 or more; 1 CORNER, never 1 CORNERS', () => {
  assert.equal(line({ corners: 34, best: 36 }), '2 CORNERS FROM YOUR BEST');
  assert.equal(line({ corners: 9, best: 10 }), '1 CORNER FROM YOUR BEST');
  assert.equal(line({ corners: 8, best: 9 }), '', 'a best under 10 says nothing');
  assert.equal(line({ corners: 36, best: 36 }), '', 'level with it = not short'); assert.equal(line({ corners: 40, best: 36 }), '');
});
test('YOUR BEST, further: 4 to 10 short and within a tenth of it', () => {
  assert.equal(line({ corners: 36, best: 40 }), '4 CORNERS FROM YOUR BEST');
  assert.equal(line({ corners: 35, best: 40 }), '', '5 of 40 is more than a tenth');
  assert.equal(line({ corners: 120, best: 130 }), '10 CORNERS FROM YOUR BEST'); assert.equal(line({ corners: 119, best: 130 }), '');
});
test('A CARD you do not own: 6 or 7 gems, 1 cop — before the far best, after the near one; a phone that does not know skips it', () => {
  assert.equal(line({ corners: 50, gems: 6 }), '2 GEMS FROM GOLD RUSH'); assert.equal(line({ corners: 50, gems: 7 }), '1 GEM FROM GOLD RUSH');
  assert.equal(line({ corners: 50, gems: 5 }), ''); assert.equal(line({ corners: 50, gems: 8 }), '');
  assert.equal(line({ corners: 50, wrecks: 1 }), '1 COP FROM SHAKEDOWN'); assert.equal(line({ corners: 50, wrecks: 2 }), '');
  assert.equal(line({ corners: 50, gems: 6, wrecks: 1, owns: id => id === 'card-goldrush' }), '1 COP FROM SHAKEDOWN');
  for (const owns of [() => null, () => true]) assert.equal(closeLine({ corners: 50, gems: 7, wrecks: 1, owns }), '');
  assert.equal(line({ corners: 34, best: 36, gems: 7 }), '2 CORNERS FROM YOUR BEST'); assert.equal(line({ corners: 120, best: 126, gems: 7 }), '1 GEM FROM GOLD RUSH');
});
test('THE NEXT WEATHER: 1 to 3 ROAD corners short (THE TUNNEL 1 to 10), only while your best is below its corner', () => {
  for (let z = 1; z < DISTRICTS.length; z++) {
    const at = ZONE_CORNERS[z], far = CLOSE.weather[z - 1], name = CLOSE.names[z - 1];
    assert.equal(far, z === 4 ? 10 : 3);
    for (let left = 1; left <= far + 1; left++) assert.equal(line({ corners: at - left, road: at - left }), left > far ? '' : `${left} CORNER${left === 1 ? '' : 'S'} FROM ${name}`, `${name} ${left}`);
    assert.equal(line({ corners: at + 20, best: at + 60, road: at - 1 }), '', 'a best at or past it: never'); assert.equal(line({ corners: 5, best: at, road: at - 1 }), '');
  }
  assert.equal(line({ corners: 34, road: 31 }), '3 CORNERS FROM THE SNOW', 'the gems are not road');
  assert.equal(line({ corners: 160, road: 160 }), '', 'the last zone: nothing after it'); assert.equal(line({ corners: 15, road: -1 }), '', 'a run that began further on');
});
test('U2 — BOTH TRUE: YOUR BEST before the next weather, near and far', () => {
  assert.equal(ZONE_CORNERS[2], 34); assert.equal(line({ corners: 31, road: 31 }), '3 CORNERS FROM THE SNOW');
  assert.equal(line({ corners: 31, best: 33, road: 31 }), '2 CORNERS FROM YOUR BEST');
  assert.equal(ZONE_CORNERS[4], 153); assert.equal(line({ corners: 146, road: 146 }), '7 CORNERS FROM THE TUNNEL');
  assert.equal(line({ corners: 146, best: 152, road: 146 }), '6 CORNERS FROM YOUR BEST');
});
test('WHAT THIS PHONE OWNS = what the server has named to it: nothing known until the whole list came (the starter card is in it)', () => {
  const kept = JSON.stringify(withShow({ stats: { it: { 'card-goldrush': { at: 1 } }, ac: {} } }).show), part = JSON.stringify({ items: displayOf(['card-goldrush']) });
  assert.equal(ownsFrom(kept)('card-goldrush'), true); assert.equal(ownsFrom(kept)('card-shakedown'), false);
  for (const s of [null, '', '{', '{}', part]) assert.equal(ownsFrom(s)('card-shakedown'), null, String(s).slice(0, 20));
});
test('YOUR LONGEST STREAK: the first run only sets the mark; a longer one says so once a run, drawn twice the same', () => {
  let k = longestStreak(null, 14, 'a'); assert.deepEqual([k.mark, k.longest], ['14|a|0', false]);
  k = longestStreak(k.mark, 14, 'b'); assert.equal(k.longest, false, 'level = not longer');
  k = longestStreak(k.mark, 15, 'c'); assert.deepEqual([k.mark, k.longest], ['15|c|1', true]);
  assert.deepEqual(longestStreak(k.mark, 15, 'c'), { mark: k.mark, longest: true }, 'the card drawn again');
  k = longestStreak(k.mark, 4, 'd'); assert.deepEqual([k.mark, k.longest], ['15|d|0', false]);
  k = longestStreak('0|x|0', 3, 'e'); assert.equal(k.longest, true); assert.equal(longestStreak('junk', 9, 'f').longest, false);
  assert.equal(streakWords(14, false), 'STREAK 14'); assert.equal(streakWords(14, true), 'STREAK 14 · YOUR LONGEST'); assert.equal(streakWords(2, true), ''); assert.equal(streakWords(14), 'BEST STREAK 14', 'a match as it was');
});
test('THE HOST\'S SOLO ROW alone carries the gems + the wrecks; the match\'s and the server\'s stay as they are', () => {
  const src = readFileSync(new URL('../js/games/sideways/director.js', import.meta.url), 'utf8');
  assert.match(src, /v\.gems > 0 \? \{ gm: v\.gems \} : \{\}\), \.\.\.\(v\.wrecks > 0 \? \{ wk: v\.wrecks \} : \{\}/);
  const m = matchRow({ ok: true, corners: 9, perfects: 1, cornerTick: 5, cause: 'out', end: 6, distance: 1, stage: 0, moves: 3, gems: 4, wrecks: 1 });
  assert.ok(!('gm' in m) && !('wk' in m)); assert.deepEqual(Object.keys(scoreNode('ABCD', 'm', null)).filter(k => k === 'gm' || k === 'wk'), []);
});
