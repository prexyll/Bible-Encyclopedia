"""Regression: parity must cover later curriculum/map/visual exports and reject tampering.

Unrelated content generators are tiny fixture producers here; the full database
integrity/content validators are exercised separately, including the real replay.
"""
from contextlib import ExitStack,closing
import importlib
import json
from pathlib import Path
import sqlite3
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'tools'))
import fot_master as master

class ExportInventory(unittest.TestCase):
    def test_ministry_outputs_have_narrow_path_guards(self):
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder)
            self.assertEqual(master.safe_generated_asset(root,'ministry/art/data/SCN-F10-RT-01.js'),root/'ministry/art/data/SCN-F10-RT-01.js')
            for path in ['ministry/../../outside.js','ministry/data/../outside.js','ministry/other/private.js','ministry/data/a.json']:
                with self.assertRaises(ValueError):master.safe_generated_asset(root,path)

    def test_later_generated_assets_are_verified_not_ignored(self):
        with tempfile.TemporaryDirectory() as folder,ExitStack() as stack:
            root=Path(folder);database=root/'fixture.sqlite';out=root/'app';out.mkdir()
            with closing(sqlite3.connect(database)) as db,db:  # closed too: Windows removes no folder with an open file in it
                db.execute('PRAGMA user_version=27')
                db.execute('CREATE TABLE content_release(baseline_commit TEXT)');db.execute("INSERT INTO content_release VALUES('fixture')")
                db.execute('CREATE TABLE map_geometry(path TEXT,content TEXT)');db.execute("INSERT INTO map_geometry VALUES('data/atlas.js','map fixture')")
            for function,value in [('validate',None),('treasury',{}),('source_paths',[]),('export_paths',[])]:
                stack.enter_context(patch.object(master,function,return_value=value))
            expected={}
            for module,path in [
                ('fot_phase8_calendar_sqlite','data/calendar-lessons.js'),('fot_phase9_bc_ad_sqlite','data/bc-ad-lessons.js'),
                ('fot_phase10_bible_history_sqlite','data/bible-history-lessons.js'),('fot_phase11_church_history','data/church-history.js'),
                ('fot_historical_studies','data/historical-studies.js'),('fot_comparative_studies','data/comparative-studies.js')]:
                raw=(module+' fixture').encode();expected[path]=raw
                stack.enter_context(patch.object(importlib.import_module(module),'render',return_value=raw))
            expected['data/base-fixture.js']=b'base fixture'
            stack.enter_context(patch('fot_lessons_v14.render',return_value={'data/base-fixture.js':b'base fixture'}))
            for module in ['fot_curriculum','fot_visuals']:
                engine=importlib.import_module(module);raw=(module+' fixture').encode();expected[engine.ASSET]=raw
                stack.enter_context(patch.object(engine,'render',return_value=raw))
            expected['data/atlas.js']=b'map fixture'
            stack.enter_context(patch.object(master.dictionary,'render',return_value=b'index'))
            index=out/master.dictionary.INDEX_PATH;index.parent.mkdir(parents=True,exist_ok=True);index.write_bytes(b'index')
            for path,raw in expected.items():
                f=out/path;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(raw)
            manifest={'baseline_commit':'fixture','schema_version':27,'mode':'structured SQL export','assets':[{'path':p,'sha256':master.audit.digest(raw),'bytes':len(raw)} for p,raw in expected.items()]}
            (out/'fot-content-manifest.json').write_text(json.dumps(manifest),encoding='utf-8')
            master.verify_master_generated(database,out)
            (out/'data/atlas.js').write_bytes(b'tampered')
            with self.assertRaisesRegex(ValueError,'Generated content differs'):master.verify_master_generated(database,out)
            (out/'data/atlas.js').write_bytes(expected['data/atlas.js']);(out/'data/unregistered.js').write_bytes(b'extra')
            with self.assertRaisesRegex(ValueError,'inventory mismatch'):master.verify_master_generated(database,out)
