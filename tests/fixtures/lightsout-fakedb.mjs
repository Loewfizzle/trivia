// LIGHTS OUT — A DATABASE IN MEMORY, WITH A LATENCY (P1 — the unit tests' half of docs/lightsout.md "THE NET"). The lockstep net
// (js/games/lightsout/net.js) takes a `db` adapter; this is one that needs no Firebase: ONE tree, a virtual clock, and for every client
// its own way up + down (ms, a function — a fixed delay, a jitter, a spike). Writes reach the "server" in each client's own send order
// and are applied in arrival order under THE SAME LIMITS database.rules.json sets on lo/{match} (a seat with the counter, the stamp
// once, a chunk once + never where an idle marker is, an idle marker once + only after 3 s of that seat's silence + never where a chunk
// is, own seat only). Everything a listener hears arrives in server order, each client's own delay later. Deterministic: no real time.
import { NET } from '../../js/games/lightsout/tuning.js';

const clone = v => (v === null || typeof v !== 'object' ? v : JSON.parse(JSON.stringify(v)));
const TS = { '.sv': 'timestamp' };

export function createFakeDb({ start = 1_700_000_000_000 } = {}) {
  let now = start, seq = 0;
  const tree = {}, heap = [], clients = [];
  const push = (at, fn) => { heap.push({ at, seq: seq++, fn }); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p].at < heap[i].at || (heap[p].at === heap[i].at && heap[p].seq < heap[i].seq)) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const less = (a, b) => a.at < b.at || (a.at === b.at && a.seq < b.seq);
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < heap.length && less(heap[l], heap[m])) m = l; if (r < heap.length && less(heap[r], heap[m])) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const read = path => { let n = tree; for (const k of path.split('/')) { if (n === null || typeof n !== 'object' || !(k in n)) return null; n = n[k]; } return n; };
  const put = (path, v) => { const ks = path.split('/'); let n = tree; for (let i = 0; i < ks.length - 1; i++) { if (typeof n[ks[i]] !== 'object' || n[ks[i]] === null) n[ks[i]] = {}; n = n[ks[i]]; } if (v === null) delete n[ks[ks.length - 1]]; else n[ks[ks.length - 1]] = v; };

  /** database.rules.json's lo/{match} limits, in JavaScript (the real ones are proven by tests/integration/rules.test.mjs) */
  function allowed(uid, path, v, patch) {
    const m = /^lo\/([a-z0-9]{3,16})\/(.+)$/.exec(path);
    if (!m) return false;
    const root = `lo/${m[1]}`, rest = m[2].split('/'), seatOf = u => read(`${root}/seat/${u}`), t0 = read(`${root}/t0`), old = read(path);
    const mine = s => seatOf(uid) === s;
    const at = p => (patch && p in patch ? patch[p] : read(p));
    switch (rest[0]) {
      case 'meta': return old === null && v && v.host === uid && Number.isInteger(v.seed) && v.d >= NET.roomDelayMin && v.d <= NET.delayMax;
      case 'n': { const cur = Number(read(`${root}/n`)) || 0; return t0 === null && v === cur + 1 && v <= NET.maxSeats && at(`${root}/seat/${uid}`) === String(cur) && read(`${root}/seat/${uid}`) === null; }
      case 'seat': { const cur = Number(read(`${root}/n`)) || 0; return rest[1] === uid && old === null && t0 === null && read(`${root}/meta`) !== null && v === String(cur) && at(`${root}/n`) === cur + 1; }
      case 't0': return old === null && v === now && (seatOf(uid) !== null || read(`${root}/meta/host`) === uid) && (Number(read(`${root}/n`)) || 0) >= 1;
      case 'in': return rest.length === 3 && mine(rest[1]) && old === null && typeof t0 === 'number' && now < t0 + NET.lifeMs && /^([02468]|[1-9][0-9]{0,3}[02468])$/.test(rest[2]) && /^[0-9a-f]{4}[0-3]?$/.test(v) && read(`${root}/idle/${rest[1]}/${rest[2]}`) === null;
      case 'hb': return mine(rest[1]) && typeof t0 === 'number' && v === now;
      case 'wake': return mine(rest[1]) && typeof t0 === 'number' && v === now;
      case 'idle': {
        const hb = read(`${root}/hb/${rest[1]}`);
        return rest.length === 3 && old === null && v === now && seatOf(uid) !== null && !mine(rest[1]) && /^[0-3]$/.test(rest[1]) && typeof t0 === 'number' && /^([02468]|[1-9][0-9]{0,3}[02468])$/.test(rest[2])
          && read(`${root}/in/${rest[1]}/${rest[2]}`) === null && (typeof hb === 'number' ? hb : t0 + NET.leadMs) < now - NET.idleMs;
      }
      case 'h': return rest.length === 3 && mine(rest[1]) && old === null && typeof v === 'number';
      case 'e': return rest.length === 2 && mine(rest[1]) && old === null && v && typeof v.t === 'number' && typeof v.h === 'number' && typeof v.w === 'number';
      default: return false;
    }
  }
  const stats = { writes: 0, refused: 0, down: 0 };
  /** a write at the server: all of it or none (a multi-path update is atomic) → true = applied */
  function apply(uid, writes) {
    const patch = {};
    for (const [p, v] of writes) patch[p] = v === TS ? now : v;
    stats.writes++;
    for (const p in patch) if (!allowed(uid, p, patch[p], patch)) { stats.refused++; return false; }
    for (const p in patch) {
      const fresh = read(p) === null;
      put(p, patch[p]);
      for (const c of clients) for (const l of c.listens) {
        if (l.kind === 'value') { if (p === l.path || p.startsWith(`${l.path}/`)) c.deliver(() => l.cb(clone(read(l.path)))); }
        else if (fresh && p.startsWith(`${l.path}/`) && !p.slice(l.path.length + 1).includes('/')) { const k = p.slice(l.path.length + 1), v = clone(patch[p]); c.deliver(() => l.cb(k, v)); }
      }
    }
    return true;
  }

  /**
   * a client: its uid, its way up + down (ms — numbers or functions of the virtual time), its clock's error (ms). → the `db` adapter
   * net.js takes, + kill() (the phone vanishes: nothing more goes out or comes in) + perf()
   */
  function client(uid, { up = 40, down = 40, skew = 0 } = {}) {
    const lat = f => Math.max(0, typeof f === 'function' ? f(now - start) : f);
    let lastUp = 0, lastDown = 0, dead = false;
    const c = {
      uid, listens: [],
      /** server → this client, in order */
      deliver(fn) { if (dead) return; const at = Math.max(lastDown, now + lat(down)); lastDown = at; stats.down++; push(at, () => { if (!dead) fn(); }); },
    };
    /** this client → the server, in its own send order → a promise settled when the answer is back */
    const send = work => new Promise((res, rej) => {
      if (dead) return;
      const at = Math.max(lastUp, now + lat(up)); lastUp = at;
      push(at, () => { if (dead) return; let out, ok = true; try { out = work(); } catch { ok = false; } c.deliver(() => (ok && out !== false ? res(out) : rej(new Error('PERMISSION_DENIED')))); });
    });
    clients.push(c);
    const listen = (kind, path, cb) => {
      const l = { kind, path, cb };
      send(() => {
        c.listens.push(l);
        const v = read(path);
        if (kind === 'value') { const snap = clone(v); c.deliver(() => cb(snap)); }
        else if (v && typeof v === 'object') { const ks = Object.keys(v); for (const k of kind === 'last' ? ks.slice(-1) : ks) { const val = clone(v[k]); c.deliver(() => cb(k, val)); } }
        return true;
      }).catch(() => {});
      return () => { const i = c.listens.indexOf(l); if (i >= 0) c.listens.splice(i, 1); };
    };
    return {
      TS,
      now: () => now + skew,
      perf: () => now - start,
      expect() {},
      get: path => send(() => clone(read(path))),
      set: (path, v) => send(() => apply(uid, [[path, v]])),
      update: (path, patch) => send(() => apply(uid, Object.keys(patch).map(k => [`${path}/${k}`, patch[k]]))),
      stamp: path => send(() => read(path) === null && apply(uid, [[path, TS]])),
      onAdded: (path, cb) => listen('added', path, cb),
      onLast: (path, cb) => listen('last', path, cb),
      onValue: (path, cb) => listen('value', path, cb),
      kill() { dead = true; c.listens.length = 0; },
      alive: () => !dead,
    };
  }

  return {
    client, tree, stats,
    now: () => now,
    /** the tree as a read from the real database would hand it (a copy) */
    read: path => clone(read(path)),
    /** the virtual clock moves `ms` on; everything due on the way happens in order. Promises settle between events. */
    async run(ms) {
      const end = now + ms;
      for (;;) {
        await new Promise(setImmediate);   // (every promise an event settled runs before the next event)
        if (!heap.length || heap[0].at > end) break;
        const e = pop();
        if (e.at > now) now = e.at;
        e.fn();
      }
      now = end;
    },
  };
}

/**
 * A ROOM ON THE FAKE DATABASE: `players` phones (each { up, down, skew, skill, watch }) host + seat + start a match and pump every 16 ms
 * of virtual time. → { db, nets, dbs, uids, match, run(ms), runUntil(fn, maxMs), kill(i), join(i, opts) }
 */
import { createNet, hostMatch, takeSeat, startMatch } from '../../js/games/lightsout/net.js';
import { botInput, botMemory } from '../../js/games/lightsout/bot.js';
import { STOP_BYTE } from '../../js/games/lightsout/engine.js';
export async function createRoom({ players = [{}, {}], seed = 12345, delay = 4, match = 'testm', rollback = 0, lab = 0 } = {}) {
  // (`lab` = THE LAB's switches — engine.js#labOf: GOD keeps a room alive however the game is balanced, where a test is about the NET, not the run)
  const db = createFakeDb(), nets = [], dbs = [], uids = [], events = [], alive = [];
  const mk = (i, o = {}) => {
    const uid = uids[i] || (uids[i] = `uid${i}`), d = db.client(uid, o), mem = botMemory();
    // (`rollback` = the room's window, a player's own `rollback` overrides it: 0 = plain lockstep — P1's tests; P2's pass NET.rollback.
    //  `ownDelay` / `spike` = the lab's switches. A bot reads THE PICTURE's world, like a thumb would: L.P — the confirmed one without rollback)
    const net = createNet({ db: d, match, uid, watch: !!o.watch, perf: d.perf, bendAt: o.bendAt === undefined ? -1 : o.bendAt,
      rollback: o.rollback === undefined ? rollback : o.rollback, ownDelay: o.ownDelay || 0, spike: o.spike || 0, spikeSeed: o.spikeSeed || i + 1,
      input: () => (net.L && net.stats.me >= 0 ? botInput(net.L.P, net.stats.me, mem, o.skill === undefined ? 2 : o.skill) : STOP_BYTE),
      onEvent: (name, data) => events.push({ i, name, data, at: db.now() }) });
    dbs[i] = d; nets[i] = net; alive[i] = true;
    return net;
  };
  // (`sleep[i]` > the clock: that phone's timer is asleep — it pumps nothing until then: the THROTTLED case)
  const sleep = [];
  const tick = async ms => { await db.run(ms); for (let i = 0; i < nets.length; i++) if (alive[i] && !(sleep[i] > db.now())) nets[i].pump(); };
  const run = async ms => { for (let t = 0; t < ms; t += 16) await tick(16); };
  const runUntil = async (fn, maxMs = 600_000) => { for (let t = 0; t < maxMs; t += 16) { await tick(16); if (fn()) return true; } return false; };
  for (let i = 0; i < players.length; i++) mk(i, players[i]);
  const p0 = hostMatch(dbs[0], match, uids[0], { seed, delay, lab });
  await db.run(500); await p0;
  for (let i = 0; i < players.length; i++) {
    if (players[i].watch || players[i].late) continue;
    const p = takeSeat(dbs[i], match, uids[i]); await db.run(1500); await p;
  }
  for (let i = 0; i < players.length; i++) if (!players[i].late) nets[i].start();
  await db.run(500);
  const ps = startMatch(dbs[0], match); await db.run(500); await ps;
  return { db, nets, dbs, uids, events, match, run, runUntil,
    /** phone i's timer sleeps for `ms` (nothing pumped) */
    nap(i, ms) { sleep[i] = db.now() + ms; },
    /** the phone vanishes (no more writes, no more reads) */
    kill(i) { alive[i] = false; dbs[i].kill(); nets[i].close(); },
    /** a fresh phone for seat i's account (a refresh) — or a late spectator */
    join(i, o = {}) { const net = mk(i, o); net.start(); return net; } };
}
