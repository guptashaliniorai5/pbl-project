@echo off
title HostelOS Launcher
echo Starting HostelOS Backend (Port 5000) and Frontend (Port 5173)...

start "HostelOS Backend API" cmd /k "cd /d "%~dp0server" && npm run dev"
timeout /t 2 /nobreak >nul
start "HostelOS Frontend Vite" cmd /k "cd /d "%~dp0client" && npm run dev"
timeout /t 3 /nobreak >nul

start http://localhost:5173
