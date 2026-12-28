// (THE BUG HUNT, Dec 21) — the fakes glow-run-hooks.mjs swaps in; what the test looks at lives on globalThis.__W
export const W = globalThis.__W;
class El {
  constructor(sel) { Object.assign(this, { sel: String(sel), kids: [], dataset: {}, style: { setProperty() {} }, _t: '', isConnected: true, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, hidden: false, offsetHeight: 100, clientWidth: 390, clientHeight: 800, scrollHeight: 1 }); }
  append(...k) { this.kids.push(...k.filter(Boolean)); }
  prepend(...k) { this.kids.unshift(...k); }
  replaceChildren(...k) { this.kids = k; }
  remove() { this.isConnected = false; }
  setAttribute() {}
  addEventListener() {}
  getContext() { return null; }
  querySelector(q) { return q === '.dy-stamp' ? null : new El(q); }
  querySelectorAll() { return []; }
  getBoundingClientRect() { return { width: 1, height: 1, left: 0, top: 0 }; }
  set textContent(v) { this._t = String(v); }
  get textContent() { return this._t + this.kids.map(k => (typeof k === 'string' ? k : k.textContent || '')).join(' '); }
}
export const h = (sel, ...a) => { const e = new El(sel); for (const x of a.flat()) { if (x == null) continue; if (x instanceof El) e.kids.push(x); else if (typeof x === 'string' || typeof x === 'number') e._t += x; } return e; };
export const tubeButton = (label, o = {}) => { const e = new El('btn'); e._t = `[${label}]`; W.buttons.push({ label, onClick: o.onClick }); return e; };
export const lazyImport = p => { if (p && p.catch) p.catch(() => {}); return new Promise(() => {}); };
export const loadSheet = () => Promise.resolve();
const noop = () => {};
export const dbRef = path => ({ path }), serverTimestamp = () => 'NOW', serverNow = () => Date.now(), want = noop, release = noop, expectRefusal = noop;
export const set = (r, v) => W.db.set(r.path, v);
export const api = (n, b) => W.api(n, b);
export const todayNow = () => W.today, onToday = () => noop;
export const createBoard = (p, o) => { W.board = o; return { layout: noop, setGrid: noop, setLive: noop, setCount: noop, destroy: noop, test: {} }; };
export const createMachine = () => ({ el: new El('m'), layout: noop, relook: noop, preload: noop, title: noop, lcd: { show: t => { W.lcd = t; }, word: noop, plus: noop, found: noop, flash: noop }, score: noop, meter: noop, strip: w => { W.strip = w; }, sparks: noop, boxes: () => ({}), destroy: noop });
export const plateTitle = () => [], segSheet = noop, drawSeg = noop, fitOf = () => ({ s: 1, board: { x: 0, y: 0, w: 1, h: 1 }, pad: 1, gap: 1, H: 1, slices: [{ a: 0, b: 1, y: 0, k: 1 }] });
export const END_VEIL = { night: [3, 4, 8, 0.58], day: [40, 28, 16, 0.42] };
export const glowSfx = new Proxy({}, { get: (_, k) => (k === 'bytes' ? () => Promise.resolve() : noop) });
