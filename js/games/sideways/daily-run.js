// SIDEWAYS' DAILY — THE PHONE HALF (THE SIDEWAYS DAILY A — docs/sideways.md "THE DAILY"; the server half: api/_lib/sideways-daily.js). A DAILY RUN
// module for js/screens/daily.js#openRun (DAILY_RUNS — never the room cartridge: nothing here is in SIDEWAYS' preload graph / its budget). MINIMAL
// by the owner's code budget: the REAL stage (stage.js — the run, its look, its sounds, THE GL HUD) driven by the daily's hooks; the look, the
// ticket, the share + the how-to are DAILY B's.
//   THE RUN: the tap = START → the day's SEALED seed + the try's node + tick 0 (3 s on: the stage's dip + its wait) → play; every new final event
//   goes up at once on the try's node (the writer's 250 ms beat). THE PAUSE (3 a try): hidden with a pause left = the run HELD (the stage's own
//   PAUSED; the hold `!` goes up AT ONCE) → back: ≤ 1.5 s for the last chunk to land, then START = the way back — the server stamps it (the leg's
//   tick 0 = the stamp + 2.4 s: the stage's 3 · 2 · 1) and hands back the run so far (adopted when this page's differs — a fresh page always).
//   No pause left: a hide ENDS the try (`e`, FINISH with keepalive). A hold the server could not count = the try ENDED there (the end card says
//   so). Hidden before tick 0 = back to the start line (the next tap starts the same try over). THE ROOM WINS = a FREE hold (js/screens/daily.js).
import { h } from '../../ui/dom.js';
import { tubeButton } from '../../ui/components.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { loadSheet } from '../lazy-view.js';
import { dbRef, set as dbSet, serverTimestamp, serverNow, want, release, expectRefusal } from '../../firebase.js';
import { api } from '../../profile/api.js';
import { createDailyJudge } from '../../daily/judge.js';
import { todayNow } from '../../daily/today.js';
import { createProofWriter } from '../kit/proof-writer.js';
import { CLOCK, finalCount, packRange, RESUME_LEAD_MS } from './proof.js';
import { TRIES, HOLDS, ALL_HOLDS, swCorners } from './daily.js';

export const GAME_ID = 'sideways';
const WANT = 'sideways-daily';
/** back on screen: the last chunk a moment to land before the way back's START */
export const LAND_WAIT_MS = 2500;   // (THE PAUSE GAP is 2 s: a hold's chunk later than that never counts anyway)
const TEST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '');
const cornersOf = c => `${c} ${c === 1 ? 'CORNER' : 'CORNERS'}`;
const holdsLine = n => (n <= 0 ? 'NO PAUSE LEFT' : `${n} ${n === 1 ? 'PAUSE' : 'PAUSES'} LEFT`);
/** how a try ended that the SERVER ended (START on a held try) — the end card's line */
const ENDED = { hold: 'NOT PAUSED — THE TRY ENDED WHEN YOU LEFT', cut: 'THE TRY ENDED WHERE THE SIGNAL DROPPED', over: 'THE TRY HAD ENDED', bad: 'THIS TRY COULDN’T BE CHECKED', fin: '', gone: '' };

/** the run's shell (one player; the try's own course comes from START) */
export const daily = {
  on: false,
  create: ({ date, uid, now, daySet } = {}) => ({ id: GAME_ID, mode: 'daily', matchId: `swd${String((daySet && daySet.day) || date || '').replace(/\D/g, '')}`, day: (daySet && daySet.day) || date, phase: 'play', playAt: 0, startedAt: now, participants: { [uid]: true } }),
};
/** THE DAILY KIT's judge: start · finish · pause (THE ROOM WINS — a FREE hold on the server: the room checked there) */
export function createApiJudge() {
  return createDailyJudge(GAME_ID, { moves: { pause: room => ({ room }) } });
}

export function createView() {
  let host = null, ctx = null, S = null, gone = false, wanted = false, card = null, lineEl = null;
  let leg = null;        // the try in play: { path, tri, day, left, pl (the pauses left), room, K0 (chunks already on the node), B0 (events already on it) }
  let state = 'idle';    // 'idle' · 'starting' · 'live' · 'held' · 'ending' · 'done'
  let W = null, lastChunk = Promise.resolve(), resuming = false, roomHeld = false, finAfter = null;
  const perfOf = srv => performance.now() - (serverNow() - srv);
  const playing = () => state === 'live' || state === 'held' || state === 'starting';
  /** every event this page has is ACKED on the node (the hold's chunk may still wait in the writer's pipe behind an earlier one — the server
   *  reads the node at the way back's START: an event still queued would be lost with the hold) — or `ms` passed */
  const drained = () => { if (!W || !S || !leg) return true; const st = W.state(); return !!st.dead || st.acked >= Math.max(0, finalCount(S.run(), S.holdTicks()) - leg.B0); };
  const landed = ms => new Promise(res => { const end = performance.now() + ms, t = () => (drained() || performance.now() >= end ? res() : setTimeout(t, 40)); t(); });
  const line = t => { if (!lineEl) { lineEl = h('div.dy-sw-line', { style: { position: 'absolute', left: '0', right: '0', bottom: 'calc(env(safe-area-inset-bottom, 0px) + 18px)', textAlign: 'center', font: '600 14px var(--font-ui)', letterSpacing: '0.08em', color: '#fff', textShadow: '0 1px 3px #000', pointerEvents: 'none' } }); host.append(lineEl); } lineEl.textContent = t || ''; lineEl.hidden = !t; };

  // ---- THE CHUNKS: the run's new FINAL events (proof.js#packRange — events, holds), past what the node already holds (an adopted try: K0 / B0)
  function newWriter() {
    const L = leg, mine = () => leg === L && !!S;
    return createProofWriter({
      count: () => (mine() ? Math.max(0, finalCount(S.run(), S.holdTicks()) - L.B0) : 0),
      pack: (a, b) => packRange(S.run(), S.holdTicks(), L.B0 + a, L.B0 + b),
      entriesOf: () => -1, chunkMax: CLOCK.chunkMax, chunks: CLOCK.chunks, flushMs: () => CLOCK.flushMs, pipe: true,
      io: {
        now: () => performance.now(), timer: (fn, ms) => setTimeout(fn, ms),
        chunk: (i, s) => { if (!mine()) return Promise.reject(new Error('another try')); expectRefusal(`${L.path}/c`, 'sideways daily: a chunk after the try closed', 30_000, 'late-proof'); return (lastChunk = dbSet(dbRef(`${L.path}/c/${L.K0 + i}`), { s, at: serverTimestamp() })); },
        end: () => { if (leg !== L) return Promise.resolve(); expectRefusal(`${L.path}/e`, 'sideways daily: the try already closed', 30_000, 'late-proof'); return dbSet(dbRef(`${L.path}/e`), serverTimestamp()); },
        read: () => Promise.reject(new Error('never read — the node is server-only')),
      },
    });
  }
  /** the server's answer → the try in play (a new writer when the node's count is not this page's — a fresh page, a fresh try, an adopt) */
  function take(r, adopted) {
    const run = r.run, fresh = !leg || leg.tri !== run.try || adopted;
    const B0 = (run.ev || []).length + (run.holds || []).length;
    const next = { path: run.path, tri: run.try, day: r.day, left: Number(run.left) || 0, pl: Number(run.pl) || 0, room: !!run.room };
    // (the SAME try on this page: the writer is bound to ITS leg object — updated in place, never replaced, or its chunks stop)
    if (!fresh) { Object.assign(leg, next); return; }
    leg = { ...next, K0: Number(run.k) || 0, B0 };
    if (W) W.close();
    W = newWriter();
  }

  // ---- START (the stage's GO): a fresh try, a held try picked up (adopted), or the try already over (its end card)
  async function go() {
    state = 'starting';
    let r;
    try { r = await ctx.judge.start(); } catch (e) { state = 'idle'; showFail(e); return new Promise(() => {}); }
    if (gone) return new Promise(() => {});
    if (!r.run || !r.run.path) { state = 'done'; endCard(r.fin || { score: r.done, day: r.day }, r.ended || ''); return new Promise(() => {}); }
    const held = (r.run.ev || []).length || (r.run.holds || []).length || r.run.T > 0;
    take(r, true);
    state = 'live'; line('');
    if (document.visibilityState === 'hidden') setTimeout(() => S && S.hold(), 0);
    return held ? { seed: r.run.seed, t0: perfOf(r.run.t0), adopt: { ev: r.run.ev || [], holds: r.run.holds || [], at: r.run.T } } : { seed: r.run.seed, t0: perfOf(r.run.t0), note: '' };
  }
  /** a way back on THIS page (the stage's PAUSED · 3 · 2 · 1 asks it): the last chunk lands, START stamps it → this page's clock at the stamp;
   *  the server's run differs from this page's → adopted (the stage counts to its leg itself: 0 back) · the try over → −1 + its end card */
  function resume() {
    if (!leg || gone) return Promise.resolve(-1);
    resuming = true;
    return landed(LAND_WAIT_MS)
      .then(() => api('daily', { action: 'start', game: GAME_ID, resume: 1 }))
      .then(r => {
        resuming = false;
        if (gone) return -1;
        if (!r.run || !r.run.path) { state = 'done'; endCard(r.fin || { score: r.done, day: r.day }, r.ended || ''); return -1; }
        const run = r.run, mineN = S ? finalCount(S.run(), S.holdTicks()) : -1, theirs = (run.ev || []).length + (run.holds || []).length;
        const same = S && mineN === theirs && S.holdTicks()[S.holdTicks().length - 1] === run.T;
        take(r, !same);
        state = 'held'; roomHeld = false;
        if (!same) { S.adopt({ ev: run.ev || [], holds: run.holds || [], at: run.T }, perfOf(run.t0)); return 0; }
        return perfOf(run.t0 - RESUME_LEAD_MS);
      }, e => { resuming = false; showFail(e, true); return 0; });
  }

  // ---- THE PAUSE (the stage's hide): held → the hold `!` up NOW · null = hidden before tick 0 (back to the start line) · false = no pause left: the END
  const hides = [];   // (a local emulator page's own record of the stage's hides — the E2E reads it)
  function onHide(held) {
    if (TEST) hides.push(`${held}:${state}:${!!S}:${!!leg}`);
    if (!S || !leg) return;
    if (held === null) { state = 'idle'; return; }
    if (W) W.flush(true);
    if (held) { if (state === 'live') { if (leg.room) leg.room = false; else leg.pl = Math.max(0, leg.pl - 1); } state = 'held'; return; }
    endTry();
  }
  /** THE END on this phone with no pause left: `e` behind the last chunk, then FINISH (keepalive — the page may be going) */
  function endTry() {
    if (state === 'ending' || state === 'done') return;
    state = 'ending';
    if (W) W.end({});
    const day = leg && leg.day;
    landed(1000).then(() => api('daily', { action: 'finish', game: GAME_ID, ...(day ? { day } : {}) }, { keepalive: true }))
      .then(r => { if (!gone && document.visibilityState !== 'hidden') endCard(r); else finAfter = r; }, () => { finAfter = null; });
  }
  const onVis = () => { if (document.visibilityState !== 'hidden' && state === 'ending' && finAfter) endCard(finAfter); };
  /** the run's end on the stage (after THE CRASH): `e`, then FINISH through the judge → the end card */
  function ended() {
    if (state === 'done' || state === 'ending') return;
    state = 'ending';
    if (W) W.end({});
    const C = cardShell('SCORING YOUR TRY');
    landed(LAND_WAIT_MS)
      .then(() => ctx.judge.finish()).then(r => endCard(r, '', true), e => { C.note.textContent = e && e.code === 'not_done' ? 'TRY ENDED' : 'COULDN’T SCORE IT — CHECK YOUR SIGNAL'; backOnly(C); });
  }

  // ---- THE END CARD (the SERVER's corners) — JAYWALK's daily card classes (css/daily.css .dy-jw-end); its look = DAILY B
  function cardShell(noteText) {
    if (card && card.el.isConnected) { card.note.textContent = noteText; return card; }
    const big = h('div.dy-jw-big', '…'), note = h('div.dy-jw-note.dy-jw-end-rec', noteText), foot = h('div.dy-jw-foot'), cause = h('div.dy-jw-cause', { hidden: true });
    const el = h('div.dy-jw-end.dy-sw-end', h('div.dy-jw-in', h('div.dy-jw-kick', leg ? `DAILY · TRY ${leg.tri + 1} OF ${TRIES}` : 'DAILY'), cause, big, note, foot));
    host.append(el);
    return (card = { el, big, note, foot, cause });
  }
  const backOnly = C => C.foot.replaceChildren(tubeButton('BACK TO THE DAILIES', { kind: 'main', block: true, attrs: { 'data-press': true, 'data-pad': 'b' }, onClick: () => ctx.onBack && ctx.onBack() }));
  let heardFin = false;
  function endCard(r, why = '', viaJudge = false) {
    if (!viaJudge && !heardFin && r && r.score != null && ctx && ctx.onFinish) { heardFin = true; try { ctx.onFinish(r); } catch { /* the screens' own */ } }
    if (gone) return;
    state = 'done'; line('');
    const C = cardShell('');
    const mine = (r && r.try) || null, c = mine ? Math.floor(Number(mine.c) || 0) : r && r.score != null ? swCorners(r.score) : 0;
    const left = Math.max(0, Number(r && r.left != null ? r.left : leg ? leg.left : 0) || 0);
    if (why && ENDED[why]) { C.cause.textContent = ENDED[why]; C.cause.hidden = false; }
    C.big.textContent = cornersOf(c);
    C.el.dataset.corners = String(c); C.el.dataset.left = String(left); if (why) C.el.dataset.ended = why;
    C.note.textContent = r && r.counted === false ? 'NOT COUNTED TODAY' : r && r.score != null ? `TODAY'S BEST · ${cornersOf(swCorners(r.score))}` : '';
    const back = tubeButton('BACK TO THE DAILIES', { kind: left ? 'secondary' : 'main', block: true, attrs: { 'data-press': true, 'data-pad': 'b' }, onClick: () => ctx.onBack && ctx.onBack(left === 0) });
    if (!left) { C.foot.replaceChildren(back); return; }
    C.foot.replaceChildren(tubeButton('TRY AGAIN', { kind: 'main', block: true, cls: 'dy-sw-again', attrs: { 'data-press': true, 'data-pad': 'a' }, onClick: () => tryAgain() }), h('div.dy-jw-left', `${left} ${left === 1 ? 'TRY' : 'TRIES'} LEFT`), back);
  }
  /** TRY AGAIN: the stage back at its start line (its scene kept warm) — the next tap STARTs the next try */
  function tryAgain() {
    if (gone || !S) return;
    if (card) { card.el.remove(); card = null; }
    if (W) W.close();
    leg = null; W = null; state = 'idle'; finAfter = null; heardFin = false; resuming = false;
    S.toTitle();
  }
  function showFail(e, paused = false) {
    const left0 = e && e.code === 'no_tries';
    const C = cardShell(left0 ? 'NO TRIES LEFT TODAY — THEY COME BACK AT 4 AM' : paused ? 'STILL PAUSED — CHECK YOUR SIGNAL' : e && e.code === 'busy' ? 'ONE MOMENT — TRY AGAIN' : 'THE DAILY COULDN’T START — CHECK YOUR SIGNAL');
    C.big.textContent = '';
    backOnly(C);
  }

  return {
    mount(el, st) {
      host = h('div.dy-sw', { style: { position: 'absolute', inset: '0' } }); el.append(host); ctx = st;
      want(WANT); wanted = true;   // (THE PARKED DATABASE: the chunks need the socket while the run is open)
      document.addEventListener('visibilitychange', onVis);
      const stageEl = h('div.sw-game', { style: { position: 'absolute', inset: '0' } });
      host.append(stageEl);
      Promise.all([lazyImport(import('./stage.js'), './stage.js'), ...['kit', 'sideways-lab', 'sideways'].map(loadSheet)]).then(([M]) => {
        if (gone) return;
        const look = () => (document.body && document.body.dataset.look === 'day' ? 'day' : 'night');
        S = M.createStage(stageEl, {
          go, resume, holds: ALL_HOLDS, recount: true, music: 'console', look, hook: TEST ? '__swDailyStage' : '', best: { read: () => ({ corners: 0, metres: 0 }), write() {} },
          canHold: () => !!leg && (leg.pl > 0 || leg.room), leftLine: () => holdsLine(leg ? (leg.room ? leg.pl : Math.max(0, leg.pl - 1)) : 0),
          // (onFrame: the way back's 3 · 2 · 1 done = in play again)
          onFrame: () => { if (state === 'held' && S && S.state() === 'run') state = 'live'; if (W && state === 'live') W.flush(false); }, onOut: () => { if (W) W.flush(true); }, onEnd: ended, onHide,
          testBot: TEST ? (new URLSearchParams(location.search).get('swbot') || '') : '',
        });
        if (TEST) window.__swDailyRun = { hides: () => hides.slice(), state: () => state, leg: () => (leg ? { ...leg } : null), stage: () => S, writer: () => (W ? W.state() : null) };
        const t = todayNow(), x = t && t.tries && t.tries[GAME_ID], op = x && Array.isArray(x.tries) ? x.tries.find(y => y.open) : null;
        line(op ? 'PAUSED — TAP TO GO ON' : `TRY ${Math.min(TRIES, (x ? Number(x.used) || (x.tries || []).length : 0) + 1)} OF ${TRIES} · ${holdsLine(HOLDS)}`);
      }).catch(e => { console.warn('[sideways daily]', e); showFail(e); });
    },
    update() {},
    /** a try in play on this phone (THE ROOM WINS reads it: the banner + the free hold) */
    playing,
    left: () => (leg ? leg.left : TRIES),
    /** THE ROOM WINS (js/screens/daily.js — its pause call tells the server: a FREE hold): the try is held here at once, its hold up now */
    roomWon() { if (S && state === 'live') { if (leg) leg.room = true; S.hold(); roomHeld = true; state = 'held'; if (W) W.flush(true); } },
    unmount() {
      document.removeEventListener('visibilitychange', onVis);
      // (leaving mid-try: a pause left = the try HELD — its hold logged now, the ticket says RESUME; none left → it ENDS here)
      if (!roomHeld && state === 'live' && S) { S.hold(); if (state === 'live' && S.state() === 'run') endTry(); }
      gone = true;
      try { if (S) S.destroy(); } catch { /* fine */ }
      S = null;
      if (host) host.remove();
      if (wanted) { wanted = false; setTimeout(() => release(WANT), 4000); }
    },
  };
}
