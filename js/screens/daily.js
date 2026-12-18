// THE DAILY MODULE — THE SCREENS (DM2 — docs/progression.md "THE DAILY MODULE — DM2: THE SCREENS"; prefix `dy-`, css/daily.css on demand).
// Driven by `state.daily` (app.js#paintDaily → syncDaily on every render — a screen renders from the state):
//   { v: 'screen', tab?: 'today' | 'scores' }  THE DAILY SCREEN — TODAY (the sign, THE SWEEP meter, one TICKET ROW per live daily, SHARE TODAY,
//                                              the countdown to 4 am Eastern) · SCORES (TODAY: YOUR TABLE per daily + the everyone line · ALL TIME —
//                                              BOARD 2.0 B: YOUR TABLE's average a day + the everyone board's top 3 → THE BOARD)
//   { v: 'run', id }                           a daily's RUN: its cartridge's own view, mounted solo (state.game = daily.create's shell, the judge =
//                                              its API judge wrapped so the screen hears the start + the finish) — with its ONE-TIME HINT on a
//                                              player's first run (a row's `lesson` + the cartridge's HINT line — DFIX3; the practice harbor is cut)
// Both are OVERLAYS over the city (like YOUR CARD in a room): the title + its city stay mounted, their frames HELD underneath (ui/city-hold.js).
// THE ROOM WINS (DM1's server half): the room starts a game mid-run → the run closes ("GAME STARTING · YOUR DAILY IS SAVED"), COAST CLEAR's
// clock paused on the server (+15 s), the run HELD (js/daily/today.js) → the RESUME chip after the match brings it back exactly where it was.
import { h, clear, reducedMotion } from '../ui/dom.js';
import { rankMedal } from '../ui/medal.js';
import { tubeButton } from '../ui/components.js';
import { sfx } from '../audio/sfx.js';
import { state, setState } from '../store.js';
import { retryWhile, refusedLine } from '../daily/retry.js';
import { serverNow } from '../firebase.js';
import { loadProfile } from '../identity.js';
import { takeLayer, onCloseAll } from '../ui/layers.js';
import { holdCity } from '../ui/city-hold.js';
import { toast } from '../ui/toast.js';
import { streakDay } from '../core/streak.js';
import { dailyRow } from '../core/daily.js';
import { msToTurn, fmtCountdown } from '../daily/clock.js';
import { loadToday, todayNow, onToday, markFinished, markStarted, markLesson, heldRun, holdRun, dropHeld, turnNow, staleToday, triesDone } from '../daily/today.js';
import { sweepState, tableFor, everyoneLine, ordinal, tableCut, cardRows, stillToPlay, allTimeRows, allTimeLine, ticketState, tryEndedLine, COUNTS_FROM_TOMORROW, ROOM_BANNER, GAUNTLET, GAUNTLET_DONE } from '../daily/today-logic.js';
import { MIN_DAYS } from '../core/daily-points.js';
import { syncMidFlag, wantFlag } from '../daily/room-flag.js';
import { stripKit, stripFor, stripFx, markMine } from '../ui/strip-board.js';
import { TOP_SHOW } from '../core/every.js';
import { neonTabs } from '../ui/neon-tabs.js';
import { timeClock, tabLabel } from '../core/jw-time-text.js';   // (J3 — THE TIME BOARDS' words only: the server builds the boards)

// ------------------------------------------------------------------------------------------------ the sheet + each daily's thin meta
let css = null, cssReady = false;
export function dailySheet() {
  if (css) return css;
  css = new Promise(res => {
    if (document.querySelector('link[data-dy]')) { res(); return; }
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/daily.css'; l.dataset.dy = '1';
    l.onload = () => res(); l.onerror = () => res(); document.head.append(l); setTimeout(res, 2500);
  }).then(() => { cssReady = true; });
  return css;
}
const metas = new Map();
/** a daily's THIN META (pure, tiny — its scoreLine): a test row has none (its score as a number) */
function metaFor(id) {
  if (!metas.has(id)) metas.set(id, lazyImport(import(`../games/${id}/meta.js`), '../games/*/meta.js').catch(() => ({})));
  return metas.get(id);
}
const META = {};
async function loadMetas(ds) { await Promise.all(ds.map(async d => { META[d.id] = await metaFor(d.id); })); }
export const lineOf = (id, score) => { const m = META[id]; return m && typeof m.scoreLine === 'function' ? m.scoreLine(score) : String(score); };
/** DFIX5 — A RESULT ON SCREEN: the score's line + a daily's own drawn marks (its meta's resultMarks / RESULT_MARK — COAST CLEAR: one searchlight
 *  per spot, "2:18 [lamp]"), in the result's colour, ONE line (never wrapping); the marks named for a screen reader ("2:18, 1 spot") */
/** (THE PLAYERS' PASS — `t`: the run's time a LIST row carries (THE PASSWORD: "9 GUESSES · 3:09" — its meta's rowLine); none = the score alone) */
export function resultEl(id, score, extra, cls = 'lb-score.dy-cscore', t = null) {
  const m = META[id] || {}, text = t != null && typeof m.rowLine === 'function' ? m.rowLine(score, t) : lineOf(id, score);
  const n = typeof m.resultMarks === 'function' && m.RESULT_MARK ? m.resultMarks(score, extra) : 0;
  // (DAILY FIX — the reviewer's #3: on a ticket a result wraps only BETWEEN its parts — "2:38.9 ·" / "101 LINES" — never "101" / "LINES")
  if (!n && cls === 'dy-result') { const parts = String(text).split(' · '); return h(`span.${cls}`, ...parts.flatMap((p, i) => (i ? [' · ', h('span.dy-nw', p)] : [h('span.dy-nw', p)]))); }
  if (!n) return h(`span.${cls}`, text);
  return h(`span.${cls}.dy-marked`, { 'aria-label': `${text}, ${m.RESULT_MARK.label(n)}` }, h('span', { 'aria-hidden': 'true' }, text),
    h('span.dy-marks', { 'aria-hidden': 'true' }, ...Array.from({ length: n }, () => h('i.dy-mark', { [HTML]: `<svg viewBox="${m.RESULT_MARK.box}">${m.RESULT_MARK.svg}</svg>` }))));
}
/** HIGH RISE FUN PASS B — a goal's star (drawn — never a glyph): an outline until earned, then filled gold (css/daily.css .dy-goal.is-lit) */
const GOAL_STAR = '<svg viewBox="0 0 24 24"><path d="M12 1.6l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.4 5.6 21l1.5-7.1L1.7 9l7.2-.8z"/></svg>';
/** the FRIENDS box's tick (drawn — never a glyph) */
const TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.4 8.4l3 3 6.2-7"/></svg>';

// ------------------------------------------------------------------------------------------------ the drawn pieces (no emoji, no pills)
// (DFIX3 — THE PREMIUM TICKET: the art, the ADMITTED stamp + the serial live in js/daily/ticket-art.js, shared with SHARE TODAY's image)
import { TICKET_ART, TICKET_INK, stampSvg, serialOf, nameInkOf } from '../daily/ticket-art.js';
import { lazyImport } from '../ui/lazy-import.js';
import { afterTap } from '../ui/tapwatch.js';
const HTML = Symbol.for('ns.html');   // (THE LOCKDOWN PASS — A1 / B17: markup only through this code-only key — js/ui/dom.js#HTML)
export { TICKET_ART };
const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>';

// ------------------------------------------------------------------------------------------------ the overlay manager
let scr = null, run = null, lastKey = '', sweepNext = false, sweptAt = 0;
/** THE BOOT HANG PASS — Group 0: THE ROOM WINS' call waits at most this long for the run's last writes to be answered (a dead line: it goes anyway) */
export const ROOM_LAND_MS = 2500;
const stampNext = new Set();   // DFIX3 — the dailies just finished on this phone: their ADMITTED stamp comes down on the next TODAY paint (once each)
/** app.js calls this on every render: open / close / switch the overlay the state asks for (+ THE ROOM WINS) */
export function syncDaily(st) {
  const d = st.daily || null;
  const roomGame = !!(st.code && st.meta && st.meta.status === 'playing' && st.game && st.quit !== st.game.matchId);
  if (roomGame && (run || scr)) { roomWins(st); return; }
  const key = !d || roomGame ? '' : d.v === 'run' ? `run:${d.id}` : 'screen';
  if (key === lastKey) { if (scr && d && d.v === 'screen') scr.setTab(d.tab || 'today'); return; }
  lastKey = key;
  if (key !== 'screen' && scr) { scr.close(); scr = null; }
  if (!key.startsWith('run:') && run) { run.close(); run = null; }
  if (key === 'screen' && !scr) scr = openScreen(d.tab || 'today');
  if (key.startsWith('run:') && !run) run = openRun(d.id);
  document.body.dataset.daily = key ? (key === 'screen' ? 'screen' : 'run') : '';
  if (!key) delete document.body.dataset.daily;
  syncMidFlag(wantFlag(), st);   // (DFIX2 — THE MID-DAILY FLAG on this phone's room node: a run open / held → the host's line, no poll)
}
onToday(() => syncMidFlag(wantFlag()));   // (a hold dropped — resumed, the day turned, the chip's rule → the flag goes with it)
/** THE ROOM WINS: the host started a game while this phone is mid-daily → the banner, the run saved (paused on the server), the overlay gone */
function roomWins(st) {
  const r = run;
  if (r && !r.isDone()) {
    // (DAILY B — a `tries` daily (JAYWALK): the try ENDS — no hold, no RESUME — "TRY ENDED · 2 TRIES LEFT"; the server scores it as it stands)
    // (FREEFALL DAILY A — a `tries` daily whose tries HOLD (the row's `holds`): THE ROOM WINS = a FREE hold, as a held run's — RESUME after the match)
    const holds = r.tries && r.holds;
    if (r.tries && !holds) banner(tryEndedLine(r.left()));
    else { holdRun(r.id, r.day()); banner(); }
    const asked = r.pause(st.code), id = r.id;
    if ((!r.tries || holds) && asked) asked.then(res => { const line = refusedLine(id, res); if (line) banner(line); });   // (a refused pause: the clock runs — the banner never goes on saying SAVED)
  }
  if (run) { run.close(); run = null; }
  if (scr) { scr.close(); scr = null; }
  lastKey = '';
  delete document.body.dataset.daily;
  syncMidFlag(wantFlag(), st);
  queueMicrotask(() => setState({ daily: null }));   // (not inside the render that called us)
}
/** THE ROOM WINS' banner: its own strip over the walk inside (~3.6 s) — never THE MESSAGE (the game start's own messages would replace it) */
export function banner(line = ROOM_BANNER) {
  dailySheet();   // (FR7 FIXES A — DY1: the banner can be the first daily thing a fresh page shows)
  const old = document.querySelector('.dy-banner'); if (old) old.remove();
  const el = h('div.dy-banner', { role: 'status', 'aria-live': 'assertive' }, h('span.dy-banner-ic', { [HTML]: TICKET_SVG, 'aria-hidden': 'true' }), h('b', line));
  document.body.append(el);
  requestAnimationFrame(() => el.classList.add('is-in'));
  setTimeout(() => { el.classList.remove('is-in'); setTimeout(() => el.remove(), 400); }, 3600);
}
const TICKET_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.6 6.6h16.8v3a2.4 2.4 0 0 0 0 4.8v3H3.6v-3a2.4 2.4 0 0 0 0-4.8z"/><path d="M15.2 7.9v1.3M15.2 11.35v1.3M15.2 14.8v1.3"/></svg>';
// THE GAME START closes every pop-up (layers.js#closeAll — at the host's meta/go stamp, before the room says 'playing'): a daily open then is
// THE ROOM WINS (the banner, the run held + paused — the server accepts a pause from the go stamp); any other closeAll (a kick, leaving the
// room) leaves the dailies to the layer stack
onCloseAll(() => {
  const st = state, go = st.meta && st.meta.go;
  if ((run || scr) && st.code && st.meta && (st.meta.status === 'playing' || (go && Math.abs(serverNow() - (go.at || 0)) < 120000))) roomWins(st);
});

/** a full-screen overlay: the layer stack (Esc / the system back = ‹), the city held under it */
function overlay(cls, onBack) {
  // FR7 FIXES A — DY1: EVERY overlay loads the sheet itself (RESUME YOUR DAILY on a fresh page opens a RUN with no SCREEN before it — the run
  // mounted transparent over the title), and stays invisible until the sheet is in (never an unstyled frame)
  const sheet = dailySheet();
  const el = h(`section.screen.screen-in.dy-overlay.${cls}`, { role: 'dialog', 'aria-modal': 'true' });
  if (!cssReady) { el.style.visibility = 'hidden'; sheet.then(() => { el.style.visibility = ''; }); }
  document.body.append(el);
  const release = takeLayer(null, { close: onBack });   // (the ONE Esc; the overlay keeps its own z — css/daily.css — under every sheet + toast)
  const unhold = holdCity();
  return { el, close() { release(); unhold(); el.classList.add('screen-out'); setTimeout(() => el.remove(), 240); } };
}
const backBtn = (label, onClick) => h('button.dy-back', { type: 'button', 'data-press': true, 'aria-label': label, onclick: onClick }, h('span', { [HTML]: BACK }));
const goScreen = (tab = 'today') => setState({ daily: { v: 'screen', tab } });
const closeAll = () => setState({ daily: null });

// ------------------------------------------------------------------------------------------------ THE DAILY SCREEN
function openScreen(tab0) {
  dailySheet();
  const O = overlay('dy-screen', () => closeAll());
  const els = {};
  let tab = tab0, today = todayNow(), friends = null, gone = false, clockT = 0, lastSig = '';
  // DFIX2 — SLIM CARDS ON SCORES: ONE effect surface per daily's panel (fx/renderer.js); every surface goes on a repaint + when the screen closes
  let surfaces = [], showAll = {};
  // BOARD 2.0 B — SCORES → ALL TIME: TODAY · ALL TIME on SCORES; YOUR TABLE's averages (/api/daily points — once a visit) + the everyone board's top 3
  let scope = 'today', pts = null, ptsP = null;
  const every = {};
  // DFIX5 — EVERYONE ON SCORES: the FRIENDS box (unchecked on every visit — never remembered), the `every` answer + its SHOW ALLs
  let friendsOnly = false, ev = null, evP = null, evAgain = false, evKey = '';
  // J3 — THE TIME BOARDS: the tab picked per daily (0 = MOST LANES — the default; else the 50 shown) + each tab row's sideways scroll (kept over a repaint)
  const timeTab = {}, tabScroll = {};
  const evAll = new Set();
  // CITY D — SCORES SHOWS INSTANTLY (the owner: ~5 s on the morning's first open — a cold function + its first database trips): the LAST scores this
  // phone saw today (EVERYONE today, the ALL TIME boards, YOUR TABLE's averages — kept per player in localStorage) paint AT ONCE, marked
  // UPDATING (never blank, never a spinner); each fresh answer replaces them IN PLACE once any finger is up (repaint = afterTap); asked once a visit
  const C0 = scoresCache(), dayNow = () => ((today && today.day) || streakDay(serverNow()));
  const fresh0 = C0 && C0.day === dayNow() ? C0 : null;
  let rev = 0, evCached = false, ptsCached = false;
  const everyCached = new Set(), everyAsked = new Set();
  // (FIXES R1 — THE REVIEW A10: a refresh that FAILED over a kept list says so — COULDN'T UPDATE — never this morning's numbers read as fresh)
  let evFailed = false, ptsFailed = false;
  const everyFailed = new Set();
  if (fresh0) {
    // (the day's list of dailies + your results as last seen: on a fresh page `today` itself waits for the same cold function)
    if (!today && fresh0.today && Array.isArray(fresh0.today.dailies)) today = fresh0.today;
    if (fresh0.ev) { ev = fresh0.ev; evCached = true; }
    if (fresh0.pts) { pts = fresh0.pts; ptsCached = true; }
    for (const [b, rows] of Object.entries(fresh0.boards || {})) if (Array.isArray(rows)) { every[b] = rows; everyCached.add(b); }
  }
  const upd = (on, failed = false) => (on ? h('span.dy-upd', ' · UPDATING…') : failed ? h('span.dy-upd.is-failed', ' · COULDN’T UPDATE') : null);
  const dropSurfaces = () => { for (const sf of surfaces) { try { sf.destroy(); } catch { /* fine */ } } surfaces = []; if (week) week.drop(); };
  els.head = h('header.dy-head', backBtn('Back', () => closeAll()),
    h('h1.dy-sign', { 'aria-label': 'The dailies' }, h('span.dy-sign-t', 'THE DAILIES')));
  els.tabs = h('nav.dy-tabs', { role: 'tablist' },
    els.tToday = h('button.dy-tab', { type: 'button', 'data-press': true, role: 'tab', onclick: () => goScreen('today') }, 'TODAY'),
    els.tScores = h('button.dy-tab', { type: 'button', 'data-press': true, role: 'tab', onclick: () => goScreen('scores') }, 'SCORES'),
    h('button.dy-help', { type: 'button', 'data-press': true, 'aria-label': 'How the week works', 'aria-haspopup': 'dialog', onclick: () => lazyImport(import('../daily/week-help.js'), '../daily/week-help.js', import.meta.url).then(m => { if (!gone) m.openWeekHelp(); }).catch(() => {}) }, h('i', { 'aria-hidden': 'true' }, '?')));
  els.body = h('div.dy-body');
  els.scroll = h('div.dy-scroll', els.head, els.tabs, els.body);
  O.el.append(els.scroll);
  // SCROLL-PAUSE (the owner, Nov 8 — kept on purpose): the foil sheen holds while a finger scrolls (the fx surfaces hold themselves — fx/renderer.js)
  let scrollT = 0;
  els.scroll.addEventListener('scroll', () => { O.el.classList.add('is-scrolling'); clearTimeout(scrollT); scrollT = setTimeout(() => O.el.classList.remove('is-scrolling'), 220); }, { passive: true });

  const paint = async () => {
    if (gone) return;
    const t = today || { dailies: [] };
    await loadMetas(t.dailies || []);
    if (gone) return;
    // (a repaint only when something on screen changed — a tap never lands on a row that was just rebuilt)
    const sig = JSON.stringify([tab, t, names(), pidNow(), showAll, scope, pts, Object.keys(every).filter(k => every[k] !== 'loading'), timeTab, friendsOnly, ev, [...evAll], rev]);   // (CITY D: rev — a fresh answer over a kept one)
    if (sig === lastSig && !sweepNext && !stampNext.size) return;
    lastSig = sig;
    dropSurfaces();
    els.tToday.classList.toggle('is-on', tab === 'today'); els.tToday.setAttribute('aria-selected', String(tab === 'today'));
    els.tScores.classList.toggle('is-on', tab === 'scores'); els.tScores.setAttribute('aria-selected', String(tab === 'scores'));
    els.body.classList.toggle('is-today', tab !== 'scores'); els.body.classList.toggle('is-scores', tab === 'scores');   // (DFIX3 — TODAY centred)
    clear(els.body);
    els.body.classList.toggle('is-week', tab === 'scores' && scope === 'week');
    if (!t.dailies || !t.dailies.length) { els.body.append(h('p.dy-quiet', t.down ? 'The dailies are resting. Try again in a minute.' : 'No dailies today.')); return; }
    if (tab === 'scores') paintScores(t); else paintToday(t);
  };

  function paintToday(t) {
    const sw = sweepState(t);
    // DAILY B — THE SWEEP METER: one segment per LIVE daily, each lit in ITS ticket's ink as it is done (both looks) — the meter IS the count
    // (the "1 OF 3" words are gone) · FREEFALL DAILY B (the owner): the player reads THE GAUNTLET · GAUNTLET CLEARED; the code keeps `sweep`
    els.meter = h('div.dy-sweep', { role: 'img', 'aria-label': sw.swept ? 'The gauntlet: every daily done' : `The gauntlet: ${sw.done} of ${sw.of}` },
      h('div.dy-sweep-bar', { style: { '--n': sw.of } }, ...sw.segs.map((s, i) => h(`span.dy-seg${s.done ? '.is-done' : ''}`, { style: { '--i': i, ...inkVars(s.id) }, dataset: { id: s.id } }))),
      h('div.dy-sweep-l', sw.swept ? h('b', GAUNTLET_DONE) : GAUNTLET));
    const rows = t.dailies.map(d => ticketRow(t, d));
    // (CITY A — EVERY TAP ACTS: every dy- button acts on its press + lift (data-press, ui/tapwatch.js) — but SHARE TODAY keeps the browser's own
    //  click: navigator.share needs Safari's real gesture, never a click dispatched by code)
    const share = sw.done ? tubeButton('SHARE TODAY', { kind: 'secondary', block: true, cls: 'dy-share', attrs: { 'data-gesture': true }, onClick: () => shareToday(t) }) : null;
    if (share) warmShare(t);   // (PFIX-3 — S11: the card is built NOW — when the screen shows the button, and again when a result changes)
    els.next = h('div.dy-next', { 'aria-live': 'off' });
    // DFIX3 — TODAY CENTRED: one box (the meter → the tickets → SHARE → the countdown) sits mid-way between the tabs and the bottom safe area; taller
    // than the space (a third daily, the gated line) → it simply scrolls from the top (an auto margin, never a flex centre that clips)
    // (DAILY B — 4 TICKETS FIT: from 4 rows the SHARED ticket goes compact — the same parts, a tighter rhythm — on a short screen: css/daily.css)
    els.body.append(h('div.dy-today', ...[els.meter, h(`div.dy-rows${rows.length >= 4 ? '.is-many' : ''}${rows.length >= 6 ? '.is-six' : ''}`, { style: { '--rows': rows.length } }, ...rows), share, els.next].filter(Boolean)));
    tickNext();
    if (stampNext.size) { for (const id of stampNext) { const s = els.body.querySelector(`.dy-ticket[data-id="${id}"] .dy-stamp`); if (s) stampDown(s); } stampNext.clear(); }
    if (sweepNext && sw.swept) { sweepNext = false; playSweep(); }
  }

  /** DFIX3 — THE PREMIUM TICKET: paper (the CC0 grain tile), a tear-off STUB (the art + the serial, a row of punched holes), the name + the hook
   *  / the result, and on the right PLAY · RESUME · the ADMITTED stamp (drawn, tilted — never the green check circle); a lift shadow under it, at
   *  night a neon edge + a foil sheen that drifts (transform only; held while scrolling / reduced motion) */
  /** SIDEWAYS DAILY B — a CORNERS daily's last try: the number big, its unit in the label's quiet type ("LAST TRY · 63 CORNERS" ran under TRY AGAIN at 390) */
  const unitQuiet = (v, m) => { const x = m === 'corners' ? /^(\d+) (\S+)$/.exec(String(v)) : null; return x ? [x[1], h('span.dy-lt.dy-lu', ` ${x[2]}`)] : [v]; };
  function ticketRow(t, d) {
    // DAILY B — THE TICKET's STATES (today-logic.js#ticketState — PURE): BEFORE (the hook or DAILY BEST in the ticket's ink) · IN PROGRESS
    // (RESUME) · BETWEEN TRIES (a `tries` daily: the last try big, DAILY BEST, TRY AGAIN + its tries left) · ADMITTED (the result + the place —
    // "2ND OF 5 PLAYERS" — or the gold NEW DAILY BEST)
    const row = dailyRow(d.id) || {}, S = ticketState(t, { ...d, tries: d.tries || row.tries, allDay: !!(d.allDay || row.allDay), hook: d.hook || row.hook || row.tag || '', measure: d.measure || row.measure, holds: d.holds || row.holds }, { lineOf, done: triesDone(d.id, t.day) });
    const st = S.st;
    const art = h('span.dy-art', { [HTML]: TICKET_ART[d.ticket] || TICKET_ART[row.ticket] || TICKET_ART.star });
    const serial = h('span.dy-serial', { 'aria-hidden': 'true' }, serialOf(t.day));
    // (a DAILY BEST line wraps only BEFORE its value — "DAILY BEST ·" / "231 LANES" — never inside it, never before the dot)
    const bits = S.line && S.line.best ? S.line.text.split(' · ') : null;
    const ln = S.line ? h(`${S.result != null ? 'small.dy-rank' : 'span.dy-hook'}${S.line.best ? '.dy-best' : ''}${S.line.gold ? '.dy-gold' : ''}${S.line.why ? '.dy-why' : ''}`, ...(bits && bits.length === 2 ? [`${bits[0]} · `, h('span.dy-nw', bits[1])] : [S.line.text])) : null;
    let info, act;
    // (HIGH RISE FUN PASS B — THREE STARS: a daily with the day's goals (`today.goals` — [{ id, w }]) shows them under the name + the button as three small star lines;
    //  a FINISHED run's earned ones lit gold — the SERVER's stars (its result's extra `st`); the result line then carries no star marks of its own)
    const goals = goalsEl(t, d, st);
    if (S.result != null) {
      // a result where the hook was: DONE (DFIX5: COAST CLEAR's spot icons) · BETWEEN TRIES (the last try)
      // (DAILY FIX — "LAST TRY · 143 LANES": ONE line, the label quieter than the lanes — css/daily.css .dy-result.is-last)
      const lt = st === 'between' ? String(S.result).split(' · ') : null;
      info = h('div.dy-info', h('b.dy-name', d.name), st === 'done' ? resultEl(d.id, t.mine[d.id], goals ? null : t.extra && t.extra[d.id], 'dy-result')
        : lt && lt.length === 2 ? h('span.dy-result.is-last', h('span.dy-lt', `${lt[0]} · `), ...unitQuiet(lt[1], d.measure || row.measure)) : h('span.dy-result', S.result), ln);
    } else info = h('div.dy-info', h('b.dy-name', d.name), ln);
    if (st === 'done') act = h('span.dy-stamp', { [HTML]: stampSvg(), role: 'img', 'aria-label': 'admitted — done for today' });
    else if (S.act) {
      const b = tubeButton(S.act, { kind: st === 'progress' || st === 'between' ? 'secondary' : 'main', cls: S.act.length > 6 ? 'dy-play is-long' : 'dy-play', attrs: { 'data-press': true }, onClick: () => play(d.id) });
      act = S.under ? h('div.dy-act-col', b, h('small.dy-left', S.under)) : b;
    }
    // (FIXES R2 — TAP A TICKET: a FINISHED ticket (made or failed) opens its END SCREEN in a sheet — js/daily/end-sheet.js, the server's own
    //  read-back of YOUR run; an unfinished ticket isn't tappable)
    const endTap = st === 'done' ? { role: 'button', tabindex: '0', 'data-press': true, 'aria-label': `${d.name} — how your run ended`,
      onclick: () => { sfx('select'); lazyImport(import('../daily/end-sheet.js'), '../daily/end-sheet.js', import.meta.url).then(m => m.openEndSheet(d, { uid: state.uid || '' })).catch(() => {}); },
      onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } } } : {};
    // (THREE STARS: the goals take the ticket's full width under the name + the button — their own grid row, the stub spanning both)
    const ticket = h(`div.dy-ticket.is-${st}${goals ? '.has-goals' : ''}`, { dataset: { id: d.id }, style: inkVars(d.id), ...endTap },
      h('div.dy-stub', art, serial), info, act ? h('div.dy-act', act) : h('div.dy-act'), goals, h('i.dy-foil', { 'aria-hidden': 'true' }));
    return h('div.dy-tkw', ticket);
  }
  /** HIGH RISE FUN PASS B — THREE STARS on a ticket: the day's three goals (EASY · MEDIUM · HARD), each an empty star + its words — earned ones lit gold
   *  (a finished run's SERVER stars; a held run's wait — the server sends none). null = a daily without goals today */
  function goalsEl(t, d, st) {
    const G = t.goals && t.goals[d.id];
    if (!Array.isArray(G) || G.length !== 3) return null;
    // (THE FRESH-EYES REVIEW: a day THE HOLD keeps (YOUR SCORE IS BEING CHECKED) — its stars WAIT: the goals as before the run, never "not this time")
    const wait = !!(t.checked && t.checked[d.id]) || (t.gated && t.gated[d.id] === 'held');
    const done = st === 'done' && !wait, e = done && t.extra ? t.extra[d.id] : null, bits = e && Number.isSafeInteger(e.st) ? e.st : 0;
    const n = (bits & 1) + ((bits >> 1) & 1) + ((bits >> 2) & 1);
    return h('ul.dy-goals', { 'aria-label': done ? `Today's stars: ${n} of 3` : wait ? "Today's three goals — your stars come once your score is checked" : "Today's three goals" },
      ...G.map((g, i) => { const lit = !!(bits & (1 << i)); return h(`li.dy-goal${lit ? '.is-lit' : ''}`, { 'aria-label': `${['Easy', 'Medium', 'Hard'][i]}: ${g.w}${done ? (lit ? ' — earned' : ' — not this time') : ''}` },
        h('i.dy-gstar', { [HTML]: GOAL_STAR, 'aria-hidden': 'true' }), h('span.dy-gw', { 'aria-hidden': 'true' }, String(g.w || ''))); }));
  }
  /** the stamp comes DOWN (the daily just finished on this phone): scale-in + a settle + a tiny ink spread — transform + opacity only; reduced
   *  motion = it is simply there */
  function stampDown(el) {
    if (!el || reducedMotion()) return;
    el.classList.remove('is-down'); void el.offsetWidth; el.classList.add('is-down');
    try { sfx('select'); } catch { /* polish */ }
  }

  // DFIX5 — EVERYONE ON SCORES (the owner, Nov 14: "show everyone playing the dailies, friends or not"; his approved mockup): the scope row =
  // the TODAY'S SCORES / ALL TIME switch on the left + a drawn ☐ FRIENDS box on the right (its own line under the switch when it can't fit);
  // UNCHECKED on every visit. Unchecked = EVERYONE: each daily's panel lists the day's top counting finishers (/api/daily `every` — once a
  // visit; SHOW ALL n asks for up to 50) as slim cards — the rank left, the card, the result under it at its right end (COAST CLEAR's spots
  // as drawn searchlights); YOU = the lit frame; a FRIEND's card is marked by nothing (THE PLAYERS' PASS — the FRIENDS box finds them); you below the top 10 → one more row with
  // your place. Checked = YOUR TABLE (DFIX2's view — "YOUR FRIENDS · TODAY", no FRIEND word); ALL TIME the same two ways (the daily's ALL TIME
  // board top 10 + YOU, friends marked · YOUR TABLE's averages). The ten-days rule + the average unchanged. Works for 1–6 dailies.
  function scopeRow() {
    // (THIS WEEK — the owner, Nov 29: TODAY · THIS WEEK · ALL TIME; TODAY on every visit)
    const sw = h('div.dy-scope', { role: 'tablist', 'aria-label': 'Today, this week or all time' }, ...[['today', 'TODAY'], ['week', 'THIS WEEK'], ['all', 'ALL TIME']].map(([v, l]) =>
      h(`button.dy-scope-b${scope === v ? '.is-on' : ''}`, { type: 'button', 'data-press': true, role: 'tab', 'aria-selected': String(scope === v), onclick: () => { if (scope !== v) { sfx('select'); scope = v; if (week) week.reset(); paint(); } } }, l)));
    const box = h(`button.dy-fbox${friendsOnly ? '.is-on' : ''}`, { type: 'button', 'data-press': true, role: 'checkbox', 'aria-checked': String(friendsOnly), 'aria-label': 'Friends only', onclick: () => { sfx('select'); friendsOnly = !friendsOnly; paint(); } },
      h('i.dy-fbox-sq', { 'aria-hidden': 'true', [HTML]: TICK }), h('span', 'FRIENDS'));
    return h('div.dy-scope-row', sw, box);
  }
  function paintScores(t) {
    els.body.append(scopeRow());
    loadWeekTab();   // (its module — warmed with SCORES; its one call only once THIS WEEK is opened)
    if (scope === 'week') { paintWeek(t); return; }
    if (scope === 'all') { paintAllTime(t); return; }
    if (friendsOnly) { paintTable(t); return; }
    paintEveryone(t);
  }
  // THIS WEEK (js/daily/week-tab.js — lazy): the screen lends it its pieces; its answer is kept with the other scores, one call a visit
  let week = null, weekP = null;
  function loadWeekTab() {
    if (week || weekP) return;
    weekP = lazyImport(import('../daily/week-tab.js'), '../daily/week-tab.js', import.meta.url).then(M => {
      week = M.createWeek({ inkVars, opener, resultEl, upd, me, names, friendCard, myPublic: () => (pidMod && pidMod.myPublic && pidMod.myPublic()) || null, friendsOnly: () => friendsOnly,
        repaint: () => { rev++; repaint(); }, keep: w => keepScores({ day: dayNow(), week: w }), gone: () => gone, scroller: () => els.scroll });
      const C = scoresCache();
      if (C && C.day === dayNow() && C.week) week.seed(C.week);
      if (!gone && scope === 'week') { rev++; repaint(); }
    }).catch(e => { weekP = null; console.warn('[week]', e && e.message); });
  }
  function paintWeek(t) {
    if (!week) { els.body.append(h('p.dy-quiet', '…')); return; }
    week.load(JSON.stringify((t && t.mine) || {}));   // (asked again only when one of YOUR results changes — as EVERYONE's)
    const host = h('div.dy-week');
    els.body.append(host);
    week.paint(host, t);
  }
  /** a daily's panel head (its ticket art + name) */
  const secHead = d => h('h2.dy-sec-h', h('span.dy-sec-art', { [HTML]: TICKET_ART[d.ticket] || TICKET_ART.star }), d.name);

  // SCORES · FRIENDS — YOUR TABLE as SLIM CARDS (DFIX2 — Ben: "they look so good, we need to start using them"): each FINISHER's row = their
  // equipped slim card through the results lists' own code (ui/strip-board.js — never a second strip system), the rank LEFT of the card, the
  // SCORE on the line under it at its right end (never over the card), YOU = your card + a lit frame; the ones STILL TO PLAY get no card — one
  // line under the cards; a long table = the top 5 + you (your real place) + SHOW ALL n. The everyone line stays at the panel's foot.
  function paintTable(t) {
    let lonely = true;   // (DFIX3: no friend at any table → ONE hint at the foot, never inside a panel)
    for (const d of t.dailies) {
      const tb = tableFor(t, d.id, { names: names(), me: me(), better: d.better });
      const mineDone = t.mine && t.mine[d.id] != null;
      const { finishers, waiting } = cardRows(tb.rows);
      const cut = tableCut(finishers, { all: !!showAll[d.id] });
      const soloTable = finishers.length <= 1;   // (DFIX3 — a table of one: the card alone, no rank; the ranks come with a second finisher)
      const extraOf = r => (r.me ? t.extra && t.extra[d.id] : ((t.friends && t.friends[r.pid] && t.friends[r.pid][d.id]) || {}).e);
      // (J3 — THE TIME BOARDS at YOUR TABLE: `today`'s jt (the server's view of you + your friends' day bests) → the same tab row; a time tab
      //  lists the table's times — a table of one: no place, as the lanes list)
      const JT = t.jt && t.jt[d.id] && Array.isArray(t.jt[d.id].tabs) && t.jt[d.id].tabs.length ? t.jt[d.id] : null;
      const tt = JT ? timeTabsEl(d, JT.tabs) : null;
      const tq = tt && tt.cur ? JT.b[tt.cur] : null;
      if (tq) {
        const nm = names(), mine = me();
        const rows = [...(tq.list || []), ...(tq.mine ? [{ ...tq.mine, below: !tq.mine.gated }] : [])].map(r => ({ ...r, pid: r.k, me: r.k === mine.pid, name: r.k === mine.pid ? mine.name : nm[r.k] || 'FRIEND' }));
        const solo = rows.length <= 1;
        const tl = h(`ol.board-list.is-strips.dy-cards.dy-times${solo ? '.is-solo' : ''}`, { 'aria-label': `${d.name} — your friends, fastest to ${tt.cur}` }, ...rows.map((r, i) => timeRow(d, r, i, { pid: r.pid, row: { n: r.name } }, r.name, solo, false)));
        if (rows.length > 1) lonely = false;
        els.body.append(h('section.dy-sec', { style: inkVars(d.id), dataset: { id: d.id } }, secHead(d), h('h3.dy-sub', 'YOUR FRIENDS · TODAY'), tt.el, tl));
        dressCards(tl, rows, d);
        continue;
      }
      const list = h(`ol.board-list.is-strips.dy-cards${soloTable ? '.is-solo' : ''}`, { 'aria-label': `${d.name} — your friends` },
        ...cut.shown.map(r => h(`li.lb-row.lb-strip.dy-crow${r.me ? '.is-me' : ''}${r.place === 1 && !soloTable ? '.is-first' : ''}`, { dataset: { pid: r.pid } },
          h('span.lb-rank', r.place && !soloTable ? ordinal(r.place) : ''),
          h('div.lb-card.dy-card', opener({ pid: r.pid, row: { n: r.name } }, r.name), h('div.lb-sub',
            r.gated ? h('small.dy-cnote', 'NOT COUNTED') : null,
            h('span.lb-pts', r.score != null ? resultEl(d.id, r.score, extraOf(r), undefined, mineDone || r.me ? r.t : null) : h('span.lb-score.dy-cscore', 'PLAYED')))))));
      const more = cut.hidden.length ? h('button.dy-more', { type: 'button', 'data-press': true, onclick: () => { sfx('select'); showAll[d.id] = true; paint(); } }, h('span', `SHOW ALL ${cut.more}`), h('i', { 'aria-hidden': 'true' })) : null;
      const still = stillToPlay(waiting);
      if (tb.rows.length > 1) lonely = false;
      els.body.append(h('section.dy-sec', { style: inkVars(d.id), dataset: { id: d.id } },
        secHead(d),
        h('h3.dy-sub', 'YOUR FRIENDS · TODAY'),
        tt ? tt.el : null,
        cut.shown.length ? list : null,
        more,
        still ? h('p.dy-still', still) : null,
        !mineDone && finishers.length ? h('p.dy-quiet', 'Play it to see their scores.') : null,
        everyoneLine(t.stand && t.stand[d.id]) ? h('p.dy-every', everyoneLine(t.stand[d.id])) : null));
      if (cut.shown.length) dressCards(list, cut.shown, d);
    }
    if (lonely) els.body.append(h('p.dy-foot-hint', FOOT_HINT));
  }

  // SCORES · EVERYONE (DFIX5): the day's top counting finishers, per daily (`every` — re-asked when one of YOUR results changes: a finish shows
  // the scores; SHOW ALL asks for that daily's 50)
  function loadEvery() {
    if (evP) { evAgain = true; return; }
    evP = lazyImport(import('../daily/contract.js'), '../daily/contract.js', import.meta.url).then(C => C.dailyEvery([...evAll]))
      .then(r => { ev = (r && r.every) || {}; evCached = false; evFailed = false; rev++; if (!evAll.size) keepScores({ day: (r && r.day) || dayNow(), ev }); }).catch(() => { if (ev && evCached) { evCached = false; evFailed = true; rev++; } else if (!ev) { ev = { down: true }; rev++; } })
      .finally(() => { evP = null; if (evAgain) { evAgain = false; loadEvery(); } else if (!gone) repaint(); });
  }
  function paintEveryone(t) {
    const key = JSON.stringify([(t && t.mine) || {}, [...evAll]]);
    if (key !== evKey) { evKey = key; loadEvery(); }
    for (const d of t.dailies) {
      const E = ev && !ev.down ? ev[d.id] : null;
      const sec = h('section.dy-sec', { style: inkVars(d.id), dataset: { id: d.id } }, secHead(d), h('h3.dy-sub', 'EVERYONE · TODAY', upd(evCached, evFailed)));
      if (!ev) sec.append(h('p.dy-quiet', '…'));
      else if (!E) sec.append(h('p.dy-quiet', 'The scores are resting. Try again in a minute.'));
      else if (!E.rows.length && !E.me) sec.append(h('p.dy-none', 'NO ONE HAS FINISHED YET'));
      else {
        // (J3 — THE TIME BOARDS: a daily whose answer carries split times (JAYWALK — the server's, once you have played) → its tab row; a time tab
        //  lists the fastest to that 50 in place of the lanes list)
        const TB = E.times && Array.isArray(E.times.tabs) && E.times.tabs.length ? E.times : null;
        const tt = TB ? timeTabsEl(d, TB.tabs) : null;
        if (tt) sec.append(tt.el);
        const tb = tt && tt.cur ? TB.b[tt.cur] : null;
        if (tb) {
          const rows = [...(tb.rows || []), ...(tb.me ? [{ ...tb.me, below: true }] : [])];
          const list = h('ol.board-list.is-strips.dy-cards.dy-times', { 'aria-label': `${d.name} — fastest to ${tt.cur}, everyone today` }, ...rows.map((r, i) => timeRow(d, r, i, r.me && !r.id ? { pid: me().pid } : { id: r.id, dg: d.id, row: r }, r.me ? me().name : r.n)));
          sec.append(list);
          if (tb.more > (tb.rows || []).length && !evAll.has(d.id)) sec.append(h('button.dy-more', { type: 'button', 'data-press': true, onclick: () => { sfx('select'); evAll.add(d.id); paint(); } }, h('span', `SHOW ALL ${tb.more}`), h('i', { 'aria-hidden': 'true' })));
          dressEvery(list, rows, d);
          els.body.append(sec);
          continue;
        }
        const pl = t.place && t.place[d.id];
        // (THE PLAYERS' PASS: YOUR row past the kept top carries no time from `every` — yours rides on `today`'s tie key)
        const tie0 = t.tie && t.tie[d.id];
        const meRow = E.me ? { ...E.me, rank: E.me.gated ? null : E.me.rank || (pl && pl.p) || null, below: true, ...(E.me.t == null && tie0 && tie0.t != null ? { t: tie0.t } : {}) } : null;
        const rows = [...E.rows, ...(meRow ? [meRow] : [])];
        const list = h('ol.board-list.is-strips.dy-cards.dy-every-today', { 'aria-label': `${d.name} — everyone today` }, ...rows.map((r, i) => everyRow(d, r, E.played, i)));
        sec.append(list);
        if (E.more > E.rows.length && !evAll.has(d.id)) sec.append(h('button.dy-more', { type: 'button', 'data-press': true, onclick: () => { sfx('select'); evAll.add(d.id); paint(); } }, h('span', `SHOW ALL ${E.more}`), h('i', { 'aria-hidden': 'true' })));
        if (!E.played) sec.append(h('p.dy-quiet', 'Play it to see their scores.'));
        dressEvery(list, rows, d);
      }
      if (everyoneLine(t.stand && t.stand[d.id])) sec.append(h('p.dy-every', everyoneLine(t.stand[d.id])));
      els.body.append(sec);
    }
  }
  /** one EVERYONE row: the place (once you've played) · the card · the result under it (or PLAYED) — YOU framed, a gated YOU = NOT COUNTED */
  function everyRow(d, r, played, i) {
    const shown = played && r.v != null;
    return h(`li.lb-row.lb-strip.dy-crow${r.me ? '.is-me' : ''}${shown && r.rank === 1 ? '.is-first' : ''}${r.below ? '.is-below' : ''}`, { dataset: { pid: r.id || `me${i}` } },
      h('span.lb-rank', shown && r.rank ? (rankMedal(r.rank, { size: 32 }) || ordinal(r.rank)) : ''),   // (CITY B: THE DECO MEDALS for 1–3)
      h('div.lb-card.dy-card', opener(r.me && !r.id ? { pid: me().pid } : { id: r.id, dg: d.id, row: r }, r.me ? me().name : r.n), h('div.lb-sub',
        r.gated ? h('small.dy-cnote', 'NOT COUNTED') : null,
        h('span.lb-pts', shown ? resultEl(d.id, r.v, r.e, undefined, r.t) : h('span.lb-score.dy-cscore', 'PLAYED')))));
  }
  /** J3 — THE TIME BOARDS' tab row (THE NEON TABS, one sideways-scrolling row): MOST LANES (the default) · FASTEST TO 50 · TO 100 · … — a tab
   *  only for a 50 someone in the shown scope reached; its scroll kept over a repaint → { el, cur (0 = MOST LANES | the 50 shown) } */
  function timeTabsEl(d, lanes) {
    const cur = lanes.includes(timeTab[d.id]) ? timeTab[d.id] : 0;
    const T = neonTabs([{ v: 0, l: 'MOST LANES' }, ...lanes.map((l, i) => ({ v: l, l: tabLabel(l, i === 0) }))],
      { value: cur, scroll: true, cls: 'dy-ttabs', label: `${d.name} — most lanes or the fastest times`, onPick: v => { sfx('select'); timeTab[d.id] = v; paint(); } });
    T.el.addEventListener('scroll', () => { tabScroll[d.id] = T.el.scrollLeft; }, { passive: true });
    requestAnimationFrame(() => { if (T.el.isConnected && tabScroll[d.id]) T.el.scrollLeft = tabScroll[d.id]; });
    return { el: T.el, cur };
  }
  /** one TIME row: the place (equal times share it — THE DECO MEDALS for 1–3 on EVERYONE; YOUR FRIENDS ranks in words, as its lanes list) · the
   *  card · the time under it (m:ss.t) — YOU framed, a gated YOU = NOT COUNTED, no place */
  function timeRow(d, r, i, target, name, solo = false, medal = true) {
    return h(`li.lb-row.lb-strip.dy-crow.dy-trow${r.me ? '.is-me' : ''}${r.rank === 1 && !solo ? '.is-first' : ''}${r.below ? '.is-below' : ''}`, { dataset: { pid: r.pid || r.id || `me${i}` } },
      h('span.lb-rank', r.rank && !solo ? ((medal && rankMedal(r.rank, { size: 32 })) || ordinal(r.rank)) : ''),
      h('div.lb-card.dy-card', opener(target, name), h('div.lb-sub',
        r.gated ? h('small.dy-cnote', 'NOT COUNTED') : null,
        h('span.lb-pts', h('span.lb-score.dy-cscore.dy-time', timeClock(r.t))))));
  }
  /** FIXES R2 (the owner's add-on, Nov 15 7:36 pm): a SCORES row's slim card is TAPPABLE — that player's page through THE BOARD's own opener
   *  (profile/player-page.js#openPlayer — never a second player page; YOUR row = your card). Press + lift (data-press — THE TAP WATCH; a touch
   *  that only stops a scrolling list never acts: tapwatch.js#SCROLL_STOP_MS). target: { pid } (a friend / you) | { id } (a public face) */
  function opener(target, name) {
    const nm = String(name || '').toUpperCase();
    const go = () => { if (!target || (!target.pid && !target.id && !target.bid)) return; sfx('select'); lazyImport(import('../profile/player-page.js'), '../profile/player-page.js', import.meta.url).then(m => m.openPlayer(target)).catch(() => {}); };
    return { role: 'button', tabindex: '0', 'data-press': true, 'aria-label': nm ? `${nm} — their card` : 'Their card', onclick: go, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } } };
  }
  /** the strips into the EVERYONE rows (one surface per panel): a public face from the server (YOU: your own card) — a friend's card reads "LV n" like everyone's */
  async function dressEvery(list, rows, d) {
    const K = await stripKit();
    if (gone || !list.isConnected) return;
    const surface = K.liveList(list, { label: `every-today:${d.id}` });
    surfaces.push(surface);
    const slots = [...list.querySelectorAll('.dy-crow .dy-card')];
    rows.forEach((r, i) => {
      const slot = slots[i];
      if (!slot) return;
      const pub = r.me && !r.id ? (pidMod && pidMod.myPublic && pidMod.myPublic()) || { n: me().name } : r;
      const strip = stripFor(K, pub);
      slot.prepend(markMine(strip.el, !!r.me));   // (CITY H2 — THE YOU ROW)
      stripFx(K, surface, strip, i + 1);
    });
    list.dataset.strips = String(rows.length);
  }

  // BOARD 2.0 B → DFIX5 — SCORES → ALL TIME: EVERYONE (unchecked) = the daily's ALL TIME board — its top 10 + YOU (your place, or how far from
  // being ranked) (THE BOARD TIDY: no SEE THE FULL BOARD › — THE BOARD has no DAILIES tab), friends marked · FRIENDS (checked) = YOUR TABLE's average a day as slim cards (ranked from MIN_DAYS
  // days played — the boards' rule; YOU below it: "3 MORE DAYS TO BE RANKED · YOUR AVERAGE 83.3"). /api down → a quiet line, never a dead panel.
  function paintAllTime(t) {
    if ((!pts || ptsCached) && !ptsP) {
      ptsP = lazyImport(import('../daily/contract.js'), '../daily/contract.js', import.meta.url).then(C => C.dailyPoints(((friends && friends.friends) || []).map(c => c.pid)))
        .then(r => { pts = r || { down: true }; ptsCached = false; ptsFailed = false; rev++; if (r && !r.down) keepScores({ day: dayNow(), pts: r }); }).catch(() => { if (pts && ptsCached) { ptsCached = false; ptsFailed = true; rev++; } else if (!pts) { pts = { down: true }; rev++; } }).finally(() => { if (!gone) repaint(); });
    }
    if (!pts) { els.body.append(h('p.dy-quiet', 'Counting up the averages…')); return; }
    for (const d of t.dailies) {
      const board = `daily-${d.id}`;
      const myRows = pts.down ? [] : allTimeRows(pts, { board, me: { pid: pidNow() || 'me', name: me().name }, names: names(), need: MIN_DAYS });
      if (!friendsOnly) {
        const evl = h('ol.board-list.is-strips.dy-cards.dy-every-list', { 'aria-label': `${d.name} — everyone, all time` });
        els.body.append(h('section.dy-sec', { style: inkVars(d.id), dataset: { id: d.id } }, secHead(d), h('h3.dy-sub', 'EVERYONE · ALL TIME', upd(everyCached.has(board) || ptsCached, everyFailed.has(board) || ptsFailed)), evl));   // (THE BOARD TIDY, Dec 2: no SEE THE FULL BOARD › — it opened THE BOARD's DAILIES tab, gone; the dailies' scores live here)
        paintEvery(evl, board, d, myRows.find(r => r.me) || null);
        continue;
      }
      const cut = tableCut(myRows, { all: !!showAll[`all:${d.id}`] });
      const list = myRows.length ? h('ol.board-list.is-strips.dy-cards', { 'aria-label': `${d.name} — your friends, all time` },
        ...cut.shown.map(r => { const ln = allTimeLine(r, MIN_DAYS); return h(`li.lb-row.lb-strip.dy-crow${r.me ? '.is-me' : ''}${r.place === 1 ? '.is-first' : ''}`, { dataset: { pid: r.pid } },
          h('span.lb-rank', r.place ? ordinal(r.place) : ''),
          h('div.lb-card.dy-card', opener({ pid: r.pid, row: { n: r.name } }, r.name), h('div.lb-sub', ln.note ? h('small.dy-cnote.dy-anote', ...ln.note.split(' · ').map(x => h('span', x))) : null,
            ln.score ? h('span.lb-pts', h('span.lb-score.dy-cscore', ln.score, h('small.dy-unit', ln.unit))) : null))); })) : null;
      const more = cut.hidden.length ? h('button.dy-more', { type: 'button', 'data-press': true, onclick: () => { sfx('select'); showAll[`all:${d.id}`] = true; paint(); } }, h('span', `SHOW ALL ${cut.more}`), h('i', { 'aria-hidden': 'true' })) : null;
      els.body.append(h('section.dy-sec', { style: inkVars(d.id), dataset: { id: d.id } },
        secHead(d),
        h('h3.dy-sub', 'YOUR FRIENDS · AVERAGE A DAY'),
        list || h('p.dy-quiet', pts.down ? 'The averages are resting. Try again in a minute.' : `Play ${d.name} to start your average — a player is ranked from ${MIN_DAYS} days.`),
        more));   // (DAILY RUNS TO BOARDS, Dec 7: THE BOARD TIDY dropped SEE THE FULL BOARD but left its name here — a ReferenceError on FRIENDS · ALL TIME)
      if (list) dressCards(list, cut.shown, d);
    }
  }
  /** EVERYONE on a daily's ALL TIME board (the public rows — the slim card's own ids), loaded once a visit: the top 10 (friends marked by their
   *  board ids — `points` hands them over, never a pid), YOU framed — below the 10 your own row with your place, unranked your days to go */
  function paintEvery(ev, board, d, mine) {
    const got = every[board];
    if (!got || (everyCached.has(board) && !everyAsked.has(board))) {
      everyAsked.add(board);
      if (!got) every[board] = 'loading';
      lazyImport(import('../profile/api.js'), '../profile/api.js', import.meta.url).then(A => A.board(board, 'all', { n: 100 })).then(r => { every[board] = (r && r.rows) || []; everyCached.delete(board); everyFailed.delete(board); rev++; const kept = (scoresCache() || {}).boards || {}; keepScores({ day: dayNow(), boards: { ...kept, [board]: every[board].slice(0, 20) } }); }).catch(() => { if (!Array.isArray(every[board])) every[board] = []; else if (everyCached.has(board)) everyFailed.add(board); everyCached.delete(board); rev++; }).finally(() => { if (!gone) repaint(); });
    }
    if (!Array.isArray(got)) { ev.replaceWith(h('p.dy-quiet', '…')); return; }
    const ids = (pts && pts.ids) || {}, fids = new Set(ids.f || []);
    const rows = got.slice(0, TOP_SHOW).map(r => ({ ...r, me: r.id && r.id === ids.me, f: fids.has(r.id) }));
    const meAt = ids.me ? got.findIndex(r => r.id === ids.me) : -1;
    const you = meAt >= TOP_SHOW ? { ...got[meAt], me: true, below: true } : meAt < 0 && mine ? { me: true, below: true, mine } : null;
    if (!rows.length && !you) { ev.replaceWith(h('p.dy-quiet', `Nobody is ranked yet — it takes ${MIN_DAYS} days of ${d.name}.`)); return; }
    const all = [...rows, ...(you ? [you] : [])];
    ev.append(...all.map((r, i) => {
      const ln = r.mine ? allTimeLine(r.mine, MIN_DAYS) : null;
      return h(`li.lb-row.lb-strip.dy-crow${r.me ? '.is-me' : ''}${r.rank === 1 ? '.is-first' : ''}${r.below ? '.is-below' : ''}`, { dataset: { pid: r.id || `me${i}` } }, h('span.lb-rank', r.rank ? (rankMedal(r.rank, { size: 32 }) || ordinal(r.rank)) : ''),
        h('div.lb-card.dy-card', opener(r.mine || (r.me && !r.id) ? { pid: me().pid } : { b: `daily-${d.id}`, bid: r.id, row: r }, r.mine || r.me ? me().name : r.n), h('div.lb-sub', ln && ln.note ? h('small.dy-cnote.dy-anote', ...ln.note.split(' · ').map(x => h('span', x))) : null,
          ln ? (ln.score ? h('span.lb-pts', h('span.lb-score.dy-cscore', ln.score, h('small.dy-unit', ln.unit))) : null)
            : h('span.lb-pts', h('span.lb-score.dy-cscore', (r.v / 100).toFixed(1), h('small.dy-unit', 'AVG'))))));
    }));
    stripKit().then(K => {
      if (gone || !ev.isConnected) return;
      const surface = K.liveList(ev, { label: `every:${d.id}` }); surfaces.push(surface);
      const slots = [...ev.querySelectorAll('.dy-crow .dy-card')];
      all.forEach((r, i) => { const slot = slots[i]; if (!slot) return; const pub = r.mine ? (pidMod && pidMod.myPublic && pidMod.myPublic()) || { n: me().name } : r; const st = stripFor(K, pub); slot.prepend(markMine(st.el, !!(r.me || r.mine))); stripFx(K, surface, st, i + 1); });
      ev.dataset.strips = String(all.length);
    }).catch(() => {});
  }
  /** the strips into their rows (async: the kit loads once a page) — a friend from their card in the friends list, you from `me` */
  async function dressCards(list, rows, d) {
    const K = await stripKit();
    if (gone || !list.isConnected) return;
    const surface = K.liveList(list, { label: `scores:${d.id}` });
    surfaces.push(surface);
    rows.forEach((r, i) => {
      const slot = list.querySelector(`.dy-crow[data-pid="${r.pid}"] .dy-card`);
      if (!slot) return;
      const pub = r.me ? (pidMod && pidMod.myPublic && pidMod.myPublic()) || { n: r.name } : friendCard(r.pid) || { n: r.name };
      const strip = stripFor(K, pub, { name: r.name });
      slot.prepend(markMine(strip.el, !!r.me));
      stripFx(K, surface, strip, i + 1);
    });
    list.dataset.strips = String(rows.length);
  }
  const friendCard = pid => ((friends && friends.friends) || []).find(c => c.pid === pid) || null;

  const names = () => Object.fromEntries(((friends && friends.friends) || []).map(c => [c.pid, String(c.n || 'FRIEND').toUpperCase()]));
  const me = () => ({ pid: pidNow(), name: String((loadProfile() || {}).name || 'YOU').toUpperCase() });

  function tickNext() {
    clearInterval(clockT);
    let turned = false;
    const draw = () => {
      if (!els.next || !els.next.isConnected) return;
      const t = serverNow(), ms = msToTurn(t);
      els.next.textContent = `NEW DAILIES IN ${fmtCountdown(ms)}`;
      // DFIX2 (finding 4): the countdown reaching zero turns the screen over itself — a fresh `today` (the tickets back to PLAY), no reload
      if (ms <= 1000 && !turned) { turned = true; turnNow(); }
    };
    draw(); clockT = setInterval(draw, 1000);
  }
  function playSweep() {
    if (!els.meter) return;
    sweptAt = Date.now();
    els.meter.classList.remove('is-sweeping'); void els.meter.offsetWidth; els.meter.classList.add('is-sweeping');
    try { sfx('win'); } catch { /* polish */ }
  }

  // (THE ERRORS GROUP, Nov 12 night — /admin's LOST TAP on TODAY'S SCORES' tab `dy-scope-b`: an ANSWER that lands (today, the friends, a board)
  //  repainted the whole body — the tab rebuilt under the finger, its click on a detached button. Every repaint an answer asks for waits for the
  //  tap to land (ui/tapwatch.js#afterTap — the shared layer's rule); a tap's own repaint stays at once)
  const repaint = () => afterTap(() => { if (!gone) paint(); });
  const off = onToday(t => { today = t; if (t && !t.down && Array.isArray(t.dailies) && t.dailies.length && t.day) keepScores({ day: t.day, today: t }); repaint(); });
  lazyImport(import('../profile/friends.js'), '../profile/friends.js', import.meta.url).then(F => F.loadFriends()).then(f => { friends = f; if (!gone) repaint(); }).catch(() => {});
  paint();
  // (CITY D: the kept scores were another player's — a key restored on this phone: back to waiting for the fresh ones)
  pidReady.then(() => { if (fresh0 && fresh0.pid && pidNow() && fresh0.pid !== pidNow()) { if (evCached) { ev = null; evCached = false; } if (ptsCached) { pts = null; ptsCached = false; } for (const b of everyCached) delete every[b]; everyCached.clear(); if (week) week.seed(null); evFailed = ptsFailed = false; everyFailed.clear(); rev++; } if (!gone) repaint(); });
  loadToday({ fresh: true });
  return {
    setTab(t) { if (t !== tab) { tab = t; paint(); } },
    close() { gone = true; off(); clearInterval(clockT); dropSurfaces(); O.close(); },
    surfaces: () => surfaces.length + (week ? week.test.surfaces() : 0),
    week: () => week,
  };
}
let pidMod = null;
const pidNow = () => (pidMod ? pidMod.myPid() : null);
// CITY D — the kept SCORES (one entry, this player's — a restored account on the same phone never sees another's): { pid, day, ev, pts, boards }
const SKEY = 'ns:dy:scores';
function scoresCache() { try { const v = JSON.parse(localStorage.getItem(SKEY) || 'null'); return v && (!pidNow() || v.pid === pidNow()) ? v : null; } catch { return null; } }
function keepScores(patch) {
  try { const cur = scoresCache(), base = cur && cur.day === patch.day ? cur : {}; localStorage.setItem(SKEY, JSON.stringify({ ...base, ...patch, pid: pidNow(), at: Date.now() })); } catch { /* private mode: no keeping */ }
}
const pidReady = lazyImport(import('../profile/me.js'), '../profile/me.js', import.meta.url).then(m => { pidMod = m; }).catch(() => {});
/** DFIX3 — the one hint at the foot of SCORES while no friend sits at any table (the house small-caps style) */
export const FOOT_HINT = 'ADD FRIENDS BY THEIR NAME TAG — THEIR SCORES LAND HERE';
/** a daily's ink on the ticket (its theme accent — THE DROP B: ONE per-id table, js/daily/ticket-art.js#TICKET_INK) — THE PASSWORD pink, COAST
 *  CLEAR cyan, THE DROP PRISM's white light, else the house pink; the day inks + the stamp's own ink ride as CSS vars (css/daily.css) */
const inkRow = id => TICKET_INK[(dailyRow(id) || {}).ticket || id] || TICKET_INK[id] || null;
const themeInk = id => (inkRow(id) || {}).night || '#ff6fc8';
// (THE TICKET NAME IN ITS OWN COLOUR, Dec 12: --tkn = the name's day ink — ticket-art.js#nameInkOf, darkened only as far as the cream needs)
const inkKey = id => { const r = dailyRow(id) || {}; return TICKET_INK[r.ticket] ? r.ticket : TICKET_INK[id] ? id : r.ticket || id; };
const inkVars = id => { const k = inkRow(id) || {}; return { '--tk0': themeInk(id), '--tkn': nameInkOf(inkKey(id), 'day', 'ticket'), ...(k.day ? { '--tkd': k.day } : {}), ...(k.stamp ? { '--tks': k.stamp } : {}), ...(k.stampDay ? { '--tksd': k.stampDay } : {}) }; };

/** PLAY / RESUME: a profile first (the dailies are official — /api counts them), then the run */
async function play(id) {
  sfx('select');
  if (!pidNow()) {
    const p = loadProfile();
    if (!p || !p.name) { setState({ daily: null, view: 'setup', setupMode: 'edit' }); return; }
    try { const m = await lazyImport(import('../profile/me.js'), '../profile/me.js', import.meta.url); pidMod = m; await m.syncMe(); } catch { /* the run says so */ }
  }
  setState({ daily: { v: 'run', id } });
}

// ------------------------------------------------------------------------------------------------ SHARE TODAY
// PFIX-3 (FABLE REVIEW 2 — S11) — THE CARD IS BUILT BEFORE THE TAP: the tap used to start a lazy import, an /api call, more imports and the
// drawing before it reached the share sheet — Safari may refuse a share that comes that long after the tap, and nothing was shown. Now the
// card (its PNG file) is made when TODAY shows the button — ONE build per day + look + streak + scores (again when a result changes) — and the
// tap sends the ready file; a second tap while one is out does nothing (busy); a card that can't be shared is SHOWN (js/daily/share.js).
let shareKey = '', shareH = null, sharing = false;
const shareStreak = () => { const pub = pidMod && pidMod.myPublic ? pidMod.myPublic() : null; return pub && Number(pub.s) > 0 ? Number(pub.s) : 0; };   // (DFIX3 — the streak flame on the share image)
const shareKeyOf = t => `${t.day}|${document.body.dataset.look === 'day' ? 'day' : 'night'}|${shareStreak()}|${JSON.stringify(t.mine || {})}`;
async function shareHandle(t) {
  const key = shareKeyOf(t);
  if (key === shareKey && shareH) return shareH;
  const m = await lazyImport(import('../daily/share-today.js'), '../daily/share-today.js', import.meta.url);
  if (key !== shareKey || !shareH) { shareKey = key; shareH = m.prepToday(t, lineOf, { streak: shareStreak(), pid: pidNow() }); }
  return shareH;
}
function warmShare(t) { shareHandle(t).then(H => H.warm()).catch(e => console.warn('[daily share] warm', e)); }
async function shareToday(t) {
  if (sharing) return;
  sharing = true;
  try {
    const how = await (await shareHandle(t)).send();
    if (how === 'failed') toast('Couldn’t draw the card', 'warn');
    return how;
  } catch (e) { console.warn('[daily share]', e); } finally { sharing = false; }
}

// ------------------------------------------------------------------------------------------------ A RUN (+ its one-time hint)
/** DAILY B — the dailies whose RUN is its own module (not the room cartridge): JAYWALK's tries (js/games/jaywalk/daily-run.js) · HIGH RISE's held run */
const DAILY_RUNS = { jaywalk: () => lazyImport(import('../games/jaywalk/daily-run.js'), '../games/jaywalk/daily-run.js', import.meta.url),
  highrise: () => lazyImport(import('../games/highrise/daily-run.js'), '../games/highrise/daily-run.js', import.meta.url),   // (HIGH RISE DAILY A — ONE SHOT, THE HELD RUN)
  freefall: () => lazyImport(import('../games/freefall/daily-run.js'), '../games/freefall/daily-run.js', import.meta.url),   // (FREEFALL DAILY A — three tries, each a HELD RUN)
  glow: () => lazyImport(import('../games/glow/daily-run.js'), '../games/glow/daily-run.js', import.meta.url),   // (GLOW WORDS DAILY B — ONE RUN, 80 s, the server judges every word)
  sideways: () => lazyImport(import('../games/sideways/daily-run.js'), '../games/sideways/daily-run.js', import.meta.url) };   // (THE SIDEWAYS DAILY A — three tries, each a HELD TRY on one proof node)
function openRun(id) {
  globalThis.__nsHandoff = { at: performance.now(), why: `daily ${id}` };   // (THE SCHOOL-BOOK FIX — THE HAND-OFF: the run's modules load over the city — core/handoff.js)
  try { const f = globalThis.__nsKeyPopAside; if (typeof f === 'function') f(); } catch { /* fine */ }   // (THE LID PASS: SAVE YOUR KEY never over a run's play — it waits)
  const O = overlay('dy-run', () => goScreen());
  const row = dailyRow(id) || {};
  let view = null, mod = null, inner = null, gone = false, done = false, day = null;
  const stage = h('div.screen.screen-in.dy-stage');   // (a .screen: the game's view retokens .screen.<id>-screen)
  const back = backBtn('Back to the dailies', () => goScreen());
  O.el.append(stage, back);
  document.body.dataset.theme = row.theme || id;
  (async () => {
    // (DAILY B — a daily with its OWN run module (DAILY_RUNS — JAYWALK's tries) loads it, never the room cartridge: nothing of the daily
    //  lands in that game's preload graph / its budget)
    if (DAILY_RUNS[id]) mod = await DAILY_RUNS[id]();
    else { const reg = await lazyImport(import('../games/registry.js'), '../games/registry.js', import.meta.url); mod = await reg.loadGame(id); }
    if (gone) return;
    const t = todayNow() || (await loadToday());
    if (gone) return;
    // DFIX3 — THE ONE-TIME HINT (the owner, Nov 8 — the practice harbor CUT): a daily with a `lesson` row + a HINT line shows it ONCE, under the board
    // of a player's FIRST run (never on a resume, a held run or a seen one — the server's flag, every device)
    const hint = row.lesson && typeof mod.HINT === 'string' && !(t && t.lessons && t.lessons[id]) && !(heldRun() && heldRun().id === id)
      && !(t && t.started && t.started[id]) ? mod.HINT : null;
    mount(hint);
  })().catch(e => { console.warn('[daily run]', e); if (!gone) stage.append(h('p.dy-quiet.dy-fail', 'The daily couldn’t open. Check your signal and try again.')); });

  /** the hint has gone (the first number landed) → seen once per player (the server keeps it on the profile) */
  function hintSeen() {
    markLesson(id);
    lazyImport(import('../profile/api.js'), '../profile/api.js', import.meta.url).then(a => a.api('daily', { action: 'lesson', game: id })).catch(() => {});
  }
  function mount(hint = null) {
    clear(stage);
    if (heldRun() && heldRun().id === id) dropHeld();     // (THE ROOM WINS: back in the run — the chip's job is done)
    syncMidFlag(true);                                    // (DFIX2: a run open in a room → the host's MID-DAILY line)
    inner = mod.createApiJudge ? mod.createApiJudge() : null;
    const judge = inner && wrapJudge(inner);
    const uid = state.uid || 'me', now = serverNow(), dk = streakDay(now);
    const game = mod.daily.create({ date: dk, uid, now, daySet: { v: 1, day: dk } });
    const players = { [uid]: { name: (loadProfile() || {}).name || 'YOU', color: (loadProfile() || {}).color || 'cyan', avatar: (loadProfile() || {}).avatar || 'bolt' } };
    view = mod.createView();
    view.mount(stage, { uid, game, players, meta: { status: 'playing' }, ...(judge ? { judge } : {}), ...(hint ? { hint, onHint: hintSeen } : {}),
      onFinish: r => heard(r),                                                                        // (FREEFALL DAILY B — a try's finish outside its judge)
      onBack: stamp => { if (stamp) stampNext.add(id); goScreen(); } });   // (DAILY B — JAYWALK's end card: BACK TO THE DAILIES · DONE (the stamp comes down))
  }
  /** the cartridge's API judge, heard: the start (IN PROGRESS), the finish (the score in at once, THE SWEEP moment, counts-from-tomorrow) */
  function wrapJudge(j) {
    const w = Object.create(j);
    w.start = async () => { const r = await j.start(); day = r.day || day; if (r.done != null) done = true; else markStarted(id); return r; };
    w.finish = async () => {
      const r = await j.finish();
      heard(r);
      return r;
    };
    return w;
  }
  function heard(r) {
    done = true;
    markFinished(id, r.score, r);
    stampNext.add(id);   // (DFIX3 — the ticket's stamp comes down on the next TODAY paint)
    if (r.outcome && r.outcome.swept) sweepNext = true;
    if (r.counted === false) later(() => gatedLine(r.held ? 'YOUR SCORE IS BEING CHECKED' : COUNTS_FROM_TOMORROW), 1600);
  }
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(() => { if (!gone) fn(); }, ms));
  /** a same-day profile (or a day HELD for review): ONE quiet line on its own result (the game's end screen's record line) */
  function gatedLine(text) {
    const rec = stage.querySelector('[class$="-end-rec"]');
    if (id === 'freefall') return;   // (its own end card says it — a TRY AGAIN inside the delay left a line over the next fall; a HELD day says CHECKED)
    if (rec) { rec.textContent = text; rec.classList.add('dy-gated-rec'); }
    else stage.append(h('p.dy-gated.dy-gated-run', text));
  }
  return {
    id,
    day: () => day,
    // (DAILY B — a `tries` daily: "done" = no try in play on this phone; its banner names the tries left)
    tries: !!row.tries,
    holds: !!row.holds,   // (FREEFALL DAILY A: its tries hold — THE ROOM WINS holds the try, never ends it)
    left: () => (view && view.left ? view.left() : 0),
    isDone: () => (view && view.playing ? !view.playing() : done),
    /** THE ROOM WINS: COAST CLEAR's clock stops on the server (the room really started a game — checked there); THE PASSWORD has no clock */
    // (FR7 FIXES A — DY5: sent ONCE, a failed pause was silent — the banner said SAVED while COAST CLEAR's clock ran through the match. Now
    // retried with a back-off for as long as THAT room is still playing — js/daily/retry.js#retryWhile; the run's close doesn't stop it)
    pause(code) {
      if (!inner || typeof inner.pause !== 'function') return;
      // (DAILY B: the try ends / holds on this phone at once — the server's end comes with the call. THE BOOT HANG PASS — Group 0: the call
      //  waits for what the run just sent to be answered (≤ ROOM_LAND_MS) — a call that beat the last chunk closed the node under it: refused)
      const ended = view && view.roomWon ? view.roomWon() : null;
      const j = inner;
      // (the first try always goes — THE GAME START's closeAll comes at the go stamp, BEFORE the room says 'playing'; the retries while that
      // room is starting or playing)
      let first = true;
      return Promise.race([Promise.resolve(ended).catch(() => {}), new Promise(r => setTimeout(r, ROOM_LAND_MS))])
        .then(() => retryWhile(() => j.pause(code), { alive: () => { if (first) { first = false; return true; } return state.code === code && !!state.meta && (state.meta.status === 'playing' || !!state.meta.go); } })).catch(() => null);
    },
    close() {
      gone = true; timers.forEach(clearTimeout);
      try { if (view) view.unmount(); } catch (e) { console.warn('[daily run] unmount', e); }
      if (document.body.dataset.theme === (row.theme || id)) document.body.dataset.theme = '';
      O.close();
      queueMicrotask(() => syncMidFlag(wantFlag()));       // (closed unheld → the flag goes; held → it stays)
    },
  };
}
// (test hook: the screens' state)
if (typeof window !== 'undefined') window.__daily2 = { shareReady: () => (shareH ? shareH.ready() : Promise.resolve(false)), syncDaily, state: () => ({ screen: !!scr, run: run ? run.id : null, key: lastKey }), sweptAt: () => sweptAt, heldRun, setSweepNext: v => { sweepNext = !!v; },
  setStampNext: id => { stampNext.add(id); },   // (DFIX3 — the previews + the tests: the stamp-down on the next paint)
  // DFIX2 — the tests: the effect surfaces open on SCORES (0 once the screen closes), the 4 am turn (stale = make the kept answer yesterday's)
  week: () => (scr && scr.week() ? { open: scr.week().test.open() } : null),
  surfaces: () => (scr ? scr.surfaces() : 0), stale: staleToday, turn: turnNow };
