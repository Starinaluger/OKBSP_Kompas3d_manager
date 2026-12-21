@echo off
rem Double click: close the running manager and start the fresh source version (run-dev.ps1).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0run-dev.ps1" %*
if errorlevel 1 pause
