// Room lifecycle: create / join / resume / leave / kick, live mirroring and presence.
import {
  dbRef, get, set, update, remove, onValue, onDisconnect, serverTimestamp, serverNow,
  want, release, expectRefusal, setRoomGone, setProofLive, setRoomGame, setRoomCheck, setProofRefused } from './firebase.js';
import { state, setState } from './store.js';
import { saveSession, loadSession, loadProfile, setUrlRoom, loadMe, testMode, loadQueue } from './identity.js';
import { generateCode, normalizeCode, pickColor, sanitizeName, sanitizeAvatar, nextHost, roomIdle, normalizePresence, isOnline, isSoloMeta, soloCode, phoneSideNodes, mayClearSide, mirrorTree, seatsPast } from './core/room-logic.js';
import { MAX_PLAYERS, NAME_MAX, FROZEN_IDS } from './config.js';
import { pickLine } from './core/room-lines.js';
import { hushCandidates, claimFirst, missCooldown, recentMisses } from './core/hush.js';
import { hostSeed } from './audio/lobby-music.js';
import { toast } from './ui/toast.js';
import { livePathsFor, liveKeyFor, liveTreesFor, onGameLoaded } from './games/registry.js';
import { closeAll } from './ui/layers.js';
import { watchRoomProfiles, stopRoomProfiles } from './profile/public.js';
import { claimSeatFor, takeSeat, freeSeat, watchSeat, seatConflict, myPid } from './seat.js';
import { lazyImport } from './ui/lazy-import.js';
import { isRefusal, hostWriteOf, freshVerdict } from './core/rules-lag.js';

const R = code => `rooms/${code}`;
// CONN: the database line is wanted while HOST / JOIN / a resume / an invite check runs ('join') and the whole time we're in a
// room ('room', from enterRoom to exitRoom) — firebase.js parks it 30 s after the last reason lets go
const joining = fn => async (...a) => { want('join'); try { return await fn(...a); } finally { release('join'); } };
const moving = fn => joining(async (...a) => { moves++; try { return await fn(...a); } finally { moves--; } });
let unsubs = [];
let liveUnsubs = [];
let liveWanted = null, liveGen = 0;
let seen = { meta: false, self: false };
// PRESENCE (APP FIXES — one child per connection, core/room-logic.js#presenceOnline): this page's live connection id in the
// room it was armed for. null = nothing armed (left / leaving), so the self-heal below never writes us back in.
let myConn = null;
let lastHeal = 0;
let healTimer = 0;
let lastRaw = null;   // the newest raw presence snapshot (the heal's retry reads it)

// (FIXES R2 — THE REVIEW F4: radioCrew joins — room A's stamp no longer survives into room B until B's listener fires; tests/fixes-r2.test.mjs:
//  every key a room listener sets is reset here)
const EMPTY_ROOM = { code: null, meta: null, players: {}, presence: {}, kicked: {}, game: null, night: {}, rv: {}, gv: {}, roomRadio: [], radioCrew: null, live: {}, liveKey: null };

function cleanProfile(profile) {
  return { name: sanitizeName(profile.name, NAME_MAX) || 'ANON', color: profile.color, avatar: sanitizeAvatar(profile.avatar) };
}

async function writePlayer(code, profile, players, still = () => true) {
  const p = cleanProfile(profile);
  const existing = players && players[state.uid];
  const node = {
    name: p.name,
    color: pickColor(p.color, players, state.uid),
    avatar: p.avatar,
    joinedAt: existing && existing.joinedAt ? existing.joinedAt : serverTimestamp(),
  };
  // the global profile (emblem + tag in the lobby and chat). The rules only accept our own profile id; if the link
  // isn't there (server down, a stale id), we join without it — joining must never depend on profiles.
  const me = loadMe();
  const pid = me && me.uid === state.uid ? me.pid : null;
  let done = false;
  if (pid) {
    try { await set(dbRef(`${R(code)}/players/${state.uid}`), { ...node, pid }); done = true; } catch { /* without it */ }
  }
  if (!still()) return;   // (given up on meanwhile, its undo sent: nothing more is written — a ghost guest)
  if (!done) await set(dbRef(`${R(code)}/players/${state.uid}`), node);
  if (!still()) return;
  // LOBBY 2.0 A — THE LINE (core/harbor-room.js): the side of the speakeasy's door this player queues on — picked once at the join (the
  // shorter line; the host's the left) and kept. A SEPARATE write: a join never depends on it (rules not yet re-published refuse it —
  // the lines then fall back to taking turns, the same on every phone)
  const ln = existing && (existing.ln === 'L' || existing.ln === 'R') ? existing.ln : pickLine(players, state.uid);
  set(dbRef(`${R(code)}/players/${state.uid}/ln`), ln).catch(() => {});
}

async function readRoomBasics(code) {
  const [meta, players, kicked] = await Promise.all(['meta', 'players', `kicked/${state.uid}`].map(k => get(dbRef(`${R(code)}/${k}`))));
  return { meta: meta.val(), players: players.val() || {}, kicked: !!kicked.val() };
}

// ---- HUSH WORDS: the room's code is a word (data/hushwords.json); js/core/hush.js picks it, the claim below makes it ours
// The nodes outside rooms/ that belong to a room (secrets, chat): wiped when a room is made and when it closes.
/** FIXES R2 — THE REVIEW B1: the room's side nodes cleared in ONE round trip — every remove at once (it was eight one after another on every room
 *  open: six of them frozen games' nodes). Not one multi-path update: that write is atomic — one path the live rules refuse (THE RULES-LAG, a
 *  frozen node's rule) would take every other delete down with it; each remove still fails alone, quietly. */
// (THE TWO GIFTS PASS — a room's side nodes: the live games' only (core/room-logic.js#phoneSideNodes); each removal said EXPECTED first — the rules
//  may still refuse one in the instant the host moves (a quiet 'not-host' count, never a RULES REFUSED row))
const SIDE_NODES = phoneSideNodes(FROZEN_IDS);
const clearSideNodes = code => Promise.all(SIDE_NODES.map(n => { expectRefusal(`${n}/${code}`, 'a side node of a room this phone no longer hosts', 8000, 'not-host'); return remove(dbRef(`${n}/${code}`)).catch(() => {}); }));
let wordsP = null;
function loadHushWords() {
  // fetched once, only by a phone that hosts (the service worker keeps a copy); [] if it can't load → the old random codes
  if (!wordsP) {
    wordsP = fetch('data/hushwords.json').then(r => (r.ok ? r.json() : [])).then(w => (Array.isArray(w) ? w : [])).catch(() => [])
      .then(w => { if (!w.length) wordsP = null; return w; });
  }
  return wordsP;
}

// Claims rooms/{code}/meta only if nobody has it — a transaction, so two hosts can never get the same word (the rules
// also refuse a meta write over someone else's room).
async function claimRoom(code) {
  const meta = { hostId: state.uid, status: 'lobby', createdAt: serverTimestamp(), activeAt: serverTimestamp(), hostBeat: serverTimestamp() };
  return claimMeta(code, meta);
}
// THE LOCKDOWN PASS — A2: a phone can no longer READ a room it isn't in (nor one that doesn't exist), so a claim can't be a transaction (it reads
// first). It is a LOOK then a CREATE-ONLY write: a room this phone can see is taken (its own old room — never reused); a refused look is
// someone else's room OR a free word; the meta write then decides — the rules take a whole new meta only where none is (createdAt can
// never change), so two phones racing for one word still get one room. On the rules before the publish the look sees every room: the same.
async function claimMeta(code, meta) {
  try { if ((await get(dbRef(`${R(code)}/meta`))).exists()) return false; }
  catch (e) { if (!isRefusal(e)) throw e; }
  expectRefusal(`${R(code)}/meta`, 'a hush word already taken (THE LOCKDOWN PASS — the claim is a create-only write)', 8000, 'taken');
  try { await set(dbRef(`${R(code)}/meta`), meta); return true; }
  catch (e) { if (isRefusal(e)) return false; throw e; }
}

// THE BEFORE-LAUNCH PASS — REVIEW B3 F2: HOST's ONE create (the dock + setup's CREATE ROOM): ONE attempt at a time — a second tap joins the
// same one, never two rooms — raced against HOST_WAIT_MS ('city-full': the free plan's 101st connection never answers); a late success still
// walks into the room
export const HOST_WAIT_MS = 20_000;
let hostP = null, hostGen = 0;
export function hostRoom(p, waitMs = HOST_WAIT_MS) {
  // (BUG HUNT, Dec 22: an attempt another move overtook meanwhile closes its own room — this tap starts afresh, never joins that one)
  if (!hostP || hostGen !== moveGen) { const mine = createRoom(p).finally(() => { if (hostP === mine) hostP = null; }); hostP = mine; hostGen = moveGen; }
  return Promise.race([hostP, new Promise((_, rej) => setTimeout(() => rej(new Error('city-full')), waitMs))]);
}
// THE HARDENING PASS — B6 THE HOST TICKET (THE SERVER REVIEW: one visitor held every room word — 300 rooms in one write; every HOST tap read
// hush/ WHOLE): the SERVER picks the room's code + budgets the open by uid AND address, then writes this uid's ticket (hosting/{uid}) — the rules
// take a new room's meta only for that code (api/_lib/room-open.js). null = /api out of reach (or an answer this phone can't use) → the old
// way, which works on the rules before the publish; on the new ones the meta write is refused and the phone says so.
async function askOpen(kind, not = []) {
  try {
    const A = await lazyImport(import('./profile/api.js'), './profile/api.js', import.meta.url);
    const r = await A.api('profile', { action: 'roomOpen', kind, not });
    return r && typeof r === 'object' && typeof r.ok === 'boolean' ? r : null;
  } catch { return null; }
}
/** the server's code first (up to 3 asks — a word another phone took between the pick + the claim goes back as `not`); null = the old way */
async function openByTicket(kind, claim) {
  const lost = [];
  for (let i = 0; i < 3; i++) {
    const t = await askOpen(kind, lost);
    if (!t) return null;
    if (!t.ok) { if (t.code === 'slow_down') throw new Error('Easy there — too many rooms opened. Try again in a minute.'); return null; }
    if (await claim(t.code).catch(() => false)) return t.code;
    lost.push(t.code);
  }
  return null;
}
// ROOMS & MATCHES — BUG HUNT (Dec 22): NO WAIT FOR EVER. A read / write on a line that never opens never settles: JOIN said "Knocking…" for ever, PLAY NOW did
// nothing. Each step a player waits on is raced (`net`); an attempt another move overtook (a JOIN, a HOST, a PLAY NOW — the generation) never walks in late.
export const NET_WAIT_MS = 20_000;
const net = p => { let t; return Promise.race([p, new Promise((_, rej) => { t = setTimeout(() => rej(new Error('network')), NET_WAIT_MS); })]).finally(() => clearTimeout(t)); };
/** a room made too late (its player is somewhere else by now): closed again, never entered */
async function stillWanted(code, gen, solo = false) {
  if (gen === moveGen) return;
  closeRoom(code, solo).catch(() => {});
  throw new Error('COULDN’T OPEN A ROOM — CHECK YOUR CONNECTION AND TRY AGAIN');
}
export const createRoom = moving(async profile => {
  const gen = cancelResume();   // (LOAD FIX 4: a late boot resume never walks this phone back into its old room after a HOST)
  await claimSeatFor(null);   // (LOBBY FIXES — ONE ACCOUNT, ONE ROOM: already seated on another device → MOVE HERE · CANCEL — seat.js)
  let code = await openByTicket('word', claimRoom);
  if (!code) {
    // (the old way — /api out of reach: free words, each one's hush/{WORD} read before its claim — never hush/ whole; then a few random codes)
    const words = await loadHushWords();
    const now = serverNow();
    const resting = w => get(dbRef(`hush/${w}`)).then(s => { const v = s.val(); return !!(v && typeof v.closedAt === 'number' && now - v.closedAt < 24 * 3600_000); }).catch(() => false);
    const candidates = [...hushCandidates(words, {}, now), ...Array.from({ length: 10 }, () => generateCode())];
    code = await claimFirst(candidates, async w => !(await resting(w)) && claimRoom(w));
  }
  if (!code) throw new Error('COULDN’T OPEN A ROOM — CHECK YOUR CONNECTION AND TRY AGAIN');
  // the song the host is hearing carries on into the room, at its place (audio/lobby-music.js) — best effort
  const lm = hostSeed(serverNow());
  if (lm) update(dbRef(`${R(code)}/meta/lm`), lm).catch(() => {});
  // a fresh room starts with a fresh chat, and no old DOUBLE AGENT / GRIDLOCK / HIGH STAKES / RUMRUNNER secrets
  await clearSideNodes(code);
  await takeSeat(code);
  await writePlayer(code, profile, {});
  await stillWanted(code, gen);
  enterRoom(code);
  roomPushLater(code);
  return code;
});

// PLAY NOW — THE SOLO ROOM (the GAME CARD's PLAY NOW — host.js#playSolo): a PRIVATE one-seat room — LOCKED from its first write, flagged
// meta.settings.solo.on (+ the game), its code 4 random letters that are NOT a hush word (core/room-logic.js#soloCode): never shown (no
// ?room= in the address bar, the REJOIN offer says RESUME), never "A ROOM JUST OPENED", never listed (the radio's rooms skip it), and its
// close writes NO hush/ entry — the hush-word pool is untouched. ONE ACCOUNT, ONE ROOM holds: claimSeatFor (MOVE HERE on a second device).
const SOLO_LS = 'na:solo';
/** is a saved room code this phone's solo room? (the title's REJOIN offer says RESUME — never the code) */
export const soloRejoin = code => { try { return !!code && localStorage.getItem(SOLO_LS) === code; } catch { return false; } };
async function claimSolo(code, gameId) {
  const meta = { hostId: state.uid, status: 'lobby', createdAt: serverTimestamp(), activeAt: serverTimestamp(), hostBeat: serverTimestamp(),
    settings: { solo: { on: true, g: String(gameId || '').slice(0, 16) } } };
  return claimMeta(code, meta);   // (THE LOCKDOWN PASS — the same look + create-only write)
}
export const createSoloRoom = moving(async (profile, gameId) => {
  const gen = cancelResume();
  await claimSeatFor(null);
  // (THE HARDENING PASS — B6: the server's ticket first — a solo room's code too; the old way when /api is out of reach)
  let code = await openByTicket('solo', c => claimSolo(c, gameId));
  const words = code ? [] : await loadHushWords().catch(() => []);
  for (let i = 0; i < 6 && !code; i++) { const c = soloCode(words); if (await claimSolo(c, gameId)) code = c; }
  if (!code) throw new Error('COULDN’T START — CHECK YOUR CONNECTION AND TRY AGAIN');
  try { localStorage.setItem(SOLO_LS, code); } catch { /* the offer then shows the code — never worse than before */ }
  await clearSideNodes(code);   // (a stale secret under a reused code: gone, all at once)
  await takeSeat(code);
  await writePlayer(code, profile, {});
  // (LOCKED once its one seat is taken — the rules refuse even the host's own first player write into a locked room; the code is 4 random
  //  letters nobody has seen, so the instant before the lock is closed to everyone in practice)
  await update(dbRef(`${R(code)}/meta`), { locked: true }).catch(() => {});
  await stillWanted(code, gen, true);
  enterRoom(code, { solo: true });
  return code;
});

// CC-B — "A ROOM JUST OPENED": tell the server (it checks the room is ours + new + still open with its host online, then pushes to the
// owner's phone if he turned it on) — fire and forget: /api down or unconfigured changes nothing. FR6 FIXES A (the owner, Nov 4: pushes for
// rooms that were empty when he went): asked ROOM_PUSH_MS after the room opened, and only if this phone is STILL in it — a room opened +
// left within the wait never pings (exitRoom clears the timer)
export const ROOM_PUSH_MS = 10000;
let pushTimer = null;
function roomPushLater(code) {
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushTimer = null;
    if (state.code !== code || !state.players || !state.players[state.uid]) return;
    lazyImport(import('./profile/api.js'), './profile/api.js', import.meta.url).then(m => m.api('admin', { action: 'radioRoomOpened', room: code, ...(testMode ? { silent: true } : {}) })).catch(() => {});   // (a TEST tab: silent)
  }, ROOM_PUSH_MS);
}


// Closes a room: rooms/{code} goes, and hush/{code} remembers when (that word rests for 24 h). The rules only accept the
// hush entry together with the room's own deletion. If they refuse it (rules not yet published), the room still closes.
// CITY F — the rooms kept for a queued report (this device's, localStorage): each is closed — the room + its side nodes — once no report of it
// is left in the queue (profile/queue.js calls the hub after every answer; a lazy chunk never imports this boot module for it)
const KEPT_KEY = 'ns:kept-rooms';
let KEPT = (() => { try { return JSON.parse(localStorage.getItem(KEPT_KEY) || '[]').filter(c => typeof c === 'string').slice(-8); } catch { return []; } })();
function keptRooms(list) { KEPT = [...new Set(list)].slice(-8); try { localStorage.setItem(KEPT_KEY, JSON.stringify(KEPT)); } catch { /* private mode */ } }
export async function sweepKeptRooms() {
  if (!KEPT.length) return;
  const q = loadQueue();
  for (const code of KEPT.filter(c => !q.some(x => x.code === c) && c !== state.code)) {
    try { await closeRoom(code, true); } catch { /* refused / gone: dropped from the list anyway */ }
    keptRooms(KEPT.filter(c => c !== code));
  }
}
if (typeof globalThis !== 'undefined') globalThis.__nsSweepKept = () => sweepKeptRooms().catch(() => {});
// CITY I — THE CLOSE IS IDEMPOTENT (docs/harbor.md "HOW TO PLAY OUT OF THE BOOT" — its last paragraph; tests/integration/e2e-close-twice.mjs)
const closingRooms = new Map(), closedHere = new Map();
const CLOSED_KEEP_MS = 10 * 60_000;
function closeRoom(code, solo = false) {
  const now = Date.now();
  for (const [c, t] of closedHere) if (now - t > CLOSED_KEEP_MS) closedHere.delete(c);
  if (closingRooms.has(code)) return closingRooms.get(code);
  if (closedHere.has(code)) { lazyImport(import('./errlog.js'), './errlog.js', import.meta.url).then(m => m.countQuiet && m.countQuiet('gone')).catch(() => {}); return Promise.resolve(); }
  const p = closeRoomOnce(code, solo).finally(() => { closingRooms.delete(code); closedHere.set(code, Date.now()); });
  closingRooms.set(code, p);
  return p;
}
async function closeRoomOnce(code, solo) {
  // (PLAY NOW: a solo room rests no word — its code was never a hush word, and the pool stays untouched)
  expectRefusal(R(code), 'the room was already closed (a second close — CITY I)', 8000);
  // (THE LOCKDOWN PASS — A2: a room that is gone can't be READ any more (member-only reads: a refusal) — `gone` = this phone deleted it or found
  //  it gone, so the side nodes below need no second read)
  let gone = false;
  if (solo) { await remove(dbRef(R(code))); gone = true; }
  else {
    // (CITY G — THE DOUBLE CLOSE: the word rests only WITH the room's deletion — already gone = done + a quiet 'gone' count, never refused)
    let there = true;
    try { there = (await get(dbRef(`${R(code)}/meta`))).exists(); } catch { /* unknown (or refused: no longer ours to read): try the close */ }
    if (!there) { gone = true; lazyImport(import('./errlog.js'), './errlog.js', import.meta.url).then(m => m.countQuiet && m.countQuiet('gone')).catch(() => {}); }
    else {
      try { await update(dbRef(), { [R(code)]: null, [`hush/${code}`]: { closedAt: serverTimestamp() } }); gone = true; }
      catch { gone = await remove(dbRef(R(code))).then(() => true, () => false); }
    }
  }
  // (THE TWO GIFTS PASS — /admin, Dec 9: a KEPT room (CITY F — a queued report's proof; this phone left it to the others) closed later by
  //  sweepKeptRooms after another phone had become its host: the room's delete AND all its side nodes refused — six RULES REFUSED rows. Only the
  //  phone the rules allow clears them — the room gone, or its host by a FRESH read; else a quiet 'not-host' count, never a write)
  let meta = null;
  if (!gone) { try { const s = await get(dbRef(`${R(code)}/meta`)); meta = s.exists() ? s.val() : null; } catch { meta = undefined; } }
  if (mayClearSide(meta, state.uid)) await clearSideNodes(code);
  else lazyImport(import('./errlog.js'), './errlog.js', import.meta.url).then(m => m.countQuiet && m.countQuiet('not-host')).catch(() => {});
}

// ---- the guessing guard (light): a device that keeps typing words that open nothing waits 30 s. Device-wide, not per slot.
const MISS_KEY = 'na:hushmiss';
function readMisses() { try { return JSON.parse(localStorage.getItem(MISS_KEY) || '[]'); } catch { return []; } }
function noteMiss() {
  try { const now = Date.now(); localStorage.setItem(MISS_KEY, JSON.stringify([...recentMisses(readMisses(), now), now].slice(-12))); } catch { /* private mode: no guard */ }
}
/** ms before this device may try another hush word (0 = now). */
export const joinWait = () => missCooldown(readMisses(), Date.now());

export const LOCKED_MSG = 'The door’s locked. Ask the host to let you in.';

// THE LOCKDOWN PASS — A2 THE REAL CLOSE: a room is read ONLY by its seats. A phone not yet seated asks the SERVER — the word checked against an
// attempt budget (api/_lib/room-join.js) — for the room's GRANT (rooms/{CODE}/grant/{uid}); the answer says what the join screen used to read
// itself (no room / locked / kicked / full). THE RULES-LAG fallback: /api out of reach (or an answer this phone can't use) → null → the old
// way (the room read straight): that works on the rules before the publish; on the new ones the read is refused and the phone says so.
async function askGrant(code) {
  try {
    const A = await lazyImport(import('./profile/api.js'), './profile/api.js', import.meta.url);
    const r = await A.api('profile', { action: 'roomJoin', code });
    return r && typeof r === 'object' && typeof r.ok === 'boolean' ? r : null;
  } catch { return null; }
}
const NO_ROOM = code => `No room behind ${code}. Check the hush word, or ask the host for a new invite (rooms close after an hour without a game).`;
const UNREACHABLE = 'COULDN’T REACH THE ROOM — CHECK YOUR CONNECTION AND TRY AGAIN';

export const joinRoom = moving(async (input, profile) => {
  const code = normalizeCode(input);
  if (!code) throw new Error('The hush word is 4 letters.');
  const gen = cancelResume();   // (LOAD FIX 4: the dock joins a still-running boot resume for the SAME room itself — title-dock.js#join; any other join wins)
  const wait = joinWait();
  if (wait > 0) throw new Error(`Easy there — too many wrong words. Try again in ${Math.ceil(wait / 1000)} s.`);
  const g = await askGrant(code);
  if (g && !g.ok) {
    if (g.code === 'no_room') { noteMiss(); throw new Error(NO_ROOM(code)); }
    if (g.code === 'kicked') throw new Error('The host removed you from this room.');
    if (g.code === 'locked') { noteMiss(); throw new Error(LOCKED_MSG); }
    if (g.code === 'full') throw new Error(`Room ${code} is full (${MAX_PLAYERS}/${MAX_PLAYERS} players).`);
    throw new Error(`Easy there — too many tries. Try again in ${Math.ceil((Number(g.retryAfter) || 60_000) / 1000)} s.`);
  }
  let room;
  try { room = await net(readRoomBasics(code)); } catch (e) { if (isRefusal(e)) throw new Error(g ? UNREACHABLE : NO_ROOM(code)); throw e; }
  if (room.meta && roomIdle(room.meta, serverNow())) { await deleteRoom(code); room.meta = null; }
  if (!room.meta) { noteMiss(); throw new Error(NO_ROOM(code)); }
  if (room.kicked) throw new Error('The host removed you from this room.');
  // a locked door keeps NEW players out; anyone already in the room walks straight back in
  if (room.meta.locked === true && !room.players[state.uid]) { noteMiss(); throw new Error(LOCKED_MSG); }
  const others = Object.keys(room.players).filter(u => u !== state.uid).length;
  if (!room.players[state.uid] && others >= MAX_PLAYERS) throw new Error(`Room ${code} is full (${MAX_PLAYERS}/${MAX_PLAYERS} players).`);
  // (LOBBY FIXES — ONE PROFILE, ONE SEAT + ONE ACCOUNT, ONE ROOM: this profile already sits here or in another room on another device →
  //  "You're already in … on another device" · MOVE HERE · CANCEL (CANCEL throws: the title says so); then the seat is this device's)
  await claimSeatFor(code, { net });
  await net(takeSeat(code));
  if (!room.players[state.uid] && room.meta.status === 'playing') toast('GAME IN PROGRESS — YOU’LL WATCH, THEN JOIN THE NEXT ONE', 'info', 4500);
  let on = true;
  try { await net(writePlayer(code, profile, room.players, () => on)); } catch (e) {
    on = false;
    // (no answer: the write may still land later — its undo is queued right behind it, never a ghost guest)
    if (/^network$/.test(String(e && e.message))) { if (!room.players[state.uid]) unseat(code); throw e; }
    // the host locked the door between our look and our step inside (the rules refused the new seat)
    const locked = await net(get(dbRef(`${R(code)}/meta/locked`))).then(s => s.val() === true).catch(() => false);
    throw locked ? new Error(LOCKED_MSG) : e;
  }
  if (!room.players[state.uid] && await ninth(code, others)) { unseat(code); throw new Error(`Room ${code} is full (${MAX_PLAYERS}/${MAX_PLAYERS} players).`); }
  if (gen !== moveGen) { if (!room.players[state.uid]) unseat(code); throw new Error('network'); }
  enterRoom(code);
  return code;
});
/** this phone's node out of a room it never entered (best effort, queued on a dead line) */
const unseat = code => { update(dbRef(R(code)), { [`players/${state.uid}`]: null, [`presence/${state.uid}`]: null }).catch(() => {}); };
/** THE LAST SEAT: two phones that both saw 7 seats taken both sat down (nine in a room of eight). Read once more after the write: past the 8th by its
 *  join time = this phone steps out again (only near a full room: no extra read on most joins) */
async function ninth(code, others) {
  if (others < MAX_PLAYERS - 3) return false;
  const P = await net(get(dbRef(`${R(code)}/players`))).then(s => s.val() || {}, () => ({}));
  return seatsPast(P, MAX_PLAYERS).includes(state.uid);
}

// Called on boot: puts a refreshed/returning player straight back into their room.
// Returns 'ok', 'none' (no saved room), 'gone' (closed / removed / full — forgotten) or
// 'error' (couldn't reach the room right now — the session is kept so a retry works).
// LOAD FIX 4 — THE REJOIN LIMIT (Grok's boot audit #1): on a dead line Firebase's get() waits for the socket with NO time limit, so the boot
// gives up WAITING after a while (app.js) — never the attempt: it runs on while the socket keeps trying, and lands as a normal rejoin. While
// it runs, a REJOIN tap for the same room joins THIS attempt (pendingResume — never a second join); a HOST or another JOIN cancels it
// (cancelResume: checked after every wait — a cancelled resume writes nothing more and never enters the room → 'cancelled').
let resumeRun = null;   // { code, p } while a resume is out
let resumeGen = 0;
let moveGen = 0, moves = 0;   // (BUG HUNT, Dec 22: a JOIN / HOST / PLAY NOW each its number — an overtaken one never walks in; how many are out)
export const pendingResume = code => (resumeRun && (!code || resumeRun.code === code) ? resumeRun.p : null);
export function cancelResume() { resumeGen++; return ++moveGen; }   // (→ the new move's own number: `gen`)
export async function resumeSession() {
  const session = loadSession();
  if (!session || !session.code) return 'none';   // (no saved room: the line stays parked)
  if (moves) return 'cancelled';   // (a tap was faster than the boot's line: the resume never walks over it)
  const gen = ++resumeGen;
  const run = { code: session.code, p: resumeSaved(session, () => gen !== resumeGen) };
  resumeRun = run;
  try { return await run.p; } finally { if (resumeRun === run) resumeRun = null; }
}
const resumeSaved = joining(async (session, stale) => {
  const profile = loadProfile();
  let room;
  try { room = await readRoomBasics(session.code); } catch (e) {
    // (THE LOCKDOWN PASS — A2: refused = this phone holds no seat + no grant there (its seat lost, or the room gone) → ask the server once)
    if (!isRefusal(e)) return 'error';
    const g = await askGrant(session.code);
    if (stale()) return 'cancelled';
    if (g && !g.ok && g.code !== 'slow_down') { saveSession(null); return 'gone'; }
    if (!g || !g.ok) return 'error';
    try { room = await readRoomBasics(session.code); } catch { return 'error'; }
  }
  if (stale()) return 'cancelled';
  // Back the next day: the room sat for an hour without a game — close it and start fresh on the title.
  if (room.meta && roomIdle(room.meta, serverNow())) { await deleteRoom(session.code); saveSession(null); setUrlRoom(null); return 'idle'; }
  const gone = !room.meta || room.kicked
    || (!room.players[state.uid] && (!profile || Object.keys(room.players).length >= MAX_PLAYERS || room.meta.locked === true));
  if (gone) { saveSession(null); return 'gone'; }
  // (LOBBY FIXES — ONE ACCOUNT, ONE ROOM: another device of this profile took the seat while this one was away → never silently back in;
  //  the title says where the card is — a JOIN asks MOVE HERE)
  const moved = await seatConflict(session.code).catch(() => null);
  if (stale()) return 'cancelled';
  if (moved) { saveSession(null); setUrlRoom(null); lastMoved = moved.code; return 'moved'; }
  await takeSeat(session.code);
  if (stale()) return 'cancelled';
  try {
    // Seat was lost (e.g. left on another device) — rejoin with the saved profile.
    if (!room.players[state.uid]) await writePlayer(session.code, profile, room.players);
    if (stale()) return 'cancelled';
    enterRoom(session.code);
    return 'ok';
  } catch {
    return 'error';
  }
});

/** (LOBBY FIXES) the room another device of this profile holds — the last resume that found one ('moved') */
let lastMoved = null;
export const movedTo = () => lastMoved;

function birthdayRoom(code) {
  let bd = null; try { bd = JSON.parse(localStorage.getItem('nd:bd') || 'null'); } catch { /* fine */ }
  if (!bd || !bd.m) return;
  setTimeout(() => Promise.all([lazyImport(import('./core/birthday.js'), './core/birthday.js', import.meta.url), lazyImport(import('./profile/api.js'), './profile/api.js', import.meta.url)]).then(([B, A]) => {
    const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return null; } })();
    if (!B.isBirthdayOn(bd, serverNow(), tz)) return;
    return A.api('profile', { action: 'birthdayRoom', room: code, tz });
  }).catch(() => {}), 3000);
}
// ONE PHONE, ONE SEAT (BUG HUNT, Dec 22): the room this phone still remembered (never left with LEAVE) keeps no ghost of it once it sits down elsewhere — the
// same writes as a LEAVE: a host's hand-off to a player online now, the last one out closes it. (A solo room · one a queued report still needs: left as it is)
async function dropOldSeat(code) {
  if (soloRejoin(code) || loadQueue().some(x => x.code === code)) return;
  want('old-seat');
  try {
    const uid = state.uid, [meta, players, presence] = (await net(Promise.all(['meta', 'players', 'presence'].map(k => get(dbRef(`${R(code)}/${k}`)))))).map(s => s.val());
    if (!meta || !players || !players[uid]) return;
    if (meta.hostId === uid) {
      if (!Object.keys(players).some(u => u !== uid)) { await closeRoom(code, isSoloMeta(meta)); return; }
      const heir = nextHost({ players, presence: normalizePresence(presence || {}), exclude: uid });
      if (heir) { expectRefusal(`${R(code)}/meta`, 'hand-off refused: the heir is offline'); await update(dbRef(`${R(code)}/meta`), { hostId: heir, hostBeat: serverTimestamp() }).catch(() => {}); }
    }
    await update(dbRef(R(code)), { [`presence/${uid}`]: null, [`players/${uid}`]: null });
  } catch (e) { if (!isRefusal(e)) console.warn('old seat', e && e.message); }
  finally { release('old-seat'); }
}
function enterRoom(code, { solo = false } = {}) {
  want('room');
  stopListening();
  if (lostCode === code) lostCode = null;   // (THE SEAT THAT ENDED: a room entered again is this phone's again)
  const old = loadSession();
  if (old && old.code && old.code !== code) dropOldSeat(old.code);
  saveSession(code);
  // (PLAY NOW: a solo room's code never in the address bar — and an old invite's goes: a refresh read it as a NEW invite and left the run)
  if (!solo && !soloRejoin(code)) setUrlRoom(code);
  else if (/[?&]room=/.test((globalThis.location || {}).search || '')) setUrlRoom(null);
  seen = { meta: false, self: false };
  setState({ ...EMPTY_ROOM, code, view: 'room' });
  const base = R(code);
  const listen = (path, fn) => unsubs.push(onValue(dbRef(`${base}/${path}`), s => fn(s.val()), err => { console.warn(path, err); if (isRefusal(err)) seatLost(code, `the room's ${path} could not be read`); }));

  listen('meta', meta => {
    if (!meta) { if (seen.meta) exitRoom(roomIdle(state.meta, serverNow()) ? 'ROOM CLOSED — NO GAME FOR AN HOUR' : 'ROOM CLOSED'); return; }
    if (heldExit && heldExit.code === code && heldExit.opts.how === 'closed') roomMetaBack = true;   // (THE CONSOLE FIX: a held close whose meta came back)
    seen.meta = true;
    setState({ meta });
    // (a new host reads the round's sealed envelopes — its live paths change with the host: games/registry.js#livePathsFor)
    if (state.game) watchLive(code, state.game);
  });
  listen('players', players => {
    players = players || {};
    if (players[state.uid]) seen.self = true;
    // (SPEED PASS B — the owner's 10:21 pm laptop: a LEAVE's own write lands here first (the local event fires before the await) — it was
    //  read as a disconnect: "YOU WERE DISCONNECTED" + every figure waving goodbye. leaveRoom() exits itself, as a leave)
    else if (seen.self) { if (leavingCode !== code) exitRoom('YOU WERE DISCONNECTED FROM THE ROOM', 'warn', { how: 'lost' }); return; }
    setState({ players });
    watchRoomProfiles(players);
    // (CITY I — THE LOST SEAT LINK, every ordering: our own node arrived WITHOUT the pid while this phone has a profile (it linked while the
    //  join was in flight — even before the room code was set, where profile/me.js#linkRoomSeat can't see a room yet) → linked ONCE a room)
    const own = players[state.uid];
    if (own && !own.pid && myPid() && pidHealed !== code) { pidHealed = code; updateMyProfile(loadProfile()).catch(() => {}); }
  });
  listen('presence', presence => {
    setState({ presence: normalizePresence(presence) });
    healPresence(code, presence);
  });
  listen('night', night => setState({ night: night || {} }));
  listen('rv', rv => setState({ rv: rv || {} }));
  listen('gv', gv => setState({ gv: gv || {} }));   // (CITY PART 2 — GAME VOTES: each guest's own vote for the next game, gv/{uid} = { g, at } — core/room-votes.js)   // (LOBBY 2.0 B — THE REMATCH VOTE: each player's own vote, rv/{uid} = the match they want again)
  // PROGRESSION B — BIRTHDAYS: on the player's birthday the server writes the room's HAPPY BDAY skywrite (once a day a room — DORMANT
  // until LOBBY 2.0 makes the lobby the live city; its phones play it then). Polish: only with a birthday on this phone, never waits.
  birthdayRoom(code);
  // CC-B — THE INTERCOM in a lobby (rooms/{CODE}/radio — written by the server only; LOBBY ONLY + EVERYONE's lobby copy): its phones start it
  // TOGETHER on the server clock; a phone in a game holds it (audio/intercom.js). The player loads only when an announcement is there.
  // CC-B — THE CREW: ONE RADIO PER LOBBY (the hand-over + an ask — server-written; screens/harbor/radio.js reads it from the store)
  listen('radioCrew', rc => setState({ radioCrew: rc || null }));
  listen('radio', radio => {
    const all = Object.entries(radio || {}).map(([id, x]) => ({ id, ...(x || {}) }));
    const list = all.filter(x => x.kind === 'intercom');
    if (list.length) lazyImport(import('./audio/intercom.js'), './audio/intercom.js', import.meta.url).then(m => m.intercomFeed('room', list)).catch(e => console.warn('[intercom]', e));
    // (LOBBY 2.0 B — the owner's ADD-ON: THE CREW's Blackbird "didn't fly". The server wrote the crew's / a favor's / the owner's LOBBY ONLY
    //  sky moments here all along, but only the intercom was ever played — the rest waited for the lobby to be the live city (LOBBY 2.0) and
    //  were never switched on. Now every phone IN the room hands them to its city (title.js → the remote's feed → scene-radio: each plays
    //  ONCE, at its place on the server clock); a phone outside the room never listens here.)
    setState({ roomRadio: all.filter(x => x.kind !== 'intercom' && x.jack) });
  });
  listen('kicked', kicked => {
    kicked = kicked || {};
    if (kicked[state.uid]) { exitRoom('THE HOST REMOVED YOU FROM THE ROOM', 'err', { how: 'kick' }); return; }
    setState({ kicked });
  });
  listen('game', game => {
    if (!game && heldExit && heldExit.code === code && heldExit.opts.how === 'closed') { runHoldDone(); return; }   // (the room really is gone: nothing to play out)
    setState({ game });
    watchLive(code, game);
  });
  // (LOBBY FIXES — ONE ACCOUNT, ONE ROOM: another device of this profile took the seat (MOVE HERE) → this one walks out of the room — the
  //  same leave as LEAVE ROOM: the others see the wave + the walk-off)
  seatArmed = myPid() ? code : null;
  unsubs.push(watchSeat(code, seatMoved(code)));
  armPresence();
}

// Subscribes to the player-written paths the active game needs right now
// (e.g. this round's boards). liveKey is only set once every path has loaded,
// so the director never decides on half-synced data.
// (SHELL 2.0 B1 — THE LAZY LOGIC: a match's paths come with its cartridge — when it lands mid-match, watch them then)
onGameLoaded(id => { if (state.code && state.game && state.game.id === id) watchLive(state.code, state.game); });
function watchLive(code, game) {
  const key = liveKeyFor(game);
  if (key === liveWanted) return;
  liveWanted = key;
  liveUnsubs.forEach(u => u());
  liveUnsubs = [];
  setState({ live: {}, liveKey: null });
  if (!key) return;
  const paths = livePathsFor(game), trees = liveTreesFor(game);
  const live = {}, my = ++liveGen;   // (this watch's own number: a refused path's retry never joins a later watch of the same match)
  const loaded = new Set();
  const listen = (name, path, wait) => {
    const tree = trees.includes(name);   // (LAST MILE: a proof tree is mirrored in place — room-logic.js#mirrorTree)
    // (a path starting with '/' is absolute — THE SEAL's envelopes, outside rooms/)
    liveUnsubs.push(onValue(dbRef(path.startsWith('/') ? path.slice(1) : `${R(code)}/${path}`), s => {
      if (state.code !== code || liveWanted !== key || my !== liveGen) return;
      // (`__nsLiveStat` = the E2E's measure; `old` = the whole tree rebuilt)
      const T = globalThis.__nsLiveStat, t0 = T ? performance.now() : 0;
      if (tree && !(T && T.old)) { try { live[name] = mirrorTree(s, live[name]); } catch { live[name] = s.val() || {}; } }
      else live[name] = s.val() || {};
      if (T) { T.ms += performance.now() - t0; T.n++; }
      loaded.add(name);
      setState({ live: { ...live }, liveKey: loaded.size === Object.keys(paths).length ? key : null });
    }, err => {
      // (BUG HUNT, Dec 22 — THE CLAIM BETWEEN THE UNSEAL AND THE RESULTS: a phone claiming a dead host's room asks for the sealed boards a moment before
      //  the server has taken its claim → refused, the listener gone, liveKey null for ever: nobody directed the match again. THAT path is asked again
      //  until it is let in — 0.5 s, then twice as long each time, 8 s at most; what the phone already holds stays)
      console.info('[live]', name, err && err.message);
      setTimeout(() => { if (state.code === code && liveWanted === key && my === liveGen) listen(name, path, Math.min(8000, wait * 2)); }, wait);
    }));
  };
  for (const [name, path] of Object.entries(paths)) listen(name, path, 500);
}

// (Re)registers presence; called on room entry and on every reconnect (a new socket = a new connection id).
// ONE CHILD PER CONNECTION: presence/{uid}/c/{connId} goes away with ITS socket (onDisconnect().remove()), so an old page's
// late onDisconnect can't mark the refreshed page offline. online + lastSeen are still written (older clients read online).
export async function armPresence() {
  const code = state.code, uid = state.uid;           // captured before the first await: never write into a room we left
  if (!code || !state.connected || !uid) return;
  const conn = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  myConn = { code, id: conn };
  lastHeal = Date.now();   // the first presence snapshot before this write lands is not a reason to heal
  const pRef = dbRef(`${R(code)}/presence/${uid}`);
  try {
    // 1. this connection's child goes with its socket (registered before the child exists: it can never outlive the socket)
    await onDisconnect(dbRef(`${R(code)}/presence/${uid}/c/${conn}`)).remove();
    if (state.code !== code || !myConn || myConn.id !== conn) return;   // left (or re-armed) while we waited
    // 2. the node: v 2 = "online comes from c only" (core/room-logic.js#presenceOnline), so a socket lost before step 3
    //    still reads offline once its child is gone
    try { await update(pRef, { online: true, lastSeen: serverTimestamp(), v: 2, [`c/${conn}`]: serverTimestamp() }); } catch (e) { if (isRefusal(e)) seatLost(code, 'its own presence was refused'); throw e; }
    // 3. lastSeen + the flag older clients read (the server checks an onDisconnect update against the node as it is NOW,
    //    so it is registered after the node exists)
    await onDisconnect(pRef).update({ online: false, lastSeen: serverTimestamp() });
  } catch (e) { console.warn('presence', e); }
}

// THE SELF-HEAL (Grok 4.5): while connected, if our own connection's child is missing (a stray write, a race with a host's
// wipe, the node lost), write it again — at most every 5 s. Never after leaving (myConn null) or for another room.
function healPresence(code, raw) {
  lastRaw = raw;
  if (!myConn || myConn.code !== code || state.code !== code || !state.connected || !state.uid) return;
  const mine = raw && raw[state.uid];
  if (mine && mine.c && mine.c[myConn.id]) return;
  if (state.kicked && state.kicked[state.uid]) return;
  const t = Date.now();
  if (t - lastHeal < 5000) {
    // too soon after the last write: try again when the 5 s are up (with the newest snapshot), not on the next event
    clearTimeout(healTimer);
    healTimer = setTimeout(() => { healTimer = 0; healPresence(code, lastRaw); }, 5000 - (t - lastHeal) + 50);
    return;
  }
  lastHeal = t;
  armPresence();
}

// Drops this page's connection from the room it was armed for (best effort; the rules let a player remove their own child).
function dropPresence(code, uid) {
  const conn = myConn;
  myConn = null;
  clearTimeout(healTimer); healTimer = 0;
  if (!code || !uid) return;
  onDisconnect(dbRef(`${R(code)}/presence/${uid}`)).cancel().catch(() => {});
  if (conn && conn.code === code) remove(dbRef(`${R(code)}/presence/${uid}/c/${conn.id}`)).catch(() => {});
}

function stopListening() {
  stopRoomProfiles();
  unsubs.forEach(u => u());
  unsubs = [];
  seatArmed = null; pidHealed = null;
  liveUnsubs.forEach(u => u());
  liveUnsubs = [];
  liveWanted = null;
}

// SPEED PASS B — HOW this phone left its last room: { code, how: 'leave' | 'lost' | 'kick' | 'closed' } (the city: only a LEAVE waves goodbye;
// screens/room-city.js reads it as the room's figures go) · leavingCode: a leave in flight (its own players event is not a disconnect)
let lastExit = null, leavingCode = null;
// (LAST MILE: host.js drops its start-in-flight at a leave)
let roomLeft = null;
export const onRoomLeft = fn => { roomLeft = fn; };
export const exitHow = () => lastExit;
// THE CHAT FALSE ALARM (Nov 13 — /admin's errors): a room / chat write the rules refuse once this phone is no longer in that room (it left or is
// leaving, the host removed it, the room closed) is the leave's race — firebase.js logs it quietly, "no longer in the room", never the alarm
export const leftRoom = code => !!code && (state.code !== code || leavingCode === code || lostCode === code || !!(state.kicked && state.uid && state.kicked[state.uid]));
// THE SEAT THAT ENDED (THE DEC 15 PASS — docs/data-model.md): a room listener refused / this phone's own presence refused → ONE fresh read of
// its player node: refused or gone = the room closed under it (the sweep) → it leaves now, the quiet 'seat-lost'; still seated → listened to again
let lostCode = null, lostAsk = null, lostCounted = null;
const relisten = new Map();
function seatLost(code, why) {
  if (!code || state.code !== code || leavingCode === code || lostAsk === code) return;
  lostCode = code; lostAsk = code;
  const uid = state.uid;
  get(dbRef(`${R(code)}/players/${uid}`)).then(s => (s.exists() ? 'seated' : 'gone'), e => (isRefusal(e) ? 'gone' : 'unknown')).then(r => {
    if (lostAsk === code) lostAsk = null;
    if (state.code !== code) return;
    if (r === 'seated' || r === 'unknown') { lostCode = null; if (r === 'seated' && Date.now() - (relisten.get(code) || 0) > 60_000) { relisten.set(code, Date.now()); console.info('[room] a refusal passed — still seated:', why); enterRoom(code); } return; }
    console.info(`[room] this phone's seat in ${code} ended (${why}) — the room is closed for it`);
    if (lostCounted !== code) { lostCounted = code; lazyImport(import('./errlog.js'), './errlog.js', import.meta.url).then(m => m.countQuiet && m.countQuiet('seat-lost')).catch(() => {}); }
    exitRoom(roomIdle(state.meta, serverNow()) ? 'ROOM CLOSED — NO GAME FOR AN HOUR' : 'ROOM CLOSED', 'warn', { how: 'closed' });
  });
}
// THE LID PASS — THE FRESH CHECK (docs/data-model.md "THE SEAT THAT ENDED"): a refused room / chat write nothing else called quiet → its own
// presence stamped (a WRITE the cache can't answer — the mirror fresh): refused = seatLost · another phone the host + a HOST's write = 'not-host'
const FRESH_MS = 5000;
let freshAsk = null;
function freshSeat(code) {
  if (freshAsk && freshAsk.code === code) return freshAsk.p;
  const w = update(dbRef(`${R(code)}/presence/${state.uid}`), { lastSeen: serverTimestamp() }).then(() => 'seated', e => (isRefusal(e) ? 'gone' : 'unknown'));
  const p = Promise.race([w, new Promise(r => setTimeout(() => r('unknown'), FRESH_MS))]);
  freshAsk = { code, p };
  p.then(() => { if (freshAsk && freshAsk.p === p) freshAsk = null; });
  return p;
}
setRoomCheck((code, path, keys) => {
  if (!code || state.code !== code || !state.uid) return null;
  return freshSeat(code).then(seat => {
    if (state.code !== code) return seat === 'gone' ? 'seat-lost' : null;
    const k = freshVerdict({ seat, host: !!(state.meta && state.meta.hostId === state.uid), hostWrite: hostWriteOf(path, keys, state.uid) });
    if (k === 'seat-lost') seatLost(code, 'a room write was refused — the fresh check found the seat gone');
    return k;
  });
});
// (… + a room SWEPT under a held run: its proof refused → the held exit goes now — a kick's run still writes on its own GO)
const proofDead = new Map();   // (code → its proof's last refusal)
const heldGone = code => lostCode === code && Date.now() - (proofDead.get(code) || 0) < 60_000;
setProofRefused(code => {
  proofDead.set(code, Date.now());
  if (lostCode !== code || !heldExit || heldExit.code !== code) return;
  const x = heldExit;
  heldExit = null;
  if (globalThis.__nsRunHold) globalThis.__nsRunHold.wait = false;
  console.info('[room] a held run in a room that is gone — its proof refused: the exit goes now');
  exitRoom(x.reason, x.kind, { ...x.opts, force: true });
});
setRoomGone(leftRoom);
setProofLive((code, mid) => state.code === code && !!state.game && state.game.matchId === mid && (state.game.phase === 'play' || state.game.phase === 'count'));   // (THE LATE PROOF CHUNK)
globalThis.__nsRoomGone = leftRoom;
setRoomGame(code => (state.code === code ? state.game : undefined));   // (THE BOOT CLEANUP — A LATE ROUND WRITE)
globalThis.__nsRoomLeft = code => !!code && (state.code !== code || leavingCode === code);   // (THE LATE PROOF CHUNK: left or leaving — never a kick; kit/proof-writer.js#roomLeftOf)   // (the hub the lazy chat reads before every write — js/chat/chat.js#mayWrite)
// THE CONSOLE FIX (Nov 20 — docs/match-kit.md "A LIVE PROVEN RUN IS NEVER TAKEN AWAY BY THE HOST"): the host REMOVES a player (a kick — or
// his seat deleted, read as a lost seat) mid-match: that phone used to leave its LIVE run at once — the run was cut where the kick fell, the
// host won. Now, while the game screen holds a live proven run (app.js's RUN HOLD — the hub), the exit WAITS: the run is played to its own
// end and written (the rules take a player's own proof on their own GO alone — never the seat), THEN the phone leaves as it would have.
// A LEAVE, a closed room, a seat moved to another device: never held.
let heldExit = null, roomMetaBack = false;
const HELD_HOWS = ['kick', 'lost', 'closed'];   // (THE FRESH-EYES REVIEW: + 'closed' — a modified host deleted `meta` alone mid-match, every phone left; a room really
//  deleted takes its game with it — the game listener's null lets the held exit go at once)
/** app.js: the hold is over — the exit that waited for it goes now */
export function runHoldDone() {
  const RH = globalThis.__nsRunHold;
  if (RH) RH.wait = false;
  const x = heldExit;
  heldExit = null;
  if (x && x.opts.how === 'closed' && state.code === x.code && state.meta && roomMetaBack) { roomMetaBack = false; return; }   // (the room's meta came back: nothing closed after all)
  if (x && state.code === x.code) exitRoom(x.reason, x.kind, x.opts);
}
export function exitRoom(reason, kind = 'warn', { keepSeat = false, how = 'closed', force = false } = {}) {
  const code = state.code;
  const RH = globalThis.__nsRunHold;
  if (code && HELD_HOWS.includes(how) && !force && !heldGone(code) && RH && RH.held()) {
    if (!heldExit) heldExit = { code, reason, kind, opts: { keepSeat, how } };
    RH.wait = true;
    if (how === 'kick') setState({ kicked: { ...(state.kicked || {}), [state.uid]: true } });   // (the self-heal never writes this phone back meanwhile)
    return;
  }
  heldExit = null;
  if (roomLeft) roomLeft();
  // CITY D — NO MESSAGES A SOLO PLAYER NEVER NEEDED: a SOLO room (PLAY NOW's one-seat room — the player never saw a room) leaves without a word
  // ("ROOM CLOSED", "YOU WERE DISCONNECTED…", a leave's reason); the messages stay for real rooms with other people
  const solo = !!code && (isSoloMeta(state.meta) || soloRejoin(code));
  lastExit = { code, how };
  leavingCode = null;
  if (code && !keepSeat) freeSeat(code);   // (LOBBY FIXES — the seat goes back with the room: only while it's still this device's)
  if (code && soloRejoin(code)) { try { localStorage.removeItem(SOLO_LS); } catch { /* fine */ } }
  clearTimeout(pushTimer); pushTimer = null;   // (FR6 FIXES A: a room left before its push was asked never pings)
  closeAll();   // (FR6 FIXES A — B7: a kick / a closed room closes every sheet + the profile overlay over the title)
  stopListening();
  dropPresence(code, state.uid);
  { const s = loadSession(); if (!s || !code || s.code === code) saveSession(null); }   // (another tab may sit in a newer room by now: its saved room is not this one's to forget)
  setUrlRoom(null);
  setState({ ...EMPTY_ROOM, view: 'title', invite: '', rejoin: '' });   // (CITY 1.0 OUT — THE STUCK JOIN: no invite / REJOIN offer survives the room it was for)
  release('room');
  if (reason && !solo) toast(reason, kind, 3500);
}

// THE LEAVE WITH NO SIGNAL (BUG HUNT, Dec 22): a write on a dead line never settles — LEAVE waited on the first one and never left. All its writes are QUEUED at
// once in the same order (the hand-off, then this phone's own node), waited for ≤ LEAVE_WAIT_MS, and the phone leaves; the queue is sent when the line is back
const LEAVE_WAIT_MS = 2500;
const settledSoon = p => Promise.race([p, new Promise(r => setTimeout(r, LEAVE_WAIT_MS))]);
export async function leaveRoom({ keepSeat = false, reason = null, heir: given = null } = {}) {
  const code = state.code;
  if (!code) return;
  const uid = state.uid;
  myConn = null;   // leaving: the self-heal must not write us back while the node goes
  leavingCode = code;
  if (roomLeft) roomLeft();
  want('leaving');
  const writes = [];
  const say = p => { writes.push(p); return p; };
  try {
    const others = Object.keys(state.players).filter(u => u !== uid);
    if (state.meta && state.meta.hostId === uid) {
      if (given || others.length) {
        const heir = given || nextHost({ players: state.players, presence: state.presence, exclude: uid });
        // (SHELL 2.0 B2 — the rules take a hand-off only to a live, online player (MAKE HOST's rule): an offline heir is refused — then this
        //  phone still leaves; the others claim the empty seat the usual way. THE ERRORS GROUP's add-on: nextHost picks ONLY a player online NOW
        //  (nobody online → no hand-off written); a refusal the rules still make (the heir's socket dropped in the instant) is EXPECTED — a quiet
        //  'hand-off refused: the heir is offline', never the re-publish alarm)
        if (heir) {
          expectRefusal(`${R(code)}/meta`, 'hand-off refused: the heir is offline');
          say(update(dbRef(`${R(code)}/meta`), { hostId: heir, hostBeat: serverTimestamp() }).catch(e => { console.info('hand-off refused: the heir is offline', e && e.message); }));
        }
      } else {
        // (CITY F — A QUEUED REPORT's PROOF: a report of this room still in the queue (/api down) — the room + its proof nodes are the server's
        //  only evidence: it is KEPT (this phone just leaves) and closed once the queue has answered — sweepKeptRooms, from profile/queue.js)
        //  (THE CARD + TAP FIX, Dec 1: never for a report the server already HOLDS checked — `sv`, the queue's 'too_soon' — its resend needs no room; a solo room
        //   left on its podium inside the 45 s gap used to stay open until the resend — profile/queue.js)
        if (loadQueue().some(x => x.code === code && !x.sv)) { keptRooms(KEPT.concat(code)); await settledSoon(say(update(dbRef(`${R(code)}/presence`), { [uid]: null }).catch(() => {}))); if (state.code === code) exitRoom(reason, 'info', { keepSeat, how: 'leave' }); return; }
        await settledSoon(say(closeRoom(code, isSoloMeta(state.meta)))); // last one out turns off the lights
        if (state.code === code) exitRoom(reason, 'info', { keepSeat, how: 'leave' });
        return;
      }
    }
    say(onDisconnect(dbRef(`${R(code)}/presence/${uid}`)).cancel().catch(() => {}));
    // (CITY PART 2 — THE REVIEW: a leaver's GAME VOTE goes first, in its own write — the rule wants the seat for a take-back; old rules refuse it quietly)
    if (state.gv && state.gv[uid]) { expectRefusal(`${R(code)}/gv/${uid}`, 'a leaver\u2019s game vote (rules without gv)', 8000, 'late-vote'); say(update(dbRef(R(code)), { [`gv/${uid}`]: null }).catch(() => {})); }
    say(update(dbRef(R(code)), { [`presence/${uid}`]: null, [`players/${uid}`]: null }));
    await settledSoon(Promise.all(writes));
  } catch (e) { console.warn('leave', e); }
  finally { Promise.allSettled(writes).then(() => release('leaving')); }
  if (state.code === code) exitRoom(reason, 'info', { keepSeat, how: 'leave' });
}

// SHELL 2.0 B2 — MAKE HOST (the owner, Nov 4 7:54 pm): the host hands the room to another player — IN THE ROOM (never mid-match), only to a
// player who is ONLINE (the rules check it too: meta/hostId takes a live, online, unkicked player). meta/hostBy says who handed it over, so
// every phone says it once (host.js#watchHand): "MIKE is the host now" · "YOU’RE THE HOST NOW". → true | a reason (a string)
export async function makeHost(uid, { inGame = false } = {}) {   // (inGame — HOLD'EM HE11: the host LEAVES THE TABLE mid-match, the game goes on)
  const code = state.code, P = state.players || {};
  if (!code || !state.meta || state.meta.hostId !== state.uid) return 'Only the host can do that.';
  if (state.meta.status === 'playing' && !inGame) return 'Not during a match — in the room.';
  if (!uid || uid === state.uid || !P[uid]) return 'They’re not in the room.';
  if (!isOnline(state.presence, uid)) return 'They’re offline — they need to be here.';
  try { await update(dbRef(`${R(code)}/meta`), { hostId: uid, hostBy: state.uid, hostBeat: serverTimestamp() }); return true; }
  catch (e) { return 'The room didn’t take it — try again.'; }
}

export async function kickPlayer(uid) {
  if (!state.code || uid === state.uid) return;
  await update(dbRef(R(state.code)), { [`kicked/${uid}`]: true, [`players/${uid}`]: null, [`presence/${uid}`]: null });
}

// LOCK THE DOOR (host): no new players with the hush word; everyone already in keeps their seat (the rules enforce it).
export async function setDoorLocked(on) {
  if (!state.code || !state.meta || state.meta.hostId !== state.uid) return;
  await update(dbRef(`${R(state.code)}/meta`), { locked: on ? true : null });
}

// (the seat watch's answer: another device of this profile took the seat → this one walks out)
const seatMoved = code => ({ code: to, here, uid }) => {
  if (state.code !== code) return;
  // (the SAME room: the other device is the same person sitting down — a host hands the room to it, never closes it as "the last one out"
  //  (its player node may not have reached this phone yet))
  leaveRoom({ keepSeat: true, heir: here ? uid : null, reason: here ? 'YOU MOVED TO YOUR OTHER DEVICE' : `YOU MOVED TO ROOM ${to} ON YOUR OTHER DEVICE` });
};
let seatArmed = null;   // the room whose seat watch runs with a profile (null: joined before the profile linked)
let pidHealed = null;   // the room whose seat link was healed once (the players listener)

export async function updateMyProfile(profile) {
  if (!state.code) return;
  // CITY I — THE LOST SEAT LINK (e2e-profiles' "room seats carry the profile id"): a profile that linked AFTER this phone joined had no seat —
  // the join's claim had no pid — and the rules refuse a pid on our player node until seats/{pid} is ours, so the pid never landed. Take the
  // seat now when no other live device holds it (no question mid-room: a conflict leaves the node without the pid, like a join without a
  // profile) + arm the seat watch the join couldn't.
  const mine = state.players && state.players[state.uid];
  //  (the profile can also land BETWEEN the join's takeSeat (no pid yet) and its writePlayer (the pid there): that write was refused too)
  if (mine && !mine.pid && myPid()) {
    const code = state.code;
    if (!(await seatConflict(code))) await takeSeat(code);
    if (state.code === code && seatArmed !== code) { seatArmed = code; unsubs.push(watchSeat(code, seatMoved(code))); }
  }
  await writePlayer(state.code, profile, state.players);
}

// Best effort: the rules allow it for the host, or anyone once the room is idle (no game for ROOM_IDLE_MS).
async function deleteRoom(code) {
  try { await closeRoom(code, isSoloMeta(state.meta)); } catch { /* not allowed / offline: the session is dropped anyway */ }
}

// An hour without a game (host.js tick): close it for everyone, or at least leave it ourselves.
let closing = false;
export async function closeIdleRoom() {
  const code = state.code;
  if (!code || closing) return;
  closing = true;
  await deleteRoom(code);
  if (state.code === code) exitRoom('ROOM CLOSED — NO GAME FOR AN HOUR', 'info');
  closing = false;
}

// (THE FIX PASS — S2: the stale-room sweep moved to the SERVER — api/_lib/room-sweep.js, hourly; the rules list no rooms to a phone)

// Used by the title screen to tell a player up front that an invite has expired.
export const roomExists = joining(async input => {
  const code = normalizeCode(input);
  if (!code) return false;
  try { return (await get(dbRef(`${R(code)}/meta/status`))).exists(); } catch { return true; } // unknown → let the join attempt decide
});
