// an in-process Realtime Database (no sockets, no network): the real SDK's WebSocket is replaced by this object.
import { createRequire } from 'node:module';
const R = new URL('../../package.json', import.meta.url);
const req = createRequire(R);
const faye = createRequire(req.resolve('@firebase/database'))('faye-websocket');
export const S = { root: {}, lat: 40, conns: new Set(), frames: [], refuseRead: () => false, refuseWrite: () => false, up: true, hold: false, held: [] };
/** a signal gap: nothing passes either way, then TCP delivers it all */
export const gap = on => { S.hold = on; if (!on) { const h = S.held; S.held = []; h.forEach(f => f()); } };
/** the socket itself dies (the SDK reconnects by itself) */
export const cut = () => [...S.conns].forEach(c => c.drop());
const parts = p => p.split('/').filter(Boolean);
export const at = p => parts(p).reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), S.root) ?? null;
const sv = (v, old) => { if (Array.isArray(v)) return v.length ? v.map((x, i) => sv(x, old && old[i]) ?? null) : null; if (v && typeof v === 'object') { if ('.sv' in v) return v['.sv'] === 'timestamp' ? Date.now() : (Number(old) || 0) + v['.sv'].increment; const o = {}; for (const k in v) { const x = sv(v[k], old && old[k]); if (x !== null && x !== undefined) o[k] = x; } return Object.keys(o).length ? o : null; } return v; };
export function put(p, v) {
  const ks = parts(p); v = sv(v, at(p));
  if (!ks.length) { S.root = v || {}; return; }
  let o = S.root; const chain = [];
  for (const k of ks.slice(0, -1)) { chain.push([o, k]); if (!o[k] || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }
  const last = ks.at(-1);
  if (v === null || v === undefined) delete o[last]; else o[last] = structuredClone(v);
  for (const [q, k] of chain.reverse()) if (q[k] && typeof q[k] === 'object' && !Object.keys(q[k]).length) delete q[k];
}
/** a write by the server / another phone: every listener hears it after the latency */
export function write(p, v) { const ks = v && v.__multi ? Object.entries(v.__multi).map(([k, x]) => [`${p}/${k}`, x]) : [[p, v]]; for (const [q, x] of ks) put(q, x); touched(ks.map(k => k[0])); }
function touched(ps) { for (const c of S.conns) c.notify(ps); }
class Client {
  constructor() {
    this.listens = new Map(); this.open = true; this.last = new Map();
    if (!S.up) { setTimeout(() => this.drop(), 5); return; }
    S.conns.add(this);
    setTimeout(() => { if (this.onopen) this.onopen(); this.push({ t: 'c', d: { t: 'h', d: { ts: Date.now(), v: '5', h: 'x.local', s: 's' } } }); }, 1);
  }
  push(o) { if (S.hold) { S.held.push(() => this.push(o)); return; } const s = JSON.stringify(o); setTimeout(() => { if (this.open && !this.mute && this.onmessage) this.onmessage({ data: s }); }, S.lat / 2); }
  drop() { if (!this.open) return; this.open = false; S.conns.delete(this); if (this.onclose) this.onclose(); }
  close() { this.open = false; S.conns.delete(this); }
  notify(ps) { for (const p of this.listens.keys()) if (ps.some(q => { const a = '/' + parts(p).join('/') + '/', b = '/' + parts(q).join('/') + '/'; return a.startsWith(b) || b.startsWith(a); })) { const v = JSON.stringify(at(p)); if (this.last.get(p) !== v) { this.last.set(p, v); this.push({ t: 'd', d: { a: 'd', b: { p: p.replace(/^\//, ''), d: JSON.parse(v) } } }); } } }
  send(s) { if (S.hold) { S.held.push(() => this.send(s)); return; } setTimeout(() => this.recv(s), S.lat / 2); }
  recv(s) {
    if (!this.open || this.mute || !s.startsWith('{')) return;
    const m = JSON.parse(s); if (m.t !== 'd') return;
    const { r, a, b } = m.d, ok = (d = {}) => this.push({ t: 'd', d: { r, b: { s: 'ok', d } } }), no = () => this.push({ t: 'd', d: { r, b: { s: 'permission_denied', d: 'Permission denied' } } });
    S.frames.push({ t: Date.now(), a, p: b && b.p, d: b && b.d });
    if (a === 'q') { if (S.refuseRead(b.p)) { S.frames.push({ a: 'REFUSED-READ', p: b.p }); return no(); } this.listens.set(b.p, 1); const v = at(b.p); this.last.set(b.p, JSON.stringify(v)); this.push({ t: 'd', d: { a: 'd', b: { p: b.p.replace(/^\//, ''), d: v } } }); return ok(); }
    if (a === 'n') { this.listens.delete(b.p); return ok(); }
    if (a === 'g') { if (S.refuseRead(b.p)) return no(); return ok(at(b.p)); }
    if (a === 'p') { if (S.refuseWrite(b.p, b.d)) return no(); if (b.h !== undefined && b.h !== '' && false) return no(); put(b.p, b.d); touched([b.p]); return ok(); }
    if (a === 'm') { if (S.refuseWrite(b.p, b.d)) return no(); const ks = Object.entries(b.d).map(([k, v]) => [`${b.p}/${k}`, v]); for (const [q, v] of ks) put(q, v); touched(ks.map(k => k[0])); return ok(); }
    ok();
  }
}
if (!globalThis.__rigSrv) faye.Client = Client;   // (a PARTY's phone brings its own socket — phone.mjs)
