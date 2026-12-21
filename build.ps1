param([string]$Python = '', [string]$Output = 'dist')
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    if (!$Python) {
        $Python = if (Test-Path '.\.venv\Scripts\python.exe') { '.\.venv\Scripts\python.exe' } else { 'python' }
    }
    & $Python check_exe.py
    if ($LASTEXITCODE -ne 0) { throw 'Нет зависимостей окна. Установите requirements.txt в выбранное окружение Python.' }
    & $Python defaults.py "$PSScriptRoot/build/Настройки.json"
    if ($LASTEXITCODE -ne 0) { throw 'Не удалось подготовить настройки по умолчанию' }
    # Части src/py склеиваются в один файл: PyInstaller анализирует его как прежний единый .pyw.
    & $Python bundle.py "$PSScriptRoot/build/Менеджер проекта.pyw"
    if ($LASTEXITCODE -ne 0) { throw 'Не удалось склеить части src/py' }
    & $Python -m PyInstaller --noconfirm --clean --windowed --onefile `
        --name 'Менеджер проекта' --version-file "$PSScriptRoot/version.txt" --icon "$PSScriptRoot/src/Cat.ico" `
        --collect-all webview --collect-all pythonnet --collect-all clr_loader `
        --hidden-import win32timezone --hidden-import win32com.client.makepy `
        --hidden-import win32com.client.genpy --hidden-import win32com.shell.shell `
        --add-data "$PSScriptRoot/src/Палитра.json;." --add-data "$PSScriptRoot/src/ui;ui" --add-data "$PSScriptRoot/src/Cat.png;." `
        --add-data "$PSScriptRoot/build/Настройки.json;." `
        --distpath $Output --workpath build --specpath build "$PSScriptRoot/build/Менеджер проекта.pyw"
    if ($LASTEXITCODE -ne 0) { throw "PyInstaller завершился с кодом $LASTEXITCODE" }
    & $Python check_exe.py (Join-Path $Output 'Менеджер проекта.exe')
    if ($LASTEXITCODE -ne 0) { throw 'Неполная сборка. Не публикуйте этот EXE.' }
} finally {
    Pop-Location
}
