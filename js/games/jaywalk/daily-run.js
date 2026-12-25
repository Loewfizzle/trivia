// JAYWALK's DAILY — THE PHONE HALF (DAILY B — docs/jaywalk.md "THE DAILY"; the server half: api/_lib/jaywalk-daily.js). A DAILY RUN module for
// js/screens/daily.js#openRun (a `tries` row loads THIS, never the room cartridge — so nothing here is in JAYWALK's preload graph / its budget):
//   daily.create(…) → the run's shell · createApiJudge() → THE DAILY KIT's judge (+ roomWins) · createView() → the run's screen
// THE RUN = the REAL JAYWALK view (view.js — both looks, its sounds, its lines) in MODES.daily through ONE adapter (`state.jwDaily`): START →
// the day's seed + the SERVER's go (tick 0 = go — the 3 · 2 · 1 is the lead) + the proof node's path (dly/jaywalk/{day}/w/{uid}/{try}); the
// view appends its hops there as server-stamped chunks (THE DROPPED SIGNAL as every run); the end (out · THE MOTHERSHIP at 5:00) →
// this module writes `e` (awaited: the chunks before it have landed — one connection, in order) → FINISH → the SERVER's lanes on the end card,
// never the phone's own count. NO PAUSE, NO RESUME, NO STOP (J3 — THREE TRIES ALL DAY: a try ends only by a hit or THE MOTHERSHIP at 5:00):
// hiding the app, a refresh, leaving or THE ROOM WINS still end the try (scored as it stands — FINISH sent with keepalive on the way out; the
// server also closes a quiet try by itself — no peeking at the course). Between tries: TRY AGAIN (n TRIES LEFT) · SHARE · BACK TO THE DAILIES (back to the
// dailies — the day is NEVER marked done: the ticket keeps TRY AGAIN from the SERVER's tries until the 3rd try or 4 am).
import { h } from '../../ui/dom.js';
import { tubeButton } from '../../ui/components.js';
import { toast } from '../../ui/toast.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { lazyView, gameSheets } from '../lazy-view.js';
import { dbRef, set as dbSet, serverTimestamp, serverNow, want, release, expectRefusal } from '../../firebase.js';
import { api } from '../../profile/api.js';
import { createDailyJudge } from '../../daily/judge.js';
import { again, startKey, startHeard } from '../../daily/again.js';
import { todayNow, onToday } from '../../daily/today.js';
import { noTriesLine } from '../../daily/back-day.js';
import { streakDay } from '../../core/streak.js';
import { placeLine, tryEndedLine, COUNTS_FROM_TOMORROW } from '../../daily/today-logic.js';
import { stampSvg } from '../../daily/ticket-art.js';
import { splitsCard } from './splits-card.js';
import { tryNote } from './daily-note.js';
import { CV_LATEST, CV_REV, cvOf } from './versions.js';
import { SHIP_PAST } from './causes.js';
const HTML = Symbol.for('ns.html');   // (THE LOCKDOWN PASS — A1 / B17: markup only through this code-only key — js/ui/dom.js#HTML)

export const GAME_ID = 'jaywalk';
export const TRIES = 3;
const WANT = 'jaywalk-daily';
const lanesOf = l => `${l} ${l === 1 ? 'LANE' : 'LANES'}`;
const jwLanes = s => Math.floor(Math.max(0, Number(s) || 0) / 1e5);

/** the run's shell (one player, one try at a time — the try's own course comes from START) */
export const daily = {
  on: false,
  create: ({ date, uid, now, daySet } = {}) => ({ id: GAME_ID, mode: 'daily', matchId: `jwd${String((daySet && daySet.day) || date || '').replace(/\D/g, '')}`, day: (daySet && daySet.day) || date, phase: 'play', playAt: 0, startedAt: now, participants: { [uid]: true } }),
};

/** THE DAILY KIT's judge: start · finish · roomWins (THE ROOM WINS — the server ends the try as it stands) · pause = roomWins (the screens' word) */
export function createApiJudge() {
  // (J2 — COURSE RULES v2: START says the newest course version this phone knows — the SERVER picks the day's; an old phone says nothing)
  const j = createDailyJudge(GAME_ID, { moves: { roomWins: room => ({ room }) }, start: { cvs: CV_LATEST, cvr: CV_REV, get k() { return startKey(GAME_ID); } } });   // (`k` — THE START KEY: a START whose answer was lost, asked again, never costs a try)
  j.pause = room => j.roomWins(room);
  return j;
}

/** the try's end, the phone's half: `e` = the server's time (the rules: once, inside the try's window) — the chunks before it have landed */
// (refused only when there is nothing to end: the app hidden in the 3 · 2 · 1 (before go) or past the try's window — the server closes it all the same)
// THE LID PASS — G2: the run's end on its way (its last chunk, `e`, FINISH — behind a socket a lid may have frozen) is OWED: `today` names
// the run OPEN meanwhile (js/daily/today.js — the hub), so this phone's own `today` on the wake never closes the try under its queued chunks
const owe = p => { try { const f = globalThis.__nsDailyOwe; if (typeof f === 'function') f(GAME_ID, p); } catch { /* fine */ } return p; };
/** … + THE LIVE NODE (the hub): the node this try writes + its window's end (a refused chunk past z, or of an older try, is late — quiet) */
const liveNode = (path, z) => { try { const N = globalThis.__nsDailyNode; if (N) N[GAME_ID] = path ? { node: String(path).replace(/^\/+/, ''), z: Number(z) || 0 } : null; } catch { /* fine */ } };
const writeEnd = path => { if (!path) return Promise.resolve(); expectRefusal(`${path}/e`, 'jaywalk daily: the try ended before GO / past its window'); return dbSet(dbRef(`${path}/e`), serverTimestamp()).catch(() => {}); };

export function createView() {
  const JW = lazyView(() => lazyImport(import('./view.js'), './view.js'), gameSheets('jaywalk'));
  let host = null, ctx = null, inner = null, D = null, stage = null, card = null, gone = false, wanted = false, splits = null;
  let cur = null;       // the try in play: { i, left, path, ended }
  let offToday = null;

  /** a try in play on this phone (a start answered, its end not yet sent) */
  const playing = () => !!(cur && !cur.ended);
  /** the try STOPS on this phone: the view's run stops (its last chunk up), then `e` → a Promise once `e` is answered.
   *  (THE BOOT HANG PASS: `e` only once the last chunk is ANSWERED (D.stop → the writer's settled()) — the writer puts a chunk on the socket a
   *  microtask later, so an `e` written at once went FIRST and the chunk met `!e`) */
  function stopTry() {
    cur.ended = true;
    const path = cur.path, last = D && D.stop ? D.stop() : null;
    return (cur.stopP = Promise.resolve(last).then(() => writeEnd(path)));   // (THE LID PASS: the end card's FINISH waits on this too)
  }
  /** END THE TRY (hidden · leaving · a refresh — J3: there is no STOP): the run stops, `e`, then FINISH with keepalive.
   *  THE BOOT HANG PASS — Group 0 (the owner's /admin, Dec 13: RULES REFUSED on a JAYWALK daily chunk): the FINISH goes only once `e` is
   *  answered — every chunk before it has landed. It used to go at once: on an iPhone sent to the background the WebSocket stops but a keepalive
   *  fetch still leaves, so the SERVER closed the try first (its node's `e`) and the frozen last chunk was refused when the phone came back
   *  (`!e`) — the try scored without its tail. A page on its way out (`pagehide`: it can't wait) sends FINISH at once — the server's FINISH
   *  waits a moment for this `e` itself (api/_lib/phone-end.js); a page killed in the background sends none — the server closes a quiet try */
  function endTry(why) {
    if (!playing()) return null;
    const day = cur.day, tri = cur.i;
    const fin = () => api('daily', { action: 'finish', game: GAME_ID, try: tri, ...(day ? { day } : {}) }, { keepalive: true }).catch(() => {});
    const ended = stopTry();
    if (why === 'gone') { fin(); owe(ended); } else owe(ended.then(fin));
    return null;
  }
  const onVis = () => { if (document.visibilityState === 'hidden') endTry('away'); };
  const onHide = () => endTry('gone');

  function mountTry() {
    if (gone) return;
    cur = null; card = null;
    stage = h('div.dy-jw-stage');
    host.replaceChildren(stage);
    D = {
      path: null,
      start: async () => {
        let r;
        try { r = await again(() => ctx.judge.start(), { alive: () => !gone, tries: 3 }); } catch (e) { startHeard(e); showRefused(e); throw e; }   // (PHONE BEHAVIOUR: a lost signal, asked again)
        if (!r) throw new Error('gone');
        startHeard();
        const run = r && r.run;
        if (!run || !run.path) { showRefused({ code: 'no_tries', extra: r }); throw new Error('no run'); }
        D.path = run.path;
        cur = { i: Number(run.try) || 0, left: Number(run.left) || 0, path: run.path, day: r.day || null, ended: false };
        liveNode(run.path, run.z);
        return { seed: run.seed, go: run.go, cv: cvOf(run.cv) };
      },
      end: (over, line, sp, past, best) => { own = Number(best) || 0; return endCard(over, line, sp, past); },
    };
    inner = JW();
    inner.mount(stage, { uid: ctx.uid, code: '', game: ctx.game, players: ctx.players || {}, meta: { status: 'playing' }, live: {}, liveKey: null, presence: {}, jwDaily: D });
  }
  /** the END CARD over the resting scene: the server's lanes for THIS try, DAILY BEST / the gold, TRY AGAIN (n TRIES LEFT) · SHARE · BACK TO THE DAILIES —
   *  or (the 3rd try) ADMITTED */
  let own = 0;   // (the lanes this phone played — the try on its end card)
  function endCard(over, line, sp, past = false) {
    const big = h('div.dy-jw-big', '…');
    splits = splitsCard(sp);   // (J1 — YOUR SPLITS: at once from the phone's own engine; the server's answer marks the new bests)
    const note = h('div.dy-jw-note.dy-jw-end-rec', 'SCORING YOUR TRY');
    const foot = h('div.dy-jw-foot');
    const kick = h('div.dy-jw-kick', cur ? `JAYWALK · TRY ${cur.i + 1} OF ${TRIES}` : 'JAYWALK');
    card = h('div.jw-final.dy-jw-end', h('div.dy-jw-in', kick, over && line ? h('div.dy-jw-cause', line) : null, big, past ? h('div.jw-fin-past', SHIP_PAST) : null, note, splits.el, foot));   // (JAYWALK ENDLESS: still in at THE MOTHERSHIP's flyby — a moment survived)
    // (THE LID PASS — G2: a try STOPPED (hidden — a lid) has its `e` still on its way behind the socket: the card's FINISH waits for it — it went
    //  at once over HTTP while the socket was still down, and the server closed the try under its own last chunk)
    const ended = cur && !cur.ended ? (cur.ended = true, writeEnd(cur.path)) : (cur && cur.stopP) || Promise.resolve();
    const tri = cur && cur.i;   // (FINISH names its try: one that lands late never closes the next)
    const backOnly = () => foot.replaceChildren(tubeButton('BACK TO THE DAILIES', { kind: 'main', block: true, attrs: { 'data-press': true, 'data-pad': 'a' }, onClick: () => ctx.onBack && ctx.onBack() }));
    // (PHONE BEHAVIOUR: FINISH asked again while the card is up — the server keeps the first one; the card says so, with its way out)
    owe(ended.then(() => again(() => ctx.judge.finish({ try: tri }), { alive: () => !gone, onFail: () => { note.textContent = 'NO SIGNAL — STILL TRYING TO SCORE IT'; backOnly(); } }))).then(r => { if (r) fill(r, big, note, foot, kick); }).catch(e => {
      note.textContent = e && e.code === 'not_done' ? 'TRY ENDED' : 'COULDN’T SCORE IT — CHECK YOUR SIGNAL';
      backOnly();
    });
    return card;
  }
  function fill(r, big, note, foot, kick) {
    if (gone) return;
    const tries = Array.isArray(r.tries) ? r.tries : [];
    const mine = r.try || [...tries].reverse().find(x => !x.open) || null;
    const lanes = mine ? Math.floor(Number(mine.l) || 0) : jwLanes(r.score);
    const left = Math.max(0, Number(r.left ?? (cur ? cur.left : 0)) || 0);
    if (mine && mine.i != null) kick.textContent = `JAYWALK · TRY ${Number(mine.i) + 1} OF ${TRIES}`;
    big.textContent = lanesOf(lanes);
    if (own > lanes && mine && !mine.bad && cur && Number(mine.i) === cur.i) {   // (PHONE BEHAVIOUR: played on with no signal for longer than THE DROPPED SIGNAL's window — the server has less than this phone showed: the card says why)
      const el = card.querySelector('.dy-jw-cause') || h('div.dy-jw-cause'); el.textContent = 'THE TRY ENDED WHERE THE SIGNAL DROPPED'; if (!el.isConnected) kick.after(el);
    }
    card.dataset.lanes = String(lanes); card.dataset.left = String(left);
    // (J1 — the SERVER's splits for this try (its replay — they win) + its best splits: the faster ones glow; the try still counts by lanes)
    if (splits) splits.server({ ...((r.credit && r.credit.sp) || {}), r: (mine && mine.sp) || (r.credit && r.credit.sp && r.credit.sp.r) || null });
    const done = left === 0;
    const placeNow = () => { const t = todayNow(), pl = t && t.place && t.place[GAME_ID]; return pl && pl.p ? placeLine(pl.p, Math.max(pl.n || 0, pl.p)) : ''; };
    const setNote = () => {
      if (r.counted === false) { note.textContent = r.held ? 'YOUR SCORE IS BEING CHECKED' : COUNTS_FROM_TOMORROW; return; }
      // (the gold is the DAY's best try's alone — a worse later try says DAILY BEST · N LANES: daily-note.js)
      const N = tryNote(r, lanes, { done, place: done ? placeNow() : '', tries: TRIES });
      note.className = `dy-jw-note dy-jw-end-rec${N.gold ? ' dy-gold' : ''}`;
      note.textContent = N.text;
    };
    setNote();
    if (offToday) offToday();
    offToday = done ? onToday(() => { if (!gone && note.isConnected) setNote(); }) : null;
    // SHARE (THIS WEEK — every daily's end: SHARE + BACK) — the day's JAYWALK card (daily-share.js), drawn now from the SERVER's share inputs, sent at the tap
    const share = r.score != null ? shareTube(r.day) : null;
    if (done) {
      // the 3rd try: ADMITTED — the best try is the day's result
      if (lanes !== jwLanes(r.score) && !tryNote(r, lanes).day) big.after(h('div.dy-jw-best', `YOUR BEST TODAY · ${lanesOf(jwLanes(r.score))}`));
      card.prepend(h('span.dy-stamp.dy-jw-stamp', { [HTML]: stampSvg(), role: 'img', 'aria-label': 'admitted — done for today' }));
      foot.replaceChildren(...[share, tubeButton('BACK TO THE DAILIES', { kind: 'main', block: true, attrs: { 'data-press': true, 'data-pad': 'a' }, onClick: () => ctx.onBack && ctx.onBack(true) })].filter(Boolean));
      return;
    }
    const again = tubeButton('TRY AGAIN', { kind: 'main', block: true, cls: 'dy-jw-again', attrs: { 'data-press': true, 'data-pad': 'a' }, onClick: () => tryAgain() });
    // (J3 — THREE TRIES ALL DAY: BACK TO THE DAILIES (it said COME BACK LATER) goes back and marks NOTHING — the ticket keeps TRY AGAIN · n TRIES LEFT from the
    //  SERVER's tries all day, on any phone; the old DONE (`markTriesDone` — ADMITTED with tries unused) is retired for JAYWALK)
    const later = tubeButton('BACK TO THE DAILIES', { kind: 'secondary', block: true, cls: 'dy-jw-later', attrs: { 'data-press': true, 'data-pad': 'b' }, onClick: () => { if (ctx.onBack) ctx.onBack(false); } });
    foot.replaceChildren(...[again, h('div.dy-jw-left', `${left} ${left === 1 ? 'TRY' : 'TRIES'} LEFT`), share, later].filter(Boolean));
  }
  /** SHARE on the end card (HIGH RISE's + FREEFALL's way): the card drawn as it shows, the link made at the first tap */
  function shareTube(day) {
    let H = null, busy = false;
    const look = document.body.dataset.look === 'day' ? 'day' : 'night';
    const ready = lazyImport(import('./daily-share.js'), './daily-share.js').then(M => { H = M.prepDaily({ day, look }); H.warm(); return H; }).catch(() => null);
    return tubeButton('SHARE', { kind: 'secondary', block: true, cls: 'dy-jw-share', attrs: { 'data-gesture': true }, onClick: async () => {
      if (busy) return; busy = true;
      try { const P = H || (await ready), how = P ? await P.send() : 'failed'; if (how === 'failed') toast('Couldn’t draw the card', 'warn'); } catch { toast('Couldn’t draw the card', 'warn'); } finally { busy = false; }
    } });
  }
  function tryAgain() {
    if (gone) return;
    globalThis.__nsAgainAt = performance.now();   // (view.js keeps its scene warm over the remount — INSTANT AGAIN's rule)
    try { if (inner) inner.unmount(); } catch { /* fine */ }
    inner = null;
    mountTry();
  }
  function showRefused(e) {
    const left0 = e && (e.code === 'no_tries' || (e.status === 409 && /tries/i.test(String(e.message || ''))));
    host.replaceChildren(h('div.jw-final.dy-jw-end', h('div.dy-jw-in', h('div.dy-jw-kick', 'JAYWALK'),
      h('div.dy-jw-note', left0 ? noTriesLine(GAME_ID, streakDay(serverNow())) : 'THE DAILY COULDN’T START — CHECK YOUR SIGNAL'),
      h('div.dy-jw-foot', tubeButton('BACK TO THE DAILIES', { kind: 'main', block: true, attrs: { 'data-press': true, 'data-pad': 'a' }, onClick: () => ctx.onBack && ctx.onBack() })))));
  }

  return {
    mount(el, state) {
      host = h('div.dy-jw'); el.append(host); ctx = state;
      want(WANT); wanted = true;   // (THE PARKED DATABASE: the chunks need the socket while the run is open)
      document.addEventListener('visibilitychange', onVis);
      addEventListener('pagehide', onHide);
      mountTry();
    },
    update() {},
    /** a try in play (THE ROOM WINS reads it: the banner + the server's end) · the tries left after it */
    playing,
    left: () => (cur ? cur.left : TRIES),
    /** THE ROOM WINS (js/screens/daily.js — its roomWins call tells the server): the try stops here at once — its last chunk + `e` up; → a
     *  Promise once `e` is answered (THE BOOT HANG PASS: the screens tell the server only then — never ahead of the try's own chunks) */
    roomWon() { return playing() ? stopTry() : null; },
    unmount() {
      gone = true;
      document.removeEventListener('visibilitychange', onVis);
      removeEventListener('pagehide', onHide);
      // (leaving mid-try ENDS it — THE ROOM WINS already told the server itself)
      endTry('away');
      if (offToday) offToday();
      try { if (inner) inner.unmount(); } catch { /* fine */ }
      inner = null;
      if (host) host.remove();
      if (wanted) { release(WANT); wanted = false; }
    },
  };
}
export const tryEnded = tryEndedLine;
