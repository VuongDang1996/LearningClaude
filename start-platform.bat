@echo off
setlocal
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
cd /d "%~dp0platform"
echo ========================================================================
echo   Claude Certified Developer Foundations - Learning & Practice Platform
echo ========================================================================
echo.
echo Starting local server on http://localhost:5173 ...
start "" "http://localhost:5173"
call npm.cmd run dev
pause
