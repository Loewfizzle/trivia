// SIDEWAYS — THE GAME's SCREEN in the cartridge (P4A — docs/sideways.md "THE GAME"; FREEFALL's view.js SOLO path is the pattern). THE
// STAGE (stage.js — the same run as the lab + the test page) with the cartridge's hooks: THE GO (the tap — the run's seed is picked by the
// server's time AFTER it, laid behind THE DIP), THE PROOF (kit/proof-writer.js → rooms/{CODE}/sw/{matchId}/{uid}), THE HOLD (the page
// hidden: PAUSED · 3 · 2 · 1, its way back STAMPED), the end (`e`), then the console's podium frame with this game's body (final.js).
// A run with no proof (no line, the rules not re-published, a GO answered late) still PLAYS — on its own seed — and SAYS it is not counted.
import { h } from '../../ui/dom.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { dbRef, set as dbSet, get as dbGet, runTransaction, serverTimestamp, serverNow, expectRefusal } from '../../firebase.js';
import { isHost, setState } from '../../store.js';
import { createProofWriter, roomLeftOf } from '../kit/proof-writer.js';
import { proofIo, stampT0 } from '../kit/proof-io.js';
import { liveKeyFor } from '../registry.js';
import { createFinal } from '../../ui/final.js';
import { backToLobby } from '../../host.js';
import { seedOf, gameStandings, endWords } from './logic.js';
import { CLOCK, START_LEAD_MS, START_LATE_MS, HOLDS_MAX, HOLD_MAX_MS, RULES, finalCount, packRange, eventsOf, chunkTimes } from './proof.js';
import { BOARD, SRV_BEST_KEY, BEST_KEY, BEST_M_KEY, cleanBest, learnRun } from './lines.js';
import { endLogo, warmLogo } from './endscreen.js';
import { setShareExtra, setRunNote } from './final.js';
import { createStage } from './stage.js';
import { soloGo, GO_WAIT_MS } from '../highrise/go.js';
// P4B — THE MATCH (FREEFALL F4B's view.js match path, step by step)
import { colorHex } from '../../config.js';
import { showCall } from '../kit/call.js';
import { firstGo, onTime, goOf } from '../../core/proof.js';
import { writeMatchGo } from '../kit/proof-io.js';
import { createRouterPing, createLiveWait, END_OWED_MS } from '../kit/run-hold.js';
import { startOf, liveOf, CALL_WINDOW_MS, ordinal } from './match.js';
import { rescoredNow, scoreMatchNode, scoreNode } from './director.js';
import { follow, nextFollow } from './ghosts.js';
import { replay, ST_RUN } from './engine.js';
import { TICK_HZ, RULE_SETS } from './tuning.js';
import { logFromChunks } from './proof.js';

export { GO_WAIT_MS };
/** an UNPROVEN run's words (the stage's quiet line while it is on + its podium's cause) */
export const NOT_COUNTED = Object.freeze({ net: 'NOT COUNTED — NO CONNECTION', line: 'NOT COUNTED — NO LINE TO THE BOARD', pause: 'NOT COUNTED PAST THE PAUSE — NO CONNECTION', long: 'NOT COUNTED PAST THE PAUSE — OVER 10 MINUTES', dup: 'NOT COUNTED — OPEN IN ANOTHER TAB' });
export const notCounted = why => (why === 'no answer' || why === 'late' ? NOT_COUNTED.net : why === 'dup' ? NOT_COUNTED.dup : NOT_COUNTED.line);
/** a hold's stamp is waited this long (the count is 2.4 s) · the phone's own margin for "was the pause granted" (FREEFALL's) */
export const STAMP_WAIT_MS = 2300, GRANT_PHONE_MS = 1500;
/** the podium is waited this long after a proven run's end before the stage says NO SIGNAL */
export const FINAL_WAIT_MS = 6000;
/** FIX B — S13: the line over the crashed car when the podium can not come (no signal) — gone when it does */
export const NO_SIGNAL = 'NO SIGNAL — YOUR RUN COUNTS WHEN IT IS BACK';
/** FIX B — S15 (FREEFALL FIX B — S9's): the match podium's PLAIN LIST — the shared board block not in after this long (its chunk failed to
 *  load: a podium with only your own number) → the top 3 + the winner's line, plain; the block that comes late takes over */
export const PLAIN_AFTER_MS = 3000;
// P4B — THE MATCH's numbers (FREEFALL F4B's): the podium waits ≤ 3 s for this phone's own run · a phone writes its GO 1.8 s before the
// count's end · the OUT card 2.3 s → Call the Winner → WATCH · the call's sheet only while 4 s of its window are left
export const FINAL_HOLD_MS = 3000, GO_EARLY_MS = 1800, OUT_SHOW_MS = 2300, CALL_AFTER_MS = OUT_SHOW_MS + 400, WATCH_AFTER_MS = OUT_SHOW_MS + 500, CALL_MARGIN_MS = 4000;
/** the line on a late joiner's phone (a spectator: dealt in at REMATCH) */
export const NOT_HERE = 'PLAYING — WAIT FOR THE REMATCH';

// (the pass's own checks on a LOCAL emulator page only: never on the live site)
const TEST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '');
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, String(v)); } catch { /* fine */ } } };
const lookNow = () => (typeof document !== 'undefined' && document.body && document.body.dataset.look === 'day' ? 'day' : 'night');
// THE SCENE STAYS WARM over PLAY AGAIN (the console's INSTANT AGAIN remounts the view for the next match): the stage is parked 2.5 s
let parked = null;
const unpark = () => { if (!parked) return null; clearTimeout(parked.t); const p = parked; parked = null; return p.S; };
const park = S => { if (parked) { clearTimeout(parked.t); parked.S.destroy(); } S.el.remove(); parked = { S, t: setTimeout(() => { if (parked && parked.S === S) { parked = null; S.destroy(); } }, 2500) }; };
const newSeed = () => { const a = new Uint32Array(2); crypto.getRandomValues(a); return [...a].map(x => x.toString(36)).join(''); };

export function createView() {
  let S = null, st = null, gone = false, code = '', uid = '', matchId = '', host = null;
  let soloStrand = '';   // (FIX A — S6: a solo run that ended when the page closed — its line on the blocked title)
  let go = 0, proven = false, spent = false, started = false, wroteE = false, whyNot = '', goTimer = 0, finalTimer = 0, plainT = 0, capN = -1, final = null, finalWrap = null, holdSrv = 0, holdN = 0, pauseWhy = 'pause', againing = false, lastR = null;
  // P4B — the match
  let isMatch = false, haveGo = false, goAsked = false, goTries = 0, mSeed = '', mPlayAt = 0, adopted = false, pumpIv = 0, lateGo = false, missed = false, everProven = false, finalSeen = 0, stranded = false;
  let wasDup = false;   // (U1 — TWO TABS)
  let outAt = 0, outRes = null, outShown = false, callEl = null, callLine = '', callDone = false, liveRuns = null, followUid = '', followPick = '', watchKey = '', countNames = null, playersSeen = null, partsSeen = null, outSrv = 0, finalRes = '';
  const meRec = { corners: 0, over: false, cause: '' };
  const hexOf = u => colorHex(((st.players && st.players[u]) || {}).color) || '#00f0ff';
  const nameOf = u => String(((st.players && st.players[u]) || {}).name || 'GHOST').toUpperCase();
  const pingRouter = createRouterPing(), liveWait = createLiveWait(liveOf);
  const mine = g => !!(g && g.participants && g.participants[uid]);
  const treePath = () => `rooms/${code}/sw/${matchId}`, nodePath = () => `${treePath()}/${uid}`;
  const perfOf = srv => performance.now() - (serverNow() - srv);
  const matchLeft = () => !!matchId && (!st.game || st.game.matchId !== matchId || (st.game.phase !== 'play' && !(isMatch && st.game.phase === 'count')));   // (a match: the count's last 2 s take a GO)
  const report = (msg, kind) => lazyImport(import('../../errlog.js'), '../../errlog.js').then(m => m.reportError(new Error(msg), kind)).catch(() => {});
  const refused = () => report('SIDEWAYS: the proof node was refused — the run plays UNPROVEN (re-publish database.rules.json: rooms/{CODE}/sw)', 'rules');
  const dup = () => !!(st && st.dupTab);
  // SIDEWAYS — THE RED CLOUD (Dec 16): a page that can NOT draw the game (no WebGL — stage.js#noGl) can never drive a run: it asks no GO, a GO
  // it already had ends at once (a missed start's way: `e` at 0), and it NEVER holds the room's move (THE RUN HOLD) — its run never steps, so
  // before this a no-WebGL guest stayed on "can't draw the game" for good while its room went back to the lobby (the cloud's smoke red)
  const blind = () => !!(S && S.noGl);
  let lkGame = null, lkKey = null;
  const runsNow = () => { const g = st && st.game; if (!g) return null; if (g !== lkGame) { lkGame = g; lkKey = liveKeyFor(g); } return (st.liveKey === lkKey && st.live && st.live.runs) || null; };
  let lateSeen = '';
  function lateProof(why) {
    if (lateSeen === matchId || !proven) return;
    lateSeen = matchId;
    for (const k of ['c', 'e', 'h']) expectRefusal(`${nodePath()}/${k}`, `sideways: a proof write after the match ended (${why})`, 90_000, 'late-proof');
  }
  // THE PROOF (kit/proof-writer.js — JAYWALK's + HIGH RISE's + FREEFALL's): the run's events go up in chunks, the server's time on each
  const W = createProofWriter({
    count: () => { if (!S || !proven || missed || blind()) return 0; const n = finalCount(S.run(), S.holdTicks()); return capN >= 0 && n > capN ? capN : n; },
    pack: (a, b) => packRange(S.run(), S.holdTicks(), a, b), entriesOf: eventsOf,
    chunkMax: CLOCK.chunkMax, chunks: CLOCK.chunks, flushMs: () => CLOCK.flushMs, left: matchLeft, gone: roomLeftOf(() => code),
    onLate: why => { lateProof(why); }, onDead: why => report(`SIDEWAYS: the proof log could not be completed (${why}) — the run can not count`, 'rules'),
    io: proofIo(nodePath),
  });
  // THE RULE SET: recorded on the node once, right behind its GO (best effort — the judge reads none as this one)
  function writeRs() {
    const path = `${nodePath()}/rs`;
    expectRefusal(path, 'sideways rs: already written (a rejoin) or the rules are not re-published yet', 90_000);
    dbSet(dbRef(path), RULES).catch(() => {});
  }
  /** THE GO (the tap): THE STAMP + this run's GO (a transaction, never applied locally) → the seed (the server's time) + tick 0 */
  function askGo() {
    const m = matchId, path = `${nodePath()}/go`;
    return new Promise(res => {
      let done = false;
      const stale = () => done || gone || m !== matchId;
      const fin = G => { done = true; clearTimeout(goTimer); started = true; res(G); };
      const proof = goAt => { if (stale()) return; go = goAt; proven = true; whyNot = ''; wroteE = false; capN = -1; W.reset(); writeRs(); fin({ seed: seedOf(code, matchId, go), t0: perfOf(go + START_LEAD_MS), note: '' }); };
      const unproven = why => { if (stale()) return; if (why === 'refused') refused(); go = 0; proven = false; spent = true; whyNot = why; W.reset(); fin({ seed: newSeed(), t0: performance.now() + 250, note: notCounted(why) }); };
      if (dup()) { unproven('dup'); return; }
      if (spent || matchLeft()) { unproven('again'); return; }
      soloGo({
        write: () => {
          expectRefusal(path, 'sideways GO: already written (a rejoin) or the rules are not published yet', GO_WAIT_MS + 6000);
          return stampT0(treePath(), 'sideways').then(() => (stale() ? Promise.reject(new Error('the run stopped waiting')) : runTransaction(dbRef(path), cur => (cur == null ? serverTimestamp() : undefined), { applyLocally: false })));
        },
        read: () => dbGet(dbRef(nodePath())).then(snap => snap.val()),
        now: () => performance.now(), timer: (fn, ms) => { goTimer = setTimeout(fn, ms); }, stale: () => gone || m !== matchId,
      }).then(r => {
        if (!(r.go > 0)) { if (r.why !== 'left') unproven(r.why); return; }
        if (r.c || serverNow() - r.go > START_LATE_MS) { unproven(r.c ? 'again' : 'late'); return; }
        proof(r.go);
      });
    });
  }
  // A HOLD's way back, stamped (h/{i} = the SERVER's time the 3 · 2 · 1 began) — only once its own chunk was stamped in time (THE PAUSE GAP)
  function resume(i) {
    if (!proven || dup()) return Promise.resolve(performance.now());
    const m = matchId, path = `${nodePath()}/h/${i}`;
    if (matchLeft()) lateProof('seen');
    expectRefusal(path, 'sideways: a hold\'s stamp — the rules are not re-published yet, or the match moved on', STAMP_WAIT_MS + 4000);
    return new Promise(res => {
      const t = setTimeout(() => res(0), STAMP_WAIT_MS);
      const stamp = () => dbSet(dbRef(path), serverTimestamp()).then(() => dbGet(dbRef(path))).then(snap => {
        clearTimeout(t); const v = snap.val();
        if (typeof v === 'number' && holdSrv > 0 && v - holdSrv > HOLD_MAX_MS - 30000) { pauseWhy = 'long'; res(-1); return; }
        res(!gone && m === matchId && typeof v === 'number' && v > 0 ? perfOf(v) : 0);
      });
      granted(i, holdSrv).then(ok => { if (ok === false) { clearTimeout(t); res(-1); return null; } return stamp(); }).catch(() => { clearTimeout(t); res(0); });
    });
  }
  function granted(i, held) {
    const need = holdN, from = performance.now();
    const read = () => dbGet(dbRef(`${nodePath()}/c`)).then(snap => {
      const T = chunkTimes(snap.val());
      if (!T) return false;
      let n = 0;
      for (const k of T) { n += k.hn || 0; if (n > i) return !(held > 0) || k.at - held <= GRANT_PHONE_MS; }
      return false;
    });
    return new Promise((res, rej) => {
      const look = () => {
        if (gone) { rej(new Error('the view is gone')); return; }
        if (W.state().acked >= need) { read().then(res, rej); return; }
        if (performance.now() - from > STAMP_WAIT_MS - 300) { rej(new Error('the hold\'s chunk is not acknowledged yet')); return; }
        setTimeout(look, 60);
      };
      look();
    });
  }
  /** a hold's way back went on WITHOUT its stamp: nothing past that hold is sent (the judge counts the run up to it) */
  function unstamped() { if (!proven || !S) return ''; if (capN < 0) capN = finalCount(S.run(), S.holdTicks()); return NOT_COUNTED[pauseWhy] || NOT_COUNTED.pause; }
  function flush(force) { if (proven && S && !dup()) W.flush(force); }
  /** OUT: the last chunk, then `e` (the phone's claim — the judge never reads it; the host's step needs it to close the match) */
  function over(r) {
    lastR = r;
    setShareExtra({ isNew: false, look: r.look || lookNow() });   // (FIX B — S11: NEW BEST only from the server's answer — final.js)
    learnRun(ls, r.corners);   // (FIX B — S20: a real run counts toward THE FIRST-PLAY HINT's end)
    // THE HERO FRAME is staged + kept here (the crash is on screen: never a frame of the run)
    lazyImport(import('./share.js'), './share.js').then(m => { if (S && !gone) m.keepShot(matchId, S.shot(960, 620)); }).catch(() => {});
    if (isMatch && !outSrv) outSrv = serverNow();
    if (!isMatch) setRunNote(proven && !dup() ? null : { matchId, corners: r.corners, why: (dup() ? NOT_COUNTED.dup : whyNot ? notCounted(whyNot) : NOT_COUNTED.line).replace(/^NOT COUNTED — /, '') });   // (FIX A — S7 (a))
    flush(true);
    if (!proven || wroteE || dup()) return;
    wroteE = true; spent = true;
    W.end({ c: r.corners, t: r.end != null ? r.end : r.outTick, w: String(r.cause || '').slice(0, 12) });
  }
  /** after THE CRASH: a proven run waits for the host's podium (this phone — a room of one); an unproven one marks its match ended */
  function end() {
    if (!proven) {
      const g = st && st.game;
      if (g && g.matchId === matchId && g.phase === 'play' && isHost() && mine(g)) {
        expectRefusal(`rooms/${code}/game`, 'sideways: ending an unproven run\'s match — this phone is no longer the host', 8000, 'not-host');
        dbSet(dbRef(`rooms/${code}/game/x/${uid}`), 1).catch(() => {});
      } else if (g && g.matchId === matchId && g.phase === 'play') { setState({ quit: g.matchId }); return; }   // (FIX A — S16 = FREEFALL FIX B — S8: a phone that can not end the match — not the host, or not in it — never stays on the crashed car: the console's quit)
    }
    clearTimeout(finalTimer);
    finalTimer = setTimeout(() => { if (!gone && !final && S) S.runLine(proven ? NO_SIGNAL : notCounted(whyNot)); }, FINAL_WAIT_MS);   // (FIX B — S13: the run's own line — the title's note was hidden under the run · PHONE BEHAVIOUR: never "counts when it is back" of a run whose GO never got through)
    sync();
  }

  // ---- P4B — THE MATCH (FREEFALL F4B's view.js, step by step): the count · every phone's own GO in its last 2 s (THE FIRST GO picks the seed
  // + tick 0) · my run on the clock, my proof node · the rivals' ghosts (their nodes, mirrored) · OUT → the card → Call the Winner → WATCH
  // THE LEADER · the podium (the host's step; the nodes are the truth). A hidden phone is NOT paused — its run goes on (the stage: no holds).
  function askGoMatch() {
    if (goAsked || dup() || blind()) return;
    goAsked = true;
    const m = matchId, runs = runsNow(), node = runs ? runs[uid] : null;
    if (node && node.go > 0) { haveGo = true; return; }
    const tryAgain = () => { if (gone || m !== matchId) return; if (goTries++ < 7) setTimeout(() => { goAsked = false; }, 420); else refused(); };
    writeMatchGo(treePath(), uid, 'sideways', runs).then(ok => { if (gone || m !== matchId) return; if (ok) { haveGo = true; writeRs(); } else tryAgain(); }, tryAgain);
  }
  /** "YOUR OWN PHONE MISSED THE GO": a car NOBODY STEERED would already be off the road at the world's tick (no straighten: in seconds) */
  function carGone(St) {
    const tick = Math.floor((serverNow() - St.playAt) * TICK_HZ / 1000);
    if (tick <= 0) return false;
    const v = replay(St.seed, [], RULE_SETS[St.rs] || RULE_SETS[RULES], undefined, tick);
    return v.ok && v.st !== ST_RUN;
  }
  /** a refresh mid-match: the run's clock ran on without this page — its end is written from the node AS IT STANDS (the judge's own
   *  replay; the last input then held until the road ends it), and this phone WATCHES */
  function strand(node, g) {
    if (stranded) return;
    stranded = true; spent = true; wroteE = true; callDone = true;
    const r = scoreMatchNode({ ...g, seed: mSeed, playAt: mPlayAt, g0: firstGo(runsNow() || {}) }, node);
    expectRefusal(`${nodePath()}/e`, 'sideways: the end of a run from before a refresh — already written, or the match moved on', 20_000, 'late-proof');
    proofIo(nodePath).end({ c: r.c || 0, t: r.e >= 0 ? r.e : 0, w: String(r.w || 'left').slice(0, 12) }).catch(() => {});
  }
  function adoptMatch(St, runs) {
    mSeed = St.seed; mPlayAt = St.playAt; go = St.playAt;
    const g = st.game, node = runs && mine(g) ? runs[uid] : null, old = node && node.c ? logFromChunks(node.c) : null, moves = old ? old.log.length : 0;
    W.reset({ sent: moves, next: node && node.c ? Object.keys(node.c).length : 0, verify: !!(node && node.c) });
    if (node && node.go > 0) haveGo = true;
    if (node && node.e) { wroteE = true; callDone = true; outShown = true; }
    if (node && node.k && typeof node.k.w === 'string') callLine = `YOUR CALL · ${nameOf(node.k.w)}`;
    followUid = ''; adopted = true; started = true; partsSeen = null;
    missed = mine(g) && !moves && !(node && node.e) && carGone(St);
    feedRivals(g, runs || {});
    const t0 = perfOf(St.playAt), rs = St.rs || RULES;
    if (dup()) { missed = false; S.adopt({ seed: St.seed, rs, t0, spectate: true }); }
    else if (mine(g) && moves && !(node && node.e)) { S.adopt({ seed: St.seed, rs, t0, spectate: true }); strand(node, g); }
    else if (missed || !mine(g) || (node && node.e)) { callDone = callDone || missed; S.adopt({ seed: St.seed, rs, t0, spectate: true }); }
    else S.adopt({ seed: St.seed, rs, t0 });
  }
  /** 3 · 2 · 1 · GO — from the match's own tick 0 once THE FIRST GO has landed (till then the count the host set) */
  function drawCount(g, now) {
    const t0m = adopted ? mPlayAt : g.playAt, left = t0m - now;
    const txt = g.phase === 'final' || left < -700 ? '' : left <= 0 ? (adopted ? '' : 'GO') : left > 3000 ? '' : String(Math.ceil(left / 1000));
    if (!countNames) countNames = Object.keys(g.participants || {}).sort((a, b) => (a === uid ? -1 : b === uid ? 1 : a < b ? -1 : 1)).map(u => ({ name: nameOf(u), hex: hexOf(u), me: u === uid }));
    S.count(txt, txt ? countNames : null, left);   // (at '1' the GO is the page's own timeline: `left` ms on — nothing written at tick 0)
  }
  /** every proof node → its ghost (each chunk once); the rivals' list built again only when the players / participants changed */
  function feedRivals(g, runs) {
    const parts = g.participants || {};
    if (st.players !== playersSeen || parts !== partsSeen) {
      playersSeen = st.players; partsSeen = parts; countNames = null;
      const seats = Object.keys(parts).sort();
      S.setGhosts(seats.filter(u => u !== uid).map(u => ({ uid: u, name: nameOf(u), seat: seats.indexOf(u) })));
    }
    if (!g.unproven) for (const u in parts) if (u !== uid) S.feedGhost(u, runs[u]);
    return S.ghostRows();
  }
  /** after my OUT: the card (2.3 s) → Call the Winner → WATCH THE LEADER (a tap = the next car) */
  function afterOut(g, runs, rows) {
    liveRuns = runs;
    const since = performance.now() - outAt, r = outRes, others = rows.filter(x => !x.me), live = others.filter(x => !x.over);
    if (r && !outShown && mine(g) && since < 60000) {
      outShown = true;
      S.outCard({ kicker: r.cause === 'cap' ? 'TIME’S UP' : 'OUT', words: g.unproven || !haveGo || lateGo ? 'NOT COUNTED' : r.cause === 'cap' ? 'THE BELL' : endWords(r.cause), corners: r.corners, ms: OUT_SHOW_MS });
    }
    const g0 = firstGo(runs), cands = live.filter(x => !x.lost && onTime(runs && runs[x.uid], g0)).map(x => x.uid);
    const inWindow = r && r.end >= 0 && serverNow() < mPlayAt + r.end * 1000 / TICK_HZ + CALL_WINDOW_MS - CALL_MARGIN_MS;
    if (!callDone && r && mine(g) && (r.cause === 'out' || r.cause === 'car' || r.cause === 'jump' || r.cause === 'cop') && since > CALL_AFTER_MS && g.phase === 'play' && !g.unproven && wroteE && cands.length && inWindow) {
      callDone = true;
      const made = runs && runs[uid] && runs[uid].k;
      callEl = showCall({ canPick: u => !(liveRuns && liveRuns[u] && liveRuns[u].e != null), expect: 'sideways call: the match moved on before the pick landed', overlay: S.over, game: g, st: { live: { calls: made ? { [uid]: made } : {} } }, me: uid, player: u => st.players[u] || { name: 'GHOST', color: 'cyan', avatar: 'ghost' }, candidates: cands, path: `${nodePath()}/k`,
        line: u => { const x = others.find(o => o.uid === u); return `${x ? x.corners : 0} CORNERS`; }, intro: n => `${n} still driving — who takes the most corners? A right call earns game-night points.`,
        ended: () => !st.game || st.game.phase !== 'play' || st.game.matchId !== matchId, onState: msg => { callLine = msg === 'NO CALL' ? '' : msg; callEl = null; }, isDestroyed: () => gone });
    }
    const held = since >= WATCH_AFTER_MS || !mine(g) || missed || stranded;
    if (held && !callEl && others.length) {
      const f = follow(others, followPick || followUid);
      if (f && f !== followUid) { followUid = f; followPick = ''; S.watch(f); }
    }
    let txt = '';
    if (S.watching() || !mine(g) || since > WATCH_AFTER_MS) {
      const F = others.find(x => x.uid === followUid), c = F && S.watching() === F.uid && S.watchCorners() >= 0 ? S.watchCorners() : F ? F.corners : 0;
      const up = live.filter(x => !x.lost);
      const hint = up.length > 1 || (F && (F.over || F.lost)) ? 'TAP FOR THE NEXT' : '';
      if (F && up.length) txt = `WATCHING ${F.name} · ${c}`;
      else if (F) txt = `${F.name} · ${c} CORNERS`;
      if (!up.length) {
        const wait = Object.keys(g.participants || {}).filter(u => !(runs && runs[u] && runs[u].e) && !(u === uid && wroteE));
        txt = g.unproven ? 'WAITING FOR THE END' : wait.length ? `WAITING FOR ${nameOf(wait[0])}${wait.length > 1 ? ` + ${wait.length - 1}` : ''} · NO SIGNAL` : txt || 'THE END';
      }
      if (missed) txt = `YOU MISSED THE START — NOT COUNTED${txt ? ` · ${txt}` : ''}`;
      else if (!mine(g)) txt = `${NOT_HERE}${txt ? `\n${txt}` : ''}`;
      const sub = [callLine, up.length && F && hint ? (callLine ? 'TAP: NEXT' : hint) : ''].filter(Boolean).join(' · ');
      if (sub) txt += `\n${sub}`;
    }
    if (txt !== watchKey) { watchKey = txt; S.watchLine(final ? '' : txt); }
  }
  function pumpMatch() {
    const g = st && st.game;
    if (gone || !g || !S || g.matchId !== matchId) return;
    const runs = runsNow(), now = serverNow();
    drawCount(g, now);
    if (mine(g) && !goAsked && !haveGo && (g.phase === 'play' || (g.phase === 'count' && now >= g.playAt - GO_EARLY_MS))) askGoMatch();
    const St = startOf(g, runs, code);
    if (St && (mSeed !== St.seed || mPlayAt !== St.playAt) && (runs || g.unproven)) adoptMatch(St, runs);
    const myNode = runs ? runs[uid] : null;
    lateGo = !!myNode && goOf(myNode) > 0 && !onTime(myNode, firstGo(runs));
    proven = !lateGo && ((haveGo && !g.unproven && mine(g)) || everProven);
    if (dup()) proven = false;
    if (proven) everProven = true;
    if ((missed || blind()) && proven && !wroteE) { wroteE = true; spent = true; W.end({ c: 0, t: 0, w: 'out' }); }
    if (proven && started && !wroteE && !missed && !stranded && S.me(meRec).over && S.result()) over(S.result());
    if (adopted && !final) {
      const rows = feedRivals(g, runs || {});
      if (outRes || !mine(g) || missed || stranded || dup()) afterOut(g, runs, rows);
    }
    const RH = globalThis.__nsRunHold;
    if (g.phase === 'final' && !final && !runLive() && !(RH && RH.on)) {
      if (!finalSeen) finalSeen = performance.now();
      const waiting = !g.unproven && adopted && liveWait.wait({ code, matchId, runs, presence: st.presence, now, skip: uid }).length > 0;
      if (!waiting && (!adopted || !mine(g) || performance.now() - finalSeen > FINAL_HOLD_MS || (S.state() === 'end' && (!outRes || performance.now() - outAt > 500)))) { S.count('', null); S.watchLine(''); showFinal(podiumGame(g)); }
    } else if (final && g.phase === 'final' && String(g.rescored || 0) !== finalRes) { final.destroy(); final = null; if (finalWrap) { finalWrap.remove(); finalWrap = null; } showFinal(podiumGame(g)); }
    if (RH && (RH.on || RH.wait) && !holdsRun()) pingRouter();
  }
  // (U1: `!wroteE` — a run whose end is written is no live one: a page back after its own end only watches, its parked car never "over" — it held the podium back)
  const runLive = () => isMatch && proven && started && adopted && !missed && !stranded && !wroteE && !!S && !blind() && !S.me(meRec).over;
  function holdsRun() {
    if (!isMatch) return !!S && started && (S.state() === 'run' || S.state() === 'held' || S.state() === 'go');
    if (gone || !proven || !S || blind()) return false;
    if (runLive()) return true;
    if (!wroteE || !outRes) return false;
    const since = performance.now() - outAt;
    return since < OUT_SHOW_MS || (since < END_OWED_MS && W.owes());
  }
  const scoredNow = g => rescoredNow(g, runsNow(), serverNow(), code);   // (THE EMPTY PODIUM: a phone holding none / a part of the runs keeps the host's)
  const lateMine = g => !!outSrv && mine(g) && g.endAt > 0 && outSrv > g.endAt;
  const podiumGame = g => (liveWait.waited() || lateMine(g) ? scoredNow(g) : g);
  function endMatch(r) { if (!outRes) { outRes = r; outAt = performance.now(); if (!outSrv) outSrv = serverNow(); } sync(); }
  /** FIX B — Group 3: THE ACCOUNT's best (THE BOARD's own row for this player — /api profile `table`, JAYWALK's) → the server's word on this
   *  phone (SRV_BEST_KEY) → the stage reads it again. Polish: no profile / offline = the phone's own (nothing breaks) */
  function askBest() {
    lazyImport(import('../../profile/api.js'), '../../profile/api.js').then(A => A.api('profile', { action: 'table', b: BOARD })).then(d => {
      const me = ((d && d.rows) || []).find(r => r && r.me), v = cleanBest(me && me.v);
      if (!v || gone || v === cleanBest(ls.get(SRV_BEST_KEY))) return;
      ls.set(SRV_BEST_KEY, v);
      if (S && S.refreshBest) S.refreshBest();
    }).catch(() => {});
  }
  function showFinal(g) {
    clearTimeout(finalTimer);
    if (callEl) { callEl.remove(); callEl = null; }
    S.outCard(null); S.watchLine(''); S.hudOff(true); S.runLine('');
    const solo = g.mode === 'solo', res = g.results || {};
    final = createFinal({ game: g, rows: gameStandings(g).map(r => ({ uid: r.uid, rank: r.rank, score: r.corners, ...(solo ? {} : { note: g.unproven ? 'NOT COUNTED' : (res[r.uid] || {}).bad ? 'NO RUN' : endWords((res[r.uid] || {}).w) || 'NO RUN' }) })), players: st.players, me: uid, presence: st.presence, kicker: solo ? 'SIDEWAYS · SOLO' : 'SIDEWAYS · MATCH', mode: solo ? 'SOLO' : 'MATCH', scoreLabel: 'CORNERS', winnerLine: nm => `${nm} TOOK THE MOST CORNERS` });
    // THE END SCREEN's HEADER = THE DRIFT LOGO (FREEFALL F4B's way) — SOLO · MATCH under it
    const kick = final.el.querySelector('.sheet-kicker');
    if (kick) { kick.classList.add('sw-kick'); kick.replaceChildren(endLogo(solo ? 'solo' : 'match')); }
    finalWrap = h('div.sw-final', final.el);
    host.classList.add('is-final'); host.append(finalWrap);
    finalRes = String((st.game || g).rescored || 0);
    clearTimeout(plainT);
    if (!solo) { const rows = gameStandings(g).slice(0, 3), F = final; plainT = setTimeout(() => plainList(F, rows), PLAIN_AFTER_MS); }
  }
  /** FIX B — S15: the plain standings (the board block's chunk never came) — FREEFALL's, in SIDEWAYS's words */
  function plainList(F, rows) {
    if (gone || F !== final || !F.el.isConnected || F.el.querySelector('.eb.has-rows') || F.el.querySelector('.sw-fin-plain')) return;
    const body = F.el.querySelector('.final-body') || F.el, n = r => Math.max(0, Math.floor(Number(r.corners) || 0));
    const top = rows.filter(r => r.rank === 1), win = top.length === 1 ? `${nameOf(top[0].uid)} TOOK THE MOST CORNERS` : 'A SHARED FIRST';
    const P = h('div.sw-fin-plain', h('div.sw-fin-win', win), h('ol', ...rows.map(r => h('li', { class: r.uid === uid ? 'is-me' : null }, h('b', String(r.rank)), h('span', nameOf(r.uid)), h('i', `${n(r)} ${n(r) === 1 ? 'CORNER' : 'CORNERS'}`)))));
    body.append(P);
    // (the block that comes LATE — a slow line — takes over: the plain list goes)
    const iv = setInterval(() => { if (!P.isConnected || gone) { clearInterval(iv); return; } if (F.el.querySelector('.eb.has-rows')) { P.remove(); clearInterval(iv); } }, 500);
    setTimeout(() => clearInterval(iv), 30000);
  }
  function sync() {
    const g = st && st.game;
    if (!g || !S) return;
    // U1 — TWO TABS (FREEFALL FIX B — G2's way): a tab that yields WATCHES, a tab handed the match back takes it up AS A REFRESH does — from the node
    // as it stands. Before: the tab that took over stayed a watcher and never wrote the run's end (the room waited for it), the one handed back
    // wrote on behind an end the other tab had written
    { const d = dup(); if (isMatch && d !== wasDup && adopted && !final) { mSeed = ''; mPlayAt = 0; adopted = false; } wasDup = d; }
    if (matchLeft()) lateProof('seen');
    if (isMatch) { pumpMatch(); if (final) final.refresh(); return; }
    // FIX A — S16 (FREEFALL FIX B — S8): a phone NOT in the room's solo run (back after the host started it alone) holds no run — its tap's GO
    // would be refused and its end never written · S6: a run that ended when the page closed (below) — its line, and no throwaway run
    S.block(g.phase !== 'final' && g.matchId === matchId && !mine(g) ? NOT_HERE : g.phase !== 'final' && g.matchId === matchId ? soloStrand : '');
    if (g.phase === 'final' && g.matchId === matchId && !final && !againing && (!started || S.state() === 'end')) showFinal(g);
    // FIX A — S6 (FREEFALL's line): a refresh / an iOS page kill mid-run — the node holds its GO + its chunks and no end: the run can not be taken
    // back up (its clock ran on); its end is written from the node AS IT STANDS (the judge's own replay) and the podium comes with the host's step
    if (g.phase === 'play' && g.matchId === matchId && mine(g) && !started && !dup() && S.state() !== 'go') { const runs = runsNow(), n = runs ? runs[uid] : null; if (n && n.go > 0 && !n.e) strandSolo(n); }
    if (final) final.refresh();
  }
  function strandSolo(node) {
    if (stranded) return;
    stranded = true; spent = true; wroteE = true;
    const r = scoreNode(code, matchId, node, true), c = Math.max(0, r.c | 0);
    soloStrand = `YOUR RUN ENDED WHEN THE PAGE CLOSED · ${c} CORNER${c === 1 ? '' : 'S'}`;
    S.block(soloStrand);
    expectRefusal(`${nodePath()}/e`, 'sideways: the end of a run from before a refresh — already written, or the match moved on', 20_000, 'late-proof');
    proofIo(nodePath).end({ c, t: r.t > 0 ? r.t : 0, w: String(r.w || 'left').slice(0, 12) }).catch(() => {});
  }
  const hooks = () => ({
    go: askGo, resume, holds: isMatch ? 0 : HOLDS_MAX, onUnstamped: unstamped,
    matchT0: () => (isMatch && adopted && mPlayAt > 0 ? perfOf(mPlayAt) : null),   // (FIX A — S17: THE CLOCK AFTER A LOCK)
    onWatchTap: () => { followPick = nextFollow(S.ghostRows(), followUid); },
    onRun: () => { warmLogo(); },
    onFrame: () => { if (proven) W.flush(false); },
    onHide: held => { if (S && started && S.state() !== 'end') { if (held) { holdSrv = serverNow(); pauseWhy = 'pause'; holdN = finalCount(S.run(), S.holdTicks()); } flush(held || isMatch ? 'now' : true); } },   // (FIX A — S3: a match's hidden phone sends NOW)
    onOut: over, onEnd: r => (isMatch ? endMatch(r) : end(r)),
    // YOUR BEST: the SERVER's (THE BOARD's best for this account — FIX B Group 3: asked for at the mount, so any phone shows it) → the gold
    // line at that CORNER COUNT (stage.js#bestFind); no account best known (no profile, never answered, offline on a new phone) → this
    // phone's own best distance as before (the fallback)
    best: { read: () => { const srv = cleanBest(ls.get(SRV_BEST_KEY)); return srv ? { corners: srv, metres: 0, by: 'corners' } : { corners: cleanBest(ls.get(BEST_KEY)), metres: cleanBest(ls.get(BEST_M_KEY)) }; }, write: (c, m) => { ls.set(BEST_M_KEY, m); } },
  });
  return {
    mount(el, state) {
      st = state; code = state.code; uid = state.uid; matchId = state.game ? state.game.matchId : '';
      isMatch = !!state.game && state.game.mode !== 'solo';
      host = h('div.sw-game');
      el.append(host);
      const had = isMatch ? null : unpark();
      if (had) { S = had; S.moveTo(host); S.hooks(hooks()); S.toTitle(); }
      // (THE LOOK LOCK — a match: the host's AUTO / DAY / NIGHT at the start, every phone's for the whole match; solo: THE GAME LOOK, live)
      else S = createStage(host, { ...hooks(), music: 'console', whatsNew: !isMatch, look: () => { const L = isMatch && st && st.game ? st.game.look : ''; return L === 'day' || L === 'night' ? L : lookNow(); }, hook: TEST ? '__swStage' : '', match: isMatch, testBot: TEST ? (new URLSearchParams(location.search).get('swbot') || '') : '' });
      if (TEST) globalThis.__swGame = { stage: S, writer: () => W.state(), state: () => ({ matchId, go, proven, spent, started, wroteE, whyNot, final: !!final, last: lastR, isMatch, haveGo, seed: mSeed, playAt: mPlayAt, adopted, lateGo, missed, stranded, blind: blind(), holds: holdsRun(), watching: S ? S.watching() : '', follow: followUid, call: !!callEl, callLine, out: !!outRes, hud: S ? S.matchState() : null }) };
      if (isMatch) { S.setMatch(true); pumpIv = setInterval(pumpMatch, 100); }
      sync();
      askBest();
    },
    holdsRun,
    update(state) { st = state; sync(); },
    unmount() {
      gone = true; clearTimeout(goTimer); clearTimeout(finalTimer); clearTimeout(plainT); clearInterval(pumpIv);
      if (callEl) { callEl.remove(); callEl = null; }
      if (S && started && S.state() !== 'end') flush(true);
      // (a deliberate LEAVE mid-run in a match: what was played is in the proof, and its end is said — FREEFALL's FIX B — S6 (a))
      const A = globalThis.__arcade && globalThis.__arcade.state;
      if (isMatch && runLive() && !wroteE && !dup() && (!A || A.code !== code || !(A.players && A.players[uid]))) { const r = S.me(meRec); wroteE = true; spent = true; W.end({ c: r.corners, t: S.run().car.t, w: 'left' }); }
      W.close();
      if (final) final.destroy();
      if (finalWrap) finalWrap.remove();
      if (S) { if (!isMatch && performance.now() - (globalThis.__nsAgainAt || -1e9) < 3000) park(S); else S.destroy(); }
      if (host) host.remove();
      S = null;
      void backToLobby; void setState;
    },
  };
}
