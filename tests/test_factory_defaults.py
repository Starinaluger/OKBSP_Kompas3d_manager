import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


ROOT=Path(__file__).resolve().parents[1]


class FactoryDefaults(unittest.TestCase):
    def test_snapshot_excludes_brightness_and_personal_fields(self):
        defaults=runpy.run_path(str(ROOT/'defaults.py'))
        prefs=defaults['profile_defaults']({
            'okbsp3':{'order':['idx'],'dark':False},
            'okbspThemes':{'dark':'excelDark'},
            'okbspLook':{'colors':{},'bars72':{'rows':[]},'folder111':{'view':'details','skip111':['private']},
                         'matLibs78':['private'],'stamps130':[{'name':'private'}],'drawingChecksOff133':{'drawing':['ra']},
                         'viewerNav':{'rows':{'flat':True,'branch':'0123456789abcdef01234567'}},'templates200':{'spec':'private'}}
        })
        self.assertEqual(prefs['okbsp3'],{'order':['idx']})
        self.assertEqual(prefs['okbspThemes'],{'dark':'excelDark'})
        self.assertEqual(prefs['okbspLook'],{'bars72':{'rows':[]},'folder111':{'view':'details'},'viewerNav':{'rows':{'flat':True}}})

    def test_new_and_existing_profile(self):
        with tempfile.TemporaryDirectory() as profile, patch.dict(os.environ,LOCALAPPDATA=profile):
            app=runpy.run_path(str(ROOT/'src'/'Менеджер проекта.pyw'))
            factory=app['factory_prefs132']()
            self.assertTrue(factory['okbspLook']['bars72']['rows'])
            self.assertNotIn('colors',factory['okbspLook'])
            self.assertNotIn('dark',factory['okbsp3'])
            self.assertEqual(app['prefs_load'](),factory)
            app['prefs_save']({'okbsp3':{'dark':False,'width':{'idx':130}},'okbspLook':{'dock36':False}})
            loaded=app['prefs_load']()
            self.assertFalse(loaded['okbspLook']['dock36'])
            self.assertFalse(loaded['okbsp3']['dark'])
            self.assertEqual(loaded['okbsp3']['width'],{'idx':130})
            self.assertEqual(loaded['okbspLook']['bars72'],factory['okbspLook']['bars72'])
            # A switch turned off by the user does not come back from the factory settings.
            self.assertTrue(factory['okbspLook']['stripCdw200'])
            self.assertNotIn('stripCdw200',loaded['okbspLook'])
