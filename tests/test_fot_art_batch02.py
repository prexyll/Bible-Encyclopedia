"""Batch 02 enriches the one SQLite registry without changing prior records or lessons."""
import json
from pathlib import Path
import sqlite3
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT/'tools'))
import fot_art
import fot_static_art

class ArtworkBatch02(unittest.TestCase):
    def test_existing_records_lessons_and_approved_output_are_preserved(self):
        with sqlite3.connect(':memory:') as db:
            db.executescript((ROOT/'tools/fot_children_v49.sql').read_text(encoding='utf-8'))
            db.executescript((ROOT/'tools/fot_static_art_v50.sql').read_text(encoding='utf-8'))
            before = fot_static_art.source_registry(db)
            lessons = db.execute('SELECT * FROM children_lesson ORDER BY lesson,age,lang').fetchall()
            tables = db.execute("SELECT name,sql FROM sqlite_master ORDER BY name").fetchall()
            shown = fot_art.pictures(before)
            script = (ROOT/'tools/fot_art_batch02.sql').read_text(encoding='utf-8')
            db.executescript(script)
            after = fot_static_art.source_registry(db)
            fot_art.check(after)
            self.assertEqual(shown, fot_art.pictures(after), 'Drafts cannot enter optional production downloads')
            for group, entries in before.items():
                for key, value in entries.items():
                    self.assertEqual(value, after[group][key], key)
            self.assertEqual(tables, db.execute("SELECT name,sql FROM sqlite_master ORDER BY name").fetchall())
            self.assertEqual(lessons, db.execute('SELECT * FROM children_lesson ORDER BY lesson,age,lang').fetchall())
            db.executescript(script)
            self.assertEqual(after, fot_static_art.source_registry(db), 'Migration must preserve existing IDs on repeat')
            fot_static_art.validate(db)
