@echo off
rem Opens the Administrator panel of Foundation of Truth on this computer (docs\v267\ADMINISTRATOR.md).
cd /d "%~dp0"
title FOT Administrator
where py >nul 2>nul
if errorlevel 1 (python tools\fot_admin.py %*) else (py -3 tools\fot_admin.py %*)
if errorlevel 1 pause
