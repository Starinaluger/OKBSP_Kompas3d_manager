# Запуск «Менеджера проекта» из исходников для проверки правок.
# Сам закрывает уже открытый менеджер (exe или исходники), затем открывает свежий код.
# Двойной щелчок: run-dev.cmd рядом. Параметр -Check только показывает, что будет сделано.
# -Classifier (run-dev-class.cmd) делает то же с отдельным классификатором, открытый менеджер остаётся.
param([switch]$Check, [switch]$Classifier, [Parameter(ValueFromRemainingArguments)][string[]]$Models)
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$source = Join-Path $here 'src\Менеджер проекта.pyw'
$viewlib = Join-Path $HOME 'Documents\Codex\2026-12-16\5\work\viewlib'
$port = if ($Classifier) { 49289 } else { 49288 }
$what = if ($Classifier) { 'классификатор' } else { 'менеджер' }
$names = if ($Classifier) { '^(Классификатор.*|python.*|pyw?)$' } else { '^(Менеджер проекта.*|python.*|pyw?)$' }

function Get-ManagerProcess {
    # Только тот, кто слушает порт менеджера, и только сам менеджер или Python.
    $owners = Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty OwningProcess -Unique
    foreach ($id in $owners) {
        $p = Get-Process -Id $id -ErrorAction SilentlyContinue
        if ($p) { $p }
    }
}

$running = @(Get-ManagerProcess)
foreach ($p in $running) {
    if ($p.ProcessName -notmatch $names) {
        Write-Host "Порт $port занят другой программой: $($p.ProcessName) ($($p.Id)). Ничего не закрываю." -ForegroundColor Yellow
        exit 1
    }
}
if ($Check) {
    if ($running) { $running | ForEach-Object { Write-Host "Будет закрыт: $($_.ProcessName) ($($_.Id))" } }
    else { Write-Host "Сейчас не запущен: $what." }
    Write-Host "Будет запущен: $source"
    exit 0
}

foreach ($p in $running) {
    Write-Host "Закрываю ${what}: $($p.ProcessName) ($($p.Id))…"
    # Как кнопка «Закрыть» окна: если идёт запись документов, менеджер откажется закрываться сам.
    $closed = $p.CloseMainWindow()
    # Запуск из исходников без окна (через Edge) закрыть кнопкой нельзя: такой Python завершается сразу.
    if (-not $closed -and $p.ProcessName -match '^(python|pyw?)') { Stop-Process -Id $p.Id -Force }
}
$deadline = (Get-Date).AddSeconds(20)
while (@(Get-ManagerProcess).Count -and (Get-Date) -lt $deadline) { Start-Sleep -Milliseconds 300 }
$left = @(Get-ManagerProcess)
if ($left.Count) {
    $text = "На экране осталась СТАРАЯ версия: $what не закрылся. Возможно, он ждёт ответа в окне КОМПАСа. Ответьте там, закройте его окно и запустите снова."
    Write-Host $text -ForegroundColor Yellow
    # The console may be behind the old window, which looks like a fresh one: say it over all windows.
    Add-Type -AssemblyName System.Windows.Forms
    [void][Windows.Forms.MessageBox]::Show($text, 'Менеджер проекта', 'OK', 'Warning', 'Button1', 'ServiceNotification')
    exit 1
}

$env:PYTHONPATH = $viewlib
# --own: своё окно, даже когда открыт менеджер.
$arguments = @('-3.9', "`"$source`"") + $(if ($Classifier) { '--class', '--own' } else { '--desktop' }) + @($Models | Where-Object { $_ } | ForEach-Object { "`"$_`"" })
Write-Host 'Запускаю свежую версию из исходников…'
Start-Process -FilePath 'pyw' -ArgumentList $arguments -WorkingDirectory (Split-Path $source)
