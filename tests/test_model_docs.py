"""Чертежи, записанные в модель: чтение и запись списка «Управление связанными чертежами» (18-model-docs.py)."""
import ast, os, re, tempfile, unittest, uuid, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HEAD = '<?xml version="1.0"?>\n<document version="23.2.0" state="ready">\n\t<product>\n'
TAIL = '\t\t<document id="own" curEmbKey="e1">\n\t\t\t<property id="author" value="" type="string" />\n\t\t\t<property id="fullFileName" value="C:\\P\\Деталь.m3d" type="string" />\n\t\t</document>\n%s\t</product>\n</document>\n'
EMB = '\t\t<infObject id="e1" type="embodiment" spUsed="allStyles"%s prodCopy="false">\n\t\t</infObject>\n'
DOC = '\t\t<document id="d1" curEmbKey="">\n\t\t\t<property id="fullFileName" value="%s" type="string" />\n\t\t</document>\n'
PART = '\t\t<infObject id="c1" type="component">\n\t\t\t<document fromSource="true" formatSource="true">\n\t\t\t\t<property id="fullFileName" value="Чужой.cdw" />\n\t\t\t</document>\n\t\t</infObject>\n'


def load():
    def require(test, reason):
        if not test: raise ValueError(reason)
    ns = dict(re=re, os=os, Path=Path, uuid=uuid, require=require, pathstat=lambda p: str(p.stat().st_mtime_ns))
    exec(compile((ROOT / 'src/py/18-model-docs.py').read_text('utf8'), 'part', 'exec'), ns)
    return ns


class ModelDocs(unittest.TestCase):
    def setUp(self):
        self.ns = load(); self.tmp = tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.dir = Path(self.tmp.name).resolve()

    def file(self, name):
        p = self.dir / name; p.parent.mkdir(exist_ok=True); p.write_bytes(b'x'); return p

    def put(self, text, drawing): return self.ns['model_docs_put200'](text, self.dir, drawing)
    def read(self, text): return self.ns['model_docs_in200'](text, self.dir)

    def test_busy_model_retried_once_per_check(self):
        p = self.file('Втулка.m3d')
        attempts = []
        def read_meta(path):
            attempts.append(path)
            if len(attempts) == 1:
                raise PermissionError('busy')
            return HEAD + TAIL % ''
        row = dict(file='part', filename=str(p))
        self.ns.update(model_meta200=read_meta, snapshot=dict(rows=[row] * 50),
                       project_base=lambda _: self.dir, rootfile=lambda: p)
        links = self.ns['model_links200']
        self.assertEqual(links({})['models'], {})
        self.assertEqual(links({})['models'], {'part': []})
        self.assertEqual(links({})['models'], {'part': []})
        self.assertEqual(attempts, [p, p])

    def test_component_drawing_is_not_own(self):
        self.assertEqual(self.read(HEAD + PART + EMB % '' + TAIL % ''), [])

    def test_missing_is_added_as_kompas_does(self):
        f = self.file('Деталь & К.cdw'); text = self.put(HEAD + PART + EMB % '' + TAIL % '', f)
        self.assertEqual(self.read(text), [f])
        self.assertIn('type="embodiment" formatSourceDocument="Деталь &amp; К.cdw"', text)
        self.assertEqual(text.count('Чужой.cdw'), 1)
        self.assertEqual(self.put(text, f), text)
        import xml.dom.minidom; xml.dom.minidom.parseString(text.encode())

    def test_dead_name_gives_its_place(self):
        f = self.file('Новый.cdw'); text = self.put(HEAD + EMB % ' formatSourceDocument="Старый.cdw"' + TAIL % (DOC % 'Старый.cdw'), f)
        self.assertEqual(self.read(text), [f]); self.assertNotIn('Старый', text); self.assertIn('id="d1"', text)

    def test_living_drawing_stays(self):
        a, b = self.file('А.cdw'), self.file('лист/Б.cdw')
        text = self.put(HEAD + EMB % ' formatSourceDocument="А.cdw"' + TAIL % (DOC % 'А.cdw'), b)
        self.assertEqual(self.read(text), [a, b]); self.assertIn('formatSourceDocument="А.cdw"', text)

    def test_unknown_text_is_refused(self):
        with self.assertRaises(ValueError): self.put('<document></document>', self.file('А.cdw'))

    def test_file_of_kompas_and_a_stranger(self):
        f = self.file('А.cdw'); p = self.dir / 'Деталь.m3d'
        with zipfile.ZipFile(p, 'w') as z: z.writestr('MetaProductInfo', (HEAD + TAIL % (DOC % 'А.cdw')).encode('utf-16'))
        self.assertEqual(self.ns['model_docs200'](p), [f])
        self.assertIsNone(self.ns['model_docs200'](self.file('Чужая.m3d')))


if __name__ == '__main__': unittest.main()
