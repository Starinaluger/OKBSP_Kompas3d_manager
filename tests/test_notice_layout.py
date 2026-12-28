"""Раскладка извещения: отступы, списки, переносы, дроби, чтение листа. Числа сняты с КОМПАСа v23; сам КОМПАС не нужен."""
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

LONG = 'Замена п. 7 ТТ. Основные размеры корпуса изменить согласно эскизу, приведённому в приложении к настоящему извещению, остальные размеры оставить без изменений.'


class Layout(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        temp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(temp.cleanup) if hasattr(cls, 'addClassCleanup') else None
        with patch.dict(os.environ, LOCALAPPDATA=temp.name):
            app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        cls.app = app['notice_layout200'].__globals__

    def plan(self, content, **details):
        n = len(content.encode('utf-16-le')) // 2
        fields = self.app['notice_details200'](dict(dict(content=content, runs=[[0, n, 18]]), **details))
        return self.app['notice_layout200'](fields)

    def test_sample(self):
        """Извещение, выпущенное КОМПАСом 27.12.2026: базовые линии и переносы строк."""
        text = 'АШСД.468242.001СБ Заменить\nПримечания\nДобавлена поз. 25\n' + LONG + '\nПервая строка\u2028вторая строка пункта 1/2 мм\nКонец списка'
        at = text.index('1/2')
        item = dict(n='1', l=5, i=-5)
        plan = self.plan(text, runs=[[0, at, 18], [at, at + 3, 50], [at + 3, len(text), 18]],
                         paras=[dict(l=10, e=3.5), {}, item, item, item, dict(b=7)], block=dict(x=22, t=12.5, w=180))
        got = [(l['x'], round(l['y'], 2)) for l in plan['lines']]
        self.assertEqual(got, [(32, 16), (22, 26.5), (27, 33.5), (27, 40.5), (27, 47.5), (27, 54.5), (27, 61.5), (22, 75.5)])
        self.assertEqual([l['label'][0] for l in plan['lines'] if l['label']], ['1', '2', '3'])
        self.assertTrue(plan['lines'][3]['text'].endswith('в приложении '))
        self.assertIn(['1/2', 50], plan['lines'][6]['runs'])
        self.assertEqual(self.app['notice_fits200'](plan), '')

    def test_numbers(self):
        numbers = self.app['notice_numbers200']
        self.assertEqual(numbers([dict(n='1.')] * 2 + [{}] + [dict(n='1.')] + [dict(n='1.', z=1), dict(n='1)')]), ['1.', '2.', '', '1.', '1.', '1)'])
        self.assertEqual(numbers([dict(n='1'), {}, dict(n='1', z=2), dict(n='-')]), ['1', '', '2', '•'])

    def test_spacing_and_borders(self):
        plan = self.plan('А\nБ\nВ', paras=[dict(e=2), dict(b=3), dict(s=5)], block=dict(x=20, t=5, w=100))
        ys = [l['y'] for l in plan['lines']]
        self.assertEqual([round(b - a, 2) for a, b in zip(ys, ys[1:])], [12, 7])
        self.assertIn('ниже границы', self.app['notice_fits200'](self.plan('\n'.join('А' * 30))))
        self.assertIn('номер изменения', self.app['notice_fits200'](self.plan('А', block=dict(x=0, t=0, w=100))))
        for bad in (dict(paras=[dict(l=-1)]), dict(paras=[dict(n='a')]), dict(paras=[{}, {}]), dict(block=dict(x=100, t=0, w=150))):
            with self.assertRaises(ValueError):
                self.plan('А', **bad)

    def test_old_draft_stays(self):
        """Черновик без новых настроек: прежнее место и шаг, лишних ключей в журнале нет."""
        fields = self.app['notice_details200'](dict(content='А\nБ', sheets='2'))
        self.assertFalse({'paras', 'block'} & set(fields))
        plan = self.app['notice_layout200'](fields)
        self.assertEqual([l['text'] for l in plan['lines']], ['Листы и зоны: 2', 'А', 'Б'])
        self.assertEqual([(l['x'], round(l['y'], 1)) for l in plan['lines']], [(19, 10), (19, 17.1), (19, 24.3)])

    def test_fraction_number(self):
        code = self.app['notice_number_code200']
        self.assertEqual(code('АШСД.34-2026-2/8'), 'АШСД.34-2026$dm2;8$')
        self.assertEqual(code('АШСД.34-2026-2'), 'АШСД.34-2026-2')

    def test_sheet_round_trip(self):
        """Проверочный лист читается обратно: дробь, список, отступы и перенесённая строка."""
        import fitz
        text = 'Заголовок\nПримечания\nДобавлена поз. 25\n' + LONG
        item = dict(n='1', l=5, i=-5)
        details = dict(content=text, runs=[[0, len(text), 18]], paras=[dict(l=10, e=3.5), {}, item, item], block=dict(x=16, t=17, w=180), date='2026-03-20', stock='Не отражается')
        blob = self.app['notice_proof_bytes200'](dict(name='См. ниже', number='Т.34-2026-2/8', izm=1, docs=['a.cdw'], details=details))
        with fitz.open(stream=blob, filetype='pdf') as pdf:
            self.assertEqual(len(pdf), 1)
            letters = self.app['notice_letters200'](pdf[0])
        cell = lambda a, b, c, d: self.app['notice_fractions200']([x for x in letters if a <= x['x'] < c and b <= x['y'] - 1 < d])
        self.assertEqual(self.app['notice_line200'](cell(47, 10, 85, 20)[0], '-')[0], 'Т.34-2026-2/8')
        got = self.app['notice_content200'](cell(20, 67, 222, 185))
        self.assertEqual(got['content'], text)
        self.assertEqual([p.get('n') for p in got['paras']], [None, None, '1', '1'])
        self.assertAlmostEqual(got['block']['t'], 17, delta=.2)
        self.assertAlmostEqual(got['paras'][0]['l'], 10, delta=.2)

    def test_field_too_long_is_not_lost(self):
        import fitz
        blob = self.app['notice_proof_bytes200'](dict(name='Имя', number='1', izm=1, docs=['a.cdw'], details=dict(content='А', send='Очень длинный список абонентов ' * 25 + 'КОНЕЦ')))
        with fitz.open(stream=blob, filetype='pdf') as pdf:
            self.assertIn('КОНЕЦ', ''.join(p.get_text() for p in pdf))


if __name__ == '__main__':
    unittest.main()
