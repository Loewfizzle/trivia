// THE SAY CHEESE PASS — GROUP 1, THE SEAT THAT ENDED (the owner's /admin, Dec 14 9:37 AM: a Chromebook at game:freefall/final rang RULES
// REFUSED on its own presence + its hostBeat). Since THE LOCKDOWN a room is read only by its seats: a room deleted under a phone (the server's
// idle sweep while its host slept on the podium) CANCELS that phone's listeners (permission denied) — it never sees a null snapshot. The browser
// proof is tests/integration/e2e-room-gone.mjs (S1 + S2 red before, the row's exact shapes); this pins the pieces.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { QUIET_KINDS } from '../js/core/quiet-kinds.js';
import { roomSweepPatch } from '../js/core/room-logic.js';

const room = readFileSync(new URL('../js/room.js', import.meta.url), 'utf8');
const admin = readFileSync(new URL('../js/admin/admin.js', import.meta.url), 'utf8');
const rules = JSON.parse(readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8'));

test('THE SEAT THAT ENDED: the room is read only by its seats — a deleted room cannot be read (why the listener is cancelled, not emptied)', () => {
  const read = rules.rules.rooms.$code['.read'];
  assert.match(read, /data\.child\('players\/' \+ auth\.uid\)\.exists\(\)/, 'a seat reads its room');
  assert.doesNotMatch(read, /!data\.exists\(\)/, 'nothing lets a phone read a room that is gone');
  // the sweep deletes the WHOLE room (players + meta + presence go together)
  const plan = roomSweepPatch({ ABCD: { meta: { hostId: 'u', status: 'playing', createdAt: 1, activeAt: 1 } } }, Date.now());
  assert.deepEqual(plan.codes, ['ABCD']);
  assert.equal(plan.patch['rooms/ABCD'], null);
});

test('THE SEAT THAT ENDED: a refused room listener + a refused own presence both ask the seat once, then leave for the city', () => {
  assert.match(room, /const listen = \(path, fn\) => unsubs\.push\(onValue\([^\n]*err => \{ console\.warn\(path, err\); if \(isRefusal\(err\)\) seatLost\(code,/, 'every room listener: a refusal → seatLost');
  assert.match(room, /catch \(e\) \{ if \(isRefusal\(e\)\) seatLost\(code, 'its own presence was refused'\); throw e; \}/, 'its own presence refused → seatLost');
  const fn = room.slice(room.indexOf('function seatLost('), room.indexOf('setRoomGone(leftRoom);'));
  assert.ok(fn.length > 100, 'seatLost is there');
  assert.match(fn, /lostCode = code; lostAsk = code;/, 'marked at once (a refusal judged meanwhile is quiet)');
  assert.match(fn, /get\(dbRef\(`\$\{R\(code\)\}\/players\/\$\{uid\}`\)\)/, 'ONE fresh read of its own player node decides');
  assert.match(fn, /isRefusal\(e\) \? 'gone' : 'unknown'/, 'a refused read = the seat is gone; an unknown answer never throws anyone out');
  assert.match(fn, /exitRoom\([^\n]*'ROOM CLOSED'[^\n]*\{ how: 'closed' \}\)/, 'it leaves: ROOM CLOSED, the city (exitRoom tears down the listeners + presence)');
  assert.match(fn, /countQuiet\('seat-lost'\)/, 'counted quietly — never a RULES REFUSED row');
  assert.match(fn, /relisten\.get\(code\)[^\n]*> 60_000/, 'still seated → listened to again, at most once a minute (never a loop)');
  assert.match(room, /export const leftRoom = code => [^\n]*lostCode === code/, 'firebase.js#quietRoomRefusal sees the lost room as left');
});

test('THE SEAT THAT ENDED: the quiet kind is on THE ONE LIST + /admin counts it', () => {
  assert.ok(QUIET_KINDS.includes('seat-lost'));
  assert.match(admin, /rooms closed under a phone[^\n]*q\['seat-lost'\]/);
});
