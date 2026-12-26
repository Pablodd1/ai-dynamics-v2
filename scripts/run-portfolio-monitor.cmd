@echo off
cd /d "C:\Users\jasme\ai-dynamics-v2-gitrepo"
"C:\Users\jasme\hotel-rate-intelligence\.venv\Scripts\python.exe" scripts\portfolio-monitor.py > "data\leads\portfolio-monitor-latest.log" 2>&1
