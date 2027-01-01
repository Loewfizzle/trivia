// BREACH — THE LOAD FIX: the forced stalls of breach-load.mjs (the lab) + e2e-breach-daily.mjs `load` (the daily). RIG runs in the page BEFORE its first
// script: it breaks ONE thing on purpose and keeps a diary of every REAL frame (was the stage warm, was the picture seen, did the game answer).
export function RIG(force) {
  const real = { raf: window.requestAnimationFrame.bind(window), caf: window.cancelAnimationFrame.bind(window), decode: HTMLImageElement.prototype.decode };
  const S = { frozen: force.noFrames === true, hidden: !!force.hidden, left: force.framesThenNone || 0, q: new Map(), id: 1e6, diary: [], hung: 0, t0: performance.now(), readyAt: 0 };
  // ---- the pictures
  const src = i => i.getAttribute('src') || '';
  HTMLImageElement.prototype.decode = function decode() {
    const sink = !!(this.parentElement && this.parentElement.classList.contains('br-sink'));
    const hit = /assets\/breach\//.test(src(this)) && (force.hang === 'all' || (force.hang === 'sinks' ? sink : force.hang && !sink && src(this).includes(force.hang)));
    if (hit) { S.hung++; return new Promise(() => {}); }
    if (force.refuse && src(this).includes(force.refuse)) return Promise.reject(new DOMException('refused on purpose', 'EncodingError'));
    return real.decode.call(this);
  };
  // (a picture that is gone / slow: its address answered so by the page itself — the same in both engines)
  const set = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', { ...set, set(v) {
    if (force.gone && String(v).includes(force.gone)) { set.set.call(this, String(v).replace('.webp', '-gone.webp')); return; }
    if (force.slow && String(v).includes(force.slow)) { this.setAttribute('data-late', '1'); const late = new Promise(r => setTimeout(r, force.slowMs)); const img = this; S.late = true; img.getAttribute = k => (k === 'src' ? v : Element.prototype.getAttribute.call(img, k));
      // (never `complete`, never an event until it is really asked for: as a download that has not begun to answer)
      Object.defineProperty(img, 'complete', { configurable: true, get: () => false }); Object.defineProperty(img, 'decode', { configurable: true, value: () => late.then(() => real.decode.call(img)) });
      late.then(() => { delete img.complete; delete img.getAttribute; S.late = false; S.lateAt = performance.now(); set.set.call(img, v); }); return; }
    set.set.call(this, v);
  } });
  // ---- the frames
  // (every callback kept under the page's own id until it runs: a cancel always finds it, frozen or not)
  const ask = id => real.raf(ts => { const f = S.q.get(id); if (!f || S.frozen) return; S.q.delete(id); f(ts); if (S.left && --S.left === 0) { S.frozen = true; S.at = ts; } });
  window.requestAnimationFrame = f => { const id = S.id++; S.q.set(id, f); if (!S.frozen) ask(id); return id; };
  window.cancelAnimationFrame = id => { if (!S.q.delete(id)) real.caf(id); };
  Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => S.hidden });
  Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get: () => (S.hidden ? 'hidden' : 'visible') });
  // (inside the site the city needs its frames: they stop the moment BREACH's stage is there)
  if (force.noFrames === 'stage') new MutationObserver((l, o) => { if (document.querySelector('.br-stage')) { o.disconnect(); S.frozen = true; } }).observe(document, { childList: true, subtree: true });
  // ---- the engravings' colours
  if (force.plasma === 'build') CanvasRenderingContext2D.prototype.getImageData = () => { throw new Error('forced: getImageData'); };
  if (force.plasma === '2d') { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function getContext(k, o) { return k === '2d' && o && o.willReadFrequently ? null : g.call(this, k, o); }; }
  if (force.plasma === 'warm') WebGLRenderingContext.prototype.drawArrays = () => { throw new Error('forced: drawArrays'); };
  // ---- the diary: one line a REAL frame, read after the page's own callbacks of that frame
  const stage = () => document.querySelector('.br-stage');
  const look = () => { const s = stage(), p = s && s.querySelector('.br-pic'); return s ? { warm: s.classList.contains('is-warm'), ready: s.classList.contains('is-ready'), seen: Number(getComputedStyle(p).opacity) > 0.01, frozen: S.frozen, hidden: S.hidden } : null; };
  (function write() { real.raf(ts => { const frozen = S.frozen && ts !== S.at; queueMicrotask(() => setTimeout(() => { const l = look(); if (l) { S.diary.push({ ...l, frozen }); if (l.ready && !S.readyAt) S.readyAt = performance.now(); } }, 0)); write(); }); })();
  window.__rig = {
    thaw() { S.frozen = false; [...S.q.keys()].forEach(ask); },
    show() { S.hidden = false; this.thaw(); document.dispatchEvent(new Event('visibilitychange')); },
    hung: () => S.hung, late: () => !!S.late,
    /** frames drawn warm before the picture was first seen · was it ever seen before them */
    frames() { const at = S.diary.findIndex(l => l.seen), before = (at < 0 ? S.diary : S.diary.slice(0, at)).filter(l => !l.frozen && !l.hidden); return { warm: before.filter(l => l.warm).length, seen: at >= 0 }; },
    read() {
      const s = stage(), H = window.__breachLab || (window.__breachDaily && window.__breachDaily.hook && window.__breachDaily.hook()), w = document.querySelector('.br-wait'), L = H && H.load ? H.load() : null;
      return { ms: Math.round((S.readyAt || performance.now()) - S.t0), ready: !!s && s.classList.contains('is-ready'), open: (document.querySelector('.br-daily') || document.body).dataset.ready === '1', wait: w ? w.textContent : '', step: s ? s.dataset.loadStep || '' : '', plasma: !!document.querySelector('.br-rm.is-plasma, .is-plasma'), hung: S.hung, late: (L && L.taken) || [], ...this.frames() };
    },
  };
}

export const READY = "window.__rig.read().ready";
export const OPEN = "window.__rig.read().ready && window.__rig.read().open", FAIL = "/load the picture/.test(window.__rig.read().wait)";
const LIMIT = 14000;      // (the old code never gets there: a few seconds past the decode's own limit, twice)
/** ready, opened, its picture seen after a whole warm-up */
export const whole = async ({ read, until }) => {
  if (!await until(OPEN, LIMIT)) return 'never ready';
  await until('window.__rig.frames().seen', 3000);
  const r = await read();
  return r.wait ? `the wait line is still there: ${r.wait}` : r.step !== 'ready' ? `its step: ${r.step}` : r.warm < 4 ? `only ${r.warm} warm frames before the picture` : '';
};
const fails = async ({ read, until }) => { if (!await until(FAIL, LIMIT)) return 'never said it'; const r = await read(); return r.ready ? 'ready as well' : /^failed: lit-2/.test(r.step) ? '' : `its step: ${r.step}`; };
const late = names => async t => { const w = await whole(t); if (w) return w; const r = await t.read(); return !r.hung ? 'nothing was forced' : names(r.late) ? '' : `the fallbacks: ${r.late.join(' ') || 'none'}`; };
export const CASES = {
  normal: { force: {}, says: 'an ordinary load: ready, the whole warm-up, every decode answered (also 3.5 s later: none listed as silent)', check: async t => { const w = await whole(t); if (w) return w; await t.sleep(3500); const r = await t.read(); return r.late.length ? `listed as silent: ${r.late.join(' ')}` : ''; } },
  'decode-one': { force: { hang: 'lit-2' }, says: 'one picture\'s decode never settles: ready all the same', check: late(l => l.includes('lit-2')) },
  'decode-sinks': { force: { hang: 'sinks' }, says: 'the sinks\' decodes (the same pictures a second time) never settle: ready', check: late(l => l.length === 6) },
  'decode-all': { force: { hang: 'all' }, says: 'no decode ever settles: ready', check: late(l => l.length >= 27) },
  'decode-no': { force: { refuse: 'lit-3' }, says: 'a decode refused, the picture fine: ready', check: whole },
  gone: { force: { gone: 'lit-2' }, says: 'a picture that is gone: "Can\'t load the picture…"', check: fails },
  'gone-hang': { force: { gone: 'lit-2', hang: 'lit-2' }, says: 'a picture that is gone, its decode never settling: "Can\'t load the picture…"', check: fails },
  slow: { force: { slow: 'lit-2', slowMs: 7000 }, says: 'a picture 7 s late is waited for, never a failure', check: async t => {
    await t.sleep(5500);
    const r = await t.read();
    if (r.ready || /load the picture/.test(r.wait) || !/lit-2/.test(r.step)) return `after 5.5 s: ${JSON.stringify(r)}`;
    return whole(t);
  } },
  stuck: { force: { slow: 'lit-2', slowMs: 21500 }, says: 'over 20 s on one picture: the lab tells the server nothing, and it is still waited for', check: async t => { await t.sleep(20500); const r = await t.read(); return r.ready || !/^pictures: lit-2$/.test(r.step) ? `after 20.5 s: ${r.step}` : whole(t); } },
  'no-frames': { force: { noFrames: true }, says: 'no frame ever fires on a shown page: ready; the first real frames run the whole warm-up, unseen', check: async t => {
    if (!await t.until(READY, LIMIT)) return 'never ready';
    const r = await t.read();
    if (r.open || r.seen) return 'the game opened with no warm-up';
    await t.page.evaluate('window.__rig.thaw()');
    return whole(t);
  } },
  'frames-die': { force: { framesThenNone: 2 }, says: 'two frames, then none: ready; the next real frames finish the warm-up, unseen', check: async t => {
    if (!await t.until(READY, LIMIT)) return 'never ready';
    if ((await t.read()).open) return 'the game opened with no warm-up';
    await t.page.evaluate('window.__rig.thaw()');
    return whole(t);
  } },
  hidden: { force: { hidden: true, noFrames: true }, says: 'hidden while it loads: it waits, then the whole warm-up once it is shown', check: async t => {
    if (!await t.until("/hidden/.test(window.__rig.read().step)", LIMIT)) return 'its step never said the page is hidden';
    await t.sleep(1500);
    const r = await t.read();
    if (r.ready || r.open) return 'ready while hidden';
    await t.page.evaluate('window.__rig.show()');
    return whole(t);
  } },
  ...Object.fromEntries([['build', 'plasma.build throws (getImageData)'], ['2d', 'plasma.build gets no 2d canvas'], ['warm', 'plasma.warm throws (the first draw)']].map(([k, what]) => [`plasma-${k}`, { force: { plasma: k }, says: `${what}: the colours stay off, the game is ready`, check: async t => { const w = await whole(t); if (w) return w; return (await t.read()).plasma ? 'the room still says is-plasma' : ''; } }])),
};
