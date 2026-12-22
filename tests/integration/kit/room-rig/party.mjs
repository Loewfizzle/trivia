// A PARTY of real phones without a browser (docs/testing.md "THE ROOM RIG"): every phone = a worker thread (phone.mjs) with the REAL js/room.js + js/host.js + PRISM's
// SCORE RUSH on the REAL Firebase SDK; this thread = the database: latency a phone, a signal gap, a dead socket (its onDisconnect runs), transactions refused when stale,
// a deleted room's listeners cancelled, and the few rules the room lives by (your own seat · the host's nodes · a self-claim only over a stale beat). A fast clock (clock.mjs).
import { K, BASE, realNow } from './clock.mjs';
import { Worker } from 'node:worker_threads';
const parts = p => String(p).split('/').filter(Boolean), sleep = ms => new Promise(r => setTimeout(r, ms));
export function createParty({ lat = 60 } = {}) {
  let root = {}; const conns = new Set(), phones = new Map(), refused = [];
  const at = p => parts(p).reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), root) ?? null;
  const sv = (v, old) => { if (v && typeof v === 'object') { if ('.sv' in v) return v['.sv'] === 'timestamp' ? Date.now() : (Number(old) || 0) + Number(v['.sv'].increment || 0); const o = {}; for (const [k, x] of Object.entries(v)) { const y = sv(x, old && old[k]); if (y !== null && y !== undefined) o[k] = y; } return Object.keys(o).length ? o : null; } return v; };
  const put = (p, v0) => { const ks = parts(p), v = sv(v0, at(p)); let o = root; const chain = []; for (const k of ks.slice(0, -1)) { chain.push([o, k]); if (!o[k] || typeof o[k] !== 'object') o[k] = {}; o = o[k]; } const l = ks.at(-1); if (v === null || v === undefined) delete o[l]; else o[l] = structuredClone(v); for (const [q, k] of chain.reverse()) if (q[k] && typeof q[k] === 'object' && !Object.keys(q[k]).length) delete q[k]; };
  /** the rules a room lives by → a reason to refuse, or '' (judged on the whole write: the leaves as they WILL be) */
  function refuse(uid, ws) {
    const will = p => { const w = ws.find(([q]) => q === p); if (w) return w[1]; const up = ws.find(([q]) => p.startsWith(q + '/')); return up ? parts(p.slice(up[0].length)).reduce((o, k) => (o ? o[k] : null), up[1]) ?? null : at(p); };
    for (const [p, v] of ws) {
      const [top, code, a, b] = parts(p); if (top !== 'rooms' || !code) continue;
      const R = at(`rooms/${code}`), host = R && R.meta && R.meta.hostId;
      if (!a) { if (R && host !== uid) return 'the room is not yours'; continue; }
      if (!R || !R.meta) { if (a === 'meta' && !b && v && v.hostId === uid) continue; if (v !== null && !ws.some(([q, x]) => q === `/rooms/${code}/meta` && x)) return `no such room: ${p}`; continue; }
      if (a === 'players' && b) { if (v === null ? b !== uid && host !== uid : b !== uid || (R.kicked && R.kicked[uid])) return `seat ${b}`; continue; }
      if (a === 'presence' && b) { if (b !== uid && host !== uid) return `presence ${b}`; if (v && !will(`/rooms/${code}/players/${b}`)) return `presence without a seat ${b}`; continue; }
      if (a === 'meta' && (b === 'hostId' || (!b && v && v.hostId !== host))) {
        const to = b ? v : v.hostId; if (host === uid) { if (!(R.players && R.players[to])) return `hand-off to nobody ${to}`; continue; }
        if (to !== uid || !(R.players && R.players[uid])) return 'claim for another'; const h = R.presence && R.presence[host];
        if (Date.now() - (R.meta.hostBeat || 0) < 10_000 && R.players[host] && h && h.c) return `claim over a live host (beat ${Date.now() - R.meta.hostBeat} ms)`; continue;
      }
      if (['meta', 'game', 'night', 'kicked'].includes(a) && will(`/rooms/${code}/meta/hostId`) !== uid && host !== uid) return `host only: ${p}`;
      if (['prism', 'prismq', 'prismcall', 'rv', 'gv'].includes(a) && v !== null && host !== uid && !p.split('/').includes(uid)) return `not yours: ${p}`;
    }
    return '';
  }
  class Conn {
    constructor(ph, id) { Object.assign(this, { ph, id, open: true, listens: new Map(), last: new Map(), hist: new Map(), od: [], q: Promise.resolve() }); conns.add(this); setTimeout(() => { if (!this.open) return; ph.w.postMessage({ t: 'up', id }); this.push({ t: 'c', d: { t: 'h', d: { ts: Date.now(), v: '5', h: 'x.local', s: 's' } } }); }, ph.lat); }
    /** the wire keeps its order, a gap holds both ways */
    wire(f) { const due = Date.now() + this.ph.lat / 2; this.q = this.q.then(async () => { const d = due - Date.now(); if (d > 0) await sleep(d); while (this.ph.gap && this.open) await sleep(100); if (this.open) f(); }); }
    push(o) { const s = JSON.stringify(o); this.wire(() => this.ph.w.postMessage({ t: 'in', id: this.id, s })); }
    drop(tell = true) { if (!this.open) return; this.open = false; conns.delete(this); if (tell && !this.ph.dead) this.ph.w.postMessage({ t: 'down', id: this.id }); for (const [p, v, m] of this.od) this.apply(m ? Object.entries(v).map(([k, x]) => [`${p}/${k}`, x]) : [[p, v]], true); }
    tell(p) { const v = at(p), s = JSON.stringify(v); if (this.last.get(p) === s) return; this.last.set(p, s); (this.hist.get(p) || this.hist.set(p, []).get(p)).push([Date.now(), s]); this.push({ t: 'd', d: { a: 'd', b: { p: p.replace(/^\//, ''), d: v } } }); }
    apply(ws, quiet) { ws = ws.map(([p, v]) => ['/' + parts(p).join('/'), v]); const why = refuse(this.ph.uid, ws); if (why) { if (!quiet) refused.push(`${this.ph.uid}: ${why}`); return why; } for (const [p, v] of ws) put(p, v); touched(ws.map(w => w[0])); return ''; }
    recv(s) {
      if (!this.open || !s.startsWith('{')) return; const m = JSON.parse(s); if (m.t !== 'd') return;
      const { r, a, b } = m.d, say = (st, d = {}) => this.push({ t: 'd', d: { r, b: { s: st, d } } });
      if (a === 'q') { const c = parts(b.p)[0] === 'rooms' && parts(b.p)[1]; if (c && !at(`rooms/${c}/meta`) && parts(b.p).length > 2 && this.ph.was === c) return say('permission_denied', 'Permission denied'); this.listens.set(b.p, 1); this.last.delete(b.p); this.tell(b.p); return say('ok'); }
      if (a === 'n') { this.listens.delete(b.p); return say('ok'); }
      if (a === 'g') return say('ok', at(b.p));
      if (a === 'o' || a === 'om') { this.od.push([b.p, b.d, a === 'om']); return say('ok'); }
      if (a === 'oc') { this.od = this.od.filter(x => !(x[0] + '/').startsWith(b.p + '/')); return say('ok'); }
      if (a === 'p' || a === 'm') {
        if (a === 'p' && b.h !== undefined) { const H = this.hist.get(b.p) || [], cut = Date.now() - this.ph.lat, known = H.filter(x => x[0] <= cut).at(-1), cur = JSON.stringify(at(b.p)); if ((known ? known[1] : 'null') !== cur) return say('datastale', 'Transaction hash does not match'); }
        return this.apply(a === 'p' ? [[b.p, b.d]] : Object.entries(b.d).map(([k, v]) => [`${b.p}/${k}`, v])) ? say('permission_denied', 'Permission denied') : say('ok');
      }
      say('ok');
    }
  }
  function touched(ps) {
    for (const c of conns) for (const p of [...c.listens.keys()]) {
      const A = '/' + parts(p).join('/') + '/'; if (!ps.some(q => A.startsWith(q + '/') || (q + '/').startsWith(A))) continue;
      const code = parts(p)[0] === 'rooms' && parts(p)[1]; if (code && parts(p).length > 2 && !at(`rooms/${code}/meta`)) { c.listens.delete(p); c.push({ t: 'd', d: { a: 'c', b: { p: p.replace(/^\//, '') } } }); continue; }   // (a deleted room: its listeners are cancelled)
      c.tell(p);
    }
  }
  /** a phone (again): `store` = what it remembers (a reload) */
  async function phone(uid, store = null) {
    const ph = { uid, lat, gap: false, dead: false, seq: 0, wait: new Map(), socks: new Map() }; phones.set(uid, ph);
    ph.w = new Worker(new URL('./phone.mjs', import.meta.url), { workerData: { uid, name: uid.toUpperCase(), store }, env: { ...process.env, RIG_BASE: String(BASE), RIG_SPEED: String(K) } });
    const up = new Promise((ok, no) => { ph.w.on('message', m => {
      if (m.t === 'ready') return ok(); if (m.t === 'open') { ph.socks.set(m.id, new Conn(ph, m.id)); return; }
      const c = ph.socks.get(m.id); if (m.t === 'send') { if (c) c.wire(() => c.recv(m.s)); return; } if (m.t === 'close') { if (c) c.drop(false); return; }
      if (m.t === 'done') { const f = ph.wait.get(m.n); ph.wait.delete(m.n); if (f) f(m.err ? { err: m.err } : { v: m.v }); }
    }); ph.w.on('error', e => { ph.broke = String(e && (e.stack || e.message)).slice(0, 600); no(e); }); });
    await up; ph.do = (what, a) => new Promise(r => { const n = ++ph.seq; ph.wait.set(n, r); ph.w.postMessage({ do: what, a, n }); setTimeout(() => { if (ph.wait.delete(n)) r({ err: 'NO ANSWER (60 s)' }); }, 60_000); });
    return ph;
  }
  const cutLine = ph => { for (const c of ph.socks.values()) c.drop(); };
  const kill = async ph => { ph.dead = true; for (const c of ph.socks.values()) c.drop(false); for (const f of ph.wait.values()) f({ err: 'dead' }); ph.wait.clear(); await ph.w.terminate(); };
  return { at, put: (p, v) => { put(p, v); touched(['/' + parts(p).join('/')]); }, phones, phone, cutLine, kill, sleep, refused, realNow, stop: () => Promise.all([...phones.values()].map(p => (p.dead ? null : kill(p)))) };
}
