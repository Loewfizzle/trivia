// THE ROOM RIG (ROOMS & MATCHES — BUG HUNT, Dec 22 — docs/testing.md "THE ROOM RIG"): the REAL js/room.js + js/host.js (+ a game) on the REAL Firebase SDK, over an
// in-process database (srv.mjs: its own latency, a host's line cut, a refused read, the order of every frame) — the races a browser never lands on purpose.
// No emulator, no network, no browser. This file: the stubs for a page + js/firebase.js → shim.mjs. ROOM_SRC=<a checkout> = the same scene on another code
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const here = new URL('./', import.meta.url).href;
export const REPO = process.env.ROOM_SRC ? pathToFileURL(process.env.ROOM_SRC.replace(/[\\/]?$/, '/')).href : new URL('../../../../', import.meta.url).href;
registerHooks({
  resolve(spec, ctx, next) {
    if (/(^|\/)firebase\.js$/.test(spec) && ctx.parentURL && ctx.parentURL.startsWith(REPO + 'js/')) return { url: here + 'shim.mjs', shortCircuit: true };
    return next(spec, ctx);
  },
  load(url, ctx, next) {
    if (url.startsWith(REPO + 'js/')) { let src = readFileSync(new URL(url), 'utf8'); if (url.endsWith('js/room.js')) src += '\nexport { enterRoom as __enter };'; return { format: 'module', source: src, shortCircuit: true }; }
    return next(url, ctx);
  },
});
const store = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), key: i => [...m.keys()][i], get length() { return m.size; }, clear: () => m.clear() }; };
class El {
  constructor(tag = 'div') { this.tagName = tag; this.children = []; this.childNodes = this.children; this.dataset = {}; this.attrs = {}; const cl = new Set(); this.classList = { add: (...a) => a.forEach(x => cl.add(x)), remove: (...a) => a.forEach(x => cl.delete(x)), toggle: (x, f) => ((f ?? !cl.has(x)) ? cl.add(x) : cl.delete(x)), contains: x => cl.has(x) }; this.cl = cl; this.style = new Proxy({ setProperty() {}, removeProperty() {} }, { set: (o, k, v) => { o[k] = v; return true; } }); this.isConnected = true; this._t = ''; }
  set className(v) { String(v).split(/\s+/).filter(Boolean).forEach(x => this.cl.add(x)); } get className() { return [...this.cl].join(' '); }
  append(...a) { for (const x of a.flat()) if (x != null) this.children.push(x); } appendChild(x) { this.children.push(x); return x; } prepend(...a) { this.children.unshift(...a); } before() {} after() {} remove() {} replaceChildren(...a) { this.children.length = 0; this.append(...a); } insertBefore(x) { this.children.push(x); return x; } removeChild() {} replaceWith() {}
  setAttribute(k, v) { this.attrs[k] = v; } getAttribute(k) { return this.attrs[k] ?? null; } removeAttribute(k) { delete this.attrs[k]; } hasAttribute(k) { return k in this.attrs; }
  addEventListener() {} removeEventListener() {} dispatchEvent() { return true; } querySelector() { return null; } querySelectorAll() { return []; } closest() { return null; } contains() { return false; } getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }; } focus() {} blur() {} click() {} animate() { return { cancel() {}, finished: Promise.resolve() }; }
  set textContent(v) { this._t = String(v); this.children.length = 0; } get textContent() { return this._t + this.children.map(c => (typeof c === 'string' ? c : c.textContent ?? '')).join(' '); }
  set innerHTML(v) { this._t = ''; } get innerHTML() { return ''; } getContext() { return null; }
}
const g = globalThis, def = (k, v) => Object.defineProperty(g, k, { value: v, configurable: true, writable: true });
def('window', g); def('self', g); def('localStorage', store()); def('sessionStorage', store());
def('location', { search: '', hash: '', href: 'http://localhost/', origin: 'http://localhost', hostname: 'localhost', pathname: '/', protocol: 'http:', reload() {} });
def('history', { replaceState() {}, pushState() {}, state: null });
def('Node', El); def('HTMLElement', El); def('Element', El);
def('document', Object.assign(new El('document'), { visibilityState: 'visible', hidden: false, body: new El('body'), documentElement: new El('html'), head: new El('head'), createElement: t => { const e = new El(t); if (t === 'template') e.content = { firstChild: new El('svg'), cloneNode: () => new El('f') }; return e; }, createElementNS: (_, t) => new El(t), createTextNode: t => { const e = new El('#t'); e._t = String(t); return e; }, createDocumentFragment: () => new El('f'), getElementById: () => null, readyState: 'complete', fonts: { ready: Promise.resolve(), load: async () => [], add() {} }, cookie: '' }));
def('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} }));
def('addEventListener', () => {}); def('removeEventListener', () => {}); def('dispatchEvent', () => true);
def('requestAnimationFrame', f => setTimeout(() => f(performance.now()), 16)); def('cancelAnimationFrame', id => clearTimeout(id));
def('ResizeObserver', class { observe() {} disconnect() {} unobserve() {} }); def('IntersectionObserver', class { observe() {} disconnect() {} }); def('MutationObserver', class { observe() {} disconnect() {} });
def('Image', class extends El {}); def('innerWidth', 390); def('innerHeight', 844); def('devicePixelRatio', 2); def('getComputedStyle', () => ({ getPropertyValue: () => '' }));
def('fetch', async () => { throw new Error('no network in this harness'); });
process.on('unhandledRejection', e => console.log('UNHANDLED', e && e.message));
export { El };
