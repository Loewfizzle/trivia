// CITY 2.0 — THE HARBOR end to end (docs/harbor.md). Needs the emulators + scripts/serve.mjs --emu.
//   node e2e-harbor.mjs "<browser path>" ./shots-harbor        (env SHOTS=0, CPU=4, GPU=1)
// ?city=2 loads the Harbor with no errors and with every title flag (&when &tz &at &wx &force &speed &grid &debug); a normal
// visit (no flag) gets today's city and never loads a harbor file; the flag is never saved (localStorage, sessionStorage,
// cookies) — a reload without it is today's city; the dock: HOST opens a room, JOIN by typing joins it, a knock on the
// speakeasy's door opens JOIN; frame pacing within the City 2.0 budget at 4× CPU; 20 title ↔ setup cycles leave one city, no
// growing heap and the same offscreen memory; a hidden tab stops rendering. Screens at the six review sizes. THE PREVIEW PANEL
// (JUST ME live + kept for the tab + CLEAR ALL; EVERYONE: city2/live on two phones in sync, a late arrival, until, clear) —
// ONLY=panel runs just that part.
//
// GROUPS (NEON PASS 5 — the suite had grown to ~90 checks and 3 ½ minutes): ONLY=core,flags,skyline,neon,water,harbor,sky,
// party,panel,dock,music,perf (comma-separated) runs those groups in this process. With no ONLY the independent groups run in PARALLEL
// shards (SHARDS=4 child processes by default — PERF-A: measured 20.9 min on the mini PC vs 24–28 at 3, nothing timed out — each its
// own browser, the same checks), then the two that must run alone: panel (it writes
// the shared city2/live node every ?city=2 page listens to) and perf (CPU-throttled timing). SHARDS=1: everything in this process.
// THE CLOUD JOBS (Oct 24): GitHub runs the groups as parallel jobs — JOB=audio|show|city|street runs one job's groups (harbor-jobs.mjs).
// A NEW GROUP goes in exactly one job there (this script refuses to run until it does).
// THE FILES (NIGHT-B Group 0 — the one 4,400-line file split): this file = the entry point + THE RUNNER (the same CLI + env);
// harbor-e2e/kit.mjs = the shared harness (ok / okT / okF, open, waitFor, tap, harborUp…, G() + GROUPS); harbor-e2e/<job>.mjs = each
// cloud job's groups. ADDING A GROUP: G('name', …) in its job's file (harbor-e2e/<job>.mjs) + the name in harbor-jobs.mjs (CI_JOBS).
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CI_JOBS, SERIAL, jobProblems, localShards } from './harbor-jobs.mjs';
import { BROWSER, OUT, log, sleep, checks, errors, warnings, browser, GROUPS, runGroup } from './harbor-e2e/kit.mjs';
import { takeRunLock } from './kit/run-lock.mjs';   // (THE TWO MORE GIFTS PASS: THE ONE-RUN LOCK — never two harbor runs at once on one machine)
// every job's groups (each file registers its G()s on import; jobProblems below needs them all)
import './harbor-e2e/audio.mjs';
import './harbor-e2e/show.mjs';
import './harbor-e2e/city.mjs';
import './harbor-e2e/perf.mjs';
import './harbor-e2e/street.mjs';
import './harbor-e2e/windows.mjs';
import './harbor-e2e/wild.mjs';
import './harbor-e2e/holiday.mjs';
import './harbor-e2e/desktop.mjs';
import './harbor-e2e/vault.mjs';   // (THE VAULT 1A: THE CARD LAB + THE EFFECT LIBRARY)
import './harbor-e2e/lobbyfix.mjs';
import './harbor-e2e/speed.mjs';   // (THE SPEED PASS: the owner's LOBBY FIXES notes — the stale room, the card flash, the banner, the ring … + SPEED PASS B: the leaver, the host's leave, the full card, two tabs)
//   // (LOBBY FIXES: the owner's real-phone test of the room — one seat, the player card, the new start …)
import './harbor-e2e/lobby2.mjs';   // (LOBBY 2.0 B: the game start, the city pause, after the match, the rematch vote, the cartridge plug + Group 0)
import './harbor-e2e/lobby.mjs';   // (LOBBY 2.0 A: the billboard's cross-fade, the room in the city, the room dock, the guest list)
import './harbor-e2e/radio.mjs';   // (CITY CONTROLS A: THE RADIO — the role, the desk, fire → amber → pink → STOP, the room, the program, the ledger)   // (DESKTOP, Nov 2: the wide camera, the desktop UI, the resize, sideways + iPad)

// ================================================================ THE RUNNER: ONLY=… in this process, else parallel shards + the two serial groups
// THE CLOUD JOBS (harbor-jobs.mjs): every group in exactly one job — checked before anything runs, so a new group can't be skipped silently
{ const bad = jobProblems([...GROUPS.keys()]); if (bad.length) { console.error(`THE CLOUD JOBS (tests/integration/harbor-jobs.mjs):\n  ${bad.join('\n  ')}`); process.exit(1); } }
const JOB = process.env.JOB || '';
if (JOB && !CI_JOBS[JOB]) { console.error(`unknown JOB ${JOB} (the cloud jobs: ${Object.keys(CI_JOBS).join(', ')})`); process.exit(1); }
const ONLY = JOB ? CI_JOBS[JOB] : (process.env.ONLY || '').split(',').map(x => x.trim()).filter(Boolean), TAG = process.env.SHARD_TAG || '';
const SHARDS = Number(process.env.SHARDS || 4);
await takeRunLock({ log });   // (a second harbor run on this machine waits for this one — its timing checks are never measured beside another)
if (ONLY.length) { if (JOB) log(`JOB ${JOB}: ${ONLY.join(', ')}`); for (const g of ONLY) await runGroup(g); }
else if (SHARDS > 1) {
  // (the laptop's parallel run: the independent groups spread over the shards by their measured times — harbor-jobs.mjs#localShards)
  const plan = localShards([...GROUPS.keys()], SHARDS), me = fileURLToPath(import.meta.url);
  await Promise.all(plan.map((groups, i) => new Promise(res => {
    const ch = spawn(process.execPath, [me, BROWSER, OUT], { env: { ...process.env, ONLY: groups.join(','), SHARD_TAG: `s${i + 1}` }, stdio: ['ignore', 'pipe', 'pipe'] });
    const pre = `[s${i + 1}]`;
    for (const st of [ch.stdout, ch.stderr]) { let buf = ''; st.on('data', d => { buf += d; let k; while ((k = buf.indexOf('\n')) >= 0) { console.log(pre, buf.slice(0, k)); buf = buf.slice(k + 1); } }); }
    // ('exit', not 'close': the headless browsers a shard spawned hold its stdout pipe open for a while after it ends)
    ch.on('exit', () => {
      const rf = `${OUT}result-s${i + 1}.json`;
      if (existsSync(rf)) { const r = JSON.parse(readFileSync(rf, 'utf8')); checks.push(...r.checks); errors.push(...r.errors); warnings.push(...(r.warnings || [])); }
      else errors.push(`shard s${i + 1} wrote no result`);
      res();
    });
  })));
  // (PERF-A — FR5 D3: the mini PC's TV runs at 60 Hz now, so the perf group gets the GPU locally (GPU=1: its own child process — the
  //  browser is launched once per process): A CALM LOAD then judges the city, not software compositing of a 804×1748 canvas. The cloud
  //  (CI) and an explicit GPU / VSYNC choice keep the old way)
  const perfGpu = !process.env.CI && !process.env.GPU && !process.env.VSYNC;
  // THE SPEED PASS — FR6 G8: the serial tail was panel 126 + perf 200 + oldrules 70 s one after another. oldrules only swaps the emulator's
  // RULES (the live set minus 2B's three nodes — city2/live's rule untouched) and panel only writes city2/live through /api (the server's
  // credentials) → the two run SIDE BY SIDE (each its own child process + browser), then perf alone (CPU-throttled timing)
  const child = (group, tag, env = {}) => new Promise(res => {
    const ch = spawn(process.execPath, [me, BROWSER, OUT], { env: { ...process.env, ONLY: group, SHARD_TAG: tag, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    for (const st of [ch.stdout, ch.stderr]) { let buf = ''; st.on('data', d => { buf += d; let k; while ((k = buf.indexOf('\n')) >= 0) { console.log(`[${tag}]`, buf.slice(0, k)); buf = buf.slice(k + 1); } }); }
    ch.on('exit', () => {
      const rf = `${OUT}result-${tag}.json`;
      if (existsSync(rf)) { const r = JSON.parse(readFileSync(rf, 'utf8')); checks.push(...r.checks); errors.push(...r.errors); warnings.push(...(r.warnings || [])); }
      else errors.push(`the ${group} group (${tag}) wrote no result`);
      res();
    });
  });
  const pair = SERIAL.filter(g => g === 'panel' || g === 'oldrules');
  await Promise.all(pair.map(g => child(g, `tail-${g}`)));
  for (const g of SERIAL.filter(x => !pair.includes(x))) {
    if (g !== 'perf' || !perfGpu) { await runGroup(g); continue; }
    await child('perf', 'perf', { GPU: '1' });
  }
} else { for (const g of [...GROUPS.keys()].filter(g => !SERIAL.includes(g)).concat(SERIAL)) await runGroup(g); }
const passed = checks.filter(c => c.ok).length, noDisp = checks.filter(c => c.warn === 'skipped-display').length, onCi = checks.filter(c => c.warn === 'skipped').length;
// (SHELL 2.0 B2: the skips counted apart — "N skipped (no display)" + "N skipped (on CI)"; `passed` still counts them as not-failed for the cloud's line)
log(`checks ${passed}/${checks.length} passed${noDisp || onCi ? ` (of them ${passed - noDisp - onCi} ran + passed${noDisp ? ` · ${noDisp} skipped (no display)` : ''}${onCi ? ` · ${onCi} skipped (on CI)` : ''})` : ''}${warnings.length ? ` · warnings ${warnings.length}:\n${warnings.map(w => `  ~ ${w}`).join('\n')}` : ''}`);
log(errors.length ? `errors:\n${errors.join('\n')}` : 'errors none');
writeFileSync(`${OUT}result${TAG ? '-' + TAG : ''}.json`, JSON.stringify({ checks, errors, warnings }, null, 1));
// on GitHub (the top process only): each warning + error as an annotation on the run, and a table in the job's summary page
if (!TAG && process.env.GITHUB_ACTIONS) {
  const esc = t => String(t).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
  for (const w of warnings) console.log(`::warning title=e2e-harbor${JOB ? ' · ' + JOB : ''}::${esc(w)}`);
  for (const e of errors) console.log(`::error title=e2e-harbor${JOB ? ' · ' + JOB : ''}::${esc(e)}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const cell = t => String(t).replace(/\|/g, '\|').replace(/\n/g, ' ').slice(0, 400);
    const md = [`### e2e-harbor${JOB ? ` · ${JOB} (${ONLY.join(', ')})` : ''}: ${errors.length ? `❌ ${errors.length} failed` : '✅ passed'} — ${passed}/${checks.length} checks, ${warnings.length} warnings`, ''];
    if (errors.length) md.push('**Failed**', '', ...errors.map(e => `- ${cell(e)}`), '');
    if (warnings.length) md.push('**Warnings** (timing / known-flaky checks: never red on CI — a repeat in two passes is worth a look)', '', '| kind | check |', '| --- | --- |', ...warnings.map(w => { const m = /^\[(\w+)\] (.*)$/s.exec(w); return `| ${m ? m[1] : 'timing'} | ${cell(m ? m[2] : w)} |`; }), '');
    try { writeFileSync(process.env.GITHUB_STEP_SUMMARY, md.join('\n') + '\n', { flag: 'a' }); } catch { /* the summary is polish */ }
  }
}
if (browser) await Promise.race([browser.close(), sleep(5000)]);
process.exit(errors.length ? 1 : 0);
