@echo off
rem Double click: close the running classifier and start the fresh source version (run-dev.ps1). A model may be dropped on this file.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0run-dev.ps1" -Classifier %*
if errorlevel 1 pause
