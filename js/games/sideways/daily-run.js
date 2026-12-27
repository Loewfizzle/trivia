// SIDEWAYS' DAILY — THE PHONE HALF (THE SIDEWAYS DAILY A — docs/sideways.md "THE DAILY"; the server half: api/_lib/sideways-daily.js). A DAILY RUN
// module for js/screens/daily.js#openRun (DAILY_RUNS — never the room cartridge: nothing here is in SIDEWAYS' preload graph / its budget). MINIMAL
// by the owner's code budget: the REAL stage (stage.js — the run, its look, its sounds, THE GL HUD) driven by the daily's hooks.
// DAILY B (docs/sideways.md "THE DAILY" — DAILY B): THE HOW-TO (the first 2 visits — the picture, "HOLD the side you turn to", OK starts the try) ·
// THE END CARD on SIDEWAYS' own end screen (css/sideways.css .sw-ec — the DRIFT logo, DAILY · TRY n OF 3, the cause, the SERVER's corners big,
// ONE stat line, YOUR BEST TODAY / the gold NEW BEST, the violet BAR = PLAY AGAIN (the next try) · none left: DONE + the day's place) · SHARE
// (daily-share.js — the server's judged tries).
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
import { again, startKey, wayKey, startHeard } from '../../daily/again.js';
import { todayNow, onToday, markLesson } from '../../daily/today.js';
import { noTriesLine } from '../../daily/back-day.js';
import { streakDay } from '../../core/streak.js';
import { placeLine, COUNTS_FROM_TOMORROW, BEING_CHECKED, NOT_COUNTED } from '../../daily/today-logic.js';
import { toast } from '../../ui/toast.js';
import { endLogo, warmLogo, showCards } from './endscreen.js';
import { endWords } from './logic.js';
import { createProofWriter } from '../kit/proof-writer.js';
import { CLOCK, finalCount, packRange, RESUME_LEAD_MS } from './proof.js';
import { TRIES, HOLDS, ALL_HOLDS, swCorners, HOWTO, statOf, bestLine } from './daily.js';
import { reachedLine } from './districts.js';

export const GAME_ID = 'sideways';
// THE LID PASS — G2 (js/daily/today.js — the hubs): the run's end on its way is OWED (`today` names it OPEN meanwhile: this phone's own `today`
// on a wake never closes it under its queued chunks) · THE LIVE NODE: the node written now + its window's end (a refused chunk of another leg /
// try, or past z, is late — the quiet 'late-daily', never a row)
const owe = p => { try { const f = globalThis.__nsDailyOwe; if (typeof f === 'function') f(GAME_ID, p); } catch { /* fine */ } return p; };
const liveNode = (path, z) => { try { const N = globalThis.__nsDailyNode; if (N) N[GAME_ID] = path ? { node: String(path).replace(/^\/+/, ''), z: Number(z) || 0 } : null; } catch { /* fine */ } };
const WANT = 'sideways-daily';
/** back on screen: the last chunk a moment to land before the way back's START */
export const LAND_WAIT_MS = 2500;   // (THE PAUSE GAP is 2 s: a hold's chunk later than that never counts anyway)
const TEST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '');
const cornersOf = c => `${c} ${c === 1 ? 'CORNER' : 'CORNERS'}`;
/** THE HOW-TO's visits on this phone (the first 2 — the profile's own mark: `today`'s lessons.sideways, set at the 2nd: every device after) */
export const VISITS_KEY = 'sw:dvisits', HOWTO_VISITS = 2;
const visits = () => { try { return Number(localStorage.getItem(VISITS_KEY)) || 0; } catch { return 0; } };
const addVisit = () => { try { localStorage.setItem(VISITS_KEY, String(visits() + 1)); } catch { /* private mode: every visit shows it */ } };
const holdsLine = n => (n <= 0 ? 'NO PAUSE LEFT' : `${n} ${n === 1 ? 'PAUSE' : 'PAUSES'} LEFT`);
/** how a try ended that the SERVER ended (START on a held try) — the end card's line */
const ENDED = { hold: 'NOT PAUSED — THE TRY ENDED WHEN YOU LEFT', cut: 'THE TRY ENDED WHERE THE SIGNAL DROPPED', over: 'THE TRY HAD ENDED', long: 'PAUSED OVER 10 MINUTES', bad: 'THIS TRY COULDN’T BE CHECKED', fin: '', gone: '' };
/** the run's shell (one player; the try's own course comes from START) */
export const daily = {
  on: false,
  create: ({ date, uid, now, daySet } = {}) => ({ id: GAME_ID, mode: 'daily', matchId: `swd${String((daySet && daySet.day) || date || '').replace(/\D/g, '')}`, day: (daySet && daySet.day) || date, phase: 'play', playAt: 0, startedAt: now, participants: { [uid]: true } }),
};
/** THE DAILY KIT's judge: start · finish · pause (THE ROOM WINS — a FREE hold on the server: the room checked there) */
export function createApiJudge() {
  return createDailyJudge(GAME_ID, { moves: { pause: room => ({ room }) }, start: { get k() { return startKey(GAME_ID); } } });   // (`k` — THE START KEY: a START whose answer was lost, asked again, opens nothing twice)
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
  const line = t => { if (!lineEl) { lineEl = h('div.dy-sw-line'); host.append(lineEl); } if (lineEl.textContent !== (t || '')) lineEl.textContent = t || ''; lineEl.hidden = !t; };   // (css/daily.css — gone before the GO: THE GL HUD's rule)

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
    liveNode(run.path, run.z);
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
    try { r = await again(() => ctx.judge.start(), { alive: () => !gone, tries: 3 }); } catch (e) { startHeard(e); state = 'idle'; showFail(e); return new Promise(() => {}); }   // (PHONE BEHAVIOUR: a lost signal, asked again)
    if (gone || !r) return new Promise(() => {});
    startHeard();
    if (!r.run || !r.run.path) { state = 'done'; endCard(r.fin || { score: r.done, day: r.day }, r.ended || ''); return new Promise(() => {}); }
    const held = (r.run.ev || []).length || (r.run.holds || []).length || r.run.T > 0;
    take(r, true);
    state = 'live'; line('');
    if (document.visibilityState === 'hidden') setTimeout(() => S && S.hold(), 0);
    const rs = r.run.rs;   // (the day's rule set, as the server wrote it on the try: the stage drives it, the judge replays it)
    return held ? { seed: r.run.seed, rs, t0: perfOf(r.run.t0), adopt: { ev: r.run.ev || [], holds: r.run.holds || [], at: r.run.T } } : { seed: r.run.seed, rs, t0: perfOf(r.run.t0), note: '' };
  }
  /** a way back on THIS page (the stage's PAUSED · 3 · 2 · 1 asks it): the last chunk lands, START stamps it → this page's clock at the stamp;
   *  the server's run differs from this page's → adopted (the stage counts to its leg itself: 0 back) · the try over → −1 + its end card */
  // (PHONE BEHAVIOUR: asked again for as long as THIS return stands — the car stays on the PAUSED cover, never driven on unseen; every ask of one pause
  //  carries ONE key (`askKey`): a stamp that came too late for the count is made anew, never a second pause)
  let way = 0, askKey = null;
  function resume() {
    if (!leg || gone) return Promise.resolve(-1);
    resuming = true;
    const me = ++way, here = () => !gone && me === way && state !== 'done';
    askKey = askKey || wayKey(GAME_ID);
    return landed(LAND_WAIT_MS)
      .then(() => again(() => api('daily', { action: 'start', game: GAME_ID, resume: 1, k: askKey() }), { alive: here, onFail: () => S && S.pauseLine('CHECK YOUR SIGNAL') }))
      .then(r => {
        if (!r || !here()) return gone || state === 'done' ? -1 : 0;   // (a newer return asked too: its answer counts)
        resuming = false; startHeard();
        if (S) S.pauseLine(holdsLine(Number(r.run && r.run.pl) || 0));
        if (!r.run || !r.run.path) { state = 'done'; endCard(r.fin || { score: r.done, day: r.day }, r.ended || ''); return -1; }
        const run = r.run, mineN = S ? finalCount(S.run(), S.holdTicks()) : -1, theirs = (run.ev || []).length + (run.holds || []).length;
        const same = S && mineN === theirs && S.holdTicks()[S.holdTicks().length - 1] === run.T;
        take(r, !same);
        state = 'held'; roomHeld = false;
        if (!same) { S.adopt({ ev: run.ev || [], holds: run.holds || [], at: run.T }, perfOf(run.t0)); return 0; }
        return perfOf(run.t0 - RESUME_LEAD_MS);
      }, e => { if (!here()) return 0; resuming = false; startHeard(e); state = 'done'; showFail(e, true); return -1; });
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
    const day = leg && leg.day, tri = leg && leg.tri;   // (FINISH names its try: one that lands late never closes the next)
    owe((W ? W.settled() : Promise.resolve()).then(() => finish(() => api('daily', { action: 'finish', game: GAME_ID, try: tri, ...(day ? { day } : {}) }, { keepalive: true }))))
      .then(r => { finAfter = () => endCard(r); shown(); }, e => { finAfter = () => notScored(e); shown(); });
  }
  /** the finish of a try that ended out of sight: its card once the page is back (SCORING until it is there — never an empty screen) */
  function shown() { if (gone || document.visibilityState === 'hidden') return; if (finAfter) finAfter(); else cardShell('SCORING YOUR TRY'); }
  /** FINISH, asked again while its card is up (the server keeps the first one): the card says so, with its way out — the server scores the try all the same */
  const finish = call => again(call, { alive: () => !gone, onFail: () => { if (gone || document.visibilityState === 'hidden') return; const C = cardShell('NO SIGNAL — STILL TRYING TO SCORE IT'); backOnly(C); } });
  function notScored(e) { if (gone) return; const C = cardShell(e && e.code === 'not_done' ? 'TRY ENDED' : 'COULDN’T SCORE IT — CHECK YOUR SIGNAL'); backOnly(C); }
  const onVis = () => { if (document.visibilityState !== 'hidden' && state === 'ending') shown(); };
  /** the run's end on the stage (after THE CRASH): `e`, then FINISH through the judge → the end card */
  function ended() {
    if (state === 'done' || state === 'ending') return;
    state = 'ending';
    const tri = leg && leg.tri;
    if (W) W.end({});
    cardShell('SCORING YOUR TRY');
    owe((W ? W.settled() : Promise.resolve())   // (THE BOOT HANG PASS: `e` answered — JAYWALK's end card's way; never a cap the late chunk loses to)
      .then(() => finish(() => ctx.judge.finish({ try: tri })))).then(r => endCard(r, '', true), notScored);
  }

  // ---- THE END CARD (the SERVER's corners) on SIDEWAYS' OWN end screen (css/sideways.css .sw-ec + css/daily.css .dy-sw-end — the dark veil in both looks)
  function cardShell(noteText) {
    if (card && card.el.isConnected) { card.note.textContent = noteText; return card; }
    const logo = endLogo('solo'), mode = logo.querySelector('.sw-ec-mode');
    const cause = h('div.sw-ec-cause'), n = h('div.sw-ec-n', '…'), cap = h('div.sw-ec-cap', 'CORNERS'), stat = h('div.sw-ec-pf'), reach = h('div.sw-ec-reach'), cards = h('div.sw-ec-cards'), best = h('div.sw-ec-best'), done = h('div.dy-sw-done', { hidden: true });
    const note = h('div.sw-ec-note', noteText), foot = h('div.sw-ec-foot.dy-sw-foot');
    const el = h('div.dy-sw-end', { role: 'dialog', 'aria-label': 'The try is over' }, h('div.sw-ec', logo, cause, n, cap, stat, reach, cards, best, note), done, foot);
    host.append(el);
    // (DAILY B POLISH: the run's own HUD off under the card — the console's end screen's way (screen.js#showFinal): the number shows ONCE, the
    //  server's; PLAY AGAIN's toTitle + the next GO turn it back on)
    if (S) { S.hudOff(true); S.runLine(''); }
    card = { el, mode, cause, n, cap, stat, reach, cards, best, note, foot, done };
    kickTo(leg ? leg.tri + 1 : 0);
    return card;
  }
  const kickTo = k => { if (card && card.mode) card.mode.textContent = k > 0 ? `DAILY · TRY ${Math.min(TRIES, k)} OF ${TRIES}` : 'DAILY'; };
  /** the violet BAR (END-SCREEN STANDARD A — the end screen's one main) + its small line under the word */
  const bar = (word, sub, onClick, cls = '') => h(`button.final-bar.sw-ec-again${cls}`, { type: 'button', 'data-press': true, onclick: onClick }, h('span.final-bar-t', word), h('span.final-bar-s', sub || ''));
  const link = (word, onClick, cls = '') => h(`button.sw-ec-link${cls}`, { type: 'button', 'data-press': true, onclick: onClick }, word);
  const backLink = done => link('DAILIES', () => ctx.onBack && ctx.onBack(done), '.dy-sw-back');
  const backOnly = C => C.foot.replaceChildren(bar('BACK TO THE DAILIES', '', () => ctx.onBack && ctx.onBack(), '.dy-sw-backbar'));
  let heardFin = false, offToday = null;
  function endCard(r, why = '', viaJudge = false) {
    if (!r) return;
    if (!viaJudge && !heardFin && r && r.score != null && ctx && ctx.onFinish) { heardFin = true; try { ctx.onFinish(r); } catch { /* the screens' own */ } }
    if (viaJudge) heardFin = true;
    if (gone) return;
    state = 'done'; line('');
    const C = cardShell('');
    const tries = Array.isArray(r && r.tries) ? r.tries : [];
    const mine = (r && r.try) || [...tries].reverse().find(x => !x.open) || null;
    const c = mine ? Math.floor(Number(mine.c) || 0) : r && r.score != null ? swCorners(r.score) : 0;
    const left = Math.max(0, Number(r && r.left != null ? r.left : leg ? leg.left : 0) || 0), isDone = left === 0;
    if (mine && mine.i != null) kickTo(Number(mine.i) + 1);
    if (!why && mine && !mine.bad && S && leg && leg.tri === Number(mine.i) && S.run() && S.run().car.corners > c) why = 'cut';   // (PHONE BEHAVIOUR: played on with no signal for longer than THE DROPPED SIGNAL's window — the server has less than this phone showed: the card says why)
    // THE CAUSE: the server's own end of the try (it ended it — a hold that never landed …) — else the game's words (OFF THE ROAD · HIT A CAR · BUSTED …)
    const cause = why && ENDED[why] ? ENDED[why] : endWords(mine && mine.w);
    C.cause.textContent = cause; C.cause.hidden = !cause;
    C.n.textContent = String(c); C.n.dataset.dg = String(String(c).length); C.n.setAttribute('aria-label', cornersOf(c));
    C.cap.textContent = c === 1 ? 'CORNER' : 'CORNERS';
    C.stat.textContent = mine ? statOf({ p: mine.p, ce: mine.ce }) : '';
    C.reach.textContent = mine && Number.isInteger(mine.g) ? reachedLine(mine.g) : '';   // (THE WEATHER ZONES: "REACHED THE SNOW" — by the try's STAGE, the server's; never by its score: that holds the gems)
    showCards(C.cards, r && r.credit && r.credit.items);   // (THE CARDS PASS: a card this try unlocked — the server's credit of the try)
    C.el.dataset.corners = String(c); C.el.dataset.left = String(left); if (why) C.el.dataset.ended = why;
    const dayC = r && r.score != null ? swCorners(r.score) : null;
    const B = bestLine({ c, i: mine && mine.i != null ? Number(mine.i) : 0, tries, dayC, newDaily: !!(r && r.newBest && r.best && r.best.day === r.day) });
    const heldDay = !!(r && r.counted === false && r.held && tries.some(x => x.held) && tries.filter(x => !x.open).every(x => x.held));
    const setNote = () => {
      C.best.textContent = r && r.counted === false ? '' : dayC != null || mine ? B.text : '';
      C.best.classList.toggle('is-new', !!B.gold && !(r && r.counted === false));
      C.note.textContent = r && r.counted === false ? (heldDay ? BEING_CHECKED : r.rejected ? NOT_COUNTED : COUNTS_FROM_TOMORROW) : '';
      if (isDone) { const t = todayNow(), pl = t && t.place && t.place[GAME_ID]; C.done.replaceChildren(h('b', 'DONE FOR TODAY'), pl && pl.p ? h('span', placeLine(pl.p, Math.max(pl.n || 0, pl.p))) : ''); C.done.hidden = false; }
    };
    setNote();
    if (offToday) offToday();
    offToday = isDone ? onToday(() => { if (!gone && C.note.isConnected) setNote(); }) : null;
    const share = r && r.score != null ? shareLink(r.day) : null;
    if (isDone) { C.foot.replaceChildren(bar('BACK TO THE DAILIES', '', () => ctx.onBack && ctx.onBack(true), '.dy-sw-backbar'), h('div.sw-ec-links', ...[share].filter(Boolean))); return; }
    C.foot.replaceChildren(bar('PLAY AGAIN', `TRY ${TRIES - left + 1} OF ${TRIES} · ${left} ${left === 1 ? 'TRY' : 'TRIES'} LEFT`, () => tryAgain(), '.dy-sw-again'), h('div.sw-ec-links', ...[share, backLink(false)].filter(Boolean)));
  }
  /** SHARE — the day's SIDEWAYS card (daily-share.js), drawn now from the SERVER's share inputs, sent at the tap (its link) — FREEFALL's way */
  function shareLink(day) {
    let H = null, busy = false;
    const look = document.body.dataset.look === 'day' ? 'day' : 'night';
    const ready = lazyImport(import('./daily-share.js'), './daily-share.js').then(M => { H = M.prepDaily({ day, look }); H.warm(); return H; }).catch(() => null);
    const b = link('SHARE', async () => {
      if (busy) return; busy = true;
      try { const P = H || (await ready), how = P ? await P.send() : 'failed'; if (how === 'failed') toast('Couldn’t draw the card', 'warn'); } catch { toast('Couldn’t draw the card', 'warn'); } finally { busy = false; }
    }, '.dy-sw-share');
    b.setAttribute('data-gesture', 'true');
    return b;
  }
  /** PLAY AGAIN: the stage back at its start line (its scene kept warm) — the next tap STARTs the next try */
  function tryAgain() {
    if (gone || !S) return;
    if (card) { card.el.remove(); card = null; }
    if (offToday) { offToday(); offToday = null; }
    if (W) W.close();
    leg = null; W = null; state = 'idle'; finAfter = null; heardFin = false; resuming = false; askKey = null;
    S.toTitle();
    const t = todayNow(), x = t && t.tries && t.tries[GAME_ID];
    line(`TRY ${Math.min(TRIES, (x ? Number(x.used) || (x.tries || []).length : TRIES - 1) + 1)} OF ${TRIES} · ${holdsLine(HOLDS)}`);
  }
  function showFail(e, paused = false) {
    const left0 = e && e.code === 'no_tries';
    const C = cardShell(left0 ? noTriesLine(GAME_ID, streakDay(serverNow())) : paused ? 'STILL PAUSED — CHECK YOUR SIGNAL' : e && e.code === 'busy' ? 'ONE MOMENT — TRY AGAIN' : 'THE DAILY COULDN’T START — CHECK YOUR SIGNAL');
    C.n.textContent = ''; C.cap.textContent = ''; C.cause.hidden = true;
    backOnly(C);
  }

  // ---- THE HOW-TO (the first 2 visits on this phone — the profile's mark after: every device): ONE picture + the owner's line + OK; the
  //      try starts only at OK (GLOW WORDS' RULES CARD). The picture = CSS on transform / opacity (css/daily.css .dy-sw-how — reduced motion: still)
  function howTo(after) {
    const pic = h('div.dy-sw-pic', { 'aria-hidden': 'true' },
      h('i.dy-sw-zone.is-l'), h('i.dy-sw-zone.is-r'), h('i.dy-sw-road'), h('i.dy-sw-car', h('i')), h('i.dy-sw-thumb.is-l'), h('i.dy-sw-thumb.is-r'));
    const ok = tubeButton(HOWTO.ok, { kind: 'main', block: true, cls: 'dy-sw-ok', attrs: { 'data-press': true }, onClick: () => { el.remove(); after(); } });
    const el = h('div.dy-sw-how', { role: 'dialog', 'aria-label': 'How to drive' },
      h('div.dy-sw-how-in', h('div.dy-sw-how-k', 'SIDEWAYS · DAILY'), pic, h('b.dy-sw-how-h', HOWTO.head), h('span.dy-sw-how-s', HOWTO.small), ok, h('small.dy-sw-how-c', HOWTO.clock)));
    host.append(el);
    addVisit();
    if (visits() >= HOWTO_VISITS) { markLesson(GAME_ID); api('daily', { action: 'lesson', game: GAME_ID }).catch(() => {}); }   // (the profile's: seen — every device)
    return el;
  }
  const howToDue = (t, open) => !open && visits() < HOWTO_VISITS && !(t && t.lessons && t.lessons[GAME_ID]);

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
          onFrame: () => { if (state === 'held' && S && S.state() === 'run') { state = 'live'; askKey = null; } if (W && state === 'live') W.flush(false); }, onOut: () => { if (W) W.flush(true); }, onEnd: ended, onHide,
          testBot: TEST ? (new URLSearchParams(location.search).get('swbot') || '') : '',
        });
        if (TEST) window.__swDailyRun = { hides: () => hides.slice(), state: () => state, leg: () => (leg ? { ...leg } : null), stage: () => S, writer: () => (W ? W.state() : null) };
        const t = todayNow(), x = t && t.tries && t.tries[GAME_ID], op = x && Array.isArray(x.tries) ? x.tries.find(y => y.open) : null;
        line(op ? 'PAUSED — TAP TO GO ON' : `TRY ${Math.min(TRIES, (x ? Number(x.used) || (x.tries || []).length : 0) + 1)} OF ${TRIES} · ${holdsLine(HOLDS)}`);
        warmLogo();   // (the end card's DRIFT lettering decoded during play — its first frame has it)
        // THE HOW-TO (the first 2 visits): the stage blocked under it (no tap starts a try) — OK = the try's START
        if (howToDue(t, op)) { S.block(' '); howTo(() => { if (gone || !S) return; S.block(''); S.tapGo(); }); }
      }).catch(e => { console.warn('[sideways daily]', e); showFail(e); });
    },
    update() {},
    /** a try in play on this phone (THE ROOM WINS reads it: the banner + the free hold) */
    playing,
    left: () => (leg ? leg.left : TRIES),
    /** THE ROOM WINS (js/screens/daily.js — its pause call tells the server: a FREE hold): the try is held here at once, its hold up now */
    roomWon() { if (S && state === 'live') { if (leg) leg.room = true; S.hold(); roomHeld = true; state = 'held'; if (W) { W.flush(true); return W.settled(); } } return null; },   // (→ the screens' call waits for it: THE BOOT HANG PASS)
    unmount() {
      document.removeEventListener('visibilitychange', onVis);
      if (offToday) { offToday(); offToday = null; }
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
