// POST /api/report { code, matchId, snap? } — a finished match, reported by every phone in it (the host first; any
// participant can, so a host whose phone died doesn't lose the match for everyone). The server never trusts the
// numbers in the request: it reads the match from the room itself (rooms/{code}/game). Only when the room has
// already moved on (a rematch started) does it accept the reporter's snapshot, and then only if its placings agree
// with the room's game-night record (night/{matchId}). First valid report wins; every later one (retries, the other
// phones) just gets its own outcome back. → { ok, outcome | null, status }
// APP FIXES (Grok 2.2 — NO INVENTED MATCHES ON THE BOARD): a host writes rooms/{code}/game + night/{matchId} itself, so the room is
// only as honest as its host. Now: the night record must carry its `at` (the server's clock, the rules) and is always age-capped;
// only uids with a seat in the room (players/{uid}) are credited — never a name from night.n (+ since Dec 22 a leaver with his own node of the match); a snapshot (the room moved on) gives
// PLACINGS ONLY, from the night record (never a client's game blob — no records, no scores); CIPHER's results must agree with the
// players' own signed boards (re-graded from their guesses); and a uid with no profile is never given one here (each phone makes
// its own when it joins — js/profile/me.js).
// FR7-A's C1 (Nov 12 — THE REAL PLAYER COUNT): the XP a win / a 2nd place pays grows with the PLAYER COUNT, and that count came from
// host-written data (the night record's names on the snapshot path, game.participants on the room path) with no cap — one anonymous
// user wrote a 5,001-name record and took 30,089 XP (LEVEL 1 → 77) in ONE call. Now, on BOTH paths: a record naming more than
// MAX_REPORT_NAMES is refused before any work; the count paid on = the match's names that are REAL PLAYERS — a seat in the room
// (players/{uid}, which only that uid can write) or, for a player who left after the match, an account this server knows (uids/{uid} —
// server-written) — never above MAX_PLAYERS; a record with ONE real player is a SOLO run (the solo lane's small capped XP, never a
// win — and only for a game that plays solo). HOLD'EM (the dealer's own record), the dailies (a fixed XP a daily) and the solo lane
// (a fixed XP, 4 a day) never took a count from a phone.
import { withShow } from './_lib/catalog.js';   // (THE VAULT 1B: registers the server-only catalog + names only to owners)
import { readFileSync } from 'node:fs';
import { route, send, readBody, requireUser, clientIp, ApiError } from './_lib/http.js';
import { callBudget } from './_lib/budget.js';   // (THE FIX PASS — S3 b)
import { noteSeen } from './_lib/seen.js';
import { ref, val, emulated, adminPids, fb } from './_lib/fb.js';
import { createHash, randomBytes } from 'node:crypto';
import { jaywalkSolo, jaywalkMatch, setAntiCheat as setJwAntiCheat } from './_lib/jaywalk.js';
import { highriseSolo, highriseMatch, HIGHRISE_COUNTS, setAntiCheat as setHrAntiCheat } from './_lib/highrise.js';
import { freefallSolo, freefallMatch, FREEFALL_COUNTS } from './_lib/freefall.js';
import { sidewaysSolo, sidewaysMatch, sidewaysLive, sidewaysCalls, SIDEWAYS_COUNTS } from './_lib/sideways.js';   // (SIDEWAYS P4A — the solo run's proof node; its counting ON since THE GO-LIVE, Dec 6)   // (FREEFALL F4A — the solo run's proof node; its counting ON since THE GO-LIVE)
import * as KEPT from './_lib/bbrun.js'; import { isTester, isHidden, mayBePaid } from './_lib/gtest.js';   // (BOT BLITZ P4D: every run is kept while it is hidden · THE PRIVATE TEST's players)
import * as CC from './_lib/ccsolo.js'; import { ccsoloSolo, ccsoloMatch } from './_lib/ccsolo.js';   // (COAST CLEAR ANY TIME — ccStart + ccEnd below)
import * as GW from './_lib/glowany.js'; import { glowanySolo, glowanyMatch } from './_lib/glowany.js';   // (GLOW WORDS ANY TIME — gwStart + gwEnd below)
import * as BB from './_lib/botblitz.js'; import { botblitzSolo, botblitzMatch } from './_lib/botblitz.js';   // (BOT BLITZ P4A — the solo run's log replayed; its GO + its END come in through THIS function: bbStart + bbEnd)
import { overclockSolo, whyCode } from './_lib/overclock.js';   // (OC10 — THE SERVER GRADES OVERCLOCK SOLO: the solo run's proof node judged — its matches stay host-graded)
import { judgeMatch as judgeBorderline, BORDERLINE_COUNTS } from './_lib/borderline-match.js';   // (BORDERLINE MULTIPLAYER 2B — a match graded again from the players' own sealed picks)
import { loVerdict, loMatchId } from './_lib/lightsout.js';   // (LIGHTS OUT P1 — THE NETWORK SPIKE: the lockstep log's replay; judged, shown in the lab only)
import { goUids, firstGo, onTime, liveRetryMs, VERIFIED_SOLO } from '../js/core/proof.js';
import { liveOf as jaywalkLive } from '../js/games/jaywalk/director.js';   // (THE CONSOLE FIX: the live runs — PURE, the host's own rule)
import { scoreCalls as jaywalkCalls } from '../js/games/jaywalk/logic.js';   // (THE HELD WINNER: Call the Winner judged against who really won)
import { liveOf as highriseLive, scoreCalls as highriseCalls } from '../js/games/highrise/match.js';
import { liveOf as freefallLive, scoreCalls as freefallCalls } from '../js/games/freefall/match.js';   // (FREEFALL F4B: the match's live runs)
import { isOnline } from '../js/core/room-logic.js';
import { pidOf, payeeOf } from './_lib/profiles.js';
import { dedupePids } from '../js/core/progress.js';
import { applyMatch, wouldApply, needsRetry, mergeOutcomes, MIN_MATCH_GAP_MS } from './_lib/stats.js';
import { bumpPlayed } from './_lib/activity.js';
import { extractMatch, unreportable, REPORT_GAMES, DEALER_GAMES, SOLO_OK, prismVerify, prismQuitWin, loneExtras, loneHeld, SW_BOARD, BB_BOARD, soloEmpty } from '../js/core/match-report.js';
import { ocRegrade } from '../js/games/overclock/regrade.js';
import { ocBank } from './_lib/oc-banks.js';
import { GAMES, MAX_PLAYERS } from '../js/config.js';
import { regradeBoards, computeRoundResults } from '../js/games/cipher/logic.js';
import { holdemAction, clockNow } from './_lib/holdem-store.js';
import { timing } from './_lib/timing.js';

import { nightPoints, isAllTied, placingsOnly } from '../js/core/night.js';   // (B4: what a placing is worth on the game-night board — the ONE rule the host writes with)
const MAX_AGE_MS = 6 * 3600_000;
export const REPORT_MAX_AGE_MS = MAX_AGE_MS;   // (the phone's queue keeps an item at least this long — js/profile/queue.js)
const RESET_AT = 'progress/resetAt';   // (THE RESET EPOCH — api/_lib/reset.js stamps it)

let pulseCounts = null;
function loadPulseCounts() {
  if (pulseCounts) return pulseCounts;
  try {
    const m = JSON.parse(readFileSync(new URL('../data/pulse/manifest.json', import.meta.url), 'utf8'));
    pulseCounts = Object.fromEntries((m.songs || []).map(s => [s.id, s.counts || {}]));
  } catch (e) { console.warn('pulse manifest', e.message); pulseCounts = {}; }
  return pulseCounts;
}

// the night record's placings → a match with no numbers (the snapshot path) — PURE in core/night.js (B4: the unit tests reach it there)
export { placingsOnly };

// CIPHER: every round's results must agree with the boards the players signed (solved + rows, re-graded from the guesses)
export function cipherAgrees(game, boardsByRound, code) {
  for (const [r, res] of Object.entries(game.results || {})) {
    const boards = (boardsByRound && boardsByRound[r]) || {};
    const secret = game.sx && game.sx[r];
    if (!secret) return false;   // every round's word is kept (game.sx): a final without it can't be checked
    const g = { ...game, round: Number(r), secret };
    const want = computeRoundResults(g, regradeBoards(g, boards, code));
    for (const [uid, x] of Object.entries(res || {})) {
      const w = want[uid];
      if (!w || !!w.solved !== !!x.solved || (w.n || 0) !== (x.n || 0)) return false;
    }
  }
  return true;
}

/**
 * HE10 (Fable review A2 / B1 — THE RESULTS HOLE): which games this path may credit at all. NEVER a game THE SERVER DEALS ITSELF (HOLD'EM: its
 * result exists only from the dealer's own record — src 'dealer', api/_lib/holdem-store.js#reportMatch) and never a game that isn't
 * playable (a host could otherwise mint a win for a game nobody can start). On the LOCAL EMULATORS the frozen games' report checks keep
 * running behind the test switch `testReportAll` (server.test / progression.test / e2e-profiles set it — never honoured in production).
 */
export { DEALER_GAMES };
export async function reportableGame(id, uid = null, at = null) {
  if (typeof id !== 'string' || DEALER_GAMES.includes(id) || !REPORT_GAMES.includes(id)) return false;
  if (GAMES.some(g => g.id === id && g.playable)) return true;
  // JAYWALK H3 — THE OWNER'S LIVE TEST (HE8's rule, as the dealer's start — api/_lib/holdem-store.js#startOpen): a game BEING BUILT (`preview`)
  // is counted for THE OWNER alone (the reporter's uid → their profile id → ADMIN_PIDS; on the emulators also `testAdmins/{pid}`) — nobody
  // else can start it (config.js#isPlayable), and nobody else's report of it is ever counted
  if (uid && GAMES.some(g => g.id === id && g.preview && !g.playable)) {
    const owner = async u => { const pid = await pidOf(u); return !!pid && (adminPids().includes(pid) || (emulated() && !!(await val(`testAdmins/${pid}`)))); };
    if (await owner(uid)) return true;
    // BOT BLITZ P4D — THE PRIVATE TEST: a friend the owner's link let in opens THIS game's door for himself alone — never inside owner(): that one counts the guests of a room too
    if (await isTester(id, await pidOf(uid))) return true;
    // JAYWALK H4 — HIS GUESTS (HE8: "guests in his room play normally"): a match THE OWNER PLAYED IN counts for everyone in it — his own
    // proof node of THAT match in THAT room (only his phone can write it: the rules) is the yes; `at` = { code, matchId }
    if (at && PROOF_TREES[id]) {
      const trees = await Promise.all(PROOF_TREES[id](at.matchId).room.map(p => val(`rooms/${at.code}/${p}`)));
      for (const u of provenUids(id, trees)) if (u !== uid && (await owner(u))) return true;
    }
  }
  return emulated() && !!(await val('testReportAll'));
}

// (JAYWALK H3 + H4 — THE SERVER'S OWN RESULT: a SOLO run and a MATCH are counted ONLY from the server's replay of the players' proof nodes — api/_lib/jaywalk.js)
export { jaywalkSolo, jaywalkMatch };
// HIGH RISE S4A — the SAME two paths (api/_lib/highrise.js: its own node `hr`, its own judge). THE PROOF GAMES: the games a result of which
// exists ONLY from the server's replay of the players' proof nodes — { node (under rooms/{CODE}), solo, match }
export { highriseSolo, highriseMatch };
// (THE FIX PASS — M1: the pure lists live in ./_lib/trust-lists.js — re-exported here, every old import keeps working)
export { DROP_GUARD, PROOF_NODES, PROOF_PATHS, proofPaths, PROOF_TREES } from './_lib/trust-lists.js';
import { DROP_GUARD, PROOF_NODES, proofPaths, PROOF_TREES, FLAT_PROOF, GO_TREES, SOLO_PROOF } from './_lib/trust-lists.js';
/** THE BEFORE-LAUNCH PASS — HOST TRUST (docs/match-kit.md "HOST TRUST"): a host-graded match (DROP_GUARD) the server refuses is a 409
 *  'mismatch' + the quiet count logstats/wreck — and (the fresh-eyes review, H1) such a match of 2+ is NEVER paid from the snapshot path: its
 *  checks need its final game, and the night record's placings are the host's own */
export const PROOF_GAMES = Object.freeze({
  jaywalk: Object.freeze({ node: PROOF_NODES.jaywalk, solo: jaywalkSolo, match: jaywalkMatch, live: jaywalkLive, calls: jaywalkCalls }),
  highrise: Object.freeze({ node: PROOF_NODES.highrise, solo: highriseSolo, match: highriseMatch, live: highriseLive, calls: highriseCalls }),
  freefall: Object.freeze({ node: PROOF_NODES.freefall, solo: freefallSolo, match: freefallMatch, live: freefallLive, calls: freefallCalls }),
  sideways: Object.freeze({ node: PROOF_NODES.sideways, solo: sidewaysSolo, match: sidewaysMatch, live: sidewaysLive, calls: sidewaysCalls }),   // (SIDEWAYS P4A: the solo run · THE MATCH = 4B)   // (FREEFALL F4A: the solo run · F4B: THE MATCH + its live runs)
  // (OC10 — THE SERVER GRADES OVERCLOCK SOLO: the SOLO run only — `match: null`: a room match of 2+ stays HOST-GRADED, checked by the server's
  //  re-grade (DROP_GUARD — trust-lists.js#SOLO_PROOF names the hybrid))
  overclock: Object.freeze({ node: PROOF_NODES.overclock, solo: overclockSolo, match: null, live: null, calls: null }),
  ccsolo: Object.freeze({ node: PROOF_NODES.ccsolo, solo: ccsoloSolo, match: ccsoloMatch, live: null, calls: null }),   // (COAST CLEAR ANY TIME: SOLO only)
  glowany: Object.freeze({ node: PROOF_NODES.glowany, solo: glowanySolo, match: glowanyMatch, live: null, calls: null }),   // (GLOW WORDS ANY TIME: alone + a match, both from the words the server judged itself)
  botblitz: Object.freeze({ node: PROOF_NODES.botblitz, solo: botblitzSolo, match: botblitzMatch, live: null, calls: null }),   // (BOT BLITZ P4A: SOLO only — a record of two is refused: botblitzMatch)
});
// (THE FIX PASS — M1: a proof game missing here would be paid from the host's own game.results — for a solo run, the player's own claim. ONE
//  guard at load (the /api tests import this file) + tests/proof-lists.test.mjs over the pure lists: every VERIFIED_SOLO id in every list)
for (const id of VERIFIED_SOLO) if (!PROOF_GAMES[id] || !PROOF_TREES[id] || !(GO_TREES.has(id) || (SOLO_PROOF[id] && (PROOF_TREES[id]('m').go || []).includes(SOLO_PROOF[id]('m'))))) throw new Error(`THE FIX PASS — M1: the proof game ${id} is missing from report.js's proof lists`);   // (OC10: a SOLO_PROOF game's solo tree is a GO tree of its own)
/**
 * HIGH RISE S4A — THE SWITCH (api/_lib/highrise.js#HIGHRISE_COUNTS — ON since THE GO-LIVE, Nov 20; false = the one-line KILL SWITCH). OFF: a
 * run is JUDGED and NOTHING is awarded (processReport returns WOULD COUNT before any claim / credit). On the LOCAL EMULATORS a test sets
 * `testHighriseCounts` true OR false — either way, over the code's value (THE GO-LIVE: false keeps the kill switch's OFF path tested) —
 * never honoured in production (`emulated()`).
 */
export const highriseCounts = async () => { if (emulated()) { const t = await val('testHighriseCounts'); if (t === true || t === false) return t; } return HIGHRISE_COUNTS; };
/** FREEFALL F4A — THE SWITCH (api/_lib/freefall.js#FREEFALL_COUNTS — ON since THE GO-LIVE, Nov 28): the same rule, its own emulator flip `testFreefallCounts` */
export const freefallCounts = async () => { if (emulated()) { const t = await val('testFreefallCounts'); if (t === true || t === false) return t; } return FREEFALL_COUNTS; };
/** SIDEWAYS P4A — THE SWITCH (api/_lib/sideways.js#SIDEWAYS_COUNTS — ON since THE GO-LIVE, Dec 6): the same rule, its own emulator flip `testSidewaysCounts` */
export const sidewaysCounts = async () => { if (emulated()) { const t = await val('testSidewaysCounts'); if (t === true || t === false) return t; } return SIDEWAYS_COUNTS; };
/** BOT BLITZ P4A — THE SWITCH: api/_lib/botblitz.js#BOTBLITZ_COUNTS (a deploy) · `switches/botblitz` = false in the database (at once, no deploy) · the emulators' flip `testBotblitzCounts` */
export const botblitzCounts = async () => { if (emulated()) { const t = await val('testBotblitzCounts'); if (t === true || t === false) return t; } return BB.BOTBLITZ_COUNTS && (await val('switches/botblitz')) !== false; };
/** BORDERLINE MULTIPLAYER 2B — THE SWITCH (api/_lib/borderline-match.js#BORDERLINE_COUNTS): the same rule, its own emulator flip `testBorderlineCounts` */
export const borderlineCounts = async () => { if (emulated()) { const t = await val('testBorderlineCounts'); if (t === true || t === false) return t; } return BORDERLINE_COUNTS; };
/** the games behind a SWITCH → is its counting ON? · its board · its cards by their FEAT (the achievement's id → the feat's word — never an item's name: ITEM NAMES ONLY TO OWNERS) */
export const SWITCHED = Object.freeze(Object.assign(Object.create(null), {   // (no inherited key: 'constructor' is no game)
  highrise: Object.freeze({ counts: highriseCounts, board: 'highrise-solo', cards: Object.freeze([['above-the-clouds', 'clouds'], ['top-of-the-world', 'top']]) }),
  freefall: Object.freeze({ counts: freefallCounts, board: 'freefall-solo', cards: Object.freeze([['splashdown', 'harbor'], ['terminal-velocity', 'terminal'], ['rock-bottom', 'bottom']]) }),
  sideways: Object.freeze({ counts: sidewaysCounts, board: SW_BOARD, cards: Object.freeze([['gold-rush', 'goldrush'], ['shakedown', 'shakedown'], ['end-of-the-line', 'endofline']]) }),
  borderline: Object.freeze({ counts: borderlineCounts, board: null, cards: Object.freeze([]) }),   // (no board, no cards: XP + the streak only)
  botblitz: Object.freeze({ counts: botblitzCounts, board: BB_BOARD, cards: Object.freeze([]) }),   // (P6: THE FRESH BOARD — v7 runs only · THE CARDS PASS: its three cards)
}));
/** PURE — the WOULD-AWARD the phone is told while counting is OFF: the server's own judged row + what the counted path would have done.
 *  `row` = the server's result row { f, p, t, w, s, ft?, cut?, bad? } · `w` = stats.js#wouldApply's answer · `rec` = the board value */
export function wouldAward(row, w, rec, gid = 'highrise') {
  const SW = SWITCHED[gid] || SWITCHED.highrise;
  const r = row || {}, out = { floor: Math.max(0, Math.floor(Number(r.f) || 0)), ...(SW === SWITCHED.highrise ? { perfects: Math.max(0, Math.floor(Number(r.p) || 0)) } : {}), ...(SW === SWITCHED.botblitz ? { score: Math.max(0, Math.floor(Number(r.s) || 0)) } : {}), ...(SW === SWITCHED.sideways ? { corners: Math.max(0, Math.floor(Number(r.c) || 0)), perfects: Math.max(0, Math.floor(Number(r.p) || 0)) } : {}), cause: String(r.w || ''), ...(r.cut ? { cut: 1 } : {}) };   // (`perfects` is HIGH RISE's · SIDEWAYS: its corners + perfects)
  if (r.bad) return { ...out, skip: `refused (${r.bad})` };
  if (!w || w.skip) return { ...out, skip: (w && w.skip) || 'not counted' };
  const pb = (w.pbs || []).find(p => p.b === SW.board);
  // (the cards by their FEAT — never an item's name: ITEM NAMES ONLY TO OWNERS)
  const cards = SW.cards.filter(([a]) => (w.ach || []).some(x => (x && x.id ? x.id : x) === a)).map(([, f]) => f);
  // (S4B — "+0 XP" SAYS WHY: the day's XP is done — a solo run past THE SOLO LANE's SOLO_DAY_XP paid runs of the streak day (every solo
  //  game counts toward them: four JAYWALK runs use them up), or a room match past THE DAILY CEILING. `cap` → the line's "DAILY CAP")
  const cap = !(w.xp > 0) && (!!w.capped || !!(w.solo && w.solo.n > w.solo.max));
  return { ...out, xp: w.xp, streak: w.streak, best: !!pb, table: rec != null ? rec : null, cards, ...(w.solo ? { so: w.solo } : {}), ...(cap ? { cap: 1 } : {}) };
}

/**
 * FR7-A's C1 — THE REAL PLAYER COUNT (PURE). A match record may NAME at most MAX_REPORT_NAMES players (twice a full room — the join
 * cap is the client's, so a racing 9th seat still reports; a forged list is refused before the server does any work on it).
 * realPlayers: the names that count — seated in the room, or an account the server knows (a player who left after the match).
 * asSoloRow: what one real player alone is paid as — the solo lane's row (no win, no placing, no records, no award flags).
 */
export const MAX_REPORT_NAMES = MAX_PLAYERS * 2;
export { realPlayers, countReal } from './_lib/report-pure.js';   // (THE LOCKDOWN PASS: the pure count in its own module — the unit job installs nothing)
import { countReal } from './_lib/report-pure.js';
import { carryIfDue } from './_lib/sw-carry.js';
/** PURE: the uids a match's trees prove */
export function provenUids(gid, trees, goTrees = []) {
  const out = new Set();
  // (OC10 — a SOLO_PROOF game's solo proof tree (OVERCLOCK's `ocs`): a node counts only WITH its GO — the proof games' guard 1)
  for (const t of goTrees || []) if (t && typeof t === 'object') for (const u of goUids(t)) out.add(u);
  for (const t of trees || []) {
    if (!t || typeof t !== 'object') continue;
    // (THE PROOF PASS — THE SERVER's GUARD 1: in a GO tree (jw · hr) a node counts only WITH its GO — never a node of chunks alone (its
    //  GO gone with a deleted tree), never the tree's own stamp `t0`)
    if (GO_TREES.has(gid)) { for (const u of goUids(t)) out.add(u); continue; }
    if (FLAT_PROOF.has(gid)) { for (const u of Object.keys(t)) out.add(u); continue; }
    for (const per of Object.values(t)) if (per && typeof per === 'object') for (const u of Object.keys(per)) out.add(u);
  }
  return out;
}
/** PAY THE WINNER WHO LEAVES — PURE: when `uid` last wrote a node of his own in the match's trees (the rules hold `at` / `doneAt` to the server's now) | 0 */
export function lastWrite(gid, trees, uid) {
  let at = 0;
  for (const t of trees || []) {
    if (!t || typeof t !== 'object') continue;
    for (const n of FLAT_PROOF.has(gid) ? [t[uid]] : Object.values(t).map(per => per && typeof per === 'object' && per[uid])) if (n && typeof n === 'object') at = Math.max(at, Number(n.at) || 0, Number(n.doneAt) || 0);
  }
  return at;
}
/**
 * WHEN THE MATCH BEGAN (PURE — Dec 22 2026, XP, LEVELS + ACCOUNTS — BUG HUNT): `game/go` is the HOST's number and no rule bounds it, but the match's window
 * decides who is paid (ONE ACCOUNT, ONE ROOM: progress.js#overlaps) — a `go` of long ago took a guest's pay (his earlier match elsewhere "overlapped"), one in
 * the future let one account be paid in two rooms at once. So it is held to what the players' own phones prove: `first` = the server's stamp of the first
 * thing any of them did in it (a GO, a board's start, an answer) — never after it, never more than START_SLACK_MS before. Nothing known: within 3 h of the end.
 */
export const START_SLACK_MS = 5 * 60_000;
export function matchStart(go, first, at) {
  const g = Number(go) || 0, f = Math.min(Number(first) || 0, at);
  if (f > 0) return g > 0 ? Math.min(f, Math.max(g, f - START_SLACK_MS)) : f;
  return g > 0 ? Math.min(at, Math.max(g, at - 3 * 3600_000)) : at;
}
/** the first server stamp in a match's own trees (a board's `at` / `doneAt` — OVERCLOCK: a node a challenge; PRISM DROP: its start stamps, pst) | 0 */
export function firstWrite(gid, trees, stamps = null) {
  const st = Object.values(stamps && typeof stamps === 'object' ? stamps : {}).map(Number).filter(v => v > 0);
  if (st.length) return Math.min(...st);
  if (FLAT_PROOF.has(gid)) return 0;                                   // (one node a match, its `at` = the LAST write: it says nothing about the start)
  let first = Infinity;
  for (const t of trees || []) for (const per of Object.values(t && typeof t === 'object' ? t : {})) for (const n of Object.values(per && typeof per === 'object' ? per : {}))
    if (n && typeof n === 'object') for (const v of [n.at, n.doneAt]) if (Number(v) > 0) first = Math.min(first, Number(v));
  return Number.isFinite(first) ? first : 0;
}
/** OC10 — THE FRESH-EYES REVIEW, H1: `sv` (THE VERIFIED MARK — a counted play) comes ONLY from a match THE SERVER built (jwGame / jwMatchGame) —
 *  never from a room's own game blob: a host wrote `game.sv = 1` + a ghost participant and a self-graded OVERCLOCK run counted. Stripped here */
export const hostGame = g => (g && typeof g === 'object' && 'sv' in g ? (({ sv, ...rest }) => (void sv, rest))(g) : g);
/** a SOLO_PROOF tree with only the named players' nodes (the stamp kept) */
const onlyNamed = (t, names) => (t && typeof t === 'object' ? Object.fromEntries(Object.entries(t).filter(([k]) => k === 't0' || names.includes(k))) : t);
export const asSoloRow = row => ({ rank: (row && row.rank) || 1, win: false, solo: true, c: { p: 1 }, rec: {}, ...(row && row.sv === 1 ? { sv: 1 } : {}) });   // (THE PROOF PASS: + `sv` — a proof game's match with ONE real player: its run was the server's own replay → a verified solo run)

export async function processReport(uid, body, now = Date.now(), ip = '') {
  const code = String(body.code || '');
  const matchId = String(body.matchId || '');
  // (APP FIXES: any A–Z — a HUSH WORD uses every letter; the old random codes' alphabet (no I / O) refused rooms like MOON or COIN)
  if (!/^[A-Z]{4}$/.test(code) || !/^[a-z0-9]{3,16}$/.test(matchId)) throw new ApiError(400, 'bad_match');
  const key0 = `${code}_${matchId}`; let key = key0;
  const myPid = await pidOf(uid);
  if (myPid && ip) await noteSeen(myPid, ip, now);   // (CITY I — SECOND ACCOUNTS: the hashed address noted at a report — api/_lib/seen.js; never throws)
  let done = await val(`results/${key}`);
  // (BOT BLITZ P4A — the cheat review: a solo run has a record of its OWN (bbKey), read by its own player alone. Kept under the match's plain name, a host's run under the id of
  //  a match to come stood there first: that match was "already checked" and its winner got nothing)
  for (const own of [bbKey, ccKey, gwKey]) if (!done) { const b = await val(`results/${own(key0)}`); if (b && b.by === uid) { done = b; key = own(key0); } }   // (COAST CLEAR ANY TIME: the same, its own name)
  if (done && done.st === 'done') return { ok: true, status: done.pre ? 'before_reset' : 'done', outcome: myPid ? (done.o && done.o[myPid]) || null : null };
  // THE DROP A Group 0 (c) — THE LOST RUN: a match the server already VERIFIED and held for a resend (M4's 'retry') carries its checked extract
  // (`xs` — the server's own, server-only node): the resend credits from it, never from the room — a solo room closed by BACK TO THE CITY (or
  // any room gone in the meantime) can no longer lose that run
  // (BUG HUNT, Dec 22: + 'busy' — another phone's resend is being counted this moment (or its function died in the middle): the held extract is still there;
  //  this ignored it, read the room — already on its next match — and refused the phone for good. credit()'s own claim answers 425 'busy' or takes over)
  if (done && (done.st === 'retry' || done.st === 'busy') && typeof done.xs === 'string') {
    let x = null;
    try { x = JSON.parse(done.xs); } catch { x = null; }
    if (x && x.ex && x.ex.rows) {
      if (!x.ex.rows[uid]) throw new ApiError(403, 'not_in_match');
      // (BOT BLITZ P4D: THE DOOR is asked again when the run is COUNTED — turned off or removed since = not counted)
      if (x.ex.gid === 'botblitz' && !(await reportableGame('botblitz', uid))) { await KEPT.settled({ pid: (x.pids || {})[uid], key, st: 'shut' }); return { ok: true, status: 'would_count', outcome: { none: true, would: { off: 1 } } }; }
      if (x.ex.gid === 'ccsolo' && !(await reportableGame('ccsolo', uid))) return { ok: true, status: 'would_count', outcome: { none: true } };
      if (x.src === 'ticket' && !(await botblitzCounts())) return { ok: true, status: 'would_count', outcome: { none: true, would: { off: 1 } } };   // (THE SWITCH is asked when the run is COUNTED, never only when its log came)
      // (Dec 22: asked again, by the same rule — a card dropped or never played since is not written to: the match goes to the one its device is on now)
      const pids = { ...(x.pids || {}) };
      for (const [u, p] of Object.entries(pids)) if (!(done.o && done.o[p] && !done.o[p].skip)) { const to = await payeeOf(u, Number(x.at) || now); if (to) pids[u] = to; else if (!(await val(`profiles/${p}/n`))) delete pids[u]; }
      if (x.ex.gid === 'botblitz' && !(await mayBePaid('botblitz', pids[uid]))) { await KEPT.settled({ pid: pids[uid], key, st: 'shut' }); return { ok: true, status: 'would_count', outcome: { none: true, would: { off: 1 } } }; }   // (P4D: … and for the account that is paid)
      dedupePids(x.ex.rows, pids);
      return credit({ key, uid, myPid, ex: x.ex, pids, now, room: { code, meta: { hostId: x.mh || null, createdAt: x.mc || 0 }, win: x.win || null }, at: x.at, src: x.src || 'room' });
    }
  }

  // THE LOCKDOWN PASS — A4 fix 2 (THE SERVER REVIEW: /api/report read the whole `game` + `players` + `meta` — 8 MB in the probe — BEFORE its
  // first check, for ANY signed-in caller): the SMALL leaves first (the night record, the game's id + match id, the caller's own seat + its
  // own name on the record); a caller this match does not name — no seat, not on the night record, not a participant, no proof node of his
  // own — is refused before anything big is read. Every room path is read ONCE a call (rd — the proof tree was read twice). A caller refused
  // AFTER the big read is remembered for a minute (this uid + this match — refusedRead): the same answer, nothing read again.
  const memo = readMemo(), rd = memo.rd;
  const R0 = `rooms/${code}`;
  const again = await refusedRead.get(uid, key0, now);
  if (again) throw new ApiError(again.s, again.c, again.m);
  const [night, gid0, gm0, mySeat, myPart, resetAt] = await Promise.all([rd(`${R0}/night/${matchId}`), rd(`${R0}/game/id`), rd(`${R0}/game/matchId`), rd(`${R0}/players/${uid}`), rd(`${R0}/game/participants/${uid}`), val(RESET_AT)]);
  const inRoom0 = gm0 === matchId;
  // HE10 (A2 / B1): a dealer's game or a game nobody can start is never credited here — on either path (the room's game, the snapshot's night)
  for (const gid of [inRoom0 ? gid0 : null, night && night.g].filter(v => v != null)) {
    if (!(await reportableGame(gid, uid, { code, matchId }))) { if (gid === 'botblitz') await KEPT.settled({ pid: myPid, key: bbKey(key0), st: 'shut' }); throw new ApiError(409, 'not_reportable', DEALER_GAMES.includes(gid) ? 'The dealer reports this game itself.' : 'This game can’t be counted.'); }
  }
  // the night record is required, with its time (the server's clock): no record, no match; too old (or from the future), no match
  // (PD-6 — found by the solo XP line's e2e: a phone reports the moment its match ends; the host's `final` step writes the night record a beat
  //  later — a report that came first was refused for good (409), and that run was NEVER credited (SURVIVAL's solo top-outs every time). While
  //  the room's game IS this match, a missing record = still settling: 425, the queue retries (2, 4, 8 … s))
  if (!night && inRoom0) throw new ApiError(425, 'not_final', 'The match record is still being written.');
  if (!night || typeof night.at !== 'number') throw new ApiError(409, 'unverifiable', 'This match has no record in its room.');
  if (now - night.at > MAX_AGE_MS) throw new ApiError(409, 'too_old');
  if (night.at > now + 60_000) throw new ApiError(409, 'unverifiable', 'The match record is from the future.');
  // (THE LOCKDOWN PASS — A4: the caller must be one this match names — seated, on the night record, a participant, or a proof node of his own —
  //  before anything big is read)
  if (!(mySeat || (night && night.p && night.p[uid] != null) || (inRoom0 && myPart))) {
    const PG0 = PROOF_GAMES[(night && night.g) || (inRoom0 ? gid0 : null)] || null;
    if (!PG0 || (await rd(`${R0}/${PG0.node}/${matchId}/${uid}/go`)) == null) throw new ApiError(403, 'not_in_match');
  }
  // THE ONE DAY LINE (FR7 FIXES C — M1): a match is credited by its MATCH TIME — the server-stamped finish (night.at — the rules: === now),
  // clamped to ≤ now — and one that FINISHED BEFORE THE PROGRESS RESET is never paid in the new epoch: sealed done (never retried), the phone
  // told quietly ('before_reset' — no outcome, no message)
  const at = Math.min(night.at, now);
  if (night.g === 'botblitz') key = bbKey(key0); else if (night.g === 'ccsolo') key = ccKey(key0); else if (night.g === 'glowany' && Object.keys((await rd(`${R0}/gwb/${matchId}/p`)) || night.p || {}).length <= 1) key = gwKey(key0);   // (GLOW WORDS ANY TIME: a run alone; its matches keep the plain name. Who played = the SERVER's own list: the night's row is the host's to write, and two names would be two payments)
  // HIGH RISE S4A — THE SWITCH, asked ONCE (the fresh-eyes review: before the one earlier write a HIGH RISE match could reach)
  const hrOff = !!SWITCHED[night.g] && !(await SWITCHED[night.g].counts());   // (FREEFALL F4A: + FREEFALL — its own switch, the same path)
  if (Number(resetAt) > 0 && at < Number(resetAt)) {
    if (hrOff) return { ok: true, status: 'before_reset', outcome: null };   // (counting OFF: not even the sealed record)
    await claimTx(`results/${key}`, cur => (cur && cur.st === 'done' ? undefined : { st: 'done', at: now, pre: 1, by: uid, o: {} }));
    return { ok: true, status: 'before_reset', outcome: null };
  }
  // (THE LOCKDOWN PASS — A4: only now the big reads, for a caller the match names; a refusal from here on is remembered — refusedRead)
  const [game, players, meta] = await Promise.all([rd(`${R0}/game`), rd(`${R0}/players`), rd(`${R0}/meta`)]);
  return processRead({ uid, body, now, code, matchId, key, myPid, rd, R0, game, night, players, meta, at, hrOff }).catch(async e => {
    // (remembered only when the refused read was BIG — an honest match's whole tree is a few KB; a blob is what this stops re-reading)
    if (e instanceof ApiError && e.status !== 425 && e.status !== 429 && e.code !== 'slow_down' && (await readBytes(memo)) > REFUSED_BIG) await refusedRead.put(uid, key0, now, e).catch(() => {});
    throw e;
  });
}

/** THE LOCKDOWN PASS — A4: one read a path a report (the proof tree was read twice) → { rd(path), values() } */
function readMemo() {
  const M = new Map();
  return { rd: p => { let v = M.get(p); if (!v) { v = val(p); M.set(p, v); } return v; }, values: () => M.values() };
}
// THE LOCKDOWN PASS — A4: a refused BIG read, remembered a minute (this uid + this match): the warm instance's own copy + rl/rr_{hash} for the
// other instances (rl/ is pruned — api/_lib/prune.js); the same answer again, nothing re-read
export const REFUSED_MS = 60_000, REFUSED_BIG = 32 * 1024;
const readBytes = async memo => { let n = 0; for (const p of memo.values()) { const v = await p.catch(() => null); if (v != null) n += JSON.stringify(v).length; } return n; };
export const refusedRead = (() => {
  const M = new Map();
  const k = (uid, key) => createHash('sha256').update(`${uid}|${key}`).digest('hex').slice(0, 24);
  return {
    async get(uid, key, now) {
      const h = k(uid, key);
      let r = M.get(h);
      if (!r) { const v = await val(`rl/rr_${h}`).catch(() => null); if (v && typeof v === 'object') r = { at: Number(v.t) || 0, s: Number(v.s) || 409, c: String(v.c || 'unverifiable'), m: String(v.m || '') }; }
      return r && now >= r.at && now - r.at < REFUSED_MS ? r : null;
    },
    async put(uid, key, now, e) {
      const h = k(uid, key), r = { at: now, s: e.status, c: e.code, m: String(e.message || '').slice(0, 160) };
      M.set(h, r);
      if (M.size > 4000) for (const x of [...M.keys()].slice(0, 1000)) M.delete(x);
      await ref(`rl/rr_${h}`).set({ t: now, s: r.s, c: r.c, m: r.m });
    },
    forget() { M.clear(); },
  };
})();

/** THE LOCKDOWN PASS — A4: the report past its small checks (the caller named, the night record valid) — the big reads done once */
async function processRead({ uid, body, now, code, matchId, key, myPid, rd, R0, game, night, players, meta, at, hrOff }) {
  // (Dec 22: every account of this match = the card its device wore when it ENDED — profiles.js#payeeOf; each asked once)
  const cards = new Map(), payee = u => { let p = cards.get(u); if (!p) cards.set(u, p = payeeOf(u, at)); return p; };
  // (FR7-A's C1: a record naming more players than a room can ever hold is refused BEFORE anything is extracted from it)
  const inRoom = !!(game && game.matchId === matchId);
  let named = inRoom ? Object.keys(game.participants || {}) : Object.keys(night.p || {});
  if (named.length > MAX_REPORT_NAMES || Object.keys(night.p || {}).length > MAX_REPORT_NAMES) throw new ApiError(409, 'unverifiable', 'Too many players for one match.');
  let ex, src = 'room';
  // JAYWALK H3: a SOLO run (one name on the record, the reporter's) is counted from the SERVER's replay of their proof node — on both paths
  const PG = PROOF_GAMES[night.g] || null;   // (HIGH RISE S4A: + HIGH RISE — the same two paths, its own node + judge)
  // (THE JAYWALK ANTI-CHEAT PASS: the emulators' two-way flip `testJwAntiCheat` — false = THE HOLD + THE COPYCAT off for a suite whose bots are
  //  course-reading scripts; never honoured in production — fb.js#emulated)
  if (night.g === 'jaywalk' && emulated()) setJwAntiCheat((await val('testJwAntiCheat')) !== false);
  if (night.g === 'highrise' && emulated()) setHrAntiCheat((await val('testHrAntiCheat')) !== false);   // (THE HIGH RISE ANTI-CHEAT PASS — the same flip, its own name)
  // THE PROOF PASS — THE FRESH-EYES REVIEW (finding 2 — THE DROPPED LEADER): the HOST names the players (game.participants · night.p), and
  // at his `final` step he left the leader out — the leader's complete, on-time node sat in the tree and was never read; the host won. The
  // TREE says who played: every uid with an ON-TIME GO (the rules took that GO only from a seated, un-kicked player the game named AT GO —
  // nothing written later takes it back) is a player of this match, named at the end or not. And a SOLO run is one only when the tree
  // holds no other player's GO (naming himself alone, the host turned a match into "his solo run" and sealed everyone else out).
  const proofTree = PG ? (await rd(`${R0}/${PG.node}/${matchId}`)) || {} : null;
  // (OC10 — THE FRESH-EYES REVIEW, L6: a SOLO_PROOF game's tree (OVERCLOCK's `ocs`) counts only the GOs of the players the match names — a
  //  seated stranger's own GO written into it could otherwise turn an honest solo run into "a match" and have it refused)
  const goers = PG ? (g0 => goUids(proofTree).filter(u => onTime(proofTree[u], g0) && (!SOLO_PROOF[night.g] || named.includes(u))))(firstGo(proofTree)) : [];
  const jwSolo = !!PG && named.length === 1 && named[0] === uid && Object.keys(night.p || {}).length <= 1 && goers.every(u => u === uid);
  let jwGo = 0, judged = null, matchPlayed = null, gaveOne = null, matchGame = null, swSig = null, swRuns = null, ocScore = null, ocWhy = null;   // (ocScore — OC10: the total THE SERVER graded, an OVERCLOCK solo run)   // (swRuns — v12 KEEP CRASHED RUNS: every judged SIDEWAYS run's replay record — api/_lib/swrun.js)   // (swSig — SIDEWAYS FIX A: the judge's script signatures, logged at the count)   // (judged: the SERVER's own row of the reporter — THE SWITCH's answer reads it · matchPlayed: the uids the server's replay saw PLAY — a hop / a landed slab)
  const jwGame = async () => {
    const node = proofTree && proofTree[uid] !== undefined ? proofTree[uid] : await rd(`${R0}/${PG.node}/${matchId}/${uid}`);   // (A4: the tree is read once)
    const J = PG.solo({ code, matchId, uid, node, game, now, nightAt: night.at, kept: night.g === 'botblitz' && isHidden('botblitz') });   // (OC10: + the room's game (OVERCLOCK reads only the SERVER's own start stamps, game/ps) + the clock — the other games ignore them)
    // (OC10: a leaf still in the air when the report came — "still settling": the queue asks again; past LEAF_GRACE_MS the run is refused)
    if (J.v && J.v.wait) throw new ApiError(425, 'not_final', 'The run is still being sealed.');
    jwGo = (node && Number(node.go)) || 0;
    // (OC SOLO — BUG HUNT, Dec 22: THE ONE DAY LINE — a run's day is its LAST ANSWER's: its record can be written hours later (a phone asleep on the
    //  podium — or a run kept on purpose for a day without one). A minute for the last challenge's own screens)
    if (night.g === 'overclock' && node && node.c) { const last = Math.max(0, ...Object.values(node.c).map(L => Number(L && L.at) || 0)); if (last > 0) at = Math.min(at, last + 60_000); }
    judged = J.game.results[uid];
    if (night.g === 'botblitz') { const to = await payee(uid); if (to && !(await mayBePaid('botblitz', to))) { await KEPT.settled({ pid: to, key, st: 'shut' }); throw new ApiError(409, 'not_reportable', 'This game can’t be counted.'); } if (node) await KEPT.closed({ pid: to, key, node, J: J.v, W: J.v.seen, off: hrOff, now }); }   // (P4D: kept before it is counted: a refused one too)
    if (night.g === 'overclock') { ocScore = J.v && J.v.ok ? J.v.score : null; ocWhy = J.v && !J.v.ok ? whyCode(J.v.why) : null; }
    swSig = J.sig || null; swRuns = J.runs || null;
    if (!J.v.ok) console.warn(`${night.g} run refused`, `${code}_${matchId}`, J.v.why);
    else if (J.v.cut) console.warn(`${night.g} run cut`, `${code}_${matchId}`, J.v.cut.why, J.v.cut.tick);
    return J.game;
  };
  // JAYWALK H4: a MATCH is counted the same way — every named player's run replayed from their own proof node (the course + tick 0 from
  // THE FIRST GO): nothing the host wrote is read, so the placings need no second opinion — on both paths
  const jwMatch = !!PG && !!PG.match && !jwSolo;   // (OC10: OVERCLOCK proves its SOLO runs only — a room match stays host-graded)
  const jwMatchGame = async uids => {
    const all = [...new Set([...uids, ...goers])];   // (… the named + everyone the tree proves started on time)
    if (all.length > MAX_REPORT_NAMES) throw new ApiError(409, 'unverifiable', 'Too many players for one match.');
    named = all;
    const M = PG.match({ code, matchId, uids: all, nodes: proofTree, game, meta });   // (HIGH RISE FUN PASS A: + the room's game + meta — the match's own row, api/_lib/highrise.js#matchWant; the other games ignore them)
    if (!M.game) throw new ApiError(409, 'unverifiable', `This match has no proof (${M.why}).`);
    jwGo = M.game.playAt;
    judged = M.game.results[uid] || null; matchPlayed = new Set(M.played || []); if (M.gave) gaveOne = new Set(M.gave); matchGame = M.game; swSig = M.sig || null; swRuns = M.runs || null;
    for (const [u, r] of Object.entries(M.game.results)) if (r.bad || r.cut) console.warn(`${night.g} match run`, `${code}_${matchId}`, u, r.bad || 'cut');
    return M.game;
  };
  // THE CONSOLE FIX (Nov 20 — docs/match-kit.md "A LIVE PROVEN RUN IS NEVER TAKEN AWAY BY THE HOST"): a modified host wrote `final` (or
  // moved the room on) while a rival's run was still LIVE, then reported — the replay cut that run where its phone had been stopped. Now
  // no proof match is counted while any on-time run in it is still live (no `e`, its proof moved within the idle-out, the cap not passed —
  // core/proof.js#liveGoers, the honest host's own rule; read from the players' own nodes + presence, nothing the host writes): 425 +
  // retryAfter, the queue asks again (profile/queue.js — 'still_live' never runs out of tries); the cap ends every wait.
  const holdLive = async () => {
    if (!PG || !PG.live || !goers.length) return;
    const pres = await rd(`${R0}/presence`);
    const online = Object.fromEntries(goers.map(u => [u, isOnline(pres, u)]));
    const L = PG.live({ code, matchId, tree: proofTree, now, online });
    if (L.uids.length) throw new ApiError(425, 'still_live', 'A run of this match is still going — it counts the moment it ends.', { retryAfter: liveRetryMs(L.until, now) });
  };
  if (game && game.matchId === matchId) {
    if (game.phase !== 'final') throw new ApiError(425, 'not_final', 'The match is still running.');
    if (jwMatch) await holdLive();
    if (!(jwMatch && goers.includes(uid)) && (!game.participants || !game.participants[uid])) throw new ApiError(403, 'not_in_match');   // (a proof match: a player the tree proves may report, named or not)
    if (game.id !== night.g) { if (DROP_GUARD.includes(night.g)) await wreck(key, uid, now, 'the game', hrOff); throw new ApiError(409, 'mismatch', 'The match doesn’t match its record.'); }
    if (jwMatch && game.unproven) throw new ApiError(409, 'unverifiable', 'This match was played without its proof.');
    try { ex = extractMatch(jwSolo ? await jwGame() : jwMatch ? await jwMatchGame(Object.keys(game.participants)) : hostGame(game), { pulseCounts: loadPulseCounts() }); } catch (e) { if (e instanceof ApiError) throw e; throw new ApiError(409, 'unverifiable', e.message); }
    // the placings the host computed must be the night record's
    // (SHELL 2.0 B1 — THE SOLO LANE: a room of one earns no night points — the host writes 0)
    // (HOLD'EM IN THE CITY — B4: a FULL TIE is a draw — 2 each (core/night.js#nightPoints); a phone still on the code before B4 wrote 3 each —
    //  accepted too, so no result is lost while the room updates)
    const ranks = Object.entries(ex.rows).map(([u, r]) => ({ uid: u, rank: r.rank })), want = nightPoints(ranks, { solo: ex.solo });
    const old = !ex.solo && isAllTied(ranks) ? Object.fromEntries(ranks.map(r => [r.uid, 3])) : null;
    const same = w => ranks.every(r => (w[r.uid] || 0) === ((night.p || {})[r.uid] || 0));
    const agree = jwMatch || ((same(want) || (old && same(old))) && Object.keys(night.p || {}).every(u => ex.rows[u]));
    if (!agree) { if (DROP_GUARD.includes(game.id)) await wreck(key, uid, now, 'placings', hrOff); throw new ApiError(409, 'mismatch', 'The placings don’t match the room.'); }
    if (game.id === 'cipher' && !cipherAgrees(game, await rd(`${R0}/boards/${matchId}`), code)) throw new ApiError(409, 'mismatch', 'The results don’t match the players’ boards.');
    // THE BEFORE-LAUNCH PASS — HOST TRUST: the host-graded games' results against the players' OWN signed data (a refusal = a sealed wreck)
    // (a scripted UI E2E's hand-made finals — e2e-profiles' podiums — on the LOCAL EMULATORS only: never honoured in production)
    const trustOff = emulated() && (await val('testHostTrustOff')) === true;
    if (game.id === 'prism' && !trustOff) {
      // (the boards: only each player writes theirs, bounded by the play clock — SCORE RUSH capped at them + past THE RUSH BOUND loses its
      //  place; BATTLE / SURVIVAL: a live board put out refuses the match — match-report.js#prismVerify)
      // (THE HARDENING PASS — B1: + the SERVER's own start stamps (pst/{match} — prismStart below): each board's life is timed by the server)
      const P = prismVerify(game, await rd(`${R0}/prism/${matchId}`), await rd(`${R0}/pst/${matchId}`));
      if (P.bad) await wreck(key, uid, now, `prism: ${P.bad}`);
      if (P.capped.length || P.voided.length) console.warn('prism rush corrected', key, 'capped', P.capped.join(','), 'past the bound', P.voided.join(','));
      if (P.game !== game) { try { ex = extractMatch(P.game, { pulseCounts: loadPulseCounts() }); } catch (e) { throw new ApiError(409, 'unverifiable', e.message); } }
    }
    if (game.id === 'overclock' && !trustOff && !jwSolo) {   // (OC10: a SOLO run is the server's own grade — jwGame above; a room match is re-graded)
      // (THE SERVER's RE-GRADE — js/games/overclock/regrade.js: every challenge rebuilt from the seed + the deal + the sealed picks + the boards)
      const [ocTree, sealTree] = await Promise.all([rd(`${R0}/oc/${matchId}`), rd(`seal/${code}/oc/${matchId}`)]);
      const R = ocRegrade(game, { oc: ocTree || {}, seal: sealTree || {}, bank: ocBank });
      if (!R.ok) await wreck(key, uid, now, `overclock: ${R.why}${R.ci != null ? ` (challenge ${R.ci + 1})` : ''}`);
    }
    if (game.id === 'borderline') {
      // (BORDERLINE MULTIPLAYER 2B: every question dealt again, every sealed pick graded again; + who really answered: only they are paid, a leaver too — the `matchPlayed` filter below)
      const [marks, seal] = await Promise.all([rd(`${R0}/bl/${matchId}`), rd(`seal/${code}/bl/${matchId}`)]), J = judgeBorderline(game, { marks, seal });
      if (!J.ok) await wreck(key, uid, now, `borderline: ${J.why}`, hrOff);
      matchPlayed = J.played; gaveOne = J.gave;   // (BORDERLINE THE ANSWER, Dec 26: one real answer and he COUNTS as a player, so whoever stays is paid; the paid rows keep the third)
    }
  } else if (jwSolo) {
    // (the room moved on — HOP AGAIN started the next run: this run's proof node is still there (the next start keeps it) → the same replay)
    // (OC SOLO — BUG HUNT, Dec 22: a leaf still in the air — PLAY AGAIN tapped at once on a slow line — is "ask again" here too, never a refusal for good)
    try { ex = extractMatch(await jwGame(), {}); } catch (e) { if (e instanceof ApiError) throw e; throw new ApiError(409, 'unverifiable', e.message); }
    src = 'proof';
  } else if (jwMatch) {
    // (the room moved on — a rematch: the finished match's proof nodes are still there (a start keeps the last match's) → the same replay
    //  for EVERYONE the night record names; a report landing after the rematch still credits them all)
    if (!goers.includes(uid) && !(night.p && Object.prototype.hasOwnProperty.call(night.p, uid))) throw new ApiError(403, 'not_in_match');
    await holdLive();   // (THE CONSOLE FIX: the room moved on mid-match — a held phone is still playing its run out)
    try { ex = extractMatch(await jwMatchGame(Object.keys(night.p || {})), {}); } catch (e) { if (e instanceof ApiError) throw e; throw new ApiError(409, 'unverifiable', e.message); }
    src = 'proof';
  } else if (body.snap && typeof body.snap === 'object' && body.snap.matchId === matchId) {
    // the room moved on (a rematch): the PLACINGS from the night record only — never a client's game blob
    if (!(night.p && Object.prototype.hasOwnProperty.call(night.p, uid))) throw new ApiError(403, 'not_in_match');
    // THE BEFORE-LAUNCH PASS — HOST TRUST (the fresh-eyes review, H1): a host-graded match of 2+ is never paid from the placings alone —
    // the checks above need its final game (the honest phones report the moment it ends; the honest host's move-on waits for its own
    // report — host.js#settleFinal). A solo run is its own host.
    if (DROP_GUARD.includes(night.g) && Object.keys(night.p || {}).length >= 2) await wreck(key, uid, now, 'the snapshot (moved on before any report)', hrOff);
    ex = placingsOnly(night); src = 'snap';
  } else {
    throw new ApiError(409, 'unverifiable', 'This match can’t be checked against its room any more.');
  }
  // FR7 FIXES B — A SEAT IS NOT A PLAY: the uids this match's own nodes prove (null = a game with no proof here: the seat rule as before)
  let proven = null, there = null, proofs = [];   // (`there` — BORDERLINE alone: who counts as a player of this match; null = `proven` says it)
  if (PROOF_TREES[ex.gid]) {
    const T = PROOF_TREES[ex.gid](matchId);
    const trees = await Promise.all([...T.room.map(p => rd(`${R0}/${p}`)), ...T.seal.map(p => rd(`seal/${code}/${p}`))]);
    const goTrees = await Promise.all((T.go || []).map(p => rd(`${R0}/${p}`)));   // (OC10 — the SOLO_PROOF tree)
    proofs = trees;
    proven = provenUids(ex.gid, trees, SOLO_PROOF[ex.gid] ? (jwSolo ? goTrees.map(t => onlyNamed(t, named)) : []) : goTrees);   // (OC10 — L6: the named players' solo nodes only · OC SOLO, Dec 22: and only for a SOLO run — its judge reads it. In a match a solo GO proved a play nobody judged)
    // (REVIEW FIX A — MUST 3 + THE PROOF PASS: a MATCH of a proof game counts a player only with a MOVE in the server's own replay — a
    //  landed slab (HIGH RISE), a hop (JAYWALK): a GO alone is not a play)
    if (gaveOne) there = new Set([...proven].filter(u => gaveOne.has(u)));
    if (matchPlayed) proven = new Set([...proven].filter(u => matchPlayed.has(u)));
    // (THE CONSOLE FIX — Group 2, THE DROPPED LEADER for the HOST-GRADED games (the proof pass closed it for JAYWALK + HIGH RISE): the
    //  host names the players at the start (host.js — never changed in a match) and the rules take a board only from one of them; at his
    //  `final` he left the leader out of the list + the night record → the leader's own board proves he played: never counted that way)
    if (DROP_GUARD.includes(ex.gid)) { const names = new Set(named); for (const u of proven) if (!names.has(u)) { await wreck(key, uid, now, 'a dropped player', hrOff).catch(() => {}); throw new ApiError(409, 'mismatch', 'A player of this match is missing from its result.'); } }   // (THE FRESH-EYES REVIEW: seated or not — deleting the leader's seat too slipped past)
  }
  const playedIt = u => !proven || proven.has(u), countsIt = u => (there ? there.has(u) : playedIt(u));
  // credit only uids with a SEAT in the room (players/{uid}) — a name in night.n is not a player — AND (FR7 FIXES B) their own proof
  // (THE CONSOLE FIX — THE TREE SAYS WHO PLAYED, the seat too: in a PROOF match a player the server's own replay saw PLAY is credited
  //  seated or not — the host KICKED the leader mid-run (his phone plays the run out now: room.js#runHoldDone) and the seat check took
  //  the win away all the same. A seat alone still never makes a player.)
  // (PAY THE WINNER WHO LEAVES (Ben, Dec 22 — docs/profiles.md "THE LEAVER IS PAID"): the HOST-GRADED games too — in a room match a named player
  //  whose seat is gone (he left, or was kicked) keeps his row when the server knows his account AND he has his own node of THIS match in THIS
  //  room (`proven` — the rules took that node only from his own seated phone while the match was played). What he gets is the final result's own
  //  row, every check above passed. The row says so (`lv` = when he last wrote his board): it never stands in the way of the match he went on to —
  //  core/progress.js#matchStep; BATTLE / SURVIVAL: never a win for one who had quit — match-report.js#prismQuitWin)
  const seated = u => !!(players && players[u]), leavers = {};
  if (inRoom && !ex.solo && proven && DROP_GUARD.includes(ex.gid)) await Promise.all(Object.keys(ex.rows).filter(u => !seated(u) && proven.has(u)).map(async u => { const p = await payee(u); if (p) leavers[u] = p; }));
  if (Object.keys(leavers).length) {
    // (ONE PROFILE, ONE SEAT: his other device still sits here and played → that seat's row is the one that counts, as before he left)
    const here = new Set((await Promise.all(Object.keys(ex.rows).filter(u => seated(u) && playedIt(u)).map(u => payee(u)))).filter(Boolean));
    // (`lv`: two devices of one profile, both gone → the later of the two)
    const lv = {};
    for (const [u, p] of Object.entries(leavers)) lv[p] = Math.max(lv[p] || 0, Math.min(lastWrite(ex.gid, proofs, u) || at, at));
    for (const [u, p] of Object.entries(leavers)) if (here.has(p) || (ex.gid === 'prism' && prismQuitWin(game, ex.rows[u], at - lv[p]))) delete leavers[u]; else ex.rows[u].lv = lv[p];
  }
  const seatOk = u => seated(u) || !!leavers[u] || (jwMatch && !!matchPlayed && matchPlayed.has(u));
  for (const u of Object.keys(ex.rows)) if (!seatOk(u) || !playedIt(u)) delete ex.rows[u];
  if (!ex.rows[uid]) throw new ApiError(403, 'not_in_match');
  // FR7-A's C1 — THE REAL PLAYER COUNT: what a win / a place pays grows with the player count, so the count is the match's REAL players
  // (never the length of a host-written list): seated in the room, or — a player who left after the match — an account the server
  // knows; never above a full room. ONE real player = a solo run: the solo lane's row (no win), only for a game that plays solo.
  // (decision 6: a leaver = an account the server knows AND their own node of THIS match in THIS room — report.js#PROOF_PATHS)
  const known = {};
  await Promise.all(named.filter(u => !(players && players[u])).map(async u => {
    if (!(await payee(u))) return;
    if (proven) { if (countsIt(u)) known[u] = true; return; }
    for (const p of proofPaths(ex.gid, matchId, u)) if ((await rd(`${R0}/${p}`)) != null) { known[u] = true; return; }
  }));
  // (FR7 FIXES B: a name without its own proof is dropped BEFORE the count — one real player left = the solo rule, as before)
  // (THE LOCKDOWN PASS — A3: only names WITH A PROFILE count, each profile once — countReal)
  const namedPids = {};
  await Promise.all(named.filter(countsIt).map(async u => { const p = await payee(u); if (p) namedPids[u] = p; }));
  const real = countReal(named.filter(countsIt), players, known, namedPids);
  if (real < 2 && !ex.solo) {
    if (!SOLO_OK[ex.gid]) throw new ApiError(409, 'unverifiable', 'This match had no second player.');
    // (FREEFALL LONE ROOM, Dec 2 — the owner: a proof game's lone PROVEN run keeps what a solo cartridge run earns — its per-run board, THE
    //  AVERAGE, the replay's cards (match-report.js#LONE_RUN, an explicit list); `lr` = THE DAILY CEILING still applies (core/progress.js#matchStep).
    //  Its HELD run's /admin row is a solo run's (loneHeld). Every other game's lone room: the bare solo row, as before.)
    ex.rows = { [uid]: { ...asSoloRow(ex.rows[uid]), ...(loneExtras(ex.gid, ex.rows[uid], matchGame && matchGame.results ? matchGame.results[uid] : null) || {}) } };
    ex.rejected = ex.rejected.map(r => (r && r.uid === uid ? loneHeld(ex.gid, r) : r));
    // (OC SOLO — BUG HUNT, Dec 22: nothing played is nothing played here too — a run with a ghost beside its name never met the solo judge, and paid)
    if (SOLO_PROOF[ex.gid] && inRoom && soloEmpty(game, uid)) ex.rows[uid].empty = 1;
    ex.solo = true;
  }
  ex.n = ex.solo ? 1 : Math.min(MAX_PLAYERS, real);
  // THE HELD WINNER (FREEFALL WRAP — match-report.js#heldWinners): who takes the win is a counted row of a real match; + CALL THE WINNER judged
  // against them (the server's own nodes) — the night's record follows once the match is counted (credit → held.js#passNight)
  if (ex.hw) {
    ex.hw.w = ex.hw.w.filter(u => ex.rows[u] && ex.rows[u].win);
    if (ex.solo || !ex.hw.w.length) delete ex.hw; else ex.hw.calls = PG.calls(matchGame, proofTree, matchGame.results, ex.hw.w);
  }
  // THE FIX PASS — S4 (the owner's call): OVERCLOCK's ONE public board (overclock-quick) takes ROOM matches with 2+ VERIFIED players only —
  // a SOLO QUICK run is the player its own host (the self-graded types, the order he picks): it still plays + pays XP as ever, never a row
  // (OC10 — THE SERVER GRADES OVERCLOCK SOLO: … unless THE SERVER graded it — a VERIFIED solo run (`sv`) is a counted play and keeps its row;
  //  ocRunPlausible's bound stays the SECOND check — match-report.js#overclockExtra)
  if (ex.gid === 'overclock' && ex.n < 2) for (const u of Object.keys(ex.rows)) if (ex.rows[u] && ex.rows[u].rec && ex.rows[u].sv !== 1) delete ex.rows[u].rec['overclock-quick'];
  // (OC10: the score THE SERVER graded rides the outcome — the solo end screen shows it, never the phone's own sum)
  if (ocScore != null && ex.gid === 'overclock' && ex.rows[uid] && ex.rows[uid].sv === 1) ex.rows[uid].sc = ocScore;
  if (ex.gid === 'botblitz' && ex.rows[uid] && judged && !judged.bad) ex.rows[uid].sc = judged.s;   // (BOT BLITZ P4A: the number THE SERVER replayed)
  if (ocWhy && ex.gid === 'overclock' && ex.rows[uid]) ex.rows[uid].nc = ocWhy;   // (OC SOLO — BUG HUNT, Dec 22: why it is not counted — the end screen's one line)

  // (a uid with no profile is never given one here — it isn't counted: each phone makes its own profile when it joins)
  const pids = {};
  await Promise.all(Object.keys(ex.rows).map(async u => { const pid = await payee(u); if (pid) pids[u] = pid; }));
  // (LOBBY FIXES — ONE PROFILE, ONE SEAT: two seats of one profile in a match are credited ONCE — the WORSE placing, so a second
  //  device never farms a better one; the match's window goes with it — ONE ACCOUNT, ONE ROOM: progress.js#overlaps)
  dedupePids(ex.rows, pids);
  const goHost = game && game.matchId === matchId ? Number(game.go) || 0 : 0;
  const first = jwGo || (goHost && !ex.solo ? firstWrite(ex.gid, proofs, ex.gid === 'prism' ? await rd(`${R0}/pst/${matchId}`) : null) : 0);
  const win = { c: code, s: jwGo || goHost ? matchStart(goHost, first, night.at) : night.at, e: night.at };   // (a JAYWALK run began at its GO · Dec 22: the host's `go` held to the players' own first stamp)
  // HIGH RISE S4A — THE SWITCH, OFF (until go-live): the run was JUDGED — the proof node replayed, every check above passed — and NOTHING
  // is awarded: no claim on results/, no pstats, no profile, no board row, no card, no streak day (credit() is never reached). The answer
  // says what the counted path WOULD have done — the SAME pure step on a copy (stats.js#wouldApply, reads only).
  if (hrOff && SWITCHED[ex.gid]) {
    const w = await wouldApply(key, ex, pids, uid, now, { code, meta, win }, at).catch(e => ({ skip: `error (${(e && e.message) || e})` }));
    const rec = ex.rows[uid] && ex.rows[uid].rec ? ex.rows[uid].rec[SWITCHED[ex.gid].board] : null;
    return { ok: true, status: 'would_count', outcome: { none: true, would: wouldAward(judged, w, rec, ex.gid) } };
  }
  if (swSig) ex.sig = swSig;   // (SIDEWAYS FIX A — THE SIGNATURE LOG: written once the run is counted — api/_lib/swsig.js)
  // v12 — KEEP CRASHED RUNS: every judged SIDEWAYS run that reaches the count (counted, held or refused — never while THE SWITCH is off: then
  // nothing is written) keeps its replay record 7 days — a log, never the count
  if (swRuns) await import('./_lib/swrun.js').then(K => K.recordRuns({ key, runs: swRuns, pidOf: payee, now })).catch(e => console.warn('swrun', key, (e && e.message) || e));
  return credit({ key, uid, myPid, ex, pids, now, room: { code, meta, win }, at, src });
}

/** (THE BEFORE-LAUNCH PASS — HOST TRUST) a refused host-graded match: the quiet count logstats/wreck, then 409 — never sealed (the fresh-eyes
 *  review, M3: a refusal a modified RIVAL can cause must stay a plain answer, never final for everyone) */
async function wreck(key, uid, now, why, off = false) {
  console.warn('host-graded match refused', key, why);
  if (off) throw new ApiError(409, 'mismatch', 'The results don’t match the players’ own boards.');   // (its SWITCH is off: nothing is written, not even the count)
  await ref('logstats/wreck').transaction(cur => ({ n: ((cur && cur.n) || 0) + 1, last: now })).catch(() => {});
  throw new ApiError(409, 'mismatch', 'The results don’t match the players’ own boards.');
}
/** SIDEWAYS — THE RED CLOUD (found in its match E2E — one phone of three got a 500): a CLAIM on results/{key}. Two phones of one match
 *  reporting at once in ONE server process (the emulator's serve.mjs; a warm Vercel instance takes concurrent calls too) share one database
 *  client: the claim-holder's own `results/{key}.set(…)` (its `done` / `retry`) ABORTS the other phone's claim still in flight on that node —
 *  the SDK rejects it with Error('set'). That only means another processor wrote the node: read it as it stands now and answer like a claim
 *  that did not commit (done → done + this phone's outcome · otherwise busy) — never a 500. Any other failure is thrown as before. */
export async function claimTx(path, fn) {
  try { return await ref(path).transaction(fn); }
  catch (e) { if (e && e.message === 'set') return { committed: false, snapshot: await ref(path).once('value') }; throw e; }
}
/** the verified match → the players' stats (one processor at a time; M4's resend keeps the checked extract — THE DROP A Group 0 (c)) */
async function credit({ key, uid, myPid, ex, pids, now, room, at, src }) {
  const { code, meta, win } = room;
  // one processor at a time (a stuck claim expires); pstats/m keeps it exactly-once even if two overlap
  const claim = await claimTx(`results/${key}`, cur => {
    if (cur && cur.st === 'done') return undefined;
    if (cur && cur.st === 'busy' && now - (cur.at || 0) < 30_000) return undefined;
    return { st: 'busy', at: now, by: uid, ...(cur && cur.o ? { o: cur.o } : {}), ...(cur && cur.xs ? { xs: cur.xs } : {}) };   // (M4: the outcomes of an earlier try are kept — + its checked extract)
  });
  if (!claim.committed) {
    const cur = claim.snapshot.val();
    if (cur && cur.st === 'done') return { ok: true, status: 'done', outcome: myPid ? (cur.o && cur.o[myPid]) || null : null };
    throw new ApiError(425, 'busy', 'Already being counted.');
  }

  const tried = claim.snapshot.val() || {};
  // (Dec 22: a player still waiting whose card is gone since — the match goes to the card his device is on now — never keeps the result open)
  if (tried.o) { const now1 = new Set(Object.values(pids)); for (const [p, o] of Object.entries(tried.o)) if (o && o.skip && !now1.has(p)) delete tried.o[p]; }
  const outcomes = mergeOutcomes(tried.o, await applyMatch(key, ex, pids, now, { code, meta, win }, at, tried.o));
  // (JAYWALK SEASONS 2 — a run THE HOLD kept: its OWN player's outcome says so (`hd`) — the end screen's YOUR SCORE IS BEING CHECKED)
  for (const r of ex.rejected) if (r && r.v === 'held' && outcomes[pids[r.uid]] && !outcomes[pids[r.uid]].skip) outcomes[pids[r.uid]].hd = 1;
  // THE ONE DAY LINE (FR7 FIXES C — M4): a player skipped by the 45 s gap (two queued matches flushed seconds apart) or a transaction that didn't
  // commit is NOT sealed done — the result waits ('retry', the outcomes so far kept) and the phone is told 425 + retryAfter; the next try credits
  // the rest (the credited ones skip as 'counted' — exactly once by pstats m/{key})
  if (needsRetry(outcomes)) {
    // (THE DROP A Group 0 (c): + the checked extract — the resend needs no room)
    const xs = tried.xs || JSON.stringify({ ex, pids, at, win: win || null, mh: (meta && meta.hostId) || null, mc: (meta && meta.createdAt) || 0, src });
    await ref(`results/${key}`).set({ st: 'retry', at: now, g: ex.gid, by: uid, o: outcomes, xs });
    throw new ApiError(425, 'too_soon', 'Counting it in a moment.', { retryAfter: MIN_MATCH_GAP_MS + 2000 });
  }
  if (!tried.o) await bumpPlayed(ex.gid, now).catch(e => console.warn('activity', e && e.message));
  // (FREEFALL GO-LIVE — THE HELD LIST: a row THE HOLD kept off waits on /admin for the owner's RELEASE / REJECT — api/_lib/held.js; written
  //  BEFORE the seal: a failure fails the report and the resend writes it — once each — never a held run lost behind a sealed `done`)
  if (ex.rejected.some(r => r && r.v === 'held')) await import('./_lib/held.js').then(H => H.recordHeld({ key, ex, pids, at, now }));
  if (ex.sig) await import('./_lib/swsig.js').then(G => G.recordSig({ key, ex, pids, at, now })).catch(e => console.warn('swsig', key, (e && e.message) || e));   // (SIDEWAYS FIX A: a log, never the count)
  if (ex.hw) await import('./_lib/held.js').then(H => H.passNight(key, ex.hw)).catch(e => console.warn('held winner night', key, (e && e.message) || e));   // (polish: the game-night table — never the count)
  // (OC10 — `sv`: a SOLO record THE SERVER verified (core/board-fill.js#countedPlaysFromRecords counts a SV_MARKED game's solo record only with it —
  //  OVERCLOCK's solo runs from before OC10 were the phone's own grade: never retro-counted)
  const sv = ex.solo && Object.values(ex.rows).some(r => r && r.sv === 1) ? 1 : null;
  await ref(`results/${key}`).set({ st: 'done', at: now, g: ex.gid, mode: ex.mode || null, n: ex.n, src, by: uid, rej: ex.rejected.length || null, sv, o: outcomes, ...(ex.rows[uid] && ex.rows[uid].ct ? { ct: ex.rows[uid].ct } : {}) });   // (ct — COAST CLEAR ANY TIME: the phone's time + the server's, both kept)
  if (ex.gid === 'botblitz' && !ex.rejected.length) await KEPT.settled({ pid: pids[uid], key });   // (P4D: the kept run is a counted one now)
  if (ex.rejected.length) console.warn('rejected records', key, JSON.stringify(ex.rejected));
  return { ok: true, status: 'counted', outcome: (pids[uid] === myPid && outcomes[pids[uid]]) || null, rejected: ex.rejected.filter(r => r.uid === uid).map(r => r.board), why: ex.rejected.filter(r => r.uid === uid).map(r => String(r.v || '').slice(0, 24)) };   // (`why` — SIDEWAYS FIX A — S7: the end screen's NOT ON THE BOARD line)
}

// Expected answers (still running, being counted, can't be verified, not yours) come back as 200 { ok: false, code, retry }:
// they're part of the normal flow for every phone at the podium, not errors (browsers log every 4xx as one).
// HE2 — THE HOLD'EM DEALER rides this function (STILL 8): POST /api/report { holdem: <op>, room, … } → _lib/holdem-store.js. Real HTTP
// statuses (a stale tap is a 409 the phone reads, a flood a 429) + Server-Timing on every answer.
/** THE FIX PASS — S3 b: /api/report's CALL BUDGET (api/daily.js's, the one helper — rl/rp_{uid}) */
export const REPORT_CALLS = { max: 240, windowMs: 10 * 60_000 };
const reportBudget = callBudget('rp', REPORT_CALLS);
// (THE HARDENING PASS — B9: the dealer's ADDRESS budget — its per-uid one is holdem-store.js's; 900 a uid → 8× an address)
const dealerAddrBudget = callBudget('hdx', { max: 900, windowMs: 10 * 60_000 }, { addrX: 8 });
export const forgetReportBudget = () => reportBudget.forget();
/**
 * LIGHTS OUT P1 — THE SERVER REPLAY ({ lo: match } on THIS function — no new one: the count stays 8): the match's whole tree is read ONCE
 * (lo/{match} — the input log, the idle markers, the phones' hashes + ends) and replayed through the SAME pure engine the phones ran
 * (api/_lib/lightsout.js#loVerdict). The answer is the server's own wave / tick / hash + whether every phone's end agrees. WRITES NOTHING
 * (LIGHTSOUT_COUNTS is off: the lab shows it; nothing reaches THE BOARD). Only a seat of that match (or its host) is answered.
 */
export async function lightsoutReplay(uid, match) {
  // (THE LOCKDOWN PASS — A5: LIGHTS OUT is not a game yet; its lo/ node is SHUT in the published rules and its lab runs on the emulators
  //  only — off them this branch answers no_match before it reads anything)
  if (!emulated()) return { ok: false, code: 'no_match' };
  const m = loMatchId(match);
  if (!m) return { ok: false, code: 'no_match' };
  const tree = await val(`lo/${m}`);
  return loVerdict({ tree, uid, clock: () => performance.now() });
}
export default route(['POST'], async (req, res) => {
  const T = timing();
  const uid = await requireUser(req);
  T.mark('auth');
  const body = await readBody(req);
  if (body && body.lo !== undefined) {
    // (the same call budget as a report: one whole-tree read + one replay a call)
    if (!reportBudget(uid, Date.now(), clientIp(req))) { send(res, 200, { ok: false, code: 'slow_down', retry: true, retryAfter: 60_000 }); return; }
    send(res, 200, await lightsoutReplay(uid, body.lo), { 'Server-Timing': T.header() });
    return;
  }
  if (body && body.pst !== undefined) {
    // (THE HARDENING PASS — B1: a PRISM board's SERVER start stamp — the report's own budget; a few small reads, one tiny write)
    if (!reportBudget(uid, Date.now(), clientIp(req))) { send(res, 200, { ok: false, code: 'slow_down', retry: true, retryAfter: 60_000 }); return; }
    send(res, 200, await prismStart(uid, body, Date.now()), { 'Server-Timing': T.header() });
    return;
  }
  if (body && (body.bbGo !== undefined || body.bbEnd !== undefined)) {
    // (BOT BLITZ P4A: a run's GO + its END — the report's own budget)
    if (!reportBudget(uid, Date.now(), clientIp(req))) { send(res, 200, { ok: false, code: 'slow_down', retry: true, retryAfter: 60_000 }); return; }
    send(res, 200, body.bbGo !== undefined ? await bbStart(uid, body, Date.now()) : await bbEnd(uid, body, Date.now()), { 'Server-Timing': T.header() });
    return;
  }
  if (body && (body.ccGo !== undefined || body.ccEnd !== undefined)) {
    // (COAST CLEAR ANY TIME: a run's START + its END — the report's own budget)
    if (!reportBudget(uid, Date.now(), clientIp(req))) { send(res, 200, { ok: false, code: 'slow_down', retry: true, retryAfter: 60_000 }); return; }
    send(res, 200, body.ccGo !== undefined ? await ccStart(uid, body, Date.now()) : await ccEnd(uid, body, Date.now()), { 'Server-Timing': T.header() });
    return;
  }
  if (body && (body.gwGo !== undefined || body.gwEnd !== undefined)) {
    // (GLOW WORDS ANY TIME: a board + the end of a round — the report's own budget)
    if (!reportBudget(uid, Date.now(), clientIp(req))) { send(res, 200, { ok: false, code: 'slow_down', retry: true, retryAfter: 60_000 }); return; }
    send(res, 200, body.gwGo !== undefined ? await gwStart(uid, body, Date.now()) : await gwEnd(uid, body, Date.now()), { 'Server-Timing': T.header() });
    return;
  }
  if (body && body.holdem) {
    // (THE HARDENING PASS — B9: the dealer keeps its own per-uid budget; + the ADDRESS's, so a fresh uid is no fresh budget)
    if (!dealerAddrBudget(null, Date.now(), clientIp(req))) { send(res, 429, { error: 'slow_down', message: 'Too many moves — wait a moment.' }, { 'Server-Timing': T.header() }); return; }
    try {
      send(res, 200, await holdemAction(uid, body, clockNow(), T), { 'Server-Timing': T.header() });
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      send(res, e.status, { error: e.code, message: e.message, ...(e.extra || {}) }, { 'Server-Timing': T.header() });
    }
    return;
  }
  try {
    // (THE FIX PASS — S3 b: THE CALL BUDGET — every report call is several database reads; an honest phone's podium retries ≤ every 2 s
    //  while a run is live (≤ ~180 in a 6-minute hold) + its queue — a script's flood is refused before anything is read)
    if (!reportBudget(uid, Date.now(), clientIp(req))) throw new ApiError(429, 'slow_down', 'Too many reports — wait a minute.', { retryAfter: 60_000 });
    await carryIfDue();   // (SIDEWAYS — THE OLD BOARD BACK: v14's rows in sideways-v13 before any run is compared to a best — memoised: free after the first)
    send(res, 200, withShow(await processReport(uid, body, Date.now(), clientIp(req))));
  } catch (e) {
    if (!(e instanceof ApiError) || e.status >= 500 || e.status === 401) throw e;
    send(res, 200, { ok: false, code: e.code, retry: e.status === 425 || e.status === 429, message: e.message, ...(e.extra && e.extra.retryAfter ? { retryAfter: e.extra.retryAfter } : {}) });
  }
});

/**
 * THE HARDENING PASS — B1 THE SERVER TIMES THE RUN (THE SERVER REVIEW: "PRISM SCORE RUSH — #1 from a solo room in 0.1 s"; the owner kept the solo
 * board): POST /api/report { pst: matchId, code } — sent by a PRISM phone at its board's FIRST save (any mode; js/games/prism/view.js#askStart).
 * The server stamps rooms/{CODE}/pst/{matchId}/{uid} = its own now, ONCE (a transaction: a second ask keeps the first stamp; another match's
 * stamps in the room are dropped). Only a seated participant of the room's CURRENT PRISM match, while it is counting in / playing. The node has
 * no rule, so no phone can write it (the host neither — the published rules unchanged). match-report.js#prismVerify bounds each board by
 * its last save − this stamp: a SCORE RUSH with no stamp is never ranked.
 */
export async function prismStart(uid, body, now = Date.now()) {
  const code = String((body && body.code) || ''), m = String((body && body.pst) || '');
  if (!/^[A-Z]{4}$/.test(code) || !/^[A-Za-z0-9_-]{1,40}$/.test(m)) return { ok: false, code: 'no_match' };
  const G = `rooms/${code}/game`, P = `rooms/${code}/players`;
  const [id, mid, phase, part, seat] = await Promise.all([val(`${G}/id`), val(`${G}/matchId`), val(`${G}/phase`), val(`${G}/participants/${uid}`), val(`${P}/${uid}/name`)]);
  if (id !== 'prism' || mid !== m || !part || seat == null || !['count', 'play'].includes(phase)) return { ok: false, code: 'no_match' };
  let at = now;
  const t = await ref(`rooms/${code}/pst`).transaction(cur => {
    const mine = cur && cur[m] && cur[m][uid];
    if (typeof mine === 'number') { at = mine; return undefined; }   // (write-once: the first stamp stands)
    return { [m]: { ...((cur && cur[m]) || {}), [uid]: now } };       // (another match's stamps go: one match's worth a room)
  });
  if (t && t.committed) at = now;
  return { ok: true, at };
}

/**
 * BOT BLITZ P4A — THE GO (docs/botblitz.md "THE PROOF"): POST /api/report { bbGo: matchId, code, rs } as the thumb goes down. The server checks the seat + the phone's RULES,
 * stamps rooms/{CODE}/bb/{matchId}/{uid} = { go: its own now, sd: THE SEED, rs } ONCE and hands the seed out — the phone never makes a counted run's seed. No database rule
 * names `bb`: no phone and no host can write it. `bbGo: ''` = HELLO (before the first touch: is this page on the server's rules?) — nothing is written. The answer carries the
 * stamp signed (`tk`): a log that arrives when its room is gone proves itself with it (bbEnd). A second GO for the same match is refused, unless it is the same one asked
 * again at once (its answer got lost): then the first stamp + the first seed are told again.
 */
const BB_MATCH = /^[a-z0-9]{3,16}$/;
/** the record of a BOT BLITZ run: its own name, never the match's plain one (processReport says why) */
export const bbKey = key => `${key}_bb`;
/** THE STARTS an account took lately (rl/bb_{account} — server-only, pruned like every rl/ row): one run at a time, and a lid on them (botblitz.js#startStep) */
// (P4D — the second cheat review: AND the device's own list: six starts under one account, the best one sent in under another, was a run that counted)
const bbStarts = async uid => [ref(`rl/bb_${(await pidOf(uid)) || uid}`), ref(`rl/bbu_${uid}`)];
export async function bbStart(uid, body, now = Date.now()) {
  if (Number(body.rs) !== BB.RULES) return { ok: false, code: 'old_rules', rs: BB.RULES };
  if (body.bbGo === '') return { ok: true, rs: BB.RULES };
  const code = String(body.code || ''), m = String(body.bbGo || '');
  if (!/^[A-Z]{4}$/.test(code) || !BB_MATCH.test(m)) return { ok: false, code: 'no_match' };
  const { rd } = readMemo(), [id, seat, mine] = await Promise.all([rd(`rooms/${code}/game/id`), rd(`rooms/${code}/players/${uid}/name`), reportableGame('botblitz', uid)]);
  if (id !== 'botblitz' || seat == null) return { ok: false, code: 'no_match' };
  if (!mine) return { ok: false, code: 'not_reportable' };
  if (await val(`results/${bbKey(`${code}_${m}`)}/st`)) return { ok: false, code: 'again' };
  const seed = `r${randomBytes(8).toString('hex').slice(0, 12)}`;
  let G = null;
  await ref(`rooms/${code}/bb`).transaction(cur => { G = BB.goStep(cur, { m, uid, seed, now }); return G.next; });
  if (!G || (G.again && (G.node.l || now - G.node.go > BB.GO_AGAIN_MS))) return { ok: false, code: 'again' };
  const { go, sd, rs } = G.node;
  // (every seed handed out is on the account's list BEFORE the phone hears it: an answer that says no here tells nothing)
  const lids = await Promise.all((await bbStarts(uid)).map(async r => { let L = null; await r.transaction(cur => { L = BB.startStep(cur, { go, now }); return L.next; }); return !!(L && L.ok); }));
  if (!lids.every(Boolean)) return { ok: false, code: 'slow_down' };
  await KEPT.opened({ pid: await pidOf(uid), key: bbKey(`${code}_${m}`), go, sd, rs, was: body.was, now });   // (P4D)
  return { ok: true, seed: sd, go, rs, tk: BB.ticketOf(fb().pepper, { code, m, uid, go, sd, rs }) };
}
/** how long a log may be on its way (a phone off for days): its run is HELD by then (THE CLOCK), its day is the day it was played on */
export const BB_LATE_MS = 7 * 86_400_000;
/**
 * BOT BLITZ P4A — THE END: { bbEnd: matchId, code, l: the packed log, t: its ticks, w: its word, go, sd, rs, tk }, once, 200 KB at most. The log goes onto the run's own node
 * with the server's time of arrival; the normal report that follows replays it (api/_lib/botblitz.js#judge). THE ROOM IS GONE (no signal at the end, the page closed, `o` =
 * the phone was told so): the signed stamp stands for the node — the run is judged HERE and what may be credited is left where the report finds a checked match
 * (results/{key}, 'retry' — THE DROP A's held extract). Twice = the first one stands.
 */
export async function bbEnd(uid, body, now = Date.now()) {
  const code = String(body.code || ''), m = String(body.bbEnd || ''), E = BB.endOf(body);
  if (!/^[A-Z]{4}$/.test(code) || !BB_MATCH.test(m)) return { ok: false, code: 'no_match' };
  if (!E) return { ok: false, code: 'bad_log' };
  const path = `rooms/${code}/bb/${m}/${uid}`;
  // (SEED SHOPPING — the cheat review: many starts at once, all played by a script, the best one sent in. A run whose account took ANOTHER start before it was over is no run)
  const ovOf = async go => ((await Promise.all((await bbStarts(uid)).map(async r => BB.overlaps((await r.get()).val(), go, E.t)))).some(Boolean) ? { ov: 1 } : {});
  const go1 = body.o ? 0 : Number(await val(`${path}/go`));
  if (body.ph) await KEPT.noted({ pid: await pidOf(uid), key: bbKey(`${code}_${m}`), ph: body.ph });   // (P4D: what the phone says about itself, a note)
  if (go1 > 0) {
    const ov = await ovOf(go1);
    let again = false, gone = false;
    await ref(path).transaction(cur => { again = false; gone = !cur; if (!cur) return cur; if (cur.l != null) { again = true; return undefined; } return { ...cur, ...E, ...ov, at: now }; });
    if (!gone) return { ok: true, ...(again ? { again: 1 } : {}) };
  }
  const go = Number(body.go), sd = String(body.sd || ''), rs = Number(body.rs), key = bbKey(`${code}_${m}`);
  if (!BB.ticketOk(fb().pepper, body.tk, { code, m, uid, go, sd, rs })) return { ok: false, code: 'no_match' };
  if (await val(`results/${key}/st`)) return { ok: true, again: 1 };
  // (its first arrival is the one that counts for THE CLOCK, when the node still has it)
  const kept = await val(path), node = kept && kept.l != null ? kept : { go, sd, rs, ...E, ...(await ovOf(go)), at: now }, at = Math.min(now, go + BB.lengthMs(node.t));
  if (now - at > BB_LATE_MS || at < Number((await val(RESET_AT)) || 0)) return { ok: false, code: 'too_old' };
  if (!(await reportableGame('botblitz', uid))) { await KEPT.settled({ pid: await pidOf(uid), key, st: 'shut' }); return { ok: false, code: 'not_reportable' }; }
  if (!(await botblitzCounts())) return { ok: false, code: 'off' };
  const pid = await payeeOf(uid, at);
  if (!pid) return { ok: false, code: 'no_profile' };
  if (!(await mayBePaid('botblitz', pid))) { await KEPT.settled({ pid, key, st: 'shut' }); return { ok: false, code: 'not_reportable' }; }   // (P4D: … and for the account that is paid)
  const J = BB.botblitzSolo({ matchId: m, uid, node, kept: isHidden('botblitz') }), ex = extractMatch(J.game, {});
  await KEPT.closed({ pid, key, node, J: J.v, W: J.v.seen, now });
  if (!J.v.ok) console.warn('botblitz run refused', key, J.v.why); else if (ex.rows[uid]) ex.rows[uid].sc = J.v.R.score;
  await claimTx(`results/${key}`, cur => (cur ? undefined : { st: 'retry', at: now, g: 'botblitz', by: uid, xs: JSON.stringify({ ex, pids: { [uid]: pid }, at, win: null, src: 'ticket' }) }));
  return { ok: true, late: 1 };
}

/**
 * COAST CLEAR ANY TIME — THE START (docs/coastclear.md "ANY TIME" · BOT BLITZ's path, cut down): POST /api/report { ccGo: matchId, code, lv, rs }. The server checks the seat + the
 * phone's rules, deals THE SEED (random bytes: never a day's, never the daily's secret) and stamps rooms/{CODE}/cs/{matchId}/{uid} = { go: its own now, sd, lv, rs } ONCE. No
 * database rule names `cs`: no phone and no host can write it. The stamp goes back signed (`tk`): a run whose room is gone proves itself with it (ccEnd). A second start of the
 * same match is refused, unless it is the same one asked again at once (its answer got lost).
 */
/** the record of a run: its own name, never the match's plain one (processReport says why) */
export const ccKey = key => `${key}_cs`;
export async function ccStart(uid, body, now = Date.now()) {
  if (Number(body.rs) !== CC.RULES) return { ok: false, code: 'old_rules', rs: CC.RULES };
  const code = String(body.code || ''), m = String(body.ccGo || ''), lv = body.lv;
  if (!/^[A-Z]{4}$/.test(code) || !BB_MATCH.test(m) || !CC.isLevel(lv)) return { ok: false, code: 'no_match' };
  const R = `rooms/${code}`, [id, mid, seat, mine] = await Promise.all([val(`${R}/game/id`), val(`${R}/game/matchId`), val(`${R}/players/${uid}/name`), reportableGame('ccsolo', uid)]);
  if (id !== 'ccsolo' || mid !== m || seat == null) return { ok: false, code: 'no_match' };
  if (!mine) return { ok: false, code: 'not_reportable' };
  if (await val(`results/${ccKey(`${code}_${m}`)}/st`)) return { ok: false, code: 'again' };
  const seed = `c${randomBytes(12).toString('hex')}`;
  let S = null;
  await ref(`${R}/cs`).transaction(cur => { S = CC.goStep(cur, { m, uid, seed, lv, now }); return S.next; });
  if (!S || (S.again && (S.node.l != null || S.node.lv !== lv || now - S.node.go > CC.GO_AGAIN_MS))) return { ok: false, code: 'again' };
  const { go, sd, rs } = S.node;
  return { ok: true, seed: sd, go, lv, rs, tk: CC.ticketOf(fb().pepper, { code, m, uid, go, sd, lv, rs }) };
}
/**
 * COAST CLEAR ANY TIME — THE END: { ccEnd: matchId, code, l: the moves, t: the phone's own ms at the last dig, lv, go, sd, rs, tk }, once. It goes onto the run's own node with the
 * server's time of arrival; the normal report that follows makes the board again and plays the moves again (api/_lib/ccsolo.js#judge). THE ROOM IS GONE (BACK TO LEVELS with no
 * signal; `o` = the phone was told so): the signed stamp stands for the node, the run is judged HERE and left where the report finds a checked match — under a source of its OWN
 * ('ccticket': BOT BLITZ's off-switch is asked for every 'ticket'). Twice = the first one stands.
 */
export async function ccEnd(uid, body, now = Date.now()) {
  const code = String(body.code || ''), m = String(body.ccEnd || ''), E = CC.endOf(body);
  if (!/^[A-Z]{4}$/.test(code) || !BB_MATCH.test(m)) return { ok: false, code: 'no_match' };
  if (!E) return { ok: false, code: 'bad_log' };
  const path = `rooms/${code}/cs/${m}/${uid}`;
  if (!body.o && Number(await val(`${path}/go`)) > 0) {
    let again = false, gone = false;
    await ref(path).transaction(cur => { again = false; gone = !cur; if (!cur) return cur; if (cur.l != null) { again = true; return undefined; } return { ...cur, ...E, at: now }; });
    if (!gone) return { ok: true, ...(again ? { again: 1 } : {}) };
  }
  const go = Number(body.go), sd = String(body.sd || ''), lv = String(body.lv || ''), rs = Number(body.rs), key = ccKey(`${code}_${m}`);
  if (!CC.ticketOk(fb().pepper, body.tk, { code, m, uid, go, sd, lv, rs })) return { ok: false, code: 'no_match' };
  if (await val(`results/${key}/st`)) return { ok: true, again: 1 };
  const kept = await val(path), node = kept && kept.l != null ? kept : { go, sd, lv, rs, ...E, at: now }, at = Math.min(now, go + node.t);   // (its day = the day it was played on)
  if (now - at > BB_LATE_MS || at < Number((await val(RESET_AT)) || 0)) return { ok: false, code: 'too_old' };
  if (!(await reportableGame('ccsolo', uid))) return { ok: false, code: 'not_reportable' };
  const pid = await payeeOf(uid, at);
  if (!pid) return { ok: false, code: 'no_profile' };
  const J = ccsoloSolo({ matchId: m, uid, node }), ex = extractMatch(J.game, {});
  if (!J.v.ok) console.warn('ccsolo run refused', key, J.v.why);
  await claimTx(`results/${key}`, cur => (cur ? undefined : { st: 'retry', at: now, g: 'ccsolo', by: uid, xs: JSON.stringify({ ex, pids: { [uid]: pid }, at, win: null, src: 'ccticket' }) }));
  return { ok: true, late: 1 };
}

/**
 * GLOW WORDS ANY TIME — A BOARD (docs/glow.md "ANY TIME"): POST /api/report { gwGo: matchId, code, r }. Any player of the match may ask (the host's phone does, the others after
 * 2 s without one); the board opens ONCE, 4 s from now, for everybody. The three boards come from HMAC(KEY_PEPPER, room | match | n): nothing about one that is not open yet stands
 * in the room, and asking too soon only says how long to wait. No database rule names `gwb` or `gw`: no phone and no host can write them.
 */
/** the record of a run alone: its own name, never the match's plain one (processReport says why) */
export const gwKey = key => `${key}_gw`;
export async function gwStart(uid, body, now = Date.now()) {
  const code = String(body.code || ''), m = String(body.gwGo || ''), r = Number(body.r), R = `rooms/${code}`;
  if (!/^[A-Z]{4}$/.test(code) || !BB_MATCH.test(m) || !Number.isInteger(r) || r < 0 || r >= GW.ROUNDS) return { ok: false, code: 'no_match' };
  const [id, mid, phase, part, seat, mine, words, first] = await Promise.all([val(`${R}/game/id`), val(`${R}/game/matchId`), val(`${R}/game/phase`), val(`${R}/game/participants`), val(`${R}/players/${uid}/name`), reportableGame('glowany', uid), val(`${R}/gw/${m}`), val(`${R}/gwb/${m}/0/go`)]);
  const uids = Object.keys(part || {}), solo = uids.length === 1;
  if (id !== 'glowany' || mid !== m || phase === 'final' || seat == null || !part || !part[uid] || uids.length > MAX_PLAYERS || (solo && r > 0)) return { ok: false, code: 'no_match' };
  if (!mine) return { ok: false, code: 'not_reportable' };
  if (solo && (await val(`results/${gwKey(`${code}_${m}`)}/st`))) return { ok: false, code: 'again' };
  if (r > 0 && !(first > 0)) return { ok: false, code: 'no_round' };
  const secret = fb().pepper, B = GW.boardsOf(secret, { code, m, go: first || now + GW.LEAD_MS, rounds: solo ? 1 : GW.ROUNDS })[r], board = { grid: B.grid, salt: B.salt, fp: GW.fingerprintsOf(B) };
  let S = null;
  await ref(`${R}/gwb`).transaction(cur => { S = GW.dealStep(cur, { m, r, uids, board, words, now }); return S.no && cur === null ? null : S.next; });   // (a transaction's first guess is null, never a reason to give up: null back = the database sends what is really there)
  if (!S || S.no) return { ok: false, code: (S && S.no) || 'no_match', ...(S && S.wait ? { retry: true, retryAfter: S.wait } : {}) };
  // (the words of matches whose boards are gone go with them)
  if (!S.again && r === 0) await Promise.all([val(`${R}/gwb`), val(`${R}/gw`)]).then(([b, w]) => { const old = Object.keys(w || {}).filter(k => !(b || {})[k]); return old.length ? ref(`${R}/gw`).update(Object.fromEntries(old.map(k => [k, null]))) : null; }).catch(() => {});
  const { grid, salt, fp, go } = S.node;
  return { ok: true, r, grid, salt, fp, go, ...(solo ? { tk: GW.ticketOf(secret, { code, m, uid, go }) } : {}) };
}
/**
 * GLOW WORDS ANY TIME — THE END OF A ROUND: { gwEnd: matchId, code, r, l: "WORD.PATH.T,…" }, never before its 80 s are over, once (the first list stands). The server judges the words
 * (the daily's own judge) onto rooms/{CODE}/gw/{match}/{uid} and closes the round once everybody who is here is judged. THE ROOM IS GONE (alone, BACK TO THE CITY with no signal:
 * + go, tk): the signed ticket stands for the board, the run is judged HERE and left where the report finds a checked match (a source of its own: 'gwticket').
 */
export async function gwEnd(uid, body, now = Date.now()) {
  const code = String(body.code || ''), m = String(body.gwEnd || ''), r = Number(body.r) || 0, chunks = GW.listOf(body.l), R = `rooms/${code}`;
  if (!/^[A-Z]{4}$/.test(code) || !BB_MATCH.test(m) || !Number.isInteger(r) || r < 0 || r >= GW.ROUNDS) return { ok: false, code: 'no_match' };
  if (!chunks) return { ok: false, code: 'bad_log' };
  const told = (row, grid, solo) => { const { p, n, lg, w, lt } = row; return { p, n, lg, w, ...(lt ? { lt } : {}), ...(solo ? { miss: GW.missedOf(grid, w ? w.split(' ') : []) } : {}) }; };
  const M = await val(`${R}/gwb/${m}`), board = M && M[r];
  if (board && M.p && M.p[uid]) {
    const wait = GW.tooEarly(board, now); if (wait > 0) return { ok: false, code: 'too_soon', retry: true, retryAfter: wait };
    const uids = Object.keys(M.p), solo = uids.length === 1, [pres, players] = solo ? [null, null] : await Promise.all([val(`${R}/presence`), val(`${R}/players`)]);
    const here = GW.waitedFor({ uids, uid, players, pres, now }), t0 = Date.now(), row = GW.judgeRound({ grid: board.grid, go: board.go, chunks, now });
    let S = null;
    await ref(`${R}/gw/${m}`).transaction(cur => { S = GW.endStep(cur, { uid, r, row, board, go0: Number(M[0] && M[0].go) || board.go, here, now: now + Date.now() - t0, solo }); return S.next; });   // (the moment it is WRITTEN: the host closes the round by its own clock, whatever this call has cost)
    return { ok: true, ...told(S.row, board.grid, solo), ...(S.again ? { again: 1 } : {}) };
  }
  const go = Number(body.go), key = gwKey(`${code}_${m}`), secret = fb().pepper;
  if (r !== 0 || !GW.ticketOk(secret, body.tk, { code, m, uid, go })) return { ok: false, code: 'no_match' };
  const wait = GW.tooEarly({ go }, now); if (wait > 0) return { ok: false, code: 'too_soon', retry: true, retryAfter: wait };
  const { grid } = GW.boardsOf(secret, { code, m, go, rounds: 1 })[0], row = GW.judgeRound({ grid, go, chunks, now });
  if (await val(`results/${key}/st`)) return { ok: true, ...told(row, grid, true), again: 1 };
  const at = Math.min(now, go + GW.RUN_MS);   // (its day = the day it was played on)
  if (now - at > BB_LATE_MS || at < Number((await val(RESET_AT)) || 0)) return { ok: false, code: 'too_old' };
  if (!(await reportableGame('glowany', uid))) return { ok: false, code: 'not_reportable' };
  const pid = await payeeOf(uid, at);
  if (!pid) return { ok: false, code: 'no_profile' };
  const ex = extractMatch(glowanySolo({ matchId: m, uid, node: { go, r: { 0: row } } }).game, {});
  await claimTx(`results/${key}`, cur => (cur ? undefined : { st: 'retry', at: now, g: 'glowany', by: uid, xs: JSON.stringify({ ex, pids: { [uid]: pid }, at, win: null, src: 'gwticket' }) }));
  return { ok: true, ...told(row, grid, true), late: 1 };
}
