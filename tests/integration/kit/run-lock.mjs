// THE ONE-RUN LOCK (THE TWO MORE GIFTS PASS, Dec 12 2026 — Group 0): a harbor run's TIMING checks (weakstart's absolute reveal at 4× CPU, the
// perf group's pacing …) are only true on a quiet machine. THE STALL FIX PASS saw weakstart's Chromebook reveal read 8,768 ms (the line 8,500)
// ONCE, "the same machine busy with another session's work"; measured here: six quiet runs 6.06 – 6.30 s, beside a SECOND harbor run 7.03 s,
// beside 14 busy threads 6.67 s. So a harbor run takes a machine-wide lock in the temp folder; a second run on the same machine WAITS for it
// (never measures beside it); the shards a run spawns inherit it (NS_HARBOR_LOCK_HELD). A lock whose holder is gone (a killed run) is taken over.
//
// THE SMALL FIXES PASS (the owner, Dec 12 8:05 am — "THE ONE-RUN LOCK COVERS EVERY TIMING CHECK"): THE TWO MORE GIFTS PASS's vault speed check
// went red with the UNIT SUITE running beside it — the lock only kept two harbor runs apart. Now it is a machine-wide READERS-WRITER lock:
//   · kind 'timing' (EXCLUSIVE) — every timing-sensitive run: e2e-harbor.mjs, and every speed / frame script through kit/puppeteer.mjs's
//     launch({ timing: true }) (card-swap · strip-match · title-perf · vault-bench · perf-signal · load-frames · the tap-frame benches).
//     It takes the lock file, then WAITS until no other suite is running (the machine quiet), and holds it for its whole run.
//   · kind 'suite' (SHARED — many at once) — every other suite: any browser script (kit/puppeteer.mjs's launch), the emulator suites
//     (kit/suite-lock.mjs, one import), the unit suite (tests/unit.mjs waits; a plain `node --test tests/*.test.mjs` marks its runner through
//     tests/run-lock-guard.test.mjs and goes RED if a timing run already holds the machine). It leaves a mark (<tmp>/ns-run-suites/<pid>) for
//     its life and WAITS while a timing run holds the lock — so a timing red can only mean the code. A re-run is never the answer to one.
//   · a timing holder watches the marks while it holds: any suite that starts anyway (the plain unit command) is NAMED in its log —
//     "OUTSIDE LOAD …" — never silently measured beside.
//   const free = await takeRunLock({ log })                       (e2e-harbor.mjs — kind 'timing') — free() on exit (automatic)
//   const free = await takeRunLock({ kind: 'suite', label, log }) (the suites)
import { openSync, closeSync, writeSync, readFileSync, unlinkSync, mkdirSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const LOCK = join(tmpdir(), 'ns-e2e-harbor.lock');   // (the same file as before: an older checkout's harbor run still keeps out)
export const MARKS = join(tmpdir(), 'ns-run-suites');
const MARK_MAX_AGE = 6 * 3600e3;   // (a mark older than this is stale whatever its pid says — Windows reuses pids)
export const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const holderOf = path => { try { return Number(readFileSync(path, 'utf8')) || 0; } catch { return 0; } };
const sleep = ms => new Promise(r => setTimeout(r, ms));

/** the live timing holder's pid (0 = none; a dead holder's file removed) */
export function timingHolder(path = LOCK) {
  const h = holderOf(path);
  if (h && alive(h)) return h;
  if (h) { try { unlinkSync(path); } catch { /* taken over already */ } }
  return 0;
}
/** the live suite marks → [{ pid, label, at }] (stale ones removed) */
export function suiteMarks(dir = MARKS, now = Date.now()) {
  let names = [];
  try { names = readdirSync(dir); } catch { return []; }
  const out = [];
  for (const n of names) {
    const pid = Number(n), f = join(dir, n);
    let m = null;
    try { m = JSON.parse(readFileSync(f, 'utf8')); } catch { /* half-written: judged by its pid + age */ }
    let at = m && m.at;
    if (!at) { try { at = statSync(f).mtimeMs; } catch { at = now; } }
    if (!pid || !alive(pid) || now - at > Math.min(MARK_MAX_AGE, (m && m.ttl) || MARK_MAX_AGE)) { try { unlinkSync(f); } catch { /* gone */ } continue; }
    out.push({ pid, label: (m && m.label) || 'a suite', at });
  }
  return out;
}
/** the timing run a suite is BESIDE (0 = none). A timing run writes its pid in the lock FIRST, then waits for every standing mark: while the mark this suite was let in with
 *  (NS_SUITE_MARK — takeRunLock saw no holder after leaving it) still stands, that pid is WAITING for us and measures nothing (BOT BLITZ P2B: the unit suite's false red) */
export function timingBeside({ env = process.env, path = LOCK, dir = MARKS } = {}) {
  const h = timingHolder(path), mine = Number(env.NS_SUITE_MARK) || 0;
  return h && mine && suiteMarks(dir).some(m => m.pid === mine) ? 0 : h;
}
/** leave a suite's mark for `pid` (it lasts that process's life — or `ttl` ms, for a mark nobody removes: the unit guard's) → remove() */
export function markSuite({ pid = process.pid, label = 'a suite', dir = MARKS, ttl = 0 } = {}) {
  try { mkdirSync(dir, { recursive: true }); } catch { /* the temp folder: run as before */ }
  const f = join(dir, String(pid));
  try { writeFileSync(f, JSON.stringify(ttl ? { label, at: Date.now(), ttl } : { label, at: Date.now() })); } catch { return () => {}; }
  return () => { try { unlinkSync(f); } catch { /* gone */ } };
}
const said = s => s.map(x => `${x.label} (pid ${x.pid})`).join(', ');

/** take the lock (waiting as its kind says) → free(); a run spawned by a holder (the env marks) takes nothing */
export async function takeRunLock({ kind = 'timing', label, log = console.log, path = LOCK, dir = MARKS, wait = 45 * 60e3, poll = 2000, env = process.env, pid = process.pid } = {}) {
  if (env.NS_HARBOR_LOCK_HELD) return () => {};   // (inside a timing run: its own shards, its own browsers)
  const t0 = Date.now();
  if (kind === 'suite') {
    if (env.NS_SUITE_MARK) return () => {};       // (a suite's own children: the parent's mark covers them)
    let told = false;
    for (;;) {
      const remove = markSuite({ pid, label, dir });   // (the mark FIRST, then the look — a timing run claiming at the same moment sees one of us)
      const h = timingHolder(path);
      if (!h) {
        env.NS_SUITE_MARK = String(pid);
        if (pid === process.pid) process.on('exit', remove);
        return () => { remove(); if (env.NS_SUITE_MARK === String(pid)) delete env.NS_SUITE_MARK; };
      }
      remove();
      if (!told) { log(`THE ONE-RUN LOCK: a timing run (pid ${h}) holds this machine — ${label || 'this suite'} waits for it (a timing check is never measured beside another suite)`); told = true; }
      if (Date.now() - t0 > wait) throw new Error(`THE ONE-RUN LOCK: still held by the timing run pid ${h} after ${Math.round(wait / 60e3)} min — stop that run first`);
      await sleep(poll);
    }
  }
  let told = false;
  for (;;) {
    try { const fd = openSync(path, 'wx'); writeSync(fd, String(pid)); closeSync(fd); break; }
    catch (e) {
      if (e.code !== 'EEXIST') return () => {};   // (a temp folder we can't write: run as before)
      const holder = holderOf(path);
      if (!holder || !alive(holder)) { try { unlinkSync(path); } catch { /* another run took it first */ } continue; }
      if (!told) { log(`THE ONE-RUN LOCK: another harbor run (pid ${holder}) is running on this machine — waiting for it (a timing check is never measured beside it)`); told = true; }
      if (Date.now() - t0 > wait) throw new Error(`THE ONE-RUN LOCK: still held by pid ${holder} after ${Math.round(wait / 60e3)} min — stop that run first`);
      await sleep(poll);
    }
  }
  const free = () => { if (holderOf(path) === pid) try { unlinkSync(path); } catch { /* gone */ } };
  // (the lock is ours: now the machine must go QUIET — every other suite finished; new ones wait for us)
  let others = suiteMarks(dir).filter(m => m.pid !== pid), toldQuiet = false;
  while (others.length) {
    if (!toldQuiet) { log(`THE ONE-RUN LOCK: waiting for the machine to be quiet — ${said(others)} still running`); toldQuiet = true; }
    if (Date.now() - t0 > wait) { free(); throw new Error(`THE ONE-RUN LOCK: the machine never went quiet in ${Math.round(wait / 60e3)} min — ${said(others)}`); }
    await sleep(poll);
    others = suiteMarks(dir).filter(m => m.pid !== pid);
  }
  env.NS_HARBOR_LOCK_HELD = String(pid);   // (this run's own shards + browsers inherit it)
  // (THE WATCH: a suite that starts anyway — the plain unit command takes no wait — is named, never measured beside in silence)
  const seen = new Set();
  const watch = setInterval(() => {
    for (const m of suiteMarks(dir)) if (m.pid !== pid && !seen.has(m.pid)) { seen.add(m.pid); log(`THE ONE-RUN LOCK: OUTSIDE LOAD — ${m.label} (pid ${m.pid}) started during this timing run at ${new Date(m.at).toLocaleTimeString()}; a timing red from here on may be that load — run the suite after, never re-run the check`); }
  }, poll);
  if (watch.unref) watch.unref();
  const done = () => { clearInterval(watch); free(); };
  if (pid === process.pid) process.on('exit', done);
  return done;
}
