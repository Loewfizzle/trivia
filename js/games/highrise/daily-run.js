// HIGH RISE's DAILY — THE PHONE HALF (HIGH RISE DAILY A — docs/highrise.md "THE DAILY"; the server half: api/_lib/highrise-daily.js). A DAILY
// RUN module for js/screens/daily.js#openRun (DAILY_RUNS — never the room cartridge: nothing here is in HIGH RISE's preload graph / its budget):
//   daily.create(…) → the run's shell · createApiJudge() → THE DAILY KIT's judge (+ pause = THE ROOM WINS) · createView() → the run's screen
// THE RUN = the REAL HIGH RISE stage (stage.js — the night / day look, its sounds, its HUD) in mode 'daily' (THE MOTHERSHIP at floor 200):
// START → the day's seed + the leg's GO + its tick T + the log the SERVER has (a resume: replayed at once, unheard) → the 3 · 2 · 1 → the slab
// enters at T. Every tap goes up AT ONCE as its own server-stamped chunk on the leg's node (THE UNDO GUARD: a hold resumes from the last tap
// the SERVER has). ONE SHOT — no TRY AGAIN.
// THE SECURITY PASS (Dec 17 — D1 THE UN-MISS; docs/highrise.md "THE HOLD MARK"): every hold — hidden, pagehide, ‹ BACK, THE ROOM WINS — LOGS
// its moment: THE HOLD MARK (held.js#markToken — the hide's local tick) goes up AT ONCE behind the last tap, as the leg's last entry. The
// server holds the run only when that mark landed within 2 s (FREEFALL's PAUSE GAP) with the tower still standing there; else the START
// says the run ENDED (`ended: 'hold'`) and the end card says why — a miss the phone saw always stands.
// THE HELD RUN: hidden / refreshed / killed with a hold left = the run HELD (the clock stops; nothing ends) → back on screen: the queued chunk
// a moment to land, then START again = a hold (the slab that was swinging enters again at its entry after a 3 · 2 · 1). No hold left: a hide
// ENDS the run (`e`, FINISH with keepalive). Leaving with the back button = a hold (the ticket says RESUME). THE ROOM WINS = a FREE hold.
// THE END CARD (HIGH RISE DAILY B — JAYWALK's daily end card, HIGH RISE's electric blue): ADMITTED (the one shot spent) · HIGH RISE · ONE SHOT ·
// how it ended (the stage's own word) · the SERVER's floors big · the place line / DAILY BEST / the gold NEW DAILY BEST · SHARE (THE POSTER + the
// DAILY · ONE SHOT tag — daily-share.js, the server's own share inputs) · BACK TO THE DAILIES — no TRY AGAIN.
import { h } from '../../ui/dom.js';
import { tubeButton } from '../../ui/components.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { loadSheet } from '../lazy-view.js';
import { dbRef, set as dbSet, serverTimestamp, serverNow, want, release, expectRefusal } from '../../firebase.js';
import { api } from '../../profile/api.js';
import { createDailyJudge } from '../../daily/judge.js';
import { todayNow, onToday } from '../../daily/today.js';
import { placeLine, NEW_BEST, COUNTS_FROM_TOMORROW } from '../../daily/today-logic.js';
import { stampSvg } from '../../daily/ticket-art.js';
import { END_WORDS, dayTwist, twistName } from './logic.js';
import { twistOf } from './rules.js';
import { createProofWriter } from '../kit/proof-writer.js';
import { TICK_HZ } from './tuning.js';
import { HOLDS, hrFloors, hrPerfects, markToken, CHUNKS_MAX, CHUNK_CHARS } from './held.js';
import { layersOpen } from '../../ui/layers.js';
import { sfx } from '../../audio/sfx.js';
const HTML = Symbol.for('ns.html');   // (THE LOCKDOWN PASS — A1 / B17: markup only through this code-only key — js/ui/dom.js#HTML)

/** the held day's words (THE STALE-MODULE RULE: a lazy chunk never asks the boot's today-logic.js for a NEW export — pinned equal by a test) */
const BEING_CHECKED = 'YOUR SCORE IS BEING CHECKED';
export const GAME_ID = 'highrise';
// THE LID PASS — G2 (js/daily/today.js — the hubs): the run's end on its way is OWED (`today` names it OPEN meanwhile: this phone's own `today`
// on a wake never closes it under its queued chunks) · THE LIVE NODE: the node written now + its window's end (a refused chunk of another leg /
// try, or past z, is late — the quiet 'late-daily', never a row)
const owe = p => { try { const f = globalThis.__nsDailyOwe; if (typeof f === 'function') f(GAME_ID, p); } catch { /* fine */ } return p; };
const liveNode = (path, z) => { try { const N = globalThis.__nsDailyNode; if (N) N[GAME_ID] = path ? { node: String(path).replace(/^\/+/, ''), z: Number(z) || 0 } : null; } catch { /* fine */ } };
const WANT = 'highrise-daily';
let views = 0;   // (THE FRESH-EYES REVIEW #1: each view its OWN want reason — a view's delayed release never drops the next view's want: ‹ BACK, then RESUME within 4 s)
/** the stage's own sheets (the cartridge's: index.js — the kit's + the stage's, never a page) */
const SHEETS = ['kit', 'highrise-play'];
/** back on screen: the last chunk a moment to land before the hold's START (the server closes the leg — a later one is refused) */
export const LAND_WAIT_MS = 1500;
const TEST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '');
const floorsOf = f => `${f} ${f === 1 ? 'FLOOR' : 'FLOORS'}`;
const holdsLine = n => (n <= 0 ? 'NO HOLDS LEFT — HIDING THE APP ENDS THE RUN' : `${n} ${n === 1 ? 'HOLD' : 'HOLDS'} LEFT`);
/** the end card's line when the server could not count a hold (THE SECURITY PASS — FREEFALL's NOT PAUSED, HIGH RISE's word) */
export const NOT_HELD = 'NOT HELD — THE RUN ENDED WHEN YOU LEFT';

/** the run's shell (one player, ONE SHOT — the run's own course comes from START) */
export const daily = {
  on: false,
  create: ({ date, uid, now, daySet } = {}) => ({ id: GAME_ID, mode: 'daily', matchId: `hrd${String((daySet && daySet.day) || date || '').replace(/\D/g, '')}`, day: (daySet && daySet.day) || date, phase: 'play', playAt: 0, startedAt: now, participants: { [uid]: true } }),
};

/** THE DAILY KIT's judge: start · finish · pause (THE ROOM WINS — a FREE hold on the server: the room checked there) */
export function createApiJudge() {
  return createDailyJudge(GAME_ID, { moves: { pause: room => ({ room }) } });
}

export function createView() {
  let host = null, ctx = null, S = null, gone = false, wanted = false, offToday = null;
  const wantId = `${WANT}#${++views}`;
  let leg = null, legRs = '';   // (FUN PASS A: the run's own row — the server's word: the end card names its twist)        // the leg in play: { path, T, base (the log's taps before it), go, left, day }
  let state = 'idle';    // 'idle' (the welcome) · 'starting' · 'count' (the 3 · 2 · 1) · 'live' · 'held' · 'ending' · 'done'
  let W = null, lastChunk = Promise.resolve(), countEl = null, countRaf = 0, card = null, holdEl = null, resuming = false;
  let roomHeld = false;  // (THE ROOM WINS held the run: unmount never ends it — the free hold is the server's)
  const perfOf = srv => performance.now() - (serverNow() - srv);
  const playing = () => state === 'live' || state === 'count' || state === 'held' || state === 'starting';

  // ---- THE CHUNKS: every tap at once (pipe — one connection keeps them in order), its LOCAL tick (the leg's tick 0 = T) — and THE HOLD MARK,
  //      the leg's last entry once the run is held (`leg.mark` — the hide's local tick)
  function newWriter() {
    const L = leg, taps = () => (S ? S.taps() : []), nTaps = () => Math.max(0, taps().length - L.base);
    return createProofWriter({
      count: () => nTaps() + (L.mark != null ? 1 : 0),
      pack: (a, b) => {
        const t = taps(), n = nTaps();
        let s = '', p = a > 0 && a <= n ? t[L.base + a - 1] - L.T : 0;
        for (let i = a; i < b; i++) { if (i >= n) { s += (i > a ? '.' : '') + markToken(L.mark); continue; } const v = t[L.base + i] - L.T; s += (i > a ? '.' : '') + (v - p).toString(36); p = v; }
        return s;
      },
      entriesOf: () => -1, chunkMax: CHUNK_CHARS, chunks: CHUNKS_MAX, flushMs: () => 0, pipe: true,   // (THE SECURITY PASS — THE WRITE BOUND: held.js; the rules' own)
      io: {
        now: () => performance.now(), timer: (fn, ms) => setTimeout(fn, ms),
        chunk: (i, s) => { const path = leg.path; expectRefusal(`${path}/c`, 'highrise daily: a chunk after the leg closed (a hold / the end)', 30_000, 'late-proof'); return (lastChunk = dbSet(dbRef(`${path}/c/${i}`), { s, at: serverTimestamp() })); },
        end: () => { const path = leg.path; expectRefusal(`${path}/e`, 'highrise daily: the leg already closed (a hold / the server\'s end)', 30_000, 'late-proof'); return dbSet(dbRef(`${path}/e`), serverTimestamp()); },
        read: () => Promise.reject(new Error('never read — the node is server-only')),
      },
    });
  }

  // ---- THE 3 · 2 · 1 (the leg's GO — not run time)
  function count(go) {
    if (!countEl) { countEl = h('div.dy-hr-count', { 'aria-live': 'polite', style: { position: 'absolute', inset: '0', display: 'grid', placeItems: 'start center', paddingTop: '22vh', pointerEvents: 'none', zIndex: '5', font: '900 min(30vw, 160px)/1 var(--font-num)', color: '#fff', textShadow: '0 0 24px #ff4fd8' } }); host.append(countEl); }
    cancelAnimationFrame(countRaf);
    let shown = '';
    const step = () => {
      if (gone) return;
      const left = go - serverNow();
      const txt = left > 0 ? String(Math.min(3, Math.ceil(left / 1000))) : left > -600 ? 'GO' : '';
      if (txt !== shown) { shown = txt; countEl.textContent = txt; }
      if (left <= 0 && state === 'count') state = 'live';
      if (txt) countRaf = requestAnimationFrame(step); else countEl.textContent = '';
    };
    step();
  }
  function holdNote(text) {
    if (!holdEl) { holdEl = h('div.dy-hr-hold', { style: { position: 'absolute', left: '16px', right: '16px', bottom: 'calc(env(safe-area-inset-bottom, 0px) + 28px)', textAlign: 'center', pointerEvents: 'none', zIndex: '5', font: '700 16px/1.3 var(--font-ui)', letterSpacing: '0.14em', color: '#fff', textShadow: '0 0 4px #000, 0 0 12px #000, 0 1px 2px #000' } }); host.append(holdEl); }
    holdEl.textContent = text || '';
  }

  // ---- START (the stage's GO): a fresh run, a RESUME (a hold), or the run already over (the end card — never an unproven run)
  async function go() {
    state = 'starting';
    let r;
    try { r = await ctx.judge.start(); } catch (e) { state = 'idle'; showFail(e); return new Promise(() => {}); }
    if (gone) return new Promise(() => {});
    if (!r.run) { state = 'done'; endCard(r.fin || { score: r.done, day: r.day, ...(r.e ? { e: r.e } : {}), ...(r.goals ? { goals: r.goals } : {}) }, r.ended); return new Promise(() => {}); }   // (FUN PASS B: a reload's end card keeps its stars)
    const run = r.run, base = (run.ev || []).filter(x => typeof x === 'number').length;
    leg = { path: run.path, T: run.t, base, go: run.go, left: Number(run.left) || 0, day: r.day };
    liveNode(run.path, run.z);
    W = newWriter();
    state = 'count';
    count(run.go);
    holdNote(run.held ? `HELD · ${holdsLine(leg.left)}` : `ONE SHOT · ${holdsLine(leg.left)}`);
    setTimeout(() => { if (!gone && holdEl && state !== 'held') holdNote(''); }, 4500);
    // (tick 0 of the PLAY clock on this page: the leg's GO is its tick T)
    // (the log so far = the server's — a resume's own HOLD put at its end: the same log the judge will replay)
    const events = [...(run.ev || []), ...(run.leg > 0 ? [run.room ? { k: 'hold', t: run.t, r: 1 } : { k: 'hold', t: run.t }] : [])];
    // (the answer landed while the page is hidden: the run is held the moment the stage has adopted it — never live unseen)
    if (document.visibilityState === 'hidden') setTimeout(() => away('hidden'), 0);
    // (FUN PASS A — THE START MESSAGE: a twisted day's FIRST start on this phone shows DAILY TWIST at the top through the 3 · 2 · 1 — once a day, never
    //  on a resume (the same one shot), never a second time (`hr:tw:<day>`))
    legRs = run.rs; const card = twistOf(run.rs) && !(run.leg > 0) && !cardSeen(r.day) ? 'daily' : '';
    return { mode: 'daily', seed: run.seed, rules: run.rs, t0: perfOf(run.go - T2ms(run.t)), events, ...(card ? { card } : {}) };   // (ENDLESS: the DAY's rule set — the server's word, held.js#dayRules)
  }
  const T2ms = t => (t * 1000) / TICK_HZ;
  /** FUN PASS A: has this phone shown today's DAILY TWIST card? (asked once a start: the first asks it, marks it) */
  function cardSeen(day) { const k = `hr:tw:${day || ''}`; try { if (localStorage.getItem(k)) return true; localStorage.setItem(k, '1'); } catch { /* a blocked store: shown each first start */ } return false; }

  // ---- THE HELD RUN
  /** THE HOLD MARK (THE SECURITY PASS): the moment the run is held, on the leg's own clock (its LOCAL tick — 0 in the 3 · 2 · 1; never before
   *  the leg's last tap), logged once — the writer sends it behind the taps (`W.flush(true)` right after) */
  function markNow() {
    if (!leg || leg.mark != null) return;
    const t = S ? S.taps() : [], lastLocal = t.length > leg.base ? t[t.length - 1] - leg.T : 0;
    leg.mark = Math.max(0, lastLocal, Math.floor((serverNow() - leg.go) * TICK_HZ / 1000));
  }
  /** hidden / leaving: a hold left → HELD (the clock stops; the chunks so far + THE HOLD MARK go up now) · none → the run ENDS here */
  function away(why) {
    if (!S || (state !== 'live' && state !== 'count')) return;
    if (S.result().over) { if (W) W.flush(true); endRun(why); return; }   // (THE FRESH-EYES REVIEW #3: the miss before its end card — the run's END, never a hold)
    if (leg && leg.left > 0) { S.hold(true); markNow(); if (W) W.flush(true); state = 'held'; cancelAnimationFrame(countRaf); if (countEl) countEl.textContent = ''; return; }
    if (W) W.flush(true);
    endRun(why);
  }
  /** back on screen: the last chunk a moment to land, then START again (a hold — the server picks the slab's entry from what it has) */
  function back() {
    if (state !== 'held' || resuming || gone) return;
    resuming = true;
    holdNote('BACK IN 3 …');
    Promise.race([lastChunk.catch(() => {}), new Promise(res => setTimeout(res, LAND_WAIT_MS))])
      .then(() => go()).then(G => { resuming = false; if (G && !gone && S) S.adopt(G); })
      .catch(() => { resuming = false; });
  }
  /** THE END on this phone: `e` behind the last chunk, then FINISH (keepalive — the page may be going) → the end card.
   *  THE BOOT HANG PASS — Group 0: the FINISH only once `e` is answered (W.settled — a FINISH that beat the last chunk closed the leg under it:
   *  the chunk refused, the run scored without its tail); a page on its way out (`pagehide`) can't wait — at once, as before */
  function endRun(why) {
    if (state === 'ending' || state === 'done') return;
    state = 'ending';
    if (S) S.hold(true);
    if (W) W.end({});
    const day = leg && leg.day;
    const fin = owe((why === 'pagehide' || !W ? Promise.resolve() : W.settled()).then(() => api('daily', { action: 'finish', game: GAME_ID, ...(day ? { day } : {}) }, { keepalive: true })));
    fin.then(r => { if (!gone && document.visibilityState !== 'hidden') endCard(r); else finAfter = r; }, () => { finAfter = null; });
  }
  let finAfter = null;
  const onVis = () => { if (document.visibilityState === 'hidden') away('hidden'); else if (state === 'held') back(); else if (state === 'ending' && finAfter) endCard(finAfter); };
  const onHide = () => away('pagehide');

  // ---- the stage's own moments
  function over() { if (W) W.flush(true); }
  function ended(live) {
    // (the stage's end moment — the out (ENDLESS: no finish, no cap; a classic day: THE MOTHERSHIP / the 5:00): `e` behind the last chunk, then FINISH → the SERVER's floors)
    if (state === 'done' || state === 'ending') return {};   // ('ending': a hide's endRun is already scoring it — its card follows)
    state = 'ending';
    if (W) W.end({});
    card = cardShell('SCORING YOUR RUN');
    const said = live && END_WORDS[live.cause];
    if (said && card.cause) { card.cause.textContent = said; card.cause.hidden = false; }
    const p = W ? W.settled() : Promise.resolve();   // (THE BOOT HANG PASS: `e` answered — JAYWALK's end card's way; never a cap the late chunk loses to)
    owe(p.then(() => ctx.judge.finish())).then(r => endCard(r), e => { if (card) { card.note.textContent = e && e.code === 'not_done' ? 'RUN ENDED' : 'COULDN’T SCORE IT — CHECK YOUR SIGNAL'; } });
    return {};   // (the stage's own card stays down: this is the daily's)
  }

  /** FUN PASS B — a goal's star (drawn: an outline until earned) */
  const STAR_SVG = '<svg viewBox="0 0 24 24"><path d="M12 1.6l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.4 5.6 21l1.5-7.1L1.7 9l7.2-.8z"/></svg>';
  // ---- THE END CARD (the SERVER's floors) — HIGH RISE DAILY B: JAYWALK's daily end card (css/daily.css .dy-jw-end + .dy-hr-end)
  function cardShell(noteText) {
    if (card && card.el.isConnected) { card.note.textContent = noteText; return card; }
    const big = h('div.dy-jw-big.dy-hr-big', '…'), note = h('div.dy-jw-note.dy-jw-end-rec', noteText), foot = h('div.dy-jw-foot');
    const kick = h('div.dy-jw-kick', 'HIGH RISE · ONE SHOT'), cause = h('div.dy-jw-cause', { hidden: true });
    const el = h('div.dy-jw-end.dy-hr-end', h('div.dy-jw-in', kick, cause, big, note, foot));
    host.append(el);
    return (card = { el, big, note, foot, kick, cause });
  }
  function endCard(r, why) {
    if (gone) return;
    state = 'done';
    if (S) S.hold(true);
    cancelAnimationFrame(countRaf); if (countEl) countEl.textContent = ''; holdNote('');
    const C = cardShell('');
    { const tn = twistName(twistOf(legRs)) || twistName(dayTwist(r && r.day)); C.kick.textContent = tn ? `HIGH RISE · ${tn}` : 'HIGH RISE · ONE SHOT'; }   // (FUN PASS A: a twisted day's card names its twist)
    const score = r && r.score != null ? r.score : null, f = score != null ? hrFloors(score) : 0;
    C.big.textContent = floorsOf(f);
    C.el.dataset.floors = String(f); C.el.dataset.perfects = String(score != null ? hrPerfects(score) : 0); if (why) C.el.dataset.ended = why;
    if (why === 'hold' && C.cause) { C.cause.textContent = NOT_HELD; C.cause.hidden = false; }   // (THE SECURITY PASS: the hold the server could not count)
    const gold = !!(r && r.newBest && r.best && r.best.day === r.day);
    const placeNow = () => { const t = todayNow(), pl = t && t.place && t.place[GAME_ID]; return pl && pl.p ? placeLine(pl.p, Math.max(pl.n || 0, pl.p)) : ''; };
    const bestS = r && r.best && r.best.s != null ? r.best.s : score;
    const setNote = () => {
      if (r && r.counted === false) { C.note.textContent = r.held ? BEING_CHECKED : COUNTS_FROM_TOMORROW; return; }   // (`held`: THE HOLD — never THE HELD RUN's)
      C.note.className = `dy-jw-note dy-jw-end-rec${gold ? ' dy-gold' : ''}`;
      C.note.textContent = gold ? NEW_BEST : placeNow() || (bestS != null ? `DAILY BEST · ${floorsOf(hrFloors(bestS))}` : '');
    };
    setNote();
    starsOn(C, r);
    if (offToday) offToday();
    offToday = onToday(() => { if (!gone && C.note.isConnected) setNote(); });
    // ADMITTED — the one shot is spent: the day's result (JAYWALK's after its 3rd try)
    if (score != null && !C.el.querySelector('.dy-stamp')) C.el.prepend(h('span.dy-stamp.dy-jw-stamp', { [HTML]: stampSvg(), role: 'img', 'aria-label': 'admitted — done for today' }));
    // SHARE — the day's HIGH RISE card (THE POSTER + the DAILY · ONE SHOT tag), built now from the SERVER's share inputs, sent at the tap (its link)
    const share = score != null ? shareTube(r && r.day) : null;
    C.foot.replaceChildren(...[share, tubeButton('BACK TO THE DAILIES', { kind: 'main', block: true, attrs: { 'data-press': true, 'data-pad': 'b' }, onClick: () => ctx.onBack && ctx.onBack(true) })].filter(Boolean));
  }
  /** FUN PASS B — THREE STARS on the end card: the floor number stays the brag; under it the day's three goals (the finish's `goals` — [{ id, w }]),
   *  each star LANDING in turn (EASY → HARD, ~0.45 s apart) — an earned one lights gold with a small spark + a soft chime (the shared `node` tone,
   *  rising — no new file); one not earned stays an outline. The stars are the SERVER's (`e.st` — none while THE HOLD keeps the run). Reduced
   *  motion: lit at once, no spark. Once a card */
  function starsOn(C, r) {
    const G = r && Array.isArray(r.goals) && r.goals.length === 3 ? r.goals : null;
    // (THE FRESH-EYES REVIEW: a run THE HOLD keeps shows no stars at all — they WAIT with it (the note says YOUR SCORE IS BEING CHECKED), never three
    //  empty outlines read as "missed"; any other run lights the SERVER's stars — the ticket's own, counted today or not)
    if (!G || C.stars || r.held) return;
    const bits = r.e && Number.isSafeInteger(r.e.st) ? r.e.st : 0, n = (bits & 1) + ((bits >> 1) & 1) + ((bits >> 2) & 1);
    const rows = G.map((g, i) => h('li.dy-hr-goal', { 'aria-label': `${['Easy', 'Medium', 'Hard'][i]}: ${g && g.w}${bits & (1 << i) ? ' — earned' : ''}` },
      h('i.dy-hr-gstar', { [HTML]: STAR_SVG, 'aria-hidden': 'true' }), h('span', { 'aria-hidden': 'true' }, String((g && g.w) || ''))));
    C.stars = h('ul.dy-hr-stars', { 'aria-label': `Today's stars: ${n} of 3`, dataset: { st: String(bits) } }, ...rows);
    C.note.after(C.stars);
    const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    rows.forEach((row, i) => {
      if (!(bits & (1 << i))) return;
      if (calm) { row.classList.add('is-lit'); return; }
      setTimeout(() => {
        if (gone || !row.isConnected) return;
        row.classList.add('is-lit', 'is-landing');
        const star = row.querySelector('.dy-hr-gstar');
        if (star) star.append(h('i.dy-hr-spark', { 'aria-hidden': 'true' }, ...Array.from({ length: 6 }, (_, k) => h('i', { style: { '--a': `${k * 60 + 30}deg` } }))));
        try { sfx('node', { i: 3 + i * 2 }); } catch { /* audio is polish */ }
      }, 520 + i * 460);
    });
  }
  /** SHARE on the end card: daily-share.js#prepDaily — the card drawn as the card shows (its PNG kept), the link made at the first tap (its user
   *  activation kept: 'ready' → the NEXT tap shares it at once — the console's SHARE pattern) */
  function shareTube(day) {
    let H = null, busy = false;
    const ready = lazyImport(import('./daily-share.js'), './daily-share.js').then(M => { H = M.prepDaily({ day }); H.warm(); return H; }).catch(() => null);
    const b = tubeButton('SHARE', { kind: 'secondary', block: true, cls: 'dy-hr-share', attrs: { 'data-gesture': true }, onClick: async () => {
      if (busy) return; busy = true;
      try { const P = H || (await ready); if (P) await P.send(); } finally { busy = false; }   // ('ready' — the link made after the tap's activation ran out: the next tap shares it)
    } });
    return b;
  }
  function showFail(e) {
    const C = cardShell(e && e.code === 'busy' ? 'ONE MOMENT — TRY AGAIN' : 'THE DAILY COULDN’T START — CHECK YOUR SIGNAL');
    C.big.textContent = '';
    C.foot.replaceChildren(tubeButton('BACK TO THE DAILIES', { kind: 'main', block: true, attrs: { 'data-press': true }, onClick: () => ctx.onBack && ctx.onBack() }));
  }

  return {
    mount(el, st) {
      // (THE FRESH-EYES REVIEW: absolute, edge to edge — as JAYWALK's .dy-jw: the stage's own .screen padding showed the day sky round the run)
      host = h('div.dy-hr', { style: { position: 'absolute', inset: '0' } }); el.append(host); ctx = st;
      want(wantId); wanted = true;   // (THE PARKED DATABASE: the chunks need the socket while the run is open)
      document.addEventListener('visibilitychange', onVis);
      addEventListener('pagehide', onHide);
      // (the stage is a phone-shaped column — .hi-stage's own width; centred on a wide screen: THE DESKTOP COMES FREE)
      const stageEl = h('div.dy-hr-stage', { style: { position: 'absolute', inset: '0', display: 'flex', justifyContent: 'center' } });
      host.append(stageEl);
      Promise.all([lazyImport(import('./stage.js'), './stage.js'), ...SHEETS.map(loadSheet)]).then(([M]) => {
        if (gone) return;
        const lookNow = () => (document.body && document.body.dataset.look === 'day' ? 'day' : 'night'), layers0 = layersOpen();
        S = M.createStage(stageEl, {
          hook: TEST ? '__hiDaily' : '', lookNow, best: { read: () => 0, write() {}, runs: false },
          go, onFrame: () => { if (W && state === 'live') W.flush(false); }, onOver: over, onEnd: ended,
          // (HIGH RISE PAD + GO — THE CONTROLLER is the stage's own wiring: A = a tap — TAP TO START, a held run's RESUME, the drop; nothing
          //  here spends a hold: Start + B are not mapped. The end card's way out = B; ONE SHOT has no PLAY AGAIN for A)
          //  (a press is a tap only while nothing is open OVER the run: the run's own overlay is a layer itself — the count as it stood at the mount)
          padOk: () => layersOpen() <= layers0,
        });
        if (TEST) window.__hiDailyRun = { state: () => state, leg: () => (leg ? { ...leg } : null), stage: () => S };
        if (todayNow() && todayNow().started && todayNow().started[GAME_ID]) holdNote('YOUR RUN IS HELD — TAP TO GO ON');
      }).catch(e => { console.warn('[highrise daily]', e); showFail(e); });
    },
    update() {},
    /** a run in play on this phone (THE ROOM WINS reads it: the banner + the free hold) */
    playing,
    left: () => (leg ? leg.left : HOLDS),
    /** THE ROOM WINS (js/screens/daily.js — its pause call tells the server: a FREE hold): the run is held here at once */
    roomWon() { if ((state === 'live' || state === 'count') && !(S && S.result().over)) { if (S) S.hold(true); markNow(); if (W) W.flush(true); state = 'held'; roomHeld = true; return W ? W.settled() : null; } return null; },   // (THE SECURITY PASS: a FREE hold is logged too — THE HOLD MARK)   // (→ the screens' call waits for it: THE BOOT HANG PASS)
    unmount() {
      document.removeEventListener('visibilitychange', onVis);
      removeEventListener('pagehide', onHide);
      // (leaving mid-run: with a hold left (or THE ROOM WINS' free one) the run is HELD — the ticket says RESUME; none left → it ENDS here)
      if (!roomHeld && (state === 'live' || state === 'count')) { if (leg && leg.left > 0 && !(S && S.result().over)) { if (S) S.hold(true); markNow(); if (W) W.flush(true); } else endRun('leave'); }
      gone = true;
      cancelAnimationFrame(countRaf);
      if (offToday) offToday();
      try { if (S) S.destroy ? S.destroy() : S.stop(); } catch { /* fine */ }
      S = null;
      if (host) host.remove();
      // (the socket a moment longer: THE HOLD MARK / the end just sent must land — THE PARKED DATABASE; FREEFALL's)
      if (wanted) { wanted = false; setTimeout(() => release(wantId), 4000); }
    },
  };
}
