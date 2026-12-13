// GLOW WORDS' DAILY — THE PHONE HALF (DAILY B — docs/glow.md "THE PLAY SCREEN"; the server half: api/_lib/glow-daily.js + glow-run.js). A DAILY RUN
// module for js/screens/daily.js#openRun (DAILY_RUNS — lazy, with the dailies screen: nothing of it in any game's preload graph or THE BOOT):
//   daily.create(…) → the run's shell · createApiJudge() → THE DAILY KIT's judge (+ pause = THE ROOM WINS) · createView() → the screens
// THE WELCOME (the title sign big, today's date) → THE RULES CARD on a player's first 3 visits (its OK calls START — the 80 s clock begins only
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
import { RUN_MS, CHUNK_MAX, packWord, ptsFor, glowParts } from './rules.js';
import { verdictOf, clockOf, clockText, cardFirst, pointsOf } from './play.js';
import { createBoard } from './board.js';
import { glowSign } from './sign.js';
import { glowSfx } from './sfx.js';
const HTML = Symbol.for('ns.html');   // (THE LOCKDOWN PASS — A1 / B17: markup only through this code-only key — js/ui/dom.js#HTML)

/** the held day's words (THE STALE-MODULE RULE: a lazy chunk never asks the boot's today-logic.js for a NEW export) */
const BEING_CHECKED = 'YOUR SCORE IS BEING CHECKED';
export const GAME_ID = 'glow';
const WANT = 'glow-daily';
/** the last words a moment to land before FINISH (the server judges what its node holds) */
export const LAND_WAIT_MS = 2500;
/** the rules card's visits (per phone — THE RULES CARD: the first 3) */
export const VISITS_KEY = 'gl:visits';
// (the E2E's + the look preview's hook — a local emulator page, or tests/integration/glow-preview.html (it sets __glowPreview); never the live site)
const TEST = typeof location !== 'undefined' && ((/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '')) || !!globalThis.__glowPreview);
const pointsLine = n => `${n} ${n === 1 ? 'POINT' : 'POINTS'}`;
const wordsLine = n => `${n} ${n === 1 ? 'WORD' : 'WORDS'}`;
const lookNow = () => (document.body && document.body.dataset.look === 'day' ? 'day' : 'night');
const REDUCED = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** a judged word's reason, as the end card's list says it (never a code) */
const WHY = { ok: '', late: 'TOO LATE', again: 'REPEAT', early: 'NOT COUNTED', path: 'NOT COUNTED', spell: 'NOT COUNTED', word: 'NOT A WORD', many: 'NOT COUNTED' };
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

/** THE DAILY KIT's judge: start · finish · pause (THE ROOM WINS — the server ends the run as it stands; the room checked there) */
export function createApiJudge() {
  return createDailyJudge(GAME_ID, { moves: { pause: room => ({ room }) } });
}

export function createView() {
  let host = null, ctx = null, gone = false, wanted = false, offToday = null;
  let state = 'idle';     // 'idle' · 'welcome' · 'starting' · 'count' · 'live' · 'ending' · 'done'
  let R = null;           // the run: { grid, salt, fps, go, path, k, found: Map(word → path), pending: [], day }
  let B = null, raf = 0, lastS = -1, wordT = 0, card = null, flushing = false, flushT = 0;
  const els = {};
  const playing = () => state === 'starting' || state === 'count' || state === 'live';

  // ---- THE WELCOME + THE RULES CARD
  function welcome() {
    state = 'welcome';
    const t = todayNow(), T = t && t.tries && t.tries[GAME_ID];
    const open = !!(T && (T.tries || []).some(x => x.open));
    const day = (ctx.game && ctx.game.day) || (t && t.day);
    const first = !open && cardFirst(visits());
    if (!open) addVisit();
    const body = h('div.gl-wel-body');
    const W = h('div.gl-welcome', h('div.gl-wel-in', glowSign({ size: 'big', buzz: !REDUCED() }), h('div.gl-date', dateLineOf(day)), body));
    host.replaceChildren(W);
    els.welcome = W;
    const play = () => { glowSfx.tap(); go(); };
    const showPlay = () => body.replaceChildren(
      h('p.gl-hook', open ? 'YOUR RUN IS STILL GOING' : '80 SECONDS · ONE RUN'),
      tubeButton(open ? 'RESUME' : 'PLAY', { kind: 'main', block: true, cls: 'gl-play', attrs: { 'data-press': true }, onClick: play }),
      open ? null : tubeButton('?', { kind: 'ghost', cls: 'gl-help', attrs: { 'aria-label': 'how to play', 'data-press': true }, onClick: () => rulesCard(true) }));
    if (first) rulesCard(false); else showPlay();
    function rulesCard(again) {
      const c = h('div.gl-rules', { role: 'dialog', 'aria-label': 'how to play' },
        h('h2.gl-rules-h', RULES.head),
        h('ol.gl-rules-l', ...RULES.steps.map(([b, s], i) => h('li', h('span.gl-rules-n', String(i + 1)), h('span.gl-rules-t', h('b', b), ` ${s}`)))),
        h('p.gl-rules-pts', RULES.points),
        tubeButton(RULES.ok, { kind: 'main', block: true, size: 'xl', cls: 'gl-ok', attrs: { 'data-press': true }, onClick: play }),
        h('p.gl-rules-clock', RULES.clock),
        again ? tubeButton('BACK', { kind: 'ghost', block: true, cls: 'gl-rules-back', attrs: { 'data-press': true }, onClick: showPlay }) : null);
      body.replaceChildren(c);
    }
  }

  // ---- THE RUN's SCREEN (built at START — the sign slim beside the clock, SCORE + WORDS, the word, the grid, FOUND)
  function runScreen() {
    els.clock = h('div.gl-clock', '1:20');
    els.score = h('b.gl-num', '0'); els.words = h('b.gl-num', '0');
    els.word = h('div.gl-word', { 'aria-live': 'polite' }); els.plus = h('span.gl-plus');
    els.found = h('div.gl-found-l'); els.foundN = h('span.gl-found-n', '0');
    const head = h('div.gl-head', glowSign({ size: 'slim', buzz: false }), els.clock);
    const stats = h('div.gl-stats', h('div.gl-stat.gl-stat-s', h('span', 'SCORE'), els.score), h('div.gl-stat', h('span', 'WORDS'), els.words));
    const wordRow = h('div.gl-wordrow', els.word, els.plus);
    const mid = h('div.gl-mid');
    const found = h('div.gl-found', h('div.gl-found-h', 'FOUND · ', els.foundN), els.found);
    const run = h('div.gl-run', head, stats, wordRow, mid, found);
    host.replaceChildren(run);
    els.run = run;
    B = createBoard(mid, { look: lookNow, onStep, onTrace });
    B.setGrid(R.grid);
    paintFound();
  }
  function paintStats(score = true) {
    const words = [...R.found.keys()];
    if (score) els.score.textContent = String(pointsOf(words));
    els.words.textContent = String(words.length);
  }
  /** the found list (+ WORDS at once; SCORE only when `score` — a flying word changes it as it lands) */
  function paintFound(score = true) {
    const words = [...R.found.keys()].reverse();   // (newest first: the list's foot hides the oldest)
    els.found.replaceChildren(...words.map(w => h(`span.gl-fw${w.length >= 6 ? '.is-long' : ''}`, w)));
    els.foundN.textContent = String(words.length);
    paintStats(score);
  }
  function setWord(text, kind = '', plus = '') {
    clearTimeout(wordT);
    els.word.textContent = text; els.word.className = `gl-word${kind ? ` is-${kind}` : ''}`;
    els.plus.textContent = plus; els.plus.className = `gl-plus${plus ? ' is-on' : ''}`;
    if (kind) wordT = setTimeout(() => { if (!gone && els.word) { els.word.textContent = ''; els.word.className = 'gl-word'; els.plus.textContent = ''; els.plus.className = 'gl-plus'; } }, 1100);
  }

  // ---- THE SWIPE's two hooks (board.js)
  function onStep(path, added) {
    if (state !== 'live') return;
    setWord(path.map(i => (R.grid[i] === 'Q' ? 'QU' : R.grid[i])).join(''));
    if (added >= 0) glowSfx.note(path.length - 1, lookNow());
    else if (lookNow() === 'day') glowSfx.tap();
  }
  function onTrace(path, tMs = serverNow() - R.go) {
    if (state !== 'live' || tMs < 0 || tMs > RUN_MS) return null;
    const r = verdictOf({ grid: R.grid, path, salt: R.salt, fps: R.fps, found: R.found });
    if (r.v === 'short') { setWord(''); return r; }
    if (r.v === 'again') { setWord(r.w, 'again', 'FOUND'); glowSfx.again(); return r; }
    if (r.v === 'bad') { setWord(r.w, 'bad'); glowSfx.wrong(lookNow()); return r; }
    R.found.set(r.w, path);
    R.pending.push(packWord(r.w, path, tMs));
    setWord(r.w, r.w.length >= 6 ? 'long' : 'good', `+${r.p}`);
    glowSfx.word(r.w.length);
    paintFound(!fly(r.w));
    flush();
    return r;
  }
  /** THE MOMENT: the word lifts and flies into SCORE with a small spark burst (transform + opacity only; two boxes read once a word) */
  function fly(w) {
    if (REDUCED() || !els.word.animate) return false;
    const a = els.word.getBoundingClientRect(), b = els.score.getBoundingClientRect(), H = host.getBoundingClientRect();
    const f = h('div.gl-fly', { style: { left: `${a.left - H.left}px`, top: `${a.top - H.top}px`, width: `${a.width}px` } }, w);
    host.append(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    f.animate([{ transform: 'translate(0, 0) scale(1)', opacity: 1 }, { transform: 'translate(0, -14px) scale(1.06)', opacity: 1, offset: 0.25 }, { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0.2 }], { duration: 520, easing: 'cubic-bezier(.5,0,.6,1)' }).onfinish = () => {
      f.remove();
      if (gone) return;
      if (R) paintStats(true);
      els.score.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)', offset: 0.35 }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
      const cx = b.left + b.width / 2 - H.left, cy = b.top + b.height / 2 - H.top;
      for (let i = 0; i < 7; i++) {
        const s = h('span.gl-spark', { style: { left: `${cx}px`, top: `${cy}px` } }), an = (i / 7) * Math.PI * 2 + 0.4, d = 22 + (i % 3) * 7;
        host.append(s);
        s.animate([{ transform: 'translate(-50%, -50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(an) * d}px), calc(-50% + ${Math.sin(an) * d}px)) scale(0.3)`, opacity: 0 }], { duration: 420, easing: 'ease-out' }).onfinish = () => s.remove();
      }
    };
    return true;
  }

  // ---- THE WORDS UP (each found word at once — one write in flight; a failed one goes with the next, ≤ 12 a chunk)
  function flush() {
    if (!R || flushing || !R.pending.length || gone && state !== 'ending') return Promise.resolve();
    flushing = true;
    const part = R.pending.slice(0, CHUNK_MAX), k = R.k, path = R.path;
    expectRefusal(`${path}/c`, 'glow daily: a word after the run closed (its window / `e`)', 30_000, 'late-proof');
    return dbSet(dbRef(`${path}/c/${k}`), { s: part.join(','), at: serverTimestamp() }).then(() => {
      R.k = k + 1; R.pending.splice(0, part.length);
    }, () => { /* kept: the next flush sends it */ }).then(() => {
      flushing = false;
      if (R && R.pending.length) { clearTimeout(flushT); flushT = setTimeout(flush, 700); }
    });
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
    R = { grid: String(u.grid), salt: u.salt, fps: new Set(u.fp || []), go: Number(u.go), path: u.path, k: Number(u.k) || 0, day: r.day, found: new Map((u.words || []).map(x => [x.w, x.path])), pending: [] };
    runScreen();
    state = 'count';
    lastS = -1;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
    if (TEST) window.__glowRun.R = () => (R ? { grid: R.grid, found: [...R.found.keys()], k: R.k, pending: R.pending.length, go: R.go, now: serverNow(), path: R.path } : null);
  }
  function frame() {
    raf = 0;
    if (gone || !R || (state !== 'count' && state !== 'live')) return;
    const c = clockOf(serverNow() - R.go, RUN_MS);
    if (c.phase === 'count') { B.setCount(String(c.n)); B.setLive(false); }
    else if (state === 'count') { state = 'live'; B.setCount(''); B.setLive(true); }
    B.setTimer(c.frac, c.last10);
    if (c.s !== lastS) {
      lastS = c.s;
      els.clock.textContent = clockText(c.s);
      els.clock.classList.toggle('is-last', c.last10);
      if (c.last10 && c.phase === 'live' && c.s < 10) glowSfx.tick();
    }
    if (c.phase === 'over') { endRun(); return; }
    raf = requestAnimationFrame(frame);
  }

  // ---- TIME'S UP → `e` behind the last words, then FINISH → the SERVER's verdict
  function endRun(why = 'clock') {
    if (state === 'ending' || state === 'done' || !R) return;
    state = 'ending';
    cancelAnimationFrame(raf);
    if (B) { B.setLive(false); B.setTimer(0, false); B.setCount(why === 'room' ? '' : 'TIME'); }
    if (els.clock) { els.clock.textContent = clockText(0); els.clock.classList.remove('is-last'); }
    if (why === 'clock') glowSfx.timesUp(lookNow());
    const path = R.path;
    const landed = Promise.race([(async () => { for (let i = 0; i < 4 && R.pending.length; i++) { await flush(); if (R.pending.length) await new Promise(res => setTimeout(res, 300)); } })(), new Promise(res => setTimeout(res, LAND_WAIT_MS))]);
    landed.then(() => {
      expectRefusal(`${path}/e`, 'glow daily: the run already closed (the server\'s window)', 30_000, 'late-proof');
      return dbSet(dbRef(`${path}/e`), serverTimestamp()).catch(() => {});
    }).then(() => new Promise(res => setTimeout(res, why === 'clock' ? 700 : 0)))
      .then(() => ctx.judge.finish())
      .then(r => ended(r), e => {
        if (gone) return;
        const C = cardShell(e && e.code === 'not_done' ? 'RUN ENDED' : 'COULDN’T SCORE IT — CHECK YOUR SIGNAL');
        C.foot.replaceChildren(tubeButton('TRY AGAIN', { kind: 'main', block: true, attrs: { 'data-press': true }, onClick: () => { state = 'ending'; ctx.judge.finish().then(r => ended(r), () => {}); } }), back());
      });
  }

  // ---- THE END CARD (the dailies' end card — JAYWALK's / HIGH RISE's .dy-jw-end, GLOW WORDS' green): the SERVER's numbers + your words as it judged them
  function cardShell(noteText) {
    if (card && card.el.isConnected) { card.note.textContent = noteText; return card; }
    const big = h('div.dy-jw-big.gl-end-big', '…'), note = h('div.dy-jw-note.dy-jw-end-rec', noteText), foot = h('div.dy-jw-foot');
    const kick = h('div.dy-jw-kick', 'GLOW WORDS · ONE RUN'), stat = h('div.gl-end-stat'), list = h('div.gl-end-list', { tabindex: '0', 'aria-label': 'your words' });
    const el = h('div.dy-jw-end.gl-end', h('div.dy-jw-in.gl-end-in', kick, big, stat, note, list, foot));
    host.append(el);
    return (card = { el, big, note, foot, kick, stat, list });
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
    C.big.textContent = pointsLine(P.p);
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
    const rows = [...ok].sort((a, b) => b.p - a.p || b.w.length - a.w.length || (a.w < b.w ? -1 : 1)).concat((v || []).filter(x => x.why !== 'ok'));
    C.list.replaceChildren(...(rows.length ? rows.map(x => h(`div.gl-end-w${x.why === 'ok' ? '' : '.is-no'}${x.w.length >= 6 && x.why === 'ok' ? '.is-long' : ''}`, h('span', x.w), h('span.gl-end-p', x.why === 'ok' ? `+${x.p}` : WHY[x.why] || 'NOT COUNTED'))) : [h('div.gl-end-none', 'NO WORDS THIS TIME')]));
    if (score != null && !C.el.querySelector('.dy-stamp')) C.el.prepend(h('span.dy-stamp.dy-jw-stamp.gl-stamp', { [HTML]: stampSvg(), role: 'img', 'aria-label': 'admitted — done for today' }));
    C.foot.replaceChildren(...[score != null ? shareTube(r && r.day) : null, back()].filter(Boolean));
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
    C.big.textContent = '';
    C.foot.replaceChildren(back());
  }

  const onVis = () => { if (document.visibilityState === 'visible' && R && R.pending.length) flush(); };
  const onOnline = () => { if (R && R.pending.length) flush(); };
  return {
    mount(el, st) {
      host = h('div.gl-host'); el.append(host); ctx = st;
      want(WANT); wanted = true;   // (THE PARKED DATABASE: the words need the socket while the run is open)
      document.addEventListener('visibilitychange', onVis);
      addEventListener('online', onOnline);
      glowSfx.bytes().catch(() => {});
      // (the fonts first — the sign + the tiles never flash a fallback face; a slow font never holds the screen past 1.5 s)
      const fonts = document.fonts && document.fonts.load ? Promise.all(["40px 'GW Tilt'", "800 40px 'GW Rubik'"].map(f => document.fonts.load(f).catch(() => null))) : Promise.resolve();
      Promise.all([loadSheet('glow'), Promise.race([fonts, new Promise(res => setTimeout(res, 1500))])]).then(() => {
        if (gone) return;
        if (TEST) window.__glowRun = { state: () => state, trace: p => (B ? B.test.trace(p) : null), board: () => B, finish: () => endRun('test'), go, R: () => null };
        // (a run in flight — the ticket's RESUME: back in at once, its clock still running; never the card)
        const t = todayNow(), T = t && t.tries && t.tries[GAME_ID];
        if (T && (T.tries || []).some(x => x.open)) { host.replaceChildren(h('div.gl-welcome')); go(); } else welcome();
      });
    },
    update() {},
    /** a run in play on this phone (THE ROOM WINS reads it) */
    playing,
    left: () => 0,
    /** THE ROOM WINS (js/screens/daily.js — its pause call ends the run on the server): the run ends here at once */
    roomWon() { if (state === 'live' || state === 'count') endRun('room'); },
    unmount() {
      document.removeEventListener('visibilitychange', onVis);
      removeEventListener('online', onOnline);
      // (leaving mid-run: the clock keeps running on the server — the words found so far go up now; the ticket says RESUME)
      if (R && R.pending.length && (state === 'live' || state === 'count')) flush();
      gone = true;
      cancelAnimationFrame(raf); clearTimeout(wordT); clearTimeout(flushT);
      if (offToday) offToday();
      if (B) B.destroy();
      if (host) host.remove();
      if (wanted) { release(WANT); wanted = false; }
    },
  };
}
