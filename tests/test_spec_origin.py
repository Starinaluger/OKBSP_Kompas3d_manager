import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


def row(key, name, section=20, mark='', pos='', qty='1', model=False):
    return dict(key=key, section=section, pos=pos, mark=mark, name=name, qty=qty, model=model)


class SpecOrigin(unittest.TestCase):
    """A specification against its assembly: only the rows of the assembly are compared (18-spec-origin.py)."""

    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            self.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))

    def states(self, spw, asm):
        found = self.app['origin_match200'](spw, asm)
        return {r['name']: r['kind'] or r['state'] for r in found['rows']}, [m['name'] for m in found['missing']], found

    def test_rows_typed_by_hand_are_no_remark(self):
        # A fastener of the library has no document, the typed row of the drawing has one: the key decides.
        asm = [row('a', 'Рычаг', model=True), row('b', 'Винт', 25), row('c', 'Винт', 25)]
        spw = [row('a', 'Рычаг', pos='1', model=True), row('b', 'Винт', 25, pos='2'), row('c', 'Винт', 25, pos='2'),
               row('d', 'Сборочный чертеж', 5, 'А.01СБ'), row('e', 'Клей', 35), row('f', 'Кабель', 30), row('g', 'Комплект', 40), row('h', 'Комплекс', 10)]
        states, missing, found = self.states(spw, asm)
        self.assertEqual(states, {'Рычаг': 'linked', 'Винт': 'linked', 'Сборочный чертеж': 'own', 'Клей': 'own', 'Кабель': 'own', 'Комплект': 'own', 'Комплекс': 'own'})
        self.assertEqual(missing, [])
        self.assertEqual(self.app['origin_issues200'](found, 'СП.spw'), [])

    def test_typed_part_and_lost_model(self):
        states, _, found = self.states([row('x', 'Деталь'), row('y', 'Гайка', 25), row('w', 'Узел', 15), row('z', 'Разъём', 30, model=True)], [row('a', 'Другая')])
        self.assertEqual(states, {'Деталь': 'asm_manual', 'Гайка': 'asm_manual', 'Узел': 'asm_manual', 'Разъём': 'asm_gone'})
        self.assertEqual({i['level'] for i in self.app['origin_issues200'](found, 'СП.spw')}, {'warn', 'error'})

    def test_quantity_data_and_missing(self):
        asm = [row('a', 'Винт', 25), row('b', 'Винт', 25), row('c', 'Втулка', mark='А.02'), row('d', 'Шайба', 25), row('e', 'Рычаг', mark='А.03', qty='2')]
        spw = [row('a', 'Винт', 25, pos='3'), row('c', 'Втулка старая', mark='А.02'), row('e', 'Рычаг', mark='А.03', qty='2')]
        states, missing, found = self.states(spw, asm)
        self.assertEqual(states, {'Винт': 'asm_qty', 'Втулка старая': 'asm_data', 'Рычаг': 'linked'})
        self.assertEqual(missing, ['Шайба'])
        self.assertIn('В СП: 1. В сборке: 2', found['rows'][0]['text'])

    def test_position_and_sign_of_kompas_are_no_difference(self):
        states, missing, _ = self.states([row('a', 'Ввод FIXFASTEN', 30, pos='9')], [row('a', 'Ввод FIX&FASTEN', 30, pos='7')])
        self.assertEqual((states, missing), ({'Ввод FIXFASTEN': 'linked'}, []))


if __name__ == '__main__':
    unittest.main()
