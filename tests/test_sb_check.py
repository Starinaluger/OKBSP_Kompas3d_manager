import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


def row(pos, name, section=20, n=None):
    n = n or pos
    return dict(vkey='v' + n, bkeys=['b' + n], section=section, pos=pos, mark='М.' + n, name=name)


def lead(view, *texts, keys=()):
    return dict(view=view, lines=[dict(text=t) for t in texts], bkeys=list(keys))


def linked(pos, tail='1;123.0;0;15.0~'):
    return '^(#1~' + pos + ')' + tail


class SbCheck(unittest.TestCase):
    """match190: the table «СП ↔ СБ» without КОМПАС (18-sb-check.py, docs/SPEC-API.md)."""

    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            self.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        self.match = self.app['match190']

    def sheet(self, rows, leaders, attached=True, complete=True):
        return dict(file='СБ.cdw', attached=attached, complete=complete,
                    rows=[dict(vkey=r['vkey'], pos=r['pos'], name=r['name']) for r in rows], leaders=leaders)

    def kinds(self, result):
        return sorted((i['kind'], i['level'], i['pos']) for i in result['issues'])

    def test_clean_pair_has_no_issues(self):
        rows = [row('1', 'Крышка'), row('2', 'Рычаг')]
        result = self.match(dict(name='СП.spw', rows=rows), [self.sheet(rows, [
            lead('Вид 1', linked('1'), keys=['b1']), lead('Вид 2', linked('2'), keys=['b2'])])])
        self.assertEqual(result['issues'], [])
        self.assertEqual([len(r['leaders']) for r in result['rows']], [1, 1])

    def test_swapped_positions_are_found_though_numbers_are_the_same(self):
        # The leaders show 1 and 2 as before, but КОМПАС ties them to the other rows: the set of numbers is equal.
        rows = [row('1', 'Крышка'), row('2', 'Рычаг')]
        result = self.match(dict(name='СП.spw', rows=rows), [self.sheet(rows, [
            lead('Вид 1', linked('1'), keys=['b2']), lead('Вид 2', linked('2'), keys=['b1'])])])
        self.assertEqual([i['kind'] for i in result['issues'] if i['level'] == 'error'].count('lead_pos'), 2)

    def test_issue_names_its_place(self):
        # The jump from a remark needs the line of the SPW and the leader itself (58-place200.js).
        rows = [row('1', 'Крышка'), row('2', 'Рычаг')]
        wrong = dict(lead('Вид 1', linked('1'), keys=['b2']), lead='1:0')
        typed = dict(lead('Вид 2', '9'), lead='2:3')
        result = self.match(dict(name='СП.spw', rows=rows), [self.sheet(rows, [wrong, typed])])
        got = {i['kind']: i['evidence'] for i in result['issues']}
        self.assertEqual(got['lead_pos']['leads'], ['1:0'])
        self.assertEqual([x['name'] for x in got['lead_pos']['lines']], ['Рычаг'])
        self.assertEqual((got['lead_manual']['leads'], got['lead_manual']['lines']), (['2:3'], []))
        self.assertEqual([x['pos'] for x in got['lead_none']['lines']], ['1'])

    def test_manual_number_is_not_a_link_even_when_it_matches(self):
        rows = [row('1', 'Крышка'), row('7', 'Ввод')]
        result = self.match(dict(name='СП.spw', rows=rows), [self.sheet(rows, [
            lead('Вид 1', linked('1'), keys=['b1']), lead('Вид 6', '7')])])
        self.assertIn(('lead_manual', 'warn', '7'), self.kinds(result))
        self.assertIn(('lead_none', 'error', '7'), self.kinds(result))

    def test_manual_line_on_a_linked_shelf(self):
        rows = [row('7', 'Контакт'), row('8', 'Розетка')]
        result = self.match(dict(name='СП.spw', rows=rows), [self.sheet(rows, [
            lead('Вид 6', linked('8'), '7', keys=['b8'])])])
        self.assertIn(('lead_manual', 'warn', '7'), self.kinds(result))
        self.assertNotIn(('lead_none', 'error', '8'), self.kinds(result))

    def test_unattached_drawing_is_one_root_problem(self):
        rows = [row('1', 'Крышка'), row('2', 'Рычаг'), row('3', 'Винт', 25)]
        result = self.match(dict(name='СП.spw', rows=rows), [self.sheet(rows, [], attached=False)])
        errors = [i for i in result['issues'] if i['level'] == 'error']
        self.assertEqual([i['kind'] for i in errors], ['nodraw'])
        self.assertEqual({i['level'] for i in result['issues'] if i['kind'] == 'lead_none'}, {'warn'})

    def test_repeat_on_two_views_is_information(self):
        rows = [row('5', 'Винт', 25)]
        result = self.match(dict(name='СП.spw', rows=rows), [self.sheet(rows, [
            lead('Вид 3', linked('5'), keys=['b5']), lead('Вид 4', linked('5'), keys=['b5'])])])
        self.assertEqual(self.kinds(result), [('lead_twice', 'info', '5')])

    def test_sheet_with_other_position_and_materials_without_leader(self):
        rows = [row('1', 'Крышка'), row('47', 'Провод', 35)]
        sheet = self.sheet(rows, [lead('Вид 1', linked('1'), keys=['b1'])])
        sheet['rows'][0]['pos'] = '2'
        result = self.match(dict(name='СП.spw', rows=rows), [sheet])
        self.assertIn(('sheet_pos', 'error', '1'), self.kinds(result))
        self.assertIn(('lead_none', 'info', '47'), self.kinds(result))

    def test_leader_of_a_row_from_another_specification(self):
        rows = [row('1', 'Крышка')]
        result = self.match(dict(name='СП.spw', rows=rows), [self.sheet(rows, [
            lead('Вид 1', linked('1'), keys=['b1']), lead('Вид 2', linked('9'), keys=['чужой'])])])
        self.assertEqual([i['kind'] for i in result['issues']], ['lead_orphan'])

    def test_unreadable_view_is_unchecked_not_clean(self):
        rows = [row('1', 'Крышка')]
        result = self.match(dict(name='СП.spw', rows=rows), [self.sheet(rows, [lead('Вид 1', linked('1'), keys=['b1'])], complete=False)])
        self.assertEqual(self.kinds(result), [('partial', 'unchecked', '')])

    def test_one_visible_row_gathers_several_base_objects(self):
        pairs = self.app['spw_pairs190']
        view = [dict(section=20, pos='1', name='Шильдик', vkey='v1'), dict(section=25, pos='5', name='Винт-барашек', vkey='v5')]
        base = [dict(section=20, pos='1', name='Шильдик', bkey='b1')] + [dict(section=25, pos='5', name='Винт-барашек', bkey='b5' + c) for c in 'abcd']
        self.assertEqual([p['bkeys'] for p in pairs(view, base)], [['b1'], ['b5a', 'b5b', 'b5c', 'b5d']])
        twins = view + [dict(view[1], vkey='v5bis')]
        self.assertEqual([p['bkeys'] for p in pairs(twins, base)], [['b1'], [], []])

    def test_names_broken_into_lines_differently_still_pair(self):
        pairs = self.app['spw_pairs190']
        view = [dict(section=25, pos='5', name='Винт ГОСТ ISO 14583 -М5 x 6 -A2-70', vkey='v5')]
        base = [dict(section=25, pos='5', name='Винт ГОСТ ISO 14583', full='Винт ГОСТ ISO 14583 -М5 x 6 -A2-70', bkey='b5')]
        self.assertEqual(pairs(view, base)[0]['bkeys'], ['b5'])
    def test_leader_of_any_source_of_a_row_counts(self):
        rows = [dict(row('5', 'Винт-барашек', 25), bkeys=['b5a', 'b5b'])]
        result = self.match(dict(name='СП.spw', rows=rows), [self.sheet(rows, [lead('Разрез А-А', linked('5'), keys=['b5b'])])])
        self.assertEqual(result['issues'], [])

    def test_click_follows_the_key_not_the_number(self):
        spw = [dict(row('7', 'Рычаг', n='1'), full='Рычаг'), dict(row('5', 'Крышка', n='2'), full='Крышка')]
        brow = lambda k, pos, name: dict(bkey=k, pos=pos, mark='', name=name, full=name)
        leads = [
            dict(lead('Вид 1', linked('5')), lead='1:0', brows=[brow('b1', '5', 'Рычаг')]),
            # Two lines of a shelf, the rows come in another order.
            dict(lead('Вид 1', linked('8'), linked('29')), lead='1:1', brows=[brow('x', '29', 'Винт'), brow('y', '8', 'Шайба')]),
            # The number is out of date, but it is the only one, as the row is.
            dict(lead('Вид 1', linked('3')), lead='1:2', brows=[brow('b2', '4', 'Крышка')]),
            # Typed by hand: no row.
            dict(lead('Вид 1', '10'), lead='1:3', brows=[]),
        ]
        got = self.app['lead_rows200'](leads, spw)
        self.assertEqual((got['1:0']['5']['pos'], got['1:0']['5']['full'], got['1:0']['5']['known']), ('7', 'Рычаг', True))
        self.assertEqual([got['1:1'][n]['full'] for n in ('8', '29')], ['Шайба', 'Винт'])
        self.assertFalse(got['1:1']['8']['known'])
        self.assertEqual(got['1:2']['3']['full'], 'Крышка')
        self.assertEqual(got['1:3'], {})

    def test_two_unmatched_numbers_are_not_guessed(self):
        brow = lambda k, pos: dict(bkey=k, pos=pos, mark='', name=k, full=k)
        got = self.app['lead_rows200']([dict(lead('В', linked('1'), linked('2')), lead='0:0', brows=[brow('a', '8'), brow('b', '9')])], [])
        self.assertEqual(got['0:0'], {})

    def test_leaders_go_to_their_sheets(self):
        k = 72 / 25.4
        class Page:
            def __init__(self, w, words):
                self.rect = type('R', (), dict(width=w * k, height=297 * k)); self.words = words
            def get_text(self, kind): return self.words
        class Doc(list):
            page_count = property(len)
        word = lambda n, x, y: (x * k, (297 - y) * k, (x + 5) * k, (297 - y + 5) * k, n)
        leads = [dict(pos='1', view='A', x=100, y=200), dict(pos='1', view='B', x=420 + 50, y=100)]
        self.app['sb_pages200'](leads, Doc([Page(420, [word('1', 100, 200)]), Page(210, [word('1', 50, 100)])]))
        self.assertEqual([(l['page'], l['x']) for l in leads], [(0, 100), (1, 50)])
        self.assertTrue(all('box' in l for l in leads))


    def test_notes200(self):
        line = lambda pos, mark, name, note: dict(pos=pos, mark=mark, name=name, note=note)
        lines = [line('1', 'АШСД.1', 'Корпус', '*) A3, A2'), line('3', '', 'Винт ГОСТ 1\n-М2 x 5', '*'),
                 line('4', '', 'Шайба', '*'), line('5', '', 'Шайба', '**'), line('6', 'АШСД.2', 'Крышка', '')]
        comp = lambda uid, mark, name, pos='': dict(uid=uid, mark=mark, name=name, pos130=pos)
        got = self.app['match_notes200']([
            comp('a', 'АШСД.1', 'Другое имя'), comp('b', '', 'Винт ГОСТ 1 -М2 x 5'), comp('c', '', 'Шайба', '5'),
            comp('d', '', 'Шайба'), comp('e', 'АШСД.9', 'Корпус'), comp('f', 'АШСД.2', 'Крышка')], lines)
        self.assertEqual(got, dict(a='*) A3, A2', b='*', c='**', d='', e='', f=''))
        self.assertEqual(self.app['note_text200']('@100~)A3,  A2'), '*)A3, A2')


if __name__ == '__main__':
    unittest.main()
