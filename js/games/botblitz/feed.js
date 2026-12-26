// BOT BLITZ — THE FEED (P4E — docs/botblitz.md "THE FIRST START"): ONE place on the page that fetches the game's files. What the start needs is
// asked for again when it fails; the rest comes after it (arrive.js), one after another. It keeps what came (PLAY AGAIN, a run whose graphics were lost), knows how fast the line is.
// No three.js: it is loaded with the game's card, long before the picture. THE RULES NEVER WAIT for it.
import { SIZE, urlOf } from './needs.js';
import { lazyImport } from '../../ui/lazy-import.js';

/** a file of the start is asked for this often, a breath apart (ms) · no byte for so long = it is asked for again · a file that came faster than this was on the phone already: it says nothing about the line */
export const TRIES = 3, BREATH = [400, 1300], STALL_MS = 12000, HERE_MS = 60;

export function createFeed({ fetchFn = (...a) => fetch(...a), now = () => performance.now(), cookFn = null } = {}) {
  const F = new Map(), cooked = new Map(), subs = new Set();
  let speedB = 0, speedMs = 0, active = 0, since = 0, heardAt = now();
  const tell = () => { for (const f of subs) { try { f(); } catch { /* a picture's own */ } } };
  /** … bytes came in: how fast the line is (the last few seconds count most) */
  function line(b) { const t = now(), dt = t - since; since = t; if (dt <= 0) return; const k = Math.pow(0.5, dt / 3000); speedB = speedB * k + b; speedMs = speedMs * k + dt; }
  const rate = () => (speedMs > 80 ? speedB / speedMs * 1000 : 0);

  /** the bytes of an address, counted as they come → ArrayBuffer (throws when they don't) */
  async function bytes(url, on) {
    const C = typeof AbortController === 'function' ? new AbortController() : null, t0 = now(); let t = 0, held = 0, fail = null; const stalled = new Promise((_, no) => { fail = no; }), wind = () => { clearTimeout(t); t = setTimeout(() => { fail(new Error('stalled')); if (C) C.abort(); }, STALL_MS); };
    const count = b => { heardAt = now(); if (on) on(b); if (now() - t0 < HERE_MS) held += b; else { line(b + held); held = 0; } };
    if (!active++) since = t0; wind(); stalled.catch(() => {});
    const go = async () => {
      const r = await fetchFn(url, C ? { signal: C.signal } : undefined); if (!r || !r.ok) throw new Error(`no ${r && r.status}`);
      if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); count(b.byteLength || 0); return b; }
      const R = r.body.getReader(), L = []; let n = 0; for (;;) { const { done, value } = await R.read(); if (done) break; wind(); L.push(value); n += value.length; count(value.length); }
      if (L.length === 1 && L[0].byteLength === L[0].buffer.byteLength) return L[0].buffer; const out = new Uint8Array(n); let o = 0; for (const v of L) { out.set(v, o); o += v.length; } return out.buffer;
    };
    try { return await Promise.race([go(), stalled]); } finally { clearTimeout(t); active--; }
  }
  const file = id => { let f = F.get(id); if (!f) F.set(id, f = { id, size: SIZE[id] || 1, got: 0, buf: null, bad: false, p: null }); return f; };
  /** a file, once (what failed is asked for again) → ArrayBuffer or null */
  function get(id, tries = 1) {
    const f = file(id); if (f.buf) return Promise.resolve(f.buf); if (f.p) return f.p;
    const go = async n => { f.got = 0; try { f.buf = await bytes(urlOf(id), b => { f.got = Math.min(f.size, f.got + b); tell(); }); f.got = f.size; f.bad = false; return f.buf; } catch { if (n + 1 < tries) { await new Promise(r => setTimeout(r, BREATH[n] || 1500)); return go(n + 1); } f.bad = true; f.got = 0; return null; } };
    return f.p = go(0).then(b => { f.p = null; tell(); return b; });
  }
  // ---- a model's maths, off the page's thread (a phone that can't: here, in one go)
  let W, seq = 0; const waiting = new Map();
  function worker() {
    if (W !== undefined) return W;
    try { W = new Worker(new URL('./mesh-worker.js', import.meta.url), { type: 'module' }); W.onmessage = e => { const q = waiting.get(e.data.id); waiting.delete(e.data.id); if (q) (e.data.g ? q.ok(e.data.g) : q.no(new Error(e.data.bad))); }; W.onerror = () => { W = null; for (const q of waiting.values()) q.here(); waiting.clear(); }; } catch { W = null; }
    return W;
  }
  async function cookIt(name, buf) {
    if (cookFn) return cookFn(name, buf); const here = async () => (await lazyImport(import('./mesh.js'), './mesh.js')).cook(name, buf), w = worker(); if (!w) return here();
    return new Promise((ok, no) => { const id = ++seq, t = setTimeout(() => { if (waiting.delete(id)) here().then(ok, no); }, 4000), end = f => v => { clearTimeout(t); f(v); }; waiting.set(id, { ok: end(ok), no: end(no), here: () => { clearTimeout(t); here().then(ok, no); } }); w.postMessage({ id, name, buf }); });
  }
  /** a model, its maths done → mesh.js#cook's arrays or null (missing, broken) */
  function model(name, tries = 1) {
    const have = cooked.get(name); if (have) return have;
    const p = get(`glb/${name}`, tries).then(b => (b ? cookIt(name, b) : null)).then(g => { if (g) file(`glb/${name}`).buf = EMPTY; else cooked.delete(name); return g; }, () => { cooked.delete(name); const f = file(`glb/${name}`); f.buf = null; f.bad = true; f.got = 0; return null; });
    cooked.set(name, p); return p;
  }

  const api = {
    get, model, rate, on(f) { subs.add(f); return () => subs.delete(f); }, heardAt: () => heardAt,
    /** a file's bytes for somebody else's reader (sfx.js): counted for the line's speed */
    fetch: async url => { try { const b = await bytes(url); return { ok: true, arrayBuffer: async () => b }; } catch { return { ok: false }; } },
    /** how much of these is here, 0 … 1 */
    share(ids) { let a = 0, b = 0; for (const id of ids) { const f = file(id); a += f.buf ? f.size : f.got; b += f.size; } return b ? a / b : 1; },
    here: id => { const f = F.get(id); return !!(f && f.buf); }, failed: id => { const f = F.get(id); return !!(f && f.bad); },
    /** bytes of a file still to come */
    left: id => { const f = file(id); return f.buf ? 0 : f.size - f.got; },
  };
  return api;
}
const EMPTY = new ArrayBuffer(0);

/** the page's own */
export const feed = createFeed();
/** THE START of a run in this zone: its sky + the leader (all a first frame waits for) */
export const startFiles = (sky = 'night.webp') => [`sky/${sky}`, 'glb/hero-bot'];
/** the game's card is open: the first sky + the leader, then the mothership (the first model a run needs) — kept in the page's memory, nothing decoded */
export async function ahead() { await Promise.all(startFiles().map(id => feed.get(id))); await feed.get('glb/mothership'); }
