"""Phase 8 SQLite lesson round-trip and non-destructive migration tests."""
import json
from contextlib import closing
from pathlib import Path
import sqlite3
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import fot_phase8_calendar_sqlite as phase8

class CalendarSQLiteTests(unittest.TestCase):
    def test_round_trip_and_original_preservation(self):
        source_rows = phase8.load_source(ROOT / "data/calendar-lessons.js")
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            master = folder / "master-v2.sqlite"
            candidate = folder / "phase8-v3.sqlite"
            output = folder / "calendar-lessons.js"
            with closing(sqlite3.connect(master)) as db, db:
                db.execute("PRAGMA user_version=2")
                db.execute("CREATE TABLE sentinel (value TEXT NOT NULL)")
                db.execute("INSERT INTO sentinel VALUES ('unchanged')")
            before = master.read_bytes()
            phase8.migrate(master, candidate, ROOT / "data/calendar-lessons.js")
            self.assertEqual(master.read_bytes(), before)
            with closing(sqlite3.connect(candidate)) as db:
                self.assertEqual(db.execute("PRAGMA user_version").fetchone()[0], 3)
                self.assertEqual(db.execute("SELECT value FROM sentinel").fetchone()[0], "unchanged")
                self.assertEqual(db.execute("SELECT count(*) FROM calendar_lesson").fetchone()[0], 19)
                self.assertEqual(db.execute("PRAGMA foreign_key_check").fetchall(), [])
                generated = phase8.render(db)
                self.assertEqual(generated, phase8.render(db))
            phase8.export(candidate, output)
            self.assertEqual(output.read_bytes(), generated)
            exported = phase8.load_source(output)
            self.assertEqual(exported, source_rows)
            with self.assertRaises(ValueError):
                phase8.migrate(master, candidate, ROOT / "data/calendar-lessons.js")

    def test_invalid_source_version_is_rejected(self):
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            master = folder / "bad.sqlite"
            candidate = folder / "candidate.sqlite"
            with closing(sqlite3.connect(master)) as db, db:
                db.execute("PRAGMA user_version=1")
            with self.assertRaises(ValueError):
                phase8.migrate(master, candidate, ROOT / "data/calendar-lessons.js")
            self.assertFalse(candidate.exists(), "A failed migration must not leave a candidate")

if __name__ == "__main__":
    unittest.main()
