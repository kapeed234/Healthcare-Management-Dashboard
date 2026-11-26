@echo off
title Healthcare Management and Analytics Dashboard
echo ==========================================================
echo Starting Healthcare Management and Analytics Dashboard...
echo ==========================================================
cd /d "%~dp0"
.\venv\Scripts\python.exe run_system.py
pause
