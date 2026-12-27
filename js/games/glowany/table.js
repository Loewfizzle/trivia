// GLOW WORDS ANY TIME — THE TABLE (docs/glow.md "ANY TIME"): the daily's painted machine + its pads (../glow/: machine.js, board.js, fit.js, play.js, sfx.js), one round at a time.
// It knows a board and a clock, never a room: the 3 · 2 · 1 from the board's own GO, the swipe judged at once by the salted fingerprints, TIME. What was found goes to the caller after
// every word. THE FIT is the daily's, so no pad and no gap is smaller than there. Zero layout + zero decode in play, as there.
//   createTable(host, { onWord(packed), onOver() }) → { idle(big, o) · open(board, o) · machine · fit() · zone · destroy() }
import { h } from '../../ui/dom.js';
import { serverNow } from '../../firebase.js';
import { RUN_MS, packWord } from '../glow/rules.js';
import { verdictOf, clockOf, pointsOf } from '../glow/play.js';
import { createBoard } from '../glow/board.js';
import { plateTitle } from '../glow/sign.js';
import { glowSfx } from '../glow/sfx.js';
import { fitOf } from '../glow/fit.js';
import { createMachine } from '../glow/machine.js';
import { loadSheet } from '../lazy-view.js';

export const lookNow = () => (document.body && document.body.dataset.look === 'day' ? 'day' : 'night');
export const REDUCED = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const HOW = 'SWIPE WORDS, 3+ LETTERS';

export function createTable(host, { onWord = () => {}, onOver = () => {}, onFit = () => {} } = {}) {
  const M = createMachine(), safe = h('div.gl-safe', { 'aria-hidden': 'true' }), zone = h('div.gl-zone');
  let gone = false, fit = null, B = null, R = null, state = 'idle', raf = 0, lastS = -1, lastN = -1, wordT = 0, posed = false;
  host.append(safe, M.el, zone);
  M.title(plateTitle({ buzz: false })); M.score(0); M.meter(1); M.strip([]);

  // ---- THE FIT (one ResizeObserver; never a read in a frame loop)
  function layout(W, H) {
    if (gone || !(W > 0) || !(H > 0)) return;
    const cs = getComputedStyle(safe); fit = fitOf({ W, H, safeT: parseFloat(cs.paddingTop) || 0, safeB: parseFloat(cs.paddingBottom) || 0 });
    host.style.setProperty('--gl-s', String(fit.s)); M.layout(fit); if (B) B.layout({ ...fit.board, pad: fit.pad, gap: fit.gap }); placeZone(); onFit(fit);
  }
  function placeZone() {
    if (!fit) return; const b = fit.board, X = M.boxes(), top = X.meter ? X.meter.y : b.y, bot = X.strip ? X.strip.y + X.strip.h : b.y + b.h;
    Object.assign(zone.style, { left: `${b.x.toFixed(1)}px`, width: `${b.w.toFixed(1)}px`, top: `${top.toFixed(1)}px`, height: `${(bot - top).toFixed(1)}px` });
    zone.style.setProperty('--pads-top', `${(b.y - top).toFixed(1)}px`); zone.style.setProperty('--pads-h', `${b.h.toFixed(1)}px`);
  }
  let ro = null;
  if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(([e]) => layout(e.contentRect.width, e.contentRect.height)); ro.observe(host); } else layout(host.clientWidth, host.clientHeight);
  const mo = typeof MutationObserver === 'function' ? new MutationObserver(() => { M.relook(); placeZone(); }) : null;
  if (mo) mo.observe(document.body, { attributes: true, attributeFilter: ['data-look'] });
  // (the other look fetched + decoded ahead, never during a round)
  const pre = () => { if (gone) return; if (state === 'count' || state === 'live') { setTimeout(pre, 4000); return; } M.preload(); };
  setTimeout(pre, 2500);

  function setWord(text, kind = '', plus = '') {
    clearTimeout(wordT); M.lcd.word(text, kind); M.lcd.plus(plus);
    const c = M.el.querySelector('.gl-lcd-w'); if (c) { c.dataset.word = text; c.dataset.kind = kind; c.setAttribute('aria-label', text); }
    if (kind) wordT = setTimeout(() => { if (!gone && state === 'live') setWord(''); }, kind === 'bad' ? 640 : 1100);
  }
  function paintFound(score = true) { const words = [...R.found.keys()]; M.strip(words.slice().reverse()); M.lcd.found(words.length); if (score) M.score(pointsOf(words)); }

  // ---- THE SWIPE (board.js's two hooks — the daily's own words and sounds)
  function onStep(path, added) {
    if (state !== 'live') return;
    if (!path.length) { setWord(''); return; }
    setWord(path.map(i => (R.grid[i] === 'Q' ? 'QU' : R.grid[i])).join(''));
    if (added >= 0) glowSfx.note(path.length - 1, lookNow()); else if (lookNow() === 'day') glowSfx.tap();
  }
  function onTrace(path, tMs = serverNow() - R.go) {
    if (state !== 'live' || tMs < 0 || tMs > RUN_MS) return null;
    const r = verdictOf({ grid: R.grid, path, salt: R.salt, fps: R.fps, found: R.found });
    if (r.v === 'short') { setWord(''); return r; }
    if (r.v === 'again') { setWord(r.w, 'again', 'FOUND'); M.lcd.flash('again'); glowSfx.again(); return r; }
    if (r.v === 'bad') { setWord(r.w, 'bad'); M.lcd.flash('bad'); glowSfx.wrong(lookNow()); return r; }
    R.found.set(r.w, path); onWord(packWord(r.w, path, tMs), R.found.size);
    setWord(r.w, r.w.length >= 6 ? 'long' : 'good', `+${r.p}`); glowSfx.word(r.w, lookNow());
    M.lcd.flash('good'); paintFound(false); M.score(pointsOf([...R.found.keys()]), { count: true }); M.sparks();
    return r;
  }

  // ---- A ROUND: its GO is ahead (3 · 2 · 1), behind (a reload: at once, the clock running) or long over (TIME)
  function open(board, { found = new Map(), label = '', watch = false } = {}) {
    clearTimeout(wordT); cancelAnimationFrame(raf); zone.replaceChildren();
    R = { grid: board.grid, salt: board.salt, fps: new Set(String(board.fp).match(/.{6}/g) || []), go: Number(board.go), found, label, watch };
    if (!B) { B = createBoard(M.el, { look: lookNow, onStep, onTrace }); if (fit) B.layout({ ...fit.board, pad: fit.pad, gap: fit.gap }); }
    B.setLive(false); if (!watch) B.setGrid(R.grid);
    state = 'count'; lastS = lastN = -1; M.strip([...found.keys()].reverse()); M.score(pointsOf([...found.keys()])); M.meter(1);
    frame();
  }
  function frame() {
    raf = 0; if (gone || !R || (state !== 'count' && state !== 'live')) return;
    if (posed) { raf = requestAnimationFrame(frame); return; }
    const t = serverNow() - R.go, c = clockOf(t, RUN_MS);
    if (c.phase === 'count') {
      const n = t < -3000 ? 4 : c.n;
      if (n !== lastN) { lastN = n; B.setCount(n > 3 ? 'ready' : String(n)); M.lcd.show(n > 3 ? 'GET READY' : String(n), { count: n <= 3, label: R.label, foot: R.watch ? 'YOU PLAY IN THE NEXT MATCH' : HOW }); if (n <= 3) glowSfx.count(n); }
    } else if (state === 'count' && c.phase === 'live') {
      state = 'live'; B.setCount('');
      if (R.watch) M.lcd.show('WATCHING', { label: R.label, foot: 'YOU PLAY IN THE NEXT MATCH' }); else { B.setLive(true); M.lcd.found(R.found.size); setWord(''); }
    }
    if (c.s !== lastS) { lastS = c.s; if (c.last10 && c.phase === 'live' && c.s < 10) glowSfx.tick(); }
    M.meter(c.frac, c.last10 && c.phase === 'live', c.s);
    if (c.phase === 'over') { over(t); return; }
    raf = requestAnimationFrame(frame);
  }
  function over(t) {
    state = 'over'; cancelAnimationFrame(raf); clearTimeout(wordT); B.setLive(false); B.setCount(''); M.meter(0, false);
    M.lcd.show('TIME', { label: R.label || 'WORD', foot: R.watch ? '' : `FOUND ${String(R.found.size).padStart(2, '0')}` }); if (t < RUN_MS + 1500) glowSfx.timesUp(lookNow());
    onOver();
  }

  const fonts = document.fonts && document.fonts.load ? Promise.all(["40px 'GW Tilt'", "800 40px 'GW Rubik'", "700 40px 'JetBrains Mono'", "400 40px 'JetBrains Mono'"].map(f => document.fonts.load(f).catch(() => null))) : Promise.resolve();
  glowSfx.bytes().catch(() => {});
  /** its sheet + its faces are in, or 1.5 s are over (never a fallback face drawn, never an unstyled frame) */
  const ready = Promise.all([loadSheet('glow'), Promise.race([fonts, new Promise(res => setTimeout(res, 1500))])]).then(() => { if (!gone && fit) M.layout(fit); });
  return {
    machine: M, zone, ready,
    fit: () => fit,
    state: () => state,
    /** no round on: a line on the green screen */
    idle(big, o = {}) { if (state === 'count' || state === 'live') return; M.lcd.show(big, o); },
    open,
    /** a round that is taken off the screen (the match is over, or it went on without this phone) */
    close() { if (state === 'count' || state === 'live') { state = 'idle'; cancelAnimationFrame(raf); if (B) { B.setLive(false); B.setCount(''); } M.meter(0, false); } },
    found: () => (R ? [...R.found.keys()] : []),
    test: { trace: p => (B ? B.test.trace(p) : null), pads: () => (fit ? { pad: fit.pad, gap: fit.gap } : null), grid: () => (R ? R.grid : ''), go: () => (R ? R.go : 0),
      pose(o) { posed = true; cancelAnimationFrame(raf); B.setCount(''); B.setLive(true); state = 'live'; if (o.path) { B.test.hold(o.path); } setWord(o.word || '', '', o.plus || ''); clearTimeout(wordT); M.lcd.found(o.found || 0); M.score(o.score || 0); M.strip(o.words || []); M.meter(o.frac ?? 0.6); } },
    destroy() { gone = true; glowSfx.stop(); cancelAnimationFrame(raf); clearTimeout(wordT); if (B) B.destroy(); M.destroy(); if (ro) ro.disconnect(); if (mo) mo.disconnect(); safe.remove(); zone.remove(); },
  };
}
