// Security-rules tests against the Firebase Realtime Database emulator.
//
//   cd tests/integration && npm install
//   npx firebase emulators:exec --only database --project demo-arcade "node --test rules.test.mjs"
//
// (Needs Java for the emulator.) See CLAUDE.md → Testing.
import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK: this suite waits while a timing run holds the machine)
import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { labRules, loadRules } from './kit/lo-lab-rules.mjs';
import { ref, get, set, update, remove, query, orderByChild, startAt, endAt, limitToFirst, serverTimestamp, runTransaction, onValue } from 'firebase/database';

const rules = readFileSync(fileURLToPath(new URL('../../database.rules.json', import.meta.url)), 'utf8');
let env;
const CODE = 'ABCD';
const R = `rooms/${CODE}`;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-arcade',
    database: { rules, host: '127.0.0.1', port: 9000 },
  });
});
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearDatabase(); });

const db = uid => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).database();
const seed = data => env.withSecurityRulesDisabled(ctx => set(ref(ctx.database()), data));
/** THE HARDENING PASS — B6 THE HOST TICKET: what the server's roomOpen writes before a phone may create a room's meta (api/_lib/room-open.js) */
const ticket = (uid, c, at = Date.now()) => env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `hosting/${uid}`), { c, at }));
const now = () => Date.now();

function lobbyRoom(extra = {}) {
  return {
    rooms: {
      [CODE]: {
        meta: { hostId: 'host', status: 'lobby', createdAt: now(), activeAt: now(), hostBeat: now() },
        players: {
          host: { name: 'HOST', color: 'cyan', avatar: 'bolt', joinedAt: 1 },
          p2: { name: 'TWO', color: 'magenta', avatar: 'eye', joinedAt: 2 },
        },
        presence: { host: { online: true, lastSeen: now() }, p2: { online: true, lastSeen: now() } },
        ...extra,
      },
    },
  };
}

function playingRoom(phase = 'play') {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  r.rooms[CODE].game = { id: 'cipher', matchId: 'm1', round: 1, rk: '1', phase, participants: { host: true, p2: true } };
  return r;
}

const player = name => ({ name, color: 'green', avatar: 'hex', joinedAt: serverTimestamp() });

test('unauthenticated users can read nothing', async () => {
  await seed(lobbyRoom());
  await assertFails(get(ref(db(null), R)));
  // (THE LOCKDOWN PASS — A2: a room is read ONLY by its seats, its host or a phone the server granted — never by a signed-in stranger who knows the word)
  await assertFails(get(ref(db('anyone'), R)), 'a stranger who knows the word');
  await assertFails(get(ref(db('anyone'), `${R}/meta/status`)), 'not even the status (a public status would hand out the live words)');
  await assertFails(get(ref(db('anyone'), 'rooms/NONE')), 'nor a word with no room (free vs taken is never told)');
  await assertSucceeds(get(ref(db('p2'), R)), 'a seat');
  await assertSucceeds(get(ref(db('host'), R)), 'the host');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/grant/anyone`), Date.now()));
  await assertSucceeds(get(ref(db('anyone'), R)), 'a phone the server granted (api/_lib/room-join.js)');
  await assertFails(set(ref(db('anyone'), `${R}/grant/anyone`), Date.now()), 'a grant is the server\'s only');
  await assertFails(set(ref(db('host'), `${R}/grant/p9`), Date.now()), '… not even the host\'s');
  await assertFails(get(ref(db('anyone'), 'rooms')), 'no listing all rooms');
});

// CITY CONTROLS A — THE RADIO: a room's moments are the SERVER's (api/_lib/radio.js) — its phones read them on the room's socket, nobody
// writes them (not even the host); the queue, the record, the crew, the dial, the hello count: server only (no client read or write)
test('THE RADIO: rooms/{CODE}/radio + radioCrew readable by the room, written by nobody; radio/, city2/showcase, here/ server only', async () => {
  await seed({ ...lobbyRoom(), radio: { q: { m1: { jack: 'ufo' } }, crew: { p1: true } }, city2: { showcase: 'high' }, here: { host: 1 } });
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/radio/m1`), { jack: 'ufo', at: 1, until: 2 }));
  await assertSucceeds(get(ref(db('p2'), `${R}/radio`)));
  for (const u of ['host', 'p2', 'stranger']) {
    await assertFails(set(ref(db(u), `${R}/radio/m2`), { jack: 'tr3b', at: 1, until: 2 }), `${u} writes a room moment`);
    await assertFails(update(ref(db(u), `${R}/radio/m1`), { until: 9e12 }), `${u} edits a room moment`);
    await assertFails(set(ref(db(u), 'radio/q/m9'), { jack: 'ufo' }), `${u} queues a moment`);
    await assertFails(get(ref(db(u), 'radio/q')), `${u} reads the queue`);
    await assertFails(set(ref(db(u), `radio/crew/${u}`), true), `${u} joins the crew`);
    await assertFails(set(ref(db(u), 'city2/showcase'), 'low'), `${u} turns the dial`);
    await assertFails(get(ref(db(u), 'city2/showcase')), `${u} reads the dial by socket (the cached GET carries it)`);
    await assertFails(set(ref(db(u), `here/${u}`), 1), `${u} writes the hello count`);
    // CC-B — THE CREW's lobby node, THE INTERCOM's clips, PRESETS, the push: the server's only
    await assertFails(set(ref(db(u), `${R}/radioCrew/hand`), { uid: u, host: 'host' }), `${u} hands themself the lobby's radio`);
    await assertFails(set(ref(db(u), `${R}/radioCrew/ask`), { uid: u, at: 1 }), `${u} writes an ask`);
    // THE VAULT 1A — THE CARD LAB's marks + their history: the server's only (api/_lib/lab.js)
    for (const n of ['vault/lab', 'vault/labLog']) { await assertFails(get(ref(db(u), n)), `${u} reads ${n}`); await assertFails(set(ref(db(u), `${n}/card-smoke`), { m: 'approve' }), `${u} writes ${n}`); }
    for (const n of ['radio/ic', 'radio/clips', 'radio/presets', 'radio/push/subs']) { await assertFails(get(ref(db(u), n)), `${u} reads ${n}`); await assertFails(set(ref(db(u), `${n}/x1`), { a: 1 }), `${u} writes ${n}`); }
  }
});

// FR6 FIXES A (FR6 C(3)): the server-only nodes with no case of their own — flags/ (THE BOARD's reports), rl/ (the rate limits), results/
// (the exactly-once keys), errlog/ + phonelog/ (the phones' errors + reports), gplay/, wx/ — readable + writable by NOBODY from a client
test('the server-only nodes flags/ rl/ results/ errlog/ phonelog/ gplay/ wx/ — read + written by nobody', async () => {
  await seed({ flags: { f1: { n: 1 } }, rl: { b1: { n: 1, t: 1 } }, results: { k1: true }, errlog: { e1: { m: 'x' } }, phonelog: { p1: { text: 'x' } }, gplay: { g1: 1 }, wx: { w1: 1 } });
  const one = { flags: 'f1', rl: 'b1', results: 'k1', errlog: 'e1', phonelog: 'p1', gplay: 'g1', wx: 'w1' };
  for (const u of ['anyone', null]) for (const node of Object.keys(one)) {
    await assertFails(get(ref(db(u), node)), `${u || 'signed out'} reads ${node}/`);
    await assertFails(get(ref(db(u), `${node}/${one[node]}`)), `${u || 'signed out'} reads one ${node} entry`);
    await assertFails(set(ref(db(u), `${node}/mine`), { n: 0, t: 0 }), `${u || 'signed out'} writes ${node}/`);
  }
});

// THE VAULT 2B — MEMBER NUMBERS + THE DEV CARDS: profiles/{pid}/mn + members/ (the counter) are the SERVER's; nobody sets or changes a
// member number (not their own), nobody reads the counter; a dev card can't be written into anyone's stats
test('THE VAULT 2B: a member number + the counter + the dev cards — written by nobody, the counter read by nobody', async () => {
  await seed({ uids: { me: 'pme' }, profiles: { pme: { n: 'ME', mn: 7 } }, pstats: { pme: { it: {} } }, members: { next: 8, filled: 1 } });
  for (const [path, v] of [['profiles/pme/mn', 1], ['profiles/pme/mn', null], ['profiles/pother/mn', 2], ['members/next', 2], ['members/filled', null], ['members/claim', 1],
    ['pstats/pme/it/card-dev-switchboard', 1], ['pstats/pme/it/card-dev-source', 1], ['profiles/pme/cd', 'card-dev-source']]) {
    await assertFails(set(ref(db('me'), path), v), `the player writes ${path}`);
    await assertFails(set(ref(db('stranger'), path), v), `a stranger writes ${path}`);
  }
  await assertFails(get(ref(db('me'), 'members')), 'the counter is the server only');
  await assertSucceeds(get(ref(db('me'), 'profiles/pme')));   // (its owner reads it — THE CITY POLISH PASS: a stranger no longer does: S8)
  await assertFails(get(ref(db('stranger'), 'profiles/pme')), 'S8: a stranger reads a profile by its pid')
});

// THE CITY POLISH PASS — S8 (review-nov22): a stranger must never learn another player's pid NOR read a profile by one. profiles/{pid} is
// readable by its OWNER and by a player SEATED IN THE SAME ROOM (seats/{pid}/code — the room's slim cards + name tags, live); the S8 proof — a
// signed-in stranger with a profile of their own, a guest with none, a player in ANOTHER room, signed out — all REFUSED
test('S8: profiles/{pid} — the owner + a room-mate (the same seat code) read it; a stranger, another room, a guest, signed out: REFUSED', async () => {
  await seed({ uids: { me: 'pme', mate: 'pmate', other: 'pother', stranger: 'pstr' }, profiles: { pme: { n: 'ME', mn: 7, t: '4821' }, pmate: { n: 'MATE' } },
    seats: { pme: { code: 'ABCD', uid: 'me', at: 1 }, pmate: { code: 'ABCD', uid: 'mate', at: 1 }, pother: { code: 'WXYZ', uid: 'other', at: 1 } },
    // (THE LOCKDOWN PASS — A2 (a): the rule asks for REAL seats — players/{uid} in the room, carrying the profile — not the seats/ row alone)
    rooms: { ABCD: { meta: { hostId: 'me', status: 'lobby', createdAt: 1, activeAt: 1 }, players: { me: { name: 'ME', color: 'cyan', avatar: 'bolt', joinedAt: 1, pid: 'pme' }, mate: { name: 'MATE', color: 'cyan', avatar: 'bolt', joinedAt: 2, pid: 'pmate' } } },
      WXYZ: { meta: { hostId: 'other', status: 'lobby', createdAt: 1, activeAt: 1 }, players: { other: { name: 'O', color: 'cyan', avatar: 'bolt', joinedAt: 1, pid: 'pother' } } } } });
  await assertSucceeds(get(ref(db('me'), 'profiles/pme')), 'the owner');
  await assertSucceeds(get(ref(db('mate'), 'profiles/pme')), 'a room-mate (the same seat) — the room cards stay live');
  await assertSucceeds(get(ref(db('me'), 'profiles/pmate')), 'and the other way round');
  await assertFails(get(ref(db('other'), 'profiles/pme')), 'S8 REFUSED: a player seated in ANOTHER room');
  await assertFails(get(ref(db('stranger'), 'profiles/pme')), 'S8 REFUSED: a signed-in stranger with a profile, seated nowhere');
  await assertFails(get(ref(db('guest'), 'profiles/pme')), 'S8 REFUSED: a guest with no profile');
  await assertFails(get(ref(db(null), 'profiles/pme')), 'S8 REFUSED: signed out');
  await assertFails(get(ref(db('me'), 'profiles')), 'never the whole list');
  await assertFails(get(ref(db('stranger'), 'pfr/pme')), 'S8 REFUSED: the friends list (its keys are pids)');
  await assertFails(get(ref(db('stranger'), 'seats/pme')), 'S8 REFUSED: where someone sits');
  // THE LOCKDOWN PASS — A2 (a) (THE SERVER REVIEW v1-room-sweep): a stranger DECLARES a seat in ABCD (seats/ is self-written) — it reads nothing
  await assertSucceeds(set(ref(db('stranger'), 'seats/pstr'), { code: 'ABCD', uid: 'stranger', at: serverTimestamp() }), 'his own seats/ row: allowed');
  await assertFails(get(ref(db('stranger'), 'profiles/pme')), 'A2 (a) REFUSED: a self-declared seat is no seat');
  // … and the owner's own seats/ row pointing at a room he is not in reads nobody's either way
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), 'rooms/ABCD/players/mate/pid'), 'pother'));
  await assertFails(get(ref(db('me'), 'profiles/pmate')), 'A2 (a): the profile is read only while its OWN uid really sits there with it');
});

// PROGRESSION A: XP, levels, the streak, the items, the achievements, the owners' counts, the FOUNDER switch, the dailies, the outage —
// the SERVER's only (a client can't write any of it, not even its own); its own pstats readable by the owner (the profile reads it via /api)
test('PROGRESSION A: pstats (xp · it · ac · st · pa · dl · fv), pcount, progress/founder, dly/, streak/outage — written by nobody', async () => {
  await seed({ uids: { me: 'pme' }, pstats: { pme: { xp: 10, it: { 'card-gilded': 1 }, ac: { 'first-round': 1 }, st: { n: 1, d: 'd20261102' } } }, profiles: { pme: { n: 'ME', x: 10, l: 1 } },
    pcount: { n: 1, i: { 'card-gilded': 1 } }, progress: { founder: { open: false } }, dly: { test: { d20261102: { n: 1, r: { pme: 900 } } } }, streak: { outage: { d20261101: { by: 'x' } } } });
  for (const [path, v] of [['pstats/pme/xp', 99999], ['pstats/pme/it/card-house', 1], ['pstats/pme/ac/kingpin', 1], ['pstats/pme/st', { n: 365, d: 'd20261102' }],
    ['pstats/pme/pa/kn', 1], ['pstats/pme/dl/n', 7], ['pstats/pme/fv', 9], ['profiles/pme/l', 100], ['profiles/pme/x', 45000], ['profiles/pme/s', 365], ['profiles/pme/cd', 'card-house'], ['profiles/pme/fd', true],
    ['pcount/i/card-house', 1], ['pcount/n', 0], ['progress/founder', null], ['dly/test/d20261102/r/pme', 1000], ['dly/test/d20261102/h/100', 50], ['streak/outage/d20261102', { by: 'me' }]]) {
    await assertFails(set(ref(db('me'), path), v), `the player writes ${path}`);
    await assertFails(set(ref(db('stranger'), path), v), `a stranger writes ${path}`);
  }
  await assertSucceeds(get(ref(db('me'), 'pstats/pme')));
  await assertFails(get(ref(db('stranger'), 'pstats/pme')), 'a stranger reads someone\'s stats');
  for (const n of ['pcount', 'progress/founder', 'dly/test', 'streak/outage']) await assertFails(get(ref(db('me'), n)), `a client reads ${n} by socket (/api answers)`);
});

// FRIENDS A: pfr/{pid} (friends, requests in + out, blocks, recently played with, waiting invites) — the SERVER writes it (/api); its owner
// may read it, another player never (not even a friend); the invite notifications' subscriptions (ppriv/{pid}/ps) server-only
test('FRIENDS A: pfr/{pid} — the server only (THE CITY POLISH PASS: not even its owner by socket); nobody writes it (not even their own)', async () => {
  await seed({ uids: { me: 'pme', pal: 'ppal' }, pfr: { pme: { f: { ppal: 1 }, in: { pxx: 1 }, b: { pzz: 1 }, rp: { ppal: 1 }, inv: { ppal: { r: 'ABCD', ca: 1, at: 1, until: 2 } } }, ppal: { f: { pme: 1 } } },
    ppriv: { pme: { ps: { k: { endpoint: 'https://fcm.googleapis.com/x' } } } } });
  await assertFails(get(ref(db('me'), 'pfr/pme')), 'THE CITY POLISH PASS — S8: the SERVER only now (its keys are pids — the list comes from /api, which names a stranger by the board id)');
  await assertFails(get(ref(db('pal'), 'pfr/pme')), 'a friend reads my list');
  await assertFails(get(ref(db('stranger'), 'pfr/pme')), 'a stranger reads my list');
  await assertFails(get(ref(db(null), 'pfr/pme')), 'signed out');
  await assertFails(get(ref(db('me'), 'pfr')), 'the whole node');
  await assertFails(get(ref(db('me'), 'ppriv/pme/ps')), 'the subscriptions are server-only');
  for (const [who, path, v] of [['me', 'pfr/pme/f/pnew', 1], ['me', 'pfr/ppal/f/pme', null], ['pal', 'pfr/pme/in/ppal', 1], ['me', 'pfr/pme/b/pzz', null], ['me', 'pfr/pme/inv/ppal', null],
    ['stranger', 'pfr/pme', null], ['me', 'ppriv/pme/ps/k2', { endpoint: 'x' }]]) {
    await assertFails(set(ref(db(who), path), v), `${who} writes ${path}`);
  }
});

// FRIENDS B: PASSKEYS — pkc/{pid} (the public keys + counters), pkx/{h} (credential → profile), pkch/{uid} (the one-time challenges) and
// ppriv/{pid}/wh (the WebAuthn user handle) — the SERVER only: no rule names them, the root's deny keeps every phone out (even the owner's,
// even their own device's challenge) — a phone that could write pkx could point a passkey at any card
test('FRIENDS B: PASSKEYS — pkc / pkx / pkch / ppriv wh: read + written by nobody (not even their owner)', async () => {
  await seed({ uids: { me: 'pme' }, pkc: { pme: { h1: { id: 'abc', pk: 'xyz', c: 0, rp: 'localhost', n: 'iPhone', at: 1 } } }, pkx: { h1: 'pme' },
    pkch: { me: { a: { c: 'ch', rp: 'localhost', o: 'http://localhost:5173', x: 9e12 } } }, ppriv: { pme: { wh: 'handle' } } });
  for (const who of ['me', 'stranger', null]) {
    for (const p of ['pkc', 'pkc/pme', 'pkc/pme/h1', 'pkx', 'pkx/h1', 'pkch', 'pkch/me', 'pkch/me/a', 'ppriv/pme/wh']) {
      await assertFails(get(ref(db(who), p)), `${who || 'signed out'} reads ${p}`);
    }
    for (const [p, v] of [['pkc/pme/h2', { id: 'mine', pk: 'k', c: 0 }], ['pkc/pme/h1/c', 0], ['pkx/h9', 'pme'], ['pkx/h1', 'pstranger'], ['pkch/me/a', { c: 'mine', x: 9e12 }], ['ppriv/pme/wh', 'x']]) {
      await assertFails(set(ref(db(who), p), v), `${who || 'signed out'} writes ${p}`);
    }
  }
});

// PROGRESSION B: CITY SIGHTINGS (the counts, the appearances counted, the radio's once-a-day, the pairs), BIRTHDAYS (private), FAVORS, the
// radio's fired-moment record + a room's radio — the SERVER's only: a phone can't claim its own sighting, birthday or favor by socket
test('PROGRESSION B: sightings (pa.sg · sgt · it card-sg-*), ppriv sgk / sgr / bd / bdr, fv, radio/fired, rooms/{CODE}/radio — written by nobody', async () => {
  await seed({ uids: { me: 'pme' }, pstats: { pme: { xp: 10, pa: { sg: { ufo: 1 }, sgt: 1 }, it: { 'card-sg-ufo': 1 }, fv: 1 } }, ppriv: { pme: { bd: { m: 11, d: 3, at: 1 } } },
    rooms: { WISH: { meta: { hostId: 'me', status: 'lobby', createdAt: 1 }, players: { me: { name: 'ME', color: 'cyan', avatar: 'bolt', joinedAt: 1 } } } } });
  for (const [path, v] of [['pstats/pme/pa/sg/tr3b', 1], ['pstats/pme/pa/sgt', 99], ['pstats/pme/it/card-sg-btc', 1], ['pstats/pme/it/emb-sg-btc', 1], ['pstats/pme/fv', 5],
    ['ppriv/pme/sgk/ufo:x', 1], ['ppriv/pme/sgr/radio:2026-11-03', 1], ['ppriv/pme/bd', { m: 1, d: 1, at: 0 }], ['ppriv/pme/bdr/2026-11-03_WISH', 1],
    ['radio/fired/-Nxxxx', { jack: 'ufo', at: 1, role: 'owner', sight: true }], ['rooms/WISH/radio/-Nyyyy', { jack: 'skywrite', text: 'HI', at: 1, until: 2 }]]) {
    await assertFails(set(ref(db('me'), path), v), `the player writes ${path}`);
    await assertFails(set(ref(db('stranger'), path), v), `a stranger writes ${path}`);
  }
  for (const n of ['ppriv/pme', 'ppriv/pme/bd', 'radio/fired']) await assertFails(get(ref(db('me'), n)), `a client reads ${n} by socket (/api answers)`);
});

test('creating a room: only as yourself, never over an existing room', async () => {
  const meta = uid => ({ hostId: uid, status: 'lobby', createdAt: serverTimestamp(), activeAt: serverTimestamp() });
  await ticket('a', 'WXYZ'); await ticket('b', 'WXYZ');
  await assertFails(set(ref(db('a'), `rooms/WXYZ/meta`), meta('b')));
  await assertSucceeds(set(ref(db('a'), `rooms/WXYZ/meta`), meta('a')));
  await assertFails(set(ref(db('b'), `rooms/WXYZ/meta`), meta('b')), 'cannot hijack an existing room');
  await ticket('a', 'WX10');
  await assertFails(set(ref(db('a'), `rooms/WX10/meta`), meta('a')), 'invalid code chars');
  await ticket('a', 'MINT');
  await assertSucceeds(set(ref(db('a'), `rooms/MINT/meta`), meta('a')), 'hush words use every letter (I, O too)');
  await ticket('a', 'mint');
  await assertFails(set(ref(db('a'), `rooms/mint/meta`), meta('a')), 'upper case only');
});

test('HUSH WORDS: two hosts claiming the same word at once — exactly one gets it', async () => {
  const meta = uid => ({ hostId: uid, status: 'lobby', createdAt: serverTimestamp(), activeAt: serverTimestamp(), hostBeat: serverTimestamp() });
  // the same create-only write as js/room.js#claimMeta (THE LOCKDOWN PASS — A2: a stranger can't read a room, so the claim is no transaction)
  const claim = uid => set(ref(db(uid), 'rooms/JAZZ/meta'), meta(uid)).then(() => true, () => false);
  for (const u of ['a', 'b', 'c', 'd', 'e']) await ticket(u, 'JAZZ');   // (B6: two servers can hand one free word to two phones — the create-only write decides)
  const wins = await Promise.all(['a', 'b', 'c', 'd'].map(claim));
  assert.equal(wins.filter(Boolean).length, 1, `one winner (${wins})`);
  assert.equal(await claim('e'), false, 'a later claim on an open room fails');
});

// THE HARDENING PASS — B6 THE HOST TICKET (THE SERVER REVIEW's abuse/b1-rooms: "ALLOWED one uid opens 300 rooms in ONE write")
test('THE HARDENING PASS — B6: a NEW room\'s meta only for the code of this uid\'s server ticket (hosting/{uid}, 10 minutes fresh); 300 in one write refused; the ticket is the server\'s', async () => {
  const meta = uid => ({ hostId: uid, status: 'lobby', createdAt: serverTimestamp(), activeAt: serverTimestamp(), hostBeat: serverTimestamp() });
  await assertFails(set(ref(db('t1'), 'rooms/TKTA/meta'), meta('t1')), 'no ticket: no room');
  await ticket('t1', 'TKTB');
  await assertFails(set(ref(db('t1'), 'rooms/TKTA/meta'), meta('t1')), 'a ticket for ANOTHER code');
  await ticket('t1', 'TKTA', Date.now() - 11 * 60_000);
  await assertFails(set(ref(db('t1'), 'rooms/TKTA/meta'), meta('t1')), 'a ticket 11 minutes old');
  await ticket('t1', 'TKTA');
  const many = Object.fromEntries(['TKTA', 'TKTC', 'TKTD', 'TKTE'].map(c => [`rooms/${c}/meta`, meta('t1')]));
  await assertFails(update(ref(db('t1')), many), 'several rooms in ONE write (the review: 300)');
  await assertSucceeds(set(ref(db('t1'), 'rooms/TKTA/meta'), meta('t1')), 'the ticket\'s own code');
  await assertFails(set(ref(db('t1'), 'hosting/t1'), { c: 'TKTF', at: now() }), 'a phone never writes its own ticket');
  await assertFails(set(ref(db('t2'), 'hosting/t2'), { c: 'TKTF', at: now() }));
  await assertSucceeds(get(ref(db('t1'), 'hosting/t1')), 'its own ticket reads');
  await assertFails(get(ref(db('t2'), 'hosting/t1')), 'never another uid\'s');
  // a host's claim of an EXISTING room is not a create — unchanged (the seat rules decide: THE LOCKDOWN PASS)
});

test('LOBBY 2.0 A — THE LINE: a player writes their own side of the door (L / R) once in, nothing else; never someone else’s', async () => {
  await seed(lobbyRoom());
  await assertSucceeds(set(ref(db('p2'), `${R}/players/p2/ln`), 'R'), 'their own line');
  await assertSucceeds(set(ref(db('host'), `${R}/players/host/ln`), 'L'));
  await assertFails(set(ref(db('p2'), `${R}/players/p2/ln`), 'X'), 'only L or R');
  await assertFails(set(ref(db('p2'), `${R}/players/p2/ln`), 1), 'a string');
  await assertFails(set(ref(db('p2'), `${R}/players/host/ln`), 'R'), 'never another player’s');
  await assertSucceeds(set(ref(db('p2'), `${R}/players/p2`), { ...player('TWO'), joinedAt: 2, ln: 'L' }), 'in the node itself too');
});

test('DFIX2 — THE MID-DAILY FLAG: a player writes only their OWN rooms/{CODE}/players/{uid}/dy, a boolean, nothing else (the host\'s line reads it live — no poll)', async () => {
  await seed(lobbyRoom());
  await assertSucceeds(set(ref(db('p2'), `${R}/players/p2/dy`), true), 'their own flag: a run held / open');
  await assertSucceeds(set(ref(db('p2'), `${R}/players/p2/dy`), null), 'cleared (resume / finish / the day turned)');
  await assertSucceeds(set(ref(db('p2'), `${R}/players/p2/dy`), false));
  await assertFails(set(ref(db('p2'), `${R}/players/p2/dy`), 1), 'a boolean, never a number');
  await assertFails(set(ref(db('p2'), `${R}/players/p2/dy`), 'coastclear'), 'never WHICH daily');
  await assertFails(set(ref(db('p2'), `${R}/players/host/dy`), true), 'never another player’s');
  await assertFails(set(ref(db('host'), `${R}/players/p2/dy`), true), 'not even the host’s hand');
  await assertFails(set(ref(db('p2'), `${R}/players/p2/dyx`), true), 'no other field');
});

test('LOBBY 2.0 B — THE GAME START + AFTER THE MATCH: meta/go + meta/back stamped by the host at the server\'s now; nobody else', async () => {
  await seed(lobbyRoom());
  await assertSucceeds(update(ref(db('host'), R), { 'meta/go': { at: serverTimestamp(), m: 'm1', g: 'overclock' }, 'meta/back': null, rv: null }), 'the start\'s stamp first (+ the walk-out + the votes cleared)');
  await assertFails(update(ref(db('host'), `${R}/meta`), { go: { at: 12345, m: 'm1', g: 'overclock' } }), 'only the server\'s now');
  await assertFails(update(ref(db('p2'), `${R}/meta`), { go: { at: serverTimestamp(), m: 'm1', g: 'overclock' } }), 'a guest never');
  await assertSucceeds(update(ref(db('host'), R), { 'meta/go': null, 'meta/back': { at: serverTimestamp(), m: 'm1', g: 'overclock', rm: true }, rv: null }), 'the match\'s end');
  await assertSucceeds(update(ref(db('host'), R), { 'meta/back/rm': false, rv: null }), 'the host picks another game: the ring back to PLAY');
  await assertFails(update(ref(db('host'), `${R}/meta/back`), { at: serverTimestamp(), m: 'm1', g: 'overclock', rm: true, x: 1 }), 'nothing else in it');
  await assertFails(update(ref(db('p2'), `${R}/meta/back`), { rm: false }), 'a guest never');
});

test('LOBBY 2.0 B — THE REMATCH VOTE: your own vote for the match just played, only while its REMATCH ring is up; the host clears them all', async () => {
  const r = lobbyRoom();
  r.rooms[CODE].meta.back = { at: now(), m: 'm1', g: 'overclock', rm: true };
  r.rooms[CODE].players.p3 = { name: 'THREE', color: 'yellow', avatar: 'star', joinedAt: 3 };
  await seed(r);
  await assertSucceeds(set(ref(db('p2'), `${R}/rv/p2`), 'm1'), 'a vote: the match just played');
  await assertSucceeds(remove(ref(db('p2'), `${R}/rv/p2`)), 'taken back');
  await assertFails(set(ref(db('p2'), `${R}/rv/p2`), 'm9'), 'never for another match');
  await assertFails(set(ref(db('p2'), `${R}/rv/p3`), 'm1'), 'never someone else\'s vote');
  await assertFails(set(ref(db('outsider'), `${R}/rv/outsider`), 'm1'), 'only a player in the room');
  await assertSucceeds(set(ref(db('p3'), `${R}/rv/p3`), 'm1'));
  await assertFails(set(ref(db('p2'), `${R}/rv`), null), 'a guest can\'t clear the others');
  await assertSucceeds(set(ref(db('host'), `${R}/rv`), null), 'the host clears every vote');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/meta/back/rm`), false));
  await assertFails(set(ref(db('p2'), `${R}/rv/p2`), 'm1'), 'no vote once the host picked another game');
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/meta`), { 'back/rm': true, status: 'playing' }));
  await assertFails(set(ref(db('p2'), `${R}/rv/p2`), 'm1'), 'no vote while a game runs');
});

test('CITY PART 2 — GAME VOTES: your own vote { g, at: now } for the next game, only in the lobby; the host clears them all; a take-back any time', async () => {
  const r = lobbyRoom();
  r.rooms[CODE].players.p3 = { name: 'THREE', color: 'yellow', avatar: 'star', joinedAt: 3 };
  await seed(r);
  const V = g => ({ g, at: serverTimestamp() });
  await assertSucceeds(set(ref(db('p2'), `${R}/gv/p2`), V('prism')), 'a guest votes in the lobby');
  await assertSucceeds(set(ref(db('p2'), `${R}/gv/p2`), V('jaywalk')), 'moves it');
  await assertSucceeds(remove(ref(db('p2'), `${R}/gv/p2`)), 'takes it back');
  await assertFails(set(ref(db('p2'), `${R}/gv/p3`), V('prism')), 'never someone else’s vote');
  await assertFails(set(ref(db('outsider'), `${R}/gv/outsider`), V('prism')), 'only a player in the room');
  await assertFails(set(ref(db('p2'), `${R}/gv/p2`), { g: 'prism', at: 5 }), 'the time is the server’s');
  await assertFails(set(ref(db('p2'), `${R}/gv/p2`), { g: 'NOT A GAME!', at: serverTimestamp() }), 'a game id only');
  await assertFails(set(ref(db('p2'), `${R}/gv/p2`), { g: 'prism', at: serverTimestamp(), x: 1 }), 'nothing else in it');
  await assertFails(set(ref(db('p2'), `${R}/gv/p2`), 'prism'), 'the shape { g, at }');
  await assertSucceeds(set(ref(db('p3'), `${R}/gv/p3`), V('prism')));
  await assertFails(set(ref(db('p2'), `${R}/gv`), null), 'a guest can’t clear the others');
  await assertSucceeds(update(ref(db('host'), R), { gv: null }), 'the host clears every vote (the start)');
  await assertSucceeds(set(ref(db('p3'), `${R}/gv/p3`), V('prism')));
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/meta/status`), 'playing'));
  await assertFails(set(ref(db('p2'), `${R}/gv/p2`), V('prism')), 'no vote while a game runs');
  await assertSucceeds(remove(ref(db('p3'), `${R}/gv/p3`)), 'a take-back is never refused');
});

test('CITY F — THE PODIUM VOTE (END-SCREEN STANDARD A): a guest votes REMATCH on the podium — your own, for the match on it, only once it is FINAL', async () => {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  r.rooms[CODE].game = { id: 'overclock', matchId: 'm2', phase: 'play', participants: { host: true, p2: true } };
  await seed(r);
  await assertFails(set(ref(db('p2'), `${R}/rv/p2`), 'm2'), 'never while the match is still being played');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'final'));
  await assertSucceeds(set(ref(db('p2'), `${R}/rv/p2`), 'm2'), 'on the podium: a vote for the match on it');
  await assertSucceeds(remove(ref(db('p2'), `${R}/rv/p2`)), 'taken back');
  await assertFails(set(ref(db('p2'), `${R}/rv/p2`), 'm1'), 'never for another match');
  await assertFails(set(ref(db('p2'), `${R}/rv/host`), 'm2'), 'never someone else\'s vote');
  await assertFails(set(ref(db('outsider'), `${R}/rv/outsider`), 'm2'), 'only a player in the room');
  await assertSucceeds(set(ref(db('p2'), `${R}/rv/p2`), 'm2'));
  // (the walk back keeps it: meta/back/m = the same match → still a valid vote in the room's ring)
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), R), { game: null, 'meta/status': 'lobby', 'meta/back': { at: now(), m: 'm2', g: 'overclock', rm: true } }));
  await assertSucceeds(set(ref(db('p2'), `${R}/rv/p2`), 'm2'), 'the same vote in the room, after the walk back');
});

test('LOCK THE DOOR: host only; new players are refused, players already in rejoin; kicked stay kicked', async () => {
  await seed(lobbyRoom({ kicked: { k1: true }, grant: { p3: 1, k1: 1 } }));   // (THE LOCKDOWN PASS: both came in through the server's join)
  await assertFails(update(ref(db('p2'), `${R}/meta`), { locked: true }), 'only the host locks');
  await assertFails(update(ref(db('host'), `${R}/meta`), { locked: 'yes' }), 'a boolean');
  await assertSucceeds(update(ref(db('host'), `${R}/meta`), { locked: true }));
  await assertFails(set(ref(db('p3'), `${R}/players/p3`), player('NEW')), 'a new player cannot join a locked room');
  await assertSucceeds(set(ref(db('p2'), `${R}/players/p2`), { ...player('TWO'), joinedAt: 2 }), 'a player already in rewrites their node (refresh / rejoin — joinedAt kept)');
  await assertSucceeds(update(ref(db('p2'), `${R}/players/p2`), { name: 'TWO B' }), '…and edits it');
  await assertSucceeds(set(ref(db('p2'), `${R}/presence/p2`), { online: true, lastSeen: serverTimestamp() }), '…and comes back online');
  await assertFails(set(ref(db('k1'), `${R}/players/k1`), player('KICKED')), 'kicked stays kicked (locked)');
  await assertSucceeds(update(ref(db('host'), `${R}/meta`), { locked: null }));
  await assertSucceeds(set(ref(db('p3'), `${R}/players/p3`), player('NEW')), 'unlocked: the new player gets in');
  await assertFails(set(ref(db('p4'), `${R}/players/p4`), player('NOGRANT')), 'THE LOCKDOWN PASS — A2: never without the server\'s grant (the word checked)');
  await assertFails(set(ref(db('k1'), `${R}/players/k1`), player('KICKED')), 'kicked stays kicked (unlocked)');
  // leaving a locked room still works
  await assertSucceeds(update(ref(db('host'), `${R}/meta`), { locked: true }));
  await assertSucceeds(update(ref(db('p3'), R), { 'players/p3': null, 'presence/p3': null }), 'leaving a locked room');
});

test('HUSH WORDS: hush/{WORD} only with the room it closes; anyone may sweep entries older than 24 h', async () => {
  await seed(lobbyRoom());
  const closed = { closedAt: serverTimestamp() };
  await assertSucceeds(get(ref(db('anyone'), 'hush')), 'any signed-in phone reads the cooldowns');
  await assertFails(get(ref(db(null), 'hush')));
  await assertFails(set(ref(db('host'), `hush/${CODE}`), closed), 'not while the room is open');
  await assertFails(set(ref(db('evil'), 'hush/MINT'), closed), 'not for a word with no room (cannot cool down words at will)');
  await assertFails(update(ref(db('p2')), { [R]: null, [`hush/${CODE}`]: closed }), 'a player cannot close the host\'s room');
  await assertFails(update(ref(db('host')), { [R]: null, [`hush/${CODE}`]: { closedAt: 5 } }), 'closedAt must be server time');
  await assertFails(update(ref(db('host')), { [R]: null, [`hush/${CODE}`]: { ...closed, x: 1 } }), 'no extra fields');
  await assertSucceeds(update(ref(db('host')), { [R]: null, [`hush/${CODE}`]: closed }), 'the host closes the room and the word rests');
  await assertFails(set(ref(db('host'), `hush/${CODE}`), closed), 'no rewriting it once the room is gone');
  await assertFails(remove(ref(db('anyone'), `hush/${CODE}`)), 'a fresh entry cannot be deleted');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), 'hush/OLDY'), { closedAt: now() - 25 * 3600_000 }));
  await assertSucceeds(update(ref(db('anyone')), { 'hush/OLDY': null }), 'an entry older than 24 h can be swept');
  // an idle room (anyone may close it) records its word too
  const idle = lobbyRoom(); idle.rooms[CODE].meta.activeAt = now() - 2 * 3600_000; await seed(idle);
  await assertFails(update(ref(db('stranger')), { [R]: null, [`hush/${CODE}`]: closed }), 'THE FIX PASS S2: a stranger never closes an idle room');
  await assertSucceeds(update(ref(db('p2')), { [R]: null, [`hush/${CODE}`]: closed }), 'a SEATED player closing an idle room records its word');
});

test('players write only their own node; host can remove others', async () => {
  await seed(lobbyRoom({ grant: { p3: 1 } }));
  await assertFails(set(ref(db('p4'), `${R}/players/p4`), player('FOUR')), 'THE LOCKDOWN PASS — A2: a new seat needs the server\'s grant');
  await assertSucceeds(set(ref(db('p3'), `${R}/players/p3`), player('THREE')));
  await assertFails(set(ref(db('p3'), `${R}/players/p2`), player('EVIL')));
  await assertFails(set(ref(db('p3'), `${R}/players/p3`), { ...player('X'), score: 999 }), 'no extra fields');
  await assertFails(set(ref(db('p3'), `${R}/players/p3`), player('A_NAME_THAT_IS_WAY_TOO_LONG')));
  await assertFails(remove(ref(db('p3'), `${R}/players/p2`)));
  await assertSucceeds(remove(ref(db('host'), `${R}/players/p2`)));
  await assertFails(set(ref(db('p9'), `rooms/QQQQ/players/p9`), player('NOROOM')), 'room must exist');
});

test('kick: host only; kicked players cannot rejoin', async () => {
  await seed(lobbyRoom());
  await assertFails(update(ref(db('p2'), R), { 'kicked/host': true }));
  await assertSucceeds(update(ref(db('host'), R), { 'kicked/p2': true, 'players/p2': null, 'presence/p2': null }));
  await assertFails(set(ref(db('p2'), `${R}/players/p2`), player('BACK')));
});

test('presence: own node only (host may clear)', async () => {
  await seed(lobbyRoom());
  await assertSucceeds(set(ref(db('p2'), `${R}/presence/p2`), { online: false, lastSeen: serverTimestamp() }));
  await assertFails(set(ref(db('p2'), `${R}/presence/host`), { online: false, lastSeen: 0 }));
});

// APP FIXES (Grok 5.1): ONE CHILD PER CONNECTION — c/{connId}, removed by its own socket's onDisconnect
test('presence: one child per connection — your own only; the old shape still accepted; no player row or kicked = no presence', async () => {
  await seed(lobbyRoom());
  await assertSucceeds(update(ref(db('p2'), `${R}/presence/p2`), { online: true, lastSeen: serverTimestamp(), 'c/k1abc': serverTimestamp() }));
  await assertSucceeds(update(ref(db('p2'), `${R}/presence/p2`), { 'c/k2def': serverTimestamp() }), 'a second tab / the refreshed page');
  await assertSucceeds(remove(ref(db('p2'), `${R}/presence/p2/c/k1abc`)), 'the old socket removes only its own child');
  assert.ok((await get(ref(db('p2'), `${R}/presence/p2/c/k2def`))).exists(), 'the new connection stays');
  await assertFails(update(ref(db('p2'), `${R}/presence/host`), { 'c/evil': serverTimestamp() }), 'never another player\'s');
  await assertFails(remove(ref(db('p2'), `${R}/presence/host/c/x`)), 'never remove another player\'s connection');
  await assertFails(update(ref(db('p2'), `${R}/presence/p2`), { 'c/k3': 'yes' }), 'a timestamp, not a string');
  await assertSucceeds(update(ref(db('p2'), `${R}/presence/p2`), { v: 2 }), 'the shape marker');
  await assertFails(update(ref(db('p2'), `${R}/presence/p2`), { v: 3 }), 'only v 2');
  await assertSucceeds(set(ref(db('p2'), `${R}/presence/p2`), { online: true, lastSeen: serverTimestamp() }), 'the old shape (older clients) still writes');
  await assertFails(set(ref(db('outsider'), `${R}/presence/outsider`), { online: true, lastSeen: serverTimestamp() }), 'no player row, no presence');
  await assertSucceeds(update(ref(db('host'), R), { 'kicked/p2': true, 'players/p2': null, 'presence/p2': null }));
  await assertFails(set(ref(db('p2'), `${R}/presence/p2`), { online: false, lastSeen: serverTimestamp() }), 'a kicked phone\'s late onDisconnect can\'t write it back');
});

test('joinedAt: written once at the server clock — a player can\'t rewrite it to sort first (host claims go in join order)', async () => {
  await seed(lobbyRoom({ grant: { p3: 1 } }));
  await assertFails(set(ref(db('p2'), `${R}/players/p2`), { name: 'TWO', color: 'magenta', avatar: 'eye', joinedAt: 0 }), 'rewrite to 0 refused');
  await assertSucceeds(set(ref(db('p2'), `${R}/players/p2`), { name: 'TWO!', color: 'magenta', avatar: 'eye', joinedAt: 2 }), 'a profile edit keeps it');
  await assertFails(set(ref(db('p3'), `${R}/players/p3`), { name: 'THREE', color: 'green', avatar: 'hex', joinedAt: 1 }), 'a new seat can\'t pick an old time');
  await assertSucceeds(set(ref(db('p3'), `${R}/players/p3`), player('THREE')), 'a new seat at server time');
});

test('a kick stops game writes: a kicked participant can\'t write their board', async () => {
  await seed(playingRoom('play'));
  const board = { g: ['abc='], p: ['01200'], solved: false, done: false, at: serverTimestamp() };
  await assertSucceeds(update(ref(db('host'), R), { 'kicked/p2': true, 'players/p2': null, 'presence/p2': null }));
  await assertFails(set(ref(db('p2'), `${R}/boards/m1/1/p2`), board), 'kicked (still in participants) — refused');
});

test('game state and meta: host only', async () => {
  await seed(playingRoom());
  await assertFails(update(ref(db('p2'), `${R}/game`), { phase: 'final' }));
  await assertSucceeds(update(ref(db('host'), `${R}/game`), { phase: 'reveal' }));
  await assertFails(update(ref(db('p2'), `${R}/meta`), { status: 'lobby' }));
  await assertSucceeds(update(ref(db('host'), R), { game: null, boards: null, 'meta/status': 'lobby', 'meta/activeAt': serverTimestamp() }));
  await assertFails(update(ref(db('host'), `${R}/meta`), { status: 'banana' }));
});

test('lobby mood music queue (meta/lm): the host writes it, nobody else', async () => {
  await seed(lobbyRoom());
  const lm = { m: 'lm123', t0: 1000, songs: ['late1'], sd: [180000], bag: { mood: 'late', left: ['late2'] } };
  await assertSucceeds(update(ref(db('host'), `${R}/meta/lm`), lm));
  await assertFails(update(ref(db('p2'), `${R}/meta/lm`), { songs: ['menu'] }));
  await assertFails(set(ref(db('host'), `${R}/meta/lm`), { m: 'x' }), 'must be a whole queue');
});

test('boards: own board, current round, play phase, participants only', async () => {
  await seed(playingRoom('play'));
  const board = { g: ['abc='], p: ['01200'], solved: false, done: false, at: serverTimestamp() };
  await assertSucceeds(set(ref(db('p2'), `${R}/boards/m1/1/p2`), board));
  await assertFails(set(ref(db('p2'), `${R}/boards/m1/1/host`), board), 'not someone else');
  await assertFails(set(ref(db('p2'), `${R}/boards/m1/0/p2`), board), 'not an old round');
  await assertFails(set(ref(db('p2'), `${R}/boards/zz/1/p2`), board), 'not another match');
  await assertFails(set(ref(db('p2'), `${R}/boards/m1/1/p2`), { ...board, p: ['xyz'] }), 'pattern format');
  await assertFails(set(ref(db('p2'), `${R}/boards/m1/1/p2`), { ...board, solved: true, solvedAt: 12345 }), 'solve time must be server time');
  await assertSucceeds(set(ref(db('p2'), `${R}/boards/m1/1/p2`), { ...board, p: ['22222'], solved: true, done: true, solvedAt: serverTimestamp() }));
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/players/late`), { name: 'LATE', color: 'red', avatar: 'moon', joinedAt: 3 }));
  await assertFails(set(ref(db('late'), `${R}/boards/m1/1/late`), board), 'spectators cannot play');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'reveal'));
  await assertFails(set(ref(db('p2'), `${R}/boards/m1/1/p2`), board), 'round closed');
});

test('host migration: denied while host is alive', async () => {
  await seed(lobbyRoom());
  // same transaction shape as js/host.js claimHost (cold cache => cur is null on first run)
  await assertFails(runTransaction(ref(db('p2'), `${R}/meta/hostId`), cur => (cur === 'host' || cur == null ? 'p2' : undefined)));
  await assertFails(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'));
});

test('host migration: allowed when host offline > 10s (the client\'s HOST_TIMEOUT_MS); refused at 9 s', async () => {
  const early = lobbyRoom();
  early.rooms[CODE].presence.host = { online: false, lastSeen: now() - 9000 };
  await seed(early);
  await assertFails(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'), '9 s is under the client\'s 10 s');
  await env.clearDatabase();
  const room = lobbyRoom();
  room.rooms[CODE].presence.host = { online: false, lastSeen: now() - 11000 };
  await seed(room);
  await assertFails(set(ref(db('p2'), `${R}/meta/hostId`), 'someone-else'), 'must claim for yourself');
  await assertFails(set(ref(db('outsider'), `${R}/meta/hostId`), 'outsider'), 'must be a player');
  await assertSucceeds(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'));
});

test('host migration: not allowed when host only just dropped', async () => {
  const room = lobbyRoom();
  room.rooms[CODE].presence.host = { online: false, lastSeen: now() - 1000 };
  await seed(room);
  await assertFails(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'));
});

test('host migration: allowed when host left the room', async () => {
  const room = lobbyRoom();
  delete room.rooms[CODE].players.host;
  await seed(room);
  await assertSucceeds(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'));
});

test('host migration: frozen host (stale heartbeat) during a game', async () => {
  const fresh = playingRoom();
  fresh.rooms[CODE].meta.hostBeat = now() - 9000;
  await seed(fresh);
  await assertFails(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'), 'a 9-s-old beat is not stale yet');
  await env.clearDatabase();
  const room = playingRoom();
  room.rooms[CODE].meta.hostBeat = now() - 11000;
  await seed(room);
  await assertSucceeds(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'));
  // heartbeat ignored in lobby
  const lobby = lobbyRoom();
  lobby.rooms[CODE].meta.hostBeat = now() - 60000;
  await env.clearDatabase();
  await seed(lobby);
  await assertFails(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'));
});

// APP FIXES (Grok 4.4): a refresh left the host's presence "offline" (a late onDisconnect) — a fresh beat must block the claim
test('host migration: a FRESH heartbeat blocks a claim during a game, whatever presence says', async () => {
  const room = playingRoom();
  room.rooms[CODE].meta.hostBeat = now() - 1000;
  room.rooms[CODE].presence.host = { online: false, lastSeen: now() - 60000 };
  await seed(room);
  await assertFails(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'));
});

test('host migration: the host\'s live connection beats a stale online:false (one child per connection, lobby)', async () => {
  const room = lobbyRoom();
  room.rooms[CODE].presence.host = { online: false, lastSeen: now() - 60000, c: { k9: now() } };
  await seed(room);
  await assertFails(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'));
});

test('host migration: a v-2 host with no connection left is gone once its lastSeen is 10 s old', async () => {
  const room = lobbyRoom();
  room.rooms[CODE].presence.host = { online: true, lastSeen: now() - 11000, v: 2 };
  await seed(room);
  await assertSucceeds(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'));
});

test('host migration: the claimer must be online (old shape or a live connection)', async () => {
  const room = lobbyRoom();
  room.rooms[CODE].presence.host = { online: false, lastSeen: now() - 60000 };
  room.rooms[CODE].presence.p2 = { online: false, lastSeen: now() - 60000 };
  await seed(room);
  await assertFails(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'), 'an offline claimer is refused');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/presence/p2`), { online: false, lastSeen: now(), c: { k1: now() } }));
  await assertSucceeds(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'), 'a live connection is online');
});

// APP FIXES (Grok 4.1) — THE SEAL: in-round secrets out of rooms/ (readable by any signed-in user)
function sealRoom(phase = 'write') {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  r.rooms[CODE].game = { id: 'bluff', matchId: 'm1', round: 1, rk: '1', phase, participants: { host: true, p2: true } };
  return r;
}
test('THE SEAL (bluff): a lie lives in your envelope — nobody else reads it, the host only once the round is unsealed, no writes after', async () => {
  await seed(sealRoom('write'));
  const E = `seal/${CODE}/lies/m1/1`;
  await assertSucceeds(update(ref(db('p2'), '/'), { [`${E}/p2`]: { t: 'A MOOSE', at: serverTimestamp() }, [`${R}/lies/m1/1/p2`]: { done: true, at: serverTimestamp() } }), 'the envelope + the public flag in one write');
  await assertSucceeds(get(ref(db('p2'), `${E}/p2`)), 'the owner reads their own');
  await assertFails(get(ref(db('stranger'), `${E}/p2`)), 'a stranger can\'t');
  await assertFails(get(ref(db('host'), `${E}/p2`)), 'the host can\'t read a lie while players are still writing');
  await assertFails(get(ref(db('host'), E)), '…nor the round\'s envelopes');
  await assertFails(set(ref(db('host'), `${E}/p2`), { t: 'FORGED', at: serverTimestamp() }), 'nobody writes your envelope');
  await assertFails(set(ref(db('p2'), `${E}/p2`), { t: 'x'.repeat(41), at: serverTimestamp() }), 'length-limited');
  assert.equal((await get(ref(db('host'), `${R}/lies/m1/1/p2`))).val().t, undefined, 'the room shows only that p2 filed');   // (THE LOCKDOWN PASS: the room is its seats' to read — a stranger reads nothing)
  await assertSucceeds(set(ref(db('host'), `${R}/lies/m1/1/host`), { t: 'OLDER CLIENT', at: serverTimestamp() }), 'the old shape is still accepted this pass');
  // pencils down: the host unseals the round
  await assertSucceeds(update(ref(db('host'), `${R}/game`), { 'unseal/lies': '1' }));
  await assertSucceeds(get(ref(db('host'), E)), 'unsealed: the host reads the round\'s envelopes');
  await assertFails(get(ref(db('p2'), E)), '…a player still can\'t read the round');
  await assertFails(set(ref(db('p2'), `${E}/p2`), { t: 'TOO LATE', at: serverTimestamp() }), 'no writes after pencils down');
  await assertSucceeds(remove(ref(db('host'), `seal/${CODE}`)), 'the host wipes the envelopes between matches');
});

test('THE SEAL (bluff votes, signal answers, overclock answers): the same envelope rules', async () => {
  const vote = sealRoom('vote');
  await seed(vote);
  const V = `seal/${CODE}/votes/m1/1`;
  await assertSucceeds(update(ref(db('p2'), '/'), { [`${V}/p2`]: { k: 'abc', like: 'def', at: serverTimestamp() }, [`${R}/votes/m1/1/p2`]: { done: true, at: serverTimestamp() } }));
  await assertFails(get(ref(db('host'), `${V}/p2`)), 'the host can\'t see a vote while voting runs');
  await assertSucceeds(update(ref(db('host'), `${R}/game`), { 'unseal/votes': '1' }));
  await assertSucceeds(get(ref(db('host'), V)));
  await env.clearDatabase();
  await seed(signalRoom('question'));
  const A = `seal/${CODE}/answers/m2/4`;
  await assertSucceeds(update(ref(db('p2'), '/'), { [`${A}/p2`]: { c: 2, at: serverTimestamp() }, [`${R}/answers/m2/4/p2`]: { done: true, at: serverTimestamp() } }));
  await assertFails(set(ref(db('p2'), `${A}/p2`), { c: 3, at: serverTimestamp() }), 'one answer');
  await assertFails(get(ref(db('host'), `${A}/p2`)), 'the host can\'t peek before the question closes');
  await assertFails(set(ref(db('p2'), `${R}/answers/m2/4/host`), { done: true, at: serverTimestamp() }), 'never a flag for someone else');
  await assertSucceeds(update(ref(db('host'), `${R}/game`), { 'unseal/answers': '4' }));
  assert.equal((await assertSucceeds(get(ref(db('host'), A)))).val().p2.c, 2);
  await env.clearDatabase();
  const oc = lobbyRoom();
  oc.rooms[CODE].meta.status = 'playing';
  oc.rooms[CODE].game = { id: 'overclock', matchId: 'm3', ci: 2, ck: '2', phase: 'play', participants: { host: true, p2: true } };
  await seed(oc);
  const O = `seal/${CODE}/oc/m3/2`;
  await assertSucceeds(update(ref(db('p2'), '/'), { [`${O}/p2`]: { g: 1234, at: serverTimestamp() }, [`${R}/oc/m3/2/p2`]: { p: 1, ok: 1, n: 1, done: true, at: serverTimestamp(), doneAt: serverTimestamp() } }));
  await assertFails(get(ref(db('host'), `${O}/p2`)), 'the closest guess stays hidden while others still guess');
  await assertFails(set(ref(db('p2'), `${O}/p2`), { g: 'x', at: serverTimestamp() }), 'shape checked');
  await assertSucceeds(update(ref(db('host'), `${R}/game`), { 'unseal/oc': '2' }));
  await assertSucceeds(get(ref(db('host'), O)));
  await assertFails(set(ref(db('p2'), `${O}/p2`), { g: 999, at: serverTimestamp() }), 'pencils down');
});

test('LAST SIGNAL targets: never in the final, never once you are out; PULSE boards only while a song loads / plays / echoes', async () => {
  const s = signalRoom('question');
  await seed(s);
  await assertSucceeds(set(ref(db('p2'), `${R}/targets/m2/p2`), 'host'));
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/out/p2`), 3));
  await assertFails(set(ref(db('p2'), `${R}/targets/m2/p2`), 'host'), 'out: no more targeting');
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { out: null, phase: 'final' }));
  await assertFails(set(ref(db('p2'), `${R}/targets/m2/p2`), 'host'), 'final: no more targeting');
  await env.clearDatabase();
  const pr = lobbyRoom();
  pr.rooms[CODE].meta.status = 'playing';
  pr.rooms[CODE].game = { id: 'pulse', matchId: 'm4', si: 0, phase: 'song', participants: { host: true, p2: true } };
  await seed(pr);
  const board = { k: 0, ready: true, s: 100, c: 1, mc: 1, p: 1, g: 0, o: 0, m: 0, n: 1, e: 0, er: 0, at: serverTimestamp() };
  await assertSucceeds(set(ref(db('p2'), `${R}/pulse/m4/p2`), board));
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'standings'));
  await assertFails(set(ref(db('p2'), `${R}/pulse/m4/p2`), { ...board, s: 999999 }), 'no score after the song');
});

test('THE FIX PASS — S2: NO ROOM LIST for a phone (the sweep is the server’s); an idle room is closed only by a SEATED player', async () => {
  const old = now() - 61 * 60_000;
  await seed({
    rooms: {
      OLDD: { meta: { hostId: 'x', status: 'lobby', createdAt: old, activeAt: old }, players: { x: player('X'), seat: player('SEAT') } },
      NEWW: { meta: { hostId: 'x', status: 'lobby', createdAt: now(), activeAt: now() }, players: { x: player('X') } },
      ORPH: { presence: { ghost: { online: false, lastSeen: 1 } } },
    },
  });
  const me = db('cleaner');
  const cutoff = now() - 3600_000 - 30_000;
  // (the review's proof1: the old rule's own query, the far-future page, the next page — every one REFUSED now)
  await assertFails(get(query(ref(me, 'rooms'), orderByChild('meta/activeAt'), endAt(cutoff), limitToFirst(20))), 'the old sweep’s own query');
  await assertFails(get(query(ref(me, 'rooms'), orderByChild('meta/activeAt'), endAt(now() + 1e9), limitToFirst(2))), 'proof1: every live room, page 1');
  await assertFails(get(query(ref(me, 'rooms'), orderByChild('meta/activeAt'), startAt(now() - 1500), endAt(now() + 1e9), limitToFirst(25))), 'proof1: the next page');
  await assertFails(get(ref(me, 'rooms')), 'the whole node');
  // (THE LOCKDOWN PASS — A2: a room by its HUSH WORD is no longer readable by a stranger — the join asks the server for a grant first)
  await assertFails(get(ref(me, 'rooms/NEWW/meta')), 'A2: a room by its word, unseated + ungranted');
  await assertFails(get(ref(me, 'rooms/NEWW')), 'A2: … nor whole');
  await assertSucceeds(get(ref(db('x'), 'rooms/NEWW')), 'one room whole (the seated phone’s listener)');
  await assertFails(remove(ref(me, 'rooms/OLDD')), 'a stranger never deletes an idle room');
  await assertSucceeds(remove(ref(db('seat'), 'rooms/OLDD')), 'a SEATED player closes the idle room (host.js#closeIdleRoom)');
  await assertSucceeds(remove(ref(me, 'rooms/ORPH')), 'an orphan with no meta (as before)');
  await assertFails(remove(ref(me, 'rooms/NEWW')));
  await assertSucceeds(remove(ref(db('x'), 'rooms/NEWW')), 'host can close their room');
});

// ---------- Stage 2: LAST SIGNAL / OVERCLOCK paths ----------
function signalRoom(phase = 'question') {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  r.rooms[CODE].game = { id: 'signal', matchId: 'm2', q: 4, qk: '4', phase, participants: { host: true, p2: true }, out: {} };
  return r;
}

test('signal answers: own, once, current question, alive participants only', async () => {
  await seed(signalRoom());
  const ans = { c: 2, at: serverTimestamp() };
  await assertSucceeds(set(ref(db('p2'), `${R}/answers/m2/4/p2`), ans));
  await assertFails(set(ref(db('p2'), `${R}/answers/m2/4/p2`), { c: 1, at: serverTimestamp() }), 'no changing an answer');
  await assertFails(set(ref(db('p2'), `${R}/answers/m2/4/host`), ans), 'not for someone else');
  await assertFails(set(ref(db('host'), `${R}/answers/m2/3/host`), ans), 'not an old question');
  await assertFails(set(ref(db('host'), `${R}/answers/m2/4/host`), { c: 7, at: serverTimestamp() }), 'choice 0-3');
  await assertFails(set(ref(db('host'), `${R}/answers/m2/4/host`), { c: 1, at: 123 }), 'server time only');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/out/host`), 2));
  await assertFails(set(ref(db('host'), `${R}/answers/m2/4/host`), ans), 'eliminated players cannot answer');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'reveal'));
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/out/host`), null));
  await assertFails(set(ref(db('host'), `${R}/answers/m2/4/host`), ans), 'question closed');
});

test('signal targets: own node, must name another participant', async () => {
  await seed(signalRoom());
  await assertSucceeds(set(ref(db('p2'), `${R}/targets/m2/p2`), 'host'));
  await assertFails(set(ref(db('p2'), `${R}/targets/m2/p2`), 'p2'), 'not yourself');
  await assertFails(set(ref(db('p2'), `${R}/targets/m2/p2`), 'stranger'), 'must be a participant');
  await assertFails(set(ref(db('p2'), `${R}/targets/m2/host`), 'p2'), 'not someone else\'s target');
  await assertSucceeds(update(ref(db('host'), R), { answers: null, targets: null }), 'host clears');
});

test('overclock progress: own board during play, consistent counts, locked once done', async () => {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  r.rooms[CODE].game = { id: 'overclock', matchId: 'm3', ci: 2, ck: '2', phase: 'play', participants: { host: true, p2: true } };
  await seed(r);
  const prog = (p, ok, done) => ({ p, ok, n: 4, done, at: serverTimestamp(), ...(done ? { doneAt: serverTimestamp() } : {}) });
  await assertSucceeds(set(ref(db('p2'), `${R}/oc/m3/2/p2`), prog(1, 1, false)));
  await assertFails(set(ref(db('p2'), `${R}/oc/m3/2/p2`), prog(2, 3, false)), 'ok cannot exceed p');
  await assertFails(set(ref(db('p2'), `${R}/oc/m3/1/p2`), prog(1, 1, false)), 'not an old challenge');
  await assertFails(set(ref(db('p2'), `${R}/oc/m3/2/host`), prog(1, 1, false)), 'not someone else');
  // the newer challenges' extra fields: Lexicon best word, Timeline order, Closest Call guess, Rewire turns
  await assertSucceeds(set(ref(db('p2'), `${R}/oc/m3/2/p2`), { ...prog(2, 2, false), w: 'compact' }));
  await assertSucceeds(set(ref(db('p2'), `${R}/oc/m3/2/p2`), { ...prog(2, 2, false), rw: '0123012301230123' }));
  await assertSucceeds(set(ref(db('p2'), `${R}/oc/m3/2/p2`), { ...prog(2, 2, false), g: 305.5 }));
  await assertFails(set(ref(db('p2'), `${R}/oc/m3/2/p2`), { ...prog(2, 2, false), w: 'COMPACT!' }), 'lowercase letters only');
  await assertFails(set(ref(db('p2'), `${R}/oc/m3/2/p2`), { ...prog(2, 2, false), w: 'abcdefghij' }), '9 letters max');
  await assertFails(set(ref(db('p2'), `${R}/oc/m3/2/p2`), { ...prog(2, 2, false), o: '0124' }), 'order uses 0–3');
  await assertFails(set(ref(db('p2'), `${R}/oc/m3/2/p2`), { ...prog(2, 2, false), g: -5 }), 'no negative guesses');
  await assertFails(set(ref(db('p2'), `${R}/oc/m3/2/p2`), { ...prog(2, 2, false), rw: '4' }), 'turns are 0–3');
  await assertSucceeds(set(ref(db('p2'), `${R}/oc/m3/2/p2`), { ...prog(4, 4, true), o: '2031' }));
  await assertFails(set(ref(db('p2'), `${R}/oc/m3/2/p2`), prog(4, 4, true)), 'finished boards are locked');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'standings'));
  await assertFails(set(ref(db('host'), `${R}/oc/m3/2/host`), prog(1, 1, false)), 'challenge closed');
  // (THE BEFORE-LAUNCH PASS — THE REPORT LOCK: never the whole node, never the room's own match; another match's tree with no fresh night record — the host's)
  await assertFails(update(ref(db('host'), R), { oc: null }), 'never the whole oc node');
  await assertFails(update(ref(db('host'), R), { 'oc/m3': null }), 'never the room’s own match');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/matchId`), 'm4'));
  await assertSucceeds(update(ref(db('host'), R), { 'oc/m3': null }), 'the match before, no night record: cleared');
});

test('overclock OC1: the combo marks during play + the READY tap after a challenge — your own, this challenge, its phase only', async () => {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  r.rooms[CODE].game = { id: 'overclock', matchId: 'm3', ci: 2, ck: '2', phase: 'play', participants: { host: true, p2: true } };
  await seed(r);
  const mk = s => ({ s, at: serverTimestamp() });
  await assertSucceeds(set(ref(db('p2'), `${R}/ocm/m3/2/p2`), mk('110h-')), 'marks: 1 0 h -');
  await assertSucceeds(set(ref(db('p2'), `${R}/ocm/m3/2/p2`), mk('1101')), 'rewritten as the challenge goes');
  await assertFails(set(ref(db('p2'), `${R}/ocm/m3/2/p2`), mk('12')), 'only 1 0 h -');
  await assertFails(set(ref(db('p2'), `${R}/ocm/m3/2/p2`), mk('1'.repeat(25))), '24 at most');
  await assertFails(set(ref(db('p2'), `${R}/ocm/m3/2/p2`), { s: '1', at: 5 }), 'the server\'s now');
  await assertFails(set(ref(db('p2'), `${R}/ocm/m3/2/p2`), { ...mk('1'), x: 1 }), 'nothing else');
  await assertFails(set(ref(db('p2'), `${R}/ocm/m3/2/host`), mk('1')), 'not someone else\'s');
  await assertFails(set(ref(db('p2'), `${R}/ocm/m3/1/p2`), mk('1')), 'not an old challenge');
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/2/p2`), { at: serverTimestamp() }), 'READY only after the challenge');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'standings'));
  await assertFails(set(ref(db('p2'), `${R}/ocm/m3/2/p2`), mk('1')), 'marks close with the challenge');
  await assertSucceeds(set(ref(db('p2'), `${R}/ocnext/m3/2/p2`), { at: serverTimestamp() }), 'READY');
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/2/host`), { at: serverTimestamp() }), 'not for someone else');
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/2/p2`), { at: serverTimestamp(), x: 1 }), 'nothing else');
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/1/p2`), { at: serverTimestamp() }), 'not an old screen');
  await assertFails(update(ref(db('p2'), R), { ocnext: null }), 'a guest never clears it');
  await assertFails(update(ref(db('host'), R), { ocm: null, ocnext: null }), 'THE REPORT LOCK: never the whole ocm node');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/matchId`), 'm4'));
  await assertSucceeds(update(ref(db('host'), R), { 'ocm/m3': null, ocnext: null }), 'the host clears both (ocm per match)');
});

test('OVERCLOCK (OC9 — THE FIRST-TIME RULES CARD): each phone\'s never-met list + its GOT IT: own, this match, a seat; GOT IT only on the rules card up now; the host\'s one wipe takes both', async () => {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  r.rooms[CODE].game = { id: 'overclock', matchId: 'm3', ci: 2, ck: '2', phase: 'ready', participants: { host: true, p2: true } };
  await seed(r);
  const L = u => ({ u, at: serverTimestamp() }), G = { at: serverTimestamp() };
  await assertSucceeds(set(ref(db('p2'), `${R}/ocnext/m3/new/p2`), L('trivia stroop higherlower')), 'the list');
  await assertSucceeds(set(ref(db('p2'), `${R}/ocnext/m3/new/p2`), L('stroop')), 'a refresh writes it again');
  for (const [u, why] of [['', 'empty'], ['Trivia', 'letters'], ['trivia  stroop', 'two spaces'], ['x'.repeat(40), 'a long word'], [Array(30).fill('trivia').join(' '), 'too many']]) await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/new/p2`), L(u)), why);
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/new/p2`), { u: 'trivia', at: 5 }), 'the server\'s now');
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/new/p2`), { ...L('trivia'), x: 1 }), 'nothing else');
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/new/host`), L('trivia')), 'not someone else\'s');
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m2/new/p2`), L('trivia')), 'not another match');
  await assertFails(set(ref(db('p3'), `${R}/ocnext/m3/new/p3`), L('trivia')), 'a seat in the match');
  await assertSucceeds(set(ref(db('p2'), `${R}/ocnext/m3/got/2/p2`), G), 'GOT IT');
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/got/2/host`), G), 'not for someone else');
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/got/3/p2`), G), 'not the next card');
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/got/2/p2`), { ...G, x: 1 }), 'nothing else');
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/2/p2`), G), 'READY (after the challenge) still closed on the rules card');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'play'));
  await assertFails(set(ref(db('p2'), `${R}/ocnext/m3/got/2/p2`), G), 'the card is gone');
  await assertFails(update(ref(db('p2'), R), { ocnext: null }), 'a guest never clears it');
  await assertSucceeds(update(ref(db('host'), R), { ocnext: null }), 'the host\'s one wipe');
});

// ---------- Stage 3: NEURAL BLUFF + game night ----------
function bluffRoom(phase) {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  r.rooms[CODE].game = { id: 'bluff', matchId: 'm4', round: 2, rk: '2', phase, participants: { host: true, p2: true } };
  return r;
}

test('bluff lies: own, during write only, current round, length-limited', async () => {
  await seed(bluffRoom('write'));
  const lie = t => ({ t, at: serverTimestamp() });
  await assertSucceeds(set(ref(db('p2'), `${R}/lies/m4/2/p2`), lie('Calebs Cola')));
  await assertSucceeds(set(ref(db('p2'), `${R}/lies/m4/2/p2`), lie('Edited lie')), 'can edit while writing');
  await assertFails(set(ref(db('p2'), `${R}/lies/m4/2/host`), lie('x')), 'not someone else');
  await assertFails(set(ref(db('p2'), `${R}/lies/m4/1/p2`), lie('x')), 'not an old round');
  await assertFails(set(ref(db('p2'), `${R}/lies/m4/2/p2`), lie('x'.repeat(41))), 'max 40 chars');
  await assertFails(set(ref(db('stranger'), `${R}/lies/m4/2/stranger`), lie('x')), 'participants only');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'vote'));
  await assertFails(set(ref(db('p2'), `${R}/lies/m4/2/p2`), lie('late')), 'writing closed');
});

test('bluff votes: own, during vote only, optional like', async () => {
  await seed(bluffRoom('vote'));
  await assertSucceeds(set(ref(db('p2'), `${R}/votes/m4/2/p2`), { k: 'oabc', like: 'odef', at: serverTimestamp() }));
  await assertSucceeds(set(ref(db('p2'), `${R}/votes/m4/2/p2`), { k: 'oxyz', at: serverTimestamp() }), 'can change vote');
  await assertFails(set(ref(db('p2'), `${R}/votes/m4/2/host`), { k: 'o1', at: serverTimestamp() }));
  await assertFails(set(ref(db('p2'), `${R}/votes/m4/2/p2`), { k: 'o1', at: serverTimestamp(), extra: 1 }), 'no extra fields');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'reveal'));
  await assertFails(set(ref(db('p2'), `${R}/votes/m4/2/p2`), { k: 'o1', at: serverTimestamp() }), 'voting closed');
  await assertSucceeds(update(ref(db('host'), R), { lies: null, votes: null }), 'host clears');
});

test('game night scoreboard and question history: host only', async () => {
  await seed(lobbyRoom());
  const entry = { g: 'bluff', p: { host: 3, p2: 2 }, n: { host: 'HOST', p2: 'TWO' }, at: serverTimestamp() };
  await assertFails(set(ref(db('p2'), `${R}/night/m9`), entry));
  await assertSucceeds(set(ref(db('host'), `${R}/night/m9`), entry));
  // APP FIXES (Grok 2.2): the record's time is the server's (/api/report age-caps every match by it)
  await assertFails(set(ref(db('host'), `${R}/night/m8`), { ...entry, at: 9e15 }), 'a record from the future (never "too old") is refused');
  await assertFails(set(ref(db('host'), `${R}/night/m8`), { g: 'bluff', p: { host: 3 } }), 'a record with no time is refused');
  await assertSucceeds(update(ref(db('host'), `${R}/meta`), { 'used/bluff/q123': true }));
  await assertFails(update(ref(db('p2'), `${R}/meta`), { 'used/bluff/q999': true }));
  await assertFails(update(ref(db('host'), `${R}/meta`), { 'used/bluff/q1': 'yes' }), 'boolean only');
});

function pulseRoom() {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  r.rooms[CODE].game = { id: 'pulse', matchId: 'm5', si: 1, sk: '1', phase: 'song', participants: { host: true, p2: true } };
  return r;
}

test('pulse stats: own node only, current song, bounded numbers, host wipes', async () => {
  await seed(pulseRoom());
  const stats = { k: 1, ready: true, s: 12345, c: 12, mc: 40, p: 30, g: 5, o: 2, m: 3, n: 40, e: 300, er: 1, at: serverTimestamp() };
  await assertSucceeds(set(ref(db('p2'), `${R}/pulse/m5/p2`), stats));
  await assertFails(set(ref(db('p2'), `${R}/pulse/m5/host`), stats), 'not someone else');
  await assertFails(set(ref(db('p2'), `${R}/pulse/m4/p2`), stats), 'old match');
  await assertFails(set(ref(db('p2'), `${R}/pulse/m5/p2`), { ...stats, k: 0 }), 'stale song index');
  await assertFails(set(ref(db('p2'), `${R}/pulse/m5/p2`), { ...stats, s: -5 }), 'no negative scores');
  await assertFails(set(ref(db('p2'), `${R}/pulse/m5/p2`), { ...stats, s: 99999999 }), 'bounded');
  await assertFails(set(ref(db('p2'), `${R}/pulse/m5/p2`), { ...stats, hack: 1 }), 'no extra fields');
  await assertFails(set(ref(db('p3'), `${R}/pulse/m5/p3`), stats), 'spectators do not write');
  await assertFails(remove(ref(db('p2'), `${R}/pulse`)), 'players cannot wipe');
  await assertSucceeds(remove(ref(db('host'), `${R}/pulse`)), 'host wipes on start/end');
});

function golfRoom(phase = 'play') {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  r.rooms[CODE].game = { id: 'golf', matchId: 'm7', hi: 2, hk: '2', phase, participants: { host: true, p2: true } };
  return r;
}

test('golf balls: own node, current hole, play phase only, locked scores and one sabotage per hole', async () => {
  await seed(golfRoom());
  const node = { h: 2, s: 1, x: 1.5, y: 10.25, st: 'roll', pu: 'magnet', pk: 1, ls: 1700000000000, le: 0,
    sh: { x: 0, y: 2, a: 1.5708, p: 0.5, t: 12.5, pu: '' }, b: { x: 1.5, y: 10.25, z: 0, vx: 0.5, vy: 8, t: 1700000001000 },
    ball: { c: '#2ff5d2', f: 'neon', t: 'ribbon' }, at: serverTimestamp() };
  const P = `${R}/golf/m7/p2`;
  await assertSucceeds(set(ref(db('p2'), P), node));
  await assertFails(set(ref(db('p2'), `${R}/golf/m7/host`), node), 'not someone else');
  await assertFails(set(ref(db('p2'), `${R}/golf/m6/p2`), node), 'old match');
  await assertFails(set(ref(db('p2'), P), { ...node, h: 1 }), 'stale hole');
  await assertFails(set(ref(db('p2'), P), { ...node, st: 'won' }), 'known states only');
  await assertFails(set(ref(db('p2'), P), { ...node, pu: 'nuke' }), 'known power-ups only');
  await assertFails(set(ref(db('p2'), P), { ...node, sh: { ...node.sh, p: 3 } }), 'power is 0..1');
  await assertFails(set(ref(db('p2'), P), { ...node, hack: 1 }), 'no extra fields');
  await assertFails(set(ref(db('p2'), P), { ...node, s: 3, f: 2 }), 'final score = strokes (or 7)');
  await assertSucceeds(set(ref(db('p2'), P), { ...node, s: 3, f: 3, st: 'done' }));
  await assertFails(set(ref(db('p2'), P), { ...node, s: 2, f: 2, st: 'done' }), 'a final score is locked');
  await seed(golfRoom());
  await assertSucceeds(set(ref(db('p2'), P), { ...node, s: 6, f: 7, st: 'done', ball: { c: '#ff4fa3', f: 'glass', t: 'pixels' } }), 'maxed out = 7');
  // sabotage: a participant target, never yourself, and it can't be re-aimed on the same hole
  await seed(golfRoom());
  const sab = { h: 2, to: 'host', k: 'fog', at: 1700000000000 };
  await assertFails(set(ref(db('p2'), P), { ...node, sab: { ...sab, to: 'p2' } }), 'not yourself');
  await assertFails(set(ref(db('p2'), P), { ...node, sab: { ...sab, to: 'p9' } }), 'participants only');
  await assertFails(set(ref(db('p2'), P), { ...node, sab: { ...sab, k: 'bomb' } }), 'known effects only');
  await assertSucceeds(set(ref(db('p2'), P), { ...node, sab }));
  await assertSucceeds(set(ref(db('p2'), P), { ...node, s: 2, sab }), 'unchanged sabotage rides along');
  await assertFails(set(ref(db('p2'), P), { ...node, sab: { ...sab, k: 'shake' } }), 'one sabotage per hole');
  await assertFails(set(ref(db('p3'), `${R}/golf/m7/p3`), node), 'spectators do not write');
  await assertFails(remove(ref(db('p2'), `${R}/golf`)), 'players cannot wipe');
  await seed(golfRoom('card'));
  await assertFails(set(ref(db('p2'), P), node), 'no writes during the scorecard');
  await assertSucceeds(remove(ref(db('host'), `${R}/golf`)), 'host wipes on start/end');
});

test('chat: members only (kicked lose it at once), own messages, server time, ≤ 300 chars, rate limit, host moderation', async () => {
  await seed(lobbyRoom({ kicked: { gone: true } }));
  const C = `chats/${CODE}`;
  const msg = (uid, t = 'hello') => ({ [`m/k${Math.random().toString(36).slice(2, 8)}`]: { u: uid, t, at: serverTimestamp() }, [`rate/${uid}`]: serverTimestamp() });
  await assertSucceeds(get(ref(db('p2'), `${C}/m`)), 'members read');
  await assertFails(get(ref(db('stranger'), `${C}/m`)), 'outsiders can’t read');
  await assertFails(get(ref(db('gone'), `${C}/m`)), 'kicked players can’t read');
  await assertFails(get(ref(db(null), `${C}/m`)), 'signed-out');
  await assertSucceeds(update(ref(db('p2'), C), msg('p2', 'gg 🔥')));
  await assertFails(update(ref(db('stranger'), C), msg('stranger')), 'outsiders can’t write');
  await assertFails(update(ref(db('p2'), C), msg('host')), 'only as yourself');
  await new Promise(r => setTimeout(r, 900));
  await assertFails(update(ref(db('p2'), C), { 'm/x1': { u: 'p2', t: 'no rate stamp', at: serverTimestamp() } }), 'must stamp the rate node');
  await assertFails(update(ref(db('p2'), C), { 'm/x2': { u: 'p2', t: 'old', at: 5 }, 'rate/p2': serverTimestamp() }), 'server time only');
  await assertFails(update(ref(db('p2'), C), msg('p2', '')), 'not empty');
  await assertFails(update(ref(db('p2'), C), msg('p2', 'x'.repeat(301))), '≤ 300 chars');
  await assertFails(update(ref(db('p2'), C), { 'm/x3': { u: 'p2', t: 'hi', at: serverTimestamp(), color: 'red' }, 'rate/p2': serverTimestamp() }), 'no extra fields');
  await assertFails(update(ref(db('p2'), C), { 'm/x4': { s: 'join', x: 'fake system line', at: serverTimestamp() }, 'rate/p2': serverTimestamp() }), 'players can’t write system lines');
  await assertSucceeds(update(ref(db('p2'), C), msg('p2', 'one')));
  await assertFails(update(ref(db('p2'), C), msg('p2', 'two, too fast')), 'rate limit: 800 ms between messages');
  await assertSucceeds(set(ref(db('host'), `${C}/m/sys1`), { s: 'join', x: 'TWO joined', at: serverTimestamp() }), 'host writes system lines');
  await assertFails(remove(ref(db('p2'), `${C}/m/sys1`)), 'players can’t delete');
  await assertSucceeds(remove(ref(db('host'), `${C}/m/sys1`)), 'host prunes');
  // typing: own node, server time, removable
  await assertSucceeds(set(ref(db('p2'), `${C}/typing/p2`), serverTimestamp()));
  await assertFails(set(ref(db('p2'), `${C}/typing/host`), serverTimestamp()), 'not for others');
  await assertFails(set(ref(db('gone'), `${C}/typing/gone`), serverTimestamp()), 'kicked can’t type');
  await assertSucceeds(remove(ref(db('p2'), `${C}/typing/p2`)));
  await assertFails(remove(ref(db('p2'), `${C}/m`)), 'players can’t clear');
  await assertSucceeds(remove(ref(db('host'), `${C}/m`)), 'host clears the chat');
  // kicked mid-session: access ends immediately
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `rooms/${CODE}`), { 'kicked/p2': true, 'players/p2': null }));
  await assertFails(get(ref(db('p2'), `${C}/m`)));
  await new Promise(r => setTimeout(r, 900));
  await assertFails(update(ref(db('p2'), C), msg('p2', 'still here?')));
});

// ---------------------------------------------------------------- DOUBLE AGENT
function agentRoom(game) {
  const r = lobbyRoom();
  const room = r.rooms[CODE];
  room.meta.status = 'playing';
  room.players.p3 = { name: 'THREE', color: 'green', avatar: 'hex', joinedAt: 3 };
  room.players.p4 = { name: 'FOUR', color: 'yellow', avatar: 'hex', joinedAt: 4 };
  room.game = { id: 'agent', matchId: 'm1', round: 0, rk: '0-0', participants: { host: true, p2: true, p3: true, p4: true }, ...game };
  r.spy = { [CODE]: {
    key: { m1: { seed: 'supersecretseed01' } },
    card: { host: { m: 'm1', rk: '0-0', cat: 'FOOD', word: 'pizza', agent: false }, p2: { m: 'm1', rk: '0-0', cat: 'FOOD', agent: true } },
  } };
  return r;
}

test('double agent secrets: your file is yours alone; only the host reads the seed and writes the files', async () => {
  await seed(agentRoom({ phase: 'briefing' }));
  const S = `spy/${CODE}`;
  await assertSucceeds(get(ref(db('p2'), `${S}/card/p2`)));
  await assertFails(get(ref(db('p2'), `${S}/card/host`)), 'cannot read another player\'s file');
  await assertFails(get(ref(db('p3'), `${S}/card/p2`)), 'cannot learn who the agent is');
  await assertFails(get(ref(db('p3'), `${S}/card`)), 'cannot list the files');
  await assertFails(get(ref(db('p3'), `${S}`)));
  await assertFails(get(ref(db('p3'), `${S}/key/m1`)), 'players cannot read the seed');
  await assertSucceeds(get(ref(db('host'), `${S}/key/m1`)), 'the host can');
  await assertFails(get(ref(db('outsider'), `${S}/card/p2`)));
  await assertFails(set(ref(db('p3'), `${S}/card/p3`), { m: 'm1', rk: '0-0', cat: 'X', word: 'y', agent: false }), 'players cannot forge a file');
  await assertFails(set(ref(db('p3'), `${S}/key/m1`), { seed: 'mine-mine-mine-mine' }));
  await assertSucceeds(set(ref(db('host'), `${S}/card/p3`), { m: 'm1', rk: '0-0', cat: 'FOOD', word: 'pizza', agent: false }));
  // a new host takes over: now they can read the seed, the old host can't
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/meta/hostId`), 'p3'));
  await assertSucceeds(get(ref(db('p3'), `${S}/key/m1`)));
  await assertFails(get(ref(db('host'), `${S}/key/m1`)));
  // cleanup: the host (or anyone once the room is gone) may delete it all
  await assertFails(remove(ref(db('p2'), S)));
  await assertSucceeds(remove(ref(db('p3'), S)));
});

test('double agent clues: only on your turn, the current pass, once, one clean word', async () => {
  await seed(agentRoom({ phase: 'clues', cur: 'p2', pass: 0, turn: 1, order: ['host', 'p2', 'p3', 'p4'] }));
  const C = `${R}/agclue/m1/0-0`;
  const clue = t => ({ t, at: serverTimestamp() });
  await assertFails(set(ref(db('p3'), `${C}/0/p3`), clue('cheese')), 'not your turn');
  await assertFails(set(ref(db('p3'), `${C}/0/p2`), clue('cheese')), 'not your node');
  await assertFails(set(ref(db('p2'), `${C}/1/p2`), clue('cheese')), 'wrong pass');
  await assertFails(set(ref(db('p2'), `${C}/0/p2`), clue('two words')), 'one word');
  await assertFails(set(ref(db('p2'), `${C}/0/p2`), clue('x'.repeat(21))), '20 max');
  await assertSucceeds(set(ref(db('p2'), `${C}/0/p2`), clue('deep-dish')));
  await assertFails(set(ref(db('p2'), `${C}/0/p2`), clue('again')), 'once');
  await assertFails(set(ref(db('p2'), `${R}/agclue/m1/9-0/0/p2`), clue('old')), 'not another round');
});

test('double agent ready, pins and votes: phase-gated, own node, never yourself, locked votes stay locked', async () => {
  await seed(agentRoom({ phase: 'debate' }));
  const P = `${R}/agpin/m1/0-0`, V = `${R}/agvote/m1/0-0`, RD = `${R}/agready/m1/0-0`;
  await assertSucceeds(set(ref(db('p2'), `${P}/p2`), 'p3'));
  await assertSucceeds(remove(ref(db('p2'), `${P}/p2`)), 'unpin');
  await assertFails(set(ref(db('p2'), `${P}/p2`), 'p2'), 'not yourself');
  await assertFails(set(ref(db('p2'), `${P}/p2`), 'stranger'), 'a player in the game');
  await assertFails(set(ref(db('p3'), `${P}/p2`), 'p4'), 'own pin only');
  await assertSucceeds(set(ref(db('p2'), `${RD}/p2`), { b: true, d: true }));
  await assertFails(set(ref(db('p2'), `${V}/p2`), { s: 'p3', at: serverTimestamp() }), 'not voting yet');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'vote'));
  await assertSucceeds(set(ref(db('p2'), `${V}/p2`), { s: 'p3', lock: false, at: serverTimestamp() }));
  await assertSucceeds(set(ref(db('p2'), `${V}/p2`), { s: 'p4', lock: true, at: serverTimestamp() }), 'change, then lock');
  await assertFails(set(ref(db('p2'), `${V}/p2`), { s: 'p3', lock: true, at: serverTimestamp() }), 'locked');
  await assertFails(set(ref(db('p3'), `${V}/p3`), { s: 'p3', at: serverTimestamp() }), 'not yourself');
  await assertFails(set(ref(db('p2'), `${RD}/p2`), { b: true }), 'no ready flag during the vote');
});

test('double agent last chance: only a caught agent, once, in the last phase', async () => {
  await seed(agentRoom({ phase: 'last', caught: { p2: true } }));
  const G = `${R}/agguess/m1/0-0`;
  await assertFails(set(ref(db('p3'), `${G}/p3`), { t: 'pizza', at: serverTimestamp() }), 'not caught');
  await assertSucceeds(set(ref(db('p2'), `${G}/p2`), { t: 'pizza', at: serverTimestamp() }));
  await assertFails(set(ref(db('p2'), `${G}/p2`), { t: 'pasta', at: serverTimestamp() }), 'one guess');
  await assertSucceeds(remove(ref(db('host'), `${R}/agguess`)), 'host wipes');
});

// ---------------------------------------------------------------- PRISM DROP
function prismRoom(game = {}) {
  const r = lobbyRoom();
  const room = r.rooms[CODE];
  room.meta.status = 'playing';
  room.players.p3 = { name: 'THREE', color: 'green', avatar: 'hex', joinedAt: 3 };
  room.game = { id: 'prism', matchId: 'm1', phase: 'play', settings: { mode: 'battle' }, participants: { host: true, p2: true, p3: true }, playStartAt: now() - 60_000, ...game };
  // (FR7 FIXES A — PD3: each board saved with its pieces — an attack's `i` is checked against the sender's sv/n)
  room.prism = { m1: Object.fromEntries(['host', 'p2', 'p3'].map(u => [u, { st: 'play', at: now(), sv: { b: '', n: 40, st: [40, 0, 0, 0] } }])) };
  return r;
}
const pnode = (extra = {}) => ({ st: 'play', at: serverTimestamp(), b: '1111000000', h: 1, p: '3,0,4,18', sc: 120, ln: 1, lv: 1, mc: 0, se: 0, pd: 0, best: 'single', tg: 'p3', ...extra });

test('prism boards: own node during the match; out is final; sizes checked', async () => {
  await seed(prismRoom());
  const N = `${R}/prism/m1`;
  await assertSucceeds(set(ref(db('p2'), `${N}/p2`), pnode()));
  await assertFails(set(ref(db('p2'), `${N}/p3`), pnode()), 'not someone else\'s board');
  await assertFails(set(ref(db('outsider'), `${N}/outsider`), pnode()), 'not a participant');
  await assertFails(set(ref(db('p2'), `${N}/p2`), pnode({ b: '12x' })), 'board string: digits 0-8 only');
  await assertFails(set(ref(db('p2'), `${N}/p2`), pnode({ b: '1'.repeat(401) })), 'board string length');
  await assertFails(set(ref(db('p2'), `${N}/p2`), pnode({ hack: 1 })), 'no extra fields');
  await assertSucceeds(update(ref(db('p2'), `${N}/p2`), { sv: { b: '1111', n: 12, ak: '-Nabc', h: 3, sc: 5, pd: [[2, 4, 'p3', '-Nk']], st: [12, 0, 0, 0] } }), 'full save');
  // topping out: credit must name another participant; out can't be undone
  await assertFails(update(ref(db('p2'), `${N}/p2`), { st: 'out', by: 'p2', at: serverTimestamp() }), 'no self credit');
  await assertSucceeds(update(ref(db('p2'), `${N}/p2`), { st: 'out', by: 'p3', at: serverTimestamp() }));
  await assertFails(update(ref(db('p2'), `${N}/p2`), { st: 'play', at: serverTimestamp() }), 'cannot come back after topping out');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'final'));
  await assertFails(update(ref(db('p3'), `${N}/p3`), pnode()), 'not after the match');
});

test('prism junk: only from yourself, to another live participant, during a battle, once', async () => {
  await seed(prismRoom());
  const Q = `${R}/prismq/m1`;
  const atk = (from, extra = {}) => ({ f: from, n: 2, g: 4, at: serverTimestamp(), ...extra });
  await assertSucceeds(set(ref(db('p2'), `${Q}/p3/p2-1`), atk('p2', { i: 1 })));
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-1`), atk('p2', { i: 1 })), 'written once');
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-2`), atk('host', { i: 2 })), 'cannot forge the sender');
  await assertFails(set(ref(db('p2'), `${Q}/p2/p2-3`), atk('p2', { i: 3 })), 'not at yourself');
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-4`), atk('p2', { i: 4, n: 99  })), 'at most 30 rows');
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-5`), atk('p2', { i: 5, g: 10  })), 'gap column 0-9');
  await assertFails(set(ref(db('outsider'), `${Q}/p3/outsider-6`), atk('outsider', { i: 6 })));
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/out/p2`), { at: now(), place: 3, rem: 2 }));
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-7`), atk('p2', { i: 7 })), 'knocked out players can\'t attack');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/settings/mode`), 'rush'));
  await assertFails(set(ref(db('p3'), `${Q}/host/p3-8`), atk('p3', { i: 8 })), 'no attacks in Score Rush');
});

// PFIX-B (FABLE REVIEW findings 6 + 7) — THE CHEAP BOUNDS: every forged write the review proved ALLOWED is refused; the honest writes still go
const realSave = (extra = {}) => ({ b: '1111000000', n: 40, h: 3, hd: 0, lv: 2, ln: 12, sc: 4200, cb: -1, mc: 2, bb: 0, bc: 0, se: 6, fr: 0.25,
  pd: [[2, 4, 'p3', 'p3-17', 820, 180]], sd: 0, best: 'triple', st: [40, 0, 1, 0], ct: 5, pk: 9, ak: '@1731200000000', ...extra });

test('PFIX-B prism boards: the honest writes — a publish, a full save, a top-out — still go', async () => {
  await seed(prismRoom());
  const N = `${R}/prism/m1/p2`;
  await assertSucceeds(set(ref(db('p2'), N), pnode({ sv: realSave() })), 'the first save');
  await assertSucceeds(update(ref(db('p2'), N), { b: '1111110000', h: 1, p: '2,0,4,18', sc: 4300, ln: 12, lv: 2, mc: 2, se: 6, best: 'triple', pd: 2, tg: 'p3', st: 'play', at: serverTimestamp() }), 'a publish');
  await assertSucceeds(update(ref(db('p2'), N), { sv: realSave({ pd: null, n: 41, st: [41, 0, 1, 0] }), st: 'play', at: serverTimestamp() }), 'a save with nothing pending');
  await assertSucceeds(update(ref(db('p2'), N), { best: 'quad', ln: 16, st: 'play', at: serverTimestamp() }), 'a real four-line best');
  await assertSucceeds(update(ref(db('p2'), N), { st: 'out', by: 'p3', at: serverTimestamp(), b: '1'.repeat(200), sv: realSave() }), 'the top-out');
});

test('PFIX-B prism boards: sv is CLOSED + bounded; the stats bounded by the play clock', async () => {
  await seed(prismRoom());
  const N = `${R}/prism/m1/p2`;
  await assertSucceeds(set(ref(db('p2'), N), pnode({ sv: realSave() })));
  const sv = extra => update(ref(db('p2'), N), { sv: realSave(extra), st: 'play', at: serverTimestamp() });
  await assertFails(sv({ st: [1, 1, 1, 99], ln: 0, mc: 0, se: 0 }), 'more perfect clears than pieces');
  await assertFails(sv({ st: [1, 9, 0, 0], ln: 0, mc: 0, se: 0 }), 'more four-line clears than pieces');
  await assertFails(sv({ st: [99999, 0, 0, 0] }), 'more pieces than a minute of play allows');
  await assertSucceeds(sv({ st: [1, 1, 0, 0], ln: 4, mc: 0, se: 4 }), 'one piece, one four-line clear (the junk rows) — allowed');
  await assertFails(sv({ st: [1, 0, 0], ln: 0, mc: 0, se: 0 }), 'four counts');
  await assertFails(sv({ st: [1, 0, 0, 0, 5], ln: 0, mc: 0, se: 0 }), 'four counts, no more');
  await assertFails(sv({ pk: 41 }), 'the peak 0–40');
  await assertFails(sv({ ln: 500 }), 'lines: at most four a piece');
  await assertFails(sv({ x: 'x'.repeat(1_000_000) }), 'no 1 MB string — no extra fields');
  await assertFails(sv({ sc: 999_999_999 }), 'the save\'s score bounded');
  await assertFails(sv({ pd: [[40, 4, 'p3', 'k', 0, 0]] }), 'a pending attack ≤ 30 rows');
  await assertFails(sv({ pd: [[2, 4, 'p3', 'k', 0, 0, 'extra']] }), 'a pending row: six fields');
  await assertFails(sv({ h: 9 }), 'the hold: a piece 0–7');
  await assertFails(sv({ fr: 3 }), 'the attack fraction 0–1');
  const top = extra => update(ref(db('p2'), N), { st: 'play', at: serverTimestamp(), ...extra });
  await assertFails(top({ sc: 999_999_999 }), 'sc: 999 999 999');
  await assertFails(top({ sc: 5_000_000 }), 'a score a minute of play can\'t make');
  await assertFails(top({ ln: 5000 }), 'lines a minute of play can\'t clear');
  await assertFails(top({ best: 'quad', ln: 1 }), 'a four-line best with one line');
  await assertFails(top({ x: 'x'.repeat(1000) }), 'no extra fields on the board');
  await assertFails(update(ref(db('p2'), N), { st: 'play', at: now() - 5000 }), 'at = the server\'s clock, never the phone\'s');
});

test('PFIX-B prism boards: FROZEN once out (the top-out or the director) and outside play', async () => {
  await seed(prismRoom());
  const N = `${R}/prism/m1`;
  await assertSucceeds(set(ref(db('p2'), `${N}/p2`), pnode({ sv: realSave() })));
  await assertSucceeds(update(ref(db('p2'), `${N}/p2`), { st: 'out', by: 'p3', at: serverTimestamp() }));
  await assertFails(update(ref(db('p2'), `${N}/p2`), { st: 'out', by: 'host', at: serverTimestamp() }), 'the credit rewritten after the KO');
  await assertFails(update(ref(db('p2'), `${N}/p2`), { sc: 99_000, st: 'out', at: serverTimestamp() }), 'the score rewritten after the KO');
  await assertFails(update(ref(db('p2'), `${N}/p2`), { sv: realSave({ st: [40, 0, 0, 3] }), st: 'out', at: serverTimestamp() }), 'the save rewritten after the KO');
  // the director's own out (gone / away) freezes the board too
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/out/p3`), { at: now(), place: 3, rem: 2, gone: true, away: true }));
  await assertFails(update(ref(db('p3'), `${N}/p3`), pnode()), 'out by the director: no more writes');
  // the END phase of a BATTLE: nothing
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'end'));
  await assertFails(update(ref(db('host'), `${N}/host`), pnode()), 'not in a battle\'s END');
  // the countdown: only from GO (− 2 s — GO lands before the host's tick)
  await seed(prismRoom({ phase: 'count', playStartAt: now() + 10_000 }));
  await assertFails(set(ref(db('p2'), `${N}/p2`), pnode({ sc: 0, ln: 0, se: 0, best: '' })), 'not before GO');
  await seed(prismRoom({ phase: 'count', playStartAt: now() - 500 }));
  await assertSucceeds(set(ref(db('p2'), `${N}/p2`), pnode({ sc: 0, ln: 0, se: 0, best: '' })), 'GO has passed — the host just hasn\'t ticked yet');
  // SCORE RUSH: its final save in the END phase, never long after the song
  await seed(prismRoom({ phase: 'end', settings: { mode: 'rush' }, endAt: now() - 1000 }));
  await assertSucceeds(set(ref(db('p2'), `${N}/p2`), pnode({ sv: realSave() })), 'the rush\'s final save, just after the end');
  await seed(prismRoom({ phase: 'end', settings: { mode: 'rush' }, endAt: now() - 10_000 }));
  await assertFails(set(ref(db('p2'), `${N}/p2`), pnode()), 'not 10 s after the song');
  await seed(prismRoom({ phase: 'play', settings: { mode: 'rush' }, endAt: now() - 10_000 }));
  await assertFails(set(ref(db('p2'), `${N}/p2`), pnode()), 'not 10 s after the song while the host is away either');
});

test('PFIX-B prism junk: the server\'s clock, ONE attack per piece, neither side out', async () => {
  await seed(prismRoom());
  const Q = `${R}/prismq/m1`;
  const atk = (from, extra = {}) => ({ f: from, n: 2, g: 4, at: serverTimestamp(), ...extra });
  await assertSucceeds(set(ref(db('p2'), `${Q}/p3/p2-14`), atk('p2', { i: 14 })), 'an attack keyed by its piece');
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-15`), atk('p2', { i: 15, at: now() - 59_000  })), 'back-dated (due at once) — refused');
  await assertFails(set(ref(db('p2'), `${Q}/p3/-NpushKey`), atk('p2')), 'a push key — not one per piece');
  await assertFails(set(ref(db('p2'), `${Q}/p3/p3-16`), atk('p2', { i: 16 })), 'a key in someone else\'s name');
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-x`), atk('p2')), 'the piece is a number');
  // the target already out — on its own board, or in the director's record
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/prism/m1/p3`), { st: 'out', at: now() }));
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-17`), atk('p2', { i: 17 })), 'at a target whose board says out');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/prism/m1/p3`), null));
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/out/p3`), { at: now(), place: 3, rem: 2 }));
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-18`), atk('p2', { i: 18 })), 'at a target the director put out');
  await assertSucceeds(set(ref(db('p2'), `${Q}/host/p2-18`), atk('p2', { i: 18 })), 'the one still standing can still be hit');
  // the sender's own board says out (before the director's next tick)
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/prism/m1/p2`), { st: 'out', at: now() }));
  await assertFails(set(ref(db('p2'), `${Q}/host/p2-19`), atk('p2', { i: 19 })), 'from a board that says out');
  // the countdown + SURVIVAL — still refused
  await seed(prismRoom({ phase: 'count' }));
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-20`), atk('p2', { i: 20 })), 'not in the countdown');
  await seed(prismRoom({ settings: { mode: 'survival' } }));
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-21`), atk('p2', { i: 21 })), 'not in SURVIVAL');
});

test('prism call the winner: once, only when out, within the window, a live player', async () => {
  await seed(prismRoom({ out: { p2: { at: now() - 2000, place: 3, rem: 2 } } }));
  const C = `${R}/prismcall/m1`;
  await assertFails(set(ref(db('p3'), `${C}/p3`), { w: 'host', at: serverTimestamp() }), 'still alive: no call');
  await assertFails(set(ref(db('p2'), `${C}/p2`), { w: 'p2', at: serverTimestamp() }), 'not yourself');
  await assertSucceeds(set(ref(db('p2'), `${C}/p2`), { w: 'host', at: serverTimestamp() }));
  await assertFails(set(ref(db('p2'), `${C}/p2`), { w: 'p3', at: serverTimestamp() }), 'locked once made');
  // too late
  await seed(prismRoom({ out: { p2: { at: now() - 20_000, place: 3, rem: 2 } } }));
  await assertFails(set(ref(db('p2'), `${C}/p2`), { w: 'host', at: serverTimestamp() }), 'after the 10 s window');
  // can't pick someone already out
  await seed(prismRoom({ out: { p2: { at: now() - 1000, place: 3, rem: 2 }, p3: { at: now() - 500, place: 2, rem: 1 } } }));
  await assertFails(set(ref(db('p2'), `${C}/p2`), { w: 'p3', at: serverTimestamp() }), 'pick a player still in');
});

test('prism room playlist: host only', async () => {
  await seed(prismRoom());
  await assertSucceeds(update(ref(db('host'), `${R}/meta`), { prism: { seed: 'abc123', n: 2 } }));
  await assertFails(update(ref(db('p2'), `${R}/meta`), { prism: { seed: 'mine', n: 0 } }));
  await assertFails(update(ref(db('host'), `${R}/meta`), { prism: { seed: 'abc', n: 2, x: 1 } }), 'no extra fields');
});

// ---------------------------------------------------------------- SLIPSTREAM
function slipRoom(game = {}) {
  const r = prismRoom();
  r.rooms[CODE].game = { id: 'slip', matchId: 'm1', phase: 'play', settings: { lives: 2 }, participants: { host: true, p2: true, p3: true }, ...game };
  return r;
}
const snode = (extra = {}) => ({ st: 'ride', t: 12.5, x: 210.4, y: -3.2, a: 0.31, g: 1, v: 18.2, n: 1, l: 2, i: 0, c: 3, rd: 'bw', d: 210, bc: 4, fl: 9, ln: 10, cl: 9, bi: 1, rg: 2, ...extra });

test('slip riders: own node while riding; fields checked; out needs a time and is final', async () => {
  await seed(slipRoom());
  const N = `${R}/slip/m1`;
  await assertSucceeds(set(ref(db('p2'), `${N}/p2`), snode()));
  await assertSucceeds(update(ref(db('p2'), `${N}/p2`), { st: 'rewind', x: 205, l: 1 }), 'partial updates');
  await assertFails(set(ref(db('p2'), `${N}/p3`), snode()), 'not someone else\'s rider');
  await assertFails(set(ref(db('outsider'), `${N}/outsider`), snode()), 'not a participant');
  await assertFails(set(ref(db('p2'), `${N}/p2`), snode({ l: 7 })), 'lives 0-3');
  await assertFails(set(ref(db('p2'), `${N}/p2`), snode({ g: 0 })), 'gravity ±1');
  await assertFails(set(ref(db('p2'), `${N}/p2`), snode({ rd: 'xx' })), 'ride code');
  await assertFails(set(ref(db('p2'), `${N}/p2`), snode({ hack: 1 })), 'no extra fields');
  await assertFails(update(ref(db('p2'), `${N}/p2`), { st: 'out' }), 'out needs a time');
  await assertSucceeds(update(ref(db('p2'), `${N}/p2`), { st: 'out', at: serverTimestamp(), l: 0, d: 400 }));
  await assertFails(update(ref(db('p2'), `${N}/p2`), { st: 'ride', l: 2 }), 'out is final');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'final'));
  await assertFails(set(ref(db('p3'), `${N}/p3`), snode()), 'not after the match');
});

test('slip call the winner: once, only when out, within the window, a live rider', async () => {
  await seed(slipRoom({ out: { p2: { at: now() - 2000, place: 3, rem: 2 } } }));
  const C = `${R}/slipcall/m1`;
  await assertFails(set(ref(db('p3'), `${C}/p3`), { w: 'host', at: serverTimestamp() }), 'still riding: no call');
  await assertSucceeds(set(ref(db('p2'), `${C}/p2`), { w: 'host', at: serverTimestamp() }));
  await assertFails(set(ref(db('p2'), `${C}/p2`), { w: 'p3', at: serverTimestamp() }), 'locked once made');
  await seed(slipRoom({ out: { p2: { at: now() - 20_000, place: 3, rem: 2 } } }));
  await assertFails(set(ref(db('p2'), `${C}/p2`), { w: 'host', at: serverTimestamp() }), 'after the window');
  await assertFails(set(ref(db('p2'), `${R}/prismcall/m1/p2`), { w: 'host', at: serverTimestamp() }), 'prism calls are for prism');
});

test('slip room playlist: host only', async () => {
  await seed(slipRoom());
  await assertSucceeds(update(ref(db('host'), `${R}/meta`), { slip: { seed: 'abc123', n: 4 } }));
  await assertFails(update(ref(db('p2'), `${R}/meta`), { slip: { seed: 'mine', n: 0 } }));
});

// ---------------------------------------------------------------- GRIDLOCK
function glRoom(game = {}) {
  const r = prismRoom();
  r.rooms[CODE].game = { id: 'gridlock', matchId: 'm1', phase: 'place', rk: '0', size: 8, settings: { mode: 'royale' }, participants: { host: true, p2: true, p3: true }, ...game };
  return r;
}

test('gridlock fleets are private: only the owner (and the host) can read; owner writes while placing, host only fills a gap', async () => {
  await seed(glRoom());
  const F = `fleets/${CODE}/m1`;
  const fleet = { s: '0,0,4,0;2,0,3,1;5,5,3,0;7,0,2,0', at: serverTimestamp() };
  await assertSucceeds(set(ref(db('p2'), `${F}/p2`), fleet));
  await assertFails(set(ref(db('p2'), `${F}/p3`), fleet), 'not someone else\'s fleet');
  await assertFails(set(ref(db('p2'), `${F}/p2`), { s: 'bad', at: serverTimestamp() }), 'shape checked');
  await assertFails(set(ref(db('p2'), `${F}/p2`), { s: '0,0,4,0;2,0,3,1;5,5,3,0;7,0,2,0', at: serverTimestamp(), extra: 1 }), 'no extra fields');
  await assertSucceeds(get(ref(db('p2'), `${F}/p2`)), 'owner reads own fleet');
  await assertFails(get(ref(db('p3'), `${F}/p2`)), 'another player can\'t read it');
  await assertSucceeds(get(ref(db('host'), `${F}/p2`)), 'the host can (to resolve shots for an absent owner)');
  await assertSucceeds(get(ref(db('host'), F)), 'the host reads them all at once');
  await assertFails(get(ref(db('p2'), F)), 'nobody else reads them all');
  await assertFails(set(ref(db('host'), `${F}/p2`), fleet), 'the host can\'t overwrite a fleet that exists');
  await assertSucceeds(set(ref(db('host'), `${F}/p3`), fleet), 'the host fills in a missing one (auto-place)');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/phase`), 'aim'));
  await assertFails(set(ref(db('p2'), `${F}/p2`), fleet), 'no re-placing once the match is under way');
  // APP FIXES (Grok 4.3): a fleet is CREATED only while placing (after that only the host fills a gap) and never deleted by its owner
  await env.withSecurityRulesDisabled(ctx => remove(ref(ctx.database(), `${F}/p3`)));
  await assertFails(set(ref(db('p3'), `${F}/p3`), fleet), 'no fleet created after placement (laid out where the shots missed)');
  await assertFails(remove(ref(db('p2'), `${F}/p2`)), 'the owner never deletes it');
  await assertSucceeds(remove(ref(db('host'), `fleets/${CODE}`)), 'the host wipes fleets for a new match');
});

test('gridlock shots: your turn only (Classic); everyone alive while aiming (Royale), once, at a living opponent', async () => {
  await seed(glRoom({ phase: 'turn', rk: '3', cur: 'p2', settings: { mode: 'classic' } }));
  const S = `${R}/glshot/m1/3`;
  await assertFails(set(ref(db('p3'), `${S}/p3`), { t: 'p2', r: 1, c: 1, at: serverTimestamp() }), 'not your turn');
  await assertFails(set(ref(db('p2'), `${S}/p2`), { t: 'p2', r: 1, c: 1, at: serverTimestamp() }), 'not yourself');
  await assertFails(set(ref(db('p2'), `${R}/glshot/m1/2/p2`), { t: 'p3', r: 1, c: 1, at: serverTimestamp() }), 'wrong volley');
  await assertSucceeds(set(ref(db('p2'), `${S}/p2`), { t: 'p3', r: 1, c: 1, at: serverTimestamp() }));
  await assertFails(set(ref(db('p2'), `${S}/p2`), { t: 'p3', r: 2, c: 2, at: serverTimestamp() }), 'one shot');
  await seed(glRoom({ phase: 'aim', rk: '4', out: { p3: { at: 1, place: 3, rem: 2 } } }));
  const A = `${R}/glshot/m1/4`;
  await assertSucceeds(set(ref(db('p2'), `${A}/p2`), { t: 'host', x: 'abcdef==', at: serverTimestamp() }), 'an obfuscated aim');
  await assertFails(set(ref(db('host'), `${A}/host`), { t: 'p3', x: 'abcdef==', at: serverTimestamp() }), 'not at an eliminated player');
  await assertFails(set(ref(db('p3'), `${A}/p3`), { t: 'host', x: 'abcdef==', at: serverTimestamp() }), 'eliminated players don\'t fire');
});

test('gridlock Part 2: the simultaneous lock-in (ts + x, a card only in Arcade), sonar answers private to the shooter, a relocate rewrites your fleet only with the card in hand', async () => {
  await seed(glRoom({ phase: 'aim', rk: '4', mode: 'salvo', settings: { mode: 'salvo' } }));
  const A = `${R}/glshot/m1/4`;
  await assertSucceeds(set(ref(db('p2'), `${A}/p2`), { ts: { host: true, p3: true }, x: 'abcdef==', at: serverTimestamp() }), 'a Salvo lock-in: who, never where');
  await assertFails(set(ref(db('p3'), `${A}/p3`), { ts: { p3: true }, x: 'abcdef==', at: serverTimestamp() }), 'not yourself');
  await assertFails(set(ref(db('host'), `${A}/host`), { ts: { p2: true }, x: 'abcdef==', a: 'torpedo', at: serverTimestamp() }), 'no cards outside Arcade');
  await assertFails(set(ref(db('host'), `${A}/host`), { ts: { p2: true }, at: serverTimestamp() }), 'the payload is required');
  await seed(glRoom({ phase: 'aim', rk: '4', mode: 'arcade', settings: { mode: 'arcade' }, hand: { host: ['sonar', 'relocate'], p2: ['shield'], p3: ['double'] } }));
  await assertSucceeds(set(ref(db('host'), `${A}/host`), { ts: { p2: true }, x: 'abcdef==', a: 'sonar', at: serverTimestamp() }), 'a sonar lock-in');
  await assertSucceeds(set(ref(db('p2'), `${A}/p2`), { x: 'abcdef==', a: 'shield', at: serverTimestamp() }), 'a shield targets nobody');
  await assertFails(set(ref(db('p3'), `${A}/p3`), { ts: { p2: true }, x: 'abcdef==', a: 'nuke', at: serverTimestamp() }), 'unknown card');
  // a relocate: the owner rewrites the fleet while aiming, only with the card and before locking in
  const F = `fleets/${CODE}/m1`;
  const fleet = { s: '0,0,4,0;2,0,3,1;5,5,3,0;7,0,2,0', at: serverTimestamp() };
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${F}/host`), fleet));
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${F}/p2`), fleet));
  await assertFails(set(ref(db('host'), `${F}/host`), { s: '1,0,4,0;2,0,3,1;5,5,3,0;7,0,2,0', at: serverTimestamp() }), 'already locked in this volley');
  await assertFails(set(ref(db('p2'), `${F}/p2`), { s: '1,0,4,0;2,0,3,1;5,5,3,0;7,0,2,0', at: serverTimestamp() }), 'no relocate card');
  await env.withSecurityRulesDisabled(ctx => remove(ref(ctx.database(), `${A}/host`)));
  await assertFails(set(ref(db('host'), `${F}/host`), { s: '1,0,4,0;2,0,3,1;5,5,3,0', at: serverTimestamp() }), 'a relocate keeps every ship (the same count)');
  await assertSucceeds(set(ref(db('host'), `${F}/host`), { s: '1,0,4,0;2,0,3,1;5,5,3,0;7,0,2,0', at: serverTimestamp() }), 'relocate in hand, not locked in yet');
  // sonar answers: written by the HOST (APP FIXES — the scanned player could have answered any number) while resolving, readable
  // by the shooter alone
  await seed(glRoom({ phase: 'resolve', rk: '4', mode: 'arcade', settings: { mode: 'arcade' }, acts: { p3: { a: 'sonar', t: 'p2', r: 1, c: 1 } }, fire: { host: [{ t: 'p2', r: 0, c: 0 }] } }));
  const S = `glsonar/${CODE}/m1/p3/4`;
  await assertFails(set(ref(db('p2'), S), { n: 0, at: serverTimestamp() }), 'THE SCANNED PLAYER can\'t answer (a lie: 0)');
  await assertFails(set(ref(db('p3'), S), { n: 2, at: serverTimestamp() }), 'the shooter can\'t answer itself');
  await assertSucceeds(set(ref(db('host'), S), { n: 2, at: serverTimestamp() }), 'the host answers');
  await assertFails(set(ref(db('host'), S), { n: 3, at: serverTimestamp() }), 'once');
  await assertSucceeds(get(ref(db('p3'), S)), 'the shooter reads it');
  await assertFails(get(ref(db('p2'), S)), 'nobody else does');
  await assertFails(get(ref(db('host'), `glsonar/${CODE}/m1/p3`)), 'not even the whole branch');
});

// APP FIXES (Grok 4.2): a target's phone could answer "miss" to a hit — the HOST writes every result (it reads the fleets)
test('gridlock resolutions: the HOST only, once, while resolving; calls as in PRISM DROP', async () => {
  await seed(glRoom({ phase: 'resolve', rk: '4', fire: { host: [{ t: 'p2', r: 1, c: 1 }], p2: [{ t: 'host', r: 1, c: 1 }] } }));
  const X = `${R}/glres/m1/4`;
  const res = { r: { p2: [{ h: 1, s: 0 }] }, k: { 0: '1,1,2,0' }, at: serverTimestamp() };
  const miss = { r: { host: [{ h: 0, s: 0 }] }, at: serverTimestamp() };
  await assertFails(set(ref(db('p3'), `${X}/host`), res), 'a bystander can\'t resolve someone\'s board');
  await assertFails(set(ref(db('p2'), `${X}/p2`), miss), 'THE TARGET can\'t write its own result (a lie: "miss")');
  await assertSucceeds(set(ref(db('host'), `${X}/p2`), { ...res, by: 'host' }), 'the host resolves p2\'s board');
  await assertFails(set(ref(db('host'), `${X}/p2`), res), 'once');
  await assertSucceeds(set(ref(db('host'), `${X}/host`), res), 'the host resolves its own board too (from its fleet, like any other)');
  await assertFails(set(ref(db('p2'), `${X}/p3`), res), 'p2 is not the host');
  await seed(glRoom({ phase: 'show', rk: '4', out: { p3: { at: now() - 2000, place: 3, rem: 2 } } }));
  await assertSucceeds(set(ref(db('p3'), `${R}/glcall/m1/p3`), { w: 'host', at: serverTimestamp() }));
  await assertFails(set(ref(db('p2'), `${R}/glcall/m1/p2`), { w: 'host', at: serverTimestamp() }), 'still in: no call');
});

test('CITY 2.0 preview panel: city2/live is read by signed-in visitors, written by the server only', async () => {
  const live = { v: 1, kind: 'preview', state: { force: ['banner'], text: 'HI' }, params: { force: 'banner', text: 'HI' }, label: 'BANNER PLANE “HI”', startAt: now(), until: now() + 1800000, by: 'pmike0000000' };
  await seed({ city2: { live } });
  await assertSucceeds(get(ref(db('anyone'), 'city2/live')));
  await assertFails(get(ref(db(null), 'city2/live')), 'not without signing in');
  await assertFails(get(ref(db('anyone'), 'city2')), 'only the live node is readable');
  for (const [path, v] of [['city2/live', { ...live, state: { force: ['drones'], text: 'PWNED' } }], ['city2/live/state/text', 'PWNED'], ['city2/live/until', now() + 9e9], ['city2/live', null], ['city2/other', 1]]) {
    await assertFails(set(ref(db('anyone'), path), v), path);
  }
  await assertFails(remove(ref(db('anyone'), 'city2/live')));
});

test('profiles + boards: public profiles, private stats and keys, nothing a client can write', async () => {
  const room = lobbyRoom(); room.rooms[CODE].players.host.pid = 'pmike0000000';   // (THE LOCKDOWN PASS — A2 (a): the owner REALLY seated, with the card)
  await seed({
    ...room,
    profiles: { pmike0000000: { n: 'Mike', nk: 'mike', t: '4821', a: 'bolt', c: 'cyan', x: 300, r: 1, at: 1 } },
    uids: { host: 'pmike0000000', p2: 'pp2000000000' },
    seats: { pmike0000000: { code: 'ABCD', uid: 'host', at: 1 }, pp2000000000: { code: 'ABCD', uid: 'p2', at: 1 } },   // (THE CITY POLISH PASS — S8: a room-mate reads a face: both seated in ABCD)
    pstats: { pmike0000000: { xp: 300, g: { cipher: { p: 3, w: 1 } } } },
    ppriv: { pmike0000000: { kh: 'abc', nameAt: 0 } },
    pkeys: { abc: 'pmike0000000' },
    tags: { mike: { 4821: 'pmike0000000' } },
    lb: { 'cipher-wins': { all: { pmike0000000: 1 } } },
    results: { ABCD_m1: { st: 'done' } },
    audit: { a1: { act: 'hide' } },
  });
  // a ROOM-MATE's face: names, tags, emblems (the lobby and chat show them) — THE CITY POLISH PASS (S8): a room-mate, never a stranger
  await assertSucceeds(get(ref(db('p2'), 'profiles/pmike0000000')));
  await assertFails(get(ref(db('nobody'), 'profiles/pmike0000000')), 'S8: a signed-in stranger');
  // BNAME: one profile at a time, signed in; never the whole list (a dump of every typed name), never signed out
  await assertFails(get(ref(db(null), 'profiles/pmike0000000')), 'not without signing in');
  await assertFails(get(ref(db('p2'), 'profiles')), 'never the whole list');
  await assertFails(get(ref(db(null), 'profiles')), 'never the whole list, signed out');
  // private: the device link and the stats are the owner's; keys, tags, private fields, results and the audit log nobody's
  await assertSucceeds(get(ref(db('host'), 'uids/host')));
  await assertFails(get(ref(db('p2'), 'uids/host')));
  await assertSucceeds(get(ref(db('host'), 'pstats/pmike0000000')), 'the owner reads their stats');
  await assertFails(get(ref(db('p2'), 'pstats/pmike0000000')), 'nobody else does');
  for (const path of ['flags', 'ppriv/pmike0000000', 'pkeys', 'pkeys/abc', 'tags/mike', 'lb', 'lb/cipher-wins/all', 'results/ABCD_m1', 'audit', 'rl']) {
    await assertFails(get(ref(db('host'), path)), `read ${path}`);
  }
  // server-write only: no client writes a profile, stats, XP, rank, board entry or link
  const writes = [
    ['profiles/pmike0000000/x', 99999], ['profiles/pmike0000000/r', 4], ['profiles/pmike0000000/n', 'Mikey'], ['profiles/pnew00000000', { n: 'X', t: '1111' }],
    ['uids/host', 'pother000000'], ['uids/p2', 'pmike0000000'], ['pstats/pmike0000000/xp', 1e9], ['pstats/pmike0000000/g/cipher/w', 50],
    ['lb/cipher-wins/all/pmike0000000', 999], ['lb/slip-dist/all/pmike0000000', 1e7], ['pkeys/zzz', 'pmike0000000'], ['ppriv/pmike0000000/opt', true],
    ['tags/mike/1234', 'pmike0000000'], ['results/ABCD_m2', { st: 'done' }], ['audit/x', { act: 'x' }],
  ];
  for (const [path, v] of writes) await assertFails(set(ref(db('host'), path), v), `write ${path}`);
  // a room player node may carry the player's OWN profile id, and nobody else's
  await assertSucceeds(set(ref(db('host'), `${R}/players/host`), { ...player('HOST'), joinedAt: 1, pid: 'pmike0000000' }));
  await assertFails(set(ref(db('p2'), `${R}/players/p2`), { ...player('TWO'), joinedAt: 2, pid: 'pmike0000000' }), 'claiming someone else\'s profile');
  await assertSucceeds(set(ref(db('p2'), `${R}/players/p2`), { ...player('TWO'), joinedAt: 2 }), 'no profile id is fine (the server may be down)');
});

// LOBBY FIXES — ONE ACCOUNT, ONE ROOM: seats/{pid} is the profile's own (its devices read + write it, as themselves); a player node carrying
// the pid is refused while ANOTHER device holds the seat — MOVE HERE takes it, then the old device can't sit back down with the card
test('ONE ACCOUNT, ONE ROOM: the seat is the profile’s own, and one device holds it', async () => {
  const room = lobbyRoom({ grant: { phone2: 1 } });   // (THE LOCKDOWN PASS: the second device came in through the server's join)
  room.uids = { host: 'pmike0000000', phone2: 'pmike0000000', p2: 'pother000000' };
  await seed(room);
  const seat = (uid, code = CODE) => ({ code, uid, at: serverTimestamp() });
  await assertSucceeds(set(ref(db('host'), 'seats/pmike0000000'), seat('host')), 'the profile’s device takes its seat');
  await assertSucceeds(get(ref(db('phone2'), 'seats/pmike0000000')), 'another device of the same profile reads it');
  await assertFails(get(ref(db('p2'), 'seats/pmike0000000')), 'nobody else reads it');
  await assertFails(set(ref(db('p2'), 'seats/pmike0000000'), seat('p2')), 'nobody else takes it');
  await assertFails(set(ref(db('phone2'), 'seats/pmike0000000'), seat('host')), 'a device writes only itself into the seat');
  await assertFails(set(ref(db('host'), 'seats/pmike0000000'), { code: 'ab', uid: 'host', at: serverTimestamp() }), 'a room code is 4 letters');
  await assertFails(set(ref(db('host'), 'seats/pmike0000000'), { ...seat('host'), x: 1 }), 'nothing else in a seat');
  await assertSucceeds(set(ref(db('host'), `${R}/players/host`), { ...player('HOST'), joinedAt: 1, pid: 'pmike0000000' }), 'the seat holder sits with the card');
  // the second device: refused with the card while the seat is the first one's; MOVE HERE = it takes the seat, then sits
  await assertFails(set(ref(db('phone2'), `${R}/players/phone2`), { ...player('LAPTOP'), joinedAt: serverTimestamp(), pid: 'pmike0000000' }), 'a second seat for one profile');
  await assertSucceeds(set(ref(db('phone2'), 'seats/pmike0000000'), seat('phone2')), 'MOVE HERE');
  await assertSucceeds(set(ref(db('phone2'), `${R}/players/phone2`), { ...player('LAPTOP'), joinedAt: serverTimestamp(), pid: 'pmike0000000' }));
  await assertFails(set(ref(db('host'), `${R}/players/host`), { ...player('HOST'), joinedAt: 1, pid: 'pmike0000000' }), 'the old device can’t sit back down with the card');
  await assertSucceeds(remove(ref(db('phone2'), 'seats/pmike0000000')), 'leaving gives the seat back');
  // (THE LOCKDOWN PASS — A2: seat.js#seatConflict — a device reads ITS OWN PROFILE's other seat in a room it isn't in; nobody else's)
  await assertSucceeds(get(ref(db('phone2'), `${R}/players/host`)), 'the same profile\'s other device');
  await assertFails(get(ref(db('stranger'), `${R}/players/host`)), 'a stranger');
  await assertSucceeds(get(ref(db('phone2'), 'rooms/GONE/players/host')), 'a room that is gone reads empty for the profile\'s own seat');
});

test('HIGH STAKES: bets and answers are hidden until the showdown, once each, in their phase', async () => {
  const base = lobbyRoom();
  base.rooms[CODE].players.p3 = { name: 'THREE', color: 'cyan', avatar: 'bolt', joinedAt: 3 };
  base.rooms[CODE].presence.p3 = { online: true, lastSeen: now() };
  base.rooms[CODE].meta.status = 'playing';
  const room = phase => { const r = structuredClone(base); r.rooms[CODE].game = { id: 'stakes', matchId: 'm1', round: 2, rk: '2', phase, participants: { host: true, p2: true, p3: true } }; return r; };
  const B = `hsbet/${CODE}/m1/2`;
  const LK = `${R}/hslock/m1/2`;
  await seed(room('bet'));
  await assertFails(set(ref(db('p2'), `${LK}/p2/b`), serverTimestamp()), 'no lock without the hidden bet behind it');
  await assertSucceeds(set(ref(db('p2'), `${B}/p2/b`), { b: 250, at: serverTimestamp() }), 'a bet, privately');
  await assertFails(set(ref(db('p2'), `${B}/p2/b`), { b: 999, at: serverTimestamp() }), 'once');
  await assertFails(set(ref(db('p3'), `${B}/p2/b`), { b: 1, at: serverTimestamp() }), 'not for someone else');
  await assertFails(set(ref(db('p2'), `${B}/p2/a`), { a: 1, at: serverTimestamp() }), 'no answer while betting');
  await assertSucceeds(set(ref(db('p2'), `${LK}/p2/b`), serverTimestamp()), 'the public lock flag (no amount)');
  await assertFails(set(ref(db('p2'), `${LK}/p2/b`), 250), 'a lock flag carries no amount');
  await assertSucceeds(get(ref(db('p2'), `${B}/p2`)), 'the owner reads their bet');
  await assertFails(get(ref(db('p3'), `${B}/p2`)), 'another player can\'t');
  await assertFails(get(ref(db('host'), B)), 'nor the host, before the showdown');
  await assertFails(get(ref(db('p3'), `${R}/game`)).then(() => get(ref(db('p3'), `hsbet/${CODE}`))), 'nobody reads the whole node');
  await seed(room('q'));
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${B}/p2/b`), { b: 250, at: 1 }));
  await assertFails(set(ref(db('p2'), `${B}/p2/a`), { a: 7, at: serverTimestamp() }), 'answers are 0–3');
  await assertSucceeds(set(ref(db('p2'), `${B}/p2/a`), { a: 2, at: serverTimestamp() }), 'an answer, privately');
  await assertFails(set(ref(db('p2'), `${B}/p2/a`), { a: 1, at: serverTimestamp() }), 'one tap locks it');
  await assertFails(set(ref(db('p3'), `${B}/p3/b`), { b: 100, at: serverTimestamp() }), 'too late to bet');
  await assertFails(get(ref(db('host'), B)), 'still hidden from the host while answering');
  await seed(room('show'));
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${B}/p2`), { b: { b: 250, at: 1 }, a: { a: 2, at: 2 } }));
  await assertSucceeds(get(ref(db('host'), B)), 'the host reads the round to resolve the showdown');
  await assertFails(get(ref(db('p3'), `${B}/p2`)), 'players still can\'t (the results are published in the room)');
  await assertFails(set(ref(db('outsider'), `hsbet/${CODE}/m1/2/outsider/b`), { b: 1, at: serverTimestamp() }), 'not in the match');
});

test('RUMRUNNER: a day log is the owner\'s secret until night, written only during that day; the public flags carry no detail', async () => {
  const base = lobbyRoom();
  base.rooms[CODE].players.p3 = { name: 'THREE', color: 'cyan', avatar: 'bolt', joinedAt: 3 };
  base.rooms[CODE].presence.p3 = { online: true, lastSeen: now() };
  base.rooms[CODE].meta.status = 'playing';
  const room = (phase, day = 4) => { const r = structuredClone(base); r.rooms[CODE].game = { id: 'rum', matchId: 'm1', day, dk: String(day), phase, participants: { host: true, p2: true, p3: true } }; return r; };
  const L = `rrp/${CODE}/m1`;
  const PUB = `${R}/rrpub/m1/4`;
  const log = { ev: { 0: 'bribe' }, a: [['t', 'rum', 20], ['p', 500], ['x', 'p3']], dest: 'docks', at: serverTimestamp() };
  await seed(room('dawn'));
  await assertFails(set(ref(db('p2'), `${L}/p2/4`), log), 'nothing before the day starts');
  await seed(room('day'));
  await assertSucceeds(set(ref(db('p2'), `${L}/p2/4`), log), 'a day log, privately');
  await assertSucceeds(set(ref(db('p2'), `${L}/p2/4`), { ...log, a: [...log.a, ['s', 200]] }), 'rewritten as the day goes on');
  await assertFails(set(ref(db('p2'), `${L}/p2/5`), log), 'not tomorrow\'s');
  await assertFails(set(ref(db('p2'), `${L}/p2/3`), log), 'not yesterday\'s');
  await assertFails(set(ref(db('p3'), `${L}/p2/4`), log), 'not for someone else');
  await assertFails(set(ref(db('p2'), `${L}/p2/4`), { ...log, cash: 1e9 }), 'no made-up fields');
  await assertFails(set(ref(db('p2'), `${L}/p2/4`), { ...log, at: 5 }), 'stamped by the server');
  await assertFails(set(ref(db('outsider'), `${L}/outsider/4`), log), 'not in the match');
  await assertSucceeds(get(ref(db('p2'), `${L}/p2`)), 'the owner reads their own logs (rejoin)');
  await assertFails(get(ref(db('p3'), `${L}/p2`)), 'another player can\'t');
  await assertFails(get(ref(db('host'), L)), 'nor the host, during the day');
  await assertFails(get(ref(db('host'), `${L}/p2/4`)), 'not even one log');
  await assertSucceeds(update(ref(db('p2'), `${PUB}/p2`), { nw: 100 }), 'the net worth alone, as the day goes on');
  await assertSucceeds(set(ref(db('p2'), `${PUB}/p2`), { nw: 12345, done: serverTimestamp() }), 'DONE + the net worth, publicly');
  await assertSucceeds(update(ref(db('p2'), `${PUB}/p2`), { nw: 200 }), 'a later net worth keeps the DONE flag');
  await assertSucceeds(get(ref(db('p3'), `${PUB}/p2/done`)).then(s => { if (!s.exists()) throw new Error('DONE erased'); }), 'DONE is still there');
  const SEC = `rrsec/${CODE}/m1`;
  await assertFails(set(ref(db('p2'), SEC), 'shh'), 'only the host seeds the city');
  await assertSucceeds(set(ref(db('host'), SEC), 'shh'), 'the host writes the city secret once');
  await assertFails(set(ref(db('host'), SEC), 'other'), 'once');
  await assertFails(get(ref(db('p2'), SEC)), 'players never read it');
  await assertSucceeds(get(ref(db('host'), SEC)), 'the host (or a new host) reads it');
  await assertFails(set(ref(db('p2'), `${PUB}/p2`), { nw: 12345, done: serverTimestamp(), dest: 'docks' }), 'the flag never carries the destination');
  await assertFails(set(ref(db('p3'), `${PUB}/p2`), { nw: 1, done: serverTimestamp() }), 'own flag only');
  await assertSucceeds(get(ref(db('p3'), PUB)), 'everyone sees who is done');
  await seed(room('night'));
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${L}/p2/4`), { ...log, at: 1 }));
  await assertFails(set(ref(db('p2'), `${L}/p2/4`), log), 'too late to change the day');
  await assertSucceeds(get(ref(db('host'), L)), 'at night the host reads every log to write tomorrow');
  await assertFails(get(ref(db('p3'), `${L}/p2`)), 'players still can\'t');
  await seed(room('final', 20));
  await assertSucceeds(get(ref(db('host'), L)), 'and after the match, for the books');
  await assertFails(set(ref(db('p2'), `${L}/p2/20`), log), 'no writing after the match');
});

// SHELL 2.0 B2 — MAKE HOST: the host hands meta/hostId to a LIVE, ONLINE, UNKICKED player of the room (+ meta/hostBy = who handed it);
// a hand-off to an offline / kicked / non-player refused; a non-host can't hand it at all; the old self-claims + the room's creation unchanged
test('MAKE HOST: the host hands the room to a live online player only; never to an offline, kicked or outside uid; a non-host never', async () => {
  const room = lobbyRoom({ players: {
    host: { name: 'HOST', color: 'cyan', avatar: 'bolt', joinedAt: 1 }, p2: { name: 'TWO', color: 'magenta', avatar: 'eye', joinedAt: 2 },
    p3: { name: 'THREE', color: 'green', avatar: 'hex', joinedAt: 3 }, p4: { name: 'FOUR', color: 'green', avatar: 'hex', joinedAt: 4 }, p5: { name: 'FIVE', color: 'green', avatar: 'hex', joinedAt: 5 } } });
  room.rooms[CODE].presence = { host: { online: true, lastSeen: now(), v: 2, c: { a: true } }, p2: { online: true, lastSeen: now(), v: 2, c: { b: true } },
    p3: { online: false, lastSeen: now() - 60000, v: 2 }, p4: { online: true, lastSeen: now(), v: 2, c: { d: true } }, p5: { online: true, lastSeen: now() } };
  room.rooms[CODE].kicked = { p4: true };
  await seed(room);
  const M = `${R}/meta`;
  await assertFails(update(ref(db('host'), M), { hostId: 'p3', hostBy: 'host' }), 'to an OFFLINE player');
  await assertFails(update(ref(db('host'), M), { hostId: 'p4', hostBy: 'host' }), 'to a KICKED player');
  await assertFails(update(ref(db('host'), M), { hostId: 'stranger', hostBy: 'host' }), 'to someone NOT in the room');
  await assertFails(update(ref(db('p2'), M), { hostId: 'p5', hostBy: 'p2' }), 'a non-host hands it on');
  await assertFails(set(ref(db('p2'), `${M}/hostId`), 'p5'), '… or writes it for someone else');
  await assertSucceeds(update(ref(db('host'), M), { hostId: 'p5', hostBy: 'host' }), 'the old presence shape, online');
  await assertSucceeds(update(ref(db('p5'), M), { hostId: 'p2', hostBy: 'p5' }), 'the new host hands it on to a live connection');
  await assertFails(update(ref(db('p2'), M), { hostBy: 7 }), 'hostBy is a uid');
  // the gift lock is the server's: a client reads + writes nothing under gifts/
  await assertFails(get(ref(db('p2'), 'gifts/card-gift-enforcer')), 'gifts/ unreadable');
  await assertFails(set(ref(db('p2'), 'gifts/card-gift-enforcer'), { pid: 'x' }), 'gifts/ unwritable');
  await assertFails(set(ref(db('p2'), 'rooms/' + CODE + '/radioCrew/role/p2'), { on: true, at: 1 }), 'the crew stamp is the server\'s');
});

// ---------------------------------------------------------------------------------------------- HE2 — THE HOLD'EM DEALER
// rooms/{CODE}/holdem = the public table (any signed-in reader, written by the server only); hole/{CODE}/{uid} = a seat's own two cards
// (that uid only, never once kicked; server-written); hrec/{CODE} = the server's record — the deck, every card (no rule: the default deny)
function holdemRoom(extra = {}) {
  const r = playingRoom();
  r.rooms[CODE].players.p3 = { name: 'THREE', color: 'green', avatar: 'hex', joinedAt: 3 };
  r.rooms[CODE].holdem = { seq: 3, at: now(), m: { id: '"habc"' }, t: { board: JSON.stringify(['Kc', 'Qd', '5s']) } };   // (HE3 — THE LEAN WIRE's parts)
  r.hole = { [CODE]: { host: { h: 1, c: ['As', 'Ah'] }, p2: { h: 1, c: ['7c', '2d'] }, p3: { h: 1, c: ['9h', '9s'] } } };
  r.hrec = { [CODE]: { seq: 3, due: now() + 20000, j: JSON.stringify({ deck: ['Jh', 'Tc'] }) } };
  Object.assign(r, extra);
  return r;
}

test('HE2 — HOLD\'EM: a phone reads ONLY its own two cards — never another seat\'s, the room\'s whole node, the whole tree or the record', async () => {
  await seed(holdemRoom());
  await assertSucceeds(get(ref(db('p2'), `hole/${CODE}/p2`)));
  await assertFails(get(ref(db('p2'), `hole/${CODE}/host`)), 'another seat\'s cards');
  await assertFails(get(ref(db('p2'), `hole/${CODE}/p3`)));
  await assertFails(get(ref(db('p2'), `hole/${CODE}`)), 'the room\'s private node whole');
  await assertFails(get(ref(db('p2'), 'hole')), 'the whole private tree');
  await assertFails(get(ref(db('host'), `hole/${CODE}/p2`)), 'the host holds no cards');
  await assertFails(get(ref(db('stranger'), `hole/${CODE}/p2`)));
  await assertFails(get(ref(db(null), `hole/${CODE}/p2`)));
  for (const who of ['host', 'p2', 'stranger']) {
    await assertFails(get(ref(db(who), `hrec/${CODE}`)), `${who} reads the server's record`);
    await assertFails(get(ref(db(who), 'hrec')));
    await assertFails(get(ref(db(who), `hrec/${CODE}/due`)));
  }
  // the public table: the room's players (THE LOCKDOWN PASS — A2: no longer any signed-in stranger), never signed out
  await assertSucceeds(get(ref(db('p2'), `${R}/holdem`)));
  await assertFails(get(ref(db('stranger'), `${R}/holdem`)));
  await assertFails(get(ref(db(null), `${R}/holdem`)));
  // reading the whole room tree never reaches the private cards (they live outside rooms/)
  const room = (await get(ref(db('p2'), R))).val();
  assert.ok(!JSON.stringify(room).includes('"As"') && !JSON.stringify(room).includes('"9h"'), 'no other seat\'s card in the room tree');
});

test('HE2 — HOLD\'EM: no client writes the public table, a private node or the record — the host and the owner included', async () => {
  await seed(holdemRoom());
  const fake = { seq: 99, at: now(), j: '{}' };
  for (const who of ['host', 'p2', 'stranger']) {
    await assertFails(set(ref(db(who), `${R}/holdem`), fake), `${who} writes the table`);
    await assertFails(update(ref(db(who), `${R}/holdem`), { seq: 100 }));
    await assertFails(set(ref(db(who), `${R}/holdem/t/turn`), '3'));
    await assertFails(set(ref(db(who), `hole/${CODE}/${who}`), { h: 1, c: ['As', 'Ad'] }), `${who} writes their own cards`);
    await assertFails(set(ref(db(who), `hole/${CODE}/p3`), null));
    await assertFails(set(ref(db(who), `hrec/${CODE}`), { j: '{}' }), `${who} writes the record`);
    await assertFails(set(ref(db(who), `hrec/${CODE}/due`), 0));
  }
  await assertFails(update(ref(db('host'), R), { holdem: fake }), 'the host\'s room update can\'t carry the table');
  await assertFails(update(ref(db('host'), '/'), { [`${R}/game/x`]: 1, [`${R}/holdem`]: fake }), 'nor a multi-path update');
});

test('HE2 — HOLD\'EM: a kicked player reads nothing new — their own private node closes the moment they are kicked', async () => {
  await seed(holdemRoom());
  await assertSucceeds(get(ref(db('p3'), `hole/${CODE}/p3`)));
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/kicked/p3`), true));
  await assertFails(get(ref(db('p3'), `hole/${CODE}/p3`)), 'kicked → their cards closed');
  await assertFails(get(ref(db('p3'), `hole/${CODE}/p2`)));
  await assertSucceeds(get(ref(db('p2'), `hole/${CODE}/p2`)), 'the others are untouched');
});

// ====================================================================================== FR7 FIXES A — Group 4: THE RULES PASS (one re-publish)
test('FR7 FIXES A — C3: meta/activeAt is required + never in the future (a room nobody could delete, all 798 hush words held)', async () => {
  const meta = (extra = {}) => ({ hostId: 'h1', status: 'lobby', createdAt: serverTimestamp(), activeAt: serverTimestamp(), hostBeat: serverTimestamp(), ...extra });
  await ticket('h1', 'WXYZ'); await ticket('h2', 'WXYA'); await ticket('h3', 'WXYB');
  await assertSucceeds(set(ref(db('h1'), 'rooms/WXYZ/meta'), meta()), 'the honest create (every stamp the server\'s now)');
  await assertFails(set(ref(db('h2'), 'rooms/WXYA/meta'), meta({ hostId: 'h2', activeAt: 4102444800000 })), 'an activeAt in 2100');
  const { activeAt: _a, ...noActive } = meta({ hostId: 'h3' }); void _a;
  await assertFails(set(ref(db('h3'), 'rooms/WXYB/meta'), noActive), 'no activeAt at all');
  await assertFails(update(ref(db('h1'), 'rooms/WXYZ/meta'), { activeAt: now() + 3600_000 }), 'pushed into the future later');
  await assertSucceeds(update(ref(db('h1'), 'rooms/WXYZ/meta'), { activeAt: serverTimestamp() }), 'the host\'s stamp at the server\'s now');
});

// (FR7 FIXES A — C4 NOT DONE: the emulator never evaluates `query.endAt` as a comparable value (number or string — probed), so a "stale rooms
// only" rule can't be proved here; an unproved rule could break the idle sweep on the live database. docs/harbor/passes/fr7-fixes-a.md)

test('FR7 FIXES A — C5: what a rule CAN cap — the night record\'s shape, settings + the night memory\'s entries', async () => {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  await seed(r);
  const N = `${R}/night/m9`;
  await assertSucceeds(set(ref(db('host'), N), { g: 'prism', at: serverTimestamp(), p: { host: 3, p2: 2 }, n: { host: 'HOST', p2: 'TWO' }, b: { p2: 1 } }), 'the honest record');
  await assertFails(set(ref(db('host'), `${R}/night/m8`), { g: 'prism', at: serverTimestamp(), p: { host: 99 } }), 'night points 0–3');
  await assertFails(set(ref(db('host'), `${R}/night/m8`), { g: 'prism', at: serverTimestamp(), p: { host: 3 }, junk: 'x'.repeat(5000) }), 'no extra fields');
  await assertFails(set(ref(db('host'), `${R}/night/m8`), { g: 'prism', at: serverTimestamp(), p: { host: 3 }, n: { host: 'x'.repeat(200) } }), 'a name ≤ 24');
  await assertSucceeds(update(ref(db('host'), `${R}/meta/settings`), { overclock: { mode: 'quick' }, holdem: { mode: 'tournament', speed: 'turbo' } }), 'the honest settings');
  await assertSucceeds(update(ref(db('host'), `${R}/meta/settings`), { signal: { hp: 100, cats: { 0: 'music' } } }), 'a list one level down');
  await assertFails(update(ref(db('host'), `${R}/meta/settings`), { prism: { mode: 'x'.repeat(5000) } }), 'a value ≤ 64');
  await assertFails(update(ref(db('host'), `${R}/meta/settings`), { prism: { a: { b: { c: 1 } } } }), 'no deeper nesting');
  await assertSucceeds(update(ref(db('host'), `${R}/meta/used/overclock`), { 'tv-123': true }), 'the night memory');
  await assertFails(update(ref(db('host'), `${R}/meta/used/overclock`), { ['k'.repeat(100)]: true }), 'a key ≤ 64');
});

test('FR7 FIXES A — PD3: an attack\'s key = the sender + its piece `i`, and `i` ≤ the sender\'s saved pieces + 15 — no board, no attacks', async () => {
  await seed(prismRoom());
  const Q = `${R}/prismq/m1`;
  const atk = (i, extra = {}) => ({ f: 'p2', n: 3, g: 4, at: serverTimestamp(), i, ...extra });
  await assertSucceeds(set(ref(db('p2'), `${Q}/p3/p2-41`), atk(41)), 'a real piece (the save says 40 — a save trails a fast player)');
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-42`), atk(41)), 'the key and its i must agree');
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-56`), atk(56)), 'past the saved pieces + 15');
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-30`), { f: 'p2', n: 3, g: 4, at: serverTimestamp() }), 'no i (an old phone) — refused once re-published (its fallback is THE OLD RULES only)');
  // the review's repro: a participant with NO board writes 200 attacks — refused from the first
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/prism/m1/p2`), null));
  await assertFails(set(ref(db('p2'), `${Q}/p3/p2-0`), atk(0)), 'no board, no attacks');
});

test('FR7 FIXES A — OC2 + HOST-GRADED: `doneAt` only together with `done`; the sealed picks `a` (≤ 400)', async () => {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  r.rooms[CODE].game = { id: 'overclock', matchId: 'm3', ci: 2, ck: '2', phase: 'play', participants: { host: true, p2: true } };
  await seed(r);
  const B = `${R}/oc/m3/2/p2`;
  await assertFails(set(ref(db('p2'), B), { p: 0, ok: 0, n: 3, done: false, at: serverTimestamp(), doneAt: serverTimestamp() }), 'the review\'s kept stamp: a doneAt at the start, not done');
  await assertSucceeds(set(ref(db('p2'), B), { p: 1, ok: 1, n: 3, done: false, at: serverTimestamp() }));
  await assertSucceeds(set(ref(db('p2'), B), { p: 3, ok: 3, n: 3, done: true, at: serverTimestamp(), doneAt: serverTimestamp() }), 'the honest finish');
  const O = `seal/${CODE}/oc/m3/2/p2`;
  await assertSucceeds(update(ref(db('p2'), O), { a: '[3,1,0]', at: serverTimestamp() }), 'the picks, sealed');
  await assertFails(update(ref(db('p2'), O), { a: 'x'.repeat(401), at: serverTimestamp() }), 'picks ≤ 400');
  await assertFails(get(ref(db('host'), O)), 'the host reads them only after the unseal');
});

// (FR7 FIXES A's fallbacks were proved on the rules before its re-publish; FR7 FIXES B's per-match prune was REFUSED on the rules as published
//  until THE JAYWALK GO-LIVE PASS (Nov 17): the owner re-published (the review's + CITY F's) and tests/fixtures/rules-live.json = the rules
//  today — so on THE RULES AS PUBLISHED the per-match prune now LANDS (the old match goes, the others stay) and the present board lands)
test('FR7 FIXES B — THE RULES AS PUBLISHED (re-published Nov 17): the per-match prune lands (one match deleted, the other kept); the present board lands', async () => {
  const old = await initializeTestEnvironment({ projectId: 'demo-oldrules-fr7b', database: { rules: readFileSync(fileURLToPath(new URL('../fixtures/rules-live.json', import.meta.url)), 'utf8'), host: '127.0.0.1', port: 9000 } });
  try {
    const odb = uid => old.authenticatedContext(uid).database();
    const oseed = data => old.withSecurityRulesDisabled(ctx => set(ref(ctx.database()), data));
    const r = lobbyRoom({ prism: { mA: { p2: { st: 'out', at: 1 } }, mZ: { p2: { st: 'out', at: 1 } } } });
    r.rooms[CODE].meta.status = 'playing';
    r.rooms[CODE].game = { id: 'overclock', matchId: 'm3', ci: 2, ck: '2', phase: 'play', participants: { host: true, p2: true } };
    await oseed(r);
    await assertSucceeds(update(ref(odb('host'), R), { 'prism/mZ': null }), 'the per-match prune: lands on the published rules (host.js#pruneProofs)');
    const left = (await get(ref(odb('host'), `${R}/prism`))).val();
    assert.ok(left.mA && !left.mZ, 'ONE match deleted — the other kept');
    await assertSucceeds(update(ref(odb('p2'), `${R}/oc/m3/2/p2`), { p: 0, ok: 0, n: 3, done: false, at: serverTimestamp() }), "PRESENT = PROVEN: the board at the challenge's open lands on the published rules");
  } finally { await old.cleanup(); }
});

// JAYWALK H1 — THE PROOF NODE: rooms/{CODE}/jw/{matchId}/{uid} = { go (written ONCE, at GO), c/{i} (the hop log's packed chunks — append
// only), e (the run's end, once) } — the player's own uid, their own match, bounded; never deleted by its player; the host may delete ONE
// match's node (a rematch keeps the just-finished match's — host.js#pruneProofs keeps [previous, new])
test('JAYWALK H1 + H3 + H4 — the jw proof node: GO once, write-once chunks each with the SERVER timestamp, bounded, own uid + own match only; Call the Winner (k) only when out, once; a REMATCH keeps the old node', async () => {
  const room = playingRoom('play');
  room.rooms[CODE].game = { id: 'jaywalk', matchId: 'mm1', phase: 'play', participants: { host: true, p2: true }, playAt: now() - 5000, seed: 's', mode: 'match' };
  room.rooms[CODE].players.p3 = { name: 'THREE', color: 'green', avatar: 'hex', joinedAt: 3 };
  room.rooms[CODE].jw = { mm0: { host: { go: 1 }, p2: { go: 1 } } };   // (S4B — THE LIVE LOCK: the host prunes a tree by HIS OWN old GO in it)
  await seed(room);
  const N = `${R}/jw/mm1/p2`;
  // (THE OLD-CODE GRACE is over — HIGH RISE GO FIX: no date in the rules at all; a GO needs THE STAMP first, as every phone writes it)
  await assertSucceeds(stampAt(db('p2'), `${R}/jw/mm1/t0`), 'THE STAMP first');
  await assertSucceeds(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'GO');
  await assertFails(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'GO is written once');
  await assertFails(set(ref(db('p2'), `${R}/jw/mm1/host/go`), serverTimestamp()), 'never another player\'s node');
  const C = x => ({ s: x, at: serverTimestamp() });   // (H3: a chunk = its packed hops + the SERVER's time it was written)
  await assertFails(set(ref(db('host'), `${N}/c/0`), C('U0')), 'the host never writes a player\'s log');
  await assertFails(set(ref(db('p3'), `${R}/jw/mm1/p3/go`), serverTimestamp()), 'seated but not in the match');
  await assertFails(set(ref(db('p2'), `${R}/jw/mm2/p2/go`), serverTimestamp()), 'only the match that is on');
  await assertFails(set(ref(db('p2'), `${N}/go2`), 1), 'no other field');
  await assertFails(set(ref(db('p2'), N), { go: 1 }), 'never the whole node at once (its leaves only)');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), 'U0U9'), 'H3: never a bare string — a chunk carries its server timestamp');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), { s: 'U0U9' }), '… a chunk without its time');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), { s: 'U0U9', at: now() - 60000 }), '… or with a time of its own choosing (the rules: === now)');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), { s: 'U0U9', at: now() + 60000 }), '… or one from the future');
  await assertSucceeds(set(ref(db('p2'), `${N}/c/0`), C('U0U9')), 'a chunk, stamped by the server');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), C('U0U9R3')), 'a chunk is written ONCE (its time is the time of its hops)');
  await assertFails(set(ref(db('p2'), `${N}/c/0/at`), serverTimestamp()), '… its time is never re-stamped');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), null), 'a chunk is never deleted by its player');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('u0')), 'the packed alphabet only');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('')), 'never an empty chunk');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('U0'.repeat(201))), '≤ 400 characters a chunk');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), { s: 'U0', at: serverTimestamp(), z: 1 }), 'no other field in a chunk');
  await assertFails(set(ref(db('p2'), `${N}/c/10000`), C('U0')), '≤ 10000 chunks');
  await assertFails(set(ref(db('p2'), `${N}/c/x`), C('U0')), 'a numbered chunk');
  await assertSucceeds(update(ref(db('p2'), N), { 'c/1': C('L4'), e: { l: 12, t: 900, w: 'car' } }), 'the last chunk + the end, together');
  await assertFails(set(ref(db('p2'), `${N}/e`), { l: 99, t: 900 }), 'the end is written once');
  await assertFails(set(ref(db('host'), `${R}/jw/mm1/host/e`), { l: -1, t: 0 }), 'a bad end');
  // H4 — CALL THE WINNER: k = { w, at } on the caller's OWN node — only once their own end is there, a player still in, once, the server's time
  await assertFails(update(ref(db('host'), `${R}/jw/mm1/host/k`), { w: 'p2', at: serverTimestamp() }), 'no call before your own end');
  await assertFails(update(ref(db('p2'), `${N}/k`), { w: 'p2', at: serverTimestamp() }), 'never yourself');
  await assertFails(update(ref(db('p2'), `${N}/k`), { w: 'p3', at: serverTimestamp() }), 'only a player in the match');
  await assertFails(update(ref(db('p2'), `${N}/k`), { w: 'host', at: 5 }), 'only the server time');
  await assertFails(update(ref(db('p2'), `${N}/k`), { w: 'host', at: serverTimestamp(), z: 1 }), 'no other field in a call');
  await assertFails(update(ref(db('host'), `${N}/k`), { w: 'host', at: serverTimestamp() }), 'never the call of another player');
  // (THE PROOF PASS: the named player must have a GO of their own — a player with no run is never "still in")
  await assertFails(update(ref(db('p2'), `${N}/k`), { w: 'host', at: serverTimestamp() }), 'the host has no GO yet: not a player to call');
  await assertSucceeds(set(ref(db('host'), `${R}/jw/mm1/host/go`), serverTimestamp()), 'the host GOes');
  await assertSucceeds(update(ref(db('p2'), `${N}/k`), { w: 'host', at: serverTimestamp() }), 'out → the call (the host is still in)');
  await assertFails(update(ref(db('p2'), `${N}/k`), { w: 'host', at: serverTimestamp() }), 'one call');
  await assertFails(remove(ref(db('p2'), N)), 'a player never deletes their proof');
  // a REMATCH started (match mm2): mm1's node — GO + the log — is still there; p2 can't touch it any more; the host prunes only the OLDER one
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { matchId: 'mm2', phase: 'count', playAt: now() + 3000 }));
  const kept = (await get(ref(db('host'), N))).val();
  assert.ok(kept && kept.go > 0 && kept.c[0].s === 'U0U9' && Math.abs(kept.c[0].at - now()) < 60000 && kept.c[1].at >= kept.c[0].at && kept.e.l === 12, 'the just-finished match\'s node survives the next start');
  // (THE PROOF PASS: a leaf hangs on its player's OWN GO + 3 h — never on the game the host writes: a late chunk of the match before still lands)
  // (JAYWALK — THE LOCKDOWN, C2: … never after that player's OWN end — p2 is out; the host, still in, sends his)
  await assertFails(set(ref(db('p2'), `${N}/c/2`), C('U1')), 'C2: nothing after its own end (as hr / ff / sw)');
  await assertSucceeds(set(ref(db('host'), `${R}/jw/mm1/host/c/0`), C('U1')), 'the old match — its node still takes its own player — a late chunk');
  await assertFails(set(ref(db('p2'), `${R}/jw/mm1/host/c/1`), C('U1')), '… never from anyone else');
  await assertFails(update(ref(db('p2'), R), { 'jw/mm0': null }), 'a guest never prunes');
  await assertSucceeds(update(ref(db('host'), R), { 'jw/mm0': null }), 'the host prunes the match before the last (host.js#pruneProofs keeps [mm1, mm2])');
  await assertFails(set(ref(db('host'), `${R}/jw/mm1`), { x: 1 }), 'the host only ever deletes');
  const left = (await get(ref(db('host'), `${R}/jw`))).val();
  assert.deepEqual(Object.keys(left), ['mm1'], 'mm1 kept, mm0 gone');
  // GO in the last 2 s of the count is fine (the phones reach GO a moment before the host's step); earlier is not
  await assertFails(set(ref(db('p2'), `${R}/jw/mm2/p2/go`), serverTimestamp()), 'not before GO');
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { playAt: now() + 500 }));
  await assertSucceeds(stampAt(db('p2'), `${R}/jw/mm2/t0`), 'THE STAMP of the next tree');
  await assertSucceeds(set(ref(db('p2'), `${R}/jw/mm2/p2/go`), serverTimestamp()), 'at GO');
});

// HIGH RISE S4A — THE PROOF NODE: rooms/{CODE}/hr/{matchId}/{uid} — JAYWALK's jw node, mirrored (docs/highrise.md "THE PROOF"): GO once (the
// server's time), the tap log's packed chunks (append only, each stamped by the SERVER, bounded), the end once; the player's own uid + their
// own match only; + stricter than jw: a chunk only AFTER GO and NOTHING after the end. Call the Winner (k) is S4B's — its rule ships now
// (ONE rules change). The host may delete ONE finished match's node, never the live one's.
test('HIGH RISE S4A — the hr proof node: own uid + own match only, GO once, append-only chunks with the SERVER timestamp, bounded, nothing before GO, nothing after the end; never another player\'s node; the host only prunes a finished match', async () => {
  const room = playingRoom('play');
  room.rooms[CODE].game = { id: 'highrise', matchId: 'mm1', phase: 'play', participants: { host: true, p2: true }, playAt: now() - 5000, seed: 's', mode: 'match' };
  room.rooms[CODE].players.p3 = { name: 'THREE', color: 'green', avatar: 'hex', joinedAt: 3 };
  room.rooms[CODE].hr = { mm0: { host: { go: 1 }, p2: { go: 1 } } };   // (S4B — THE LIVE LOCK: the host prunes a tree by HIS OWN old GO in it)
  await seed(room);
  const N = `${R}/hr/mm1/p2`;
  const C = x => ({ s: x, at: serverTimestamp() });   // (a chunk = its packed taps + the SERVER's time it was written)
  await assertFails(set(ref(db('p2'), `${N}/c/0`), C('1c.1k')), 'no chunk before GO');
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 3, t: 400, w: 'miss' }), 'no end before GO');
  // (THE OLD-CODE GRACE is over — HIGH RISE GO FIX: no date in the rules at all; a GO needs THE STAMP first, as every phone writes it)
  await assertSucceeds(stampAt(db('p2'), `${R}/hr/mm1/t0`), 'THE STAMP first');
  await assertFails(set(ref(db('p2'), `${N}/go`), now() - 60000), 'GO is the SERVER\'s time — never one the phone chose');
  await assertSucceeds(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'GO');
  await assertFails(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'GO is written once');
  await assertFails(set(ref(db('p2'), `${N}/go`), null), '… and never taken back');
  await assertFails(set(ref(db('p2'), `${R}/hr/mm1/host/go`), serverTimestamp()), 'never another player\'s node');
  await assertFails(set(ref(db('host'), `${N}/c/0`), C('1c')), 'the host never writes a player\'s log');
  await assertFails(set(ref(db('p3'), `${R}/hr/mm1/p3/go`), serverTimestamp()), 'seated but not in the match');
  await assertFails(set(ref(db('p2'), `${R}/hr/mm2/p2/go`), serverTimestamp()), 'only the match that is on');
  await assertFails(set(ref(db('p2'), `${N}/go2`), 1), 'no other field');
  await assertFails(set(ref(db('p2'), N), { go: 1 }), 'never the whole node at once (its leaves only)');
  // (the fresh-eyes review's gaps) GO + a chunk + the end in ONE update: refused (a chunk needs a GO that is already THERE)
  await assertFails(update(ref(db('host'), `${R}/hr/mm1/host`), { go: serverTimestamp(), 'c/0': { s: '1c', at: serverTimestamp() }, e: { f: 1, t: 30, w: 'miss' } }), 'never GO + a chunk + the end at once');
  await assertFails(set(ref(db('p2'), `${N}/c/01`), { s: '1c', at: serverTimestamp() }), 'no chunk index with a leading zero');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), '1c.1k'), 'never a bare string — a chunk carries its server timestamp');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), { s: '1c.1k' }), '… a chunk without its time');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), { s: '1c.1k', at: now() - 60000 }), '… or with a time of its own choosing (the rules: === now)');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), { s: '1c.1k', at: now() + 60000 }), '… or one from the future');
  await assertSucceeds(set(ref(db('p2'), `${N}/c/0`), C('1c.1k')), 'a chunk, stamped by the server');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), C('1c.1k.2a')), 'a chunk is written ONCE — a past chunk is never rewritten');
  await assertFails(set(ref(db('p2'), `${N}/c/0/s`), '9z'), '… not its string');
  await assertFails(set(ref(db('p2'), `${N}/c/0/at`), serverTimestamp()), '… its time is never re-stamped');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), null), 'a chunk is never deleted by its player');
  await assertFails(set(ref(db('p2'), `${N}/c`), null), '… nor all of them');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('1C')), 'the packed alphabet only (base 36, lower case)');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('1c..2')), '… no empty tap');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('')), 'never an empty chunk');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('1c.'.repeat(140))), '≤ 400 characters a chunk');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), { s: '1c', at: serverTimestamp(), z: 1 }), 'no other field in a chunk');
  await assertFails(set(ref(db('p2'), `${N}/c/10000`), C('1c')), '≤ 10000 chunks');
  await assertFails(set(ref(db('p2'), `${N}/c/x`), C('1c')), 'a numbered chunk');
  await assertFails(update(ref(db('p2'), `${N}/k`), { w: 'host', at: serverTimestamp() }), 'no call before your own end (S4B\'s Call the Winner)');
  await assertFails(set(ref(db('host'), `${R}/hr/mm1/host/e`), { f: -1, t: 0 }), 'a bad end (and no GO)');
  await assertSucceeds(set(ref(db('p2'), `${N}/c/1`), C('2a')), 'the last chunk');
  // (THE LOCKDOWN PASS — A4: THE CHUNK CLOCK — an index never runs ahead of its own clock: 9999 a second after GO is a burst, refused;
  //  the same index 24 minutes after GO is allowed — 7 chunks a second + the judge's slack)
  await assertFails(set(ref(db('p2'), `${N}/c/9999`), C('2b')), 'THE CHUNK CLOCK: index 9999 one second after GO');
  await assertFails(set(ref(db('p2'), `${N}/c/150`), C('2b')), 'THE CHUNK CLOCK: index 150 one second after GO');
  await assertSucceeds(set(ref(db('p2'), `${N}/c/12`), C('2b')), 'a low index any time');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${N}/go`), now() - 25 * 60_000));
  await assertSucceeds(set(ref(db('p2'), `${N}/c/9999`), C('2b')), 'index 9999 is the last one allowed (its clock run)');
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 1000001, t: 400 }), 'a floor past the bound');
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 3, t: 400, w: 'a cause far too long' }), 'a cause past 12 characters');
  // a KICKED player's log still lands (THE PROOF PASS — the review's MUST 2 a: a leaf reads nothing the host writes — a kick flick voids no run)
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/kicked/p2`), true));
  await assertSucceeds(set(ref(db('p2'), `${N}/c/2`), C('1c')), 'kicked mid-run: the chunk still lands');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/kicked/p2`), null));
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 3, t: 400, w: 'miss', claimed: 999 }), 'the end has no other field');
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 3 }), '… and needs its tick');
  await assertSucceeds(update(ref(db('p2'), N), { e: { f: 3, t: 400, w: 'miss' } }), 'the end');
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 200, t: 400 }), 'the end is written once');
  await assertFails(set(ref(db('p2'), `${N}/c/3`), C('1c')), 'NOTHING after the end: no chunk');
  await assertFails(remove(ref(db('p2'), N)), 'a player never deletes their proof');
  await assertFails(remove(ref(db('host'), `${R}/hr/mm1`)), 'the host never deletes the LIVE match\'s tree');
  await assertFails(remove(ref(db('host'), `${R}/hr`)), '… nor the whole hr node while its live match is in it');
  await assertFails(remove(ref(db('host'), N)), '… nor one player\'s node');
  // the SAME match once it is FINAL: the players write nothing more; the host may clear its tree (after the end — as jw)
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { phase: 'final' }));
  await assertFails(set(ref(db('host'), `${R}/hr/mm1/host/go`), serverTimestamp()), 'final: no GO');
  await assertFails(set(ref(db('p2'), `${N}/c/3`), C('1c')), 'final: no chunk');
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { phase: 'play' }));
  // PLAY AGAIN started the next run (match mm2): mm1's node — GO + the log + the end — is still there; its player can't touch it any more
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { matchId: 'mm2', phase: 'play', playAt: now() }));
  const kept = (await get(ref(db('host'), N))).val();
  assert.ok(kept && kept.go > 0 && kept.c[0].s === '1c.1k' && Math.abs(kept.c[0].at - now()) < 60000 && kept.c[1].at >= kept.c[0].at && kept.e.f === 3, 'the just-finished run\'s node survives the next start');
  await assertFails(set(ref(db('p2'), `${N}/c/2`), C('1c')), 'the old match is closed');
  await assertFails(update(ref(db('p2'), R), { 'hr/mm0': null }), 'a guest never prunes');
  await assertSucceeds(update(ref(db('host'), R), { 'hr/mm0': null }), 'the host prunes the match before the last (host.js#pruneProofs)');
  await assertFails(set(ref(db('host'), `${R}/hr/mm1`), { x: 1 }), 'the host only ever deletes');
  assert.deepEqual(Object.keys((await get(ref(db('host'), `${R}/hr`))).val()), ['mm1'], 'mm1 kept, mm0 gone');
  // … and a JAYWALK match never opens the hr node (each game its own)
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { id: 'jaywalk', matchId: 'mm3', phase: 'play' }));
  await assertFails(set(ref(db('p2'), `${R}/hr/mm3/p2/go`), serverTimestamp()), 'hr only while HIGH RISE is the game on');
});

// FREEFALL F4A — THE PROOF NODE: rooms/{CODE}/ff/{matchId}/{uid} — HIGH RISE's hr node, mirrored (docs/freefall.md "THE PROOF"): THE STAMP
// first (always: a new node has no switch-over window), GO once (the server's time), the input log's packed chunks (append only, each
// stamped by the SERVER, bounded — the packed log's own alphabet), a HOLD's way back (h/0 … 2: the SERVER's time, written again at every
// count), the end once; the player's own uid + their own match only; a chunk + a stamp only AFTER GO and NOTHING after the end. Call the
// Winner (k) is F4B's — its rule ships now (ONE rules change). The host may delete ONE finished match's node, never the live one's.
test('FREEFALL F4A — the ff proof node: THE STAMP then GO once, append-only chunks with the SERVER timestamp (the packed log\'s alphabet), a hold\'s stamp = the server\'s time (0 … 2, re-written), nothing before GO, nothing after the end; own uid + own match only; the host only prunes a finished match', async () => {
  const room = playingRoom('play');
  room.rooms[CODE].game = { id: 'freefall', matchId: 'fm1', phase: 'play', participants: { host: true, p2: true }, playAt: now() - 5000, seed: 's', mode: 'match' };
  room.rooms[CODE].players.p3 = { name: 'THREE', color: 'green', avatar: 'hex', joinedAt: 3 };
  room.rooms[CODE].ff = { fm0: { host: { go: 1 }, p2: { go: 1 } } };
  await seed(room);
  const N = `${R}/ff/fm1/p2`, T = `${R}/ff/fm1`;
  const C = x => ({ s: x, at: serverTimestamp() });   // (a chunk = a piece of the packed log + the SERVER's time it was written)
  await assertFails(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'no GO before THE STAMP (a new node: never a tree without one)');
  await assertFails(set(ref(db('p2'), `${T}/t0`), serverTimestamp()), 'the stamp only WITH the room\'s tree counter (THE TREE CAP)');
  await assertFails(stampAt(db('p3'), `${T}/t0`), 'seated but not in the match: no stamp');
  await assertSucceeds(stampAt(db('p2'), `${T}/t0`), 'THE STAMP (t0 + the room\'s tree counter, g = ff)');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), C('.c+2r')), 'no chunk before GO');
  await assertFails(set(ref(db('p2'), `${N}/h/0`), serverTimestamp()), 'no hold stamp before GO');
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 3, t: 400, w: 'red' }), 'no end before GO');
  await assertFails(set(ref(db('p2'), `${N}/go`), now() - 60000), 'GO is the SERVER\'s time — never one the phone chose');
  await assertSucceeds(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'GO');
  await assertFails(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'GO is written once');
  await assertFails(set(ref(db('p2'), `${N}/go`), null), '… and never taken back');
  await assertFails(set(ref(db('p2'), `${R}/ff/fm1/host/go`), serverTimestamp()), 'never another player\'s node');
  await assertFails(set(ref(db('host'), `${N}/c/0`), C('+1')), 'the host never writes a player\'s log');
  await assertFails(set(ref(db('p3'), `${R}/ff/fm1/p3/go`), serverTimestamp()), 'seated but not in the match');
  await assertFails(set(ref(db('p2'), `${R}/ff/fm2/p2/go`), serverTimestamp()), 'only the match that is on');
  await assertFails(set(ref(db('p2'), `${N}/go2`), 1), 'no other field');
  await assertSucceeds(set(ref(db('p2'), `${N}/rs`), 'classic'), 'FIX C — N7: the rule-set leaf, behind GO, before the log');
  await assertFails(set(ref(db('p2'), `${N}/rs`), 'turbo-2'), '… written once');
  await assertFails(set(ref(db('p2'), N), { go: 1 }), 'never the whole node at once (its leaves only)');
  await assertFails(update(ref(db('host'), `${R}/ff/fm1/host`), { go: serverTimestamp(), 'c/0': { s: '+1', at: serverTimestamp() }, e: { f: 1, t: 30, w: 'red' } }), 'never GO + a chunk + the end at once');
  // the chunks
  await assertFails(set(ref(db('p2'), `${N}/c/01`), C('+1')), 'no chunk index with a leading zero');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), '.c+2r'), 'never a bare string — a chunk carries its server timestamp');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), { s: '.c+2r' }), '… a chunk without its time');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), { s: '.c+2r', at: now() - 60000 }), '… or with a time of its own choosing (the rules: === now)');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), { s: '.c+2r', at: now() + 60000 }), '… or one from the future');
  await assertSucceeds(set(ref(db('p2'), `${N}/c/0`), C('.c+2r+1k-3.a-z')), 'a chunk of the packed log (moves: . + - and base 36), stamped by the server');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), C('.c+2r+1k-3.a-z+5')), 'a chunk is written ONCE — a past chunk is never rewritten');
  await assertFails(set(ref(db('p2'), `${N}/c/0/s`), '+9'), '… not its string');
  await assertFails(set(ref(db('p2'), `${N}/c/0/at`), serverTimestamp()), '… its time is never re-stamped');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), null), 'a chunk is never deleted by its player');
  await assertFails(set(ref(db('p2'), `${N}/c`), null), '… nor all of them');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('+1C')), 'the packed alphabet only (lower case)');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('+1 +2')), '… no space');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('+1,+2')), '… nothing outside . + - ! 0-9 a-z');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('')), 'never an empty chunk');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('+1'.repeat(201))), '≤ 400 characters a chunk');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), { s: '+1', at: serverTimestamp(), z: 1 }), 'no other field in a chunk');
  await assertFails(set(ref(db('p2'), `${N}/c/10000`), C('+1')), '≤ 10000 chunks');
  await assertFails(set(ref(db('p2'), `${N}/c/x`), C('+1')), 'a numbered chunk');
  await assertSucceeds(set(ref(db('p2'), `${N}/c/1`), C('+5!8')), 'a chunk with a HOLD (the ! mark)');
  // THE HOLD's way back: h/0 … 2 = the SERVER's time, re-written at every count (the judge reads the last)
  await assertFails(set(ref(db('p2'), `${N}/h/0`), now() - 60000), 'a hold\'s stamp is the SERVER\'s time — never one the phone chose');
  await assertFails(set(ref(db('p2'), `${N}/h/0`), { at: serverTimestamp() }), '… a number only');
  await assertFails(set(ref(db('p2'), `${N}/h/3`), serverTimestamp()), 'three holds a run: h/0 … 2');
  await assertFails(set(ref(db('p2'), `${N}/h/x`), serverTimestamp()), '… a numbered stamp');
  await assertFails(set(ref(db('host'), `${N}/h/0`), serverTimestamp()), 'the host never stamps a player\'s way back');
  await assertSucceeds(set(ref(db('p2'), `${N}/h/0`), serverTimestamp()), 'the way back, stamped');
  await assertSucceeds(set(ref(db('p2'), `${N}/h/0`), serverTimestamp()), '… written again (the page was hidden again in the 3 · 2 · 1): always the server\'s NOW');
  await assertFails(set(ref(db('p2'), `${N}/h/0`), null), '… never taken back');
  await assertFails(update(ref(db('p2'), `${N}/k`), { w: 'host', at: serverTimestamp() }), 'no call before your own end (F4B\'s Call the Winner)');
  // a KICKED player's log still lands (a leaf reads nothing the host writes — a kick flick voids no run)
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/kicked/p2`), true));
  await assertSucceeds(set(ref(db('p2'), `${N}/c/2`), C('.3+1')), 'kicked mid-run: the chunk still lands');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/kicked/p2`), null));
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 1000001, t: 400 }), 'a floor past the bound');
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 3, t: 400, w: 'a cause far too long' }), 'a cause past 12 characters');
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 3, t: 400, w: 'red', claimed: 999 }), 'the end has no other field');
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 3 }), '… and needs its tick');
  await assertSucceeds(update(ref(db('p2'), N), { e: { f: 3, t: 400, w: 'red' } }), 'the end');
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 200, t: 400 }), 'the end is written once');
  await assertFails(set(ref(db('p2'), `${N}/c/3`), C('+1')), 'NOTHING after the end: no chunk');
  await assertFails(set(ref(db('p2'), `${N}/h/1`), serverTimestamp()), '… no hold stamp');
  await assertFails(remove(ref(db('p2'), N)), 'a player never deletes their proof');
  await assertFails(remove(ref(db('host'), `${R}/ff/fm1`)), 'the host never deletes the LIVE match\'s tree');
  await assertFails(remove(ref(db('host'), N)), '… nor one player\'s node');
  // a late GO: past the window after the stamp — refused (the rules read t0)
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${T}/t0`), now() - 6000));
  await assertFails(set(ref(db('host'), `${R}/ff/fm1/host/go`), serverTimestamp()), 'a GO more than 5 s after THE STAMP is no run');
  // the SAME match once it is FINAL: the players write nothing more
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { phase: 'final' }));
  await assertFails(set(ref(db('host'), `${R}/ff/fm1/host/go`), serverTimestamp()), 'final: no GO');
  // PLAY AGAIN started the next run (match fm2): fm1's node — GO + the log + its stamps + the end — is still there, closed
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { matchId: 'fm2', phase: 'play', playAt: now() }));
  const kept = (await get(ref(db('host'), N))).val();
  assert.ok(kept && kept.go > 0 && kept.c[0].s === '.c+2r+1k-3.a-z' && kept.c[1].s === '+5!8' && kept.h[0] >= kept.go && kept.e.f === 3, 'the just-finished run\'s node survives the next start');
  await assertFails(update(ref(db('p2'), R), { 'ff/fm0': null }), 'a guest never prunes');
  await assertSucceeds(update(ref(db('host'), R), { 'ff/fm0': null }), 'the host prunes the match before the last (host.js#pruneProofs)');
  await assertFails(set(ref(db('host'), `${R}/ff/fm1`), { x: 1 }), 'the host only ever deletes');
  // … and a HIGH RISE match never opens the ff node (each game its own)
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { id: 'highrise', matchId: 'fm3', phase: 'play' }));
  await assertFails(stampAt(db('p2'), `${R}/ff/fm3/t0`), 'ff only while FREEFALL is the game on');
});

// FREEFALL F4B — THE MATCH on the ff node. NO RULES-FILE CHANGE: F4A's `ff` block (HIGH RISE's `hr`, mirrored) already took a match — these
// cases pin what the match leans on: the GO window of the count's last 2 s, THE FIRST GO's 5 s, Call the Winner, THE LIVE LOCK.
test('FREEFALL F4B — THE MATCH on the ff node (no rules-file change): the stamp + the GO only in the count\'s last 2 s; a GO more than 5 s after THE STAMP is no run; Call the Winner only after your own end, for a player still in, once, never yourself; THE LIVE LOCK: the host never deletes the tree of a match in its count or in play', async () => {
  const room = playingRoom('play');
  room.rooms[CODE].game = { id: 'freefall', matchId: 'fm7', phase: 'count', participants: { host: true, p2: true, p3: true }, playAt: now() + 9000, seed: '', mode: 'match' };
  room.rooms[CODE].players.p3 = { name: 'THREE', color: 'green', avatar: 'hex', joinedAt: 3 };
  await seed(room);
  const T = `${R}/ff/fm7`, C = x => ({ s: x, at: serverTimestamp() });
  const admin = fn => env.withSecurityRulesDisabled(ctx => fn(ctx.database()));
  await assertFails(stampAt(db('p2'), `${T}/t0`), 'the count has 9 s to go: no stamp yet (the window opens 2 s before its end)');
  await admin(d => set(ref(d, `${R}/game/playAt`), now() + 1500));
  await assertSucceeds(stampAt(db('p2'), `${T}/t0`), 'the count\'s last 2 s: THE STAMP');
  await assertSucceeds(set(ref(db('p2'), `${T}/p2/go`), serverTimestamp()), '… and THE FIRST GO');
  await assertSucceeds(set(ref(db('host'), `${T}/host/go`), serverTimestamp()), 'a second GO inside the window');
  await assertFails(set(ref(db('host'), T), null), 'THE LIVE LOCK: the host never deletes the tree of a match in its COUNT');
  // (the stamp is 6 s old now: the window after it is shut)
  await admin(d => set(ref(d, `${T}/t0`), now() - 6000));
  await assertFails(set(ref(db('p3'), `${T}/p3/go`), serverTimestamp()), 'a GO more than 5 s after THE STAMP is no run (the host who GOes alone and adds the rivals later wins nothing)');
  // play: the log, the end, the call
  await admin(d => update(ref(d, `${R}/game`), { phase: 'play', playAt: now() - 1000 }));
  await assertSucceeds(set(ref(db('p2'), `${T}/p2/c/0`), C('.c+2r+1k')), 'a chunk in play');
  await assertFails(set(ref(db('host'), T), null), 'THE LIVE LOCK: … nor in PLAY');
  await assertFails(update(ref(db('p2'), `${T}/p2/k`), { w: 'host', at: serverTimestamp() }), 'no call before your own end');
  await assertSucceeds(set(ref(db('p2'), `${T}/p2/e`), { f: 4, t: 300, w: 'red' }), 'the end');
  await assertFails(set(ref(db('p2'), `${T}/p2/c/1`), C('+3')), 'nothing after the end');
  await assertFails(update(ref(db('p2'), `${T}/p2/k`), { w: 'p2', at: serverTimestamp() }), 'never a call for yourself');
  await assertFails(update(ref(db('p2'), `${T}/p2/k`), { w: 'p3', at: serverTimestamp() }), 'never for a player with no GO (not in the match)');
  await assertFails(update(ref(db('p2'), `${T}/p2/k`), { w: 'host', at: now() - 5000 }), 'the call\'s time is the SERVER\'s');
  await assertSucceeds(update(ref(db('p2'), `${T}/p2/k`), { w: 'host', at: serverTimestamp() }), 'Call the Winner: a player still falling');
  await assertFails(update(ref(db('p2'), `${T}/p2/k`), { w: 'host', at: serverTimestamp() }), '… once');
  await assertFails(update(ref(db('host'), `${T}/p2/k`), { w: 'host', at: serverTimestamp() }), 'never somebody else\'s call');
  // a HOLD's stamp is the rules' to take (they know no mode) — THE JUDGE refuses a hold in a match by name (tests/freefall-match.test.mjs)
  await assertSucceeds(set(ref(db('host'), `${T}/host/h/0`), serverTimestamp()), '(the rules take a stamp — the judge refuses the hold)');
});

// FR7 FIXES B — A RE-START KEEPS THE LAST MATCH's PROOF: the host may delete ONE match's proof node (prism / oc / ocm / {m}) — a new start keeps
// the previous match's for a late report; nobody else may; a write that isn't a delete is refused
// JAYWALK — THE GO-LIVE REVIEW (the audit): the host could delete `jw` / `jw/{match}` at ANY time — a host on a modified client deletes
// the LIVE match's tree, writes a new GO (a new course for everyone), the honest phones' nodes have no GO → scored "no go", the host
// wins a counted match (solo: the course re-rolled after seeing it). The delete is refused while that match is LIVE (count / play) AFTER
// the write: pruning an older match, ending the match, a new start — all in their own write, as host.js + kit/again.js make them — pass.
test('JAYWALK — THE GO-LIVE REVIEW: the host never deletes the LIVE match\'s proof tree (count / play); older matches, the end, a new start still clear it', async () => {
  for (const phase of ['play', 'count']) {
    const room = playingRoom(phase);
    room.rooms[CODE].game = { id: 'jaywalk', matchId: 'mm1', phase, participants: { host: true, p2: true }, playAt: now() - 5000, seed: 's', mode: 'match' };
    room.rooms[CODE].jw = { mm0: { host: { go: 1 }, p2: { go: 1 } }, mm1: { p2: { go: 2 }, host: { go: 3 } } };
    await seed(room);
    await assertFails(remove(ref(db('host'), `${R}/jw/mm1`)), `${phase}: never the live match's tree`);
    await assertFails(update(ref(db('host'), R), { 'jw/mm1': null }), `${phase}: … in an update either`);
    await assertFails(remove(ref(db('host'), `${R}/jw`)), `${phase}: never the whole jw node while its live match is in it`);
    await assertFails(update(ref(db('host'), R), { jw: null }), `${phase}: … in an update either`);
    await assertFails(remove(ref(db('host'), `${R}/jw/mm1/p2`)), `${phase}: never one player's node`);
    await assertFails(remove(ref(db('p2'), `${R}/jw/mm1`)), 'a guest never');
    await assertSucceeds(update(ref(db('host'), R), { 'jw/mm0': null }), `${phase}: an OLDER match is pruned as before`);
    assert.deepEqual(Object.keys((await get(ref(db('host'), `${R}/jw`))).val()), ['mm1'], 'the live match\'s tree is whole');
  }
  // the match is over (final): its tree may go — the next start, BACK TO THE LOBBY
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { phase: 'final' }));
  await assertSucceeds(remove(ref(db('host'), `${R}/jw/mm1`)), 'after the end the host clears it');
  // … and a LIVE match of ANOTHER game never locks jw (an old tree left behind)
  const other = playingRoom('play'); other.rooms[CODE].jw = { mm9: { host: { go: 1 }, p2: { go: 1 } } };
  await seed(other);
  await assertFails(remove(ref(db('host'), `${R}/jw`)), 'S4B: the WHOLE jw node is never the host\u2019s to delete (no honest client does — host.js keeps the proofs + prunes per match)');
  await assertSucceeds(remove(ref(db('host'), `${R}/jw/mm9`)), 'another game is on: the old jw tree is cleared — per match');
  // a NEW START while a match is live (the host's start writes the new game; the old tree goes in a write of its own): the new match's
  // tree does not exist yet → the clear passes
  const again = playingRoom('play');
  again.rooms[CODE].game = { id: 'jaywalk', matchId: 'mm2', phase: 'count', participants: { host: true, p2: true }, playAt: now() + 3000, seed: 's', mode: 'match' };
  again.rooms[CODE].jw = { mm1: { host: { go: 2 }, p2: { go: 2 } } };
  await seed(again);
  await assertSucceeds(update(ref(db('host'), R), { 'jw/mm1': null }), 'the match before the live one is pruned');
});

test('FR7 FIXES B — the host deletes ONE match\'s proof node (prism / oc / ocm), keeping the others; a guest never', async () => {
  const proof = { prism: { mA: { p2: { st: 'out', at: 1 } }, mZ: { p2: { st: 'out', at: 1 } } }, oc: { mA: { 0: { p2: { done: true } } }, mZ: { 0: { p2: { done: true } } } }, ocm: { mZ: { 0: { p2: '1' } } } };
  await seed(lobbyRoom(proof));
  for (const n of ['prism', 'oc', 'ocm']) {
    await assertFails(update(ref(db('p2'), `${R}`), { [`${n}/mZ`]: null }), `a guest deletes ${n}/mZ`);
    await assertSucceeds(update(ref(db('host'), `${R}`), { [`${n}/mZ`]: null }), `the host deletes ${n}/mZ`);
    await assertFails(set(ref(db('host'), `${R}/${n}/mA`), { x: 1 }), `the host writes into ${n}/mA`);
  }
  const left = (await get(ref(db('host'), `${R}/prism`))).val();
  assert.ok(left.mA && !left.mZ, 'the previous match kept, the older one gone');
});

// THE BEFORE-LAUNCH PASS — THE REPORT LOCK (console-fix.md item 6): a host-graded match's boards are the server's evidence while its report is
// pending — never the room's own match, never within 10 min of its night record, never the whole node; the OVERCLOCK seal (its sealed picks)
// is never wiped while an OVERCLOCK match is the room's game
test('THE BEFORE-LAUNCH PASS — THE REPORT LOCK: prism / oc / ocm {match} never the room’s own match or within 10 min of its night record, never the whole node; the OVERCLOCK seal kept', async () => {
  const proof = { prism: { mA: { p2: { st: 'out', at: 1 } }, mF: { p2: { st: 'out', at: 1 } }, mO: { p2: { st: 'out', at: 1 } } }, oc: { mA: { 0: { p2: { done: true } } }, mF: { 0: { p2: { done: true } } } }, ocm: { mA: { 0: { p2: '1' } } } };
  const room = lobbyRoom(proof);
  room.rooms[CODE].meta.status = 'playing';
  room.rooms[CODE].game = { id: 'overclock', matchId: 'mA', phase: 'final', participants: { host: true, p2: true } };
  room.rooms[CODE].night = { mA: { g: 'overclock', at: now() - 5000, p: { host: 3, p2: 2 } }, mF: { g: 'prism', at: now() - 120_000, p: { host: 3, p2: 2 } }, mO: { g: 'prism', at: now() - 3600_000, p: { host: 3, p2: 2 } } };
  room.seal = { [CODE]: { oc: { mA: { 0: { p2: { a: '[1]', at: 1 } } } } } };
  await seed(room);
  for (const n of ['prism', 'oc', 'ocm']) {
    await assertFails(update(ref(db('host'), R), { [`${n}/mA`]: null }), `${n}: the room’s own match (its final up) — never`);
    await assertFails(remove(ref(db('host'), `${R}/${n}`)), `${n}: never the whole node`);
  }
  await assertFails(update(ref(db('host'), R), { 'prism/mF': null }), 'a match 2 minutes after its night record — its report may still be on its way');
  await assertFails(update(ref(db('host'), R), { 'oc/mF': null }), '…the same for OVERCLOCK’s boards');
  await assertSucceeds(update(ref(db('host'), R), { 'prism/mO': null }), 'an hour after its night record: the host’s to clear');
  await assertFails(update(ref(db('p2'), R), { 'prism/mO': null }), 'a guest never');
  await assertFails(remove(ref(db('host'), `seal/${CODE}`)), 'the OVERCLOCK seal while its match is the room’s game: kept (the server’s re-grade reads it)');
  // the room moved on (a PRISM DROP start, the old match out of the game): mA's boards still locked by its night record, the seal free
  await seed({ ...room, rooms: { [CODE]: { ...room.rooms[CODE], game: { id: 'prism', matchId: 'mB', phase: 'count', participants: { host: true, p2: true } } } } });
  await assertFails(update(ref(db('host'), R), { 'prism/mA': null }), 'the last match 5 s after its night record — locked');
  await assertSucceeds(remove(ref(db('host'), `seal/${CODE}`)), 'the seal, once no OVERCLOCK match is the room’s game');
});

// PRISM WRAP (the Nov 20 host audit's item 4 — the rule itself came with THE REPORT LOCK, Nov 22, and is live): the host deletes a PRISM match's
// boards only when it is NOT the room's game — in every phase of the live match, whole or one player's, alone or beside another write
test('PRISM WRAP — the host never deletes the LIVE match’s boards: every phase, whole / one player’s / inside a bigger update; an old match’s (no fresh night record) goes; the next start may clear it', async () => {
  for (const phase of ['count', 'play', 'end', 'final']) {
    await seed(prismRoom({ phase }));
    await assertFails(remove(ref(db('host'), `${R}/prism/m1`)), `${phase}: the match's boards`);
    await assertFails(remove(ref(db('host'), `${R}/prism/m1/p2`)), `${phase}: one rival's board`);
    await assertFails(remove(ref(db('host'), `${R}/prism`)), `${phase}: the whole node`);
    await assertFails(update(ref(db('host'), R), { 'prism/m1': null, 'game/phase': 'final' }), `${phase}: beside a move of the phase`);
    await assertFails(set(ref(db('host'), `${R}/prism/m1/p2/sc`), 1), `${phase}: never a rival's score`);
  }
  await seed(prismRoom());
  await assertSucceeds(update(ref(db('host'), R), { 'prism/m0': null }), 'another match (nothing there): the host\'s');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/prism/m0`), { p2: { st: 'out', at: 1 } }));
  await assertFails(update(ref(db('p2'), R), { 'prism/m0': null }), 'a guest never');
  await assertSucceeds(update(ref(db('host'), R), { 'prism/m0': null }), 'an old match with no fresh night record: the host\'s to clear');
});

// THE BEFORE-LAUNCH PASS — THE FRESH-EYES REVIEW: a PRISM out is never future-dated (H2), OVERCLOCK's challenge start is the SERVER's (H4), an
// OVERCLOCK board closes at its challenge's unseal (H5)
test('THE BEFORE-LAUNCH PASS — game/out/{uid}/at ≤ now + 5 s · game/ps/{ci} = the server\u2019s now (kept, never moved) · an OVERCLOCK board closed at the unseal', async () => {
  const r = lobbyRoom();
  r.rooms[CODE].meta.status = 'playing';
  r.rooms[CODE].game = { id: 'overclock', matchId: 'm5', ci: 1, ck: '1', phase: 'play', participants: { host: true, p2: true } };
  await seed(r);
  await assertSucceeds(update(ref(db('host'), `${R}/game`), { 'out/p2': { at: now(), place: 2 } }), 'an honest out: the host\u2019s now');
  await assertFails(update(ref(db('host'), `${R}/game`), { 'out/p2': { at: now() + 60_000, place: 2 } }), 'never future-dated');
  await assertFails(update(ref(db('host'), `${R}/game`), { 'out/p2': { at: 'later', place: 2 } }), 'a number');
  await assertSucceeds(update(ref(db('host'), `${R}/game`), { 'ps/1': serverTimestamp() }), 'the start: the server\u2019s time');
  await assertFails(update(ref(db('host'), `${R}/game`), { 'ps/2': now() - 30_000 }), 'never a time of his own');
  await assertFails(update(ref(db('host'), `${R}/game`), { 'ps/1': now() + 1 }), 'never moved');
  const prog = (p, ok, done) => ({ p, ok, n: 4, done, at: serverTimestamp(), ...(done ? { doneAt: serverTimestamp() } : {}) });
  await assertSucceeds(set(ref(db('p2'), `${R}/oc/m5/1/p2`), prog(1, 1, false)), 'a board in play');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game/unseal/oc`), '1'));
  await assertFails(set(ref(db('p2'), `${R}/oc/m5/1/p2`), prog(2, 2, false)), 'unsealed: the board is closed (the host graded what was there)');
});

// DAILY A — JAYWALK's DAILY PROOF NODE: dly/jaywalk/{day}/w/{uid}/{try} = { go, z (server-written at START), c/{i} = { s, at: the SERVER's
// time } (append-only), e (the phone's end — a server time) }. Own uid only · append-only chunks · server timestamps · nothing before go /
// after z (the try's window — its day) / once e is set · try index 0 … 2 only · the phone never opens a try (go / z) and never reads.
test('DAILY A — JAYWALK daily proof node: own uid, append-only server-stamped chunks, nothing once e is set or past z, no 4th try, never opened by a phone', async () => {
  const D = 'dly/jaywalk/d20261118/w', t0 = now() - 5000;
  await seed({ dly: { jaywalk: { d20261118: { w: {
    u1: { 0: { go: t0, z: t0 + 395000 }, 1: { go: t0 - 900000, z: t0 - 500000 }, 2: { go: t0 + 60000, z: t0 + 455000 } },
    u2: { 0: { go: t0, z: t0 + 395000 } },
  } } } } });
  const chunk = s => ({ s, at: serverTimestamp() });
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/c/0`), chunk('U0R3')), 'a chunk on its own open try');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/c/1`), chunk('U9')), 'the next chunk');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/1`), chunk('U9L2')), 'append-only: a chunk is never rewritten');
  await assertFails(remove(ref(db('u1'), `${D}/u1/0/c/0`)), 'a chunk is never deleted');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/2`), { s: 'U4', at: now() }), 'a CLIENT timestamp is refused (the server\'s only)');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/2`), { s: 'X4', at: serverTimestamp() }), 'not a packed hop string');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/2`), { s: 'U4', at: serverTimestamp(), l: 99 }), 'no other field (a phone never claims lanes)');
  await assertFails(set(ref(db('u1'), `${D}/u2/0/c/0`), chunk('U0')), 'never another player\'s node');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/c/0`), chunk('U0')), 'past z (the try\'s window — its day — is over)');
  await assertFails(set(ref(db('u1'), `${D}/u1/2/c/0`), chunk('U0')), 'before go');
  await assertFails(set(ref(db('u1'), `${D}/u1/3/c/0`), chunk('U0')), 'no 4th try (index 0 … 2)');
  await assertFails(set(ref(db('u1'), `${D}/u1/5/go`), serverTimestamp()), 'a phone never opens a try');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/go`), serverTimestamp()), 'a phone never moves its GO');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/z`), t0 + 999999), 'nor its z');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/e`), now()), 'the end = a SERVER time');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/e`), serverTimestamp()), 'the phone ends its try (FINISH, hidden, refreshed)');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/e`), serverTimestamp()), 'once');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/2`), chunk('U3')), 'nothing after the try\'s end (FINISH)');
  await assertFails(get(ref(db('u1'), `${D}/u1/0`)), 'never read by a phone (server-only — the rules\' default deny)');
  await assertFails(get(ref(db('u1'), 'dly/jaywalk/d20261118/p')), 'the records: server-only');
  await assertFails(set(ref(db('u1'), 'dly/jaywalk/d20261118/r/pAAAAAAAAAAA'), 999), 'the day\'s score: server-only');
  await assertFails(set(ref(db(null), `${D}/u1/0/c/2`), chunk('U3')), 'signed out: nothing');
});

// JAYWALK — THE LOCKDOWN (D6 — THE DAILY WRITE BOUND, the review's D6): a try's node ≤ 2,400 chunks (keys 0 … 2399) × 200 characters a chunk —
// the biggest honest try measured: 1,790 chunks · 118 characters (docs/games/passes/jaywalk-lockdown.md); the server refuses past either too
test('JAYWALK — THE LOCKDOWN, D6: a daily try\'s chunk keys 0 … 2399, ≤ 200 characters a chunk — past either refused', async () => {
  const D = 'dly/jaywalk/d20261215/w', t0 = now() - 300_000;   // (a try 5 min in: THE CHUNK CLOCK takes a 2xxx key from 219 s)
  await seed({ dly: { jaywalk: { d20261215: { w: { u1: { 0: { go: t0, z: t0 + 1_900_000 } } } } } } });
  const chunk = s => ({ s, at: serverTimestamp() });
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/c/0`), chunk('U9'.repeat(100))), '200 characters: taken');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/1`), chunk('U9'.repeat(100) + 'L')), '201 characters: refused');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/1`), chunk('U9'.repeat(200))), '400 characters (the old bound): refused');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/c/1999`), chunk('U9')), 'key 1999: taken');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/c/2399`), chunk('U9')), 'key 2399 (the 2,400th chunk): taken');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/2400`), chunk('U9')), 'key 2400: refused');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/9999`), chunk('U9')), 'key 9999 (the old bound): refused');
});

// GLOW WORDS DAILY A — THE PROOF NODE: dly/glow/{day}/w/{uid} = { go, z, p (server-written at START), c/{i} = { s: THE CHUNK (js/games/glow/
// rules.js — WORD.PATH.T, comma-separated), at: the SERVER's time }, e } — ONE run a day (no try index), never read by a phone
test('GLOW WORDS DAILY A — the proof node: own uid, append-only server-stamped word chunks, nothing before go / past z / after e, never read', async () => {
  const D = 'dly/glow/d20261215/w', t0 = now() - 5000;
  await seed({ dly: { glow: { d20261215: { b: { g: 'ABCDEFGHIJKLMNOP' }, w: {
    u1: { go: t0, z: t0 + 110000, p: 'pAAAAAAAAAAA' },
    u2: { go: t0, z: t0 + 110000 },
    u3: { go: t0 - 900000, z: t0 - 790000 },
    u4: { go: t0 + 60000, z: t0 + 170000 },
    u6: { go: now() - 60000, z: now() + 50000 },
  } } } } });
  const chunk = s => ({ s, at: serverTimestamp() });
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/c/0`), chunk('GLOW.0154.c')), 'a word on its own open run');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/c/1`), chunk('NEON.fed9.1k,QUEEN.0123.2a')), 'several words in one chunk (THE DROPPED SIGNAL)');
  await assertFails(set(ref(db('u1'), `${D}/u1/c/1`), chunk('GLOWS.01542.q')), 'append-only: a chunk is never rewritten');
  await assertFails(remove(ref(db('u1'), `${D}/u1/c/0`)), 'never deleted');
  await assertFails(set(ref(db('u1'), `${D}/u1/c/2`), { s: 'GLOW.0154.c', at: now() }), 'a CLIENT timestamp is refused');
  for (const bad of ['glow.0154.c', 'GO.01.c', 'GLOW.0154', 'GLOW.01g4.c', 'GLOW.0154.c,', 'GLOW 0154 c'])
    await assertFails(set(ref(db('u1'), `${D}/u1/c/2`), chunk(bad)), `not a chunk: "${bad}"`);
  await assertFails(set(ref(db('u1'), `${D}/u1/c/2`), chunk(Array(14).fill('ABCDEFGHIJKLMNOP.0123456789abcdef.zzz').join(','))), 'too long');
  await assertFails(set(ref(db('u1'), `${D}/u1/c/2`), { s: 'GLOW.0154.c', at: serverTimestamp(), p: 99 }), 'no other field (a phone never claims points)');
  // (THE SERVER-REVIEW PASS — D6, THE WRITE BOUND: ≤ 12 words a chunk (rules.js#CHUNK_MAX), keys 0…399 (glow-run.js#CHUNKS_MAX) — an oversized
  //  body is refused, never stored; an honest RECORD-size run (254 words — the biggest grid in 20,000 days — one a chunk) lands whole)
  await assertFails(set(ref(db('u1'), `${D}/u1/c/2`), chunk(Array(13).fill('ABC.012.c').join(','))), '13 words in one chunk (was: any number under 480 characters)');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/c/2`), chunk(Array(12).fill('ABC.012.c').join(','))), '12 words in one chunk (THE DROPPED SIGNAL\'s most)');
  await assertFails(set(ref(db('u6'), `${D}/u6/c/400`), chunk('GLOW.0154.c')), 'key 400: past CHUNKS_MAX (its clock had come)');
  await assertFails(set(ref(db('u6'), `${D}/u6/c/1000`), chunk('GLOW.0154.c')), 'key 1000 (was allowed from GO + 97 s)');
  for (let i = 0; i < 254; i++) await assertSucceeds(set(ref(db('u6'), `${D}/u6/c/${i}`), chunk(`GLOW.0154.${i.toString(36)}`)), `the record-size run: chunk ${i}`);
  await assertSucceeds(set(ref(db('u6'), `${D}/u6/c/399`), chunk('GLOW.0154.c')), 'key 399: the last one');
  await assertFails(set(ref(db('u1'), `${D}/u2/c/0`), chunk('GLOW.0154.c')), 'never another player’s node');
  await assertFails(set(ref(db('u3'), `${D}/u3/c/0`), chunk('GLOW.0154.c')), 'past z (the run’s window is over)');
  await assertFails(set(ref(db('u4'), `${D}/u4/c/0`), chunk('GLOW.0154.c')), 'before go');
  await assertFails(set(ref(db('u1'), `${D}/u1/c/x`), chunk('GLOW.0154.c')), 'a chunk index is a number');
  await assertFails(set(ref(db('u5'), `${D}/u5/go`), serverTimestamp()), 'a phone never opens a run');
  await assertFails(set(ref(db('u1'), `${D}/u1/go`), serverTimestamp()), 'a phone never moves its GO');
  await assertFails(set(ref(db('u1'), `${D}/u1/z`), t0 + 999999), 'nor its z');
  await assertFails(set(ref(db('u1'), `${D}/u1/p`), 'pBBBBBBBBBBB'), 'nor its profile');
  await assertFails(set(ref(db('u1'), `${D}/u1/e`), now()), 'the end = a SERVER time');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/e`), serverTimestamp()), 'the phone ends its run');
  await assertFails(set(ref(db('u1'), `${D}/u1/e`), serverTimestamp()), 'once');
  await assertFails(set(ref(db('u1'), `${D}/u1/c/2`), chunk('GLOW.0154.c')), 'nothing after the run’s end');
  await assertFails(get(ref(db('u1'), `${D}/u1`)), 'never read by a phone');
  await assertFails(get(ref(db('u1'), 'dly/glow/d20261215/b')), 'THE DAY (the grid) — server-only, never readable before START');
  await assertFails(get(ref(db('u1'), 'dly/glow/d20261215/p')), 'the records: server-only');
  await assertFails(set(ref(db('u1'), 'dly/glow/d20261215/rj/pAAAAAAAAAAA'), 1), 'a REJECTED mark: server-only');
  await assertFails(set(ref(db(null), `${D}/u1/c/3`), chunk('GLOW.0154.c')), 'signed out: nothing');
});

// HIGH RISE DAILY A — THE HELD RUN's LEG NODES: dly/highrise/{day}/w/{uid}/{leg} = { go, z (server-written at START — a fresh run's leg 0, a
// hold's next leg), c/{i} = { s, at: the SERVER's time } (append-only, the packed taps), e (closed: the phone's end, or the SERVER's at the
// next hold) }. Own uid only · append-only chunks · server timestamps · nothing before go / after z / once e is set (FIN, the next hold) · the
// phone never opens a leg (no second run, no hold of its own: the server opens them — leg 0 … 6 = the run + 3 holds + THE ROOM WINS' 3) ·
// never read by a phone.
test('HIGH RISE DAILY A — the held run\'s leg nodes: own uid, append-only server-stamped tap chunks, nothing after e (FIN / the next hold) or past z, no leg a phone opens, no 8th leg', async () => {
  const D = 'dly/highrise/d20261121/w', t0 = now() - 5000;
  await seed({ dly: { highrise: { d20261121: { w: {
    u1: { 0: { go: t0 - 60000, z: t0 + 400000, e: t0 - 1000 }, 1: { go: t0, z: t0 + 395000 }, 2: { go: t0 - 900000, z: t0 - 500000 }, 3: { go: t0 + 60000, z: t0 + 455000 }, 7: { go: t0, z: t0 + 395000 } },
    u2: { 0: { go: t0, z: t0 + 395000 } },
  } } } } });
  const chunk = s => ({ s, at: serverTimestamp() });
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/1/c/0`), chunk('1c')), 'a tap chunk on its own open leg');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/1/c/1`), chunk('2a.1k')), 'the next chunk (two taps)');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/c/1`), chunk('2b')), 'append-only: a chunk is never rewritten');
  await assertFails(remove(ref(db('u1'), `${D}/u1/1/c/0`)), 'a chunk is never deleted');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/c/2`), { s: '1c', at: now() }), 'a CLIENT timestamp is refused (the server\'s only)');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/c/2`), chunk('U4')), 'not a packed tap string');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/c/2`), chunk('01')), 'not canonical (a leading zero)');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/c/2`), { s: '1c', at: serverTimestamp(), f: 200 }), 'no other field (a phone never claims floors)');
  await assertFails(set(ref(db('u1'), `${D}/u2/0/c/0`), chunk('1c')), 'never another player\'s node');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/0`), chunk('1c')), 'nothing on a CLOSED leg (the server closed it at the next hold — a queued tap from before the hold never lands)');
  await assertFails(set(ref(db('u1'), `${D}/u1/2/c/0`), chunk('1c')), 'past z (the leg\'s window — its day — is over)');
  await assertFails(set(ref(db('u1'), `${D}/u1/3/c/0`), chunk('1c')), 'before go (the 3 · 2 · 1)');
  await assertFails(set(ref(db('u1'), `${D}/u1/7/c/0`), chunk('1c')), 'no 8th leg (index 0 … 6: the run + 3 holds + 3 free room holds)');
  await assertFails(set(ref(db('u1'), `${D}/u1/4/go`), serverTimestamp()), 'a phone never opens a leg (no second run, no hold of its own)');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/go`), serverTimestamp()), 'a phone never moves its GO');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/z`), t0 + 999999), 'nor its z');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/t`), 0), 'nor a leg\'s tick (the record\'s, server-only)');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/e`), now()), 'the end = a SERVER time');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/1/e`), serverTimestamp()), 'the phone ends its run (FIN — the out, THE MOTHERSHIP, a hide with no hold left)');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/e`), serverTimestamp()), 'once');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/c/2`), chunk('1c')), 'nothing after FIN');
  await assertFails(get(ref(db('u1'), `${D}/u1/1`)), 'never read by a phone (server-only — the rules\' default deny)');
  await assertFails(get(ref(db('u1'), 'dly/highrise/d20261121/p')), 'the records: server-only');
  await assertFails(set(ref(db('u1'), 'dly/highrise/d20261121/p/pAAAAAAAAAAA/room'), 1), 'a free hold is never the phone\'s (THE ROOM WINS: the server checks the room)');
  await assertFails(set(ref(db('u1'), 'dly/highrise/d20261121/r/pAAAAAAAAAAA'), 200e8), 'the day\'s score: server-only');
  await assertFails(set(ref(db(null), `${D}/u1/1/c/2`), chunk('1c')), 'signed out: nothing');
});

// HIGH RISE — THE SECURITY PASS (Dec 17 — D1 + D6; docs/highrise.md "THE HOLD MARK" + "THE WRITE BOUND"): a leg's chunks are bounded — keys
// 0 … 1999, ≤ 120 characters, a tap ≤ 3 characters — and THE HOLD MARK ('1' + five, the leg's LAST token) rides them; a chunk that is ONLY the
// mark may land from the leg's opening (a hide in the 3 · 2 · 1: GO − 4 s), a tap never before GO.
test('HIGH RISE — THE SECURITY PASS: the daily leg\'s chunks bounded (keys 0 … 1999, 120 characters, a tap ≤ 3 characters); THE HOLD MARK last, alone from GO − 4 s', async () => {
  const D = 'dly/highrise/d20261218/w', t0 = now();
  await seed({ dly: { highrise: { d20261218: { w: {
    u1: { 0: { go: t0 - 400_000, z: t0 + 400_000 }, 1: { go: t0 + 2500, z: t0 + 400_000 }, 2: { go: t0 + 9000, z: t0 + 400_000 }, 3: { go: t0 - 400_000, z: t0 + 400_000 }, 4: { go: t0 - 5000, z: t0 + 400_000 } },
  } } } } });
  const chunk = s => ({ s, at: serverTimestamp() });
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/c/0`), chunk('1c.8k.84')), 'taps of up to 2 characters (a floor is never past 292 ticks)');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/c/1`), chunk('zz9')), 'a 3-character tap (the margin)');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/2`), chunk('1zz9')), 'a 4-character tap: never a floor\'s gap');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/2`), chunk(`${'1c.'.repeat(40)}1c`)), '121 characters: past THE WRITE BOUND');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/c/2`), chunk(`${'1c.'.repeat(39)}1c`)), '119 characters (40 taps): fine');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/c/3`), chunk('1c.10002s')), 'THE HOLD MARK as the chunk\'s last token');
  await assertFails(set(ref(db('u1'), `${D}/u1/3/c/0`), chunk('10002s.1c')), 'a mark is never before a tap in its chunk');
  await assertFails(set(ref(db('u1'), `${D}/u1/3/c/0`), chunk('20002s')), 'a 6-character token that is not a mark');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/1/c/0`), chunk('100000')), 'a hide in the 3 · 2 · 1: THE HOLD MARK (tick 0) before the GO');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/c/1`), chunk('1c')), '… a TAP never before the GO');
  await assertFails(set(ref(db('u1'), `${D}/u1/2/c/0`), chunk('100000')), 'the mark not before the leg\'s opening (GO − 4 s)');
  await assertFails(set(ref(db('u1'), `${D}/u1/3/c/2000`), chunk('1c')), 'key 2000: past THE WRITE BOUND');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/3/c/1999`), chunk('1c')), 'key 1999 (its own clock: 139 s after GO — the hole is the judge\'s)');
  await assertFails(set(ref(db('u1'), `${D}/u1/4/c/1000`), chunk('1c')), 'THE CHUNK CLOCK still: key 1000 not 5 s after GO');
});

// THE SIDEWAYS DAILY A — A TRY's PROOF NODE: dly/sideways/{day}/w/{uid}/{try} = { go, z, rs, p, h/{k} (each way back) — server-written at START;
// c/{i} = { s, at: the SERVER's time } (append-only, SIDEWAYS' packed log), e (the phone's end — once), x (the SERVER's close) }. Own uid only ·
// nothing before go / after z / once e is set · tries 0 … 2 · a phone never stamps a way back (h), never moves go / z · never read by a phone.
test('THE SIDEWAYS DAILY A — a try\'s ONE proof node: own uid, append-only server-stamped chunks, nothing before go / past z / after e, no way back a phone stamps, no 4th try', async () => {
  const D = 'dly/sideways/d20261216/w', t0 = now() - 5000;
  await seed({ dly: { sideways: { d20261216: { w: {
    u1: { 0: { go: t0, z: t0 + 900000, rs: 'v12', p: 'pAAAAAAAAAAA' }, 1: { go: t0 + 60000, z: t0 + 960000, p: 'pAAAAAAAAAAA' }, 2: { go: t0 - 900000, z: t0 - 500000, p: 'pAAAAAAAAAAA' }, 3: { go: t0, z: t0 + 900000, p: 'pAAAAAAAAAAA' } },
    u2: { 0: { go: t0, z: t0 + 900000, p: 'pBBBBBBBBBBB' } },
    u3: { 0: { go: t0, z: t0 + 900000, p: 'pCCCCCCCCCCC', e: t0 + 1000, x: 'end' } },
  } } } } });
  const chunk = s => ({ s, at: serverTimestamp() });
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/c/0`), chunk('-2a.5')), 'a chunk on its own open try');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/c/1`), chunk('+3!4')), 'the next (a move + the hold)');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/1`), chunk('+2')), 'append-only');
  await assertFails(remove(ref(db('u1'), `${D}/u1/0/c/0`)), 'never deleted');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/2`), { s: '+1', at: now() }), 'a CLIENT timestamp is refused');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/2`), chunk('U4')), 'not the packed log\'s alphabet');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/2`), { s: '+1', at: serverTimestamp(), c: 600 }), 'no other field (a phone never claims corners)');
  await assertFails(set(ref(db('u1'), `${D}/u2/0/c/0`), chunk('+1')), 'never another player\'s node');
  await assertFails(set(ref(db('u1'), `${D}/u1/1/c/0`), chunk('+1')), 'before go (the 3 · 2 · 1)');
  await assertFails(set(ref(db('u1'), `${D}/u1/2/c/0`), chunk('+1')), 'past z');
  await assertFails(set(ref(db('u1'), `${D}/u1/3/c/0`), chunk('+1')), 'no 4th try (0 … 2)');
  await assertFails(set(ref(db('u3'), `${D}/u3/0/c/0`), chunk('+1')), 'nothing on a CLOSED try');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/h/0`), serverTimestamp()), 'a phone never stamps its own way back (the server\'s, at START)');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/go`), serverTimestamp()), 'nor moves its GO');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/z`), t0 + 9e6), 'nor its z');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/x`), 'end'), 'nor the server\'s close');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/e`), now()), 'the end = a SERVER time');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/e`), serverTimestamp()), 'the phone ends its try');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/e`), serverTimestamp()), 'once');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/c/2`), chunk('+1')), 'nothing after the end');
  await assertFails(get(ref(db('u1'), `${D}/u1/0`)), 'never read by a phone (the sealed seed\'s road stays server-side)');
  await assertFails(get(ref(db('u1'), 'dly/sideways/d20261216/p')), 'the records: server-only');
  await assertFails(set(ref(db('u1'), 'dly/sideways/d20261216/r/pAAAAAAAAAAA'), 600e4), 'the day\'s score: server-only');
  await assertFails(set(ref(db(null), `${D}/u1/0/c/2`), chunk('+1')), 'signed out: nothing');
});

// FREEFALL DAILY A — A TRY's LEG NODES: dly/freefall/{day}/w/{uid}/{try}/{leg} = { go, z, p (server-written at START — a fresh try's leg 0, a
// hold's next leg), c/{i} = { s, at: the SERVER's time } (append-only, the packed log — FREEFALL's alphabet), e (closed: the phone's end, or
// the SERVER's at the next hold / the try's end) }. Own uid only · append-only chunks · server timestamps · nothing before go / after z /
// once e is set · tries 0 … 2, legs 0 … 6 (the try + 3 holds + THE ROOM WINS' 3 — the server opens them) · never read by a phone.
test('FREEFALL DAILY A — a try\'s leg nodes: own uid, append-only server-stamped log chunks, nothing after e (FIN / the next hold) or past z, no leg a phone opens, no 4th try, no 8th leg', async () => {
  const D = 'dly/freefall/d20261128/w', t0 = now() - 5000;
  await seed({ dly: { freefall: { d20261128: { w: {
    u1: { 0: { 0: { go: t0 - 60000, z: t0 + 300000, e: t0 - 1000, x: 'hold' }, 1: { go: t0, z: t0 + 295000 }, 2: { go: t0 - 900000, z: t0 - 500000 }, 3: { go: t0 + 60000, z: t0 + 355000 }, 7: { go: t0, z: t0 + 295000 } },
      1: { 0: { go: t0, z: t0 + 295000 } }, 3: { 0: { go: t0, z: t0 + 295000 } } },
    u2: { 0: { 0: { go: t0, z: t0 + 295000 } } },
  } } } } });
  const chunk = s => ({ s, at: serverTimestamp() });
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/1/c/0`), chunk('.2+2a')), 'a chunk on its own open leg (a move)');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/1/c/1`), chunk('-1k+5.3-2!4')), 'the next chunk (moves + the hold)');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/1/0/c/0`), chunk('+1')), 'another try\'s leg');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/1/c/1`), chunk('+2')), 'append-only: a chunk is never rewritten');
  await assertFails(remove(ref(db('u1'), `${D}/u1/0/1/c/0`)), 'a chunk is never deleted');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/1/c/2`), { s: '+1', at: now() }), 'a CLIENT timestamp is refused (the server\'s only)');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/1/c/2`), chunk('U4')), 'not the packed log\'s alphabet');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/1/c/2`), chunk('')), 'never empty');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/1/c/2`), { s: '+1', at: serverTimestamp(), f: 200 }), 'no other field (a phone never claims floors)');
  await assertFails(set(ref(db('u1'), `${D}/u2/0/0/c/0`), chunk('+1')), 'never another player\'s node');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/0/c/0`), chunk('+1')), 'nothing on a CLOSED leg (the server closed it at the hold — a queued move from before the hold never lands)');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/2/c/0`), chunk('+1')), 'past z (the leg\'s window is over)');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/3/c/0`), chunk('+1')), 'before go (the 3 · 2 · 1)');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/7/c/0`), chunk('+1')), 'no 8th leg (0 … 6: the try + 3 holds + 3 free room holds)');
  await assertFails(set(ref(db('u1'), `${D}/u1/3/0/c/0`), chunk('+1')), 'no 4th try (0 … 2)');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/4/go`), serverTimestamp()), 'a phone never opens a leg (no hold of its own: the server opens it)');
  await assertFails(set(ref(db('u1'), `${D}/u1/2/0/go`), serverTimestamp()), 'nor a try');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/1/go`), serverTimestamp()), 'a phone never moves its GO');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/1/z`), t0 + 999999), 'nor its z');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/1/x`), 'hold'), 'nor the server\'s close');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/1/e`), now()), 'the end = a SERVER time');
  await assertSucceeds(set(ref(db('u1'), `${D}/u1/0/1/e`), serverTimestamp()), 'the phone ends its try (the dark, red, THE BOTTOM, the cap, a hide with no pause left)');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/1/e`), serverTimestamp()), 'once');
  await assertFails(set(ref(db('u1'), `${D}/u1/0/1/c/2`), chunk('+1')), 'nothing after FIN');
  await assertFails(get(ref(db('u1'), `${D}/u1/0/1`)), 'never read by a phone (server-only — the rules\' default deny)');
  await assertFails(get(ref(db('u1'), 'dly/freefall/d20261128/p')), 'the records: server-only');
  await assertFails(set(ref(db('u1'), 'dly/freefall/d20261128/p/pAAAAAAAAAAA/t/0/room'), 1), 'a free hold is never the phone\'s (THE ROOM WINS: the server checks the room)');
  await assertFails(set(ref(db('u1'), 'dly/freefall/d20261128/r/pAAAAAAAAAAA'), 200e5), 'the day\'s score: server-only');
  await assertFails(set(ref(db(null), `${D}/u1/0/1/c/2`), chunk('+1')), 'signed out: nothing');
});

// HIGH RISE S4B — THE LIVE LOCK (the gap `jw` + `hr` shared — docs/highrise.md "THE LIVE LOCK"): the rule refused a delete of the LIVE
// match's tree by looking at game/phase + game/matchId AFTER the write — but the HOST writes `game`. On a modified client: flip the phase
// (or the match id, or the game), delete the tree, flip it back, write a new GO → a new seed; the honest phones never re-write their GO →
// "no go" for them, the host wins a counted match. Now: ONE match's tree goes only when THE HOST's OWN `go` in it is older than 10 min
// (a GO = the server's time, written once by its player: nothing the host writes moves it); the WHOLE node is never the host's to delete.
test("HIGH RISE S4B — THE LIVE LOCK: the host never deletes a proof tree his own GO in it is younger than 10 min — whatever `game` says (jw + hr); the whole node never; an old tree, a tree that is not there: as before", async () => {
  for (const [gid, node] of [['jaywalk', 'jw'], ['highrise', 'hr']]) {
    const room = playingRoom('play'), MIN = 60000;
    room.rooms[CODE].game = { id: gid, matchId: 'mm1', phase: 'play', participants: { host: true, p2: true }, playAt: now() - 5000, seed: 's', mode: 'match' };
    room.rooms[CODE][node] = {
      mold: { host: { go: now() - OLD_AT(node) }, p2: { go: now() - OLD_AT(node) } },
      myoung: { host: { go: now() - YOUNG_AT(node) }, p2: { go: 5 } },
      mnohost: { p2: { go: 1 } },
    };
    await seed(room);
    const T = `${R}/${node}`, whole = async why => assert.deepEqual(Object.keys((await get(ref(db('host'), `${T}/mm1`))).val()).sort(), ['host', 'p2', 't0'], `${node}: the live tree is whole (${why})`);
    // (THE OLD-CODE GRACE is over — HIGH RISE GO FIX: no date in the rules at all; a GO needs THE STAMP first, as every phone writes it)
    await assertSucceeds(stampAt(db('host'), `${T}/mm1/t0`), `${node}: THE STAMP first`);
    await assertSucceeds(set(ref(db('host'), `${T}/mm1/host/go`), serverTimestamp()), `${node}: the host's GO`);
    await assertSucceeds(set(ref(db('p2'), `${T}/mm1/p2/go`), serverTimestamp()), `${node}: a guest's GO`);
    // THE GAP, each way a modified host could dress it: the phase, the match id, the game id, no game at all — alone or in ONE write
    for (const [why, patch] of [['the phase flipped to final', { phase: 'final' }], ['the match id moved on', { phase: 'play', matchId: 'mm2' }], ['another game named', { matchId: 'mm1', id: 'cipher' }]]) {
      await assertSucceeds(update(ref(db('host'), `${R}/game`), patch), 'the host owns `game`');
      await assertFails(remove(ref(db('host'), `${T}/mm1`)), `${node}: ${why} — the tree stays`);
      await assertFails(update(ref(db('host'), R), { [`${node}/mm1`]: null }), `${node}: ${why} — in an update either`);
      await assertFails(remove(ref(db('host'), T)), `${node}: ${why} — never the whole node`);
      await assertFails(update(ref(db('host'), R), { [node]: null }), `${node}: ${why} — … in an update either`);
    }
    await assertFails(update(ref(db('host'), R), { 'game/phase': 'final', 'game/matchId': 'mX', [`${node}/mm1`]: null }), `${node}: the flip + the delete in ONE write`);
    await assertFails(update(ref(db('host'), R), { game: null, [`${node}/mm1`]: null }), `${node}: the game gone + the delete in ONE write`);
    await assertSucceeds(remove(ref(db('host'), `${R}/game`)), 'no game at all');
    await assertFails(remove(ref(db('host'), `${T}/mm1`)), `${node}: no game — the tree stays`);
    await whole('after every flip');
    // … so the second GO the trick was for is never written: a GO is written once
    await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/game`), room.rooms[CODE].game));
    await assertFails(set(ref(db('host'), `${T}/mm1/host/go`), serverTimestamp()), `${node}: no second GO`);
    // THE WITHHELD GO: a tree with no GO of the host's is never his to delete (he can not wipe the others' and GO first)
    await assertFails(remove(ref(db('host'), `${T}/mnohost`)), `${node}: a tree with no GO of the host's`);
    // THE CLOCK: 9 min — held; 11 min — gone (a match is over by 6:10 at the latest)
    await assertFails(remove(ref(db('host'), `${T}/myoung`)), `${node}: his GO 9 min old — held`);
    await assertFails(remove(ref(db('p2'), `${T}/mold`)), `${node}: a guest never`);
    await assertSucceeds(update(ref(db('host'), R), { [`${node}/mold`]: null }), `${node}: his GO 11 min old — pruned as ever`);
    await assertSucceeds(remove(ref(db('host'), `${T}/mNever`)), `${node}: a tree that is not there — a no-op (kit/again.js sweeps every proof node)`);
    await assertFails(set(ref(db('host'), `${T}/mold`), { host: { go: 1 } }), `${node}: the host only ever deletes`);
    // MAKE HOST: the lock follows the new host's OWN GO
    await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/meta/hostId`), 'p2'));
    await assertFails(remove(ref(db('p2'), `${T}/mm1`)), `${node}: a new host — his own GO is young too`);
    await assertFails(remove(ref(db('host'), `${T}/mm1`)), `${node}: … and the old host is a guest now`);
    await assertSucceeds(remove(ref(db('p2'), `${T}/mnohost`)), `${node}: … an old tree with HIS old GO in it: his to prune`);
    await whole('at the end');
  }
});

// HIGH RISE S4B — THE RULE SET (docs/highrise.md "THE RULE-SET TABLE"): rooms/{CODE}/hr/{matchId}/{uid}/rs — the rule set the run is
// played on, written by its player ONCE, behind their GO, before their end; a short id (the judge refuses one it does not know)
test("HIGH RISE S4B — the proof node's `rs`: the run's rule set — own uid, once, after GO, before the end, a short id", async () => {
  const room = playingRoom('play');
  room.rooms[CODE].game = { id: 'highrise', matchId: 'mm1', phase: 'play', participants: { host: true, p2: true }, playAt: now() - 5000, seed: 's', mode: 'match' };
  await seed(room);
  const N = `${R}/hr/mm1/p2`;
  await assertFails(set(ref(db('p2'), `${N}/rs`), 'classic'), 'no rule set before GO');
  // (THE OLD-CODE GRACE is over — HIGH RISE GO FIX: no date in the rules at all; a GO needs THE STAMP first, as every phone writes it)
  await assertSucceeds(stampAt(db('p2'), `${R}/hr/mm1/t0`), 'THE STAMP first');
  await assertSucceeds(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'GO');
  for (const bad of ['', 'Classic', 'classic ', 'a_b', 'x'.repeat(17), 7, true, { a: 1 }]) await assertFails(set(ref(db('p2'), `${N}/rs`), bad), `not a rule-set id: ${JSON.stringify(bad)}`);
  await assertFails(set(ref(db('host'), `${N}/rs`), 'classic'), 'never another player\'s');
  await assertFails(set(ref(db('p2'), `${R}/hr/mm2/p2/rs`), 'classic'), 'only the match that is on');
  await assertSucceeds(set(ref(db('p2'), `${N}/rs`), 'classic'), 'the rule set');
  await assertFails(set(ref(db('p2'), `${N}/rs`), 'turbo-2'), 'written once');
  await assertFails(set(ref(db('p2'), `${N}/rs`), null), '… and never taken back');
  await assertSucceeds(update(ref(db('p2'), N), { 'c/0': { s: '1c.1k', at: serverTimestamp() } }), 'the log goes on as ever');
  // the host: GO + the rule set in ONE write is fine (GO is in the write); after the end — nothing
  await assertSucceeds(update(ref(db('host'), `${R}/hr/mm1/host`), { go: serverTimestamp() }));
  // THE CLOSE's REVIEW: only BEFORE the log's first chunk (a rule set is never picked once the climb is seen) — and never in the same
  // write as a chunk or the end
  await assertFails(update(ref(db('host'), `${R}/hr/mm1/host`), { rs: 'classic', 'c/0': { s: '1c.1k', at: serverTimestamp() } }), 'never in one write with the first chunk');
  await assertSucceeds(update(ref(db('host'), `${R}/hr/mm1/host`), { 'c/0': { s: '1c.1k', at: serverTimestamp() } }), 'the first chunk');
  await assertFails(set(ref(db('host'), `${R}/hr/mm1/host/rs`), 'classic'), 'no rule set once the log has begun');
  await assertSucceeds(update(ref(db('host'), `${R}/hr/mm1/host`), { e: { f: 0, t: 300, w: 'slow' } }), 'the end');
  await assertFails(set(ref(db('host'), `${R}/hr/mm1/host/rs`), 'classic'), 'no rule set after the end');
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { phase: 'final' }));
  await assertFails(set(ref(db('p2'), `${R}/hr/mm1/p2/rs2`), 'classic'), 'no other field on the node');
});

// FREEFALL FIX C — N7 THE RULE-SET LEAF (HIGH RISE's S4B): rooms/{CODE}/ff/{matchId}/{uid}/rs — the rule set the run is played on, its
// player's, ONCE, behind their GO (10 s), before their first chunk + their end; a short id (the judge refuses one it does not know)
test("FREEFALL FIX C — the proof node's `rs`: own uid, once, after GO, before the log + the end, a short id", async () => {
  const room = playingRoom('play');
  room.rooms[CODE].game = { id: 'freefall', matchId: 'fr1', phase: 'play', participants: { host: true, p2: true }, playAt: now() - 5000, seed: 's', mode: 'match' };
  await seed(room);
  const N = `${R}/ff/fr1/p2`, C = s => ({ s, at: serverTimestamp() });
  await assertFails(set(ref(db('p2'), `${N}/rs`), 'classic'), 'no rule set before GO');
  await assertSucceeds(stampAt(db('p2'), `${R}/ff/fr1/t0`), 'THE STAMP first (a FREEFALL GO needs it)');
  await assertSucceeds(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'GO');
  for (const bad of ['', 'Classic', 'classic ', 'a_b', 'x'.repeat(17), 7, true, { a: 1 }]) await assertFails(set(ref(db('p2'), `${N}/rs`), bad), `not a rule-set id: ${JSON.stringify(bad)}`);
  await assertFails(set(ref(db('host'), `${N}/rs`), 'classic'), 'never another player\'s');
  await assertFails(set(ref(db('p2'), `${R}/ff/fr2/p2/rs`), 'classic'), 'only the match that is on');
  await assertSucceeds(set(ref(db('p2'), `${N}/rs`), 'classic'), 'the rule set');
  await assertFails(set(ref(db('p2'), `${N}/rs`), 'turbo-2'), 'written once');
  await assertFails(set(ref(db('p2'), `${N}/rs`), null), '… and never taken back');
  await assertSucceeds(set(ref(db('p2'), `${N}/c/0`), C('.c+2r')), 'the log goes on as ever');
  await assertSucceeds(update(ref(db('host'), `${R}/ff/fr1/host`), { go: serverTimestamp() }));
  await assertFails(update(ref(db('host'), `${R}/ff/fr1/host`), { rs: 'classic', 'c/0': C('+1') }), 'never in one write with the first chunk');
  await assertSucceeds(set(ref(db('host'), `${R}/ff/fr1/host/c/0`), C('+1')), 'the first chunk');
  await assertFails(set(ref(db('host'), `${R}/ff/fr1/host/rs`), 'classic'), 'no rule set once the log has begun');
});

// ---------------------------------------------------------------------------------------------------------------------------------------
// THE PROOF PASS (Nov 20 — docs/games/passes/proof-pass.md; the review's MUST 2 a / b / c + SHOULD 9 — docs/games/passes/highrise-review.md):
// THE HOST-TRUST HOLES of the proof trees `jw` (JAYWALK) + `hr` (HIGH RISE), each pinned against the REAL rules for BOTH nodes.
//   (a) THE LEAF WRITES   a leaf (c/{i} · e · k · rs) hangs on its player's OWN `go` + 3 h — it reads NOTHING the host writes
//   (b) THE PRE-DATED GO  the tree's lock is its STAMP's age (`t0`), and nobody GOes into a tree whose stamp is old
//   (c) THE EARLY FIRST GO  `t0` = the tree's first write (the server's time, once); a GO only within 5 s of it
// THE SWITCH-OVER IS OVER (HIGH RISE GO FIX, Nov 28): a GO into a tree WITHOUT a stamp was taken until Nov 27 09:00 UTC (a phone that had not
// refreshed) — the branch is out of the rules, so nothing here depends on a date: an unstamped GO is REFUSED, whatever the time. One more
// copy of the rules is loaded into its own database namespace: BEFORE (the rules as published before THE PROOF PASS —
// tests/fixtures/rules-before-proof.json, kept for this test): the new phone code's writes against them.
const PROOF_GAMES = [['jaywalk', 'jw', 'U0U9', { l: 12, t: 900, w: 'car' }], ['highrise', 'hr', '1c.1k', { f: 3, t: 400, w: 'miss' }]];
const EMU = 'http://127.0.0.1:9000';
async function nsEnv(ns, text) {
  const res = await fetch(`${EMU}/.settings/rules.json?ns=${ns}`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: text });
  assert.ok(res.ok, `the rules load into the namespace ${ns} (${res.status})`);
  const url = `${EMU}/?ns=${ns}`;
  return {
    db: uid => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).database(url),
    seed: data => env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(url)), data)),
    admin: fn => env.withSecurityRulesDisabled(ctx => fn(ctx.database(url))),
  };
}
/** a room with `gid`'s match `mid` on: host + p2 in it, p3 seated but not in it */
function proofRoom(gid, mid = 'mat1', phase = 'play', extra = {}) {
  const r = playingRoom(phase);
  r.rooms[CODE].game = { id: gid, matchId: mid, phase, participants: { host: true, p2: true }, playAt: now() - 3000, seed: 's', mode: 'match' };
  r.rooms[CODE].players.p3 = { name: 'THREE', color: 'green', avatar: 'hex', joinedAt: 3 };
  Object.assign(r.rooms[CODE], extra);
  return r;
}
/** THE CONSOLE FIX — THE TREE CAP: the phone's stamp = the tree's `t0` + the room's next tree count (`pt`), ONE update — exactly
 *  kit/proof-io.js#stampT0's write (`n` = the count it claims; default: the room's count + 1, read as that phone) */
async function stampAt(d, path, { n = null, mark = true } = {}) {
  const [, code, node, m] = path.split('/'), room = `rooms/${code}`;
  let cur = n != null ? n - 1 : 0;
  if (n == null) { try { cur = Number((await get(ref(d, `${room}/pt/n`))).val()) || 0; } catch { cur = 0; } }
  // (JAYWALK — THE LOCKDOWN, B4: + the match id's mark `pm/{m}` in the same write, as kit/proof-io.js#stampT0 sends it; `mark: false` = the old shape)
  return update(ref(d, room), { [`${node}/${m}/t0`]: serverTimestamp(), pt: { n: cur + 1, m, g: node }, ...(mark ? { [`pm/${m}`]: serverTimestamp() } : {}) });
}
const chunkOf = s => ({ s, at: serverTimestamp() });
const MIN = 60000;
/** JAYWALK — THE LOCKDOWN (B4): a tree's age past / inside its node's host-delete lock (jw 35 min, the others 10) */
const OLD_AT = node => (node === 'jw' ? 36 : 11) * MIN, YOUNG_AT = node => (node === 'jw' ? 34 : 9) * MIN;

test('THE PROOF PASS — THE STAMP t0 (jw + hr): the tree\'s FIRST write, the SERVER\'s time, once, by a seated un-kicked player of THAT match, only in the GO window; never moved, never deleted by a player', async () => {
  for (const [gid, node] of PROOF_GAMES) {
    await seed(proofRoom(gid));
    const T = `${R}/${node}/mat1`;
    await assertFails(stampAt(db(null), `${T}/t0`), `${node}: signed out`);
    await assertFails(stampAt(db('stranger'), `${T}/t0`), `${node}: not in the room`);
    await assertFails(stampAt(db('p3'), `${T}/t0`), `${node}: seated but not in the match`);
    await assertFails(set(ref(db('p2'), `${T}/t0`), now() - 20000), `${node}: never a time of the phone's choosing (=== now)`);
    await assertFails(set(ref(db('p2'), `${T}/t0`), now() + 20000), `${node}: … nor one from the future`);
    await assertFails(set(ref(db('p2'), `${T}/t0`), { at: 1 }), `${node}: a number only`);
    await assertFails(stampAt(db('p2'), `${R}/${node}/mat2/t0`), `${node}: only the match that is on`);
    await assertSucceeds(stampAt(db('p2'), `${T}/t0`), `${node}: ANY player of the match stamps it — not only the host`);
    await assertFails(stampAt(db('p2'), `${T}/t0`), `${node}: once`);
    await assertFails(stampAt(db('host'), `${T}/t0`), `${node}: once — the host neither`);
    await assertFails(remove(ref(db('p2'), `${T}/t0`)), `${node}: never taken back by a player`);
    await assertFails(remove(ref(db('host'), `${T}/t0`)), `${node}: … nor by the host (he only ever deletes a whole tree, and not a live one)`);
    await assertFails(set(ref(db('host'), `${T}/t0/x`), 1), `${node}: nothing under it`);
    const t0 = (await get(ref(db('host'), `${T}/t0`))).val();
    assert.ok(Math.abs(t0 - now()) < 30000, `${node}: the stamp is the server's time`);
    // only while the tree is EMPTY (a tree an old phone began with its GO is never stamped afterwards)
    await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/${node}/mat1`), { host: { go: now() - 500 } }));
    await assertFails(stampAt(db('p2'), `${T}/t0`), `${node}: never into a tree that has begun`);
    // the GO window (the count: only its last 2 s) + a kicked / unseated player
    const r2 = proofRoom(gid, 'mat1', 'count'); r2.rooms[CODE].game.playAt = now() + 3000;
    await seed(r2);
    await assertFails(stampAt(db('p2'), `${T}/t0`), `${node}: not before the count's last 2 s`);
    await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { playAt: now() + 1200 }));
    await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/kicked/p2`), true));
    await assertFails(stampAt(db('p2'), `${T}/t0`), `${node}: a kicked player stamps nothing`);
    await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), R), { 'kicked/p2': null, 'players/p2': null }));
    await assertFails(stampAt(db('p2'), `${T}/t0`), `${node}: an unseated player stamps nothing`);
    await assertSucceeds(stampAt(db('host'), `${T}/t0`), `${node}: in the count's last 2 s`);
    // lobby / final / another game: never
    for (const patch of [{ phase: 'final' }, { phase: 'play', id: gid === 'jaywalk' ? 'highrise' : 'jaywalk' }]) {
      const r3 = proofRoom(gid); Object.assign(r3.rooms[CODE].game, patch);
      await seed(r3);
      await assertFails(stampAt(db('p2'), `${T}/t0`), `${node}: never with ${JSON.stringify(patch)}`);
    }
  }
});

test('THE PROOF PASS — hole (c) THE EARLY FIRST GO (jw + hr): a GO is taken only within 5 s of the tree\'s stamp — the host who GOes alone and adds the rivals later leaves them no GO; nothing the host writes moves the stamp', async () => {
  for (const [gid, node] of PROOF_GAMES) {
    // the host's trick, through the REAL rules: a game naming only himself, already in `play` → he stamps + GOes alone
    const room = proofRoom(gid); room.rooms[CODE].game.participants = { host: true };
    await seed(room);
    const T = `${R}/${node}/mat1`;
    await assertSucceeds(stampAt(db('host'), `${T}/t0`), `${node}: the host stamps the tree`);
    await assertSucceeds(set(ref(db('host'), `${T}/host/go`), serverTimestamp()), `${node}: … and GOes alone`);
    await assertFails(set(ref(db('p2'), `${T}/p2/go`), serverTimestamp()), `${node}: p2 is not named yet`);
    // … he adds the rival at once: inside the window the rival's GO lands (an honest start looks the same)
    await assertSucceeds(update(ref(db('host'), `${R}/game/participants`), { p2: true }), `${node}: the host names p2 (his to write)`);
    await assertSucceeds(set(ref(db('p2'), `${T}/p2/go`), serverTimestamp()), `${node}: inside 5 s of the stamp: GO`);
    // … 6 s later (the stamp aged by the test — no rule lets a phone write that): no GO any more
    for (const [age, ok] of [[6000, false], [5200, false], [3000, true]]) {
      const r2 = proofRoom(gid); r2.rooms[CODE][node] = { mat1: { t0: now() - age, host: { go: now() - age + 50 } } };
      await seed(r2);
      await (ok ? assertSucceeds : assertFails)(set(ref(db('p2'), `${T}/p2/go`), serverTimestamp()), `${node}: a GO ${age} ms after the stamp ${ok ? 'lands' : 'is refused'}`);
    }
    // the host can not move the stamp to let himself / a friend in late, in any shape of write
    const r3 = proofRoom(gid); r3.rooms[CODE][node] = { mat1: { t0: now() - 60000, host: { go: now() - 59900 } } };
    await seed(r3);
    await assertFails(stampAt(db('host'), `${T}/t0`), `${node}: the stamp is never re-written`);
    await assertFails(update(ref(db('host'), T), { t0: serverTimestamp() }), `${node}: … not in an update`);
    await assertFails(update(ref(db('host'), R), { [`${node}/mat1/t0`]: serverTimestamp() }), `${node}: … not from the room`);
    await assertFails(set(ref(db('host'), T), { t0: now() }), `${node}: … not by writing the whole tree`);
    await assertFails(update(ref(db('host'), R), { [`${node}/mat1`]: null, 'game/phase': 'final' }), `${node}: … and the tree (1 min old) can not be deleted to start over`);
    await assertFails(set(ref(db('p2'), `${T}/p2/go`), serverTimestamp()), `${node}: the rival's GO into the old tree: refused`);
  }
});

test('THE PROOF PASS — hole (a) THE LEAF WRITES (jw + hr): a chunk, the end, the rule set and a call hang on the player\'s OWN go — the host flipping the phase / the match / the game / the players / a kick refuses none of them; no GO = nothing; 3 h after the GO = nothing', async () => {
  for (const [gid, node, s, end] of PROOF_GAMES) {
    await seed(proofRoom(gid));
    const T = `${R}/${node}/mat1`, N = `${T}/p2`;
    await assertFails(set(ref(db('p2'), `${N}/c/0`), chunkOf(s)), `${node}: no chunk without a GO of its own`);
    await assertFails(set(ref(db('p2'), `${N}/e`), end), `${node}: no end without a GO`);
    await assertSucceeds(stampAt(db('p2'), `${T}/t0`));
    await assertSucceeds(set(ref(db('p2'), `${N}/go`), serverTimestamp()));
    await assertSucceeds(set(ref(db('host'), `${T}/host/go`), serverTimestamp()));
    if (node === 'hr') await assertSucceeds(set(ref(db('p2'), `${N}/rs`), 'classic'), 'hr: the rule set, behind GO');
    await assertSucceeds(set(ref(db('p2'), `${N}/c/0`), chunkOf(s)), `${node}: chunk 0`);
    // the HOST's own writes (he may make every one of them — `game`, `kicked` are his): each used to refuse the rival's next chunk
    let i = 1;
    const flips = [
      ['the phase flipped to final', () => update(ref(db('host'), `${R}/game`), { phase: 'final' })],
      ['the phase flipped to count', () => update(ref(db('host'), `${R}/game`), { phase: 'count', playAt: now() + 60000 })],
      ['the match id moved on', () => update(ref(db('host'), `${R}/game`), { matchId: 'mat2', phase: 'play' })],
      ['another game named', () => update(ref(db('host'), `${R}/game`), { id: 'cipher' })],
      ['p2 taken off the players of the match', () => set(ref(db('host'), `${R}/game/participants`), { host: true })],
      ['p2 kicked', () => set(ref(db('host'), `${R}/kicked/p2`), true)],
      ['the game gone', () => remove(ref(db('host'), `${R}/game`))],
    ];
    for (const [what, flip] of flips) {
      await assertSucceeds(flip(), `${node}: the host — ${what}`);
      await assertSucceeds(set(ref(db('p2'), `${N}/c/${i++}`), chunkOf(s)), `${node}: ${what} — p2's chunk STILL lands`);
    }
    await assertFails(set(ref(db('host'), `${N}/c/${i}`), chunkOf(s)), `${node}: never by anyone but its player`);
    await assertFails(set(ref(db('p2'), `${N}/c/0`), chunkOf(s)), `${node}: a chunk still only once`);
    await assertFails(set(ref(db('p2'), `${N}/c/${i}`), { s, at: now() - 5000 }), `${node}: its time still the server's`);
    await assertSucceeds(set(ref(db('p2'), `${N}/e`), end), `${node}: the end lands too (kicked, the game gone)`);
    await assertSucceeds(update(ref(db('p2'), `${N}/k`), { w: 'host', at: serverTimestamp() }), `${node}: … and the call`);
    await assertFails(set(ref(db('p2'), `${N}/c/${i}`), chunkOf(s)), `${node}: nothing after its own end (jw since THE LOCKDOWN, C2)`);
    // THE TIME BOUND: a leaf only within 3 h of its player's own GO
    const old = proofRoom(gid); old.rooms[CODE][node] = { mat1: { t0: now() - 181 * MIN, p2: { go: now() - 181 * MIN }, host: { go: now() - 181 * MIN } }, mat9: { t0: now() - 179 * MIN, p2: { go: now() - 179 * MIN, e: end }, host: { go: now() - 179 * MIN } } };
    await seed(old);
    await assertFails(set(ref(db('p2'), `${N}/c/0`), chunkOf(s)), `${node}: no chunk 3 h after the GO`);
    await assertFails(set(ref(db('p2'), `${N}/e`), end), `${node}: no end 3 h after the GO`);
    if (node === 'hr') await assertFails(set(ref(db('p2'), `${N}/rs`), 'classic'), 'hr: no rule set 3 h after the GO');
    if (node === 'hr') {   // (THE FRESH-EYES REVIEW: the rule set only within 10 s of its player's own GO — never switched after the fact)
      const late = proofRoom(gid); late.rooms[CODE].hr = { mat1: { t0: now() - 12000, p2: { go: now() - 11000 }, host: { go: now() - 4000 } } };
      await seed(late);
      await assertFails(set(ref(db('p2'), `${N}/rs`), 'classic'), 'hr: no rule set 11 s after the GO');
      await assertSucceeds(set(ref(db('host'), `${T}/host/rs`), 'classic'), 'hr: 4 s after it: taken');
      await seed(old);
    }
    await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${N}/e`), end));
    await assertFails(update(ref(db('p2'), `${N}/k`), { w: 'host', at: serverTimestamp() }), `${node}: no call 3 h after the GO`);
    await assertSucceeds(update(ref(db('p2'), `${R}/${node}/mat9/p2/k`), { w: 'host', at: serverTimestamp() }), `${node}: inside the 3 h a call lands`);
    await assertSucceeds(set(ref(db('host'), `${R}/${node}/mat9/host/c/0`), chunkOf(s)), `${node}: inside the 3 h a chunk lands (a player still in — C2: never after its own end)`);
  }
});

test('THE PROOF PASS — hole (b) THE PRE-DATED GO + THE LOCK BY THE STAMP (jw + hr): a tree goes only once its stamp is 10 min old — whatever `game` says, whoever the host is; a pre-dated tree takes no rival\'s GO, so it never holds a live proof', async () => {
  for (const [gid, node] of PROOF_GAMES) {
    const room = proofRoom(gid);
    room.rooms[CODE][node] = {
      mold: { t0: now() - OLD_AT(node), p2: { go: now() - OLD_AT(node) + 900 } },                                           // (no GO of the host's in it: by the stamp it still goes)
      myoung: { t0: now() - YOUNG_AT(node), host: { go: now() - YOUNG_AT(node) + 100 }, p2: { go: now() - YOUNG_AT(node) + 400 } },
      mat1: { t0: now() - 2000, host: { go: now() - 1900 }, p2: { go: now() - 1800, c: { 0: { s: 'x', at: now() - 900 } } } },
      mfut: { t0: now() - OLD_AT(node), host: { go: now() - OLD_AT(node) + 100 } },                                          // (THE PRE-DATED GO: written under a future id, 11 min ago)
    };
    await seed(room);
    const tree = m => `${R}/${node}/${m}`;
    for (const [what, patch] of [['as it stands', null], ['the phase flipped to final', { 'game/phase': 'final' }], ['the match id moved on', { 'game/matchId': 'zzz9' }], ['another game named', { 'game/id': 'cipher' }], ['no game', { game: null }]]) {
      if (patch) await assertSucceeds(update(ref(db('host'), R), patch), `${node}: the host — ${what}`);
      await assertFails(remove(ref(db('host'), tree('mat1'))), `${node}: ${what} — the LIVE tree stays`);
      await assertFails(update(ref(db('host'), R), { [`${node}/mat1`]: null }), `${node}: ${what} — in an update either`);
      await assertFails(remove(ref(db('host'), tree('myoung'))), `${node}: ${what} — a tree stamped 9 min ago stays`);
      await assertFails(remove(ref(db('host'), `${R}/${node}`)), `${node}: ${what} — the whole node never`);
      await seed(room);
    }
    await assertFails(update(ref(db('host'), R), { [`${node}/mat1`]: null, 'game/phase': 'final' }), `${node}: the flip + the delete in ONE write`);
    await assertFails(update(ref(db('host'), R), { [`${node}/mat1`]: null, game: null }), `${node}: the game gone + the delete in ONE write`);
    await assertFails(remove(ref(db('p2'), tree('mold'))), `${node}: a guest never deletes a tree`);
    await assertFails(set(ref(db('host'), tree('mold')), { x: 1 }), `${node}: the host only ever deletes`);
    await assertSucceeds(remove(ref(db('host'), tree('mold'))), `${node}: a tree stamped 11 min ago goes (no GO of the host's needed)`);
    // THE PRE-DATED GO: the host starts the match he pre-dated — no rival can GO into it (its stamp is 11 min old), nor stamp it again
    await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { matchId: 'mfut', phase: 'play', playAt: now() - 500 }));
    await assertFails(stampAt(db('p2'), `${tree('mfut')}/t0`), `${node}: the pre-dated tree is never stamped again`);
    await assertFails(set(ref(db('p2'), `${tree('mfut')}/p2/go`), serverTimestamp()), `${node}: no rival GOes into the pre-dated tree — nothing of theirs is ever in it`);
    await assertFails(set(ref(db('p2'), `${tree('mfut')}/p2/c/0`), chunkOf('1c')), `${node}: … and no chunk without a GO`);
    await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { matchId: 'mat1' }));
    await assertSucceeds(remove(ref(db('host'), tree('mfut'))), `${node}: he may delete it — it holds his own GO only`);
    // a NEW HOST (the hand-off) is bound by the same stamp
    await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/meta`), { hostId: 'p2' }));
    await assertFails(remove(ref(db('p2'), tree('mat1'))), `${node}: the new host never deletes the live tree`);
    await assertFails(remove(ref(db('host'), tree('myoung'))), `${node}: the old host deletes nothing any more`);
  }
});

test('THE PROOF PASS — odd match ids + GO\'s own checks (jw + hr): a tree only under a real match id (a–z 0–9, 3 … 16); GO once, the server\'s time, own uid, a seated un-kicked player of the match that is on', async () => {
  for (const [gid, node] of PROOF_GAMES) {
    for (const bad of ['M1AB', 'ab', 'a'.repeat(17), 'a-b_c', 'été1', 'm 1x']) {
      await seed(proofRoom(gid, bad));
      await assertFails(stampAt(db('p2'), `${R}/${node}/${bad}/t0`), `${node}: no stamp under the id ${JSON.stringify(bad)}`);
      await assertFails(set(ref(db('p2'), `${R}/${node}/${bad}/p2/go`), serverTimestamp()), `${node}: no GO under the id ${JSON.stringify(bad)}`);
    }
    for (const good of ['abc', 'q8f3k2', 's0m3id', 'a'.repeat(16)]) {
      await seed(proofRoom(gid, good));
      await assertSucceeds(stampAt(db('p2'), `${R}/${node}/${good}/t0`), `${node}: a stamp under ${good}`);
      await assertSucceeds(set(ref(db('p2'), `${R}/${node}/${good}/p2/go`), serverTimestamp()), `${node}: a GO under ${good}`);
    }
    await seed(proofRoom(gid));
    const T = `${R}/${node}/mat1`;
    await assertSucceeds(stampAt(db('host'), `${T}/t0`));
    await assertFails(set(ref(db('p2'), `${T}/p2/go`), now() - 1000), `${node}: GO = the server's time`);
    await assertFails(set(ref(db('p2'), `${T}/host/go`), serverTimestamp()), `${node}: never another player's GO`);
    await assertFails(set(ref(db('p3'), `${T}/p3/go`), serverTimestamp()), `${node}: seated, not in the match`);
    await assertFails(set(ref(db('stranger'), `${T}/stranger/go`), serverTimestamp()), `${node}: a stranger`);
    await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/kicked/p2`), true));
    await assertFails(set(ref(db('p2'), `${T}/p2/go`), serverTimestamp()), `${node}: a KICKED player gets no GO`);
    await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), R), { 'kicked/p2': null, 'players/p2': null }));
    await assertFails(set(ref(db('p2'), `${T}/p2/go`), serverTimestamp()), `${node}: an UNSEATED player gets no GO`);
    await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/players/p2`), { name: 'TWO', color: 'magenta', avatar: 'eye', joinedAt: 2 }));
    await assertSucceeds(set(ref(db('p2'), `${T}/p2/go`), serverTimestamp()), `${node}: GO`);
    await assertFails(set(ref(db('p2'), `${T}/p2/go`), serverTimestamp()), `${node}: once`);
    await assertFails(remove(ref(db('p2'), `${T}/p2/go`)), `${node}: never taken back`);
    await assertFails(set(ref(db('p2'), `${T}/t0x`), 1), `${node}: no other key in the tree`);
  }
});

test('THE PROOF PASS — the COUNT WINDOW of both nodes (SHOULD 9: hr\'s own): the stamp + a GO not before the count\'s last 2 s; in `play` at once; never in final / the lobby', async () => {
  for (const [gid, node] of PROOF_GAMES) {
    const T = `${R}/${node}/mat1`;
    const r = proofRoom(gid, 'mat1', 'count'); r.rooms[CODE].game.playAt = now() + 3000;
    await seed(r);
    await assertFails(stampAt(db('host'), `${T}/t0`), `${node}: 3 s before the count's end: no stamp`);
    await assertFails(set(ref(db('host'), `${T}/host/go`), serverTimestamp()), `${node}: … no GO`);
    await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { playAt: now() + 1000 }));
    await assertSucceeds(stampAt(db('host'), `${T}/t0`), `${node}: 1 s before it: the stamp`);
    await assertSucceeds(set(ref(db('host'), `${T}/host/go`), serverTimestamp()), `${node}: … and GO`);
    await assertSucceeds(set(ref(db('host'), `${T}/host/c/0`), chunkOf(node === 'jw' ? 'U0' : '1c')), `${node}: a chunk right behind the GO, still in the count`);
    await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { phase: 'final' }));
    await assertFails(set(ref(db('p2'), `${T}/p2/go`), serverTimestamp()), `${node}: final: no GO (inside the 5 s or not)`);
    await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), R), { game: null, 'meta/status': 'lobby' }));
    await assertFails(set(ref(db('p2'), `${T}/p2/go`), serverTimestamp()), `${node}: the lobby: no GO`);
  }
});

test('THE PROOF PASS — Call the Winner\'s pick (SHOULD 9 — jw + hr): only once your own end is there; a player with a GO of their own and no end; never yourself, never the stamp, never a seat with no run; once; the server\'s time', async () => {
  for (const [gid, node, , end] of PROOF_GAMES) {
    const room = proofRoom(gid); room.rooms[CODE].game.participants.p3 = true;
    room.rooms[CODE][node] = { mat1: { t0: now() - 4000, host: { go: now() - 3900 }, p2: { go: now() - 3800 } } };   // (p3: named, seated — and never GOes)
    await seed(room);
    const T = `${R}/${node}/mat1`, K = `${T}/p2/k`, call = w => ({ w, at: serverTimestamp() });
    await assertFails(update(ref(db('p2'), K), call('host')), `${node}: no call before your own end`);
    await assertSucceeds(set(ref(db('p2'), `${T}/p2/e`), end));
    await assertFails(update(ref(db('p2'), K), call('p2')), `${node}: never yourself`);
    await assertFails(update(ref(db('p2'), K), call('p3')), `${node}: p3 has no GO — a seat with no run is never called`);
    await assertFails(update(ref(db('p2'), K), call('t0')), `${node}: never the tree's stamp`);
    // (THE FRESH-EYES REVIEW: `w` had no bound — a uid followed by megabytes of slashes passed the "has a GO" check and landed in the tree every phone mirrors)
    await assertFails(update(ref(db('p2'), K), call(`host${'/'.repeat(200)}`)), `${node}: a pick is a uid — never a path`);
    await assertFails(update(ref(db('p2'), K), call('host/')), `${node}: … not one slash`);
    await assertFails(update(ref(db('p2'), K), call('h'.repeat(65))), `${node}: … at most 64 characters`);
    await assertFails(update(ref(db('p2'), K), call('nobody')), `${node}: not a player`);
    await assertFails(update(ref(db('p2'), K), { w: 'host', at: now() - 9000 }), `${node}: the server's time only`);
    await assertFails(update(ref(db('p2'), K), { w: 'host' }), `${node}: … and never without it`);
    await assertFails(update(ref(db('p2'), K), { w: 'host', at: serverTimestamp(), z: 1 }), `${node}: no other field`);
    await assertFails(update(ref(db('host'), K), call('host')), `${node}: never another player's call`);
    await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${T}/host/e`), end));
    await assertFails(update(ref(db('p2'), K), call('host')), `${node}: the host's own end is there: no longer "still in"`);
    await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${T}/host/e`), null));
    await assertSucceeds(update(ref(db('p2'), K), call('host')), `${node}: out → the call`);
    await assertFails(update(ref(db('p2'), K), call('host')), `${node}: one call`);
    await assertFails(remove(ref(db('p2'), K)), `${node}: never taken back`);
  }
});

test('THE PROOF PASS — THE SWITCH-OVER IS OVER (jw + hr): an UNSTAMPED GO is REFUSED — whatever the clock says, whoever asks; a STAMPED one inside the window still works; the NEW phone code\'s writes work on the rules as published before THE PROOF PASS', async () => {
  assert.ok(!/now < 1\d{12}/.test(rules), 'no date in the rules: nothing opens or closes by itself');
  const oldRules = readFileSync(fileURLToPath(new URL('../fixtures/rules-before-proof.json', import.meta.url)), 'utf8');
  const before = await nsEnv('proof-before', oldRules);
  for (const [gid, node, s, end] of PROOF_GAMES) {
    const T = `${R}/${node}/mat1`, N = `${T}/p2`;
    // (1) AN OLD-CODE PHONE (GO first, no stamp): refused — every player, the host too, in play and in the count's last 2 s
    await seed(proofRoom(gid));
    await assertFails(set(ref(db('p2'), `${N}/go`), serverTimestamp()), `${node} · no GO without the stamp`);
    await assertFails(set(ref(db('host'), `${T}/host/go`), serverTimestamp()), `${node} · … nor the host's`);
    await assertFails(runTransaction(ref(db('p2'), `${N}/go`), cur => (cur == null ? serverTimestamp() : undefined), { applyLocally: false }), `${node} · … nor as a transaction`);
    await assertFails(set(ref(db('p2'), `${N}/c/0`), chunkOf(s)), `${node} · … and nothing hangs on a GO that is not there: no chunk`);
    await assertFails(set(ref(db('p2'), `${N}/e`), end), `${node} · … no end`);
    const rc = proofRoom(gid, 'mat1', 'count'); rc.rooms[CODE].game.playAt = now() + 1000;
    await seed(rc);
    await assertFails(set(ref(db('p2'), `${N}/go`), serverTimestamp()), `${node} · … in the count's last 2 s neither`);
    // … a tree an old phone's GO had begun before the grace closed (no stamp): nobody GOes into it, nobody stamps it any more
    const rb = proofRoom(gid); rb.rooms[CODE][node] = { mat1: { host: { go: now() - 300 } } };
    await seed(rb);
    await assertFails(stampAt(db('p2'), `${T}/t0`), `${node} · a begun tree is never stamped`);
    await assertFails(set(ref(db('p2'), `${N}/go`), serverTimestamp()), `${node} · … and takes no second unstamped GO`);
    // … the host's prune (by his own GO's age) is still what the rules allow for a tree without a stamp
    const pr = proofRoom(gid); pr.rooms[CODE][node] = { mold: { host: { go: now() - OLD_AT(node) }, p2: { go: now() - OLD_AT(node) } }, myoung: { host: { go: now() - YOUNG_AT(node) }, p2: { go: 5 } }, mnohost: { p2: { go: 1 } } };
    await seed(pr);
    await assertSucceeds(remove(ref(db('host'), `${R}/${node}/mold`)), `${node} · a tree with no stamp: by the host's own GO, as before`);
    await assertFails(remove(ref(db('host'), `${R}/${node}/myoung`)), `${node} · … 9 min: it stays`);
    await assertFails(remove(ref(db('host'), `${R}/${node}/mnohost`)), `${node} · … no GO of the host's: never his`);
    // (2) THE STAMP, then the GO inside its 5 s (a set or a transaction — what the phones send), then the log
    await seed(proofRoom(gid));
    await assertSucceeds(stampAt(db('p2'), `${T}/t0`), `${node} · the stamp`);
    await assertSucceeds(runTransaction(ref(db('p2'), `${N}/go`), cur => (cur == null ? serverTimestamp() : undefined), { applyLocally: false }), `${node} · … then GO (a transaction, never applied locally)`);
    await assertSucceeds(set(ref(db('host'), `${T}/host/go`), serverTimestamp()), `${node} · … another player's, inside the window`);
    await assertSucceeds(set(ref(db('p2'), `${N}/c/0`), chunkOf(s)), `${node} · … and the log`);
    const rl = proofRoom(gid); rl.rooms[CODE][node] = { mat1: { t0: now() - 5400, host: { go: now() - 5300 } } };
    await seed(rl);
    await assertFails(set(ref(db('p2'), `${N}/go`), serverTimestamp()), `${node} · 5.4 s after the stamp: refused`);
    // (3) OLD RULES + NEW CODE (the deploy is live, the rules not yet re-published): the stamp is refused, everything else works as before
    await before.seed(proofRoom(gid));
    await assertFails(set(ref(before.db('p2'), `${T}/t0`), serverTimestamp()), `${node} · old rules: the stamp is refused (expected, silent — the fallback)`);
    await assertSucceeds(set(ref(before.db('p2'), `${N}/go`), serverTimestamp()), `${node} · old rules: GO as before`);
    await assertSucceeds(set(ref(before.db('p2'), `${N}/c/0`), chunkOf(s)), `${node} · old rules: a chunk`);
    await assertSucceeds(update(ref(before.db('p2'), N), { e: end }), `${node} · old rules: the end, in a write of its own`);
    // … and THE HOLE the old rules still have, that the phone's re-send answers: a chunk refused while the host flips the phase lands when sent again
    await before.seed(proofRoom(gid));
    await assertSucceeds(set(ref(before.db('p2'), `${N}/go`), serverTimestamp()));
    await before.admin(d => update(ref(d, `${R}/game`), { phase: 'final' }));
    await assertFails(set(ref(before.db('p2'), `${N}/c/0`), chunkOf(s)), `${node} · old rules: the host's flip refuses the chunk (hole a)`);
    await before.admin(d => update(ref(d, `${R}/game`), { phase: 'play' }));
    await assertSucceeds(set(ref(before.db('p2'), `${N}/c/0`), chunkOf(s)), `${node} · old rules: the SAME index sent again lands (the phone's re-send)`);
  }
});

// THE CONSOLE FIX (Nov 20 — docs/games/passes/console-fix.md, Group 3) — THE TREE CAP: a room holds at most TREE_CAP (1,000) stamped
// trees. Every stamp advances the room's counter `pt` by one IN THE SAME WRITE (the rules take a stamp only with it, the counter only
// with a new stamp); the counter is never deleted, never stepped back, never moved alone. + THE SWITCH-OVER of this change, both ways:
// the rules as PUBLISHED before it (tests/fixtures/rules-live.json) + the new phone code · the new rules + the code live before it.
test('THE CONSOLE FIX — THE TREE CAP (jw + hr): the stamp only WITH the room\'s counter, one step, a new tree only; never moved alone, deleted or stepped back; full at 1,000; the switch-over both ways', async () => {
  const published = readFileSync(fileURLToPath(new URL('../fixtures/rules-live.json', import.meta.url)), 'utf8');
  const before = await nsEnv('console-before', published);
  for (const [gid, node, s] of PROOF_GAMES) {
    const T = `${R}/${node}/mat1`, TS = serverTimestamp();
    await seed(proofRoom(gid));
    await assertFails(set(ref(db('p2'), `${T}/t0`), TS), `${node}: a stamp WITHOUT the counter — refused`);
    await assertFails(update(ref(db('p2'), R), { [`${node}/mat1/t0`]: TS, pt: { n: 2, m: 'mat1', g: node } }), `${node}: the counter skipping a step`);
    await assertFails(update(ref(db('p2'), R), { [`${node}/mat1/t0`]: TS, pt: { n: 1, m: 'mat2', g: node } }), `${node}: the counter naming another tree`);
    await assertFails(update(ref(db('p2'), R), { [`${node}/mat1/t0`]: TS, pt: { n: 1, m: 'mat1', g: node === 'jw' ? 'hr' : 'jw' } }), `${node}: the counter naming the other game's node`);
    await assertFails(update(ref(db('p2'), R), { [`${node}/mat1/t0`]: TS, pt: { n: 1, m: 'mat1', g: node, x: 1 } }), `${node}: nothing else under the counter`);
    await assertFails(set(ref(db('p2'), `${R}/pt`), { n: 1, m: 'mat1', g: node }), `${node}: the counter ALONE (no stamp) — refused`);
    await assertSucceeds(stampAt(db('p2'), `${T}/t0`), `${node}: the stamp + the counter, one update`);
    const pt = (await get(ref(db('host'), `${R}/pt`))).val();
    assert.deepEqual(pt, { n: 1, m: 'mat1', g: node }, `${node}: the room's first tree`);
    await assertFails(set(ref(db('host'), `${R}/pt`), { n: 2, m: 'mat1', g: node }), `${node}: the counter never moves for a tree that exists`);
    await assertFails(remove(ref(db('host'), `${R}/pt`)), `${node}: the host never deletes the counter`);
    await assertFails(set(ref(db('host'), `${R}/pt`), { n: 0, m: 'mat1', g: node }), `${node}: … nor steps it back`);
    await assertFails(update(ref(db('stranger'), R), { [`${node}/mat1/t0`]: TS, pt: { n: 2, m: 'mat1', g: node } }), `${node}: a stranger advances nothing`);
    // the next match: n = 2
    const r2 = proofRoom(gid, 'mat2'); r2.rooms[CODE].pt = { n: 1, m: 'mat1', g: node };
    await seed(r2);
    await assertSucceeds(stampAt(db('host'), `${R}/${node}/mat2/t0`), `${node}: the next tree — the counter's next step`);
    assert.equal((await get(ref(db('host'), `${R}/pt/n`))).val(), 2);
    // FULL: at 1,000 no more stamps in this room → no GO (no run here: a fresh room has its own 1,000)
    {
      const r3 = proofRoom(gid, 'mat9'); r3.rooms[CODE].pt = { n: 1000, m: 'mat8', g: node };
      await seed(r3);
      await assertFails(stampAt(db('p2'), `${R}/${node}/mat9/t0`), `${node}: the 1,001st tree is refused`);
      await assertFails(set(ref(db('p2'), `${R}/${node}/mat9/p2/go`), TS), `${node}: … and no GO without a stamp`);
    }
    // THE SWITCH-OVER (1): the rules as PUBLISHED before this pass + the NEW code — the combined write is refused (no `pt` rule), the
    // plain stamp (the code's fallback) lands, GO + the log as before
    await before.seed(proofRoom(gid));
    // (HIGH RISE DAILY B: the owner RE-PUBLISHED since (e532904a — the fixture = the published rules, THE CONSOLE FIX's counter in it): this
    //  case follows the fixture — before the publish the combined stamp is refused + the plain one lands; after it the combined one lands)
    // (JAYWALK — THE LOCKDOWN, B4: the stamp now carries the match id's mark `pm/{m}` — rules published before it refuse the marked write,
    //  the phone's fallback (kit/proof-io.js#stampT0) sends the counter + stamp alone, as before; after the re-publish the marked one lands)
    if (/"pm"/.test(published)) await assertSucceeds(stampAt(before.db('p2'), `${T}/t0`), `${node} · the published rules know the mark: the marked stamp lands`);
    else if (/"pt"/.test(published)) {
      await assertFails(stampAt(before.db('p2'), `${T}/t0`), `${node} · the published rules (no mark yet): the MARKED stamp is refused (expected, silent)`);
      await assertSucceeds(stampAt(before.db('p2'), `${T}/t0`, { mark: false }), `${node} · … the fallback (the counter + the stamp, no mark) lands`);
    } else {
      await assertFails(stampAt(before.db('p2'), `${T}/t0`), `${node} · the published rules: the counter is unknown — the combined stamp is refused (expected, silent)`);
      await assertSucceeds(set(ref(before.db('p2'), `${T}/t0`), TS), `${node} · … the fallback's plain stamp lands`);
    }
    await assertSucceeds(set(ref(before.db('p2'), `${T}/p2/go`), TS), `${node} · … then GO`);
    await assertSucceeds(set(ref(before.db('p2'), `${T}/p2/c/0`), chunkOf(s)), `${node} · … and the log`);
    // THE SWITCH-OVER (2): a phone on the code live before THE CONSOLE FIX (a plain stamp, no counter) — its stamp is refused, and since the
    // old-code grace closed (Nov 27 09:00 UTC) so is its GO: ONE DEPLOY AT A TIME refreshes such a phone
    await seed(proofRoom(gid));
    await assertFails(set(ref(db('p2'), `${T}/t0`), TS), `${node} · a phone on the old code: its plain stamp is refused`);
    await assertFails(set(ref(db('p2'), `${T}/p2/go`), TS), `${node} · … and its GO`);
  }
});

// JAYWALK — THE LOCKDOWN (Dec 15 — the review's B4 + C2; docs/games/passes/jaywalk-lockdown.md): (B4) THE LOCK is 35 min for `jw` (JAYWALK v3
// runs to THE CEILING, 30:00 — the review's p02: at 10:05 the host deleted a rival's LIVE tree), the other proof trees keep 10; A MATCH ID IS
// STAMPED ONCE — the stamp's write carries the room's mark `pm/{matchId}` (written once, never deleted but with the room) and the counter
// takes no stamp of an id already marked: a host who waits the lock out can never re-play the same match alone. (C2) `jw`'s chunk rule:
// nothing after its own end, as the other three.
test('JAYWALK — THE LOCKDOWN: B4 the jw lock is 35 min, a match id is stamped ONCE (all four trees); C2 no jw chunk after its own end', async () => {
  for (const [gid, node] of [['jaywalk', 'jw'], ['highrise', 'hr'], ['freefall', 'ff'], ['sideways', 'sw']]) {
    const T = m => `${R}/${node}/${m}`, TS = serverTimestamp();
    // (a) THE MARK: the stamp only WITH it, the mark only WITH the stamp + the counter's step; once; never deleted or moved
    await seed(proofRoom(gid));
    await assertFails(stampAt(db('p2'), `${T('mat1')}/t0`, { mark: false }), `${node}: the stamp + the counter WITHOUT the mark — refused (the new rules)`);
    await assertFails(set(ref(db('p2'), `${R}/pm/mat1`), TS), `${node}: the mark ALONE — refused`);
    await assertFails(update(ref(db('p2'), R), { [`${node}/mat1/t0`]: TS, pt: { n: 1, m: 'mat1', g: node }, 'pm/mat2': TS }), `${node}: a mark naming another match — refused`);
    await assertFails(update(ref(db('p2'), R), { [`${node}/mat1/t0`]: TS, pt: { n: 1, m: 'mat1', g: node }, 'pm/mat1': 5 }), `${node}: a mark that is not the server's time — refused`);
    await assertSucceeds(stampAt(db('p2'), `${T('mat1')}/t0`), `${node}: the stamp + the counter + the mark, ONE write`);
    assert.equal(typeof (await get(ref(db('host'), `${R}/pm/mat1`))).val(), 'number', `${node}: the room remembers the id`);
    await assertFails(remove(ref(db('host'), `${R}/pm/mat1`)), `${node}: the host never deletes a mark`);
    await assertFails(remove(ref(db('host'), `${R}/pm`)), `${node}: … nor the list`);
    await assertFails(update(ref(db('host'), R), { pm: null }), `${node}: … nor in an update`);
    await assertFails(set(ref(db('host'), `${R}/pm/mat1`), TS), `${node}: … nor moves it`);
    // (b) THE RE-STAMP (the review's p02 E1): the host deletes the tree once its lock is over (the admin stands in for the wait) and
    //     stamps the SAME match id again → refused, so no GO either; another id stamps as ever
    await env.withSecurityRulesDisabled(ctx => remove(ref(ctx.database(), T('mat1'))));
    await assertFails(stampAt(db('host'), `${T('mat1')}/t0`), `${node}: THE SAME MATCH ID stamped again — refused`);
    await assertFails(stampAt(db('host'), `${T('mat1')}/t0`, { mark: false }), `${node}: … without the mark either`);
    await assertFails(set(ref(db('host'), `${T('mat1')}/host/go`), TS), `${node}: … and no GO without the stamp`);
    await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { matchId: 'mat2' }));
    await assertSucceeds(stampAt(db('host'), `${T('mat2')}/t0`), `${node}: a NEW match id stamps as ever (the counter's next step)`);
    assert.equal((await get(ref(db('host'), `${R}/pt/n`))).val(), 2);
    // (c) THE LOCK's length: jw 35 min (10:05 and 34 min held — the review's attack), the others 10
    const room = proofRoom(gid, 'mlive');
    room.rooms[CODE][node] = {
      m1005: { t0: now() - 10 * MIN - 5000, host: { go: now() - 10 * MIN - 4900 }, p2: { go: now() - 10 * MIN - 4800, c: { 0: { s: 'U0', at: now() - 10 * MIN } } } },
      m34: { t0: now() - 34 * MIN, host: { go: now() - 34 * MIN + 100 } },
      m36: { t0: now() - 36 * MIN, host: { go: now() - 36 * MIN + 100 } },
    };
    await seed(room);
    if (node === 'jw') {
      await assertFails(remove(ref(db('host'), T('m1005'))), 'jw: a rival\'s tree at 10:05 — HELD (the review\'s p02 C)');
      await assertFails(update(ref(db('host'), R), { 'game/phase': 'final', [`jw/m1005`]: null }), 'jw: … the flip + the delete in one write (p02 C as sent)');
      await assertFails(remove(ref(db('host'), T('m34'))), 'jw: 34 min — held');
      await assertSucceeds(set(ref(db('p2'), `${T('m1005')}/p2/c/1`), chunkOf('U2')), 'jw: the rival\'s next chunk lands (p02 D)');
    } else {
      await assertSucceeds(remove(ref(db('host'), T('m1005'))), `${node}: 10:05 — its own 10-min lock is over (its match ended by 6:10)`);
      await assertSucceeds(remove(ref(db('host'), T('m34'))), `${node}: 34 min — gone`);
    }
    await assertSucceeds(remove(ref(db('host'), T('m36'))), `${node}: 36 min — gone (past every lock)`);
  }
  // (C2) jw: no chunk after its own `e` — as hr / ff / sw (the server replays anyway: the review's drift, M4)
  await seed(proofRoom('jaywalk'));
  const N = `${R}/jw/mat1/p2`;
  await assertSucceeds(stampAt(db('p2'), `${R}/jw/mat1/t0`), 'the stamp');
  await assertSucceeds(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'GO');
  await assertSucceeds(set(ref(db('p2'), `${N}/c/0`), chunkOf('U0U9')), 'a chunk');
  await assertSucceeds(update(ref(db('p2'), N), { e: { l: 2, t: 40, w: 'car' } }), 'the end');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), chunkOf('Ul')), 'C2: a chunk AFTER its own end — refused');
  await assertFails(update(ref(db('p2'), N), { 'c/1': chunkOf('Ul') }), 'C2: … in an update either');
});

// JAYWALK J2 — COURSE RULES v2: the proof node's `cv` (the course version — js/games/jaywalk/versions.js): the player's OWN node, written ONCE,
// a number 1 or 2, only beside its own GO and within 3 h of it — the chunks' window, a dropped signal never loses it (the server + the host check it against the version in force at the GO —
// a phone never picks its own; refused here, the phone plays v1 = what the server replays a run with no cv on)
test('JAYWALK J2 — the jw proof node\'s cv: own uid, once, 1 · 2 · 3 (JAYWALK ENDLESS — course rules v3), only after its own GO and within 3 h of it', async () => {
  const room = playingRoom('play');
  room.rooms[CODE].game = { id: 'jaywalk', matchId: 'mm1', phase: 'play', participants: { host: true, p2: true }, playAt: now() - 5000, seed: 's', mode: 'match' };
  room.rooms[CODE].jw = { mm1: { host: { go: now() - 4 * 3600000 }, t0: now() } };   // (the stamp SEEDED: a tree begun is never stamped afterwards — and since the switch-over closed (Nov 27) a GO needs one; never date-bound)
  await seed(room);
  const N = `${R}/jw/mm1/p2`;
  await assertFails(set(ref(db('p2'), `${N}/cv`), 2), 'not before its own GO');
  await assertSucceeds(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'GO');
  await assertFails(set(ref(db('p2'), `${N}/cv`), 4), 'a version that does not exist');
  await assertFails(set(ref(db('p2'), `${N}/cv`), '2'), 'a number, never a string');
  await assertFails(set(ref(db('p2'), `${N}/cv`), 0), 'never 0');
  await assertFails(set(ref(db('host'), `${N}/cv`), 2), 'never another player\'s');
  await assertSucceeds(set(ref(db('p2'), `${N}/cv`), 2), 'cv beside its GO');
  await assertFails(set(ref(db('p2'), `${N}/cv`), 1), 'written ONCE (never changed after the course is seen)');
  await assertFails(set(ref(db('p2'), `${N}/cv`), null), '… never removed');
  await assertFails(set(ref(db('host'), `${R}/jw/mm1/host/cv`), 2), 'more than 3 h after its own GO (the chunks\' own window): refused');
  // (JAYWALK ENDLESS — course rules v3: a fresh node may name 3)
  room.rooms[CODE].game.matchId = 'mm3'; room.rooms[CODE].jw = { mm3: { t0: now() } };
  await seed(room);
  const N3 = `${R}/jw/mm3/p2`;
  await assertSucceeds(set(ref(db('p2'), `${N3}/go`), serverTimestamp()), 'GO (v3)');
  await assertSucceeds(set(ref(db('p2'), `${N3}/cv`), 3), 'cv 3 — COURSE RULES v3');
});

// HIGH RISE GO FIX (Nov 28 — docs/games/passes/highrise-go-fix.md) — THE SOLO GO's PROBE: the SDK's own client, a phone with the room's live
// mirror on the match's tree (room.js's livePaths listener), the line dead while the GO is in the air. The old plain set shows the phone's
// ESTIMATE of the server's time to every look (the mirror and a get under it: the SDK answers both from its local view); a transaction never
// applied locally shows NOTHING until the server has it — and then exactly the server's value.
test('HIGH RISE GO FIX — THE SOLO GO\'s PROBE: while the GO is in the air no look at the node yields an estimate (a transaction never applied locally); the control (a plain set) yields one, and another value lands', async () => {
  const go = { plain: p => set(p, serverTimestamp()), tx: p => runTransaction(p, cur => (cur == null ? serverTimestamp() : undefined), { applyLocally: false }) };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  for (const kind of ['plain', 'tx']) {
    const room = proofRoom('highrise'); room.rooms[CODE].game.mode = 'solo'; room.rooms[CODE].game.participants = { p2: true };
    await seed(room);
    const d = db('p2'), T = `${R}/hr/mat1`, N = ref(d, `${T}/p2`);
    const mirror = [], looks = [];
    let first;
    const ready = new Promise(res => { first = res; });
    const off = onValue(ref(d, T), s => { const v = s.child('p2/go').val(); first(); if (v != null) mirror.push(v); });
    await ready;
    await assertSucceeds(stampAt(d, `${T}/t0`));
    d.goOffline();
    const w = go[kind](ref(d, `${T}/p2/go`));
    w.catch(() => {});
    for (let i = 0; i < 12; i++) { looks.push(Promise.race([get(N).then(s => (s.val() && s.val().go) || 0, () => 0), sleep(90).then(() => 0)])); await sleep(100); }   // (1.2 s in the air: go.js looks at the node at 1.25 s)
    const seen = (await Promise.all(looks)).filter(Boolean), air = mirror.slice();
    d.goOnline();
    await w;
    const landed = (await get(N)).val().go;
    off();
    if (kind === 'plain') {
      assert.ok(air.length > 0 && seen.length > 0, `the control: a plain set shows the phone's estimate at once (${seen.length} of 12 looks)`);
      assert.ok(seen.every(v => v !== landed) && landed - seen[0] > 800, `… and it is NOT the GO: the server stamped ${landed - seen[0]} ms after it — the phone would have climbed another tower`);
    } else {
      assert.deepEqual(air, [], 'the mirror: nothing while it is in the air'); assert.deepEqual(seen, [], 'a look at the node: nothing — twelve of twelve');
      assert.deepEqual([...new Set(mirror)], [landed], 'then the server\'s value, and only that');
    }
  }
});

test('THIS WEEK: the CHAMPION’s public part is read by anyone signed in, written by nobody; its pid, the rest of progress/ + the weeks are the server’s alone', async () => {
  const pub = { id: '0123456789abcdef', week: 'w20261123', pts: 512, at: 5 };
  await seed({ progress: { champion: { pid: 'paaaaaaaaaaa', pub }, dailies: { on: true } }, week: { w20261130: { r: { paaaaaaaaaaa: { t: 80, at: 1 } }, b: { password: { paaaaaaaaaaa: { s: 4, at: 1 } } } } }, uids: { me: 'paaaaaaaaaaa' } });
  await assertSucceeds(get(ref(db('anyone'), 'progress/champion/pub')));
  await assertFails(get(ref(db(null), 'progress/champion/pub')), 'not without signing in');
  for (const u of ['me', 'anyone']) {
    for (const p of ['progress/champion', 'progress/champion/pid', 'progress', 'progress/dailies', 'week', 'week/w20261130', 'week/w20261130/r', 'week/w20261130/r/paaaaaaaaaaa']) await assertFails(get(ref(db(u), p)), `${u} reads ${p}`);
    for (const [p, v] of [['progress/champion/pub', { ...pub, id: 'ffffffffffffffff' }], ['progress/champion/pub/pts', 9999], ['progress/champion', null], ['progress/champion/pid', 'pbbbbbbbbbbb'], ['week/w20261130/r/paaaaaaaaaaa', { t: 9999, at: 1 }], ['week/w20261130/r/paaaaaaaaaaa/t', 9999], ['week/w20261130/b/password/paaaaaaaaaaa', { s: 2, at: 1 }], ['week/w20261130/full', 1]])
      await assertFails(set(ref(db(u), p), v), `${u} writes ${p}`);
  }
});

// ---- LIGHTS OUT P1 — THE NETWORK SPIKE: lo/{match} (docs/lightsout.md "THE NET" — the lockstep's tree: every path, own-seat-only writes,
// the idle marker's limits). js/games/lightsout/net.js writes exactly these shapes; tests/fixtures/lightsout-fakedb.mjs mirrors the limits.
const LO = 'lo/spike1';
// (THE LOCKDOWN PASS — A5: lo/ is SHUT in database.rules.json until LIGHTS OUT goes live; these tests run on the LAB's block —
//  tests/fixtures/lo-lab-rules.json — loaded for each test and the repo's rules put back after it)
const loTest = (name, fn) => test(name, async () => {
  await loadRules('demo-arcade', labRules());
  try { await fn(); } finally { await loadRules('demo-arcade', rules); }
});
test('THE LOCKDOWN PASS — A5: lo/ (LIGHTS OUT, not a game yet) is SHUT in the published rules: nobody reads or writes a match', async () => {
  await seed(loTree());
  for (const u of ['ann', 'zed', null]) await assertFails(get(ref(db(u), LO)), `${u} reads a match`);
  await assertFails(set(ref(db('ann'), 'lo/fresh1/meta'), { host: 'ann', seed: 1, at: serverTimestamp(), d: 4 }), 'a visitor opens a match');
  await assertFails(set(ref(db('ann'), `${LO}/in/0/2`), 'abcd'), 'a seat writes a chunk');
  await assertFails(set(ref(db('ann'), LO), null), 'the host removes it');
});
const loMeta = (host = 'ann') => ({ host, seed: 12345, at: now(), d: 4 });
const loTree = (extra = {}) => ({ lo: { spike1: { meta: loMeta(), n: 2, seat: { ann: '0', bob: '1' }, t0: now() - 10_000, ...extra } } });

loTest('LIGHTS OUT lo: the match is readable by a signed-in phone that knows its id — never listed, never by a stranger', async () => {
  await seed(loTree());
  await assertSucceeds(get(ref(db('zed'), LO)));
  await assertFails(get(ref(db(null), LO)));
  await assertFails(get(ref(db('ann'), 'lo')));
});

loTest('LIGHTS OUT lo: meta — the host, once, with a whole seed + a delay of 2 … 8', async () => {
  const meta = { host: 'ann', seed: 99, at: serverTimestamp(), d: 4 };
  await assertFails(set(ref(db('bob'), `${LO}/meta`), meta));                                  // (never in another uid's name)
  await assertFails(set(ref(db('ann'), `${LO}/meta`), { ...meta, d: 9 }));
  await assertFails(set(ref(db('ann'), `${LO}/meta`), { ...meta, d: 1 }));
  await assertFails(set(ref(db('ann'), `${LO}/meta`), { ...meta, seed: 1.5 }));
  await assertFails(set(ref(db('ann'), `${LO}/meta`), { ...meta, at: 5 }));
  await assertFails(set(ref(db('ann'), `${LO}/meta`), { ...meta, extra: 1 }));
  await assertFails(set(ref(db('ann'), 'lo/BAD ID/meta'), meta));
  await assertSucceeds(set(ref(db('ann'), `${LO}/meta`), meta));
  await assertFails(set(ref(db('ann'), `${LO}/meta`), { ...meta, seed: 100 }));                // (once)
  await assertFails(set(ref(db('ann'), `${LO}/junk`), 1));
});

loTest('LIGHTS OUT lo: a seat is taken WITH the counter, in order, at most four, never after the start', async () => {
  await seed({ lo: { spike1: { meta: loMeta() } } });
  const take = (uid, i, n = i + 1) => update(ref(db(uid), LO), { [`seat/${uid}`]: String(i), n });
  await assertFails(set(ref(db('ann'), `${LO}/seat/ann`), '0'));                              // (no counter)
  await assertFails(set(ref(db('ann'), `${LO}/n`), 1));                                       // (no seat)
  await assertFails(take('ann', 1, 1));                                                       // (not the next seat)
  await assertFails(update(ref(db('ann'), LO), { 'seat/bob': '0', n: 1 }));                   // (never another uid's seat)
  await assertSucceeds(take('ann', 0));
  await assertFails(take('ann', 1));                                                          // (one seat an account)
  await assertFails(take('bob', 0, 1));                                                       // (taken: the counter moved)
  await assertFails(take('bob', 1, 3));
  await assertSucceeds(take('bob', 1));
  await assertSucceeds(take('cat', 2));
  await assertSucceeds(take('dan', 3));
  await assertFails(take('eve', 4));                                                          // (full)
  await seed({ lo: { spike1: { meta: loMeta(), n: 1, seat: { ann: '0' }, t0: now() } } });
  await assertFails(take('bob', 1));                                                          // (the seats are frozen by the stamp)
});

loTest('LIGHTS OUT lo: THE STAMP — a seated phone (or the host), the server\'s time, once, never with no seat taken', async () => {
  await seed({ lo: { spike1: { meta: loMeta() } } });
  await assertFails(set(ref(db('ann'), `${LO}/t0`), serverTimestamp()));                      // (nobody seated)
  await seed({ lo: { spike1: { meta: loMeta('hal'), n: 1, seat: { ann: '0' } } } });
  await assertFails(set(ref(db('zed'), `${LO}/t0`), serverTimestamp()));                      // (a stranger)
  await assertFails(set(ref(db('ann'), `${LO}/t0`), 12345));                                  // (not the server's time)
  await assertSucceeds(set(ref(db('ann'), `${LO}/t0`), serverTimestamp()));
  await assertFails(set(ref(db('ann'), `${LO}/t0`), serverTimestamp()));                      // (once)
  await seed({ lo: { spike1: { meta: loMeta('hal'), n: 1, seat: { ann: '0' } } } });
  await assertSucceeds(set(ref(db('hal'), `${LO}/t0`), serverTimestamp()));                   // (the host who only watches)
});

loTest('LIGHTS OUT lo: a chunk — the seat\'s own, once, an even tick, 4 hex (+ a wake), only in a started match, never where an idle marker is', async () => {
  await seed({ lo: { spike1: { meta: loMeta(), n: 2, seat: { ann: '0', bob: '1' } } } });
  await assertFails(set(ref(db('ann'), `${LO}/in/0/0`), 'f0f0'));                             // (not started)
  await seed(loTree({ idle: { 0: { 40: now() - 500 } } }));
  await assertSucceeds(set(ref(db('ann'), `${LO}/in/0/0`), 'f0f0'));
  await assertFails(set(ref(db('ann'), `${LO}/in/0/0`), '0000'));                             // (once)
  await assertFails(remove(ref(db('ann'), `${LO}/in/0/0`)));
  await assertFails(set(ref(db('ann'), `${LO}/in/1/0`), 'f0f0'));                             // (never another seat's)
  await assertFails(set(ref(db('zed'), `${LO}/in/0/2`), 'f0f0'));                             // (a stranger)
  await assertFails(set(ref(db('ann'), `${LO}/in/0/3`), 'f0f0'));                             // (an odd tick)
  await assertFails(set(ref(db('ann'), `${LO}/in/0/02`), 'f0f0'));
  await assertFails(set(ref(db('ann'), `${LO}/in/0/100000`), 'f0f0'));
  await assertFails(set(ref(db('ann'), `${LO}/in/0/2`), 'f0f'));
  await assertFails(set(ref(db('ann'), `${LO}/in/0/2`), 'F0F0'));
  await assertFails(set(ref(db('ann'), `${LO}/in/0/2`), 'f0f04'));
  await assertFails(set(ref(db('ann'), `${LO}/in/0/2`), 61680));
  await assertSucceeds(set(ref(db('ann'), `${LO}/in/0/2`), 'f0f01'));                         // (a chunk that wakes seat 1)
  await assertFails(set(ref(db('ann'), `${LO}/in/0/40`), 'f0f0'));                            // (an idle marker holds that slot)
  await assertSucceeds(update(ref(db('ann'), LO), { 'in/0/4': '0a0b', 'in/0/6': 'f0f0', 'hb/0': serverTimestamp() }));   // (a burst + the heartbeat, one update)
  await assertFails(update(ref(db('ann'), LO), { 'in/0/8': '0a0b', 'in/0/40': 'f0f0' }));     // (all or nothing)
  await assertSucceeds(set(ref(db('bob'), `${LO}/in/1/36000`), 'f0f0'));
  await seed({ lo: { spike1: { meta: loMeta(), n: 2, seat: { ann: '0', bob: '1' }, t0: now() - 41 * 60_000 } } });
  await assertFails(set(ref(db('ann'), `${LO}/in/0/0`), 'f0f0'));                             // (the tree takes writes for 40 minutes)
});

loTest('LIGHTS OUT lo: the heartbeat + the wake request — the seat\'s own, the server\'s time', async () => {
  await seed(loTree());
  for (const node of ['hb', 'wake']) {
    await assertSucceeds(set(ref(db('ann'), `${LO}/${node}/0`), serverTimestamp()));
    await assertFails(set(ref(db('ann'), `${LO}/${node}/0`), 5));
    await assertFails(set(ref(db('ann'), `${LO}/${node}/1`), serverTimestamp()));
    await assertFails(set(ref(db('zed'), `${LO}/${node}/0`), serverTimestamp()));
  }
});

loTest('LIGHTS OUT lo: THE IDLE MARKER — another seat, once, only after 3 s of that seat\'s silence, only where no chunk is', async () => {
  // bob (seat 1) has been silent 5 s; his last chunk is at slot 20
  await seed(loTree({ hb: { 0: now(), 1: now() - 5000 }, in: { 1: { 20: 'f0f0' } } }));
  await assertFails(set(ref(db('bob'), `${LO}/idle/1/22`), serverTimestamp()));               // (never your own seat)
  await assertFails(set(ref(db('zed'), `${LO}/idle/1/22`), serverTimestamp()));               // (a stranger)
  await assertFails(set(ref(db('ann'), `${LO}/idle/1/20`), serverTimestamp()));               // (a chunk is there)
  await assertFails(set(ref(db('ann'), `${LO}/idle/1/23`), serverTimestamp()));               // (an odd tick)
  await assertFails(set(ref(db('ann'), `${LO}/idle/7/22`), serverTimestamp()));
  await assertFails(set(ref(db('ann'), `${LO}/idle/1/22`), 12345));                           // (not the server's time)
  await assertFails(set(ref(db('bob'), `${LO}/idle/0/22`), serverTimestamp()));               // (ann wrote a moment ago)
  await assertSucceeds(runTransaction(ref(db('ann'), `${LO}/idle/1/22`), cur => (cur == null ? serverTimestamp() : undefined), { applyLocally: false }));
  await assertFails(set(ref(db('ann'), `${LO}/idle/1/22`), serverTimestamp()));               // (once: first writer wins)
  await assertFails(set(ref(db('bob'), `${LO}/in/1/22`), 'f0f0'));                            // (… and bob's chunk can no longer land there)
  await assertSucceeds(set(ref(db('bob'), `${LO}/in/1/24`), 'f0f0'));                         // (a later slot is his again: the wake's way back)
  // a seat that never wrote anything: silent from tick 0 = the stamp + the 3 s lead
  await seed({ lo: { spike1: { meta: loMeta(), n: 2, seat: { ann: '0', bob: '1' }, t0: now() - 4000 } } });
  await assertFails(set(ref(db('ann'), `${LO}/idle/1/0`), serverTimestamp()));                // (4 s after the stamp = 1 s into the run)
  await seed({ lo: { spike1: { meta: loMeta(), n: 2, seat: { ann: '0', bob: '1' }, t0: now() - 7000 } } });
  await assertSucceeds(set(ref(db('ann'), `${LO}/idle/1/0`), serverTimestamp()));
  await seed({ lo: { spike1: { meta: loMeta(), n: 2, seat: { ann: '0', bob: '1' }, hb: { 1: now() - 2000 }, t0: now() - 60_000 } } });
  await assertFails(set(ref(db('ann'), `${LO}/idle/1/0`), serverTimestamp()));                // (2 s of silence is not 3)
});

loTest('LIGHTS OUT lo: the hashes + the end — the seat\'s own, once, numbers only', async () => {
  await seed(loTree());
  await assertSucceeds(set(ref(db('ann'), `${LO}/h/0/1`), 4294967295));
  await assertFails(set(ref(db('ann'), `${LO}/h/0/1`), 7));                                   // (once)
  await assertFails(set(ref(db('ann'), `${LO}/h/1/1`), 7));
  await assertFails(set(ref(db('ann'), `${LO}/h/0/2`), 'abc'));
  await assertFails(set(ref(db('ann'), `${LO}/h/0/2`), -1));
  await assertFails(set(ref(db('ann'), `${LO}/h/0/x`), 7));
  await assertFails(set(ref(db('zed'), `${LO}/h/0/3`), 7));
  await assertFails(set(ref(db('ann'), `${LO}/e/0`), { t: 100, h: 5 }));
  await assertFails(set(ref(db('ann'), `${LO}/e/0`), { t: 100, h: 5, w: 3, x: 1 }));
  await assertFails(set(ref(db('ann'), `${LO}/e/0`), { t: 36001, h: 5, w: 3 }));
  await assertFails(set(ref(db('bob'), `${LO}/e/0`), { t: 100, h: 5, w: 3 }));
  await assertSucceeds(set(ref(db('ann'), `${LO}/e/0`), { t: 100, h: 5, w: 3 }));
  await assertFails(set(ref(db('ann'), `${LO}/e/0`), { t: 101, h: 5, w: 3 }));                // (once)
});

loTest('LIGHTS OUT lo: only the host removes a match — before its start, after an end, never a live one', async () => {
  await seed(loTree());
  await assertFails(remove(ref(db('ann'), LO)));                                              // (live: no end yet)
  await assertFails(remove(ref(db('bob'), LO)));
  await seed(loTree({ e: { 1: { t: 100, h: 5, w: 3 } } }));
  await assertFails(remove(ref(db('bob'), LO)));                                              // (not the host)
  await assertFails(set(ref(db('ann'), LO), { meta: loMeta() }));                             // (never overwritten whole)
  await assertSucceeds(remove(ref(db('ann'), LO)));
  await seed({ lo: { spike1: { meta: loMeta(), n: 1, seat: { ann: '0' } } } });
  await assertSucceeds(remove(ref(db('ann'), LO)));                                           // (never started)
});

// SIDEWAYS P4A — THE PROOF NODE: rooms/{CODE}/sw/{matchId}/{uid} — FREEFALL's ff node, mirrored (docs/sideways.md "THE PROOF"): THE STAMP
// first, GO once (the server's time), the packed input log's chunks (append only, server-stamped, the alphabet . - + ! 0-9 a-z), a HOLD's
// way back (h/0 … 2), the end once — `e` = { c: corners, t, w }; nothing before GO, nothing after the end; own uid + own match only.
test('SIDEWAYS P4A — the sw proof node: THE STAMP then GO once, server-stamped append-only chunks, a hold\'s stamp, the end { c, t, w } once; own uid + own match only; only while SIDEWAYS is the game on', async () => {
  const room = playingRoom('play');
  room.rooms[CODE].game = { id: 'sideways', matchId: 'sm1', phase: 'play', participants: { p2: true }, playAt: now() - 5000, seed: 's', mode: 'solo' };
  room.rooms[CODE].players.p3 = { name: 'THREE', color: 'green', avatar: 'hex', joinedAt: 3 };
  await seed(room);
  const N = `${R}/sw/sm1/p2`, T = `${R}/sw/sm1`, C = x => ({ s: x, at: serverTimestamp() });
  await assertFails(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'no GO before THE STAMP');
  await assertFails(stampAt(db('p3'), `${T}/t0`), 'seated but not in the run: no stamp');
  await assertSucceeds(stampAt(db('p2'), `${T}/t0`), 'THE STAMP (t0 + the room\'s tree counter, g = sw)');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), C('-a.l')), 'no chunk before GO');
  await assertFails(set(ref(db('p2'), `${N}/go`), now() - 60000), 'GO is the SERVER\'s time');
  await assertSucceeds(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'GO');
  await assertFails(set(ref(db('p2'), `${N}/go`), serverTimestamp()), 'GO is written once');
  await assertFails(set(ref(db('p3'), `${R}/sw/sm1/p3/go`), serverTimestamp()), 'never another player\'s node / not in the run');
  await assertSucceeds(set(ref(db('p2'), `${N}/rs`), 'v4'), 'the rule set, behind GO');
  await assertSucceeds(set(ref(db('p2'), `${N}/c/0`), C('-a.l+1')), 'a chunk of the packed log (. - + and base 36), stamped by the server');
  await assertFails(set(ref(db('p2'), `${N}/c/0`), C('-a.l+2')), 'a chunk is written ONCE');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), { s: '+1', at: now() - 60000 }), 'a chunk\'s time is the server\'s');
  await assertFails(set(ref(db('p2'), `${N}/c/1`), C('+1 +2')), 'the packed alphabet only');
  await assertSucceeds(set(ref(db('p2'), `${N}/c/1`), C('!4o')), 'a chunk with a HOLD (!)');
  await assertSucceeds(set(ref(db('p2'), `${N}/h/0`), serverTimestamp()), 'the hold\'s way back, stamped');
  await assertFails(set(ref(db('p2'), `${N}/h/3`), serverTimestamp()), 'three holds a run: h/0 … 2');
  await assertFails(set(ref(db('p2'), `${N}/e`), { f: 3, t: 400, w: 'out' }), 'the end is CORNERS (c), never FREEFALL\'s floors');
  await assertFails(set(ref(db('p2'), `${N}/e`), { c: 3 }), '… and needs its tick');
  await assertFails(set(ref(db('p2'), `${N}/e`), { c: 3, t: 400, w: 'out', claimed: 1 }), '… no other field');
  await assertSucceeds(update(ref(db('p2'), N), { e: { c: 3, t: 400, w: 'out' } }), 'the end');
  await assertFails(set(ref(db('p2'), `${N}/e`), { c: 9, t: 400 }), 'the end is written once');
  await assertFails(set(ref(db('p2'), `${N}/c/2`), C('+1')), 'NOTHING after the end');
  await assertFails(remove(ref(db('host'), T)), 'the host never deletes the LIVE run\'s tree');
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { id: 'freefall', matchId: 'sm2', phase: 'play' }));
  await assertFails(stampAt(db('p2'), `${R}/sw/sm2/t0`), 'sw only while SIDEWAYS is the game on');
});

// SIDEWAYS — THE HOLD + THE CAP (D6 — the server review): a SIDEWAYS proof node holds at most 7,500 chunks (keys 0 … 7499) of at most 200
// characters — the room's / a solo run's rooms/{CODE}/sw/… AND a daily try's dly/sideways/… (was 10,000 × 400). The biggest honest try: THE
// CEILING (30:00) ends every run — ~4,400 chunks of ≤ 9 characters; the writer's own most 7,200 in 30:00 (docs/sideways.md "THE CAP")
test('SIDEWAYS — THE HOLD + THE CAP, D6: a room\'s and a daily try\'s chunk keys 0 … 7499, ≤ 200 characters a chunk — past either refused', async () => {
  const room = playingRoom('play');
  room.rooms[CODE].game = { id: 'sideways', matchId: 'cap1', phase: 'play', participants: { p2: true }, playAt: now() - 1_300_000, seed: 's', mode: 'solo' };
  room.rooms[CODE].sw = { cap1: { p2: { t0: now() - 1_301_000, go: now() - 1_300_000, rs: 'v12' } } };
  const D = 'dly/sideways/d20261216/w', t0 = now() - 1_300_000;   // (a try ~22 min in: THE CHUNK CLOCK takes a 7xxx key from ~1,000 s)
  await seed({ ...room, dly: { sideways: { d20261216: { w: { u1: { 0: { go: t0, z: t0 + 1_900_000, rs: 'v12', p: 'pAAAAAAAAAAA' } } } } } } });
  const C = x => ({ s: x, at: serverTimestamp() });
  for (const [who, base] of [['p2', `${R}/sw/cap1/p2/c`], ['u1', `${D}/u1/0/c`]]) {
    await assertSucceeds(set(ref(db(who), `${base}/0`), C('+1'.repeat(100))), `${base}: 200 characters — taken`);
    await assertFails(set(ref(db(who), `${base}/1`), C('+1'.repeat(100) + '2')), `${base}: 201 characters — refused`);
    await assertFails(set(ref(db(who), `${base}/1`), C('+1'.repeat(200))), `${base}: 400 characters (the old bound) — refused`);
    await assertSucceeds(set(ref(db(who), `${base}/1`), C('-a.l+1')), `${base}: the next chunk`);
    await assertSucceeds(set(ref(db(who), `${base}/4400`), C('+1')), `${base}: key 4400 (a whole 30:00 run's ~4,400) — taken`);
    await assertSucceeds(set(ref(db(who), `${base}/7499`), C('+1')), `${base}: key 7499 (the 7,500th chunk) — taken`);
    await assertFails(set(ref(db(who), `${base}/7500`), C('+1')), `${base}: key 7500 — refused`);
    await assertFails(set(ref(db(who), `${base}/9999`), C('+1')), `${base}: key 9999 (the old bound) — refused`);
  }
});

// FREEFALL — THE TWO REDS + THE CAP (D6 — the server review): a FREEFALL proof node holds at most 8,000 chunks (keys 0 … 7999) of at most 200
// characters — the room's (a match / a room's solo run) rooms/{CODE}/ff/… AND a daily try's legs dly/freefall/… (was 10,000 × 400). The
// biggest honest run: THE CEILING (30:00) with a move EVERY tick — one chunk a 250 ms flush = 7,200, ≤ 51 characters (docs/freefall.md "THE CAP")
test('FREEFALL — THE TWO REDS + THE CAP, D6: a room\'s and a daily leg\'s chunk keys 0 … 7999, ≤ 200 characters a chunk — past either refused', async () => {
  const room = playingRoom('play');
  room.rooms[CODE].game = { id: 'freefall', matchId: 'fcap1', phase: 'play', participants: { p2: true }, playAt: now() - 1_300_000, seed: 's', mode: 'match' };
  room.rooms[CODE].ff = { fcap1: { t0: now() - 1_301_000, p2: { go: now() - 1_300_000, rs: 'deep' } } };
  const D = 'dly/freefall/d20261218/w', t0 = now() - 1_300_000;   // (a try ~22 min in: THE CHUNK CLOCK takes a 7xxx key from ~1,000 s)
  await seed({ ...room, dly: { freefall: { d20261218: { w: { u1: { 0: { 0: { go: t0, z: t0 + 1_900_000 } } } } } } } });
  const C = x => ({ s: x, at: serverTimestamp() });
  for (const [who, base] of [['p2', `${R}/ff/fcap1/p2/c`], ['u1', `${D}/u1/0/0/c`]]) {
    await assertSucceeds(set(ref(db(who), `${base}/0`), C('+1'.repeat(100))), `${base}: 200 characters — taken`);
    await assertFails(set(ref(db(who), `${base}/1`), C('+1'.repeat(100) + '2')), `${base}: 201 characters — refused`);
    await assertFails(set(ref(db(who), `${base}/1`), C('+1'.repeat(200))), `${base}: 400 characters (the old bound) — refused`);
    await assertSucceeds(set(ref(db(who), `${base}/1`), C('-4r.2+1')), `${base}: the next chunk`);
    await assertSucceeds(set(ref(db(who), `${base}/7199`), C('+1')), `${base}: key 7199 (a whole 30:00 run's 7,200th) — taken`);
    await assertSucceeds(set(ref(db(who), `${base}/7999`), C('+1')), `${base}: key 7999 (the 8,000th chunk) — taken`);
    await assertFails(set(ref(db(who), `${base}/8000`), C('+1')), `${base}: key 8000 — refused`);
    await assertFails(set(ref(db(who), `${base}/9999`), C('+1')), `${base}: key 9999 (the old bound) — refused`);
  }
});

// ---- THE LOCKDOWN PASS (THE SERVER REVIEW Dec 12)
test('THE LOCKDOWN PASS — A1: game/id + game/phase take a short plain string only (an object never reaches /admin)', async () => {
  await seed(lobbyRoom());
  const PAY = { html: '<img src=x onerror="window.__pwned=1">' };
  await assertFails(set(ref(db('host'), `${R}/game`), { id: PAY, phase: 'play', matchId: 'm1' }), 'an object id');
  await assertFails(set(ref(db('host'), `${R}/game`), { id: 'prism', phase: PAY, matchId: 'm1' }), 'an object phase');
  await assertFails(set(ref(db('host'), `${R}/game`), { id: 'prism', phase: 'x'.repeat(17), matchId: 'm1' }), 'a long phase');
  await assertFails(set(ref(db('host'), `${R}/game`), { id: '<b>', phase: 'play', matchId: 'm1' }), 'markup in the id');
  await assertSucceeds(set(ref(db('host'), `${R}/game`), { id: 'prism', phase: 'play', matchId: 'm1' }));
  await assertSucceeds(update(ref(db('host'), `${R}/game`), { phase: 'r1-reveal' }));
});

test('THE LOCKDOWN PASS — A2 (b): a stranger seated 11 s ago never takes the host (THE SERVER REVIEW v1b); a seat ≥ 2 min old does; mid-game only one seated before the start', async () => {
  const off = { online: false, lastSeen: now() - 60_000 }, on = { online: true, lastSeen: now() };
  const r = lobbyRoom();
  r.rooms[CODE].players.host.joinedAt = now() - 600_000;
  r.rooms[CODE].players.p2.joinedAt = now() - 11_000;
  r.rooms[CODE].presence = { host: off, p2: on };
  await seed(r);
  await assertFails(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'), 'seated 11 s ago: the host gone or not, no claim');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${R}/players/p2/joinedAt`), now() - 180_000));
  await assertSucceeds(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'), 'a seat 3 minutes old takes over a host gone 60 s');
  // a game: the beat stale, the claimer seated BEFORE meta/go → yes; seated after the start → no
  const g = playingRoom();
  g.rooms[CODE].meta.hostBeat = now() - 60_000; g.rooms[CODE].meta.go = { at: now() - 30_000, m: 'm1', g: 'cipher' };
  g.rooms[CODE].players.p2.joinedAt = now() - 40_000; g.rooms[CODE].players.late = { ...g.rooms[CODE].players.p2, joinedAt: now() - 20_000 };
  g.rooms[CODE].presence = { host: off, p2: on, late: on };
  await seed(g);
  await assertFails(set(ref(db('late'), `${R}/meta/hostId`), 'late'), 'sat down mid-game');
  await assertSucceeds(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'), 'in the room before the start');
});

test('THE LOCKDOWN PASS — A4: game, meta/settings + meta/lm are bounded (THE SERVER REVIEW b2-blob: 8 MB in one write; a 1 MB lm string; 2,000 made-up games)', async () => {
  await seed(lobbyRoom());
  const big = 'x'.repeat(4001);
  await assertFails(set(ref(db('host'), `${R}/game`), { id: 'prism', phase: 'play', matchId: 'm1', blob: big }), 'a 4,001-char leaf under game');
  await assertFails(set(ref(db('host'), `${R}/game`), { id: 'prism', phase: 'play', matchId: 'm1', a: { b: { c: { d: { e: { f: { g: { h: { i: 1 } } } } } } } } }), 'nine levels under game');
  await assertSucceeds(set(ref(db('host'), `${R}/game`), { id: 'prism', phase: 'play', matchId: 'm1', participants: { host: true, p2: true }, a: { b: { c: { d: { e: { f: { g: { h: 'x'.repeat(4000) } } } } } } } }), 'eight levels + a 4,000-char leaf');
  await assertFails(update(ref(db('host'), `${R}/meta/settings`), { madeup: { k: 1 } }), 'a made-up game in settings');
  await assertFails(update(ref(db('host'), `${R}/meta/settings/prism`), { 'bad key!': 1 }), 'an odd settings key');
  await assertSucceeds(update(ref(db('host'), `${R}/meta/settings`), { prism: { mode: 'rush', n: 3 }, chat: { filter: 'mild' }, solo: { on: true, g: 'jaywalk' } }));
  const lm = { m: 'lm1', t0: now(), songs: ['song-a'], sd: [180000], bag: { mood: 'night', left: ['song-b'] } };
  await assertSucceeds(set(ref(db('host'), `${R}/meta/lm`), lm));
  await assertFails(set(ref(db('host'), `${R}/meta/lm`), { ...lm, songs: ['x'.repeat(1_000_000)] }), 'a 1 MB song id');
  await assertFails(set(ref(db('host'), `${R}/meta/lm/songs`), 'x'.repeat(1_000_000)), 'a 1 MB string AT songs (the review\'s b2-blob)');
  await assertFails(set(ref(db('host'), `${R}/meta/lm/sd`), 5), 'sd is a list');
  await assertFails(set(ref(db('host'), `${R}/meta/lm`), { ...lm, junk: 1 }), 'nothing else in lm');
  await assertFails(set(ref(db('host'), `${R}/meta/lm`), { ...lm, bag: { mood: 'night', left: ['a'], extra: 'x' } }), 'nothing else in the bag');
});

test('THE LOCKDOWN PASS — A4: THE CHUNK CLOCK — a burst of chunks right after GO is refused in ONE write (rooms jw/hr/ff/sw + the dailies)', async () => {
  const room = playingRoom('play');
  room.rooms[CODE].game = { id: 'freefall', matchId: 'mf1', phase: 'play', participants: { host: true, p2: true }, playAt: now() - 5000, seed: 's', mode: 'match' };
  room.rooms[CODE].ff = { mf1: { t0: now() - 3000, p2: { go: now() - 1000 } } };
  await seed(room);
  const N = `${R}/ff/mf1/p2`, at = serverTimestamp();
  const burst = Object.fromEntries(Array.from({ length: 600 }, (_, i) => [`c/${i}`, { s: 'a', at }]));
  await assertFails(update(ref(db('p2'), N), burst), '600 chunks in one write, one second after GO');
  const ok = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`c/${i}`, { s: 'a', at }]));
  await assertSucceeds(update(ref(db('p2'), N), ok), 'the first dozen at once (the judge\'s slack)');
});

test('THE LOCKDOWN PASS — A2 (b): a host who LEFT the room for good is replaced at once by the first online player (MOVE HERE, a missed hand-off)', async () => {
  const on = { online: true, lastSeen: now(), v: 2, c: { c1: true } };
  const r = lobbyRoom();
  delete r.rooms[CODE].players.host;
  r.rooms[CODE].players.p2.joinedAt = now() - 5000;
  r.rooms[CODE].presence = { p2: on };
  await seed(r);
  await assertSucceeds(set(ref(db('p2'), `${R}/meta/hostId`), 'p2'), 'the host is gone (no seat): a 5-second seat takes over');
});

// OC10 — THE SERVER GRADES OVERCLOCK SOLO: the solo run's PROOF TREE rooms/{CODE}/ocs/{match} (js/games/overclock/proof.js — the proof games'
// pattern): THE STAMP at the host's start (meta/go names the match), THE HEAD + THE GO once (the seed is made of the GO — no re-roll), one
// write-once, server-stamped leaf a challenge (own node, the sizes, THE CHUNK CLOCK, its own GO + 3 h), the host only prunes an old, finished tree
test('OC10 — OVERCLOCK\'s solo tree `ocs`: the stamp at the start, THE HEAD + THE GO once (no re-roll), write-once server-stamped leaves (own node, bounded, the chunk clock); the host prunes only an old finished tree', async () => {
  const room = lobbyRoom();
  room.rooms[CODE].meta.status = 'playing';
  room.rooms[CODE].meta.go = { at: now(), m: 'socm1', g: 'overclock' };
  room.rooms[CODE].players.p3 = { name: 'THREE', color: 'green', avatar: 'hex', joinedAt: 3 };
  room.rooms[CODE].kicked = { p3: true };
  await seed(room);
  const T = `${R}/ocs/socm1`, N = `${T}/host`, head = { m: 'quick', pl: 'math trivia' };
  await assertFails(update(ref(db('host'), N), { h: head, go: serverTimestamp() }), 'no GO before THE STAMP');
  await assertFails(set(ref(db('host'), `${T}/t0`), serverTimestamp()), 'the stamp only WITH the room\'s tree counter (THE TREE CAP)');
  await assertFails(stampAt(db('host'), `${R}/ocs/other1/t0`), 'only the match the host\'s start stamped (meta/go)');
  await assertFails(stampAt(db('p3'), `${T}/t0`), 'a kicked seat never stamps');
  await assertSucceeds(stampAt(db('host'), `${T}/t0`), 'THE STAMP (t0 + pt — g = ocs — + the match id\'s mark pm)');
  await assertFails(stampAt(db('host'), `${T}/t0`), 'once (the tree begun; pm/{m} stamped for good)');
  await assertFails(set(ref(db('host'), `${N}/go`), serverTimestamp()), 'no GO without its HEAD (the mode + the played types — named before the seed exists)');
  await assertFails(update(ref(db('host'), N), { h: { m: 'giant', pl: '' }, go: serverTimestamp() }), 'a mode the game has');
  await assertFails(update(ref(db('host'), N), { h: { m: 'quick', pl: 'TRIVIA; drop' }, go: serverTimestamp() }), 'the played types: lower-case words only');
  await assertFails(update(ref(db('host'), N), { h: { m: 'quick', pl: 'a'.repeat(201) }, go: serverTimestamp() }), '≤ 200 characters');
  await assertFails(update(ref(db('host'), N), { h: { ...head, x: 1 }, go: serverTimestamp() }), 'nothing else in the head');
  await assertFails(update(ref(db('host'), N), { h: head, go: now() - 60000 }), 'GO is the SERVER\'s time — never one the phone chose');
  await assertFails(update(ref(db('p2'), `${T}/host`), { h: head, go: serverTimestamp() }), 'never another player\'s node');
  await assertSucceeds(update(ref(db('host'), N), { h: head, go: serverTimestamp() }), 'THE HEAD + THE GO, one write');
  await assertFails(set(ref(db('host'), `${N}/go`), serverTimestamp()), 'ONE GO a match id — a RE-ROLL is refused');
  await assertFails(set(ref(db('host'), `${N}/h`), { m: 'standard', pl: '' }), 'the head never after the GO');
  await assertFails(set(ref(db('host'), `${N}/go`), null), '… the GO never taken back');
  await assertFails(set(ref(db('host'), `${N}/x`), 1), 'no other field');
  // THE LEAVES — one a challenge, sealed when it ends
  const leaf = (o = {}) => ({ a: '[1,0,2]', s: now() - 1000, o: 2, k: true, at: serverTimestamp(), ...o });
  await assertSucceeds(set(ref(db('host'), `${N}/c/0`), leaf({ d: '["tv-1","tv-2","tv-3"]' })), 'a leaf: the picks + the deal + its start + its own ok + done, stamped by the server');
  await assertFails(set(ref(db('host'), `${N}/c/0`), leaf({ a: '[1,1,1]' })), 'a leaf is WRITE-ONCE — picks never changed after the challenge');
  await assertFails(set(ref(db('host'), `${N}/c/0/o`), 3), '… its ok never rewritten');
  await assertFails(set(ref(db('host'), `${N}/c/0`), null), '… never deleted by its player');
  await assertFails(set(ref(db('host'), `${N}/c/1`), leaf()), 'THE CHUNK CLOCK: leaf 1 not before 5 s after the GO');
  await assertFails(set(ref(db('p2'), `${N}/c/2`), leaf()), 'never another player\'s node');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${N}/go`), now() - 200_000));
  await assertSucceeds(set(ref(db('host'), `${N}/c/1`), leaf({ s: now() - 5000 })), 'leaf 1, 200 s in');
  await assertFails(set(ref(db('host'), `${N}/c/3`), leaf({ s: 0 })), 'a start long before the GO');
  await assertFails(set(ref(db('host'), `${N}/c/24`), leaf()), '24 challenges at most (MARATHON)');
  await assertFails(set(ref(db('host'), `${N}/c/01`), leaf()), 'a numbered leaf, no leading zero');
  await assertFails(set(ref(db('host'), `${N}/c/2`), leaf({ at: now() - 5000 })), 'its stamp = the server\'s now');
  await assertFails(set(ref(db('host'), `${N}/c/2`), leaf({ a: 'x'.repeat(401) })), 'the picks ≤ 400 characters (PICKS_MAX)');
  await assertFails(set(ref(db('host'), `${N}/c/2`), leaf({ a: '' })), '… never empty');
  await assertFails(set(ref(db('host'), `${N}/c/2`), leaf({ d: 'x'.repeat(601) })), 'the deal ≤ 600');
  await assertFails(set(ref(db('host'), `${N}/c/2`), leaf({ o: 25 })), 'its ok ≤ 24');
  await assertFails(set(ref(db('host'), `${N}/c/2`), leaf({ k: false })), 'done is `true` or absent');
  await assertFails(set(ref(db('host'), `${N}/c/2`), leaf({ s: now() + 120_000 })), 'a start from the future');
  await assertFails(set(ref(db('host'), `${N}/c/2`), leaf({ z: 1 })), 'no other field in a leaf');
  await assertFails(set(ref(db('host'), `${N}/c/2`), { a: '[]', at: serverTimestamp() }), 'a leaf names its start + its ok');
  await assertSucceeds(set(ref(db('host'), `${N}/c/2`), { a: '[0]', s: now() - 1000, o: 0, at: serverTimestamp() }), 'an unfinished challenge\'s leaf (the clock closed it)');
  await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${N}/go`), now() - 3 * 3600_000 - 1000));
  await assertFails(set(ref(db('host'), `${N}/c/3`), leaf()), 'nothing past its own GO + 3 h');
  // the host's prune: never the live match's tree, never a young one, a guest never
  await assertFails(remove(ref(db('host'), T)), 'a tree 10 min young is never deleted');
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), R), { 'ocs/socm1/t0': now() - 11 * MIN, game: { id: 'overclock', matchId: 'socm1', phase: 'play', participants: { host: true } } }));
  await assertFails(remove(ref(db('host'), T)), 'the host never deletes the LIVE match\'s tree');
  await assertFails(remove(ref(db('p2'), T)), 'a guest never prunes');
  await env.withSecurityRulesDisabled(ctx => update(ref(ctx.database(), `${R}/game`), { matchId: 'socm2' }));
  await assertFails(set(ref(db('host'), T), { x: 1 }), 'the host only ever deletes');
  await assertSucceeds(remove(ref(db('host'), T)), 'an old, finished tree: pruned');
});

// ---- BORDERLINE MULTIPLAYER 1 (docs/borderline.md "A MATCH"): who has locked in = `true` in the room, what they picked = the seal, both in ONE write
const BL = `${R}/bl/m1`, BLS = `seal/${CODE}/bl/m1`;
const blRoom = (game = {}) => { const r = lobbyRoom({}), t = now(); r.rooms[CODE].meta.status = 'playing'; r.rooms[CODE].players.p3 = { name: 'THREE', color: 'lime', avatar: 'eye', joinedAt: 3 }; r.rooms[CODE].game = { id: 'borderline', matchId: 'm1', phase: 'play', participants: { host: true, p2: true }, k: 0, ck: '0', at: t - 2000, ends: t + 8000, ...game }; return r; };
const pickOf = (uid, k, a, at = serverTimestamp()) => ({ [`${BLS}/${k}/${uid}/a`]: a, [`${BLS}/${k}/${uid}/at`]: at, [`${BL}/${k}/${uid}`]: true });
test('BORDERLINE: a pick goes in once, sealed, with its `true` in the same write; nobody else reads it, the host only once the question is closed', async () => {
  await seed(blRoom()); const send = (uid, w) => update(ref(db(uid), '/'), w);
  await assertFails(set(ref(db('p2'), `${BL}/0/p2`), true), '`true` without a pick'); await assertFails(send('p2', pickOf('p2', 0, 4)), 'four answers, 0 … 3'); await assertFails(send('p2', pickOf('p2', 0, 1.5))); await assertFails(send('p2', pickOf('p2', 0, 'MN,,,,')), 'a map answer to a question');
  await assertFails(send('p2', pickOf('p2', 0, 2, now() - 60000)), 'a time of its own'); await assertFails(send('p2', pickOf('host', 0, 2)), 'for somebody else'); await assertFails(send('p3', pickOf('p3', 0, 2)), 'a late joiner is not in this match'); await assertFails(send('stranger', pickOf('stranger', 0, 2)));
  await assertFails(send('p2', pickOf('p2', 1, 2)), 'a question that is not on'); await assertFails(send('p2', { ...pickOf('p2', 0, 2), [`${BLS}/0/p2/x`]: 1 }), 'nothing beside it');
  await assertSucceeds(send('p2', pickOf('p2', 0, 2))); await assertFails(send('p2', pickOf('p2', 0, 1)), 'the mark goes in once: with it, all of it is refused'); await assertFails(remove(ref(db('p2'), `${BLS}/0/p2`)), 'never taken back');
  await assertSucceeds(get(ref(db('p2'), `${BLS}/0/p2`))); for (const u of ['host', 'p3', 'stranger']) await assertFails(get(ref(db(u), `${BLS}/0/p2`)), `${u} reads it before the answer`); await assertFails(get(ref(db('host'), `${BLS}/0`)));
  assert.equal((await get(ref(db('host'), `${BL}/0/p2`))).val(), true, 'the room shows only that p2 is in');
  await assertSucceeds(update(ref(db('host'), `${R}/game`), { 'unseal/bl': '0' })); await assertSucceeds(get(ref(db('host'), `${BLS}/0`)), 'closed: the host reads'); await assertFails(get(ref(db('p2'), `${BLS}/0`)), 'the others never do'); await assertFails(send('host', pickOf('host', 0, 2)), 'closed: nobody writes');
});
// THE ANSWER (Dec 26): a pick may move until its question is closed — the seal ALONE, the mark in the room stands; the five states' LOCK IN is final; a running match's seal is nobody's to delete
const moved = (uid, k, a, at = serverTimestamp()) => ({ [`${BLS}/${k}/${uid}/a`]: a, [`${BLS}/${k}/${uid}/at`]: at });
test('BORDERLINE: a pick may be changed while its question is open, by its owner alone; never after the close, never another step, never the five states', async () => {
  await seed(blRoom()); const send = (uid, w) => update(ref(db(uid), '/'), w); await assertSucceeds(send('p2', pickOf('p2', 0, 2)));
  for (const a of [1, 3, 0]) await assertSucceeds(send('p2', moved('p2', 0, a)), `another one: ${a}`); await assertSucceeds(set(ref(db('p2'), `${BLS}/0/p2`), { a: 1, at: serverTimestamp() }), 'the envelope in one piece'); assert.equal((await get(ref(db('p2'), `${BLS}/0/p2/a`))).val(), 1);
  await assertFails(send('p2', moved('p2', 0, 2, now() - 1500)), 'a time of its own'); await assertFails(send('p2', { [`${BLS}/0/p2/a`]: 2 }), 'without its new time: an early stamp would win a tie for a late change'); await assertFails(send('p2', { [`${BLS}/0/p2/at`]: null }), 'the time taken away'); await assertFails(send('p2', moved('p2', 0, 4))); await assertFails(send('p2', { ...moved('p2', 0, 2), [`${BLS}/0/p2/n`]: 2 }), 'nobody is told that somebody changed');
  await assertFails(send('host', moved('p2', 0, 3)), 'another player’s'); await assertFails(send('p2', moved('p2', 1, 3)), 'another step'); for (const u of ['host', 'p3', 'stranger']) await assertFails(get(ref(db(u), `${BLS}/0/p2`)), `${u} still reads nothing`);
  await assertSucceeds(update(ref(db('host'), `${R}/game`), { 'unseal/bl': '0' })); await assertFails(send('p2', moved('p2', 0, 3)), 'closed');
  await seed(blRoom({ at: now() - 14000, ends: now() - 4000 })); await env.withSecurityRulesDisabled(ctx => set(ref(ctx.database(), `${BLS}/0/p2`), { a: 1, at: now() - 6000 })); await assertFails(send('p2', moved('p2', 0, 3)), 'long after its clock');
  await seed(blRoom({ k: 10, ck: '10' })); await assertSucceeds(send('p2', pickOf('p2', 10, 'MN,NY,CA,TX,FL'))); await assertFails(send('p2', moved('p2', 10, 'NY,MN,CA,TX,FL')), 'LOCK IN is final');
});
test('BORDERLINE: a running match’s envelopes are nobody’s to delete, not the host’s either; the clean-up from the lobby, after another game and of a closed room still works', async () => {
  const sealed = game => ({ ...blRoom(game), seal: { [CODE]: { bl: { m1: { 0: { p2: { a: 1, at: now() - 1000 } } } } } } }), wipe = uid => remove(ref(db(uid), `seal/${CODE}`));
  for (const phase of ['play', 'last', 'final']) { await seed(sealed({ phase })); await assertFails(wipe('host'), `${phase}: the host`); await assertFails(remove(ref(db('host'), `${BLS}/0/p2`)), 'one of them'); await assertFails(remove(ref(db('host'), BLS))); await assertFails(wipe('p2'), 'a guest'); }
  await seed(sealed({ phase: 'final' })); await assertSucceeds(update(ref(db('host'), R), { game: null, 'meta/status': 'lobby' }), 'back to the lobby'); await assertSucceeds(wipe('host'), 'and from there the next start clears it');
  await seed(sealed({ id: 'prism', matchId: 'm2' })); await assertSucceeds(wipe('host'), 'another game is on'); await seed(sealed()); await env.withSecurityRulesDisabled(ctx => remove(ref(ctx.database(), R))); await assertSucceeds(wipe('p2'), 'the room is gone: anybody’s phone sweeps up');
});
test('BORDERLINE: the clock bounds an answer; the five states are five pairs of letters; "nothing picked" is −1', async () => {
  const send = w => update(ref(db('p2'), '/'), w); await seed(blRoom({ at: now() + 5000, ends: now() + 15000 })); await assertFails(send(pickOf('p2', 0, 2)), 'before it opened'); await seed(blRoom({ at: now() - 20000, ends: now() - 4000 })); await assertFails(send(pickOf('p2', 0, 2)), 'long after');
  await seed(blRoom({ at: now() - 9000, ends: now() - 800 })); await assertSucceeds(send(pickOf('p2', 0, -1)), 'a last-moment one still counts');
  for (const a of ['mn,ny,ca,tx,fl', 'MN,NY,CA,TX', 'MN,NY,CA,TX,FL,AL', 2, 'MN,NY,CA,TX,FLO']) { await seed(blRoom({ k: 10, ck: '10' })); await assertFails(send(pickOf('p2', 10, a)), String(a)); }
  for (const a of ['MN,NY,CA,TX,FL', 'MN,,CA,,', ',,,,']) { await seed(blRoom({ k: 10, ck: '10' })); await assertSucceeds(send(pickOf('p2', 10, a)), String(a)); }
});
test('BORDERLINE: "my maps are here" before the first question only, own + in the match; the host clears a match; a kicked one writes nothing', async () => {
  await seed(blRoom({ phase: 'ready' })); await assertSucceeds(set(ref(db('p2'), `${BL}/ready/p2`), true)); await assertFails(set(ref(db('p2'), `${BL}/ready/host`), true)); await assertFails(set(ref(db('p3'), `${BL}/ready/p3`), true)); await assertFails(set(ref(db('host'), `${BL}/ready/host`), { x: 1 })); await assertFails(update(ref(db('p2'), '/'), pickOf('p2', 0, 1)), 'no question is on yet');
  await assertFails(remove(ref(db('p2'), BL)), 'not a guest’s to clear'); await assertSucceeds(remove(ref(db('host'), BL))); await seed(blRoom()); await assertFails(set(ref(db('p2'), `${BL}/ready/p2`), true), 'it has begun');
  const r = blRoom(); r.rooms[CODE].kicked = { p2: true }; await seed(r); await assertFails(update(ref(db('p2'), '/'), pickOf('p2', 0, 1))); await assertSucceeds(set(ref(db('host'), `${R}/meta/settings/borderline`), {}).catch(e => { throw e; }), 'its settings');
});

// ---- GLOW WORDS ANY TIME — THE FRIENDS' SQUARES (docs/glow.md "THE SQUARES"): gwl/{match}/{round}/{uid} = how many words that player has. His own phone alone, during his round alone
const GWL = `${R}/gwl/m1`;
const gwRoom = (game = {}, go = now() - 10_000) => { const r = lobbyRoom({}); r.rooms[CODE].meta.status = 'playing'; r.rooms[CODE].players.p3 = { name: 'THREE', color: 'lime', avatar: 'eye', joinedAt: 3 }; r.rooms[CODE].game = { id: 'glowany', matchId: 'm1', phase: 'play', participants: { host: true, p2: true }, r: 0, rounds: 3, ...game }; r.rooms[CODE].gwb = { m1: { 0: { grid: 'ABCDEFGHIJKLMNOP', salt: 's', fp: 'f', go } } }; return r; };
const sq = (uid, v, k = 0, of = uid, m = 'm1') => set(ref(db(uid), `${R}/gwl/${m}/${k}/${of}`), v);
test('GLOW WORDS: a player says how many words he has: a whole number, 0 to 254, never fewer than before; the others read it', async () => {
  await seed(gwRoom()); await assertSucceeds(sq('p2', 0)); await assertSucceeds(sq('p2', 1)); await assertSucceeds(sq('p2', 1), 'the same again'); await assertSucceeds(sq('p2', 9)); await assertFails(sq('p2', 8), 'fewer'); await assertSucceeds(sq('p2', 254)); await assertSucceeds(sq('host', 3));
  for (const bad of [255, -1, 1.5, '4', true, { n: 4 }]) { await seed(gwRoom()); await assertFails(sq('p2', bad), JSON.stringify(bad)); } await seed(gwRoom()); await sq('p2', 2); await assertFails(remove(ref(db('p2'), `${GWL}/0/p2`)), 'never taken back'); assert.equal((await get(ref(db('host'), `${GWL}/0/p2`))).val(), 2); await assertFails(get(ref(db('stranger'), GWL)));
});
test('GLOW WORDS: a square is its player’s alone; no late joiner, no kicked one, no stranger, not the host for him; nothing but squares', async () => {
  await seed(gwRoom()); await assertFails(sq('host', 1, 0, 'p2'), 'for somebody else'); await assertFails(sq('p3', 1), 'a late joiner'); await assertFails(sq('stranger', 1)); await assertFails(set(ref(db('host'), GWL), { 0: { host: 1 } }), 'a whole tree'); await assertFails(remove(ref(db('host'), GWL)), 'a clean-up that names it');
  const k = gwRoom(); k.rooms[CODE].kicked = { p2: true }; await seed(k); await assertFails(sq('p2', 1), 'kicked'); const l = gwRoom(); delete l.rooms[CODE].players.p2; await seed(l); await assertFails(sq('p2', 1), 'gone from the room');
});
test('GLOW WORDS: only in this match, this game, while a round is on: from its GO to three seconds after its end', async () => {
  for (const [ms, ok] of [[-2000, false], [500, true], [82_000, true], [84_500, false]]) { await seed(gwRoom({}, now() - ms)); await (ok ? assertSucceeds : assertFails)(sq('p2', 1), `${ms} ms after the GO`); }
  await seed(gwRoom()); for (const k of [1, 2, 3, 'x', '01']) await assertFails(sq('p2', 1, k), `round ${k}: no board`); await assertFails(sq('p2', 1, 0, 'p2', 'm2'), 'another match');
  for (const g of [{ phase: 'stand' }, { phase: 'final' }, { id: 'borderline' }, { matchId: 'm2' }]) { await seed(gwRoom(g)); await assertFails(sq('p2', 1), JSON.stringify(g)); }
  const two = gwRoom({ r: 2 }); two.rooms[CODE].gwb.m1[2] = { go: now() - 3000 }; two.rooms[CODE].gwb.m1[3] = { go: now() - 3000 }; await seed(two); await assertSucceeds(sq('p2', 1, 2)); await assertFails(sq('p2', 1, 3), 'there is no fourth round');
});
test('GLOW WORDS: the boards and the judged words are the server’s: no phone writes them, the host neither', async () => {
  await seed(gwRoom()); for (const u of ['host', 'p2']) for (const [p, v] of [['gwb/m1/1', { go: 1 }], ['gwb/m1/0/go', 1], ['gw/m1/p2/r/0', { p: 99 }], ['gw/m1/x/0', 1]]) await assertFails(set(ref(db(u), `${R}/${p}`), v), `${u} ${p}`);
});
