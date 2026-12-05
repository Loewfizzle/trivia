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
import { SRV_BEST_KEY, BEST_KEY, BEST_M_KEY, cleanBest } from './lines.js';
import { endLogo, warmLogo } from './endscreen.js';
import { setShareExtra } from './final.js';
import { createStage } from './stage.js';
import { soloGo, GO_WAIT_MS } from '../highrise/go.js';

export { GO_WAIT_MS };
/** an UNPROVEN run's words (the stage's quiet line while it is on + its podium's cause) */
export const NOT_COUNTED = Object.freeze({ net: 'NOT COUNTED — NO CONNECTION', line: 'NOT COUNTED — NO LINE TO THE BOARD', pause: 'NOT COUNTED PAST THE PAUSE — NO CONNECTION', long: 'NOT COUNTED PAST THE PAUSE — OVER 10 MINUTES', dup: 'NOT COUNTED — OPEN IN ANOTHER TAB' });
export const notCounted = why => (why === 'no answer' || why === 'late' ? NOT_COUNTED.net : why === 'dup' ? NOT_COUNTED.dup : NOT_COUNTED.line);
/** a hold's stamp is waited this long (the count is 2.4 s) · the phone's own margin for "was the pause granted" (FREEFALL's) */
export const STAMP_WAIT_MS = 2300, GRANT_PHONE_MS = 1500;
/** the podium is waited this long after a proven run's end before the stage says NO SIGNAL */
export const FINAL_WAIT_MS = 6000;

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
  let go = 0, proven = false, spent = false, started = false, wroteE = false, whyNot = '', goTimer = 0, finalTimer = 0, capN = -1, final = null, finalWrap = null, holdSrv = 0, holdN = 0, pauseWhy = 'pause', againing = false, lastR = null;
  const mine = g => !!(g && g.participants && g.participants[uid]);
  const treePath = () => `rooms/${code}/sw/${matchId}`, nodePath = () => `${treePath()}/${uid}`;
  const perfOf = srv => performance.now() - (serverNow() - srv);
  const matchLeft = () => !!matchId && (!st.game || st.game.matchId !== matchId || st.game.phase !== 'play');
  const report = (msg, kind) => lazyImport(import('../../errlog.js'), '../../errlog.js').then(m => m.reportError(new Error(msg), kind)).catch(() => {});
  const refused = () => report('SIDEWAYS: the proof node was refused — the run plays UNPROVEN (re-publish database.rules.json: rooms/{CODE}/sw)', 'rules');
  const dup = () => !!(st && st.dupTab);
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
    count: () => { if (!S || !proven) return 0; const n = finalCount(S.run(), S.holdTicks()); return capN >= 0 && n > capN ? capN : n; },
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
    setShareExtra({ isNew: !!r.isNew, look: r.look || lookNow() });
    // THE HERO FRAME is staged + kept here (the crash is on screen: never a frame of the run)
    lazyImport(import('./share.js'), './share.js').then(m => { if (S && !gone) m.keepShot(matchId, S.shot(960, 620)); }).catch(() => {});
    flush(true);
    if (!proven || wroteE || dup()) return;
    wroteE = true; spent = true;
    W.end({ c: r.corners, t: r.outTick, w: String(r.cause || '').slice(0, 12) });
  }
  /** after THE CRASH: a proven run waits for the host's podium (this phone — a room of one); an unproven one marks its match ended */
  function end() {
    if (!proven) {
      const g = st && st.game;
      if (g && g.matchId === matchId && g.phase === 'play' && isHost() && mine(g)) {
        expectRefusal(`rooms/${code}/game`, 'sideways: ending an unproven run\'s match — this phone is no longer the host', 8000, 'not-host');
        dbSet(dbRef(`rooms/${code}/game/x/${uid}`), 1).catch(() => {});
      }
    }
    clearTimeout(finalTimer);
    finalTimer = setTimeout(() => { if (!gone && !final && S) S.setNote('NO SIGNAL — YOUR RUN COUNTS WHEN IT IS BACK'); }, FINAL_WAIT_MS);
    sync();
  }
  function showFinal(g) {
    clearTimeout(finalTimer);
    final = createFinal({ game: g, rows: gameStandings(g).map(r => ({ uid: r.uid, rank: r.rank, score: r.corners })), players: st.players, me: uid, presence: st.presence, kicker: 'SIDEWAYS · SOLO', mode: 'SOLO', scoreLabel: 'CORNERS', winnerLine: nm => `${nm} TOOK THE MOST CORNERS` });
    // THE END SCREEN's HEADER = THE DRIFT LOGO (FREEFALL F4B's way)
    const kick = final.el.querySelector('.sheet-kicker');
    if (kick) { kick.classList.add('sw-kick'); kick.replaceChildren(endLogo('solo')); }
    finalWrap = h('div.sw-final', final.el);
    host.classList.add('is-final'); host.append(finalWrap);
  }
  function sync() {
    const g = st && st.game;
    if (!g || !S) return;
    if (matchLeft()) lateProof('seen');
    if (g.phase === 'final' && g.matchId === matchId && !final && !againing && (!started || S.state() === 'end')) showFinal(g);
    if (final) final.refresh();
  }
  const hooks = () => ({
    go: askGo, resume, holds: HOLDS_MAX, onUnstamped: unstamped,
    onRun: () => { warmLogo(); },
    onFrame: () => { if (proven) W.flush(false); },
    onHide: held => { if (S && started && S.state() !== 'end') { if (held) { holdSrv = serverNow(); pauseWhy = 'pause'; holdN = finalCount(S.run(), S.holdTicks()); } flush(held ? 'now' : true); } },
    onOut: over, onEnd: end,
    // YOUR BEST: the SERVER's (the best it last told this phone); while counting is OFF, this phone's test-page best + its own gold line
    best: { read: () => ({ corners: cleanBest(ls.get(SRV_BEST_KEY)) || cleanBest(ls.get(BEST_KEY)), metres: cleanBest(ls.get(BEST_M_KEY)) }), write: (c, m) => { ls.set(BEST_M_KEY, m); } },
  });
  return {
    mount(el, state) {
      st = state; code = state.code; uid = state.uid; matchId = state.game ? state.game.matchId : '';
      host = h('div.sw-game');
      el.append(host);
      const had = unpark();
      if (had) { S = had; S.moveTo(host); S.hooks(hooks()); S.toTitle(); }
      else S = createStage(host, { ...hooks(), music: 'console', look: lookNow, hook: TEST ? '__swStage' : '', testBot: TEST ? (new URLSearchParams(location.search).get('swbot') || '') : '' });
      if (TEST) globalThis.__swGame = { stage: S, writer: () => W.state(), state: () => ({ matchId, go, proven, spent, started, wroteE, whyNot, final: !!final, last: lastR }) };
      sync();
    },
    holdsRun: () => !!S && started && (S.state() === 'run' || S.state() === 'held' || S.state() === 'go'),
    update(state) { st = state; sync(); },
    unmount() {
      gone = true; clearTimeout(goTimer); clearTimeout(finalTimer);
      if (S && started && S.state() !== 'end') flush(true);
      W.close();
      if (final) final.destroy();
      if (finalWrap) finalWrap.remove();
      if (S) { if (performance.now() - (globalThis.__nsAgainAt || -1e9) < 3000) park(S); else S.destroy(); }
      if (host) host.remove();
      S = null;
      void backToLobby; void setState;
    },
  };
}
