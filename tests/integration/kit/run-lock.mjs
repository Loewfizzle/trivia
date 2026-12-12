// THE ONE-RUN LOCK (THE TWO MORE GIFTS PASS, Dec 12 2026 — Group 0): a harbor run's TIMING checks (weakstart's absolute reveal at 4× CPU, the
// perf group's pacing …) are only true on a quiet machine. THE STALL FIX PASS saw weakstart's Chromebook reveal read 8,768 ms (the line 8,500)
// ONCE, "the same machine busy with another session's work"; measured here: six quiet runs 6.06 – 6.30 s, beside a SECOND harbor run 7.03 s,
// beside 14 busy threads 6.67 s. So a harbor run takes a machine-wide lock in the temp folder; a second run on the same machine WAITS for it
// (never measures beside it); the shards a run spawns inherit it (NS_HARBOR_LOCK_HELD). A lock whose holder is gone (a killed run) is taken over.
//   const free = await takeRunLock({ log })      (e2e-harbor.mjs, before any group runs) — free() on exit (automatic)
import { openSync, closeSync, writeSync, readFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const LOCK = join(tmpdir(), 'ns-e2e-harbor.lock');
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const holderOf = path => { try { return Number(readFileSync(path, 'utf8')) || 0; } catch { return 0; } };

/** take the lock (waiting while another live run holds it) → free(); a run spawned by a holder (the env mark) takes nothing */
export async function takeRunLock({ log = console.log, path = LOCK, wait = 45 * 60e3, poll = 2000, env = process.env } = {}) {
  if (env.NS_HARBOR_LOCK_HELD) return () => {};
  const t0 = Date.now();
  let said = false;
  for (;;) {
    try { const fd = openSync(path, 'wx'); writeSync(fd, String(process.pid)); closeSync(fd); break; }
    catch (e) {
      if (e.code !== 'EEXIST') return () => {};   // (a temp folder we can't write: run as before)
      const holder = holderOf(path);
      if (!holder || !alive(holder)) { try { unlinkSync(path); } catch { /* another run took it first */ } continue; }
      if (!said) { log(`THE ONE-RUN LOCK: another harbor run (pid ${holder}) is running on this machine — waiting for it (a timing check is never measured beside it)`); said = true; }
      if (Date.now() - t0 > wait) throw new Error(`THE ONE-RUN LOCK: still held by pid ${holder} after ${Math.round(wait / 60e3)} min — stop that run first`);
      await new Promise(r => setTimeout(r, poll));
    }
  }
  env.NS_HARBOR_LOCK_HELD = String(process.pid);   // (this run's own shards inherit it)
  const free = () => { if (holderOf(path) === process.pid) try { unlinkSync(path); } catch { /* gone */ } };
  process.on('exit', free);
  return free;
}
