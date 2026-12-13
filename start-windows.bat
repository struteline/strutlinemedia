@echo off
cd /d "%~dp0"
echo Starting Strutline Media at http://localhost:8080  (close this window to stop)
start "" http://localhost:8080
where py >nul 2>nul && (py -m http.server 8080 & goto :eof)
where python >nul 2>nul && (python -m http.server 8080 & goto :eof)
echo Python not found. Install it from python.org, or run: npx serve
pause
