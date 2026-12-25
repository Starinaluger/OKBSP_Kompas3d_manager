import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class FreshSheet(unittest.TestCase):
    """Модель новее чертежа: лист строится по перестроенной копии, сам CDW не меняется."""

    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        self.folder = Path(profile.name)
        launcher = Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            self.scope = runpy.run_path(str(launcher))['spec_preview'].__globals__
        names = dict(a='Узел.a3d', p='Вал.m3d', c='Вал.cdw', s='УзелСБ.cdw')
        self.files = {k: self.folder / v for k, v in names.items()}
        for p in self.files.values():
            p.write_bytes(b'x')
            os.utime(p, (1000, 1000))
        rows = [dict(id=0, parent=None, a=True, file='a', docs=['s'], spw=[]), dict(id=1, parent=0, a=False, file='p', docs=['c'], spw=[])]
        self.made = []

        def rebuilt(p, sheet, read=None):
            self.made.append(p.name)
            sheet.parent.mkdir(parents=True, exist_ok=True)
            sheet.write_bytes(b'%PDF-')

        def ready(p, sheet):
            sheet.parent.mkdir(parents=True, exist_ok=True)
            sheet.write_bytes(b'%PDF-')
            return 'ready'
        self.scope.update(snapshot=dict(project='p', rows=rows, files={k: str(p) for k, p in self.files.items()}),
                          connect=lambda: None, rebuilt_sheet200=rebuilt, prepare_spec_sheet200=ready, pdf_formats=lambda p: 'А4', log200=lambda t: None)

    def ask(self, key, **more):
        return self.scope['spec_preview'](dict(key=key, drawing=True, live=True, **more))

    def test_part_is_rebuilt_once(self):
        self.assertNotIn('late', self.ask('c'))
        old = self.scope['drawing_sheet132'](self.files['c'])
        os.utime(self.files['p'], (2000, 2000))
        self.assertEqual(self.ask('c')['late'], 'fresh')
        self.assertEqual(self.ask('c')['late'], 'fresh')
        self.assertEqual(self.made, ['Вал.cdw'])
        fresh = self.scope['drawing_sheet132'](self.files['c'])
        self.assertNotEqual(old, fresh)
        os.utime(self.files['p'], (3000, 3000))
        self.ask('c')
        self.assertEqual(len(self.made), 2)
        # The drawing has been saved after its model: the sheet is that of the file again.
        os.utime(self.files['c'], (4000, 4000))
        self.assertNotIn('late', self.ask('c'))

    def test_assembly_waits_for_the_button(self):
        os.utime(self.files['p'], (2000, 2000))
        self.assertEqual(self.ask('s')['late'], 'late')
        self.assertEqual(self.made, [])
        self.assertEqual(self.ask('s', fresh=True)['late'], 'fresh')
        self.assertEqual(self.made, ['УзелСБ.cdw'])

    def test_answer_while_turning_the_sheets(self):
        """Листание спрашивает без КОМПАСа: годится ли PDF, готов ли новый лист."""
        pdf = self.folder / 'Вал.pdf'
        pdf.write_bytes(b'%PDF-')
        os.utime(pdf, (1500, 1500))
        self.scope['snapshot']['files']['d'] = str(pdf)

        def ready():
            return self.scope['spec_preview'](dict(key='c', drawing=True, pdf='d', ready=True))
        self.assertEqual(ready(), dict(state='current'))
        self.ask('c')
        os.utime(self.files['p'], (2000, 2000))
        self.assertEqual(ready(), dict(state='stale'))
        self.assertEqual(self.made, [])
        self.ask('c')
        self.assertEqual((ready()['state'], ready()['late']), ('ready', 'fresh'))
        self.assertEqual(self.made, ['Вал.cdw'])

    def test_reason_when_not_rebuilt(self):
        os.utime(self.files['p'], (2000, 2000))

        def busy(*args):
            raise ValueError('чертёж открыт')
        self.scope['rebuilt_sheet200'] = busy
        got = self.ask('c')
        self.assertEqual((got['late'], got['why'], got['state']), ('late', 'чертёж открыт', 'ready'))


if __name__ == '__main__':
    unittest.main()
