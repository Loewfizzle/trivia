// THE ONE-RUN LOCK — THE UNIT SUITE's GUARD (THE SMALL FIXES PASS — tests/integration/kit/run-lock.mjs): a plain `node --test tests/*.test.mjs`
// can't wait before its files start, so this file (one of them) leaves a SUITE mark for the RUNNER's whole life (its pid — the parent) and
// no timing run starts beside it; and if a timing run ALREADY holds this machine, this is RED by name: the suite ran beside a timing check —
// run it after (`node tests/unit.mjs` waits by itself). Through tests/unit.mjs, or inside a timing run's own children, nothing more is marked.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markSuite, timingBeside } from './integration/kit/run-lock.mjs';

const env = process.env, inRunner = !!env.NODE_TEST_CONTEXT;
const covered = !!(env.NS_SUITE_MARK || env.NS_HARBOR_LOCK_HELD);
// (no remove: it lasts the runner's life — at most 30 min, the whole suite takes ≈ 4.5 — since Windows reuses a dead runner's pid)
if (!covered) markSuite({ pid: inRunner ? process.ppid : process.pid, label: 'the unit suite (node --test)', ttl: 30 * 60e3 });

test('THE ONE-RUN LOCK: no timing run holds this machine while the unit suite runs', () => {
  if (env.NS_HARBOR_LOCK_HELD) return;   // (a timing run's own child: it is the holder)
  const h = timingBeside();   // (one that waits for this very suite's mark is not beside it)
  assert.equal(h, 0, `a timing run (pid ${h}) holds this machine — this unit suite ran beside its timing checks. Run the unit suite after it: node tests/unit.mjs waits by itself (THE ONE-RUN LOCK, docs/testing.md)`);
});
