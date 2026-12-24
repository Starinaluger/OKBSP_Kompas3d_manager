# -*- coding: utf-8 -*-
"""The menus of an object (96-menus200.js): every name of a menu's list is an item, no item is listed twice, every menu says its kind."""
import re,unittest
from pathlib import Path
JS=Path(__file__).resolve().parent.parent/'src'/'ui'/'js'
TEXT=(JS/'96-menus200.js').read_text(encoding='utf-8')
ITEMS=re.findall(r"\['(\w+)','[^']+',/",TEXT)
KINDS={k:v.split() for k,v in re.findall(r"^ (\w+):\['[^']+','([^']+)'\]",TEXT,re.M)}
class Menus(unittest.TestCase):
    def test_items_are_known_and_single(self):
        self.assertEqual(len(ITEMS),len(set(ITEMS)))
        self.assertEqual(set(KINDS),{'row','file','linked','drawing','graph','spw','out'})
        for kind,ids in KINDS.items():
            self.assertEqual(len(ids),len(set(ids)),kind)
            self.assertFalse(set(ids)-set(ITEMS),kind)
        self.assertFalse(set(ITEMS)-set().union(*KINDS.values()))
    def test_hidden_at_first_belong_to_their_menu(self):
        for kind,ids in re.findall(r"(\w+):\[([^\]]+)\]",re.search(r'const menuOff200=\{(.+)\}',TEXT).group(1)):
            self.assertFalse(set(re.findall(r"'(\w+)'",ids))-set(KINDS[kind]))
    def test_every_menu_says_its_kind(self):
        code=''.join(p.read_text(encoding='utf-8') for p in JS.glob('*.js') if p.name!='96-menus200.js')
        for kind in set(KINDS)-{'graph'}:self.assertRegex(code,(r"\],'%s'[,)]"%kind) if kind!='row' else r"actions,'row'[,)]",kind)
if __name__=='__main__':unittest.main()