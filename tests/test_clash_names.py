# -*- coding: utf-8 -*-
"""The names of screws in «Пересечения» (99-clash200.js): the forms of the settings, the table, the words."""
import json,shutil,subprocess,unittest
from pathlib import Path
TEXT=(Path(__file__).resolve().parent.parent/'src/ui/js/99-clash200.js').read_text(encoding='utf-8')
CODE=TEXT[TEXT.index('const clashPitch200'):TEXT.index('const clashTol200')]
@unittest.skipUnless(shutil.which('node'),'node')
class Names(unittest.TestCase):
    def read(self,name,more='{}'):
        js=CODE+';console.log(JSON.stringify(clashRead200(%s,{...clashFirst200,...%s})))'%(json.dumps(name),more)
        return json.loads(subprocess.run(['node','-e',js],capture_output=True,check=True).stdout)
    def test_forms(self):
        for name,d,pitch,length in [('Винт М3_5',3,.5,5),('Винт М2,5 x 5 -A2-70',2.5,.45,5),('Болт М10х1,25-6g x 50',10,1.25,None),('Винт M6x1x20',6,1,20),('Болт М8-1',8,1.25,1)]:
            got=self.read(name);self.assertEqual((got['d'],got['pitch'],got.get('length')),(d,pitch,length),name)
    def test_own_form_and_unknown(self):
        self.assertNotIn('d',self.read('Винт 3x5'))
        self.assertEqual(self.read('Винт 3x5',"{names:['{d}x{L}']}")['d'],3)
        self.assertEqual(self.read('Винт М3,3x5')['unknown'],3.3)
        self.assertEqual(self.read('Втулка резьбовая М2'),{'insert':True,'screw':False})
if __name__=='__main__':unittest.main()