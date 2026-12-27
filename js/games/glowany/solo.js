// GLOW WORDS ANY TIME — ALONE (docs/glow.md "ANY TIME"): one board, 80 seconds, as often as you like. THE START (the server deals the board + opens its clock), the kept run (a
// reload or a locked phone goes on in it, the clock still running), THE END: the words are written down first, then sent by the queue (never lost, never twice), and what the server
// says about them: the points, the best, what was missed, the XP.
import { h, vibrate } from '../../ui/dom.js';
import { tubeButton } from '../../ui/components.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { isHost, state as store } from '../../store.js';
import { serverNow } from '../../firebase.js';
import { loadMe } from '../../identity.js';
import { api } from '../../profile/api.js';
import { queueReport, keepParcel, onOutcome, outcomeFor, pending } from '../../profile/queue.js';
import { soloXpText } from '../../core/solo-line.js';
import { tapGuard } from '../../daily/end-keys.js';
import { RUN_MS, ptsFor } from '../glow/rules.js';
import { pointsOf, cardFirst } from '../glow/play.js';
import { plateTitle } from '../glow/sign.js';
import { GAME_ID, WORTH } from './logic.js';
import { addVisit, bestOf, foundOf, keepBest, loadRound, pointsLine, saveRound, sweepRounds, visits, wordsLine } from './keep.js';
import { glassCard, drawPoints } from './glass.js';
import { HOW, REDUCED } from './table.js';

/** TIME stands on the green screen this long before the card · NO SIGNAL is said only after this · the report waits this long for the room's own end */
export const TIME_MS = 1400, QUIET_MS = 6000, REPORT_WAIT_MS = 12_000;
export const SAY = Object.freeze({ short: 'TOO SHORT TO COUNT', quiet: 'NO SIGNAL. YOUR RUN COUNTS WHEN IT IS BACK', no: 'NOT COUNTED' });
/** the rules, said once more than the city's card does: on a phone's first visits, never in a match */
export const RULES = Object.freeze({
  steps: [['SWIPE', 'through letters that touch, also diagonally.'], ['3+ LETTERS', 'make a word. No tile twice in one word.'], ['80 SECONDS.', 'Long words score big.']],
  points: '3–4 LETTERS = 1 POINT · 8+ LETTERS = 11', ok: 'OK · LET’S GO', clock: 'THE CLOCK STARTS WHEN YOU TAP OK',
});

export function mountSolo(host, table, { code, uid, matchId, key }) {
  let gone = false, R = null, started = false, ended = false, on = true, sentT = 0, quietT = 0, endT = 0, off = null, card = null, keys = null, busy = false, leaving = false, net = 'wait', told = null, judged = null, asks = 0;
  const pid = () => { const m = loadMe(); return (m && m.pid) || ''; }, wait = ms => new Promise(r => setTimeout(r, ms));

  // ---- THE START
  function rulesCard() {
    addVisit(); table.idle('GLOW WORDS', { foot: HOW });
    const ok = tubeButton(RULES.ok, { kind: 'main', block: true, size: 'xl', cls: 'gl-ok', attrs: { 'data-press': true }, onClick: () => { ok.disabled = true; table.zone.replaceChildren(); begin(); } });
    table.zone.replaceChildren(h('div.gl-card.gl-rules', { role: 'dialog', 'aria-label': 'how to play' }, h('h2.gl-rules-h', 'HOW TO PLAY'),
      h('ol.gl-rules-l', ...RULES.steps.map(([b, s], i) => h('li', h('span.gl-rules-n', String(i + 1)), h('span.gl-rules-t', h('b', b), ` ${s}`)))), h('p.gl-rules-pts', RULES.points), ok, h('p.gl-rules-clock', RULES.clock)));
  }
  /** the server's board; no line: the green screen says so and it is asked for again */
  async function begin() {
    if (gone || started) return; started = true; table.idle('GET READY', { foot: HOW });
    for (;;) {
      let r = null;
      try { r = await api('report', { gwGo: matchId, code, r: 0 }, { timeout: 6000 }); } catch (e) { if (gone) return; if (e && e.status >= 400 && e.status < 500 && ![401, 408, 425, 429].includes(e.status)) { refused(); return; } }
      if (gone) return;
      if (r && r.ok) { sweepRounds(key); R = { grid: r.grid, salt: r.salt, fp: r.fp, go: r.go, tk: r.tk, w: [] }; saveRound(key, 0, R); table.open(R); return; }
      if (r && !r.retry) { refused(); return; }
      if (++asks > 1) table.idle('NO SIGNAL', { foot: 'TRYING AGAIN' });
      await wait(Math.max(800, Math.min(4000, (r && r.retryAfter) || 1500))); if (gone) return;
    }
  }
  /** no board for this match (an old page, a second start) → back to the city, this game's pop-up open */
  function refused() { table.idle('ONE MOMENT'); setTimeout(() => { if (!gone) city(true); }, 1200); }

  // ---- THE END
  const list = () => (R ? R.w.join(',') : ''), body = () => ({ gwEnd: matchId, code, r: 0, l: list(), go: R.go, tk: R.tk });
  function handIn() {
    clearTimeout(sentT); sentT = 0; if (!R || R.sent) return; R.sent = 1; saveRound(key, 0, R);
    keepParcel(key, body()); queueReport(code, { id: GAME_ID, matchId, mode: 'solo', phase: 'final', participants: { [uid]: true } }, { wait: REPORT_WAIT_MS });
  }
  /** the server's own reading of the words, for the card (the queue sends the same list for the record: the first one stands) */
  async function ask() {
    for (let i = 0; i < 40 && !gone; i++) {
      let r = null; try { r = await api('report', body(), { timeout: 8000 }); } catch (e) { if (e && e.status >= 400 && e.status < 500 && ![401, 408, 425, 429].includes(e.status)) return; }
      if (gone) return; if (r && r.ok) { judged = r; R.jd = { p: r.p, n: r.n, lg: r.lg, w: r.w, miss: r.miss || [] }; saveRound(key, 0, R); paint(); return; }
      if (r && !r.retry) return; await wait((r && r.retryAfter ? r.retryAfter + 60 : 2500));
    }
  }
  function over(hold = TIME_MS) {
    if (ended) return; ended = true; on = false; R.end = 1; saveRound(key, 0, R); listen();
    // (a breath past the 80 s: the phone's clock may be a few hundredths ahead of the server's)
    const go = () => { handIn(); if (R.jd) judged = R.jd; else ask(); }, left = R.go + RUN_MS + 200 - serverNow(); if (left > 0) sentT = setTimeout(go, left); else go();
    endT = setTimeout(showEnd, hold);
  }
  function listen() {
    const o = outcomeFor(key); if (o) { heard(o); return; }
    if (!off) off = onOutcome((k, x) => { if (k === key && !gone) heard(x); });
    clearTimeout(quietT); quietT = setTimeout(() => { if (!gone && net === 'wait' && (pending(key) || !judged)) { net = 'quiet'; paint(); } }, QUIET_MS);
  }
  function heard(o) {
    clearTimeout(quietT); told = o; net = o.skip === 'empty' ? 'short' : o.none || o.error || o.skip ? 'no' : 'ok';
    if (net === 'ok' && o.gb && o.gb.best) keepBest(pid(), o.gb.best);
    paint();
  }
  function showEnd() {
    if (gone || card) return;
    const seg = h('canvas.gl-end-seg', { 'aria-hidden': 'true' }), els = { big: h('div.gl-end-big', { role: 'img' }, seg, h('span.gl-end-pl', 'POINTS')), seg, stat: h('div.gl-end-stat'), best: h('div.ga-best'), list: h('div.gl-end-list', { tabindex: '0', 'aria-label': 'your words' }), miss: h('div.ga-miss'), xp: h('div.ga-xp') };
    const again = tubeButton('PLAY AGAIN', { kind: 'main', block: true, cls: 'gl-share ga-again', attrs: { 'data-press': true }, onClick: playAgain }), back = tubeButton('BACK TO THE CITY', { kind: 'secondary', block: true, cls: 'ga-back', attrs: { 'data-press': true, 'data-pad': 'b' }, onClick: () => city(false) });
    els.keys = h('div.gl-end-foot.ga-keys', again, back);
    card = { ...glassCard(table, host, { list: els.list, label: 'your run', kids: [els.big, els.stat, els.best, els.list, els.miss, els.xp, els.keys] }), ...els, shown: -1 };
    keys = tapGuard(els.keys); keys.arm(card.el);
    paint();
  }
  /** the card's words: this phone's own count at once, the server's as soon as it has answered (they agree but for a forged word) */
  function paint() {
    if (!card || gone) return;
    const words = judged ? String(judged.w || '').split(' ').filter(Boolean) : [...foundOf(R.w).keys()], p = judged ? judged.p : pointsOf(words), short = words.length < WORTH;
    if (card.shown !== p) { card.shown = p; drawPoints(card.big, card.seg, p); card.el.dataset.points = String(p); card.el.dataset.words = String(words.length); }
    const longest = words.reduce((a, w) => (w.length > a.length ? w : a), ''), rows = words.slice().sort((a, b) => b.length - a.length || (a < b ? -1 : 1)), sig = rows.join(' ');
    card.stat.textContent = `${wordsLine(words.length)}${longest ? ` · LONGEST ${longest}` : ''}`;
    if (card.sig !== sig) { card.sig = sig; card.list.replaceChildren(...(rows.length ? rows.map(w => h(`div.gl-end-w${w === longest ? '.is-long' : ''}`, { 'aria-label': `${w}, ${ptsFor(w.length)}${w === longest ? ', your longest' : ''}` }, h('span', w === longest ? `★ ${w}` : w), h('span.gl-end-p', `+${ptsFor(w.length)}`))) : [h('div.gl-end-none', 'NO WORDS THIS TIME')])); }
    const B = told && told.gb, mine = bestOf(pid()); card.best.classList.toggle('is-new', !!(B && B.nb && !B.first)); card.el.classList.toggle('is-short', short);
    card.best.textContent = B && B.nb && !B.first ? 'NEW BEST' : mine && !short ? `BEST ${pointsLine(mine.p)} · ${wordsLine(mine.n)}` : '';
    const miss = judged ? judged.miss || [] : []; card.miss.replaceChildren(...(miss.length ? [h('span', 'YOU MISSED'), h('b', miss.join(' · '))] : []));
    card.xp.textContent = net === 'quiet' ? SAY.quiet : short || net === 'short' ? SAY.short : net === 'ok' ? soloXpText(told) || '' : net === 'no' ? SAY.no : '';
    card.fit();
  }

  // ---- THE TWO WAYS ON
  /** PLAY AGAIN: a new board at once (games/kit/again.js); the room may still be writing the last one's end */
  async function playAgain() {
    if (busy || leaving) return; busy = true; vibrate(10); handIn();
    try {
      const A = await lazyImport(import('../kit/again.js'), '../kit/again.js');
      for (let i = 0; i < 80 && !gone; i++) { if (A.canInstant()) { if (await A.instantAgain()) return; } await wait(100); }
      if (!gone) city(true);
    } catch { if (!gone) city(true); } finally { busy = false; }
  }
  function city(pop) {
    if (leaving) return; leaving = true; handIn();
    const P = globalThis.__nsPlayNow; Promise.resolve(P && P.isSolo && P.isSolo() ? P.leave() : isHost() ? lazyImport(import('../../host.js'), '../../host.js').then(H => H.backToLobby()) : null).catch(() => {}).then(() => { leaving = false; });
    if (!pop) return; let n = 0; const show = () => { if ((!globalThis.__nsGameCard || store.code || store.view !== 'title' || !globalThis.__nsGameCard(GAME_ID)) && n++ < 100) setTimeout(show, 150); }; show();
  }

  const again = performance.now() - (globalThis.__nsAgainAt || -1e9) < 5000;   // (PLAY AGAIN: straight on, never the rules a second time)
  table.machine.title(plateTitle({ buzz: !REDUCED() }));
  R = loadRound(key, 0); if (R && !R.grid) R = null;
  if (!R) { if (cardFirst(visits()) && !again) rulesCard(); else begin(); } else { started = true; /* (its 80 s went by while the page was gone: TIME at once, the words handed in) */ if (R.end || serverNow() >= R.go + RUN_MS) { table.idle('TIME', { label: 'WORD' }); over(0); } else table.open(R, { found: foundOf(R.w) }); }
  return {
    onWord(packed) { if (R && !ended) { R.w.push(packed); saveRound(key, 0, R); } },
    onOver() { over(); },
    onFit() { if (card) { card.fit(); drawPoints(card.big, card.seg, card.shown); } },
    onLook() { if (card) drawPoints(card.big, card.seg, card.shown); },
    update() {},
    holdsRun: () => on && !!R && !gone,
    test: { ended: () => ended, card: () => card, judged: () => judged, told: () => told, run: () => R },
    unmount() { gone = true; if (ended) handIn(); for (const t of [sentT, quietT, endT]) clearTimeout(t); if (off) off(); if (keys) keys.off(); if (card) card.off(); },
  };
}
