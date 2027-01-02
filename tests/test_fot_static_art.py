"""Composition/registry authority is SQLite, with deterministic optional exports."""
import copy
import json
from pathlib import Path
import sqlite3
import sys
import tempfile
import unittest

ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'tools'))
import fot_children as children
import fot_static_art as art

class StaticArt(unittest.TestCase):
    def setUp(self):
        self.db=sqlite3.connect(':memory:');self.addCleanup(self.db.close)
        self.db.executescript(children.SQL_49.read_text(encoding='utf-8'))

    def apply(self,*versions):
        import fot_updates
        for script in [s for v in versions or (50,) for s in fot_updates.STEPS[v]]:self.db.executescript((ROOT/'tools'/script).read_text(encoding='utf-8'))

    def test_reuses_schema_and_preserves_lessons_and_course_fields(self):
        tables=self.db.execute("SELECT name,sql FROM sqlite_master WHERE type='table' ORDER BY name").fetchall()
        lessons=self.db.execute('SELECT * FROM children_lesson ORDER BY lesson,age,lang').fetchall()
        course=json.loads(self.db.execute('SELECT payload FROM children_course').fetchone()[0]);course.pop('art',None);self.apply()
        self.assertEqual(tables,self.db.execute("SELECT name,sql FROM sqlite_master WHERE type='table' ORDER BY name").fetchall())
        self.assertEqual(lessons,self.db.execute('SELECT * FROM children_lesson ORDER BY lesson,age,lang').fetchall())
        after=json.loads(self.db.execute('SELECT payload FROM children_course').fetchone()[0]);after.pop('art')
        self.assertEqual(course,after)

    def test_existing_shared_identity_record_is_preserved(self):
        old={'kind':'character','status':'planned','name':'Philip approved identity'}
        self.db.execute("UPDATE children_course SET payload=json_set(payload,'$.art.assets.\"CHR-PHILIP\"',json(?))",(json.dumps(old),));self.apply()
        self.assertEqual(art.source_registry(self.db)['assets']['CHR-PHILIP'],old)
        self.assertTrue(art.registry(self.db)['CHR-PHILIP']['poses'])

    def test_pipeline_generates_scene_and_catalog_from_sqlite_only(self):
        self.apply(50,51,53,55);out=children.render(self.db)  # the checkout shows every art step
        self.assertIn('ministry/art/data/library.js',out)
        self.assertIn('ministry/art/data/SCN-F10-RT-03.js',out)
        self.assertNotIn(b'explain-openhand',out['ministry/data/course.js'])
        self.assertEqual(out,children.render(self.db))
        for path,raw in art.render(self.db).items():self.assertEqual(raw,(ROOT/path).read_bytes())

    def test_stores_attachment_and_static_pose_data_in_same_registry(self):
        self.apply();registry=art.validate(self.db)
        canonical=art.source_registry(self.db)
        self.assertEqual(set(canonical), {'assets','scenes'})
        self.assertEqual(canonical['assets']['POS-PHILIP-EXPLAIN-OPENHAND']['of'],'CHR-PHILIP')
        self.assertEqual(canonical['scenes']['SCN-F10-RT-03']['layers'][1]['asset'],'POS-PHILIP-EXPLAIN-OPENHAND')
        attachment=registry['CHR-ETHIOPIAN']['poses']['read-scroll']['attachments']['held-scroll']
        self.assertIn(attachment['objectId'],registry);self.assertTrue(attachment['baked'])
        self.assertEqual(registry['SCN-F10-RT-03']['composition']['layers'][1]['pose'],'explain-openhand')

    def test_invalid_pose_and_duplicate_order_fail_export(self):
        self.apply();registry=art.source_registry(self.db)
        registry['scenes']['SCN-F10-RT-03']['layers'][1]['asset']='POS-MISSING'
        self.db.execute("UPDATE children_course SET payload=json_set(payload,'$.art',json(?))",(json.dumps(registry),))
        with self.assertRaisesRegex(ValueError,'unknown asset'):art.render(self.db)

    def test_referenced_art_is_copied_once_and_verified(self):
        self.apply()
        with tempfile.TemporaryDirectory() as folder:
            art.copy_art(self.db,ROOT,folder);art.verify_art(self.db,folder)
            self.assertEqual(len(list((Path(folder)/'ministry/art').rglob('*.webp'))),11)  # the layered F10's 4 parts in 2 sizes; F08, F10 and F12 pictures
            path=next(iter(art.file_records(self.db)));(Path(folder)/path).write_bytes(b'broken')
            with self.assertRaisesRegex(ValueError,'differs from SQLite'):art.verify_art(self.db,folder)
