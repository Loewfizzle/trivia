// LIGHTS OUT — THE LAB's LOCAL RUN (P4 — docs/lightsout.md "THE LAB"): PRACTICE / `?local=1` / `?wave=N` / `?god=1`. The SAME net.js + the
// same lockstep + the same engine, over ONE tree in this page's memory instead of the database: nothing leaves the phone, so a run with
// THE LAB's switches on (a jump to a wave, GOD) can never reach the server, let alone THE BOARD — the real database's rules refuse the
// `meta.lab` field anyway, and the server's judge answers 'lab' for any tree that carries one.
//   createLocalDb()            → { client() → the `db` adapter net.js takes (the eight calls + remove), tree }
//   localBot(local, id, opt)   → a bot shaped like the lab's worker bots ({ w: { postMessage, terminate }, … }) — its own net.js client
//                                on the same tree, pumped by the page's loop (`pump()`); it plays through the bot brain like any bot.
// The few limits the net's own logic leans on are kept (a chunk / a hash / an end / an idle marker is written ONCE; a chunk never where a
// marker is, and the other way round); everything else the real rules check is proven on the real rules (tests/integration/rules.test.mjs).
import { createNet, takeSeat } from './net.js';
import { botInput, botMemory } from './bot.js';
import { STOP_BYTE } from './engine.js';

const clone = v => (v === null || typeof v !== 'object' ? v : JSON.parse(JSON.stringify(v)));
const TS = Object.freeze({ '.sv': 'timestamp' });

export function createLocalDb() {
  const tree = {}, listens = new Set();
  const read = path => { let n = tree; for (const k of path.split('/')) { if (n === null || typeof n !== 'object' || !(k in n)) return null; n = n[k]; } return n; };
  const put = (path, v) => { const ks = path.split('/'); let n = tree; for (let i = 0; i < ks.length - 1; i++) { if (typeof n[ks[i]] !== 'object' || n[ks[i]] === null) n[ks[i]] = {}; n = n[ks[i]]; } if (v === null) delete n[ks[ks.length - 1]]; else n[ks[ks.length - 1]] = v; };
  const later = fn => Promise.resolve().then(fn);
  /** written once: a chunk, a hash, an end, an idle marker — and a chunk / a marker never at the other's key; A SEAT IS TAKEN WITH THE COUNTER
   *  (the counter goes up by one, the seat is that number, a uid sits once): two bots asking at once never get the same seat */
  function allowed(path, v) {
    const q = /^(lo\/[a-z0-9]{3,16})\/(n|seat\/[^/]+)$/.exec(path);
    if (q) { const cur = Number(read(`${q[1]}/n`)) || 0; return q[2] === 'n' ? v === cur + 1 : read(path) === null && v === String(cur); }
    const m = /^lo\/[a-z0-9]{3,16}\/(in|idle|h|e)\/(.+)$/.exec(path);
    if (!m || v === null) return true;
    if (read(path) !== null) return false;
    if (m[1] === 'in') return read(path.replace('/in/', '/idle/')) === null;
    if (m[1] === 'idle') return read(path.replace('/idle/', '/in/')) === null;
    return true;
  }
  /** all of it or none → true = applied; every listener hears it a moment later, in order */
  function apply(writes) {
    for (const [p, v] of writes) if (!allowed(p, v)) return false;
    const now = Date.now();
    for (const [p, raw] of writes) {
      const v = raw === TS ? now : raw, fresh = read(p) === null;
      put(p, clone(v));
      for (const l of listens) {
        if (l.kind === 'value') { if (p === l.path || p.startsWith(`${l.path}/`) || l.path.startsWith(`${p}/`)) later(() => { if (listens.has(l)) l.cb(clone(read(l.path))); }); }
        else if (fresh && v !== null && p.startsWith(`${l.path}/`) && !p.slice(l.path.length + 1).includes('/')) { const k = p.slice(l.path.length + 1), val = clone(v); later(() => { if (listens.has(l)) l.cb(k, val); }); }
      }
    }
    return true;
  }
  const answer = ok => new Promise((res, rej) => later(() => (ok ? res() : rej(new Error('PERMISSION_DENIED')))));
  function listen(kind, path, cb) {
    const l = { kind, path, cb };
    listens.add(l);
    const v = read(path);
    if (kind === 'value') { const snap = clone(v); later(() => { if (listens.has(l)) cb(snap); }); }
    else if (v && typeof v === 'object') { const ks = Object.keys(v); for (const k of kind === 'last' ? ks.slice(-1) : ks) { const val = clone(v[k]); later(() => { if (listens.has(l)) cb(k, val); }); } }
    return () => listens.delete(l);
  }
  const client = () => ({
    TS, local: true,
    now: () => Date.now(),
    expect() {},
    get: path => new Promise(res => later(() => res(clone(read(path))))),
    set: (path, v) => answer(apply([[path, v]])),
    update: (path, patch) => answer(apply(Object.keys(patch).map(k => [`${path}/${k}`, patch[k]]))),
    remove: path => answer(apply([[path, null]])),
    stamp: path => answer(read(path) === null && apply([[path, TS]])),
    onAdded: (path, cb) => listen('added', path, cb),
    onLast: (path, cb) => listen('last', path, cb),
    onValue: (path, cb) => listen('value', path, cb),
  });
  return { client, tree, read: path => clone(read(path)) };
}

/** a local bot: the worker bot's shape (lab.js treats both alike), its net pumped by the page */
export function localBot(local, id, { skill = 2, rollback = 0, profile = 'decent', onMessage = () => {} } = {}) {
  const db = local.client(), uid = `bot${id}`, mem = botMemory(-1, profile, id);   // (P5: a person's bot — it reads its cards a few seconds)
  let net = null, lvl = skill, asleep = false, dead = false;
  const snapshot = () => {
    if (!net) return null;
    const s = net.stats;
    return { ...s, liveMs: s.liveMs(), rtt: Array.from(s.rtt.raw()), ack: Array.from(s.ack.raw()), rb: s.rb ? { n: s.rb.n, ticks: s.rb.ticks, deepest: s.rb.deepest, depth: Array.from(s.rb.depth) } : { n: 0, ticks: 0, deepest: 0, depth: [] },
      hash: net.L ? net.L.hash() : 0, wave: net.L ? net.L.S.wave : 0, mode: net.L && s.me >= 0 ? net.L.mode[s.me] : 0, meter: { up: 0, upN: 0, down: 0, downN: 0 } };
  };
  const say = (ev, more) => { if (!dead) onMessage({ data: { ev, ...more } }); };
  async function play(match) {
    if (net) { net.close(); net = null; }
    const seat = await takeSeat(db, match, uid);
    say('seat', { seat, uid });
    if (seat < 0) return;
    net = createNet({ db, match, uid, rollback, input: () => (net && net.L && net.stats.me >= 0 ? botInput(net.L.P, net.stats.me, mem, lvl) : STOP_BYTE),
      onEvent: (name, data) => say('event', { name, data: name === 'over' ? { ...data, stats: snapshot() } : data }) });
    await net.start();
  }
  const b = {
    id, uid, seat: -1, stats: null, over: null, ready: true, local: true,
    pump() { if (net && !asleep && !dead) { net.pump(); b.stats = snapshot(); } },
    w: {
      postMessage(m) {
        if (m.cmd === 'play') play(m.match).catch(err => say('error', { message: String(err && err.message || err) }));
        else if (m.cmd === 'skill') lvl = m.skill;
        else if (m.cmd === 'drop') { asleep = true; if (m.back > 0) setTimeout(() => { asleep = false; }, m.back); }
      },
      terminate() { dead = true; if (net) { net.close(); net = null; } },
    },
  };
  return b;
}
