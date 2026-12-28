"""«Сдано в архив»: дата, копия, изменение после сдачи, переименование, снятие отметки. Файлы временные, КОМПАС не нужен."""
import os
import sys
import time
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import test_notice_groups


class Archive(unittest.TestCase):
    setUp = test_notice_groups.Groups.setUp

    def save(self, keys, date='2026-01-15', **k):
        return self.act('archive-save', keys=keys, date=date, rev=self.act('archive')['rev'], **k)

    def edit(self, key, text=b'new'):
        p = Path(self.app['snapshot']['files'][key])
        p.write_bytes(p.read_bytes() + text)
        os.utime(p, (time.time() + 5, time.time() + 5))
        return p

    def test_mark_and_change(self):
        got = self.save(['c1', 's1'])
        self.assertEqual((got['done'], got['bad'], set(got['items'])), (2, [], {'c1', 's1'}))
        self.assertEqual(got['items']['c1'], dict(date='2026-01-15', changed=False, past=[]))
        folder = self.app['storage'] / 'archive' / 't'
        raw = Path(self.app['snapshot']['files']['c1']).read_bytes()
        self.assertIn(raw, [p.read_bytes() for p in folder.glob('*.cdw')])
        # Время файла другое, содержание то же: изменения нет.
        os.utime(self.app['snapshot']['files']['s1'], (1, 1))
        self.edit('c1')
        now = self.act('archive')['items']
        self.assertEqual((now['c1']['changed'], now['s1']['changed']), (True, False))
        # Исправленная дата не прячет изменение, новая сдача запоминает прежнюю.
        self.assertEqual(self.save(['c1'], '2026-01-16', only=True)['items']['c1'], dict(date='2026-01-16', changed=True, past=[]))
        self.assertEqual(self.save(['c1'], '2026-02-01')['items']['c1'], dict(date='2026-02-01', changed=False, past=['2026-01-16']))
        self.assertEqual(len(list(folder.glob('*.cdw'))), 2)
        # Снятие возвращает прежнюю сдачу, затем убирает отметку совсем.
        self.assertEqual(self.save(['c1'], '')['items']['c1'], dict(date='2026-01-16', changed=True, past=[]))
        self.assertNotIn('c1', self.save(['c1'], '')['items'])

    def test_renamed(self):
        self.save(['c1'])
        files = self.app['snapshot']['files']
        old = Path(files['c1'])
        files['c1'] = str(old.rename(old.with_name('Корпус новый.cdw')))
        self.assertFalse(self.act('archive')['items']['c1']['changed'])
        self.edit('c1')
        self.assertTrue(self.act('archive')['items']['c1']['changed'])

    def test_refusals(self):
        for date in ('15.01.2026', '2026-02-31', '2999-01-01'):
            with self.assertRaises(ValueError):
                self.save(['c1'], date)
        with self.assertRaisesRegex(ValueError, 'нет в проекте'):
            self.save(['no'])
        self.save(['c1'])
        with self.assertRaisesRegex(ValueError, 'в другом окне'):
            self.act('archive-save', keys=['c1'], date='2026-01-15', rev=0)
        self.assertEqual(set(self.act('archive')['items']), {'c1'})


if __name__ == '__main__':
    unittest.main()
