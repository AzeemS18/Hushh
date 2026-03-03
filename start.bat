@echo off
title Placement Prep Platform - Launcher
echo =========================================
echo   PLACEMENT PREP PLATFORM - STARTING
echo =========================================
echo.

:: ---- 1. Start Ollama with open CORS ----
echo [1/3] Starting Ollama with CORS open...
taskkill /F /IM ollama.exe >nul 2>&1
timeout /t 1 /nobreak >nul
set OLLAMA_ORIGINS=*
set OLLAMA_HOST=127.0.0.1:11434
start /B "" ollama serve
timeout /t 3 /nobreak >nul
echo     Ollama running on http://localhost:11434

:: ---- 2. Start local HTTP server for the UI ----
echo [2/3] Starting local web server on http://localhost:3000 ...
start /B "" python -m http.server 3000 --directory "%~dp0src\ui"
timeout /t 2 /nobreak >nul
echo     Web server running on http://localhost:3000

:: ---- 3. Open browser ----
echo [3/3] Opening browser...
start "" http://localhost:3000
echo.
echo =========================================
echo   Platform ready at http://localhost:3000
echo   Ollama ready at http://localhost:11434
echo   Close this window to stop everything.
echo =========================================
echo.
pause

:: Cleanup on exit
taskkill /F /IM ollama.exe >nul 2>&1
taskkill /F /IM python.exe >nul 2>&1
