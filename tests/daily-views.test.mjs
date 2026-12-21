// THE PASSWORD's + COAST CLEAR's REAL views on a bad line, a tap that skips, a screen left (THE BUG HUNT, Dec 21 — docs/games/passes/dailies-bug-hunt.md
// GROUP 2): the shipped view.js of each on a mini DOM (tests/fixtures/mini-dom.mjs), the SERVER's own pure rules behind it. A FIXED test clock.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { El, Node } from './fixtures/mini-dom.mjs';
globalThis.Element = El;
const L = await import('../js/games/password/logic.js');
const PV = await import('../js/games/password/view.js');
const C = await import('../js/games/coastclear/logic.js');
const CV = await import('../js/games/coastclear/view.js');
const { makeBoard } = await import('../api/_lib/cc-solve.js');
const { rngFrom } = await import('../js/core/rng.js');

const errs = []; process.on('unhandledRejection', e => errs.push(String(e && e.message)));
mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'], now: 1_800_000_000_000 });
async function pass(ms) { for (let t = 0; t < ms; t += 10) { mock.timers.tick(10); await new Promise(r => setImmediate(r)); } }
const until = async (f, ms = 12_000) => { for (let t = 0; t < ms; t += 10) { if (f()) return; await pass(10); } throw new Error(`never: ${f}`); };
const off = () => Object.assign(new Error('offline'), { status: 0, code: 'offline' });

// ---------------------------------------------------------------- THE PASSWORD
const W = ['CRANE', 'SLOTH'];
function pwServer(guesses = [], o = {}) {
  let run = L.createRun({ day: 'd20261221', startedAt: Date.now() - 60_000 });
  for (const w of guesses) run = L.serverGuess(run, w, W, Date.now()).run;
  const calls = [];
  return { calls, get run() { return run; }, canType: () => o.canType !== false,
    async start() { calls.push('start'); return { startedAt: run.startedAt, done: null, run: structuredClone(run), day: 'd20261221', now: Date.now() }; },
    async guess(w) { calls.push('guess'); if (o.guess) o.guess(calls); const r = L.serverGuess(run, w, W, Date.now()); run = r.run; return r.resp; },
    async finish() { calls.push('finish'); return { score: 2 }; } };
}
async function pw(judge) {
  const el = new El('div'), v = PV.createView(); v.mount(el, { uid: 'u', game: null, judge });
  const H = globalThis.__password; await until(() => !H.busy());
  return { el, v, H, say(w) { H.type(w); H.enter(); } };
}

test('THE PASSWORD: a tap that skips THE DOOR REVEAL, at any moment → the door\'s light is out in THE BACK ROOM', async () => {
  for (const at of [200, 400, 700, 1000, 1150, 1400, 1600, 1900, 2300]) {
    const m = await pw(pwServer()); m.say('CRANE'); await until(() => m.H.state().reveal);
    await pass(at); m.el.fire('pointerdown'); await pass(1600);
    const [glow, core] = m.el.querySelector('.pw-mo-edge').children;
    assert.deepEqual([glow.opacity(), core.opacity()], [0, 0], `tapped ${at} ms in`); assert.equal(m.H.state().door, 1);
    m.v.unmount();
  }
});
test('THE PASSWORD: LOCKED OUT in THE BACK ROOM never flashes the vault\'s win light; a real win still glows + fades', async () => {
  for (const [w, lit] of [['SLATE', false], ['SLOTH', true]]) {
    const m = await pw(pwServer(['CRANE', 'SLATE', 'SLATE', 'SLATE', 'SLATE', 'SLATE'])); let seen = 0;
    const glows = () => m.el.querySelectorAll('.pw-mo-panel-glow').reduce((n, x) => n + x._an.length, 0);
    m.say(w); await until(() => { seen = Math.max(seen, glows()); return m.H.state().end; }); await pass(30); seen = Math.max(seen, glows());
    assert.equal(seen > 0, lit, w); m.v.unmount();
  }
});
test('THE PASSWORD: the end screen leaves Enter to its buttons (SHARE · BACK TO THE DAILIES)', async () => {
  const m = await pw(pwServer(['CRANE'])); m.say('SLOTH'); await until(() => m.H.state().end);
  let taken = false; for (const f of globalThis.win.L.keydown) f({ key: 'Enter', preventDefault() { taken = true; } });
  assert.equal(taken, false); m.v.unmount();
});
test('THE PASSWORD: a second message stays its whole time (the first one\'s timer never cuts it)', async () => {
  const m = await pw(pwServer([], { canType: false })); m.say('ZZZZZ'); await pass(2000); m.H.enter(); await pass(1500);
  assert.ok(m.el.querySelector('.pw-note').classList.contains('is-on')); await pass(1200);
  assert.ok(!m.el.querySelector('.pw-note').classList.contains('is-on')); m.v.unmount();
});
test('THE PASSWORD: a page left open over two 4 am turns (its day too old) asks for the run again — never NO SIGNAL for good', async () => {
  const j = pwServer([], { guess: calls => { if (calls.filter(c => c === 'guess').length === 1) throw Object.assign(new Error('x'), { status: 400, code: 'bad_day' }); } });
  const m = await pw(j); m.say('SLATE'); await until(() => !m.H.busy() && j.calls.filter(c => c === 'start').length === 2);
  m.say('SLATE'); await pass(3000); assert.equal(j.run.doors[0].guesses.length, 1); m.v.unmount();
});
test('THE PASSWORD: left in the middle of a flip — nothing throws; entered + left 20 times: no listener, no node left', async () => {
  errs.length = 0;
  for (const t of [100, 300, 500, 700, 900]) { const m = await pw(pwServer()); m.say('SLATE'); await pass(t); m.v.unmount(); await pass(2500); }
  assert.deepEqual(errs, []);
  const keys = () => (globalThis.win.L.keydown || new Set()).size, k0 = keys();
  for (let i = 0; i < 20; i++) { const el = new El('div'), v = PV.createView(); v.mount(el, { uid: 'u', judge: pwServer() }); await pass(40); v.unmount(); assert.equal(el.childNodes.length, 0); }
  assert.equal(keys(), k0);
});

// ---------------------------------------------------------------- COAST CLEAR
const B = makeBoard(a => rngFrom(4242 + a)).board, N = C.countsOf(B);
function ccServer({ rtt = 60 } = {}) {
  const S = { rec: C.newRecord(Date.now() - 30_000), calls: [], hook: null };
  const net = async (name, f) => {
    S.calls.push(name); const h = S.hook && S.hook(name);
    await new Promise(r => setTimeout(r, rtt / 2)); if (h === 'never') throw off();
    const r = f(); await new Promise(res => setTimeout(res, rtt / 2 + (typeof h === 'number' ? h : 0)));
    if (h === 'lost') throw off(); if (r instanceof Error) throw r;
    return { ...r, now: Date.now() };
  };
  const act = (a, args) => { const r = C.serverAct(B, S.rec, a, args, Date.now()); if (r.record) S.rec = r.record; return r.refused ? Object.assign(new Error(r.refused), { status: r.status, code: r.refused === 'done' ? 'finished' : r.refused }) : r.resp; };
  S.j = { start: () => net('start', () => ({ run: C.runView(S.rec, B), startedAt: S.rec.st, day: 'd20261222', done: S.score ?? null })),
    dig: c => net('dig', () => act('dig', { cell: c })), chord: (c, b) => net('chord', () => act('chord', { cell: c, buoys: b })),
    moves: l => net('moves', () => ({ answers: l.map(m => { const r = act(m.a, m); return r instanceof Error ? { refused: r.code } : r; }) })),
    resume: () => net('resume', () => act('resume', {})),
    finish: () => net('finish', () => { S.score = C.replay(S.rec, B).score; return { score: S.score }; }) };
  return S;
}
async function cc(S) { const el = new El('div'), v = CV.createView(); v.mount(el, { judge: S.j, uid: 'u', game: { run: C.emptyView() }, onBack() {} }); await pass(200); return { el, v, H: globalThis.__coastclear }; }
const safeOf = H => [...Array(B.w * B.h).keys()].filter(i => N[i] > 0 && !H.view().open.some(o => o[0] === i));

test('COAST CLEAR: the third spot\'s show (the sweep, then CAUGHT) plays whole even with another tap queued behind it', async () => {
  const time = async extra => {
    const S = ccServer({ rtt: 120 }), m = await cc(S), far = safeOf(m.H)[0];
    m.H.tap(B.lights[0]); await pass(1300); m.H.tap(B.lights[1]); await pass(1300);
    const t0 = Date.now(); m.H.tap(B.lights[2]); if (extra) m.H.tap(far);
    await until(() => m.H.state().end); const t = Date.now() - t0; m.v.unmount(); return t;
  };
  const alone = await time(false), queued = await time(true);
  assert.ok(Math.abs(queued - alone) <= 60, `${queued} vs ${alone} ms`);
});
test('COAST CLEAR: an old START\'s answer never takes back a number that landed since', async () => {
  const S = ccServer(), m = await cc(S), c = safeOf(m.H)[0];
  S.hook = n => (n === 'start' ? 150 : null); m.H.resync(); m.H.tap(c); await pass(120);
  const shown = () => m.H.view().open.some(o => o[0] === c);
  assert.ok(shown()); for (let t = 0; t < 600; t += 10) { await pass(10); assert.ok(shown(), `gone ${t} ms later`); }
  m.v.unmount();
});
test('COAST CLEAR + THE PASSWORD + GLOW WORDS: a painting whose download HANGS never keeps the board hidden while its clock runs', async () => {
  const Real = globalThis.Image; globalThis.Image = class extends Real { decode() { return new Promise(() => {}); } };
  try { const m = await cc(ccServer()); await pass(7000); assert.ok(!m.el.classList.contains('cc-bare')); m.v.unmount(); } finally { globalThis.Image = Real; }
});
test('COAST CLEAR: entered + left 20 times, a dig on its way: no hook, no node left, nothing thrown', async () => {
  errs.length = 0;
  for (let i = 0; i < 20; i++) { const S = ccServer(), el = new El('div'), v = CV.createView(); v.mount(el, { judge: S.j, uid: 'u', game: { run: C.emptyView() } }); await pass(150); globalThis.__coastclear.tap(safeOf(globalThis.__coastclear)[0]); await pass(30); v.unmount(); assert.equal(el.childNodes.length, 0); const n = S.calls.length; await pass(400); assert.equal(S.calls.length, n); }
  assert.deepEqual(errs, []); assert.equal(globalThis.__coastclear, undefined);
});

// ---------------------------------------------------------------- GLOW WORDS (its swipe; the run on a bad line: tests/glow-daily-run.test.mjs)
test('GLOW WORDS: a swipe the phone takes away (a call, the control centre) clears the half-built word — the board says so to the LCD', async () => {
  const { createBoard } = await import('../js/games/glow/board.js');
  const said = [], root = new El('div'), B2 = createBoard(root, { look: () => 'night', onStep: p => said.push(p.length), onTrace: () => ({ v: 'bad' }) });
  B2.layout({ x: 0, y: 0, w: 100, h: 100, pad: 22, gap: 4 }); B2.setGrid('ABCDEFGHIJKLMNOP'); B2.setLive(true);
  const at = root.all().find(e => e.L.pointerdown && e.L.pointerdown.size), e = { pointerId: 1, isPrimary: true, button: 0, clientX: 12.5, clientY: 1.25, preventDefault() {}, isTrusted: false };
  at.setPointerCapture = () => {};
  at.fire('pointerdown', e); assert.deepEqual(said, [1]);
  at.fire('pointercancel', e); assert.deepEqual(said, [1, 0]);
  B2.destroy();
});

// ---------------------------------------------------------------- a REFUSED start (the cold review)
test('COAST CLEAR + THE PASSWORD: a START the server refuses (the day turned under the ticket · the card gone) says so and keeps saying it', async () => {
  const no = () => Promise.reject(Object.assign(new Error('x'), { status: 404, code: 'no_daily' })), J = { start: no, dig: no, chord: no, moves: no, resume: no, guess: no, finish: no, canType: () => true };
  for (const [V, cls, g] of [[CV, 'cc-note', { run: C.emptyView() }], [PV, 'pw-note', null]]) {
    const el = new El('div'), v = V.createView(); v.mount(el, { judge: J, uid: 'u', game: g }); await pass(6000);
    const n = el.querySelector(`.${cls}`); assert.ok(n.classList.contains('is-on'), cls); assert.match(n.textContent, /^COULDN’T OPEN · GO BACK$/); v.unmount();
  }
});
