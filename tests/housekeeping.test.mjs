// THE HOTFIX PASS (Dec 26) — THE QUIET WEEK: the day's own call asks for the log prune + the old nodes' sweep (api/_lib/housekeeping.js). Their windows on the real
// database: tests/integration/server.test.mjs "THE QUIET WEEK".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
/** the module with its two jobs left out (they load the server's database package: this job installs nothing) */
const load = async () => { const src = read('api/_lib/housekeeping.js').replace(/^import .*$/gm, '').replace('jobs = [pruneLogsIfDue, sweepOldNodesIfDue]', 'jobs = []'); return import(`data:text/javascript;base64,${Buffer.from(src).toString('base64')}`); };

test('`today` asks and never waits; the error log still asks too', () => {
  const d = read('api/daily.js'), at = d.indexOf("case 'today': {"), today = d.slice(at, d.indexOf('if (!pid)', at));
  assert.match(today, /^\s+housekeeping\(now\);/m); assert.doesNotMatch(d, /await housekeeping/);
  assert.match(read('api/log.js'), /if \(kept\) await pruneLogsIfDue\(/); assert.match(read('api/log.js'), /if \(kept\) await sweepOldNodesIfDue\(/);
  assert.match(read('api/_lib/housekeeping.js'), /jobs = \[pruneLogsIfDue, sweepOldNodesIfDue\]/);
});
test('a job that fails or hangs never reaches the caller, and never stops the other; a warm function asks once in ten minutes', async () => {
  const H = await load(), ran = [], warn = console.warn; console.warn = () => {};
  try {
    const now = 1e12, jobs = [() => { throw new Error('at once'); }, async () => { throw new Error('later'); }, async t => { ran.push(t); return 'done'; }];
    assert.deepEqual(await H.housekeeping(now, jobs), [null, null, 'done']);
    assert.equal(H.housekeeping(now + H.ASK_MS - 1, jobs), null); assert.deepEqual(await H.housekeeping(now + H.ASK_MS, jobs), [null, null, 'done']); assert.equal(ran.length, 2);
    const p = H.housekeeping(now + 9 * H.ASK_MS, [() => new Promise(() => {})]); assert.equal(typeof p.then, 'function', 'a hung job: the caller has its promise and goes on');
  } finally { console.warn = warn; }
});
test('on Vercel the function stays awake for it (waitUntil)', async () => {
  const H = await load(), k = Symbol.for('@vercel/request-context'), kept = [], was = globalThis[k];
  try { globalThis[k] = { get: () => ({ waitUntil: p => kept.push(p) }) }; const p = H.housekeeping(1e12, []); assert.deepEqual(kept, [p]); await p; } finally { if (was === undefined) delete globalThis[k]; else globalThis[k] = was; }
});
