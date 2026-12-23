// OVERCLOCK SOLO SCORES — BUG HUNT (Dec 22; docs/overclock.md "OC SOLO — BUG HUNT"): THE GO on a slow line, the leaves on a dead one, one number for
// the end screen + the share card, the one line of a run that does not count. The REAL phone modules over a fake database with a real line: every
// message takes `LAT` one way, arrives in order, is judged by the server's own state when it arrives. (The browser halves: e2e-oc-end · e2e-oc-lost.)
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
const D = globalThis.__D = { lat: 40, now: () => Date.now() + 700, db: {}, log: [], refuse: null, busy: 0 };
const at = p => p.split('/').reduce((o, k) => (o == null ? undefined : o[k]), D.db);
const put = (p, v) => { const K = p.split('/'), l = K.pop(); let o = D.db; for (const k of K) o = (o[k] ??= {}); o[l] = v; };
const TS = { '.sv': 'timestamp' }, real = v => (v && v['.sv'] ? D.now() : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, real(x)])) : v);
/** one round trip: the message reaches the server after `lat` (in order), its answer after `lat` more */
D.trip = f => new Promise((res, rej) => setTimeout(() => { let v, e; try { v = f(); } catch (x) { e = x; } setTimeout(() => (e ? rej(e) : res(v)), D.lat); }, D.lat));
// (as the real SDK: a write not answered yet is already shown here, its server time a GUESS of this phone's — `est`; a listener hears the guess, then the
//  server's own value just before the write's answer)
D.pend = new Map(); D.ears = new Set(); D.seen = {}; const GUESS = 7;
const est = v => (v && v['.sv'] ? D.now() + GUESS : v);
D.view = p => (D.pend.has(p) ? D.pend.get(p) : D.seen[p] ?? null);
const hear = () => { for (const e of D.ears) { const v = D.view(e.p); if (v !== e.last) { e.last = v; e.cb({ val: () => v }); } } };
D.on = (p, cb) => { const e = { p, cb, last: undefined }; D.ears.add(e); if (D.pend.has(p)) hear(); D.trip(() => at(p) ?? null).then(v => { D.seen[p] = v; hear(); }); return () => D.ears.delete(e); };
D.write = (path, patch) => { const P = Object.entries(patch).map(([k, v]) => [k ? `${path}/${k}` : path, est(v)]); for (const [p, v] of P) D.pend.set(p, v); const out = D.send(path, patch); hear(); /* (repoUpdate: sent first, then heard) */ const back = () => { for (const [p] of P) { D.pend.delete(p); for (const e of D.ears) if (e.p === p) D.seen[p] = at(p) ?? null; } hear(); }; return out.then(v => { back(); return v; }, e => { back(); throw e; }); };
D.send = (path, patch) => D.trip(() => {
  const w = Object.entries(patch).map(([k, v]) => [k ? `${path}/${k}` : path, real(v)]);
  for (const [p] of w) if (D.refuse && D.refuse(p, patch)) throw new Error('PERMISSION_DENIED');
  // (the rules that matter here: a leaf + the head + the GO are written once; the GO needs the stamp)
  for (const [p] of w) { if (/\/(go|h|c\/\d+)$/.test(p) && at(p) != null) throw new Error('PERMISSION_DENIED'); if (/\/go$/.test(p) && !(at(p.split('/').slice(0, 4).join('/') + '/t0') > 0)) throw new Error('PERMISSION_DENIED'); }
  for (const [p, v] of w) put(p, v);
  D.log.push(...w.map(([p]) => p));
});
D.get = path => (D.pend.has(path) ? Promise.resolve({ val: () => D.pend.get(path), exists: () => true }) : D.trip(() => { const v = at(path); return { val: () => (v === undefined ? null : v), exists: () => v != null }; }));
D.tx = (path, f) => D.trip(() => { const v = f(at(path) ?? null); if (v !== undefined) put(path, real(v)); });
const FB = `const D=globalThis.__D;export const dbRef=p=>p;export const get=p=>D.get(p);export const onValue=(p,cb)=>D.on(p,cb);export const update=(p,x)=>D.write(p,x);export const set=(p,x)=>D.write(p,{'':x});export const serverTimestamp=()=>({'.sv':'timestamp'});export const runTransaction=(p,f)=>D.tx(p,f);export const expectRefusal=()=>{};export const serverNow=()=>D.now();`;
const js = new URL('../js/', import.meta.url).href, S = { [`${js}firebase.js`]: FB };
register(`data:text/javascript,${encodeURIComponent(`const S=${JSON.stringify(S)};export async function resolve(s,c,n){const r=await n(s,c);const k=r.url.split('?')[0];return S[k]?{url:'data:text/javascript,'+encodeURIComponent(S[k]),shortCircuit:true,format:'module'}:r}`)}`);
const { soloGo, treeOf, nodeOf } = await import('../js/games/overclock/solo-go.js');

/** the mocked clock on by `ms`, every promise in between answered */
const pass = async ms => { for (let t = 0; t < ms; t += 10) { mock.timers.tick(10); await new Promise(r => setImmediate(r)); } };
const fresh = lat => { Object.assign(D, { lat, db: { rooms: { MOON: {} } }, log: [], refuse: null, seen: {} }); D.pend.clear(); D.ears.clear(); };
const ask = async (m, budgetMs) => { let v = null; soloGo({ code: 'MOON', matchId: m, uid: 'me', head: { m: 'quick', pl: '' }, budgetMs }).then(x => { v = x; }); const t0 = Date.now(); while (v == null && Date.now() - t0 < budgetMs + 100) await pass(10); return { go: v, ms: Date.now() - t0 }; };
/** what a SOLO start really leaves THE GO: the walk inside is 2 s (core/room-show.js START.solo) → index.js: min(3500, max(3000, …) − 1000) */
const BUDGET = 2000;

test('THE GO COMES BACK ON A SLOW LINE: 600 and 900 ms a round trip, inside the 2 s a solo start leaves it — the first run and PLAY AGAIN', async t => {
  mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1_800_000_000_000 }); t.after(() => mock.timers.reset());
  for (const rtt of [80, 300, 600, 900]) {
    fresh(rtt / 2);
    for (const m of ['one', 'two']) {
      const r = await ask(m, BUDGET);
      assert.ok(r.go > 0, `${rtt} ms a round trip, run ${m}: no GO in ${BUDGET} ms — the run would play unproven`);
      assert.equal(r.go, at(`${nodeOf('MOON', m, 'me')}/go`), 'the GO the phone deals from = the one the server keeps');
      assert.ok(at(`${treeOf('MOON', m)}/t0`) <= r.go, 'the stamp first');
      assert.ok(D.log.indexOf(`${treeOf('MOON', m)}/t0`) < D.log.indexOf(`${nodeOf('MOON', m, 'me')}/go`));
    }
    assert.equal(at('rooms/MOON/pt').n, 2, 'one stamp a run');
  }
});
test('… the stamp refused the first time (the rules before THE LOCKDOWN): the GO is asked again behind the one that lands', async t => {
  mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1_800_000_000_000 }); t.after(() => mock.timers.reset());
  fresh(40); D.refuse = (p, patch) => Object.keys(patch).some(k => k.startsWith('pm/'));
  const r = await ask('old', BUDGET);
  assert.ok(r.go > 0 && r.go === at(`${nodeOf('MOON', 'old', 'me')}/go`));
});
test('… no answer = 0 at the budget, never later; a GO already there (a start tried twice) is never a second one', async t => {
  mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1_800_000_000_000 }); t.after(() => mock.timers.reset());
  fresh(60_000); const r = await ask('dead', BUDGET); assert.equal(r.go, 0); assert.ok(r.ms <= BUDGET + 20, `${r.ms}`);
  fresh(40); const a = await ask('twice', BUDGET), b = await ask('twice', BUDGET);
  assert.ok(a.go > 0); assert.equal(at(`${nodeOf('MOON', 'twice', 'me')}/go`), a.go, 'written once');
  assert.ok(b.go === a.go || b.go === 0);
});

// ---------------------------------------------------------------------------------------------- HONEST PLAY: the phone's score = the server's
const { playSoloRun, W } = await import('./fixtures/oc-solo.mjs');
const { judgeOcSolo, makeLeaf, RX_WALL_SLACK_MS } = await import('../js/games/overclock/proof.js');
const { computeResults, MODES } = await import('../js/games/overclock/logic.js');
const { SKILL_TYPES } = await import('../js/games/overclock/challenges.js');
const { ocBank } = await import('../api/_lib/oc-banks.js');
const { readFileSync } = await import('node:fs');
const judge = (run, node = run.node, ps = run.game.ps) => judgeOcSolo({ code: run.code, matchId: run.matchId, uid: run.uid, node, ps, bank: ocBank, answersFor: W.answersFor, isValid: W.isValid });
const phoneSum = run => Object.values(run.phone).reduce((s, r) => s + r.pts, 0);

test('HONEST RUNS, 600 QUICK + 300 STANDARD, every type at every level it is dealt: the phone\'s score = the server\'s — with the room\'s own stamps, and once the room has moved on (PLAY AGAIN)', () => {
  const seen = new Map();
  for (const [mode, n] of [['quick', 600], ['standard', 300]]) for (let i = 0; i < n; i++) {
    const run = playSoloRun({ mode, matchId: `h${mode[0]}${i}`, go: 1_790_000_000_000 + i * 104_729, p: [1, 0.85, 0.6, 0.3][i % 4], speed: [0, 0.02, 0.2, 0.5, 0.9][i % 5], seedTag: `bug${i}` });
    run.order.forEach((t, ci) => { if (!seen.has(t)) seen.set(t, new Set()); seen.get(t).add(ci / (MODES[mode] - 1)); });
    for (const ps of [run.game.ps, null]) { const J = judge(run, run.node, ps); assert.ok(J.ok, `${mode} ${i}: ${J.why}`); assert.equal(J.score, phoneSum(run), `${mode} ${i} (${run.order})`); }
  }
  assert.equal(seen.size, SKILL_TYPES.length, 'every type was dealt'); for (const [t, s] of seen) assert.ok(s.size >= 8, `${t}: early, middle and last (${s.size})`);
});

test('SIGNAL LOCK, INTERRUPTED (a refresh, the phone locked in the middle of it): the time away is never taken for slow taps — the same points as the phone showed', () => {
  let n = 0, hurt = 0;
  for (let i = 0; n < 40; i++) {
    const run = playSoloRun({ matchId: `rx${i}`, go: 1_790_000_000_000 + i * 7001, p: 0.9, seedTag: `rx${i}` }), ci = run.order.indexOf('reflex');
    if (ci < 0 || !run.node.c[ci].k || run.phone[ci].ok < 1) continue;
    n++;
    for (const away of [6000, 12_000]) {
      const node = structuredClone(run.node), L = node.c[ci];
      for (const k of Object.keys(node.c)) if (Number(k) >= ci) node.c[k].at += away;
      for (const k of Object.keys(node.c)) if (Number(k) > ci) node.c[k].s += away;
      if (judge(run, node, null).results[ci][run.uid].pts < run.phone[ci].pts) hurt++;   // (sent as a FINISH: the wall clock's rule reads the time away as reaction time)
      const { at, k: _k, ...rest } = L;
      node.c[ci] = { ...rest, at };
      assert.equal(judge(run, node, null).results[ci][run.uid].pts, run.phone[ci].pts, `away ${away} ms`);
    }
  }
  assert.ok(hurt > 40, `why the phone never sends an interrupted one as a finish (${hurt} of 80 lost points)`);
  const v = readFileSync('js/games/overclock/view.js', 'utf8');
  assert.match(v, /done: done && !\(chal\.broke && chal\.spec\.type === 'reflex'\)/, 'view.js#leafFor: an interrupted SIGNAL LOCK is no finish');
  assert.match(v, /document\.hidden && chal && !chal\.done\) chal\.broke = true/); assert.match(v, /broke: \(mine\.p \|\| 0\) > 0 \|\|/);
  assert.equal(makeLeaf({ pv: [200], deal: null, start: 1, ok: 1, done: false }).k, undefined); assert.equal(RX_WALL_SLACK_MS, 4000);
});

// ---------------------------------------------------------------------------------------------- THE END SCREEN: one number, one line
const E = await import('../js/games/overclock/solo-end.js');
const { overclockSolo, whyCode } = await import('../api/_lib/overclock.js');

test('THE LINE of a run that does not count: no GO · refused, with the reason · never for a run that counted, scored nothing, or a room match', () => {
  const solo = { participants: { a: true }, pv: 1 }, N = E.NOT_COUNTED;
  assert.equal(E.noteFor({ participants: { a: true } }), N.net); assert.equal(E.unprovenRun(solo), false);
  assert.equal(E.noteFor(solo, null, 900), '', 'no answer yet: nothing is said');
  assert.equal(E.noteFor(solo, { sc: 900 }, 900), ''); assert.equal(E.noteFor(solo, { skip: 'empty', nc: 'check' }, 0), '', 'a run of 0 points');
  for (const k of ['lost', 'old', 'check']) assert.equal(E.noteFor(solo, { skip: 'empty', nc: k }, 900), N[k]);
  assert.equal(E.noteFor(solo, { skip: 'empty' }, 900), N.check, 'an older server\'s answer (no reason in it)');
  assert.equal(E.noteFor(solo, { none: true, error: 'unverifiable' }, 900), N.check); assert.equal(E.noteFor(solo, { none: true, error: 'too_old' }, 900), N.late);
  assert.equal(E.noteFor(solo, { skip: 'counted' }, 900), ''); assert.equal(E.noteFor({ participants: { a: true, b: true } }, { none: true, error: 'x' }, 900), '', 'a room match: never');
  for (const t of Object.values(N)) assert.ok(/^NOT COUNTED — /.test(t) && t.length <= 40, t);
});
test('… the reason is the judge\'s own: a leaf that never came = lost · an item of another build\'s pool (a deploy in the middle of the run) = old · else check', () => {
  let old = 0, lost = 0;
  for (let i = 0; i < 40; i++) {
    const run = playSoloRun({ matchId: `why${i}`, go: 1_790_000_000_000 + i * 999_983, p: 0.8, seedTag: `why${i}` });
    const S = n => overclockSolo({ code: run.code, matchId: run.matchId, uid: run.uid, node: n, game: run.game, now: 9e12, nightAt: 1 }).v;
    const gone = structuredClone(run.node); delete gone.c[i % 6]; assert.equal(whyCode(S(gone).why), 'lost'); lost++;
    const ci = Object.keys(run.node.c).find(k => /"[a-z]/i.test(run.node.c[k].d || '')); if (ci == null) continue;
    const other = structuredClone(run.node); other.c[ci].d = JSON.stringify(JSON.parse(other.c[ci].d).map(x => (typeof x === 'string' ? 'dropped-by-the-deploy' : x)));
    const v = S(other); assert.equal(v.ok, false, 'never graded against another item'); assert.equal(whyCode(v.why), 'old'); old++;
  }
  assert.ok(old > 20 && lost === 40); assert.equal(whyCode('a leaf past the run'), 'check');
});
test('THE COUNT-UP is turned to the server\'s number whenever it lands: before it, inside it, after it — and never writes the old one back', () => {
  for (const when of [-1, 0, 300, 1399, 1500]) {
    let now = 0; const el = { textContent: '0' }, live = [];
    const countUp = (e, from, to, ms) => { const r = { on: true, t0: now, step: () => { if (r.on) { const k = Math.min(1, (now - r.t0) / ms); e.textContent = String(Math.round(from + (to - from) * k)); if (k === 1) r.on = false; } } }; live.push(r); return () => { r.on = false; }; };
    const B = E.soloNumber(el, { countUp, fmt: String, now: () => now }); B.aim(4120);
    if (when < 0) B.set(3907); B.count();
    for (now = 0; now <= 4000; now += 1) { if (now === when) B.set(3907); live.forEach(r => r.step()); }
    assert.equal(el.textContent, '3907', `the answer at ${when} ms`); assert.ok(live.filter(r => r.on).length === 0);
  }
});

// ---------------------------------------------------------------------------------------------- FAKED PLAY (the fresh reader's scripts, Dec 22)
test('A DEAL THAT NAMES THE SAME ITEM TWICE is no deal the game makes: refused — and honest runs never carry one, a night that has used up every item included', async () => {
  const { dealMatch } = await import('../js/games/overclock/deal.js');
  const { BANK_TYPES } = await import('../js/games/overclock/banks.js');
  const banks = Object.fromEntries(BANK_TYPES.map(t => [t, ocBank(t)])), forged = new Set();
  for (let i = 0; i < 400 && forged.size < 4; i++) {
    const run = playSoloRun({ matchId: `dup${i}`, go: 1_790_000_000_000 + i * 500_009, p: 1, seedTag: `dup${i}` });
    for (const [ci, t] of run.order.entries()) {
      const L = run.node.c[ci]; if (!['higherlower', 'missinglink', 'spellcheck', 'trivia'].includes(t) || !L.d) continue;
      const node = structuredClone(run.node), d = JSON.parse(L.d); node.c[ci].d = JSON.stringify(d.map(() => d[0]));
      const J = judge(run, node); assert.equal(J.ok, false, `${t}: one item ${d.length} times`); assert.match(J.why, /same item twice/); forged.add(t);
    }
  }
  assert.equal(forged.size, 4);
  // (the honest side: a long night in one room — every deal remembers the last; until the pools run dry and past it)
  let used = {}, deals = 0;
  for (let i = 0; i < 1500; i++) {
    const seed = `night${i}`, order = ['higherlower', 'missinglink', 'spellcheck', 'trivia', 'truefalse', 'timeline'];
    const { deal, dk } = dealMatch({ seed, order, total: 6, banks, words: W.answersFor, used });
    for (const [ci, d] of Object.entries(deal)) { deals++; assert.equal(new Set(d).size, d.length, `${order[ci]} on match ${i} of the night: ${d}`); }
    for (const k of Object.values(dk)) for (const x of k.split(' ')) used[x] = true;
  }
  assert.ok(deals > 8000);
});
