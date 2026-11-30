@echo off
title HostelOS - One-Click Installer & Setup
echo ============================================================
echo   HostelOS - Smart Hostel Management System (Group A15)
echo   Installing required technologies ^& setting up project...
echo ============================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-windows.ps1"

echo.
pause
