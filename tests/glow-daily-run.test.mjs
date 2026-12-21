// GLOW WORDS' DAILY RUN, THE PHONE HALF ON A BAD LINE (THE BUG HUNT, Dec 21 — docs/glow.md "THE WORDS UP"): the REAL daily-run.js + the REAL judge
// (api/_lib/glow-run.js) over a fake socket that behaves as Firebase's (in order; a put in the air when the line drops is SENT AGAIN; the rules
// refuse a key already there, anything after `e`, anything past z). A FIXED test clock (mock timers) — no real waiting, no date.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

const W = globalThis.__W = { buttons: [], calls: [], today: { tries: { glow: { tries: [{ open: 1 }] } } } };
globalThis.document = { visibilityState: 'visible', body: { dataset: { look: 'night' } }, addEventListener() {}, removeEventListener() {} };
Object.assign(globalThis, { addEventListener() {}, removeEventListener() {}, getComputedStyle: () => ({ paddingTop: '0', paddingBottom: '0' }) });
globalThis.requestAnimationFrame = f => setTimeout(f, 16); globalThis.cancelAnimationFrame = t => clearTimeout(t);
register('./fixtures/glow-run-hooks.mjs', import.meta.url);
const { scoreRun } = await import('../api/_lib/glow-run.js');
const { buildDay, solve } = await import('../api/_lib/glow.js');
const { fingerprint } = await import('../js/games/glow/rules.js');
const V = await import('../js/games/glow/daily-run.js');
const day = { ...buildDay(4242), salt: 'abc' }, words = [...solve(day.g)].filter(([w]) => w.length <= 5);

mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1_800_000_000_000 });
/** the test clock on by `ms`, every promise in between answered */
async function pass(ms) { for (let t = 0; t < ms; t += 20) { mock.timers.tick(20); await new Promise(r => setImmediate(r)); } }

function socket(node, LAT = 40) {
  let gen = 0, online = true; const out = [], db = { LAT, writes: 0, loseAck: false, refused: 0 };
  const apply = p => {
    const m = /\/(?:c\/(\d+)|e)$/.exec(p.path), now = Date.now();
    const ok = now >= node.go && now <= node.z && node.e == null && (m[1] == null || node.c[m[1]] == null);
    if (ok) { if (m[1] != null) node.c[m[1]] = { s: p.v.s, at: now }; else node.e = now; } else db.refused++;
    return ok;
  };
  const send = p => { const g = gen; setTimeout(() => {
    if (!online || g !== gen) return;
    const ok = apply(p);
    if (db.loseAck) { db.loseAck = false; db.cut(); setTimeout(() => db.up(), 300); return; }
    setTimeout(() => { if (g !== gen) return; out.splice(out.indexOf(p), 1); if (ok) p.res(); else p.rej(new Error('PERMISSION_DENIED')); }, db.LAT);
  }, db.LAT); };
  db.set = (path, v) => new Promise((res, rej) => { db.writes++; const p = { path, v, res, rej }; out.push(p); if (online) send(p); });
  db.cut = () => { online = false; gen++; };
  db.up = () => { online = true; for (const p of [...out]) send(p); };
  return db;
}
/** a RESUMED run with `left` ms to go, mounted */
async function run(left, { api = {} } = {}) {
  const now = Date.now(), go = now - 80_000 + left, node = { go, z: go + 110_000, c: {} };
  W.db = socket(node); W.calls = []; W.buttons = []; W.strip = []; W.lcd = '';
  const S = { node, go };
  W.api = async (n, b) => {
    W.calls.push(b.action);
    await new Promise(r => setTimeout(r, 30));
    if (api[b.action]) return api[b.action](S);
    if (b.action === 'start') return { day: 'd20261222', startedAt: go, done: null, run: { grid: day.g, salt: day.salt, fp: [...solve(day.g).keys()].map(w => fingerprint(day.salt, w)), go, z: node.z, path: 'dly/glow/d20261222/w/u1', k: 0, words: [] } };
    if (b.action === 'finish') { const r = scoreRun({ day, go, z: node.z, node }); if (node.e == null) node.e = Date.now(); return { day: 'd20261222', score: r.s, counted: true, try: r }; }
    throw Object.assign(new Error('bad'), { status: 400, code: 'bad_action' });
  };
  const root = { kids: [], append(...k) { this.kids.push(...k); }, get textContent() { return this.kids.map(k => k.textContent).join(' '); } };
  const view = V.createView(), judge = V.createApiJudge();
  view.mount(root, { game: { day: 'd20261222' }, judge, onBack() {} });
  await pass(200);
  return Object.assign(S, { view, judge, root, trace: i => W.board.onTrace(words[i][1]), server: () => scoreRun({ day, go, z: node.z, node }) });
}

test('a good line: every word up, the card', async () => {
  const R = await run(6000);
  for (let i = 0; i < 5; i++) { R.trace(i); await pass(700); }
  await pass(5000);
  assert.equal(R.server().n, 5); assert.match(R.root.textContent, /5 WORDS/); R.view.unmount();
});

test('A LOST ANSWER: the line drops as a word lands (the SDK sends it again → refused, its key is there) — the words after it still count, none listed twice', async () => {
  const R = await run(9000);
  for (let i = 0; i < 6; i++) { if (i === 1) W.db.loseAck = true; R.trace(i); await pass(700); }
  await pass(9000);
  assert.equal(R.server().n, 6, 'all six on the server');
  assert.match(R.root.textContent, /6 WORDS/); assert.doesNotMatch(R.root.textContent, /REPEAT/, 'a word sent twice is never a line of its own');
  const n = W.db.writes; await pass(5000); assert.equal(W.db.writes, n, 'nothing more is written on the end card');
  R.view.unmount();
});

test('NO SIGNAL over the last seconds, back inside the server\'s window: the words go up AHEAD of the end; the player gets a card meanwhile', async () => {
  const R = await run(5000);
  R.trace(0); await pass(500); W.db.cut();
  for (let i = 1; i < 6; i++) { R.trace(i); await pass(600); }
  await pass(15_000);
  assert.match(R.root.textContent, /CHECK YOUR SIGNAL/, 'never stuck on TIME'); assert.equal(R.node.e, undefined);
  assert.ok(!W.calls.includes('finish'), 'never scored ahead of words still on their way');
  W.db.up(); await pass(1000);
  W.buttons.filter(b => b.label === 'TRY AGAIN').pop().onClick(); await pass(4000);
  assert.equal(R.server().n, 6); assert.match(R.root.textContent, /6 WORDS/);
  R.view.unmount();
});

test('NO SIGNAL for good (the server\'s window over): TRY AGAIN still ends in the server\'s verdict', async () => {
  const R = await run(3000);
  R.trace(0); await pass(400); W.db.cut(); R.trace(1);
  await pass(40_000);
  W.buttons.filter(b => b.label === 'TRY AGAIN').pop().onClick(); await pass(4000);
  assert.ok(W.calls.includes('finish')); assert.match(R.root.textContent, /1 WORD\b/);
  R.view.unmount();
});

test('‹ with a word in the air and another just found: both land; nothing is written after', async () => {
  const R = await run(20_000); W.db.LAT = 250;
  R.trace(0); await pass(300); R.trace(1); await pass(40); R.view.unmount();
  await pass(3000);
  assert.equal(R.server().n, 2);
  const n = W.db.writes; await pass(5000); assert.equal(W.db.writes, n);
});

test('THE ROOM WINS: the phone waits for its last words + the end, then asks the move the server knows (roomWins, the room in it)', async () => {
  const got = [];
  const R = await run(20_000, { api: { roomWins: () => { got.push('ok'); return {}; } } });
  R.trace(0); const ended = R.view.roomWon();
  assert.ok(ended && typeof ended.then === 'function', 'a Promise the screens wait on');
  let done = false; ended.then(() => { done = true; }); await pass(1000);
  assert.ok(done && R.node.e, '`e` answered'); assert.equal(R.server().n, 1);
  const p = R.judge.pause('ABCD'); await pass(100); await p; assert.deepEqual(got, ['ok']);
  R.view.unmount();
});

test('THE ROOM WINS never says SAVED over a GLOW WORDS run: its row says the room ends it (js/screens/daily.js reads it as a try ended)', async () => {
  const { readFileSync } = await import('node:fs'), { DAILIES } = await import('../js/config.js');
  assert.deepEqual(DAILIES.filter(d => d.roomEnds).map(d => d.id), ['glow']);
  const D = readFileSync(new URL('../js/screens/daily.js', import.meta.url), 'utf8');
  assert.match(D, /tries: !!\(row\.tries \|\| row\.roomEnds\),/); assert.match(D, /if \(r\.tries && !holds\) banner\(tryEndedLine\(r\.left\(\)\)\);/);
});

test('the day read back while the words could not be fetched: never NO WORDS THIS TIME', async () => {
  const R = await run(500, { api: { finish: () => ({ day: 'd20261222', score: 1_000_000, counted: true, try: null }) } });
  await pass(5000);
  assert.doesNotMatch(R.root.textContent, /NO WORDS THIS TIME/);
  R.view.unmount();
});
