// GLOW WORDS' DAILY — THE PHONE HALF (DAILY B — docs/glow.md "THE PLAY SCREEN"; the server half: api/_lib/glow-daily.js + glow-run.js). A DAILY RUN
// module for js/screens/daily.js#openRun (DAILY_RUNS — lazy, with the dailies screen: nothing of it in any game's preload graph or THE BOOT):
//   daily.create(…) → the run's shell · createApiJudge() → THE DAILY KIT's judge (+ pause = THE ROOM WINS) · createView() → the screens
// THE PAD MACHINE (Dec 21 — docs/glow.md "THE PAD MACHINE"): every screen is Grok's painted sampler (machine.js — fit.js places it); the live
// parts are drawn into its painted shapes; the cards (welcome · rules) are dark glass over the pads; the end card dark glass over the machine.
// THE WELCOME (the title buzzing on in the plate, today's date on the LCD) → THE RULES CARD on a player's first 3 visits (its OK calls START — the 80 s clock begins only
// then, never under the card) or PLAY + a "?" → the 3 · 2 · 1 (GO = START + 3 s, the SERVER's) → THE RUN (80 s: swipe, instant green / red from the
// day's salted fingerprints, each found word up AT ONCE as its own chunk on the proof node) → time's up: `e`, FINISH → THE END CARD = the SERVER's
// verdict (its points, words, the longest word, the place / NEW DAILY BEST, your word list as it judged it, SHARE, BACK TO THE DAILIES).
// A REFRESH / a hide / leaving mid-run: the clock keeps running (the server's) — back on the ticket's RESUME the same run picks up at once with
// the words already up (START resumes it). THE ROOM WINS: the run ends with what's up (the server's pause), the end card here.
import { h } from '../../ui/dom.js';
import { tubeButton } from '../../ui/components.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { loadSheet } from '../lazy-view.js';
import { dbRef, set as dbSet, serverTimestamp, serverNow, want, release, expectRefusal } from '../../firebase.js';
import { api } from '../../profile/api.js';
import { createDailyJudge } from '../../daily/judge.js';
import { todayNow, onToday } from '../../daily/today.js';
import { placeLine, NEW_BEST, COUNTS_FROM_TOMORROW } from '../../daily/today-logic.js';
import { stampSvg, dateLineOf } from '../../daily/ticket-art.js';
import { keepFoot, footColour, veiled } from '../../daily/foot.js';   // (NOTHING CUT OFF: only the height the phone really shows + the strip's colour)
import { RUN_MS, CHUNK_MAX, packWord, ptsFor, glowParts } from './rules.js';
import { verdictOf, clockOf, cardFirst, pointsOf } from './play.js';
import { createBoard } from './board.js';
import { plateTitle } from './sign.js';
import { glowSfx } from './sfx.js';
import { fitOf } from './fit.js';
import { createMachine } from './machine.js';
import { segSheet, drawSeg } from '../coastclear/glyphs.js';
const HTML = Symbol.for('ns.html');   // (THE LOCKDOWN PASS — A1 / B17: markup only through this code-only key — js/ui/dom.js#HTML)

/** the held day's words (THE STALE-MODULE RULE: a lazy chunk never asks the boot's today-logic.js for a NEW export) */
const BEING_CHECKED = 'YOUR SCORE IS BEING CHECKED';
export const GAME_ID = 'glow';
const WANT = 'glow-daily';
/** no answer to the last words + the end this long after time's up → the card (TRY AGAIN) — the server is never asked for the score ahead of them */
export const LAND_WAIT_MS = 6000;
/** a run's proof node takes keys 0 … 399 (api/_lib/glow-run.js#CHUNKS_MAX — the rules refuse any other) */
const KEYS = 400;
/** the rules card's visits (per phone — THE RULES CARD: the first 3) */
export const VISITS_KEY = 'gl:visits';
// (the E2E's + the look preview's hook — a local emulator page, or tests/integration/glow-preview.html (it sets __glowPreview); never the live site)
const TEST = typeof location !== 'undefined' && ((/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '')) || !!globalThis.__glowPreview);
const pointsLine = n => `${n} ${n === 1 ? 'POINT' : 'POINTS'}`;
const wordsLine = n => `${n} ${n === 1 ? 'WORD' : 'WORDS'}`;
/** the end card's own dimming over the painting (css/glow.css .gl-end) — the strip under a short page takes it too */
const END_VEIL = { night: [3, 4, 8, 0.58], day: [40, 28, 16, 0.42] };
const lookNow = () => (document.body && document.body.dataset.look === 'day' ? 'day' : 'night');
const REDUCED = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** a judged word's reason, as the end card's list says it (never a code) */
const WHY = { ok: '', late: 'TOO LATE', early: 'NOT COUNTED', path: 'NOT COUNTED', spell: 'NOT COUNTED', word: 'NOT A WORD', many: 'NOT COUNTED' };
/** THE RULES CARD's words (the owner's, Dec 9 — word for word) */
export const RULES = Object.freeze({
  head: 'HOW TO PLAY',
  steps: [['SWIPE', 'through letters that touch — sideways, up, down or diagonal.'], ['3+ LETTERS', 'a word; you can’t use a tile twice in one word.'], ['80 SECONDS', '— long words score big.']],
  points: '3–4 LETTERS = 1 POINT · 8+ LETTERS = 11',
  ok: 'OK · LET’S GO',
  clock: 'THE CLOCK STARTS WHEN YOU TAP OK',
});
function visits() { try { return Number(localStorage.getItem(VISITS_KEY)) || 0; } catch { return 0; } }
function addVisit() { try { localStorage.setItem(VISITS_KEY, String(visits() + 1)); } catch { /* private mode: every visit shows the card */ } }

/** the run's shell (one player, ONE RUN — its grid comes from START) */
export const daily = {
  on: false,
  create: ({ date, uid, now, daySet } = {}) => ({ id: GAME_ID, mode: 'daily', matchId: `gld${String((daySet && daySet.day) || date || '').replace(/\D/g, '')}`, day: (daySet && daySet.day) || date, phase: 'play', playAt: 0, startedAt: now, participants: { [uid]: true } }),
};

/** THE DAILY KIT's judge: start · finish · pause (THE ROOM WINS — the server ends the run as it stands; the room checked there) — a `tries` cartridge's move, as JAYWALK's */
export function createApiJudge() {
  const j = createDailyJudge(GAME_ID, { moves: { roomWins: room => ({ room }) } });
  j.pause = room => j.roomWins(room);
  return j;
}

export function createView() {
  let host = null, ctx = null, gone = false, wanted = false, offToday = null, foot = null;
  let state = 'idle';     // 'idle' · 'welcome' · 'starting' · 'count' · 'live' · 'ending' · 'done'
  let R = null;           // the run: { grid, salt, fps, go, path, k, found: Map(word → path), pending: [], day }
  let B = null, M = null, raf = 0, lastS = -1, lastN = -1, wordT = 0, card = null, flushing = false, flushT = 0;
  let fit = null, ro = null, mo = null, safe = null, zone = null, posed = null;
  const els = {};
  const playing = () => state === 'starting' || state === 'count' || state === 'live';

  // ---- THE MACHINE + THE FIT (one ResizeObserver — a resize, a turn, the safe areas; never a read in a frame loop)
  function build() {
    M = createMachine();
    safe = h('div.gl-safe', { 'aria-hidden': 'true' });
    zone = h('div.gl-zone');
    host.append(safe, M.el, zone);
    if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(([e]) => layout(e.contentRect.width, e.contentRect.height)); ro.observe(host); }
    else layout(host.clientWidth, host.clientHeight);
    if (typeof MutationObserver === 'function' && document.body) { mo = new MutationObserver(() => { if (M) M.relook(); placeZone(); paintFoot(); }); mo.observe(document.body, { attributes: true, attributeFilter: ['data-look'] }); }
    // (the other look fetched + decoded ahead — but never during a run: a decode + a new layer there would cost the swipe's frames)
    const pre = () => { if (gone || !M) return; if (playing() || state === 'ending') { setTimeout(pre, 4000); return; } M.preload(); };
    setTimeout(pre, 2500);
  }
  function layout(W, H) {
    if (gone || !(W > 0) || !(H > 0)) return;
    const cs = getComputedStyle(safe);
    fit = fitOf({ W, H, safeT: parseFloat(cs.paddingTop) || 0, safeB: parseFloat(cs.paddingBottom) || 0 });
    host.style.setProperty('--gl-s', String(fit.s));
    M.layout(fit); paintFoot();
    if (B) B.layout({ ...fit.board, pad: fit.pad, gap: fit.gap });
    placeZone();
  }
  /** the strip under an iPhone's short page: the painting's own colour where the screen cuts it */
  function paintFoot() { if (!foot || !fit) return; const z = fit.slices[fit.slices.length - 1]; const k = lookNow(), c = footColour('glow', k, z.a + (fit.H - z.y) / fit.s); foot.paint(card && card.el.isConnected ? veiled(c, END_VEIL[k]) : c); }
  /** the cards' zone: the pads' box (the welcome's card) widened to the LCD's top → the strip's foot (the rules card's room) */
  function placeZone() {
    if (!fit || !zone || !M) return;
    const b = fit.board, X = M.boxes(), top = X.meter ? X.meter.y : b.y, bot = X.strip ? X.strip.y + X.strip.h : b.y + b.h;   // (the LCD stays readable over a card)
    Object.assign(zone.style, { left: `${b.x.toFixed(1)}px`, width: `${b.w.toFixed(1)}px`, top: `${top.toFixed(1)}px`, height: `${(bot - top).toFixed(1)}px` });
    zone.style.setProperty('--pads-top', `${(b.y - top).toFixed(1)}px`);
    zone.style.setProperty('--pads-h', `${b.h.toFixed(1)}px`);
  }

  // ---- THE WELCOME + THE RULES CARD (the machine idle: the title buzzing on in the plate, today's date on the LCD, the meter full)
  function welcome() {
    state = 'welcome';
    const t = todayNow(), T = t && t.tries && t.tries[GAME_ID];
    const open = !!(T && (T.tries || []).some(x => x.open));
    const day = (ctx.game && ctx.game.day) || (t && t.day);
    const first = !open && cardFirst(visits());
    if (!open) addVisit();
    M.title(plateTitle({ buzz: !REDUCED() }));
    M.lcd.show(dateLineOf(day), { label: 'TODAY', foot: '80 SECONDS · ONE RUN' });
    M.score(0); M.meter(1); M.strip([]);
    const play = () => { glowSfx.tap(); go(); };
    const showPlay = () => zone.replaceChildren(h('div.gl-padbox', h('div.gl-card.gl-card-play', { role: 'group', 'aria-label': 'GLOW WORDS' },
      h('p.gl-hook', open ? 'YOUR RUN IS STILL GOING' : 'SWIPE WORDS · 80 SECONDS'),
      h('div.gl-card-btns',
        tubeButton(open ? 'RESUME' : 'PLAY', { kind: 'main', block: true, cls: 'gl-play', attrs: { 'data-press': true }, onClick: play }),
        open ? null : tubeButton('?', { kind: 'ghost', cls: 'gl-help', attrs: { 'aria-label': 'how to play', 'data-press': true }, onClick: () => rulesCard(true) })))));
    if (first) rulesCard(false); else showPlay();
    function rulesCard(again) {
      const c = h('div.gl-card.gl-rules', { role: 'dialog', 'aria-label': 'how to play' },
        h('h2.gl-rules-h', RULES.head),
        h('ol.gl-rules-l', ...RULES.steps.map(([b, s2], i) => h('li', h('span.gl-rules-n', String(i + 1)), h('span.gl-rules-t', h('b', b), ` ${s2}`)))),
        h('p.gl-rules-pts', RULES.points),
        tubeButton(RULES.ok, { kind: 'main', block: true, size: 'xl', cls: 'gl-ok', attrs: { 'data-press': true }, onClick: play }),
        h('p.gl-rules-clock', RULES.clock),
        again ? tubeButton('BACK', { kind: 'ghost', block: true, cls: 'gl-rules-back', attrs: { 'data-press': true }, onClick: showPlay }) : null);
      zone.replaceChildren(c);
    }
  }

  // ---- THE RUN's SCREEN (built at START — the board over the painted pads; the machine's live parts: the LCD, the score, the meter, FOUND)
  function runScreen() {
    zone.replaceChildren();
    M.title(plateTitle({ buzz: false }));
    if (!B) {
      B = createBoard(M.el, { look: lookNow, onStep, onTrace });
      if (fit) B.layout({ ...fit.board, pad: fit.pad, gap: fit.gap });
    }
    B.setGrid(R.grid);
    M.lcd.word(''); M.lcd.plus('');
    paintFound(true);
  }
  /** the found words: the strip (newest first), FOUND NN on the LCD, the score (at once — or rolled up by a word's moment) */
  function paintFound(score = true) {
    const words = [...R.found.keys()];
    M.strip(words.slice().reverse());
    M.lcd.found(words.length);
    if (score) M.score(pointsOf(words));
  }
  /** the word on the LCD (kind: '' while building · good · long · bad · again) + its +N / FOUND; a verdict clears after a moment */
  function setWord(text, kind = '', plus = '') {
    clearTimeout(wordT);
    M.lcd.word(text, kind); M.lcd.plus(plus);
    const c = M.el.querySelector('.gl-lcd-w'), i = M.el.querySelector('.gl-lcd-i');
    if (c) { c.dataset.word = text; c.dataset.kind = kind; c.setAttribute('aria-label', text); }
    if (i) i.dataset.plus = plus;
    if (kind) wordT = setTimeout(() => { if (!gone && M && state === 'live') setWord(''); }, kind === 'bad' ? 640 : 1100);
  }

  // ---- THE SWIPE's two hooks (board.js)
  function onStep(path, added) {
    if (state !== 'live') return;
    if (!path.length) { setWord(''); return; }   // (a swipe the phone took away)
    setWord(path.map(i => (R.grid[i] === 'Q' ? 'QU' : R.grid[i])).join(''));
    if (added >= 0) glowSfx.note(path.length - 1, lookNow());
    else if (lookNow() === 'day') glowSfx.tap();
  }
  function onTrace(path, tMs = serverNow() - R.go) {
    if (state !== 'live' || tMs < 0 || tMs > RUN_MS) return null;
    const r = verdictOf({ grid: R.grid, path, salt: R.salt, fps: R.fps, found: R.found });
    if (r.v === 'short') { setWord(''); return r; }
    if (r.v === 'again') { setWord(r.w, 'again', 'FOUND'); M.lcd.flash('again'); glowSfx.again(); return r; }
    if (r.v === 'bad') { setWord(r.w, 'bad'); M.lcd.flash('bad'); glowSfx.wrong(lookNow()); return r; }
    R.found.set(r.w, path);
    R.pending.push(packWord(r.w, path, tMs));
    setWord(r.w, r.w.length >= 6 ? 'long' : 'good', `+${r.p}`);
    glowSfx.word(r.w, lookNow());
    // THE MOMENT on the machine: the LCD word flashes, the 7-seg score counts up to its new total, a spark burst from the score window
    M.lcd.flash('good');
    paintFound(false);
    M.score(pointsOf([...R.found.keys()]), { count: true });
    M.sparks();
    flush();
    return r;
  }
  // ---- THE WORDS UP (each found word at once — one write in flight; a failed one goes with the next, ≤ 12 a chunk)
  // THE BUG HUNT (Dec 21 — docs/glow.md "THE WORDS UP"): a key is USED UP by its write, whatever the answer. A word whose answer was lost with the
  // line is sent again by the SDK and refused (its key is there — it HAD landed); the same key asked again refused every word after it. A word
  // that lands twice is judged once ('again' — never a line on the end card).
  function put(run, part) {
    if (run.k >= KEYS) return Promise.resolve();
    expectRefusal(`${run.path}/c`, 'glow daily: a word after the run closed (its window / `e`)', 30_000, 'late-proof');
    return dbSet(dbRef(`${run.path}/c/${run.k++}`), { s: part.join(','), at: serverTimestamp() }).then(() => { run.pending = run.pending.filter(w => !part.includes(w)); }, () => { /* kept: the next flush sends it */ });
  }
  function flush() {
    if (!R || gone || flushing || state !== 'live' || !R.pending.length) return;
    flushing = true;
    put(R, R.pending.slice(0, CHUNK_MAX)).then(() => {
      flushing = false;
      if (!gone && R.pending.length) { clearTimeout(flushT); flushT = setTimeout(flush, 700); }
    });
  }
  /** the run is over / the player is leaving: everything not answered yet goes up NOW, in order, without waiting for an answer (one socket) */
  function sendAll(run) {
    const all = [], left = run.pending.slice();
    while (left.length) all.push(put(run, left.splice(0, CHUNK_MAX)));
    return Promise.all(all);
  }

  // ---- START (only from the card's OK / PLAY / RESUME): a NEW run, the SAME run (resumed, its clock still running) or the run already over
  async function go() {
    if (playing()) return;
    state = 'starting';
    const btns = host.querySelectorAll('.gl-ok, .gl-play');
    btns.forEach(b => { b.disabled = true; });
    let r;
    try { r = await ctx.judge.start(); } catch (e) {
      if (gone) return;
      if (e && e.code === 'no_tries') { state = 'ending'; return ended(null); }
      state = 'welcome'; btns.forEach(b => { b.disabled = false; }); fail(e); return;
    }
    if (gone) return;
    if (!r.run) { state = 'ending'; return ended(r.fin || { score: r.done, day: r.day }); }
    const u = r.run;
    R = { grid: String(u.grid), salt: u.salt, fps: new Set(u.fp || []), go: Number(u.go), path: u.path, k: Number(u.k) || 0, day: r.day, z: Number(u.z), found: new Map((u.words || []).map(x => [x.w, x.path])), pending: [], up: null };
    runScreen();
    state = 'count';
    lastS = -1; lastN = -1;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
    if (TEST) window.__glowRun.R = () => (R ? { grid: R.grid, found: [...R.found.keys()], k: R.k, pending: R.pending.length, go: R.go, now: serverNow(), path: R.path } : null);
  }
  function frame() {
    raf = 0;
    if (gone || !R || (state !== 'count' && state !== 'live')) return;
    if (posed) { raf = requestAnimationFrame(frame); return; }
    const c = clockOf(serverNow() - R.go, RUN_MS);
    if (c.phase === 'count') { if (c.n !== lastN) { lastN = c.n; B.setCount(String(c.n)); M.lcd.show(String(c.n), { count: true }); glowSfx.count(c.n); } B.setLive(false); }
    else if (state === 'count') { state = 'live'; B.setCount(''); B.setLive(true); M.lcd.found(R.found.size); setWord(''); }
    if (c.s !== lastS) {
      lastS = c.s;
      if (c.last10 && c.phase === 'live' && c.s < 10) glowSfx.tick();
    }
    M.meter(c.frac, c.last10 && c.phase === 'live', c.s);   // (redrawn only when a cell goes out — machine.js)
    if (c.phase === 'over') { endRun(); return; }
    raf = requestAnimationFrame(frame);
  }

  // ---- TIME'S UP → `e` behind the last words, then FINISH → the SERVER's verdict
  function endRun(why = 'clock') {
    if (state === 'ending' || state === 'done' || !R) return;
    state = 'ending';
    cancelAnimationFrame(raf);
    if (B) { B.setLive(false); B.setCount(''); }
    if (M) { M.meter(0, false); if (why !== 'room') M.lcd.show('TIME', { label: 'WORD', foot: `FOUND ${String(R.found.size).padStart(2, '0')}` }); }
    if (why === 'clock') glowSfx.timesUp(lookNow());
    // (the words, then `e` right behind them on the one socket: never `e` ahead of a word — it refused them; never waiting on a dead line)
    const words = sendAll(R);
    expectRefusal(`${R.path}/e`, 'glow daily: the run already closed (the server\'s window)', 30_000, 'late-proof');
    R.up = Promise.all([words, dbSet(dbRef(`${R.path}/e`), serverTimestamp()).catch(() => {})]).then(() => true);
    score(why === 'clock' ? 1400 : 0);   // (TIME held on the LCD — a moment of its own before the card)
    return R.up;
  }
  /** FINISH → the card: asked only once the last words + `e` are answered, or once the server's own window is over (nothing can land any more) */
  function score(hold = 0) {
    const run = R;
    const over = () => !(serverNow() <= run.z);
    Promise.race([run.up, new Promise(res => setTimeout(res, over() ? 0 : LAND_WAIT_MS, false))]).then(async up => {
      if (!up && !over()) throw null;   // (→ the card below)
      if (hold) await new Promise(res => setTimeout(res, hold));
      return ctx.judge.finish();
    }).then(r => ended(r), e => {
      if (gone) return;
      const C = cardShell(e && e.code === 'not_done' ? 'RUN ENDED' : 'COULDN’T SCORE IT — CHECK YOUR SIGNAL');
      C.foot.replaceChildren(tubeButton('TRY AGAIN', { kind: 'main', block: true, attrs: { 'data-press': true }, onClick: ev => { const b = ev && ev.currentTarget; if (b) b.disabled = true; score(); } }), back());
    });
  }

  // ---- THE END CARD (the dailies' end card — JAYWALK's / HIGH RISE's .dy-jw-end, GLOW WORDS' green): the SERVER's numbers + your words as it judged them
  // THE PAD MACHINE: a dark glass card over the machine (its title plate still showing above it): the SERVER's points big in red 7-segment
  // digits (the score window's own ink + ghost), N WORDS · LONGEST, the place / NEW DAILY BEST, your judged words (scrolling inside the card
  // only), SHARE + BACK TO THE DAILIES as dark glass buttons with a lit rim
  function cardShell(noteText) {
    if (card && card.el.isConnected) { card.note.textContent = noteText; return card; }
    const seg = h('canvas.gl-end-seg', { 'aria-hidden': 'true' });
    const big = h('div.dy-jw-big.gl-end-big', { role: 'img', 'aria-label': '' }, seg, h('span.gl-end-pl', 'POINTS')), note = h('div.dy-jw-note.dy-jw-end-rec', noteText), foot = h('div.dy-jw-foot.gl-end-foot');
    const kick = h('div.dy-jw-kick', 'GLOW WORDS · ONE RUN'), stat = h('div.gl-end-stat'), list = h('div.gl-end-list', { tabindex: '0', 'aria-label': 'your words' });
    const el = h('div.dy-jw-end.gl-end', h('div.dy-jw-in.gl-end-in', kick, big, stat, note, list, foot));
    zone.replaceChildren();
    host.append(el);
    card = { el, big, seg, note, foot, kick, stat, list };
    paintFoot();
    return card;
  }
  /** the points in 7-segment digits (drawn once the card is laid out — one read of the canvas's box, never in a frame loop) */
  function drawPoints(C, p) {
    C.big.setAttribute('aria-label', pointsLine(p));
    C.big.dataset.p = String(p);
    requestAnimationFrame(() => requestAnimationFrame(() => {   // (two frames: after fitEnd has placed the card — the digits drawn at their final size)
      if (gone || !C.seg.isConnected) return;
      const r = C.seg.getBoundingClientRect(), dpr = Math.min(3, globalThis.devicePixelRatio || 1);
      C.seg.width = Math.max(1, Math.round(r.width * dpr)); C.seg.height = Math.max(1, Math.round(r.height * dpr));
      const sh = segSheet({ ink: '#ff3b2f', ghost: lookNow() === 'day' ? 0.075 : 0.085, glow: 0.55, h: r.height * 0.78, dpr });
      drawSeg(C.seg, sh, String(Math.max(0, Math.min(999, p))).padStart(3, ' '));
    }));
  }
  const back = () => tubeButton('BACK TO THE DAILIES', { kind: 'main', block: true, attrs: { 'data-press': true, 'data-pad': 'b' }, onClick: () => ctx.onBack && ctx.onBack(true) });
  async function ended(r) {
    if (gone) return;
    if (B) B.setLive(false);
    const C = cardShell('');
    // (the verdicts: FINISH's own (`try.v`) — else TAP A TICKET's read-back, the server's `ended`)
    let v = r && r.try && r.try.v != null ? String(r.try.v).split(' ').filter(Boolean).map(x => { const [w, why] = x.split(':'); return { w, why, p: why === 'ok' ? ptsFor(w.length) : 0 }; }) : null;
    let best = r && r.try && r.try.p != null ? { p: r.try.p, n: r.try.n, lg: r.try.lg } : null;
    if (!v || !r || r.score == null) {
      const e = await api('daily', { action: 'ended', game: GAME_ID }).catch(() => null);
      if (gone) return;
      if (e && e.run) { v = v || e.run.words || []; best = best || e.run.best; r = { ...(r || {}), score: r && r.score != null ? r.score : e.done, day: (r && r.day) || e.day }; }
    }
    state = 'done';
    const score = r && r.score != null ? r.score : null, P = score != null ? glowParts(score) : { p: best ? best.p : 0, n: best ? best.n : 0 };
    drawPoints(C, P.p);
    const ok = (v || []).filter(x => x.why === 'ok'), longest = ok.reduce((a, x) => (!a || x.w.length > a.w.length ? x : a), null);
    C.stat.textContent = `${wordsLine(P.n)}${longest ? ` · LONGEST ${longest.w}` : ''}`;
    C.el.dataset.points = String(P.p); C.el.dataset.words = String(P.n);
    const gold = !!(r && r.newBest && r.best && r.best.day === r.day);
    const placeNow = () => { const t = todayNow(), pl = t && t.place && t.place[GAME_ID]; return pl && pl.p ? placeLine(pl.p, Math.max(pl.n || 0, pl.p)) : ''; };
    const bestS = r && r.best && r.best.s != null ? r.best.s : score;
    const setNote = () => {
      if (r && r.counted === false) { C.note.textContent = r.held ? BEING_CHECKED : COUNTS_FROM_TOMORROW; return; }
      C.note.className = `dy-jw-note dy-jw-end-rec${gold ? ' dy-gold' : ''}`;
      C.note.textContent = gold ? NEW_BEST : placeNow() || (bestS != null ? `DAILY BEST · ${pointsLine(glowParts(bestS).p)}` : '');
    };
    setNote();
    if (offToday) offToday();
    offToday = onToday(() => { if (!gone && C.note.isConnected) setNote(); });
    // your words, as the SERVER judged them (scrollable inside the card only): the counted ones by points, the rest after them, dim
    v = v && v.filter(x => x.why !== 'again');   // (the phone never sends a word twice on purpose — only over a dropped line)
    const rows = [...ok].sort((a, b) => b.p - a.p || b.w.length - a.w.length || (a.w < b.w ? -1 : 1)).concat((v || []).filter(x => x.why !== 'ok'));
    C.list.replaceChildren(...(rows.length ? rows.map(x => h(`div.gl-end-w${x.why === 'ok' ? '' : '.is-no'}${x.w.length >= 6 && x.why === 'ok' ? '.is-long' : ''}`, h('span', x.w), h('span.gl-end-p', x.why === 'ok' ? `+${x.p}` : WHY[x.why] || 'NOT COUNTED'))) : v ? [h('div.gl-end-none', 'NO WORDS THIS TIME')] : []));   // (not fetched ≠ none)
    if (score != null && !C.el.querySelector('.dy-stamp')) C.el.querySelector('.gl-end-in').prepend(h('span.dy-stamp.dy-jw-stamp.gl-stamp', { [HTML]: stampSvg(), role: 'img', 'aria-label': 'admitted — done for today' }));
    C.foot.replaceChildren(...[score != null ? shareTube(r && r.day) : null, back()].filter(Boolean));
    fitEnd(C);
  }
  /** THE END CARD's place (THE PAD MACHINE): the machine's face — the LCD's top → the found strip's foot, the faceplate's width — so the title
   *  plate still shows above it; on a short screen it grows to its content (up to the corners' room + the foot), never scrolling the page.
   *  Read once at the end (never in play). */
  function fitEnd(C) {
    if (!C || !fit || !M) return;
    const X = M.boxes(), lcd = X.lcd, st2 = X.strip, b = fit.board;
    if (!lcd || !st2) return;
    const left = Math.min(lcd.x, b.x), right = Math.max(X.score.x + X.score.w, b.x + b.w);
    const inn = C.el.querySelector('.gl-end-in');
    const top0 = lcd.y - 6, bot0 = st2.y + st2.h + 4, minTop = Math.max(fit.safeT + 54, X.plate ? X.plate.y + X.plate.h + 12 : 0), maxBot = fit.H - fit.safeB - 8;
    // the card as tall as its content (no dead space): centred on the machine's face; past the face only where a short screen needs it
    Object.assign(inn.style, { position: 'absolute', left: `${left.toFixed(1)}px`, width: `${(right - left).toFixed(1)}px`, top: `${top0.toFixed(1)}px`, height: 'auto', maxWidth: 'none', maxHeight: 'none' });
    requestAnimationFrame(() => {
      if (gone || !inn.isConnected) return;
      // (the card covers the machine's whole face — no painted frame peeking round it — its content spread evenly when there is room)
      const want = Math.max(inn.offsetHeight, bot0 - top0), room = bot0 - top0;   // (offsetHeight: the border counted)
      const h2 = Math.min(maxBot - minTop, want);
      const t2 = Math.max(minTop, Math.min(top0 + (room - h2) / 2, maxBot - h2));
      Object.assign(inn.style, { top: `${t2.toFixed(1)}px`, height: `${h2.toFixed(1)}px` });
      requestAnimationFrame(() => { if (!gone && C.list.isConnected) C.list.classList.toggle('is-scroll', C.list.scrollHeight > C.list.clientHeight + 1); });
      C.el.classList.add('is-placed');
      setTimeout(() => { if (!gone) C.el.classList.add('is-shown'); }, 300);   // (after the card's 0.25 s fade-in)
    });
  }
  /** SHARE on the end card: daily-share.js#prepDaily — the card drawn as the card shows, the link at the first tap (the console's SHARE pattern) */
  function shareTube(day) {
    let H = null, busy = false;
    const ready = lazyImport(import('./daily-share.js'), './daily-share.js').then(M => { H = M.prepDaily({ day, look: lookNow() }); H.warm(); return H; }).catch(() => null);
    return tubeButton('SHARE', { kind: 'secondary', block: true, cls: 'gl-share', attrs: { 'data-gesture': true }, onClick: async () => {
      if (busy) return; busy = true;
      try { const P = H || (await ready); if (P) await P.send(); } finally { busy = false; }
    } });
  }
  function fail(e) {
    const C = cardShell(e && e.code === 'busy' ? 'ONE MOMENT — TRY AGAIN' : 'THE DAILY COULDN’T START — CHECK YOUR SIGNAL');
    C.big.hidden = true;
    C.foot.replaceChildren(back());
  }

  const onVis = () => { if (document.visibilityState === 'visible') flush(); };
  const onOnline = () => flush();
  return {
    mount(el, st) {
      host = h('div.gl-host', { style: { visibility: 'hidden' } }); el.append(host); ctx = st;   // (shown once its sheet + fonts are in — never unstyled)
      foot = keepFoot(host);   // (before the first fit)
      build();
      want(WANT); wanted = true;   // (THE PARKED DATABASE: the words need the socket while the run is open)
      document.addEventListener('visibilitychange', onVis);
      addEventListener('online', onOnline);
      glowSfx.bytes().catch(() => {});
      // (the fonts first — the sign + the tiles never flash a fallback face; a slow font never holds the screen past 1.5 s)
      const fonts = document.fonts && document.fonts.load ? Promise.all(["40px 'GW Tilt'", "800 40px 'GW Rubik'", "700 40px 'JetBrains Mono'", "400 40px 'JetBrains Mono'"].map(f => document.fonts.load(f).catch(() => null))) : Promise.resolve();
      Promise.all([loadSheet('glow'), Promise.race([fonts, new Promise(res => setTimeout(res, 1500))])]).then(() => {
        if (gone) return;
        if (fit) M.layout(fit);   // (the LCD's glyph strips rebuilt in the loaded face — never a fallback face drawn)
        host.style.visibility = '';
        if (TEST) window.__glowRun = { state: () => state, trace: p => (B ? B.test.trace(p) : null), board: () => B, machine: () => M, fit: () => fit, finish: () => endRun('test'), go, R: () => null,
          // (the look preview's STILL STATE — the approved stills' screen: a grid, a word held on the pads, the score, the found words, the meter; the clock frozen)
          pose(o) { if (!R || !B) return; posed = o; R.grid = o.grid; B.setGrid(o.grid); B.test.hold(o.path); setWord(o.word, '', o.plus); clearTimeout(wordT); M.lcd.found(o.found); M.score(o.score); M.strip(o.words); M.meter(o.frac); } };
        // (a run in flight — the ticket's RESUME: back in at once, its clock still running; never the card)
        const t = todayNow(), T = t && t.tries && t.tries[GAME_ID];
        if (T && (T.tries || []).some(x => x.open)) { M.title(plateTitle({ buzz: false })); go(); } else welcome();
      });
    },
    update() {},
    /** a run in play on this phone (THE ROOM WINS reads it) */
    playing,
    left: () => 0,
    /** THE ROOM WINS (js/screens/daily.js — its roomWins call ends the run on the server): the run ends here at once → a Promise once its last words + `e` are answered */
    roomWon() { return state === 'live' || state === 'count' ? endRun('room') : null; },
    unmount() {
      document.removeEventListener('visibilitychange', onVis);
      removeEventListener('online', onOnline);
      // (leaving mid-run: the clock keeps running on the server — the words found so far go up now; the ticket says RESUME)
      if (R && (state === 'live' || state === 'count')) sendAll(R);
      gone = true; glowSfx.stop();
      cancelAnimationFrame(raf); clearTimeout(wordT); clearTimeout(flushT);
      if (offToday) offToday();
      if (B) B.destroy();
      if (M) M.destroy();
      if (ro) ro.disconnect();
      if (mo) mo.disconnect();
      if (foot) { foot.off(); foot = null; }
      if (host) host.remove();
      if (wanted) { release(WANT); wanted = false; }
    },
  };
}
