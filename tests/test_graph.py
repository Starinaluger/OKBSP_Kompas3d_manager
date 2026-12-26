"""Граф сборки: что затронет правка (docs/RIPPLE.md). КОМПАС не нужен."""
import json
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class Graph(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        with patch.dict(os.environ, LOCALAPPDATA=cls.temp.name):
            cls.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        cls.space = cls.app['touch200'].__globals__
        cls.space['storage'] = cls.space['storage'].resolve()

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def setUp(self):
        """Изделие → Блок → Крышка; Крышка ещё в «Старом блоке», которого нет в таблице."""
        self.base = Path(tempfile.mkdtemp(dir=self.temp.name)).resolve()
        names = ['Изделие.a3d', 'Изделие.spw', 'Блок.a3d', 'Блок.spw', 'Блок.pdf', 'Крышка.m3d', 'Крышка.cdw', 'Крышка.pdf',
                 'Вал.m3d', 'Старый блок.a3d', 'Общий.cdw']
        for name in names:
            (self.base / name).write_bytes(name.encode())
        self.files = {Path(n).name: str(self.base / n) for n in names if n[-3:] in ('spw', 'cdw', 'pdf')}
        self.rows = []
        for uid, parent, name, docs, spw, pdf in [
                ('top', None, 'Изделие.a3d', [], ['Изделие.spw'], []), ('asm', 0, 'Блок.a3d', [], ['Блок.spw'], []),
                ('lid', 1, 'Крышка.m3d', ['Крышка.cdw'], [], ['Крышка.pdf']), ('axle', 1, 'Вал.m3d', [], [], [])]:
            self.rows.append(dict(id=len(self.rows), uid=uid, parent=parent, file=uid, filename=str(self.base / name), name=Path(name).stem,
                                  emb=0, a=name.endswith('a3d'), docs=docs, spw=spw, pdf=pdf))
        self.state = dict(rows=self.rows, files=self.files, specPdf={'Блок.spw': 'Блок.pdf'}, archive200={})

    def index(self, refs):
        saved = {str(self.base / n): dict(sha='', refs=[str(self.base / t) for t in to], v=self.app['pathstat'](self.base / n)) for n, to in refs.items()}
        self.app['refcachefile'](self.base).write_text(json.dumps(saved), 'utf8')

    def ask(self, *changes):
        plan = self.app['touch200'](self.state, self.base, [dict(uid=u, k=k) for u, k in changes])
        return plan, {act: {x['name'] for x in plan['files'] if x['act'] == act} for act in ('write', 'old', 'outside')}

    def test_name(self):
        self.index({'Старый блок.a3d': ['Крышка.m3d']})
        _, found = self.ask(('lid', 'name'))
        # Not the specification of the product: the lid has no row there.
        self.assertEqual(found['write'], {'Крышка.m3d', 'Блок.a3d', 'Изделие.a3d', 'Блок.spw', 'Крышка.cdw'})
        self.assertEqual(found['old'], {'Блок.pdf', 'Крышка.pdf'})
        self.assertEqual(found['outside'], {'Старый блок.a3d'})

    def test_file_name(self):
        self.index({'Старый блок.a3d': ['Крышка.m3d'], 'Общий.cdw': ['Крышка.m3d', 'Вал.m3d'], 'Крышка.cdw': ['Крышка.m3d'], 'Блок.a3d': ['Крышка.m3d', 'Вал.m3d']})
        plan, found = self.ask(('lid', 'idx'))
        # Every file of the folder with a link takes the new one, in the table or not.
        self.assertEqual(found['write'], {'Крышка.m3d', 'Блок.a3d', 'Изделие.a3d', 'Старый блок.a3d', 'Общий.cdw', 'Крышка.cdw', 'Блок.spw'})
        self.assertEqual(plan['unread'], 5)  # two parts, the product and two specifications were never read

    def test_a_file_saved_later_is_not_trusted(self):
        self.index({'Старый блок.a3d': ['Крышка.m3d']})
        (self.base / 'Старый блок.a3d').write_bytes(b'saved again, with other links')
        self.assertEqual(self.ask(('lid', 'name'))[1]['outside'], set())

    def test_other_properties(self):
        self.assertEqual(self.ask(('axle', 'color'))[1], dict(write={'Вал.m3d', 'Блок.a3d', 'Изделие.a3d'}, old=set(), outside=set()))
        self.assertEqual(self.ask(('lid', 'mat'))[1].get('old', set()) & {'Крышка.cdw'}, set())
        self.assertEqual(self.ask(('axle', 'note200'))[1], dict(write={'Блок.a3d', 'Изделие.a3d', 'Блок.spw'}, old={'Блок.pdf'}, outside=set()))
        self.assertEqual(self.ask(('axle', 'layer'))[1]['write'], {'Блок.a3d', 'Изделие.a3d'})

    def test_the_picture_of_an_object(self):
        self.index({'Старый блок.a3d': ['Крышка.m3d'], 'Общий.cdw': ['Крышка.m3d']})
        web = self.app['around200'](self.state, self.base, 'lid')
        node = {x['name']: x for x in web['nodes']}
        self.assertEqual({n: x['col'] for n, x in node.items()}, {'Крышка.m3d': 0, 'Крышка.cdw': 1, 'Блок.spw': 1, 'Блок.a3d': 1, 'Старый блок.a3d': 1,
                         'Общий.cdw': 1, 'Крышка.pdf': 2, 'Блок.pdf': 2, 'Изделие.a3d': 2})
        arrows = {(web['nodes'][a]['name'], web['nodes'][b]['name']) for a, b in web['edges']}
        self.assertIn(('Блок.a3d', 'Изделие.a3d'), arrows)
        self.assertIn(('Крышка.cdw', 'Крышка.pdf'), arrows)
        self.assertEqual(node['Общий.cdw']['does'], dict(idx=['write', 'ссылка на файл']))
        self.assertEqual(node['Крышка.pdf']['does'], dict(name=['old', 'выпускается отдельно']))
        self.assertEqual(node['Старый блок.a3d']['does']['name'][0], 'outside')
        # The head assembly has nothing over it, only its own documents.
        self.assertEqual({x['name'] for x in self.app['around200'](self.state, self.base, 'top')['nodes']}, {'Изделие.a3d', 'Изделие.spw'})

    def test_an_assembly_over_two_others_has_a_line_from_each(self):
        """Крышка стоит в «Блоке», во «Втором блоке» и прямо в «Изделии»."""
        self.index({})
        (self.base / 'Второй блок.a3d').write_bytes(b'x')
        for uid, parent, name in (('two', 0, 'Второй блок.a3d'), ('lid2', 4, 'Крышка.m3d')):
            self.rows.append(dict(id=len(self.rows), uid=uid, parent=parent, file=uid, filename=str(self.base / name), name=Path(name).stem,
                                  emb=0, a=name.endswith('a3d'), docs=[], spw=[], pdf=[]))

        def lines():
            web = self.app['around200'](self.state, self.base, 'lid')
            pairs = [(web['nodes'][a]['name'], web['nodes'][b]['name']) for a, b in web['edges']]
            self.assertEqual(len(pairs), len(set(pairs)))
            return {a for a, b in pairs if b == 'Изделие.a3d'}, next(n['col'] for n in web['nodes'] if n['name'] == 'Изделие.a3d')
        self.assertEqual(lines(), ({'Блок.a3d', 'Второй блок.a3d'}, 2))
        self.rows.append(dict(self.rows[2], id=len(self.rows), uid='lid3', parent=0))
        self.assertEqual(lines(), ({'Крышка.m3d', 'Блок.a3d', 'Второй блок.a3d'}, 1))

    def test_the_fields_of_the_window_light_their_files(self):
        self.index({})
        node = {x['name']: x['does'] for x in self.app['around200'](self.state, self.base, 'lid')['nodes']}
        self.assertEqual(node['Крышка.cdw']['mat'], ['write', 'материал в штампе'])
        self.assertEqual(node['Крышка.m3d']['mat'][0], 'write')
        # The layer and the section are kept by the assembly the part stands in.
        self.assertNotIn('layer', node['Крышка.m3d'])
        self.assertEqual((node['Блок.a3d']['layer'][0], node['Блок.a3d']['section130'][0], node['Блок.spw']['section130'][0]), ('write',) * 3)

    def test_a_pdf_older_than_its_document(self):
        self.index({})
        os.utime(self.base / 'Крышка.pdf', (1000, 1000))
        os.utime(self.base / 'Блок.pdf', (4000000000, 4000000000))
        late = {x['name']: x.get('late') for x in self.app['around200'](self.state, self.base, 'lid')['nodes']}
        self.assertEqual((late['Крышка.pdf'], late['Блок.pdf'], late['Крышка.cdw']), (True, False, None))

    def test_which_change_touches_what(self):
        plan, _ = self.ask(('axle', 'color'), ('lid', 'name'))
        by = {x['name']: x['by'] for x in plan['files']}
        self.assertEqual((by['Вал.m3d'], by['Крышка.cdw'], by['Блок.a3d']), ([0], [1], [0, 1]))

    def test_document_outside_of_the_project(self):
        other = Path(tempfile.mkdtemp(dir=self.temp.name)).resolve() / 'Чужой.cdw'
        other.write_bytes(b'x')
        self.files['Чужой.cdw'] = str(other)
        self.rows[2]['docs'].append('Чужой.cdw')
        self.assertEqual(self.ask(('lid', 'name'))[1]['outside'], {'Чужой.cdw'})

    def test_the_writing_and_the_graph_name_the_same_documents(self):
        for uid, k in (('lid', 'name'), ('asm', 'mark'), ('top', 'name'), ('axle', 'name')):
            row = next(r for r in self.rows if r['uid'] == uid)
            names = {Path(row['filename']): {0: {k: 'x'}}}
            papers = self.app['papers200'](self.rows, self.files, names, self.app['holders200'](self.rows, row['filename']))
            plan, _ = self.ask((uid, k))
            self.assertEqual({p.name for p in papers}, {x['name'] for x in plan['files'] if x['act'] == 'write' and x['kind'] in ('draw', 'spec')}, uid)

    def test_unforeseen(self):
        plan, _ = self.ask(('axle', 'color'))
        before = self.app['versions_all200'](self.state)
        (self.base / 'Вал.m3d').write_bytes(b'written, as expected')
        self.assertEqual(self.app['unforeseen200'](plan, before, ()), [])
        (self.base / 'Крышка.cdw').write_bytes(b'nobody expected this')
        self.assertEqual(self.app['unforeseen200'](plan, before, ()), ['Крышка.cdw'])


if __name__ == '__main__':
    unittest.main()
