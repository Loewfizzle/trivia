// THE ONE-RUN LOCK (THE TWO MORE GIFTS PASS — Group 0; tests/integration/kit/run-lock.mjs): a harbor run takes a machine-wide lock; a second run
// WAITS while the holder lives; a dead holder's lock is taken over; a run's own shards (the env mark) take nothing; free() lets the next one in.
// THE SMALL FIXES PASS — THE LOCK COVERS EVERY TIMING CHECK: a READERS-WRITER lock — a timing run waits for every suite to finish; a suite waits
// while a timing run holds it; every suite + timing script is wired to it (the browser kit, the emulator suites, the unit suite's guard).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, writeFileSync, readFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { takeRunLock, markSuite, suiteMarks, timingHolder, timingBeside } from './integration/kit/run-lock.mjs';

const path = join(tmpdir(), `ns-run-lock-test-${process.pid}.lock`);
const dir = join(tmpdir(), `ns-run-lock-test-${process.pid}-suites`);
const quiet = () => {};
const own = { path, dir };   // (never the machine's real lock / marks: a real harbor run or this very suite's guard must not mix in)

test('the lock: taken with our pid, freed; a dead holder taken over; a shard takes nothing; a live holder makes the next run WAIT', async () => {
  rmSync(dir, { recursive: true, force: true });
  const env = {};
  const free = await takeRunLock({ ...own, env, log: quiet });
  assert.equal(readFileSync(path, 'utf8'), String(process.pid));
  assert.equal(env.NS_HARBOR_LOCK_HELD, String(process.pid), 'this run\'s shards inherit the mark');
  const shard = await takeRunLock({ ...own, env, log: quiet });   // (a shard: the mark set — nothing taken, nothing freed)
  shard(); assert.ok(existsSync(path));
  free(); assert.ok(!existsSync(path), 'freed');
  writeFileSync(path, '999999');   // (a killed run's lock — no such process)
  const f2 = await takeRunLock({ ...own, env: {}, log: quiet });
  assert.equal(readFileSync(path, 'utf8'), String(process.pid), 'a dead holder\'s lock is taken over'); f2();
  writeFileSync(path, String(process.ppid));   // (a LIVE holder: our parent process)
  const said = [];
  await assert.rejects(takeRunLock({ ...own, env: {}, log: m => said.push(m), wait: 300, poll: 50 }), /still held/);
  assert.match(said[0], /another harbor run \(pid \d+\) is running on this machine — waiting for it/);
  writeFileSync(path, '999999'); (await takeRunLock({ ...own, env: {}, log: quiet }))();
});

test('THE SMALL FIXES PASS — a SUITE waits while a timing run holds the machine; many suites at once; their marks go with them', async () => {
  rmSync(dir, { recursive: true, force: true });
  // a live timing holder (our parent) → a suite waits, and its mark is never left behind while it waits
  writeFileSync(path, String(process.ppid));
  const said = [];
  await assert.rejects(takeRunLock({ ...own, kind: 'suite', label: 'smoke', env: {}, log: m => said.push(m), wait: 300, poll: 50 }), /still held by the timing run/);
  assert.match(said[0], /a timing run \(pid \d+\) holds this machine — smoke waits for it/);
  assert.deepEqual(suiteMarks(dir), [], 'a waiting suite leaves no mark');
  // the holder gone → the suite runs, marked; a second suite at the same time is fine (shared)
  writeFileSync(path, '999999');
  const e1 = {}, s1 = await takeRunLock({ ...own, kind: 'suite', label: 'smoke', env: e1, log: quiet });
  assert.equal(e1.NS_SUITE_MARK, String(process.pid), 'its own children are covered');
  assert.deepEqual(suiteMarks(dir).map(m => m.label), ['smoke']);
  const child = await takeRunLock({ ...own, kind: 'suite', label: 'again', env: e1, log: quiet });   // (a suite's own child: nothing more)
  child(); assert.equal(suiteMarks(dir).length, 1);
  s1(); assert.deepEqual(suiteMarks(dir), [], 'freed');
  // inside a timing run (its env mark) a suite takes nothing
  const inTiming = await takeRunLock({ ...own, kind: 'suite', env: { NS_HARBOR_LOCK_HELD: '1' }, log: quiet });
  inTiming(); assert.deepEqual(suiteMarks(dir), []);
});

test('THE SMALL FIXES PASS — a TIMING run waits for the machine to be QUIET (every suite done), then holds it; dead + old marks are stale', async () => {
  rmSync(dir, { recursive: true, force: true }); try { rmSync(path); } catch {}
  markSuite({ pid: process.ppid, label: 'the unit suite (node --test)', dir });   // (a LIVE suite: our parent)
  const said = [];
  await assert.rejects(takeRunLock({ ...own, env: {}, log: m => said.push(m), wait: 300, poll: 50 }), /never went quiet/);
  assert.match(said[0], /waiting for the machine to be quiet — the unit suite \(node --test\) \(pid \d+\) still running/);
  assert.ok(!existsSync(path), 'a run that gave up leaves the lock free');
  // a dead suite's mark + an old one are not load
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, '999999'), JSON.stringify({ label: 'killed', at: Date.now() }));
  writeFileSync(join(dir, String(process.ppid)), JSON.stringify({ label: 'ancient', at: Date.now() - 7 * 3600e3 }));
  writeFileSync(join(dir, String(process.pid)), JSON.stringify({ label: 'the guard\'s, past its ttl', at: Date.now() - 31 * 60e3, ttl: 30 * 60e3 }));
  assert.deepEqual(suiteMarks(dir), []);
  assert.deepEqual(readdirSync(dir), [], 'stale marks removed (a dead pid, past 6 h, past its own ttl)');
  // quiet → it holds; a suite that starts anyway (the plain unit command takes no wait) is NAMED in the timing run's log
  const log = [], env = {};
  const free = await takeRunLock({ ...own, env, log: m => log.push(m), poll: 30 });
  assert.equal(timingHolder(path), process.pid);
  markSuite({ pid: process.ppid, label: 'the unit suite (node --test)', dir });
  await new Promise(r => setTimeout(r, 150));
  assert.ok(log.some(m => /OUTSIDE LOAD — the unit suite \(node --test\) \(pid \d+\) started during this timing run/.test(m)), log.join('\n'));
  free(); assert.equal(timingHolder(path), 0);
  rmSync(dir, { recursive: true, force: true });
});

test('THE UNIT SUITE\'S GUARD: a timing run that came later WAITS for our mark (not beside us); one that holds the machine with no mark of ours standing is named', async () => {
  rmSync(dir, { recursive: true, force: true }); rmSync(path, { force: true });
  const env = {}, free = await takeRunLock({ ...own, kind: 'suite', label: 'us', env, log: quiet }); assert.equal(timingBeside({ ...own, env }), 0, 'nobody there');
  let in_ = false; const t = takeRunLock({ ...own, env: {}, pid: process.ppid, log: quiet, poll: 20 }).then(f => { in_ = true; return f; });   // (a timing run claims while our mark stands)
  await new Promise(r => setTimeout(r, 120)); assert.equal(timingHolder(path), process.ppid, 'its pid is in the lock already'); assert.equal(in_, false, 'and it is still waiting'); assert.equal(timingBeside({ ...own, env }), 0, 'so it is not beside us');
  assert.equal(timingBeside({ ...own, env: {} }), process.ppid, 'a plain node --test (no mark it was let in with): RED by name');
  free(); const f = await t; assert.equal(in_, true); assert.equal(timingBeside({ ...own, env: { NS_SUITE_MARK: String(process.pid) } }), process.ppid, 'our mark gone, it measures: named'); f(); rmSync(path, { force: true });
});

test('THE SMALL FIXES PASS — every suite + timing script is wired to THE ONE-RUN LOCK', () => {
  const rd = p => readFileSync(new URL(p, import.meta.url), 'utf8');
  const kit = rd('./integration/kit/puppeteer.mjs');
  assert.match(kit, /await takeRunLock\(\{ kind: timing \? 'timing' : 'suite', label: scriptName\(\) \}\)/, 'every test browser takes it at launch');
  for (const f of ['card-swap', 'strip-match', 'title-perf', 'vault-bench', 'perf-signal', 'load-frames', 'highrise-tapframe', 'jaywalk-tapframe'])
    assert.match(rd(`./integration/${f}.mjs`), /puppeteer\.launch\(\{ timing: true,/, `${f}: a timing script takes the EXCLUSIVE kind`);
  assert.match(rd('./integration/e2e-harbor.mjs'), /await takeRunLock\(\{ log \}\)/, 'the harbor run: timing');
  const dirInt = new URL('./integration/', import.meta.url);
  for (const f of readdirSync(dirInt).filter(n => n.endsWith('.test.mjs')))
    assert.match(rd(`./integration/${f}`), /^import '\.\/kit\/suite-lock\.mjs';/m, `${f}: an emulator suite takes the SUITE kind`);
  assert.match(rd('./unit.mjs'), /takeRunLock\(\{ kind: 'suite'/);
  assert.match(rd('./run-lock-guard.test.mjs'), /markSuite\(\{ pid: inRunner \? process\.ppid : process\.pid/);
});
