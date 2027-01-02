@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
 echo Python 3 is required. Install from https://www.python.org/downloads/windows/
 pause
 exit /b 1
)
echo TEST ONLY - use synthetic records. Keep this window open.
echo Open http://127.0.0.1:8765/index.html in Edge or Chrome.
py -3 -m http.server 8765 --bind 127.0.0.1
pause
