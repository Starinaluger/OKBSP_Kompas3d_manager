# -*- coding: utf-8 -*-
"""The requirements of a drawing are written line by line (13-stamp-tt.py): only what changed is touched."""
import runpy
import unittest
from pathlib import Path
SOURCE = next((Path(__file__).parents[1] / 'src').glob('*.pyw'))


class Item:
    def __init__(self, text, kind=0):
        self.Str, self.ItemType = text, kind

    def Update(self):
        return True


class Line:
    signs = {0: '', 1: '$d', 2: ';', 3: '$'}

    def __init__(self, tt, items, number=1):
        self.tt, self.items, self.Numbering, self.whole = tt, items, number, 0

    @property
    def TextItems(self):
        return self.items

    @property
    def Str(self):
        return ''.join(self.signs[x.ItemType] + x.Str for x in self.items)

    @Str.setter
    def Str(self, value):
        self.items = [Item(value)]
        self.whole += 1

    def Delete(self):
        self.tt.lines.remove(self)
        return True


class Demand:
    IsCreated = True

    def __init__(self, lines):
        self.lines = [Line(self, x if isinstance(x, list) else [Item(x)], n) for x, n in lines]
        self.Text = self

    TextLines = property(lambda self: tuple(self.lines))
    Count = property(lambda self: len(self.lines))
    Str = property(lambda self: '\n'.join(x.Str for x in self.lines))

    def Add(self):
        self.lines.append(Line(self, [], 0))
        return self.lines[-1]

    def AddBefore(self, at):
        self.lines.insert(at, Line(self, [], 0))
        return self.lines[at]

    def Update(self):
        return True


class Requirements(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.state = runpy.run_path(str(SOURCE))['write_tt'].__globals__
        cls.state['CastTo'] = lambda x, name: x

    def write(self, lines, value):
        tt = Demand(lines)
        self.state['write_tt'](tt, dict(tt=value))
        return tt

    def test_part_of_a_fraction_is_changed_in_its_place(self):
        line = [Item('Лист'), Item('В 1,0', 1), Item('Ст3', 2), Item('.', 3)]
        tt = self.write([(line, 1), ('Второй.', 1)], 'Лист$dВ 2,0;Ст3$.\nВторой.')
        self.assertEqual(tt.Str, 'Лист$dВ 2,0;Ст3$.\nВторой.')
        self.assertEqual([x.whole for x in tt.lines], [0, 0])
        self.assertEqual([x.ItemType for x in tt.lines[0].items], [0, 1, 2, 3])

    def test_new_fraction_sets_the_whole_line(self):
        tt = self.write([('Лист А.', 1)], 'Лист $dА;Б$.')
        self.assertEqual((tt.Str, tt.lines[0].whole), ('Лист $dА;Б$.', 1))

    def test_inserted_lines_leave_continuations_alone(self):
        tt = self.write([('Первый', 1), ('его конец.', -1), ('Второй.', 1)], 'Новый.\nПервый\nего конец.\nЕщё.\nВторой.')
        self.assertEqual([(x.Str, x.Numbering) for x in tt.lines],
                         [('Новый.', 1), ('Первый', 1), ('его конец.', -1), ('Ещё.', 1), ('Второй.', 1)])
        self.assertEqual([x.whole for x in tt.lines], [1, 0, 0, 1, 0])

    def test_deleted_and_inserted_together(self):
        tt = self.write([('А', 1), ('Б', 1), ('В', 1), ('Г', 1)], 'Ноль\nА\nВ\nГ\nКонец')
        self.assertEqual(tt.Str, 'Ноль\nА\nВ\nГ\nКонец')

    def test_wrap_of_kompas_is_not_an_error(self):
        same = lambda got, want: self.state['same_fields200'](dict(tt=got), dict(tt=want), False)
        self.assertTrue(same('Замена на\nЛист$dА;Б$.\nДва.', 'Замена на Лист$dА;Б$.\nДва.'))
        self.assertFalse(same('Замена на Лист. Два.', 'Замена на Лист.\nДва.'))
        self.assertFalse(same('Замена на\nЛист$dА;В$.', 'Замена на Лист$dА;Б$.'))


if __name__ == '__main__':
    unittest.main()
