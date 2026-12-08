# THE SCHOOL-BOOK FIX (Dec 8) - THE NIGHTLY BACKUP's wrapper: the scheduled task runs THIS, never fetch.ps1 directly (docs/backup.md
# "A FAILURE IS NEVER SILENT"). Its first act writes "START" to backup.log; then fetch.ps1 runs as a child process; then "END exit <code>".
# So a run that dies early - fetch.ps1 failing to parse (Nov 15 - Dec 8: a stray carriage return in a comment), a missing file, a
# crash - still leaves its two lines. Public - no secret in it. Kept tiny and plain ASCII (tests/backup-scripts.test.mjs).
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\backup\run.ps1 [-Out C:\Users\benja\NeonBackups]
param([string]$Out = (Join-Path $env:USERPROFILE 'NeonBackups'))
$log = Join-Path $Out 'backup.log'
function Note($m) { try { [IO.Directory]::CreateDirectory($Out) | Out-Null; [IO.File]::AppendAllText($log, ((Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + ' ' + $m + "`n")) } catch { } }
$fetch = Join-Path $PSScriptRoot 'fetch.ps1'
Note ('START the nightly task (run.ps1 -> ' + $fetch + ')')
$code = 1
try {
  & powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $fetch -Out $Out | Out-Null
  $code = $LASTEXITCODE
} catch { Note ('the fetch could not start: ' + $_.Exception.Message) }
Note ('END exit ' + $code + $(if ($code -eq 0) { '' } else { ' (FAILED - the line before it says why; none = fetch.ps1 died before its first line)' }))
exit $code
