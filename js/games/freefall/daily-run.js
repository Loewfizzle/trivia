// FREEFALL's DAILY — THE PHONE HALF (FREEFALL DAILY A — docs/freefall.md "THE DAILY"; the server half: api/_lib/freefall-daily.js). A DAILY RUN
// module for js/screens/daily.js#openRun (DAILY_RUNS — never the room cartridge: nothing here is in FREEFALL's preload graph / its budget):
//   daily.create(…) → the run's shell · createApiJudge() → THE DAILY KIT's judge (+ pause = THE ROOM WINS) · createView() → the run's screen
// THE RUN = the REAL FREEFALL stage (stage.js — both looks, its sounds, THE GL HUD: no HTML changes during a fall) in mode 'daily' (THE BOTTOM
// at floor 200, the 3:00 cap). THREE TRIES ALL DAY (JAYWALK J3's): the first drag = START → the day's sealed tower + the leg's GO → the 3 · 2 · 1
// → play; every new final move goes up at once (the writer's 250 ms beat) on the leg's own node, in LOCAL ticks (legs.js#packLeg).
// THE PAUSE (3 a try — the owner, Nov 26): hidden with a hold left = the try HELD (the stage's dark cover, the clock stands, the hold `!` goes up
// AT ONCE) → back: ≤ 1.5 s for the last chunk to land, then START = the hold — the server says where the try goes on (its own log: the stage
// adopts it when it differs) → the 3 · 2 · 1 to the new leg's GO → play on from that very tick. No hold left: a hide ENDS the try (`e`, FINISH
// with keepalive). A hold the server could not count (its chunk late) = the try ENDED there: the end card says so. THE ROOM WINS = a FREE hold.
// THE SCREENS (FREEFALL DAILY B — the dailies' look, css/daily.css `.dy-ff*`): THE LOGO + "TRY n OF 3 · n PAUSES LEFT" on the welcome, the 3 · 2 · 1
// and PAUSED; THE END CARD: the logo, the SERVER's floors, TODAY'S BEST, the place once ranked (the 3rd try / ADMITTED), TRY AGAIN while tries
// remain, SHARE (daily-share.js#prepDaily), BACK TO THE DAILIES. During a fall nothing in HTML changes (THE GL HUD): the words go BEFORE the GO.
import { h } from '../../ui/dom.js';
import { tubeButton } from '../../ui/components.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { toast } from '../../ui/toast.js';
import { loadSheet } from '../lazy-view.js';
import { dbRef, set as dbSet, serverTimestamp, serverNow, want, release, expectRefusal } from '../../firebase.js';
import { api } from '../../profile/api.js';
import { createDailyJudge } from '../../daily/judge.js';
import { again, startKey, startHeard } from '../../daily/again.js';
import { todayNow, onToday } from '../../daily/today.js';
import { placeLine, NEW_BEST, COUNTS_FROM_TOMORROW } from '../../daily/today-logic.js';
import { stampSvg } from '../../daily/ticket-art.js';
import { createProofWriter } from '../kit/proof-writer.js';
import { CLOCK, finalCount } from './proof.js';
import { TICK_HZ } from './tuning.js';
import { endWords } from './logic.js';
import { endLogo } from './endscreen.js';
import { logOf as runLog } from './engine.js';
import { packLog } from './replay.js';
import { TRIES, HOLDS, packLeg, ffFloors } from './legs.js';
const HTML = Symbol.for('ns.html');   // (THE LOCKDOWN PASS — A1 / B17: markup only through this code-only key — js/ui/dom.js#HTML)

export const GAME_ID = 'freefall';
// THE LID PASS — G2 (js/daily/today.js — the hubs): the run's end on its way is OWED (`today` names it OPEN meanwhile: this phone's own `today`
// on a wake never closes it under its queued chunks) · THE LIVE NODE: the node written now + its window's end (a refused chunk of another leg /
// try, or past z, is late — the quiet 'late-daily', never a row)
const owe = p => { try { const f = globalThis.__nsDailyOwe; if (typeof f === 'function') f(GAME_ID, p); } catch { /* fine */ } return p; };
const liveNode = (path, z) => { try { const N = globalThis.__nsDailyNode; if (N) N[GAME_ID] = path ? { node: String(path).replace(/^\/+/, ''), z: Number(z) || 0 } : null; } catch { /* fine */ } };
const WANT = 'freefall-daily';
/** the stage's own sheets (the cartridge's: index.js) */
const SHEETS = ['kit', 'freefall-play'];
/** back on screen: the last chunk a moment to land before the hold's START (the server closes the leg — a later one is refused) */
export const LAND_WAIT_MS = 1500;
const TEST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '');
const COUNT_TXT = ['', '1', '2', '3'];
const floorsOf = f => `${f} ${f === 1 ? 'FLOOR' : 'FLOORS'}`;
const holdsLine = n => (n <= 0 ? 'NO PAUSE LEFT' : `${n} ${n === 1 ? 'PAUSE' : 'PAUSES'} LEFT`);
/** the words under the line on a try with no pause left */
const LAST_HOLD = 'HIDING THE APP ENDS THE TRY';
/** the welcome's words go this long before the GO (never on a frame of the fall — THE GL HUD's rule) */
const LINE_OFF_MS = 320, COUNT_OFF_MS = 60;
/** how a try ended that the SERVER ended (START on a held try) — the end card's line */
const ENDED = { hold: 'NOT PAUSED — THE TRY ENDED WHEN YOU LEFT', cut: 'THE TRY ENDED WHERE THE SIGNAL DROPPED', over: 'THE TRY HAD ENDED', bad: 'THIS TRY COULDN’T BE CHECKED', fin: '' };

/** the run's shell (one player; the try's own tower comes from START) */
export const daily = {
  on: false,
  create: ({ date, uid, now, daySet } = {}) => ({ id: GAME_ID, mode: 'daily', matchId: `ffd${String((daySet && daySet.day) || date || '').replace(/\D/g, '')}`, day: (daySet && daySet.day) || date, phase: 'play', playAt: 0, startedAt: now, participants: { [uid]: true } }),
};

/** THE DAILY KIT's judge: start · finish · pause (THE ROOM WINS — a FREE hold on the server: the room checked there) */
export function createApiJudge() {
  return createDailyJudge(GAME_ID, { moves: { pause: room => ({ room }) }, start: { get k() { return startKey(GAME_ID); } } });   // (`k` — THE START KEY: a START whose answer was lost, asked again, opens nothing twice)
}

export function createView() {
  let host = null, ctx = null, S = null, gone = false, wanted = false, offToday = null, card = null, lineEl = null, pauseEl = null;
  let leg = null;        // the leg in play: { path, T (its play tick 0), base (the run's events before it), go, holds, left, tri, day }
  let state = 'idle';    // 'idle' (the opening) · 'starting' · 'count' (the 3 · 2 · 1) · 'live' · 'held' · 'ending' · 'done'
  let W = null, lastChunk = Promise.resolve(), resuming = false, roomHeld = false, countN = -1, finAfter = null, daySoFar = null, usedN = null, heardFin = false;
  const perfOf = srv => performance.now() - (serverNow() - srv);
  const playing = () => state === 'live' || state === 'count' || state === 'held' || state === 'starting';

  // ---- THE CHUNKS: the new FINAL events of this leg (the writer's beat), its LOCAL ticks + angles (legs.js#packLeg)
  // (THE FRESH-EYES REVIEW #4: a writer is bound to ITS leg — a late retry of an old one never writes on the next leg / try)
  function newWriter() {
    const L = leg, mine = () => leg === L && !!S;
    return createProofWriter({
      count: () => (mine() ? Math.max(0, finalCount(S.run()) - L.base) : 0),
      pack: (a, b) => packLeg(S.run(), L.base, L.T, a, b),
      entriesOf: () => -1, chunkMax: CLOCK.chunkMax, chunks: CLOCK.chunks, flushMs: () => CLOCK.flushMs, pipe: true,
      io: {
        now: () => performance.now(), timer: (fn, ms) => setTimeout(fn, ms),
        chunk: (i, s) => { if (!mine()) return Promise.reject(new Error('a later leg')); const path = L.path; expectRefusal(`${path}/c`, 'freefall daily: a chunk after the leg closed (a hold / the end)', 30_000, 'late-proof'); return (lastChunk = dbSet(dbRef(`${path}/c/${i}`), { s, at: serverTimestamp() })); },
        end: () => { if (leg !== L) return Promise.resolve(); const path = L.path; expectRefusal(`${path}/e`, 'freefall daily: the leg already closed (a hold / the server\'s end)', 30_000, 'late-proof'); return dbSet(dbRef(`${path}/e`), serverTimestamp()); },
        read: () => Promise.reject(new Error('never read — the node is server-only')),
      },
    });
  }
  /** THE WORDS over the stage's foot (a dark band): the try + its pauses, a small second line — gone before the ball falls (THE GL HUD keeps the
   *  fall's HTML still); PAUSED's head (the logo + the same try) stands over the stage's own dark cover (css: only while it is held) */
  function line(text, small = '') {
    if (!lineEl) { lineEl = h('div.dy-ff-line', h('b'), h('small')); host.append(lineEl); }
    const [b, s] = lineEl.children;
    if (b.textContent !== (text || '')) b.textContent = text || '';
    if (s.textContent !== (small || '')) s.textContent = small || '';
    if (lineEl.hidden !== !text) lineEl.hidden = !text;
  }
  function pauseHead(text, small = '') {
    if (!pauseEl) { pauseEl = h('div.dy-ff-pause', endLogo('daily'), h('b'), h('small')); host.append(pauseEl); }
    const b = pauseEl.children[1], s = pauseEl.children[2];
    if (b.textContent !== text) b.textContent = text;
    if (s.textContent !== small) s.textContent = small;
  }
  const kickLine = n => `DAILY · ${tryLine(n)}`;
  const tryLine = n => `TRY ${Math.min(TRIES, n)} OF ${TRIES}`;
  /** TODAY'S BEST so far (the server's — the last card's answer, else `today`'s) as the welcome's second line | '' */
  const bestNow = () => { const t = todayNow(), s = daySoFar != null ? daySoFar : t && t.mine ? t.mine[GAME_ID] : null; return s != null ? `TODAY'S BEST · ${floorsOf(ffFloors(s))}` : ''; };

  // ---- START (the stage's GO — and the way back from a hold): a fresh try, a RESUME (a hold), or the try already over (its end card)
  /** → the stage's G: { seed, t0 } (a fresh try) · { seed, events, at } (a held try — the stage adopts it, counts 3 · 2 · 1 to `at`) · never (the end card) */
  async function go(resume0 = false) {
    state = 'starting';
    if (resume0 && card) { card.el.remove(); card = null; }   // (STILL PAUSED: the next way back takes its card down)
    let r;
    // (THE FRESH-EYES REVIEW #2: the way back from a pause says so — the server never opens a FRESH try for it)
    // (PHONE BEHAVIOUR: a lost signal is asked again — a first START three times, a way back for as long as the try is on this screen)
    const ask = () => (resume0 ? api('daily', { action: 'start', game: GAME_ID, resume: 1, k: startKey(GAME_ID) }) : ctx.judge.start());
    try { r = await again(ask, resume0 ? { alive: () => !gone, onFail: () => pauseHead(leg ? kickLine(leg.tri + 1) : 'DAILY', 'STILL PAUSED — CHECK YOUR SIGNAL') } : { alive: () => !gone, tries: 3 }); } catch (e) { startHeard(e); state = resume0 ? 'held' : 'idle'; resuming = false; showFail(e, resume0); return new Promise(() => {}); }
    if (gone || !r) return new Promise(() => {});
    startHeard();
    if (!r.run || !r.run.path) { state = 'done'; resuming = false; endCard(r.fin || { score: r.done, day: r.day }, r.ended || ''); return new Promise(() => {}); }
    const run = r.run, resume = run.leg > 0;
    liveNode(run.path, run.z);
    leg = { n: run.leg, path: run.path, T: run.t, go: run.go, holds: Number(run.holds) || 0, left: Number(run.left) || 0, tri: run.try, day: r.day, base: (run.ev || []).length, ev: run.ev || [] };   // (#8: the events before the leg = the server's log — the phone's run holds exactly those after the adopt)
    if (W) W.close();
    W = newWriter();
    state = 'count'; countN = -2;
    // (a resume counts on the stage's dark cover: its head says the try, the cover its own PAUSES LEFT — the foot's words stay off it)
    // (THE FRESH-EYES REVIEW #4 + #5: a try gone on with from its ticket has no PAUSES LEFT on the cover — the head says it; with none left it warns)
    const onCover = !!(S && S.state().held);
    pauseHead(kickLine(run.try + 1), leg.holds <= 0 ? LAST_HOLD : onCover ? '' : holdsLine(leg.holds));
    if (resume) line(''); else line(`${tryLine(run.try + 1)} · ${holdsLine(leg.holds)}`, leg.holds <= 0 ? LAST_HOLD : bestNow());
    if (document.visibilityState === 'hidden') setTimeout(away, 0);
    return resume ? { seed: run.seed, rs: run.rs || 'classic', events: leg.ev, at: perfOf(run.go) } : { seed: run.seed, rs: run.rs || 'classic', t0: perfOf(run.go), note: '' };   // (ENDLESS: the try's own rule set — the server's; none = a classic try)
  }
  /** the way back on THIS page: the stage is held — the server's log adopted only when it differs (REPLAY = LIVE), the count to the leg's GO */
  function goOn(G) {
    if (!G || !S || gone) return;
    if (!G.events) return;   // (#2: never a fresh try from the way back)
    const lastH = G.events.length ? G.events[G.events.length - 1] : null;
    const same = S.state().held && !(lastH && lastH.r === 1) && packLog(runLog(S.run())) === packLog(G.events);
    if (!same) { S.adoptHeld(G.seed, G.events, G.rs); if (leg && leg.holds > 0) pauseHead(kickLine(leg.tri + 1), holdsLine(leg.holds)); }   // (#10: a room hold the server counted — the engine's own count follows)
    S.resumeAt(G.at);
  }

  // ---- THE PAUSE
  /** the stage hid (the page hidden / the phone locked): held → the hold `!` up NOW · not held (no pause left) → the try ENDS here */
  function onHide(held) {
    if (!S || !leg || (state !== 'live' && state !== 'count')) return;
    if (W) W.flush(true);
    if (held || state === 'count') { state = 'held'; return; }
    endTry();
  }
  function away() { if (state === 'live' || state === 'count') { state = 'held'; if (W) W.flush(true); } }
  /** back on screen: the last chunk a moment to land, then START again (a hold — the server says where the try goes on) */
  function back() {
    if (state !== 'held' || resuming || gone || roomHeld) return;
    resuming = true;
    Promise.race([lastChunk.catch(() => {}), new Promise(res => setTimeout(res, LAND_WAIT_MS))])
      .then(() => go(true)).then(G => { resuming = false; goOn(G); }, () => { resuming = false; });
  }
  /** THE END on this phone with no pause left: `e` behind the last chunk, then FINISH (keepalive — the page may be going) */
  function endTry() {
    if (state === 'ending' || state === 'done') return;
    state = 'ending';
    if (W) W.end({});
    const day = leg && leg.day, tri = leg && leg.tri;   // (FINISH names its try: one that lands late never closes the next)
    // (THE FRESH-EYES REVIEW #9: the last chunk lands first — a FINISH that beats it closes the leg under it. THE BOOT HANG PASS — Group 0:
    //  W.settled — `e` answered, never a 1-s cap: an iPhone in the background froze the socket past it and the late chunk was refused)
    owe((W ? W.settled() : Promise.resolve()).then(() => finish(() => api('daily', { action: 'finish', game: GAME_ID, try: tri, ...(day ? { day } : {}) }, { keepalive: true }))))
      .then(r => { finAfter = () => endCard(r); landed(); }, e => { finAfter = () => notScored(e); landed(); });
  }
  /** the finish of a try that ended out of sight: its card once the page is back (SCORING until it is there — never an empty held screen) */
  function landed() { if (gone || document.visibilityState === 'hidden') return; if (finAfter) finAfter(); else cardShell('SCORING YOUR TRY'); }
  /** FINISH, asked again while its card is up (the server keeps the first one): the card says so, with its way out — the server scores the try all the same */
  const finish = call => again(call, { alive: () => !gone, onFail: () => { if (gone || document.visibilityState === 'hidden') return; const C = cardShell('NO SIGNAL — STILL TRYING TO SCORE IT'); backOnly(C); } });
  function notScored(e) { if (gone) return; const C = cardShell(e && e.code === 'not_done' ? 'TRY ENDED' : 'COULDN’T SCORE IT — CHECK YOUR SIGNAL'); backOnly(C); }
  // (hidden in a 3 · 2 · 1: nothing was played — held, no hold logged (the stage logs none before the leg's tick 0); hidden in play: the stage's onHide)
  const onVis = () => { if (document.visibilityState === 'hidden') { if (state === 'count') away(); return; } if (state === 'held') back(); else if (state === 'ending') landed(); };

  // ---- the stage's own moments
  function frame() {
    if (!S || !leg) return;
    // (leg 0's 3 · 2 · 1 = the stage's count — a resume counts on the stage's own dark cover; a number, never a string a frame)
    const left = leg.go - serverNow();
    if (state === 'count' && left <= LINE_OFF_MS && lineEl && !lineEl.hidden) line('');   // (before the GO: nothing in HTML changes in the fall)
    if (state === 'count' && left <= 0) state = 'live';
    // (THE FRESH-EYES REVIEW #8: the count is page DOM — off just BEFORE the GO, as a resume's: nothing in HTML changes in the fall)
    if (leg.n === 0 && (state === 'count' || countN > 0)) {
      const n = left > COUNT_OFF_MS ? Math.min(3, Math.ceil(left / 1000)) : 0;
      if (n !== countN) { countN = n; S.count(COUNT_TXT[n]); }
    }
    if (W && state === 'live') W.flush(false);
  }
  function over() { if (W) W.flush(true); }
  function ended(res) {
    if (state === 'done' || state === 'ending') return {};   // ('ending': a hide's endTry is already scoring it — its card follows)
    state = 'ending';
    const tri = leg && leg.tri;
    if (W) W.end({});
    const C = cardShell('SCORING YOUR TRY');
    const said = res && endWords(res);
    if (said && C.cause) { C.cause.textContent = said; C.cause.hidden = false; }
    const p = W ? W.settled() : Promise.resolve();   // (THE BOOT HANG PASS: `e` answered — JAYWALK's end card's way; never a cap the late chunk loses to)
    owe(p.then(() => finish(() => ctx.judge.finish({ try: tri })))).then(r => endCard(r, '', true), notScored);
    return {};   // (the stage's own card stays down: this is the daily's)
  }

  // ---- THE END CARD (the SERVER's floors) — JAYWALK's daily card classes (css/daily.css .dy-jw-end)
  function cardShell(noteText) {
    if (card && card.el.isConnected) { card.note.textContent = noteText; return card; }
    const big = h('div.dy-jw-big.dy-ff-big', '…'), note = h('div.dy-jw-note.dy-jw-end-rec', noteText), foot = h('div.dy-jw-foot');
    const kick = h('div.dy-jw-kick', leg ? kickLine(leg.tri + 1) : 'DAILY'), logo = endLogo('daily'), cause = h('div.dy-jw-cause', { hidden: true });
    const el = h('div.dy-jw-end.dy-ff-end', h('div.dy-jw-in', logo, kick, cause, big, note, foot));
    host.append(el);
    return (card = { el, big, note, foot, kick, cause, logo });
  }
  const backOnly = C => C.foot.replaceChildren(tubeButton('BACK TO THE DAILIES', { kind: 'main', block: true, attrs: { 'data-press': true, 'data-pad': 'b' }, onClick: () => ctx.onBack && ctx.onBack() }));
  /** a try's finish that did not come through the judge (the keepalive FINISH · a START that ended the try): the screens hear it once, as a finish */
  function heard(r) { if (heardFin || !r || r.score == null || !ctx || !ctx.onFinish) return; heardFin = true; try { ctx.onFinish(r); } catch { /* the screens' own */ } }
  function endCard(r, why = '', viaJudge = false) {
    if (!r) return;
    if (viaJudge) heardFin = true; else heard(r);
    if (gone) return;
    state = 'done'; line('');
    if (S) S.count('');
    const C = cardShell('');
    const tries = Array.isArray(r && r.tries) ? r.tries : [];
    const mine = (r && r.try) || [...tries].reverse().find(x => !x.open) || null;
    const f = mine ? Math.floor(Number(mine.f) || 0) : r && r.score != null ? ffFloors(r.score) : 0;
    const left = Math.max(0, Number(r && r.left != null ? r.left : leg ? leg.left : 0) || 0);
    if (mine && mine.i != null) C.kick.textContent = kickLine(Number(mine.i) + 1);
    if (!why && mine && !mine.bad && S && leg && leg.tri === Number(mine.i) && Number(S.result().floor) > f) why = 'cut';   // (PHONE BEHAVIOUR: played on with no signal for longer than THE DROPPED SIGNAL's window — the server has less than this phone showed: the card says why)
    if (why && ENDED[why]) { C.cause.textContent = ENDED[why]; C.cause.hidden = false; }
    C.big.textContent = floorsOf(f);
    C.el.dataset.floors = String(f); C.el.dataset.left = String(left); if (why) C.el.dataset.ended = why;
    const gold = !!(r && r.newBest && r.best && r.best.day === r.day);
    const dayS = r && r.score != null ? r.score : null;   // (DAILY B: TODAY'S BEST is the DAY's — an earlier day's DAILY BEST stays the ticket's)
    const done = left === 0;
    if (r && r.score != null) daySoFar = r.score;
    usedN = TRIES - left;
    const placeNow = () => { const t = todayNow(), pl = t && t.place && t.place[GAME_ID]; return pl && pl.p ? placeLine(pl.p, Math.max(pl.n || 0, pl.p)) : ''; };
    // (THE FRESH-EYES REVIEW #1: the gold is the DAY's best try's — a worse later try says TODAY'S BEST, never NEW DAILY BEST under its own floors)
    const isDay = dayS != null && f === ffFloors(dayS), heldDay = !!(r && r.counted === false && r.held && tries.some(x => x.held) && tries.filter(x => !x.open).every(x => x.held));
    const setNote = () => {
      if (r && r.counted === false) { C.note.textContent = heldDay ? 'YOUR SCORE IS BEING CHECKED' : COUNTS_FROM_TOMORROW; return; }
      C.note.className = `dy-jw-note dy-jw-end-rec${gold ? ' dy-gold' : ''}`;
      C.note.textContent = gold ? (isDay ? NEW_BEST : `${NEW_BEST} · ${floorsOf(ffFloors(dayS))}`) : done ? placeNow() || `BEST OF ${TRIES} · ${floorsOf(ffFloors(r && r.score))}` : dayS != null ? `TODAY'S BEST · ${floorsOf(ffFloors(dayS))}` : '';
    };
    setNote();
    if (offToday) offToday();
    offToday = done ? onToday(() => { if (!gone && C.note.isConnected) setNote(); }) : null;
    // SHARE — the day's FREEFALL card (daily-share.js), drawn now from the SERVER's share inputs, sent at the tap (its link) — HIGH RISE's way
    const share = r && r.score != null ? shareTube(r.day) : null;
    if (done) {
      if (r && r.score != null && !isDay && !gold && !C.el.querySelector('.dy-jw-best')) C.big.after(h('div.dy-jw-best', `TODAY'S BEST · ${floorsOf(ffFloors(r.score))}`));
      if (!C.el.querySelector('.dy-stamp')) C.logo.before(h('span.dy-stamp.dy-jw-stamp', { [HTML]: stampSvg(), role: 'img', 'aria-label': 'admitted — done for today' }));
      C.foot.replaceChildren(...[share, tubeButton('BACK TO THE DAILIES', { kind: 'main', block: true, attrs: { 'data-press': true, 'data-pad': 'b' }, onClick: () => ctx.onBack && ctx.onBack(true) })].filter(Boolean));
      return;
    }
    const again = tubeButton('TRY AGAIN', { kind: 'main', block: true, cls: 'dy-ff-again', attrs: { 'data-press': true, 'data-pad': 'a' }, onClick: () => tryAgain() });
    const later = tubeButton('BACK TO THE DAILIES', { kind: 'secondary', block: true, cls: 'dy-ff-later', attrs: { 'data-press': true, 'data-pad': 'b' }, onClick: () => ctx.onBack && ctx.onBack(false) });
    C.foot.replaceChildren(...[again, h('div.dy-jw-left', `${left} ${left === 1 ? 'TRY' : 'TRIES'} LEFT`), share, later].filter(Boolean));
  }
  function shareTube(day) {
    let H = null, busy = false;
    const look = document.body.dataset.look === 'day' ? 'day' : 'night';
    const ready = lazyImport(import('./daily-share.js'), './daily-share.js').then(M => { H = M.prepDaily({ day, look }); H.warm(); return H; }).catch(() => null);
    return tubeButton('SHARE', { kind: 'secondary', block: true, cls: 'dy-ff-share', attrs: { 'data-gesture': true }, onClick: async () => {
      if (busy) return; busy = true;
      try { const P = H || (await ready), how = P ? await P.send() : 'failed'; if (how === 'failed') toast('Couldn’t draw the card', 'warn'); } catch { toast('Couldn’t draw the card', 'warn'); } finally { busy = false; }   // ('ready' — the link made after the tap's activation ran out: the next tap shares it)
    } });
  }
  /** TRY AGAIN: the stage back at its opening (its scene kept warm) — the next drag STARTs the next try */
  function tryAgain() {
    if (gone || !S) return;
    if (card) { card.el.remove(); card = null; }
    if (W) W.close();
    leg = null; W = null; state = 'idle'; finAfter = null; heardFin = false; resuming = false;   // (#3: a pause after a try the server ended goes on again)
    S.restart();
    line(`${tryLine(usedNow() + 1)} · ${holdsLine(HOLDS)}`, bestNow());
  }
  const usedNow = () => { if (usedN != null) return usedN; const t = todayNow(), x = t && t.tries && t.tries[GAME_ID]; return x ? Number(x.used) || 0 : 0; };
  function showFail(e, paused = false) {
    const left0 = e && (e.code === 'no_tries' || (e.status === 409 && /tries/i.test(String(e.message || ''))));
    const C = cardShell(left0 ? 'NO TRIES LEFT TODAY — THEY COME BACK AT 4 AM' : paused ? 'STILL PAUSED — CHECK YOUR SIGNAL' : e && e.code === 'busy' ? 'ONE MOMENT — TRY AGAIN' : 'THE DAILY COULDN’T START — CHECK YOUR SIGNAL');
    C.big.textContent = '';
    backOnly(C);
  }

  return {
    mount(el, st) {
      host = h('div.dy-ff', { style: { position: 'absolute', inset: '0' } }); el.append(host); ctx = st;
      want(WANT); wanted = true;   // (THE PARKED DATABASE: the chunks need the socket while the run is open)
      document.addEventListener('visibilitychange', onVis);
      const stageEl = h('div.dy-ff-stage', { style: { position: 'absolute', inset: '0', display: 'flex', justifyContent: 'center' } });
      host.append(stageEl);
      Promise.all([lazyImport(import('./stage.js'), './stage.js'), ...SHEETS.map(loadSheet)]).then(([M]) => {
        if (gone) return;
        const lookNow = () => (document.body && document.body.dataset.look === 'day' ? 'day' : 'night');
        S = M.createStage(stageEl, {
          mode: 'daily', heldWait: true, whatsNew: { seen: () => { try { return localStorage.getItem('ns:wn:freefall') === 'magma-b'; } catch { return true; } }, mark: () => { try { localStorage.setItem('ns:wn:freefall', 'magma-b'); } catch { /* fine */ } } },   // (WHAT'S NEW, once a phone an update — the kit's key `ns:wn:<game>` = the update's id: whatsnew.js#WN_ID; MAGMA B's)
          hook: TEST ? '__ffDaily' : '', lookNow, best: { read: () => 0, write() {} },
          go, onFrame: frame, onOver: over, onEnd: ended, onHide,
        });
        S.el.classList.add('ff-game');
        if (TEST) window.__ffDailyRun = { state: () => state, leg: () => (leg ? { ...leg, ev: undefined } : null), stage: () => S, writer: () => (W ? W.state() : null) };
        const t = todayNow(), x = t && t.tries && t.tries[GAME_ID];
        // (a paused try — on any phone: `today`'s tries carry the open one + its holds left)
        const op = x && Array.isArray(x.tries) ? x.tries.find(y => y.open) : null;
        if (op) line(`${tryLine(op.i + 1)} · ${holdsLine(Math.max(0, (Number(op.hl) || 0) - (op.room ? 0 : 1)))}`, 'PAUSED — DRAG TO GO ON');   // (the pause it stands on counted — unless it was the room's)
        else line(`${tryLine((x ? Number(x.used) || 0 : 0) + 1)} · ${holdsLine(HOLDS)}`, bestNow());
      }).catch(e => { console.warn('[freefall daily]', e); showFail(e); });
    },
    update() {},
    /** a try in play on this phone (THE ROOM WINS reads it: the banner + the free hold) */
    playing,
    left: () => (leg ? leg.left : TRIES),
    /** THE ROOM WINS (js/screens/daily.js — its pause call tells the server: a FREE hold): the try is held here at once, its hold up now */
    roomWon() { if (S && (state === 'live' || state === 'count')) { if (state === 'live') S.holdNow(true); state = 'held'; roomHeld = true; if (W) { W.flush(true); return W.settled(); } } return null; },   // (→ the screens' call waits for it: THE BOOT HANG PASS)
    unmount() {
      document.removeEventListener('visibilitychange', onVis);
      // (leaving mid-try: a pause left = the try HELD — a hold logged now, the ticket says RESUME; none left → it ENDS here)
      if (!roomHeld && state === 'live' && S) { S.holdNow(false); if (S.state().held) { if (W) W.flush(true); } else endTry(); }
      else if (!roomHeld && state === 'count' && W) W.flush(true);
      gone = true;
      if (offToday) offToday();
      try { if (S) S.destroy(); } catch { /* fine */ }
      S = null;
      if (host) host.remove();
      // (the socket a moment longer: the hold / the end just sent must land — THE PARKED DATABASE)
      if (wanted) { wanted = false; setTimeout(() => release(WANT), 4000); }
    },
  };
}
// (the play clock: a tick in ms — the count's own maths)
export const TICK_MS = 1000 / TICK_HZ;
