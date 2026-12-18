// HIGH RISE — THE GAME's SCREEN (S4A — docs/highrise.md "THE CARTRIDGE" · "THE PROOF"): THE STAGE (stage.js — the SAME run loop, scene, HUD
// + sounds /highrise-play mounts) in the console's frame, and everything a run WRITES — which the stage never does itself:
//   · GO: the proof node's first value (the SERVER's time), read back → the seed (logic.js#seedOf) + tick 0 — the run is on the server's clock
//   · THE PROOF: the tap log in chunks, one a second while there are new taps — c/{i} = { s, at: the SERVER's time }; at the end the last
//     chunk, then `e` (a signal: the host's step ends the match on it — never read as a score)
//   · THE END = the console's podium frame (ui/final.js) with this game's body (final.js); PLAY AGAIN = the console's INSTANT AGAIN
//   · an UNPROVEN run (GO refused / unanswered: no signal, the rules not yet re-published) still PLAYS — on a seed of its own, never
//     counted — and ends on the stage's own card (NOT COUNTED — NO LINE TO THE BOARD)
//   · HIGH RISE PAD + GO: THE SOLO GO = go.js#soloGo (THE MATCH's PATTERN: up to 7 tries, the server's copy read again, ≤ 9 s — a late
//     answer still PROVES the run); a run that goes on UNPROVEN says so ON SCREEN for as long as it is on ("NOT COUNTED — NO CONNECTION"
//     when the line gave no answer) + on its end card. THE CONTROLLER = the stage's own wiring (stage.js — kit/gamepad.js's wirePad): A = a
//     tap; here only the end cards' marks (the stage's own way out = B; the podium's marks wait RETRY-long before a press counts)
// JAYWALK's view.js is the pattern (docs/jaywalk.md "THE SOLO GAME" · "THE MATCH"). S4A = THE SOLO RUN.
// S4B — THE MATCH (docs/highrise.md "THE MATCH"): 3 · 2 · 1 · GO — every phone writes its own GO (a TRANSACTION, never applied locally);
// THE FIRST GO among the proof nodes picks the seed + tick 0 for everyone (match.js#startOf: THE NODES ARE THE TRUTH); the same chunks
// as a solo run, sent at once (a rival's height is a few taps old at most); the RIVALS = everyone's proof nodes through the same engine
// (rivals.js) → THE ALTIMETER + the tags + the height tapes + the calls; OUT = the cause's words for a moment → Call the Winner (the
// match kit's — your own node's `k`) → WATCH (the leader first; a tap = the next; a tap on the altimeter = that player); the podium
// comes with the host's step. A late joiner (not a participant) WATCHES from the start.
import { h } from '../../ui/dom.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { dbRef, set as dbSet, get as dbGet, runTransaction, serverTimestamp, serverNow, expectRefusal } from '../../firebase.js';
import { colorHex } from '../../config.js';
import { showCall } from '../kit/call.js';
import { createProofWriter, roomLeftOf } from '../kit/proof-writer.js';
import { proofIo, stampT0, writeMatchGo } from '../kit/proof-io.js';
import { firstGo, onTime, goOf } from '../../core/proof.js';
import { createRun, stepTo, isOver } from './engine.js';
import { liveKeyFor } from '../registry.js';
import { createFinal } from '../../ui/final.js';
import { backToLobby } from '../../host.js';
import { isHost } from '../../store.js';
import { seedOf, gameStandings, END_WORDS, perfectsLine, matchRow, matchCands, isTwistMode } from './logic.js';
import { TICK_HZ } from './tuning.js';
import { RULES_DEFAULT, RULES_LEGACY, twistOf } from './rules.js';
import { startOf, liveOf } from './match.js';
import { rescoredNow } from './director.js';
import { createRouterPing, createLiveWait, END_OWED_MS } from '../kit/run-hold.js';
import { createRival, resetRival, feedRival, capRival, rivalOver, rivalEnd, rivalSilent, matchCalls, follow, nextFollow } from './rivals.js';
import { CLOCK, packFrom, tapsFromChunks, matchRules } from './proof.js';
import { cleanBest } from './best.js';
import { BOARD, SRV_BEST_KEY, TABLE_KEEP_MS, parseTable } from './lines.js';
import { createStage, newSeed } from './stage.js';
import { soloGo, GO_WAIT_MS } from './go.js';
import { lineBack, QUICK_GO_MS, FRESH_GO_MS, START_LATE_MS } from './line.js';
import { layersOpen } from '../../ui/layers.js';
import { finLine } from '../../ui/fin-neon.js';   // (CITY PART 2 — THE REVIEW: the in-match OUT card's words through THE END NEON too)

/** GO's answer is waited this long before a run goes on UNPROVEN (never a stuck start) — go.js: 9 s of tries now, not one 4 s wait */
export { GO_WAIT_MS };
/** an UNPROVEN run's words — on screen while it is on (the stage's quiet line) + its end card's reason: the LINE gave no answer · anything
 *  else (the rules refused it, this match's one GO is spent) */
const NO_TAPS_LOG = Object.freeze([]);
export const NOT_COUNTED = Object.freeze({ net: 'NOT COUNTED — NO CONNECTION', line: 'NOT COUNTED — NO LINE TO THE BOARD', dup: 'NOT COUNTED — OPEN IN ANOTHER TAB' });
export const notCounted = why => (why === 'no answer' || why === 'late' ? NOT_COUNTED.net : why === 'dup' ? NOT_COUNTED.dup : NOT_COUNTED.line);
/** THE CONTROLLER: the podium's A / B marks (ui/final.js's data-pad) count a press only this long after it shows — a rhythm's next press
 *  never wipes the end screen unread (the stage's own card waits the same: stage.js#RETRY_MS) */
export const PAD_ARM_MS = 600;
/** the podium is waited this long after a proven run's end before the stage's own card says NO SIGNAL (never a frozen screen) */
export const FINAL_WAIT_MS = 6000;
/** a match is over (the host's step) while this phone's own tower still climbs: the podium waits for its end at most this long */
export const FINAL_HOLD_MS = 3000;
/** S4B — a MATCH: this phone writes its GO this long before the count's end (the rules open the window 2 s before it) */
export const GO_EARLY_MS = 1800;
/** … its new taps go up this often (a tap a chunk, in practice: a rival's height on the other phones is never a second old) */
export const FLUSH_MATCH_MS = 150;
/** … the cause's words stay this long over the scene before Call the Winner / the watcher's view (the finish: its light is seen first) */
/** THE MATCH FIXES — S9: the podium's plain list comes this long after it, if the shared block has no rows */
export const PLAIN_AFTER_MS = 3000;
export const OUT_SHOW_MS = 2300, MADE_SHOW_MS = 3600, CALL_AFTER_MS = 1500;

// (the pass's own checks — tests/integration/e2e-highrise.mjs — on a LOCAL emulator page only: never on the live site)
const TEST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '');
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, String(v)); } catch { /* a private window forgets: fine */ } } };

// THE SCENE STAYS WARM over PLAY AGAIN (the console's INSTANT AGAIN remounts the view): the stage is parked a moment, the next mount takes
// it back (its WebGL context, its programs, its plates, its decoded sounds) — anything else frees it at once. The stage is ONE object
// whose driver (`drv`) hands every call to the view that holds it now (`cur`).
let parked = null, cur = null, freshAt = -1e9;   // (freshAt — HIGH RISE GO FIX: PLAY AGAIN's fresh match was opened then: its GO gets FRESH_GO_MS)
// THE NEXT FRIEND's DATA (lines.js): YOUR TABLE's HIGH RISE bests (the SERVER's — yours + your friends'), asked ONCE at a run's start,
// kept a short while; /api down / counting OFF = no friend lines (the board has no rows)
let table = null;   // { uid, at, p: Promise<{ best, friends } | null> }
function loadTable(uid) {
  if (table && table.uid === uid && performance.now() - table.at < TABLE_KEEP_MS) return table.p;
  const p = lazyImport(import('../../profile/api.js'), '../../profile/api.js').then(A => A.api('profile', { action: 'table', b: BOARD })).then(d => parseTable(d && d.rows)).catch(() => null);
  table = { uid, at: performance.now(), p };
  return p;
}
const unpark = () => { if (!parked) return null; clearTimeout(parked.t); const p = parked; parked = null; return p.S; };
const park = S => { if (parked) { clearTimeout(parked.t); parked.S.destroy(); } S.el.remove(); parked = { S, t: setTimeout(() => { if (parked && parked.S === S) { parked = null; S.destroy(); } }, 2500) }; };
const lookNow = () => (typeof document !== 'undefined' && document.body && document.body.dataset.look === 'day' ? 'day' : 'night');
const drv = {
  hook: TEST ? '__hiStage' : '', connecting: true,   // (connecting — HIGH RISE GO FIX: the stage's CONNECTING… word while GO is waited for)
  lookNow,
  // YOUR BEST (REVIEW FIX A — the owner's call, Nov 20: "a COUNTED run raises YOUR BEST — solo or match, like JAYWALK; a run that never
  // counted never sets it"): the SERVER's — the best it last told this phone (YOUR TABLE's answer, a counted run's NEW BEST). Never the
  // test page's (`hi:play:best`), never an UNPROVEN run's, nothing while counting is OFF: a run on this stage never raises it itself (`runs: false`)
  best: { read: () => cleanBest(ls.get(SRV_BEST_KEY)), write() {}, runs: false },
  go: () => (cur ? cur.go() : Promise.resolve(null)),
  onFrame: now => { if (cur) cur.frame(now); },
  onOver: r => { if (cur) cur.over(r); },
  onEnd: r => (cur ? cur.end(r) : { own: true }),
  onShow: () => { if (cur) cur.shown(); },
  onHide: () => { if (cur) cur.hide(); },   // (THE REVIEW: the last second's taps go up as the page is hidden — never left for the return)
  onWatchTap: () => { if (cur && cur.watchTap) cur.watchTap(); },
  onWatchPick: u => { if (cur && cur.watchPick) cur.watchPick(u); },
  padOk: () => layersOpen() === 0,   // (THE CONTROLLER: a press with a sheet open — the ☰ menu, HOW TO PLAY — is never a drop under it)
  friends: () => (cur ? cur.friends() : []),
};

export function createView() {
  let S = null, st = null, gone = false, code = '', uid = '', matchId = '';
  let go = 0, proven = false, spent = false, started = false, wroteE = false, lateSeen = '';
  let final = null, finalWrap = null, leaveBtn = null, goTimer = 0, finalTimer = 0, finalSeen = 0, friends = [], whyNot = '', padArm = 0, ranProven = false, marked = false, endTaps = null;
  // the match (S4B)
  // (FUN PASS A: `rsMine` = the row THIS phone's fresh run plays + writes as its `rs` — a solo run THE COMEBACK's, a match the host's NORMAL / TWIST MODE row (logic.js#matchRow) · `cardFor` = the match whose start message was shown)
  let rsMine = RULES_DEFAULT, cardFor = '';
  let isMatch = false, haveGo = false, goAsked = false, goTries = 0, mSeed = '', mRules = RULES_DEFAULT, mPlayAt = 0, adopted = false, pumpIv = 0, rowsKey = '', lateGo = false, missed = false;
  let outCard = null, outAt = 0, outRes = null, callEl = null, callLine = '', callDone = false, liveRuns = null, followUid = '', followPick = '', pickAny = '', watchKey = '', countNames = null;
  const rivals = new Map(), memo = { sides: {}, said: {} };   // uid → rivals.js's record + { uid, name, hex, rgb }
  const hexOf = u => colorHex(((st.players && st.players[u]) || {}).color) || '#00f0ff';
  const rgbOf = hex => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
  const nameOf = u => String(((st.players && st.players[u]) || {}).name || 'GHOST').toUpperCase();
  const mine = g => !!(g && g.participants && g.participants[uid]);
  // THE MATCH FIXES (FREEFALL FIX B's, JAYWALK's — docs/highrise.md "THE MATCH FIXES"): A YIELDED DUPLICATE TAB (the same slot open twice:
  // `state.dupTab` — app.js) NEVER WRITES PROOF — no GO, no chunk, no end; a match is watched; the tab that takes over is adopted again from
  // the node (a refresh's rejoin) · S1: the server's time MY run ended + the podium's re-score count · S9: the plain list's timer
  const dup = () => !!(st && st.dupTab);
  /** this player's own tower is climbed HERE (a participant, not a phone that missed the start, not a yielded tab) */
  const climbs = g => mine(g) && !missed && !dup();
  let wasDup = false, outSrv = 0, finalRes = '', plainT = 0, leftSent = false;
  const treePath = () => `rooms/${code}/hr/${matchId}`, nodePath = () => `${treePath()}/${uid}`;
  // (S5 — ZERO GARBAGE IN A MATCH: the live key is worked out once a GAME (a new snapshot = a new object), never 10 × a second — its JSON)
  let lkGame = null, lkKey = null;
  // THE CONSOLE FIX — THE RUN HOLD (kit/run-hold.js; docs/match-kit.md "A LIVE PROVEN RUN IS NEVER TAKEN AWAY BY THE HOST"): this phone's
  // own PROVEN tower is climbed to its own end whatever the host's state says — no podium over it, the router keeps this screen through a
  // moved-on room; then its end is written and the phone follows. The podium waits for the rivals' live towers the same way.
  const pingRouter = createRouterPing(), liveWait = createLiveWait(liveOf);
  let everProven = false;
  const runLive = () => isMatch && proven && started && adopted && !missed && !!S && !S.me(meRec).over;
  function holdsRun() {
    if (gone || !isMatch || !proven || !S) return false;
    if (runLive()) return true;
    if (!wroteE || !outRes) return false;
    const since = performance.now() - outAt;
    return since < (outRes.cause === 'made' ? MADE_SHOW_MS : OUT_SHOW_MS) || (since < END_OWED_MS && W.owes());
  }
  /** the podium after a wait: scored from the nodes as they stand now (the host's own step — director.js#finalPatch), never an early
   *  `final`'s numbers — a mirror with none of the match's nodes keeps the host's (director.js#rescoredNow — THE SECURITY PASS, GROUP 0) */
  const scoredNow = g => rescoredNow(g, runsNow(), serverNow(), code);   // (S1: the podium's own moment stays the host's)
  /** S1 — the podium a phone shows: scored from the nodes as they stand NOW when the room waited on a live run, or when MY OWN run ended after
   *  the host's podium was written (a silent phone: the host's early row of mine is stale) */
  const lateMine = g => !!outSrv && mine(g) && g.endAt > 0 && outSrv > g.endAt;
  const podiumGame = g => (liveWait.waited() || lateMine(g) ? scoredNow(g) : g);
  const resKey = g => String((g && g.rescored) || 0);   // (a podium is built again only when the HOST re-scored)
  const runsNow = () => { const g = st && st.game; if (!g) return null; if (g !== lkGame) { lkGame = g; lkKey = liveKeyFor(g); } return (st.liveKey === lkKey && st.live && st.live.runs) || null; };
  /** a server time → this page's clock (the stage's tick 0 is a performance.now() value) */
  const perfOf = srv => performance.now() - (serverNow() - srv);
  const matchLeft = () => !!matchId && (!st.game || st.game.matchId !== matchId || (st.game.phase !== 'play' && !(isMatch && st.game.phase === 'count')));   // (a match: the count's last 2 s still take a chunk)
  const refused = () => lazyImport(import('../../errlog.js'), '../../errlog.js').then(m => m.reportError(new Error('HIGH RISE: the proof node was refused — the run plays UNPROVEN (re-publish database.rules.json: rooms/{CODE}/hr)'), 'rules')).catch(() => {});
  const countQuietLate = () => lazyImport(import('../../errlog.js'), '../../errlog.js').then(m => { if (typeof m.countQuiet === 'function') m.countQuiet('late-proof'); }).catch(() => {});   // (THE STALE-MODULE RULE: an existing export, lazily)
  /** a chunk / the end still in flight when the match left `play` is an EXPECTED refusal — counted, never a row (JAYWALK's THE LATE PROOF CHUNK) */
  function lateProof(why) {
    if (lateSeen === matchId || !proven) return;
    lateSeen = matchId;
    expectRefusal(`${nodePath()}/c`, `highrise: a proof chunk after the match ended (${why})`, 90_000, 'late-proof');
    expectRefusal(`${nodePath()}/e`, `highrise: the end after the match ended (${why})`, 90_000, 'late-proof');
  }

  // THE PROOF (THE PROOF PASS — kit/proof-writer.js, JAYWALK's too): the new taps go up as chunks — one a second (a match: at once),
  // each stamped by the SERVER when it arrives; ONE burst at a time, a refused chunk sent again, never dropped on the mirror alone;
  // then `e` behind the last chunk's acknowledgement
  // (HIGH RISE GO FIX: a run that is OVER keeps ITS OWN taps for the writer — PLAY AGAIN on the NO SIGNAL card hands the stage a new list
  //  while the proven run's last chunk + `e` still wait for the line: they go up all the same, the run counts)
  const logTaps = () => endTaps || (S ? S.taps() : NO_TAPS_LOG);
  const W = createProofWriter({
    count: () => (dup() ? Math.min(logTaps().length, W.state().sent) : logTaps().length), pack: (a, b) => packFrom(logTaps(), a, b), entriesOf: c => { const t = tapsFromChunks(c); return t ? t.length : -1; },
    chunkMax: CLOCK.chunkMax, chunks: CLOCK.chunks, flushMs: () => (isMatch ? FLUSH_MATCH_MS : CLOCK.flushMs), left: matchLeft, gone: roomLeftOf(() => code),
    onLate: why => { lateProof(why); if (why === 'dropped') countQuietLate(); },
    onDead: why => lazyImport(import('../../errlog.js'), '../../errlog.js').then(m => m.reportError(new Error(`HIGH RISE: the proof log could not be completed (${why}) — the run can not count`), 'rules')).catch(() => {}),
    io: proofIo(nodePath),
  });
  /** S4B — THE RULE SET: the run RECORDS the rule set it is played on — `rs` on its own proof node, once, right behind its GO. Best
   *  effort: on rules not yet re-published the write is refused (expected, quiet) — THE JUDGE reads a node with no `rs` as "classic". */
  let wroteRs = false;
  function writeRs() {
    if (wroteRs || gone || matchLeft() || dup()) return;
    wroteRs = true;
    const path = `${nodePath()}/rs`;
    expectRefusal(path, 'highrise rs: already written (a rejoin) or the rules are not re-published yet', 90_000);
    dbSet(dbRef(path), rsMine).catch(() => { /* the judge reads no `rs` as classic */ });
  }
  /** GO: the proof node's first write — the SERVER's time, read back → the seed + tick 0. → the run the stage adopts */
  function askGo() {
    const m = matchId, path = `${nodePath()}/go`;
    return new Promise(res => {
      let done = false;
      // (THE REVIEW — A LATE ANSWER NEVER TOUCHES A RUN THAT WENT ON: each call checks ITS OWN state — done / gone / another match — BEFORE
      //  it writes anything of the view's; JAYWALK's `mode !== 'wait'` guard)
      const stale = () => done || gone || m !== matchId;
      const fin = G => { done = true; clearTimeout(goTimer); started = true; res(G); };
      const proof = (goAt, chunks, rs) => {
        if (stale()) return;
        const old = chunks ? tapsFromChunks(chunks) : null;
        go = goAt; proven = true; ranProven = true; endTaps = null; whyNot = ''; W.reset({ sent: old ? old.length : 0, next: chunks ? Object.keys(chunks).length : 0, verify: !!chunks }); wroteE = false;
        // (ENDLESS: a fresh run plays RULES_DEFAULT — writeRs names it; a rejoin plays what its node names — none = classic, as the judge reads it)
        fin({ seed: seedOf(code, matchId, go), t0: perfOf(go), taps: old || [], rules: rs || (chunks ? RULES_LEGACY : RULES_DEFAULT) });
      };
      /** no proof here (no signal, the rules not published, this match's one GO already spent): the run still PLAYS — on its own seed, never
       *  counted, and SAYS SO for as long as it is on (the stage's quiet line — `note`). THIS match's one GO is SPENT with it (a GO still in
       *  the air lands when the line is back: never started on) — PLAY AGAIN asks for a FRESH one: a match of its own (`again` below) */
      const unproven = why => { if (stale()) return; if (why === 'refused') refused(); go = 0; proven = false; spent = true; whyNot = why; if (!(ranProven && W.owes())) W.reset(); fin({ seed: newSeed(), t0: performance.now(), taps: [], note: notCounted(why) }); };
      // (a yielded tab: its run plays, never proven — the GO stays unspent for the tab that plays)
      if (dup()) { go = 0; proven = false; whyNot = 'dup'; fin({ seed: newSeed(), t0: performance.now(), taps: [], note: NOT_COUNTED.dup }); return; }
      if (spent || matchLeft()) { again(unproven); return; }
      clearTimeout(goTimer);
      const quick = performance.now() - freshAt < QUICK_GO_MS, total = quick ? FRESH_GO_MS : GO_WAIT_MS;
      freshAt = -1e9;
      // a refresh / a rejoin mid-run: the run so far is in the node — READ FROM THE SERVER (never this phone's mirror: while a GO of its
      // own is unacknowledged the mirror holds the phone's ESTIMATE of the server's time — the seed is never picked from an estimate)
      const runs = runsNow(), node = runs ? runs[uid] : null;
      if (node && node.go > 0) {
        goTimer = setTimeout(() => unproven('no answer'), GO_WAIT_MS);
        dbGet(dbRef(nodePath())).then(snap => { const n = snap.val(); if (n && n.go > 0 && !n.e) proof(n.go, n.c, n.rs); else unproven('again'); }).catch(() => unproven('again'));
        return;
      }
      // HIGH RISE PAD + GO — THE SOLO GO (go.js): THE STAMP + the GO, tried again GO_TRY_MS apart when refused (the match's pattern), the
      // server's copy of the node read again while an answer is owed — all inside GO_WAIT_MS; a late answer still PROVES the run
      // (THE PROOF PASS — THE STAMP: the tree's first write, right ahead of the GO; THE GO GUARD: no GO once the run stopped waiting)
      // (HIGH RISE GO FIX — THE SOLO GO STAMP: a TRANSACTION, NEVER APPLIED LOCALLY — a match's own GO: no look at the node can ever see this
      //  phone's estimate of the server's time; the run starts from the server's committed value only — go.js)
      soloGo({
        write: () => {
          expectRefusal(path, 'highrise GO: already written (a rejoin) or the rules are not published yet', GO_WAIT_MS + 6000);
          return stampT0(treePath(), 'highrise').then(() => (stale() ? Promise.reject(new Error('the run stopped waiting')) : runTransaction(dbRef(path), cur => (cur == null ? serverTimestamp() : undefined), { applyLocally: false })));
        },
        read: () => dbGet(dbRef(nodePath())).then(snap => snap.val()),
        now: () => performance.now(), timer: (fn, ms) => { goTimer = setTimeout(fn, ms); }, stale: () => gone || m !== matchId, total,
      }).then(r => {
        // (HIGH RISE GO FIX — an answer that took so long that the first slab's fuse is half burnt: never started on — the line IS back, so a
        //  fresh GO of a match of its own is asked for at once; only that failing too goes on NOT COUNTED)
        if (r.go > 0 && !r.c && serverNow() - r.go > START_LATE_MS) { spent = true; if (quick) unproven('late'); else again(() => unproven('late')); return; }
        if (r.go > 0) { const fresh = !r.c; proof(r.go, r.c, r.rs); if (fresh) writeRs(); }
        else if (r.why !== 'left') unproven(r.why);
      });
    });
  }
  /**
   * HIGH RISE GO FIX — PLAY AGAIN's FRESH GO. This match's one GO is spent (its stamp is minutes old: the rules take no GO into it, and a GO
   * that landed late is never started on) → a match of its own, FREEFALL's way: THE LINE FIRST (a read only the server can answer, ≤ 3 s —
   * no listener and no write of this phone's own is ever on that path: a queued write would answer it; nothing is written on a dead line),
   * then this match is marked ended (`game.x` → director.js → `final`; a PROVEN run still owed to the
   * room ends on its own `e`) and THE INSTANT AGAIN opens the next one — whose own GO starts the run. `no()` = no line / not the host / not
   * a room of one: the run goes on NOT COUNTED, as before.
   */
  function again(no) {
    const g = st && st.game, m = matchId, t0 = performance.now(), PN = st && st.players;
    const alone = !!g && g.mode === 'solo' && Object.keys(g.participants || {}).length === 1 && Object.keys(PN || {}).length === 1;
    if (gone || !g || g.matchId !== m || !alone || !isHost() || !mine(g) || dup()) { no('again'); return; }
    const on = () => !gone && m === matchId, now = () => performance.now();
    const until = (ok, ms) => new Promise(res => { const a = now(), iv = setInterval(() => { const v = ok(); if (v || !on() || now() - a > ms) { clearInterval(iv); res(!!v && on()); } }, 60); });
    const atFinal = () => { const x = st && st.game; return !!x && x.matchId === m && x.phase === 'final'; };
    lineBack({ ask: () => dbGet(dbRef(`rooms/${code}/hr/0`)), now, timer: (fn, ms) => setTimeout(fn, ms), stale: () => !on() }).then(ok => {
      if (!ok || !on()) return 'no answer';
      if (!atFinal() && !ranProven) {
        marked = true;
        expectRefusal(`rooms/${code}/game`, 'highrise: ending an unproven run\'s match — this phone is no longer the host', FRESH_GO_MS + 4000, 'not-host');
        dbSet(dbRef(`rooms/${code}/game/x/${uid}`), 1).catch(() => {});
      }
      return until(atFinal, Math.max(1500, QUICK_GO_MS - (now() - t0)));
    }).then(ok => {
      if (ok !== true) return ok || false;
      freshAt = now();
      return lazyImport(import('../kit/again.js'), '../kit/again.js').then(A => A.instantAgain());
    }).then(r => { if (on() && r !== true) no(r || 'again'); }, () => { if (on()) no('again'); });
  }
  /** THE PROOF: the new taps go up (`force` = now) — the writer above */
  function flush(force) { if (proven && S && !dup()) W.flush(force); }
  /** the run is over: the last chunk, then `e` — the host's step ends the match on it (a signal: never read as a score) */
  function over(r) {
    flush(true);
    if (proven && S && !isMatch) endTaps = S.taps();
    if (isMatch && !outSrv) outSrv = serverNow();   // (S1: the moment MY run ended — the host's podium before it is a late one)
    if (!proven || wroteE || dup()) return;
    wroteE = true; spent = true;
    W.end({ f: r.floor, t: r.tick, w: String(r.cause || '').slice(0, 12) });
  }
  /** S6 (a) — A DELIBERATE LEAVE mid-run: this phone is leaving its room (room.js's hub — never a kick) with a live proven match run → its END
   *  goes up AT ONCE, written straight: the proof writer sends nothing once the room is left (THE LATE PROOF CHUNK), and the others never wait
   *  18 s (+ a dropped signal's wait) for a phone that left. A SIGNAL only (the judge replays the taps handed over — never reads a score). */
  const roomGone = roomLeftOf(() => code);
  function leaveEnd() {
    if (leftSent || !isMatch || !runLive() || wroteE || dup() || !roomGone()) return;
    leftSent = true; wroteE = true;
    const r = S.result();
    expectRefusal(`${nodePath()}/e`, 'highrise: a leaver’s end — already written', 20_000, 'late-proof');
    proofIo(nodePath).end({ f: r.floor, t: r.tick, w: 'left' }).catch(() => {});
  }
  // ---- S4B — THE MATCH
  /** GO (a MATCH): this phone's own `go` — its proof of being there; the FIRST one to land is the match's (logic.js#firstGo). A
   *  TRANSACTION, never applied locally (THE NODES ARE THE TRUTH: the mirror holds confirmed GOs only). A refusal (this phone's clock a
   *  touch early, a rejoin) is looked at and tried again a few times — never a stuck start: the count runs on. */
  function askGoMatch() {
    if (goAsked || dup()) return;   // (a yielded tab never GOes — it watches)
    goAsked = true;
    const m = matchId, runs = runsNow(), node = runs ? runs[uid] : null;
    if (node && node.go > 0) { haveGo = true; return; }
    const again = () => { if (gone || m !== matchId) return; if (goTries++ < 7) setTimeout(() => { goAsked = false; }, 420); else refused(); };
    // (THE PROOF PASS: the stamp + the GO are the kit's — kit/proof-io.js#writeMatchGo, JAYWALK's too)
    writeMatchGo(treePath(), uid, 'highrise', runs).then(ok => { if (gone || m !== matchId) return; if (ok) haveGo = true; else again(); }, again);
  }
  /** THE PROOF PASS — "YOUR OWN PHONE MISSED THE GO" (REVIEW FIX A left it here): has a tower NOBODY TOUCHED already ended on the match's
   *  clock? (the fuse — the engine's own answer, never a guessed number) */
  function towerGone(St) {
    const tick = Math.floor((serverNow() - St.playAt) * TICK_HZ / 1000);
    if (tick <= 0) return false;
    const r = createRun({ seed: St.seed, mode: 'match', rules: mRules });
    stepTo(r, tick);
    return isOver(r);
  }
  /** the match's seed + tick 0 land (THE FIRST GO — in `play` the game's own): the stage takes the run; a rejoin replays this player's
   *  own taps so far; a WATCHER (not a participant) has no run of their own */
  function adoptMatch(St, runs) {
    const g = st.game, node = runs && mine(g) ? runs[uid] : null, old = node && node.c ? tapsFromChunks(node.c) : null;
    rsMine = matchRow(g && g.settings, code, matchId);   // (FUN PASS A: the host's NORMAL / TWIST MODE — the same row on every phone)
    mSeed = St.seed; mPlayAt = St.playAt; go = St.playAt; mRules = matchRules(runs, rsMine, matchCands(code, matchId));   // (ENDLESS: everyone in a match climbs THE FIRST GO's rule set · FUN PASS A: the NEW rows' majority, none yet = the match's own)
    W.reset({ sent: old ? old.length : 0, next: node && node.c ? Object.keys(node.c).length : 0, verify: !!(node && node.c) });
    if (node && node.go > 0) haveGo = true;
    if (node && node.e) { wroteE = true; callDone = true; }   // (a rejoin after their own end: straight to watching)
    for (const R of rivals.values()) resetRival(R, St.seed, mRules);
    rowsKey = ''; followUid = ''; adopted = true; started = true;
    // THE PROOF PASS — "YOUR OWN PHONE MISSED THE GO" (a hiccup on this phone AND the host's: it was climbing an UNPROVEN stand-in when
    // the real GO showed; or it simply comes late): it reaches the match's real clock with NO taps of its own, and on that clock the
    // fuse has already ended a tower nobody touched. It used to restart there and go "TOO SLOW" at floor 0 — a fall that never
    // happened. Now it WATCHES (a late joiner's view), told plainly: YOU MISSED THE START — NOT COUNTED. Its end is signalled (a GO of
    // its own may be there: the room does not wait 18 s for it); the server counts no player without a landed slab (MUST 3).
    missed = mine(g) && !(old && old.length) && !(node && node.e) && towerGone(St);
    if (dup() && mine(g)) { missed = false; callDone = true; S.spectate({ mode: 'match', seed: St.seed, t0: perfOf(St.playAt), rules: mRules }); }   // (a yielded tab only WATCHES its own match)
    else if (missed) {
      callDone = true;
      S.spectate({ mode: 'match', seed: St.seed, t0: perfOf(St.playAt), rules: mRules });
      S.hud().announce('YOU MISSED THE START — NOT COUNTED', 'passed');
    } else if (mine(g)) S.adopt({ mode: 'match', seed: St.seed, t0: perfOf(St.playAt), taps: old || [], rules: node && node.rs ? node.rs : rsMine });
    else S.spectate({ mode: 'match', seed: St.seed, t0: perfOf(St.playAt), rules: mRules });
  }
  /** 3 · 2 · 1 · GO — from the match's own tick 0 once the first GO has landed (till then the count the host set) */
  function drawCount(g, now) {
    const t0m = adopted ? mPlayAt : g.playAt, left = t0m - now;
    const txt = g.phase === 'final' || left < -700 ? '' : left <= 0 ? 'GO' : left > 3000 ? '' : String(Math.ceil(left / 1000));
    const key = !adopted && left <= 0 && g.phase !== 'final' ? 'GET READY' : txt;
    if (!countNames) countNames = Object.keys(g.participants || {}).sort((a, b) => (a === uid ? -1 : b === uid ? 1 : a < b ? -1 : 1)).map(u => ({ name: nameOf(u), hex: hexOf(u), me: u === uid }));
    S.hud().count(key, countNames);
  }
  /** everyone's proof nodes → their towers (rivals.js: each chunk once, no tap assumed) → THE PLACE NUMBER, the tags + tapes, the calls.
   *  S5 — ZERO GARBAGE IN A MATCH (it runs 10 × a second): each player's row is ONE record kept on their rival (YOURS on `meRow`), the
   *  list ONE array filled in place, a change found field by field (no key string), your own numbers read into a kept record */
  const rowList = [], meRec = { floor: 0, perfects: 0, over: false, made: false, cause: '' }, noMe = { floor: 0, over: true };
  let meRow = null, playersSeen = null;
  function feedRivals(g, runs, now) {
    const tick = Math.floor((now - mPlayAt) * TICK_HZ / 1000), me = climbs(g) ? S.me(meRec) : null, watched = S.watching(), parts = g.participants || {};   // (a phone that MISSED THE START has no tower of its own: a watcher's rows)
    let n = 0, dirty = false;
    // (REVIEW FIX A — SHOULD 5: a rival's name + colour were read ONCE — a player whose entry landed late stayed "GHOST" all match. The
    //  room's player list is a new object at every change: then (only then) every kept row reads its name + colour again)
    if (st.players !== playersSeen) {
      playersSeen = st.players; countNames = null;
      for (const R of rivals.values()) {
        const nm = nameOf(R.uid), hx = hexOf(R.uid);
        if (R.name !== nm || R.hex !== hx) { R.name = nm; R.hex = hx; R.rgb = rgbOf(hx); R.row.name = nm; R.row.hex = hx; R.row.rgb = R.rgb; dirty = true; }
      }
      if (meRow) { const nm = nameOf(uid), hx = hexOf(uid); if (meRow.name !== nm || meRow.hex !== hx) { meRow.name = nm; meRow.hex = hx; meRow.rgb = rgbOf(hx); dirty = true; } }
    }
    for (const u in parts) {
      if (u === uid) continue;
      let R = rivals.get(u);
      if (!R) { const hex = hexOf(u); R = { ...createRival(mSeed, 'match', mRules), uid: u, name: nameOf(u), hex, rgb: rgbOf(hex) }; R.row = { uid: u, name: R.name, hex, rgb: R.rgb, floor: -1, perfects: 0, over: false, end: '', silent: false, me: false, watched: false }; rivals.set(u, R); }
      if (!g.unproven) { feedRival(R, runs && runs[u]); capRival(R, tick); }
      const w = R.row, fl = R.run.floor, ov = rivalOver(R), en = rivalEnd(R), si = rivalSilent(R, tick), wa = watched === u;
      if (w.floor !== fl || w.over !== ov || w.end !== en || w.silent !== si || w.watched !== wa) { dirty = true; w.floor = fl; w.over = ov; w.end = en; w.silent = si; w.watched = wa; }
      w.perfects = R.run.perfects;
      if (rowList[n] !== w) { rowList[n] = w; dirty = true; }
      n++;
    }
    if (rowList.length > n + (me ? 1 : 0)) { rowList.length = n; dirty = true; }
    rowList.length = n;
    const calls = matchCalls(memo, me || noMe, rowList);
    if (me) {
      if (!meRow) { const hex = hexOf(uid); meRow = { uid, name: nameOf(uid), hex, rgb: rgbOf(hex), floor: -1, perfects: 0, over: false, end: '', silent: false, me: true, watched: false }; }
      const en = me.made ? 'made' : me.cause === 'cap' ? 'cap' : me.over ? 'out' : '';
      if (meRow.floor !== me.floor || meRow.over !== me.over || meRow.end !== en) { dirty = true; meRow.floor = me.floor; meRow.over = me.over; meRow.end = en; }
      meRow.perfects = me.perfects;
      rowList.push(meRow);
      if (rowsKey !== 'me') { rowsKey = 'me'; dirty = true; }
    } else if (rowsKey !== 'them') { rowsKey = 'them'; dirty = true; }
    if (dirty) S.rivals(rowList);
    if (calls.length) {
      const hud = S.hud();
      let pass = false;
      for (let i = 0; i < calls.length; i++) { const c = calls[i]; hud.announce(c.text, c.kind); if (c.kind === 'pass' || c.kind === 'passed') pass = true; }
      if (S.sfx && pass) { try { S.sfx.play('pass'); } catch { /* audio is polish */ } }
    }
    return rowList;
  }
  /** OUT in a match: the cause's words over the scene for a moment, then Call the Winner (two or more still climbing), then WATCHING */
  function afterOut(g, runs, rows) {
    liveRuns = runs;
    const since = performance.now() - outAt, r = outRes, hud = S.hud(), others = rows.filter(x => !x.me), live = others.filter(x => !x.over);
    if (r && !outCard && mine(g) && since < 60000) {
      const made = r.cause === 'made';
      outCard = h(`div.hi-outcard${made ? '.is-made' : ''}`, h('div.hi-outcard-k', made ? 'THE FINISH LINE' : 'OUT'), finLine(h('div.hi-ec-cause', g.unproven || !haveGo || lateGo ? 'NOT COUNTED' : END_WORDS[r.cause] || 'THE TOWER STANDS'), 'highrise', made), h('div.hi-outcard-n', `${r.floor} ${r.floor === 1 ? 'FLOOR' : 'FLOORS'}`));
      hud.over.append(outCard);
      setTimeout(() => { if (outCard) outCard.classList.add('is-gone'); }, made ? MADE_SHOW_MS : OUT_SHOW_MS);
    }
    if (!callDone && r && mine(g) && (r.cause === 'miss' || r.cause === 'thin' || r.cause === 'slow') && since > CALL_AFTER_MS && g.phase === 'play' && !g.unproven && wroteE) {
      callDone = true;
      const cands = live.map(x => x.uid), made = runs && runs[uid] && runs[uid].k;
      // (JAYWALK's THE LATE k WRITE: never a pick for a player whose own end is already here; a refusal after the match moved on is expected)
      callEl = showCall({ canPick: u => !(liveRuns && liveRuns[u] && liveRuns[u].e != null), expect: 'highrise call: the match moved on before the pick landed', overlay: hud.over, game: g, st: { live: { calls: made ? { [uid]: made } : {} } }, me: uid, player: u => st.players[u] || { name: 'GHOST', color: 'cyan', avatar: 'ghost' }, candidates: cands, path: `${nodePath()}/k`,
        line: u => { const R = rivals.get(u), n = R ? R.run.floor : 0; return `${n} ${n === 1 ? 'FLOOR' : 'FLOORS'}`; }, intro: n => `${n} still climbing — who builds the tallest? A right call earns game-night points.`,
        ended: () => !st.game || st.game.phase !== 'play' || st.game.matchId !== matchId, onState: msg => { callLine = msg === 'NO CALL' ? '' : msg; callEl = null; }, isDestroyed: () => gone });
    }
    // WHOM THE WATCHER FOLLOWS: the player picked on the altimeter (any of them) · else the one picked by a tap while they climb · else THE LEADER
    const held = since >= (r && r.cause === 'made' ? MADE_SHOW_MS : 900) || !climbs(g), here = live.filter(x => !x.silent);   // (S7: a lost phone is no one to watch)
    if (held && !callEl && others.length) {
      // (S5: the one you follow STAYS while they climb — the leader was picked again at every pump: level players swapped the view every floor;
      //  THE CLOSE's REVIEW: a tap's pick is spent once it is followed — a pick left behind made `follow` ignore followUid again)
      const f = pickAny && rivals.has(pickAny) ? pickAny : follow(others, followPick || followUid);
      if (f && f !== followUid) { followUid = f; followPick = ''; const R = rivals.get(f); S.watch({ uid: f, name: R.name, seed: mSeed, rules: R.rules, taps: R.taps, done: () => R.done }); rowsKey = ''; }
    }
    let txt = '';
    if (S.watching() || !climbs(g) || since > 900) {
      const F = others.find(x => x.uid === followUid);
      const fl = F && S.watching() === F.uid && S.watchFloor() >= 0 ? S.watchFloor() : F ? F.floor : 0;   // (REVIEW FIX A: the floor of the tower as it is DRAWN — the delayed playback)
      if (F && here.length) txt = `WATCHING ${F.name} · ${fl}${live.length > 1 || F.over ? ' · TAP FOR THE NEXT' : ''}`;
      else if (F) txt = `${F.name}’S TOWER · ${fl}`;
      if (!here.length) {
        // (everyone seen is out: the room waits for an end not yet signalled — a dropped signal gets its time)
        const wait = Object.keys(g.participants || {}).filter(u => !(runs && runs[u] && runs[u].e) && !(u === uid && wroteE));
        txt = g.unproven ? 'WAITING FOR THE END' : wait.length ? `WAITING FOR ${nameOf(wait[0])}${wait.length > 1 ? ` + ${wait.length - 1}` : ''} · NO SIGNAL` : txt || 'THE END';
      }
      if (callLine) txt += ` · ${callLine}`;
      if (dup()) txt = `PLAYING IN YOUR OTHER TAB${txt ? ` · ${txt}` : ''}`;
    }
    if (txt !== watchKey) { watchKey = txt; hud.watching(final ? '' : txt); }
  }
  /** THE MATCH, pumped ten times a second (the count's own moments are not state changes) + at every state change */
  function pumpMatch() {
    const g = st && st.game;
    if (gone || !g || !S || g.matchId !== matchId) return;
    const runs = runsNow(), now = serverNow();
    dupEdge(runs);
    drawCount(g, now);
    // (FUN PASS A — THE START MESSAGE: a TWIST MODE match — every phone, at the count, before the first slab: TWIST MODE · the match's twist)
    if (cardFor !== matchId && g.phase === 'count' && isTwistMode(g.settings)) { cardFor = matchId; S.twist('match', Math.max(1500, g.playAt - now + 1800), twistOf(matchRow(g.settings, code, matchId))); }
    if (mine(g) && !goAsked && !haveGo && (g.phase === 'play' || (g.phase === 'count' && now >= g.playAt - GO_EARLY_MS))) askGoMatch();
    // the seed + tick 0 (match.js#startOf: THE NODES ARE THE TRUTH) — in the count and in `play` alike; the game's own only with no node to read (UNPROVEN)
    const St = startOf(g, runs, code);
    // (THE CLOSE's REVIEW: never adopted from the game alone while the proof mirror is still on its way — a refresh mid-run took the
    //  match with NO taps of its own: floor 0, TOO SLOW. A proven match in `play` always has a node to read: wait for it.)
    if (St && (mSeed !== St.seed || mPlayAt !== St.playAt) && (runs || g.unproven)) adoptMatch(St, runs);
    // (THE PROOF PASS: a GO of this phone's own that landed LATER than the window after THE FIRST GO is no run — the server drops it
    //  (core/proof.js#onTime): nothing is written for it, the out card says NOT COUNTED. On the re-published rules such a GO is refused.)
    const myNode = runs ? runs[uid] : null;
    lateGo = !!myNode && goOf(myNode) > 0 && !onTime(myNode, firstGo(runs));
    // (THE CONSOLE FIX: once proven, the host's game can not take it back — participants / `unproven` rewritten mid-run stopped the chunks)
    proven = !lateGo && ((haveGo && !g.unproven && mine(g)) || everProven);
    if (dup()) proven = false;   // (a yielded duplicate tab is never proven — it writes nothing)
    if (proven) everProven = true;
    leaveEnd();
    // (… a phone that MISSED THE START and has a GO of its own: its end is signalled once — the room never waits 18 s for it)
    if (missed && proven && !wroteE) { wroteE = true; spent = true; W.end({ f: 0, t: 0, w: 'slow' }); }
    // (THE CLOSE's REVIEW — SHOULD 1's take-back: a run that ENDED while the match was marked unproven (the host's hiccup) never wrote its
    //  `e` (over() needs `proven`) — once proven again, the end goes up now: Call the Winner opens, the match does not wait 18 s)
    if (proven && started && !wroteE && !missed && S && S.me(meRec).over) over(S.result());
    if (proven && adopted && !wroteRs && !(runs && runs[uid] && (runs[uid].rs != null || runs[uid].c))) writeRs();   // (the rules: only before the log's first chunk)
    if (adopted && !final) {
      const rows = feedRivals(g, runs || {}, now);
      if (outRes || !climbs(g)) afterOut(g, runs, rows);
    }
    // THE PODIUM for everyone (the host's step) — once this player's own end has been SEEN (the stage's end hold, the finish's light);
    // a watcher, a refresh on it: at once
    // (THE CLOSE's REVIEW: … and never held for ever — a tower still climbing when the match is over (its chunks did not arrive: nothing
    //  more can count) gets the podium after FINAL_HOLD_MS)
    // (THE CONSOLE FIX: never over a live proven tower of this phone's own — it climbs on to its own end; never for a match the room has
    //  left (the router holds this screen: it follows the room once the run is written); and it waits for a rival's tower still LIVE —
    //  the host's `final` came early — the cap ends that wait)
    const RH = globalThis.__nsRunHold;
    // (S1 — THE HOST RE-SCORED: a silent phone's end landed after the podium — director.js#rescore: every phone's podium follows)
    if (g.phase === 'final' && final && resKey(g) !== finalRes) { dropFinal(); showFinal(podiumGame(g)); }
    if (g.phase === 'final' && !final && !runLive() && !(RH && RH.on)) {
      if (!finalSeen) finalSeen = performance.now();
      const waiting = !g.unproven && adopted && liveWait.wait({ code, matchId, runs, presence: st.presence, now, skip: uid }).length > 0;
      if (!waiting && (!adopted || !climbs(g) || performance.now() - finalSeen > FINAL_HOLD_MS || (S.state().shown && (!outRes || performance.now() - outAt > (outRes.cause === 'made' ? 1400 : 500))))) { S.hud().count('', null); S.hud().watching(''); showFinal(podiumGame(g)); }
    }
    if (RH && (RH.on || RH.wait) && !holdsRun()) pingRouter();   // (the run is over + written — follow the room)
  }
  /** the stage's end moment in a match: OUT (or the finish / the bell) — the watcher's view follows; the podium comes with the host's step */
  function endMatch(r) { if (!outRes) { outRes = r; outAt = performance.now(); } sync(); return { own: false, watch: true }; }

  /** the end card's moment: a PROVEN run ends on the console's podium (it comes with the host's step); an UNPROVEN one on the stage's own card */
  function end() {
    if (!proven) { showLeave(); return { own: true, note: notCounted(whyNot) }; }   // (HIGH RISE PAD + GO: the reason, said plainly — NO CONNECTION when the line gave no answer)
    clearTimeout(finalTimer);
    // (the end has not reached the room — no signal: never a frozen screen; the run is in the node / the queue and counts when it lands)
    finalTimer = setTimeout(() => { if (!gone && !final && S) { S.showCard('NO SIGNAL — YOUR RUN COUNTS WHEN IT IS BACK'); showLeave(); } }, FINAL_WAIT_MS);
    sync();
    return { own: false };
  }
  /** the stage's own card has no console foot: its way out (the unproven run / no signal) */
  function showLeave() {
    if (leaveBtn || !S) return;
    const PN = globalThis.__nsPlayNow, soloRoom = !!(PN && PN.isSolo && PN.isSolo());
    leaveBtn = h('button.hi-leave', { type: 'button', 'data-press': '', 'data-pad': 'b', onclick: () => { leaveBtn.classList.add('is-busy'); Promise.resolve(soloRoom ? PN.leave() : backToLobby()).catch(() => leaveBtn && leaveBtn.classList.remove('is-busy')); } }, soloRoom ? 'BACK HOME' : 'BACK TO THE ROOM');
    S.el.append(leaveBtn);
  }
  function dropFinal() { if (final) { final.destroy(); final = null; } if (finalWrap) { finalWrap.remove(); finalWrap = null; } }
  /** A YIELDED DUPLICATE TAB, EVERY EDGE: a match tab that yields is adopted again as a WATCHER (its local run can no longer be written); a tab
   *  that TAKES OVER is adopted again from the node — a refresh's rejoin: its own taps replayed, writing on. One tab only ever writes a node. */
  function dupEdge(runs) {
    const d = dup();
    if (d === wasDup || !S) return;
    wasDup = d;
    const n = runs && runs[uid];
    if (isMatch) {
      if (!adopted || final) return;
      mSeed = ''; mRules = RULES_DEFAULT; rsMine = RULES_DEFAULT; mPlayAt = 0; adopted = false; proven = false; followUid = ''; followPick = ''; pickAny = ''; rowsKey = '';
      if (outCard) { outCard.remove(); outCard = null; }
      if (callEl) { callEl.remove(); callEl = null; }
      if (!d) { everProven = false; haveGo = false; goAsked = false; wroteE = false; outRes = null; callDone = false; S.hud().watching(''); watchKey = ''; }
      return;
    }
    if (d) { proven = false; return; }
    // (a SOLO run: the tab that takes over goes back to the node — its run so far, or the welcome)
    if (started && !final && (whyNot === 'dup' || (ranProven && n && n.go > 0 && !n.e))) { started = false; spent = false; wroteE = false; S.hideCard(); S.restart(); }
  }
  /** the console's podium frame; its body = this game's end screen (final.js#finalScene) */
  function showFinal(g) {
    clearTimeout(finalTimer);
    if (leaveBtn) { leaveBtn.remove(); leaveBtn = null; }
    if (callEl) { callEl.remove(); callEl = null; }
    if (outCard) { outCard.remove(); outCard = null; }
    S.hideCard();   // (THE REVIEW: the podium takes the screen — the stage's own NO SIGNAL card is put away, a key can not restart under it)
    // (a MATCH's rows: everyone in order with their floor + how their tower ended + their perfects — the console lists them as slim cards)
    const res = g.results || {}, solo = g.mode === 'solo';
    final = createFinal({ game: g, rows: gameStandings(g).map(r => ({ uid: r.uid, rank: r.rank, score: r.floor, ...(solo ? {} : { note: `${g.unproven ? 'NOT COUNTED' : END_WORDS[(res[r.uid] || {}).w] || 'NO TOWER'} · ${perfectsLine(r.perfects)}` }) })), players: st.players, me: uid, presence: st.presence, kicker: solo ? 'HIGH RISE · SOLO' : 'HIGH RISE · MATCH', mode: solo ? 'SOLO' : 'MATCH', scoreLabel: 'FLOORS', winnerLine: nm => `${nm} BUILT THE TALLEST` });
    finalRes = resKey(st.game || g);
    // S9 — THE PODIUM's FALLBACK: in a match the shared block (ui/end-board.js — lazy) is the only LIST of the places; if it did not load, or
    // its kits failed (no rows), a plain three-line list in the body shows the top 3 and their floors
    clearTimeout(plainT);
    if (!solo) { const rows = gameStandings(g).slice(0, 3), F = final; plainT = setTimeout(() => plainList(F, rows), PLAIN_AFTER_MS); }
    finalWrap = h('div.hi-final', final.el);
    S.el.classList.add('is-final'); S.el.append(finalWrap);
    // THE CONTROLLER: the podium's A / B marks count only PAD_ARM_MS after it shows (the marks are put back then — the kit presses what it finds)
    const marks = [...finalWrap.querySelectorAll('[data-pad]')].map(el => [el, el.getAttribute('data-pad')]);
    for (const [el] of marks) el.removeAttribute('data-pad');
    clearTimeout(padArm);
    padArm = setTimeout(() => { for (const [el, k] of marks) if (el.isConnected) el.setAttribute('data-pad', k); }, PAD_ARM_MS);
  }
  function plainList(F, rows) {
    if (gone || F !== final || !F.el.isConnected || F.el.querySelector('.eb.has-rows') || F.el.querySelector('.hi-fin-plain')) return;
    const body = F.el.querySelector('.final-body') || F.el, n = r => Math.max(0, Math.floor(Number(r.floor) || 0));
    const P = h('div.hi-fin-plain', h('ol', ...rows.map(r => h('li', { class: r.uid === uid ? 'is-me' : null }, h('b', String(r.rank)), h('span', nameOf(r.uid)), h('i', `${n(r)} ${n(r) === 1 ? 'FLOOR' : 'FLOORS'}`)))));
    body.append(P);
    // (the block that comes LATE — a slow line — takes over: the plain list goes)
    const iv = setInterval(() => { if (!P.isConnected || gone) { clearInterval(iv); return; } if (F.el.querySelector('.eb.has-rows')) { P.remove(); clearInterval(iv); } }, 500);
    setTimeout(() => clearInterval(iv), 30000);
  }
  function sync() {
    const g = st && st.game;
    if (!g || !S) return;
    if (matchLeft()) lateProof('seen');   // (from the moment this phone sees the match end, a chunk / e still in flight is an expected refusal)
    if (isMatch) {
      pumpMatch();
      if (final) final.refresh();
      return;
    }
    dupEdge(runsNow());
    if (g.phase === 'final' && g.matchId === matchId && !final && !marked && (!started || S.state().shown)) showFinal(g);   // (a run's own end is SEEN first — the stage's end hold)
    // a refresh mid-run: the run so far is in the node — taken back at once (the fuse has most likely ended it: its end is written now)
    if (!isMatch && g.phase === 'play' && mine(g) && !started && !dup() && !S.state().starting) { const runs = runsNow(), n = runs ? runs[uid] : null; if (n && n.go > 0 && !n.e) S.start(); }
    if (final) final.refresh();
  }

  return {
    mount(el, state) {
      st = state; code = state.code; uid = state.uid; matchId = state.game ? state.game.matchId : '';
      isMatch = !!state.game && state.game.mode !== 'solo';
      cur = { go: askGo, frame: () => flush(false), over, end: r => (isMatch ? endMatch(r) : end(r)), watchTap: () => { pickAny = ''; const rows = [...rivals.values()].map(R => ({ uid: R.uid, floor: R.run.floor, perfects: R.run.perfects, over: rivalOver(R) })); followPick = nextFollow(rows, followUid); }, watchPick: u => { if (u !== uid && rivals.has(u)) pickAny = u; }, hide: () => { if (S && started && !S.state().over) flush(true); }, shown: () => { if (isMatch) { if (adopted && mPlayAt && S) S.setT0(perfOf(mPlayAt)); } else if (proven && go > 0 && S && !S.state().over) S.setT0(perfOf(go)); }, friends: () => friends };
      const had = unpark();
      if (had) { S = had; el.replaceChildren(S.el); S.el.classList.remove('is-final'); S.restart(); }
      else S = createStage(el, drv);
      if (!S) return;
      S.el.classList.add('hi-game');
      // THE NEXT FRIEND's tape (lines.js — YOUR TABLE's HIGH RISE bests, the SERVER's: empty while counting is OFF)
      loadTable(uid).then(T => { if (gone || !T) return; friends = T.friends; if (T.best > 0) ls.set(SRV_BEST_KEY, T.best); if (S) S.friends(); });
      if (TEST) globalThis.__hiGame = { stage: S, writer: () => W.state(), state: () => ({ matchId, go, proven, holds: holdsRun(), liveWaited: liveWait.waited(), spent, started, sent: W.state().sent, chunks: W.state().chunks, acked: W.state().acked, lateGo, missed, wroteE, final: !!final, leave: !!leaveBtn, friends: friends.map(f => `${f.n} ${f.v}`), stage: S.state(),
        isMatch, haveGo, dup: dup(), whyNot, outSrv, finalRes, leftSent, plain: !!(S && S.el.querySelector('.hi-fin-plain')), seed: mSeed, playAt: mPlayAt, adopted, watching: S.watching(), follow: followUid, call: !!callEl, callLine, out: !!outRes, outCard: !!outCard, hud: S.matchState(),
        rivals: [...rivals.values()].map(R => ({ uid: R.uid, name: R.name, floor: R.run.floor, perfects: R.run.perfects, taps: R.taps.length, over: rivalOver(R), end: rivalEnd(R), done: R.done, bad: R.bad, silent: !!(R.row && R.row.silent) })) }), setFriends(f) { friends = f; S.friends(); } };
      if (isMatch) { S.setMatch(true); pumpIv = setInterval(pumpMatch, 100); }
      sync();
      // PLAY AGAIN's remount (the console's INSTANT AGAIN): the next run starts at once — its tap WAS the PLAY AGAIN
      if (!isMatch && performance.now() - (globalThis.__nsAgainAt || -1e9) < 3000 && state.game && state.game.phase === 'play' && mine(state.game)) S.start();
    },
    holdsRun,
    update(state) { st = state; sync(); },
    unmount() {
      gone = true; clearTimeout(goTimer); clearTimeout(finalTimer); clearTimeout(padArm); clearTimeout(plainT); clearInterval(pumpIv);
      if (callEl) { callEl.remove(); callEl = null; }
      leaveEnd();   // (S6 (a) — a LEAVE whose pump never saw it: the end goes up now, straight)
      if (S && started && !S.state().over) flush(true);   // (a QUIT mid-run: what was dropped is in the proof)
      W.close();   // (… what is logged leaves now, in order; nothing is tried again once the view is gone)
      if (final) final.destroy();
      if (finalWrap) finalWrap.remove();
      if (leaveBtn) leaveBtn.remove();
      if (cur && cur.go === askGo) cur = null;
      if (S) { if (!isMatch && performance.now() - (globalThis.__nsAgainAt || -1e9) < 3000) park(S); else S.destroy(); }
      S = null;
    },
  };
}
