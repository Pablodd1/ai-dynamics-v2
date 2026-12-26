@echo off
cd /d "C:\Users\jasme\ai-dynamics-v2-gitrepo"
set OUTREACH_LIMIT=15
echo [%DATE% %TIME%] Running pre-wave hygiene scrub... >> "data\leads\wave-launcher.log"
"C:\Program Files\nodejs\node.exe" scripts\monitor-and-scrub-emails.mjs >> "data\leads\wave-launcher.log" 2>&1
if errorlevel 1 exit /b %errorlevel%
echo [%DATE% %TIME%] Running AIDP Wave 1 Resend send (limit 15)... >> "data\leads\wave-launcher.log"
"C:\Program Files\nodejs\node.exe" scripts\send-outreach-resend.mjs --send >> "data\leads\wave-launcher.log" 2>&1
echo [%DATE% %TIME%] Done (exit %errorlevel%) >> "data\leads\wave-launcher.log"
