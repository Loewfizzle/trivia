// THE ONE-RUN LOCK (THE TWO MORE GIFTS PASS — Group 0; tests/integration/kit/run-lock.mjs): a harbor run takes a machine-wide lock; a second run
// WAITS while the holder lives; a dead holder's lock is taken over; a run's own shards (the env mark) take nothing; free() lets the next one in.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { takeRunLock } from './integration/kit/run-lock.mjs';

const path = join(tmpdir(), `ns-run-lock-test-${process.pid}.lock`);
const quiet = () => {};

test('the lock: taken with our pid, freed; a dead holder taken over; a shard takes nothing; a live holder makes the next run WAIT', async () => {
  const env = {};
  const free = await takeRunLock({ path, env, log: quiet });
  assert.equal(readFileSync(path, 'utf8'), String(process.pid));
  assert.equal(env.NS_HARBOR_LOCK_HELD, String(process.pid), 'this run\'s shards inherit the mark');
  const shard = await takeRunLock({ path, env, log: quiet });   // (a shard: the mark set — nothing taken, nothing freed)
  shard(); assert.ok(existsSync(path));
  free(); assert.ok(!existsSync(path), 'freed');
  writeFileSync(path, '999999');   // (a killed run's lock — no such process)
  const f2 = await takeRunLock({ path, env: {}, log: quiet });
  assert.equal(readFileSync(path, 'utf8'), String(process.pid), 'a dead holder\'s lock is taken over'); f2();
  writeFileSync(path, String(process.ppid));   // (a LIVE holder: our parent process)
  const said = [];
  await assert.rejects(takeRunLock({ path, env: {}, log: m => said.push(m), wait: 300, poll: 50 }), /still held/);
  assert.match(said[0], /another harbor run \(pid \d+\) is running on this machine — waiting for it/);
  writeFileSync(path, '999999'); (await takeRunLock({ path, env: {}, log: quiet }))();
});
