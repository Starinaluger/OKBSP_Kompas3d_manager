# Менеджер проекта ОКБСП

Windows-клиент для работы со сборками, чертежами и спецификациями КОМПАС-3D.

| Файл | Содержимое |
| --- | --- |
| `src/Менеджер проекта.pyw` | Python-сервер, операции с файлами, COM API КОМПАС-3D и окно pywebview |
| `src/ui/page.html` | Разметка интерфейса и порядок подключения частей |
| `src/ui/css`, `src/ui/js` | Стили и JavaScript, разбитые на блоки. Сервер собирает их в одну страницу |
| `src/Палитра.json` | Правила покраски по материалам |
| `src/Cat.ico`, `src/Cat.png` | Иконка и изображение приложения |
| `version.txt` | Версия, отображаемая в свойствах EXE |
| `requirements.txt`, `build.ps1` | Зависимости и упаковка EXE |

Для запуска нужен Windows с WebView2. Для чтения и записи CAD-документов нужен установленный КОМПАС-3D. Рабочая версия Python для сборки — 3.9 x64.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe 'src/Менеджер проекта.pyw' --desktop
```

После правок исходников остановите открытый экземпляр и запустите команду сборки из этой папки.

```powershell
.\build.ps1 -Python '.\.venv\Scripts\python.exe'
```

Сборка появится в папке dist. Настройки и история хранятся в %LOCALAPPDATA%/OKBSP/ProjectManager. Проекты можно открывать из любой доступной папки.
