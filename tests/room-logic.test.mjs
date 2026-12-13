import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateCode, normalizeCode, hostGoneFor, shouldClaimHost, nextHost, pickColor, playerOrder, sanitizeName,
} from '../js/core/room-logic.js';
import { HOST_TIMEOUT_MS, HOST_CANDIDATE_STAGGER_MS, CODE_ALPHABET } from '../js/config.js';

test('room codes avoid confusing glyphs', () => {
  for (const ch of 'IO01') assert.ok(!CODE_ALPHABET.includes(ch));
  for (let i = 0; i < 500; i++) assert.match(generateCode(), /^[A-HJ-NP-Z]{4}$/);
  assert.equal(normalizeCode(' ab-cd '), 'ABCD');
  assert.equal(normalizeCode('abio'), 'ABIO', 'hush words use every letter');
  assert.equal(normalizeCode('mint'), 'MINT');
  assert.equal(normalizeCode('ab1o'), null);
  assert.equal(normalizeCode('abc'), null);
});

const players = {
  host: { joinedAt: 1 },
  p2: { joinedAt: 2 },
  p3: { joinedAt: 3 },
  p4: { joinedAt: 4 },
};
const now = 1_000_000;   // (THE LOCKDOWN PASS: every seat here is older than HOST_SEASON_MS — the claim's own new rule is tested in tests/lockdown.test.mjs)

test('host that is online is never replaced', () => {
  const presence = { host: { online: true }, p2: { online: true } };
  const meta = { hostId: 'host', status: 'lobby' };
  assert.equal(hostGoneFor({ meta, players, presence, now }), 0);
  assert.equal(shouldClaimHost({ meta, players, presence, now, me: 'p2' }), false);
});

test('offline host is replaced by first online player after the timeout', () => {
  const meta = { hostId: 'host', status: 'lobby' };
  const presence = { host: { online: false, lastSeen: now }, p2: { online: true }, p3: { online: true } };
  assert.equal(shouldClaimHost({ meta, players, presence, now: now + 5000, me: 'p2' }), false, 'too early');
  const later = now + HOST_TIMEOUT_MS;
  assert.equal(shouldClaimHost({ meta, players, presence, now: later, me: 'p2' }), true);
  assert.equal(shouldClaimHost({ meta, players, presence, now: later, me: 'p3' }), false, 'p3 waits its stagger');
  assert.equal(shouldClaimHost({ meta, players, presence, now: later + HOST_CANDIDATE_STAGGER_MS, me: 'p3' }), true);
});

test('offline candidates are skipped', () => {
  const meta = { hostId: 'host', status: 'lobby' };
  const presence = { host: { online: false, lastSeen: 0 }, p2: { online: false, lastSeen: 0 }, p3: { online: true } };
  assert.equal(shouldClaimHost({ meta, players, presence, now, me: 'p3' }), true);
  assert.equal(shouldClaimHost({ meta, players, presence, now, me: 'p2' }), false);
});

test('frozen host (locked phone, socket still up) is replaced during a game via heartbeat', () => {
  const presence = { host: { online: true }, p2: { online: true } };
  const meta = { hostId: 'host', status: 'playing', hostBeat: now - HOST_TIMEOUT_MS - 1 };
  assert.ok(hostGoneFor({ meta, players, presence, now }) > HOST_TIMEOUT_MS);
  assert.equal(shouldClaimHost({ meta, players, presence, now, me: 'p2' }), true);
  // ...but in the lobby the heartbeat is ignored
  assert.equal(shouldClaimHost({ meta: { ...meta, status: 'lobby' }, players, presence, now, me: 'p2' }), false);
});

test('host that left the room is replaced immediately', () => {
  const { host, ...rest } = players;
  const meta = { hostId: 'host', status: 'playing' };
  const presence = { p2: { online: true }, p3: { online: true } };
  assert.equal(hostGoneFor({ meta, players: rest, presence, now }), Infinity);
  assert.equal(shouldClaimHost({ meta, players: rest, presence, now, me: 'p2' }), true);
});

test('host and non-members never claim', () => {
  const meta = { hostId: 'host', status: 'lobby' };
  const presence = { host: { online: false, lastSeen: 0 }, p2: { online: true } };
  assert.equal(shouldClaimHost({ meta, players, presence, now, me: 'host' }), false);
  assert.equal(shouldClaimHost({ meta, players, presence, now, me: 'stranger' }), false);
});

test('nextHost prefers online players in join order', () => {
  const presence = { p2: { online: false }, p3: { online: true }, p4: { online: true } };
  assert.equal(nextHost({ players, presence, exclude: 'host' }), 'p3');
  assert.equal(nextHost({ players, presence: {}, exclude: 'host' }), null, 'nobody online: no heir (the rules would refuse an offline one — the others claim the usual way)');
  assert.equal(nextHost({ players: { host: {} }, presence: {}, exclude: 'host' }), null);
});

test('playerOrder is deterministic with ties', () => {
  assert.deepEqual(playerOrder({ b: { joinedAt: 5 }, a: { joinedAt: 5 }, c: { joinedAt: 1 } }), ['c', 'a', 'b']);
});

test('pickColor avoids taken colors', () => {
  const ps = { x: { color: 'cyan' }, y: { color: 'magenta' } };
  assert.equal(pickColor('cyan', ps, 'me'), 'yellow');
  assert.equal(pickColor('cyan', ps, 'x'), 'cyan', 'my own color is not taken from me');
  assert.equal(pickColor('green', ps, 'me'), 'green');
});

test('sanitizeName', () => {
  assert.equal(sanitizeName('  <b>Neo</b>   Anderson  ', 12), 'bNeo/b Ander');
  assert.equal(sanitizeName(''), '');
});

test('idle rooms: an hour without a game closes the room; unknown data never does', async () => {
  const { idleLeft, roomIdle } = await import('../js/core/room-logic.js');
  const { ROOM_IDLE_MS } = await import('../js/config.js');
  const now = 10 * ROOM_IDLE_MS;
  assert.equal(roomIdle({ status: 'lobby', activeAt: now - 5 * 60_000 }, now), false);
  assert.equal(idleLeft({ status: 'lobby', activeAt: now - 5 * 60_000 }, now), ROOM_IDLE_MS - 5 * 60_000);
  assert.equal(roomIdle({ status: 'lobby', activeAt: now - ROOM_IDLE_MS - 1 }, now), true);
  assert.equal(roomIdle({ status: 'lobby', activeAt: now - 24 * ROOM_IDLE_MS }, now), true, 'the next day');
  assert.equal(roomIdle(null, now), false);
  assert.equal(roomIdle({ status: 'lobby' }, now), false, 'no timestamp yet → keep');
});

// APP FIXES (Grok 4.4 / 4.5 / 5.1): "I refreshed and the game skipped me".
test('a FRESH hostBeat blocks a claim during a game, even when the host\'s presence says offline (a late onDisconnect)', () => {
  // the old page's queued onDisconnect landed after the refreshed page came back: presence lies "offline"
  const presence = { host: { online: false, lastSeen: now - 60_000 }, p2: { online: true } };
  const meta = { hostId: 'host', status: 'playing', hostBeat: now - 2000 };
  assert.equal(hostGoneFor({ meta, players, presence, now }), 2000, 'the beat is the truth while a game runs');
  assert.equal(shouldClaimHost({ meta, players, presence, now, me: 'p2' }), false);
  // ...a stale beat still lets the next player in
  assert.equal(shouldClaimHost({ meta: { ...meta, hostBeat: now - HOST_TIMEOUT_MS }, players, presence, now, me: 'p2' }), true);
});

test('presence: ONE CHILD PER CONNECTION — online while any connection is left', async () => {
  const { presenceOnline, normalizePresence, isOnline } = await import('../js/core/room-logic.js');
  // the refreshed page's connection B is live; the old page's late onDisconnect removed A + wrote online:false
  const raw = { u1: { online: false, lastSeen: 5, c: { B: 9 } }, u2: { online: false, lastSeen: 7 }, u3: { online: true, lastSeen: 1 } };
  assert.equal(presenceOnline(raw.u1), true, 'a live connection wins over a stale online:false');
  assert.equal(presenceOnline(raw.u2), false, 'no connection left');
  assert.equal(presenceOnline(raw.u3), true, 'the old shape (no c) still reads its flag');
  assert.equal(presenceOnline(null), false);
  assert.equal(presenceOnline({ online: true, lastSeen: 1, v: 2 }), false, 'the new shape: no connection child = offline, whatever the flag');
  const n = normalizePresence(raw);
  assert.deepEqual(n.u1, { online: true, lastSeen: 5 });
  assert.deepEqual(n.u2, { online: false, lastSeen: 7 });
  assert.equal(isOnline(raw, 'u1'), true, 'isOnline reads the raw shape too');
  assert.deepEqual(normalizePresence(null), {});
});
