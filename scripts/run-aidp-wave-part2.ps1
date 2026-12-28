# Silent launcher for AIDP Wave 1 Part 2 (remaining 11 emails) — survives console close
$ErrorActionPreference = 'Continue'
$repo = 'C:\Users\jasme\ai-dynamics-v2-gitrepo'
$log = Join-Path $repo 'data\leads\wave-launcher.log'
$env:OUTREACH_LIMIT = '11'
Set-Location $repo
"[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] [Part2] Running pre-wave hygiene scrub..." | Add-Content $log
& 'C:\Program Files\nodejs\node.exe' 'scripts\monitor-and-scrub-emails.mjs' *>> $log
if ($LASTEXITCODE -ne 0) {
  "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] [Part2] Scrub failed (exit $LASTEXITCODE)" | Add-Content $log
  exit $LASTEXITCODE
}
"[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] [Part2] Sending remaining up to 11 Wave 1 emails..." | Add-Content $log
& 'C:\Program Files\nodejs\node.exe' 'scripts\send-outreach-resend.mjs' --send *>> $log
"[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] [Part2] Completed (exit $LASTEXITCODE)" | Add-Content $log
