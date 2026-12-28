// The /api functions against the Firebase emulators (database :9000 + auth :9099):
//   cd tests/integration && npm run emulators        (in another terminal; Java needed)
//   node --test server.test.mjs
// Profiles (automatic creation, migration, key restore on a "new device", key regeneration, renames that update every
// board, the opt-out), match reports (forged, impossible, duplicate and offline-retried reports), weekly vs all-time
// boards, ranks outside the top 100, XP and rank-ups, the admin actions and their access control, the board-name filter,
// and every game (all four GRIDLOCK modes) counted from its room.
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.MATCH_GAP_MS = '20000';
process.env.ADMIN_PIDS = '';
// BNAME: the 3-match floor is its own test below; the older tests list a player from their first match
process.env.BOARD_MIN_MATCHES = '1';

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK: this suite waits while a timing run holds the machine)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';   // (THE SMOKE FIX: the owner's anonymised record — tests/fixtures/smoke-fix-owner.json)
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { processReport } from '../../api/report.js';
import { profileAction } from '../../api/profile.js';
import { boardQuery } from '../../api/board.js';
import adminHandler, { adminAction, LIVE_CACHE } from '../../api/admin.js';
import reportHandler from '../../api/report.js';
import boardHandler from '../../api/board.js';
import logHandler, { logErrors, errorSig, logReport, cleanReport, REPORT_LIMITS } from '../../api/log.js';
import skyHandler, { placeOf, skyFor, clearSkyCache, setKpFetcher } from '../../api/sky.js';
import { clearBoardCache, boardId } from '../../api/_lib/lb.js';
import { flagRow, FLAG_LIMITS } from '../../api/board.js';
import { houseNick, NICK_ADJ, NICK_NOUN } from '../../js/core/nicknames.js';
import { isOffensive } from '../../js/core/names.js';
import { finalGame, cipherSigned, ocBoardsFor } from '../fixtures/finals.mjs';
import { playSoloRun } from '../fixtures/oc-solo.mjs';   // (OC10 — an honest OVERCLOCK solo run's proof tree, as the phone writes it)
import { weekKey } from '../../js/core/week.js';
import { GAMES } from '../../js/config.js';   // (THE JAYWALK GO-LIVE PASS: the owner's-test branch pinned by flipping a row back in-process — holdem-server's pattern)
import { RANKS } from '../../js/core/ranks.js';
import { softAuthenticator } from './kit/soft-authenticator.mjs';
import { rpOf, deviceLabel } from '../../api/_lib/passkeys.js';
import { setCv3Switch } from '../../js/games/jaywalk/versions.js';

const NOW = Date.UTC(2026, 9, 14, 23, 0, 0);       // Wed 2026-10-14, 7 pm Eastern
const DAY = 86_400_000;
let clock = NOW;
const tick = (ms = 60_000) => (clock += ms);
// (JAYWALK FIXES + MATCH, Nov 28 — TESTS ARE NEVER DATE-BOUND: the HTTP case sets the clock to the REAL now, so a JAYWALK case after it
//  played on whatever today is — the old-phone grace (closed Nov 27 09:00 UTC, its branch is out of the code since HIGH RISE GO FIX) closed under its unversioned nodes. A
//  JAYWALK case pins the clock to a v2 day past the grace (never backwards) and writes the nodes a phone writes now (`cv: 2`); the grace
//  being over is asserted on both sides of that moment with a fixed clock ('JAYWALK — THE OLD-PHONE GRACE IS OVER …'))
const V2_DAY = Date.UTC(2026, 11, 1, 17, 0, 0);   // Tue 2026-12-01, noon Eastern — past the v2 switch
// (FREEFALL CLOUD FIX, Dec 2 — JAYWALK v3 from 2026-12-03 09:00 UTC: once the real now is past it, no clock "never backwards" is on a v2 day,
//  and every `cv: 2` node below was refused 'version' (proved with the test process's clock moved to Dec 3). These are v2 cases (v1 + v2
//  FROZEN — replayed as ever; H6A's BEAM ME UP = v2's cap): the case moves THE v3 SWITCH past itself — the E2E's JW_CV3_SWITCH_MS, in
//  process (the server's versions.js is this one) — and puts it back after. The server's checks are untouched.)
// (THE SMOKE FIX, Dec 10: THE HELD WINNER's FIXED test clock — a v2 day; the case moves THE v3 SWITCH past itself like every v2 case)
const HELD_WINNER_CLOCK = Date.UTC(2026, 11, 2, 17, 0, 0);   // Wed 2026-12-02, noon Eastern
const onV2Day = t => { clock = Math.max(clock, V2_DAY); setCv3Switch(Infinity); t.after(() => setCv3Switch(null)); };
const NODES = ['pkc', 'pkx', 'pkch', 'profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'errlog', 'wx', 'phonelog', 'flags', 'members', 'seats', 'progress'];

before(async () => {
  await ref('/').update(Object.fromEntries(NODES.map(n => [n, null])));
  await ref('testReportAll').set(true);
  await ref('testJwAntiCheat').set(false);   // (THE JAYWALK ANTI-CHEAT PASS: the JAYWALK cases play the greedy bot — a SCRIPT; its own case below turns THE HOLD + THE COPYCAT on)
  await ref('testHostTrustOff').set(null);   // (THE BEFORE-LAUNCH PASS: e2e-profiles switches HOST TRUST off for its scripted podiums — never here)   // (HE10: the frozen games' report checks keep running — an emulator-only switch, api/report.js#reportableGame)
});
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, extra = {}) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan', ...extra }, '', clock);
const NIGHT = { 1: 3, 2: 2, 3: 1 };
let codeN = 0;
const nextCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; codeN++; return `T${A[Math.floor(codeN / 24) % 24]}${A[codeN % 24]}Z`; };

/** FR7 FIXES B: the nodes only each player writes in a real match (api/report.js#PROOF_TREES) */
function proofNodes(id, m, uids, game, quit) {
  // (THE BEFORE-LAUNCH PASS — HOST TRUST: the boards an honest match leaves — PRISM's carry the score + lines the results copied (SCORE RUSH
  //  is capped at them); OVERCLOCK's every challenge's (THE SERVER's RE-GRADE rebuilds the results from them — finals.mjs#ocBoardsFor))
  // (THE HARDENING PASS — B1: + the SERVER's start stamp each board got at its first save (pst/{m} — api/report.js#prismStart), 200 s before its last)
  if (id === 'prism') return { prism: { [m]: Object.fromEntries(uids.map(u => [u, { st: 'out', at: clock, sc: (game && game.results && game.results[u] && game.results[u].sc) || 1, ln: (game && game.results && game.results[u] && game.results[u].ln) || 0 }])) }, pst: { [m]: Object.fromEntries(uids.map(u => [u, clock - 200_000])) } };
  if (id === 'overclock') return { oc: { [m]: game ? ocBoardsFor(game, uids, quit) : { 1: Object.fromEntries(uids.map(u => [u, { done: true, doneAt: clock }])) } } };
  if (id === 'jaywalk') return { jw: { [m]: Object.fromEntries(uids.map(u => [u, { go: clock - 120_000 }])) } };   // (JAYWALK H1: GO alone — a silent-but-present player; THE CONSOLE FIX: two minutes before the record (no presence = offline: the idle-out + the drop wait) — a GO of NOW would still be a live run, the report held)
  return {};
}
/** Seeds a room whose match just finished; returns { code, matchId, game }. */
async function seedRoom(id, uids, opts = {}, names = {}) {
  // (OC10 — THE SERVER GRADES OVERCLOCK SOLO: a room of ONE playing OVERCLOCK is seeded as a real solo run leaves it — its proof tree `ocs`
  //  (the GO, the head, a leaf a challenge) + the game its phone played from that GO; opts.noOcProof = an UNPROVEN run, the old shape)
  if (id === 'overclock' && uids.length === 1 && !opts.noOcProof) return seedOcSolo(uids[0], opts, names);
  const code = opts.code || nextCode();
  const game = finalGame(id, uids, opts);
  game.phaseStartAt = clock;
  if (game.playStartAt) { game.phaseStartAt = game.playStartAt + 240_000; }
  let boards = null;
  if (id === 'cipher') ({ boards } = cipherSigned(game, code));
  const ranks = (await import('../../js/core/match-report.js')).extractMatch(game, {});
  const night = { g: id, at: clock, p: {}, n: {} };
  for (const [u, r] of Object.entries(ranks.rows)) { night.p[u] = NIGHT[r.rank] || 0; night.n[u] = names[u] || u.toUpperCase(); }
  await ref(`rooms/${code}`).set({
    meta: { hostId: uids[0], status: 'playing', createdAt: clock, activeAt: clock },
    players: Object.fromEntries(uids.map((u, i) => [u, { name: names[u] || u.toUpperCase(), color: 'cyan', avatar: 'bolt', joinedAt: i }])),
    game,
    night: { [game.matchId]: night },
    ...(boards ? { boards: { [game.matchId]: boards } } : {}),
    // (FR7 FIXES B — A SEAT IS NOT A PLAY: each player's OWN node of the match, as a real match leaves it; opts.noProof = the uids that wrote
    //  nothing — a forged seat)
    ...proofNodes(id, game.matchId, uids.filter(u => !(opts.noProof || []).includes(u)), game, opts.quit),
  });
  return { code, matchId: game.matchId, game };
}
/** OC10 — an honest OVERCLOCK SOLO run as the room holds it at the podium: the game (its seed + order from the GO), the night record (0 points —
 *  a solo match), the proof tree rooms/{CODE}/ocs/{match} (t0 + the player's node). opts: mode · p (how well it played) · nightPts · noGame
 *  (the room moved on — PLAY AGAIN) · drop (a challenge whose leaf never landed) · node(n) (a forged node) · game(g) (a forged game) */
let ocN = 0;
async function seedOcSolo(uid, opts = {}, names = {}) {
  const code = opts.code || nextCode(), matchId = opts.matchId || `soc${(++ocN).toString(36)}${codeN}`;
  const run = playSoloRun({ code, uid, matchId, mode: opts.mode || 'quick', go: clock - 8 * 60_000, p: opts.p ?? 0.85, speed: 0.2, seedTag: matchId });
  const node = opts.node ? opts.node(structuredClone(run.node)) : run.node;
  if (opts.drop != null) delete node.c[opts.drop];
  const game = opts.game ? opts.game({ ...run.game, phaseStartAt: clock }) : { ...run.game, phaseStartAt: clock };
  await ref(`rooms/${code}`).set({
    meta: { hostId: uid, status: 'playing', createdAt: clock - 10 * 60_000, activeAt: clock, locked: true },
    players: { [uid]: { name: names[uid] || uid.toUpperCase(), color: 'cyan', avatar: 'bolt', joinedAt: 0 } },
    ...(opts.noGame ? { game: { id: 'overclock', matchId: 'zzzz', phase: 'ready', go: clock } } : { game }),
    night: { [matchId]: { g: 'overclock', at: clock, p: { [uid]: opts.nightPts ?? 0 }, n: { [uid]: names[uid] || uid.toUpperCase() } } },
    ocs: { [matchId]: { t0: run.node.go - 40, [uid]: node } },
  });
  return { code, matchId, game, run };
}
// (cipherSigned: tests/fixtures/finals.mjs — a CIPHER final as the real clients leave it)
const report = (uid, room, now = clock, snap) => processReport(uid, { code: room.code, matchId: room.matchId, ...(snap ? { snap } : {}) }, now);
const stats = async uid => val(`pstats/${await val(`uids/${uid}`)}`);
const rejects = async (p, status, code) => {
  try { await p; } catch (e) { assert.equal(e.status, status, `${code}: status ${e.status} (${e.message})`); if (code) assert.equal(e.code, code); return; }
  assert.fail(`expected ${status} ${code}`);
};

test('profiles are created automatically, once, with a name tag and a key', async () => {
  const a = await ensure('u-mike', 'Mike');
  assert.match(a.pid, /^p[a-z2-9]{11}$/);
  assert.match(a.profile.t, /^\d{4}$/);
  assert.equal(a.profile.n, 'Mike');
  assert.match(a.key, /^NEON-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  const again = await ensure('u-mike', 'Mike', { avatar: 'star', color: 'violet' });
  assert.equal(again.pid, a.pid, 'the same profile');
  assert.equal(again.key, undefined, 'the key is only shown when created');
  assert.equal(again.profile.a, 'star');
  assert.equal(again.profile.c, 'violet');
  // racing first calls from one device make one profile
  const [x, y] = await Promise.all([ensure('u-race', 'Racer'), ensure('u-race', 'Racer')]);
  assert.equal(x.pid, y.pid);
  // the key itself is never stored: only its hash maps to the profile
  const dump = JSON.stringify(await val('ppriv')) + JSON.stringify(await val('pkeys')) + JSON.stringify(await val('profiles'));
  assert.ok(!dump.includes(a.key.slice(5, 9) + a.key.slice(10, 14)), 'no plain key in the database');
  // two Mikes get different tags
  const b = await ensure('u-mike2', 'MIKE');
  assert.notEqual(b.profile.t, a.profile.t);
});

// APP FIXES (Grok 2.2): a report never MINTS a profile (a forged room could have made profiles for anyone) — each phone makes its own
test('a player with no profile is not given one by a report (each phone makes its own when it joins)', async () => {
  await ensure('u-old1', 'VETERAN'); await ensure('u-old3', 'MENTOR');   // (THE LOCKDOWN PASS — A3: a match needs TWO profiles; the third seat has none)
  const room = await seedRoom('cipher', ['u-old1', 'u-old2', 'u-old3'], {}, { 'u-old1': 'VETERAN', 'u-old2': 'ROOKIE', 'u-old3': 'MENTOR' });
  const r = await report('u-old1', room);
  assert.equal(r.status, 'counted');
  assert.equal(await val('uids/u-old2'), null, 'no profile minted for the other player');
  assert.equal((await stats('u-old1')).g.cipher.p, 1, 'the reporter (with a profile) is counted');
  tick();
});

test('restore key: a new device takes over the profile; regenerating retires the old key', async () => {
  const a = await ensure('u-alice', 'Alice'); await ensure('u-bob', 'Bob');   // (THE LOCKDOWN PASS — A3: two profiles make a match)
  const room = await seedRoom('slip', ['u-alice', 'u-bob'], {}, { 'u-alice': 'Alice', 'u-bob': 'Bob' });
  await report('u-alice', room);
  tick();
  // the new phone made its own blank profile on first load
  const blank = await ensure('u-alice-phone2', 'Alice');
  assert.notEqual(blank.pid, a.pid);
  await rejects(profileAction('u-alice-phone2', { action: 'restore', key: 'NEON-AAAA' }, '', clock), 400, 'bad_key');
  await rejects(profileAction('u-alice-phone2', { action: 'restore', key: 'NEON-AAAA-BBBB-CCCC' }, '', clock), 404, 'no_key');
  const r = await profileAction('u-alice-phone2', { action: 'restore', key: a.key.toLowerCase() }, '', clock);
  assert.equal(r.pid, a.pid);
  assert.equal(await val('uids/u-alice-phone2'), a.pid);
  // (FR6 FIXES A — C1: a new profile holds a MEMBER Nº from its creation — it OWNS something, so it is kept, only unlinked from this device)
  assert.ok(await val(`profiles/${blank.pid}`), 'a numbered profile is kept');
  assert.equal(await val(`ppriv/${blank.pid}/uids/u-alice-phone2`), null, 'unlinked from the device');
  const me = await profileAction('u-alice-phone2', { action: 'me' }, '', clock);
  assert.equal(me.stats.g.slip.p, 1, 'stats came along');
  // regenerate: the old key stops working, the new one works
  const { key } = await profileAction('u-alice', { action: 'regen' }, '', clock);
  assert.notEqual(key, a.key);
  await rejects(profileAction('u-other', { action: 'restore', key: a.key }, '', clock), 404, 'no_key');
  assert.equal((await profileAction('u-other', { action: 'restore', key }, '', clock)).pid, a.pid);
});

// FR6 FIXES A — C1: the real path — the Home Screen app opens as a stranger (a new profile), the player taps the UFO (a SIGHTING CARD),
// then BRING YOUR CARD restores their real profile: the stranger profile went WITH the card. Now one that owns anything is never deleted;
// one that owns NOTHING (no match, no item beyond the starter set, no sighting, no XP, no daily, no member Nº) still is
test('restore never deletes a profile that owns something — a blank profile\'s sighting card survives (C1)', async () => {
  const { ownsAnything } = await import('../../api/_lib/profiles.js');
  const { STARTER } = await import('../../js/core/items.js');
  assert.equal(ownsAnything(null, null), false);
  assert.equal(ownsAnything({ it: Object.fromEntries(STARTER.map(id => [id, 1])) }, { n: 'X' }), false, 'the free starter set is not owning');
  assert.equal(ownsAnything({ it: { 'card-sg-ufo': 1 } }, {}), true, 'a sighting card');
  assert.equal(ownsAnything({ pa: { sgt: 1, sg: { ufo: 1 } } }, {}), true, 'a sighting');
  assert.equal(ownsAnything({ xp: 40 }, {}), true, 'XP');
  assert.equal(ownsAnything({ dl: { n: 1 } }, {}), true, 'a daily');
  assert.equal(ownsAnything({ g: { slip: { p: 1 } } }, {}), true, 'a counted match');
  assert.equal(ownsAnything({}, { mn: 47 }), true, 'a member number');
  const real = await ensure('u-hs-safari', 'Hana');
  const stranger = await ensure('u-hs-homescreen', 'Hana');
  assert.notEqual(stranger.pid, real.pid);
  // the stranger profile taps the UFO (as the server's sighting transaction leaves it)
  await ref(`pstats/${stranger.pid}`).update({ it: { 'card-sg-ufo': clock }, pa: { sg: { ufo: 1 }, sgt: 1 } });
  await ref(`profiles/${stranger.pid}/mn`).remove();   // (even without its member number: the card alone keeps it)
  const r = await profileAction('u-hs-homescreen', { action: 'restore', key: real.key }, '', clock);
  assert.equal(r.pid, real.pid);
  assert.ok(await val(`profiles/${stranger.pid}`), 'the profile with the card is kept');
  assert.equal((await val(`pstats/${stranger.pid}/it`))['card-sg-ufo'], clock, 'its sighting card is still there');
  assert.ok(await val(`pkeys/${(await val(`ppriv/${stranger.pid}/kh`))}`), 'its key still opens it (the device keeps it as YOUR PREVIOUS KEY)');
  // a truly blank one (no member Nº, nothing earned) still goes
  const empty = await ensure('u-hs-empty', 'Empty');
  await ref(`profiles/${empty.pid}/mn`).remove();
  await profileAction('u-hs-empty', { action: 'restore', key: real.key }, '', clock);
  assert.equal(await val(`profiles/${empty.pid}`), null, 'a profile that owns nothing is still removed (its tag freed)');
});

// FR6 FIXES A — C3: a hacked HOST writes PRISM DROP's song lengths (game.sd) — /api/report must not take them as the rush bound
test('PRISM DROP rush: a hacked host\'s song length posts no impossible record (C3)', async () => {
  const { maxRushScore } = await import('../../js/core/match-report.js');
  const uids = ['u-rh1', 'u-rh2'];
  const pid = (await ensure('u-rh1', 'RUSHER')).pid;
  await ensure('u-rh2', 'RUSHTWO');
  tick(5 * 60_000);
  const room = await seedRoom('prism', uids, { mode: 'rush', rushScore: maxRushScore(60, 1e6) }, { 'u-rh1': 'RUSHER', 'u-rh2': 'RUSHTWO' });
  await ref(`rooms/${room.code}/game/sd`).set([1e9]);
  // (THE HARDENING PASS — B1: the song length is no longer the bound at all — the SERVER's own clock is: this board's first save was stamped
  //  60 s before its last, and the line ceiling's score needs far more than a minute)
  assert.ok(maxRushScore(60, 62) < maxRushScore(60, 1e6));
  await ref(`rooms/${room.code}/pst/${room.matchId}/u-rh1`).set(clock - 60_000);
  const r = await report('u-rh2', room);
  assert.equal(r.status, 'counted', 'the match still counts');
  assert.equal(await val(`lb/prism-rush/all/${pid}`), null, 'no impossible world record on THE BOARD');
});

test('restores are rate-limited per device', async () => {
  for (let i = 0; i < 10; i++) await rejects(profileAction('u-guesser', { action: 'restore', key: `NEON-AAAA-BBBB-CC${'ABCDEFGHJK'[i]}${'ABCDEFGHJK'[i]}` }, '', clock), 404, 'no_key');
  await rejects(profileAction('u-guesser', { action: 'restore', key: 'NEON-AAAA-BBBB-CCZZ' }, '', clock), 429, 'restore_limit');
});

test('renames: once a day, the tag follows when free; the boards show the NEW USERNAME at once (LOBBY 2.0 A — real usernames)', async () => {
  const m = await ensure('u-ren', 'Ren'); await ensure('u-ren2', 'Stimpy');   // (THE LOCKDOWN PASS — A3)
  const room = await seedRoom('golf', ['u-ren', 'u-ren2'], {}, { 'u-ren': 'Ren', 'u-ren2': 'Stimpy' });
  await report('u-ren', room);
  clearBoardCache();
  let wk = await boardQuery({ b: 'golf-par9', p: 'week' }, clock);
  assert.equal(wk.rows.find(r => r.id === m.profile.bid).n, 'Ren', 'the username');
  const r1 = await profileAction('u-ren', { action: 'rename', name: 'Renaldo' }, '', clock);
  assert.equal(r1.profile.n, 'Renaldo');
  assert.equal(r1.profile.t, m.profile.t, 'Ren#tag → Renaldo#tag');
  clearBoardCache();
  wk = await boardQuery({ b: 'golf-par9', p: 'week' }, clock);
  const al = await boardQuery({ b: 'golf-par9', p: 'all' }, clock);
  assert.equal(wk.rows.find(r => r.id === m.profile.bid).n, 'Renaldo', 'this week: the new username after a rename');
  assert.equal(al.rows.find(r => r.id === m.profile.bid).n, 'Renaldo', 'all time (a past record) — joined with the profile, so renamed too');
  assert.equal(r1.profile.bid, m.profile.bid, 'the board id never changes');
  await rejects(profileAction('u-ren', { action: 'rename', name: 'Rennie' }, '', clock + 3600_000), 429, 'rename_limit');
  // capitals only: free
  assert.equal((await profileAction('u-ren', { action: 'rename', name: 'RENALDO' }, '', clock + 3600_000)).profile.n, 'RENALDO');
  // a day later; the tag is already taken under the new name → a new tag
  const other = await ensure('u-zed', 'Zed');
  const taken = other.profile.t;
  await ref(`profiles/${m.pid}/t`).set(taken);  // make Renaldo's tag collide with Zed's
  const r2 = await profileAction('u-ren', { action: 'rename', name: 'Zed' }, '', clock + DAY + 1);
  assert.equal(r2.profile.n, 'Zed');
  assert.notEqual(r2.profile.t, taken, 'Zed#tag was taken: a new tag');
  // ensure() with a new name renames too (the setup screen)
  const e = await ensure('u-zed', 'Zedd');
  assert.equal(e.profile.n, 'Zedd');
  const e2 = await ensure('u-zed', 'Zeddy');
  assert.ok(e2.rename && e2.rename.blocked, 'twice in a day is blocked, not an error');
});

test('offensive names never reach a board (a house nickname stands in), and may be changed at once', async () => {
  const p = await ensure('u-rude', 'Rudy');
  await profileAction('u-rude', { action: 'rename', name: 'sh1tlord' }, '', clock);
  await ensure('u-nice', 'Nice');   // (THE LOCKDOWN PASS — A3)
  const room = await seedRoom('slip', ['u-rude', 'u-nice'], {}, { 'u-rude': 'sh1tlord', 'u-nice': 'Nice' });
  await report('u-nice', room);
  clearBoardCache();
  const b = await boardQuery({ b: 'slip-dist', p: 'all' }, clock);
  const row = b.rows.find(r => r.id === p.profile.bid);
  assert.equal(row.n, houseNick(p.profile.bid).n);
  assert.ok(!JSON.stringify(b).toLowerCase().includes('sh1t'), 'the typed name is nowhere in the response');
  // (FR7 FIXES A — C6: THE PLAYER PAGE + a FRIEND REQUEST — in "THE PLAYER PAGE" test below: they need players with cards)
  // renamed a moment ago, but leaving an offensive name is always allowed
  const r = await profileAction('u-rude', { action: 'rename', name: 'Polite' }, '', clock + 10);
  assert.equal(r.profile.n, 'Polite');
  assert.equal(r.profile.t, p.profile.t);
  await rejects(profileAction('u-rude', { action: 'rename', name: 'Again' }, '', clock + 20), 429, 'rename_limit');
  tick();
});

test('opt-out: off the boards, stats still count, ranks still known privately; back on restores', async () => {
  const a = await ensure('u-shy', 'Shy');
  await ensure('u-loud', 'Loud');
  let room = await seedRoom('slip', ['u-shy', 'u-loud'], { dist: 5000 }, { 'u-shy': 'Shy', 'u-loud': 'Loud' });
  await report('u-shy', room);
  tick();
  await profileAction('u-shy', { action: 'show', on: false }, '', clock);
  clearBoardCache();
  assert.ok(!(await boardQuery({ b: 'slip-dist', p: 'all' }, clock)).rows.some(r => r.id === a.profile.bid), 'not on the board');
  assert.equal(await val(`lb/slip-dist/all/${a.pid}`), null, 'no entry at all');
  room = await seedRoom('slip', ['u-shy', 'u-loud'], { dist: 5100 }, { 'u-shy': 'Shy', 'u-loud': 'Loud' });
  const r = await report('u-loud', room);
  assert.equal(r.status, 'counted');
  const s = await stats('u-shy');
  assert.equal(s.g.slip.p, 2, 'still counted');
  assert.equal(s.b['slip-dist'].a, 5100, 'records still kept');
  assert.equal(await val(`lb/slip-dist/all/${a.pid}`), null, 'still off the board');
  const ranks = (await profileAction('u-shy', { action: 'ranks', boards: ['slip-dist'] }, '', clock)).ranks;
  assert.equal(ranks['slip-dist'].all.v, 5100);
  assert.equal(ranks['slip-dist'].all.rank, 1, 'would be #1');
  await profileAction('u-shy', { action: 'show', on: true }, '', clock);
  clearBoardCache();
  assert.equal((await boardQuery({ b: 'slip-dist', p: 'all' }, clock)).rows[0].id, a.profile.bid, 'back on top');
  tick();
});

test('PD-6: a report BEFORE the night record is written (the phone first, the host a beat later) = 425 still settling, then counted — never lost', async () => {
  await ensure('u-pd6a', 'PDSA'); await ensure('u-pd6b', 'PDSB');
  const early = await seedRoom('bluff', ['u-pd6a', 'u-pd6b']);
  const rec = await val(`rooms/${early.code}/night/${early.matchId}`);
  await ref(`rooms/${early.code}/night/${early.matchId}`).set(null);
  await rejects(report('u-pd6a', early), 425, 'not_final');
  await ref(`rooms/${early.code}/night/${early.matchId}`).set(rec);
  assert.equal((await report('u-pd6a', early)).status, 'counted', 'the retry after the record lands counts');
  // the room moved on and no record at all: still refused for good
  await rejects(processReport('u-pd6a', { code: early.code, matchId: 'gone1' }, clock), 409, 'unverifiable');
  tick();
});

test('THE DROP A Group 0 (c) — THE LOST RUN: a report held for a resend (too soon) still credits after the room is DELETED (BACK TO THE CITY)', async () => {
  const uids = ['u-lr1', 'u-lr2'];
  for (const u of uids) await ensure(u, u.slice(2).toUpperCase());
  const first = await seedRoom('bluff', uids);
  assert.equal((await report('u-lr1', first)).status, 'counted');
  const quick = await seedRoom('bluff', uids);
  const e = await report('u-lr1', quick, clock + 6000).then(() => null, x => x);
  assert.equal(e && e.code, 'too_soon');
  const held = await val(`results/${quick.code}_${quick.matchId}`);
  assert.equal(held.st, 'retry'); assert.equal(typeof held.xs, 'string', 'the checked extract is kept with the held result');
  await ref(`rooms/${quick.code}`).set(null);                     // the room closed before the resend
  const r2 = await report('u-lr1', quick, clock + 6000 + e.extra.retryAfter);
  assert.equal(r2.status, 'counted', 'credited from the held extract — no room needed');
  for (const u of uids) assert.equal((await stats(u)).g.bluff.p, 2, `${u} counted once for the second match`);
  await rejects(report('u-intruder', quick, clock + 7000 + e.extra.retryAfter), 403, 'not_in_match').catch(async () => {
    // (sealed done by now: a stranger simply gets no outcome)
    const r = await report('u-intruder', quick, clock + 7000 + e.extra.retryAfter); assert.equal(r.outcome, null);
  });
  clock += 7000 + e.extra.retryAfter;
  tick();
});

test('BUG HUNT (Dec 22): two phones resend a HELD match in the same moment, the room already on its rematch → neither is refused, both are paid once', async () => {
  const uids = ['u-bz1', 'u-bz2'];
  for (const u of uids) await ensure(u, u.slice(2).toUpperCase());
  const first = await seedRoom('bluff', uids);
  assert.equal((await report('u-bz1', first)).status, 'counted');
  const quick = await seedRoom('bluff', uids);
  const e = await report('u-bz1', quick, clock + 6000).then(() => null, x => x);
  assert.equal(e && e.code, 'too_soon');
  await ref(`rooms/${quick.code}/game`).set({ id: 'bluff', matchId: 'rnext1', phase: 'play', participants: { 'u-bz1': true, 'u-bz2': true } });   // REMATCH
  const at = clock + 6000 + e.extra.retryAfter, key = `results/${quick.code}_${quick.matchId}`;
  // the other phone's resend is being counted this very moment (its claim is on the record)
  const held = await val(key);
  await ref(key).set({ ...held, st: 'busy', at, by: 'u-bz1' });
  const r = await report('u-bz2', quick, at + 40).then(x => ({ status: x.status }), x => ({ code: x.code, s: x.status }));
  assert.equal(r.s, 425, `"in a moment", never a refusal for good (before: 409 — the phone dropped its report) — got ${JSON.stringify(r)}`);
  await ref(key).set(held);
  const two = await Promise.all(uids.map((u, i) => report(u, quick, at + 100 + i).then(x => x.status, x => x.code)));
  for (const s of two) assert.ok(['counted', 'done', 'busy'].includes(s), `neither is lost (${two})`);
  for (const u of uids) assert.equal((await stats(u)).g.bluff.p, 2, `${u} counted once for the second match`);
  clock = at + 1000;
  tick();
});

test('forged and impossible reports are refused; the match itself still counts', async () => {
  await ensure('u-f1', 'FONE'); await ensure('u-f2', 'FTWO');
  await rejects(processReport('u-x', { code: 'nope', matchId: 'm1' }, clock), 400, 'bad_match');
  await rejects(processReport('u-x', { code: 'QQQQ', matchId: 'nosuch' }, clock), 409, 'unverifiable');
  // still running
  const run = await seedRoom('cipher', ['u-f1', 'u-f2']);
  await ref(`rooms/${run.code}/game/phase`).set('play');
  await rejects(report('u-f1', run), 425, 'not_final');
  // a stranger can't report someone else's match
  const room = await seedRoom('cipher', ['u-f1', 'u-f2']);
  await rejects(report('u-intruder', room), 403, 'not_in_match');
  // the room moved on (rematch): a snapshot whose placings disagree with the night record is refused
  const moved = await seedRoom('cipher', ['u-f1', 'u-f2']);
  const forged = structuredClone(moved.game);
  for (const r of Object.values(forged.results)) { r['u-f2'].pts = 9999; }
  await ref(`rooms/${moved.code}/game`).set({ id: 'cipher', matchId: 'next', phase: 'intro', participants: { 'u-f1': true } });
  // (APP FIXES: a snapshot is PLACINGS ONLY, from the night record — its numbers are never read, so a forged one counts the same)
  const ok = await report('u-f1', moved, clock, forged);
  assert.equal(ok.status, 'counted');
  assert.equal(await val(`lb/cipher-score/all/${await val('uids/u-f2')}`), null, 'no score from a client\'s snapshot');
  assert.equal((await stats('u-f2')).g.cipher.p, 1, 'the placing counts');
  tick();
  // impossible PULSE score: rejected record, the match counts
  const pulse = await seedRoom('pulse', ['u-f1', 'u-f2'], { pulseScore: 10_000_000 });
  const r = await report('u-f1', pulse);
  assert.deepEqual(r.rejected, ['pulse-pulse1-normal']);
  const s = await stats('u-f1');
  assert.equal(s.g.pulse.p, 1);
  assert.equal(s.b && s.b['pulse-pulse1-normal'], undefined);
  assert.equal(await val(`lb/pulse-pulse1-normal/all/${await val('uids/u-f1')}`), null);
  tick();
});

// APP FIXES (Grok 2.2) — NO INVENTED MATCHES ON THE BOARD
test('INVENTED MATCHES: a forged CIPHER final, a record with no time, a ghost in night.n — refused or not credited', async () => {
  for (const u of ['u-iv1', 'u-iv2', 'u-ghost']) await ensure(u, u.slice(2).toUpperCase());
  // 1. the forged final: the host writes "u-iv2 solved every round in 1 guess" — the boards u-iv2 signed say otherwise
  const forged = await seedRoom('cipher', ['u-iv1', 'u-iv2']);
  const g = structuredClone(forged.game);
  for (const r of Object.keys(g.results)) g.results[r]['u-iv2'] = { pts: 999, solved: true, n: 1, t: 1000, speed: 99, eff: 99 };
  // (its placings rewritten to match, so only the boards can tell)
  await ref(`rooms/${forged.code}/game`).set(g);
  await ref(`rooms/${forged.code}/night/${forged.matchId}/p`).set({ 'u-iv1': 2, 'u-iv2': 3 });
  await rejects(report('u-iv2', forged), 409, 'mismatch');
  // 2. a record with no time (the 6-hour cap was skipped) — and one from the future
  const noAt = await seedRoom('bluff', ['u-iv1', 'u-iv2']);
  await ref(`rooms/${noAt.code}/night/${noAt.matchId}/at`).set(null);
  await rejects(report('u-iv1', noAt), 409, 'unverifiable');
  const future = await seedRoom('bluff', ['u-iv1', 'u-iv2']);
  await ref(`rooms/${future.code}/night/${future.matchId}/at`).set(clock + 10 * DAY);
  await rejects(report('u-iv1', future), 409, 'unverifiable');
  const old = await seedRoom('bluff', ['u-iv1', 'u-iv2']);
  await rejects(report('u-iv1', old, clock + 7 * 3600_000), 409, 'too_old');
  // 3. a uid that never sat in the room: in the game + night.n, no players/{uid} → not credited (even with a profile)
  const ghost = await seedRoom('bluff', ['u-iv1', 'u-iv2', 'u-ghost']);
  await ref(`rooms/${ghost.code}/players/u-ghost`).set(null);
  const before = (await stats('u-ghost'))?.g?.bluff?.p || 0;
  const r = await report('u-iv1', ghost);
  assert.equal(r.status, 'counted');
  assert.equal((await stats('u-ghost'))?.g?.bluff?.p || 0, before, 'the ghost got nothing');
  await rejects(report('u-ghost', await seedRoom('bluff', ['u-iv1', 'u-ghost']).then(async x => { await ref(`rooms/${x.code}/players/u-ghost`).set(null); return x; })), 403, 'not_in_match');
  tick();
});

test('a HUSH WORD with an I or an O (MOON) reports like any room (the old code alphabet refused it)', async () => {
  for (const u of ['u-hw1', 'u-hw2']) await ensure(u, u.slice(2).toUpperCase());
  const room = await seedRoom('bluff', ['u-hw1', 'u-hw2'], { code: 'MOON' });
  assert.equal((await report('u-hw1', room)).status, 'counted');
  tick();
});

test('offline retries and every phone reporting never count a match twice', async () => {
  const uids = ['u-q1', 'u-q2', 'u-q3', 'u-q4'];
  for (const u of uids) await ensure(u, u.slice(2).toUpperCase());
  const room = await seedRoom('bluff', uids);
  // all four phones at once, then the queued retries
  const first = await Promise.allSettled(uids.map(u => report(u, room)));
  const firstOk = first.filter(x => x.status === 'fulfilled');
  assert.ok(firstOk.length >= 1);
  for (const x of first) if (x.status === 'rejected') assert.equal(x.reason.status, 425, 'the others are told to retry');
  const again = await Promise.all(uids.map(u => report(u, room, clock + 5000)));
  for (const r of again) assert.equal(r.status, 'done');
  for (const u of uids) assert.equal((await stats(u)).g.bluff.p, 1, `${u} counted once`);
  assert.equal(again[0].outcome.win, true);
  assert.ok(again[0].outcome.xp.gain > 0, 'each phone gets its own outcome back');
  const xp = (await stats('u-q1')).xp;
  await report('u-q1', room, clock + 60_000);
  assert.equal((await stats('u-q1')).xp, xp);
  // a forged room that "finishes" a second match moments later doesn't count for the same player
  const quick = await seedRoom('bluff', uids);
  // (FR7 FIXES C — M4: "too soon" is no longer sealed DONE — the report waits: 425 + retryAfter, the outcomes so far kept; a resend after the
  //  gap credits it, exactly once)
  const e = await report('u-q1', quick, clock + 6000).then(() => null, x => x);
  assert.equal(e && e.status, 425); assert.equal(e.code, 'too_soon'); assert.ok(e.extra.retryAfter >= 20000);
  assert.equal((await val(`results/${quick.code}_${quick.matchId}`)).st, 'retry');
  assert.equal((await stats('u-q1')).g.bluff.p, 1, 'not counted yet');
  const r2 = await report('u-q1', quick, clock + 6000 + e.extra.retryAfter);
  assert.equal(r2.status, 'counted');
  assert.equal((await stats('u-q1')).g.bluff.p, 2, 'counted on the resend');
  const o = (await val(`results/${quick.code}_${quick.matchId}`)).o;
  assert.ok(Object.values(o).every(x => !x.skip), "every player's outcome kept (the first try's + the resend's)");
  for (const u of uids) assert.equal((await stats(u)).g.bluff.p, 2, `${u} counted once for the second match`);
  clock += 6000 + e.extra.retryAfter;
  tick();
});

test('FR7 FIXES C — THE ONE DAY LINE (M1): a match is credited by its MATCH TIME — a Friday 11:30 pm match reported at 4:30 am lands on Friday', async () => {
  const uids = ['u-odl1', 'u-odl2'];
  for (const u of uids) await ensure(u, u.slice(2).toUpperCase());
  const save = clock;
  clock = Date.UTC(2026, 10, 14, 4, 30);                         // Fri Nov 13 2026, 11:30 pm EST — the match finishes
  const room = await seedRoom('bluff', uids);
  const r = await report('u-odl1', room, Date.UTC(2026, 10, 14, 9, 30));   // Sat 4:30 am EST — the phone was offline
  assert.equal(r.status, 'counted');
  const st = (await stats('u-odl1')).st;
  assert.equal(st.d, 'd20261113', 'the streak marks FRIDAY (the report came after 4 am)');
  assert.equal((await stats('u-odl1')).day.k, 'd20261113');
  clock = save + 10 * 60_000;
});

test("FR7 FIXES C — THE ONE DAY LINE (M1): a match that FINISHED BEFORE THE PROGRESS RESET is never paid — /api/report AND the dealer's path", async () => {
  const uids = ['u-pre1', 'u-pre2'];
  for (const u of uids) await ensure(u, u.slice(2).toUpperCase());
  const room = await seedRoom('bluff', uids);                     // finished at `clock`
  const before = await stats('u-pre1');
  await ref('progress/resetAt').set(clock + 60_000);              // the reset pressed a minute later
  try {
    const r = await report('u-pre1', room, clock + 120_000);
    assert.equal(r.status, 'before_reset'); assert.equal(r.outcome, null);
    const res = await val(`results/${room.code}_${room.matchId}`);
    assert.equal(res.st, 'done'); assert.equal(res.pre, 1, 'sealed — never retried');
    assert.deepEqual(await stats('u-pre1'), before, 'nothing paid');
    assert.equal((await report('u-pre2', room, clock + 180_000)).status, 'before_reset', 'the other phone told the same, quietly');
    // the dealer: a HOLD'EM match whose own end is before the epoch → 'skipped', sealed
    const { reportMatch } = await import('../../api/_lib/holdem-store.js');
    const st = await reportMatch('HPRE', { id: 'mpre1', m: { endAt: clock + 30_000, startAt: clock - 600_000 } }, clock + 120_000);
    assert.equal(st, 'skipped');
    const hr = await val('results/HPRE_mpre1');
    assert.equal(hr.pre, 1); assert.equal(hr.src, 'dealer');
  } finally { await ref('progress/resetAt').remove(); await ref('results/HPRE_mpre1').remove(); }
  tick();
});

test('weekly vs all-time boards: a new week starts empty, the all-time best stays', async () => {
  const w = await ensure('u-wk', 'Weekly');
  await ensure('u-wk2', 'Rival');
  const start = clock;
  let room = await seedRoom('slip', ['u-wk', 'u-wk2'], { dist: 7000 }, { 'u-wk': 'Weekly', 'u-wk2': 'Rival' });
  await report('u-wk', room);
  const nextWeek = start + 7 * DAY;
  clock = nextWeek;
  room = await seedRoom('slip', ['u-wk', 'u-wk2'], { dist: 3000 }, { 'u-wk': 'Weekly', 'u-wk2': 'Rival' });
  const r = await report('u-wk', room, nextWeek);
  assert.notEqual(weekKey(start), weekKey(nextWeek));
  clearBoardCache();
  const all = await boardQuery({ b: 'slip-dist', p: 'all' }, nextWeek);
  const week = await boardQuery({ b: 'slip-dist', p: 'week' }, nextWeek);
  assert.equal(all.rows.find(x => x.id === w.profile.bid).v, 7000, 'all time keeps the best');
  assert.equal(week.rows.find(x => x.id === w.profile.bid).v, 3000, 'this week only this week');
  assert.equal(week.key, weekKey(nextWeek));
  assert.ok(r.outcome.pbs.length === 0, 'not a personal best');
  const s = await stats('u-wk');
  assert.equal(s.gw.slip.p, 1, 'weekly career restarted');
  assert.equal(s.g.slip.p, 2);
  clock = start + 60_000 * 30;
});

test('ranks outside the top 100 are exact; the board pages', async () => {
  // 150 riders with distances 1000..1149
  const patch = {};
  for (let i = 0; i < 150; i++) {
    const pid = `pfill${String(i).padStart(4, '0')}`;
    patch[`profiles/${pid}`] = { n: `Rider${i}`, nk: `rider${i}`, t: String(1000 + i), a: 'bolt', c: 'cyan', x: 0, r: 0, at: clock, m: 5 };
    patch[`lb/slip-dist/${weekKey(clock)}/${pid}`] = 1000 + i;
  }
  await ref('/').update(patch);
  const me = await ensure('u-mid', 'Middling');
  await ref(`lb/slip-dist/${weekKey(clock)}/${me.pid}`).set(1019.5);
  await ref(`pstats/${me.pid}`).update({ wk: weekKey(clock), b: { 'slip-dist': { a: 1019.5, w: 1019.5, wk: weekKey(clock) } } });
  clearBoardCache();
  const top = await boardQuery({ b: 'slip-dist', p: 'week' }, clock);
  const page2 = await boardQuery({ b: 'slip-dist', p: 'week', start: 25, n: 25 }, clock);
  assert.ok(top.rows.length <= 100);
  assert.equal(page2.rows[0].rank, top.rows[25].rank);
  assert.ok(!top.rows.some(r => r.id === me.profile.bid), 'not in the top 100');
  const others = Object.keys((await val(`lb/slip-dist/${weekKey(clock)}`)) || {}).length - 1;
  const better = Object.values((await val(`lb/slip-dist/${weekKey(clock)}`)) || {}).filter(v => v > 1019.5).length;
  const ranks = (await profileAction('u-mid', { action: 'ranks', boards: ['slip-dist'] }, '', clock)).ranks;
  assert.equal(ranks['slip-dist'].week.rank, better + 1, `exact rank (${better + 1} of ${others + 1})`);
  assert.ok(ranks['slip-dist'].week.rank > 100);
});

test('XP accumulates on the server and the rank goes up (REGULAR in an evening)', async () => {
  const uids = ['u-xp', 'u-xp2', 'u-xp3'];
  for (const u of uids) await ensure(u, u.toUpperCase().replace('-', ''));
  const games = ['cipher', 'gridlock', 'slip', 'agent', 'bluff', 'golf'];
  let up = null, last = 0;
  for (const g of games) {
    tick(5 * 60_000);
    const room = await seedRoom(g, uids, {}, Object.fromEntries(uids.map(u => [u, u.toUpperCase().replace('-', '')])));
    const r = await report('u-xp', room);
    assert.ok(r.outcome.xp.to > last, 'XP only goes up');
    assert.equal(r.outcome.xp.from, last);
    last = r.outcome.xp.to;
    if (r.outcome.rk.to > r.outcome.rk.from) up = r.outcome;
  }
  assert.ok(up, 'ranked up at some point');
  assert.equal(up.rk.from, 0);
  assert.equal(up.rk.to, 1);
  assert.ok(last >= RANKS[1].xp);
  const pid = await val('uids/u-xp');
  assert.equal((await val(`profiles/${pid}`)).r, 1, 'the public profile shows REGULAR');
  assert.equal((await val(`profiles/${pid}`)).x, last);
});

test('every game (and every GRIDLOCK mode) is counted from its room with the right boards', async () => {
  const uids = ['u-all1', 'u-all2', 'u-all3'];
  for (const u of uids) await ensure(u, u.toUpperCase().replace('-', ''));
  const cases = [['cipher', {}], ['signal', {}], ['overclock', {}], ['bluff', {}], ['pulse', {}], ['golf', {}], ['agent', {}],
    ['prism', {}], ['prism', { mode: 'rush' }], ['slip', {}], ['gridlock', { mode: 'classic' }], ['gridlock', { mode: 'salvo' }],
    ['gridlock', { mode: 'royale' }], ['gridlock', { mode: 'arcade' }]];
  const expectBoards = { cipher: ['cipher-wins', 'cipher-score', 'cipher-fast5'], signal: ['signal-wins', 'signal-el'], overclock: ['overclock-wins'],   /* (CITY PART 1 — OVERCLOCK = ONE BOARD: a STANDARD match writes no record board) */
    bluff: ['bluff-wins', 'bluff-fool'], pulse: ['pulse-wins', 'pulse-pulse1-normal'], golf: ['golf-wins', 'golf-par9'], agent: ['agent-wins', 'agent-esc'],
    prism: ['prism-wins', 'prism-ko'], slip: ['slip-wins', 'slip-dist'], gridlock: ['gridlock-wins', 'gridlock-sunk'] };
  const pid = (await ensure('u-all1', 'UALL1')).pid;
  for (const [g, opts] of cases) {
    tick(5 * 60_000);
    const room = await seedRoom(g, uids, opts, Object.fromEntries(uids.map(u => [u, u.toUpperCase().replace('-', '')])));
    const r = await report(uids[1], room);   // a non-host phone reports first: fine
    assert.equal(r.status, 'counted', `${g} ${opts.mode || ''}`);
    for (const b of expectBoards[g]) assert.ok(await val(`lb/${b}/all/${pid}`) != null, `${g}: on ${b}`);
    if (g === 'gridlock') assert.equal(await val(`lb/gridlock-w-${opts.mode}/all/${pid}`), 1, `GRIDLOCK ${opts.mode} win`);
    if (g === 'prism' && opts.mode === 'rush') assert.ok(await val(`lb/prism-rush/all/${pid}`) > 0);
  }
  const s = await val(`pstats/${pid}`);
  assert.equal(s.g.gridlock.p, 4);
  assert.equal(s.g.gridlock.w, 4);
  assert.equal(s.g.prism.p, 2);
  // a fast-solve board sorts lower-is-better: stored negated, shown positive
  clearBoardCache();
  const f = await boardQuery({ b: 'cipher-fast5', p: 'all' }, clock);
  assert.ok(f.rows[0].v > 0);
  // every game's boards render from the public rows (LOBBY 2.0 A: the fixtures' players by USERNAME; board ids, values; never the pid)
  const bid = boardId(pid);
  for (const b of Object.values(expectBoards).flat()) {
    const q = await boardQuery({ b, p: 'all' }, clock);
    const row = q.rows.find(r => r.id === bid);
    assert.ok(row && row.rank >= 1 && row.v != null && /^UALL/i.test(row.n), `${b}: UALL1's row as the public sees it (${row && row.n})`);
    assert.ok(!JSON.stringify(q).includes(pid), `${b}: no profile id`);
  }
});

// LOBBY FIXES — REMOVE TEST PLAYERS: the list (made since the cut-off + named ones), the dry run, then ONLY the ticked go — everything they
// had (profile, stats + items, key, tag, device link, seat, board entries); the unticked + a real player untouched; an admin never; the
// member counter rolls back only when every number above the new top is going (a gap is never re-used)
test('REMOVE TEST PLAYERS: the ticked go (and only they); the member counter never re-uses a number', async () => {
  const { counterAfter, TEST_SINCE } = await import('../../api/_lib/testplayers.js');
  // the counter rule (PURE): 10 numbers given out (next 11); removing 9 + 10 → back to 9; removing 9 but keeping 10 → stays; 9 + 10 removed
  // over an older gap at 8 (the kept top is 7) → stays at 11: 8 is never re-used
  assert.deepEqual(counterAfter(11, [1, 2, 3, 4, 5, 6, 7, 8], [9, 10]), { from: 11, to: 9 });
  assert.deepEqual(counterAfter(11, [1, 2, 3, 4, 5, 6, 7, 8, 10], [9]), { from: 11, to: 11 });
  assert.deepEqual(counterAfter(11, [1, 2, 3, 4, 5, 6, 7], [9, 10]), { from: 11, to: 11 }, 'the gap at 8 is never re-used');
  assert.ok(TEST_SINCE === Date.UTC(2026, 10, 4, 15, 30), 'Nov 4 10:30 am EST');
  const real = await ensure('u-real1', 'Regular');
  const since = clock + 1;
  tick();
  const wka = await ensure('u-wka', 'WKA'), wkb = await ensure('u-wkb', 'WKB'), keep = await ensure('u-keepme', 'Newbie');
  const owner = await ensure('u-own', 'Owner');
  const room = await seedRoom('slip', ['u-wka', 'u-wkb'], { dist: 7000 }, { 'u-wka': 'WKA', 'u-wkb': 'WKB' });
  await report('u-wka', room); tick();
  await ref(`seats/${wka.pid}`).set({ code: room.code, uid: 'u-wka', at: clock });
  const nos = await Promise.all([real, wka, wkb, keep].map(x => val(`profiles/${x.pid}/mn`)));
  assert.ok(nos.every(n => n > 0), 'everyone has a member number');
  process.env.ADMIN_PIDS = `${owner.pid}`;
  try {
    await rejects(adminAction('u-wka', { action: 'testPlayers' }), 403, 'not_admin');
    const list = await adminAction('u-own', { action: 'testPlayers', since, also: [`Regular#${real.profile.t}`] });
    const ids = list.players.map(p => p.pid);
    for (const x of [wka, wkb, keep, real]) assert.ok(ids.includes(x.pid), `listed ${x.profile.n}`);
    const row = list.players.find(p => p.pid === wka.pid);
    assert.ok(row.mn && row.m === 1 && row.xp > 0 && row.t === wka.profile.t, `a row says name + tag, Nº, XP, matches (${JSON.stringify(row)})`);
    assert.ok(list.players.find(p => p.pid === owner.pid).admin, 'the admin is marked (never removable)');
    await rejects(adminAction('u-own', { action: 'removeTestPlayers', pids: [owner.pid] }), 400, 'admin_pid');
    // THE DRY RUN: nothing changes
    const dry = await adminAction('u-own', { action: 'removeTestPlayers', pids: [wka.pid, wkb.pid] });
    assert.equal(dry.done, false);
    assert.deepEqual(dry.remove.map(r => r.pid).sort(), [wka.pid, wkb.pid].sort());
    assert.ok(await val(`profiles/${wka.pid}`), 'the dry run removed nothing');
    const before = await val('members/next');
    // CONFIRM: only the ticked go
    const tagA = wka.profile.t;
    const done = await adminAction('u-own', { action: 'removeTestPlayers', pids: [wka.pid, wkb.pid], confirm: true });
    assert.equal(done.done, true);
    for (const x of [wka, wkb]) {
      for (const path of [`profiles/${x.pid}`, `pstats/${x.pid}`, `ppriv/${x.pid}`, `seats/${x.pid}`]) assert.equal(await val(path), null, `${path} gone`);
    }
    assert.equal(await val('uids/u-wka'), null, 'the device link gone');
    assert.equal(await val(`tags/wka/${tagA}`), null, 'the tag freed');
    const lb = (await val('lb')) || {};
    assert.ok(!JSON.stringify(lb).includes(wka.pid), 'no board entry left');
    for (const x of [real, keep, owner]) assert.ok(await val(`profiles/${x.pid}/n`), `${x.profile.n} untouched`);
    // the counter: WKA + WKB weren't the newest (Newbie + Owner came after) → no roll-back
    assert.equal(await val('members/next'), before, 'never re-used: Newbie + Owner hold the numbers above');
    const audit = Object.values((await val('audit')) || {}).find(a => a.act === 'removeTestPlayers');
    assert.ok(audit && /WKA#/.test(audit.b) && audit.by === owner.pid, 'audited');
    // the newest go → the counter rolls back to just above the new top
    const late = await ensure('u-late', 'Latest');
    const lateNo = await val(`profiles/${late.pid}/mn`);
    const r2 = await adminAction('u-own', { action: 'removeTestPlayers', pids: [late.pid], confirm: true });
    assert.deepEqual(r2.counter, { from: lateNo + 1, to: lateNo });
    assert.equal(await val('members/next'), lateNo, 'the newest number is free again');
  } finally { process.env.ADMIN_PIDS = ''; await ref('audit').remove(); }
});

// THE SPEED PASS — TEST PLAYERS, ALL OF THEM: the list from the very first profile (CREATED SINCE), each row's nights + last seen, the
// "looks like a test" PRE-TICK (two of: 0 nights · a test-ish name · a test burst) — never an admin, TESTER#2599 or a 2-night player;
// THE GROUPED LOGS: MARK SEEN (errlog/{sig}/seen = its count; phonelog/{id}/seen) + CLEAR a group by its ids — admins only, audited
test('TEST PLAYERS from the first profile + the pre-tick; the grouped logs: MARK SEEN + CLEAR a group', async () => {
  const { preTick, testName, nightsOf } = await import('../../api/_lib/testplayers.js');
  assert.ok(testName('WKA') && testName('rulescheck') && testName('AVA') && !testName('LOEWFIZZLE') && !testName('Regular'));
  assert.equal(nightsOf({ m: { a: Date.UTC(2026, 10, 3, 23), b: Date.UTC(2026, 10, 4, 1), c: Date.UTC(2026, 10, 5, 23) } }), 2, 'two nights (the streak day turns at 4 am Eastern)');
  const T = Date.UTC(2026, 10, 4, 16);
  const rows = preTick([
    { pid: 'p1', n: 'WKA', t: '1111', at: T, nights: 0 }, { pid: 'p2', n: 'WKB', t: '2222', at: T + 60_000, nights: 0 }, { pid: 'p3', n: 'Mike', t: '3333', at: T + 120_000, nights: 0 },
    { pid: 'p4', n: 'TESTER', t: '2599', at: T - 9 * DAY, nights: 0 }, { pid: 'p5', n: 'Bro', t: '5555', at: T - 5 * DAY, nights: 3 }, { pid: 'p6', n: 'test1', t: '6666', at: T - 3 * DAY, nights: 2 },
    { pid: 'p7', n: 'Owner', t: '7777', at: T + 30_000, nights: 0, admin: true }, { pid: 'p8', n: 'Lonely', t: '8888', at: T - 2 * DAY, nights: 1 }]);
  const pre = Object.fromEntries(rows.map(r => [r.pid, r.pre]));
  assert.deepEqual(pre, { p1: true, p2: true, p3: true, p4: false, p5: false, p6: false, p7: false, p8: false },
    `pre-ticked: the burst's 0-night test names + the burst's 0-night "Mike" (two reasons); never TESTER#2599, a 2+ night player, an admin, a one-reason profile (${JSON.stringify(rows.map(r => [r.n, r.why]))})`);
  // the real list: from the first profile by default, with nights + last seen
  const old = await ensure('u-tpold', 'Oldtimer');
  tick(DAY);
  const owner = await ensure('u-tpown', 'Owner2');
  const t1 = await ensure('u-tp1', 'WKA'), t2 = await ensure('u-tp2', 'WKB');
  const room = await seedRoom('slip', ['u-tp1', 'u-tp2'], { dist: 7000 }, { 'u-tp1': 'WKA', 'u-tp2': 'WKB' });
  await report('u-tp1', room); tick();
  process.env.ADMIN_PIDS = `${owner.pid}`;
  try {
    const list = await adminAction('u-tpown', { action: 'testPlayers' });
    const ids = list.players.map(p => p.pid);
    assert.ok(ids.includes(old.pid) && ids.includes(t1.pid), 'CREATED SINCE defaults to the very first profile');
    assert.ok(list.first && list.first <= (await val(`profiles/${old.pid}/at`)) && list.total >= 4, `the first profile's date + the total (${list.first}, ${list.total})`);
    const r1 = list.players.find(p => p.pid === t1.pid);
    assert.ok(r1.nights === 1 && r1.last > 0 && r1.m === 1 && Array.isArray(r1.why), `a row: nights + last seen + its reasons (${JSON.stringify(r1)})`);
    assert.ok(!list.players.find(p => p.pid === owner.pid).pre, 'the admin is never pre-ticked');
    const later = await adminAction('u-tpown', { action: 'testPlayers', since: clock - 30 * 60_000 });
    assert.ok(!later.players.some(p => p.pid === old.pid), 'a CREATED SINCE date leaves the older ones out');
    // the grouped logs
    await ref('errlog').set({ e000000000000001: { m: 'Boom 12345', n: 4, first: clock - 5000, last: clock }, e000000000000002: { m: 'Boom 99999', n: 2, first: clock - 4000, last: clock }, e000000000000003: { m: 'Other', n: 1, first: clock, last: clock } });
    await ref('phonelog').set({ rep0000000001: { at: clock, kind: 'hang', text: 'x' }, rep0000000002: { at: clock, kind: 'tap', text: 'y' } });
    await rejects(adminAction('u-tp1', { action: 'seenLogs', sigs: ['e000000000000001'] }), 403, 'not_admin');
    await rejects(adminAction('u-tpown', { action: 'seenLogs', sigs: ['../profiles'] }), 400, 'bad_ids');
    const seen = await adminAction('u-tpown', { action: 'seenLogs', sigs: ['e000000000000001', 'e000000000000002'], ids: ['rep0000000001'] }, clock);   // (CITY A: the test's own clock — its rows are dated by it; the real one pruned them as 30 days old once Nov 13 passed)
    assert.equal(await val('errlog/e000000000000001/seen'), 4); assert.equal(await val('errlog/e000000000000002/seen'), 2); assert.equal(await val('errlog/e000000000000003/seen'), null);
    assert.equal(await val('phonelog/rep0000000001/seen'), true); assert.equal(await val('phonelog/rep0000000002/seen'), null);
    assert.ok(seen.errors.length === 3 && seen.reports.length === 2, 'MARK SEEN returns the fresh lists');
    const cl = await adminAction('u-tpown', { action: 'clearErrors', sigs: ['e000000000000001', 'e000000000000002'] }, clock);
    assert.deepEqual(cl.errors.map(e => e.sig), ['e000000000000003'], 'CLEAR a group: only its entries go');
    const cr = await adminAction('u-tpown', { action: 'clearReports', ids: ['rep0000000002'] }, clock);
    assert.deepEqual(cr.reports.map(r => r.id), ['rep0000000001']);
    const acts = Object.values((await val('audit')) || {}).map(a => a.act);
    assert.ok(acts.includes('seenLogs') && acts.includes('clearError') && acts.includes('clearReport'), `audited (${acts.join(', ')})`);
  } finally { process.env.ADMIN_PIDS = ''; await ref('audit').remove(); await ref('errlog').remove(); await ref('phonelog').remove(); }
});

// THE SPEED PASS add-on — THE PROGRESS RESET: admins only; the preview writes nothing; CONFIRM (typed RESET) writes a BACKUP first, stamps
// FOUNDING MEMBER on everyone who qualifies FIRST, then zeroes XP / levels / ranks / streaks / achievements / records + THE BOARD — every item,
// the member Nº, the founder card + the equipped card stay; a second run is harmless; a backup restores the progress (never takes an item)
test('THE PROGRESS RESET: a backup + FOUNDING MEMBER first, progress + THE BOARD zeroed, every item kept, a second run harmless, a restore', async () => {
  const a = await ensure('u-rsa', 'Resetter'), b = await ensure('u-rsb', 'Other'), own = await ensure('u-rsown', 'Boss');
  const room = await seedRoom('slip', ['u-rsa', 'u-rsb'], { dist: 7000 }, { 'u-rsa': 'Resetter', 'u-rsb': 'Other' });
  await report('u-rsa', room); tick();
  // (b played but the founder card never reached it — the sweep must give it BEFORE the wipe)
  await ref(`pstats/${b.pid}/it/card-founder`).remove(); await ref(`profiles/${b.pid}/fd`).remove();
  await ref(`pstats/${a.pid}/it/card-dev-switchboard`).set(clock);   // (a 1-of-1 — kept)
  await ref(`profiles/${a.pid}/cd`).set('card-founder');
  await ref(`lb/slip-wins/all/${a.pid}`).set(5); await ref(`pstats/${a.pid}/st`).set({ n: 4, d: 'd20261014', b: 4, f: 1 });
  const before = await val(`pstats/${a.pid}`), mnA = await val(`profiles/${a.pid}/mn`), itA = before.it;
  assert.ok(before.xp > 0 && Object.keys(before.g || {}).length, 'a has progress');
  process.env.ADMIN_PIDS = `${own.pid}`;
  try {
    await rejects(adminAction('u-rsa', { action: 'progressReset' }), 403, 'not_admin');
    const dry = await adminAction('u-rsown', { action: 'progressReset' });
    assert.equal(dry.done, false); assert.ok(dry.preview.profiles >= 3 && dry.preview.xp >= before.xp && dry.preview.items === 0, `the preview (${dry.line})`);
    assert.match(dry.line, /profiles · [\d,]+ XP · \d+ board records? · \d+ achievements? · \d+ streaks? · \d+ counted plays? will be reset; 0 items removed/);   // (FR7 FIXES B — E4: + the counted plays)
    assert.ok((await val(`pstats/${a.pid}/xp`)) > 0 && (await val('backups')) == null, 'the preview wrote nothing');
    await rejects(adminAction('u-rsown', { action: 'progressReset', confirm: true, typed: 'reset please' }), 400, 'type_reset');
    // (THE LOCKDOWN PASS — A1 fix 4: never without RESET_ARMED — the owner's own token is refused and nothing is written)
    delete process.env.RESET_ARMED;
    await rejects(adminAction('u-rsown', { action: 'progressReset', confirm: true, typed: 'RESET' }, clock), 403, 'reset_disarmed');
    assert.ok((await val(`pstats/${a.pid}/xp`)) > 0 && (await val('backups')) == null, 'THE RESET unarmed: nothing reset, no backup written');
    process.env.RESET_ARMED = '1';
    const r = await adminAction('u-rsown', { action: 'progressReset', confirm: true, typed: 'RESET' }, clock);   // (FR7 FIXES C: the reset on the test's clock — a match after it is after it)
    assert.ok(r.done && /^b\d+$/.test(r.stamp) && r.founders >= 1, `done (backup ${r.stamp}, ${r.founders} founder cards first)`);
    const bk = await val(`backups/${r.stamp}`);
    assert.ok(bk && bk.s[a.pid].xp === before.xp && bk.lb && bk.p[a.pid].x === before.xp, 'THE BACKUP holds the progress as it was');
    const sa = await val(`pstats/${a.pid}`), pa = await val(`profiles/${a.pid}`), sb = await val(`pstats/${b.pid}`);
    assert.ok(!sa.xp && !sa.g && !sa.b && !sa.ac && !sa.pa && !sa.gw, 'XP, mastery counters, records, achievements, the week: gone');
    assert.deepEqual(sa.st, { f: 1 }, 'the streak gone, the freeze held kept');
    assert.deepEqual(sa.it, itA, 'EVERY item kept (the 1-of-1 + FOUNDING MEMBER)');
    assert.ok(pa.x === 0 && pa.l === 1 && pa.r === 0 && pa.m === 0 && pa.mn === mnA && pa.cd === 'card-founder' && pa.n === 'Resetter', 'the profile: level 1, rank 0 — name, Nº, the equipped card kept');
    assert.ok(sb.it['card-founder'] && (await val(`profiles/${b.pid}/fd`)) === true, 'FOUNDING MEMBER stamped on b BEFORE the wipe');
    assert.equal(await val('lb'), null, 'THE BOARD is empty');
    // FR7 FIXES A — E1, THE RESET EPOCH: the reset stamped it; a BACK-FILL pressed after the reset rebuilds nothing from before it (the old wins,
    // this week's XP stay gone — they used to come back for LEVEL 1 players)
    const epoch = await val('progress/resetAt');
    assert.ok(epoch > 0, 'the reset stamped progress/resetAt');
    const bf = await adminAction('u-rsown', { action: 'boardsBackfill', confirm: true });
    assert.equal(bf.backfill ? bf.backfill.preview.resetAt : (bf.preview || {}).resetAt, epoch, 'the back-fill reads the epoch (its preview says so)');
    const sa2 = await val(`pstats/${a.pid}`);
    assert.ok(!(sa2.xw && sa2.xw.x), `this week's XP stays 0 after the back-fill (${JSON.stringify(sa2.xw)})`);
    assert.equal(await val(`lb/xp/week/${a.pid}`) || null, null, 'no pre-reset XP back on THE BOARD');
    assert.equal(await val(`lb/slip-wins/all/${a.pid}`) || null, null, 'no pre-reset win back on THE BOARD');
    // RE-CLIMBING: a new match after the reset re-grants nothing a player already owns, and the tease names a level whose reward isn't owned
    tick(DAY);
    const room2 = await seedRoom('slip', ['u-rsa', 'u-rsb'], { dist: 7000 }, { 'u-rsa': 'Resetter', 'u-rsb': 'Other' });
    const rr = await report('u-rsa', room2); tick();
    const o = rr.outcome, { LEVEL_REWARDS } = await import('../../js/core/levels.js');
    assert.ok(o && !(o.items || []).some(id => itA[id]), `no owned reward re-granted (${JSON.stringify(o && o.items)})`);
    assert.ok(o && (o.nx === null || LEVEL_REWARDS.some(x => x.lvl === o.nx && !itA[x.item])), `the tease: level ${o && o.nx} — a reward not owned yet`);
    // a second run: harmless
    const r2 = await adminAction('u-rsown', { action: 'progressReset', confirm: true, typed: 'RESET' }, clock);
    assert.ok(r2.done && r2.preview.items === 0 && !(await val(`pstats/${a.pid}/xp`)) && (await val(`profiles/${a.pid}/x`)) === 0, 'a second run: only the new progress goes (the re-climb), never an item');
    assert.deepEqual((await val(`pstats/${a.pid}`)).it, itA, '…and still takes no item');
    const bl = await adminAction('u-rsown', { action: 'progressBackups' });
    assert.ok(bl.backups.length === 2 && bl.backups[0].at >= bl.backups[1].at, 'the backups, newest first');
    // RESTORE the first backup
    await rejects(adminAction('u-rsown', { action: 'progressRestore', stamp: r.stamp, confirm: true, typed: 'yes' }), 400, 'type_restore');
    await adminAction('u-rsown', { action: 'progressRestore', stamp: r.stamp, confirm: true, typed: 'RESTORE' });
    assert.ok((await val(`pstats/${a.pid}/xp`)) === before.xp && (await val(`profiles/${a.pid}/x`)) === before.xp && (await val(`lb/slip-wins/all/${a.pid}`)) === 5, 'restored: XP + THE BOARD back');
    assert.equal(await val('progress/resetAt'), null, 'restored: THE RESET EPOCH back to what it was before that reset (none)');
    assert.ok((await val(`pstats/${b.pid}/it/card-founder`)), 'a restore never takes an item away (b keeps the founder card it got)');
    const acts = Object.values((await val('audit')) || {}).map(x => x.act);
    assert.ok(acts.filter(x => x === 'progressReset').length === 2 && acts.includes('progressRestore'), 'audited');
  } finally { process.env.ADMIN_PIDS = ''; delete process.env.RESET_ARMED; await ref('audit').remove(); await ref('backups').remove(); }
});

// FR7 FIXES B — E3: THE FOUNDER WINDOW CLOSED → a later reset sweeps nobody (it used to hand FOUNDING MEMBER to everyone who played since);
// E4: the reset clears COUNTED PLAYS (the profile's `m` + pstats.cp)
test('FR7 FIXES B — E3 + E4: a reset after FOUNDING MEMBER closed grants no new card; counted plays go to 0', async () => {
  const own = await ensure('u-e3own', 'Boss3'), late = await ensure('u-e3late', 'Latecomer');
  await ensure('u-e3o', 'Other3');
  await ref('progress/founder').set({ open: false, at: clock, by: own.pid });
  const { clearFounderCache } = await import('../../api/_lib/founder.js');
  clearFounderCache();
  const room = await seedRoom('slip', ['u-e3late', 'u-e3o'], { dist: 7000 }, { 'u-e3late': 'Latecomer', 'u-e3o': 'Other3' });
  assert.equal((await report('u-e3late', room)).status, 'counted'); tick();
  await ref(`pstats/${late.pid}/it/card-founder`).remove(); await ref(`profiles/${late.pid}/fd`).remove();   // (whatever path stamped it: gone)
  await ref(`pstats/${late.pid}/cp`).set(7);
  process.env.ADMIN_PIDS = `${own.pid}`;
  process.env.RESET_ARMED = '1';   // (THE LOCKDOWN PASS: THE RESET runs only armed)
  try {
    const dry = await adminAction('u-e3own', { action: 'progressReset' });
    assert.match(dry.line, /counted plays? will be reset/, `the dry run lists the counted plays (${dry.line})`);
    const r = await adminAction('u-e3own', { action: 'progressReset', confirm: true, typed: 'RESET' }, clock);
    assert.ok(r.done, 'reset done');
    assert.equal(r.founders, 0, 'no founder sweep while the window is closed');
    assert.equal(await val(`pstats/${late.pid}/it/card-founder`), null, 'the latecomer did NOT get FOUNDING MEMBER');
    assert.equal(await val(`pstats/${late.pid}/cp`), null, 'COUNTED PLAYS cleared');
    assert.equal(await val(`profiles/${late.pid}/m`), 0, 'the profile\'s count 0');
  } finally { delete process.env.RESET_ARMED;
    process.env.ADMIN_PIDS = ''; await ref('progress/founder').remove(); clearFounderCache();
    await ref('audit').remove(); await ref('backups').remove(); await ref('progress/resetAt').remove();
  }
});

// FR7 FIXES B — FR7-A C5: /admin's STATS + the radio's open rooms read the LIVE rooms through the index (activeAt in the last hour, bounded),
// never the whole rooms tree — a dead room (or a fat one) left behind is never read
test('FR7 FIXES B — C5: the live rooms by the index — a stale room and the bound', async () => {
  const { liveRoomsRead } = await import('../../api/_lib/rooms-live.js');
  const { openRooms } = await import('../../api/_lib/radio.js');
  const now = clock;
  await ref('rooms').update({
    LIVA: { meta: { hostId: 'u1', status: 'lobby', createdAt: now - 60_000, activeAt: now - 60_000 }, players: { u1: { name: 'A' } }, presence: { u1: { online: true, c: { k: true } } } },
    LIVB: { meta: { hostId: 'u2', status: 'playing', createdAt: now - 600_000, activeAt: now - 300_000 }, players: { u2: { name: 'B' }, u3: { name: 'C' } }, game: { id: 'prism' } },
    OLDD: { meta: { hostId: 'u4', status: 'lobby', createdAt: now - 9e6, activeAt: now - 5e6 }, players: { u4: { name: 'D' } }, game: { big: 'x'.repeat(50_000) } },
  });
  try {
    const live = await liveRoomsRead(now);
    assert.ok(live.LIVA && live.LIVB && !live.OLDD, `only the live rooms (${Object.keys(live).join(', ')})`);
    assert.ok(Object.keys(await liveRoomsRead(now, { max: 1 })).length === 1, 'bounded');
    const open = (await openRooms(now)).map(r => r.code);
    assert.ok(open.includes('LIVA') && open.includes('LIVB') && !open.includes('OLDD'), `the radio's open rooms (${open.join(', ')})`);
  } finally { await ref('rooms').update({ LIVA: null, LIVB: null, OLDD: null }); }
});

// THE FIX PASS — S2: THE STALE-ROOM SWEEP ON THE SERVER (api/_lib/room-sweep.js): the stale + the orphan go with their side nodes, the word
// rests (never a solo room's), the live stay; the hourly claim runs it once
test('THE FIX PASS — S2: the server sweeps the stale rooms (side nodes, the word, solo, the hourly claim)', async () => {
  const { sweepStaleRooms, sweepRoomsIfDue } = await import('../../api/_lib/room-sweep.js');
  const { forgetDue } = await import('../../api/_lib/due.js');
  const now = clock;
  await ref('/').update({
    'rooms/SWPA': { meta: { hostId: 'u1', status: 'lobby', createdAt: now - 9e6, activeAt: now - 2 * 3600e3 }, players: { u1: { name: 'A' } } },
    'rooms/SWPB': { meta: { hostId: 'u2', status: 'lobby', createdAt: now - 60e3, activeAt: now - 60e3 }, players: { u2: { name: 'B' } } },
    'rooms/SWPC': { meta: { hostId: 'u3', status: 'playing', createdAt: now - 9e6, activeAt: now - 3 * 3600e3, settings: { solo: { on: true } } } },
    'rooms/SWPD': { presence: { ghost: { online: false, lastSeen: 1 } } },
    'chats/SWPA': { m1: { t: 'hi' } }, 'seal/SWPA': { x: 1 }, 'chats/SWPB': { m1: { t: 'kept' } },
    'hush/SWPA': null, 'hush/SWPC': null, 'rl/zz_rooms': null,
  });
  try {
    const r = await sweepStaleRooms({ now, budgetMs: 60_000 });   // (THE HARDENING PASS — B7: a budget past every room this suite left)
    for (const c of ['SWPA', 'SWPC', 'SWPD']) assert.ok(r.codes.includes(c), `${c} swept (${r.codes.join(', ')})`);
    assert.ok(!r.codes.includes('SWPB') && (await val('rooms/SWPB/meta')), 'the live room stays');
    assert.equal(await val('rooms/SWPA'), null);
    assert.equal(await val('chats/SWPA'), null, 'its chat goes with it');
    assert.equal(await val('seal/SWPA'), null, 'its seal goes with it');
    assert.ok(await val('chats/SWPB'), 'the live room’s chat stays');
    assert.ok((await val('hush/SWPA') || {}).closedAt, 'the word rests');
    assert.equal(await val('hush/SWPC'), null, 'a solo room rests no word');
    await ref('rooms/SWPE').set({ meta: { hostId: 'u5', status: 'lobby', createdAt: now - 9e6, activeAt: now - 2 * 3600e3 } });
    forgetDue();
    assert.ok(await sweepRoomsIfDue(now), 'the first call in the hour sweeps');
    assert.equal(await val('rooms/SWPE'), null);
    forgetDue();
    assert.equal(await sweepRoomsIfDue(now + 60e3), null, 'a second call in the same hour (another function) does not');
  } finally { await ref('/').update({ 'rooms/SWPB': null, 'chats/SWPB': null, 'hush/SWPA': null, 'rl/zz_rooms': null }); }
});

// THE FIX PASS — D2: the results compaction ONCE A DAY across every function (a COLD function no longer re-reads results/ — due.js#claimDay)
test('THE FIX PASS — D2: the results compaction claims its day in the database (a second cold function does not run it)', async () => {
  const { compactResults } = await import('../../api/_lib/results-sweep.js');
  const { forgetDue } = await import('../../api/_lib/due.js');
  const now = clock + 40 * 864e5;   // (a day nothing else in this file claims)
  await ref('rl/zz_results').set(null);
  forgetDue();
  const first = await compactResults({ now });
  assert.ok(first && typeof first.n === 'number', 'the first call of the day runs');
  assert.ok((await val('rl/zz_results') || {}).d, 'the day is claimed in the database');
  forgetDue();   // (= a fresh cold function: nothing remembered in memory)
  const second = await compactResults({ now: now + 60e3 });
  assert.deepEqual(second, { n: 0 }, 'a second function the same day does nothing');
  await ref('rl/zz_results').set(null);
});

// THE FIX PASS — S3 b: /api/report's CALL BUDGET (the one helper, api/daily.js's): a flood refused before anything is read; another uid free
test('THE FIX PASS — S3 b: the call budget (api/_lib/budget.js) — over max in the window refused, another uid free, a new window open', async () => {
  const { callBudget } = await import('../../api/_lib/budget.js');
  const { REPORT_CALLS } = await import('../../api/report.js');
  assert.ok(REPORT_CALLS.max >= 180 && REPORT_CALLS.windowMs === 600_000, 'an honest 6-minute live hold (a retry ≥ every 2 s) fits');
  const b = callBudget('tb', { max: 3, windowMs: 60_000 }), t = clock;
  assert.deepEqual([1, 2, 3, 4].map(() => b('u-bud', t)), [true, true, true, false]);
  assert.equal(b('u-bud2', t), true, 'another uid');
  assert.equal(b('u-bud', t + 60_000), true, 'the next window');
  await ref('rl').update({ 'tb_u-bud': null, 'tb_u-bud2': null });
});

// JAYWALK H1 — THE PROOF NODE (rooms/{CODE}/jw/{matchId}/{uid} — api/report.js#PROOF_TREES): written by the player AT GO → present = proven.
// A player who wrote GO and never hopped (silent but present) still counts; a seated guest with no node does not. (H4: a match is the
// server's replay of its proof nodes — at least one player must have hopped: a match where NOBODY ever did has nothing to count.)
// THE PROOF PASS (Nov 20 — the review's MUST 3 for JAYWALK, HIGH RISE's since REVIEW FIX A): A GO ALONE IS NOT A PLAYER — a match player
// counts only with at least ONE HOP in the server's own replay of their node; + THE SERVER's TWO GUARDS (a node counts only with its GO; a
// GO later than GO_WINDOW_MS after THE FIRST GO is no run); the tree's own stamp (`t0`) is never a player.
test('JAYWALK H1 + THE PROOF PASS — the proof node: a GO alone is NOT a player (a hop in the server\'s replay is); no node = a seat, never a play; a late GO / a node without its GO = no run; the stamp is nobody', async () => {
  await ensure('u-jw1', 'JAYONE'); await ensure('u-jw2', 'JAYTWO');
  const J = await seedRoom('jaywalk', ['u-jw1', 'u-jw2']);
  assert.deepEqual(Object.keys(await val(`rooms/${J.code}/jw/${J.matchId}`)).sort(), ['u-jw1', 'u-jw2'], 'both wrote GO — nothing else');
  await rejects(report('u-jw1', J), 409, 'unverifiable');   // (H4: nobody hopped at all — nothing to replay, nothing counted)
  // one hop by the first player (half a second after tick 0 = THE FIRST GO + 2 s, stamped on time): the second stays silent
  const hopOnce = async (R, u) => { const n = await val(`rooms/${R.code}/jw/${R.matchId}`), g0 = Math.min(...Object.values(n).filter(x => x && x.go > 0).map(x => x.go)); await ref(`rooms/${R.code}/jw/${R.matchId}/${u}/c/0`).set({ s: 'Uu', at: g0 + 2000 + 700 }); };
  await hopOnce(J, 'u-jw1');
  await rejects(report('u-jw2', J), 403, 'not_in_match');   // (the GO-only seat's own report: it did not play)
  const r = await report('u-jw1', J);
  assert.equal(r.status, 'counted');
  assert.equal(r.outcome.n, 1, 'one player hopped, the other only wrote GO: ONE real player — the solo rule, never a "2-player match"');
  assert.equal(r.outcome.win, false, 'no win over a seat that never played');
  const o = (await val(`results/${J.code}_${J.matchId}`)).o;
  assert.ok(o[await val('uids/u-jw1')] && !o[await val('uids/u-jw2')], 'the GO-only seat is not credited');
  tick();
  // BOTH hop (the tree carries its stamp — nobody's node): a 2-player match, both credited
  await ensure('u-jw5', 'JAYFIVE'); await ensure('u-jw6', 'JAYSIX');
  const B = await seedRoom('jaywalk', ['u-jw5', 'u-jw6']);
  await hopOnce(B, 'u-jw5'); await hopOnce(B, 'u-jw6');
  await ref(`rooms/${B.code}/jw/${B.matchId}/t0`).set(Math.min(...Object.values(await val(`rooms/${B.code}/jw/${B.matchId}`)).filter(x => x && x.go > 0).map(x => x.go)) - 3);
  const rb2 = await report('u-jw5', B);
  assert.equal(rb2.outcome.n, 2, 'two players who each hopped: a 2-player match (the stamp is no third)');
  const ob = (await val(`results/${B.code}_${B.matchId}`)).o;
  assert.ok(ob[await val('uids/u-jw5')] && ob[await val('uids/u-jw6')] && Object.keys(ob).length === 2, 'both credited — and nobody called t0');
  tick();
  // GUARD 2 — a GO later than the window after THE FIRST GO (the host GOes alone early, the rival is added later): the late run is dropped
  await ensure('u-jw7', 'JAYEARLY'); await ensure('u-jw8', 'JAYLATE');
  const L = await seedRoom('jaywalk', ['u-jw7', 'u-jw8']);
  const g0L = (await val(`rooms/${L.code}/jw/${L.matchId}/u-jw7/go`));
  await ref(`rooms/${L.code}/jw/${L.matchId}/u-jw8/go`).set(g0L + 5001);
  await ref(`rooms/${L.code}/jw/${L.matchId}/u-jw7/c/0`).set({ s: 'Uu', at: g0L + 2700 });
  await ref(`rooms/${L.code}/jw/${L.matchId}/u-jw8/c/0`).set({ s: 'Uu', at: g0L + 2000 + 5001 + 700 });
  await rejects(report('u-jw8', L), 403, 'not_in_match');
  const rl = await report('u-jw7', L);
  assert.deepEqual([rl.outcome.n, rl.outcome.win], [1, false], 'the early bird is left a solo run — never a win over rivals who could not start with him');
  tick();
  // GUARD 1 — a node of chunks with no GO (the tree deleted under the match, the rival's chunks written on): not a player
  await ensure('u-jw9', 'JAYKEEP'); await ensure('u-jwa', 'JAYGONE');
  const G = await seedRoom('jaywalk', ['u-jw9', 'u-jwa']);
  await hopOnce(G, 'u-jw9'); await hopOnce(G, 'u-jwa');
  await ref(`rooms/${G.code}/jw/${G.matchId}/u-jwa/go`).set(null);
  const rg = await report('u-jw9', G);
  assert.deepEqual([rg.outcome.n, rg.outcome.win], [1, false], 'a node without its GO proves nobody');
  tick();
  await ensure('u-jw3', 'JAYHOST'); await ensure('u-jw4', 'JAYSEAT');
  const S = await seedRoom('jaywalk', ['u-jw3', 'u-jw4'], { noProof: ['u-jw4'] });
  await hopOnce(S, 'u-jw3');
  const rs = await report('u-jw3', S);
  assert.equal(rs.outcome.n, 1, 'the seated guest who never wrote GO: not a player');
  assert.equal(rs.outcome.win, false, 'no 2-player win from a seat');
  assert.equal((await val(`results/${S.code}_${S.matchId}`)).o[await val('uids/u-jw4')], undefined);
  tick();
});

// JAYWALK H3 — THE SOLO RUN: counted ONLY from the server's replay of the player's proof node (GO's server time → the seed; the timestamped
// chunks → the log + its clock) — never the room's game.results; the room may have moved on (HOP AGAIN); a forged log earns nothing; while
// JAYWALK is being built only THE OWNER's report counts (THE OWNER'S LIVE TEST)
test('JAYWALK H3 — THE SOLO RUN: the best from the SERVER\'s replay (never the claim), HOP AGAIN\'s moved-on room, runs seconds apart, a forged log, the owner-only gate', async () => {
  const { seedOf } = await import('../../js/games/jaywalk/logic.js');
  const { createCourse } = await import('../../js/games/jaywalk/course.js');
  const { createRun, resultOf, step, isOver } = await import('../../js/games/jaywalk/engine.js');
  const { packLog } = await import('../../js/games/jaywalk/replay.js');
  const { greedyBot, playBot } = await import('../../js/games/jaywalk/bot.js');
  const { SOLO_XP } = await import('../../js/core/ranks.js');
  const uid = 'u-jws';
  await ensure(uid, 'HOPPER');
  const pid = await val(`uids/${uid}`);
  const code = nextCode();
  let mN = 0;
  /** an honest run of ~`ticks` on the course its GO picked, ended `ago` ms before the clock → its proof node (a chunk a second, stamped) + the live result */
  const runOf = (matchId, ticks, { clockOf = null, lag = 150 } = {}) => {
    let go = clock - 120_000, seed, course, run, log;
    for (let k = 0; ; k++) {
      seed = seedOf(code, matchId, go); course = createCourse(seed); run = createRun({ seed, mode: 'solo' });
      log = playBot(run, course, greedyBot({ seed }), ticks);
      while (!isOver(run)) step(run, course, '');
      if ((log.length >= 20 && run.best >= 8) || k > 200) break;
      go += 7;
    }
    const at = clockOf || (t => go + Math.ceil(t * 1000 / 60)), c = {};
    let from = 0, i = 0;
    while (from < log.length) { const edge = (Math.floor(log[from].t / 60) + 1) * 60; let to = from; while (to < log.length && log[to].t < edge) to++; c[i++] = { s: packLog(log.slice(0, to), from), at: at(edge, go) + lag }; from = to; }
    return { node: { go, c, e: { l: run.best, t: run.bestT, w: run.cause } }, live: resultOf(run), go };
  };
  /** the solo room as the phone leaves it at the end of a run: the game (final — its results the HOST's own claim), the night record, the proof */
  const seedRun = async (R, { claim = 99999, moved = false } = {}) => {
    const matchId = `s${(mN++).toString(36)}jw${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12);
    const r = R(matchId);
    const game = { id: 'jaywalk', matchId, phase: 'final', mode: 'solo', seed: 'host', settings: { lives: 1 }, participants: { [uid]: true }, playAt: r.go - 50, phaseStartAt: clock, results: { [uid]: { l: claim, t: 5, w: 'car', lv: 0 } } };
    await ref(`rooms/${code}`).update({
      meta: { hostId: uid, status: 'playing', createdAt: clock - 600_000, activeAt: clock, locked: true, settings: { solo: { on: true, g: 'jaywalk' } } },
      players: { [uid]: { name: 'HOPPER', color: 'cyan', avatar: 'bolt', joinedAt: 1, pid } },
      game: moved ? { ...game, matchId: 'snextrun1', phase: 'play', results: null } : game,
      [`night/${matchId}`]: { g: 'jaywalk', at: clock, p: { [uid]: 0 }, n: { [uid]: 'HOPPER' } },
      [`jw/${matchId}/${uid}`]: r.node,
    });
    return { code, matchId, live: r.live };
  };
  const best = async () => { const s = await stats(uid); return s && s.b && s.b['jaywalk-solo'] ? s.b['jaywalk-solo'].a : null; };

  // THE GO-LIVE PASS: JAYWALK is playable — a stranger's run IS counted. The owner's-test branch (api/report.js — kept for the next game
  // being built) stays pinned: the same row flipped back to "being built" in-process → the stranger's run refused, nothing counted
  await ref('testReportAll').set(null);
  const jrow = GAMES.find(g => g.id === 'jaywalk');
  const A = await seedRun(m => runOf(m, 1500));
  jrow.playable = false; jrow.preview = true;
  try {
    await rejects(report(uid, A), 409, 'not_reportable');
    assert.equal(await best(), null, 'being built: nothing counted for a player who is not the owner');
  } finally { jrow.playable = true; delete jrow.preview; }
  const ra = await report(uid, A);
  assert.equal(ra.status, 'counted', 'playable: the same stranger\'s run is counted — no owner anywhere');
  assert.equal(ra.outcome.win, false, 'a solo run: never a win'); assert.equal(ra.outcome.xp.gain, SOLO_XP, 'THE SOLO LANE\'s small XP');
  assert.deepEqual(ra.outcome.pbs.map(p => [p.b, p.v, p.first]), [['jaywalk-solo', A.live.lanes, true]], `the best = the SERVER's replay (${A.live.lanes} lanes) — never the room's claim of 99,999`);
  assert.equal(await best(), A.live.lanes);
  assert.equal((await val(`results/${code}_${A.matchId}`)).src, 'room');
  // H6A — THE CARDS from a SOLO report: exactly the feats the server's own replay found (never BEAM ME UP — a solo run has no mothership)
  { const JW = { boom: 'sonic-boom', ufo: 'close-encounter', airfield: 'right-of-way', mothership: 'beam-me-up' };
    assert.deepEqual((ra.outcome.ach || []).filter(x => Object.values(JW).includes(x)).sort(), Object.keys(JW).filter(k => A.live.feats[k]).map(k => JW[k]).sort(), 'a solo report: its JAYWALK cards = its replay\'s feats');
    assert.equal(A.live.feats.mothership, false); }
  // HOP AGAIN: the next run ended SECONDS later, and its room has already moved on to the run after it — still counted, from the proof
  tick(9000);
  const B = await seedRun(m => runOf(m, 2600), { moved: true });
  const rb = await report(uid, B);
  assert.equal(rb.status, 'counted', 'a run 9 s after the last one: THE 45 s GAP never holds a quick solo run back');
  assert.equal((await val(`results/${code}_${B.matchId}`)).src, 'proof', 'the room moved on: the proof node counted it');
  assert.equal(rb.outcome.bests['jaywalk-solo'], Math.max(A.live.lanes, B.live.lanes));
  assert.equal(await best(), Math.max(A.live.lanes, B.live.lanes));
  assert.equal((await report(uid, B, clock + 3000)).status, 'done', 'credited once');
  // a FORGED run — the whole log uploaded the moment it began (a log from the future): nothing counted, the best untouched
  tick(9000);
  const before = await best(), xpBefore = (await stats(uid)).xp;
  const F = await seedRun(m => runOf(m, 4000, { clockOf: (t, go) => go + 400, lag: 0 }));
  const rf = await report(uid, F);
  assert.equal(rf.outcome && rf.outcome.skip, 'empty', 'a refused run is an empty one: no XP, no streak day');
  assert.equal(await best(), before); assert.equal((await stats(uid)).xp, xpBefore);
  assert.equal((await val(`results/${code}_${F.matchId}`)).rej, 1, 'named in the result (rejected)');
  // a SLOWED run (every tick twice as long): counted only up to its last on-time hop — never its full lanes
  tick(9000);
  const S = await seedRun(m => runOf(m, 4000, { clockOf: (t, go) => go + Math.ceil(t * 1000 / 60) * 2 }));
  const rs = await report(uid, S);
  assert.equal(rs.status, 'counted');
  const sv = (await stats(uid)).g.jaywalk;
  assert.ok(sv.p >= 3, 'the runs count as plays of the game');
  assert.ok(await best() < 99999 && (await best()) === Math.max(before, await best()), 'the best only ever from replayed lanes');
  // no proof node at all (the phone never wrote GO): not a play
  tick(9000);
  const N = await seedRun(m => ({ ...runOf(m, 600), node: null }));
  await rejects(report(uid, N), 403, 'not_in_match');
  // somebody else's run: never yours
  await ensure('u-jwx', 'OTHER');
  await ref(`testAdmins/${await val('uids/u-jwx')}`).set(true);
  const rx = await report('u-jwx', A);
  assert.deepEqual([rx.status, rx.outcome], ['done', null], 'a counted run answers a stranger with nothing');
  tick(9000);
  const X = await seedRun(m => runOf(m, 1500));
  await rejects(report('u-jwx', X), 403, 'not_in_match');
  // YOUR TABLE (/api/profile `table`): you + the friends YOUR OWN list names, best first — never a pid, never a stranger
  const { boardTable } = await import('../../api/_lib/friends.js');
  await ensure('u-jwf', 'FRIENDO'); await ensure('u-jwz', 'STRANGER');
  const fp = await val('uids/u-jwf'), zp = await val('uids/u-jwz');
  await ref(`pstats/${fp}/b/jaywalk-solo`).set({ a: 777 }); await ref(`pstats/${zp}/b/jaywalk-solo`).set({ a: 999 });
  await ref(`pfr/${pid}/f/${fp}`).set(clock);
  const tb = await profileAction(uid, { action: 'table', b: 'jaywalk-solo' }, '', clock);
  assert.deepEqual(tb.rows.map(r => [r.n, r.v, !!r.me]), [['FRIENDO', 777, false], ['HOPPER', await best(), true]], 'the friend + you, best first; the stranger (999) never');
  for (const secret of [fp, zp, pid]) assert.ok(!JSON.stringify(tb).includes(secret), 'never a pid in the answer');
  assert.ok(tb.rows.every(r => /^[0-9a-f]{16}$/.test(r.id)), 'the board ids only');
  await rejects(boardTable(pid, 'xp', clock), 400, 'bad_board');
  await rejects(boardTable(pid, 'nope', clock), 400, 'bad_board');
  // JT2 — THE BOARD's AVERAGE: every COUNTED solo run (A · B · S — the refused F never) adds its replayed lanes on its streak day; the
  // average is written on the PROFILE beside the best from the 5th run (null = a dash before); THE BOARD's row, YOUR TABLE + the outcome carry it
  { const box = () => stats(uid).then(s => (s.av || {})['jaywalk-solo'] || {}), runs = b => Object.values(b).reduce((n, p) => n + p[0], 0), lanes = b => Object.values(b).reduce((n, p) => n + p[1], 0);
    let b = await box();
    assert.equal(runs(b), 3, `three counted solo runs in the box (${JSON.stringify(b)}) — the refused one never`);
    assert.ok(Object.keys(b).every(k => /^d\d{8}$/.test(k)), 'keyed by the streak day');
    assert.equal(await val(`profiles/${pid}/av/jaywalk-solo`), null, 'under 5 runs: no average (a dash)');
    assert.deepEqual(rs.outcome.av, { 'jaywalk-solo': null });
    let last = null;
    for (const t of [1800, 2200]) { tick(9000); const R = await seedRun(m => runOf(m, t)); last = await report(uid, R); assert.equal(last.status, 'counted'); }
    b = await box();
    const want = Math.round((lanes(b) / runs(b)) * 10) / 10;
    assert.equal(runs(b), 5);
    assert.equal(await val(`profiles/${pid}/av/jaywalk-solo`), want, `the 5th run: the average ${want} on the profile`);
    assert.deepEqual(last.outcome.av, { 'jaywalk-solo': want }, 'the end card\'s answer carries it');
    clearBoardCache();
    const q = await boardQuery({ b: 'jaywalk-solo', p: 'all' }, clock), mine = q.rows.find(r => r.id === boardId(pid));
    assert.ok(mine && mine.av === want && mine.v === await best(), `THE BOARD's row: BEST ${mine && mine.v} · AVG ${mine && mine.av} — no extra read (the profile it joins)`);
    const t2 = await profileAction(uid, { action: 'table', b: 'jaywalk-solo' }, '', clock);
    assert.equal(t2.rows.find(r => r.me).av, want, 'YOUR TABLE: your average'); assert.equal(t2.rows.find(r => !r.me).av, null, '… a friend with no runs: a dash');
    const rk = await profileAction(uid, { action: 'ranks', boards: ['jaywalk-solo'] }, '', clock);
    assert.equal(rk.ranks['jaywalk-solo'].av, want, 'YOUR row at the foot (ranks): your average');
    clearBoardCache(); const g = await boardQuery({ b: 'golf-par9', p: 'all' }, clock);
    assert.ok(g.rows.every(r => !('av' in r)), 'a board with no average carries none'); }
  await ref('testReportAll').set(true);
  tick();
});

// HIGH RISE S4A — THE HIDDEN CARTRIDGE's SOLO RUN + THE SWITCH: judged ONLY from the server's replay of the player's proof node
// (rooms/{CODE}/hr/{m}/{uid}); a game BEING BUILT — only THE OWNER's report is even judged; COUNTING OFF (the switch — the default):
// the answer is WOULD COUNT and NOTHING is written; COUNTING ON (the emulators' test flip): the floor, XP, the streak, the best, the
// cards at floor 60 / 200 — JAYWALK's normal counted path.
test('HIGH RISE S4A → THE GO-LIVE — playable for everyone: a stranger\'s run judged; THE KILL SWITCH OFF (forced on the emulators) = judged, WOULD COUNT, nothing written (profiles / boards / cards / streak / results); a forged node refused; THE SWITCH ON (the code\'s value) = floor, XP, streak, best, the cards at 60 / 200', async (t) => {
  t.after(() => ref('testHighriseCounts').set(null));   // (THE CLOSE's REVIEW: a failure mid-block never leaves the kill switch forced OFF for the next suite)
  const { seedOf, floorOf, perfectsOf, towerScore } = await import('../../js/games/highrise/logic.js');
  const { createRun } = await import('../../js/games/highrise/engine.js');
  const { packFrom } = await import('../../js/games/highrise/proof.js');
  const { packTaps, judgeRun } = await import('../../js/games/highrise/replay.js');
  const { gaussBot, playBot, BOTS } = await import('../../js/games/highrise/bot.js');
  const { SOLO_XP } = await import('../../js/core/ranks.js');
  const { HIGHRISE_COUNTS } = await import('../../api/_lib/highrise.js');
  assert.equal(HIGHRISE_COUNTS, true, 'THE SWITCH ships ON since THE GO-LIVE');
  // (THE KILL SWITCH's OFF path, still tested: the emulators' flip forces it OFF over the code's ON — api/report.js#highriseCounts)
  await ref('testReportAll').set(null); await ref('testHighriseCounts').set(false);
  const uid = 'u-hi', other = 'u-hix';
  await ensure(uid, 'STACKER'); await ensure(other, 'OTHER');
  const pid = await val(`uids/${uid}`), opid = await val(`uids/${other}`);
  const code = nextCode();
  let mN = 0;
  /** an honest run by a bot (σ ms) on the seed its GO picked, to `maxFloor` → its proof node (a chunk a tap, each stamped a beat after its tap) */
  const runOf = (matchId, sigma, maxFloor = 400, { lag = 200, forge = false } = {}) => {
    const go = clock - 400_000, seed = seedOf(code, matchId, go), taps = playBot(createRun({ seed, mode: 'solo' }), gaussBot({ sigmaMs: sigma, seed: matchId }), { maxFloor });
    const c = {};
    if (forge) c[0] = { s: packTaps(taps), at: go + 1500 };   // (the whole log the moment the run began: made in advance)
    else taps.forEach((t, i) => { c[i] = { s: packFrom(taps, i, i + 1), at: go + Math.round(t * 1000 / 60) + lag }; });
    const live = judgeRun({ seed, mode: 'solo', taps });
    return { node: { go, c, e: { f: live.floor, t: live.tick, w: live.cause } }, live, go };
  };
  /** the solo room as the phone leaves it at a run's end: the game (final — its results the HOST's own claim), the night record, the proof */
  const seedRun = async (who, wpid, R, { claim = 9999, moved = false } = {}) => {
    const matchId = `s${(mN++).toString(36)}hi${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12);
    const r = R(matchId);
    const game = { id: 'highrise', matchId, phase: 'final', mode: 'solo', seed: 'host', settings: {}, participants: { [who]: true }, playAt: r.go - 50, phaseStartAt: clock, results: { [who]: { f: claim, p: claim, t: 5, w: 'made', s: 9, ft: 'reachedClouds reachedTop' } } };
    await ref(`rooms/${code}`).update({
      meta: { hostId: who, status: 'playing', createdAt: clock - 900_000, activeAt: clock, locked: true, settings: { solo: { on: true, g: 'highrise' } } },
      players: { [who]: { name: 'STACKER', color: 'cyan', avatar: 'bolt', joinedAt: 1, pid: wpid } },
      game: moved ? { ...game, matchId: 'snextrun1', phase: 'play', results: null } : game,
      [`night/${matchId}`]: { g: 'highrise', at: clock, p: { [who]: 0 }, n: { [who]: 'STACKER' } },
      [`hr/${matchId}/${who}`]: r.node,
    });
    return { code, matchId, live: r.live };
  };
  // (the fresh-eyes review: the WHOLE database outside the rooms — every top-level node: pstats, profiles, lb, owners, activity, results, pfr, seen …)
  const snap = async () => { const all = (await val('/')) || {}; delete all.rooms; return JSON.stringify(all); };
  const best = async () => { const st = await stats(uid); return st && st.b && st.b['highrise-solo'] ? st.b['highrise-solo'].a : null; };

  // ---- THE GO-LIVE: playable for everyone — a STRANGER's run (no owner anywhere) is judged like anyone's
  const A = await seedRun(other, opid, m => runOf(m, BOTS.good, 90));
  const ra0 = await report(other, A);
  assert.deepEqual([ra0.status, ra0.outcome.would.floor], ['would_count', A.live.floor], 'a stranger\'s run: JUDGED (the kill switch OFF here: WOULD COUNT)');

  // ---- COUNTING OFF (the default): judged → WOULD COUNT — and NOTHING written
  tick(9000);
  const before = await snap(pid);
  const B = await seedRun(uid, pid, m => runOf(m, BOTS.good, 90));
  assert.ok(B.live.floor >= 60, `the fixture run: floor ${B.live.floor}`);
  const rb = await report(uid, B);
  assert.equal(rb.status, 'would_count', 'the switch is OFF: the run is JUDGED, never counted');
  const w = rb.outcome.would;
  assert.equal(rb.outcome.none, true);
  assert.deepEqual([w.floor, w.perfects, w.cause], [B.live.floor, B.live.perfects, B.live.cause], `WOULD COUNT = the SERVER's replay (floor ${w.floor}) — never the room's claim of 9,999`);
  assert.equal(w.xp, SOLO_XP, '… the XP the solo lane would pay'); assert.equal(w.streak, 1, '… the streak day it would keep');
  assert.equal(w.best, true, '… a best'); assert.equal(floorOf(w.table), B.live.floor, '… YOUR TABLE\'s entry'); assert.equal(perfectsOf(w.table), B.live.perfects);
  assert.deepEqual(w.cards, ['clouds'], '… the card flag: ABOVE THE CLOUDS (floor 60) — by its feat, never an item\'s name');
  assert.ok(!JSON.stringify(rb).includes('ABOVE THE CLOUDS') && !JSON.stringify(rb).includes('card-abovetheclouds') && rb.show == null, 'no item name in the answer');
  assert.equal(await snap(pid), before, 'NOTHING written: pstats, the profile, the board highrise-solo, the private profile, the owners\' counts — all untouched');
  assert.equal(await val(`results/${code}_${B.matchId}`), null, '… no results/ record either (nothing claimed, nothing sealed)');
  assert.equal((await report(uid, B)).status, 'would_count', 'asked again: judged again, the same — still nothing written');
  assert.equal(await snap(pid), before);
  // S4B — "+0 XP" SAYS WHY: the streak day's 4 paid solo runs are used up (ANY solo game's — four JAYWALK runs) → +0 XP + `cap` (the
  // line's DAILY CAP); the run would still count for the board. The day box is put back: the snapshot below is the same.
  {
    const { streakDay } = await import('../../js/core/streak.js');
    const sp = `pstats/${pid}`, keep = await val(sp);
    assert.ok(!w.cap && w.so && w.so.n === 1 && w.so.max === 4, 'a paid run: the day\u2019s 1st of 4 — no cap');
    await ref(`${sp}/day`).set({ k: streakDay(clock), so: 4 });
    const wc = (await report(uid, B)).outcome.would;
    assert.deepEqual([wc.xp, wc.cap, wc.so.n, wc.so.max, wc.floor, wc.best], [0, 1, 5, 4, B.live.floor, true], 'the 5th solo run of the streak day: +0 XP, capped — floor + best as ever');
    if (keep == null) await ref(sp).remove(); else await ref(sp).set(keep);
    assert.equal(await snap(pid), before, 'the fixture is put back');
  }
  // … the room moved on (PLAY AGAIN): the proof node + the night record are enough — the same answer
  tick(9000);
  const C = await seedRun(uid, pid, m => runOf(m, BOTS.casual, 40), { moved: true });
  const rc = await report(uid, C);
  assert.deepEqual([rc.status, rc.outcome.would.floor], ['would_count', C.live.floor], 'the room moved on: judged from the proof node');
  // … a FORGED node: refused by the judge — WOULD NOT COUNT
  tick(9000);
  const F = await seedRun(uid, pid, m => runOf(m, BOTS.nearPerfect, 260, { forge: true }));
  const rf = await report(uid, F);
  assert.equal(rf.status, 'would_count'); assert.equal(rf.outcome.would.floor, 0); assert.match(rf.outcome.would.skip, /refused \(ahead of the clock\)/, 'a log made in advance: refused, floor 0');
  // … an EMPTY run (GO, never a tap — the fuse): not a play
  tick(9000);
  const E = await seedRun(uid, pid, m => { const r = runOf(m, BOTS.good, 0); return { ...r, node: { go: r.go, e: { f: 0, t: 0, w: 'slow' } } }; });
  assert.equal((await report(uid, E)).outcome.would.skip, 'empty');
  // … no proof node at all: never a play
  tick(9000);
  const N = await seedRun(uid, pid, m => ({ ...runOf(m, BOTS.good, 30), node: null }));
  await rejects(report(uid, N), 403, 'not_in_match');
  assert.equal(await snap(pid), before, 'after every OFF report: still nothing written');
  assert.equal(await best(), null);

  // ---- THE SWITCH ON (the code's own value since THE GO-LIVE — the flip cleared): JAYWALK's normal counted path
  await ref('testHighriseCounts').set(null);
  tick(9000);
  const D = await seedRun(uid, pid, m => runOf(m, BOTS.good, 90));
  const rd = await report(uid, D);
  assert.equal(rd.status, 'counted', 'ON: counted');
  assert.equal(rd.outcome.win, false); assert.equal(rd.outcome.xp.gain, SOLO_XP, 'THE SOLO LANE\'s XP'); assert.equal(rd.outcome.streak, 1, 'the streak day');
  assert.deepEqual(rd.outcome.pbs.map(p => [p.b, floorOf(p.v), p.first]), [['highrise-solo', D.live.floor, true]], `the best = the SERVER's replay (floor ${D.live.floor})`);
  assert.equal(await best(), towerScore(D.live.floor, D.live.perfects, D.live.tick), 'the board value = the tower as ONE sort number');
  assert.ok((rd.outcome.ach || []).includes('above-the-clouds') && !(rd.outcome.ach || []).includes('top-of-the-world'), 'ABOVE THE CLOUDS at floor 60 — not TOP OF THE WORLD');
  let st = await stats(uid);
  assert.ok(st.it['card-abovetheclouds'] && !st.it['card-topoftheworld'] && st.pa.gf['highrise-clouds'] === 1);
  assert.equal((await val(`results/${code}_${D.matchId}`)).src, 'room');
  // a run SECONDS later (PLAY AGAIN — the room moved on) to floor 200+: TOP OF THE WORLD; the 45 s gap never holds a quick solo run back
  tick(9000);
  const T = await seedRun(uid, pid, m => runOf(m, BOTS.nearPerfect, 230), { moved: true });
  assert.ok(T.live.floor >= 200, `the fixture run: floor ${T.live.floor}`);
  const rt = await report(uid, T);
  assert.equal(rt.status, 'counted'); assert.equal((await val(`results/${code}_${T.matchId}`)).src, 'proof');
  assert.ok((rt.outcome.ach || []).includes('top-of-the-world'), 'TOP OF THE WORLD at floor 200');
  st = await stats(uid);
  assert.ok(st.it['card-topoftheworld'] && st.pa.gf['highrise-top'] === 1);
  assert.equal(floorOf(await best()), T.live.floor, 'the best moved up');
  assert.equal((await report(uid, T, clock + 3000)).status, 'done', 'credited once');
  // a forged node while ON: empty — no XP, the best untouched
  tick(9000);
  const b0 = await best(), xp0 = (await stats(uid)).xp;
  const F2 = await seedRun(uid, pid, m => runOf(m, BOTS.nearPerfect, 300, { forge: true }));
  const rf2 = await report(uid, F2);
  assert.equal(rf2.outcome && rf2.outcome.skip, 'empty'); assert.equal(await best(), b0); assert.equal((await stats(uid)).xp, xp0);
  // YOUR TABLE: the board highrise-solo through /api/profile `table` (you + your friends — THE NEXT FRIEND's data)
  await ensure('u-hif', 'LIAM');
  const fp = await val('uids/u-hif');
  await ref(`pstats/${fp}/b/highrise-solo`).set({ a: towerScore(57, 30, 5000) });
  await ref(`pfr/${pid}/f/${fp}`).set(clock);
  const tb = await profileAction(uid, { action: 'table', b: 'highrise-solo' }, '', clock);
  assert.deepEqual(tb.rows.map(r => [r.n, floorOf(r.v), !!r.me]), [['STACKER', T.live.floor, true], ['LIAM', 57, false]], 'you + your friend, the tallest first');
  // somebody else's counted run: never yours
  const rx = await report(other, T);
  assert.deepEqual([rx.status, rx.outcome], ['done', null]);
  // … and the stranger's OWN run counts now (a playable game — no owner)
  tick(60_000);
  const A2 = await seedRun(other, opid, m => runOf(m, BOTS.good, 30));
  assert.equal((await report(other, A2)).status, 'counted', 'a stranger\'s own run: COUNTED (THE GO-LIVE)');
  await ref('testHighriseCounts').set(null);
  await ref('testReportAll').set(true);
  tick();
});

// FREEFALL F4A — THE HIDDEN CARTRIDGE's SOLO RUN + THE SWITCH: judged ONLY from the server's replay of the player's proof node
// (rooms/{CODE}/ff/{m}/{uid} — the packed input log's server-stamped chunks, the holds' stamps); a game BEING BUILT — only THE OWNER's
// report is even judged; COUNTING OFF (the switch — the code's value): the answer is WOULD COUNT and NOTHING is written; COUNTING ON
// (the emulators' test flip): the floor, XP, the streak, the best on freefall-solo, THE AVERAGE, the cards from the replay's feats.
test('FREEFALL F4A → THE GO-LIVE (Nov 28) — playable for everyone: a stranger\'s run judged; THE KILL SWITCH OFF (forced on the emulators) = judged, WOULD COUNT, nothing written (profiles / boards / cards / streak / results); a forged node, a held run, an empty run; THE SWITCH ON (the test flip) = floor, XP, streak, best, THE AVERAGE, SPLASHDOWN from the replay', async (t) => {
  t.after(async () => { await ref('testFreefallCounts').set(null); });
  const { seedOf } = await import('../../js/games/freefall/logic.js');
  const { createRun, stepTo, turn, hold, isOver, resultOf, logOf } = await import('../../js/games/freefall/engine.js');
  const { finalCount, packRange, START_LEAD_MS, RESUME_LEAD_MS } = await import('../../js/games/freefall/proof.js');
  const { packRun } = await import('../../js/games/freefall/replay.js');
  const { makeBot, playBot } = await import('../../js/games/freefall/bot.js');
  const { SOLO_XP } = await import('../../js/core/ranks.js');
  // (GO-LIVE — THE PERFECT SCRIPT: spins toward the nearest gap at MAX SPIN every tick — a run THE HOLD must keep off the board)
  const { floorNow } = await import('../../js/games/freefall/engine.js');
  const { MAX_SPIN, SLICES } = await import('../../js/games/freefall/tuning.js');
  const { sliceStart, wrap, angDiff } = await import('../../js/games/freefall/tower-gen.js');
  const scriptInto = (run, maxFloor) => {
    for (let T = 0; !isOver(run) && T < 200000 && run.floor < maxFloor; T++) {
      const fl = floorNow(run);
      let best = null;
      for (let k = 0; k < SLICES; k++) { if (!((fl.gap >> k) & 1)) continue; const a = wrap(-Math.floor((sliceStart(k) + sliceStart(k + 1)) / 2) - fl.twist), d = angDiff(a, run.a); if (best === null || Math.abs(d) < Math.abs(best)) best = d; }
      if (best) turn(run, T, Math.max(-MAX_SPIN, Math.min(MAX_SPIN, best)));
      stepTo(run, T);
    }
  };
  const { FREEFALL_COUNTS } = await import('../../api/_lib/freefall.js');
  assert.equal(FREEFALL_COUNTS, true, 'THE SWITCH is ON since THE GO-LIVE');
  await ref('testReportAll').set(null); await ref('testFreefallCounts').set(false);   // (THE KILL SWITCH forced OFF — the two-way emulator flip keeps the OFF path tested)
  const uid = 'u-ff', other = 'u-ffx';
  await ensure(uid, 'FALLER'); await ensure(other, 'OTHER');
  const pid = await val(`uids/${uid}`), opid = await val(`uids/${other}`);
  const code = nextCode(), MS = 1000 / 60;
  let mN = 0;
  /** an honest run by a bot on the seed its GO picked, to `maxFloor` → its proof node: the FINAL events sent every 15 ticks, each stamped
   *  `lag` ms after its tick; `holdAt` = a tick the run is held at for `away` ms (its way back stamped by the server's clock) */
  const runOf = (matchId, bot, maxFloor = 400, { lag = 150, forge = false, holdAt = 0, away = 0, stamp = true } = {}) => {
    const go = clock - 600_000, seed = seedOf(code, matchId, go);
    const plan = createRun({ seed, mode: 'solo' });
    if (bot === 'script') scriptInto(plan, maxFloor); else playBot(plan, makeBot(bot, matchId), { maxFloor });
    if (!isOver(plan)) stepTo(plan, 200000);
    const log = logOf(plan), run = createRun({ seed, mode: 'solo' }), c = {}, h = {};
    if (holdAt === 'mid') holdAt = Math.max(30, Math.floor(log[log.length - 1].t * 0.4));   // (a hold in the middle of THIS run's MOVES — a hold never moves a tick: EXACT RESUME; the bot stops moving at `maxFloor`)
    // (BUG HUNT, Dec 22 — a flake by seed: the loop below never plays the tick right after a hold, so a move planned on that very tick stopped the
    //  script for good — no move after the hold, nothing to cut. The hold waits for a tick with no move on the next one)
    if (holdAt) { const busy = new Set(log.map(e => e.t)); while (busy.has(holdAt + 1)) holdAt++; }
    let heldAt = 0;
    let sent = 0, i = 0, k = 0, shift = 0;
    const flush = T => { const n = finalCount(run); if (n > sent) { c[k++] = { s: packRange(run, sent, n), at: Math.round(go + START_LEAD_MS + T * MS + shift + lag) }; sent = n; } };
    for (let T = 0; T < 200000 && !isOver(run); T++) {
      while (i < log.length && log[i].t === T) { const e = log[i++]; turn(run, T, ((e.a - run.a + 6144) % 4096) - 2048); }
      stepTo(run, T);
      if (holdAt && T === holdAt && !isOver(run) && hold(run, T + 1)) {
        heldAt = T + 1;
        flush(T + 1);
        if (stamp) h[0] = Math.round(go + START_LEAD_MS + (T + 1) * MS + shift + away);
        shift += away + RESUME_LEAD_MS; T += 1;
      }
      if (T % 15 === 0) flush(T);
    }
    flush(run.end);
    const live = resultOf(run);
    const node = forge ? { go, c: { 0: { s: packRun(run).slice(0, 380).replace(/(?:\.[0-9a-z]*)?(?:[+\-!][0-9a-z]*)?$/, ''), at: go + 900 } } } : { go, c, ...(Object.keys(h).length ? { h } : {}), e: { f: live.floor, t: live.tick, w: live.cause } };
    return { node, live, go, heldAt, after: log.filter(e => e.t > heldAt).length };
  };
  /** the solo room as the phone leaves it at a run's end: the game (final — its results the HOST's own claim), the night record, the proof */
  const seedRun = async (who, wpid, R, { claim = 9999, moved = false, id = null } = {}) => {
    const matchId = id || `s${(mN++).toString(36)}ff${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12);
    const r = R(matchId);
    const game = { id: 'freefall', matchId, phase: 'final', mode: 'solo', seed: 'host', settings: {}, participants: { [who]: true }, playAt: r.go - 50, phaseStartAt: clock, results: { [who]: { f: claim, t: 5, w: 'made', ft: 'reachedHarbor terminal reachedBottom' } } };
    await ref(`rooms/${code}`).update({
      meta: { hostId: who, status: 'playing', createdAt: clock - 900_000, activeAt: clock, locked: true, settings: { solo: { on: true, g: 'freefall' } } },
      players: { [who]: { name: 'FALLER', color: 'cyan', avatar: 'bolt', joinedAt: 1, pid: wpid } },
      game: moved ? { ...game, matchId: 'snextrun1', phase: 'play', results: null } : game,
      [`night/${matchId}`]: { g: 'freefall', at: clock, p: { [who]: 0 }, n: { [who]: 'FALLER' } },
      [`ff/${matchId}/${who}`]: r.node,
    });
    return { code, matchId, live: r.live, heldAt: r.heldAt || 0, after: r.after || 0 };
  };
  const snap = async () => { const all = (await val('/')) || {}; delete all.rooms; return JSON.stringify(all); };
  const best = async () => { const st = await stats(uid); return st && st.b && st.b['freefall-solo'] ? st.b['freefall-solo'].a : null; };

  // ---- PLAYABLE: a STRANGER's run (no owner, no flag) is judged like anyone's — THE KILL SWITCH OFF: WOULD COUNT
  const before = await snap();
  const A = await seedRun(other, opid, m => runOf(m, 'good', 40));
  assert.equal((await report(other, A)).status, 'would_count', 'a stranger\'s report of a PLAYABLE game: judged (it was 409 not_reportable while hidden)');

  // ---- THE KILL SWITCH OFF: a run is judged → WOULD COUNT — and NOTHING is written
  tick(9000);
  const B = await seedRun(uid, pid, m => runOf(m, 'great', 135));
  assert.ok(B.live.floor >= 60, `the fixture run: floor ${B.live.floor}`);
  const rb = await report(uid, B);
  assert.equal(rb.status, 'would_count', 'the switch is OFF: the run is JUDGED, never counted');
  const w = rb.outcome.would;
  assert.equal(rb.outcome.none, true);
  assert.deepEqual([w.floor, w.cause], [B.live.floor, B.live.cause], `WOULD COUNT = the SERVER's replay (floor ${w.floor}) — never the room's claim of 9,999`);
  assert.equal(w.xp, SOLO_XP, '… the XP the solo lane would pay'); assert.equal(w.streak, 1, '… the streak day it would keep');
  assert.equal(w.best, true, '… a best'); assert.equal(w.table, B.live.floor, '… the board\'s entry: the floors');
  assert.deepEqual(w.cards, [B.live.feats.reachedHarbor ? 'harbor' : null, B.live.feats.terminal ? 'terminal' : null, B.live.feats.reachedBottom ? 'bottom' : null].filter(Boolean), `… the cards by their FEAT, from the replay alone (${w.cards.join(' ') || 'none'}) — never the room's claimed three`);
  assert.ok(!JSON.stringify(rb).includes('SPLASHDOWN') && !JSON.stringify(rb).includes('card-splashdown') && rb.show == null, 'no item name in the answer');
  assert.equal(await snap(), before, 'NOTHING written: pstats, the profile, the board freefall-solo, the private profile, the owners\' counts — all untouched');
  assert.equal(await val(`results/${code}_${B.matchId}`), null, '… no results/ record either (nothing claimed, nothing sealed)');
  assert.equal((await report(uid, B)).status, 'would_count', 'asked again: judged again, the same — still nothing written');
  // … the room moved on (PLAY AGAIN): the proof node + the night record are enough — the same answer
  tick(9000);
  const C = await seedRun(uid, pid, m => runOf(m, 'sloppy', 30), { moved: true });
  const rc = await report(uid, C);
  assert.deepEqual([rc.status, rc.outcome.would.floor], ['would_count', C.live.floor], 'the room moved on: judged from the proof node');
  // … a HELD run (the page hidden for 3 minutes, its way back stamped): judged whole — the time away is no lateness
  tick(9000);
  const H = await seedRun(uid, pid, m => runOf(m, 'good', 60, { holdAt: 'mid', away: 180_000 }));
  assert.ok(H.heldAt > 0 && H.live.holds === 1, `the fixture run was held (tick ${H.heldAt})`);
  const rh = await report(uid, H);
  assert.deepEqual([rh.status, rh.outcome.would.floor, rh.outcome.would.cut], ['would_count', H.live.floor, undefined], `a held run: judged whole (floor ${H.live.floor})`);
  // … the same hold with NO stamp for its way back: CUT at the hold — counted up to it, said so
  tick(9000);
  const H2 = await seedRun(uid, pid, m => runOf(m, 'good', 60, { holdAt: 'mid', away: 4000, stamp: false }));
  assert.ok(H2.heldAt > 0 && H2.after > 5, `the fixture run went on past its hold (held at ${H2.heldAt}, ${H2.after} moves after it)`);
  const rh2 = await report(uid, H2);
  assert.equal(rh2.outcome.would.cut, 1, 'a hold with no way back: the run is cut there'); assert.ok(rh2.outcome.would.floor <= H2.live.floor);
  // … THE FRESH-EYES REVIEW's HIGH: the stamp LANDED LATE (the phone had gone on without it) — CUT at the hold too, never refused whole
  tick(9000);
  const H3 = await seedRun(uid, pid, m => { const r = runOf(m, 'good', 60, { holdAt: 'mid', away: 4000, stamp: false }); r.node.h = { 0: Math.round(r.go + START_LEAD_MS + r.heldAt * MS + 4000 + 30_000) }; return r; });
  assert.ok(H3.heldAt > 0 && H3.after > 5);
  const rh3 = await report(uid, H3);
  assert.deepEqual([rh3.status, rh3.outcome.would.cut, rh3.outcome.would.skip], ['would_count', 1, undefined], 'a stamp that landed 30 s late: cut at the hold, counted to it');
  // F4B — THE PAUSE GAP (the owner: a pause is granted only after the moves before it are sent + stamped): the hold's OWN chunk arrived 6 s
  // after the hold — no pause was granted: the run is CUT before that chunk (F4A counted it whole, the clock standing at the hold)
  tick(9000);
  const H4 = await seedRun(uid, pid, m => { const r = runOf(m, 'good', 60, { holdAt: 'mid', away: 180_000 }); const k = Object.keys(r.node.c).map(Number).find(i => r.node.c[i].s.includes('!')); r.node.c[k].at += 6000; return r; });
  const rh4 = await report(uid, H4);
  assert.deepEqual([rh4.status, rh4.outcome.would.cut, rh4.outcome.would.skip], ['would_count', 1, undefined], 'a pause whose chunk came late: cut before it, counted to there');
  assert.ok(rh4.outcome.would.floor <= H4.live.floor);
  assert.equal(rh3.outcome.would.floor, rh2.outcome.would.floor > 0 ? rh3.outcome.would.floor : rh3.outcome.would.floor); assert.ok(rh3.outcome.would.floor > 0, `… the floors before the pause count (${rh3.outcome.would.floor})`);
  assert.equal(rh3.outcome.would.perfects, undefined, 'FREEFALL\'s answer carries no HIGH RISE field');
  // … a FORGED node (a chunk of the log made in advance — sent the moment the run began): refused by the judge — WOULD NOT COUNT
  tick(9000);
  const F = await seedRun(uid, pid, m => runOf(m, 'great', 200, { forge: true }));
  const rf = await report(uid, F);
  assert.equal(rf.status, 'would_count'); assert.equal(rf.outcome.would.floor, 0); assert.match(rf.outcome.would.skip, /refused \(ahead of the clock\)/, 'a log made in advance: refused, floor 0');
  // … an EMPTY run (GO, never a move — the darkness took it at floor 0): not a play
  tick(9000);
  const E = await seedRun(uid, pid, m => { const r = runOf(m, 'good', 0); return { ...r, node: { go: r.go, e: { f: 0, t: 0, w: 'dark' } } }; });
  assert.equal((await report(uid, E)).outcome.would.skip, 'empty');
  // … no proof node at all: never a play
  tick(9000);
  const N = await seedRun(uid, pid, m => ({ ...runOf(m, 'good', 30), node: null }));
  await rejects(report(uid, N), 403, 'not_in_match');
  assert.equal(await snap(), before, 'after every OFF report: still nothing written');
  assert.equal(await best(), null);

  // ---- THE SWITCH ON (the code's own value since THE GO-LIVE — the flip cleared): JAYWALK's normal counted path
  await ref('testFreefallCounts').set(null);
  tick(9000);
  const D = await seedRun(uid, pid, m => runOf(m, 'great', 135));
  const rd = await report(uid, D);
  assert.equal(rd.status, 'counted', 'ON: counted');
  assert.equal(rd.outcome.win, false); assert.equal(rd.outcome.xp.gain, SOLO_XP, 'THE SOLO LANE\'s XP'); assert.equal(rd.outcome.streak, 1, 'the streak day');
  assert.deepEqual(rd.outcome.pbs.map(p => [p.b, p.v, p.first]), [['freefall-solo', D.live.floor, true]], `the best = the SERVER's replay (floor ${D.live.floor})`);
  assert.equal(await best(), D.live.floor);
  const st = await stats(uid);
  assert.ok(st.av && st.av['freefall-solo'], 'THE AVERAGE\'s day row (pstats.av/freefall-solo)');
  // THE FRIENDS FIX (Nov 29): every path that writes a FREEFALL best leaves THE BOARD's row and YOUR TABLE's number the same (pstats b/freefall-solo/a) — the solo run …
  const same = async (p, want, what) => { const [a, row] = await Promise.all([val(`pstats/${p}/b/freefall-solo/a`), val(`lb/freefall-solo/all/${p}`)]); assert.ok(typeof a === 'number' && a === row && (want == null || a === want), `${what}: the board's row (${row}) = the stored best (${a})`); };
  await same(pid, D.live.floor, 'a solo run');
  assert.equal(rd.outcome.av['freefall-solo'], null, '… one run: no average yet (a dash under 5)');
  if (D.live.floor >= 120) {
    assert.equal(st.pa.gf['freefall-harbor'], 1, 'the feat flag `harbor` from the server\'s replay');
    assert.ok(st.it['card-splashdown'] && (rd.outcome.ach || []).some(a => (a && a.id ? a.id : a) === 'splashdown'), 'SPLASHDOWN awarded (the card + its achievement)');
  }
  assert.ok(!st.pa || !st.pa.gf || !st.pa.gf['freefall-bottom'] || D.live.floor >= 200, 'ROCK BOTTOM never from the room\'s claim');
  assert.equal((await val(`results/${code}_${D.matchId}`)).st, 'done');

  // ==== THE GO-LIVE — GROUP 3: the cases not yet seen with counting ON (the code's own switch) ====
  const { ffTooPerfect } = await import('../../js/core/match-report.js');
  const { boardQuery } = await import('../../api/board.js');
  const { countedPlays } = await import('../../js/core/progress.js');
  // ---- THE AVERAGE from the 5th run (D was the 1st): runs 2–4 answer a dash (null), the 5th a number
  const avs = [];
  for (let i = 0; i < 4; i++) { tick(9000); const R = await seedRun(uid, pid, m => runOf(m, 'sloppy', 25)); const r = await report(uid, R); assert.equal(r.status, 'counted'); avs.push(r.outcome.av ? r.outcome.av['freefall-solo'] : 'none'); }
  assert.deepEqual(avs.slice(0, 3), [null, null, null], 'runs 2–4: AVG — (a dash under 5 runs)');
  assert.ok(typeof avs[3] === 'number' && avs[3] > 0, `the 5th counted run: THE AVERAGE shows (${avs[3]})`);
  const st5 = await stats(uid);
  assert.ok(countedPlays(st5) >= 5, `countedPlays: every verified FREEFALL solo run is a counted play (${countedPlays(st5)})`);
  // ---- THE BOARD's FREEFALL tab on PUBLIC /board: listed from the 3rd counted play — the player's own best (DEEPEST RUN), by their username
  const pub = await boardQuery({ b: 'freefall-solo', p: 'all' }, clock);
  const mine = (pub.rows || []).find(r => r.id && st5.b['freefall-solo'] && r.v === st5.b['freefall-solo'].a && /FALLER/.test(r.n || ''));
  assert.ok(mine, `PUBLIC /board, freefall-solo: FALLER's row (${(pub.rows || []).map(r => `${r.n} ${r.v}`).join(' · ')})`);
  assert.ok(!JSON.stringify(pub).includes(pid), '… never a pid on the public board');
  // ---- TERMINAL VELOCITY + ROCK BOTTOM actually awarded: a 'great' run to 200 whose replay earns both (a seed tried until it does) — never too perfect
  const G = 'u-ffg';
  await ensure(G, 'GREAT'); const gpid = await val(`uids/${G}`);
  tick(9000);
  let pick = null;
  for (let i = 0; i < 400 && !pick; i++) { const id = `gl${i.toString(36)}ffd`,   /* (THE LOCKDOWN PASS — NO RED IS EVER CARRIED: the seeds were the REAL clock's — some days none of 80 qualified; now a fixed list, the same pick every run) */ L = runOf(id, 'great', 400).live; if (L.floor >= 200 && L.feats.terminal && L.feats.reachedBottom && !ffTooPerfect({ f: L.floor, b: L.bounces, br: L.bestRun })) pick = id; }
  assert.ok(pick, 'the fixture: a great run to 200 with 15 floors in a row without a bounce');
  const GR = await seedRun(G, gpid, m => runOf(m, 'great', 400), { id: pick });
  const rg = await report(G, GR);
  const sg = await stats(G), achG = (rg.outcome.ach || []).map(a => (a && a.id ? a.id : a));
  assert.equal(rg.status, 'counted');
  assert.ok(sg.it['card-rockbottom'] && sg.it['card-terminalvelocity'] && sg.it['card-splashdown'], `the three cards (items: ${Object.keys(sg.it).filter(k => /rock|terminal|splash/.test(k)).join(' ')})`);
  assert.ok(['rock-bottom', 'terminal-velocity', 'splashdown'].every(a => achG.includes(a)), `… and their achievements (${achG.join(' ')})`);
  assert.deepEqual([sg.pa.gf['freefall-bottom'], sg.pa.gf['freefall-terminal'], sg.pa.gf['freefall-harbor']], [1, 1, 1], 'the feat flags from the server\'s replay');

  // ==== THE GO-LIVE — GROUP 2: THE HELD LIST end to end (a run too perfect for a human → ffheld → /admin RELEASE once · REJECT nothing) ====
  process.env.BOARD_MIN_MATCHES = '3';   // (the real listing floor for this block — restored below)
  const S = 'u-ffs';
  await ensure(S, 'SCRIPT'); const spid = await val(`uids/${S}`);
  // (the fresh-eyes review: three honest counted runs first — the RELEASE below must reach the PUBLIC board, not stop under the listing floor)
  for (let i = 0; i < 2; i++) { tick(9000); assert.equal((await report(S, await seedRun(S, spid, m => runOf(m, 'sloppy', 20)))).status, 'counted'); }
  tick(9000);
  const HR = await seedRun(S, spid, m => runOf(m, 'script', 160));
  assert.ok(ffTooPerfect({ f: HR.live.floor, b: HR.live.bounces, br: HR.live.bestRun }), `the fixture: the script's run is too perfect (${HR.live.floor} floors · ${HR.live.bounces} bounces · best run ${HR.live.bestRun})`);
  const pre = await stats(S);
  const rh0 = await report(S, HR);
  const ss0 = await stats(S);
  assert.equal(rh0.status, 'counted', 'a held run is COUNTED for its XP');
  assert.ok(rh0.outcome.xp.gain > 0 && (rh0.rejected || []).includes('freefall-solo'), '… XP paid, the board named in `rejected`');
  assert.ok(JSON.stringify(ss0.b) === JSON.stringify(pre.b) && JSON.stringify(ss0.av) === JSON.stringify(pre.av) && !(ss0.it && ss0.it['card-splashdown']), `… NO board row (the best stays the honest ${pre.b['freefall-solo'].a}), NO average, NO card`);
  assert.equal(countedPlays(ss0), 2, '… and no counted play toward THE BOARD\'s listing (the two honest runs only)');
  const hid = `${code}_${HR.matchId}_${spid}`;
  const hn = await val(`ffheld/${hid}`);
  assert.ok(hn && hn.pid === spid && hn.n === 'SCRIPT' && hn.f === HR.live.floor && hn.so === 1 && /THE LINE/.test(hn.why) && /harbor/.test(hn.ff), `the HELD row (ffheld/${hid}): ${JSON.stringify(hn)}`);
  assert.equal((await report(S, HR)).status, 'done', 'asked again: done — the held row once');
  assert.equal(Object.keys((await val('ffheld')) || {}).filter(k => k.endsWith(spid)).length, 1);
  // /admin: owner-only; the list; RELEASE (the board + the average + the cards, once); REJECT (nothing moves)
  await ensure('u-ffboss', 'BOSS'); const bossPid = await val('uids/u-ffboss');
  await rejects(adminAction('u-ffboss', { action: 'heldList' }), 403, 'not_admin'); await rejects(adminAction('u-ffboss', { action: 'tableCheck', b: 'freefall-solo' }), 403, 'not_admin');
  const keepAdmins = process.env.ADMIN_PIDS;
  process.env.ADMIN_PIDS = `${bossPid}`;
  try {
    const L0 = (await adminAction('u-ffboss', { action: 'heldList' })).held;
    assert.ok(L0.some(x => x.id === hid && x.why === hn.why), '/admin HELD: the row, why it was held');
    const lbBefore = await val(`lb/freefall-solo/all/${spid}`);
    const audN = async () => Object.values((await val('audit')) || {}).filter(a => a.act === 'heldRelease' && a.b === hid).length, aud0 = await audN();
    const rr = await adminAction('u-ffboss', { action: 'heldRelease', id: hid });
    const ss1 = await stats(S);
    assert.ok(!rr.held.some(x => x.id === hid), 'RELEASE: off the list');
    assert.equal(ss1.b['freefall-solo'].a, HR.live.floor, '… the board: its best = the run');
    assert.ok(ss1.av && ss1.av['freefall-solo'], '… THE AVERAGE\'s day row');
    assert.ok(ss1.it['card-splashdown'] && ss1.pa.gf['freefall-harbor'] === 1, '… the card its replay earned (SPLASHDOWN)');
    assert.equal(ss1.xp, ss0.xp, '… never XP again'); assert.deepEqual(ss1.st, ss0.st, '… never the streak');
    assert.ok(ss1.rl && ss1.rl[hid], '… marked released (exactly once)');
    assert.equal(lbBefore, null, 'before: not listed (2 counted plays)');
    assert.equal(countedPlays(ss1), 3, '… the released solo run is the 3rd counted play');
    assert.ok((await val(`lb/freefall-solo/all/${spid}`)) != null, '… which LISTS them: the row is on the board');
    await same(spid, HR.live.floor, '… THE RELEASE (+ the listing at the 3rd counted play)');
    assert.equal(await val(`profiles/${spid}/m`), 3, '… the profile\'s counted plays with it');
    const pubS = await boardQuery({ b: 'freefall-solo', p: 'all' }, clock);
    assert.ok((pubS.rows || []).some(r => /SCRIPT/.test(r.n || '') && r.v === HR.live.floor), `… and on PUBLIC /board: SCRIPT ${HR.live.floor}`);
    await rejects(adminAction('u-ffboss', { action: 'heldRelease', id: hid }), 409, 'gone');   // (a second tap: nothing)
    assert.deepEqual(await stats(S), ss1, 'RELEASE twice = once');
    // a crash AFTER the stats were written but BEFORE the row left the list: the row comes back — RELEASE again = nothing new (pstats.rl)
    await ref(`ffheld/${hid}`).set(hn);
    const again = await adminAction('u-ffboss', { action: 'heldRelease', id: hid });
    assert.equal(again.skip, 'released', 'the crash re-release: skipped by its mark');
    assert.deepEqual(await stats(S), ss1, '… the stats untouched'); assert.ok(!(await val(`ffheld/${hid}`)), '… and the row is off the list');
    // REJECT refuses a row whose RELEASE is in flight (two admin tabs)
    await ref('ffheld/BUSY_x_p1').set({ ...hn, st: 'busy', bt: Date.now() });
    await rejects(adminAction('u-ffboss', { action: 'heldReject', id: 'BUSY_x_p1' }), 409, 'gone');
    await ref('ffheld/BUSY_x_p1').remove();
    assert.equal(await audN() - aud0, 2, 'audited: the RELEASE + the crash re-release (the 409 tap writes nothing)');
    // REJECT: a second held run — off the list, NOTHING else moves
    tick(9000);
    const HR2 = await seedRun(S, spid, m => runOf(m, 'script', 170));
    await report(S, HR2);
    const hid2 = `${code}_${HR2.matchId}_${spid}`;
    assert.ok(await val(`ffheld/${hid2}`), 'the second held run is listed');
    const before2 = JSON.stringify([await stats(S), await val('lb/freefall-solo'), await val(`profiles/${spid}`)]);
    const rj = await adminAction('u-ffboss', { action: 'heldReject', id: hid2 });
    assert.ok(!rj.held.some(x => x.id === hid2) && !(await val(`ffheld/${hid2}`)), 'REJECT: off the list');
    assert.equal(JSON.stringify([await stats(S), await val('lb/freefall-solo'), await val(`profiles/${spid}`)]), before2, '… the board, the stats, the profile untouched (its XP stays)');
    await rejects(adminAction('u-ffboss', { action: 'heldRelease', id: 'bad/id' }), 400, 'bad_id');
    // THE FRIENDS FIX — WHY ISN'T A FRIEND ON MY TABLE: one row per friend, the exact reason, by public name — never a pid, nothing written
    const FRN = {};
    for (const [u, n] of [['u-fw1', 'ROWONLY'], ['u-fw2', 'NOBEST'], ['u-fw3', 'HIDDENONE'], ['u-fw4', 'ASKEDME'], ['u-fw5', 'ONESIDE'], ['u-fw6', 'HELDONE'], ['u-fw7', 'SCRIPT'], ['u-fw8', 'WEEKSONLY']]) { await ensure(u, n); FRN[n] = await val(`uids/${u}`); }
    const wkk = (await import('../../js/core/week.js')).weekKey(clock), both = async p => ref('/').update({ [`pfr/${bossPid}/f/${p}`]: clock, [`pfr/${p}/f/${bossPid}`]: clock });
    for (const p of [spid, pid, FRN.ROWONLY, FRN.NOBEST, FRN.HIDDENONE, FRN.HELDONE, FRN.SCRIPT, FRN.WEEKSONLY]) await both(p);
    await ref('/').update({ [`lb/freefall-solo/all/${FRN.ROWONLY}`]: 146, [`lb/freefall-solo/${wkk}/${FRN.ROWONLY}`]: 146, [`pstats/${FRN.HIDDENONE}/b/freefall-solo`]: { a: 90 }, [`profiles/${FRN.HIDDENONE}/h`]: true, [`pfr/${bossPid}/in/${FRN.ASKEDME}`]: clock,
      [`pfr/${bossPid}/rp/${FRN.ONESIDE}`]: clock, [`pfr/${FRN.ONESIDE}/f/${bossPid}`]: clock, 'ffheld/HELDX_m1_p1': { pid: FRN.HELDONE, n: 'HELDONE', f: 200, at: clock, why: 'x' }, [`pstats/${FRN.WEEKSONLY}/b/freefall-solo`]: { w: 50, wk: wkk }, [`lb/freefall-solo/${wkk}/${FRN.WEEKSONLY}`]: 50 });
    clearBoardCache();
    const dbAll = async () => JSON.stringify([await val('pstats'), await val('lb'), await val('profiles'), await val('pfr'), await val('ffheld')]), d0 = await dbAll();
    const { check } = await adminAction('u-ffboss', { action: 'tableCheck', b: 'freefall-solo' }, clock);
    const by = n => check.rows.filter(r => r.n.toUpperCase() === n), one = n => by(n)[0];
    assert.equal(await dbAll(), d0, 'the check writes nothing');
    assert.ok(one('FALLER').on && one('FALLER').place > 0 && by('SCRIPT').some(r => r.on), `on the table: ${check.rows.filter(r => r.on).map(r => `${r.place} ${r.n} ${r.v}`).join(' · ')}`);
    assert.deepEqual(['ROWONLY', 'WEEKSONLY', 'NOBEST', 'HIDDENONE', 'ASKEDME', 'ONESIDE', 'HELDONE'].map(n => one(n).why), ['missing', 'missing', 'none', 'hidden', 'asked', 'one-side', 'held']);
    assert.ok(by('SCRIPT').some(r => r.why === 'twin'), 'a friend whose name the board shows under ANOTHER account: said so');
    for (const p of [bossPid, spid, pid, ...Object.values(FRN)]) assert.ok(!JSON.stringify(check).includes(p), 'never a pid in the answer');
    await rejects(adminAction('u-ffboss', { action: 'tableCheck', b: 'xp' }), 400, 'bad_board');
    const tbB = (await profileAction('u-ffboss', { action: 'table', b: 'freefall-solo' }, '', clock)).rows;
    assert.deepEqual(check.rows.filter(r => r.on).map(r => r.id), tbB.filter(r => !r.me).map(r => r.id), 'its ON rows = YOUR TABLE itself');
    await ref('/').update({ 'ffheld/HELDX_m1_p1': null, ...Object.fromEntries(Object.values(FRN).flatMap(p => [[`lb/freefall-solo/all/${p}`, null], [`lb/freefall-solo/${wkk}/${p}`, null]])) });
  } finally {
    if (keepAdmins == null) delete process.env.ADMIN_PIDS; else process.env.ADMIN_PIDS = keepAdmins;
    process.env.BOARD_MIN_MATCHES = '1';
    // (this block's own audit rows out again — the admin test below reads the WHOLE log as its boss's)
    const au = (await val('audit')) || {};
    await Promise.all(Object.entries(au).filter(([, a]) => a && a.by === bossPid).map(([k]) => ref(`audit/${k}`).remove()));
  }
});

// JAYWALK H4 — THE MATCH: counted ONLY from the server's replay of EVERY player's proof node (the course + tick 0 from THE FIRST GO) —
// never the room's game.seed / playAt / results; a guest in THE OWNER's room is counted (and may be the one who reports); a
// silent-but-present player is credited; a report landing after a REMATCH still credits everyone (the proof nodes + the night record);
// a match the owner did not play, an UNPROVEN match, a match with no proof: never counted
// HIGH RISE S4B — THE MATCH: every named player's run is REPLAYED from their own `hr` node on THE FIRST GO's seed + clock (nothing the host
// wrote is read); a game BEING BUILT — a match THE OWNER played in is judged for everyone in it; COUNTING OFF (the switch — the default):
// WOULD COUNT for each reporter, NOTHING written; COUNTING ON (the emulators' test flip): JAYWALK's normal counted path for all of them.
test('FREEFALL F4B → THE GO-LIVE — THE MATCH (a plain room): every run from the SERVER\'s replay on THE FIRST GO\'s seed + clock; THE KILL SWITCH OFF = WOULD COUNT for everyone, nothing written; a room of strangers is judged; the host DROPS the leader = the tree says who played; a LIVE run holds the report; a HOLD in a match counts no floor; THE SWITCH ON = counted for all', async (t) => {
  t.after(async () => { await ref('testFreefallCounts').set(null); });
  const { gameStandings } = await import('../../js/games/freefall/logic.js');
  const { matchStart } = await import('../../js/games/freefall/match.js');
  const { botRun } = await import('../../js/games/freefall/matchsim.js');
  const { RULES_DEFAULT } = await import('../../js/games/freefall/tuning.js');
  const { freefallMatch, FREEFALL_COUNTS } = await import('../../api/_lib/freefall.js');
  assert.equal(FREEFALL_COUNTS, true, 'THE SWITCH is ON since THE GO-LIVE');
  await ref('testReportAll').set(null); await ref('testFreefallCounts').set(false);   // (THE KILL SWITCH forced OFF first)
  const U = ['u-ff', 'u-ffm2', 'u-ffm3'], NAME = ['FALLER', 'GUESTA', 'GUESTB'];
  for (let i = 0; i < 3; i++) await ensure(U[i], NAME[i]);
  const P = await Promise.all(U.map(u => val(`uids/${u}`)));
  const code = nextCode(), MS = 1000 / 60;
  let mN = 0;
  /** a finished match as the room holds it: each player's proof node (a bot's run on THE FIRST GO's seed — the packed log's FINAL events in
   *  chunks, stamped on the match's own clock), the night record, the game (final) with FORGED host values the server must never read.
   *  `named` = the players the HOST names (the game + the night record) · `liveUid` = that player's run is still going (no end, its
   *  chunks up to "now") · `age` = how long ago THE FIRST GO was. THE ORDER IS THE BOTS': each bot stops at its own floor (CAPS — it
   *  stands there to the cap) and a seed on which a better bot did not end strictly deeper is not used (the next match id is tried) —
   *  the first whole run of this case drew 90 · 90 · 59: two bots on the one shared ceiling, a tie for first */
  const CAPS = { great: 90, good: 45, sloppy: 14 }, RANK = ['great', 'good', 'sloppy'];
  const seedMatch = async ({ moved = false, players = U, bots = ['great', 'good', 'sloppy'], maxFloor = null, named = players, mutate = null, liveUid = null, age = 400_000 } = {}) => {
    const g0 = clock - age, nodes = {}, live = {};
    let matchId, S, sim;
    for (let tries = 0; ; tries++) {
      matchId = `m${(mN++).toString(36)}fm${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12);
      S = matchStart(code, matchId, { a: { go: g0 } });
      sim = { runs: players.map((_, k) => botRun(S.seed, k, { bot: bots[k], maxFloor: maxFloor != null ? maxFloor : CAPS[bots[k]] })) };
      const byRank = players.map((_, k) => k).sort((a, b) => RANK.indexOf(bots[a]) - RANK.indexOf(bots[b])).map(k => sim.runs[k].result.floor);
      if (maxFloor != null || byRank.every((f, i) => f >= 1 && (i === 0 || f < byRank[i - 1]))) break;
      assert.ok(tries < 40, `the fixture: no seed in 40 gave the bots' order (${byRank.join(' · ')})`);
    }
    players.forEach((u, i) => {
      const B = sim.runs[i], c = {};
      B.chunks.forEach((x, k) => { c[k] = { s: x.s, at: Math.round(S.playAt + x.at * MS) }; });
      // (FREEFALL CLOUD FIX, Dec 2: the node a phone writes since ENDLESS names its set (view.js — `rs` right behind the GO); a node naming
      //  none = an OLD phone's classic run, refused in a deep match ('rules' — freefall-fixc N7) — the fixture's nodes named none: all refused)
      nodes[u] = { go: g0 + i * 37, rs: RULES_DEFAULT, c, e: B.end.e };
      live[u] = B.result;
    });
    if (liveUid) { const n = nodes[liveUid]; for (const k of Object.keys(n.c)) if (n.c[k].at > clock - 500) delete n.c[k]; delete n.e; }
    if (mutate) mutate(nodes, S);
    const participants = Object.fromEntries(named.map(u => [u, true]));
    const game = { id: 'freefall', matchId, phase: 'final', mode: 'match', seed: 'forged', playAt: 12345, g0: 1, participants, settings: {}, phaseStartAt: clock,
      results: Object.fromEntries(named.map((u, i) => [u, { f: i === 0 ? 1 : 999, t: 5, w: 'made', e: 9 }])) };
    await ref(`rooms/${code}`).update({
      meta: { hostId: players[0], status: 'playing', createdAt: clock - 600_000, activeAt: clock },
      players: Object.fromEntries(players.map((u, i) => [u, { name: NAME[U.indexOf(u)] || 'X', color: 'cyan', avatar: 'bolt', joinedAt: i + 1, pid: P[U.indexOf(u)] || null }])),
      presence: Object.fromEntries(players.map(u => [u, { online: true, lastSeen: clock, v: 2, c: { a: true } }])),
      game: moved ? { ...game, matchId: 'mnextmatch', phase: 'play', results: null } : game,
      [`night/${matchId}`]: { g: 'freefall', at: clock, p: Object.fromEntries(named.map((u, i) => [u, i === 1 ? 3 : 1])), n: Object.fromEntries(named.map(u => [u, 'N'])) },
      [`ff/${matchId}`]: nodes,
    });
    return { code, matchId, live, nodes, seed: S.seed, playAt: S.playAt };
  };
  const snap = async () => { const all = (await val('/')) || {}; delete all.rooms; return JSON.stringify(all); };

  // ---- THE KILL SWITCH OFF: a GUEST reports → JUDGED from the server's own replay — WOULD COUNT, nothing written
  const before = await snap();
  const A = await seedMatch();
  assert.ok(A.live[U[0]].floor > A.live[U[1]].floor && A.live[U[1]].floor > A.live[U[2]].floor && A.live[U[2]].floor >= 1, `the fixture: three runs (${U.map(u => A.live[u].floor).join(' · ')} floors)`);
  const ra = await report(U[1], A);
  assert.equal(ra.status, 'would_count', 'the switch is OFF: the match is JUDGED, never counted');
  assert.deepEqual([ra.outcome.would.floor, ra.outcome.would.cause], [A.live[U[1]].floor, A.live[U[1]].cause], `WOULD COUNT = the SERVER's replay of the reporter's own node (floor ${ra.outcome.would.floor}) — never the host's forged 999`);
  assert.ok(ra.outcome.would.xp > 0 && ra.outcome.none === true, 'what the counted path would pay');
  const ro = await report(U[0], A);
  assert.deepEqual([ro.status, ro.outcome.would.floor], ['would_count', A.live[U[0]].floor], 'the host\'s own report: his run — never his forged 1');
  assert.equal(await snap(), before, 'NOTHING written: every profile, pstats, board, results/ record — untouched');
  assert.equal(await val(`results/${code}_${A.matchId}`), null);
  // (the server's own match: the seed + tick 0 from THE FIRST GO, the rows = each node's replay; the deepest first)
  const SV = freefallMatch({ code, matchId: A.matchId, uids: U, nodes: A.nodes });
  assert.equal(SV.game.seed, A.seed); assert.equal(SV.game.playAt, A.playAt);
  for (const u of U) assert.deepEqual([SV.game.results[u].f, SV.game.results[u].t, SV.game.results[u].w, SV.game.results[u].bad], [A.live[u].floor, A.live[u].tick, A.live[u].cause, undefined], 'the replay = the run');
  assert.deepEqual(gameStandings(SV.game).map(r => r.uid), U, 'the placings are the replay\'s: the deepest first');
  // ---- a report landing AFTER THE REMATCH: the room moved on — the proof nodes + the night record are enough
  tick(60_000);
  const B = await seedMatch({ moved: true });
  assert.deepEqual((r => [r.status, r.outcome.would.floor])(await report(U[2], B)), ['would_count', B.live[U[2]].floor], 'the room is already on the next match: judged from the proof nodes');
  // ---- PLAYABLE: a room of two strangers (no owner anywhere) — judged like any room (it was 409 not_reportable while hidden)
  tick(60_000);
  const C = await seedMatch({ players: [U[1], U[2]], bots: ['good', 'sloppy'] });
  assert.deepEqual((r => [r.status, r.outcome.would.floor])(await report(U[1], C)), ['would_count', C.live[U[1]].floor], 'a room of strangers: judged');
  // ---- THE HOST DROPS THE LEADER (a modified host names himself + the last one only): the TREE says who played — the dropped player's
  // own on-time node is read, they may report, and the host's row is still his own run (never a win he wrote)
  tick(60_000);
  const D = await seedMatch({ players: [U[1], U[0], U[2]], named: [U[1], U[2]], bots: ['sloppy', 'great', 'good'] });
  const rd = await report(U[0], D);
  assert.deepEqual([rd.status, rd.outcome.would.floor], ['would_count', D.live[U[0]].floor], 'the dropped leader reports: judged from their own node (a player the tree proves — named or not)');
  assert.equal((await report(U[1], D)).outcome.would.floor, D.live[U[1]].floor, 'the host: his own (shallower) run');
  // ---- A LIVE RUN (the host wrote `final` early while a rival still falls): no report is counted over it — 425, asked again
  tick(60_000);
  const E = await seedMatch({ age: 12_000, liveUid: U[1], maxFloor: 400 });
  assert.ok(Object.keys(E.nodes[U[1]].c).length >= 3 && !E.nodes[U[1]].e, 'the fixture: a run 10 s in, still going');
  await rejects(report(U[0], E), 425, 'still_live');
  // ---- A HOLD IN A MATCH (a modified phone): that node counts NO floor — a match never holds; the others are judged as ever
  tick(60_000);
  const F = await seedMatch({ mutate: (nodes, S) => { nodes[U[2]].c = { 0: { s: '+1.a+5', at: S.playAt + 400 }, 1: { s: '!4', at: S.playAt + 700 }, 2: { s: '.9+3', at: S.playAt + 5000 } }; nodes[U[2]].h = { 0: S.playAt + 3000 }; } });
  assert.equal(freefallMatch({ code, matchId: F.matchId, uids: U, nodes: F.nodes }).game.results[U[2]].bad, 'too many holds');
  const rf = await report(U[2], F).then(r => r, e => ({ status: e.code }));   // (a node that counts no floor did not PLAY: A SEAT IS NOT A PLAY → 403 not_in_match — or, with a floor before the hold, a would-count of nothing)
  assert.ok(rf.status !== 'counted' && !((rf.outcome && rf.outcome.would && rf.outcome.would.floor) > 0), `a hold in a match earns nothing (${rf.status})`);
  assert.equal((await report(U[1], F)).outcome.would.floor, F.live[U[1]].floor, '… the honest players of that match are judged as ever');
  assert.equal(await snap(), before, 'after every OFF report: still nothing written');

  // ---- THE SWITCH ON (the code's own since THE GO-LIVE): JAYWALK's normal counted path, for everyone in the match — and a counted MATCH run raises the same best
  await ref('testFreefallCounts').set(null);
  tick(60_000);
  const G2 = await seedMatch();
  const rg = await report(U[1], G2);
  assert.equal(rg.status, 'counted', 'ON: a guest reports — counted');
  const done = await val(`results/${code}_${G2.matchId}`);
  assert.deepEqual(Object.keys(done.o || {}).sort(), [...P].sort(), 'ALL THREE are credited');
  assert.equal(!!done.o[P[0]].win, true, 'the deepest run wins'); assert.equal(!!rg.outcome.win, false, '… never the host\'s forged 999 for the reporter');
  assert.ok(rg.outcome.xp.gain > 0 && rg.outcome.streak >= 1, 'XP + the streak day');
  assert.deepEqual((rg.outcome.pbs || []).filter(x => x.b === 'freefall-solo').map(x => x.v), [G2.live[U[1]].floor], 'a counted MATCH run raises YOUR BEST (the same board)');
  { const p1 = await val(`uids/${U[1]}`), [a, row] = await Promise.all([val(`pstats/${p1}/b/freefall-solo/a`), val(`lb/freefall-solo/all/${p1}`)]); assert.ok(a === G2.live[U[1]].floor && (row == null || row === a), `THE FRIENDS FIX — … and a MATCH's: the board's row (${row}) = the stored best (${a})`); }
  assert.equal((await report(U[0], G2, clock + 3000)).status, 'done', 'credited once (the host\'s own report finds it done)');
  await ref('testFreefallCounts').set(null);
  await ref('testReportAll').set(true);
  tick();
});

test('HIGH RISE S4B → THE GO-LIVE — THE MATCH: every run from the SERVER\'s replay on THE FIRST GO\'s seed; a plain room judged; THE KILL SWITCH OFF = WOULD COUNT, nothing written; the gates (unproven · no proof · a seat is not a play); ON = counted for all', async (t) => {
  t.after(() => ref('testHighriseCounts').set(null));
  const { seedOf, GO_LEAD_MS, gameStandings, floorOf } = await import('../../js/games/highrise/logic.js');
  const { createRun } = await import('../../js/games/highrise/engine.js');
  const { packFrom } = await import('../../js/games/highrise/proof.js');
  const { judgeRun } = await import('../../js/games/highrise/replay.js');
  const { gaussBot, playBot } = await import('../../js/games/highrise/bot.js');
  const { highriseMatch, HIGHRISE_COUNTS } = await import('../../api/_lib/highrise.js');
  const { RULES_DEFAULT } = await import('../../js/games/highrise/rules.js');
  assert.equal(HIGHRISE_COUNTS, true, 'THE SWITCH ships ON since THE GO-LIVE');
  await ref('testReportAll').set(null); await ref('testHighriseCounts').set(false);   // (THE KILL SWITCH forced OFF for the OFF half)
  const U = ['u-hm1', 'u-hm2', 'u-hm3'], NAME = ['HOSTA', 'GUESTA', 'GUESTB'];
  for (let i = 0; i < 3; i++) await ensure(U[i], NAME[i]);
  const P = await Promise.all(U.map(u => val(`uids/${u}`)));
  const code = nextCode();
  let mN = 0;
  /** a finished match as the room holds it: each player's proof node (a bot's taps on THE FIRST GO's seed — a chunk a tap, stamped a beat
   *  after it on the match's own clock; each stops at its own floor: THE FUSE then ends that tower), the night record, the game (final)
   *  with FORGED host values the server must never read */
  // (FUN PASS A: the bots play the row the match is judged on — RULES_DEFAULT when the nodes name none, or `rs` (a TWIST MODE match: every node names it))
  const seedMatch = async ({ moved = false, players = U, unproven = false, noProof = false, floors = [40, 24, 9], sig = [12, 20, 30], rs = null } = {}) => {
    const matchId = `m${(mN++).toString(36)}hm${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12);
    const g0 = clock - 400_000, seed = seedOf(code, matchId, g0), playAt = g0 + GO_LEAD_MS, nodes = {}, live = {}, rules = rs || RULES_DEFAULT;
    players.forEach((u, i) => {
      const taps = playBot(createRun({ seed, mode: 'match', rules }), gaussBot({ sigmaMs: sig[i], seed: matchId + u }), { maxFloor: floors[i] });
      const c = {};
      taps.forEach((t, k) => { c[k] = { s: packFrom(taps, k, k + 1), at: playAt + Math.round(t * 1000 / 60) + 200 }; });
      const j = judgeRun({ seed, mode: 'match', taps, rules });
      nodes[u] = { go: g0 + i * 37, ...(taps.length ? { c } : {}), e: { f: j.floor, t: j.tick, w: j.cause }, ...(rs ? { rs } : {}) };
      live[u] = j;
    });
    const participants = Object.fromEntries(players.map(u => [u, true]));
    const game = { id: 'highrise', matchId, phase: 'final', mode: 'match', seed: 'forged', playAt: 12345, g0: 1, participants, settings: {}, phaseStartAt: clock, ...(unproven ? { unproven: 1 } : {}),
      results: Object.fromEntries(players.map((u, i) => [u, { f: i === 1 ? 999 : 1, p: 999, t: 5, w: 'made', e: 9, s: 9 }])) };
    await ref(`rooms/${code}`).update({
      meta: { hostId: players[0], status: 'playing', createdAt: clock - 600_000, activeAt: clock },
      players: Object.fromEntries(players.map((u, i) => [u, { name: NAME[U.indexOf(u)] || 'X', color: 'cyan', avatar: 'bolt', joinedAt: i + 1, pid: P[U.indexOf(u)] || null }])),
      game: moved ? { ...game, matchId: 'mnextmatch', phase: 'play', results: null } : game,
      [`night/${matchId}`]: { g: 'highrise', at: clock, p: Object.fromEntries(players.map((u, i) => [u, i === 1 ? 3 : 1])), n: Object.fromEntries(players.map(u => [u, 'N'])) },
      [`hr/${matchId}`]: noProof ? null : nodes,
    });
    return { code, matchId, live, nodes, seed, playAt };
  };
  const snap = async () => { const all = (await val('/')) || {}; delete all.rooms; return JSON.stringify(all); };

  // ---- THE KILL SWITCH OFF: a GUEST of a plain room reports → JUDGED from the server's own replay — WOULD COUNT, nothing written
  const before = await snap();
  const A = await seedMatch();
  assert.ok(A.live[U[0]].floor >= 40 && A.live[U[1]].floor >= 24 && A.live[U[2]].floor >= 9 && A.live[U[0]].floor > A.live[U[1]].floor && A.live[U[1]].floor > A.live[U[2]].floor, `the fixture: three towers (${U.map(u => A.live[u].floor).join(' · ')} floors), each ended by THE FUSE`);
  const ra = await report(U[1], A);
  assert.equal(ra.status, 'would_count', 'the switch is OFF: the match is JUDGED, never counted');
  assert.deepEqual([ra.outcome.would.floor, ra.outcome.would.perfects, ra.outcome.would.cause], [A.live[U[1]].floor, A.live[U[1]].perfects, A.live[U[1]].cause], `WOULD COUNT = the SERVER's replay of the reporter's own node (floor ${ra.outcome.would.floor}) — never the host's forged 999`);
  assert.ok(ra.outcome.would.xp > 0 && ra.outcome.none === true, 'what the counted path would pay');
  const ro = await report(U[0], A);
  assert.deepEqual([ro.status, ro.outcome.would.floor], ['would_count', A.live[U[0]].floor], 'the host\'s own report: his tower');
  assert.ok(ro.outcome.would.xp >= ra.outcome.would.xp, `the winner's XP is at least the runner-up's (${ro.outcome.would.xp} vs ${ra.outcome.would.xp})`);
  assert.equal(await snap(), before, 'NOTHING written: every profile, pstats, board, results/ record — untouched');
  assert.equal(await val(`results/${code}_${A.matchId}`), null);
  // (the server's own match: the seed + tick 0 from THE FIRST GO, the rows = each node's replay; the ranking by floor)
  const SV = highriseMatch({ code, matchId: A.matchId, uids: U, nodes: A.nodes });
  assert.equal(SV.game.seed, A.seed); assert.equal(SV.game.playAt, A.playAt);
  for (const u of U) assert.deepEqual([SV.game.results[u].f, SV.game.results[u].p, SV.game.results[u].t, SV.game.results[u].w, SV.game.results[u].bad], [A.live[u].floor, A.live[u].perfects, A.live[u].tick, A.live[u].cause, undefined], 'the replay = the run');
  assert.deepEqual(gameStandings(SV.game).map(r => r.uid), U, 'the placings are the replay\'s');
  // ---- a report landing AFTER THE REMATCH: the room moved on — the proof nodes + the night record are enough
  tick(60_000);
  const B = await seedMatch({ moved: true });
  const rb = await report(U[2], B);
  assert.deepEqual([rb.status, rb.outcome.would.floor], ['would_count', B.live[U[2]].floor], 'the room is already on the next match: judged from the proof nodes');
  // ---- THE GATES: an UNPROVEN match · no proof at all · a seat with no node (THE GO-LIVE: any room's match is judged — two guests alone too)
  tick(60_000);
  const C = await seedMatch({ players: [U[1], U[2]], floors: [20, 9], sig: [20, 30] });
  assert.equal((await report(U[1], C)).status, 'would_count', 'a match of two players, nobody special: JUDGED (playable for everyone)');
  tick(60_000);
  const D = await seedMatch({ unproven: true });
  await rejects(report(U[0], D), 409, 'unverifiable');
  tick(60_000);
  const E = await seedMatch({ noProof: true });
  await rejects(report(U[0], E), 409, 'unverifiable');
  tick(60_000);
  const F = await seedMatch();
  await ref(`rooms/${code}/hr/${F.matchId}/${U[2]}`).set(null);
  await rejects(report(U[2], F), 403, 'not_in_match');
  assert.deepEqual([(await report(U[1], F)).status], ['would_count'], 'A SEAT IS NOT A PLAY: no node, no report — the two who played are still judged');
  assert.equal(await snap(), before, 'after every OFF report: still nothing written');

  // ---- THE SWITCH ON (the code's own value — the flip cleared): JAYWALK's normal counted path, for everyone in the match
  await ref('testHighriseCounts').set(null);
  tick(60_000);
  const G2 = await seedMatch();
  const rg = await report(U[1], G2);
  assert.equal(rg.status, 'counted', 'ON: a guest reports — counted');
  const done = await val(`results/${code}_${G2.matchId}`);
  assert.deepEqual(Object.keys(done.o || {}).sort(), [...P].sort(), 'ALL THREE are credited');
  assert.equal(!!done.o[P[0]].win, true, 'the tallest tower wins'); assert.equal(!!rg.outcome.win, false, '… never the host\'s forged 999 for the reporter');
  assert.ok(rg.outcome.xp.gain > 0 && rg.outcome.streak >= 1, 'XP + the streak day (JAYWALK\'s rules)');
  assert.deepEqual((rg.outcome.pbs || []).filter(x => x.b === 'highrise-solo').map(x => floorOf(x.v)), [G2.live[U[1]].floor], 'a counted MATCH run raises YOUR BEST (the same board)');
  assert.equal((await report(U[0], G2, clock + 3000)).status, 'done', 'credited once (the host\'s own report finds it done)');
  // ---- FUN PASS A — A TWIST MODE match (every node names tw-gold, a TALLER tower than the guest's best): COUNTED — the XP, the streak, the win —
  //      but TALLEST TOWER never (no record, no week, no AVERAGE, no card) — at the server
  tick(60_000);
  const bestOf = async pid => { const st = await val(`pstats/${pid}`); return st && st.b && st.b['highrise-solo'] ? JSON.stringify(st.b['highrise-solo']) : null; };
  const b1 = await bestOf(P[1]), lb1 = await val(`lb/highrise-solo/all/${P[1]}`), av1 = JSON.stringify((await val(`pstats/${P[1]}/av`)) || null), gf1 = JSON.stringify((await val(`pstats/${P[1]}/pa/gf`)) || null);
  const TW = await seedMatch({ rs: 'tw-gold', floors: [80, 70, 9], sig: [10, 12, 30] });
  assert.ok(TW.live[U[1]].floor > G2.live[U[1]].floor && TW.live[U[1]].floor >= 60, `the fixture: the guest's twisted tower is taller than his best (${TW.live[U[1]].floor} vs ${G2.live[U[1]].floor}) + above the clouds`);
  const rt = await report(U[1], TW);
  assert.equal(rt.status, 'counted', 'a TWIST MODE match counts (the match\'s result + podium + XP)');
  assert.ok(rt.outcome.xp.gain > 0, 'its XP');
  assert.deepEqual((rt.outcome.pbs || []).filter(x => x.b === 'highrise-solo'), [], 'no NEW BEST on TALLEST TOWER');
  assert.equal(await bestOf(P[1]), b1, 'TALLEST TOWER\'s record + its week untouched'); assert.equal(await val(`lb/highrise-solo/all/${P[1]}`), lb1, '… its board row untouched');
  assert.equal(JSON.stringify((await val(`pstats/${P[1]}/av`)) || null), av1, '… THE AVERAGE untouched'); assert.equal(JSON.stringify((await val(`pstats/${P[1]}/pa/gf`)) || null), gf1, '… no height card from a twisted run');
  const tdone = await val(`results/${code}_${TW.matchId}`);
  assert.deepEqual(Object.keys(tdone.o || {}).sort(), [...P].sort(), 'ALL THREE credited (XP, the streak)'); assert.equal(!!tdone.o[P[0]].win, true, 'the tallest twisted tower wins its match');
  await ref('testHighriseCounts').set(null);
  await ref('testReportAll').set(true);
  tick();
});

test('JAYWALK H4 — THE MATCH: every run from the SERVER\'s replay, the owner\'s guests counted, the silent player NOT a player (THE PROOF PASS: a GO alone is not a play), a report after the rematch, the gates', async () => {
  const { seedOf, GO_LEAD_MS, standings } = await import('../../js/games/jaywalk/logic.js');
  const { createCourse } = await import('../../js/games/jaywalk/course.js');
  const { createRun, step, isOver } = await import('../../js/games/jaywalk/engine.js');
  const { packLog } = await import('../../js/games/jaywalk/replay.js');
  const { greedyBot, playBot } = await import('../../js/games/jaywalk/bot.js');
  const { jaywalkMatch } = await import('../../api/_lib/jaywalk.js');
  const U = ['u-jm1', 'u-jm2', 'u-jm3'], NAME = ['OWNER', 'GUESTA', 'GUESTB'];
  for (let i = 0; i < 3; i++) await ensure(U[i], NAME[i]);
  const P = await Promise.all(U.map(u => val(`uids/${u}`)));
  await ref('testReportAll').set(null);
  await ref(`testAdmins/${P[0]}`).set(true);
  const code = nextCode();
  let mN = 0;
  /** a finished 3-player match as the room holds it: the proof nodes (bot-played logs in stamped half-second chunks — the third player
   *  never hops), the night record, the game (final) with FORGED host values the server must never read */
  const seedMatch = async ({ moved = false, players = U, unproven = false, noProof = false, ticks = [1500, 900, 0] } = {}) => {
    const matchId = `q${(mN++).toString(36)}jm${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12);
    const g0 = clock - 120_000, seed = seedOf(code, matchId, g0), playAt = g0 + GO_LEAD_MS, nodes = {}, live = {};
    players.forEach((u, i) => {
      const course = createCourse(seed), run = createRun({ seed, mode: 'match' });
      const log = ticks[i] ? playBot(run, course, greedyBot({ seed: seed + u }), ticks[i]) : [];
      while (!isOver(run)) step(run, course, '');
      const c = {};
      let from = 0, k = 0;
      while (from < log.length) { const edge = (Math.floor(log[from].t / 30) + 1) * 30; let to = from; while (to < log.length && log[to].t < edge) to++; c[k++] = { s: packLog(log.slice(0, to), from), at: playAt + Math.ceil(edge * 1000 / 60) + 140 }; from = to; }
      nodes[u] = { go: g0 + i * 37, ...(k ? { c } : {}), e: { l: run.best, t: run.bestT, w: run.cause } };
      live[u] = { l: run.best, t: run.bestT, w: run.cause };
    });
    const participants = Object.fromEntries(players.map(u => [u, true]));
    // (the host's own values — all WRONG on purpose: a seed, a clock and results the server must never read)
    const game = { id: 'jaywalk', matchId, phase: 'final', mode: 'match', seed: 'forged', playAt: 12345, g0: 1, participants, phaseStartAt: clock, ...(unproven ? { unproven: 1 } : {}),
      results: Object.fromEntries(players.map((u, i) => [u, { l: i === 1 ? 99999 : 1, t: 5, w: 'car', e: 9 }])) };
    await ref(`rooms/${code}`).update({
      meta: { hostId: players[0], status: 'playing', createdAt: clock - 600_000, activeAt: clock },
      players: Object.fromEntries(players.map((u, i) => [u, { name: NAME[U.indexOf(u)] || 'X', color: 'cyan', avatar: 'bolt', joinedAt: i + 1, pid: P[U.indexOf(u)] || null }])),
      game: moved ? { ...game, matchId: 'qnextmatch', phase: 'play', results: null } : game,
      [`night/${matchId}`]: { g: 'jaywalk', at: clock, p: Object.fromEntries(players.map((u, i) => [u, i === 1 ? 3 : 1])), n: Object.fromEntries(players.map(u => [u, 'N'])) },
      [`jw/${matchId}`]: noProof ? null : nodes,
    });
    return { code, matchId, live, nodes, seed, playAt };
  };
  // ---- a GUEST reports first: the owner played in it (his own proof node) → counted, for ALL THREE, from the server's replay
  // (the fixture needs a clear winner who is NOT the reporter: the owner's bot hops for longer — tried on a few courses until it is so)
  let A = null;
  for (let k = 0; k < 40; k++) { A = await seedMatch({ ticks: [1500, 240, 0] }); if (A.live[U[0]].l > A.live[U[1]].l && A.live[U[1]].l > 0) break; tick(1000); }
  const order = standings({ participants: Object.fromEntries(U.map(u => [u, true])), results: A.live }), top = order[0].uid;
  assert.ok(A.live[U[0]].l > 0 && A.live[U[1]].l > 0 && A.live[U[2]].l === 0 && A.live[U[2]].w === 'wall', `the fixture: two real runs (${A.live[U[0]].l} + ${A.live[U[1]].l} lanes) + a silent player the blackout took`);
  const ra = await report(U[1], A);
  assert.equal(ra.status, 'counted', 'a guest in the owner\'s room reports — counted');
  const done = await val(`results/${code}_${A.matchId}`);
  assert.equal(done.src, 'room');
  assert.deepEqual(Object.keys(done.o || {}).sort(), [P[0], P[1]].sort(), 'the two who HOPPED are credited — the silent seat (a GO, never a hop) is not a player (THE PROOF PASS)');
  assert.equal(done.n, 2, 'the match pays as a 2-player match — never 3');
  assert.equal(!!ra.outcome.win, false, `the placings are the SERVER's replay (the winner: ${NAME[U.indexOf(top)]}, ${A.live[top].l} lanes) — never the host's forged 99,999 for the reporter`);
  assert.equal(!!done.o[P[U.indexOf(top)]].win, true, 'the farthest run wins');
  assert.equal(done.o[P[2]], undefined, 'the silent player: nothing — no match played, no loss, no XP');
  assert.equal((await report(U[2], A, clock + 2000)).outcome, null, 'the silent seat\'s own report: the match is done — nothing for them');
  // (the server's own match: the seed + tick 0 from THE FIRST GO, the rows = each node's replay — the same lanes the logs really reached)
  const SV = jaywalkMatch({ code, matchId: A.matchId, uids: U, nodes: A.nodes });
  assert.equal(SV.game.seed, A.seed); assert.equal(SV.game.playAt, A.playAt);
  for (const u of U) assert.deepEqual([SV.game.results[u].l, SV.game.results[u].t, SV.game.results[u].bad, SV.game.results[u].cut], [A.live[u].l, A.live[u].t, undefined, undefined], 'the replay = the run');
  assert.equal((await report(U[0], A, clock + 3000)).status, 'done', 'credited once (the owner\'s own report finds it done)');
  // ---- a report landing AFTER THE REMATCH: the room moved on — the proof nodes + the night record still credit everyone
  tick(60_000);
  const B = await seedMatch({ moved: true, ticks: [900, 1500, 0] });
  await rejects(report(U[2], B), 403, 'not_in_match');   // (THE PROOF PASS: the silent seat's report of a match it never played in)
  const rb = await report(U[0], B);
  assert.equal(rb.status, 'counted', 'the room is already on the next match: still counted');
  const doneB = await val(`results/${code}_${B.matchId}`);
  assert.equal(doneB.src, 'proof', 'from the proof nodes');
  assert.deepEqual(Object.keys(doneB.o || {}).sort(), [P[0], P[1]].sort(), 'everyone the night record names WITH A HOP of their own is credited');
  // ---- THE OWNER'S LIVE TEST (generic — kept for the next game being built): while a game is being built, a match the owner did NOT play
  // is never counted (the row flipped back in-process); playable (THE GO-LIVE PASS), the same match IS counted
  tick(60_000);
  await ensure('u-jm4', 'STRANGER');
  const C = await seedMatch({ players: [U[1], U[2]], ticks: [900, 600] });
  { const jrow = GAMES.find(g => g.id === 'jaywalk'); jrow.playable = false; jrow.preview = true;
    try { await rejects(report(U[1], C), 409, 'not_reportable'); } finally { jrow.playable = true; delete jrow.preview; } }
  assert.equal((await report(U[1], C)).status, 'counted', 'JAYWALK is playable: a plain room\'s match is counted');
  // ---- an UNPROVEN match (no line to the board when it was played) · a match with no proof at all: never counted
  tick(60_000);
  const D = await seedMatch({ unproven: true });
  await rejects(report(U[0], D), 409, 'unverifiable');
  tick(60_000);
  const E = await seedMatch({ noProof: true });
  await rejects(report(U[0], E), 409, 'unverifiable');
  // ---- a player with a seat but NO proof node of the match (A SEAT IS NOT A PLAY): the others are counted, they are not
  tick(60_000);
  const F = await seedMatch();
  await ref(`rooms/${code}/jw/${F.matchId}/${U[2]}`).set(null);
  const rf = await report(U[0], F);
  assert.equal(rf.status, 'counted');
  assert.deepEqual(Object.keys((await val(`results/${code}_${F.matchId}`)).o || {}).sort(), [P[0], P[1]].sort(), 'no node, no credit — the two who played are counted');
  // ---- THE PROOF PASS — THE FRESH-EYES REVIEW, finding 2 (THE DROPPED LEADER): the HOST names the players — at his `final` step he leaves the
  // leader out of game.participants + the night record. The tree proves who started on time: the leader is replayed + credited all the same.
  const lead = async () => { let X = null; for (let k = 0; k < 40; k++) { tick(60_000); X = await seedMatch({ ticks: [240, 1500, 0] }); if (X.live[U[1]].l > X.live[U[0]].l && X.live[U[0]].l > 0) break; } return X; };
  const drop = async (X, keep = [U[0], U[2]]) => { await ref(`rooms/${code}/game/participants`).set(Object.fromEntries(keep.map(u => [u, true]))); await ref(`rooms/${code}/night/${X.matchId}/p`).set(Object.fromEntries(keep.map(u => [u, 1]))); };
  const D1 = await lead(); await drop(D1);
  const rd1 = await report(U[0], D1);
  assert.equal(rd1.status, 'counted'); assert.equal(!!rd1.outcome.win, false, 'the host who dropped the leader from the list does NOT win');
  const dd1 = await val(`results/${code}_${D1.matchId}`);
  assert.ok(dd1.o[P[1]] && dd1.o[P[1]].win, 'the dropped leader is replayed from the tree + credited — with the win');
  assert.equal(dd1.n, 2, 'two real players (the third only wrote GO)');
  // … the dropped leader's OWN report (first) is taken too — a player the tree proves may report
  const D2 = await lead(); await drop(D2);
  const rd2 = await report(U[1], D2);
  assert.equal(rd2.status, 'counted'); assert.equal(!!rd2.outcome.win, true, 'the leader reports: the win is theirs');
  // … the host names HIMSELF ALONE (it reads as "his solo run") while the tree holds the others' on-time GOs: still the match
  const D3 = await lead(); await drop(D3, [U[0]]);
  await ref(`rooms/${code}/night/${D3.matchId}/p/${U[0]}`).set(0);
  const rd3 = await report(U[0], D3);
  const dd3 = await val(`results/${code}_${D3.matchId}`);
  assert.equal(rd3.status, 'counted'); assert.equal(dd3.n, 2, 'a match, never a solo run'); assert.ok(dd3.o[P[1]] && dd3.o[P[1]].win && !rd3.outcome.win, 'the leader wins it');
  // ---- finding 3 (THE SORE LOSER): the loser breaks his own log after the podium (a junk chunk behind a hole) before the first report —
  // his row is refused (0 lanes), he is still a player who lost: the winner keeps the win of a 2-player match
  const S1 = await lead();
  await ref(`rooms/${code}/jw/${S1.matchId}/${U[0]}/c/9999`).set({ s: 'U1', at: clock });
  const rs1 = await report(U[1], S1);
  const ds1 = await val(`results/${code}_${S1.matchId}`);
  assert.equal(rs1.status, 'counted'); assert.equal(!!rs1.outcome.win, true, 'the winner keeps the WIN — the loser breaking his own log voids nothing');
  assert.equal(ds1.n, 2); assert.ok(ds1.o[P[0]] && !ds1.o[P[0]].win, 'the sore loser: a player who lost');
  await ref('testReportAll').set(true);
  tick();
});

// THE CONSOLE FIX (Nov 20 — docs/match-kit.md "A LIVE PROVEN RUN IS NEVER TAKEN AWAY BY THE HOST"): a modified host writes `final` while a
// rival's run is still LIVE, then reports — the server waits (425 still_live + retryAfter) until that run has ended; the rival plays on to
// his own end and WINS. Never forever: a dead phone idles out (18 s online · + 75 s offline), the cap ends every wait. Both games.
test('THE CONSOLE FIX — a host\'s early `final` never counts over a LIVE run (both games): 425 still_live, the rival plays on and wins; a dead phone + the cap end the wait; the room moved on too', async () => {
  const JW = { logic: await import('../../js/games/jaywalk/logic.js'), course: await import('../../js/games/jaywalk/course.js'), engine: await import('../../js/games/jaywalk/engine.js'), replay: await import('../../js/games/jaywalk/replay.js'), bot: await import('../../js/games/jaywalk/bot.js') };
  const HR = { logic: await import('../../js/games/highrise/logic.js'), engine: await import('../../js/games/highrise/engine.js'), proof: await import('../../js/games/highrise/proof.js'), replay: await import('../../js/games/highrise/replay.js'), bot: await import('../../js/games/highrise/bot.js') };
  await ref('testReportAll').set(null);
  const U = ['u-cf1', 'u-cf2'], NAME = ['CFHOST', 'CFLEAD'];
  for (let i = 0; i < 2; i++) await ensure(U[i], NAME[i]);
  const P = await Promise.all(U.map(u => val(`uids/${u}`)));
  let mN = 0;
  /** a match the HOST ended early: the host's node complete (short), the leader's run LONGER — the room holds the leader's first `cut`
   *  chunks, no `e`, the newest stamped `fresh` ms ago. → { code, matchId, nodes (the honest full ones), set(fn) } */
  const seed = async (gid, { cut = 2, fresh = 1500, at = null, moved = false } = {}) => {
    const code = nextCode(), node = gid === 'jaywalk' ? 'jw' : 'hr', g0 = clock - 150_000, L = gid === 'jaywalk' ? JW.logic : HR.logic, playAt = g0 + L.GO_LEAD_MS;
    let matchId = '', sd = '', nodes = {}, score = {};
    // (the fixture needs the leader FARTHER than the host + a run that goes on past the early end — tried on a few seeds until it is so)
    for (let tries = 0; tries < 40; tries++) {
    matchId = `c${(mN++).toString(36)}f${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12); sd = L.seedOf(code, matchId, g0); nodes = {}; score = {};
    U.forEach((u, i) => {
      const c = {};
      if (gid === 'jaywalk') {
        const course = JW.course.createCourse(sd), run = JW.engine.createRun({ seed: sd, mode: 'match' });
        // (JAYWALK — THE LOCKDOWN, C4: the server's live check reads THE REPLAY — the leader is a REAL long run (the planner, to the 6:00 cap),
        //  his "live" node the chunks landed by then, each at its own time; a chunk of second-1 hops stamped minutes later was a run CUT behind
        //  the clock — never a live one)
        const log = JW.bot.playBot(run, course, i ? JW.bot.steadyBot({ seed: sd + u, horizon: 240, budget: 4000 }) : JW.bot.greedyBot({ seed: sd + u }), i ? 360 * 60 : 300);
        while (!JW.engine.isOver(run)) JW.engine.step(run, course, '');
        let from = 0, k = 0;
        while (from < log.length) { const edge = (Math.floor(log[from].t / 30) + 1) * 30; let to = from; while (to < log.length && log[to].t < edge) to++; c[k++] = { s: JW.replay.packLog(log.slice(0, to), from), at: playAt + Math.ceil(edge * 1000 / 60) + 140 }; from = to; }
        nodes[u] = { go: g0 + i * 37, c, e: { l: run.best, t: run.bestT, w: run.cause } }; score[u] = run.best;
      } else {
        const taps = HR.bot.playBot(HR.engine.createRun({ seed: sd, mode: 'match' }), HR.bot.gaussBot({ sigmaMs: 14, seed: matchId + u }), { maxFloor: i ? 30 : 6 });
        taps.forEach((t, k) => { c[k] = { s: HR.proof.packFrom(taps, k, k + 1), at: playAt + Math.round(t * 1000 / 60) + 200 }; });
        const j = HR.replay.judgeRun({ seed: sd, mode: 'match', taps });
        nodes[u] = { go: g0 + i * 37, rs: 'classic', c, e: { f: j.floor, t: j.tick, w: j.cause } }; score[u] = j.floor;   // (HIGH RISE ENDLESS: a CLASSIC match — its 6:00 cap is what this test waits out)
      }
    });
    if (score[U[1]] > score[U[0]] && score[U[0]] > 0 && Object.keys(nodes[U[1]].c).length > cut + 2 && (gid !== 'jaywalk' || Object.values(nodes[U[1]].c).some(x => x.at > playAt + 358_000))) break;
    }
    const lead = nodes[U[1]], keys = Object.keys(lead.c).map(Number).sort((a, b) => a - b).slice(0, cut);
    assert.ok(Object.keys(lead.c).length > cut + 2, `the fixture: the leader's run goes on past the host's early end (${Object.keys(lead.c).length} chunks)`);
    const T = at != null ? at : clock - fresh;
    const liveLead = gid === 'jaywalk'
      ? { go: lead.go, c: Object.fromEntries(Object.keys(lead.c).map(Number).sort((a, b) => a - b).filter(k => lead.c[k].at <= T).map(k => [k, lead.c[k]])) }   // (C4: what had landed by then, as it landed)
      : { go: lead.go, ...(lead.rs ? { rs: lead.rs } : {}), c: Object.fromEntries(keys.map((k, n) => [k, n === keys.length - 1 ? { ...lead.c[k], at: T } : lead.c[k]])) };
    const participants = { [U[0]]: true, [U[1]]: true };
    const game = { id: gid, matchId, phase: 'final', mode: 'match', seed: sd, playAt, g0, participants, phaseStartAt: clock, settings: {}, results: {} };
    await ref(`rooms/${code}`).update({
      meta: { hostId: U[0], status: 'playing', createdAt: clock - 600_000, activeAt: clock },
      players: Object.fromEntries(U.map((u, i) => [u, { name: NAME[i], color: 'cyan', avatar: 'bolt', joinedAt: i + 1, pid: P[i] }])),
      presence: Object.fromEntries(U.map(u => [u, { online: true, lastSeen: clock, v: 2, c: { k1: true } }])),
      game: moved ? { ...game, matchId: 'cnextmatch', phase: 'count' } : game,
      [`night/${matchId}`]: { g: gid, at: clock, p: { [U[0]]: 3, [U[1]]: 1 }, n: { [U[0]]: 'H', [U[1]]: 'L' } },   // (the host's forged night: him first)
      [`${node}/${matchId}`]: { t0: g0, [U[0]]: nodes[U[0]], [U[1]]: liveLead },
    });
    return { code, matchId, nodes, node, set: (u, v) => ref(`rooms/${code}/${node}/${matchId}/${u}`).set(v), path: `rooms/${code}/${node}/${matchId}` };
  };
  for (const gid of ['jaywalk', 'highrise']) {
    // ---- the attack: `final` mid-run, the host reports at once → held
    tick(60_000);
    const A = await seed(gid);
    let held = null;
    try { await report(U[0], A); } catch (e) { held = e; }
    assert.ok(held && held.status === 425 && held.code === 'still_live', `${gid}: the host's report waits while the leader's run is live (${held && held.code})`);
    assert.ok(held.extra.retryAfter >= 2000 && held.extra.retryAfter <= 20_000, `${gid}: asked again soon (${held.extra.retryAfter} ms)`);
    assert.equal(await val(`results/${A.code}_${A.matchId}`), null, `${gid}: nothing sealed while a run is live`);
    await rejects(report(U[1], A), 425, 'still_live');   // (the leader's own phone too)
    // … the leader plays on to his own end (his own writes — the rules take them on his own GO alone): counted, HE wins
    await A.set(U[1], A.nodes[U[1]]);
    const rc = await report(U[0], A);
    assert.equal(rc.status, 'counted', `${gid}: counted the moment the live run ended`);
    assert.equal(!!rc.outcome.win, false, `${gid}: the host who ended the match early does NOT win`);
    const done = await val(`results/${A.code}_${A.matchId}`);
    assert.ok(done.o[P[1]] && done.o[P[1]].win, `${gid}: the leader — who played on — wins`);
    // ---- the room MOVED ON (a new match) instead: the same wait on the moved-on path
    tick(60_000);
    const B = await seed(gid, { moved: true });
    await rejects(report(U[0], B), 425, 'still_live');
    await B.set(U[1], B.nodes[U[1]]);
    assert.equal((await report(U[0], B)).status, 'counted', `${gid}: moved on — counted once the run ended`);
    // ---- NEVER FOREVER: a dead phone (online, silent past the idle-out) is not waited for — an honest match's timing
    tick(60_000);
    const C = await seed(gid, { fresh: 19_000 });
    assert.equal((await report(U[0], C)).status, 'counted', `${gid}: a phone silent 19 s (online) — counted at once, as the honest host would have ended it`);
    // … offline: THE DROPPED SIGNAL's 75 s on top
    tick(60_000);
    const D = await seed(gid, { fresh: 30_000 });
    await ref(`rooms/${D.code}/presence/${U[1]}`).set(null);
    await rejects(report(U[0], D), 425, 'still_live');
    assert.equal((await report(U[0], D, clock + 70_000)).status, 'counted', `${gid}: offline + silent 100 s — the wait is over`);
    // … the cap: past it (+ the grace) nothing is live — a modified rival who keeps writing can stall a report to the cap, never past it
    tick(60_000);
    const capAt = clock - 150_000 + 2000 + 360_000;
    const E = await seed(gid, { at: capAt - 1000 });
    const grace = (await import(gid === 'jaywalk' ? '../../js/games/jaywalk/logic.js' : '../../js/games/highrise/match.js')).END_GRACE_MS;   // (HIGH RISE GO FIX: HIGH RISE's is 9 s)
    await rejects(report(U[0], E, capAt + grace - 1000), 425, 'still_live');
    assert.equal((await report(U[0], E, capAt + grace + 100)).status, 'counted', `${gid}: the cap + its grace end every wait`);
  }
  await ref('testReportAll').set(true);
  tick();
});

// THE CONSOLE FIX — Group 2 (THE DROPPED LEADER, the host-graded games): the host names the players at the start; at his `final` he leaves
// the leader out of the list + the night record — the leader's own board proves he played: refused, never counted that way
test('THE CONSOLE FIX — THE DROPPED LEADER (PRISM DROP + OVERCLOCK): a player whose own board proves the match, left off the host’s result, voids the count; the honest list counts as before', async () => {
  await ref('testReportAll').set(true);
  for (const gid of ['prism', 'overclock']) {
    const U = [`u-dl-${gid}1`, `u-dl-${gid}2`];
    for (const u of U) await ensure(u, u.slice(-6).toUpperCase());
    tick(60_000);
    const A = await seedRoom(gid, U);
    // the host's trick: the leader (U[1]) removed from the game's list + the night record after the match
    await ref(`rooms/${A.code}/game/participants/${U[1]}`).set(null);
    await ref(`rooms/${A.code}/night/${A.matchId}/p/${U[1]}`).set(null);
    await rejects(report(U[0], A), 409, 'mismatch');
    // (THE FRESH-EYES REVIEW: … and with the leader's SEAT deleted too — still refused)
    tick(60_000);
    const A2 = await seedRoom(gid, U);
    await ref(`rooms/${A2.code}/game/participants/${U[1]}`).set(null);
    await ref(`rooms/${A2.code}/night/${A2.matchId}/p/${U[1]}`).set(null);
    await ref(`rooms/${A2.code}/players/${U[1]}`).set(null);
    await rejects(report(U[0], A2), 409, 'mismatch');
    tick(60_000);
    const B = await seedRoom(gid, U);
    assert.equal((await report(U[0], B)).status, 'counted', `${gid}: the honest list counts as before`);
  }
  tick();
});

// THE BEFORE-LAUNCH PASS — HOST TRUST (docs/match-kit.md "WHAT THIS DOES NOT CLOSE"): the host-graded games' results against the players' OWN
// signed data — a modified HOST or RIVAL refused / no credit; the honest match unchanged; a refusal is a SEALED WRECK (no later path pays it)
test('THE BEFORE-LAUNCH PASS — HOST TRUST: PRISM DROP\'s board cap + the bound\'s lost place + a live board put out; OVERCLOCK\'s re-grade; the sealed wreck; the snapshot\'s quick move-on', async () => {
  const { maxRushScore } = await import('../../js/core/match-report.js');
  const U = ['u-bl1', 'u-bl2'];
  for (const u of U) await ensure(u, u.slice(-3).toUpperCase());
  const pidOf2 = async u => val(`uids/${u}`);
  // (1) PRISM RUSH — the HOST (u-bl2, second) writes himself 99,999 over his own board's 35,000 → capped: the real leader keeps the win
  tick(60_000);
  const R = await seedRoom('prism', U, { mode: 'rush' });
  await ref(`rooms/${R.code}/meta/hostId`).set(U[1]);
  await ref(`rooms/${R.code}/game/results/${U[1]}/sc`).set(99_999);
  await ref(`rooms/${R.code}/night/${R.matchId}/p`).set({ [U[0]]: 2, [U[1]]: 3 });   // (his night record agrees with his game)
  const r1 = await report(U[1], R);
  const o1 = (await val(`results/${R.code}_${R.matchId}`)).o;
  assert.equal(r1.status, 'counted');
  assert.equal(o1[await pidOf2(U[0])].win, true, 'the leader by her own board wins');
  assert.equal(o1[await pidOf2(U[1])].win, false, 'the host capped at his board: no win');
  // (2) PRISM RUSH — a modified RIVAL (u-bl2) writes a board past THE RUSH BOUND (inside the rules' own) — the honest host copies it → it loses the place
  tick(60_000);
  const big = maxRushScore(60, 200) + 5000;
  const V = await seedRoom('prism', U, { mode: 'rush' });
  await ref(`rooms/${V.code}/game/results/${U[1]}/sc`).set(big);
  await ref(`rooms/${V.code}/prism/${V.matchId}/${U[1]}/sc`).set(big);
  await ref(`rooms/${V.code}/night/${V.matchId}/p`).set({ [U[0]]: 2, [U[1]]: 3 });
  await report(U[0], V);
  const o2 = (await val(`results/${V.code}_${V.matchId}`)).o;
  assert.equal(o2[await pidOf2(U[1])].win, false, 'past the bound: no win');
  assert.equal(o2[await pidOf2(U[0])].win, true, 'the honest player wins');
  assert.notEqual(await val(`lb/prism-rush/all/${await pidOf2(U[1])}`), big, 'and never that record');
  // (3) PRISM BATTLE — the host put the rival out while her board still said `play`, saved a second before → refused (a plain 409 — the
  //     fresh-eyes review: never sealed, a rival could cause one) + the quiet count
  tick(60_000);
  const B = await seedRoom('prism', U);
  const outAt = (await val(`rooms/${B.code}/game/out/${U[1]}/at`));
  await ref(`rooms/${B.code}/prism/${B.matchId}/${U[1]}`).set({ st: 'play', at: outAt - 1000, sc: 100, ln: 2 });
  await rejects(report(U[0], B), 409, 'mismatch');
  assert.equal(await val(`results/${B.code}_${B.matchId}`), null, 'nothing paid, nothing sealed');
  assert.ok(((await val('logstats/wreck')) || {}).n >= 1, 'the quiet count');
  // (4) OVERCLOCK — the host lowers the rival's right answers in one challenge → refused (the re-grade)
  tick(60_000);
  const O = await seedRoom('overclock', U, { mode: 'quick' });
  await ref(`rooms/${O.code}/game/results/3/${U[0]}/ok`).set(1);
  await rejects(report(U[1], O), 409, 'mismatch');
  assert.equal(await val(`results/${O.code}_${O.matchId}`), null);
  // (the fresh-eyes review H4) — the host moves the RIVAL's clock to 0 to push her under THE HUMAN FLOOR: the server's own start refuses it
  tick(60_000);
  const O4 = await seedRoom('overclock', U, { mode: 'quick' });
  await ref(`rooms/${O4.code}/game/tm/0/${U[0]}`).set(0);
  await rejects(report(U[1], O4), 409, 'mismatch');
  // …and his own points up — refused
  tick(60_000);
  const O2 = await seedRoom('overclock', U, { mode: 'quick' });
  await ref(`rooms/${O2.code}/game/results/0/${U[1]}/pts`).set(160);
  await rejects(report(U[1], O2), 409, 'mismatch');
  // the honest OVERCLOCK final: counted as ever, a 2-player win
  tick(60_000);
  const O3 = await seedRoom('overclock', U, { mode: 'quick' });
  const r3 = await report(U[0], O3);
  assert.equal(r3.status, 'counted'); assert.equal(r3.outcome.win, true);
  // (5) THE SNAPSHOT (the fresh-eyes review H1): the room moved on before anyone reported — a host-graded match of 2+ is NEVER paid from the
  //     night record's placings (the host's own), however long after; the honest host's move-on waits for its own report (host.js#settleFinal)
  for (const after of [1000, 30_000]) {
    tick(60_000);
    const S = await seedRoom('overclock', U, { mode: 'quick' });
    const nightAt = (await val(`rooms/${S.code}/night/${S.matchId}/at`));
    await ref(`rooms/${S.code}`).update({ game: { matchId: 'zzzz', go: 9e15 }, 'meta/status': 'lobby', 'meta/back': { at: nightAt + after, m: S.matchId, g: 'overclock', rm: true } });
    await rejects(report(U[1], S, clock, { matchId: S.matchId }), 409, 'mismatch');
  }
  tick();
});

// FR7 FIXES B — A SEAT IS NOT A PLAY (the owner's add-on — Grok's second opinion): EVERY credited uid needs its OWN node of THIS match in
// THIS room (api/report.js#PROOF_TREES) — a seat alone is nothing
test('FR7 FIXES B — A SEAT IS NOT A PLAY: a seated guest who wrote nothing gets nothing (no 2-player win for the host); a real match as before; challenge 0 skipped still counts', async () => {
  const { SOLO_XP, XP } = await import('../../js/core/ranks.js');
  // a host-forged PRISM final naming a SEATED guest who never wrote a board → the guest gets nothing, the host a solo run (never a win)
  await ensure('u-sp1', 'SEATHOST'); await ensure('u-sp2', 'SEATGUEST');
  const F = await seedRoom('prism', ['u-sp1', 'u-sp2'], { noProof: ['u-sp2'] }, { 'u-sp1': 'SEATHOST', 'u-sp2': 'SEATGUEST' });
  const rf = await report('u-sp1', F);
  assert.equal(rf.status, 'counted');
  assert.equal(rf.outcome.win, false, 'no 2-player win for the host');
  assert.equal(rf.outcome.n, 1, 'the real count: 1');
  assert.equal(rf.outcome.xp.gain, SOLO_XP, "the solo run's XP");
  const o = (await val(`results/${F.code}_${F.matchId}`)).o;
  assert.equal(o[await val('uids/u-sp2')], undefined, 'the seated guest who wrote nothing: not credited');
  const rg = await report('u-sp2', F).catch(e => ({ refused: e.status }));
  assert.ok(rg.refused === 403 || (rg.outcome == null), `the guest's own report: nothing (${JSON.stringify(rg).slice(0, 80)})`);
  tick();
  // a real 2-player match: both credited, a 2-player win — as before
  await ensure('u-sr1', 'REALONE'); await ensure('u-sr2', 'REALTWO');
  const R = await seedRoom('prism', ['u-sr1', 'u-sr2']);
  const rr = await report('u-sr1', R);
  const or = (await val(`results/${R.code}_${R.matchId}`)).o;
  assert.ok(or[await val('uids/u-sr1')] && or[await val('uids/u-sr2')], 'both credited');
  assert.equal(rr.outcome.win, true); assert.equal(rr.outcome.xp.gain, XP.played + XP.win + XP.newGame, '95 XP, as before');
  tick();
  // OVERCLOCK: a player who sat out challenge 0 but played challenge 2 (its combo marks only) still counts
  await ensure('u-so1', 'OCONE'); await ensure('u-so2', 'OCTWO');
  const O = await seedRoom('overclock', ['u-so1', 'u-so2'], { noProof: ['u-so2'] });
  await ref(`rooms/${O.code}/ocm/${O.matchId}/2/u-so2`).set('110');
  const ro = await report('u-so1', O);
  const oo = (await val(`results/${O.code}_${O.matchId}`)).o;
  assert.ok(oo[await val('uids/u-so2')] && !oo[await val('uids/u-so2')].skip, 'challenge 0 skipped, challenge 2 played: credited');
  assert.equal(ro.outcome.n, 2, 'a 2-player match');
  tick();
  // …and its SEALED picks alone count too
  await ensure('u-sq1', 'SEALONE'); await ensure('u-sq2', 'SEALTWO');
  const Q = await seedRoom('overclock', ['u-sq1', 'u-sq2'], { noProof: ['u-sq2'] });
  await ref(`seal/${Q.code}/oc/${Q.matchId}/k3/u-sq2`).set({ a: '1' });
  const rq = await report('u-sq1', Q);
  assert.equal(rq.outcome.n, 2, 'the sealed picks of a later challenge prove the play');
  await ref(`seal/${Q.code}`).remove();
  tick();
});

// FR7 FIXES B — A RE-START KEEPS THE LAST MATCH's PROOF (Grok's honest-player review): match A ends, the host starts a REMATCH (B), and A's
// report lands late through the snapshot path — the room keeps A's proof nodes (host.js#pruneProofs keeps the previous match), so everyone in A
// is credited
test("FR7 FIXES B → THE BEFORE-LAUNCH PASS — a REMATCH started before A's report landed: a host-graded match is no longer paid from the snapshot (the host's own placings); the honest host's REMATCH waits for its own report first", async () => {
  const { XP } = await import('../../js/core/ranks.js');
  await ensure('u-rm1', 'REMONE'); await ensure('u-rm2', 'REMTWO');
  const A = await seedRoom('prism', ['u-rm1', 'u-rm2']);
  // the rematch: a new match B is running; A's game blob is gone, its night record + its proof nodes stay
  const B = finalGame('prism', ['u-rm1', 'u-rm2'], {}); B.matchId = 'mB' + A.matchId.slice(2); B.phase = 'play'; B.go = clock + 30_000;   // (the rematch's start stamp — after A's podium)
  await ref(`rooms/${A.code}`).update({ game: B, 'meta/status': 'playing', [`prism/${B.matchId}`]: { 'u-rm1': { st: 'play', at: clock } } });
  void XP;
  await rejects(report('u-rm2', A, clock, { matchId: A.matchId }), 409, 'mismatch');
  assert.equal(await val(`results/${A.code}_${A.matchId}`), null, 'nothing paid from the host\'s own placings');
  const host = (await import('node:fs')).readFileSync(new URL('../../js/host.js', import.meta.url), 'utf8');
  assert.match(host, /return settleFinal\(\)\.then\(\(\) => loadGame\(id\)\)/, 'REMATCH waits for this phone\'s own report');
  assert.match(host, /markMove\(\);\n  await settleFinal\(\);/, 'BACK TO THE ROOM too');
  tick();
});

// FR7 FIXES B — PRESENT = PROVEN (Grok's honest-player review): a phone in the match writes its own node the moment play starts (OVERCLOCK: its
// board at each challenge's open — view.js; PRISM: its board's save while its frames run) — a present-but-silent player is credited (a loss) and
// never turns the other's win into a solo run; a seated guest whose phone never entered play still gets nothing
test("FR7 FIXES B — PRESENT = PROVEN: a player who never taps is a counted loss; the other's 2-player WIN stands (OVERCLOCK + PRISM DROP)", async () => {
  const { XP } = await import('../../js/core/ranks.js');
  for (const [g, silent] of [['overclock', { 0: { p: 0, ok: 0, n: 3, done: false, at: clock } }], ['prism', { st: 'out', at: clock, sc: 0, ln: 0 }]]) {   // (THE BEFORE-LAUNCH PASS: a silent PRISM player's pieces lock by themselves — his board TOPS OUT; a `play` board put out is refused now)
    const a = `u-pp${g[0]}1`, b = `u-pp${g[0]}2`;
    await ensure(a, `PRES${g[0].toUpperCase()}A`); await ensure(b, `PRES${g[0].toUpperCase()}B`);
    const R = await seedRoom(g, [a, b], { noProof: [b] });
    if (g === 'overclock') await ref(`rooms/${R.code}/oc/${R.matchId}/0/${b}`).set(silent[0]);
    else await ref(`rooms/${R.code}/prism/${R.matchId}/${b}`).set(silent);
    const r = await report(a, R);
    const o = (await val(`results/${R.code}_${R.matchId}`)).o;
    const ob = o[await val(`uids/${b}`)];
    assert.ok(r.outcome.win && r.outcome.n === 2 && r.outcome.xp.gain === XP.played + XP.win + XP.newGame, `${g}: the winner keeps a 2-player WIN (${JSON.stringify(r.outcome && r.outcome.xp)})`);
    assert.ok(ob && !ob.skip && !ob.win, `${g}: the silent player is a counted loss`);
    tick();
  }
});

// LOBBY FIXES — ONE PROFILE, ONE SEAT + ONE ACCOUNT, ONE ROOM: whatever a client does, the server credits a profile once per match (its
// WORSE seat) and never for a match that overlaps one it already counted in ANOTHER room
test('ONE ACCOUNT, ONE ROOM: one profile in two seats is credited once (the worse); two rooms at once — the second never counts', async () => {
  const dupe = await ensure('u-dupe1', 'Dupe');
  await ensure('u-dupeo', 'Other');
  await ref('uids/u-dupe2').set(dupe.pid);   // (the laptop restored the phone's card)
  const one = await seedRoom('slip', ['u-dupe1', 'u-dupe2', 'u-dupeo'], {}, { 'u-dupe1': 'Dupe', 'u-dupe2': 'Dupe', 'u-dupeo': 'Other' });
  const r1 = await report('u-dupe1', one);
  assert.equal(r1.status, 'counted');
  let st = await val(`pstats/${dupe.pid}`);
  assert.equal(st.g.slip.p, 1, 'one match, once');
  assert.ok(!st.g.slip.w, 'credited with the WORSE seat (2nd) — never the win the other seat took');
  // two rooms at once: room A ran from 5 min ago to now; room B (the laptop, another room) ended 1 min ago — inside A
  tick(60_000);
  const solo = await ensure('u-solo1', 'Solo');
  await ref('uids/u-solo2').set(solo.pid);
  await ensure('u-sa', 'Ann'); await ensure('u-sb', 'Bea');
  const a = await seedRoom('slip', ['u-sa', 'u-solo1'], {}, { 'u-sa': 'Ann', 'u-solo1': 'Solo' });
  await ref(`rooms/${a.code}/game/go`).set(clock - 300_000);
  const b = await seedRoom('slip', ['u-solo2', 'u-sb'], {}, { 'u-solo2': 'Solo', 'u-sb': 'Bea' });
  await ref(`rooms/${b.code}/night/${b.matchId}/at`).set(clock - 60_000);
  assert.equal((await report('u-sa', a)).status, 'counted');
  tick(60_000);
  const rb = await report('u-sb', b);
  assert.equal(rb.status, 'counted', 'the room itself counts');
  st = await val(`pstats/${solo.pid}`);
  assert.equal(st.g.slip.p, 1, 'Solo is credited for ONE of the two overlapping matches');
  assert.ok(Array.isArray(st.ov) && st.ov.length === 1 && st.ov[0].c === a.code, 'the counted window is kept');
  assert.ok((await val(`pstats/${(await val('uids/u-sb'))}`)).g.slip.p === 1, 'the other player in room B is credited as usual');
  tick(60_000);
});

test('admin: only ADMIN_PIDS, every action works and is audited', async () => {
  const boss = await ensure('u-boss', 'Boss');
  const target = await ensure('u-target', 'Cheater');
  await ensure('u-target2', 'Victim');
  const room = await seedRoom('slip', ['u-target', 'u-target2'], { dist: 9000 }, { 'u-target': 'Cheater', 'u-target2': 'Victim' });
  await report('u-target', room);
  tick();
  assert.deepEqual(await adminAction('u-boss', { action: 'whoami' }), { pid: boss.pid, admin: false });
  await rejects(adminAction('u-boss', { action: 'search', q: 'che' }), 403, 'not_admin');
  await rejects(adminAction('u-nobody', { action: 'player', pid: target.pid }), 403, 'not_admin');
  process.env.ADMIN_PIDS = `${boss.pid}`;
  try {
    assert.equal((await adminAction('u-boss', { action: 'whoami' })).admin, true);
    const found = (await adminAction('u-boss', { action: 'search', q: 'chea' })).players;
    assert.ok(found.some(p => p.pid === target.pid), 'by name prefix');
    assert.equal((await adminAction('u-boss', { action: 'search', q: `Cheater#${target.profile.t}` })).players[0].pid, target.pid, 'by tag');
    assert.equal((await adminAction('u-boss', { action: 'search', q: target.pid })).players[0].pid, target.pid, 'by id');
    let v = await adminAction('u-boss', { action: 'player', pid: target.pid });
    assert.ok(v.boards.some(b => b.b === 'slip-dist' && b.all.v === 9000));
    // remove a record (both periods)
    v = await adminAction('u-boss', { action: 'removeRecord', pid: target.pid, b: 'slip-dist' }, clock);
    assert.equal(await val(`lb/slip-dist/all/${target.pid}`), null);
    assert.equal(await val(`lb/slip-dist/${weekKey(clock)}/${target.pid}`), null);
    assert.equal((await val(`pstats/${target.pid}/b/slip-dist`)), null);
    // reset a career board
    assert.equal(await val(`lb/slip-wins/all/${target.pid}`), 1);
    await adminAction('u-boss', { action: 'resetBoard', pid: target.pid, b: 'slip-wins' }, clock);
    assert.equal(await val(`lb/slip-wins/all/${target.pid}`), null);
    assert.equal((await val(`pstats/${target.pid}/g/slip/w`)), null);
    // rename (no daily limit)
    await adminAction('u-boss', { action: 'rename', pid: target.pid, name: 'Renamed' }, clock);
    await adminAction('u-boss', { action: 'rename', pid: target.pid, name: 'Renamed2' }, clock + 10);
    assert.equal((await val(`profiles/${target.pid}`)).n, 'Renamed2');
    // hide: off every board; the player can't opt back in
    await adminAction('u-boss', { action: 'hide', pid: target.pid, on: true }, clock);
    assert.equal((await val(`profiles/${target.pid}`)).h, true);
    await profileAction('u-target', { action: 'show', on: true }, '', clock);
    assert.equal((await val(`profiles/${target.pid}`)).h, true, 'still hidden');
    tick();
    const r2 = await seedRoom('slip', ['u-target', 'u-target2'], { dist: 100 }, { 'u-target': 'Renamed2', 'u-target2': 'Victim' });
    await report('u-target', r2);
    assert.equal(await val(`lb/slip-dist/all/${target.pid}`), null, 'a hidden player\'s new results stay off the boards');
    await adminAction('u-boss', { action: 'hide', pid: target.pid, on: false }, clock);
    assert.ok(!(await val(`profiles/${target.pid}`)).h);
    assert.equal(await val(`lb/slip-dist/all/${target.pid}`), 100, 'unhidden: back on');
    const log = (await adminAction('u-boss', { action: 'audit' })).log;
    assert.deepEqual(log.slice(0, 6).map(l => l.act), ['unhide', 'hide', 'rename', 'rename', 'resetBoard', 'removeRecord']);
    assert.ok(log.every(l => l.by === boss.pid));
  } finally { process.env.ADMIN_PIDS = ''; }
});

// ---- the HTTP layer: real ID tokens from the auth emulator
async function signUp() {
  const r = await fetch(`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"returnSecureToken":true}' });
  return r.json();
}
function call(handler, { method = 'POST', url = '/', token, body } = {}) {
  return new Promise(resolve => {
    const req = { method, url, headers: token ? { authorization: `Bearer ${token}` } : {}, body: body || {} };
    const headers = {};
    const res = { statusCode: 200, setHeader: (k, v) => { headers[k.toLowerCase()] = v; }, end: t => resolve({ status: res.statusCode, headers, body: JSON.parse(t) }) };
    handler(req, res);
  });
}

test('HTTP: every call needs a valid ID token; the board is public and cacheable', async () => {
  clock = Date.now();
  const u = await signUp();
  assert.equal((await call(reportHandler, { body: { code: 'ABCD', matchId: 'x1' } })).status, 401);
  assert.equal((await call(reportHandler, { token: 'forged.token.here', body: { code: 'ABCD', matchId: 'x1' } })).status, 401);
  await ensure(u.localId, 'HTTPU');   // (a phone makes its profile when it joins — a report never mints one)
  await ensure('u-http2', 'HTTPV');   // (THE LOCKDOWN PASS — A3: two profiles make a match)
  const room = await seedRoom('cipher', [u.localId, 'u-http2']);
  const ok = await call(reportHandler, { token: u.idToken, body: { code: room.code, matchId: room.matchId } });
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  assert.equal(ok.body.status, 'counted');
  const b = await call(boardHandler, { method: 'GET', url: '/api/board?b=cipher-wins&p=all' });
  assert.equal(b.status, 200);
  assert.match(b.headers['cache-control'], /s-maxage/);
  assert.ok(b.body.rows.length > 0);
  assert.equal((await call(boardHandler, { method: 'GET', url: '/api/board?b=nope&p=all' })).status, 400);
  assert.equal((await call(boardHandler, { method: 'POST', url: '/api/board?b=cipher-wins' })).status, 400, 'POST is only REPORT');
  assert.equal((await call(boardHandler, { method: 'PUT', url: '/api/board?b=cipher-wins' })).status, 405);
  // LOBBY 2.0 A — REAL USERNAMES: the cached (CDN) response carries the USERNAME and nothing else of the player's — no profile id, no key,
  // no tag's digits; the row's keys exactly (n = the username)
  const text = JSON.stringify(b.body);
  const pid = await val(`uids/${u.localId}`);
  assert.ok(!text.includes(pid), 'no profile id in the public response');
  for (const r of b.body.rows) assert.deepEqual(Object.keys(r).sort(), ['a', 'c', 'cd', 'es', 'g', 'id', 'l', 'n', 'r', 'rank', 'tb', 'v']);   // (BNAME's t — the nickname's number — is gone; BOARD 2.0 A: + the slim card's display ids)
});

// ---- THE BOARD's PUBLIC NAMES — REAL USERNAMES (LOBBY 2.0 A; reverses BNAME's house nicknames — kept only to stand in for a rude name)
test('REAL USERNAMES: the username on every public row — never the pid, the key or the tag; the board id stable; the stand-in nicknames clean', async () => {
  for (const a of NICK_ADJ) for (const n of NICK_NOUN) assert.ok(!isOffensive(`${a} ${n}`) && !isOffensive(`${a}${n}`), `${a} ${n}`);
  assert.ok(NICK_ADJ.length * NICK_NOUN.length >= 200, '~200 nicknames');
  const names = { 'u-bn1': 'Margaret', 'u-bn2': 'Theodore', 'u-bn3': 'Bartholomew' };
  const ps = {};
  for (const [u, n] of Object.entries(names)) ps[u] = await ensure(u, n);
  tick();
  const room = await seedRoom('cipher', Object.keys(names), {}, names);
  await report('u-bn1', room);
  tick();
  clearBoardCache();
  const seen = [];
  for (const b of ['cipher-wins', 'cipher-score']) for (const p of ['week', 'all']) seen.push(await boardQuery({ b, p }, clock));
  const text = JSON.stringify(seen);
  for (const [u, n] of Object.entries(names)) {
    assert.ok(!text.includes(ps[u].pid), `${n}: no profile id`);
    assert.ok(ps[u].key && !text.includes(ps[u].key), `${n}: no key (the server keeps only its hash)`);
    assert.ok(!text.includes(`"t":"${ps[u].profile.t}"`) && !text.includes(`#${ps[u].profile.t}`), `${n}: no tag digits`);
    assert.equal(ps[u].profile.bid, boardId(ps[u].pid), 'the profile carries its board id');
    const rows = seen.flatMap(q => q.rows).filter(r => r.id === ps[u].profile.bid);
    if (u === 'u-bn1' || rows.length) assert.ok(rows.length, `${n} is on a board`);
    for (const row of rows) assert.equal(row.n, n, 'the username'), assert.equal(row.t, undefined, 'no tag');
  }
  // stable: the same board id on the next call and the next week
  clearBoardCache();
  assert.equal(boardId(ps['u-bn1'].pid), ps['u-bn1'].profile.bid);
  assert.match(ps['u-bn1'].profile.bid, /^[0-9a-f]{16}$/);
  const again = await ensure('u-bn1', 'Margaret');
  assert.equal(again.profile.bid, ps['u-bn1'].profile.bid);
});

test('BNAME: the 3-match floor — listed from the 3rd counted match (all games together), every game\'s boards at once', async () => {
  process.env.BOARD_MIN_MATCHES = '3';
  try {
    const me = await ensure('u-floor', 'Newcomer');
    await ensure('u-floor2', 'Pal');
    const names = { 'u-floor': 'Newcomer', 'u-floor2': 'Pal' };
    const listed = async b => { clearBoardCache(); const q = await boardQuery({ b, p: 'all' }, clock); return q.rows.some(r => r.id === me.profile.bid); };
    tick(60_000);
    let room = await seedRoom('slip', ['u-floor', 'u-floor2'], { dist: 4000 }, names);
    { const rr = await report('u-floor', room); assert.equal(rr.status, 'counted'); assert.ok(!rr.outcome.skip, JSON.stringify(rr.outcome)); }
    assert.equal(await val(`profiles/${me.pid}/m`), 1, 'the server counts the matches');
    assert.equal(await listed('slip-dist'), false, '1 match: not listed');
    assert.equal(await val(`lb/slip-dist/all/${me.pid}`), null, 'no board entry is written yet');
    tick(60_000);
    room = await seedRoom('golf', ['u-floor', 'u-floor2'], {}, names);
    { const rr = await report('u-floor', room); assert.equal(rr.status, 'counted'); assert.ok(!rr.outcome.skip, JSON.stringify(rr.outcome)); }
    const two = await profileAction('u-floor', { action: 'me' }, '', clock);
    assert.equal(two.profile.m, 2);
    assert.equal(two.profile.mm, 3, 'the client learns the floor (2 more → "1 MORE PLAY")');
    assert.equal(await listed('slip-dist'), false, '2 matches: not listed');
    tick(60_000);
    room = await seedRoom('cipher', ['u-floor', 'u-floor2'], {}, names);
    await report('u-floor', room);
    assert.equal(await val(`profiles/${me.pid}/m`), 3);
    assert.equal(await listed('cipher-wins') || await listed('cipher-score'), true, '3rd match: listed');
    assert.equal(await listed('slip-dist'), true, 'the earlier games\' boards go up at once');
    assert.ok(await val(`lb/golf-par9/all/${me.pid}`) != null, 'golf too');
    // an older profile without a stored count: taken from its stats
    await ref(`profiles/${me.pid}/m`).remove();
    assert.equal(await listed('slip-dist'), true, 'counted from pstats');
  } finally { process.env.BOARD_MIN_MATCHES = '1'; }
});

test('REPORT a row — stored for /admin with the real profile, limited per device + IP, admins only read it; the owner gets ONE push (LOBBY 2.0 A)', async () => {
  await ref('/').update({ flags: null, rl: null });
  const bad = await ensure('u-rep1', 'Suspect');
  const boss = await ensure('u-repboss', 'Boss');
  tick(60_000);
  await ensure('u-rep2', 'Witness');   // (THE LOCKDOWN PASS — A3)
  const room = await seedRoom('slip', ['u-rep1', 'u-rep2'], { dist: 9900 }, { 'u-rep1': 'Suspect', 'u-rep2': 'Witness' });
  await report('u-rep1', room);
  clearBoardCache();
  const id = bad.profile.bid;
  await rejects(flagRow({ b: 'slip-dist', id: 'nope', why: 'score' }, { ip: '9.9.9.1', now: clock }), 400, 'bad_report');
  await rejects(flagRow({ b: 'slip-dist', id, why: 'cheese' }, { ip: '9.9.9.1', now: clock }), 400, 'bad_report');
  await rejects(flagRow({ b: 'slip-dist', id: '0123456789abcdef', why: 'score' }, { ip: '9.9.9.1', now: clock }), 404, 'no_row');
  // LOBBY 2.0 A — THE REPORT PUSH: the owner's subscribed phone (a local receiver here — the emulators allow an http://127.0.0.1 endpoint)
  // gets ONE push for the reported row ("Name reported: …"), the second report within the hour none; a dead receiver never fails a report
  const { createServer } = await import('node:http'), C = await import('node:crypto');
  const hits = [];
  const rx = createServer((req, res) => { let n = 0; req.on('data', d => { n += d.length; }); req.on('end', () => { hits.push({ ttl: req.headers.ttl, enc: req.headers['content-encoding'], n }); res.writeHead(201).end(); }); });
  await new Promise(r => rx.listen(0, '127.0.0.1', r));
  const ua = C.createECDH('prime256v1'); ua.generateKeys();
  await ref('radio/push/subs/test').set({ endpoint: `http://127.0.0.1:${rx.address().port}/push`, keys: { p256dh: ua.getPublicKey().toString('base64url'), auth: C.randomBytes(16).toString('base64url') } });
  try {
    assert.deepEqual(await flagRow({ b: 'slip-dist', id, why: 'score', dev: 'device00001' }, { ip: '9.9.9.1', now: clock }), { ok: true });
    await flagRow({ b: 'slip-dist', id, why: 'name', dev: 'device00002' }, { ip: '9.9.9.2', now: clock });
    assert.equal(hits.length, 1, `ONE push for the row in the hour (${hits.length})`);
    assert.equal(hits[0].enc, 'aes128gcm', 'an encrypted Web Push');
    assert.ok((await val(`flags/${id}/pushedAt`)) === clock, 'the push is marked on the flag');
  } finally { rx.close(); await ref('radio/push').remove(); }
  const f = await val(`flags/${id}`);
  assert.equal(f.pid, bad.pid, 'the server keeps whose row it was');
  assert.equal(f.n, 2);
  assert.deepEqual(f.why, { score: 1, name: 1 });
  assert.deepEqual(f.b, { 'slip-dist': 2 });
  // per device: the 6th report in an hour from one device is refused (from new IPs each time)
  for (let i = 1; i < FLAG_LIMITS.devPerHour; i++) await flagRow({ b: 'slip-dist', id, why: 'score', dev: 'device00001' }, { ip: `8.8.8.${i}`, now: clock });
  await rejects(flagRow({ b: 'slip-dist', id, why: 'score', dev: 'device00001' }, { ip: '8.8.9.9', now: clock }), 429, 'report_limit');
  // per IP: new devices, one address
  for (let i = 1; i < FLAG_LIMITS.ipPerHour; i++) await flagRow({ b: 'slip-dist', id, why: 'score', dev: `devipx0000${i}` }, { ip: '9.9.9.2', now: clock });
  await rejects(flagRow({ b: 'slip-dist', id, why: 'score', dev: 'devipx00099' }, { ip: '9.9.9.2', now: clock }), 429, 'report_limit');
  // an hour later the device may report again
  assert.deepEqual(await flagRow({ b: 'slip-dist', id, why: 'score', dev: 'device00001' }, { ip: '7.7.7.7', now: clock + 3600_001 }), { ok: true });
  // the HTTP route (no sign-in)
  const viaHttp = await call(boardHandler, { method: 'POST', url: '/api/board', body: { action: 'report', b: 'slip-dist', id, why: 'score', dev: 'devhttp0001' } });
  assert.equal(viaHttp.status, 200, JSON.stringify(viaHttp.body));
  // /admin: admins only; the real name is there, the dismiss is audited
  await rejects(adminAction('u-repboss', { action: 'flags' }), 403, 'not_admin');
  process.env.ADMIN_PIDS = boss.pid;
  try {
    const { flags } = await adminAction('u-repboss', { action: 'flags' }, clock);
    const mine = flags.find(x => x.id === id);
    assert.equal(mine.player.n, 'Suspect');
    assert.deepEqual(mine.nick, { n: 'Suspect' }, 'the name the board shows (LOBBY 2.0 A: the username)');
    await adminAction('u-repboss', { action: 'hide', pid: bad.pid, on: true }, clock);
    clearBoardCache();
    assert.ok(!(await boardQuery({ b: 'slip-dist', p: 'all' }, clock)).rows.some(r => r.id === id), 'hidden from the boards');
    const after = await adminAction('u-repboss', { action: 'clearFlag', id }, clock);
    assert.ok(!after.flags.some(x => x.id === id), 'dismissed');
    await rejects(adminAction('u-repboss', { action: 'clearFlag', id: 'x' }, clock), 400, 'bad_id');
  } finally { process.env.ADMIN_PIDS = ''; }
});

// ---- errors from phones (api/log.js) and the admin's view of them
test('error log: grouped by error, rate-limited, readable and clearable by admins only', async () => {
  await ref('/').update({ errlog: null, rl: null });
  const now = Date.now();
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
  const android = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0 Mobile Safari/537.36';
  const err = { m: "TypeError: Cannot read properties of undefined (reading 'si')", s: 'js/games/pulse/view.js', l: 210, c: 14, k: 'at update (/js/games/pulse/view.js:210:14)', w: 'game:pulse/play' };
  assert.equal(await logErrors({ p: 'app', e: [err] }, { ip: '1.1.1.1', ua: iphone, now }), 1);
  assert.equal(await logErrors({ p: 'app', e: [err, { m: 'other', s: 'js/app.js', l: 3 }] }, { ip: '2.2.2.2', ua: android, now: now + 1 }), 2);
  const all = await val('errlog');
  assert.equal(Object.keys(all).length, 2, 'the same error from two phones is one entry');
  const e = all[errorSig(err)];
  assert.equal(e.n, 2);
  assert.deepEqual(e.d, { iPhone: 1, Android: 1 });
  assert.deepEqual(e.b, { Safari: 1, Chrome: 1 });
  assert.equal(e.w, 'game:pulse/play');
  // junk and oversized batches
  assert.equal(await logErrors({ e: 'nope' }, { ip: '3.3.3.3', now }), 0);
  assert.equal(await logErrors({ e: [{ m: '' }, null, 5] }, { ip: '3.3.3.3', now }), 0);
  // per-IP limit: 40 an hour
  const many = Array.from({ length: 10 }, (_, i) => ({ m: `spam ${i}x`, s: 'js/app.js', l: i }));
  let kept = 0;
  for (let i = 0; i < 6; i++) kept += await logErrors({ e: many }, { ip: '9.9.9.9', now: now + i });
  assert.equal(kept, 40);
  assert.equal(await logErrors({ e: [err] }, { ip: '9.9.9.9', now: now + 3_700_000 }), 1, 'an hour later it is allowed again');
  // HTTP: no sign-in needed; a text/plain beacon body works; too big is refused
  const r = await call(logHandler, { body: JSON.stringify({ p: 'board', e: [{ m: 'from the board', s: 'js/board/view.js', l: 1 }] }) });
  assert.equal(r.status, 200);
  assert.equal(r.body.kept, 1);
  const big = await new Promise(resolve => {
    const res = { statusCode: 200, setHeader() {}, end: t => resolve({ status: res.statusCode, body: JSON.parse(t) }) };
    logHandler({ method: 'POST', url: '/', headers: { 'content-length': '50000' }, body: '{}' }, res);
  });
  assert.equal(big.status, 413);
  // the admin side
  const boss = await ensure('u-errboss', 'ErrBoss');
  await rejects(adminAction('u-errboss', { action: 'errors' }), 403, 'not_admin');
  process.env.ADMIN_PIDS = boss.pid;
  try {
    let list = (await adminAction('u-errboss', { action: 'errors' }, now + 3_800_000)).errors;
    assert.ok(list.length >= 3);
    assert.ok(list[0].last >= list[list.length - 1].last, 'newest first');
    assert.ok(list.some(x => x.p === 'board'));
    const sig = errorSig(err);
    list = (await adminAction('u-errboss', { action: 'clearErrors', sig }, now)).errors;
    assert.ok(!list.some(x => x.sig === sig), 'one cleared');
    await rejects(adminAction('u-errboss', { action: 'clearErrors', sig: '../profiles' }), 400, 'bad_sig');
    // entries quiet for 30 days are pruned when the list is read
    list = (await adminAction('u-errboss', { action: 'errors' }, now + 31 * DAY)).errors;
    assert.equal(list.length, 0);
    assert.equal(await val('errlog'), null);
    await logErrors({ e: [err] }, { ip: '4.4.4.4', now });
    list = (await adminAction('u-errboss', { action: 'clearErrors' }, now)).errors;
    assert.equal(list.length, 0, 'all cleared');
    assert.equal((await adminAction('u-errboss', { action: 'audit' })).log[0].act, 'clearErrors');
  } finally { process.env.ADMIN_PIDS = ''; }
});

// ---- FR7 FIXES C2 — THE SUPPORTED FLOOR: a below-floor browser's BOOT HANG (the bot's Mac Chrome 83) + its own 'old' note are COUNTED
// (logstats/old — /admin's STATS line), never stored as reports; a current browser's BOOT HANG is stored as before; ≤ 3 an hour per IP
test('old browsers: counted on one line, never a BOOT HANG; a current browser still reports', async () => {
  await ref('/').update({ phonelog: null, rl: null, logstats: null });
  const now = Date.UTC(2026, 10, 13, 10, 54);
  const bot = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/83.0.4103.97 Safari/537.36';
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1';
  assert.equal(await logReport({ p: 'report', r: { kind: 'boot', text: 'THE BOOT HUNG — the app’s module graph failed to load' } }, { ip: '7.7.7.1', ua: bot, now }), 1);
  assert.equal(await logReport({ p: 'report', r: { kind: 'old', text: 'AN OLD BROWSER (Chrome 83 < 92)' } }, { ip: '7.7.7.1', ua: bot, now: now + 1 }), 1);
  assert.equal(await val('phonelog'), null, 'nothing stored as a report');
  assert.deepEqual(await val('logstats/old'), { n: 2, last: now + 1 });
  let more = 0; for (let i = 0; i < 5; i++) more += await logReport({ r: { kind: 'old', text: 'x' } }, { ip: '7.7.7.1', ua: bot, now: now + 10 + i });
  assert.equal(more, 1, '3 an hour per IP');
  assert.equal(await logReport({ p: 'report', r: { kind: 'boot', text: 'THE BOOT HUNG — no reveal after 12 s on screen' } }, { ip: '7.7.7.2', ua: iphone, now }), 1);
  const all = Object.values(await val('phonelog'));
  assert.equal(all.length, 1); assert.equal(all[0].kind, 'boot');
  await ref('/').update({ phonelog: null, rl: null, logstats: null });
});

// ---- CITY A — THE QUIET COUNTS: 'gone' (a room write refused after the phone had left / lost the host / seen the room close — item 6) +
// 'ext' (a browser extension's error — item 28) are COUNTED on one line each (logstats/{kind}), never a row; /admin's errors carries them
test('THE QUIET COUNTS: gone + ext counted (≤ 3 an hour per IP + kind), never a row; /admin errors action returns them', async () => {
  await ref('/').update({ phonelog: null, rl: null, logstats: null });
  const now = Date.UTC(2026, 10, 14, 21);
  const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1';
  assert.equal(await logReport({ p: 'report', r: { kind: 'gone', text: 'gone' } }, { ip: '8.8.8.1', ua, now }), 1);
  assert.equal(await logReport({ p: 'report', r: { kind: 'ext', text: 'ext' } }, { ip: '8.8.8.1', ua, now: now + 1 }), 1);
  let more = 0; for (let i = 0; i < 5; i++) more += await logReport({ r: { kind: 'gone', text: 'gone' } }, { ip: '8.8.8.1', ua, now: now + 10 + i });
  assert.equal(more, 2, '3 an hour per IP for a kind');
  assert.equal(await val('phonelog'), null, 'never stored as a report row');
  assert.deepEqual(await val('logstats/gone'), { n: 3, last: now + 11 });
  assert.deepEqual(await val('logstats/ext'), { n: 1, last: now + 1 });
  const boss = await ensure('u-quietboss', 'QuietBoss');
  process.env.ADMIN_PIDS = boss.pid;
  try {
    const r = await adminAction('u-quietboss', { action: 'errors' }, now + 60_000);
    assert.equal(r.quiet.gone.n, 3); assert.equal(r.quiet.ext.n, 1); assert.equal(r.quiet.old.n, 0);
  } finally { process.env.ADMIN_PIDS = ''; }
  await ref('/').update({ phonelog: null, rl: null, logstats: null });
});

// ---- 9e — SEND REPORT + the hang watch (api/log.js#logReport) and the admin's view of them
test('phone reports: stored as plain text, rate-limited, newest 40 kept, admins only', async () => {
  await ref('/').update({ phonelog: null, rl: null });
  const now = Date.UTC(2026, 9, 28, 3);
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
  assert.equal(cleanReport(null), null);
  assert.equal(cleanReport({ text: '   ' }), null);
  assert.deepEqual(cleanReport({ kind: 'weird', text: 'x' }), { kind: 'tap', text: 'x' });
  assert.equal(cleanReport({ kind: 'hang', text: 'y'.repeat(99_999) }).text.length, REPORT_LIMITS.text);
  assert.equal(await logReport({ p: 'report', r: { kind: 'hang', text: 'THE MAIN THREAD STOPPED' } }, { ip: '5.5.5.5', ua: iphone, now }), 1);
  const all = Object.values(await val('phonelog'));
  assert.equal(all.length, 1);
  assert.equal(all[0].kind, 'hang'); assert.equal(all[0].d, 'iPhone'); assert.equal(all[0].text, 'THE MAIN THREAD STOPPED');
  // 8 an hour per IP
  let kept = 0; for (let i = 0; i < 12; i++) kept += await logReport({ r: { text: `r${i}` } }, { ip: '6.6.6.6', now: now + i });
  assert.equal(kept, REPORT_LIMITS.ipPerHour);
  // HTTP: the same endpoint as the errors, a report body
  const r = await call(logHandler, { body: JSON.stringify({ p: 'report', r: { kind: 'tap', text: 'SEND REPORT' } }) });
  assert.equal(r.status, 200); assert.equal(r.body.kept, 1);
  const boss = await ensure('u-repboss', 'RepBoss');
  await rejects(adminAction('u-repboss', { action: 'reports' }), 403, 'not_admin');
  process.env.ADMIN_PIDS = boss.pid;
  try {
    let list = (await adminAction('u-repboss', { action: 'reports' })).reports;
    assert.ok(list.length >= 9 && list[0].at >= list[list.length - 1].at, 'newest first');
    list = (await adminAction('u-repboss', { action: 'clearReports', id: list[0].id })).reports;
    assert.ok(list.length >= 8);
    await rejects(adminAction('u-repboss', { action: 'clearReports', id: '../profiles' }), 400, 'bad_id');
    list = (await adminAction('u-repboss', { action: 'clearReports' })).reports;
    assert.equal(list.length, 0);
  } finally { process.env.ADMIN_PIDS = ''; }
});

test('CITY 2.0 preview panel: cityLive / cityClear — admins only, validated plain values, one public node, audited', async () => {
  await ref('city2').remove();
  const boss = await ensure('u-cityboss', 'CityBoss');
  await ensure('u-cityguest', 'CityGuest');
  const st = { force: ['drones', 'aurora'], text: 'happy birthday', show: 'heart', when: '2026-10-24T23:00', speed: 20, wx: 'rain' };
  await rejects(adminAction('u-cityboss', { action: 'cityLive', state: st }), 403, 'not_admin');
  await rejects(adminAction('u-cityguest', { action: 'cityClear' }), 403, 'not_admin');
  assert.equal(await val('city2/live'), null, 'nothing written by a non-admin');
  process.env.ADMIN_PIDS = boss.pid;
  try {
    const now = Date.now();
    const r = await adminAction('u-cityboss', { action: 'cityLive', state: st, mins: 45 }, now);
    const live = await val('city2/live');
    assert.deepEqual(live, r.live);
    assert.equal(live.startAt, now); assert.equal(live.until, now + 45 * 60_000); assert.equal(live.by, boss.pid);
    // (POLISH 4: the drone show is a MESSAGE now — no shapes: its `show` is no longer one of its inputs, so it's dropped, never stored)
    assert.deepEqual(live.state, { force: ['drones', 'aurora'], text: 'HAPPY BIRTHDAY', when: '2026-10-24T23:00', speed: 20, wx: 'rain' });
    assert.equal(live.params.force, 'drones,aurora'); assert.equal(live.params.speed, '20');
    assert.match(live.label, /DRONE SHOW “HAPPY BIRTHDAY” · AURORA/);
    // (C2 — THE PANEL'S DELAY: startAt pushed by 0–10 s, `until` counted from it; anything else refused)
    { const d = (await adminAction('u-cityboss', { action: 'cityLive', state: { wx: 'snow' }, mins: 15, delay: 3 }, now)).live;
      assert.equal(d.startAt, now + 3000); assert.equal(d.until, now + 3000 + 15 * 60_000); }
    await rejects(adminAction('u-cityboss', { action: 'cityLive', state: { wx: 'snow' }, delay: 60 }), 400, 'bad_delay');
    await rejects(adminAction('u-cityboss', { action: 'cityLive', state: { wx: 'snow' }, delay: 1.5 }), 400, 'bad_delay');
    // the default is 30 minutes; anything the registry doesn't know is refused, nothing half-written
    assert.equal((await adminAction('u-cityboss', { action: 'cityLive', state: { force: ['banner'], text: 'HI' } }, now)).live.until, now + 30 * 60_000);
    await rejects(adminAction('u-cityboss', { action: 'cityLive', state: { force: ['banner', '<img src=x>'] } }), 400, 'bad_state');
    await rejects(adminAction('u-cityboss', { action: 'cityLive', state: { force: ['banner'], when: 'tomorrow' } }), 400, 'bad_state');
    await rejects(adminAction('u-cityboss', { action: 'cityLive', state: { wx: 'rain' }, mins: 9999 }), 400, 'bad_mins');
    await rejects(adminAction('u-cityboss', { action: 'cityLive', state: {} }), 400, 'empty_state');
    await rejects(adminAction('u-cityboss', { action: 'cityLive', state: 'force=banner' }), 400, 'empty_state');
    assert.equal((await val('city2/live')).state.text, 'HI', 'the refused calls left the last good state');
    assert.deepEqual(await adminAction('u-cityboss', { action: 'cityClear' }), { live: null });
    assert.equal(await val('city2/live'), null);
    const log = (await adminAction('u-cityboss', { action: 'audit' })).log.filter(l => l.by === boss.pid).map(l => l.act);
    assert.deepEqual(log.slice(0, 3), ['cityClear', 'cityLive', 'cityLive'], 'every send + the clear in the audit log');
  } finally { process.env.ADMIN_PIDS = ''; }
});

// CONN — the public read of EVERYONE's preview: GET /api/admin?live=1 (no sign-in, edge-cached 15 s) instead of a database socket
test('CONN: GET /api/admin?live=1 — city2/live for any visitor, edge-cached, only the fields a phone plays, nothing else by GET', async () => {
  const call = url => new Promise(resolve => {
    const h = {};
    const res = { statusCode: 200, setHeader(k, v) { h[k.toLowerCase()] = v; }, end: b => resolve({ code: res.statusCode, h, body: b ? JSON.parse(b) : null }) };
    adminHandler({ method: 'GET', url, headers: {} }, res);
  });
  await ref('city2').remove();
  { const r = await call('/api/admin?live=1');
    assert.equal(r.code, 200); assert.equal(r.body.live, null); assert.ok(Math.abs(r.body.at - Date.now()) < 5000, 'the server time it was read');
    // (CITY H2 — THE GAMES LIST ORDER: the playable games' ORDER only — every playable id once, no counts; worked once a streak day)
    assert.deepEqual([...r.body.order].sort(), ['borderline', 'ccsolo', 'freefall', 'glowany', 'highrise', 'holdem', 'jaywalk', 'overclock', 'prism', 'sideways'], `the order (THE GO-LIVE: + HIGH RISE · + FREEFALL) (${JSON.stringify(r.body.order)})`);
    const stored = await val('progress/gameOrder'); assert.deepEqual(stored.order, r.body.order); assert.match(stored.day, /^d\d{8}$/);
    assert.equal(r.h['cache-control'], LIVE_CACHE); assert.match(LIVE_CACHE, /s-maxage=\d+/); assert.match(LIVE_CACHE, /public/); }
  const now = Date.now();
  await ref('city2/live').set({ v: 1, kind: 'preview', state: { force: ['banner'], text: 'HI ALL' }, params: { force: 'banner' }, label: 'secret label', startAt: now, until: now + 60_000, by: 'ptest00000000' });
  { const r = await call('/api/admin?live=1');
    assert.deepEqual(r.body.live, { state: { force: ['banner'], text: 'HI ALL' }, startAt: now, until: now + 60_000, by: 'owner' });
    assert.ok(!JSON.stringify(r.body).includes('ptest00000000'), 'FR6 FIXES A (C5): the admin profile id never in the public response');
    assert.ok(!JSON.stringify(r.body).includes('secret label'), 'the label stays private'); }
  // a finished preview reads as nothing (the phones go back to the real city)
  await ref('city2/live').update({ until: now - 1 });
  assert.equal((await call('/api/admin?live=1')).body.live, null);
  // GET does nothing else: no actions, no admin reads, never cached when refused
  { const r = await call('/api/admin?action=stats'); assert.equal(r.code, 400); assert.equal(r.h['cache-control'], 'no-store'); }
  { const r = await new Promise(resolve => { const res = { statusCode: 200, setHeader() {}, end: b => resolve({ code: res.statusCode, body: JSON.parse(b) }) }; adminHandler({ method: 'PUT', url: '/api/admin', headers: {} }, res); });
    assert.equal(r.code, 405); }
  await ref('city2').remove();
});

// CITY CONTROLS A — THE RADIO (api/_lib/radio.js): the ROLE per action, the jack + the audience allowed, the dark, ONE at a time per lane
// (the owner first), the crew's limits, the deliveries (the city through the cached GET, a room through its node), STOP, CLEAR ALL, the
// billboard, the dial, the record + the audit log — and a nobody refused at every action, nothing written
test('CITY CONTROLS A — THE RADIO: roles per action, the dark, one at a time, the crew limits, delivery, the record + the audit', async () => {
  await ref('/').update({ radio: null, here: null, 'city2/showcase': null });
  const boss = await ensure('u-radioboss', 'RadioBoss');
  const pal = await ensure('u-radiopal', 'RadioPal');
  await ensure('u-radiokid', 'RadioKid');
  const NIGHT_T = Date.UTC(2026, 10, 3, 3, 0, 0), DAY_T = Date.UTC(2026, 10, 3, 17, 0, 0);   // (Nov 2, 10 pm + Nov 3, noon — Eastern)
  // a NOBODY: no radio, every action refused, nothing written
  for (const a of ['radioState', 'radioFire', 'radioStop', 'radioClearAll', 'radioBoard', 'radioDial', 'radioRooms']) await rejects(adminAction('u-radiokid', { action: a, jack: 'ufo', aud: 'everyone', level: 'low', lines: ['HI'] }, NIGHT_T), 403, 'not_radio');
  assert.deepEqual(await adminAction('u-radiokid', { action: 'radioWho' }), { role: null });
  assert.equal(await val('radio/q'), null, 'a nobody wrote nothing');
  assert.equal(await val('city2/showcase'), null);
  process.env.ADMIN_PIDS = boss.pid;
  try {
    assert.deepEqual(await adminAction('u-radioboss', { action: 'radioWho' }), { role: 'owner' });
    // THE DESK's jacks come FROM THE TIMETABLE (14 now — no yacht until it exists); the UFO greyed by day with its "after dark — at …"
    { const st = await adminAction('u-radioboss', { action: 'radioState' }, DAY_T);
      assert.equal(st.role, 'owner'); assert.ok(st.jacks.length >= 14 && st.jacks.some(j => j.id === 'billboard') && !st.jacks.some(j => j.id === 'yacht'));
      const ufo = st.jacks.find(j => j.id === 'ufo'); assert.equal(ufo.run.ok, false); assert.match(ufo.run.note, /AFTER DARK ONLY — AT \d/); }
    await rejects(adminAction('u-radioboss', { action: 'radioFire', jack: 'ufo', aud: 'everyone' }, DAY_T), 409, 'cant_now');
    // by night: on its way (AMBER) for the city's 10 s lead (THE LOBBY GETS IT LIVE — was ~45 s); the next legendary WAITS its turn; a skywrite (another lane) doesn't
    const a = (await adminAction('u-radioboss', { action: 'radioFire', jack: 'ufo', aud: 'everyone' }, NIGHT_T)).moment;
    assert.equal(a.at, NIGHT_T + 10_000); assert.equal(a.until, a.at + 40_000); assert.equal(a.state, 'q');
    const b = (await adminAction('u-radioboss', { action: 'radioFire', jack: 'tr3b', aud: 'everyone' }, NIGHT_T + 1000)).moment;
    assert.equal(b.at, a.until + 4000, 'the second legendary waits its turn');
    const w = (await adminAction('u-radioboss', { action: 'radioFire', jack: 'skywrite', aud: 'everyone', text: 'happy birthday', colour: '2ee6ff' }, NIGHT_T + 2000)).moment;
    assert.equal(w.at, NIGHT_T + 2000 + 10_000, 'a sky message is its own lane'); assert.equal(w.text, 'HAPPY BIRTHDAY');
    await rejects(adminAction('u-radioboss', { action: 'radioFire', jack: 'banner', aud: 'everyone', text: 'what the fuck' }, NIGHT_T), 400, 'words_words');
    await rejects(adminAction('u-radioboss', { action: 'radioFire', jack: 'banner', aud: 'everyone', text: 'X'.repeat(30) }, NIGHT_T), 400, 'words_long');
    await rejects(adminAction('u-radioboss', { action: 'radioFire', jack: 'nope', aud: 'everyone' }, NIGHT_T), 400, 'bad_jack');
    await rejects(adminAction('u-radioboss', { action: 'radioFire', jack: 'ufo', aud: 'mars' }, NIGHT_T), 400, 'bad_audience');
    // THE CITY's delivery: the cached GET carries the city's moments — never who fired them
    { const { cityLiveNow } = await import('../../api/admin.js'); const r = await cityLiveNow(NIGHT_T + 3000);
      const ids = r.radio.moments.map(m => m.id); assert.ok(ids.includes(a.id) && ids.includes(b.id) && ids.includes(w.id));
      assert.ok(!JSON.stringify(r.radio).includes(boss.pid), 'no profile id in public'); assert.equal(r.radio.moments.find(m => m.id === a.id).by, 'owner'); }
    // JUST ME: a preview on his phone — queued for his desk, never public, never a sighting
    const me = (await adminAction('u-radioboss', { action: 'radioFire', jack: 'blackbird', aud: 'me' }, NIGHT_T)).moment;
    assert.equal(me.at, NIGHT_T + 600);
    { const { cityLiveNow } = await import('../../api/admin.js'); assert.ok(!(await cityLiveNow(NIGHT_T + 3000)).radio.moments.some(m => m.id === me.id)); }
    assert.equal((await val(`radio/fired/${me.id}`)).sight, false); assert.equal((await val(`radio/fired/${a.id}`)).sight, true);
    // ONE ROOM: its node, ~2 s; a closed room refused
    await ref('rooms/RDIO').set({ meta: { hostId: 'u-radiopal', status: 'lobby', createdAt: NIGHT_T, activeAt: NIGHT_T }, players: { 'u-radiopal': { name: 'JESSICA', color: 'cyan', avatar: 'bolt', joinedAt: 1 } } });
    const rm = (await adminAction('u-radioboss', { action: 'radioFire', jack: 'balloons', aud: 'room', room: 'RDIO' }, NIGHT_T)).moment;
    assert.equal(rm.at, NIGHT_T + 2000); assert.equal((await val(`rooms/RDIO/radio/${rm.id}`)).jack, 'balloons');
    await rejects(adminAction('u-radioboss', { action: 'radioFire', jack: 'balloons', aud: 'room', room: 'NONE' }, NIGHT_T), 404, 'no_room');
    // BNAME: none of the room's players' typed names in the sky
    await rejects(adminAction('u-radioboss', { action: 'radioFire', jack: 'banner', aud: 'room', room: 'RDIO', text: 'HI JESSICA' }, NIGHT_T), 400, 'words_name');
    assert.deepEqual((await adminAction('u-radioboss', { action: 'radioRooms' }, NIGHT_T)).rooms.find(r => r.code === 'RDIO'), { code: 'RDIO', players: 1, online: 0, status: 'lobby', game: null });
    // THE LOBBY GETS IT LIVE (Nov 12 night): EVERYONE's moment ALSO into every OPEN room (the LOBBY ONLY shape) — 10 s ahead; STOP reaches the copies
    await ref('rooms/LIVA').set({ meta: { hostId: 'h1', status: 'lobby', createdAt: NIGHT_T, activeAt: NIGHT_T }, players: { h1: { name: 'A', color: 'cyan', avatar: 'bolt', joinedAt: 1 } } });
    await ref('rooms/LIVB').set({ meta: { hostId: 'h2', status: 'playing', createdAt: NIGHT_T, activeAt: NIGHT_T }, players: { h2: { name: 'B', color: 'cyan', avatar: 'bolt', joinedAt: 1 } } });
    await ref('rooms/OLDR').set({ meta: { hostId: 'h3', status: 'lobby', createdAt: NIGHT_T - 7200e3, activeAt: NIGHT_T - 7200e3 }, players: { h3: { name: 'C', color: 'cyan', avatar: 'bolt', joinedAt: 1 } } });
    const cw = (await adminAction('u-radioboss', { action: 'radioFire', jack: 'banner', aud: 'everyone', text: 'game night' }, NIGHT_T + 3000)).moment;
    { const A = await val(`rooms/LIVA/radio/${cw.id}`), B = await val(`rooms/LIVB/radio/${cw.id}`), R0 = await val(`rooms/RDIO/radio/${cw.id}`);
      assert.ok(A && B && R0, 'every open room has its copy (a lobby + a room mid-match + RDIO)');
      { const pm = (await import('../../js/core/harbor-radio.js')).publicMoment(cw.id, await val(`radio/q/${cw.id}`)), id = pm.id; delete pm.id; for (const k of Object.keys(pm)) if (pm[k] == null) delete pm[k];   // (the database keeps no nulls; the id is the key)
        assert.ok(id === cw.id); assert.deepEqual({ ...A, id: undefined }, { ...pm, id: undefined }, "the LOBBY ONLY moments' public shape"); }
      assert.equal(A.at, cw.at); assert.ok(cw.at >= NIGHT_T + 3000 + 10_000, `never sooner than the 10 s lead (behind the words lane's skywrite here: +${cw.at - NIGHT_T - 3000} ms)`);
      assert.equal(await val('rooms/OLDR/radio'), null, 'a room idle > 1 h gets none');
      assert.ok(!JSON.stringify(A).includes(boss.pid), 'no profile id in the copies'); }
    await adminAction('u-radioboss', { action: 'radioStop', id: cw.id }, NIGHT_T + 4000);
    for (const code of ['LIVA', 'LIVB', 'RDIO']) { const x = await val(`rooms/${code}/radio/${cw.id}`); assert.equal(x.state, 'stopped', `${code}: STOP reached the copy`); assert.ok(x.until <= NIGHT_T + 4000); }
    await ref('rooms/LIVB').remove();
    const cw2 = (await adminAction('u-radioboss', { action: 'radioFire', jack: 'skywrite', aud: 'everyone', text: 'hello', colour: '2ee6ff' }, NIGHT_T + 4500)).moment;
    await adminAction('u-radioboss', { action: 'radioStop', id: cw2.id }, NIGHT_T + 4600);
    assert.equal(await val('rooms/LIVB'), null, 'a room closed since: STOP never writes a stray node there');
    await ref('rooms/LIVA').remove(); await ref('rooms/OLDR').remove();
    // STOP + CLEAR ALL
    await adminAction('u-radioboss', { action: 'radioStop', id: b.id }, NIGHT_T + 5000);
    assert.equal((await val(`radio/q/${b.id}`)).state, 'stopped');
    // THE DIAL + THE BILLBOARD
    assert.deepEqual(await adminAction('u-radioboss', { action: 'radioDial', level: 'normal' }), { showcase: 'normal' });
    await rejects(adminAction('u-radioboss', { action: 'radioDial', level: 'max' }), 400, 'bad_level');
    const msg = (await adminAction('u-radioboss', { action: 'radioBoard', lines: ['game night', '8 pm'], local: { h: 19, mi: 45 }, repeat: { dows: [5] } }, NIGHT_T)).message;
    assert.deepEqual(msg.lines, ['GAME NIGHT', '8 PM']); assert.deepEqual(msg.repeat, { dows: [5] });
    await rejects(adminAction('u-radioboss', { action: 'radioBoard', lines: ['THIS LINE IS FAR TOO LONG', 'X'] }, NIGHT_T), 400, 'words_long');
    { const { cityLiveNow } = await import('../../api/admin.js'); const r = await cityLiveNow(NIGHT_T + 3000); assert.equal(r.radio.showcase, 'normal'); assert.equal(r.radio.board[0].lines[0], 'GAME NIGHT'); }
    // THE CREW (CC-B grants it; the role is checked now): room only, its 11 jacks, in the room its phone is in, the limits
    await ref(`radio/crew/${pal.pid}`).set({ at: NIGHT_T, by: boss.pid });
    assert.deepEqual(await adminAction('u-radiopal', { action: 'radioWho' }), { role: 'crew' });
    { const st = await adminAction('u-radiopal', { action: 'radioState', room: 'RDIO' }, NIGHT_T); assert.equal(st.jacks.length, 11); assert.ok(!st.board && !st.rooms, 'no queue, no rooms list for the crew'); }
    await rejects(adminAction('u-radiopal', { action: 'radioFire', jack: 'party', aud: 'room', room: 'RDIO' }, NIGHT_T), 403, 'not_your_jack');
    await rejects(adminAction('u-radiopal', { action: 'radioFire', jack: 'billboard', aud: 'room', room: 'RDIO' }, NIGHT_T), 403, 'not_your_jack');
    await rejects(adminAction('u-radiopal', { action: 'radioFire', jack: 'ufo', aud: 'everyone' }, NIGHT_T), 403, 'not_your_audience');
    await rejects(adminAction('u-radiopal', { action: 'radioDial', level: 'low' }), 403, 'not_owner');
    await rejects(adminAction('u-radiopal', { action: 'radioBoard', lines: ['HI'] }), 403, 'not_owner');
    await rejects(adminAction('u-radiopal', { action: 'radioStop', id: a.id }, NIGHT_T), 403, 'not_yours');
    await ref('rooms/OTHR').set({ meta: { hostId: 'x', status: 'lobby', createdAt: NIGHT_T, activeAt: NIGHT_T }, players: { x: { name: 'X', color: 'cyan', avatar: 'bolt', joinedAt: 1 } } });
    await rejects(adminAction('u-radiopal', { action: 'radioFire', jack: 'ufo', aud: 'room', room: 'OTHR' }, NIGHT_T), 403, 'not_in_room');
    const c1 = (await adminAction('u-radiopal', { action: 'radioFire', jack: 'flyby', aud: 'room', room: 'RDIO' }, NIGHT_T + 10_000)).moment;
    assert.ok(c1.at >= NIGHT_T + 12_000);
    await rejects(adminAction('u-radiopal', { action: 'radioFire', jack: 'blackbird', aud: 'room', room: 'RDIO' }, NIGHT_T + 20_000), 429, 'cooldown');
    // the OWNER goes first: his room moment jumps ahead of the crew's waiting one
    const own = (await adminAction('u-radioboss', { action: 'radioFire', jack: 'ufo', aud: 'room', room: 'RDIO' }, NIGHT_T + 10_500)).moment;
    { const moved = await val(`radio/q/${c1.id}`); assert.ok(own.at <= moved.at, 'the owner first'); assert.ok(moved.at >= own.until, `the crew's flyby moved behind (${moved.at} vs ${own.until})`); }
    // each legendary ≤ 3 a night: at the limit the jack says so
    const night = (await import('../../js/core/harbor-radio.js')).nightKey(NIGHT_T, 'America/Detroit');
    await ref(`radio/limits/RDIO/${night}`).set({ counts: { legend: 3 }, lastEnd: 0 });
    try { await adminAction('u-radiopal', { action: 'radioFire', jack: 'ufo', aud: 'room', room: 'RDIO' }, NIGHT_T + 900_000); assert.fail('over the limit'); }
    catch (e) { assert.equal(e.status, 429); assert.equal(e.code, 'limit'); assert.match(e.message, /THAT'S ENOUGH UFOS FOR TONIGHT/); }
    // CLEAR ALL (the owner): his running + waiting moments stop, the billboard empties; the crew's stay
    await adminAction('u-radioboss', { action: 'radioClearAll' }, NIGHT_T + 6000);
    assert.equal((await val(`radio/q/${a.id}`)).state, 'stopped'); assert.equal(await val('radio/board'), null);
    assert.notEqual((await val(`radio/q/${c1.id}`)).state, 'stopped', 'the crew’s own moment is theirs');
    await rejects(adminAction('u-radiopal', { action: 'radioClearAll' }), 403, 'not_owner');
    // THE AUDIT: every action — who, what, the words
    const log = (await adminAction('u-radioboss', { action: 'audit', limit: 60 })).log.filter(l => /^radio/.test(l.act));
    for (const act of ['radioFire', 'radioStop', 'radioDial', 'radioBoard', 'radioClearAll']) assert.ok(log.some(l => l.act === act), act);
    assert.ok(log.some(l => l.act === 'radioFire' && /HAPPY BIRTHDAY/.test(l.b)), 'the words in the log');
    assert.ok(log.some(l => l.by === pal.pid && l.role === 'crew'), 'the crew in the log');
  } finally { process.env.ADMIN_PIDS = ''; await ref('/').update({ radio: null, 'rooms/RDIO': null, 'rooms/OTHR': null, 'city2/showcase': null }); }
});


// (FR7 FIXES B: the room has its activeAt — every room has had one since FR7 FIXES A's C3 rule; STATS reads the live rooms by it — C5)
test('admin stats: live rooms, games, players and busiest times from the real nodes', async () => {
  const boss = await ensure('u-statboss', 'StatBoss');
  await rejects(adminAction('u-statboss', { action: 'stats' }), 403, 'not_admin');
  const now = Date.now();
  await ref('rooms/STAT').set({ meta: { hostId: 'u-s1', status: 'playing', createdAt: now - 600_000, activeAt: now - 60_000 }, players: { 'u-s1': { name: 'A' }, 'u-s2': { name: 'B' } }, presence: { 'u-s1': { online: true }, 'u-s2': { online: true } }, game: { id: 'golf', phase: 'play' } });
  process.env.ADMIN_PIDS = boss.pid;
  try {
    const S = await adminAction('u-statboss', { action: 'stats', fresh: true }, now);
    assert.ok(S.live.rooms >= 1 && S.live.online >= 2);
    assert.ok(S.live.playing.golf >= 1);
    assert.ok(!JSON.stringify(S.live).includes('STAT'), 'no room codes');
    assert.ok(S.totals.matches > 0, 'the matches counted by the tests above');
    assert.ok(S.totals.players > 0);
    assert.equal(S.games.daily.length, 30);
    assert.equal(S.times.grid.length, 7);
    assert.ok(Object.values(S.games.all).reduce((a, b) => a + b, 0) > 0, 'gplay counts');
  } finally { process.env.ADMIN_PIDS = ''; await ref('rooms/STAT').remove(); }
});

// ---- live weather (api/sky.js): the visitor's area from Vercel's headers, rounded; Open-Meteo cached per area
test('sky: weather for the visitor\'s rounded area, cached 15 minutes, nothing without a location', async () => {
  clearSkyCache();
  await ref('wx').remove();
  let calls = 0;
  const fetcher = async url => { calls++; assert.match(url, /latitude=43&longitude=-85\.5/); return { ok: true, json: async () => ({ current: { weather_code: 95, cloud_cover: 100, wind_speed_10m: 9.1, wind_direction_10m: 260, temperature_2m: 18.4, visibility: 12000 } }) }; };
  const req = { url: '/api/sky', headers: { 'x-vercel-ip-latitude': '42.9634', 'x-vercel-ip-longitude': '-85.6681', 'x-vercel-ip-city': 'Grand%20Rapids' } };
  const place = placeOf(req);
  assert.deepEqual([place.lat, place.lon, place.city], [43, -85.5, 'Grand Rapids']);
  const now = Date.now();
  const a = await skyFor(place, { now, fetcher });
  assert.equal(a.kind, 'storm');
  assert.equal(a.storm, 1);
  assert.equal(a.city, 'Grand Rapids');
  await skyFor(place, { now: now + 60_000, fetcher });
  assert.equal(calls, 1, 'the same area within 15 minutes: no second request');
  const stored = await val(`wx/${place.key}`);
  assert.equal(stored.kind, 'storm');
  assert.equal(stored.city, undefined, 'the stored copy keeps no city, only the rounded area');
  clearSkyCache();
  await skyFor(place, { now: now + 120_000, fetcher });
  assert.equal(calls, 1, 'another instance reads the shared copy');
  await skyFor(place, { now: now + 16 * 60_000, fetcher });
  assert.equal(calls, 2, 'stale after 15 minutes');
  assert.equal(placeOf({ url: '/api/sky', headers: {} }), null);
  const call = () => new Promise(resolve => { const res = { statusCode: 200, setHeader() {}, end: b => resolve({ code: res.statusCode, body: b ? JSON.parse(b) : null }) }; skyHandler({ method: 'GET', url: '/api/sky', headers: {} }, res); });
  setKpFetcher(async () => ({ ok: false, status: 503 }));
  assert.equal((await call()).code, 204, 'no location + no Kp: no answer (the city keeps its own weather)');
  // CITY 2.0 (Part 6a): NOAA's planetary Kp rides along for everyone (the aurora's storm night) — even with no location
  const t0 = new Date(Math.floor(Date.now() / 10800e3) * 10800e3).toISOString().slice(0, 19);
  let kpCalls = 0;
  setKpFetcher(async () => { kpCalls++; return { ok: true, json: async () => [{ time_tag: t0, kp: 7.33, observed: 'estimated', noaa_scale: 'G3' }] }; });
  const k = await call();
  assert.equal(k.code, 200);
  assert.equal(k.body.kind, undefined, 'no weather without a location');
  assert.equal(k.body.kp[0][1], 7.33, 'the Kp blocks: [ms, kp]');
  await call();
  assert.equal(kpCalls, 1, 'Kp cached for everyone (an hour)');
  setKpFetcher(null);
});

test('sky: when the rain really stopped (RAINBOWS) — the past quarter hours, never the forecast', async () => {
  clearSkyCache();
  await ref('wx').remove();
  // (5 minutes into a quarter hour: within a minute of the next one, wetAtOf's grace counts it as past — a flake in CI, Oct 21 2026)
  const now = Math.floor(Date.now() / 900_000) * 900_000 + 300_000, q = Math.floor(now / 900_000) * 900;
  const times = [-7, -6, -5, -4, -3, -2, -1, 0, 1].map(i => q + i * 900);
  let url = '';
  const fetcher = async u => { url = u; return { ok: true, json: async () => ({ current: { weather_code: 1, cloud_cover: 30 }, minutely_15: { time: times, precipitation: [0, 0, 0.4, 1.2, 0.6, 0.2, 0, 0, 3] } }) }; };
  const place = placeOf({ url: '/api/sky?lat=42.96&lon=-85.67', headers: {} });
  const a = await skyFor(place, { now, fetcher });
  assert.match(url, /minutely_15=precipitation&past_minutely_15=8&forecast_minutely_15=0/);
  assert.equal(a.kind, 'clear');
  assert.equal(a.wetAt, times[5] * 1000, 'the end of the last wet quarter hour (the next one is a forecast: ignored)');
  clearSkyCache(); await ref('wx').remove();
  const dry = await skyFor(place, { now: now + 1, fetcher: async () => ({ ok: true, json: async () => ({ current: { weather_code: 0 }, minutely_15: { time: times, precipitation: times.map(() => 0) } }) }) });
  assert.equal(dry.wetAt, null, 'dry all along: no rain to follow');
});


// CITY CONTROLS B — THE INTERCOM · THE CREW (the grant, one radio per lobby, the ask + the hand-over) · PRESETS · "A ROOM JUST OPENED"
test('CITY CONTROLS B: the intercom, the crew, presets + the room push — every action by role, every one written + audited by the server', async () => {
  await ref('/').update({ radio: null, here: null });
  const boss = await ensure('u-ccbboss', 'CcbBoss'), pal = await ensure('u-ccbpal', 'CcbPal'), two = await ensure('u-ccbtwo', 'CcbTwo');
  await ensure('u-ccbkid', 'CcbKid');
  process.env.ADMIN_PIDS = boss.pid;
  try {
    const clip = Buffer.alloc(3000, 5).toString('base64'), T = Date.now();
    // ---- THE INTERCOM (the owner only)
    for (const a of ['radioIntercom', 'radioUnsend', 'radioCrewSet', 'radioCrewPeek', 'radioPreset', 'radioPresetFire', 'radioPush']) await rejects(adminAction('u-ccbkid', { action: a, aud: 'me', mime: 'audio/mp4', dur: 2, b64: clip, op: 'state' }, T), 403, 'not_radio');
    await ref('rooms/CCBA').set({ meta: { hostId: 'u-ccbpal', status: 'lobby', createdAt: T, activeAt: T }, players: { 'u-ccbpal': { name: 'JESSICA', color: 'cyan', avatar: 'bolt', joinedAt: 1 }, 'u-ccbtwo': { name: 'MIKE', color: 'pink', avatar: 'star', joinedAt: 2 } } });
    const ic = (await adminAction('u-ccbboss', { action: 'radioIntercom', aud: 'room', room: 'CCBA', mime: 'audio/mp4', dur: 4.2, b64: clip, head: 'game night at 8', wait: true }, T)).intercom;
    assert.equal(ic.head, 'GAME NIGHT AT 8'); assert.equal(ic.at, T + 2500); assert.ok(ic.until > ic.at + 4200);
    { const node = await val(`rooms/CCBA/radio/${ic.id}`); assert.equal(node.kind, 'intercom'); assert.ok(!JSON.stringify(node).includes(boss.pid), 'no profile id in the lobby'); }
    assert.equal((await val(`radio/clips/${ic.id}`)).b64, clip, 'the clip kept by the server');
    { const { clipOf } = await import('../../api/_lib/radio.js'); const c = await clipOf(ic.id, T + 1000); assert.equal(c.mime, 'audio/mp4'); assert.equal(c.buf.length, 3000); }
    await rejects(adminAction('u-ccbboss', { action: 'radioIntercom', aud: 'room', room: 'CCBA', mime: 'audio/mp4', dur: 2, b64: clip, head: 'hi jessica' }, T), 400, 'words_name');
    await rejects(adminAction('u-ccbboss', { action: 'radioIntercom', aud: 'everyone', mime: 'audio/mp4', dur: 99, b64: clip }, T), 400, 'bad_length');
    const ev = (await adminAction('u-ccbboss', { action: 'radioIntercom', aud: 'everyone', mime: 'audio/webm;codecs=opus', dur: 3, b64: clip, wait: false }, T)).intercom;
    assert.equal((await val(`rooms/CCBA/radio/${ev.id}`)).wait, false, 'EVERYONE: every open lobby gets its copy');
    assert.equal(ev.at, T + 10_000, 'EVERYONE 10 s after SEND (THE LOBBY GETS IT LIVE — was 50 s)'); assert.equal((await val(`rooms/CCBA/radio/${ev.id}`)).at, T + 10_000);
    { const { cityLiveNow } = await import('../../api/admin.js'); const r = await cityLiveNow(T + 1000); assert.ok(r.radio.intercom.some(m => m.id === ev.id) && !r.radio.intercom.some(m => m.id === ic.id), 'the city feed: EVERYONE only'); }
    await adminAction('u-ccbboss', { action: 'radioUnsend', id: ev.id }, T + 5000);
    { const { clipOf } = await import('../../api/_lib/radio.js'); assert.equal(await clipOf(ev.id, T + 6000), null, 'UNSEND: the clip gone'); assert.equal((await val(`rooms/CCBA/radio/${ev.id}`)).state, 'stopped'); }
    { const st = await adminAction('u-ccbboss', { action: 'radioState' }, T + 6000); assert.equal(st.intercom.find(m => m.id === ic.id).unsend, true); assert.equal(st.intercom.find(m => m.id === ev.id).state, 'stopped'); }
    // ---- THE CREW: the owner grants by the uid he tapped + by name tag; cap; the crew refused beyond the role
    assert.equal((await adminAction('u-ccbboss', { action: 'radioCrewPeek', uid: 'u-ccbpal' })).on, false);
    await adminAction('u-ccbboss', { action: 'radioCrewSet', uid: 'u-ccbpal', on: true }, T);
    const tp = await val(`profiles/${two.pid}`);
    const list = (await adminAction('u-ccbboss', { action: 'radioCrewSet', tag: `${tp.n}#${tp.t}`, on: true }, T)).crew;
    assert.deepEqual(list.map(c => c.pid).sort(), [pal.pid, two.pid].sort());
    await rejects(adminAction('u-ccbboss', { action: 'radioCrewSet', tag: 'NOBODY#0001', on: true }), 404, 'no_tag');
    await rejects(adminAction('u-ccbboss', { action: 'radioCrewSet', uid: 'u-ccbboss', on: true }), 400, 'is_owner');
    await rejects(adminAction('u-ccbpal', { action: 'radioCrewSet', uid: 'u-ccbtwo', on: false }), 403, 'not_owner');
    await rejects(adminAction('u-ccbpal', { action: 'radioIntercom', aud: 'room', room: 'CCBA', mime: 'audio/mp4', dur: 2, b64: clip }), 403, 'crew_ic_off');   // (FRIENDS A: the crew's own intercom waits behind the owner's switch — OFF by default)
    await rejects(adminAction('u-ccbpal', { action: 'radioPreset', op: 'delete', id: 'x' }), 403, 'not_owner');
    await rejects(adminAction('u-ccbpal', { action: 'radioPush', op: 'test' }), 403, 'not_owner');
    // ---- ONE RADIO PER LOBBY: the host (pal) holds it; two is refused + asks; pal hands it over
    assert.equal((await adminAction('u-ccbpal', { action: 'radioState', room: 'CCBA' }, T)).lobby.mine, true);
    assert.equal((await adminAction('u-ccbtwo', { action: 'radioState', room: 'CCBA' }, T)).lobby.holderName, 'JESSICA');
    await rejects(adminAction('u-ccbtwo', { action: 'radioFire', jack: 'flyby', aud: 'room', room: 'CCBA' }, T), 403, 'not_holder');
    await adminAction('u-ccbtwo', { action: 'radioAsk', room: 'CCBA' }, T);
    assert.equal((await val('rooms/CCBA/radioCrew/ask')).name, 'MIKE');
    await rejects(adminAction('u-ccbtwo', { action: 'radioHand', room: 'CCBA', give: true }, T), 403, 'not_holder');
    await adminAction('u-ccbpal', { action: 'radioHand', room: 'CCBA', give: true }, T);
    assert.equal((await adminAction('u-ccbtwo', { action: 'radioState', room: 'CCBA' }, T)).lobby.mine, true, 'handed over');
    const fm = (await adminAction('u-ccbtwo', { action: 'radioFire', jack: 'flyby', aud: 'room', room: 'CCBA' }, T)).moment;
    assert.equal((await val(`radio/fired/${fm.id}`)).sight, false, 'the crew’s never a sighting');
    // the host changes → the rule again (a new host who isn't crew: the first crew to join — pal)
    await ref('rooms/CCBA/meta/hostId').set('u-ccbtwo');
    assert.equal((await adminAction('u-ccbtwo', { action: 'radioState', room: 'CCBA' }, T)).lobby.mine, true, 'the host (crew) holds it');
    await ref('rooms/CCBA/meta/hostId').set('u-x'); await ref('rooms/CCBA/players/u-x').set({ name: 'X', color: 'cyan', avatar: 'bolt', joinedAt: 3 });
    assert.equal((await adminAction('u-ccbpal', { action: 'radioState', room: 'CCBA' }, T)).lobby.mine, true, 'a non-crew host: the first crew member to join');
    // ---- PRESETS: steps re-checked, fired through the live rules
    const P = (await adminAction('u-ccbboss', { action: 'radioPreset', op: 'add', name: 'game night', step: { kind: 'board', body: { lines: ['GAME NIGHT', '8 PM'], local: { h: 19, mi: 45 }, repeat: { dows: [5] } } } }, T)).presets[0];
    assert.equal(P.name, 'GAME NIGHT');
    await adminAction('u-ccbboss', { action: 'radioPreset', op: 'add', id: P.id, step: { kind: 'fire', body: { jack: 'blackbird', aud: 'me' } } }, T);
    await rejects(adminAction('u-ccbboss', { action: 'radioPreset', op: 'add', id: P.id, step: { kind: 'fire', body: { jack: 'nope', aud: 'me' } } }, T), 400, 'bad_step');
    const fired = (await adminAction('u-ccbboss', { action: 'radioPresetFire', id: P.id }, T)).results;
    assert.deepEqual(fired.map(r => [r.kind, r.ok]), [['board', true], ['fire', true]]);
    await adminAction('u-ccbboss', { action: 'radioPreset', op: 'delete', id: P.id }, T);
    assert.equal(await val('radio/presets'), null);
    // ---- "A ROOM JUST OPENED": off → nothing; a room not yours / not new → nothing; the encryption round-trips
    await ref('rooms/CCBN').set({ meta: { hostId: 'u-ccbkid', status: 'lobby', createdAt: Date.now(), activeAt: Date.now() }, players: { 'u-ccbkid': { name: 'K', color: 'cyan', avatar: 'bolt', joinedAt: 1 } } });
    assert.equal((await adminAction('u-ccbkid', { action: 'radioRoomOpened', room: 'CCBN' })).sent, 0, 'the switch is off');
    await ref('radio/push/on').set(true);
    assert.equal((await adminAction('u-ccbtwo', { action: 'radioRoomOpened', room: 'CCBN' })).sent, 0, 'not your room');
    // (FR6 FIXES A: the push only for a room STILL OPEN with its host online — a room opened + abandoned never pings, and isn't marked)
    { const r = await adminAction('u-ccbkid', { action: 'radioRoomOpened', room: 'CCBN' }); assert.equal(r.sent, 0); assert.equal(r.why, 'not_open', 'the host offline: no push'); }
    assert.equal(await val('radio/push/sent/CCBN'), null, 'an abandoned room is not marked (nothing was sent)');
    await ref('rooms/CCBN/players/u-ccbkid').remove(); await ref('rooms/CCBN/presence/u-ccbkid').set({ v: 2, online: true, lastSeen: Date.now(), c: { k1: true } });
    assert.equal((await adminAction('u-ccbkid', { action: 'radioRoomOpened', room: 'CCBN' })).why, 'not_open', 'the host no longer a player: no push');
    await ref('rooms/CCBN/players/u-ccbkid').set({ name: 'K', color: 'cyan', avatar: 'bolt', joinedAt: 1 });
    { const r = await adminAction('u-ccbkid', { action: 'radioRoomOpened', room: 'CCBN' }); assert.equal(r.sent, 0, 'no phones subscribed'); assert.notEqual(r.why, 'not_open'); }
    assert.ok(await val('radio/push/sent/CCBN'), 'once a room');
    // (FR6 FIXES A — C4: one push per sender an hour + PUSH_LIMITS.perHour in all; G7: a TEST tab's room is marked, never pushed)
    { const room = async (code, uid) => { await ref(`rooms/${code}`).set({ meta: { hostId: uid, status: 'lobby', createdAt: Date.now(), activeAt: Date.now() }, players: { [uid]: { name: 'K', color: 'cyan', avatar: 'bolt', joinedAt: 1 } }, presence: { [uid]: { v: 2, online: true, lastSeen: Date.now(), c: { k1: true } } } }); };
      await room('CCBO', 'u-ccbkid');
      assert.equal((await adminAction('u-ccbkid', { action: 'radioRoomOpened', room: 'CCBO' })).why, 'limit', 'a second room from the same sender within the hour: no push');
      await room('CCBS', 'u-ccbsil');
      const sil = await adminAction('u-ccbsil', { action: 'radioRoomOpened', room: 'CCBS', silent: true });
      assert.equal(sil.silent, true, 'a test room is silent'); assert.ok(await val('radio/push/sent/CCBS'), 'and marked');
      const { PUSH_LIMITS } = await import('../../api/_lib/radio.js');
      await ref(`rl/push_all_${Math.floor(Date.now() / 3600e3)}`).set({ n: PUSH_LIMITS.perHour, t: Date.now() });
      await room('CCBG', 'u-ccbglo');
      assert.equal((await adminAction('u-ccbglo', { action: 'radioRoomOpened', room: 'CCBG' })).why, 'limit', 'the hour’s pushes in all: no more');
      await ref('/').update({ 'rooms/CCBO': null, 'rooms/CCBS': null, 'rooms/CCBG': null, rl: null }); }
    await rejects(adminAction('u-ccbboss', { action: 'radioPush', op: 'sub', sub: { endpoint: 'https://evil.example.com/x', keys: { p256dh: 'A'.repeat(87), auth: 'B'.repeat(22) } } }), 400, 'bad_sub');
    { const { encrypt } = await import('../../api/_lib/push.js'), C = await import('node:crypto');
      const ua = C.createECDH('prime256v1'); ua.generateKeys(); const auth = C.randomBytes(16);
      const body = encrypt('{"title":"A ROOM JUST OPENED"}', { keys: { p256dh: ua.getPublicKey().toString('base64url'), auth: auth.toString('base64url') } });
      const hk = (salt, ikm, info, n) => { const prk = C.createHmac('sha256', salt).update(ikm).digest(); return C.createHmac('sha256', prk).update(Buffer.concat([info, Buffer.from([1])])).digest().subarray(0, n); };
      const salt = body.subarray(0, 16), as = body.subarray(21, 86), ct = body.subarray(86);
      const ikm = hk(auth, ua.computeSecret(as), Buffer.concat([Buffer.from('WebPush: info\0'), ua.getPublicKey(), as]), 32);
      const d = C.createDecipheriv('aes-128-gcm', hk(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16), hk(salt, ikm, Buffer.from('Content-Encoding: nonce\0'), 12));
      d.setAuthTag(ct.subarray(-16)); const pt = Buffer.concat([d.update(ct.subarray(0, -16)), d.final()]);
      assert.equal(pt.subarray(0, -1).toString(), '{"title":"A ROOM JUST OPENED"}', 'RFC 8291 round trip'); assert.equal(pt[pt.length - 1], 2); }
    // ---- THE AUDIT
    const log = (await adminAction('u-ccbboss', { action: 'audit', limit: 80 })).log.map(l => l.act);
    for (const a of ['radioIntercom', 'radioUnsend', 'radioCrewAdd', 'radioAsk', 'radioHandOver', 'radioPreset', 'radioPresetFire']) assert.ok(log.includes(a), a);
  } finally { process.env.ADMIN_PIDS = ''; await ref('/').update({ radio: null, 'rooms/CCBA': null, 'rooms/CCBN': null }); }
});

// FR6 FIXES A — C8: the logs were pruned only when an admin opened /admin (rl/ never): now a log write prunes them, at most once an hour
test('the logs are pruned on write — the reports to the newest 40, errors quiet 30 days, stale rate-limit buckets (C8)', async () => {
  const { pruneLogsIfDue, prunePlan, REPORT_KEEP, ERR_KEEP_MS, RL_KEEP_MS } = await import('../../api/_lib/prune.js');
  const now = Date.now();
  const phonelog = Object.fromEntries(Array.from({ length: REPORT_KEEP + 5 }, (_, i) => [`r${String(i).padStart(3, '0')}`, { at: now - i * 1000, kind: 'tap', text: 'x' }]));
  const { forgetDue } = await import('../../api/_lib/due.js'); forgetDue();   // (THE HARDENING PASS — B8: rl/ is swept once a DAY now — its own marker)
  await ref('/').update({ phonelog: null, errlog: null });
  await ref('/').update({ phonelog, 'errlog/eold': { m: 'old', last: now - ERR_KEEP_MS - 1 }, 'errlog/enew': { m: 'new', last: now }, 'rl/stale_x': { n: 3, t: now - RL_KEEP_MS - 1 }, 'rl/fresh_y': { n: 1, t: now }, 'rl/zz_prune': null, 'rl/zz_rlprune': null });
  const plan = prunePlan({ phonelog, errlog: { a: { last: now } }, rl: { zz_prune: { t: 0 } } }, now);
  assert.equal(plan.phonelog.length, 5); assert.deepEqual(plan.rl, [], 'the prune marker itself is never pruned');
  const r = await pruneLogsIfDue(now);
  assert.deepEqual(r, { phonelog: 5, errlog: 1, rl: 1 });
  assert.equal(Object.keys((await val('phonelog')) || {}).length, REPORT_KEEP, 'the newest 40 reports kept');
  assert.ok(await val('errlog/enew')); assert.equal(await val('errlog/eold'), null);
  assert.ok(await val('rl/fresh_y')); assert.equal(await val('rl/stale_x'), null);
  assert.equal(await pruneLogsIfDue(now + 60_000), null, 'at most once an hour');
  await ref('/').update({ phonelog: null, errlog: null, rl: null });
});

// SHELL 2.0 B1 — THE SOLO LANE on the server: a room of ONE playing a SOLO cartridge (OVERCLOCK) is counted ONCE — the streak + a SMALL XP
// (ranks.js#SOLO_XP), never a win, never night points (a host that writes 3 for a solo match is refused); PRISM DROP alone never counts
test('THE SOLO LANE: a solo OVERCLOCK counts once, small XP, no win; 3 night points for it refused; a solo PRISM DROP counts the same (PD-2)', async () => {
  const { SOLO_XP } = await import('../../js/core/ranks.js');
  await ensure('u-solo', 'SOLO');
  const room = await seedRoom('overclock', ['u-solo']);
  await ref(`rooms/${room.code}/night/${room.matchId}/p/u-solo`).set(0);   // (host.js: a solo match = 0 points)
  const r = await report('u-solo', room);
  assert.equal(r.status, 'counted');
  assert.equal(r.outcome.win, false, 'never a win');
  assert.equal(r.outcome.xp.gain, SOLO_XP, `a SOLO RUN's XP (${r.outcome.xp.gain})`);
  assert.equal((await stats('u-solo')).g.overclock.p, 1);
  assert.equal((await report('u-solo', room, clock + 5000)).status, 'done', 'credited once');
  tick();
  const hacked = await seedRoom('overclock', ['u-solo'], { nightPts: 3 });   // (a host who writes the placing's 3 points for a solo match)
  await rejects(report('u-solo', hacked, clock + 10 * 60e3), 409, 'mismatch');
  await ensure('u-solo2', 'SOLOTWO');
  // (PD-2: PRISM DROP joined THE SOLO LANE — a solo SCORE RUSH counts like a solo OVERCLOCK: small XP, never a win, no board)
  const pr = await seedRoom('prism', ['u-solo2'], { mode: 'rush' });
  await ref(`rooms/${pr.code}/night/${pr.matchId}/p/u-solo2`).set(0);
  const rp = await report('u-solo2', pr);
  assert.equal(rp.status, 'counted', 'a solo PRISM DROP is reportable');
  assert.equal(rp.outcome.win, false, 'never a win');
  assert.equal(rp.outcome.xp.gain, SOLO_XP, `a SOLO RUN's XP (${rp.outcome.xp.gain})`);
  tick();
});

// PRISM WRAP (Ben, Nov 30 — endboard.md OPEN FOR BEN): A SOLO SCORE RUSH COUNTS ON prism-rush — the same plausibility bound as a match, on the
// player's OWN signed board; never a win; the solo XP cap, THE DAILY CEILING's count + A SEAT IS NOT A PLAY unchanged
test('PRISM WRAP — a SOLO SCORE RUSH lands on prism-rush (its own board\'s score, once, never a win); a better run raises it, a worse one doesn\'t, past the solo XP cap too; a forged one is refused; no board of its own = nothing; BATTLE / SURVIVAL alone write none', async () => {
  const { SOLO_XP, SOLO_DAY_XP } = await import('../../js/core/ranks.js');
  const { maxRushScore } = await import('../../js/core/match-report.js');
  const S = 'u-sr1run';
  await ensure(S, 'RUSHSOLO');
  const pid = await val(`uids/${S}`);
  /** a finished solo rush: the score in the results + (board = null → what the player's own board says; false = no board at all) */
  const solo = async (sc, { board = sc, ln = 40, mode = 'rush', noProof = [] } = {}) => {
    tick(120_000);
    const R = await seedRoom('prism', [S], { mode, noProof });
    await ref(`rooms/${R.code}/night/${R.matchId}/p/${S}`).set(0);
    await ref(`rooms/${R.code}/game/results/${S}`).update({ sc, ln });
    if (!noProof.length) await ref(`rooms/${R.code}/prism/${R.matchId}/${S}`).update({ sc: board, ln });
    return R;
  };
  // (listed like everyone: by counted ROOM plays — three battles with a friend)
  await ensure('u-sr1pal', 'RUSHPAL');
  for (let i = 0; i < 3; i++) { tick(120_000); assert.equal((await report(S, await seedRoom('prism', [S, 'u-sr1pal']))).status, 'counted'); }
  const cp = (await stats(S)).cp, wins = (await stats(S)).g.prism.w;
  const R1 = await solo(22_000);
  const r1 = await report(S, R1);
  assert.equal(r1.status, 'counted'); assert.equal(r1.outcome.win, false, 'never a win'); assert.equal(r1.outcome.xp.gain, SOLO_XP);
  assert.equal((await stats(S)).b['prism-rush'].a, 22_000, 'the best, on the room matches\' own board id');
  assert.equal((await stats(S)).g.prism.w, wins, 'no win counted'); assert.equal((await stats(S)).cp, cp, 'no counted play toward the listing (host-graded)');
  assert.equal(await val(`lb/prism-rush/all/${pid}`) != null, true, 'the row is on THE BOARD');
  assert.equal((await report(S, R1, clock + 5000)).status, 'done', 'once');
  const pb = (r1.outcome.pbs || []).find(x => x.b === 'prism-rush'); assert.ok(pb && pb.v === 22_000, 'the end screen hears its best');
  await report(S, await solo(18_000)); assert.equal((await stats(S)).b['prism-rush'].a, 22_000, 'a worse run leaves it');
  await report(S, await solo(31_000)); assert.equal((await stats(S)).b['prism-rush'].a, 31_000, 'a better one raises it');
  // the HOST (himself) writes more than his own board says → his board's score is what counts
  await report(S, await solo(90_000, { board: 32_000 })); assert.equal((await stats(S)).b['prism-rush'].a, 32_000, 'the board is the score');
  // past THE RUSH BOUND on both: refused — no record
  const big = maxRushScore(40, 200) + 5000;
  const F = await solo(big);
  await report(S, F).catch(() => {}); assert.equal((await stats(S)).b['prism-rush'].a, 32_000, 'a forged score never lands');
  // A SEAT IS NOT A PLAY: no board of his own → nothing counted at all
  await rejects(report(S, await solo(40_000, { noProof: [S] })), 403, 'not_in_match'); assert.equal((await stats(S)).b['prism-rush'].a, 32_000);
  // past the day's paid solo runs: +0 XP, the record still counts (JAYWALK's + OVERCLOCK's rule)
  for (let i = 0; i < SOLO_DAY_XP; i++) await report(S, await solo(1000 + i));
  const late = await report(S, await solo(34_000)); assert.equal(late.outcome.xp.gain, 0, 'the solo XP cap stands'); assert.equal((await stats(S)).b['prism-rush'].a, 34_000, 'its best still counts');
  // the other modes alone have no board
  await report(S, await solo(99_000, { mode: 'battle' })).catch(() => {}); assert.equal((await stats(S)).b['prism-rush'].a, 34_000);
  tick();
});

// THE HARDENING PASS — B1 (THE SERVER REVIEW's p05-prism-rush-solo: "#1 on the public board from a solo room in 0.1 s, no play"): THE SERVER TIMES
// THE RUN — the record's bound is the board's own last save − the SERVER's start stamp (pst/{m}/{uid}, write-once), never the host's playStartAt /
// game.sd; FOUR ON THE FLOOR + PERFECT CLEAR come from the player's own board, never the host's final row
test('THE HARDENING PASS — B1: a SOLO SCORE RUSH is timed by the SERVER (the review\'s p05 refused; an honest stamped run ranks; no stamp = no record); quad / pc from the board', async () => {
  const { maxRushScore, maxRushLines, RUSH_MAX_S } = await import('../../js/core/match-report.js');
  const { prismStart } = await import('../../api/report.js');
  // (1) THE STAMP: only a seated participant of the room's current PRISM match while it counts in / plays; write-once
  const S = 'u-b1run'; await ensure(S, 'BONERUN'); await ensure('u-b1pal', 'BONEPAL');
  // (listed like everyone: three counted battles with a friend — so THE BOARD would show a record if one landed)
  for (let i = 0; i < 3; i++) { tick(120_000); assert.equal((await report(S, await seedRoom('prism', [S, 'u-b1pal']))).status, 'counted'); }
  tick(120_000);
  const L = await seedRoom('prism', [S, 'u-b1pal'], { mode: 'rush' });
  await ref(`rooms/${L.code}/pst`).remove();
  await ref(`rooms/${L.code}/game/phase`).set('play');
  assert.deepEqual(await prismStart('u-b1x', { pst: L.matchId, code: L.code }, clock), { ok: false, code: 'no_match' }, 'not a participant: nothing');
  assert.deepEqual(await prismStart(S, { pst: 'mOTHER', code: L.code }, clock), { ok: false, code: 'no_match' }, 'another match: nothing');
  const a1 = await prismStart(S, { pst: L.matchId, code: L.code }, clock);
  const a2 = await prismStart(S, { pst: L.matchId, code: L.code }, clock + 60_000);
  assert.ok(a1.ok && a2.ok && a1.at === clock && a2.at === clock, 'stamped once — a second ask keeps the first');
  assert.equal(await val(`rooms/${L.code}/pst/${L.matchId}/${S}`), clock);
  await ref(`rooms/${L.code}/game/phase`).set('final');
  assert.equal((await prismStart('u-b1pal', { pst: L.matchId, code: L.code }, clock)).code, 'no_match', 'after the play: no stamp');
  // (2) THE REVIEW's p05: the host back-dates playStartAt 241 s + one board write at THE RUSH BOUND — the server's stamp is 0.1 s old → refused
  const pid = await val(`uids/${S}`);
  const lnB = maxRushLines(RUSH_MAX_S) - 1, scB = maxRushScore(lnB, RUSH_MAX_S);
  tick(120_000);
  const P = await seedRoom('prism', [S], { mode: 'rush' });
  await ref(`rooms/${P.code}`).update({ [`night/${P.matchId}/p/${S}`]: 0, 'game/playStartAt': clock - RUSH_MAX_S * 1000, 'game/sd': [RUSH_MAX_S * 1000],
    [`game/results/${S}`]: { sc: scB, ln: lnB, best: 'quad', pc: 3, pn: 900 }, [`prism/${P.matchId}/${S}`]: { st: 'play', at: clock, sc: scB, ln: lnB, lv: 63 }, [`pst/${P.matchId}/${S}`]: clock - 100 });
  const rP = await report(S, P);
  assert.equal(rP.status, 'counted', 'the run still counts (its solo XP)');
  assert.equal(await val(`lb/prism-rush/all/${pid}`), null, 'p05 — never on THE BOARD');
  assert.ok(!((await stats(S)).b || {})['prism-rush'], 'no record');
  const gf = async () => ((((await stats(S)) || {}).pa || {}).gf || {});
  assert.ok(!(await gf())['prism-quad'] && !(await gf())['prism-pc'], 'FOUR ON THE FLOOR + PERFECT CLEAR: never from the host\'s own row');
  // (3) NO STAMP (an old page, /api down at the start): the run pays, its score is never ranked
  tick(120_000);
  const N = await seedRoom('prism', [S], { mode: 'rush' });
  await ref(`rooms/${N.code}`).update({ [`night/${N.matchId}/p/${S}`]: 0, [`game/results/${S}`]: { sc: 20_000, ln: 40 }, [`prism/${N.matchId}/${S}`]: { st: 'out', at: clock, sc: 20_000, ln: 40 }, pst: null });
  assert.equal((await report(S, N)).status, 'counted');
  assert.ok(!((await stats(S)).b || {})['prism-rush'], 'no server stamp — no record');
  // (4) AN HONEST RUN: stamped at its first save, 200 s of play, its board's score — ranked; its board's quads + perfect clears earn the cards
  tick(120_000);
  const H = await seedRoom('prism', [S], { mode: 'rush' });
  await ref(`rooms/${H.code}`).update({ [`night/${H.matchId}/p/${S}`]: 0, [`game/results/${S}`]: { sc: 21_000, ln: 40, best: '', pc: 0, pn: 0 },
    [`prism/${H.matchId}/${S}`]: { st: 'out', at: clock, sc: 21_000, ln: 40, best: 'pc', sv: { b: '', n: 300, st: [300, 2, 0, 1] } } });
  const rH = await report(S, H);
  assert.equal(rH.status, 'counted');
  assert.equal((await stats(S)).b['prism-rush'].a, 21_000, 'an honest stamped run ranks');
  assert.ok(await val(`lb/prism-rush/all/${pid}`) != null, 'on THE BOARD');
  assert.ok((await gf())['prism-quad'] && (await gf())['prism-pc'], 'FOUR ON THE FLOOR (2 quads) + PERFECT CLEAR (1) from the board — the host\'s row said none');
  // (5) the same honest score with a stamp 20 s old: past the server-timed bound → no record
  tick(120_000);
  const lnS = 60, scS = maxRushScore(lnS, 60);
  const Q = await seedRoom('prism', [S], { mode: 'rush' });
  await ref(`rooms/${Q.code}`).update({ [`night/${Q.matchId}/p/${S}`]: 0, [`game/results/${S}`]: { sc: scS, ln: lnS }, [`prism/${Q.matchId}/${S}`]: { st: 'out', at: clock, sc: scS, ln: lnS }, [`pst/${Q.matchId}/${S}`]: clock - 20_000 });
  await report(S, Q);
  assert.equal((await stats(S)).b['prism-rush'].a, 21_000, 'a 60-second score in 20 server seconds never lands');
  tick();
});

// FR7-A's C1 (Nov 12) — THE REAL PLAYER COUNT (api/report.js): the XP of a win / a 2nd place grows with the player count, and the count came
// from a host-written list with no cap — the review's repro: ONE anonymous user, a night record with 5,001 names, one snapshot report →
// 30,089 XP, LEVEL 1 → 77. Now the count = the match's REAL players (a seat in the room, or an account the server knows for one who left),
// never above a full room; a record naming more than MAX_REPORT_NAMES is refused; ONE real player = a solo run (the solo lane, never a win).
test('FR7-A C1 — THE REAL PLAYER COUNT: the 5,001-name forgery is refused; ghosts never raise the pay (both paths); a real 2- and 8-player match pays exactly as before', async () => {
  const { matchXp, SOLO_XP, XP } = await import('../../js/core/ranks.js');
  const { MAX_REPORT_NAMES } = await import('../../api/report.js');
  const seat = (u, i = 0) => ({ name: u.toUpperCase(), color: 'cyan', avatar: 'bolt', joinedAt: i });
  /** a room its "host" wrote by hand: only the host seated, a night record of its own making (the snapshot path's whole input) */
  const forge = async (uid, code, m, p, g = 'prism') => {
    // (FR7 FIXES B: the caller's own node of the match — what a real player leaves; the ghosts have none)
    // (THE BEFORE-LAUNCH PASS: + the walk back's stamp, 30 s after the record — a host-graded match moved on sooner is a wreck on this path)
    await ref(`rooms/${code}`).set({ meta: { hostId: uid, status: 'lobby', createdAt: clock, activeAt: clock, back: { at: clock + 30_000, m, g, rm: true } }, players: { [uid]: seat(uid) }, night: { [m]: { g, at: clock, p } }, ...proofNodes(g, m, [uid]) });
    return { code, matchId: m };
  };
  const snapOf = room => ({ matchId: room.matchId });
  const levelOf = async u => (await val(`profiles/${await val(`uids/${u}`)}`)).l || 1;   // (a profile with no XP yet carries no level: LEVEL 1)

  // 1. THE REVIEW's REPRO, as it was run: one user, 5,001 names, one call → refused; nothing paid
  await ensure('u-fg1', 'FORGER');
  const big = { 'u-fg1': 3 };
  for (let i = 0; i < 5000; i++) big[`f${i}`] = 0;
  const A = await forge('u-fg1', 'FRGA', 'm01', big);
  await rejects(report('u-fg1', A, clock, snapOf(A)), 409, 'unverifiable');
  assert.equal((await stats('u-fg1'))?.xp || 0, 0, 'the 5,001-name record paid nothing');
  assert.equal(await levelOf('u-fg1'), 1, 'still LEVEL 1');
  // 2. the most names a record may carry (16), all but the caller ghosts (no seat, no account): ONE real player → a SOLO RUN — the honest amount
  const p16 = { 'u-fg1': 3 };
  for (let i = 0; i < MAX_REPORT_NAMES - 1; i++) p16[`gh${i}`] = i === 0 ? 2 : i === 1 ? 1 : 0;
  const B = await forge('u-fg1', 'FRGB', 'm02', p16);
  // (THE BEFORE-LAUNCH PASS — HOST TRUST: a host-graded record of 2+ names on the snapshot path pays NOTHING now — it was a solo run's XP)
  await rejects(report('u-fg1', B, clock, snapOf(B)), 409, 'mismatch');
  void SOLO_XP;
  assert.equal((await stats('u-fg1'))?.xp || 0, 0, 'the forgery pays nothing');
  assert.equal(await levelOf('u-fg1'), 1, 'still LEVEL 1');
  // …and a game that doesn't play solo is refused outright (nobody else was there)
  tick();
  const B2 = await forge('u-fg1', 'FRGC', 'm03', { 'u-fg1': 3, ghost: 2 }, 'bluff');
  await rejects(report('u-fg1', B2, clock, snapOf(B2)), 409, 'unverifiable');
  // 3. THE ROOM PATH, the same forgery: a "final" with eight participants, seven of them nobody (their seats never existed)
  await ensure('u-fg2', 'FORGERTWO');
  const ghosts = ['gx1', 'gx2', 'gx3', 'gx4', 'gx5', 'gx6', 'gx7'];
  const C = await seedRoom('prism', ['u-fg2', ...ghosts]);
  for (const g of ghosts) await ref(`rooms/${C.code}/players/${g}`).set(null);
  const rc = await report('u-fg2', C);
  assert.equal(rc.status, 'counted');
  assert.equal(rc.outcome.win, false);
  assert.equal(rc.outcome.n, 1);
  assert.equal(rc.outcome.xp.gain, SOLO_XP, `the room path pays the same honest amount (${rc.outcome.xp.gain})`);
  assert.equal((await stats('u-fg2')).g.prism.w, undefined, 'no win');
  // …and a participants list past the cap is refused before anything is extracted
  const C2 = await seedRoom('prism', ['u-fg2', ...Array.from({ length: MAX_REPORT_NAMES }, (_, i) => `gy${i}`)]);
  await rejects(report('u-fg2', C2, clock + 5 * 60e3), 409, 'unverifiable');

  // 4. REAL MATCHES PAY EXACTLY AS BEFORE — every player's XP = the formula on the real count (fresh profiles: first game today, no PB XP)
  const paid = async (room, uids, n, by = uids[0], snap) => {
    const r = await report(by, room, clock, snap);
    assert.equal(r.status, 'counted');
    const o = (await val(`results/${room.code}_${room.matchId}`)).o;
    let wins = 0;
    for (const u of uids) {
      const x = o[await val(`uids/${u}`)];
      assert.ok(x && !x.skip, `${u} was credited`);
      assert.equal(x.n, n, `${u}: the count is ${n}`);
      assert.equal(x.xp.gain, matchXp({ rank: x.rank, win: x.win, n, firstToday: true, gamesToday: 1 }).total, `${u} (rank ${x.rank}) is paid by the formula on ${n} players`);
      if (x.win) wins++;
    }
    assert.equal(wins, 1, 'one winner');
    return Object.values(o);
  };
  const two = ['u-rp1', 'u-rp2'];
  for (const u of two) await ensure(u, u.slice(2).toUpperCase());
  const o2 = await paid(await seedRoom('prism', two), two, 2);
  assert.equal(o2.find(x => x.win).xp.gain, XP.played + XP.win + XP.newGame, 'a 2-player win: 95 XP, as before');
  const eight = Array.from({ length: 8 }, (_, i) => `u-r8${i}`);
  for (const u of eight) await ensure(u, `EIGHT${i8(u)}`);
  const o8 = await paid(await seedRoom('prism', eight), eight, 8);
  assert.equal(o8.find(x => x.win).xp.gain, XP.played + XP.win + 6 * XP.winPerExtra + XP.newGame, 'an 8-player win: 131 XP, as before');
  assert.equal(o8.find(x => x.rank === 2).xp.gain, XP.played + XP.second + 5 * XP.secondPerExtra + XP.newGame, 'its 2nd place: 90 XP, as before');
  // (the snapshot path for a host-graded game of 2+: never paid now — THE BEFORE-LAUNCH PASS, the room path's checks need the final game)
  // a player who LEFT after the match (no seat now, an account the server knows) still counts: the winner of three keeps the 3-player win
  const three = ['u-rl1', 'u-rl2', 'u-rl3'];
  for (const u of three) await ensure(u, u.slice(2).toUpperCase());
  const L = await seedRoom('prism', three);
  await ref(`rooms/${L.code}/players/u-rl3`).set(null);
  // (FR7 FIXES A — decision 6: the leaver's proof = their OWN board of THIS match in THIS room — only they could write it, only in play)
  await ref(`rooms/${L.code}/prism/${L.matchId}/u-rl3`).set({ st: 'out', at: clock });
  const ol = await paid(L, ['u-rl1', 'u-rl2'], 3);
  assert.equal(ol.find(x => x.win).xp.gain, XP.played + XP.win + XP.winPerExtra + XP.newGame, 'the leaver still counts: a 3-player win');
  assert.deepEqual([ol.length, ol.find(x => x.rank === 3).win], [3, false], 'the leaver is paid his own place (PAY THE WINNER WHO LEAVES, Dec 22 — was: not credited, no seat)');
  // FR7 FIXES A — decision 6: a record naming a REAL but ABSENT account (it exists — it never sat in this match) pays nothing for it
  const three2 = ['u-rq1', 'u-rq2', 'u-rq3'];
  for (const u of three2) await ensure(u, u.slice(2).toUpperCase());
  const Q = await seedRoom('prism', three2, { noProof: ['u-rq3'] });
  await ref(`rooms/${Q.code}/players/u-rq3`).set(null);   // (no seat, no board of this match: only an account that exists)
  const oq = await paid(Q, ['u-rq1', 'u-rq2'], 2);
  assert.equal(oq.find(x => x.win).xp.gain, XP.played + XP.win + XP.newGame, 'an account with no proof of THIS match: a 2-player win (95), never 3');
  // 5. a SOLO run reported by snapshot (BACK TO THE ROOM before the report landed) is a solo run, never a win
  await ensure('u-fg3', 'SOLOSNAP');
  // (OC10: PRISM DROP — a solo run the host grades; an OVERCLOCK solo snapshot is counted from its PROOF TREE now — the OC10 case)
  const SS = await forge('u-fg3', 'FRGD', 'm05', { 'u-fg3': 0 }, 'prism');
  const rs = await report('u-fg3', SS, clock, snapOf(SS));
  assert.equal(rs.outcome.win, false, 'a solo snapshot is never a win');
  assert.equal(rs.outcome.xp.gain, SOLO_XP);
  assert.deepEqual((await stats('u-fg3')).g.prism, { p: 1 });
  tick();
});
const i8 = u => 'ABCDEFGH'[Number(u.slice(-1))];

// SHELL 2.0 B2 — THE GIFT TOOL (api/_lib/gifts.js): the owner GIVES a 1-of-1 card to a name tag — server-granted (the item + a reveal waiting —
// NEVER equipped since THE TWO MORE GIFTS PASS: the reveal offers EQUIP IT), audited; ONE PROFILE EVER (a second give refused, whoever asks); a non-owner refused; THE OWNER's OWN CARD never
// giftable — granted to the owner (ADMIN_PIDS) on 'me', refused to anyone else on 'style'
test('THE GIFT TOOL: owner-only, one profile ever, granted (not equipped) + revealed once; the owner\'s own card his alone', async () => {
  const owner = await ensure('u-gift-owner', 'Giver'), kid = await ensure('u-gift-kid', 'Nephew'), other = await ensure('u-gift-other', 'Other');
  const tagOf = p => `${p.profile.n}#${p.profile.t}`;
  await rejects(adminAction('u-gift-other', { action: 'giftGive', card: 'card-gift-enforcer', tag: tagOf(kid) }), 403, 'not_admin');
  process.env.ADMIN_PIDS = `${owner.pid}`;
  try {
    const list0 = (await adminAction('u-gift-owner', { action: 'giftList' })).gifts;
    assert.equal(list0.length, 23, 'twenty-three giftable cards (the owner\'s own never listed; + the seeing-stars card, Nov 6; + THE CARD PASS\'s seven, Nov 7; + THE TWO GIFTS PASS\'s two, Dec 10; + THE TWO MORE GIFTS PASS\'s two, Dec 12; + THE SAY CHEESE PASS\'s one, Dec 15)');
    assert.ok(list0.some(g => g.id === 'card-gift-cheese' && g.name === 'SAY CHEESE'), 'SAY CHEESE is listed in /admin → GIFTS, its name the server\'s');
    assert.ok(!list0.some(g => g.id === 'card-gift-anarchist') && list0.every(g => !g.given && g.name && g.name !== g.id));
    await rejects(adminAction('u-gift-owner', { action: 'giftGive', card: 'card-gift-anarchist', tag: tagOf(kid) }), 403, 'not_giftable');
    await rejects(adminAction('u-gift-owner', { action: 'giftGive', card: 'card-gilded', tag: tagOf(kid) }), 400, 'bad_card');
    await rejects(adminAction('u-gift-owner', { action: 'giftGive', card: 'card-gift-enforcer', tag: 'NOBODY#0000' }), 404, 'no_tag');
    const worn0 = (await val(`profiles/${kid.pid}/cd`)) ?? null;
    const r = await adminAction('u-gift-owner', { action: 'giftGive', card: 'card-gift-enforcer', tag: tagOf(kid) }, clock);
    assert.equal(r.gift.pid, kid.pid);
    assert.ok(await val(`pstats/${kid.pid}/it/card-gift-enforcer`), 'in their items');
    // (THE TWO MORE GIFTS PASS — A GIFT IS OFFERED, NOT EQUIPPED: granted (owned), the card worn before untouched; EQUIP IT = the vault's own 'style')
    assert.equal(await val(`profiles/${kid.pid}/cd`), worn0, 'NOT equipped — the card worn before is still worn');
    await profileAction('u-gift-kid', { action: 'style', card: 'card-gift-enforcer' }, '', clock);
    assert.equal(await val(`profiles/${kid.pid}/cd`), 'card-gift-enforcer', 'EQUIP IT: the vault\'s own equip wears it');
    assert.equal((await val(`gifts/card-gift-enforcer`)).pid, kid.pid, 'the one-owner lock');
    assert.ok(r.gifts.find(g => g.id === 'card-gift-enforcer').given, 'the list says GIVEN');
    assert.ok(Object.values((await val('audit')) || {}).some(l => l.act === 'giftGive' && l.pid === kid.pid), 'audited');
    // ONE PROFILE EVER: the same card again (to another player, or to the same) — refused
    await rejects(adminAction('u-gift-owner', { action: 'giftGive', card: 'card-gift-enforcer', tag: tagOf(other) }), 409, 'taken');
    await rejects(adminAction('u-gift-owner', { action: 'giftGive', card: 'card-gift-enforcer', tag: tagOf(kid) }), 409, 'taken');
    assert.equal(await val(`pstats/${other.pid}/it/card-gift-enforcer`), null, 'the other player got nothing');
    // the reveal: waiting once, then seen
    assert.equal((await profileAction('u-gift-kid', { action: 'giftCheck' }, '', clock)).gift.id, 'card-gift-enforcer');
    await profileAction('u-gift-kid', { action: 'giftSeen' }, '', clock);
    assert.equal((await profileAction('u-gift-kid', { action: 'giftCheck' }, '', clock)).gift, null, 'shown once');
    // THE OWNER's OWN CARD: his on 'me' (audited), wearable by him; never anyone else's
    await profileAction('u-gift-owner', { action: 'me' }, '', clock);
    assert.ok(await val(`pstats/${owner.pid}/it/card-gift-anarchist`), 'the owner owns his card');
    assert.ok(Object.values((await val('audit')) || {}).some(l => l.act === 'giftOwner' && l.pid === owner.pid), 'its grant audited');
    await profileAction('u-gift-owner', { action: 'style', card: 'card-gift-anarchist' }, '', clock);
    assert.equal(await val(`profiles/${owner.pid}/cd`), 'card-gift-anarchist', 'he can wear it');
    await ref(`pstats/${other.pid}/it/card-gift-anarchist`).set(clock);   // (a forged grant …)
    await rejects(profileAction('u-gift-other', { action: 'style', card: 'card-gift-anarchist' }, '', clock), 403, 'locked');
    await profileAction('u-gift-other', { action: 'me' }, '', clock);
    assert.equal(await val(`pstats/${other.pid}/it/card-gift-anarchist`), null, '… taken back on their next open');
  } finally { process.env.ADMIN_PIDS = ''; await ref('audit').remove(); await ref('gifts').remove(); }
});

// THE CARD PASS — THE GIFT QUEUE: five gifts → five reveals IN ORDER; a seen one never replays; a refresh mid-line resumes at the next
// unseen, numbered in the same line; the line clears once all are seen; an old single-slot gift MIGRATES into the line (first); an old
// phone's giftSeen (no k) still clears the first.
test('THE GIFT QUEUE: five in order, seen never replays, a refresh resumes, the old slot migrates', async () => {
  const owner = await ensure('u-gq-owner', 'Giver'), kid = await ensure('u-gq-kid', 'Queue');
  const tagOf = p => `${p.profile.n}#${p.profile.t}`;
  process.env.ADMIN_PIDS = owner.pid;
  const five = ['card-gift-playerone', 'card-gift-halloffame', 'card-gift-enforcer', 'card-gift-linebacker', 'card-gift-underlights'];
  try {
    // (an old single-slot gift, written the way the server did before the queue)
    await ref(`ppriv/${kid.pid}/gift`).set({ id: 'card-gift-sunsetstrip', at: clock - 5000 });
    for (const [i, card] of five.entries()) await adminAction('u-gq-owner', { action: 'giftGive', card, tag: tagOf(kid) }, clock + i);
    assert.equal((await val(`profiles/${kid.pid}/cd`)) ?? null, null, 'no gift is equipped by the giving (THE TWO MORE GIFTS PASS — the reveal offers EQUIP IT)');
    let q = await profileAction('u-gq-kid', { action: 'giftCheck' }, '', clock);
    assert.deepEqual(q.gifts.map(g => g.id), ['card-gift-sunsetstrip', ...five], 'the old slot first, then the five in the order given');
    assert.equal(q.done, 0); assert.equal(q.gift.id, 'card-gift-sunsetstrip', '(an old phone still gets the first)');
    assert.equal(await val(`ppriv/${kid.pid}/gift`), null, 'the old slot is gone (migrated)');
    // see the first two, then "refresh"
    await profileAction('u-gq-kid', { action: 'giftSeen', k: q.gifts[0].k }, '', clock);
    await profileAction('u-gq-kid', { action: 'giftSeen', k: q.gifts[1].k }, '', clock);
    await profileAction('u-gq-kid', { action: 'giftSeen', k: q.gifts[1].k }, '', clock);   // (a double tap marks nothing new)
    q = await profileAction('u-gq-kid', { action: 'giftCheck' }, '', clock);
    assert.deepEqual(q.gifts.map(g => g.id), five.slice(1), 'resumes at the next unseen — seen ones never replay');
    assert.equal(q.done, 2, 'numbered in the same line (GIFT 3 OF 6)');
    // an old phone's giftSeen (no k) = the first unseen
    await profileAction('u-gq-kid', { action: 'giftSeen' }, '', clock);
    q = await profileAction('u-gq-kid', { action: 'giftCheck' }, '', clock);
    assert.deepEqual(q.gifts.map(g => g.id), five.slice(2)); assert.equal(q.done, 3);
    for (const g of q.gifts) await profileAction('u-gq-kid', { action: 'giftSeen', k: g.k }, '', clock);
    q = await profileAction('u-gq-kid', { action: 'giftCheck' }, '', clock);
    assert.deepEqual(q.gifts, []); assert.equal(q.done, 0); assert.equal(q.gift, null, 'all seen');
    assert.equal(await val(`ppriv/${kid.pid}/gq`), null, 'the finished line is cleared');
  } finally { process.env.ADMIN_PIDS = ''; await ref('audit').remove(); await ref('gifts').remove(); }
});

// THE TRIM + GIFT PASS — THE GIFT CHECK (api/_lib/gifts.js): a closed reveal leaves a LASTING record on the gift itself (gifts/{card} seenAt +
// choice 'worn' | 'kept' — the line is cleared, the record stays); /admin's list says WHO (name#tag + MEMBER Nº) · WHEN · the STATE (+ WORN NOW);
// a gift from before the record = SEEN once its line is gone; EQUIP FOR THEM (the owner's override — once, only a card that player owns, the
// same write as their own EQUIP IT; a waiting reveal opens on EQUIPPED ✓); SHOW AGAIN re-queues a seen gift (refused while it waits); a
// non-owner refused; THE NAME CASE: a name made only of symbols (":]") gets its gift by its tag.
test('THE GIFT CHECK: the record, the states, EQUIP FOR THEM (once), SHOW AGAIN, a ":]" name', async () => {
  const owner = await ensure('u-gc-owner', 'Giver'), sym = await ensure('u-gc-sym', ':]'), maya = await ensure('u-gc-maya', 'Maya'), old = await ensure('u-gc-old', 'Oldie');
  const tagOf = p => `${p.profile.n}#${p.profile.t}`;
  assert.equal(sym.profile.n, ':]', 'a name made only of symbols is kept as typed');
  process.env.ADMIN_PIDS = owner.pid;
  const CH = 'card-gift-cheese', P1 = 'card-gift-playerone', HF = 'card-gift-halloffame', EN = 'card-gift-enforcer';
  const rowOf = (r, id) => r.gifts.find(g => g.id === id).given;
  try {
    // THE NAME CASE: ":]#tag" finds the player (tags/:%5d/<tag>)
    const g1 = await adminAction('u-gc-owner', { action: 'giftGive', card: CH, tag: tagOf(sym) }, clock);
    assert.equal(g1.gift.who, tagOf(sym));
    assert.ok(await val(`tags/:%5d/${sym.profile.t}`), 'the symbol name\'s tag key');
    let row = rowOf(g1, CH);
    assert.equal(row.who, tagOf(sym)); assert.equal(row.at, clock); assert.equal(row.st, 'waiting'); assert.equal(row.now, false);
    assert.ok(/^\d{4}$/.test(row.no), `the MEMBER Nº, never a pid (${row.no})`);
    assert.ok(!JSON.stringify(g1.gifts).includes(sym.pid), 'the list carries no pid');
    // a non-owner: refused for both buttons
    await rejects(adminAction('u-gc-maya', { action: 'giftEquipFor', card: CH }), 403, 'not_admin');
    await rejects(adminAction('u-gc-maya', { action: 'giftShowAgain', card: CH }), 403, 'not_admin');
    // SHOW AGAIN while it still waits: refused
    await rejects(adminAction('u-gc-owner', { action: 'giftShowAgain', card: CH }, clock), 409, 'waiting');
    // the reveal: its name + WEAR IT → the record says WORN
    let q = await profileAction('u-gc-sym', { action: 'giftCheck' }, '', clock);
    assert.equal(q.gifts[0].name, 'SAY CHEESE', 'the card\'s name for the reveal\'s headline (theirs: they own it)');
    assert.equal(q.gifts[0].on, undefined);
    await profileAction('u-gc-sym', { action: 'style', card: CH }, '', clock + 1);
    await profileAction('u-gc-sym', { action: 'giftSeen', k: q.gifts[0].k, c: 'worn' }, '', clock + 2);
    assert.equal(await val(`ppriv/${sym.pid}/gq`), null, 'the line is cleared …');
    const rec = await val(`gifts/${CH}`);
    assert.equal(rec.seenAt, clock + 2); assert.equal(rec.choice, 'worn', '… the gift\'s own record stays');
    row = rowOf(await adminAction('u-gc-owner', { action: 'giftList' }), CH);
    assert.deepEqual([row.st, row.seenAt, row.now], ['worn', clock + 2, true], 'SEEN · WORN · WORN NOW');
    // EQUIP FOR THEM on a card they already wear: refused (nothing to do)
    await rejects(adminAction('u-gc-owner', { action: 'giftEquipFor', card: CH }, clock), 409, 'worn');
    // LATER → KEPT; then EQUIP FOR THEM → WORN NOW, ONCE
    await adminAction('u-gc-owner', { action: 'giftGive', card: P1, tag: tagOf(maya) }, clock);
    q = await profileAction('u-gc-maya', { action: 'giftCheck' }, '', clock);
    await profileAction('u-gc-maya', { action: 'giftSeen', k: q.gifts[0].k, c: 'worn' }, '', clock + 3);   // (says WEAR IT, wears nothing: not believed)
    assert.equal((await val(`gifts/${P1}`)).choice, 'kept');
    assert.equal((await val(`profiles/${maya.pid}/cd`)) ?? null, null);
    const eq = await adminAction('u-gc-owner', { action: 'giftEquipFor', card: P1 }, clock + 4);
    assert.equal(await val(`profiles/${maya.pid}/cd`), P1, 'her worn card — the EQUIP IT write');
    assert.deepEqual(await val(`gifts/${P1}/eq`), { at: clock + 4, by: owner.pid });
    row = rowOf(eq, P1);
    assert.deepEqual([row.st, row.now, row.eq], ['kept', true, clock + 4], 'SEEN · KEPT · WORN NOW + equipped for her');
    assert.ok(Object.values((await val('audit')) || {}).some(l => l.act === 'giftEquipFor' && l.pid === maya.pid), 'audited');
    assert.equal((await profileAction('u-gc-maya', { action: 'me' }, '', clock + 5)).profile.cd, P1, 'her next load wears it');
    await profileAction('u-gc-maya', { action: 'style', card: '' }, '', clock + 6);   // (she changes it back in CUSTOMIZE)
    await rejects(adminAction('u-gc-owner', { action: 'giftEquipFor', card: P1 }, clock + 7), 409, 'done_once');
    assert.equal((await val(`profiles/${maya.pid}/cd`)) ?? null, null, 'once: her own pick stands');
    // EQUIP FOR THEM before the reveal: the reveal opens on EQUIPPED ✓ (giftCheck's on), the state WAITING · WORN NOW
    await adminAction('u-gc-owner', { action: 'giftGive', card: HF, tag: tagOf(maya) }, clock + 8);
    row = rowOf(await adminAction('u-gc-owner', { action: 'giftEquipFor', card: HF }, clock + 9), HF);
    assert.deepEqual([row.st, row.now], ['waiting', true]);
    q = await profileAction('u-gc-maya', { action: 'giftCheck' }, '', clock + 10);
    assert.equal(q.gifts[0].id, HF); assert.equal(q.gifts[0].on, true, 'the reveal opens on EQUIPPED ✓');
    // a card not theirs (given to someone, then taken out of their items) can't be equipped for them
    await adminAction('u-gc-owner', { action: 'giftGive', card: EN, tag: tagOf(old) }, clock);
    await ref(`pstats/${old.pid}/it/${EN}`).remove();
    await rejects(adminAction('u-gc-owner', { action: 'giftEquipFor', card: EN }, clock), 409, 'not_owned');
    await rejects(adminAction('u-gc-owner', { action: 'giftEquipFor', card: 'card-gift-zark' }, clock), 404, 'not_given');
    await rejects(adminAction('u-gc-owner', { action: 'giftEquipFor', card: 'card-gilded' }, clock), 400, 'bad_card');
    // A GIFT FROM BEFORE THE RECORD: still queued = WAITING; its line gone (no record) = SEEN, no date
    await ref(`gifts/${EN}`).update({ seenAt: null, choice: null });
    assert.equal(rowOf(await adminAction('u-gc-owner', { action: 'giftList' }), EN).st, 'waiting');
    await ref(`ppriv/${old.pid}/gq`).remove();
    row = rowOf(await adminAction('u-gc-owner', { action: 'giftList' }), EN);
    assert.deepEqual([row.st, row.seenAt], ['seen', 0]);
    // SHOW AGAIN: the seen SAY CHEESE waits again (once), plays, and its record updates
    row = rowOf(await adminAction('u-gc-owner', { action: 'giftShowAgain', card: CH }, clock + 20), CH);
    assert.deepEqual([row.st, row.again], ['waiting', true], 'WAITING — shown again');
    await rejects(adminAction('u-gc-owner', { action: 'giftShowAgain', card: CH }, clock + 21), 409, 'waiting');
    q = await profileAction('u-gc-sym', { action: 'giftCheck' }, '', clock + 22);
    assert.equal(q.gifts.length, 1); assert.equal(q.gifts[0].id, CH); assert.equal(q.gifts[0].on, true);
    await profileAction('u-gc-sym', { action: 'giftSeen', k: q.gifts[0].k, c: 'kept' }, '', clock + 23);
    row = rowOf(await adminAction('u-gc-owner', { action: 'giftList' }), CH);
    assert.deepEqual([row.st, row.seenAt, row.now, row.again], ['kept', clock + 23, true, false]);
    assert.ok(Object.values((await val('audit')) || {}).some(l => l.act === 'giftShowAgain' && l.pid === sym.pid), 'audited');
  } finally { process.env.ADMIN_PIDS = ''; await ref('audit').remove(); await ref('gifts').remove(); }
});

// FRIENDS B — FACE ID / PASSKEY SIGN-IN (api/_lib/passkeys.js): ADD on the card's ACCOUNT → a new device SIGNS IN WITH FACE ID → the same card,
// exactly like a restore key; a wrong origin, a replayed challenge, a removed passkey, a cloned one (the counter) and no Face ID all refuse
test('PASSKEYS: add → sign in on a new device → the same card; the bad cases refuse', async () => {
  const O = 'http://localhost:5173', UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1';
  const P = (uid, body) => profileAction(uid, { origin: O, ...body }, '', clock);
  const pkA = await ensure('u-pk-phone', 'PASSKAT');
  const auth = softAuthenticator({ origin: O, rpID: 'localhost' });
  // the RP: neonspeakeasy.com + localhost (off production) — nothing else
  assert.equal(rpOf('https://neonspeakeasy.com').rpID, 'neonspeakeasy.com');
  assert.equal(rpOf('http://localhost:5173/').rpID, 'localhost');
  assert.throws(() => rpOf('https://evil.example'), e => e.code === 'pk_origin');
  assert.equal(deviceLabel(UA), 'iPhone');
  await rejects(P('u-pk-phone', { action: 'pkRegOptions', origin: 'https://neon-speakeasy.evil' }), 400, 'pk_origin');
  // ADD FACE ID SIGN-IN: discoverable + Face ID required; the user handle is opaque (never the pid)
  const { options: ro } = await P('u-pk-phone', { action: 'pkRegOptions' });
  assert.equal(ro.rp.id, 'localhost');
  assert.equal(ro.authenticatorSelection.userVerification, 'required');
  assert.equal(ro.authenticatorSelection.residentKey, 'required');
  assert.ok(!String(ro.user.id).includes(pkA.pid) && ro.user.name.startsWith('PASSKAT#'), 'an opaque handle; the name tag as the account name');
  const reg = await profileAction('u-pk-phone', { action: 'pkRegister', origin: O, ua: UA, response: auth.create(ro) }, '', clock);
  assert.equal(reg.ok, true);
  assert.equal(reg.pk.length, 1); assert.equal(reg.pk[0].n, 'iPhone'); assert.equal(reg.pk[0].at, clock);
  assert.equal(await val('pkch/u-pk-phone/r'), null, 'the challenge is used once');
  // the same answer again (a replayed challenge) → refused
  await rejects(P('u-pk-phone', { action: 'pkRegister', response: auth.create(ro) }), 400, 'pk_stale');
  // the card's 'me' lists it (ACCOUNT's PASSKEYS) — label + dates only, never the key material
  const me = await P('u-pk-phone', { action: 'me' });
  assert.deepEqual(Object.keys(me.pk[0]).sort(), ['at', 'h', 'n', 'u']);
  // a NEW DEVICE (another uid, nothing saved) signs in → the same card
  tick();
  const { options: ao } = await P('u-pk-new', { action: 'pkAuthOptions' });
  assert.equal(ao.userVerification, 'required'); assert.deepEqual(ao.allowCredentials || [], []);
  const r = await P('u-pk-new', { action: 'pkAuth', response: auth.get(ao) });
  assert.equal(r.pid, pkA.pid); assert.equal(r.via, 'passkey');
  assert.equal(await val('uids/u-pk-new'), pkA.pid, 'this device joined the card');
  assert.ok(await val(`ppriv/${pkA.pid}/uids/u-pk-new`));
  assert.equal((await P('u-pk-phone', { action: 'me' })).pk[0].u, clock, 'last used');
  // a replayed sign-in (the same signed answer) → refused (the challenge went with the first)
  const { options: ao2 } = await P('u-pk-new2', { action: 'pkAuthOptions' });
  const ans2 = auth.get(ao2);
  assert.equal((await P('u-pk-new2', { action: 'pkAuth', response: ans2 })).pid, pkA.pid);
  await rejects(P('u-pk-new2', { action: 'pkAuth', response: ans2 }), 400, 'pk_stale');
  // a challenge made for ANOTHER device can't be answered from this one
  const { options: ao3 } = await P('u-pk-x1', { action: 'pkAuthOptions' });
  await rejects(P('u-pk-x2', { action: 'pkAuth', response: auth.get(ao3) }), 400, 'pk_stale');
  // a wrong origin inside the signed answer (a phishing page) → refused
  const { options: ao4 } = await P('u-pk-x3', { action: 'pkAuthOptions' });
  await rejects(P('u-pk-x3', { action: 'pkAuth', response: auth.get(ao4, { origin: 'https://neonspeakeasy.evil' }) }), 400, 'pk_bad');
  // an expired challenge (5 min) → refused
  const { options: ao5 } = await P('u-pk-x4', { action: 'pkAuthOptions' });
  tick(6 * 60_000);
  await rejects(P('u-pk-x4', { action: 'pkAuth', response: auth.get(ao5) }), 400, 'pk_stale');
  // the signature counter went backwards (a cloned authenticator) → refused
  const { options: ao6 } = await P('u-pk-x5', { action: 'pkAuthOptions' });
  await rejects(P('u-pk-x5', { action: 'pkAuth', response: auth.get(ao6, { counter: 1 }) }), 400, 'pk_bad');
  // no Face ID (user verification missing) → refused
  const noUv = softAuthenticator({ origin: O, rpID: 'localhost', uv: false });
  const { options: ro2 } = await P('u-pk-phone', { action: 'pkRegOptions' });
  assert.ok(ro2.excludeCredentials.some(c => c.id === auth.id), 'the phone is told which passkey it already holds');
  await rejects(P('u-pk-phone', { action: 'pkRegister', response: noUv.create(ro2) }), 400, 'pk_bad');
  // a passkey nobody registered → refused
  const stray = softAuthenticator({ origin: O, rpID: 'localhost' });
  const { options: ao7 } = await P('u-pk-x6', { action: 'pkAuthOptions' });
  await rejects(P('u-pk-x6', { action: 'pkAuth', response: stray.get(ao7) }), 404, 'pk_unknown');
  // REMOVE on ACCOUNT → that passkey no longer signs in (the Signal API's list comes back for the phone)
  const rm = await P('u-pk-phone', { action: 'pkRemove', h: reg.h });
  assert.deepEqual(rm.pk, []); assert.equal(rm.signal.rpId, 'localhost'); assert.deepEqual(rm.signal.ids, []);
  assert.equal(await val(`pkx/${reg.h}`), null);
  const { options: ao8 } = await P('u-pk-x7', { action: 'pkAuthOptions' });
  await rejects(P('u-pk-x7', { action: 'pkAuth', response: auth.get(ao8) }), 404, 'pk_unknown');
  // the sign-ins share the restore key's limit (10 an hour a device)
  for (let i = 0; i < 10; i++) { const { options } = await P('u-pk-lim', { action: 'pkAuthOptions' }); await P('u-pk-lim', { action: 'pkAuth', response: stray.get(options) }).catch(() => {}); }
  const { options: ao9 } = await P('u-pk-lim', { action: 'pkAuthOptions' });
  await rejects(P('u-pk-lim', { action: 'pkAuth', response: stray.get(ao9) }), 429, 'restore_limit');
  tick();
});

// CITY FIXES + HOLD'EM — THE BILLBOARD's switch (/admin): admins only, audited, reaching every phone through the public live feed (radio.base)
test('CITY PASS 2 — THE ROOF BOARD REDONE: the billboard switches are RETIRED — /admin answers none of them, the public feed carries no `base` / `drop`', async () => {
  const { cityLiveNow } = await import('../../api/admin.js');
  const owner = await ensure('u-bb-own', 'BoardOwner');
  process.env.ADMIN_PIDS = `${owner.pid}`;
  try {
    for (const action of ['billboardState', 'billboardSet', 'billboardJaywalk', 'billboardDrop']) await assert.rejects(adminAction('u-bb-own', { action, on: false, mode: 'off' }), `${action}: no such action any more`);
    const radio = (await cityLiveNow()).radio;
    assert.ok(!('base' in radio) && !('drop' in radio), 'the feed: no switch (an older page reads that as no switch)');
  } finally { process.env.ADMIN_PIDS = ''; }
});

// JAYWALK H6A — THE FOUR CARDS + YOUR BEST ANYWHERE, through /api/report: a MATCH whose owner is still in at THE MOTHERSHIP's tick (a real
// paced bot log on the course the room's first GO picked, in server-stamped chunks) → the server's own replay finds the feats → their
// achievements + cards, once; the match run's lanes raise the SAME best a solo run raises (jaywalk-solo), told as a NEW BEST; the guest's
// too; a second report changes nothing. (The catch-up: the server never kept a counted match's lanes — results/{key} holds XP outcomes
// only, the proof nodes leave with the room — so there is nothing to heal from: docs/jaywalk.md "YOUR BEST".)
test('JAYWALK H6A — a match report: the feats from the SERVER\'s replay → the cards (BEAM ME UP), the match run raises YOUR BEST, once', async (t) => {
  const { seedOf, GO_LEAD_MS, featsOf } = await import('../../js/games/jaywalk/logic.js');
  const { createCourse } = await import('../../js/games/jaywalk/course.js');
  const { createRun, step, isOver, resultOf } = await import('../../js/games/jaywalk/engine.js');
  const { packLog } = await import('../../js/games/jaywalk/replay.js');
  const { greedyBot, playBot } = await import('../../js/games/jaywalk/bot.js');
  const TU = await import('../../js/games/jaywalk/tuning.js');
  const U = ['u-h6a1', 'u-h6a2'], NAME = ['SHIPOWNER', 'SHIPGUEST'];
  for (let i = 0; i < 2; i++) await ensure(U[i], NAME[i]);
  const P = await Promise.all(U.map(u => val(`uids/${u}`)));
  await ref('testReportAll').set(null);
  await ref(`testAdmins/${P[0]}`).set(true);
  onV2Day(t); tick(120_000);
  const code = nextCode(), g0 = clock - 420_000, playAt = g0 + GO_LEAD_MS;
  // the owner's run: a PACED bot (it rests on plain grass while the wall is K lanes behind) still in at the cap — tried on the courses of
  // a few match ids until one lasts the 6 minutes (≈ 1 in 60)
  let matchId = '', seed = '', own = null;
  for (let k = 0; k < 900 && !own; k++) for (const K of [2, 3, 4]) {
    matchId = `h${k.toString(36)}a${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12); seed = seedOf(code, matchId, g0);
    const course = createCourse(seed, { cv: 2 }), run = createRun({ seed, mode: 'match' }), bot = greedyBot({ seed: `ship${k}` }), log = [];
    let last = -9;
    while (!isOver(run) && run.t <= TU.MODES.match.cap + 5) {
      const L = course.lane(run.y);
      let d = run.st === 'idle' && L.type === 'grass' && !L.ufo && run.y - run.wall / TU.FP > K ? '' : bot(run, course);
      if (d && run.t - last < TU.MIN_INPUT_GAP) d = '';
      if (d) { log.push({ t: run.t, d }); last = run.t; }
      step(run, course, d);
    }
    if (run.st === 'taken') { own = { log, live: resultOf(run) }; break; }
  }
  assert.ok(own, 'a paced run that is still in at THE MOTHERSHIP\'s tick');
  const course = createCourse(seed, { cv: 2 }), grun = createRun({ seed, mode: 'match' }), glog = playBot(grun, course, greedyBot({ seed: seed + 'g' }), 300);
  while (!isOver(grun)) step(grun, course, '');
  const chunks = log => { const c = {}; let from = 0, k = 0; while (from < log.length) { const edge = (Math.floor(log[from].t / 30) + 1) * 30; let to = from; while (to < log.length && log[to].t < edge) to++; c[k++] = { s: packLog(log.slice(0, to), from), at: playAt + Math.ceil(edge * 1000 / 60) + 140 }; from = to; } return c; };
  const nodes = { t0: g0 - 400, [U[0]]: { go: g0, cv: 2, c: chunks(own.log), e: { l: own.live.lanes, t: own.live.tick, w: 'taken' } }, [U[1]]: { go: g0 + 31, cv: 2, ...(glog.length ? { c: chunks(glog) } : {}), e: { l: grun.best, t: grun.bestT, w: grun.cause } } };   // (the tree as a phone writes it now: THE STAMP + each node's course version)
  const participants = { [U[0]]: true, [U[1]]: true };
  await ref(`rooms/${code}`).update({
    meta: { hostId: U[0], status: 'playing', createdAt: clock - 900_000, activeAt: clock },
    players: Object.fromEntries(U.map((u, i) => [u, { name: NAME[i], color: 'cyan', avatar: 'bolt', joinedAt: i + 1, pid: P[i] }])),
    // (the host's own values — WRONG on purpose: the server never reads them; a forged feat string too)
    game: { id: 'jaywalk', matchId, phase: 'final', mode: 'match', seed: 'forged', playAt: 12345, g0: 1, participants, phaseStartAt: clock, results: { [U[0]]: { l: 1, t: 5, w: 'car', e: 9 }, [U[1]]: { l: 99999, t: 5, w: 'taken', e: 9, x: 1, f: 'boom ufo airfield mothership' } } },
    [`night/${matchId}`]: { g: 'jaywalk', at: clock, p: { [U[0]]: 3, [U[1]]: 1 }, n: { [U[0]]: 'N', [U[1]]: 'N' } },
    [`jw/${matchId}`]: nodes,
  });
  const JW = { boom: 'sonic-boom', ufo: 'close-encounter', airfield: 'right-of-way', mothership: 'beam-me-up' }, mine = Object.keys(JW).filter(k => own.live.feats[k]).map(k => JW[k]).sort();
  assert.ok(mine.includes('beam-me-up'), `the owner's run: lane ${own.live.lanes}, feats "${featsOf(own.live)}"`);
  const r = await report(U[0], { code, matchId });
  assert.equal(r.status, 'counted');
  assert.equal(!!r.outcome.win, true, 'the farthest still wins the match — the mothership takes nothing from it');
  assert.deepEqual((r.outcome.ach || []).filter(x => Object.values(JW).includes(x)).sort(), mine, 'the cards = the feats the SERVER\'s replay found — BEAM ME UP among them');
  assert.ok(r.outcome.items.includes('card-beammeup'), 'its card: BEAM ME UP');
  assert.deepEqual(r.outcome.pbs.filter(p => p.b === 'jaywalk-solo').map(p => [p.v, p.first]), [[own.live.lanes, true]], `YOUR BEST ANYWHERE: the MATCH run's ${own.live.lanes} lanes are the owner's best`);
  assert.equal((await stats(U[0])).b['jaywalk-solo'].a, own.live.lanes);
  // the guest: credited from their own replay — never the host's forged row (99,999 lanes + all four feats)
  const done = await val(`results/${code}_${matchId}`), og = done.o[P[1]];
  assert.ok(og, 'the guest is credited');
  assert.deepEqual((og.ach || []).filter(x => Object.values(JW).includes(x)), [], 'the forged feats in the room\'s own results earn nothing');
  const gb = (await stats(U[1])).b || {};
  assert.equal(gb['jaywalk-solo'] ? gb['jaywalk-solo'].a : 0, grun.best, `the guest's best = their own ${grun.best} lanes`);
  // once: the same match again changes nothing; YOUR TABLE reads the same best
  assert.equal((await report(U[1], { code, matchId }, clock + 4000)).status, 'done');
  assert.equal((await stats(U[0])).b['jaywalk-solo'].a, own.live.lanes);
  const held = Object.keys((await stats(U[0])).ac || {}).filter(x => Object.values(JW).includes(x)).sort();
  assert.deepEqual(held, mine, 'each held once');
  const tb = await profileAction(U[0], { action: 'table', b: 'jaywalk-solo' }, '', clock);
  assert.equal((tb.rows.find(x => x.me) || {}).v, own.live.lanes, 'YOUR TABLE: the best a match run set');
});

// JAYWALK v3 — THE SERVER CASE (THE SMOKE FIX, Group 1 — FREEFALL CLOUD FIX's note: every JAYWALK case above is a v2 case; v3 = ENDLESS, Dec 2 —
// docs/jaywalk.md "ENDLESS"). ONE match shape on BOTH sides of THE v3 SWITCH, on a FIXED clock (TESTS ARE NEVER DATE-BOUND — the clock goes back to
// where the file was after; THE SWITCH is the real one, never moved): the course-reading PLANNER (bot.js#steadyBot — it outruns the blackout) +
// a human-like run that stops at 12 lanes. v2 (THE FIRST GO before 4 am): THE MOTHERSHIP ends it at 6:00 (taken) and the report counts once the
// cap's grace passed. v3 (after): no end at her tick — while the planner is live the report waits (425 still_live, the host's `final` or not) and
// the host's director holds the podium; at its own out the podium + the report: the card (BEAM ME UP) to the one still in at her tick, never to
// the one already out; the server's row on v3, its end past 6:00, never 'taken'. (THE HOLD off here, as for every JAYWALK case but its own.)
test('JAYWALK v3 (ENDLESS) — a MATCH through the report on both sides of THE v3 SWITCH (a fixed clock): v2 ends at THE MOTHERSHIP; v3 plays past her tick — the report waits while the run is live, the podium + the count at the last out, her card to the one still in', async (t) => {
  const JL = await import('../../js/games/jaywalk/logic.js'), JE = await import('../../js/games/jaywalk/engine.js'), JC = await import('../../js/games/jaywalk/course.js');
  const JT = await import('../../js/games/jaywalk/tuning.js'), JH = await import('../../scripts/jaywalk-humans.mjs'), { packLog } = await import('../../js/games/jaywalk/replay.js');
  const V = await import('../../js/games/jaywalk/versions.js'), { steadyBot } = await import('../../js/games/jaywalk/bot.js'), { nextStep } = await import('../../js/games/jaywalk/director.js');
  const { jaywalkMatch } = await import('../../api/_lib/jaywalk.js');
  const keepClock = clock; V.setCv3Switch(null); t.after(() => { clock = Math.max(clock, keepClock); V.setCv3Switch(null); });
  await ref('testJwAntiCheat').set(false);
  const SHIP = JT.MODES.match.cap, MS = 1000 / 60;
  // (two players a side — each side its own pair, so her card is a FIRST each time)
  const NAME = ['PLANNER', 'WALKER'], pair = async x => { const U = [`u-jv3-${x}a`, `u-jv3-${x}b`]; for (let i = 0; i < 2; i++) await ensure(U[i], `${NAME[i]}${x.toUpperCase()}`); return { U, P: await Promise.all(U.map(u => val(`uids/${u}`))) }; };
  /** one run's proof node, as a phone writes it (a chunk a second, 120 ms late) — `until` = the server time so far (a live node: no `e` yet) */
  const nodeOf = (S, cv, go, run, log, until = Infinity) => { const c = {}; let from = 0, k = 0;
    while (from < log.length) { const edge = (Math.floor(log[from].t / 60) + 1) * 60; let to = from; while (to < log.length && log[to].t < edge) to++; const at = S.playAt + Math.round(edge * MS) + 120; if (at > until) break; c[k++] = { s: packLog(log.slice(0, to), from), at }; from = to; }
    return { go, cv, c, ...(until === Infinity ? { e: { l: run.best, t: run.bestT, w: run.cause || '' } } : {}) }; };
  // (THE HARDENING PASS — NO RED IS EVER CARRIED: the room code came from the suite's shared nextCode() counter, so its SEED moved whenever an
  //  earlier test seeded one room more (the B1 test did: the planner then hit a wall at 5:56). Now the match takes the first code of its OWN fixed
  //  list whose runs are the ones this test is about — the same pick every run, whatever ran before it)
  const CODES = Array.from({ length: 120 }, (_, i) => `J${'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(i / 24) % 24]}${'ABCDEFGHJKLMNPQRSTUVWXYZ'[i % 24]}V`);
  const match = (cv, g0, want) => {
    for (const code of CODES) {
      const matchId = `v${cv}${Math.floor(g0 % 1e6).toString(36)}`, S = JL.matchStart(code, matchId, { x: { go: g0 } }), course = JC.createCourse(S.seed, { cv });
      const A = JE.createRun({ seed: S.seed, mode: 'match', cv }), aLog = JH.playLog(A, course, steadyBot({ seed: S.seed, horizon: 240, budget: 4000 }), SHIP + 40 * 60);
      while (!JE.isOver(A)) JE.step(A, course, '');
      const B = JE.createRun({ seed: S.seed, mode: 'match', cv }), bLog = JH.playLog(B, JC.createCourse(S.seed, { cv }), JH.humanBot('good', { seed: 'v3b' }), SHIP, 12);
      while (!JE.isOver(B)) JE.step(B, course, '');
      if (want(A, B)) return { code, matchId, S, A, aLog, B, bLog, g0, cv };
    }
    throw new Error(`no fixture code gives the v${cv} runs this test is about`);
  };
  const room = async (M, { U, P }, tree, night = { [U[0]]: 3, [U[1]]: 1 }) => ref(`rooms/${M.code}`).update({
    meta: { hostId: U[0], status: 'playing', createdAt: clock - 900_000, activeAt: clock },
    players: Object.fromEntries(U.map((u, i) => [u, { name: `${NAME[i]}${i}`, color: 'cyan', avatar: 'bolt', joinedAt: i + 1, pid: P[i] }])),
    presence: Object.fromEntries(U.map(u => [u, { online: true, lastSeen: clock, v: 2, c: { a: true } }])),
    // (the host's own values — never read: the server judges the tree)
    game: { id: 'jaywalk', matchId: M.matchId, phase: 'final', mode: 'match', seed: 'host', playAt: M.S.playAt, g0: M.g0, participants: Object.fromEntries(U.map(u => [u, true])), settings: {}, phaseStartAt: clock, results: { [U[0]]: { l: 1, t: 1, w: 'car', e: 1 }, [U[1]]: { l: 1, t: 2, w: 'car', e: 2 } } },
    [`night/${M.matchId}`]: { g: 'jaywalk', at: clock, p: night, n: Object.fromEntries(U.map((u, i) => [u, NAME[i]])) },
    [`jw/${M.matchId}`]: tree,
  });
  const cards = o => ((o && o.ach) || []).filter(x => x === 'beam-me-up');
  // ---- v2: THE FIRST GO an hour before the switch — THE MOTHERSHIP is the finish line
  const W2 = await pair('v2'), { U, P } = W2;
  const M2 = match(2, V.CV3_SWITCH_MS - 3_600_000, A => A.st === 'taken' && A.cause === 'taken' && A.end === SHIP);
  assert.equal(V.versionAt(M2.g0), 2);
  assert.deepEqual([M2.A.st, M2.A.cause, M2.A.end], ['taken', 'taken', SHIP], `v2: the planner TAKEN at 6:00 (${M2.A.best} lanes)`);
  const T2 = { [U[0]]: nodeOf(M2.S, 2, M2.g0, M2.A, M2.aLog), [U[1]]: nodeOf(M2.S, 2, M2.g0 + 40, M2.B, M2.bLog) };
  const J2 = jaywalkMatch({ code: M2.code, matchId: M2.matchId, uids: U, nodes: T2 }), r2 = J2.game.results;
  assert.deepEqual([r2[U[0]].cv, r2[U[0]].w, r2[U[0]].e, r2[U[0]].l, !!r2[U[0]].bad], [2, 'taken', SHIP, M2.A.best, false], `the server's v2 row: ${JSON.stringify(r2[U[0]])}`);
  clock = M2.S.playAt + Math.round(SHIP * MS) + 30_000;
  await room(M2, W2, T2);
  const c2 = await report(U[1], M2);
  assert.equal(c2.status, 'counted', 'v2: counted once the cap + its grace passed');
  const o2 = (await val(`results/${M2.code}_${M2.matchId}`)).o;
  assert.deepEqual([o2[P[0]].win, o2[P[1]].win], [true, false]); assert.deepEqual([cards(o2[P[0]]), cards(o2[P[1]])], [['beam-me-up'], []], 'v2: MADE IT TO THE MOTHERSHIP = her card');
  // ---- v3: THE FIRST GO a day after the switch — no clock: the planner plays on past her tick
  const W3 = await pair('v3'), U3 = W3.U, P3 = W3.P;
  const M3 = match(3, V.CV3_SWITCH_MS + 86_400_000 + 3_600_000, (A, B) => A.ms === 1 && A.end > SHIP + 60 && A.cause !== 'taken' && A.cause !== 'cap' && B.end < SHIP);
  assert.equal(V.versionAt(M3.g0), 3);
  assert.ok(M3.A.ms === 1 && M3.A.end > SHIP + 60 && M3.A.cause !== 'taken' && M3.A.cause !== 'cap', `v3: the planner still in at her tick, out later by its own end (tick ${M3.A.end}, ${M3.A.cause}, ${M3.A.best} lanes)`);
  assert.ok(M3.B.end < SHIP, `v3: the walker out before her (tick ${M3.B.end})`);
  const lastOut = M3.S.playAt + Math.round(M3.A.end * MS), mid = M3.S.playAt + Math.round((SHIP + 30 * 60) * MS);   // (6:30 — v2's grace long past)
  assert.ok(mid < lastOut - 3000, 'the planner is still hopping at 6:30');
  const T3live = { [U3[0]]: nodeOf(M3.S, 3, M3.g0, M3.A, M3.aLog, mid), [U3[1]]: nodeOf(M3.S, 3, M3.g0 + 40, M3.B, M3.bLog) };
  const T3 = { [U3[0]]: nodeOf(M3.S, 3, M3.g0, M3.A, M3.aLog), [U3[1]]: T3live[U3[1]] };
  // the host's director: no podium at 6:30 while the planner is live — the podium at its out
  const g3 = { id: 'jaywalk', matchId: M3.matchId, mode: 'match', phase: 'play', participants: Object.fromEntries(U3.map(u => [u, true])), seed: M3.S.seed, playAt: M3.S.playAt, g0: M3.g0, phaseStartAt: M3.S.playAt };
  const online = Object.fromEntries(U3.map(u => [u, true]));
  assert.equal(nextStep(g3, { now: mid, live: { runs: T3live }, code: M3.code, online }), null, 'v3 at 6:30: no podium (v2 ended at 6:09)');
  const fin = nextStep(g3, { now: lastOut + 1000, live: { runs: T3 }, code: M3.code, online });
  assert.equal(fin && fin.phase, 'final', 'the podium at the last out');
  assert.ok(fin.results[U3[0]].e > SHIP && fin.results[U3[0]].cv === 3 && fin.results[U3[0]].w !== 'taken', `the host's podium row: ${JSON.stringify(fin.results[U3[0]])}`);
  // the report while the planner is live — a host that wrote `final` early gains nothing: it waits
  clock = mid;
  await room(M3, W3, T3live);
  await rejects(report(U3[1], M3), 425, 'still_live');
  assert.equal(await val(`results/${M3.code}_${M3.matchId}`), null, 'nothing counted while a run is live');
  // its out: the tree as the phones leave it → counted
  clock = lastOut + 5000;
  await ref(`rooms/${M3.code}/jw/${M3.matchId}/${U3[0]}`).set(T3[U3[0]]);
  const c3 = await report(U3[1], M3);
  assert.equal(c3.status, 'counted');
  const J3 = jaywalkMatch({ code: M3.code, matchId: M3.matchId, uids: U3, nodes: T3 }), r3 = J3.game.results;
  assert.deepEqual([r3[U3[0]].cv, r3[U3[0]].e, r3[U3[0]].l, !!r3[U3[0]].bad, r3[U3[0]].w === 'taken'], [3, M3.A.end, M3.A.best, false, false], `the server's v3 row: past 6:00, never taken (${JSON.stringify(r3[U3[0]])})`);
  assert.ok(r3[U3[0]].e > r2[U[0]].e, 'v3 ran past where v2 stopped');
  const o3 = (await val(`results/${M3.code}_${M3.matchId}`)).o;
  assert.deepEqual([o3[P3[0]].win, o3[P3[1]].win], [true, false]);
  assert.deepEqual([cards(o3[P3[0]]), cards(o3[P3[1]])], [['beam-me-up'], []], 'v3: her card to the one still in at her tick; the walker, out first, never');
  assert.ok((await stats(U3[0])).ac['beam-me-up'] && !((await stats(U3[1])).ac || {})['beam-me-up']);
  assert.ok(J3.game.results[U3[0]].f && /mothership/.test(J3.game.results[U3[0]].f) && !/mothership/.test(J3.game.results[U3[1]].f || ''), 'v3: the server\'s feats — the one still in at her tick');
  assert.equal((await report(U3[0], M3)).status, 'done', 'once');
  t.diagnostic(`v2: the planner taken at tick ${M2.A.end} (${M2.A.best} lanes) · v3: still in at ${SHIP}, out at tick ${M3.A.end} (${M3.A.cause}, ${M3.A.best} lanes); the walker out at ${M3.B.end}`);
});

test('CITY FIXES — THE TAP WATCH on the server: LOST TAP is its own kind with its own buckets; the log keeps the newest per kind', async () => {
  const { LOST_LIMITS } = await import('../../api/log.js'); const { prunePlan, REPORT_KEEP } = await import('../../api/_lib/prune.js'); const { groupReports } = await import('../../js/admin/groups.js');
  assert.deepEqual(cleanReport({ kind: 'lost', text: 'A LOST TAP' }), { kind: 'lost', text: 'A LOST TAP' });
  assert.ok(LOST_LIMITS.ipPerHour > REPORT_LIMITS.ipPerHour && LOST_LIMITS.text < REPORT_LIMITS.text);
  const phonelog = {};
  for (let i = 0; i < REPORT_KEEP + 10; i++) phonelog[`l${i}`] = { at: 1000 + i, kind: 'lost' };
  phonelog.h1 = { at: 1, kind: 'hang' };   // the OLDEST of all — still kept: its kind has one
  const plan = prunePlan({ phonelog }, 5000);
  assert.equal(plan.phonelog.length, 10, 'only the lost taps past the keep go');
  assert.ok(!plan.phonelog.includes('h1'), 'a hang is never pushed out by lost taps');
  const g = groupReports([{ id: 'a', kind: 'lost', at: 1 }, { id: 'b', kind: 'hang', at: 2 }]);
  assert.deepEqual(g.map(x => x.title).sort(), ['HANG', 'LOST TAP']);
});

// BOARD 2.0 A — THE OVERALL BOARD = XP THIS WEEK (lb/xp/{period}/{pid} — server-written in the same update as the XP): a match puts both
// periods up; a replayed report writes nothing; GET /api/board serves it like every board; the opt-out takes the rows off (YOUR rank is still
// returned); THE BACK-FILL rebuilds THIS WEEK from the records (a lost counter comes back) and a second run writes the same numbers
test('BOARD 2.0 A — THE OVERALL BOARD: XP this week + total XP, the replay, the opt-out, YOUR rank, THE BACK-FILL', async () => {
  const a = await ensure('u-xp-a', 'XPONE'), b = await ensure('u-xp-b', 'XPTWO');
  tick(10 * 60e3);
  const room = await seedRoom('overclock', ['u-xp-a', 'u-xp-b'], {}, { 'u-xp-a': 'XPONE', 'u-xp-b': 'XPTWO' });
  const r = await report('u-xp-a', room);
  assert.equal(r.status, 'counted');
  const wk = weekKey(clock);
  const sa = await stats('u-xp-a');
  assert.ok(sa.xw && sa.xw.wk === wk && sa.xw.x > 0, `this week's counter (${JSON.stringify(sa.xw)})`);
  assert.equal(await val(`lb/xp/${wk}/${a.pid}`), sa.xw.x, 'THIS WEEK on the board');
  assert.equal(await val(`lb/xp/all/${a.pid}`), sa.xp, 'ALL TIME = the total XP');
  // a replayed report (another phone, a retry) pays nothing + writes nothing
  const before = await val(`lb/xp/${wk}/${a.pid}`);
  await report('u-xp-b', room, clock + 5000);
  assert.equal(await val(`lb/xp/${wk}/${a.pid}`), before);
  assert.equal((await stats('u-xp-a')).xp, sa.xp);
  // the endpoint: a row = the public fields only, its value = the week's XP
  clearBoardCache();
  const q = await boardQuery({ b: 'xp', p: 'week' }, clock);
  const row = q.rows.find(x => x.id === boardId(a.pid));
  assert.ok(row && row.v === sa.xw.x && row.n === 'XPONE' && !('pid' in row), `the public row ${JSON.stringify(row)}`);
  assert.ok((await boardQuery({ b: 'xp', p: 'all' }, clock)).rows.some(x => x.id === boardId(a.pid) && x.v === sa.xp));
  // the opt-out: off the board, YOUR rank still returned
  await profileAction('u-xp-a', { action: 'show', on: false }, '', clock);
  const hid = await val(`profiles/${a.pid}/h`);
  if (hid) {
    // (setShown re-syncs on the REAL clock — this test's clock is October: the real week's key + ALL TIME are the ones it clears)
    assert.equal(await val(`lb/xp/all/${a.pid}`), null, 'the opt-out takes ALL TIME off');
    assert.equal(await val(`lb/xp/${weekKey(Date.now())}/${a.pid}`), null, 'and THIS WEEK');
    await ref(`lb/xp/${wk}/${a.pid}`).remove();
    const mine = (await profileAction('u-xp-a', { action: 'ranks', boards: ['xp'] }, '', clock)).ranks.xp;
    assert.ok(mine && mine.week && mine.week.v === sa.xw.x && mine.week.rank >= 1, `YOUR rank while hidden ${JSON.stringify(mine)}`);
    // (PD-1 GROUP 0: the opted-out player is out of their friends' XP THIS WEEK too — wx null; a shown friend keeps the number)
    await ref('/').update({ [`pfr/${a.pid}/f/${b.pid}`]: clock, [`pfr/${b.pid}/f/${a.pid}`]: clock });
    const fb = (await profileAction('u-xp-b', { action: 'friends' }, '', clock)).friends;
    const fa = fb && (fb.friends || fb).find ? (fb.friends || fb).find(c => c.pid === a.pid) : null;
    assert.ok(fa && fa.wx === null, `a hidden friend has no week number ${JSON.stringify(fa && { wx: fa.wx })}`);
    const fbb = (await profileAction('u-xp-a', { action: 'friends' }, '', clock)).friends;
    const fbx = fbb && (fbb.friends || fbb).find ? (fbb.friends || fbb).find(c => c.pid === b.pid) : null;
    assert.ok(fbx && typeof fbx.wx === 'number', `a shown friend keeps theirs ${JSON.stringify(fbx && { wx: fbx.wx })}`);
    await ref('/').update({ [`pfr/${a.pid}`]: null, [`pfr/${b.pid}`]: null });
  } else assert.fail('the opt-out action did not hide the profile');
  // THE BACK-FILL (admins only): a lost counter rebuilt from the records; a second run = the same numbers
  await rejects(adminAction('u-xp-b', { action: 'boardsBackfill' }, clock), 403, 'not_admin');
  process.env.ADMIN_PIDS = `${b.pid}`;
  try {
    await ref(`pstats/${b.pid}/xw`).remove();
    await ref(`lb/xp/${wk}/${b.pid}`).remove();
    const sb = await stats('u-xp-b');
    const dry = (await adminAction('u-xp-b', { action: 'boardsBackfill' }, clock)).backfill;
    assert.equal(dry.done, false);
    assert.equal(await val(`pstats/${b.pid}/xw`), null, 'the preview writes nothing');
    assert.ok(dry.preview.weekPlayers >= 2 && dry.preview.wk === wk, JSON.stringify(dry.preview));
    const run = (await adminAction('u-xp-b', { action: 'boardsBackfill', confirm: true }, clock)).backfill;
    assert.equal(run.done, true);
    const xw1 = await val(`pstats/${b.pid}/xw`), lb1 = await val(`lb/xp/${wk}/${b.pid}`);
    assert.equal(xw1.x, await val(`results/${room.code}_${room.matchId}/o/${b.pid}/xp/gain`), 'THIS WEEK = the match record\'s XP');
    assert.equal(lb1, xw1.x, 'back on the board');
    assert.equal(await val(`lb/xp/all/${b.pid}`), sb.xp);
    assert.equal(await val(`lb/xp/${wk}/${a.pid}`), null, 'a hidden player stays off');
    await adminAction('u-xp-b', { action: 'boardsBackfill', confirm: true }, clock);
    assert.deepEqual(await val(`pstats/${b.pid}/xw`), xw1, 'a second run: the same numbers');
    assert.ok(Object.values((await val('audit')) || {}).some(e => e && e.act === 'boardsBackfill'), 'audited');
  } finally { process.env.ADMIN_PIDS = ''; }
  tick();
});

// BOARD 2.0 A — THE ROWS' DATA + THE PLAYER PAGE's DATA: a public row carries the SLIM CARD's display ids and no forbidden field (every key walked);
// `player` for a friend, a stranger, a hidden player, one who blocked you; the TOP 3 RAREST achievements' names appear there only (held, ≤ 3)
test('BOARD 2.0 A — the rows\' slim-card data (no forbidden key) + THE PLAYER PAGE: friend · stranger · hidden · blocker · the top 3', async () => {
  const { ROW_KEYS } = await import('../../api/board.js');
  const { forgetPlayers } = await import('../../api/_lib/player.js');
  const v = await ensure('u-pp-v', 'VIEWER'), s = await ensure('u-pp-s', 'STAR'), h = await ensure('u-pp-h', 'SHY'), k = await ensure('u-pp-k', 'GRUMP');
  tick(10 * 60e3);
  for (const [u, n] of [['u-pp-s', 'STAR'], ['u-pp-h', 'SHY'], ['u-pp-k', 'GRUMP']]) { const room = await seedRoom('overclock', [u, 'u-pp-v'], {}, { [u]: n, 'u-pp-v': 'VIEWER' }); await report(u, room); tick(60e3); }
  await ref(`profiles/${s.pid}`).update({ cd: 'card-sg-btc', es: 'emb-sg-btc', tb: 'tube-gold', g: 'glow-neon' });
  clearBoardCache();
  // THE ROWS: every key is a display key; the worn card / emblem / tube / glow ride along; never a pid, a tag, a member Nº
  const q = await boardQuery({ b: 'xp', p: 'all' }, clock);
  assert.ok(q.rows.length >= 3);
  for (const r of q.rows) for (const key of Object.keys(r)) assert.ok(ROW_KEYS.includes(key), `a row's key "${key}"`);
  const sr = q.rows.find(r => r.id === boardId(s.pid));
  assert.deepEqual([sr.cd, sr.es, sr.tb, sr.g, sr.n], ['card-sg-btc', 'emb-sg-btc', 'tube-gold', 'glow-neon', 'STAR']);
  const dump = JSON.stringify(q);
  for (const p of [s, v, h, k]) { assert.ok(!dump.includes(p.pid), 'no pid'); assert.ok(!dump.includes(`"${p.profile.t}"`), 'no tag digits'); }
  // THE TOP 3 RAREST (n = 100 players): full-house 3 + kingpin 3 (a tie → the newest first), the-regular 10, first-round 50 (4th — not shown)
  await ref('pcount').update({ n: 100, 'a/first-round': 50, 'a/the-regular': 10, 'a/full-house': 3, 'a/kingpin': 3 });
  await ref(`pstats/${s.pid}/ac`).set({ 'first-round': 1, 'the-regular': 2, 'full-house': 3, kingpin: 4 });
  forgetPlayers();
  const later = clock + 5 * 60e3;   // (past the owners' one-minute cache)
  const P = body => profileAction('u-pp-v', { action: 'player', ...body }, '', later);
  // a stranger, by THE BOARD's row id + its board
  const st = await P({ b: 'xp', bid: boardId(s.pid) });
  assert.equal(st.rel, 'none');
  assert.deepEqual(st.top.map(t => t.id), ['kingpin', 'full-house', 'the-regular']);
  assert.deepEqual(st.top.map(t => t.pct), [3, 3, 10]);
  assert.ok(st.top.every(t => t.name && t.name !== t.id && t.group && t.tier), JSON.stringify(st.top));
  assert.deepEqual(Object.keys(st.card).sort(), ['a', 'at', 'c', 'cd', 'cn', 'es', 'fd', 'g', 'l', 'mn', 'n', 'r', 'tb'].sort());
  // (THE TWO MORE GIFTS PASS — the owner, Dec 12: EVERY full card carries the MEMBER Nº, THE BOARD's taps included — the page's card had none;
  //  a profile with no number yet gets the server's next one, never a made-up one)
  assert.ok(Number.isInteger(st.card.mn) && st.card.mn > 0 && st.card.mn === await val(`profiles/${s.pid}/mn`), `the member Nº rides the card (${st.card.mn})`);
  assert.equal(st.card.cd, 'card-sg-btc'); assert.ok(st.band && st.streak && typeof st.streak.alive === 'boolean');
  // FIXES R2 (the owner's SCORES add-on): a row of a daily's EVERYONE · TODAY list — its board id found in THAT daily's top for today (dg)
  {
    const { streakDay } = await import('../../js/core/streak.js');
    const tp = `dly/password/${streakDay(later)}/t`, keep = await val(tp);
    await ref(tp).set({ v: 1, rows: [{ k: s.pid, s: 3, at: later - 60e3 }] });
    try {
      assert.equal((await P({ id: boardId(s.pid), dg: 'password' })).card.cd, 'card-sg-btc', 'found through the day\'s top');
      await rejects(P({ id: '0123456789abcdef', dg: 'password' }), 404, 'no_profile');   // (not in the day's top, nor on a board)
    } finally { await ref(tp).set(keep || null); }
  }
  // CARD NAMES YOU CAN SEE (the owner, Nov 13): the WORN card's name rides along (`cn`) — a stranger's full card is never blank — and NO other
  // item's name: not the emblem / tube / glow they wear, not an un-equipped card they own, not a card nobody here owns (the catalog stays server-only)
  const { ITEM_ROWS } = await import('../../api/_lib/catalog.js');
  const IN = Object.fromEntries(ITEM_ROWS.map(x => [x.id, x.name]));
  assert.equal(st.card.cn, IN['card-sg-btc'], 'the worn card name');
  {
    await ref(`pstats/${s.pid}/it`).update({ 'card-velvet': 1, 'card-sg-ufo': 2 });   // owned, NOT worn
    forgetPlayers();
    const again = JSON.stringify(await P({ b: 'xp', bid: boardId(s.pid) }));
    const leaks = ITEM_ROWS.filter(x => x.name && x.name !== st.card.cn && x.name !== st.band && !st.top.some(t => t.name === x.name) && again.includes(`"${x.name}"`)).map(x => x.name);
    assert.deepEqual(leaks, [], 'no un-equipped / unearned item name on the answer');
    for (const id of ['card-velvet', 'card-sg-ufo', 'tube-gold', 'glow-neon']) assert.ok(IN[id] && !again.includes(`"${IN[id]}"`), `${id}'s name never leaves the server`);   // (emb-sg-btc shares the card's name)
    await ref(`pstats/${s.pid}/it`).update({ 'card-velvet': null, 'card-sg-ufo': null });
  }
  const sd = JSON.stringify(st);
  for (const bad of [s.pid, 'pid', '"key"', '"xp"', '"g":{', 'wins', 'stats']) assert.ok(!sd.includes(bad), `the answer never carries ${bad}`);
  // (the tag = four random digits: looked for in all of the answer but its clock times, whose 13 digits hold any four of them now and then — cloud run 51741824238, "7336")
  const noTimes = o => JSON.stringify(o).replace(/(?<=:)1\d{12}(?=[,}])/g, '0'), t_ = s.profile.t;
  assert.ok(!noTimes(st).includes(t_), `the answer never carries the tag ${t_}: ${noTimes(st)}`);
  assert.ok(!noTimes({ at: Number(`1798${t_}00000`) }).includes(t_) && noTimes({ n: `STAR#${t_}` }).includes(t_) && noTimes({ t: t_, at: 1 }).includes(t_) && noTimes({ t: Number(t_) }).includes(t_), 'a clock time is no tag; a tag anywhere else is found');
  // by pid (a friend / a room player) + the RELATIONSHIP from YOUR list: request sent → friend
  await profileAction('u-pp-v', { action: 'friendAdd', pid: s.pid }, '', later);
  assert.equal((await P({ pid: s.pid })).rel, 'out');
  assert.equal((await profileAction('u-pp-s', { action: 'player', pid: v.pid }, '', later)).rel, 'in');
  await profileAction('u-pp-s', { action: 'friendAccept', pid: v.pid }, '', later);
  const fr = await P({ id: s.pid });
  assert.equal(fr.rel, 'friend'); assert.equal(fr.top.length, 3);
  // FR7 FIXES A — C6: a rude username on THE PLAYER PAGE = its HOUSE NICKNAME for a stranger; the player themself + a friend see the name
  await ref(`profiles/${s.pid}/n`).set('sh1tlord'); forgetPlayers();
  const rude = await profileAction('u-pp-k', { action: 'player', pid: s.pid }, '', later);
  assert.equal(rude.card.n, houseNick(boardId(s.pid)).n, 'a stranger: the house nickname');
  assert.ok(!JSON.stringify(rude).toLowerCase().includes('sh1t'));
  assert.equal((await P({ id: s.pid })).card.n, 'sh1tlord', 'a friend: the name');
  assert.equal((await profileAction('u-pp-s', { action: 'player', pid: s.pid }, '', later)).card.n, 'sh1tlord', 'the player themself: the name');
  // …and a FRIEND REQUEST from that name: the house nickname in the other player's list
  await profileAction('u-pp-s', { action: 'friendAdd', pid: k.pid }, '', later);
  const fl = await profileAction('u-pp-k', { action: 'friends' }, '', later);
  const req = (fl.in || []).find(c => c.bid === boardId(s.pid));
  assert.ok(req, 'the request arrived');
  assert.equal(req.n, houseNick(boardId(s.pid)).n, 'a request from a rude name: the house nickname');
  // THE CITY POLISH PASS — S8: a request names its sender by the BOARD ID only — never the pid (nor in the sender's own sent list)
  assert.equal(req.pid, undefined, 'S8: no pid on a request');
  assert.ok(!JSON.stringify(fl.in).includes(s.pid) && !JSON.stringify(fl.out || []).includes(s.pid), 'S8: the pid nowhere in the lists');
  const sl = await profileAction('u-pp-s', { action: 'friends' }, '', later);
  assert.ok((sl.out || []).some(c => c.bid === boardId(k.pid)) && !JSON.stringify(sl.out).includes(k.pid), 'S8: the sent list by board id only');
  // …and the action goes by that board id (found in YOUR OWN list on the server) — the player page opens from it too
  const dec = await profileAction('u-pp-k', { action: 'friendDecline', bid: req.bid }, '', later);
  assert.ok(dec.ok && dec.pid === undefined && !(dec.state.in || []).some(c => c.bid === req.bid), 'DECLINE by the board id: done, and the answer names no pid');
  await ref(`profiles/${s.pid}/n`).set('STAR'); forgetPlayers();
  // a hidden player → only what a room shows (name + emblem), no card, no achievements
  await profileAction('u-pp-h', { action: 'show', on: false }, '', later);
  forgetPlayers();
  const hid = await P({ pid: h.pid });
  assert.equal(hid.limited, true); assert.deepEqual(Object.keys(hid.card).sort(), ['a', 'c', 'es', 'n']); assert.equal(hid.top, undefined);
  // a player who BLOCKED you → the same; your own block reads `blocked`
  await profileAction('u-pp-k', { action: 'friendBlock', pid: v.pid }, '', later);
  const bl = await P({ pid: k.pid });
  assert.equal(bl.limited, true); assert.equal(bl.rel, 'none', 'their block is never told'); assert.equal(bl.top, undefined);
  await profileAction('u-pp-v', { action: 'friendBlock', pid: k.pid }, '', later);
  assert.equal((await P({ pid: k.pid })).rel, 'blocked');
  // yourself: the whole page; nobody → 404
  assert.equal((await P({ pid: v.pid })).rel, 'self');
  await rejects(P({ pid: 'pzzzzzzzzzzz' }), 404, 'no_profile');
  await rejects(P({ b: 'xp', bid: '0123456789abcdef' }), 404, 'no_profile');
  // the names reach no other answer: the board, YOUR card's `me` (you don't hold them), a friend's list
  const names = st.top.map(t => t.name);
  const others = JSON.stringify([await boardQuery({ b: 'xp', p: 'week' }, clock), await profileAction('u-pp-v', { action: 'friends' }, '', later)]);
  for (const n of names) assert.ok(!others.includes(n), `"${n}" only on the player page`);
  tick();
});

// PLAY NOW — Group 2: WHO'S ON (api/_lib/radio.js#whosOnNow — the owner's live list; the radio's LEDGER + /admin STATS): built by the SERVER from
// here/ (the ~5-min hello now says WHERE: the city / a daily), the LIVE rooms (exact — online members) and the daily's own record (started, no
// score); each person as THE BOARD shows them (no pid / key / tag digits); guests only counted; the crew + a nobody refused
test('PLAY NOW — WHO\'S ON: the city + a room + a solo run + a daily, sorted; guests on one line; the owner only; no private field', async () => {
  const { streakDay } = await import('../../js/core/streak.js');
  await ref('/').update({ here: null, 'radio/crew': null });
  const own = await ensure('uWhoOwn00001', 'WhoOwner'), ava = await ensure('uWhoAva00001', 'WhoAva'), ben = await ensure('uWhoBen00001', 'WhoBen');
  const cat = await ensure('uWhoCat00001', 'WhoCat'), dan = await ensure('uWhoDan00001', 'WhoDan'), crew = await ensure('uWhoCrew0001', 'WhoCrew');
  const now = Date.now(), day = streakDay(now);
  try {
    // the hellos, through the real action: AVA in the city, CAT on THE PASSWORD (its record: started, no score), a guest (no profile) in the city
    await adminAction('uWhoAva00001', { action: 'radioHello', w: { k: 'city' } }, now - 120e3);
    await adminAction('uWhoCat00001', { action: 'radioHello', w: { k: 'daily', d: 'password' } }, now - 30e3);
    await adminAction('uWhoGuest001', { action: 'radioHello', w: { k: 'city' } }, now - 10e3);
    await adminAction('uWhoOld00001', { action: 'radioHello', w: { k: 'city' } }, now - 20 * 60e3);   // (outside the window — never listed)
    assert.deepEqual(await val('here/uWhoAva00001'), { at: now - 120e3, pid: ava.pid, w: { k: 'city' } }, 'here/{uid} = { at, pid, w }');
    await ref(`dly/password/${day}/s/${cat.pid}`).set(now - 90e3);
    // a ROOM (BEN, online, PRISM DROP playing) + a SOLO run (DAN, OVERCLOCK) — from the rooms themselves
    const live = { v: 2, c: { k1: now } };
    await ref('rooms/WHOA').set({ meta: { hostId: 'uWhoBen00001', status: 'playing', createdAt: now - 600e3, activeAt: now - 60e3, hostBeat: now }, players: { 'uWhoBen00001': { name: 'WhoBen', pid: ben.pid } }, presence: { 'uWhoBen00001': live }, game: { id: 'prism' } });
    await ref('rooms/QZXJ').set({ meta: { hostId: 'uWhoDan00001', status: 'playing', createdAt: now - 300e3, activeAt: now - 30e3, hostBeat: now, locked: true, settings: { solo: { on: true, g: 'overclock' } } }, players: { 'uWhoDan00001': { name: 'WhoDan', pid: dan.pid } }, presence: { 'uWhoDan00001': live }, game: { id: 'overclock' } });
    // refused: a nobody + THE CREW (the owner only — ROLES.whoson)
    await rejects(adminAction('uWhoAva00001', { action: 'radioWhosOn' }, now), 403, 'not_radio');
    await ref(`radio/crew/${crew.pid}`).set({ at: now });
    await rejects(adminAction('uWhoCrew0001', { action: 'radioWhosOn' }, now), 403, 'not_owner');
    process.env.ADMIN_PIDS = own.pid;
    const L = await adminAction('uWhoOwn00001', { action: 'radioWhosOn' }, now);
    const by = Object.fromEntries(L.rows.map(r => [r.card.n, r]));
    assert.deepEqual(L.rows.map(r => r.card.n), ['WhoDan', 'WhoBen', 'WhoCat', 'WhoAva'], 'sorted: the rooms (a solo run + ROOM WHOA) first, then the dailies, then the city');
    assert.equal(L.rows.length, 4, `four with a card (${L.rows.map(r => r.card.n).join(', ')})`);
    assert.deepEqual(by.WhoBen.where, { k: 'room', code: 'WHOA', g: 'prism', p: 'playing' });
    assert.deepEqual(by.WhoDan.where, { k: 'solo', g: 'overclock' });
    assert.deepEqual(by.WhoCat.where, { k: 'daily', d: 'password' });
    assert.deepEqual(by.WhoAva.where, { k: 'city' });
    assert.equal(by.WhoAva.at, now - 120e3, 'the last check-in');
    assert.deepEqual(L.guests, { city: 1, rooms: 0, daily: 0, n: 1 }, 'the guest counted on one line, never listed');
    // no private field: a row = the slim card's public fields + where + at — never a pid, a key, a uid, tag digits
    const txt = JSON.stringify(L);
    for (const p of [own, ava, ben, cat, dan]) assert.ok(!txt.includes(p.pid), 'no pid');
    assert.ok(!/uWho/.test(txt), 'no uid');
    // (CITY PART 2 — THE OWNER'S NAME TAG: the owner's request carries each row's tag `t` BESIDE the card — never in the card's public fields)
    for (const r of L.rows) { assert.deepEqual(Object.keys(r).filter(k => k !== 't').sort(), ['at', 'card', 'where']); for (const k of Object.keys(r.card)) assert.ok(['id', 'n', 'a', 'c', 'r', 'l', 'cd', 'es', 'tb', 'g'].includes(k), k); }
    assert.ok(L.rows.every(r => r.t != null && /^\d{1,4}$/.test(String(r.t))), `every row's tag for the owner (${L.rows.map(r => r.t).join(', ')})`);
    const { whosOnNow } = await import('../../api/_lib/radio.js');
    assert.ok((await whosOnNow(now)).rows.every(r => !('t' in r)), 'no tag without the owner’s ask');
    // CAT finished the daily → back to THE CITY; the city count (THE NIXIE) reads the new shape
    await ref(`dly/password/${day}/r/${cat.pid}`).set(1234);
    const L2 = await adminAction('uWhoOwn00001', { action: 'radioWhosOn' }, now);
    assert.deepEqual(L2.rows.find(r => r.card.n === 'WhoCat').where, { k: 'city' }, 'a finished daily = the city');
    const { cityCount } = await import('../../api/_lib/radio.js');
    assert.equal(await cityCount(now), 3, 'THE NIXIE: AVA, CAT, the guest (the 20-min-old hello dropped)');
  } finally {
    process.env.ADMIN_PIDS = '';
    await ref('/').update({ here: null, 'radio/crew': null, 'rooms/WHOA': null, 'rooms/QZXJ': null, [`dly/password/${day}`]: null });
  }
});

test('CITY C: THE LEDGER — ROOMS OPEN as a list (the desk\'s own read), LEGENDARIES SPOTTED counted, THE FOUNDER WINDOW\'s state for /admin', async () => {
  const { dayKey } = await import('../../js/core/week.js');
  const owner = await ensure('u-lg-own', 'LgOwner'); await ensure('u-lg-x', 'Stranger4');
  process.env.ADMIN_PIDS = `${owner.pid}`;
  const f0 = await val('progress/founder');
  try {
    await ref(`radio/spotted/${dayKey(Date.now())}`).set(3);
    const L = await adminAction('u-lg-own', { action: 'radioLedger' });
    assert.equal(L.today.spotted, 3, 'the real count today (sightings.js counts each one)');
    assert.ok(Array.isArray(L.rooms) && L.rooms.length === L.now.rooms, 'the open rooms as a list');
    assert.ok(L.rooms.every(r => /^[A-Z]{4}$/.test(r.code) && ['playing', 'lobby'].includes(r.status) && typeof r.players === 'number'), 'each: the hush word, the status, the players');
    const F0 = (await adminAction('u-lg-own', { action: 'founderState' })).founder;
    assert.equal(typeof F0.open, 'boolean'); assert.equal(typeof F0.holders, 'number');
    const r = await adminAction('u-lg-own', { action: 'radioFounder', open: true });
    assert.equal(r.founder.open, true); assert.ok(r.founder.at > 0, 'a REOPEN records when (OPEN since …)');
    assert.equal((await adminAction('u-lg-own', { action: 'founderState' })).founder.open, true, 'nothing closes it by itself');
    await assert.rejects(adminAction('u-lg-x', { action: 'founderState' }), 'a non-admin is refused');
  } finally { process.env.ADMIN_PIDS = ''; await ref('progress/founder').set(f0 || null); }
});

test('CITY C: STATS (the ☰ sheet) — owner only, ONE snapshot handed to everyone (rebuilt at most every 5 min; REFRESH once a minute old)', async () => {
  const owner = await ensure('u-st-own', 'StOwner'); await ensure('u-st-x', 'Stranger5');
  process.env.ADMIN_PIDS = `${owner.pid}`;
  try {
    await ref('progress/statsSnap').remove();
    const t0 = Date.UTC(2026, 10, 15, 18);
    const A = await adminAction('u-st-own', { action: 'statsSheet' }, t0);
    assert.equal(A.cached, false); assert.ok(A.S && A.S.totals && Array.isArray(A.week) && A.week.length === 7 && Array.isArray(A.spotted), 'the history: stats + the week + spotted');
    const B = await adminAction('u-st-own', { action: 'statsSheet' }, t0 + 4 * 60e3);
    assert.equal(B.cached, true); assert.equal(B.at, t0, 'the same copy within 5 min');
    const C = await adminAction('u-st-own', { action: 'statsSheet', fresh: true }, t0 + 30e3);
    assert.equal(C.cached, true, 'REFRESH under a minute old: still the copy');
    const D = await adminAction('u-st-own', { action: 'statsSheet', fresh: true }, t0 + 90e3);
    assert.equal(D.cached, false, 'REFRESH after a minute: rebuilt');
    await assert.rejects(adminAction('u-st-x', { action: 'statsSheet' }, t0), 'a non-owner is refused');
  } finally { process.env.ADMIN_PIDS = ''; await ref('progress/statsSnap').remove(); }
});

// CITY PASS 3 — THE DAILIES OUT (the owner, Dec 20): the ☰ STATS copy carries no dailies block + no WHO list (CITY D's — the daily scoreboard
// shows them); /admin's own THE DAILIES (dailyStats) stays; the copy is v 4 — an older stored v 3 is rebuilt, never handed out
test('CITY PASS 3: STATS → THE DAILIES OUT — the sheet\'s copy has no daily / who; an older v 3 copy is rebuilt; /admin\'s dailyStats still answers', async () => {
  const owner = await ensure('u-sw-own', 'SwOwner');
  process.env.ADMIN_PIDS = `${owner.pid}`;
  const t0 = Date.UTC(2026, 10, 15, 18);
  try {
    await ref('progress/statsSnap').set({ v: 3, at: t0 - 60e3, data: { S: {}, who: { dailies: [] }, daily: { dailies: [] } } });
    const A = await adminAction('u-sw-own', { action: 'statsSheet' }, t0);
    assert.equal(A.cached, false, 'the old v 3 copy is not handed out');
    assert.ok(!('who' in A) && !('daily' in A), 'no dailies in the copy');
    assert.equal((await val('progress/statsSnap/v')), 4);
    const D = await adminAction('u-sw-own', { action: 'dailyStats' }, t0);
    assert.ok(D.stats && Array.isArray(D.stats.dailies), '/admin\'s THE DAILIES still answers');
  } finally { process.env.ADMIN_PIDS = ''; await ref('progress/statsSnap').remove(); }
});

// THE PROOF PASS (Nov 20) — A VERIFIED SOLO RUN IS A COUNTED PLAY (the inbox's Nov 20 2:17 pm entry — the owner: a friend's new account played
// JAYWALK solo for two days and never appeared on THE BOARD). THE BOARD lists a profile from its 3rd COUNTED PLAY; a solo run never counted.
// Now a solo run THE SERVER replayed itself from the player's proof node AND counted (JAYWALK's verifyNode, HIGH RISE's judge — core/proof.js#
// VERIFIED_SOLO; THE DROP + JAYWALK's daily are dailies: a counted daily finish counted already) is a counted play. A refused / unproven run,
// a solo run of a game the host grades: never. DON'T COUNT still hides. The re-count of the players who already have their runs = the
// owner's BACK-FILL (api/_lib/board-fill.js — idempotent: a second run writes the same numbers).
test('THE PROOF PASS — A VERIFIED SOLO RUN IS A COUNTED PLAY: a solo-only player is listed from the 3rd run the SERVER verified; a refused run + a host-graded solo run never count; DON\'T COUNT still hides; the BACK-FILL re-counts the old records, twice = the same', async (t) => {
  const { seedOf } = await import('../../js/games/jaywalk/logic.js');
  const { createCourse } = await import('../../js/games/jaywalk/course.js');
  const { createRun, resultOf, step, isOver } = await import('../../js/games/jaywalk/engine.js');
  const { packLog } = await import('../../js/games/jaywalk/replay.js');
  const { greedyBot, playBot } = await import('../../js/games/jaywalk/bot.js');
  const { VERIFIED_SOLO } = await import('../../js/core/proof.js');
  const { PROOF_GAMES } = await import('../../api/report.js');
  assert.deepEqual([...VERIFIED_SOLO].sort(), Object.keys(PROOF_GAMES).sort(), 'the verified-solo games = the games the server replays itself');
  process.env.BOARD_MIN_MATCHES = '3';
  await ref('testReportAll').set(null);
  await ref('progress/resetAt').set(null);   // (an earlier test's reset epoch: this test's records all count)
  const code = nextCode();
  let mN = 0;
  /** an honest JAYWALK solo run of ~`ticks` → its proof node (a chunk a second, stamped) + the live result; `forged` = the whole log uploaded at once (a log from the future) */
  onV2Day(t);
  const runOf = (matchId, ticks, forged = false) => {
    let go = clock - 120_000, seed, course, run, log;
    for (let k = 0; ; k++) {
      seed = seedOf(code, matchId, go); course = createCourse(seed, { cv: 2 }); run = createRun({ seed, mode: 'solo' });
      log = playBot(run, course, greedyBot({ seed }), ticks);
      while (!isOver(run)) step(run, course, '');
      if ((log.length >= 20 && run.best >= 8) || k > 200) break;
      go += 7;
    }
    const c = {};
    let from = 0, i = 0;
    while (from < log.length) { const edge = (Math.floor(log[from].t / 60) + 1) * 60; let to = from; while (to < log.length && log[to].t < edge) to++; c[i++] = { s: packLog(log.slice(0, to), from), at: forged ? go + 400 : go + Math.ceil(edge * 1000 / 60) + 150 }; from = to; }
    return { node: { go, cv: 2, c, e: { l: run.best, t: run.bestT, w: run.cause } }, live: resultOf(run), go };
  };
  const soloRun = async (uid, name, pid, { ticks = 1500, forged = false, noProof = false } = {}) => {
    const matchId = `s${(mN++).toString(36)}vs${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12), r = runOf(matchId, ticks, forged);
    await ref(`rooms/${code}`).update({
      meta: { hostId: uid, status: 'playing', createdAt: clock - 600_000, activeAt: clock, locked: true, settings: { solo: { on: true, g: 'jaywalk' } } },
      players: { [uid]: { name, color: 'cyan', avatar: 'bolt', joinedAt: 1, pid } },
      game: { id: 'jaywalk', matchId, phase: 'final', mode: 'solo', seed: 'host', settings: { lives: 1 }, participants: { [uid]: true }, playAt: r.go - 50, phaseStartAt: clock, results: { [uid]: { l: 99999, t: 5, w: 'car', lv: 0 } } },
      [`night/${matchId}`]: { g: 'jaywalk', at: clock, p: { [uid]: 0 }, n: { [uid]: name } },
      [`jw/${matchId}/${uid}`]: noProof ? null : r.node,
    });
    return { code, matchId, live: r.live };
  };
  try {
    const me = await ensure('u-vs1', 'SOLOIST'), pid = me.pid;
    const listed = async (b = 'jaywalk-solo') => { clearBoardCache(); const q = await boardQuery({ b, p: 'all' }, clock); return q.rows.some(r => r.id === me.profile.bid); };
    const cp = async p => (await val(`pstats/${p}/cp`)) || 0;
    // run 1 + run 2: verified + counted — two counted plays, not listed yet
    const A = await soloRun('u-vs1', 'SOLOIST', pid);
    { const r = await report('u-vs1', A); assert.equal(r.status, 'counted'); assert.ok(!r.outcome.skip); }
    assert.equal(await cp(pid), 1, 'a verified solo run IS a counted play');
    assert.equal(await val(`profiles/${pid}/m`), 1);
    tick(60_000);
    const B = await soloRun('u-vs1', 'SOLOIST', pid);
    await report('u-vs1', B);
    assert.equal(await cp(pid), 2); assert.equal(await listed(), false, '2 verified runs: not listed'); assert.equal(await val(`lb/jaywalk-solo/all/${pid}`), null, 'no board row yet');
    assert.equal((await report('u-vs1', B, clock + 3000)).status, 'done', 'the same run reported again: done');
    assert.equal(await cp(pid), 2, '… never counted twice');
    // a REFUSED run (a forged log — the server's replay says no): an empty run — not a counted play
    tick(60_000);
    const F = await soloRun('u-vs1', 'SOLOIST', pid, { ticks: 4000, forged: true });
    { const r = await report('u-vs1', F); assert.equal(r.outcome && r.outcome.skip, 'empty', 'refused by the replay'); }
    assert.equal(await cp(pid), 2, 'a refused run never counts');
    // an UNPROVEN run (no proof node: the phone never wrote GO): nothing
    tick(60_000);
    const N = await soloRun('u-vs1', 'SOLOIST', pid, { noProof: true });
    { let out = null; try { out = await report('u-vs1', N); } catch (e) { out = { err: e.code }; } assert.ok(out.err || (out.outcome && out.outcome.skip) || !out.outcome, `an unproven run is not counted (${JSON.stringify(out).slice(0, 80)})`); }
    assert.equal(await cp(pid), 2, 'an unproven run never counts');
    // a solo run of a game THE HOST grades (PRISM DROP — the room's own results; OVERCLOCK left that list in OC10): XP as ever, never a counted play
    tick(60_000);
    const O = await seedRoom('prism', ['u-vs1'], { mode: 'rush' });
    await ref(`rooms/${O.code}/night/${O.matchId}/p/u-vs1`).set(0);
    assert.equal((await report('u-vs1', O)).status, 'counted');
    assert.equal(await cp(pid), 2, 'a host-graded solo run: never a counted play');
    assert.equal(await listed(), false);
    // run 3: listed — on the board with the SERVER's lanes, never the room's claim
    tick(300_000);   // (ONE ACCOUNT, ONE ROOM: a run's window opens at its GO, 2 min before its end — clear of the OVERCLOCK room's match)
    const C = await soloRun('u-vs1', 'SOLOIST', pid, { ticks: 2600 });
    await report('u-vs1', C);
    assert.equal(await cp(pid), 3); assert.equal(await val(`profiles/${pid}/m`), 3);
    assert.equal(await listed(), true, 'the 3rd verified solo run: LISTED — a solo-only player');
    const row = await val(`lb/jaywalk-solo/all/${pid}`);
    assert.ok(row != null && JSON.stringify(row).includes(String(Math.max(A.live.lanes, B.live.lanes, C.live.lanes))) && !JSON.stringify(row).includes('99999'), `the board row = the server's best (${JSON.stringify(row)})`);
    // DON'T COUNT still hides (applied at read — its own stats untouched); UNDO shows them again
    const own = await ensure('u-vsown', 'VSOWNER');
    process.env.ADMIN_PIDS = `${own.pid}`;
    await adminAction('u-vsown', { action: 'noCount', pid, on: true }, clock);
    assert.equal(await listed(), false, 'DON\'T COUNT: off THE BOARD'); assert.equal(await cp(pid), 3, 'its own count untouched');
    await adminAction('u-vsown', { action: 'noCount', pid, on: false }, clock);
    assert.equal(await listed(), true, 'UNDO: back at once');
    // THE RE-COUNT (the players who ALREADY have their verified runs, from before this pass: their solo runs never counted): the BACK-FILL
    // rebuilds COUNTED PLAYS from the records the server keeps — a second run writes the same numbers
    const two = await ensure('u-vs2', 'TWORUNS');
    for (let k = 0; k < 2; k++) { tick(60_000); await report('u-vs2', await soloRun('u-vs2', 'TWORUNS', two.pid)); }
    for (const p of [pid, two.pid]) await ref('/').update({ [`pstats/${p}/cp`]: 0, [`profiles/${p}/m`]: 0, [`lb/jaywalk-solo/all/${p}`]: null, [`lb/xp/all/${p}`]: null });   // (as before this pass)
    assert.equal(await listed(), false, 'as it was: three verified solo runs, not listed');
    const dry = (await adminAction('u-vsown', { action: 'boardsBackfill' }, clock)).backfill;
    assert.ok(!dry.done && dry.preview.listedAfter > dry.preview.listedNow, `the preview: more players listed after (${dry.preview.listedNow} → ${dry.preview.listedAfter}); nothing written`);
    assert.equal(await cp(pid), 0);
    await adminAction('u-vsown', { action: 'boardsBackfill', confirm: true }, clock);
    assert.equal(await cp(pid), 3, 'the re-count: 3 verified solo runs on record (the refused, the unproven + the host-graded ones not among them)');
    assert.equal(await cp(two.pid), 2);
    assert.equal(await listed(), true, 'listed at once');
    clearBoardCache();
    assert.ok(!(await boardQuery({ b: 'jaywalk-solo', p: 'all' }, clock)).rows.some(r => r.id === two.profile.bid), 'two verified runs: still not listed');
    const snap1 = JSON.stringify([await val(`pstats/${pid}`), await val(`lb/jaywalk-solo/all/${pid}`), await val(`pstats/${two.pid}/cp`)]);
    await adminAction('u-vsown', { action: 'boardsBackfill', confirm: true }, clock);
    assert.equal(JSON.stringify([await val(`pstats/${pid}`), await val(`lb/jaywalk-solo/all/${pid}`), await val(`pstats/${two.pid}/cp`)]), snap1, 'IDEMPOTENT: a second back-fill writes the same numbers — never a double count');
    // … and a run counted AFTER the back-fill adds one, once
    tick(60_000);
    await report('u-vs1', await soloRun('u-vs1', 'SOLOIST', pid));
    assert.equal(await cp(pid), 4);
  } finally { process.env.BOARD_MIN_MATCHES = '1'; process.env.ADMIN_PIDS = ''; await ref('testReportAll').set(true); await ref('nocount').remove(); await ref('audit').remove(); clearBoardCache(); }
  tick();
});

// HIGH RISE GO FIX (Nov 28; JAYWALK FIXES + MATCH's case) — THE OLD-PHONE GRACE IS OVER, on a FIXED clock (never today's date): a node with no
// `cv` (an old-code phone) after the v2 switch is refused ('version') — on both sides of the moment the grace used to end (Nov 27 09:00 UTC);
// a current phone's node (`cv: 2`) is counted on both
test('JAYWALK — THE OLD-PHONE GRACE IS OVER: an unversioned solo node on v2 is refused on any day; a cv 2 node counted (a fixed clock)', async () => {
  const { seedOf } = await import('../../js/games/jaywalk/logic.js');
  const { createCourse } = await import('../../js/games/jaywalk/course.js');
  const { createRun, step, isOver } = await import('../../js/games/jaywalk/engine.js');
  const { packLog } = await import('../../js/games/jaywalk/replay.js');
  const { greedyBot, playBot } = await import('../../js/games/jaywalk/bot.js');
  const { CV_SWITCH_MS } = await import('../../js/games/jaywalk/versions.js');
  const saved = clock, code = nextCode();
  let mN = 0;
  const run = async (uid, pid, at, cv) => {
    clock = at;
    const matchId = `g${(mN++).toString(36)}${Math.floor(at % 1e6).toString(36)}`.slice(0, 12);
    let go = at - 120_000, seed, course, r, log;
    for (let k = 0; ; k++) {
      seed = seedOf(code, matchId, go); course = createCourse(seed, { cv: cv || 1 }); r = createRun({ seed, mode: 'solo' });
      log = playBot(r, course, greedyBot({ seed }), 1500);
      while (!isOver(r)) step(r, course, '');
      if ((log.length >= 20 && r.best >= 8) || k > 200) break;
      go += 7;
    }
    const c = {};
    let from = 0, i = 0;
    while (from < log.length) { const edge = (Math.floor(log[from].t / 60) + 1) * 60; let to = from; while (to < log.length && log[to].t < edge) to++; c[i++] = { s: packLog(log.slice(0, to), from), at: go + Math.ceil(edge * 1000 / 60) + 150 }; from = to; }
    await ref(`rooms/${code}`).update({
      meta: { hostId: uid, status: 'playing', createdAt: at - 600_000, activeAt: at, locked: true, settings: { solo: { on: true, g: 'jaywalk' } } },
      players: { [uid]: { name: 'OLDPHONE', color: 'cyan', avatar: 'bolt', joinedAt: 1, pid } },
      game: { id: 'jaywalk', matchId, phase: 'final', mode: 'solo', seed: 'host', settings: { lives: 1 }, participants: { [uid]: true }, playAt: go - 50, phaseStartAt: at, results: { [uid]: { l: r.best, t: r.bestT, w: r.cause, lv: 0 } } },
      [`night/${matchId}`]: { g: 'jaywalk', at, p: { [uid]: 0 }, n: { [uid]: 'OLDPHONE' } },
      [`jw/${matchId}/${uid}`]: { go, ...(cv ? { cv } : {}), c, e: { l: r.best, t: r.bestT, w: r.cause } },
    });
    return { rep: await report(uid, { code, matchId }), lanes: r.best };
  };
  await ref('testReportAll').set(null);
  try {
    const END = Date.UTC(2026, 10, 27, 9, 0, 0), IN = END - 3 * 3600e3, OUT = END + 3 * 3600e3;   // (the moment the grace used to end: fixed times, both sides of it)
    assert.ok(IN > CV_SWITCH_MS, 'both moments are past the v2 switch');
    clock = IN - 60_000;
    const a = await ensure('u-grace1', 'OLDPHONE'), b = await ensure('u-grace2', 'NEWPHONE');
    // a current phone's run counts (its best = what an old-code run must never touch)
    const n0 = await run('u-grace1', a.pid, IN, 2);
    assert.ok(n0.rep.outcome && !n0.rep.outcome.skip, `a cv 2 node counted (${JSON.stringify(n0.rep.outcome).slice(0, 80)})`);
    assert.equal((await stats('u-grace1')).b['jaywalk-solo'].a, n0.lanes);
    for (const [at, what] of [[IN + 600_000, 'inside what used to be the grace'], [OUT, 'past it']]) {
      const o = await run('u-grace1', a.pid, at, 0);
      assert.equal(o.rep.outcome && o.rep.outcome.skip, 'empty', `${what}: an unversioned node is refused`);
      assert.deepEqual(o.rep.rejected, ['jaywalk-solo'], `${what}: … named on its board (v: version)`);
      assert.equal((await stats('u-grace1')).b['jaywalk-solo'].a, n0.lanes, `${what}: … the best untouched`);
      const n1 = await run('u-grace2', b.pid, at + 600_000, 2);
      assert.ok(n1.rep.outcome && !n1.rep.outcome.skip, `${what}: a cv 2 node counted`);
    }
  } finally { await ref('testReportAll').set(true); clock = Math.max(saved, clock); clearBoardCache(); }
  tick();
});


// CITY PART 1 — OVERCLOCK = ONE BOARD (the owner, Nov 19): BEST QUICK RUN (lb/overclock-quick) — a 2-player QUICK match writes it for BOTH, a
// SOLO QUICK run writes it, STANDARD writes nothing, a forged total is refused; THE SEED (the BACK-FILL) runs once, idempotent
test('CITY PART 1 — OVERCLOCK = ONE BOARD: a room QUICK match writes both players; a solo QUICK run writes its row ONLY when THE SERVER graded it (OC10 — was THE FIX PASS S4: never); STANDARD nothing; a forge refused; THE SEED once', async () => {
  const P = {};
  for (const u of ['u-oq1', 'u-oq2', 'u-oq3', 'u-oq4', 'u-oq5', 'u-oq6']) { P[u] = (await ensure(u, u.toUpperCase().replace('-', ''))).pid; await ref(`pstats/${P[u]}/cp`).set(3); await ref(`profiles/${P[u]}/m`).set(3); }   // (listed: 3 counted plays)
  tick(5 * 60_000);
  const q = await seedRoom('overclock', ['u-oq1', 'u-oq2'], { mode: 'quick' });
  assert.equal((await report('u-oq1', q)).status, 'counted');
  for (const u of ['u-oq1', 'u-oq2']) assert.ok((await val(`lb/overclock-quick/all/${P[u]}`)) > 0, `${u}: on BEST QUICK RUN (a room match)`);
  for (const u of ['u-oq1', 'u-oq2']) for (const old of ['overclock-std', 'overclock-std-solo', 'overclock-quick-solo']) assert.equal(await val(`lb/${old}/all/${P[u]}`), null, `${u}: never a retired board (${old})`);
  tick(5 * 60_000);
  // (OC10 — THE SERVER GRADES OVERCLOCK SOLO: an UNPROVEN solo QUICK run — no proof tree (the old phone, the server unreachable) — pays NOTHING)
  const unp = await seedRoom('overclock', ['u-oq3'], { mode: 'quick', noOcProof: true });
  await ref(`rooms/${unp.code}/night/${unp.matchId}/p/u-oq3`).set(0);
  { const r = await report('u-oq3', unp); assert.equal(r.outcome && r.outcome.skip, 'empty', `an unproven solo run: nothing paid (${JSON.stringify(r).slice(0, 120)})`); }
  assert.equal(await val(`lb/overclock-quick/all/${P['u-oq3']}`), null, 'an unproven solo QUICK run: NO board row (THE FIX PASS — S4 holds for it)');
  assert.equal(((await val(`pstats/${P['u-oq3']}/g/overclock/p`)) || 0), 0, '… and no play');
  // … a VERIFIED one (its proof tree, THE SERVER's grade): the row — the server's own total
  tick(5 * 60_000);
  const solo = await seedRoom('overclock', ['u-oq3'], { mode: 'quick' });
  const rs = await report('u-oq3', solo);
  assert.equal(rs.status, 'counted');
  assert.ok(rs.outcome.sc > 0, `the outcome carries THE SERVER's score (${rs.outcome.sc})`);
  assert.equal(await val(`lb/overclock-quick/all/${P['u-oq3']}`), rs.outcome.sc, 'a VERIFIED solo QUICK run: ON BEST QUICK RUN, the server\'s total');
  assert.equal(((await val(`pstats/${P['u-oq3']}/g/overclock/p`)) || 0), 1, '…and it counted');
  tick(5 * 60_000);
  const std = await seedRoom('overclock', ['u-oq4', 'u-oq5']);
  assert.equal((await report('u-oq4', std)).status, 'counted');
  assert.equal(await val(`lb/overclock-quick/all/${P['u-oq4']}`), null, 'STANDARD: no board (XP only)');
  assert.equal(((await val(`pstats/${P['u-oq4']}/g/overclock/p`)) || 0), 1, '…but it counted');
  tick(5 * 60_000);
  const forged = await seedRoom('overclock', ['u-oq5', 'u-oq6'], { mode: 'quick', ocPts: 9999 });
  await rejects(report('u-oq5', forged), 409, 'mismatch');   // (THE BEFORE-LAUNCH PASS — THE SERVER's RE-GRADE: was "the match still counts, no row")
  assert.equal(await val(`lb/overclock-quick/all/${P['u-oq5']}`), null, 'the forged 9,999 a challenge: refused — no board row');
  // THE SEED: an old QUICK · SOLO best → BEST QUICK RUN at the BACK-FILL, once (a second run = the same)
  const old = { a: 1234 };
  await ref(`pstats/${P['u-oq6']}/b/overclock-quick-solo`).set(old);
  process.env.ADMIN_PIDS = `${P['u-oq6']}`;
  try {
    const dry = await adminAction('u-oq6', { action: 'boardsBackfill' });
    assert.ok(((dry.backfill || dry).preview || {}).ocSeed >= 1, 'the preview counts the players it seeds');
    await adminAction('u-oq6', { action: 'boardsBackfill', confirm: true });
    assert.equal((await val(`pstats/${P['u-oq6']}/b/overclock-quick`)).a, 1234, 'seeded from QUICK · SOLO');
    assert.deepEqual(await val(`pstats/${P['u-oq6']}/b/overclock-quick-solo`), old, 'the old row KEPT');
    assert.equal(await val(`lb/overclock-quick/all/${P['u-oq6']}`), 1234, 'on THE BOARD at once');
    await adminAction('u-oq6', { action: 'boardsBackfill', confirm: true });
    assert.equal((await val(`pstats/${P['u-oq6']}/b/overclock-quick`)).a, 1234, 'a second run: the same');
  } finally { process.env.ADMIN_PIDS = ''; await ref('audit').remove(); }
});

test('JAYWALK — THE ANTI-CHEAT PASS: a course-reading SCRIPT\'s SOLO run is HELD (XP paid; no best, no AVERAGE, no cards) → ffheld/ (g jaywalk, bd jaywalk-solo) → /admin RELEASE writes jaywalk-solo once; an honest-like run counts as ever', async (t) => {
  const { seedOf } = await import('../../js/games/jaywalk/logic.js');
  const { createCourse } = await import('../../js/games/jaywalk/course.js');
  const { createRun, step, isOver } = await import('../../js/games/jaywalk/engine.js');
  const { packLog } = await import('../../js/games/jaywalk/replay.js');
  const { holdStats } = await import('../../js/games/jaywalk/hold.js');
  const { scriptBot, humanBot, playLog } = await import('../../scripts/jaywalk-humans.mjs');
  t.after(async () => { await ref('testJwAntiCheat').set(false); });
  await ref('testJwAntiCheat').set(null);   // (the code's own ON)
  await ref('testReportAll').set(null);
  await ref('progress/resetAt').set(null);
  onV2Day(t); tick(600_000);
  const code = nextCode();
  let mN = 0;
  const one = async (uid, name, pid, bot, want, cap = 200) => {
    const matchId = `ac${(mN++).toString(36)}${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12);
    let go = clock - 240_000, seed, course, r, log;
    for (let k = 0; ; k++) {
      seed = seedOf(code, matchId, go); course = createCourse(seed, { cv: 2 }); r = createRun({ seed, mode: 'solo' });
      log = playLog(r, course, bot(seed), 60 * 60 * 3, cap);
      if (want(holdStats({ seed, mode: 'solo', log, cv: 2 }), r) || k > 60) break;
      go += 7;
    }
    while (!isOver(r)) step(r, course, '');
    const c = {};
    let from = 0, i = 0;
    while (from < log.length) { const edge = (Math.floor(log[from].t / 60) + 1) * 60; let to = from; while (to < log.length && log[to].t < edge) to++; c[i++] = { s: packLog(log.slice(0, to), from), at: go + Math.ceil(edge * 1000 / 60) + 150 }; from = to; }
    await ref(`rooms/${code}`).update({
      meta: { hostId: uid, status: 'playing', createdAt: clock - 600_000, activeAt: clock, locked: true, settings: { solo: { on: true, g: 'jaywalk' } } },
      players: { [uid]: { name, color: 'cyan', avatar: 'bolt', joinedAt: 1, pid } },
      game: { id: 'jaywalk', matchId, phase: 'final', mode: 'solo', seed: 'host', settings: { lives: 1 }, participants: { [uid]: true }, playAt: go - 50, phaseStartAt: clock, results: { [uid]: { l: r.best, t: r.bestT, w: r.cause, lv: 0 } } },
      [`night/${matchId}`]: { g: 'jaywalk', at: clock, p: { [uid]: 0 }, n: { [uid]: name } },
      [`jw/${matchId}/${uid}`]: { go, cv: 2, c, e: { l: r.best, t: r.bestT, w: r.cause } },
    });
    return { matchId, lanes: r.best, rep: await report(uid, { code, matchId }) };
  };
  const a = await ensure('u-jwac', 'JWSCRIPT');
  // an honest-like run first (its best stands), then the script's long run
  const H = await one('u-jwac', 'JWSCRIPT', a.pid, seed => humanBot('elite', { seed }), (s, r) => r.best >= 25, 60);
  assert.equal(H.rep.status, 'counted'); const s0 = await stats('u-jwac');
  assert.equal(s0.b['jaywalk-solo'].a, H.lanes, `an honest-like run counts (${H.lanes} lanes)`);
  tick(60_000);
  const S = await one('u-jwac', 'JWSCRIPT', a.pid, seed => scriptBot({ look: 22, seed }), (s, r) => s.w >= 30 && r.best > H.lanes);
  assert.ok(S.lanes > H.lanes, `the script went further (${S.lanes})`);
  const s1 = await stats('u-jwac');
  assert.equal(S.rep.status, 'counted'); assert.ok(S.rep.outcome.xp.gain > 0, 'HELD: the XP is paid');
  assert.equal(S.rep.outcome.hd, 1, 'SEASONS 2: the player\'s own outcome says it is held (the end screen: YOUR SCORE IS BEING CHECKED)'); assert.equal(H.rep.outcome.hd, undefined, '… an honest run\'s never');
  { const again = await report('u-jwac', { code, matchId: S.matchId }); assert.deepEqual([again.status, again.outcome.hd], ['done', 1], '… a resend (another phone\'s, a reload) reads it too'); }
  assert.ok((S.rep.rejected || []).includes('jaywalk-solo'), '… the board named in `rejected`');
  assert.equal(s1.b['jaywalk-solo'].a, H.lanes, '… NO new best'); assert.equal(JSON.stringify(s1.av), JSON.stringify(s0.av), '… NO average');
  const hid = `${code}_${S.matchId}_${a.pid}`, hn = await val(`ffheld/${hid}`);
  assert.ok(hn && hn.g === 'jaywalk' && hn.bd === 'jaywalk-solo' && hn.f === S.lanes && hn.so === 1 && hn.hw >= 20 && /AFTER THE GAP OPENED/.test(hn.why), `the HELD row: ${JSON.stringify(hn)}`);
  await ensure('u-jwboss', 'BOSS'); const bossPid = await val('uids/u-jwboss');
  const keep = process.env.ADMIN_PIDS;
  process.env.ADMIN_PIDS = `${bossPid}`;
  try {
    const L = (await adminAction('u-jwboss', { action: 'heldList' })).held;
    assert.ok(L.some(x => x.id === hid && x.g === 'jaywalk'), '/admin: the JAYWALK row on the list');
    const rr = await adminAction('u-jwboss', { action: 'heldRelease', id: hid });
    const s2 = await stats('u-jwac');
    assert.ok(!rr.held.some(x => x.id === hid), 'RELEASE: off the list');
    assert.equal(s2.b['jaywalk-solo'].a, S.lanes, '… YOUR BEST = the run (jaywalk-solo)');
    assert.equal(s2.xp, s1.xp, '… never XP again');
    await rejects(adminAction('u-jwboss', { action: 'heldRelease', id: hid }), 409, 'gone');
  } finally { process.env.ADMIN_PIDS = keep || ''; await ref('audit').remove(); }
});

test('HIGH RISE — THE ANTI-CHEAT PASS: a perfect-timing SCRIPT\'s SOLO run is HELD (XP paid; no board row, no AVERAGE, no cards) → ffheld/ (g highrise, bd highrise-solo, the tower in bv) → /admin RELEASE = the board, THE AVERAGE (the floors) + the cards, once · REJECT = off the list; an honest run counts as ever', async (t) => {
  const { seedOf, floorOf, towerScore } = await import('../../js/games/highrise/logic.js');
  const { packFrom } = await import('../../js/games/highrise/proof.js');
  const { judgeRun } = await import('../../js/games/highrise/replay.js');
  const { playLog, honestBot, SCRIPTS } = await import('../../scripts/highrise-hold-sim.mjs');
  await ref('testHrAntiCheat').set(null); await ref('testHighriseCounts').set(null); await ref('testReportAll').set(null); await ref('progress/resetAt').set(null);
  tick(600_000);
  const uid = 'u-hrac', a = await ensure(uid, 'HRSCRIPT'), pid = a.pid, code = nextCode();
  let mN = 0;
  const one = async (bot, maxFloor) => {
    const matchId = `hc${(mN++).toString(36)}${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12), go = clock - 500_000, seed = seedOf(code, matchId, go), P = playLog(seed, 'solo', bot(matchId), { maxFloor }), c = {};
    P.taps.forEach((x, i) => { c[i] = { s: packFrom(P.taps, i, i + 1), at: go + Math.round(x * 1000 / 60) + 200 }; });
    const j = judgeRun({ seed, mode: 'solo', taps: P.taps });
    await ref(`rooms/${code}`).update({
      meta: { hostId: uid, status: 'playing', createdAt: clock - 900_000, activeAt: clock, locked: true, settings: { solo: { on: true, g: 'highrise' } } },
      players: { [uid]: { name: 'HRSCRIPT', color: 'cyan', avatar: 'bolt', joinedAt: 1, pid } },
      game: { id: 'highrise', matchId, phase: 'final', mode: 'solo', seed: 'host', settings: {}, participants: { [uid]: true }, playAt: go - 50, phaseStartAt: clock, results: { [uid]: { f: 1 } } },
      [`night/${matchId}`]: { g: 'highrise', at: clock, p: { [uid]: 0 }, n: { [uid]: 'HRSCRIPT' } },
      [`hr/${matchId}/${uid}`]: { go, c, e: { f: j.floor, t: j.tick, w: j.cause } },
    });
    return { j, matchId, rep: await report(uid, { code, matchId }) };
  };
  // an honest run first — it counts; then two scripted runs: RELEASED + REJECTED
  const H = await one(m => honestBot('casual', m), 400);
  assert.equal(H.rep.status, 'counted'); const s0 = await stats(uid);
  assert.equal(floorOf(s0.b['highrise-solo'].a), H.j.floor, `an honest run counts (${H.j.floor} floors)`); assert.ok(s0.av['highrise-solo']);
  tick(60_000);
  const S = await one(() => SCRIPTS.perfect(), 210), s1 = await stats(uid);
  assert.ok(S.j.floor >= 210); assert.equal(S.rep.status, 'counted'); assert.ok(S.rep.outcome.xp.gain > 0 && s1.xp > s0.xp, 'HELD: the XP is paid'); assert.ok((S.rep.rejected || []).includes('highrise-solo'));
  assert.equal(s1.b['highrise-solo'].a, s0.b['highrise-solo'].a, '… no board row'); assert.equal(JSON.stringify(s1.av), JSON.stringify(s0.av), '… no AVERAGE'); assert.ok(!(s1.it || {})['card-topoftheworld'] && !((s1.pa || {}).gf || {})['highrise-top'], '… no cards'); assert.deepEqual(S.rep.outcome.pbs || [], []);
  const hid = `${code}_${S.matchId}_${pid}`, hn = await val(`ffheld/${hid}`);
  assert.ok(hn && hn.g === 'highrise' && hn.bd === 'highrise-solo' && hn.f === S.j.floor && hn.bv === towerScore(S.j.floor, S.j.perfects, S.j.tick) && hn.so === 1 && hn.ff === 'clouds top' && /ON THE SAME TICK/.test(hn.why), `the HELD row: ${JSON.stringify(hn)}`);
  assert.equal((await report(uid, { code, matchId: S.matchId }, clock + 3000)).status, 'done', 'a resend: once');
  tick(60_000);
  const R = await one(m => SCRIPTS.window(m), 400), rid = `${code}_${R.matchId}_${pid}`;
  assert.ok(await val(`ffheld/${rid}`), 'the all-inside-the-window script: held too'); const s2 = await stats(uid);
  await ensure('u-hrboss', 'BOSS'); const keep = process.env.ADMIN_PIDS;
  process.env.ADMIN_PIDS = `${await val('uids/u-hrboss')}`;
  try {
    const L = (await adminAction('u-hrboss', { action: 'heldList' })).held;
    assert.ok([hid, rid].every(id => L.some(x => x.id === id && x.g === 'highrise')), '/admin: both rows');
    const rr = await adminAction('u-hrboss', { action: 'heldRelease', id: hid }), s3 = await stats(uid);
    assert.ok(!rr.held.some(x => x.id === hid)); assert.equal(s3.b['highrise-solo'].a, hn.bv, 'RELEASE: the board = the tower');
    assert.ok(JSON.stringify(s3.av['highrise-solo']) !== JSON.stringify(s2.av['highrise-solo']) && !JSON.stringify(s3.av['highrise-solo']).includes(String(hn.bv)), `THE AVERAGE takes the floors (${JSON.stringify(s3.av['highrise-solo'])})`);
    assert.ok(s3.it['card-abovetheclouds'] && s3.it['card-topoftheworld'], 'the two cards'); assert.equal(s3.xp, s2.xp, 'never XP again');
    await rejects(adminAction('u-hrboss', { action: 'heldRelease', id: hid }), 409, 'gone');
    const rj = await adminAction('u-hrboss', { action: 'heldReject', id: rid }), s4 = await stats(uid);
    assert.ok(!rj.held.some(x => x.id === rid) && (await val(`ffheld/${rid}`)) == null, 'REJECT: off the list'); assert.deepEqual([s4.xp, s4.b['highrise-solo'].a], [s3.xp, s3.b['highrise-solo'].a], '… nothing else moves');
  } finally { process.env.ADMIN_PIDS = keep || ''; await ref('audit').remove(); }
});

// THE HELD WINNER (FREEFALL WRAP, Nov 30 — match-report.js#heldWinners · held.js#passNight; the pure half: tests/held-winner.test.mjs)
test('THE HELD WINNER — FREEFALL · HIGH RISE · JAYWALK: a 3-player match whose 1st is HELD → the 2nd gets the win, the win XP, the wins board, 1st\'s night points + Call the Winner; the held run its XP alone; RELEASE gives the run, never the win; a held 2nd changes nothing', async (t) => {
  t.after(async () => { await ref('testJwAntiCheat').set(false); await ref('testHrAntiCheat').set(null); await ref('testFreefallCounts').set(null); });
  await ref('/').update({ testJwAntiCheat: null, testHrAntiCheat: null, testFreefallCounts: null, testHighriseCounts: null, testReportAll: null, 'progress/resetAt': null });
  // (THE SMOKE FIX, Dec 10 — TESTS ARE NEVER DATE-BOUND: the case runs on a FIXED test clock, never the real now the HTTP case left — every seed
  //  here is then the same on every run; the clock goes back to where the file was ("never backwards" for the cases after) when it ends. Its
  //  users, codes + matches are its own, so nothing it reads was written at a later clock)
  onV2Day(t); const keepClock = clock; clock = HELD_WINNER_CLOCK; t.after(() => { clock = Math.max(clock, keepClock); }); tick(900_000);
  const { callBonus } = await import('../../js/core/playlist.js'), { extractMatch } = await import('../../js/core/match-report.js');
  const { nightStandings } = await import('../../js/core/night.js');
  const FM = await import('../../js/games/freefall/match.js'), FE = await import('../../js/games/freefall/engine.js'), FP = await import('../../js/games/freefall/proof.js'), FT = await import('../../js/games/freefall/tuning.js'), FG = await import('../../js/games/freefall/tower-gen.js');
  const { botRun } = await import('../../js/games/freefall/matchsim.js');
  const HL = await import('../../js/games/highrise/logic.js'), HP = await import('../../js/games/highrise/proof.js'), HS = await import('../../scripts/highrise-hold-sim.mjs');
  const JL = await import('../../js/games/jaywalk/logic.js'), JE = await import('../../js/games/jaywalk/engine.js'), JC = await import('../../js/games/jaywalk/course.js'), JT = await import('../../js/games/jaywalk/tuning.js'), JH = await import('../../scripts/jaywalk-humans.mjs'), { packLog } = await import('../../js/games/jaywalk/replay.js');
  const { scoreCalls: ffCalls } = FM, { freefallMatch } = await import('../../api/_lib/freefall.js'), { highriseMatch } = await import('../../api/_lib/highrise.js'), { jaywalkMatch } = await import('../../api/_lib/jaywalk.js');
  const { scoreCalls: hrCalls, callEnds: hrEnds } = await import('../../js/games/highrise/match.js');
  const MS = 1000 / 60;
  const ffScript = (seed, maxFloor) => {
    const run = FE.createRun({ seed, mode: 'match', rules: FT.RULES_DEFAULT });
    for (let T = 0; !FE.isOver(run) && T < 20000 && run.floor < maxFloor; T++) {
      const fl = FE.floorNow(run); let best = null;
      for (let k = 0; k < FT.SLICES; k++) { if (!((fl.gap >> k) & 1)) continue; const a = FG.wrap(-Math.floor((FG.sliceStart(k) + FG.sliceStart(k + 1)) / 2) - fl.twist), d = FG.angDiff(a, run.a); if (best === null || Math.abs(d) < Math.abs(best)) best = d; }
      if (best) FE.turn(run, T, Math.max(-FT.MAX_SPIN, Math.min(FT.MAX_SPIN, best)));
      FE.stepTo(run, T);
    }
    if (!FE.isOver(run)) FE.stepTo(run, 20000);
    // (sent again as a phone sends it: the FINAL events every 15 ticks)
    const log = FE.logOf(run), r2 = FE.createRun({ seed, mode: 'match', rules: FT.RULES_DEFAULT }), chunks = []; let i = 0, sent = 0;
    const flush = T => { const n = FP.finalCount(r2); if (n > sent) { chunks.push({ s: FP.packRange(r2, sent, n), at: T + 9 }); sent = n; } };
    for (let T = 0; !FE.isOver(r2) && T < 20000; T++) { while (i < log.length && log[i].t === T) { const e = log[i++]; FE.turn(r2, T, ((e.a - r2.a + 6144) % 4096) - 2048); } FE.stepTo(r2, T); if (T % 15 === 0) flush(T); }
    flush(r2.end);
    return { chunks, result: FE.resultOf(r2) };
  };
  // (FREEFALL CLOUD FIX: every node names its set, as a phone's since ENDLESS — none = an old phone's classic run, refused in a deep match)
  const ffNode = (S, B, go) => { const c = {}; B.chunks.forEach((x, k) => { c[k] = { s: x.s, at: Math.round(S.playAt + x.at * MS) }; }); return { go, rs: FT.RULES_DEFAULT, c, e: B.end ? B.end.e : { f: B.result.floor, t: B.result.tick, w: B.result.cause } }; };
  const GAMES = {
    freefall: { tree: 'ff', board: 'freefall-solo', match: freefallMatch, calls: ffCalls, ends: FM.callEnds, start: (code, id, go) => FM.matchStart(code, id, { x: { go } }),
      held: (S, go, cap = 160) => ffNode(S, ffScript(S.seed, cap), go), honest: (S, go, k) => ffNode(S, botRun(S.seed, k, { bot: 'good', maxFloor: k === 1 ? 60 : 20 }), go), m: r => r.f },
    highrise: { tree: 'hr', board: 'highrise-solo', match: highriseMatch, calls: hrCalls, ends: hrEnds, start: (code, id, go) => HL.matchStart(code, id, { x: { go } }),
      node: (S, bot, go, cap) => { const P = HS.playLog(S.seed, 'match', bot, { maxFloor: cap }), c = {}; P.taps.forEach((x, i) => { c[i] = { s: HP.packFrom(P.taps, i, i + 1), at: S.playAt + Math.round(x * MS) + 250 }; }); return { go, c, e: { f: 0, t: 0, w: 'x' } }; },
      held(S, go) { return this.node(S, HS.SCRIPTS.window('s'), go, 400); }, honest(S, go, k) { return this.node(S, HS.honestBot(k === 1 ? 'good' : 'casual', `h${k}`), go, k === 1 ? 60 : 12); }, m: r => r.f },
    jaywalk: { tree: 'jw', board: 'jaywalk-solo', match: jaywalkMatch, calls: JL.scoreCalls, ends: JL.callEnds, start: (code, id, go) => JL.matchStart(code, id, { x: { go } }),
      node: (S, bot, go, lanes) => { const run = JE.createRun({ seed: S.seed, mode: 'match' }), course = JC.createCourse(S.seed, { cv: 2 }), log = JH.playLog(run, course, bot, JT.MODES.match.cap, lanes), c = {}; let from = 0, k = 0;
        while (from < log.length) { const edge = (Math.floor(log[from].t / 60) + 1) * 60; let to = from; while (to < log.length && log[to].t < edge) to++; c[k++] = { s: packLog(log.slice(0, to), from), at: S.playAt + Math.round(edge * MS) + 120 }; from = to; } while (!JE.isOver(run)) JE.step(run, course, ''); return { go, cv: 2, c, e: { l: run.best, t: run.bestT, w: run.cause || '' } }; },
      held(S, go) { return this.node(S, JH.scriptBot({ look: 22, seed: S.seed }), go, 200); }, honest(S, go, k) { return this.node(S, JH.humanBot(k === 1 ? JH.SKILLS.elite || 'elite' : JH.SKILLS.good || 'good', { seed: `h${k}` }), go, k === 1 ? 40 : 12); }, m: r => r.l },
  };
  let mN = 0;
  for (const [gid, G] of Object.entries(GAMES)) {
    // (BUG HUNT, Dec 22: + its OWN room codes — a seed is code + match + GO, and nextCode() counts the file's cases: one new case above moved every
    //  seed here; about 1 seed in 10 holds the 50-floor script of A HELD SECOND, so 30 tries could all miss)
    const U = ['a', 'b', 'c'].map(x => `u-hw-${gid}-${x}`), code = { freefall: 'HWFF', highrise: 'HWHR', jaywalk: 'HWJW' }[gid];
    for (const u of U) await ensure(u, `HW${u.slice(-1).toUpperCase()}${gid.slice(0, 4).toUpperCase()}`);
    const P = await Promise.all(U.map(u => val(`uids/${u}`)));
    // (THE XP SCREEN + THE RACE, Dec 1 — TESTS ARE NEVER DATE-BOUND: the HTTP case leaves the clock at the REAL now, so once today passed
    //  V2_DAY every seed here is today's — a JAYWALK seed whose script run the judge did not hold (79 · 40 · 12, nothing rejected) went red in the
    //  cloud. The fixture is SEARCHED like the bad-row case: `want(F)` = the shape this case needs; the server's checks below are untouched)
    const play = async (build, want = () => true) => {
      for (let tries = 0; ; tries++) {
        assert.ok(tries < 30, `${gid}: no fixture in 30`);
        const matchId = `hw${(mN++).toString(36)}${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12), go = clock - 420_000, S = G.start(code, matchId, go), nodes = build(S, go);
        if (!nodes) continue;
        const J = G.match({ code, matchId, uids: U, nodes }), R = J.game && J.game.results;
        if (!J.game || U.some(u => R[u].bad)) { if (tries === 29) console.log(gid, JSON.stringify(J).slice(0, 900)); continue; }
        const ex = extractMatch(J.game), order = [...U].sort((x, y) => ex.rows[x].rank - ex.rows[y].rank), F = { code, matchId, go, S, nodes, J, R, ex, order };
        if (!want(F)) { if (tries === 29) console.log(gid, 'no fixture of the wanted shape', U.map(u => G.m(R[u])).join(' · '), JSON.stringify(ex.rejected)); continue; }
        return F;
      }
    };
    const room = async (F, night) => {
      await ref(`rooms/${code}`).update({
        meta: { hostId: U[0], status: 'playing', createdAt: clock - 600_000, activeAt: clock },
        players: Object.fromEntries(U.map((u, i) => [u, { name: `N${i}`, color: 'cyan', avatar: 'bolt', joinedAt: i + 1, pid: P[i] }])),
        presence: Object.fromEntries(U.map(u => [u, { online: true, lastSeen: clock, v: 2, c: { a: true } }])),
        game: { id: gid, matchId: F.matchId, phase: 'final', mode: 'match', seed: F.S.seed, playAt: F.S.playAt, g0: F.go, participants: Object.fromEntries(U.map(u => [u, true])), settings: {}, phaseStartAt: clock, results: F.R, ...(night.calls ? { calls: night.calls } : {}) },
        [`night/${F.matchId}`]: { g: gid, at: clock, p: night.p, n: Object.fromEntries(U.map((u, i) => [u, `N${i}`])), ...(night.b ? { b: night.b } : {}) },
        [`${G.tree}/${F.matchId}`]: F.nodes,
      });
    };
    // ---- A HELD FIRST
    tick(600_000);
    // (THE SMOKE FIX, Dec 10 — the cloud's red on 78eaf29f: the shape checked only the SCORE order (lanes / floors), while Call the Winner counts
    //  who is still in by TIME — on some JAYWALK courses the honest 2nd (more lanes) is hit EARLY and goes out BEFORE the 3rd, who stops at 12
    //  lanes and waits: rem 1, the bonus ≠ callBonus(2). The fixture now also needs the END order the case reads, from the game's OWN rule
    //  (callEnds — scoreCalls' endOf): the 3rd out first, the 1st + the 2nd both still in at that moment)
    const endOrder = F => { const E = G.ends(F.nodes, F.R), c = E(U[2]); return c >= 0 && c !== Infinity && E(U[0]) > c && E(U[1]) > c; };
    const heldFirst = F => F.ex.rejected.some(r => r.uid === U[0] && r.v === 'held') && F.ex.rejected.length === 1 && G.m(F.R[U[0]]) > G.m(F.R[U[1]]) && G.m(F.R[U[1]]) > G.m(F.R[U[2]]) && endOrder(F);
    const F = await play((S, go) => ({ [U[0]]: G.held(S, go), [U[1]]: G.honest(S, go, 1), [U[2]]: G.honest(S, go, 2) }), heldFirst);
    assert.ok(F.ex.rejected.some(r => r.uid === U[0] && r.v === 'held') && F.ex.rejected.length === 1 && G.m(F.R[U[0]]) > G.m(F.R[U[1]]) && G.m(F.R[U[1]]) > G.m(F.R[U[2]]) && endOrder(F), `${gid}: the fixture (${U.map(u => G.m(F.R[u])).join(' · ')}; the end ticks ${U.map(u => F.R[u].e).join(' · ')}; ${JSON.stringify(F.ex.rejected)})`);
    // C was out first and called … the held leader; the host's own (replay-order) judging paid that call
    const outAt = u => F.S.playAt + F.R[u].e * MS;
    F.nodes[U[2]].k = { w: U[0], at: Math.round(outAt(U[2]) + 1500) };
    const hostCalls = G.calls({ ...F.J.game }, F.nodes, F.R), b0 = hostCalls[U[2]] ? { [U[2]]: hostCalls[U[2]].bonus } : null;
    assert.ok(hostCalls[U[2]] && hostCalls[U[2]].ok && b0[U[2]] === callBonus(2), `${gid}: the host's own call record`);
    await room(F, { p: { [U[0]]: 3, [U[1]]: 2, [U[2]]: 1 }, b: b0, calls: hostCalls });
    const s0 = await Promise.all(U.map(u => stats(u)));
    const ra = await report(U[2], F);   // (the third reports: everyone is counted)
    assert.equal(ra.status, 'counted', `${gid}: counted`);
    const o = (await val(`results/${code}_${F.matchId}`)).o, s1 = await Promise.all(U.map(u => stats(u)));
    assert.deepEqual([o[P[0]].win, o[P[1]].win, o[P[2]].win], [false, true, false], `${gid}: the 2nd has the win`);
    assert.ok(o[P[1]].rank === 1 && o[P[1]].xp.parts.some(x => x.k === 'win'), `${gid}: the win XP, as if first (${JSON.stringify(o[P[1]].xp.parts)})`);
    assert.ok(!o[P[0]].xp.parts.some(x => x.k === 'win') && o[P[0]].xp.gain > 0, `${gid}: the held run: its XP, never the win's`);
    const wins = s => (s && s.g && s.g[gid] && s.g[gid].w) || 0;
    assert.deepEqual(s1.map((s, i) => wins(s) - wins(s0[i])), [0, 1, 0], `${gid}: the wins count`);
    const lbw = await Promise.all(P.map(p => val(`lb/${gid}-wins/all/${p}`)));
    assert.ok(lbw[1] === 1 && !lbw[0] && !lbw[2], `${gid}: the wins board: the 2nd's row alone (${JSON.stringify(lbw)})`);
    const n1 = await val(`rooms/${code}/night/${F.matchId}`);
    assert.deepEqual([n1.p[U[0]], n1.p[U[1]], n1.p[U[2]], n1.b], [2, 3, 1, undefined], `${gid}: the night: 3 to who won, 2 to the held first; the call on the held run pays nothing now`);
    assert.deepEqual([n1.g, n1.n[U[0]]], [gid, 'N0'], '… the rest of the record as it was'); assert.equal(nightStandings({ m: n1 }).find(r => r.wins).uid, U[1]);
    const g1 = await val(`rooms/${code}/game`);
    assert.deepEqual(g1.calls, { [U[2]]: { w: U[0], ok: false, bonus: 0 } }, `${gid}: Call the Winner's list: wrong`); assert.equal(g1.rescored, 1, `${gid}: … and the podiums' call line is built again`); assert.deepEqual(Object.keys(g1.results).sort(), [...U].sort());
    assert.ok(!/held|hold/i.test(JSON.stringify([n1, g1.calls])) && G.m(g1.results[U[0]]) === G.m(F.R[U[0]]), `${gid}: the podium keeps the replay's order, nothing says held`);
    assert.equal((await report(U[0], F)).status, 'done', `${gid}: once`);
    // ---- RELEASE: the run's row — never the win
    const hid = `${code}_${F.matchId}_${P[0]}`;
    assert.ok(await val(`ffheld/${hid}`), `${gid}: on the HELD LIST`);
    await ensure('u-hwboss', 'BOSS'); const keep = process.env.ADMIN_PIDS; process.env.ADMIN_PIDS = `${await val('uids/u-hwboss')}`;
    try {
      await adminAction('u-hwboss', { action: 'heldRelease', id: hid });
      const s2 = await Promise.all(U.map(u => stats(u)));
      assert.ok(s2[0].b[G.board].a > 0, `${gid}: RELEASE: its board row`); assert.deepEqual(s2.map(wins), s1.map(wins), `${gid}: … the win stays with the honest winner`); assert.equal(s2[0].xp, s1[0].xp, '… never XP again');
      assert.deepEqual((await val(`rooms/${code}/night/${F.matchId}`)).p, n1.p, '… the night as it stands');
    } finally { process.env.ADMIN_PIDS = keep || ''; await ref('audit').remove(); }
    // ---- A HELD SECOND (FREEFALL: the script stops at 50, an honest run goes past it): nothing changes
    if (gid === 'freefall') {
      tick(600_000);
      const H = await play((S, go) => { const B = botRun(S.seed, 1, { bot: 'great', maxFloor: 110 }); return B.result.floor > 70 ? { [U[0]]: G.held(S, go, 50), [U[1]]: ffNode(S, B, go), [U[2]]: G.honest(S, go, 2) } : null; },
        H => H.ex.rejected.some(r => r.uid === U[0] && r.v === 'held') && H.order[0] === U[1]);
      assert.ok(H.ex.rejected.some(r => r.uid === U[0] && r.v === 'held') && H.order[0] === U[1] && H.ex.hw === undefined, `the fixture: the held run 2nd (${U.map(u => H.R[u].f).join(' · ')})`);
      const p = { [U[0]]: 2, [U[1]]: 3, [U[2]]: 1 };
      await room(H, { p });
      assert.equal((await report(U[1], H)).status, 'counted');
      const o2 = (await val(`results/${code}_${H.matchId}`)).o;
      assert.deepEqual(P.map(x => [o2[x].win, o2[x].rank]), [[false, 2], [true, 1], [false, 3]]); assert.deepEqual((await val(`rooms/${code}/night/${H.matchId}`)).p, p, 'a held 2nd: the night untouched');
    }
  }
});

// ---- LIGHTS OUT P1 — THE NETWORK SPIKE (docs/lightsout.md "THE REPLAY"): /api/report { lo: match } — the SAME function (the count stays 8)
// reads the match's lockstep tree and replays its input log through the phones' own engine. The answer is the server's; nothing is written.
// FREEFALL LONE ROOM (Dec 2 — the owner's own 208: a 2-player FREEFALL match, the rival never passed a floor → the run reached no board) —
// a proof game's match where only ONE player really played: that player's PROVEN run = a proven SOLO run (the per-run board all time + this
// week, THE AVERAGE, the replay's cards); no win, no wins board; THE HOLD still keeps a too-perfect run off (its /admin row a solo run's);
// a real 2-player match unchanged. FREEFALL · HIGH RISE · JAYWALK (Group 2: their lone room dropped the per-run best the same way).
test('FREEFALL LONE ROOM — FREEFALL · HIGH RISE · JAYWALK: a match where the rival never played → the run counts as a proven SOLO run (the best all time + this week, THE AVERAGE, the cards); no win, no wins board; a too-perfect lone run HELD (a solo run\'s /admin row); a real 2-player match unchanged', async (t) => {
  t.after(async () => { await ref('testJwAntiCheat').set(false); await ref('testHrAntiCheat').set(null); await ref('testFreefallCounts').set(null); });
  await ref('/').update({ testJwAntiCheat: null, testHrAntiCheat: null, testFreefallCounts: null, testHighriseCounts: null, testReportAll: null, 'progress/resetAt': null });
  onV2Day(t); tick(900_000);
  // (THE BOOT HANG PASS — TESTS ARE NEVER DATE-BOUND: the suite's clock runs from the REAL now, and this case reads "this week" once, then plays
  //  runs 10 min apart — at Mon Dec 14 ~5 am UTC it straddled THE WEEK's 4 am turn and the deeper run's week row landed in the next week. The
  //  case now starts (forward only — the suite's clock never goes back) with 12 h of the same week ahead of it)
  { const wk0 = weekKey(clock); if (weekKey(clock + 12 * 3600e3) !== wk0) { while (weekKey(clock) === wk0) tick(600_000); tick(60_000); } }
  const { extractMatch } = await import('../../js/core/match-report.js');
  const FM = await import('../../js/games/freefall/match.js'), FE = await import('../../js/games/freefall/engine.js'), FP = await import('../../js/games/freefall/proof.js'), FT = await import('../../js/games/freefall/tuning.js'), FG = await import('../../js/games/freefall/tower-gen.js');
  const { botRun } = await import('../../js/games/freefall/matchsim.js');
  const HL = await import('../../js/games/highrise/logic.js'), HP = await import('../../js/games/highrise/proof.js'), HS = await import('../../scripts/highrise-hold-sim.mjs');
  const JL = await import('../../js/games/jaywalk/logic.js'), JE = await import('../../js/games/jaywalk/engine.js'), JC = await import('../../js/games/jaywalk/course.js'), JT = await import('../../js/games/jaywalk/tuning.js'), JH = await import('../../scripts/jaywalk-humans.mjs'), { packLog } = await import('../../js/games/jaywalk/replay.js');
  const { freefallMatch } = await import('../../api/_lib/freefall.js'), { highriseMatch } = await import('../../api/_lib/highrise.js'), { jaywalkMatch } = await import('../../api/_lib/jaywalk.js');
  const MS = 1000 / 60;
  const ffScript = (seed, maxFloor) => {
    const run = FE.createRun({ seed, mode: 'match', rules: FT.RULES_DEFAULT });
    for (let T = 0; !FE.isOver(run) && T < 20000 && run.floor < maxFloor; T++) {
      const fl = FE.floorNow(run); let best = null;
      for (let k = 0; k < FT.SLICES; k++) { if (!((fl.gap >> k) & 1)) continue; const a = FG.wrap(-Math.floor((FG.sliceStart(k) + FG.sliceStart(k + 1)) / 2) - fl.twist), d = FG.angDiff(a, run.a); if (best === null || Math.abs(d) < Math.abs(best)) best = d; }
      if (best) FE.turn(run, T, Math.max(-FT.MAX_SPIN, Math.min(FT.MAX_SPIN, best)));
      FE.stepTo(run, T);
    }
    if (!FE.isOver(run)) FE.stepTo(run, 20000);
    const log = FE.logOf(run), r2 = FE.createRun({ seed, mode: 'match', rules: FT.RULES_DEFAULT }), chunks = []; let i = 0, sent = 0;
    const flush = T => { const n = FP.finalCount(r2); if (n > sent) { chunks.push({ s: FP.packRange(r2, sent, n), at: T + 9 }); sent = n; } };
    for (let T = 0; !FE.isOver(r2) && T < 20000; T++) { while (i < log.length && log[i].t === T) { const e = log[i++]; FE.turn(r2, T, ((e.a - r2.a + 6144) % 4096) - 2048); } FE.stepTo(r2, T); if (T % 15 === 0) flush(T); }
    flush(r2.end);
    return { chunks, result: FE.resultOf(r2) };
  };
  const ffNode = (S, B, go) => { const c = {}; B.chunks.forEach((x, k) => { c[k] = { s: x.s, at: Math.round(S.playAt + x.at * MS) }; }); return { go, rs: FT.RULES_DEFAULT, c, e: B.end ? B.end.e : { f: B.result.floor, t: B.result.tick, w: B.result.cause } }; };
  // (each game: its tree, its per-run board, the server's match judge, a HELD run (a script), an honest run of size k (0 small · 1 bigger),
  //  THE RIVAL WHO NEVER PLAYED (on time, then nothing — the owner's Zack: sat at the top, closed the app), the run's measure)
  const GAMES = {
    freefall: { tree: 'ff', board: 'freefall-solo', match: freefallMatch, start: (code, id, go) => FM.matchStart(code, id, { x: { go } }),
      held: (S, go) => ffNode(S, ffScript(S.seed, 160), go), honest: (S, go, k) => ffNode(S, botRun(S.seed, k, { bot: k ? 'great' : 'good', maxFloor: k ? 90 : 20 }), go),
      idle: (S, go) => ffNode(S, botRun(S.seed, 1, { bot: 'good', maxFloor: 0 }), go), m: r => r.f, av: r => r.f },
    highrise: { tree: 'hr', board: 'highrise-solo', match: highriseMatch, start: (code, id, go) => HL.matchStart(code, id, { x: { go } }),
      node: (S, bot, go, cap) => { const P = HS.playLog(S.seed, 'match', bot, { maxFloor: cap }), c = {}; P.taps.forEach((x, i) => { c[i] = { s: HP.packFrom(P.taps, i, i + 1), at: S.playAt + Math.round(x * MS) + 250 }; }); return { go, c, e: { f: 0, t: 0, w: 'x' } }; },
      held(S, go) { return this.node(S, HS.SCRIPTS.window('s'), go, 400); }, honest(S, go, k) { return this.node(S, HS.honestBot(k ? 'good' : 'casual', `h${k}`), go, k ? 60 : 12); },
      idle: (S, go) => ({ go, e: { f: 0, t: 0, w: 'x' } }), m: r => r.f, av: r => r.f },
    jaywalk: { tree: 'jw', board: 'jaywalk-solo', match: jaywalkMatch, start: (code, id, go) => JL.matchStart(code, id, { x: { go } }),
      node: (S, bot, go, lanes) => { const run = JE.createRun({ seed: S.seed, mode: 'match' }), course = JC.createCourse(S.seed, { cv: 2 }), log = JH.playLog(run, course, bot, JT.MODES.match.cap, lanes), c = {}; let from = 0, k = 0;
        while (from < log.length) { const edge = (Math.floor(log[from].t / 60) + 1) * 60; let to = from; while (to < log.length && log[to].t < edge) to++; c[k++] = { s: packLog(log.slice(0, to), from), at: S.playAt + Math.round(edge * MS) + 120 }; from = to; } while (!JE.isOver(run)) JE.step(run, course, ''); return { go, cv: 2, c, e: { l: run.best, t: run.bestT, w: run.cause || '' } }; },
      held(S, go) { return this.node(S, JH.scriptBot({ look: 22, seed: S.seed }), go, 200); }, honest(S, go, k) { return this.node(S, JH.humanBot(k ? JH.SKILLS.elite || 'elite' : JH.SKILLS.good || 'good', { seed: `h${k}` }), go, k ? 40 : 12); },
      idle: (S, go) => ({ go, cv: 2, e: { l: 0, t: 0, w: '' } }), m: r => r.l, av: r => r.l },
  };
  let mN = 0;
  for (const [gid, G] of Object.entries(GAMES)) {
    const U = ['a', 'z'].map(x => `u-lr-${gid}-${x}`), code = nextCode();
    for (const u of U) await ensure(u, `LR${u.slice(-1).toUpperCase()}${gid.slice(0, 4).toUpperCase()}`);
    const P = await Promise.all(U.map(u => val(`uids/${u}`)));
    // (TESTS ARE NEVER DATE-BOUND: the fixture is SEARCHED for the shape this case needs — the server's checks below are untouched)
    const play = async (build, want) => {
      for (let tries = 0; ; tries++) {
        assert.ok(tries < 30, `${gid}: no fixture in 30`);
        const matchId = `lr${(mN++).toString(36)}${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12), go = clock - 420_000, S = G.start(code, matchId, go), nodes = build(S, go);
        if (!nodes) continue;
        const J = G.match({ code, matchId, uids: U, nodes }), R = J.game && J.game.results;
        if (!J.game || (R[U[0]] || {}).bad) continue;
        const ex = extractMatch(J.game), F = { code, matchId, go, S, nodes, J, R, ex, played: [...(J.played || [])].sort() };
        if (want(F)) return F;
      }
    };
    // the room as the host leaves it: BOTH named (the game + the night record — the host's 3 to the faller), the rival offline
    const room = async (F, { both = false } = {}) => {
      await ref(`rooms/${code}`).update({
        meta: { hostId: U[1], status: 'playing', createdAt: clock - 600_000, activeAt: clock },
        players: Object.fromEntries(U.map((u, i) => [u, { name: `N${i}`, color: 'cyan', avatar: 'bolt', joinedAt: i + 1, pid: P[i] }])),
        presence: { [U[0]]: { online: true, lastSeen: clock, v: 2, c: { a: true } }, ...(both ? { [U[1]]: { online: true, lastSeen: clock, v: 2, c: { a: true } } } : {}) },
        game: { id: gid, matchId: F.matchId, phase: 'final', mode: 'match', seed: F.S.seed, playAt: F.S.playAt, g0: F.go, participants: Object.fromEntries(U.map(u => [u, true])), settings: {}, phaseStartAt: clock, results: F.R },
        [`night/${F.matchId}`]: { g: gid, at: clock, p: { [U[0]]: 3, [U[1]]: 1 }, n: Object.fromEntries(U.map((u, i) => [u, `N${i}`])) },
        [`${G.tree}/${F.matchId}`]: F.nodes,
      });
    };
    const lone = F => F.played.length === 1 && F.played[0] === U[0] && G.m(F.R[U[0]]) > 0;
    const wins = s => (s && s.g && s.g[gid] && s.g[gid].w) || 0;
    // ---- (a) A LONE RUN: the rival never played → the faller's run = a proven SOLO run
    tick(600_000);
    const A = await play((S, go) => ({ [U[0]]: G.honest(S, go, 0), [U[1]]: G.idle(S, go) }), F => lone(F) && !F.ex.rejected.length);
    await room(A);
    const s0 = await stats(U[0]), z0 = JSON.stringify(await stats(U[1]));
    const ra = await report(U[0], A);
    assert.equal(ra.status, 'counted', `${gid}: a lone room's run is counted`);
    const va = A.ex.rows[U[0]].rec[G.board], wk = weekKey(clock);
    assert.ok(va > 0, `${gid}: the fixture's run (${G.m(A.R[U[0]])})`);
    assert.deepEqual([ra.outcome.win, ra.outcome.rank, ra.outcome.n], [false, 1, 1], `${gid}: no win, no placing — a solo run (n 1)`);
    assert.deepEqual((ra.outcome.pbs || []).filter(x => x.b === G.board).map(x => x.v), [va], `${gid}: the run reaches its per-run board (${G.board}) — the server's replay (${va})`);
    let s1 = await stats(U[0]);
    assert.deepEqual([s1.b[G.board].a, s1.b[G.board].w, s1.b[G.board].wk], [va, va, wk], `${gid}: the best, all time + this week`);
    assert.deepEqual(await Promise.all([val(`lb/${G.board}/all/${P[0]}`), val(`lb/${G.board}/${wk}/${P[0]}`)]), [va, va], `${gid}: THE BOARD's rows, all time + this week`);
    assert.ok(s1.av && s1.av[G.board] && ra.outcome.av && G.board in ra.outcome.av, `${gid}: THE AVERAGE's day row (+ the end card's answer)`);
    assert.equal(Object.values(s1.av[G.board]).reduce((n, d) => n + d[1], 0), G.av(A.R[U[0]]), `${gid}: … the average takes the run's own ${gid === 'jaywalk' ? 'lanes' : 'floors'}`);
    for (const k of Object.keys(A.ex.rows[U[0]].f || {})) if (k !== 'mothership') assert.equal(s1.pa.gf[`${gid}-${k}`], 1, `${gid}: the card flag ${k} from the server's replay`);
    assert.equal(wins(s1) - wins(s0), 0, `${gid}: no win counted`);
    assert.equal(await val(`lb/${gid}-wins/all/${P[0]}`), null, `${gid}: no wins board row`);
    assert.equal(s1.cp - ((s0 && s0.cp) || 0), 1, `${gid}: a counted play (WHO GETS LISTED)`);
    const oa = (await val(`results/${code}_${A.matchId}`)).o;
    assert.deepEqual(Object.keys(oa), [P[0]], `${gid}: the rival who never played: nothing`);
    assert.equal(JSON.stringify(await stats(U[1])), z0, `${gid}: … their stats untouched`);
    // ---- (a2) a DEEPER lone run: the best rises, all time + this week
    tick(600_000);
    const B = await play((S, go) => ({ [U[0]]: G.honest(S, go, 1), [U[1]]: G.idle(S, go) }), F => lone(F) && !F.ex.rejected.length && F.ex.rows[U[0]].rec[G.board] > va);
    await room(B);
    const rb = await report(U[0], B), vb = B.ex.rows[U[0]].rec[G.board];
    assert.equal(rb.status, 'counted');
    assert.deepEqual((rb.outcome.pbs || []).filter(x => x.b === G.board).map(x => [x.v, x.prev]), [[vb, va]], `${gid}: a deeper lone run beats the best (${va} → ${vb})`);
    s1 = await stats(U[0]);
    assert.deepEqual([s1.b[G.board].a, s1.b[G.board].w], [vb, vb], `${gid}: … all time + this week`);
    assert.deepEqual(await Promise.all([val(`lb/${G.board}/all/${P[0]}`), val(`lb/${G.board}/${wk}/${P[0]}`)]), [vb, vb], `${gid}: … THE BOARD's rows`);
    // ---- (b) A TOO-PERFECT lone run: HELD — XP paid, nothing on the board, no average, no card; its /admin row = a SOLO run's
    tick(600_000);
    const H = await play((S, go) => ({ [U[0]]: G.held(S, go), [U[1]]: G.idle(S, go) }), F => lone(F) && F.ex.rejected.some(r => r.uid === U[0] && r.v === 'held'));
    await room(H);
    const pre = await stats(U[0]);
    const rh = await report(U[0], H);
    assert.equal(rh.status, 'counted');
    assert.ok(rh.outcome.xp.gain > 0 && (rh.rejected || []).includes(G.board), `${gid}: held — the XP paid, the board named in \`rejected\``);
    const sh = await stats(U[0]);
    assert.ok(JSON.stringify(sh.b) === JSON.stringify(pre.b) && JSON.stringify(sh.av) === JSON.stringify(pre.av), `${gid}: … NO board row, NO average`);
    assert.equal(await val(`lb/${G.board}/all/${P[0]}`), vb, `${gid}: … the board keeps the honest ${vb}`);
    const hn = await val(`ffheld/${code}_${H.matchId}_${P[0]}`);
    assert.ok(hn && hn.so === 1 && !/mothership/.test(hn.ff || ''), `${gid}: on the HELD LIST as a SOLO run (${JSON.stringify(hn && { so: hn.so, ff: hn.ff })})`);
    assert.equal(wins(sh) - wins(s0), 0, `${gid}: still no win`);
    // ---- (c) A REAL 2-PLAYER MATCH (both played): unchanged — the win, n 2
    if (gid === 'freefall') {
      tick(600_000);
      const C = await play((S, go) => ({ [U[0]]: G.honest(S, go, 1), [U[1]]: G.honest(S, go, 0) }), F => F.played.length === 2 && !F.ex.rejected.length && G.m(F.R[U[0]]) > G.m(F.R[U[1]]));
      await room(C, { both: true });
      const rc = await report(U[0], C);
      assert.equal(rc.status, 'counted');
      assert.deepEqual([rc.outcome.win, rc.outcome.n], [true, 2], 'a real 2-player match: the win, n 2 — as ever');
      const oc = (await val(`results/${code}_${C.matchId}`)).o;
      assert.deepEqual(Object.keys(oc).sort(), [...P].sort(), '… both credited');
      assert.equal(wins(await stats(U[0])) - wins(s0), 1, '… the win counted');
    }
  }
  await ref('testReportAll').set(true);
  tick();
});

test('LIGHTS OUT — THE SERVER REPLAY: { lo } answers the server\'s own wave / tick / hash from the input log, agrees with the phones\' ends, writes nothing — and THE CEILING fits', async () => {
  const { recordRun } = await import('../fixtures/lightsout-logs.mjs');
  const { lightsoutReplay } = await import('../../api/report.js');
  const u = await signUp(), z = await signUp();
  const R = recordRun({ seed: 7, seats: 2, uids: [u.localId, 'lo-bob'] });
  assert.ok(R.over && R.tick > 1000, `the fixture: a whole 2-player run (${R.tick} ticks, wave ${R.wave})`);
  await ref('lo/srv1').set(R.tree);
  const untouched = async () => JSON.stringify([await val('results'), await val('lb'), await val('pstats'), await val('profiles'), await val('progress')]);
  const before = await untouched();
  const r = await call(reportHandler, { token: u.idToken, body: { lo: 'srv1' } });
  assert.equal(r.status, 200);
  assert.deepEqual([r.body.ok, r.body.lo, r.body.over, r.body.cause, r.body.tick, r.body.wave, r.body.hash, r.body.seats, r.body.same, r.body.counts],
    [true, 1, true, 'down', R.tick, R.wave, R.hash, 2, true, false], 'the replay = the live run: the same end tick, wave and hash; both phones\' ends agree; nothing counts yet');
  assert.deepEqual([r.body.hashes.bad, r.body.hashes.n > 100, r.body.ends[0].same, r.body.ends[1].same], [0, true, true, true], 'every hash both phones wrote is the replay\'s');
  assert.ok(typeof r.body.ms === 'number' && r.body.ms < 1000, `the replay's own time rides along (${r.body.ms} ms)`);
  // P4 — THE BOARD's VERDICT rides along: the row this run WOULD write (two real players → the team board, the wave reached), the awards,
  // each seat's own numbers — and the switch is OFF: nothing is written (checked below)
  assert.deepEqual([r.body.run.board, r.body.run.value, r.body.run.players, r.body.run.why, r.body.run.held], ['lightsout-team', R.wave, [0, 1], '', null]);
  assert.deepEqual(r.body.run.would, { board: 'lightsout-team', value: R.wave, t: R.tick, won: false, held: false, who: [0, 1] });
  assert.deepEqual([r.body.won, r.body.lab, r.body.troopers.length, r.body.troopers.map(t => t.gun), Object.keys(r.body.awards).sort()], [false, 0, 2, [0, 1], ['kills', 'last', 'revives']], 'the run as the rules scored it: the guns picked through the log, the awards');
  assert.ok(!('byteAt' in r.body), 'plain data');
  // a phone that CLAIMS another end: the answer is still the server's — and it says the phones do not agree
  await ref('lo/srv1/e/1').set({ t: R.tick, h: 1, w: 99 });
  const r2 = (await call(reportHandler, { token: u.idToken, body: { lo: 'srv1' } })).body;
  assert.deepEqual([r2.ok, r2.wave, r2.hash, r2.same, r2.ends[0].same, r2.ends[1].same], [true, R.wave, R.hash, false, true, false], 'a claimed wave 99 changes nothing but `same`');
  // a log cut short (the phones vanished): scored as it stands — never "over", never agreeing with an end
  const cut = recordRun({ seed: 7, seats: 2, uids: [u.localId, 'lo-bob'], maxTicks: 600 });
  await ref('lo/srv3').set({ ...cut.tree, e: R.tree.e });
  const r3 = (await call(reportHandler, { token: u.idToken, body: { lo: 'srv3' } })).body;
  assert.deepEqual([r3.ok, r3.over, r3.tick, r3.same, r3.run.board, r3.run.why], [true, false, 600, false, '', 'unfinished'], 'a short log = the run as it stands — and never a board row');
  // who is answered
  assert.equal((await call(reportHandler, { body: { lo: 'srv1' } })).status, 401, 'never without a token');
  assert.deepEqual((await call(reportHandler, { token: z.idToken, body: { lo: 'srv1' } })).body, { ok: false, code: 'not_in_match' }, 'a stranger to the match is told nothing');
  assert.deepEqual((await call(reportHandler, { token: u.idToken, body: { lo: 'nosuch' } })).body, { ok: false, code: 'no_match' });
  assert.deepEqual((await call(reportHandler, { token: u.idToken, body: { lo: '../rooms' } })).body, { ok: false, code: 'no_match' }, 'a match id is letters + digits only — never a path');
  assert.deepEqual((await call(reportHandler, { token: u.idToken, body: { lo: { a: 1 } } })).body, { ok: false, code: 'no_match' });
  await ref('lo/srv4').set({ meta: R.tree.meta, n: 2, seat: R.tree.seat });
  assert.deepEqual((await call(reportHandler, { token: u.idToken, body: { lo: 'srv4' } })).body, { ok: false, code: 'not_started' });
  assert.equal(await untouched(), before, 'NOTHING WRITTEN: no result, no board row, no stats, no profile, no progress');
  // THE CEILING: a 30:00, 4-player run (36,000 ticks — 72,000 chunks + 14,400 hashes) read + replayed inside the function's limit, with room
  // (P4: the real run ends long before — only THE LAB's GOD switch gets a log there; the server replays it like any other and would never count it)
  const C = recordRun({ seed: 15, seats: 4, uids: [u.localId, 'lo-b', 'lo-c', 'lo-d'], skill: 1, giveUpAt: Infinity, lab: 256 });
  assert.deepEqual([C.tick, C.over], [36000, true], 'the fixture: a 4-bot run that reaches THE CEILING');
  await ref('lo/srv2').set(C.tree);
  const t = performance.now(), rc = await lightsoutReplay(u.localId, 'srv2'), total = performance.now() - t;
  assert.deepEqual([rc.ok, rc.cause, rc.tick, rc.same, rc.hash, rc.hashes.bad, rc.chunks], [true, 'cap', 36000, true, C.hash, 0, 72000], 'the ceiling ends the run; the replay = the live run');
  assert.deepEqual([rc.lab, rc.run.board, rc.run.why, rc.run.would], [256, '', 'lab', null], 'a tree that carries the lab\'s switch: replayed, NEVER a board row');
  assert.ok(rc.ms < 2000 && total < 6000, `THE CEILING fits api/report.js's 15 s with room: the replay ${rc.ms} ms, read + replay ${Math.round(total)} ms`);
  console.log(`[lightsout] THE CEILING (30:00, 4 players, ${JSON.stringify(C.tree).length} bytes of tree): the replay ${rc.ms} ms · read + replay ${Math.round(total)} ms (the function's limit: 15,000 ms)`);
  await ref('lo').remove();
});

// SIDEWAYS P4B → P5 GO-LIVE — THE MATCH through /api/report: every run from the SERVER's replay of its own `sw` node on THE FIRST GO's seed +
// clock — never the host's forged rows. THE KILL SWITCH forced OFF first (the emulators' two-way flip): WOULD COUNT for each reporter, NOTHING
// written; the host who DROPS the leader — the tree says who played; a LIVE run holds the report (425). Then THE SWITCH ON (the code's own —
// THE GO-LIVE, Dec 6): a match COUNTED for all (XP, the streak day, the best on sideways-v13 = the server's replay, the win); a FORGED node
// (a chunk ahead of the clock) REFUSED — no board row — while the honest players count
test('SIDEWAYS P4B → THE GO-LIVE — THE MATCH: judged from the nodes; THE KILL SWITCH OFF = WOULD COUNT, nothing written; the dropped leader; a live run holds; ON = counted for all, a forged node refused', async (t) => {
  t.after(async () => { await ref('testReportAll').set(true); await ref('testSidewaysCounts').set(null); });
  const { matchStart } = await import('../../js/games/sideways/match.js');
  const { botRun } = await import('../../js/games/sideways/matchsim.js');
  const { RULES: RULES_SW } = await import('../../js/games/sideways/proof.js');   // (FIX A: a match is the current set only — v9)
  const { sidewaysMatch, SIDEWAYS_COUNTS } = await import('../../api/_lib/sideways.js');
  const { gameStandings } = await import('../../js/games/sideways/logic.js');
  assert.equal(SIDEWAYS_COUNTS, true, 'THE SWITCH is ON since THE GO-LIVE (Dec 6)');
  await ref('testReportAll').set(null); await ref('testSidewaysCounts').set(false);   // (THE KILL SWITCH forced OFF first)
  const U = ['u-swo', 'u-swg1', 'u-swg2'], NAME = ['OWNER', 'GUESTX', 'GUESTY'];
  for (let i = 0; i < 3; i++) await ensure(U[i], NAME[i]);
  const P = await Promise.all(U.map(u => val(`uids/${u}`)));
  await ref(`testAdmins/${P[0]}`).set(true);
  t.after(async () => { await ref(`testAdmins/${P[0]}`).remove(); });
  const code = nextCode(), MS = 1000 / 60;
  let mN = 0;
  const seedMatch = async ({ players = U, named = players, skills = ['great', 'decent', 'first'], liveUid = null, age = 400_000 } = {}) => {
    const g0 = clock - age, nodes = {}, live = {};
    let matchId, S, runs;
    for (let tries = 0; ; tries++) {
      matchId = `m${(mN++).toString(36)}sw${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12);
      S = matchStart(code, matchId, { a: { go: g0 } });
      runs = players.map((_, k) => botRun(S.seed, k, { skill: skills[k] }));   // (to THE CAP — the judge plays every run to 4:00: a shorter stop is not the run it judges)
      const c = runs.map(r => r.result.corners);
      if (c.every((x, i) => x >= 1 && (i === 0 || x !== c[i - 1])) || tries > 30) break;
    }
    players.forEach((u, i) => { const B = runs[i], c = {}; B.chunks.forEach((x, k) => { c[k] = { s: x.s, at: Math.round(S.playAt + x.at * MS) }; }); nodes[u] = { go: g0 + i * 41, rs: RULES_SW, c, e: B.end.e }; live[u] = B.result; });
    if (liveUid) { const n = nodes[liveUid]; for (const k of Object.keys(n.c)) if (n.c[k].at > clock - 500) delete n.c[k]; delete n.e; }
    const participants = Object.fromEntries(named.map(u => [u, true]));
    const game = { id: 'sideways', matchId, phase: 'final', mode: 'match', seed: 'forged', playAt: 12345, g0: 1, participants, settings: {}, phaseStartAt: clock,
      results: Object.fromEntries(named.map((u, i) => [u, { c: i === 0 ? 1 : 999, t: 5, w: 'out', e: 9 }])) };
    await ref(`rooms/${code}`).update({
      meta: { hostId: players[0], status: 'playing', createdAt: clock - 600_000, activeAt: clock },
      players: Object.fromEntries(players.map((u, i) => [u, { name: NAME[U.indexOf(u)], color: 'cyan', avatar: 'bolt', joinedAt: i + 1, pid: P[U.indexOf(u)] }])),
      presence: Object.fromEntries(players.map(u => [u, { online: true, lastSeen: clock, v: 2, c: { a: true } }])),
      game, [`night/${matchId}`]: { g: 'sideways', at: clock, p: Object.fromEntries(named.map((u, i) => [u, i === 1 ? 3 : 1])), n: Object.fromEntries(named.map(u => [u, 'N'])) },
      [`sw/${matchId}`]: nodes,
    });
    return { code, matchId, live, nodes, seed: S.seed, playAt: S.playAt };
  };
  const snap = async () => { const all = (await val('/')) || {}; delete all.rooms; delete all.testAdmins; return JSON.stringify(all); };
  const before = await snap();
  const A = await seedMatch();
  const ra = await report(U[1], A);
  assert.equal(ra.status, 'would_count', 'THE SWITCH OFF: judged, never counted');
  assert.equal(ra.outcome.would.corners, A.live[U[1]].corners, `WOULD COUNT = the SERVER's replay of the guest's own node (${ra.outcome.would.corners}) — never the host's forged 999`);
  assert.equal((await report(U[0], A)).outcome.would.corners, A.live[U[0]].corners, 'the owner\'s own run — never his forged 1');
  assert.equal(await snap(), before, 'NOTHING written outside the room');
  const SV = sidewaysMatch({ code, matchId: A.matchId, uids: U, nodes: A.nodes });
  for (const u of U) assert.deepEqual([SV.game.results[u].c, SV.game.results[u].t], [A.live[u].corners, A.live[u].cornerTick], 'the replay = the run');
  assert.deepEqual(gameStandings(SV.game).map(r => r.uid), [...U].sort((a, b) => (A.live[b].corners - A.live[a].corners) || (A.live[a].cornerTick - A.live[b].cornerTick)), 'the placings: corners, then the earlier tick');
  // the host DROPS the leader from the game + the night record: the tree says who played — the leader reports, judged from their own node
  tick(60_000);
  const D = await seedMatch({ players: [U[0], U[1], U[2]], named: [U[0], U[2]] });
  assert.equal((await report(U[1], D)).outcome.would.corners, D.live[U[1]].corners, 'the dropped player reports: a player the tree proves');
  // a LIVE run (the host wrote `final` while a rival still drives): 425, asked again
  tick(60_000);
  const E = await seedMatch({ age: 12_000, liveUid: U[1], skills: ['great', 'great', 'first'] });
  if (Object.keys(E.nodes[U[1]].c).length >= 2) await rejects(report(U[0], E), 425, 'still_live');
  assert.equal(await snap(), before, 'after every report: still nothing written');
  // ---- THE SWITCH ON (the code's own): a match COUNTED for all three — XP, the streak day, the best (the server's replay), the win
  await ref('testSidewaysCounts').set(null);
  tick(60_000);
  const G2 = await seedMatch();
  const rg = await report(U[1], G2);
  assert.equal(rg.status, 'counted', 'ON: a guest reports — counted');
  const done = await val(`results/${code}_${G2.matchId}`);
  assert.deepEqual(Object.keys(done.o || {}).sort(), [...P].sort(), 'ALL THREE are credited');
  const top = [...U].sort((a, b) => (G2.live[b].corners - G2.live[a].corners) || (G2.live[a].cornerTick - G2.live[b].cornerTick))[0];
  assert.equal(!!done.o[P[U.indexOf(top)]].win, true, 'the most corners wins (the replay) — never the host\'s forged 999');
  assert.ok(rg.outcome.xp.gain > 0 && rg.outcome.streak >= 1, 'XP + the streak day');
  { const a = await val(`pstats/${P[1]}/b/sideways-v13/a`); assert.equal(a, G2.live[U[1]].corners, `the best on sideways-v13 = the server's replay (${a})`); }
  assert.equal((await report(U[0], G2, clock + 3000)).status, 'done', 'credited once (the host\'s own report finds it done)');
  // ---- A FORGED NODE (a chunk claiming inputs a minute AHEAD of the clock — a script's run): REFUSED, no board row; the honest two count
  tick(60_000);
  const F = await seedMatch();
  { const n = F.nodes[U[2]], ks = Object.keys(n.c).map(Number).sort((a, b) => a - b), k = ks[Math.floor(ks.length / 2)];
    n.c[k] = { ...n.c[k], at: n.c[k].at - 60_000 };
    await ref(`rooms/${code}/sw/${F.matchId}/${U[2]}/c/${k}`).set(n.c[k]); }
  const best2 = await val(`pstats/${P[2]}/b/sideways-v13/a`);
  assert.equal((await report(U[0], F)).status, 'counted', 'the forged match: the host reports — counted for the honest');
  const doneF = await val(`results/${code}_${F.matchId}`);
  assert.ok(doneF.o[P[0]] && doneF.o[P[1]] && !doneF.o[P[0]].skip && !doneF.o[P[1]].skip, 'the honest two credited');
  const o2 = doneF.o[P[2]];
  assert.ok(!o2 || o2.skip || !(o2.pbs || []).some(x => x.b === 'sideways-v13'), `the forger: no board row (${JSON.stringify(o2 || null).slice(0, 160)})`);
  assert.equal(await val(`pstats/${P[2]}/b/sideways-v13/a`), best2, 'the forger\'s best unmoved');
  const { sidewaysMatch: judge } = await import('../../api/_lib/sideways.js');
  assert.ok(judge({ code, matchId: F.matchId, uids: U, nodes: F.nodes }).game.results[U[2]].bad, 'the judge refused the forged node by name');
  await ref('testSidewaysCounts').set(null);
});

// SIDEWAYS P6 — A FRESH BOARD (docs/sideways.md "PASS 6"): a SOLO run judged on rule set v7 counts on `sideways-v7`; a solo node naming v6 (a
// phone still on the old deploy) is judged by v6's own table — PAID (XP, the streak day) — and NEVER ranked (no board row, no AVERAGE row);
// the retired `sideways-solo` is never written
test('SIDEWAYS P6 — THE FRESH BOARD: a v6 node is paid, never ranked; sideways-solo never written · FIX A (S10) + 7A: an older set paid, never ranked · THE LATE GAME — ONE FRESH BOARD: ONLY v12 ranks, on sideways-v13 — a v11 node is paid, never ranked + KEEP CRASHED RUNS (written · read in /admin · gone after 7 days); the retired sideways-v7 never written', async (t) => {
  t.after(async () => { await ref('testReportAll').set(true); });
  await ref('testReportAll').set(null);
  // (THE RESCORE PASS — an ORDER red: THE KEEP below sweeps EVERY player's swrun/ rows. On emulators another suite used first (the smoke's
  //  SIDEWAYS match) leaves rows; one that this case's test clock (moved by the cases before it) sees as 1–7 days old survives the /admin list
  //  above (it drops > 7 days only) and is swept at clock + 6 days — "inside 7 days: nothing swept" red. Proven: such a row planted → red on
  //  the old case, green with this line. The case owns the node it sweeps: it starts with none)
  await ref('swrun').remove();
  const { seedOf } = await import('../../js/games/sideways/logic.js');
  const { createRun, resetRun, tick: stepRun, logOf, resultOf } = await import('../../js/games/sideways/engine.js');
  const { createBot } = await import('../../js/games/sideways/bot.js');
  const { RULE_SETS, TICK_HZ } = await import('../../js/games/sideways/tuning.js');
  const { packRange, finalCount, START_LEAD_MS } = await import('../../js/games/sideways/proof.js');
  const uid = 'u-sw6', who = 'SIX';
  await ensure(uid, who);
  const pid = await val(`uids/${uid}`), code = nextCode();
  let mN = 0;
  const runOf = (matchId, rs) => {
    const go = clock - 400_000, seed = seedOf(code, matchId, go), R = createRun(); resetRun(R, seed, RULE_SETS[rs]);
    const b = createBot('decent', 7);
    // EVERY FIXTURE RUN ENDS (THE RED CLOUD JOB FIX, Dec 8 — docs/games/passes/sideways-redjob-fix.md): a phone's result is its FINISHED run
    // and the judge plays the log to OUT (the last input held). The old 90 s STOP left a v8 run still ON THE ROAD — its corners at the stop
    // (44) were never a phone's score; the judge's real end was 45. So: the bot drives until OUT; past 150 s the thumb lets go (the car
    // runs wide at the next corner — still a real log), never a run cut off mid-road.
    while (R.car.st === 0 && R.car.t < 150 * TICK_HZ) stepRun(R, b.held(R));
    while (R.car.st === 0) stepRun(R, 0);
    assert.notEqual(R.car.st, 0, 'the fixture run ENDED (out / THE CEILING) — the judge scores a finished run');
    const log = logOf(R), res = resultOf(R), RR = { n: log.length, log: Int32Array.from(log) }, N = finalCount(RR, []), c = {};
    for (let ev = 0, i = 0; ev < N; ev += 6) { const to = Math.min(N, ev + 6); c[i++] = { s: packRange(RR, [], ev, to), at: Math.round(go + START_LEAD_MS + (log[to - 1] >> 2) * 1000 / TICK_HZ + 120) }; }
    return { go, res, node: { go, rs, c, e: { c: res.corners, t: res.outTick, w: res.why ? 'car' : 'out' } } };
  };
  const seedRun = async rs => {
    const matchId = `s${(mN++).toString(36)}sw6${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12), r = runOf(matchId, rs);
    await ref(`rooms/${code}`).update({
      meta: { hostId: uid, status: 'playing', createdAt: clock - 900_000, activeAt: clock, locked: true, settings: { solo: { on: true, g: 'sideways' } } },
      players: { [uid]: { name: who, color: 'cyan', avatar: 'bolt', joinedAt: 1, pid } },
      game: { id: 'sideways', matchId, phase: 'final', mode: 'solo', seed: 'host', settings: {}, participants: { [uid]: true }, playAt: r.go - 50, phaseStartAt: clock, results: { [uid]: { c: 9999, p: 0, t: 5, w: 'out' } } },
      [`night/${matchId}`]: { g: 'sideways', at: clock, p: { [uid]: 0 }, n: { [uid]: who } },
      [`sw/${matchId}/${uid}`]: r.node,
    });
    return { code, matchId, res: r.res };
  };
  // (7B — ONE FRESH BOARD: `v7` reads the CURRENT board sideways-v13; `old` = a row on either retired board)
  const best = async () => { const st = await stats(uid); return { v7: st && st.b && st.b['sideways-v13'] ? st.b['sideways-v13'].a : null, old: !!(st && st.b && (st.b['sideways-solo'] || st.b['sideways-v7'] || st.b['sideways-v11'] || st.b['sideways-v12'] || st.b['sideways-v14'])), av: !!(st && st.av && st.av['sideways-v13']) }; };
  // ---- a v6 node: judged by v6's own table — counted (XP, the day), NO board row
  const A = await seedRun('v6');
  assert.ok(A.res.corners >= 1, `the v6 fixture run: ${A.res.corners} corners`);
  const ra = await report(uid, A);
  assert.equal(ra.status, 'counted', 'a v6 run (the old deploy) is still judged + counted');
  assert.ok(ra.outcome.xp.gain > 0, 'paid: its XP');
  assert.ok(!(ra.outcome.pbs || []).some(x => x.b === 'sideways-v13' || x.b === 'sideways-v12' || x.b === 'sideways-v11' || x.b === 'sideways-v7' || x.b === 'sideways-solo'), `never ranked (${JSON.stringify(ra.outcome.pbs || [])})`);
  assert.deepEqual(await best(), { v7: null, old: false, av: false }, 'no row on the fresh board, none on the retired one, no AVERAGE row');
  assert.equal(await val(`lb/sideways-v13/all/${pid}`), null, 'THE BOARD: no v6 row'); assert.equal(await val(`lb/sideways-v7/all/${pid}`), null, 'the retired v7 board: never written'); assert.equal(await val(`lb/sideways-solo/all/${pid}`), null, 'nor on the retired board');
  // ---- FIX A (S10): a v7 + a v8 node — judged by their own tables, counted (XP, the day), NEVER ranked: a phone can't name an easier road
  for (const rs of ['v11', 'v12', 'v13']) {   // (THE OLD BOARD BACK: v13 too — a NEW v13 node is judged by its own, paid, never ranked (as v13 treated v12), v10 left to the unit tests · v13: v12 too, v9 left to the unit tests — only v13 ranks · 7A: v9 too · 7B: v10 too · THE LATE GAME: v11 too, v8 left to the unit tests — only v12 ranks, on the fresh board; v7 left to the unit tests: a 5th paid solo report in a row earns no XP here)
    tick(60_000);
    const O = await seedRun(rs), ro = await report(uid, O);
    assert.equal(ro.status, 'counted', `a ${rs} run is judged + counted`);
    assert.ok(ro.outcome.xp.gain > 0, `${rs}: paid its XP`);
    assert.ok(!(ro.outcome.pbs || []).some(x => x.b === 'sideways-v13' || x.b === 'sideways-v14' || x.b === 'sideways-v12' || x.b === 'sideways-v11' || x.b === 'sideways-v7'), `${rs}: never ranked (${JSON.stringify(ro.outcome.pbs || [])})`);
    assert.deepEqual(await best(), { v7: null, old: false, av: false }, `${rs}: no board row, no AVERAGE row`);
  }
  // ---- a v14 node (BUSIER SMART TRAFFIC): ranks on sideways-v13 again (THE OLD BOARD BACK — v13 + v14 on ONE board) (the server's replay — never the host's 9999)
  tick(60_000);
  const B = await seedRun('v14');
  const rb = await report(uid, B);
  assert.equal(rb.status, 'counted');
  const b = await best();
  assert.equal(b.v7, B.res.corners, `the best on sideways-v13 = the server's replay of the v14 run (${b.v7})`);
  assert.ok(b.av && !b.old, 'THE AVERAGE takes it; the retired boards untouched');
  assert.equal(await val(`lb/sideways-v7/all/${pid}`), null, '7B: the retired sideways-v7 is never written'); assert.equal(await val(`lb/sideways-v11/all/${pid}`), null, 'THE LATE GAME: the retired sideways-v11 is never written'); assert.equal(await val(`lb/sideways-v12/all/${pid}`), null, 'v13: the retired sideways-v12 is never written'); assert.equal(await val(`lb/sideways-v14/all/${pid}`), null, 'THE OLD BOARD BACK: the retired sideways-v14 is never written');
  // ---- U1: a v15 node (FAIR GEMS) ranks on the SAME board — the server's replay under its own set, the best only ever raised
  tick(60_000);
  const F = await seedRun('v15'), rf = await report(uid, F);
  assert.equal(rf.status, 'counted'); assert.equal((await best()).v7, Math.max(B.res.corners, F.res.corners), `v15 on sideways-v13 (${F.res.corners} after ${B.res.corners})`);
  // ---- KEEP CRASHED RUNS (v12): every judged run (all six above — paid or ranked) kept server-side: its GO, seed, rule set, log, result
  const { decodeLog } = await import('../../js/games/sideways/runlink.js');
  const { replay } = await import('../../js/games/sideways/engine.js');
  const runs = (await val(`swrun/${pid}`)) || {}, recB = runs[`${B.code}_${B.matchId}`];
  assert.equal(Object.keys(runs).length, 6, `every judged run kept (${Object.keys(runs).length})`);
  assert.ok(recB && recB.rs === 'v14' && recB.go > 0 && recB.sd === seedOf(B.code, B.matchId, recB.go) && recB.c === B.res.corners && recB.t === B.res.outTick && typeof recB.l === 'string' && recB.l.length > 10, `the v14 run's record: GO ${recB && recB.go}, ${recB && recB.c} corners, cause ${recB && recB.w}`);
  // (BREACH P3b's GROUP 0 — the cloud's red, Dec 19: this replayed the v14 run under v13's RULES — the same end only where v14's busier
  //  traffic never touched that run, and the run's seed comes from the test's clock: over 60 seeds 43 agreed, 17 did not — green or red by
  //  the hour. A record replays under ITS OWN rule set — the one it carries (`rs`): 60 of 60)
  { const v = replay(recB.sd, decodeLog(recB.l), RULE_SETS[recB.rs]); assert.ok(v.ok && v.corners === recB.c && v.outTick === recB.t, 'the record replays to the judged run (under the rule set it carries)'); }
  assert.ok(JSON.stringify(recB).length < 4096, `tiny: ${JSON.stringify(recB).length} bytes`);
  // a resend never writes it twice (one row a run) · the rules' root is closed: no phone reads it
  await report(uid, B); assert.equal(Object.keys((await val(`swrun/${pid}`)) || {}).length, 6, 'a resend keeps one row');
  // /admin → SIDEWAYS RUNS (owner-only): the list (no logs) + ONE record with its log
  const owner = await ensure('u-swrun-own', 'OWNSW');
  const was = process.env.ADMIN_PIDS; process.env.ADMIN_PIDS = owner.pid;
  try {
    await rejects(adminAction(uid, { action: 'swRuns' }, clock), 403, 'not_admin');
    const L = await adminAction('u-swrun-own', { action: 'swRuns' }, clock);
    const mine = L.runs.rows.filter(x => x.pid === pid);
    assert.ok(mine.length === 6 && mine.every(x => !('l' in x) && x.ev > 0 && x.b > 0 && x.nm === who), `the list: ${mine.length} rows, no logs, the name`);
    const one = await adminAction('u-swrun-own', { action: 'swRun', pid, key: `${B.code}_${B.matchId}` }, clock);
    assert.equal(one.run.l, recB.l, 'ONE record: its log (REPLAY)');
    await rejects(adminAction('u-swrun-own', { action: 'swRun', pid: '../x', key: 'y' }, clock), 400, 'bad_pid');
    assert.equal((await adminAction('u-swrun-own', { action: 'swRun', pid, key: 'NO_SUCH' }, clock)).run, null, 'a gone key reads nothing');
  } finally { if (was == null) delete process.env.ADMIN_PIDS; else process.env.ADMIN_PIDS = was; }
  // THE KEEP: each player's last 10 (an 11th write prunes the oldest) · 7 days (THE DAY'S CLOSE sweeps) — on the test clock
  const { recordRuns, sweepRuns } = await import('../../api/_lib/swrun.js');
  const { forgetDue } = await import('../../api/_lib/due.js');
  const many = Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`ZZ_${i}`, { ...recB, m: `zz${i}` }]));
  for (const [k, rec] of Object.entries(many)) await recordRuns({ key: k, runs: { [uid]: rec }, pidOf: async () => pid, now: clock + 1000 });
  { const left = Object.keys((await val(`swrun/${pid}`)) || {}); assert.equal(left.length, 10, `the last 10 kept (${left.length})`); assert.ok(left.includes(`${B.code}_${B.matchId}`) && left.includes('ZZ_5'), 'the newest stay'); }
  forgetDue();
  assert.ok((await sweepRuns({ now: clock + 6 * 24 * 3600_000 })).n === 0, 'inside 7 days: nothing swept');
  forgetDue(); await ref('rl/zz_swrun').remove();
  const sw = await sweepRuns({ now: clock + 8 * 24 * 3600_000 });
  assert.ok(sw.n >= 10, `past 7 days: swept (${sw.n})`);
  assert.equal(await val(`swrun/${pid}`), null, 'gone after 7 days');
  assert.ok(await val(`lb/sideways-v13/all/${pid}`) != null, '… never the boards');
});

// SIDEWAYS — THE HOLD + THE CAP (Dec 16 — THE SERVER REVIEW's B3 + D6; docs/sideways.md "THE SIGNATURE HOLDS" · "THE CAP"): a run THE SIGNATURE
// flags is HELD through /api/report — SOLO: no board row, no AVERAGE, /admin's HELD LIST (its signature + WHY), the end card's BEING CHECKED
// (`hd`); RELEASE puts it on the board · REJECT drops it. A MATCH: the ace held, its win MOVES (THE HELD WINNER). An honest run counts. A node
// past THE CAP (7,500 chunks × 200 characters) is refused. (THE DAILY's path: tests/integration/daily-sideways.test.mjs.)
test('SIDEWAYS — THE HOLD + THE CAP: a flagged solo run HELD (RELEASE → the board · REJECT → dropped) · a flagged match run HELD, its win moved · an honest run counted · past THE CAP refused', async (t) => {
  t.after(async () => { await ref('testReportAll').set(true); });
  await ref('testReportAll').set(null);
  const { seedOf } = await import('../../js/games/sideways/logic.js');
  const { createRun, resetRun, tick: stepRun, logOf, resultOf } = await import('../../js/games/sideways/engine.js');
  const { createBot } = await import('../../js/games/sideways/bot.js');
  const { RULE_SETS, TICK_HZ } = await import('../../js/games/sideways/tuning.js');
  const { packRange, finalCount, START_LEAD_MS, RULES: RS } = await import('../../js/games/sideways/proof.js');
  const { matchStart } = await import('../../js/games/sideways/match.js');
  const { botRun } = await import('../../js/games/sideways/matchsim.js');
  const { heldRelease, heldReject } = await import('../../api/_lib/held.js');
  const { SIG } = await import('../../js/games/sideways/sigline.js');
  const code = nextCode();
  let mN = 0;
  /** a solo v12 run: `skill` drives `secs`, then the thumb lets go (the car runs wide at the next bend — a real, FINISHED log) */
  const soloNode = (matchId, skill, secs, go) => {
    const seed = seedOf(code, matchId, go), R = createRun(); resetRun(R, seed, RULE_SETS[RS]);
    const b = createBot(skill, 7);
    while (R.car.st === 0 && R.car.t < secs * TICK_HZ) stepRun(R, b.held(R));
    while (R.car.st === 0) stepRun(R, 0);
    const log = logOf(R), res = resultOf(R), RR = { n: log.length, log: Int32Array.from(log) }, N = finalCount(RR, []), c = {};
    for (let ev = 0, i = 0; ev < N; ev += 6) { const to = Math.min(N, ev + 6); c[i++] = { s: packRange(RR, [], ev, to), at: Math.round(go + START_LEAD_MS + (log[to - 1] >> 2) * 1000 / TICK_HZ + 120) }; }
    return { res, node: { go, rs: RS, c, e: { c: res.corners, t: res.outTick, w: res.why ? 'car' : 'out' } } };
  };
  const seedSolo = async (uid, who, skill, secs = 100, over = null) => {
    const pid = await val(`uids/${uid}`), go = clock - 400_000;
    // (THE ROAD COMES FROM THE CLOCK — the match id + the GO are its seed: about one road in thirty the ace hits a car before SIG.from corners [the cloud, Dec 24: 18 corners], a run
    //  THE SIGNATURE never measures. The fixture asks for a road it can be measured on; whether it is HELD stays the server's own answer)
    let matchId, r;
    for (let k = 0; k < 6; k++) {
      matchId = `h${(mN++).toString(36)}swh${Math.floor(clock % 1e6).toString(36)}`.slice(0, 12); r = soloNode(matchId, skill, secs, go);
      if (skill !== 'ace' || r.res.corners >= SIG.from) break;
    }
    if (skill === 'ace') assert.ok(r.res.corners >= SIG.from, `the ace's fixture run: ${r.res.corners} corners`);
    if (over) over(r.node);
    await ref(`rooms/${code}`).update({
      meta: { hostId: uid, status: 'playing', createdAt: clock - 900_000, activeAt: clock, locked: true, settings: { solo: { on: true, g: 'sideways' } } },
      players: { [uid]: { name: who, color: 'cyan', avatar: 'bolt', joinedAt: 1, pid } },
      game: { id: 'sideways', matchId, phase: 'final', mode: 'solo', seed: 'host', settings: {}, participants: { [uid]: true }, playAt: go - 50, phaseStartAt: clock, results: { [uid]: { c: 9999, p: 0, t: 5, w: 'out' } } },
      [`night/${matchId}`]: { g: 'sideways', at: clock, p: { [uid]: 0 }, n: { [uid]: who } },
      [`sw/${matchId}/${uid}`]: r.node,
    });
    return { code, matchId, res: r.res, pid };
  };
  const heldOf = async pid => Object.entries((await val('ffheld')) || {}).filter(([, x]) => x.pid === pid && x.g === 'sideways');
  // ---- SOLO: the ace (100 s of the look-ahead script) → HELD; RELEASE → its row on sideways-v13
  await ensure('u-swh-ace', 'ACEY');
  tick(60_000);
  const A = await seedSolo('u-swh-ace', 'ACEY', 'ace');
  assert.ok(A.res.corners >= 40, `the ace's fixture run: ${A.res.corners} corners`);
  const ra = await report('u-swh-ace', A);
  assert.equal(ra.status, 'counted', 'the run is played (its XP, its day) — its SCORE waits');
  assert.equal(ra.outcome.hd, 1, 'the end card: YOUR SCORE IS BEING CHECKED');
  assert.deepEqual(ra.why, ['held']);
  assert.equal(await val(`lb/sideways-v13/all/${A.pid}`), null, 'HELD: no board row');
  const hA = await heldOf(A.pid);
  assert.equal(hA.length, 1, 'ONE row on /admin\'s HELD LIST');
  const [idA, rowA] = hA[0];
  assert.deepEqual([rowA.bd, rowA.so, rowA.sg], ['sideways-v13', 1, 1]);
  assert.ok(rowA.f >= A.res.corners, `the held row's corners (${rowA.f})`);
  assert.ok(rowA.sa >= 400 || rowA.sw >= 800, `its signature: AGREE ${rowA.sa} ‰ · WANT ${rowA.sw} ‰`);
  assert.match(rowA.why, /^THE SCRIPT'S SIGNATURE: ACE-AGREE \d+ % · ACE-WANT \d+ %/);
  const sigA = Object.values((await val('swsig')) || {}).find(x => x.pid === A.pid);
  assert.ok(sigA && sigA.fl === 1, 'THE SIGNATURE is still LOGGED (swsig/ — flagged)');
  const rel = await heldRelease(idA, clock + 5000);
  assert.ok(rel && rel.pid === A.pid, 'RELEASED');
  assert.equal(await val(`lb/sideways-v13/all/${A.pid}`), rowA.f, 'RELEASE: the run on THE BOARD');
  assert.equal(await val(`ffheld/${idA}`), null, 'off the list');
  // ---- SOLO: another ace → HELD → REJECT: never on the board
  await ensure('u-swh-rex', 'REXY');
  tick(60_000);
  const X = await seedSolo('u-swh-rex', 'REXY', 'ace');
  const rx = await report('u-swh-rex', X);
  assert.equal(rx.outcome.hd, 1);
  const [[idX]] = await heldOf(X.pid);
  await heldReject(idX, clock + 5000);
  assert.equal(await val(`ffheld/${idX}`), null, 'REJECTED: off the list');
  assert.equal(await val(`lb/sideways-v13/all/${X.pid}`), null, 'REJECTED: never on the board');
  // ---- SOLO: an honest run (the great bot's hands) → COUNTED, on the board, never held
  await ensure('u-swh-hon', 'HONY');
  tick(60_000);
  const H = await seedSolo('u-swh-hon', 'HONY', 'great');
  const rh = await report('u-swh-hon', H);
  assert.equal(rh.status, 'counted'); assert.ok(!rh.outcome.hd, 'not held'); assert.deepEqual(rh.why, []);
  assert.equal(await val(`lb/sideways-v13/all/${H.pid}`), H.res.corners, `counted: ${H.res.corners} corners on the board`);
  assert.equal((await heldOf(H.pid)).length, 0);
  // ---- THE CAP (D6): a node of 7,501 chunks — or one chunk of 201 characters — is refused (never joined)
  tick(60_000);
  const C1 = await seedSolo('u-swh-hon', 'HONY', 'great', 30, n => { n.c[7500] = { s: '+1', at: n.c[0].at }; });
  const rc1 = await report('u-swh-hon', C1);
  assert.deepEqual(rc1.why, ['too many chunks'], `past 7,500 chunks: refused (${JSON.stringify(rc1.why)})`);
  tick(60_000);
  const C2 = await seedSolo('u-swh-hon', 'HONY', 'great', 30, n => { n.c[0] = { ...n.c[0], s: n.c[0].s + '+1'.repeat(100) }; });
  const rc2 = await report('u-swh-hon', C2);
  assert.deepEqual(rc2.why, ['chunk too long'], `a chunk past 200 characters: refused (${JSON.stringify(rc2.why)})`);
  // ---- A MATCH: [the ace, great, decent] on THE FIRST GO's seed → the ace HELD (no board row, on the HELD LIST), its win MOVED
  const U = ['u-swh-m0', 'u-swh-m1', 'u-swh-m2'], NM = ['MACE', 'MGRT', 'MDCT'];
  for (let i = 0; i < 3; i++) await ensure(U[i], NM[i]);
  const PM = await Promise.all(U.map(u => val(`uids/${u}`)));
  tick(60_000);
  const g0 = clock - 400_000, MS = 1000 / 60;
  const { standings } = await import('../../js/games/sideways/logic.js');
  const topOf = (runs, ks) => standings(ks.map(k => ({ uid: k, corners: runs[k].result.corners, perfects: runs[k].result.perfects, tick: runs[k].result.cornerTick }))).filter(x => x.rank === 1).map(x => x.uid);
  let matchId, S, runs;   // (the same: a road the ace can be measured on — and, Dec 27, WINS: on a road he loses, THE HELD WINNER below was skipped without a word)
  for (let k = 0; k < 12; k++) { matchId = `mh${k.toString(36)}${Math.floor(clock % 1e6).toString(36)}`; S = matchStart(code, matchId, { a: { go: g0 } }); runs = ['ace', 'great', 'decent'].map((s, i) => botRun(S.seed, i, { skill: s })); if (runs[0].result.corners >= SIG.from && topOf(runs, [0, 1, 2]).join() === '0') break; }
  assert.ok(runs[0].result.corners >= SIG.from, `the ace's match run: ${runs[0].result.corners} corners`);
  assert.deepEqual(topOf(runs, [0, 1, 2]), [0], 'the ace on top of his match');
  const nodes = {};
  U.forEach((u, i) => { const c = {}; runs[i].chunks.forEach((x, k) => { c[k] = { s: x.s, at: Math.round(S.playAt + x.at * MS) }; }); nodes[u] = { go: g0 + i * 41, rs: RS, c, e: runs[i].end.e }; });
  await ref(`rooms/${code}`).update({
    meta: { hostId: U[0], status: 'playing', createdAt: clock - 600_000, activeAt: clock },
    players: Object.fromEntries(U.map((u, i) => [u, { name: NM[i], color: 'cyan', avatar: 'bolt', joinedAt: i + 1, pid: PM[i] }])),
    presence: Object.fromEntries(U.map(u => [u, { online: true, lastSeen: clock, v: 2, c: { a: true } }])),
    game: { id: 'sideways', matchId, phase: 'final', mode: 'match', seed: 'forged', playAt: 12345, g0: 1, participants: Object.fromEntries(U.map(u => [u, true])), settings: {}, phaseStartAt: clock, results: Object.fromEntries(U.map(u => [u, { c: 1, t: 5, w: 'out', e: 9 }])) },
    [`night/${matchId}`]: { g: 'sideways', at: clock, p: Object.fromEntries(U.map((u, i) => [u, i === 0 ? 3 : 1])), n: Object.fromEntries(U.map((u, i) => [u, NM[i]])) },
    [`sw/${matchId}`]: nodes,
  });
  const rm = await report(U[1], { code, matchId });
  assert.equal(rm.status, 'counted', JSON.stringify(rm));
  const hM = await heldOf(PM[0]);
  assert.equal(hM.length, 1, 'the ace\'s match run: HELD'); assert.deepEqual([hM[0][1].so, hM[0][1].sg], [0, 1]);
  assert.equal(await val(`lb/sideways-v13/all/${PM[0]}`), null, 'no board row for the held ace');
  for (const k of [1, 2]) assert.equal((await heldOf(PM[k])).length, 0, `${NM[k]} (${runs[k].skill}): never held`);
  const res = await val(`results/${code}_${matchId}`);
  assert.ok(res && res.o && res.o[PM[0]] && res.o[PM[0]].hd === 1, 'the ace\'s outcome: BEING CHECKED');
  // (THE GAME's OWN RANKING, equal corners → the one there first: the cloud, Dec 27: GREAT and DECENT both 31, DECENT 45 ticks earlier; the server gave him the win, rightly, and the test wanted GREAT)
  const night = await val(`rooms/${code}/night/${matchId}`), best = topOf(runs, [1, 2]);
  for (const k of best) assert.equal(night.p[U[k]], 3, `THE HELD WINNER: the night's 3 points moved to the best honest run (${NM[k]}) — ${JSON.stringify(night.p)}`);
  assert.ok(!(night.p[U[0]] >= 3), 'the held ace keeps no win');
  console.log(`[sideways hold] solo ace ${A.res.corners} corners: AGREE ${rowA.sa} ‰ · WANT ${rowA.sw} ‰ — HELD · honest great ${H.res.corners} corners — counted · match: ace ${runs[0].result.corners} vs ${runs[1].result.corners} / ${runs[2].result.corners}, the win to ${best.map(k => NM[k]).join(' + ')}`);
});

// SIDEWAYS — THE OLD BOARD BACK (Dec 18 — the owner: "keep the friends' scores"; docs/sideways.md "THE OLD BOARD BACK"): the rows v14 wrote on
// `sideways-v14` CARRIED INTO `sideways-v13` by the server itself (api/_lib/sw-carry.js — the board's first read runs it): a v13 row + a v14 row
// for the same player → ONE entry, the best (all time + this week); a v14-only player joins; a player under the listing floor is carried but
// stays unlisted; THE AVERAGE's runs added once; a SECOND carry changes nothing (no row lost, none doubled); YOUR TABLE + a new v14 run read it
test('SIDEWAYS — THE OLD BOARD BACK: v14\'s rows carried into sideways-v13 once — the best per player, the AVERAGE added once, safe twice', async () => {
  const { forgetCarry, carryAll, CARRY } = await import('../../api/_lib/sw-carry.js');
  const { streakDay } = await import('../../js/core/streak.js');
  assert.deepEqual([CARRY.from, CARRY.to], ['sideways-v14', 'sideways-v13']);
  tick(60_000);
  const wk = weekKey(clock), d1 = streakDay(clock), d0 = streakDay(clock - DAY);
  const P = {};
  for (const [u, n] of [['u-swc-a', 'CARRYA'], ['u-swc-b', 'CARRYB'], ['u-swc-c', 'CARRYC'], ['u-swc-d', 'CARRYD']]) P[u] = (await ensure(u, n)).pid;
  const seedRow = async (pid, v13, v14, { listed = true, av13 = null, av14 = null } = {}) => {
    const patch = { [`profiles/${pid}/m`]: listed ? 5 : 0, [`pstats/${pid}/cp`]: listed ? 5 : 0 };
    if (v13 != null) { patch[`pstats/${pid}/b/sideways-v13`] = { a: v13, w: v13, wk }; if (listed) { patch[`lb/sideways-v13/all/${pid}`] = v13; patch[`lb/sideways-v13/${wk}/${pid}`] = v13; } }
    if (v14 != null) { patch[`pstats/${pid}/b/sideways-v14`] = { a: v14, w: v14, wk }; if (listed) { patch[`lb/sideways-v14/all/${pid}`] = v14; patch[`lb/sideways-v14/${wk}/${pid}`] = v14; } }
    if (av13) patch[`pstats/${pid}/av/sideways-v13`] = av13;
    if (av14) patch[`pstats/${pid}/av/sideways-v14`] = av14;
    await ref('/').update(patch);
  };
  await seedRow(P['u-swc-a'], 70, 90, { av13: { [d0]: [3, 150] }, av14: { [d1]: [2, 180] } });   // (the v14 best is higher → 90; the AVERAGE 330 / 5 = 66)
  await seedRow(P['u-swc-b'], 120, 80);                                                       // (the v13 best stays)
  await seedRow(P['u-swc-c'], null, 50);                                                      // (v14 only → joins the board)
  await seedRow(P['u-swc-d'], null, 40, { listed: false });                                   // (under the floor: carried, never listed)
  await ref(CARRY.mark).remove(); forgetCarry(); clearBoardCache();
  const all = await boardQuery({ b: 'sideways-v13', p: 'all' }, clock), week = await boardQuery({ b: 'sideways-v13', p: 'week' }, clock);
  const on = (B, u) => B.rows.filter(r => r.id === boardId(P[u])).map(r => r.v);
  for (const B of [all, week]) {
    assert.deepEqual(on(B, 'u-swc-a'), [90], `${B.p}: A — ONE entry, the v14 best`);
    assert.deepEqual(on(B, 'u-swc-b'), [120], `${B.p}: B — ONE entry, the v13 best kept`);
    assert.deepEqual(on(B, 'u-swc-c'), [50], `${B.p}: C — the v14-only row joins`);
    assert.deepEqual(on(B, 'u-swc-d'), [], `${B.p}: D — under the floor: never listed`);
  }
  const st = async u => val(`pstats/${P[u]}`);
  const A1 = await st('u-swc-a');
  assert.deepEqual([A1.b['sideways-v13'].a, A1.b['sideways-v13'].w, A1.b['sideways-v13'].wk], [90, 90, wk]);
  assert.deepEqual(A1.av['sideways-v13'], { [d0]: [3, 150], [d1]: [2, 180] }, 'THE AVERAGE: both boxes\' runs, added');
  assert.equal(await val(`profiles/${P['u-swc-a']}/av/sideways-v13`), 66, 'the profile\'s AVERAGE (the board\'s column) = 330 / 5');
  assert.equal(A1.b['sideways-v14'].cr, 1, 'the carried row: kept + marked');
  assert.equal(await val(`lb/sideways-v14/all/${P['u-swc-a']}`), 90, 'the retired board\'s rows stay (never shown) — no row lost');
  assert.equal((await st('u-swc-d')).b['sideways-v13'].a, 40, 'D: carried (the best is the player\'s, listed or not)');
  assert.equal(await val(`lb/sideways-v13/all/${P['u-swc-d']}`), null, 'D: no public row');
  const mark = await val(CARRY.mark);
  assert.ok(mark && mark.carried >= 4, `the marker: ${JSON.stringify(mark)}`);
  // ---- SAFE TWICE: the sweep again (the marker gone, a cold function) → nothing carried, nothing changed
  const snap = JSON.stringify([await st('u-swc-a'), await st('u-swc-b'), await val('lb/sideways-v13')]);
  await ref(CARRY.mark).remove(); forgetCarry();
  const again = await carryAll(clock);
  assert.equal(again.carried, 0, 'a second carry carries nothing');
  assert.equal(JSON.stringify([await st('u-swc-a'), await st('u-swc-b'), await val('lb/sideways-v13')]), snap, 'and changes nothing (THE AVERAGE never doubled)');
  // ---- YOUR TABLE reads the one board
  const t = await profileAction('u-swc-a', { action: 'table', b: 'sideways-v13' }, '', clock);
  assert.ok(JSON.stringify(t).includes('90'), `YOUR TABLE: A's best 90 (${JSON.stringify(t).slice(0, 200)})`);
  await ref(CARRY.mark).set({ t: clock, players: 0, carried: 0 });
});

// THE LEGENDS PASS (Dec 10) — THE SMOKE TUBE, GRANDFATHERED "only as far as the server's records PROVE": a streak kept before the deploy is seeded on
// the first read (`me` — api/_lib/true-streak.js): its own 15-day record + the DAILY finishes in dly/ (a held / non-counting one never proves) → a
// proven 30 = UNBROKEN + the tube, once; days nothing proves never count.
test('THE LEGENDS PASS — THE TRUE RUN\'s SEED on the first read: daily finishes prove the days past the record; unproven days never count', async () => {
  const { streakDay: sd, dayNum: dn, dayOf: df } = await import('../../js/core/streak.js');
  clock = Math.max(clock, Date.UTC(2026, 11, 20, 17));
  const a = await ensure('u-true-a', 'TRUEA'), b = await ensure('u-true-b', 'TRUEB');
  const D = dn(sd(clock)) - 1, h = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [df(D - i), 1]));
  const st = { n: 35, d: df(D), b: 35, f: 2, fn: 38, h };
  await ref(`pstats/${a.pid}/st`).set(st); await ref(`pstats/${b.pid}/st`).set(st);
  // A: a counted PASSWORD finish on each of the 20 days before the record's window (one of them on COAST CLEAR) — B: one held try only
  const patch = {};
  for (let i = 15; i < 35; i++) patch[`dly/${i === 20 ? 'coastclear' : 'password'}/${df(D - i)}/r/${a.pid}`] = 3;
  patch[`dly/password/${df(D - 15)}/r/${b.pid}`] = 3; patch[`dly/password/${df(D - 15)}/x/${b.pid}`] = 2;
  await ref('/').update(patch);
  try {
    await profileAction('u-true-a', { action: 'me' }, '', clock);
    const sa = await val(`pstats/${a.pid}`);
    assert.equal(sa.st.tg, 2, 'THE SMOKE FIX: TRUE_PROOF — the records looked up'); assert.equal(sa.st.t, 35); assert.equal(sa.st.tb, 35);
    assert.ok(sa.it['tube-smoke'] && sa.ac.unbroken, 'a proven 35 → UNBROKEN + THE SMOKE TUBE');
    await profileAction('u-true-b', { action: 'me' }, '', clock);
    const sb = await val(`pstats/${b.pid}`);
    assert.equal(sb.st.t, 15, 'only the record\'s own 15 days (a held try proves nothing)'); assert.ok(!(sb.it && sb.it['tube-smoke']));
    // seeded ONCE: the next read changes nothing, even with new proof
    await ref(`dly/password/${df(D - 15)}/x/${b.pid}`).remove();
    await profileAction('u-true-b', { action: 'me' }, '', clock);
    assert.equal((await val(`pstats/${b.pid}/st/t`)), 15);
  } finally { await ref('dly').remove(); }
});

// THE SMOKE FIX (Dec 10 — docs/harbor/passes/smoke-fix.md; docs/progression.md "THE SMOKE FIX"; the pure half: tests/smoke-fix.test.mjs): the owner's
// 37 nights earned no SMOKE TUBE — THE LEGENDS PASS marked the seed done (tg 1) at a play that came before his first profile read, from the streak's
// own 15-day record, and never looked the records up. Now the marker is TRUE_PROOF (2), written only after the look-up; every tg-1 streak is proven
// again once (THE RE-RUN); the owner: an OUTAGE day neither counts nor breaks the true run (a freeze still does).
test('THE SMOKE FIX — THE TRUE RUN\'s PROOF: the owner\'s 37 nights (anonymised, sealed short at tg 1) → proven again once → UNBROKEN + THE SMOKE TUBE; an outage day stepped over, a freeze still breaks; a holder of the tube untouched', async (t) => {
  const OWNER = JSON.parse(readFileSync(new URL('../fixtures/smoke-fix-owner.json', import.meta.url), 'utf8'));
  const { streakPlay, streakDay: sd, dayNum: dn, dayOf: df, TRUE_PROOF } = await import('../../js/core/streak.js');
  clock = Math.max(clock, Date.UTC(2026, 11, 20, 17));
  // (THE PLAYERS' PASS — an ORDER red: progression.test.mjs's OUTAGE BUTTON leaves Nov 11 marked as an outage on shared emulators, inside the
  //  owner's Nov 8 → Dec 10 run — stepped over, 33 → 32. This case owns the outage list it reads: none until it marks its own below)
  await ref('streak/outage').remove();
  t.after(async () => { await ref('dly').remove(); await ref('streak/outage').remove(); });
  const me = uid => profileAction(uid, { action: 'me' }, '', clock);
  // ---- THE OWNER (his record as THE LEGENDS PASS's deploy left it: a daily on Dec 10 came first → t 16 · tb 16 · tg 1, never looked up)
  const o = await ensure('u-sf-owner', 'SFOWNER'), sealed = streakPlay(OWNER.st, 'd20261210').st;
  assert.deepEqual([sealed.t, sealed.tb, sealed.tg], [16, 16, 1], 'the sealed state');
  const patch = { [`pstats/${o.pid}/st`]: sealed, [`pstats/${o.pid}/m`]: OWNER.m };
  for (const [g, ds] of Object.entries(OWNER.dly)) for (const [day, v] of Object.entries(ds)) { if (v.r != null) patch[`dly/${g}/${day}/r/${o.pid}`] = 1; if (v.x != null) patch[`dly/${g}/${day}/x/${o.pid}`] = 1; }
  await ref('/').update(patch);
  await me('u-sf-owner');
  const so = await val(`pstats/${o.pid}`);
  assert.deepEqual([so.st.t, so.st.tb, so.st.tg, so.st.n], [33, 33, TRUE_PROOF, 37], `THE RE-RUN: Nov 8 → Dec 10 proven (${JSON.stringify([so.st.t, so.st.tb, so.st.tg])})`);
  assert.ok(so.it['tube-smoke'] && so.ac.unbroken, 'UNBROKEN + THE SMOKE TUBE, the normal unlock path');
  const got = so.it['tube-smoke'];
  await ref('dly').remove(); await me('u-sf-owner');
  const so2 = await val(`pstats/${o.pid}`);
  assert.deepEqual([so2.st.t, so2.st.tg, so2.it['tube-smoke']], [33, TRUE_PROOF, got], 'proven ONCE: the next read never looks again');
  // ---- AN OUTAGE DAY in the middle of a run (the owner's list, older than the record) — stepped over; without the list it breaks
  const D = dn(sd(clock)) - 1, h = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [df(D - i), 1])), gap = D - 25;
  const mk = async (uid, st, skip = gap) => { const r = await ensure(uid, uid.slice(2, 12).toUpperCase().replace(/-/g, '')); const p2 = { [`pstats/${r.pid}/st`]: st }; for (let i = 15; i <= 35; i++) if (D - i !== skip) p2[`dly/password/${df(D - i)}/r/${r.pid}`] = 3; await ref('/').update(p2); return r.pid; };
  const run = { n: 35, d: df(D), b: 35, f: 2, fn: 38, h };
  const pOut = await mk('u-sf-outage', run), pNo = await mk('u-sf-nolist', run);
  await me('u-sf-nolist');
  assert.equal((await val(`pstats/${pNo}/st/t`)), 25, 'no outage on the list: the unproven day breaks it');
  await ref(`streak/outage/${df(gap)}`).set(true);
  await me('u-sf-outage');
  const sOut = await val(`pstats/${pOut}`);
  assert.deepEqual([sOut.st.t, sOut.st.tb], [35, 35], 'the outage day: neither counted nor a break'); assert.ok(sOut.it['tube-smoke']);
  // ---- A FREEZE still breaks it (the record's own h 2, inside its window)
  const pFz = await mk('u-sf-freeze', { ...run, h: { ...h, [df(D - 6)]: 2 } });
  await me('u-sf-freeze');
  const sFz = await val(`pstats/${pFz}`);
  assert.equal(sFz.st.t, 6); assert.ok(!(sFz.it && sFz.it['tube-smoke']), 'a frozen day: no tube');
  // ---- A HOLDER of the tube (seeded at the deploy, tg 1) — the re-run finds less proof: nothing taken, the best never drops
  const hd = await ensure('u-sf-holder', 'SFHOLDER'), at = clock - 3_600_000;
  await ref('/').update({ [`pstats/${hd.pid}/st`]: { n: 31, d: df(D), b: 31, h, t: 31, tb: 31, tg: 1 }, [`pstats/${hd.pid}/it/tube-smoke`]: at, [`pstats/${hd.pid}/ac/unbroken`]: at });
  await me('u-sf-holder');
  const sH = await val(`pstats/${hd.pid}`);
  assert.deepEqual([sH.st.t, sH.st.tb, sH.st.tg, sH.it['tube-smoke'], sH.ac.unbroken], [31, 31, TRUE_PROOF, at, at], 'untouched');
});

// THE SMOKE GLOW (THE NO-RED PASS, Dec 10 — docs/progression.md "THE SMOKE GLOW"; the pure half: tests/smoke-glow.test.mjs): THE SMOKE TUBE's name
// twin, EARNED WITH THE TUBE — UNBROKEN pays BOTH; a holder of the tube from before gets the glow at the next profile read (carryOver — one
// transaction, counted for the tile's n%), ONCE; a new UNBROKEN (the grandfathered seed) pays both in the same write.
test('THE SMOKE GLOW — a tube holder gets the glow at the next read, once (never twice, counted once); a new UNBROKEN pays the tube + the glow together', async (t) => {
  const { streakDay: sd, dayNum: dn, dayOf: df, TRUE_PROOF } = await import('../../js/core/streak.js');
  clock = Math.max(clock, Date.UTC(2026, 11, 20, 17));
  t.after(async () => { await ref('dly').remove(); });
  const me = uid => profileAction(uid, { action: 'me' }, '', clock);
  // ---- A HOLDER (the tube + UNBROKEN from THE LEGENDS PASS / THE SMOKE FIX, proven: tg 2) — no glow yet
  const D = dn(sd(clock)) - 1, h = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [df(D - i), 1]));
  const hd = await ensure('u-sg-holder', 'SGHOLDER'), at = clock - 86_400_000;
  await ref('/').update({ [`pstats/${hd.pid}/st`]: { n: 33, d: df(D), b: 33, h, t: 33, tb: 33, tg: TRUE_PROOF }, [`pstats/${hd.pid}/it/tube-smoke`]: at, [`pstats/${hd.pid}/ac/unbroken`]: at });
  const c0 = (await val('pcount/i/glow-smoke')) || 0;
  await me('u-sg-holder');
  const s1 = await val(`pstats/${hd.pid}`);
  assert.equal(s1.it['glow-smoke'], clock, 'the glow, at this read');
  assert.deepEqual([s1.it['tube-smoke'], s1.ac.unbroken], [at, at], 'the tube + the achievement untouched');
  assert.equal((await val('pcount/i/glow-smoke')) || 0, c0 + 1, 'counted once (the tile\'s n%)');
  // the next read: never twice
  clock += 60_000;
  await me('u-sg-holder');
  assert.equal(await val(`pstats/${hd.pid}/it/glow-smoke`), clock - 60_000, 'never granted again');
  assert.equal((await val('pcount/i/glow-smoke')) || 0, c0 + 1, 'never counted twice');
  // ---- A NEW UNBROKEN — the first read proves 30+ (the record's 15 days + 20 counted dailies) → the tube AND the glow, the same moment
  const nu = await ensure('u-sg-new', 'SGNEW'), patch = { [`pstats/${nu.pid}/st`]: { n: 35, d: df(D), b: 35, f: 2, fn: 38, h } };
  for (let i = 15; i < 35; i++) patch[`dly/password/${df(D - i)}/r/${nu.pid}`] = 3;
  await ref('/').update(patch);
  await me('u-sg-new');
  const s2 = await val(`pstats/${nu.pid}`);
  assert.ok(s2.ac.unbroken && s2.it['tube-smoke'] && s2.it['glow-smoke'], 'UNBROKEN → the tube + the glow');
  assert.equal(s2.it['glow-smoke'], s2.it['tube-smoke'], 'paid together');
  assert.equal((await val('pcount/i/glow-smoke')) || 0, c0 + 2);
  // ---- no UNBROKEN, no tube: no glow
  const no = await ensure('u-sg-none', 'SGNONE');
  await ref(`pstats/${no.pid}/st`).set({ n: 12, d: df(D), b: 12, h, t: 12, tb: 12, tg: TRUE_PROOF });
  await me('u-sg-none');
  assert.equal(await val(`pstats/${no.pid}/it/glow-smoke`), null);
});

// THE LEGENDS PASS — ✦ PROPRIETOR ✦ ON EVERY CARD THE OWNER WEARS: `pr` on the PUBLIC profile, written by the SERVER from ADMIN_PIDS (the dev cards' own
// test) on every read — the owner gets it, nobody else; a forged one is taken back on the next read; THE PLAYER PAGE carries it
test('THE LEGENDS PASS — PROPRIETOR: the owner\'s public profile carries pr (server-written from ADMIN_PIDS); anyone else\'s never', async () => {
  const owner = await ensure('u-prop-owner', 'PROPOWNER'), other = await ensure('u-prop-other', 'PROPOTHER');
  process.env.ADMIN_PIDS = owner.pid;
  try {
    const me = await profileAction('u-prop-owner', { action: 'me' }, '', clock);
    assert.equal(await val(`profiles/${owner.pid}/pr`), true); assert.equal(me.profile.pr, true, 'the owner\'s own answer');
    await profileAction('u-prop-other', { action: 'me' }, '', clock);
    assert.equal(await val(`profiles/${other.pid}/pr`), null, 'never anyone else');
    await ref(`profiles/${other.pid}/pr`).set(true);   // (a forged flag …)
    await profileAction('u-prop-other', { action: 'me' }, '', clock);
    assert.equal(await val(`profiles/${other.pid}/pr`), null, '… taken back on their next read');
    process.env.ADMIN_PIDS = '';
    await profileAction('u-prop-owner', { action: 'me' }, '', clock);
    assert.equal(await val(`profiles/${owner.pid}/pr`), null, 'off the list → off the card');
  } finally { process.env.ADMIN_PIDS = ''; await ref('audit').remove(); }
});

// ==== THE LOCKDOWN PASS (THE SERVER REVIEW Dec 12) — the server halves ====
test('THE LOCKDOWN PASS — B15: a name ending in HALF an emoji makes a profile (whole characters), and a device bricked by it is repaired at its next sign-in', async () => {
  const half = 'ABCDEFGHIJK' + '\uD83D';
  const r = await ensure('u-half', half);
  assert.equal(r.profile.n, 'ABCDEFGHIJK', 'the half emoji is gone, the name kept');
  assert.ok(r.profile.n.isWellFormed());
  const full = await ensure('u-emoji', 'ABCDEFGHIJ\u{1F600}');
  assert.equal(full.profile.n, 'ABCDEFGHIJ\u{1F600}', 'a whole emoji that fits stays');
  // the bricked device (before this pass): its uid linked to a pid with NO profile → the next sign-in writes the profile under that pid
  const brick = 'pbrick234567a'.slice(0, 12);
  await ref('uids/u-brick').set(brick);
  const fixed = await ensure('u-brick', 'BRICKED' + '\uDE00');
  assert.equal(fixed.pid, brick, 'the same pid');
  assert.equal(fixed.profile.n, 'BRICKED');
  assert.equal(await val(`profiles/${brick}/n`), 'BRICKED', 'repaired');
});

test('THE LOCKDOWN PASS — B13: the player page shows a stranger only the sign-up MONTH (MEMBER Nº stays); the owner sees the exact time', async () => {
  const a = await ensure('u-b13a', 'Signup'), b = await ensure('u-b13b', 'Looker');
  const exact = await val(`profiles/${a.pid}/at`);
  const other = await profileAction('u-b13b', { action: 'player', pid: a.pid }, '', clock);
  const d = new Date(exact);
  assert.equal(other.card.at, Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 15, 12), 'a stranger: the month only');
  assert.notEqual(other.card.at, exact);
  assert.ok(other.card.mn > 0, 'MEMBER Nº stays');
  const self = await profileAction('u-b13a', { action: 'player', pid: a.pid }, '', clock);
  assert.equal(self.card.at, exact, 'the owner: the exact time');
  void b;
});

test('THE LOCKDOWN PASS — A2: /api/profile roomJoin — the word checked against the attempt budget, the GRANT written, the answer the join screen needs', async () => {
  await ref('rl').remove();
  const now0 = Date.now();
  await ref('rooms/JOIN').set({ meta: { hostId: 'u-jhost', status: 'lobby', createdAt: now0, activeAt: now0 }, players: { 'u-jhost': { name: 'H', color: 'cyan', avatar: 'bolt', joinedAt: now0 } }, kicked: { 'u-jkick': true } });
  const join = (uid, code, ip = '203.0.113.7') => profileAction(uid, { action: 'roomJoin', code }, ip, now0);
  const ok = await join('u-jfriend', 'JOIN');
  assert.deepEqual(ok, { ok: true, status: 'lobby', locked: false, seated: false, n: 1 });
  assert.equal(typeof (await val('rooms/JOIN/grant/u-jfriend')), 'number', 'the grant');
  assert.deepEqual(await join('u-jkick', 'JOIN'), { ok: false, code: 'kicked' });
  assert.equal(await val('rooms/JOIN/grant/u-jkick'), null, 'no grant for a kicked phone');
  await ref('rooms/JOIN/meta/locked').set(true);
  assert.deepEqual(await join('u-jlate', 'JOIN'), { ok: false, code: 'locked' });
  // THE SWEEP (THE SERVER REVIEW v1-room-sweep): one address guessing words — 20 misses, then slow_down for EVERY uid on that address
  const words = ['ABLE', 'ACES', 'ACTS', 'AFAR', 'AGES', 'AHOY', 'AIMS', 'AJAR', 'AKIN', 'ALLY', 'ALOE', 'ALTO', 'ANEW', 'APEX', 'AQUA', 'ARCH', 'AREA', 'ARID', 'ARTS', 'ARTY', 'ASKS', 'ATOM'];
  const answers = [];
  for (let i = 0; i < words.length; i++) answers.push((await join(`u-sweep${i % 2}`, words[i], '198.51.100.9')).code);
  assert.equal(answers.filter(c => c === 'no_room').length, 20, `20 misses an address (${answers.join(' ')})`);
  assert.ok(answers.slice(20).every(c => c === 'slow_down'), 'then slow_down');
  assert.equal((await join('u-sweepfresh', 'JOIN', '198.51.100.9')).code, 'slow_down', 'a FRESH uid on that address too');
  assert.equal((await join('u-other', 'JOIN', '192.0.2.44')).code, 'locked', 'another address is not touched');
  await ref('rooms/JOIN').remove();
  // AN IDLE ROOM (an hour with no game) is closed by the server at the next join — ONCE: two joins at the same moment, one close, the word resting once
  await ref('rl').remove(); await ref('hush/IDLE').remove();
  const old = now0 - 2 * 3600e3;
  await ref('rooms/IDLE').set({ meta: { hostId: 'u-ghost', status: 'lobby', createdAt: old, activeAt: old }, players: { 'u-ghost': { name: 'G', color: 'cyan', avatar: 'bolt', joinedAt: old } } });
  await ref('chats/IDLE').set({ m1: { t: 'hi' } });
  const both = await Promise.all([join('u-idle1', 'IDLE', '203.0.113.20'), join('u-idle2', 'IDLE', '203.0.113.21')]);
  assert.deepEqual(both.map(r => r.code), ['no_room', 'no_room']);
  assert.equal(await val('rooms/IDLE'), null, 'the idle room closed');
  assert.equal(await val('chats/IDLE'), null, '… with its side nodes');
  const h = await val('hush/IDLE');
  assert.ok(h && h.closedAt === now0, `the word resting once (${JSON.stringify(h)})`);
  await ref('hush/IDLE').remove();
});

// THE HARDENING PASS — B6 THE HOST TICKET (THE SERVER REVIEW's abuse/b1-rooms: one uid opened 300 rooms in one write + rested every word)
test('THE HARDENING PASS — B6: /api/profile roomOpen — the SERVER picks a free word (never a resting or taken one), writes the ticket, budgets by uid AND address', async () => {
  const { OPEN_LIMITS } = await import('../../api/_lib/room-join-pure.js');
  const now0 = clock;
  const open = (uid, kind = 'word', ip = '198.51.100.9', not) => profileAction(uid, { action: 'roomOpen', kind, ...(not ? { not } : {}) }, ip, now0);
  await ref('rl').remove(); await ref('hosting').remove();
  const words = JSON.parse(readFileSync(new URL('../../data/hushwords.json', import.meta.url), 'utf8'));
  // every word but two resting, one of those two taken by a room → the one left
  const [FREE, TAKEN] = [words[5], words[9]];
  await ref('hush').set(Object.fromEntries(words.filter(w => w !== FREE && w !== TAKEN).map(w => [w, { closedAt: now0 - 60_000 }])));
  await ref(`rooms/${TAKEN}/meta`).set({ hostId: 'u-other', status: 'lobby', createdAt: now0, activeAt: now0 });
  const a = await open('u-ro1');
  assert.deepEqual(a, { ok: true, code: FREE }, 'the one free word');
  assert.deepEqual(await val('hosting/u-ro1'), { c: FREE, at: now0 }, 'the ticket');
  // a word the phone just lost (another phone's claim won) is never handed back
  const b = await open('u-ro1', 'word', '198.51.100.9', [FREE]);
  assert.ok(b.ok && b.code !== FREE && b.code !== TAKEN, `then the longest-rested (${b.code})`);
  // a solo room: a random code that is no hush word
  const s = await open('u-ro2', 'solo');
  assert.ok(s.ok && /^[A-Z]{4}$/.test(s.code) && !words.includes(s.code), `solo: ${s.code}`);
  await ref('hush').remove(); await ref(`rooms/${TAKEN}`).remove();
  // THE BUDGETS: a uid's own, then the ADDRESS's — a fresh anonymous uid at the same address is no fresh budget
  await ref('rl').remove();
  for (let i = 0; i < OPEN_LIMITS.uid.max; i++) assert.equal((await open('u-ro3', 'solo', '198.51.100.10')).ok, true);
  assert.equal((await open('u-ro3', 'solo', '198.51.100.10')).code, 'slow_down', 'the uid over its budget');
  await ref('rl').remove();
  for (let i = 0; i < OPEN_LIMITS.addr.max; i++) assert.equal((await open(`u-ro4-${Math.floor(i / 10)}`, 'solo', '198.51.100.11')).ok, true);
  assert.equal((await open('u-ro4-fresh', 'solo', '198.51.100.11')).code, 'slow_down', `the address over ${OPEN_LIMITS.addr.max} an hour — whatever uid asks`);
  assert.equal((await open('u-ro4-other', 'solo', '198.51.100.12')).ok, true, 'another address untouched');
  await ref('rl').remove(); await ref('hosting').remove();
});

// THE HARDENING PASS — B7 + B12 (THE SERVER REVIEW's abuse/b10-sweep + dealer/h09 + dealer/h10): the server's own room readers take only small
// leaves (never a room whole), the sweep deletes as it goes inside its budget, hrec/ + hole/ go with their room — and the orphans
test('THE HARDENING PASS — B7 + B12: the sweep + the owner\'s live list read small leaves (never a fat room\'s game); hrec/ + hole/ go with their room + the orphans', async () => {
  const { sweepStaleRooms, sweepOrphans } = await import('../../api/_lib/room-sweep.js');
  const { liveRoomsRead } = await import('../../api/_lib/rooms-live.js');
  const now = clock, fat = 'x'.repeat(3900), big = Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`k${i}`, fat]));   // (~780 KB of `game`)
  await ref('/').update({
    'rooms/FATL': { meta: { hostId: 'u1', status: 'playing', createdAt: now - 60e3, activeAt: now - 60e3 }, players: { u1: { name: 'A' } }, presence: { u1: { online: true } }, game: { id: 'prism', phase: 'play', junk: big } },
    'rooms/FATS': { meta: { hostId: 'u2', status: 'lobby', createdAt: now - 9e6, activeAt: now - 2 * 3600e3 }, game: { id: 'holdem', junk: big } },
    'hrec/FATS': { v: 1, m: { hands: 3 } }, 'hole/FATS': { u2: { c: ['Ad', 'Qd'] } },
    'hrec/ORPH': { v: 1 }, 'hole/ORPH': { u9: { c: ['2c', '3c'] } },
  });
  try {
    const live = await liveRoomsRead(now);
    assert.ok(live.FATL, 'the live room is listed');
    assert.deepEqual(live.FATL.game, { id: 'prism', phase: 'play' }, 'its game: the id + the phase leaves only — never the 780 KB');
    assert.ok(!live.FATS, 'the stale one is not live');
    const r = await sweepStaleRooms({ now, budgetMs: 60_000 });
    assert.ok(r.codes.includes('FATS') && !r.codes.includes('FATL'));
    assert.equal(await val('hrec/FATS'), null, 'B12: the dealer\'s record goes with its room');
    assert.equal(await val('hole/FATS'), null, 'B12: … and the hole cards');
    assert.equal(await val('hrec/ORPH'), null, 'B12: an orphan record (no room behind it) swept');
    assert.equal(await val('hole/ORPH'), null);
    assert.equal(await sweepOrphans(), 0, 'nothing left to sweep');
  } finally { await ref('/').update({ 'rooms/FATL': null, 'rooms/FATS': null, 'hush/FATS': null, 'hrec/FATS': null, 'hole/FATS': null, 'hrec/ORPH': null, 'hole/ORPH': null }); }
});

// THE HARDENING PASS — B8 (THE SERVER REVIEW's abuse/b5-log + dealer/h07: the prune read ALL of phonelog + errlog + rl every hour; the global
// day cap could be spent by four addresses): the prune reads keys + small leaves, errlog capped at its newest ERR_MAX, rl/ once a day; a stored
// error's repeat spends its own cap — a flood of new ones never silences it
test('THE HARDENING PASS — B8: errlog capped at its newest 500 (by keys + `last` leaves); rl/ once a day; a known error still counts past the new-error day cap', async () => {
  const { pruneLogsIfDue, ERR_MAX } = await import('../../api/_lib/prune.js');
  const { forgetDue } = await import('../../api/_lib/due.js');
  const { logErrors, errorSig, LOG_LIMITS } = await import('../../api/log.js');
  const now = Date.now();
  await ref('/').update({ errlog: null, phonelog: null, 'rl/zz_prune': null, 'rl/zz_rlprune': null }); forgetDue();
  await ref('errlog').set(Object.fromEntries(Array.from({ length: ERR_MAX + 30 }, (_, i) => [`e${String(i).padStart(4, '0')}`, { m: 'x'.repeat(200), last: now - i * 1000 }])));
  await ref('rl/old_z').set({ n: 1, t: now - 3 * 86_400_000 });
  const r = await pruneLogsIfDue(now);
  assert.equal(r.errlog, 30, 'the 30 oldest past the cap');
  assert.equal(Object.keys((await val('errlog')) || {}).length, ERR_MAX);
  assert.ok(await val('errlog/e0000') && !(await val(`errlog/e${String(ERR_MAX + 5).padStart(4, '0')}`)), 'the newest kept');
  assert.equal(await val('rl/old_z'), null, 'the day\'s rl/ sweep ran');
  await ref('rl/zz_prune').remove(); await ref('rl/old_y').set({ n: 1, t: now - 3 * 86_400_000 }); forgetDue();
  await pruneLogsIfDue(now + 2 * 3600_000);
  assert.ok(await val('rl/old_y'), 'rl/ only once a DAY (the hourly prune leaves it)');
  // the day cap: new signatures spent (the review: four addresses) — a stored error's repeat still counts on its own cap
  await ref('/').update({ errlog: null, rl: null });
  const known = { m: 'TypeError: real bug', s: 'app.js', l: 12 };
  assert.equal(await logErrors({ e: [known] }, { ip: '192.0.2.1', ua: 'x', now }), 1);
  const day = new Date(now).toISOString().slice(0, 10).replace(/-/g, '');
  await ref(`rl/log_day_${day}`).set({ n: LOG_LIMITS.perDay, t: now });   // (the day's NEW-error cap spent)
  assert.equal(await logErrors({ e: [{ m: 'made up 1', s: 'x', l: 1 }] }, { ip: '192.0.2.2', ua: 'x', now }), 0, 'a new error: the day is full');
  assert.equal(await logErrors({ e: [known] }, { ip: '192.0.2.3', ua: 'x', now }), 1, 'the stored one still counts');
  assert.equal((await val(`errlog/${errorSig(known)}`)).n, 2);
  await ref('/').update({ errlog: null, rl: null, phonelog: null });
});

// THE HARDENING PASS — B9 + B10 (THE SERVER REVIEW's abuse/b4-auth + b3-rates): a budget's second key is the ADDRESS (a fresh uid is no fresh
// budget); a public GET with a junk value is a cached redirect to its one canonical address, never a fresh call
test('THE HARDENING PASS — B9 + B10: the budgets also by address (8 × a uid\'s); an address-only budget; a junk query = a cached redirect to the canonical GET', async () => {
  const { callBudget, ADDR_X } = await import('../../api/_lib/budget.js');
  const b = callBudget('tstb9', { max: 3, windowMs: 60_000 }), t = Date.now();
  for (let i = 0; i < 3; i++) assert.ok(b('u-b9a', t, '198.51.100.40'));
  assert.equal(b('u-b9a', t, '198.51.100.40'), false, 'the uid over its 3');
  let ok = 3;
  for (let u = 1; u < 20 && ok < 3 * ADDR_X; u++) for (let i = 0; i < 3; i++) if (b(`u-b9f${u}`, t, '198.51.100.40')) ok++;
  assert.equal(ok, 3 * ADDR_X);
  assert.equal(b('u-b9fresh', t, '198.51.100.40'), false, `a FRESH uid at the same address: over the address's ${3 * ADDR_X}`);
  assert.ok(b('u-b9other', t, '198.51.100.41'), 'another address untouched');
  const d = callBudget('tstb9d', { max: 2, windowMs: 60_000 }, { addrX: 1 });
  assert.ok(d(null, t, '198.51.100.42') && d(null, t, '198.51.100.42')); assert.equal(d(null, t, '198.51.100.42'), false, 'an address-only budget');
  assert.ok(d(null, t, '198.51.100.43'), '… per address, never one shared count');
  await ref('rl').remove();
  // B10: the canonical GETs
  const { default: boardHandler } = await import('../../api/board.js');
  const get = (handler, url) => new Promise(resolve => {
    const h = {};
    const res = { statusCode: 200, setHeader(k, v) { h[k.toLowerCase()] = v; }, end: x => resolve({ code: res.statusCode, h, body: x }) };
    handler({ method: 'GET', url, headers: {} }, res);
  });
  for (const [handler, url, to] of [[boardHandler, '/api/board?b=xp&p=all&z=123', '/api/board?b=xp&p=all'], [boardHandler, '/api/board?race=1&z=9', '/api/board?race=1'],
    [boardHandler, '/api/board?p=all&b=xp', '/api/board?b=xp&p=all'], [adminHandler, '/api/admin?live=1&z=5', '/api/admin?live=1'], [adminHandler, '/api/admin?lab=export&cb=2', '/api/admin?lab=export']]) {
    const r = await get(handler, url);
    assert.equal(r.code, 302, `${url} → a redirect`); assert.equal(r.h.location, to); assert.match(r.h['cache-control'], /s-maxage=3600/, 'the redirect itself cached at the edge');
  }
  assert.equal((await get(boardHandler, '/api/board?race=1')).code, 200, 'the canonical one answers');
  assert.equal((await get(adminHandler, '/api/admin?live=1')).code, 200);
});

// THE HARDENING PASS — B14 (THE SERVER REVIEW's privacy/p3-takeover §6: "a leaked key survives MAKE A NEW KEY — the thief's device stays linked
// and can make a new key itself"): MAKE A NEW KEY signs EVERY OTHER device out; a signed-out device never quietly becomes a new player
test('THE HARDENING PASS — B14: MAKE A NEW KEY signs every other device out (the thief\'s restore too); the signed-out device restores only with the NEW key', async () => {
  const A = 'u-b14own', B = 'u-b14thief', C = 'u-b14own2';
  const made = await ensure(A, 'KEYOWNER');
  const pid = made.pid, key0 = made.key;
  assert.ok(key0, 'a new profile hands its key once');
  for (const u of [B, C]) assert.equal((await profileAction(u, { action: 'restore', key: key0 }, '203.0.113.60', clock)).pid, pid, `${u} restored with the key`);
  const r = await profileAction(A, { action: 'regen' }, '203.0.113.61', clock);
  assert.ok(r.key && r.key !== key0 && r.out === 2, `a new key, 2 other devices signed out (${r.out})`);
  assert.equal(await val(`uids/${A}`), pid, 'the device that made it stays');
  for (const u of [B, C]) {
    assert.equal(await val(`uids/${u}`), null, `${u} unlinked`);
    assert.equal(await val(`ppriv/${pid}/uids/${u}`), null);
    await rejects(profileAction(u, { action: 'ensure', name: 'THIEF', avatar: 'bolt', color: 'cyan' }, '203.0.113.62', clock), 409, 'signed_out');
    await rejects(profileAction(u, { action: 'regen' }, '203.0.113.62', clock), 404, 'no_profile');   // (no profile here any more: never a key of the owner's)
  }
  await rejects(profileAction(B, { action: 'restore', key: key0 }, '203.0.113.63', clock), 404, 'no_key');
  assert.equal((await profileAction(C, { action: 'restore', key: r.key }, '203.0.113.64', clock)).pid, pid, 'the owner\'s own other device: back with the NEW key');
  assert.equal(await val(`uidout/${C}`), null, 'its signed-out note gone');
  assert.equal((await profileAction(C, { action: 'ensure', name: 'KEYOWNER', avatar: 'bolt', color: 'cyan' }, '203.0.113.64', clock)).pid, pid);
});

// THE HARDENING PASS — D2 (THE SERVER REVIEW's dailies2/e36: "THE ROOM WINS' free hold is self-served — three host writes of meta/go, three FREE
// holds, the room maybe still in the lobby"): the other COUNTED profile must be REALLY seated (online + its own seat record) and a NEW start id
// is taken by THE SERVER'S START REGISTRY only 90 s after the room's last
test('THE HARDENING PASS — D2: a free hold needs another COUNTED profile really seated (online + its own seat) and a start the server registered — three starts in a row = one', async () => {
  const { roomGameProof, START_GAP_MS } = await import('../../api/_lib/daily-room.js');
  const me = 'u-d2me', alt = 'u-d2alt';
  await ensure(me, 'DTWOME'); await ensure(alt, 'DTWOALT');
  const [pme, palt] = [await val(`uids/${me}`), await val(`uids/${alt}`)];
  await ref(`ppriv/${palt}/at`).set(clock - 3 * 86_400_000);   // (a profile three days old: counted — THE THROWAWAY GATE passes)
  const t0 = clock;
  const room = async m => ref('rooms/DTWO').update({ meta: { hostId: me, status: 'lobby', createdAt: t0 - 60e3, activeAt: t0, go: { at: t0, m, g: 'overclock' } } });
  await ref('rooms/DTWO').set({ meta: { hostId: me, status: 'lobby', createdAt: t0 - 60e3, activeAt: t0 }, players: { [me]: { name: 'ME', pid: pme }, [alt]: { name: 'ALT', pid: palt } } });
  await room('s1');
  let P = await roomGameProof({ uid: me, pid: pme, code: 'DTWO', now: t0 });
  assert.equal(P.others, 0, 'the second account written into the room but not there (offline, no seat of its own): no party');
  await ref('/').update({ [`rooms/DTWO/presence/${alt}`]: { online: true, v: 2, c: { a: true } }, [`seats/${palt}`]: { code: 'DTWO', uid: alt, at: t0 } });
  await ref('rooms/DTWO/gsv').remove();
  P = await roomGameProof({ uid: me, pid: pme, code: 'DTWO', now: t0 });
  assert.ok(P.others === 1 && P.key === 's1' && !P.soon, 'online + its own seat: the party counts; the start registered');
  assert.equal(await val('rooms/DTWO/gsv/s1'), t0, 'the server\'s start registry');
  assert.equal((await roomGameProof({ uid: me, pid: pme, code: 'DTWO', now: t0 + 5e3 })).others, 1, 'the same start again: still that start');
  await room('s2');
  P = await roomGameProof({ uid: me, pid: pme, code: 'DTWO', now: t0 + 20e3 });
  assert.ok(P.soon && P.others === 0, 'the review\'s e36: a second self-written start 20 s later → soon (no free hold)');
  await room('s3');
  assert.ok((await roomGameProof({ uid: me, pid: pme, code: 'DTWO', now: t0 + 40e3 })).soon, '… a third the same');
  await room('s4');
  P = await roomGameProof({ uid: me, pid: pme, code: 'DTWO', now: t0 + START_GAP_MS + 1000 });
  assert.ok(!P.soon && P.others === 1, `a start ${START_GAP_MS / 1000} s after the last registered one: taken`);
  const { roomFree } = await import('../../api/_lib/freefall-tries.js');
  assert.equal(roomFree({}, { key: 's9', at: t0, others: 0, soon: 1 }), 'room_soon', 'the cartridges say room_soon');
  await ref('/').update({ 'rooms/DTWO': null, [`seats/${palt}`]: null });
});

// THE HOTFIX PASS (Dec 26) — THE QUIET WEEK: no error kept all week = nothing asked for the prune or the sweep. The day's first `today` does, once a window
test('THE HOTFIX PASS — THE QUIET WEEK: `today` alone cleans the logs + the old nodes, once a window; the player\'s answer is the same', async () => {
  const { dailyAction } = await import('../../api/daily.js'), { housekeeping, forgetHousekeeping, ASK_MS } = await import('../../api/_lib/housekeeping.js'), { forgetDue } = await import('../../api/_lib/due.js');
  const now = clock, D = 864e5, soon = async (f, what) => { for (let i = 0; i < 100; i++) { if (await f()) return; await new Promise(r => setTimeout(r, 100)); } assert.fail(what); };
  const before = { prune: await val('rl/zz_prune'), old: await val('rl/zz_oldnodes') };
  const seed = () => ref('/').update({ 'here/u-quietold': { at: now - 3 * D }, 'here/u-quietnew': { at: now }, 'errlog/equietold': { m: 'x', n: 1, first: 1, last: now - 60 * D }, 'errlog/equietnew': { m: 'y', n: 1, first: now, last: now } });
  await seed(); await ref('/').update({ 'rl/zz_prune': null, 'rl/zz_oldnodes': null }); forgetDue(); forgetHousekeeping();
  const a = await dailyAction('u-quiet-week', { action: 'today' }, now);
  assert.ok(a.day && Array.isArray(a.dailies), 'the answer');
  await soon(async () => (await val('here/u-quietold')) === null && (await val('errlog/equietold')) === null, 'both ran from `today`');
  assert.ok(await val('here/u-quietnew')); assert.ok(await val('errlog/equietnew'), 'WHAT goes is unchanged');
  // the same window, another cold function: neither runs again
  await seed(); forgetDue(); forgetHousekeeping(); assert.deepEqual(await housekeeping(now + 60e3), [null, null]);
  assert.ok(await val('here/u-quietold') && await val('errlog/equietold'), 'once a window'); assert.equal(housekeeping(now + 60e3 + ASK_MS - 1), null, 'a warm function does not even ask');
  forgetDue(); forgetHousekeeping(); await ref('/').update({ 'here/u-quietold': null, 'here/u-quietnew': null, 'errlog/equietold': null, 'errlog/equietnew': null, 'rl/zz_prune': before.prune || null, 'rl/zz_oldnodes': before.old || null });
});

// THE HARDENING PASS — C13 THE OLD NODES (THE SERVER REVIEW: old lb weeks, dly day rows, wx/, radio/visits, here/, pkch/, audit/, gplay/ never swept)
test('THE HARDENING PASS — C13: the old nodes swept once a day by keys + small leaves — the old go, the recent stay', async () => {
  const { sweepOldNodes, sweepOldNodesIfDue, LB_WEEKS, DLY_DAYS, AUDIT_KEEP } = await import('../../api/_lib/old-nodes.js');
  const { weekKey, dayKey } = await import('../../js/core/week.js');
  const { streakDay, dayNum, dayOf, dayStartAt } = await import('../../js/core/streak.js');
  const { forgetDue } = await import('../../api/_lib/due.js');
  // (AT A FIXED HOUR of the clock's day — the cloud's red, Dec 22 10:41 PM: this file's clock had come to 3 am New York by then, so "an hour later" was
  //  past the 4 am line: a NEW day, and the server was right to sweep again. Red every night for about an hour, whatever the code)
  const today = streakDay(clock), dayEnd = dayStartAt(dayOf(dayNum(today) + 1)), now = dayStartAt(today) + 12 * 3600e3, D = 864e5, oldWk = weekKey(now - (LB_WEEKS + 2) * 7 * D), newWk = weekKey(now), oldDay = dayOf(dayNum(streakDay(now)) - DLY_DAYS - 5), newDay = streakDay(now);
  await ref('/').update({
    [`lb/c13-test/${oldWk}/p1`]: 5, [`lb/c13-test/${newWk}/p1`]: 6, 'lb/c13-test/all/p1': 7,
    [`dly/c13game/${oldDay}/r/p1`]: 9, [`dly/c13game/${newDay}/r/p1`]: 9,
    [`gplay/${oldWk}/c13`]: 1, [`gplay/${newWk}/c13`]: 1,
    [`radio/visits/${dayKey(now - 20 * D)}/u1`]: true, [`radio/visits/${dayKey(now)}/u1`]: true,
    'here/u-c13old': { at: now - 2 * D }, 'here/u-c13new': { at: now - 60e3 },
    'wx/c13old': { at: now - 2 * D }, 'wx/c13new': { at: now },
    'pkch/u-c13/auth': { c: 'x', x: now - 2 * D }, 'pkch/u-c13/reg': { c: 'y', x: now + 60e3 },
    'hosting/u-c13old': { c: 'ABCD', at: now - 2 * D }, 'hosting/u-c13new': { c: 'ABCE', at: now },
    'uidout/u-c13old': { pid: 'p', at: now - 40 * D }, 'uidout/u-c13new': { pid: 'p', at: now - D },
  });
  await ref('audit').remove();
  const au = {}; for (let i = 0; i < AUDIT_KEEP + 3; i++) au[`-a${String(i).padStart(6, '0')}`] = { at: i, act: 'x' };
  await ref('audit').set(au);
  const n = await sweepOldNodes(now);
  assert.equal(await val(`lb/c13-test/${oldWk}`), null); assert.equal(await val(`lb/c13-test/${newWk}/p1`), 6); assert.equal(await val('lb/c13-test/all/p1'), 7);
  assert.equal(await val(`dly/c13game/${oldDay}`), null); assert.ok(await val(`dly/c13game/${newDay}`));
  assert.equal(await val(`gplay/${oldWk}`), null); assert.ok(await val(`gplay/${newWk}`));
  assert.equal(await val(`radio/visits/${dayKey(now - 20 * D)}`), null); assert.ok(await val(`radio/visits/${dayKey(now)}`));
  for (const [p, keep] of [['here/u-c13old', 0], ['here/u-c13new', 1], ['wx/c13old', 0], ['wx/c13new', 1], ['pkch/u-c13/auth', 0], ['pkch/u-c13/reg', 1], ['hosting/u-c13old', 0], ['hosting/u-c13new', 1], ['uidout/u-c13old', 0], ['uidout/u-c13new', 1]]) assert.equal(!!(await val(p)), !!keep, p);
  assert.equal(Object.keys((await val('audit')) || {}).length, AUDIT_KEEP, 'the audit\'s newest kept');
  assert.equal(await val('audit/-a000000'), null);
  assert.ok(n.lb >= 1 && n.dly >= 1 && n.audit === 3, JSON.stringify(n));
  forgetDue(); await ref('rl/zz_oldnodes').remove();
  assert.ok(await sweepOldNodesIfDue(now), 'the day\'s first call sweeps'); forgetDue();
  assert.equal(await sweepOldNodesIfDue(now + 3600e3), null, 'once a day'); forgetDue();
  assert.equal(await sweepOldNodesIfDue(dayEnd - 60e3), null, '… to its last minute (3:59 am New York)'); forgetDue();
  assert.ok(await sweepOldNodesIfDue(dayEnd + 60e3), '4:01 am: a new day sweeps'); forgetDue();
  await ref('rl/zz_oldnodes').set({ d: today, t: now });
  await ref('/').update({ 'lb/c13-test': null, 'dly/c13game': null, [`gplay/${newWk}`]: null, audit: null, 'here/u-c13new': null, 'wx/c13new': null, 'pkch/u-c13': null, 'hosting/u-c13new': null, 'uidout/u-c13new': null });
});

// THE HARDENING PASS — the machine itself (the emulators, serve.mjs, the cloud's test runs) is never an ADDRESS budget (the new-profile limit's own
// rule): a whole local harbor run hosts far more than 60 rooms an hour from loopback — its last groups were refused before this
test('THE HARDENING PASS — loopback is never an address budget (room opens + every call budget); a uid\'s own budget still holds there', async () => {
  const { callBudget, ADDR_X } = await import('../../api/_lib/budget.js');
  const { OPEN_LIMITS } = await import('../../api/_lib/room-join-pure.js');
  const b = callBudget('tstlb', { max: 2, windowMs: 60_000 }), t = Date.now();
  let ok = 0; for (let u = 0; u < ADDR_X * 3; u++) for (let i = 0; i < 2; i++) if (b(`u-lb${u}`, t, '127.0.0.1')) ok++;
  assert.equal(ok, ADDR_X * 3 * 2, 'every uid its own 2 — no address cap on loopback');
  assert.equal(b('u-lb0', t, '127.0.0.1'), false, 'the uid\'s own still holds');
  await ref('rl').remove(); await ref('hosting').remove();
  let opened = 0; for (let i = 0; i < OPEN_LIMITS.addr.max + 5; i++) if ((await profileAction(`u-lbo${Math.floor(i / 10)}`, { action: 'roomOpen', kind: 'solo' }, '::1', clock)).ok) opened++;
  assert.equal(opened, OPEN_LIMITS.addr.max + 5, 'room opens from loopback: past the address cap');
  await ref('rl').remove(); await ref('hosting').remove();
});

// SIDEWAYS — THE RED CLOUD (docs/games/passes/sideways-red-cloud.md): two phones of one match reporting at once in ONE server process — the
// claim-holder's own `results/{key}.set(…)` aborted the other's claim in flight (Error('set')) and that phone was answered 500 (its match E2E,
// "BOB 500 server error"). The cause, made to happen in one tick: a claim in flight + the same node written → the claim reads the node instead
test('THE RED CLOUD — a results claim aborted by another processor\'s write of the node answers from the node (done / busy), never throws', async () => {
  const { claimTx } = await import('../../api/report.js');
  // (each race on a node of its OWN: a node this process already read (the first race's) is cached — a claim then runs on that copy and is
  //  never stale; the scene needs a claim that goes out on nothing)
  const paths = [];
  const fresh = () => { const p = `results/rc-claim-${paths.length}-${Date.now().toString(36)}`; paths.push(p); return p; };
  const claim = cur => (cur && cur.st === 'done' ? undefined : cur && cur.st === 'busy' ? undefined : { st: 'busy', at: 3, by: 'u-b' });
  // the scene: the other phone's claim is ON the node (this process holds no copy of it), this phone's claim goes out on what it knows (nothing)
  // — stale, the server refuses it — and in that same moment the other phone's seal is written here: the SDK aborts the claim with Error('set')
  const race = async tx => {
    const path = fresh();
    await ref(path).set({ st: 'busy', at: 1, by: 'u-a' });
    const p = tx(path);
    const seal = ref(path).set({ st: 'done', at: 2, by: 'u-a', o: {} });
    const out = await p.then(r => ({ r }), e => ({ e }));
    await seal;
    return out;
  };
  const raw = await race(path => ref(path).transaction(claim));   // (the cause itself, on the SDK alone)
  assert.equal(raw.e && raw.e.message, 'set', 'a plain transaction is aborted with Error("set") — the 500 the match E2E saw');
  const got = await race(path => claimTx(path, claim));
  assert.ok(!got.e, `claimTx never throws it (${got.e && got.e.message})`);
  assert.equal(got.r.committed, false, 'the claim did not commit');
  assert.equal(got.r.snapshot.val().st, 'done', 'and it reads the node as the other processor left it — the phone is answered done');
  const q = await claimTx(fresh(), claim);   // (a claim nobody races commits as before)
  assert.equal(q.committed, true);
  assert.equal(q.snapshot.val().st, 'busy');
  for (const p of paths) await ref(p).remove();
});

// OC10 — THE SERVER GRADES OVERCLOCK SOLO (the owner, Dec 18 — docs/overclock.md "OC10"): a solo run is counted ONLY from THE SERVER's own grade of
// its proof tree (rooms/{CODE}/ocs/{match}/{uid} — api/_lib/overclock.js): a COUNTED PLAY (`sv`) → a solo-only player is LISTED from the 3rd; the
// outcome carries the server's score; a forged total / ok is never read; a missing leaf waits (425) then pays nothing; a seed of the phone's own
// is refused; the room moved on (PLAY AGAIN) = the proof tree alone; the result record marks `sv` (the BACK-FILL's retro-count guard)
test('OC10 — OVERCLOCK SOLO, SERVER-GRADED: a counted play (sv) → listed from the 3rd; the server\'s score; forgeries ignored or refused; a missing leaf; the room moved on', async t => {
  process.env.BOARD_MIN_MATCHES = '3';   // (the real listing floor for this case — restored below)
  t.after(() => { process.env.BOARD_MIN_MATCHES = '1'; clearBoardCache(); });
  const me = await ensure('u-ocs1', 'OCSOLO'), pid = me.pid;
  const cp = async () => (await val(`pstats/${pid}/cp`)) || 0;
  const listed = async () => { clearBoardCache(); const q = await boardQuery({ b: 'overclock-quick', p: 'all' }, clock); return q.rows.some(r => r.id === me.profile.bid); };
  tick(10 * 60_000);
  // run 1 — honest, QUICK: counted, `sv`, the server's score on the outcome + the board's value; the result record marked
  const A = await seedRoom('overclock', ['u-ocs1'], { mode: 'quick' });
  const ra = await report('u-ocs1', A);
  assert.equal(ra.status, 'counted'); assert.ok(!ra.outcome.skip);
  const graded = Object.values(A.run.phone).reduce((s, r) => s + r.pts, 0);
  assert.equal(ra.outcome.sc, graded, `the outcome = THE SERVER's grade (${ra.outcome.sc}) = the phone's own on honest play`);
  assert.equal(await cp(), 1, 'a VERIFIED solo OVERCLOCK run IS a counted play');
  assert.equal((await val(`results/${A.code}_${A.matchId}`)).sv, 1, 'the record marks it verified (core/board-fill.js — never a retro-count)');
  // run 2 — the host's game.results FORGED (9,999 a challenge) + the phone's own ok forged up: the server's grade only
  tick(10 * 60_000);
  const B = await seedRoom('overclock', ['u-ocs1'], { mode: 'quick', p: 0.4,
    game: g => ({ ...g, results: Object.fromEntries(Object.keys(g.results).map(ci => [ci, { 'u-ocs1': { pts: 9999, ok: 99, parts: 1 } }])) }),
    node: n => { for (const L of Object.values(n.c)) L.o = 24; return n; } });
  const rb = await report('u-ocs1', B);
  const honestB = Object.values(B.run.phone).reduce((s, r) => s + r.pts, 0);
  assert.equal(rb.status, 'counted'); assert.equal(rb.outcome.sc, honestB, `a forged total + a forged ok: the server's ${honestB}, never 9,999`);
  assert.equal(await cp(), 2); assert.equal(await listed(), false, '2 counted plays: not listed yet');
  // a MISSING LEAF: while it may still be in the air — 425 (the queue asks again); past LEAF_GRACE_MS — nothing paid
  tick(10 * 60_000);
  const M = await seedRoom('overclock', ['u-ocs1'], { mode: 'quick', drop: 2 });
  await rejects(report('u-ocs1', M), 425, 'not_final');
  const late = await report('u-ocs1', M, clock + 3 * 60_000);
  assert.equal(late.outcome && late.outcome.skip, 'empty', `a missing challenge = no count (${JSON.stringify(late).slice(0, 100)})`);
  assert.equal(await cp(), 2, '… never counted');
  // A SEED OF THE PHONE'S OWN (a re-roll) — the game it played is not the GO's: refused, nothing paid
  tick(10 * 60_000);
  const S = await seedRoom('overclock', ['u-ocs1'], { mode: 'quick', game: g => ({ ...g, seed: 'oPICKEDBYME' }) });
  { const r = await report('u-ocs1', S); assert.equal(r.outcome && r.outcome.skip, 'empty', 'a re-rolled seed: refused'); }
  assert.equal(await cp(), 2);
  // run 3 — STANDARD, reported after PLAY AGAIN moved the room on (the game gone): the proof tree alone — counted; listed now (a solo-only player)
  tick(10 * 60_000);
  const C = await seedRoom('overclock', ['u-ocs1'], { mode: 'standard', noGame: true });
  const rc = await report('u-ocs1', C, clock, { matchId: C.matchId });
  assert.equal(rc.status, 'counted', `the room moved on: counted from the proof tree (${JSON.stringify(rc).slice(0, 120)})`);
  assert.ok(rc.outcome.sc > 0);
  assert.equal(await cp(), 3, 'the 3rd counted play');
  assert.equal(await val(`profiles/${pid}/m`), 3);
  assert.equal(await listed(), true, 'a SOLO-ONLY OVERCLOCK player is on THE BOARD (BEST QUICK RUN) from the 3rd counted play');
  assert.equal(await val(`lb/overclock-quick/all/${pid}`) != null, true, 'their QUICK runs\' best on the board');
});

// OC10 — THE FRESH-EYES REVIEW (docs/games/passes/oc10.md): H1 — a host's own `game.sv = 1` + a GHOST participant (no seat, no board) turned a
// self-graded OVERCLOCK run into "a verified solo run" (a counted play, results.sv); L6 — a seated stranger's GO written into an honest solo
// run's tree made it "a match" and DROP_GUARD refused it
test('OC10 — THE FRESH-EYES REVIEW: a host\'s sv + a ghost participant is never a counted play (H1); a stranger\'s GO in a solo tree changes nothing (L6)', async () => {
  const g1 = await ensure('u-gh1', 'GHOSTHOST');
  tick(10 * 60_000);
  const R = await seedRoom('overclock', ['u-gh1', 'u-ghost'], { mode: 'quick', noProof: ['u-ghost'] });
  await ref(`rooms/${R.code}/game/sv`).set(1);
  await ref(`rooms/${R.code}/players/u-ghost`).set(null);
  const r = await report('u-gh1', R);
  assert.equal(r.status, 'counted');
  assert.ok(!(await val(`pstats/${g1.pid}/cp`)), `a host's own sv + a ghost: never a counted play (cp ${await val(`pstats/${g1.pid}/cp`)})`);
  assert.ok(!(await val(`results/${R.code}_${R.matchId}`)).sv, '… never a verified record');
  // L6 — an honest solo run + a seated stranger's GO in its tree: still the solo run, counted (sv)
  const g2 = await ensure('u-gr1', 'GRIEFED');
  await ensure('u-gr2', 'STRANGER');
  tick(10 * 60_000);
  const S = await seedRoom('overclock', ['u-gr1'], { mode: 'quick' });
  await ref(`rooms/${S.code}/players/u-gr2`).set({ name: 'STRANGER', color: 'cyan', avatar: 'bolt', joinedAt: 5 });
  await ref(`rooms/${S.code}/ocs/${S.matchId}/u-gr2`).set({ h: { m: 'quick', pl: '' }, go: S.run.node.go + 100 });
  const rs = await report('u-gr1', S);
  assert.equal(rs.status, 'counted'); assert.ok(rs.outcome && !rs.outcome.skip && rs.outcome.sc > 0, `the honest run counted (${JSON.stringify(rs).slice(0, 100)})`);
  assert.equal(await val(`pstats/${g2.pid}/cp`), 1);
});

// OC SOLO — BUG HUNT (Dec 22; docs/overclock.md "OC SOLO — BUG HUNT")
test('OC SOLO — PLAY AGAIN at once (the room has moved on): a leaf still in the air is "ask again", never a refusal for good — and counts once it lands', async () => {
  const g = await ensure('u-air1', 'AIRBORNE');
  tick(10 * 60_000);
  const R = await seedRoom('overclock', ['u-air1'], { mode: 'quick', noGame: true, node: n => { delete n.c[5]; return n; } });
  await rejects(report('u-air1', R), 425, 'not_final');
  assert.equal(await val(`results/${R.code}_${R.matchId}`), null, 'nothing sealed while it is awaited');
  await ref(`rooms/${R.code}/ocs/${R.matchId}/u-air1/c/5`).set(R.run.node.c[5]);
  const r = await report('u-air1', R, clock + 5000);
  assert.equal(r.status, 'counted'); assert.ok(r.outcome.sc > 0 && !r.outcome.skip, JSON.stringify(r.outcome).slice(0, 160));
  assert.equal(await val(`pstats/${g.pid}/cp`), 1);
});
test('OC SOLO — a refused run\'s answer says WHY (the end screen\'s one line): a lost leaf, another build\'s item, anything else; a counted one says nothing', async () => {
  for (const [uid, opts, nc, later] of [
    ['u-nc1', { drop: 3 }, 'lost', 130_000],
    ['u-nc2', { node: n => { for (const L of Object.values(n.c)) if (L.d) { L.d = JSON.stringify(JSON.parse(L.d).map(x => (typeof x === 'string' ? 'gone-id' : x))); } return n; } }, 'old', 0],
    ['u-nc3', { node: n => ({ ...n, c: { ...n.c, 9: n.c[5] } }) }, 'check', 0],
    ['u-nc4', {}, undefined, 0]]) {
    await ensure(uid, uid.slice(2).toUpperCase());
    tick(10 * 60_000);
    let R; do R = await seedRoom('overclock', [uid], { mode: 'quick', ...opts }); while (nc === 'old' && !Object.values(R.run.node.c).some(L => L.d && JSON.parse(L.d).some(x => typeof x === 'string')));   // (a deal of word-list numbers alone names no id: 1 start in 140)
    const r = await report(uid, R, clock + later);
    assert.equal(r.outcome.nc, nc, `${uid}: ${JSON.stringify(r.outcome).slice(0, 160)}`);
    assert.equal(r.outcome.skip, nc ? 'empty' : undefined, uid);
  }
});

test('OC SOLO — PLAY AGAIN twice in one room, across the 4 am line, each run reported by two tabs at once and again later: each counts ONCE, on the day it was played; XP, the streak, the counted plays, the board and the bests agree', async () => {
  const { streakDay, dayNum } = await import('../../js/core/streak.js');
  const g = await ensure('u-again', 'AGAIN');
  tick(10 * 60_000);
  while (streakDay(clock + 60_000) === streakDay(clock)) tick(60_000);   // (one minute before 4 am Eastern)
  const code = nextCode(), runs = [], before = streakDay(clock);
  const sum = run => Object.values(run.phone).reduce((n, x) => n + x.pts, 0);
  const put = async (go, p, beat = -1) => {   // (the next run in the SAME room: the room's game is now this one — the last one's record + tree stay)
    const matchId = `agn${runs.length}x`;
    // (the clock can run out on a perfect player too: 1 start in 14 ended under the run before it — the first start that beats `beat`)
    let run; do run = playSoloRun({ code, uid: 'u-again', matchId, mode: 'quick', go, p, speed: 0.2, seedTag: matchId }); while (sum(run) <= beat && ++go);
    const end = Math.max(...Object.values(run.node.c).map(L => L.at)) + 4000;
    await ref(`rooms/${code}`).update({ meta: { hostId: 'u-again', status: 'playing', createdAt: go - 60_000, activeAt: end, locked: true }, 'players/u-again': { name: 'AGAIN', color: 'cyan', avatar: 'bolt', joinedAt: 0 },
      game: { ...run.game, phaseStartAt: end }, [`night/${matchId}`]: { g: 'overclock', at: end, p: { 'u-again': 0 }, n: { 'u-again': 'AGAIN' } }, [`ocs/${matchId}`]: { t0: go - 40, 'u-again': run.node } });
    const R = { code, matchId, run, end }; runs.push(R); return R;
  };
  const first = await put(clock - 8 * 60_000, 0.6);
  assert.equal(streakDay(first.end), before, 'the first run ended before 4 am');
  // … its report is late: the next run is already on (the room moved on), and it is past 4 am
  const second = await put(clock + 120_000, 1, sum(first.run));
  assert.notEqual(streakDay(second.end), before, 'the second one after it');
  clock = second.end + 2000;
  const twice = await Promise.allSettled([report('u-again', first), report('u-again', first)]);   // (two tabs of one run)
  for (const t of twice) assert.ok(t.status === 'fulfilled' || t.reason.status === 425, String(t.reason));
  const r1 = await report('u-again', first);
  await rejects(report('u-again', second), 425, 'too_soon');   // (two reports within the 45 s gap: told to ask again — the queue does)
  tick(50_000);
  const r2 = await report('u-again', second);
  const third = await put(clock + 5000, 0.3); clock = Math.max(clock + 50_000, third.end + 1000);
  const r3 = await report('u-again', third), again = await report('u-again', second);
  assert.deepEqual([r1, r2, r3].map(r => r.outcome.sc), runs.map(R => Object.values(R.run.phone).reduce((n, x) => n + x.pts, 0)), 'each: the phone\'s own score');
  assert.deepEqual([again.outcome.sc, again.outcome.xp.gain], [r2.outcome.sc, r2.outcome.xp.gain], 'asked again: the same answer');
  assert.deepEqual([r1, r2, r3].map(r => r.outcome.xp.gain > 0), [true, true, true]);
  const st = await val(`pstats/${g.pid}`), top = Math.max(...[r1, r2, r3].map(r => r.outcome.sc));
  assert.equal(st.cp, 3, 'three counted plays'); assert.equal(st.g.overclock.p, 3); assert.equal(st.xp, [r1, r2, r3].reduce((n, r) => n + r.outcome.xp.gain, 0), 'the XP = the three answers\' sum');
  assert.equal((r3.outcome.bests || {})['overclock-quick'], top, 'YOUR BEST = the best of the three');
  assert.ok((r2.outcome.pbs || []).some(b => b.b === 'overclock-quick' && b.v === r2.outcome.sc), 'NEW PERSONAL BEST with the second run\'s own score');
  const row = JSON.stringify(await val('lb/overclock-quick')); assert.ok(row.includes(String(top)), 'BEST QUICK RUN on THE BOARD = the same number');
  assert.equal(st.day.k, streakDay(second.end)); assert.equal(dayNum(streakDay(second.end)) - dayNum(before), 1);
  assert.equal(st.st && st.st.n != null ? st.st.n : r3.outcome.streak.n, 2, 'the streak: two days');
});

test('OC SOLO — FAKED PLAY: a run with NOTHING PLAYED pays nothing, whatever else its record names (a ghost beside him: no judge, "one real player" → a solo row)', async () => {
  for (const [uid, boards] of [['u-nil1', false], ['u-nil2', true]]) {
    const g = await ensure(uid, uid.slice(2).toUpperCase());
    tick(10 * 60_000);
    const R = await seedRoom('overclock', [uid], { mode: 'quick' });
    const zero = Object.fromEntries(R.game.order.map((t, ci) => [ci, { [uid]: { pts: 0, ok: 0, parts: 3 }, 'u-ghost9': { pts: 0, ok: 0, parts: 3 } }]));
    await ref(`rooms/${R.code}`).update({ 'game/participants': { [uid]: true, 'u-ghost9': true }, 'game/results': zero, [`night/${R.matchId}/p`]: { [uid]: 2, 'u-ghost9': 2 }, [`night/${R.matchId}/n`]: { [uid]: 'X', 'u-ghost9': 'Y' }, [`ocs/${R.matchId}/${uid}/c`]: null,
      ...(boards ? { [`oc/${R.matchId}/0/${uid}`]: { p: 0, ok: 0, n: 3, done: false, at: clock - 60_000 } } : {}) });
    const r = await report(uid, R).catch(e => ({ outcome: { skip: e.code } }));
    assert.ok(r.outcome.skip && !(r.outcome.xp && r.outcome.xp.gain), `${boards ? 'an empty board of his own' : 'a GO alone'}: ${JSON.stringify(r.outcome).slice(0, 160)}`);
    const st = await val(`pstats/${g.pid}`); assert.ok(!st || (!st.xp && !(st.st && st.st.n)), 'no XP, no streak day');
  }
});
test('OC SOLO — FAKED PLAY: a run kept for another day (its record written a day later) is credited to the day it was PLAYED', async () => {
  const { streakDay } = await import('../../js/core/streak.js');
  const g = await ensure('u-bank1', 'BANKER');
  tick(10 * 60_000);
  const R = await seedRoom('overclock', ['u-bank1'], { mode: 'quick' }), last = Math.max(...Object.values(R.run.node.c).map(L => L.at)), day = streakDay(last);
  tick(26 * 3_600_000);
  await ref(`rooms/${R.code}/night/${R.matchId}/at`).set(clock);
  const r = await report('u-bank1', R);
  assert.equal(r.status, 'counted'); assert.ok(r.outcome.sc > 0);
  assert.equal((await val(`pstats/${g.pid}`)).day.k, day, 'the day of its last answer, never the record\'s');
});

// PAY THE WINNER WHO LEAVES (Ben, Dec 22 — docs/games/plan.md "BEN'S ANSWERS"; docs/profiles.md "THE LEAVER IS PAID"): in a PRISM DROP / OVERCLOCK room match a
// named player whose SEAT is gone keeps his row when the server knows his account AND he has his own node of THIS match in THIS room.
const HOST_GRADED_TWO = ['prism', 'overclock'];
const leave = (room, uid, kicked = false) => ref(`rooms/${room.code}`).update({ [`players/${uid}`]: null, ...(kicked ? { [`kicked/${uid}`]: true } : {}) });
const outcomesOf = async room => ((await val(`results/${room.code}_${room.matchId}`)) || {}).o || {};
const pidFor = uid => val(`uids/${uid}`);
let lvN = 0;
const crew = async (n, skip = []) => { const us = Array.from({ length: n }, () => `u-lv${++lvN}`); for (const u of us) if (!skip.includes(us.indexOf(u))) await ensure(u, u.slice(2).toUpperCase()); return us; };

test('PAY THE WINNER WHO LEAVES — left or kicked after the match, his own report first, last or at the same moment: he gets his win, once; everyone still seated gets what they got before', async () => {
  const { matchXp } = await import('../../js/core/ranks.js');
  const xpOf = rank => matchXp({ rank, win: rank === 1, n: 3, pbs: 0, firstToday: true, gamesToday: 1 }).total;
  for (const gid of HOST_GRADED_TWO) for (const kicked of [false, true]) for (const order of ['other', 'self', 'both']) {
    const what = `${gid}, ${kicked ? 'kicked' : 'left'}, first report: ${order}`;
    tick(60_000);
    const U = await crew(3), R = await seedRoom(gid, U);
    await leave(R, U[0], kicked);
    if (order === 'both') {
      const all = await Promise.allSettled([report(U[1], R), report(U[0], R), report(U[2], R)]);
      for (const a of all) assert.ok(a.status === 'fulfilled' || a.reason.status === 425, `${what}: counted, or told to ask again (${a.reason && a.reason.code})`);
    } else await report(order === 'self' ? U[0] : U[1], R);
    tick(1000);
    const mine = await report(U[0], R), second = await report(U[1], R), third = await report(U[2], R);   // (every phone asks again: its own outcome)
    assert.ok(mine.outcome && mine.outcome.win === true && mine.outcome.rank === 1 && !mine.outcome.skip, `${what}: the winner's win (${JSON.stringify(mine)})`);
    assert.equal(mine.outcome.n, 3, what);
    assert.deepEqual([mine, second, third].map(r => r.outcome.xp.gain), [xpOf(1), xpOf(2), xpOf(3)], `${what}: the XP of the final result, as if he had stayed`);
    assert.deepEqual([second.outcome.rank, second.outcome.win, second.outcome.n, third.outcome.rank, third.outcome.win], [2, false, 3, 3, false], what);
    for (const [i, u] of U.entries()) { const st = await stats(u); assert.equal(st.g[gid].p, 1, `${what}: player ${i + 1} once`); assert.equal(st.g[gid].w || 0, i ? 0 : 1, `${what}: player ${i + 1}'s wins`); assert.equal(st.cp, 1, what); }
    assert.equal(Object.keys(await outcomesOf(R)).length, 3, what);
  }
});

test('PAY THE WINNER WHO LEAVES — the leaver is paid exactly what the final result says: 2nd stays 2nd; a match of two; everyone gone', async () => {
  for (const gid of HOST_GRADED_TWO) {
    tick(60_000);
    const A = await crew(3), R = await seedRoom(gid, A);
    await leave(R, A[1]);
    assert.equal((await report(A[0], R)).outcome.win, true, `${gid}: the seated winner keeps his win`);
    const o = (await outcomesOf(R))[await pidFor(A[1])];
    assert.deepEqual([o.rank, o.win, o.n], [2, false, 3], `${gid}: 2nd is paid as 2nd`);
    tick(60_000);
    const B = await crew(2), T = await seedRoom(gid, B);
    await leave(T, B[0]);
    assert.deepEqual([(await report(B[1], T)).outcome.n, (await outcomesOf(T))[await pidFor(B[0])].win], [2, true], `${gid}: two players, a real 2-player win`);
    tick(60_000);
    const C = await crew(2), E = await seedRoom(gid, C);
    await leave(E, C[0]); await leave(E, C[1]);
    assert.equal((await report(C[1], E)).outcome.win, false);
    assert.equal((await report(C[0], E)).outcome.win, true, `${gid}: nobody is seated any more — both paid`);
  }
});

test('PAY THE WINNER WHO LEAVES — still unpaid: no node of his own · an account that does not exist · a lone player\'s win; the others\' count stays the real one', async () => {
  const { SOLO_XP } = await import('../../js/core/ranks.js');
  for (const gid of HOST_GRADED_TWO) {
    // a name the host put first, seated once, that never wrote a node of this match
    tick(60_000);
    const A = await crew(3), R = await seedRoom(gid, A, gid === 'prism' ? { noProof: [A[0]] } : { quit: { [A[0]]: 0 } });
    await leave(R, A[0]);
    await rejects(report(A[0], R), 403, 'not_in_match');
    const r = await report(A[1], R);
    assert.equal(r.outcome.n, 2, `${gid}: the count = the two who played`);
    assert.equal((await outcomesOf(R))[await pidFor(A[0])], undefined, `${gid}: no node, nothing`);
    assert.equal(await stats(A[0]), null);
    // a uid with a node and no account
    tick(60_000);
    const B = await crew(3, [0]), Q = await seedRoom(gid, B);
    await leave(Q, B[0]);
    await rejects(report(B[0], Q), 403, 'not_in_match');
    const q = await report(B[1], Q);
    assert.deepEqual([q.outcome.n, q.outcome.win, Object.keys(await outcomesOf(Q)).length], [2, false, 2], `${gid}: no account, no row, no player`);
    assert.equal(await pidFor(B[0]), null, 'and none is made for it');
    // a lone player: the other name never played → no win, whoever reports
    tick(60_000);
    const C = await crew(2), L = await seedRoom(gid, C, gid === 'prism' ? { noProof: [C[1]] } : { quit: { [C[1]]: 0 } });
    await leave(L, C[0]);
    const l = await report(C[0], L).catch(e => ({ refused: e.status }));
    assert.ok(l.refused === 403 || (!l.outcome.win && l.outcome.n === 1 && l.outcome.xp.gain === SOLO_XP), `${gid}: a lone leaver never wins (${JSON.stringify(l)})`);
    assert.ok(!((await stats(C[0])) || { g: {} }).g[gid]?.w, 'no win on his record');
  }
});

test('PAY THE WINNER WHO LEAVES — two seats of one profile: one seat gone never adds a row or betters the one still seated; both gone = once, the worse', async () => {
  for (const gid of HOST_GRADED_TWO) {
    const pair = async order => {   // order: which of the three names is the profile's [first device, second device]
      tick(60_000);
      const U = await crew(3, [order[1]]);
      await ref(`uids/${U[order[1]]}`).set(await pidFor(U[order[0]]));
      return { U, R: await seedRoom(gid, U), pid: await pidFor(U[order[0]]) };
    };
    const a = await pair([0, 2]);          // 1st + 3rd are one person; the winning device leaves
    await leave(a.R, a.U[0]);
    assert.equal((await report(a.U[1], a.R)).outcome.n, 2, `${gid}: two people`);
    assert.deepEqual([(await outcomesOf(a.R))[a.pid].rank, (await stats(a.U[2])).g[gid].w || 0, (await stats(a.U[2])).g[gid].p], [3, 0, 1], `${gid}: the seat still there counts, never the win that left`);
    const b = await pair([0, 2]);          // … the losing device leaves: the seated one as before
    await leave(b.R, b.U[2]);
    await report(b.U[1], b.R);
    assert.deepEqual([(await outcomesOf(b.R))[b.pid].rank, (await stats(b.U[0])).g[gid].p], [1, 1], `${gid}: the seated row unchanged`);
    const c = await pair([0, 2]);          // … both gone: once, the worse
    await leave(c.R, c.U[0]); await leave(c.R, c.U[2]);
    await report(c.U[1], c.R);
    assert.deepEqual([(await outcomesOf(c.R))[c.pid].rank, (await stats(c.U[0])).g[gid].p], [3, 1], `${gid}: both gone — once, the worse`);
    const d = await pair([0, 1]);          // … a whole "match" of one person: no win
    await ref(`rooms/${d.R.code}/players/${d.U[2]}`).set(null); await ref(`uids/${d.U[2]}`).set(null);
    await leave(d.R, d.U[0]);
    await report(d.U[1], d.R);
    assert.equal((await stats(d.U[1])).g[gid].w || 0, 0, `${gid}: one person on two devices never wins`);
  }
});

test('PAY THE WINNER WHO LEAVES — a player who QUIT mid-match: his own place, never a win he did not have; it never costs him the match he went on to, nor holds up the table he left', async () => {
  for (const gid of HOST_GRADED_TWO) {
    const Q = gid === 'overclock' ? 0 : 2, S = 1;   // OVERCLOCK: the leader quits after the first challenge (no board from there on) · PRISM DROP: the quitter, put out 3rd by the host
    const quitRoom = async U => {
      const R = await seedRoom(gid, U, gid === 'overclock' ? { quit: { [U[Q]]: 1 } } : {});
      await ref(`rooms/${R.code}/game/go`).set(clock - 600_000);
      if (gid === 'prism') await ref(`rooms/${R.code}/prism/${R.matchId}/${U[Q]}/at`).set(clock - 550_000);   // (OVERCLOCK's fixture boards are long past)
      await leave(R, U[Q]);
      return R;
    };
    tick(700_000);
    const A = await crew(3), R = await quitRoom(A);
    await report(A[S], R);
    const o = (await outcomesOf(R))[await pidFor(A[Q])];
    assert.deepEqual([o.rank, o.win], [3, false], `${gid}: his place, no win`);
    // he quit table A, won at table B; B is reported seconds BEFORE A's end …
    tick(700_000);
    const X = await crew(3), Y = await crew(1), quitter = X[Q];
    const B1 = await seedRoom(gid, [quitter, Y[0]]);
    await ref(`rooms/${B1.code}/game/go`).set(clock - 300_000);
    assert.equal((await report(quitter, B1)).outcome.win, true);
    tick(5000);
    const A1 = await quitRoom(X);
    const first = await report(X[S], A1);
    assert.equal(first.status, 'counted', `${gid}: the table he left is answered at once (no 'too soon' because of him)`);
    assert.equal((await outcomesOf(A1))[await pidFor(quitter)].skip, 'overlap', `${gid}: one account, one room — the match he stayed for counts`);
    assert.equal((await stats(quitter)).g[gid].p, 1);
    // … or AFTER it: his place at A first, then the win at B all the same, at once
    tick(700_000);
    const X2 = await crew(3), q2 = X2[Q];
    const A2 = await quitRoom(X2);
    await report(X2[S], A2);
    tick(5000);
    const B2 = await seedRoom(gid, [q2, Y[0]]);
    await ref(`rooms/${B2.code}/game/go`).set(clock - 300_000);
    const b2 = await report(Y[0], B2);
    assert.equal(b2.status, 'counted', `${gid}: table B is answered at once`);
    const w = (await outcomesOf(B2))[await pidFor(q2)];
    assert.ok(w && w.win && !w.skip, `${gid}: the win he went on to is his (${JSON.stringify(w)})`);
    // … and one person at two tables at once (two devices; the losing one walks out at the end) is still paid for one
    if (gid !== 'prism') continue;
    tick(700_000);
    const X3 = await crew(3), A3 = await seedRoom(gid, X3);   // (his board at A written to the very end)
    await ref(`rooms/${A3.code}/game/go`).set(clock - 600_000);
    await leave(A3, X3[2]);
    await report(X3[0], A3);
    tick(60_000);
    const B3 = await seedRoom(gid, [X3[2], Y[0]]);
    await ref(`rooms/${B3.code}/game/go`).set(clock - 300_000);
    await report(Y[0], B3);
    assert.equal((await outcomesOf(B3))[await pidFor(X3[2])].skip, 'overlap');
  }
});

test('PAY THE WINNER WHO LEAVES — THE COLD READ: a leader who quits and still wins keeps the match he went on to, nobody waits; seats deleted are no way round the 45 s gap; BATTLE never crowns one who quit', async () => {
  // (1 + 2) SCORE RUSH: he leaves in the lead after 5 of 10 minutes, wins at table B; whichever is counted first, both tables are answered at once
  for (const first of ['A', 'B']) {
    tick(700_000);
    const X = await crew(3), Y = await crew(1), end = clock;
    const A = await seedRoom('prism', X, { mode: 'rush' });
    await ref(`rooms/${A.code}`).update({ 'game/go': end - 600_000, [`prism/${A.matchId}/${X[0]}/at`]: end - 300_000, [`pst/${A.matchId}/${X[0]}`]: end - 500_000 });
    await leave(A, X[0]);
    const B = await seedRoom('prism', [X[0], Y[0]]);
    await ref(`rooms/${B.code}/game/go`).set(end - 240_000);
    const ask = { A: () => report(X[1], A), B: () => report(Y[0], B) };
    assert.equal((await ask[first]()).status, 'counted'); tick(5000);
    assert.equal((await ask[first === 'A' ? 'B' : 'A']()).status, 'counted', `${first} first: the other table is answered at once`);
    const pid = await pidFor(X[0]), b = (await outcomesOf(B))[pid], a = (await outcomesOf(A))[pid];
    assert.ok(b.win && !b.skip, `${first} first: the win he sat through (${JSON.stringify(b)})`);
    assert.equal(a.skip || 'paid', first === 'A' ? 'paid' : 'overlap', `${first} first: the one he left`);
  }
  // (3) short matches one after the other, both seats deleted before every report
  tick(700_000);
  const Z = await crew(2);
  let paid = 0;
  for (let i = 0; i < 6; i++) {
    tick(1000);
    const R = await seedRoom('prism', Z);
    await leave(R, Z[0]); await leave(R, Z[1]);
    await report(Z[1], R).catch(e => assert.equal(e.code, 'too_soon'));
    const o = (await outcomesOf(R))[await pidFor(Z[1])];
    if (o && !o.skip) paid++;
  }
  assert.equal(paid, 1, 'one paid inside the gap, as with the seats kept');
  // (3b) … nor boards of six matches written at once in one room, everyone gone, all finished a minute later
  tick(700_000);
  const V = await crew(2), t0 = clock, rooms = [];
  for (let i = 0; i < 6; i++) rooms.push(finalGame('prism', V, {}));
  const code = nextCode();
  await ref(`rooms/${code}`).set({ meta: { hostId: V[1], status: 'playing', createdAt: t0, activeAt: t0 }, prism: Object.fromEntries(rooms.map(g => [g.matchId, Object.fromEntries(V.map(u => [u, { st: 'out', at: t0, sc: 10, ln: 2 }]))])) });
  tick(60_000);
  for (const g of rooms) {
    await ref(`rooms/${code}`).update({ game: { ...g, go: t0, phaseStartAt: clock, out: { [V[1]]: { at: t0, place: 2, by: V[0] } }, settings: { mode: 'rush' } }, [`night/${g.matchId}`]: { g: 'prism', at: clock, p: { [V[0]]: 3, [V[1]]: 2 } } });
    await report(V[1], { code, matchId: g.matchId }).catch(e => e);
    tick(100);
  }
  assert.ok((((await stats(V[1])) || {}).g?.prism?.p || 0) <= 1 && (((await stats(V[0])) || {}).g?.prism?.p || 0) <= 1, 'boards written ahead: one match paid');
  // (4) BATTLE: he wrote one board and left; minutes later the host names him the last one standing
  tick(700_000);
  const Q = await crew(3), W = await seedRoom('prism', Q);
  await ref(`rooms/${W.code}/prism/${W.matchId}/${Q[0]}`).set({ st: 'play', at: clock - 290_000, sc: 10, ln: 0 });
  await leave(W, Q[0]);
  const w = await report(Q[1], W);
  assert.deepEqual([w.outcome.rank, w.outcome.n], [2, 3], 'the others as before');
  assert.equal((await outcomesOf(W))[await pidFor(Q[0])], undefined, 'no win for one who quit');
});

test('PAY THE WINNER WHO LEAVES — THE DAILY CEILING holds for a leaver: past it 0 XP, no board, no win', async () => {
  const { DAILY_CEILING } = await import('../../js/core/progress.js');
  tick(700_000);
  const U = await crew(2), R = await seedRoom('prism', U);
  await ref(`pstats/${await pidFor(U[0])}`).set({ xp: 100, day: { k: (await import('../../js/core/streak.js')).streakDay(clock), g: { prism: 1 }, n: DAILY_CEILING } });
  await leave(R, U[0]);
  await report(U[1], R);
  const o = (await outcomesOf(R))[await pidFor(U[0])];
  assert.ok(o.cap && o.xp.gain === 0, JSON.stringify(o));
});
