"""Codes by the purpose the user has chosen: 731, 732, 733, 735, 743, 754 on synthetic solids."""
import unittest
from test_class74 import Solid,api,hole,poly,rect,slot

def codes(x):return [x['code']] if x['code'] else [v['code'] for v in x['variants']]
def by(solid,turn=False,flat=False):
    shape=solid.shape(turn)
    return {k:codes(v) for k,v in api['purposes73'](shape,api['suggest74'](shape) if flat else None)[1].items()}
BLOCK=rect(60,40)

class Purpose(unittest.TestCase):
    def test_block_with_one_through_bore(self):
        for turn in (False,True):
            # Without fasteners the base is the largest plane: the side of a tall block, the bottom of a low one.
            self.assertEqual(by(Solid(BLOCK,50,[hole(30,20,10)]),turn)['731'],['731113','731413'])
            p=by(Solid(BLOCK,30,[hole(30,20,10)]),turn)
            self.assertEqual(p['731'],['731123','731413'])
            self.assertEqual(p['733'],['733121','733111'])
            self.assertEqual(p['735'],['735214'])

    def test_block_with_two_parallel_bores(self):
        p=by(Solid(BLOCK,25,[hole(15,20,8),hole(45,20,8)]))
        self.assertEqual(p['731'],['731153','731423'])
        self.assertEqual(p['732'],['732215','732121'])
        self.assertEqual(p['743'],['743121','743122'])

    def test_block_without_holes(self):
        p=by(Solid(BLOCK,50))
        self.assertEqual((p['731'],p['735']),([],['735213']))
        self.assertEqual(api['purposes73'](Solid(BLOCK,50).shape())[1]['731']['mask'],'731___')

    def test_lever_by_the_place_of_its_hole(self):
        bar=rect(100,12)
        self.assertEqual(by(Solid(bar,6,[hole(8,6,4)]))['743'],['743111','743112'])
        self.assertEqual(by(Solid(bar,6,[hole(50,6,4)]))['743'],['743211'])

    def test_gasket(self):
        self.assertEqual(by(Solid(BLOCK,1),flat=True)['754'],['754141'])
        self.assertEqual(by(Solid(BLOCK,1,[hole(30,20,10)]),flat=True)['754'],['754142'])
        corner=poly((0,0),(60,0),(60,20),(20,20),(20,40),(0,40))
        self.assertEqual(by(Solid(corner,1),flat=True)['754'],['754144'])

    def test_flat_part_keeps_its_own_code(self):
        r=api['class_action71'](dict(features=dict(api['suggest74'](Solid(BLOCK,1).shape()),purposes={'733':{}})))
        self.assertEqual(r['code'],'741121')
        self.assertEqual(r['features']['purposes']['754']['code'],'754141')

    def test_part_without_a_class_asks_for_the_purpose(self):
        shape=Solid(BLOCK,50,[hole(30,20,10)]).shape()
        f=api['unflat73'](shape,'Не плоская: высота 50 не меньше ширины 40')
        r=api['eskd_item73'](f)
        self.assertEqual((f['length'],f['width'],f['height']),(60,50,40))
        self.assertEqual((r['code'],r['mask']),('','73____'))
        # These refusals name their own class.
        self.assertIsNone(api['unflat73'](shape,'Зубчатый контур. Проверьте 721'))
        self.assertIsNone(api['unflat73'](shape,'Не плоская',ops=['Пружина цилиндрическая']))

if __name__=='__main__':unittest.main()
