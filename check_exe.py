"""Проверка зависимостей окна и собранного EXE без запуска КОМПАСа."""
import sys
from pathlib import Path

MODULES = {'webview', 'webview.dom', 'webview.platforms.edgechromium', 'pythonnet', 'clr_loader'}
DLLS = {'Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll', 'WebView2Loader.dll'}


def check_archive(path):
    from PyInstaller.archive.readers import CArchiveReader
    archive = CArchiveReader(str(path))
    modules = archive.open_embedded_archive('PYZ.pyz').toc
    missing = (MODULES - set(modules)) | (DLLS - {Path(k).name for k in archive.toc})
    if missing:
        raise ValueError('В EXE отсутствуют: ' + ', '.join(sorted(missing)))


if __name__ == '__main__':
    if len(sys.argv) > 1:
        check_archive(sys.argv[1])
    else:
        import clr_loader
        import pythonnet
        from webview.dom import _dnd_state
    print('WebView2: OK')
