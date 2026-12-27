$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    & .\.venv\Scripts\python.exe -m PyInstaller --noconfirm --onefile --windowed --name OKBSP-PDF --add-data "pdf-viewer.html;." --specpath . --collect-all webview pdf-viewer.pyw
    if ($LASTEXITCODE) { throw "PyInstaller: $LASTEXITCODE" }
} finally {
    Pop-Location
}
