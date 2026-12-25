// HOLD'EM (HE2) — FULL MATCHES THROUGH THE SERVER DEALER, on the emulators (database :9000 + auth :9099):
//   cd tests/integration && npm run emulators        (another terminal; Java)
//   node --test holdem-server.test.mjs               (≈ 1–2 min; run it ALONE — it loads the real rules into the dealer's namespace)
// The REAL api handler's work (api/_lib/holdem-store.js#holdemAction — what POST /api/report { holdem } runs after the token check; one
// HTTP test goes through the handler with real emulator ID tokens) driven by 2–8 fake signed-in phones, a SEEDED "server rng" + a test
// clock (emulator-only hooks: production stays crypto + Date.now()). THE LEAK SCAN: at every step, everything phone B is ALLOWED to read
// (the rules, read AS B through @firebase/rules-unit-testing) is deep-scanned for another seat's unshown cards + every undealt card.
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.MATCH_GAP_MS = '0';
process.env.BOARD_MIN_MATCHES = '1';
process.env.ADMIN_PIDS = '';

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK: this suite waits while a timing run holds the machine)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { deleteApp } from 'firebase-admin/app';
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing';
import { ref as cref, get as cget } from 'firebase/database';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { ApiError } from '../../api/_lib/http.js';
import { holdemAction, startOpen, setTestRng, setTestClock, forgetHoldemBudgets, CALLS, wireStats } from '../../api/_lib/holdem-store.js';
import { PAUSE } from '../../api/_lib/holdem-dealer.js';
import reportHandler, { processReport } from '../../api/report.js';
import { profileAction } from '../../api/profile.js';
import { legalActions } from '../../js/games/holdem/table.js';
import { publicView } from '../../js/games/holdem/views.js';
import { GAMES } from '../../js/config.js';
import { fromWire } from '../../js/games/holdem/wire.js';
import { SHOT_MS, BANK_MS } from '../../js/games/holdem/structure.js';
import { decide } from '../fixtures/holdem-bots.mjs';
import { rngFrom } from '../../js/core/rng.js';
import { boardQuery, ROW_KEYS } from '../../api/board.js';
import { adminAction } from '../../api/admin.js';
import { syncBoards, clearBoardCache } from '../../api/_lib/lb.js';
import { tieOf, tieSort } from '../../js/core/boards.js';
import { weekKey } from '../../js/core/week.js';

const rules = readFileSync(fileURLToPath(new URL('../../database.rules.json', import.meta.url)), 'utf8');
const NS = `${process.env.GCLOUD_PROJECT}-default-rtdb`;      // the namespace the server (fb.js) writes
let env;
let clock = Date.UTC(2026, 10, 10, 23, 0, 0);
const COST = { calls: 0, cpu: 0, wall: 0, hands: 0, byOp: {}, pub: 0, rec: 0, hole: 0, n: 0 };

before(async () => {
  env = await initializeTestEnvironment({ projectId: NS, database: { rules, host: '127.0.0.1', port: Number(process.env.FIREBASE_DATABASE_EMULATOR_HOST.split(':')[1]) } });
  setTestClock(() => clock);
  await ref('/').update(Object.fromEntries(['hrec', 'hole', 'rooms', 'results', 'rl', 'profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'lb', 'seats', 'members', 'audit'].map(n => [n, null])));
});
after(async () => {
  setTestRng(null); setTestClock(null);
  if (COST.calls) {
    const per = Object.entries(COST.byOp).map(([k, v]) => `${k} ${v.n} × ${(v.cpu / v.n).toFixed(2)} ms`).join(' · ');
    if (wireStats.length) {
      // (HE3 — THE LEAN WIRE: what one publish costs every listening phone, by the move it carried — the median diff vs the old whole view)
      const med = a => { const v = a.slice().sort((x, y) => x - y); return v[Math.floor(v.length / 2)] || 0; };
      const only = k => wireStats.filter(w => !w.whole && w.kinds.includes(k) && (k === 'dealt' || !w.kinds.includes('dealt')) && (['street', 'dealt', 'pot'].includes(k) || (!w.kinds.includes('street') && !w.kinds.includes('pot'))));
      const rows = ['folded', 'checked', 'called', 'raised', 'street', 'pot', 'dealt'].map(k => { const w = only(k); return `${k} ${med(w.map(x => x.full))} → ${med(w.map(x => x.diff))} B (${w.length})`; });
      const all = wireStats.filter(w => !w.whole);
      console.log(`# holdem wire (a publish, median): ${rows.join(' · ')} — all ${all.length}: ${Math.round(all.reduce((s, w) => s + w.full, 0) / all.length)} → ${Math.round(all.reduce((s, w) => s + w.diff, 0) / all.length)} B average; whole writes ${wireStats.length - all.length}`);
    }
    if (COST.n) console.log(`# holdem bytes: the public view ${Math.round(COST.pub / COST.n)} B, the record ${Math.round(COST.rec / COST.n)} B, a seat's private node ${Math.round(COST.hole / COST.n)} B (averages over ${COST.n} steps)`);
    console.log(`# holdem cost: ${COST.calls} calls over ${COST.hands} hands (${(COST.calls / Math.max(1, COST.hands)).toFixed(1)} a hand), CPU ${(COST.cpu / COST.calls).toFixed(2)} ms a call (wall ${(COST.wall / COST.calls).toFixed(1)} ms on the emulator) — ${per}`);
  }
  await env.cleanup();
  await deleteApp(fb().app);
});

const asPhone = uid => env.authenticatedContext(uid).database();
const phoneRead = async (uid, path) => (await cget(cref(asPhone(uid), path))).val();
let codeN = 0;
const nextCode = () => { codeN++; return `H${'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(codeN / 24) % 24]}${'ABCDEFGHJKLMNPQRSTUVWXYZ'[codeN % 24]}E`; };

/** every string anywhere in a value — a JSON string is opened and scanned too (the public view travels as one) */
function strings(v, out = []) {
  if (typeof v === 'string') {
    if (v.startsWith('{') || v.startsWith('[')) { try { strings(JSON.parse(v), out); return out; } catch { /* plain text */ } }
    out.push(v);
  } else if (Array.isArray(v)) v.forEach(x => strings(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { out.push(k); strings(x, out); }
  return out;
}

class Table {
  constructor(uids, { seed = 'he2', styles = {}, host } = {}) {
    this.code = nextCode();
    this.uids = uids;
    this.host = host || uids[0];
    this.styles = styles;
    this.brains = {};
    this.calls = 0;
    this.scans = 0;
    this.gone = new Set();                       // players who left the room: their seat is run by the clock
    this.cost = true;
    setTestRng(rngFrom(`${seed}:server`));
    this.rng = rngFrom(`${seed}:phones`);
  }
  async seed(extra = []) {
    const players = {};
    [...this.uids, ...extra].forEach((u, i) => { players[u] = { name: u.toUpperCase(), color: 'cyan', avatar: 'bolt', joinedAt: i }; });
    await ref(`rooms/${this.code}`).set({ meta: { hostId: this.host, status: 'playing', createdAt: clock, activeAt: clock }, players });
    return this;
  }
  /** one call as `uid` — the ApiError's status + code + extra come back as data */
  async call(uid, body) {
    const c0 = process.cpuUsage(), w0 = performance.now();
    let out;
    try { out = await holdemAction(uid, { room: this.code, ...body }, clock); } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      out = { error: e.code, status: e.status, message: e.message, ...(e.extra || {}) };
    }
    const c = process.cpuUsage(c0), ms = (c.user + c.system) / 1000;
    this.calls++;
    if (!this.cost) return out;
    COST.calls++; COST.cpu += ms; COST.wall += performance.now() - w0;
    const k = body.holdem;
    (COST.byOp[k] ||= { n: 0, cpu: 0 }).n++; COST.byOp[k].cpu += ms;
    return out;
  }
  async pub() { return fromWire(await val(`rooms/${this.code}/holdem`)); }
  async rec() { const v = await val(`hrec/${this.code}`); return v ? JSON.parse(v.j) : null; }
  async hole(uid) { return val(`hole/${this.code}/${uid}`); }
  brain(id) { return (this.brains[id] ||= rngFrom(`brain:${id}`)); }

  /** THE LEAK SCAN as `who`: the whole room tree + their own private node (all the rules let them read) vs every hidden card */
  async leakScan(who, { forbidden = false } = {}) {
    const rec = await this.rec();
    if (!rec) return;
    const t = rec.m.table;
    const hidden = new Set([...t.deck, ...t.seats.filter(x => x.id !== who && !x.shown).flatMap(x => x.cards)]);
    const mineCards = new Set((t.seats.find(x => x.id === who) || {}).cards || []);
    const room = await phoneRead(who, `rooms/${this.code}`);
    const own = await phoneRead(who, `hole/${this.code}/${who}`);
    // (the public view keeps the last events — an earlier hand's SHOWN cards were legally shown then and are back in this hand's deck:
    //  this hand's events + everything else are scanned against this hand's hidden cards)
    if (room && room.holdem) {
      const pub = fromWire(room.holdem);
      pub.ev = pub.ev.filter(e => e.hand === t.hand);
      room.holdem = pub;
    }
    for (const s of strings(room)) assert.ok(!hidden.has(s), `${who} can read the hidden card ${s} in the room (hand ${t.hand}, ${t.street})`);
    for (const s of strings(own)) assert.ok(!hidden.has(s), `${who}'s own node holds someone else's card ${s}`);
    if (own && own.c) for (const c of own.c) assert.ok(mineCards.has(c), `${who} holds ${c}, not their card`);
    if (forbidden) {
      for (const other of t.seats.map(x => x.id).filter(id => id !== who)) await assertFails(cget(cref(asPhone(who), `hole/${this.code}/${other}`)));
      await assertFails(cget(cref(asPhone(who), `hole/${this.code}`)));
      await assertFails(cget(cref(asPhone(who), 'hole')));
      await assertFails(cget(cref(asPhone(who), `hrec/${this.code}`)));
    }
    this.scans++;
  }

  /** A REFRESH: a phone re-reads everything from scratch (as itself) and must see exactly the server's state */
  async refreshCheck(uid) {
    const rec = await this.rec();
    const pubRaw = await phoneRead(uid, `rooms/${this.code}/holdem`), own = await phoneRead(uid, `hole/${this.code}/${uid}`);
    const pub = fromWire(pubRaw);
    assert.equal(pub.seq, rec.seq, 'the public view is the record\'s latest');
    const { log, ...want } = publicView(rec.m.table);
    assert.deepEqual(pub.table, JSON.parse(JSON.stringify(want)), 'the table a refreshed phone sees = the server\'s');
    const seat = rec.m.table.seats.find(x => x.id === uid);
    if (seat && seat.cards.length) assert.deepEqual(own.c, seat.cards, 'its own two cards');
    else assert.ok(!own || !own.c, 'no cards when not dealt in');
    assert.equal(own && own.pre ? own.pre : undefined, rec.pre[uid] ? rec.pre[uid].kind : undefined, 'its queued pre-action');
  }

  /**
   * ONE STEP of a whole table: the player to act decides on what THEIR phone can read (the public view + their own cards);
   * nobody to act → the clock moves to the server's `due` and the host pokes (the WHO POKES rule). → the public view after.
   */
  async step({ think = 1500, scanAs = null } = {}) {
    const p = await this.pub();
    if (this.cost) {
      const [pv, rv, hv] = await Promise.all([val(`rooms/${this.code}/holdem`), val(`hrec/${this.code}`), val(`hole/${this.code}/${this.uids[0]}`)]);
      COST.pub += JSON.stringify(pv).length; COST.rec += JSON.stringify(rv).length; COST.hole += JSON.stringify(hv || {}).length; COST.n++;
    }
    if (p.ended) {
      if (!p.rep) { await this.call(this.host, { holdem: 'poke' }); }
      return this.pub();
    }
    const L = legalActions(p.table);
    if (L && this.gone.has(L.id)) {                 // nobody taps for a player who left: the clock runs out (the host pokes)
      clock = Math.max(clock, p.due);
      ok(await this.call(this.host, { holdem: 'poke' }));
    } else if (L) {
      const own = await this.hole(L.id);
      const view = { ...p.table, mine: own.c, me: L.id };
      const d = decide(view, L, this.brain(L.id), this.styles[L.id] || 'loose');
      clock += think;
      const r = await this.call(L.id, { holdem: 'act', hand: p.hand, seq: p.seq, action: d.type, ...(d.to != null ? { amount: d.to } : {}) });
      assert.ok(r.ok, `act refused: ${JSON.stringify(r)} for ${JSON.stringify(d)}`);
    } else {
      assert.ok(p.due != null, `a table with nothing due and nobody to act: ${JSON.stringify({ street: p.table.street, ended: p.ended })}`);
      clock = Math.max(clock, p.due);
      const before = p.hand;
      const r = await this.call(this.host, { holdem: 'poke' });
      assert.ok(r.ok, JSON.stringify(r));
      if (r.hand !== before) COST.hands++;
    }
    if (scanAs) await this.leakScan(scanAs, { forbidden: this.calls % 25 === 0 });
    return this.pub();
  }

  async playToEnd({ scanAs, max = 6000, refreshEvery = 37 } = {}) {
    let p = await this.pub(), n = 0;
    while (!(p.ended && p.rep)) {
      assert.ok(++n < max, 'a match that never ends');
      p = await this.step({ scanAs });
      if (n % refreshEvery === 0) await this.refreshCheck(this.uids[n % this.uids.length]);
    }
    return p;
  }
}

const ok = r => { assert.ok(r.ok, JSON.stringify(r)); return r; };
const users = (n, tag) => Array.from({ length: n }, (_, i) => `he-${tag}-${i + 1}`);
async function profiles(uids) { for (const u of uids) await profileAction(u, { action: 'ensure', name: u.replace(/-/g, '').slice(0, 12).toUpperCase(), avatar: 'bolt', color: 'cyan' }, '', clock); }

for (const n of [2, 4, 8]) {
  test(`TURBO at ${n} players through the server, to a winner — the leak scan as a phone every step; the result reported ONCE from the server's record`, async () => {
    const uids = users(n, `t${n}`);
    await profiles(uids);
    const styles = Object.fromEntries(uids.map((u, i) => [u, i % 3 === 0 ? 'jammer' : i % 3 === 1 ? 'loose' : 'maniac']));
    const T = await new Table(uids, { seed: `turbo-${n}`, styles }).seed();
    // only the host starts; a stranger can't touch the table
    assert.equal((await T.call(uids[1], { holdem: 'start', mode: 'tournament', speed: 'turbo' })).error, 'not_host');
    assert.equal((await T.call('he-stranger', { holdem: 'poke' })).error, 'not_in_room');
    const s = ok(await T.call(T.host, { holdem: 'start', mode: 'tournament', speed: 'turbo' }));
    assert.equal(s.hand, 1);
    assert.equal((await T.call(T.host, { holdem: 'start', mode: 'tournament' })).error, 'running', 'one match at a time');
    const B = uids[n - 1];
    await T.leakScan(B, { forbidden: true });
    const p = await T.playToEnd({ scanAs: B });
    assert.ok(p.ended && p.winner && p.rep === 'done');
    assert.equal(p.places.length, n);
    const rec = await T.rec();
    const key = `${T.code}_${rec.id}`;
    const res = await val(`results/${key}`);
    assert.equal(res.st, 'done');
    assert.equal(res.g, 'holdem');
    assert.equal(res.src, 'dealer');
    const pids = await Promise.all(uids.map(u => val(`uids/${u}`)));
    const wins = [];
    for (const pid of pids) {
      const st = await val(`pstats/${pid}`);
      assert.ok(st.m && st.m[key], 'credited, keyed by the match');
      assert.equal(st.g.holdem.p, 1, 'one play');
      if (st.g.holdem.w) wins.push(pid);
    }
    assert.deepEqual(wins, [await val(`uids/${p.winner}`)], 'one win — the winner');
    // more pokes after the end never count it again
    for (const u of uids) await T.call(u, { holdem: 'poke' });
    for (const pid of pids) assert.equal((await val(`pstats/${pid}`)).g.holdem.p, 1);
    console.log(`# holdem TURBO ${n}p: ${rec.m.hands} hands, ${T.calls} calls, ${T.scans} leak scans`);
  });
}

test("HOLD'EM IN THE CITY — THE HOLD'EM BOARD on the emulators: a counted TURBO → the winner's row (+ their KOs) written by the server with the result; a counted CASH session → no row; a tie on wins → KOs decide; the public row = ROW_KEYS only; THE BACK-FILL rebuilds it", async () => {
  const wk = () => weekKey(clock);
  // (1) a counted TURBO through the server
  const uids = users(3, 'hb');
  await profiles(uids);
  const T = await new Table(uids, { seed: 'hboard', styles: { [uids[0]]: 'jammer', [uids[1]]: 'loose', [uids[2]]: 'maniac' } }).seed();
  ok(await T.call(T.host, { holdem: 'start', mode: 'tournament', speed: 'turbo' }));
  const p = await T.playToEnd({});
  assert.ok(p.ended && p.rep === 'done', `counted (${p.rep})`);
  const rec = await T.rec(), key = `${T.code}_${rec.id}`, res = await val(`results/${key}`);
  const pidOf = async u => val(`uids/${u}`);
  const wpid = await pidOf(p.winner);
  const kosOf = Object.fromEntries(await Promise.all(Object.entries(rec.m.players).map(async ([u, x]) => [await pidOf(u), x.kos])));
  for (const u of uids) {
    const pid = await pidOf(u), st = await val(`pstats/${pid}`), row = await val(`lb/holdem-tw/${wk()}/${pid}`), all = await val(`lb/holdem-tw/all/${pid}`);
    if (pid === wpid) {
      assert.equal(st.g.holdem.tw, 1, 'the tournament win counted');
      assert.deepEqual(tieOf(row), { n: 1, tie: kosOf[pid] }, 'the winner\'s row: 1 win + their knockouts');
      assert.equal(all, row > 0 ? all : null);
      assert.deepEqual(tieOf(all), { n: 1, tie: kosOf[pid] });
    } else assert.equal(row, null, 'no tournament win → off the board');
    assert.equal((res.ko || {})[pid] || 0, kosOf[pid] || 0, 'the result record keeps each profile\'s knockouts (the back-fill reads them)');
  }
  // the public row: ROW_KEYS only — never a pid, the key, the tag's digits or a member Nº
  clearBoardCache();
  const q = await boardQuery({ b: 'holdem-tw', p: 'week' }, clock);
  const wname = p.winner.replace(/-/g, '').slice(0, 12).toUpperCase(), r0 = q.rows.find(r => r.n === wname);
  assert.ok(r0, `the winner's public row (${q.rows.map(r => r.n)})`);
  for (const r of q.rows) for (const k of Object.keys(r)) assert.ok(ROW_KEYS.includes(k), `public key ${k}`);
  assert.ok(!JSON.stringify(q).includes(wpid), 'no profile id in the public answer');
  assert.deepEqual(tieOf(r0.v), { n: 1, tie: kosOf[wpid] });

  // (2) a COUNTED CASH session (10+ hands, 5+ minutes): the generic play counts, the HOLD'EM board never
  const cu = users(2, 'hbc');
  await profiles(cu);
  const C = await new Table(cu, { seed: 'hbcash' }).seed();
  ok(await C.call(C.host, { holdem: 'start', mode: 'cash' }));
  let cp = await C.pub(), guard = 0;
  while (cp.hand < 11 && ++guard < 3000) cp = await C.step();
  clock += 6 * 60e3;
  ok(await C.call(C.host, { holdem: 'endSession' }));
  for (let i = 0; i < 400 && !((cp = await C.pub()).ended && cp.rep); i++) await C.step();
  assert.equal(cp.rep, 'done', 'a counted CASH session');
  for (const u of cu) {
    const pid = await pidOf(u), st = await val(`pstats/${pid}`);
    assert.equal(st.g.holdem.p, 1);
    assert.ok(!st.g.holdem.tw && !(st.gw.holdem || {}).tw, 'no tournament win from CASH');
    assert.equal(await val(`lb/holdem-tw/${wk()}/${pid}`), null, 'CASH → no row');
  }

  // (3) a tie on wins → the knockouts decide (the server's own rows, the server's own order)
  const tu = users(2, 'hbt');
  await profiles(tu);
  const [ta, tb] = await Promise.all(tu.map(pidOf));
  const base = st => ({ ...st, wk: wk(), g: { ...(st.g || {}), holdem: { p: 2, w: 1, tw: 1, ko: 0 } }, gw: { holdem: { p: 2, w: 1, tw: 1, ko: 0 } }, cp: 3 });
  const sa = base((await val(`pstats/${ta}`)) || {}), sb = base((await val(`pstats/${tb}`)) || {});
  sa.g.holdem = { ...sa.g.holdem, ko: 1, ra: clock - 60e3 }; sa.gw.holdem = { ...sa.gw.holdem, ko: 1, ra: clock - 60e3 };        // earlier, fewer KOs
  sb.g.holdem = { ...sb.g.holdem, ko: 3, ra: clock }; sb.gw.holdem = { ...sb.gw.holdem, ko: 3, ra: clock };                       // later, more KOs
  await ref('/').update({ [`pstats/${ta}`]: sa, [`pstats/${tb}`]: sb });
  await syncBoards(ta, { now: clock }); await syncBoards(tb, { now: clock });
  clearBoardCache();
  const rows = (await boardQuery({ b: 'holdem-tw', p: 'week' }, clock)).rows, at = n => rows.findIndex(r => r.n === n.replace(/-/g, '').slice(0, 12).toUpperCase());
  assert.ok(at(tu[1]) >= 0 && at(tu[0]) > at(tu[1]), `one win each: 3 KOs above 1 KO, though later (${rows.map(r => `${r.n} ${JSON.stringify(tieOf(r.v))}`)})`);
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i - 1].v >= rows[i].v, 'the public order = the sort value');
  assert.ok(tieSort(1, 1, clock - 60e3, { weekStart: clock - 864e5 }) > tieSort(1, 1, clock, { weekStart: clock - 864e5 }), 'the same wins + KOs: the earlier first');

  // (4) THE BACK-FILL (the owner's tap in /admin): a lost HOLD'EM counter + its rows rebuilt from the dealer's records
  process.env.ADMIN_PIDS = `${wpid}`;
  try {
    await ref('/').update({ [`pstats/${wpid}/g/holdem/tw`]: null, [`pstats/${wpid}/g/holdem/ko`]: null, [`pstats/${wpid}/gw/holdem/tw`]: null, [`pstats/${wpid}/gw/holdem/ko`]: null, [`lb/holdem-tw/${wk()}/${wpid}`]: null, [`lb/holdem-tw/all/${wpid}`]: null });
    const dry = (await adminAction(p.winner, { action: 'boardsBackfill' }, clock)).backfill;
    assert.equal(dry.done, false);
    assert.ok(dry.preview.holdemWins >= 1 && dry.preview.holdemPlayers >= 1, JSON.stringify(dry.preview));
    assert.equal(await val(`lb/holdem-tw/${wk()}/${wpid}`), null, 'the preview writes nothing');
    const run = (await adminAction(p.winner, { action: 'boardsBackfill', confirm: true }, clock)).backfill;
    assert.equal(run.done, true);
    assert.deepEqual(tieOf(await val(`lb/holdem-tw/${wk()}/${wpid}`)), { n: 1, tie: kosOf[wpid] }, 'back on the board, from the records');
    for (const u of cu) assert.equal(await val(`lb/holdem-tw/${wk()}/${await pidOf(u)}`), null, 'CASH stays off');
    const again = await val(`lb/holdem-tw/all/${wpid}`);
    await adminAction(p.winner, { action: 'boardsBackfill', confirm: true }, clock);
    assert.equal(await val(`lb/holdem-tw/all/${wpid}`), again, 'a second run writes the same numbers');
  } finally { process.env.ADMIN_PIDS = ''; }
});

test('CASH: a late joiner, a rebuy, AWAY → SAT OUT → back, a leave, END SESSION mid-hand waits → THE LEDGER sums to 0', async () => {
  const uids = users(3, 'cash');
  const late = 'he-cash-late';
  await profiles([...uids, late]);
  const styles = { [uids[0]]: 'jammer', [uids[1]]: 'jammer', [uids[2]]: 'loose', [late]: 'loose' };
  const T = await new Table(uids, { seed: 'cash', styles }).seed();
  ok(await T.call(T.host, { holdem: 'start', mode: 'cash' }));
  let p = await T.pub();
  assert.equal(p.table.seats.length, 3);
  assert.equal((await T.call(late, { holdem: 'sit' })).error, 'not_in_room', 'only someone in the room sits down');
  await ref(`rooms/${T.code}/players/${late}`).set({ name: 'LATE', color: 'cyan', avatar: 'bolt', joinedAt: 9 });   // a late joiner enters the room
  // the late joiner sits down mid-hand → dealt in from the next hand
  ok(await T.call(late, { holdem: 'sit' }));
  p = await T.pub();
  assert.equal(p.table.seats.find(x => x.id === late).status, 'sitout');
  // play until someone is at zero → they rebuy
  let busted = null;
  for (let i = 0; i < 3000 && !busted; i++) {
    p = await T.step({ scanAs: late });
    if (p.table.street === 'done') busted = p.table.seats.find(x => x.stack === 0);
  }
  assert.ok(busted, 'someone went broke');
  assert.equal((await T.call(uids.find(u => u !== busted.id), { holdem: 'rebuy' })).error, 'illegal', 'a rebuy only at zero');
  ok(await T.call(busted.id, { holdem: 'rebuy' }));
  // AWAY: one player stops tapping — the clock (pokes) times them out twice → SAT OUT (not dealt in, no blinds)
  const sleeper = uids[2];
  for (let i = 0; i < 400; i++) {
    p = await T.pub();
    if (p.table.seats.find(x => x.id === sleeper).status === 'sitout' && p.table.street !== 'done') break;
    const L = legalActions(p.table);
    if (L && L.id === sleeper) { clock = Math.max(clock, p.table.deadline); ok(await T.call(late, { holdem: 'poke' })); continue; }
    await T.step();
  }
  p = await T.pub();
  const sl = p.table.seats.find(x => x.id === sleeper);
  assert.ok(sl.away && sl.status === 'sitout', 'SAT OUT');
  assert.ok(!(await T.hole(sleeper) || {}).c, 'no cards while sat out');
  assert.ok(!p.ev.some(e => e.t === 'posted' && e.id === sleeper && e.hand === p.hand), 'no blinds while sat out');
  ok(await T.call(sleeper, { holdem: 'back' }));
  // a leave (a player mid-session): their stack counts at the moment they leave
  for (let i = 0; i < 200 && (await T.pub()).table.street !== 'done'; i++) await T.step();
  const leaver = late;
  ok(await T.call(leaver, { holdem: 'leave' }));
  // END SESSION mid-hand: waits for the hand; only the host
  for (let i = 0; i < 50; i++) { p = await T.pub(); if (p.table.street === 'preflop' && legalActions(p.table)) break; await T.step(); }
  assert.equal((await T.call(uids[1], { holdem: 'endSession' })).error, 'not_host');
  clock += 5 * 60_000;                               // (HE10 — A7: a CASH session counts from 10 hands + 5 minutes — this one has the hands)
  ok(await T.call(T.host, { holdem: 'endSession' }));
  p = await T.pub();
  assert.ok(p.ending && !p.ended, 'mid-hand: the session ends with the hand');
  assert.equal((await T.call(T.host, { holdem: 'endSession', voidHand: true })).error, 'ending', 'HE10 (A17): no void path — a second END SESSION just waits');
  p = await T.playToEnd({ scanAs: uids[1] });
  assert.ok(p.ended && p.ledger);
  assert.equal(p.ledger.reduce((a, r) => a + r.net, 0), 0, 'THE LEDGER sums to 0');
  assert.ok(p.ledger.find(r => r.id === busted.id).rebuys >= 1);
  assert.ok(p.players[leaver].left);
  const rec = await T.rec();
  assert.ok(rec.m.hands >= 10, `${rec.m.hands} hands`);
  assert.equal(p.rep, 'done');
  assert.equal((await val(`results/${T.code}_${rec.id}`)).st, 'done', 'the session reported once from the server\'s record');
});

test('HE10 — A15 + A7 + A16 on the emulators: a seat whose player left the room goes AWAY at once; a seconds-long CASH session ends but credits NOTHING (rep short); the record + the private nodes go after the end', async () => {
  const uids = users(3, 'h10');
  await profiles(uids);
  const T = await new Table(uids, { seed: 'h10' }).seed();
  ok(await T.call(T.host, { holdem: 'start', mode: 'cash' }));
  let p = await T.pub();
  // A15: the player to act leaves the room → the next call (anyone's) puts them AWAY + checks / folds for them at once
  const L = legalActions(p.table);
  await ref(`rooms/${T.code}/players/${L.id}`).remove();
  T.gone.add(L.id);
  const other = uids.find(u => u !== L.id && u !== T.host) || T.host;
  ok(await T.call(other, { holdem: 'pre', hand: p.hand, pre: null }));
  p = await T.pub();
  assert.ok(p.table.seats.find(x => x.id === L.id).away, 'AWAY at once');
  assert.notEqual(legalActions(p.table)?.id, L.id, 'no longer the one to act');
  // END SESSION after seconds of play → over, nothing credited
  ok(await T.call(T.host, { holdem: 'endSession' }));
  for (let i = 0; i < 60 && !((p = await T.pub()).ended && p.rep); i++) await T.step();
  assert.equal(p.rep, 'short', 'too short to count');
  const rec = await T.rec();
  assert.equal(await val(`results/${T.code}_${rec.id}`), null, 'no result');
  for (const u of uids) { const pid = await val(`uids/${u}`); const st = pid ? await val(`pstats/${pid}`) : null; assert.ok(!(st && st.g && st.g.holdem), 'no play credited'); }
  // A16: the clean-up moment — the host's poke deletes the record + every private node; the table says nothing is due (the phones stop)
  assert.equal(p.due, rec.m.endAt + 8000);
  clock = Math.max(clock, p.due);
  ok(await T.call(T.host, { holdem: 'poke' }));
  assert.equal(await val(`hrec/${T.code}`), null, 'the record is gone');
  assert.equal(await val(`hole/${T.code}`), null, 'the private nodes are gone');
  const after = await T.pub();
  assert.equal(after.due, null);
  assert.ok(after.ended, 'the table itself stays (the podium reads it)');
  ok(await T.call(T.host, { holdem: 'start', mode: 'tournament', speed: 'turbo' }), 'a new start still works');
});

test("HE11 — FR7-B's leftovers on the emulators: a seat whose player LEFT goes AWAY on the very next POKE (not the next full call); THE HEAL also heals a seat's private cards lost with a publish right after a DEAL", async () => {
  const uids = users(3, 'h11');
  const T = await new Table(uids, { seed: 'h11' }).seed();
  ok(await T.call(T.host, { holdem: 'start', mode: 'tournament', speed: 'turbo' }));
  let p = await T.pub();
  assert.equal(p.hand, 1);
  // 2: nothing is due (the clock hasn't moved) — the player to act leaves the room → a plain POKE (the cheap path) still puts them AWAY
  const L = legalActions(p.table);
  assert.ok(p.due > clock, 'nothing due yet');
  await ref(`rooms/${T.code}/players/${L.id}`).remove();
  T.gone.add(L.id);
  const other = uids.find(u => u !== L.id && u !== T.host) || T.host;
  const r = ok(await T.call(other, { holdem: 'poke' }));
  assert.equal(r.changed, true, 'the poke took the full path');
  p = await T.pub();
  assert.ok(p.table.seats.find(x => x.id === L.id).away, 'AWAY on the very next poke');
  assert.notEqual(legalActions(p.table)?.id, L.id, 'no longer the one to act');
  // (and a poke with nobody gone stays cheap: nothing written)
  const seq0 = p.seq;
  const r2 = ok(await T.call(other, { holdem: 'poke' }));
  assert.equal(r2.changed, false);
  assert.equal((await T.pub()).seq, seq0);
  // 4: a publish lost right after a DEAL — the view one behind AND a seat's private node missing → the next poke heals BOTH
  const keep = uids.find(u => u !== L.id);
  const cards = (await T.hole(keep)).c;
  assert.equal(cards.length, 2);
  await ref('/').update({ [`hole/${T.code}/${keep}`]: null, [`rooms/${T.code}/holdem/seq`]: p.seq - 1 });
  const r3 = ok(await T.call(other, { holdem: 'poke' }));
  assert.equal(r3.changed, false, 'nothing new — a heal');
  assert.deepEqual((await T.hole(keep)).c, cards, 'the two cards of that seat are back');
  assert.equal((await T.pub()).seq, p.seq, 'the view healed');
  await T.refreshCheck(keep);
});

test('HE11 — 9 in the room (a join race): the start SEATS THE FIRST 8 by when they joined, the 9th watches (never a silent 409 too_many)', async () => {
  const uids = users(9, 'h11n');
  const T = await new Table(uids, { seed: 'h11n' }).seed();
  const r = ok(await T.call(T.host, { holdem: 'start', mode: 'tournament', speed: 'turbo', uids }));
  assert.ok(r.seq != null);
  const p = await T.pub();
  assert.equal(p.table.seats.length, 8, 'eight seats');
  assert.ok(!p.table.seats.some(x => x.id === uids[8]), 'the last to join watches');
  assert.equal(await T.hole(uids[8]), null, 'no cards for the watcher');
  ok(await T.call(uids[8], { holdem: 'poke' }), 'the watcher may still poke the table');
});

test('HE11 — an ended match nobody poked 8 s after (the clean-up never ran): the NEXT start in that room sweeps the old record + every old private node', async () => {
  const uids = users(3, 'h11s');
  const T = await new Table(uids, { seed: 'h11s' }).seed();
  ok(await T.call(T.host, { holdem: 'start', mode: 'cash' }));
  ok(await T.call(T.host, { holdem: 'endSession' }));
  let p;
  for (let i = 0; i < 60 && !((p = await T.pub()).ended && p.rep); i++) await T.step();
  const old = await T.rec();
  assert.ok(old && old.m.ended, 'over, its record still there (nobody poked at the clean-up moment)');
  assert.ok(await T.hole(uids[2]), 'the third seat still has its private node');
  // a new start with two of the three — the console's connected players
  ok(await T.call(T.host, { holdem: 'start', mode: 'tournament', speed: 'turbo', uids: uids.slice(0, 2) }));
  const rec = await T.rec();
  assert.notEqual(rec.id, old.id, 'the record is the new match');
  assert.equal(await T.hole(uids[2]), null, 'the old match left no private node behind');
  assert.deepEqual(Object.keys((await val(`hole/${T.code}`)) || {}).sort(), uids.slice(0, 2).sort(), 'only the new seats');
});

test('HE10 — A2 / B1 (THE RESULTS HOLE): a host can no longer mint a HOLD\'EM result — never dealt, or over a real match; a frozen game is refused too; the dealer overwrites any result that isn\'t its own', async () => {
  const uids = users(2, 'frg');
  await profiles(uids);
  const T = await new Table(uids, { seed: 'forge', styles: { [uids[0]]: 'jammer', [uids[1]]: 'jammer' } }).seed();
  const rejectsCode = async (p, code) => { try { await p; assert.fail('expected a refusal'); } catch (e) { assert.ok(e instanceof ApiError, e.message); assert.equal(e.code, code); } };
  // (a) never dealt: the host's own night record + a snapshot → refused, nothing written
  await ref(`rooms/${T.code}/night/fake01`).set({ g: 'holdem', p: { [uids[0]]: 3, [uids[1]]: 2 }, at: clock });
  await ref('testReportAll').set(true);   // (even with the frozen games' test switch on: a dealer's game is never this path's)
  await rejectsCode(processReport(uids[0], { code: T.code, matchId: 'fake01', snap: { matchId: 'fake01' } }, clock), 'not_reportable');
  assert.equal(await val(`results/${T.code}_fake01`), null);
  // a frozen game (not playable) with the switch OFF → refused on the snapshot path
  await ref('testReportAll').set(false);
  await ref(`rooms/${T.code}/night/fake02`).set({ g: 'cipher', p: { [uids[0]]: 3, [uids[1]]: 2 }, at: clock });
  await rejectsCode(processReport(uids[0], { code: T.code, matchId: 'fake02', snap: { matchId: 'fake02' } }, clock), 'not_reportable');
  // … and on the room path (the room's own game node)
  await ref(`rooms/${T.code}/game`).set({ id: 'cipher', matchId: 'fake02', phase: 'final', participants: { [uids[0]]: true, [uids[1]]: true } });
  await rejectsCode(processReport(uids[0], { code: T.code, matchId: 'fake02' }, clock), 'not_reportable');
  await ref(`rooms/${T.code}/game`).remove();
  // (b) a real match: the host forges night/{the dealer's matchId} mid-match → refused; a leftover non-dealer result under the key is overwritten
  ok(await T.call(T.host, { holdem: 'start', mode: 'tournament', speed: 'turbo', matchId: 'realm1' }));
  await ref(`rooms/${T.code}/night/realm1`).set({ g: 'holdem', p: { [uids[0]]: 3, [uids[1]]: 2 }, at: clock });
  await rejectsCode(processReport(uids[0], { code: T.code, matchId: 'realm1', snap: { matchId: 'realm1' } }, clock), 'not_reportable');
  await ref(`results/${T.code}_realm1`).set({ st: 'done', at: clock, g: 'holdem', src: 'snap', by: uids[0], o: {} });   // (a pre-HE10 forgery)
  const p = await T.playToEnd({});
  const res = await val(`results/${T.code}_realm1`);
  if (p.rep === 'done') {
    assert.equal(res.src, 'dealer', 'the dealer\'s own result replaced the forgery');
    const winPid = await val(`uids/${p.winner}`);
    assert.equal((await val(`pstats/${winPid}`)).g.holdem.w, 1, 'the real winner has the win');
  } else assert.equal(p.rep, 'short');
});

test('HE10 — A16: a record left by an EARLIER room with the same word is never advanced — a poke from the new room deletes it', async () => {
  const uids = users(2, 'old');
  const T = await new Table(uids, { seed: 'old' }).seed();
  ok(await T.call(T.host, { holdem: 'start', mode: 'tournament', speed: 'turbo' }));
  // the room closes; a new room takes the word a day later (a new createdAt, no table yet)
  clock += 86_400_000;
  await ref(`rooms/${T.code}/meta/createdAt`).set(clock);
  await ref(`rooms/${T.code}/holdem`).remove();
  const r = await T.call(T.host, { holdem: 'poke' });
  assert.equal(r.error, 'no_match');
  assert.equal(await val(`hrec/${T.code}`), null);
  assert.equal(await val(`hole/${T.code}`), null);
  assert.equal(await val(`rooms/${T.code}/holdem`), null, 'nothing published into the new room');
});

test('A MULTI-WAY ALL-IN: the run-out street by street on pokes — nothing early, upcoming cards nowhere a phone can read', async () => {
  const uids = users(4, 'ro');
  const T = await new Table(uids, { seed: 'runout' }).seed();
  ok(await T.call(T.host, { holdem: 'start', mode: 'tournament', speed: 'turbo' }));
  let p = await T.pub();
  while (!p.table.runout) {
    const L = legalActions(p.table);
    assert.ok(L, 'betting still open');
    clock += 500;
    ok(await T.call(L.id, { holdem: 'act', hand: p.hand, seq: p.seq, action: L.canRaise ? 'allin' : 'call' }));
    p = await T.pub();
  }
  assert.equal(p.table.board.length, 0);
  assert.ok(p.ev.some(e => e.t === 'runout'));
  assert.ok(p.table.seats.filter(x => x.held).every(x => x.cards && x.cards.length === 2), 'the all-in hands face up');
  for (const who of uids) await T.leakScan(who, { forbidden: who === uids[0] });
  for (const want of [3, 4]) {
    clock = p.due - 1;
    const early = ok(await T.call(uids[1], { holdem: 'poke' }));
    assert.equal(early.changed, false, 'a poke before the reveal changes nothing');
    assert.equal((await T.pub()).table.board.length, want - (want === 3 ? 3 : 1));
    clock = p.due;
    ok(await T.call(T.host, { holdem: 'poke' }));
    p = await T.pub();
    assert.equal(p.table.board.length, want, `street ${want}`);
    for (const who of uids) await T.leakScan(who);
  }
  clock = p.due;
  ok(await T.call(T.host, { holdem: 'poke' }));
  p = await T.pub();
  assert.equal(p.table.board.length, 5);
  assert.equal(p.table.street, 'done');
  assert.ok(p.ev.some(e => e.t === 'pot'));
});

test('PRE-ACTIONS fire on the server while the phone sends nothing; THE CLOCK runs into the time bank, then folds', async () => {
  const uids = users(4, 'pre');
  const T = await new Table(uids, { seed: 'pre' }).seed();
  ok(await T.call(T.host, { holdem: 'start', mode: 'tournament', speed: 'standard' }));
  let p = await T.pub();
  const order = [];
  let L = legalActions(p.table);
  // the seat after the first to act queues CALL ANY; the next one CHECK/FOLD — then their phones go quiet
  const seats = p.table.seats.filter(x => x.status === 'in').sort((a, b) => a.seat - b.seat);
  const i0 = seats.findIndex(x => x.id === L.id);
  const caller = seats[(i0 + 1) % seats.length].id, folder = seats[(i0 + 2) % seats.length].id;
  ok(await T.call(caller, { holdem: 'pre', hand: p.hand, pre: 'callany' }));
  ok(await T.call(folder, { holdem: 'pre', hand: p.hand, pre: 'checkfold' }));
  assert.equal((await T.hole(caller)).pre, 'callany', 'the toggle on the phone\'s own node');
  assert.equal((await T.pub()).seq, p.seq, 'a toggle is private: the public view did not move');
  assert.equal((await T.call(caller, { holdem: 'pre', hand: p.hand, pre: 'foldall' })).error, 'bad_pre');
  clock += 1000;
  ok(await T.call(L.id, { holdem: 'act', hand: p.hand, seq: p.seq, action: 'raise', amount: 100 }));
  p = await T.pub();
  assert.ok(p.ev.some(e => (e.t === 'called' || e.t === 'allin') && e.id === caller), 'CALL ANY called the raise — no call from that phone');
  assert.ok(p.ev.some(e => e.t === 'folded' && e.id === folder), 'CHECK/FOLD folded to the raise');
  order.push(caller, folder);
  // THE CLOCK: the player to act now sends nothing
  L = legalActions(p.table);
  const sleeper = L.id, deadline = p.table.deadline;
  assert.equal(p.due, deadline);
  clock = deadline - 1;
  assert.equal(ok(await T.call(T.host, { holdem: 'poke' })).changed, false, 'not due yet');
  clock = deadline;
  ok(await T.call(T.host, { holdem: 'poke' }));
  p = await T.pub();
  assert.ok(p.ev.some(e => e.t === 'timebank' && e.id === sleeper), 'into the time bank');
  assert.equal(p.table.deadline, deadline + BANK_MS);
  clock = deadline + BANK_MS;
  ok(await T.call(uids.find(u => u !== T.host), { holdem: 'poke' }));
  p = await T.pub();
  assert.ok(p.ev.some(e => e.t === 'timeout' && e.id === sleeper && e.action === 'fold'), 'then the fold');
  assert.equal(SHOT_MS, 20_000);
});

test('DOUBLE TAPS + STALE SEQ are refused harmlessly (409 + the current seq, nothing written); a refresh mid-hand sees the exact state', async () => {
  const uids = users(3, 'dbl');
  const T = await new Table(uids, { seed: 'dbl' }).seed();
  ok(await T.call(T.host, { holdem: 'start', mode: 'tournament' }));
  let p = await T.pub();
  const L = legalActions(p.table);
  const body = { holdem: 'act', hand: p.hand, seq: p.seq, action: 'call' };
  const [a, b] = await Promise.all([T.call(L.id, body), T.call(L.id, body)]);
  const oks = [a, b].filter(r => r.ok), bad = [a, b].filter(r => !r.ok);
  assert.equal(oks.length, 1, 'one of a double tap lands');
  assert.equal(bad[0].status, 409);
  assert.equal(bad[0].error, 'stale');
  const after = await T.pub();
  assert.equal(after.seq, p.seq + 1, 'one change');
  assert.equal(bad[0].seq, after.seq);
  const rec0 = await val(`hrec/${T.code}/j`);
  assert.equal((await T.call(L.id, body)).error, 'stale');
  assert.equal((await T.call(uids.find(u => u !== legalActions(after.table).id), { holdem: 'act', hand: after.hand, seq: after.seq, action: 'fold' })).error, 'illegal', 'not your turn');
  assert.equal((await T.call(L.id, { ...body, hand: 99, seq: after.seq })).error, 'stale');
  assert.equal(await val(`hrec/${T.code}/j`), rec0, 'refusals wrote nothing');
  for (const u of uids) await T.refreshCheck(u);
  // mid-hand after more actions + a queued pre-action: every phone's refresh still exact
  p = await T.step();
  const L2 = legalActions(p.table);
  const other = p.table.seats.find(x => x.status === 'in' && x.id !== L2.id).id;
  ok(await T.call(other, { holdem: 'pre', hand: p.hand, pre: 'checkfold' }));
  for (const u of uids) await T.refreshCheck(u);
});

test('THE HOST LEAVES mid-match: play goes on (the server runs it); END SESSION moves to the new host', async () => {
  const uids = users(4, 'mig');
  const T = await new Table(uids, { seed: 'mig', styles: Object.fromEntries(uids.map(u => [u, 'loose'])) }).seed();
  ok(await T.call(T.host, { holdem: 'start', mode: 'cash' }));
  for (let i = 0; i < 25; i++) await T.step();
  const old = T.host, next = uids[1];
  await ref(`rooms/${T.code}/players/${old}`).remove();
  await ref(`rooms/${T.code}/meta/hostId`).set(next);
  T.host = next;
  T.gone.add(old);
  assert.equal((await T.call(old, { holdem: 'poke' })).error, 'not_in_room', 'the old host is gone from the room');
  const h0 = (await T.pub()).hand;
  for (let i = 0; i < 120; i++) await T.step();
  assert.ok((await T.pub()).hand > h0, 'hands keep coming — the old host\'s seat folds to the clock');
  assert.equal((await T.call(uids[2], { holdem: 'endSession' })).error, 'not_host');
  ok(await T.call(next, { holdem: 'endSession' }));
  const p = await T.playToEnd();
  assert.ok(p.ended);
  assert.equal(p.ledger.reduce((a, r) => a + r.net, 0), 0);
});

test('MANY PHONES POKE AT ONCE: a due event is applied ONCE', async () => {
  const uids = users(8, 'herd');
  const T = await new Table(uids, { seed: 'herd' }).seed();
  T.cost = false;                                 // (a pile-up on purpose — out of the cost line)
  ok(await T.call(T.host, { holdem: 'start', mode: 'tournament' }));
  let p = await T.pub();
  const who = legalActions(p.table).id;
  clock = p.table.deadline;
  const rs = await Promise.all(uids.map(u => T.call(u, { holdem: 'poke' })));
  assert.ok(rs.every(r => r.ok), JSON.stringify(rs.filter(r => !r.ok)));
  assert.equal(rs.filter(r => r.changed).length, 1, 'one poke applied it');
  p = await T.pub();
  assert.equal(p.ev.filter(e => e.t === 'timebank' && e.id === who).length, 1, 'one time bank');
  clock = p.table.deadline;
  await Promise.all(uids.map(u => T.call(u, { holdem: 'poke' })));
  p = await T.pub();
  assert.equal(p.ev.filter(e => e.t === 'timeout' && e.id === who).length, 1, 'one timeout');
  // the pause before the next hand: many pokes at the moment → one deal
  while (p.table.street !== 'done') { p = await T.step(); }
  clock = p.due;
  const hand = p.hand;
  await Promise.all(uids.map(u => T.call(u, { holdem: 'poke' })));
  p = await T.pub();
  assert.equal(p.hand, hand + 1, 'one new hand');
  assert.equal(p.ev.filter(e => e.t === 'dealt' && e.hand === hand + 1).length, 1);
});

test('HE3 — THE LEAN WIRE on the emulators: the console\'s start (its matchId, its players, the walk inside), the room kept ACTIVE, a stale publish HEALED, a console restart', async () => {
  const uids = users(4, 'wire');
  const T = await new Table(uids, { seed: 'wire' }).seed();
  T.cost = false;
  await ref(`rooms/${T.code}/meta/activeAt`).set(clock - 50 * 60_000);
  // the console's start: its matchId, only its connected players (the 4th is offline), the first deal after the walk inside
  const s = ok(await T.call(T.host, { holdem: 'start', mode: 'tournament', matchId: 'abc123', uids: uids.slice(0, 3), at: clock + 5000 }));
  assert.equal(s.id, 'abc123');
  let p = await T.pub();
  assert.equal(p.hand, 0, 'nothing dealt during the walk inside');
  assert.equal(p.table.seats.length, 3, 'only the players the console named');
  assert.equal(p.due, clock + 5000);
  assert.ok((await val(`rooms/${T.code}/meta/activeAt`)) >= clock, 'the dealer stamped the room active');
  clock += 5000;
  ok(await T.call(uids[1], { holdem: 'poke' }));
  p = await T.pub();
  assert.equal(p.hand, 1, 'the first deal on the poke when the match begins');
  // THE HEAL: an out-of-order publish leaves the view behind (an old seq + a wrong part) → the next poke rewrites it whole
  await ref(`rooms/${T.code}/holdem`).update({ seq: p.seq - 1, 't/turn': '7' });
  const r = ok(await T.call(uids[2], { holdem: 'poke' }));
  assert.equal(r.changed, false);
  await T.refreshCheck(uids[0]);
  // a second start while it runs: refused — unless the CONSOLE stamped a new start (meta/go) and its game is no longer this match
  assert.equal((await T.call(T.host, { holdem: 'start', mode: 'cash', matchId: 'zzz999' })).error, 'running');
  await ref(`rooms/${T.code}/meta/go`).set({ m: 'zzz999', g: 'holdem', at: clock });
  ok(await T.call(T.host, { holdem: 'start', mode: 'cash', matchId: 'zzz999' }));
  p = await T.pub();
  assert.equal(p.id, 'zzz999');
  assert.equal(p.mode, 'cash');
  assert.equal(p.table.seats.length, 4);
});

// (LOAD FIX 5's add-on, Nov 11: this test asserted "HOLD'EM ships playable: false" — stale since HE10 switched it on. Today's truth first —
//  playable: every host starts it, the live rule's switch changes nothing — then THE GATE as HE10 kept it for the next game being built:
//  the row flipped to playable: false IN THIS PROCESS (startOpen reads the same GAMES row), behind `testHoldemGate`, restored at the end.)
test("HE10 — HOLD'EM IS ON: every host starts it (the live rule's switch changes nothing for a playable game) · HE8's OWNER GATE, kept for a game being built — while the row is playable: false only a room HOSTED BY THE OWNER starts it (ADMIN_PIDS — the server's own check); a normal host is refused, a guest can't start it; guests at the owner's table play normally", async () => {
  const row = GAMES.find(g => g.id === 'holdem');
  assert.equal(row.playable, true, "HOLD'EM is playable (HE10)");
  await ref('testHoldemGate').set(true);   // (the live site's rule on the emulators — without it a local table stays open for the E2E)
  try {
    // TODAY: a normal host (a real profile, not the owner) starts it with the switch on; a guest still can't; a host with no profile is open too
    { const reg = users(3, 'on');
      await profiles(reg);
      assert.equal(await startOpen(reg[0]), true, 'a regular host: open');
      assert.equal(await startOpen(users(1, 'on-anon')[0]), true, 'a host with no profile: open');
      const R = await new Table(reg, { seed: 'on' }).seed();
      R.cost = false;
      assert.equal((await R.call(reg[1], { holdem: 'start', mode: 'tournament' })).error, 'not_host', "a guest can't start it");
      ok(await R.call(R.host, { holdem: 'start', mode: 'tournament', speed: 'turbo' }));
      assert.equal((await R.pub()).hand, 1, 'the regular host’s match is dealt'); }
    // THE GATE (a game being built): from here the row is playable: false — restored below
    row.playable = false;
    // a NORMAL host (a real profile, not the owner): refused, nothing written
    const plain = users(3, 'gate');
    await profiles(plain);
    const A = await new Table(plain, { seed: 'gate' }).seed();
    A.cost = false;
    const r = await A.call(A.host, { holdem: 'start', mode: 'tournament', speed: 'turbo' });
    assert.equal(r.status, 403); assert.equal(r.error, 'not_open');
    assert.equal(await val(`hrec/${A.code}`), null, 'no record');
    assert.equal(await val(`rooms/${A.code}/holdem`), null, 'no table');
    // a guest (not the host) still gets not_host first
    assert.equal((await A.call(plain[1], { holdem: 'start', mode: 'tournament' })).error, 'not_host');
    // a host with NO profile: refused too
    const anon = users(2, 'gate-anon');
    const N = await new Table(anon, { seed: 'gate-anon' }).seed();
    N.cost = false;
    assert.equal((await N.call(N.host, { holdem: 'start', mode: 'cash' })).error, 'not_open');

    // THE OWNER hosts: his profile id in ADMIN_PIDS (the production path) → the match starts; a GUEST at his table acts normally
    const own = users(3, 'owner');
    await profiles(own);
    const ownerPid = await val(`uids/${own[0]}`);
    assert.ok(ownerPid, 'the owner has a profile');
    assert.equal(await startOpen(own[0]), false, 'not the owner until ADMIN_PIDS names him');
    process.env.ADMIN_PIDS = `someoneelse1,${ownerPid}`;
    try {
      assert.equal(await startOpen(own[0]), true);
      assert.equal(await startOpen(own[1]), false, 'his guest is not the owner');
      const O = await new Table(own, { seed: 'owner' }).seed();
      O.cost = false;
      assert.equal((await O.call(own[1], { holdem: 'start', mode: 'tournament' })).error, 'not_host', "a guest in his room can't start it");
      ok(await O.call(O.host, { holdem: 'start', mode: 'tournament', speed: 'turbo' }));
      let p = await O.pub();
      assert.equal(p.hand, 1);
      for (let i = 0; i < 12; i++) p = await O.step({ scanAs: own[2] });
      assert.ok(O.calls > 12, "the guests act at the owner's table");
    } finally { process.env.ADMIN_PIDS = ''; }

    // the emulator-only owner (testAdmins/{pid} — the E2E's, as the radio's roleOf) counts too
    const ta = users(2, 'tadmin');
    await profiles(ta);
    await ref(`testAdmins/${await val(`uids/${ta[0]}`)}`).set(true);
    const TA = await new Table(ta, { seed: 'tadmin' }).seed();
    TA.cost = false;
    ok(await TA.call(TA.host, { holdem: 'start', mode: 'cash' }));

    // playable: true (Ben's switch) opens it to EVERY host
    row.playable = true;
    try { assert.equal(await startOpen(plain[0]), true); assert.equal(await startOpen(anon[0]), true); } finally { row.playable = false; }
    await ref('testHoldemGate').remove(); await ref('testAdmins').remove();
    // without the test switch a local table stays open (the E2E's preview rooms) — still with the row playable: false
    assert.equal(await startOpen(users(1, 'open')[0]), true);
  } finally { row.playable = true; await ref('testHoldemGate').remove(); await ref('testAdmins').remove(); }
});

test('A KICKED player: refused at the table, their private node closed, and (CASH) their seat leaves on the next poke', async () => {
  const uids = users(4, 'kick');
  const T = await new Table(uids, { seed: 'kick' }).seed();
  ok(await T.call(T.host, { holdem: 'start', mode: 'cash' }));
  const k = uids[3];
  await T.leakScan(k);
  await ref(`rooms/${T.code}/kicked/${k}`).set(true);
  assert.equal((await T.call(k, { holdem: 'poke' })).error, 'not_in_room');
  assert.equal((await T.call(k, { holdem: 'act', hand: 1, seq: 1, action: 'fold' })).error, 'kicked');
  await assertFails(cget(cref(asPhone(k), `hole/${T.code}/${k}`)));
  clock += 1000;
  await T.call(T.host, { holdem: 'poke' });
  for (let i = 0; i < 60 && !(await T.pub()).players[k].left; i++) await T.step();
  assert.ok((await T.pub()).players[k].left, 'their seat left the table');
});

test('THE CALL BUDGET: a flood from one uid gets cheap 429s', async () => {
  const uids = users(2, 'flood');
  const T = await new Table(uids, { seed: 'flood' }).seed();
  T.cost = false;
  forgetHoldemBudgets();
  await ref('rl').remove();
  ok(await T.call(T.host, { holdem: 'start', mode: 'tournament' }));
  let n429 = 0;
  for (let i = 0; i < CALLS.max + 5; i++) { const r = await T.call(uids[1], { holdem: 'poke' }); if (r.status === 429) n429++; }
  assert.ok(n429 >= 5, `${n429} refused`);
  assert.ok((await T.call(T.host, { holdem: 'poke' })).ok, 'another uid is untouched');
  forgetHoldemBudgets();
});

// ---- the HTTP layer: the real handler (POST /api/report { holdem }) with real ID tokens from the auth emulator
async function signUp() {
  const r = await fetch(`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"returnSecureToken":true}' });
  return r.json();
}
function http(handler, { token, body }) {
  return new Promise(resolve => {
    const req = { method: 'POST', url: '/api/report', headers: token ? { authorization: `Bearer ${token}` } : {}, body };
    const headers = {};
    const res = { statusCode: 200, setHeader: (k, v) => { headers[k.toLowerCase()] = v; }, end: t => resolve({ status: res.statusCode, headers, body: JSON.parse(t) }) };
    handler(req, res);
  });
}

test('HTTP: /api/report carries the dealer — a token required, real statuses, Server-Timing on every answer', async () => {
  const [a, b] = [await signUp(), await signUp()];
  const T = new Table([a.localId, b.localId], { seed: 'http' });
  await T.seed();
  assert.equal((await http(reportHandler, { body: { holdem: 'poke', room: T.code } })).status, 401);
  const s = await http(reportHandler, { token: a.idToken, body: { holdem: 'start', room: T.code, mode: 'tournament', speed: 'turbo' } });
  assert.equal(s.status, 200, JSON.stringify(s.body));
  assert.match(s.headers['server-timing'], /auth;dur=.*tx;dur=[\d.]+;desc="1".*total;dur=/);
  const p = await T.pub();
  const L = legalActions(p.table);
  const tok = L.id === a.localId ? a.idToken : b.idToken;
  const stale = await http(reportHandler, { token: tok, body: { holdem: 'act', room: T.code, hand: p.hand, seq: p.seq - 1, action: 'call' } });
  assert.equal(stale.status, 409);
  assert.equal(stale.body.error, 'stale');
  assert.equal(stale.body.seq, p.seq);
  assert.match(stale.headers['server-timing'], /total;dur=/);
  const quiet = await http(reportHandler, { token: a.idToken, body: { holdem: 'poke', room: T.code } });
  assert.equal(quiet.status, 200);
  assert.equal(quiet.body.changed, false);
  assert.ok(!/tx;dur/.test(quiet.headers['server-timing']), 'a poke with nothing due never opens a transaction');
  assert.equal((await http(reportHandler, { token: a.idToken, body: { holdem: 'nope', room: T.code } })).status, 400);
  // the classic report path is untouched
  const r = await http(reportHandler, { token: a.idToken, body: { code: 'ZZZZ', matchId: 'abc123' } });
  assert.equal(r.status, 200);
  assert.equal(r.body.ok, false);
  void PAUSE;
});

// THE HARDENING PASS — B11 (THE SERVER REVIEW's dealer/h05: a room member NOT seated forced the full path — the whole record read + 7 nodes —
// on every refused call): the small checks first; a hand's move from a non-seated member is refused before the record is ever read
test('THE HARDENING PASS — B11: a non-seated room member\'s act is refused BEFORE the record is read (no `load` mark); a seat\'s act still plays', async () => {
  const uids = ['u-b11a', 'u-b11b'];
  const T = await new Table(uids, { seed: 'hb11' }).seed();
  assert.ok((await T.call(T.host, { holdem: 'start', mode: 'cash' })).ok);
  await ref(`rooms/${T.code}/players/u-b11x`).set({ name: 'X', color: 'cyan', avatar: 'bolt', joinedAt: 9 });   // (in the room AFTER the deal — never dealt in)
  const pub = await T.pub();
  const marks = [], timing = { mark: k => marks.push(k) };
  let err = null;
  try { await holdemAction('u-b11x', { room: T.code, holdem: 'act', hand: pub.hand, seq: pub.seq, action: 'fold' }, clock, timing); } catch (e) { err = e; }
  assert.ok(err instanceof ApiError && err.code === 'not_seated', `refused: ${err && err.code}`);
  assert.ok(!marks.includes('load'), `the record was never read (marks: ${marks.join(', ')})`);
  assert.equal((await val(`hrec/${T.code}/s`)).length, 2, 'the small seat list beside the record');
  // a guest's END GAME: refused as not the host — before the record too
  marks.length = 0; err = null;
  try { await holdemAction(uids[1], { room: T.code, holdem: 'endSession' }, clock, timing); } catch (e) { err = e; }
  assert.ok(err instanceof ApiError && err.code === 'not_host' && !marks.includes('load'));
  await ref('/').update({ [`rooms/${T.code}`]: null, [`hrec/${T.code}`]: null, [`hole/${T.code}`]: null });
});
