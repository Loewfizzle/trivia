// THE SCHOOL-BOOK FIX (Dec 8) — THE NIGHTLY BACKUP's PC COPY was dead Nov 15 → Dec 8 with NO line in backup.log: FIXES R1 wrote a literal carriage
// return into a comment of scripts/backup/fetch.ps1 — PowerShell ends a line at a CR, so the rest of the comment became code, the script failed to
// PARSE and `powershell -File` exited 1 before its first line (the task's Last Run Result 0x1, every night). Never again:
//   · every script here is plain ASCII with LF line ends — no CR anywhere (Windows PowerShell 5.1 also reads a BOM-less file as ANSI);
//   · each parses (PowerShell's own parser, when this machine has powershell / pwsh — the mini PC does; skipped elsewhere);
//   · the task runs the WRAPPER (run.ps1 — "START" first, the fetch as a child, "END exit <code>" after): a run that dies early still leaves its lines.
//   node --test tests/backup-scripts.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const DIR = new URL('../scripts/backup/', import.meta.url);
const PS1 = readdirSync(DIR).filter(f => f.endsWith('.ps1')).sort();

test('the backup scripts: plain ASCII, LF only — never a carriage return (the Nov 15 – Dec 8 silent failure)', () => {
  assert.deepEqual(PS1, ['fetch.ps1', 'install.ps1', 'run.ps1']);
  for (const f of PS1) {
    const b = readFileSync(new URL(f, DIR));
    assert.equal(b.indexOf(13), -1, `${f}: a carriage return (PowerShell ends the line there)`);
    const bad = [...b].findIndex(x => x > 127);
    assert.equal(bad, -1, `${f}: a non-ASCII byte at ${bad} (Windows PowerShell 5.1 reads a BOM-less file as ANSI)`);
  }
});

test('the backup scripts PARSE (PowerShell\'s own parser — skipped where there is none)', t => {
  const sh = ['powershell', 'pwsh'].find(x => { try { return spawnSync(x, ['-NoProfile', '-Command', '1'], { encoding: 'utf8', timeout: 30000 }).status === 0; } catch { return false; } });
  if (!sh) { t.skip('no PowerShell on this machine'); return; }
  for (const f of PS1) {
    const path = new URL(f, DIR).pathname.replace(/^\/([A-Za-z]:)/, '$1');
    const r = spawnSync(sh, ['-NoProfile', '-Command', `$e = $null; $t = $null; [void][System.Management.Automation.Language.Parser]::ParseFile('${path.replace(/'/g, "''")}', [ref]$t, [ref]$e); $e.Count`], { encoding: 'utf8', timeout: 60000 });
    assert.equal(r.status, 0, `${f}: the parser ran (${r.stderr})`);
    assert.equal(r.stdout.trim(), '0', `${f}: parse errors (${r.stdout.trim()})`);
  }
});

test('THE WRAPPER: the task runs run.ps1 — its first act writes START, the fetch runs as a child, END + the exit code after', () => {
  const run = readFileSync(new URL('run.ps1', DIR), 'utf8'), inst = readFileSync(new URL('install.ps1', DIR), 'utf8');
  assert.match(inst, /\$run = Join-Path \$PSScriptRoot 'run\.ps1'\n\$action = New-ScheduledTaskAction -Execute 'powershell\.exe' -Argument "[^"]*-File `"\$run`"/, 'install.ps1 registers the wrapper, never fetch.ps1 directly');
  const body = run.split('\n').filter(l => l && !l.startsWith('#'));
  const first = body.findIndex(l => /^Note \('START/.test(l)), fetchAt = body.findIndex(l => /& powershell\.exe .*-File \$fetch/.test(l)), end = body.findIndex(l => /^Note \('END exit '/.test(l));
  assert.ok(first > 0 && first < fetchAt && fetchAt < end, `START before the fetch, END after it (${first} < ${fetchAt} < ${end})`);
  assert.match(run, /^exit \$code$/m, 'the task\'s Last Run Result = the fetch\'s exit code');
  assert.match(run, /\[IO\.File\]::AppendAllText\(\$log,/, 'the line written without any cmdlet that could fail first');
});
