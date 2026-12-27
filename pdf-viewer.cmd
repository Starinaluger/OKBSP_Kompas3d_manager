@echo off
cd /d "%~dp0"
if exist ".venv\Scripts\pythonw.exe" (
 start "" ".venv\Scripts\pythonw.exe" "pdf-viewer.pyw" %*
) else (
 py -3.9 "pdf-viewer.pyw" %*
)
