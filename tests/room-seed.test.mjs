// THE CONFIRM (Dec 17) — TWO GUESTS NEVER DRESSED ALIKE: a room figure's look seed was 3000 + uidSeed(uid) % 997 alone, so one room in 997
// gave two players the same seed — two identical figures on every phone (the owner's LEAVER DOUBLES, Nov 4, by another road) and harbor
// lobbyfix2 › "THE LEAVER ONCE (a drop, the host's screen): most at once 2" (run 50061926756: the host's own figure counted as the leaver's).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { uidSeed } from '../js/core/room-lines.js';
import { roomSeed } from '../js/core/room-seed.js';

// two uids whose own seeds collide (found, not hard-coded: the search is deterministic)
function collidingPair() {
  const seen = new Map();
  for (let i = 0; i < 100000; i++) { const u = `uid${i}`, s = uidSeed(u) % 997; if (seen.has(s)) return [seen.get(s), u]; seen.set(s, u); }
  throw new Error('no pair');
}

test('roomSeed: the uid\'s own seed (3000–3996) when nobody in the room wears it — the same on every phone', () => {
  for (const u of ['a', 'Xk29fQ', 'uid17']) assert.equal(roomSeed(u, new Set()), 3000 + uidSeed(u) % 997);
  assert.equal(roomSeed('a'), 3000 + uidSeed('a') % 997);
});

test('roomSeed: TWO GUESTS NEVER DRESSED ALIKE — a seed a room-mate wears is stepped past, inside the range', () => {
  const [a, b] = collidingPair();
  const sa = roomSeed(a, new Set());
  assert.equal(3000 + uidSeed(b) % 997, sa, 'the pair collides on the old formula (the red)');
  const sb = roomSeed(b, new Set([sa]));
  assert.notEqual(sb, sa);
  assert.ok(sb >= 3000 && sb <= 3996);
  // a full ring of taken seeds but one: that one
  const taken = new Set(Array.from({ length: 997 }, (_, i) => 3000 + i)); taken.delete(3500);
  assert.equal(roomSeed(a, taken), 3500);
});

test('the room\'s figures take their seed through roomSeed — the seeds the room already wears, never the bare uid formula', () => {
  const src = readFileSync(new URL('../js/screens/harbor/people.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /seed: 3000 \+ uidSeed\(/);
  assert.match(src, /seed: roomSeed\(q\.uid, /);
});
