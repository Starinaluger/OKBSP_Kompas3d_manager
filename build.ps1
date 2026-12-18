param([string]$Python = 'python')
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    & $Python -m PyInstaller --noconfirm --clean --windowed --onefile `
        --name 'Менеджер проекта' --version-file version.txt --icon src/Cat.ico `
        --collect-all webview --collect-all pythonnet --collect-all clr_loader `
        --hidden-import win32timezone --hidden-import win32com.client.makepy `
        --hidden-import win32com.client.genpy --hidden-import win32com.gen_py `
        --add-data 'src/Палитра.json;.' --add-data 'src/Менеджер проекта.html;.' `
        --distpath dist --workpath build --specpath build 'src/Менеджер проекта.pyw'
    if ($LASTEXITCODE -ne 0) { throw "PyInstaller завершился с кодом $LASTEXITCODE" }
} finally {
    Pop-Location
}
