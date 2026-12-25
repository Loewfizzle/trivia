// FIXES R2 — TAP A TICKET (the owner, Nov 15): a FINISHED daily's ticket on THE DAILIES → TODAY (made or failed) opens its END SCREEN in a
// sheet — read-only, TODAY only (no history), the game's OWN end-screen renderer (no second copy), stills (no live effects):
//   THE PASSWORD  — the word + every guess with its marks   (games/password/end-card.js — the live end screen's own builder)
//   COAST CLEAR   — the final board as it ended             (games/coastclear/end-card.js — + this phone's buoys for the day)
//   THE DROP      — the final board + its time / lines       (games/drop/share.js#renderShare — its share card's own picture, as a still <img>)
//   JAYWALK       — the day's three tries as bars            (games/jaywalk/daily-share.js#renderShare — the same way; THE RELEASE's pass, Nov 29)
//   FREEFALL      — the day's tries as depth bars            (games/freefall/daily-share.js#renderShare — the same way; FREEFALL DAILY B)
//   HIGH RISE     — the day's tower, its floors, how it ended (games/highrise/daily-share.js#renderEnd — the same way; Nov 29's add-on)
//   GLOW WORDS    — the day's card (its word-length bars) + YOUR words as the server judged them (games/glow/daily-share.js — DAILY B)
//   SIDEWAYS      — the day's card (the best try's corners + its stat line, THE CHEVRONS) (games/sideways/daily-share.js — DAILY B)
//   BREACH        — THE LOCKED TERMINAL, FULL SCREEN (the owner, Dec 18 9:20 pm): the game itself on the server's read-back (a loss: LOCKED OUT ·
//                   LAYER · POINTS · the countdown; a win: the file kept on the glass) + SHARE · BACK TO THE DAILIES over the dark band under
//                   the keys; the keys dead (games/breach/daily-run.js#lockedTerminal — P4b). Still THIS sheet: ‹ / × / Esc close it.
//   BORDERLINE    — ITS END SCREEN, FULL SCREEN: the globe, the score, the rows to tap, SHARE · BACK TO THE DAILIES, from the server's read-back
//                   (games/borderline/daily-run.js#finishedEnd — the live end's own code). ‹ / × / Esc close it: its picture is let go.
// THE SERVER hands it out (api/daily.js `ended` — the dailies' existing function): ONLY your own run, ONLY once it's finished (409 before —
// the ticket isn't tappable then anyway). THE SHEET (ui/sheet.js — ONE SHEET STACK). Loaded on demand from screens/daily.js.
import { h } from '../ui/dom.js';
import { openSheet } from '../ui/sheet.js';
import { lazyImport } from '../ui/lazy-import.js';
import { dailyEnded } from './contract.js';
import { todayNow } from './today.js';
import { nameInkOf } from './ticket-art.js';
import { dailyRow } from '../core/daily.js';

let open = null;
const look = () => (document.body.dataset.look === 'day' ? 'day' : 'night');

/** d: the daily's row { id, name } → the sheet (one at a time) */
export async function openEndSheet(d, { uid = '', answer = null } = {}) {   // (answer: the tests' / the shots' server answer, already fetched)
  if (open) return open;
  const body = h('div.dy-end-body', { dataset: { game: d.id } }, h('p.dy-quiet.dy-end-wait', '…'));
  let closer = null;
  const s = openSheet({ kicker: 'TODAY · YOUR RUN', title: d.name, cls: d.id === 'breach' ? 'dy-end-sheet br-end-sheet' : d.id === 'borderline' ? 'dy-end-sheet bl-end-sheet' : 'dy-end-sheet', label: `${d.name} — how your run ended`, body: [body], onClose: () => { open = null; if (closer) closer(); } });
  // (THE TICKET NAME IN ITS OWN COLOUR — the owner, Dec 12: the sheet's title = the daily's name in its ticket's ink; THE SHEET is dark in
  //  both looks, so the bright night ink — css/daily.css .dy-end-sheet)
  s.el.style.setProperty('--tk', nameInkOf((dailyRow(d.id) || {}).ticket || d.ticket || d.id, 'night'));
  open = s;
  let r = null, why = '';
  try { r = answer || await dailyEnded(d.id); } catch (e) { why = (e && e.code) || 'error'; }
  if (open !== s) return s;
  try {
    if (!r || !r.run) throw new Error(why || 'empty');
    if (d.id === 'breach' || d.id === 'borderline') { closer = await (d.id === 'breach' ? terminal : globe)(body, r, () => s.close()); if (open !== s) { closer(); return s; } body.dataset.state = 'end'; return s; }
    const el = await paint(d.id, r, uid);
    body.replaceChildren(el);
    const t = el.querySelector('.pw-end-t, .cc-end-t');
    if (t) { const { fitTitle } = await lazyImport(import('./end.js'), './end.js', import.meta.url); fitTitle(t); }   // (the live end screen's own fit: a long headline never overruns the sheet)
    body.dataset.state = 'end';
  } catch {
    body.replaceChildren(h('p.dy-quiet', why === 'not_finished' ? 'Finish today’s run to see how it ended.' : 'Couldn’t load your run — try again in a minute.'));
    body.dataset.state = 'error';
  }
  return s;
}

async function paint(id, r, uid) {
  if (id === 'password') {
    const [{ pwEndResult }, { loadSheet }] = await Promise.all([lazyImport(import('../games/password/end-card.js'), '../games/password/end-card.js', import.meta.url), lazyImport(import('../games/lazy-view.js'), '../games/lazy-view.js', import.meta.url)]);
    await loadSheet('password');
    const { el, crack } = pwEndResult(r.run);
    return h(`div.pw-tok.pw-endscr.dy-endscr${crack ? '.is-crack' : '.is-fail'}`, el);
  }
  if (id === 'coastclear') {
    const [{ ccEndResult }, { loadSheet }] = await Promise.all([lazyImport(import('../games/coastclear/end-card.js'), '../games/coastclear/end-card.js', import.meta.url), lazyImport(import('../games/lazy-view.js'), '../games/lazy-view.js', import.meta.url)]);
    await loadSheet('coastclear');
    // (this phone's buoys for the day — the run's own key; a clear buoys every shut cell itself: endMap shows every light once it's over)
    let buoys = [];
    try { const v = localStorage.getItem(`cc:buoys:${r.day || 'today'}:${uid}`); buoys = v ? v.split(',').map(Number).filter(Number.isInteger) : []; } catch { buoys = []; }
    const { el } = ccEndResult(r.run, buoys);
    return h('div.cc-tok.cc-end.is-still.dy-endscr', { dataset: { out: r.run.out || '' } }, el);
  }
  if (id === 'drop') {
    const { renderShare } = await lazyImport(import('../games/drop/share.js'), '../games/drop/share.js', import.meta.url);
    return picture(await renderShare({ inputs: r.run, look: look() }), 'your final board, your time and your lines');
  }
  if (id === 'jaywalk') {
    // (it had NO branch here: the sheet fell through to "Your run is resting" — THE DAILIES FIX, Nov 29. The server's own share inputs; an older server: its tries)
    const { renderShare } = await lazyImport(import('../games/jaywalk/daily-share.js'), '../games/jaywalk/daily-share.js', import.meta.url);
    const t = [null, null, null];
    for (const x of (r.run.tries || [])) if (!x.open && x.i >= 0 && x.i < 3) t[x.i] = x.l;
    return picture(renderShare({ inputs: { t, b: r.run.best ? r.run.best.i : -1, ...(r.run.s || {}), nb: newBestOf(id, r.day), day: r.day }, look: look() }), 'your three tries today, the best one lit');
  }
  if (id === 'freefall') {
    // (FREEFALL DAILY B — its daily card's own picture, from the server's read-back of YOUR tries: never the tower)
    const { renderShare } = await lazyImport(import('../games/freefall/daily-share.js'), '../games/freefall/daily-share.js', import.meta.url);
    const t = [null, null, null];
    for (const x of (r.run.tries || [])) if (!x.open && x.i >= 0 && x.i < 3) t[x.i] = x.f;
    return picture(renderShare({ inputs: { t, b: r.run.best ? r.run.best.i : -1, nb: newBestOf(id, r.day), day: r.day }, look: look() }), 'your tries today, the best one lit');
  }
  if (id === 'highrise') {
    // (the server's judged numbers + its share inputs — never the seed, never a tick; an older server sends no `s`: the numbers alone)
    const { renderEnd } = await lazyImport(import('../games/highrise/daily-share.js'), '../games/highrise/daily-share.js', import.meta.url);
    return picture(renderEnd({ inputs: { ...(r.run.s || {}), f: r.run.f, p: r.run.p, c: r.run.w, nb: newBestOf(id, r.day), day: r.day }, look: look() }), 'your tower today, your floors and how it ended');
  }
  if (id === 'glow') {
    // (GLOW WORDS DAILY B — its share card's picture from the server's read-back + your own words as it judged them, the counted ones first)
    const { renderShare } = await lazyImport(import('../games/glow/daily-share.js'), '../games/glow/daily-share.js', import.meta.url);
    const b = r.run.best || {}, img = await picture(renderShare({ inputs: { ...(r.run.s || {}), p: b.p, n: b.n, lc: b.lc || (r.run.s && r.run.s.lc), nb: newBestOf(id, r.day), day: r.day }, look: look() }), 'your points, your words and their lengths today');
    const ws = (r.run.words || []).filter(x => x.why === 'ok').sort((a, c) => c.p - a.p || c.w.length - a.w.length || (a.w < c.w ? -1 : 1));
    return h('div.dy-end-glow', img, ws.length ? h('p.dy-end-words', ws.map(x => x.w).join(' · ')) : null);
  }
  if (id === 'sideways') {
    // (SIDEWAYS DAILY B — its daily card's own picture, from the server's read-back of YOUR tries (api/_lib/sideways-tries.js#triesView): never the course)
    const { renderShare } = await lazyImport(import('../games/sideways/daily-share.js'), '../games/sideways/daily-share.js', import.meta.url);
    const c = [null, null, null], p = [null, null, null], e = [null, null, null], w = ['', '', ''];
    for (const x of (r.run.tries || [])) if (!x.open && x.i >= 0 && x.i < 3) { c[x.i] = x.c; p[x.i] = x.p; e[x.i] = x.ce || 0; w[x.i] = x.w || ''; }
    return picture(renderShare({ inputs: { c, p, e, w, b: r.run.best ? r.run.best.i : -1, nb: newBestOf(id, r.day), day: r.day }, look: look() }), 'your best try today: its corners, your perfect corners and the cops you escaped');
  }
  throw new Error('no end screen');
}
/** BREACH P4b — THE LOCKED TERMINAL in the sheet (full screen — css/breach-lab.css .br-end-sheet): the game on the server's read-back, read-only
 *  (the keys dead, the countdown ticking); BACK TO THE DAILIES closes the sheet → its unmount */
async function terminal(body, r, close) {
  const skew = Number(r.now) > 0 ? Number(r.now) - Date.now() : 0;   // (the server's clock: the countdown to the next BREACH)
  const [M, { loadSheet }] = await Promise.all([lazyImport(import('../games/breach/daily-run.js'), '../games/breach/daily-run.js', import.meta.url), lazyImport(import('../games/lazy-view.js'), '../games/lazy-view.js', import.meta.url)]);
  await loadSheet('breach-lab');
  const saved = M.savedOf(r.run, r.day);
  if (!saved) throw new Error('no result');
  const host = h('div.br-app.br-daily.br-sheet-host');
  body.replaceChildren(host);
  const t = M.lockedTerminal(host, saved, { day: r.day, onBack: () => close(), offset: () => skew });
  return () => t.close();
}
/** BORDERLINE — its end screen in the sheet (full screen — css/borderline.css .bl-end-sheet) */
async function globe(body, r, close) {
  const [M, { loadSheet }] = await Promise.all([lazyImport(import('../games/borderline/daily-run.js'), '../games/borderline/daily-run.js', import.meta.url), lazyImport(import('../games/lazy-view.js'), '../games/lazy-view.js', import.meta.url)]);
  await loadSheet('borderline');
  const host = h('div.bl-app.bl-daily.bl-sheet-host'); body.replaceChildren(host);
  const t = M.finishedEnd(host, r, { onBack: () => close() });
  return () => t.close();
}
/** a share card's picture as a STILL in the sheet (an image — its canvas freed at once: THE LONG NIGHT's rule) */
async function picture(cv, alt) {
  const url = await new Promise(res => cv.toBlob(b => res(b ? URL.createObjectURL(b) : null), 'image/png'));
  cv.width = cv.height = 0;
  if (!url) throw new Error('no picture');
  const img = h('img.dy-end-drop', { src: url, alt, decoding: 'async' });
  img.addEventListener('load', () => setTimeout(() => URL.revokeObjectURL(url), 0), { once: true });
  return h('div.dy-endscr.dy-endscr-drop', img);
}
/** the ticket's own gold (a NEW DAILY BEST set today) — `today`'s answer */
const newBestOf = (id, day) => { const t = todayNow(), B = t && t.best && t.best[id]; return !!(B && B.newBest && B.best && B.best.day === day); };
