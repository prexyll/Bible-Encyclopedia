"""Regression checks for Phase 11's additive SQLite schema and public export."""
import json
import sqlite3
import sys
import tempfile
import unittest
from contextlib import closing
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import fot_phase11_church_history as phase11


class ChurchHistoryTests(unittest.TestCase):
    def fixture(self, path):
        books = json.loads((ROOT / "data/books.js").read_text(encoding="utf-8-sig").split("=", 1)[1].strip().removesuffix(";"))
        with closing(sqlite3.connect(path)) as db:
            db.execute("PRAGMA foreign_keys=ON")
            db.executescript("""CREATE TABLE book(id INTEGER PRIMARY KEY,name_kjv TEXT);
                CREATE TABLE canonical_verse(book_id INTEGER,chapter INTEGER,verse INTEGER,
                PRIMARY KEY(book_id,chapter,verse));""")
            db.executemany("INSERT INTO book VALUES(?,?)", ((b["id"], b["KJV"]) for b in books))
            db.executemany("INSERT INTO canonical_verse VALUES(?,?,?)",
                ((b["id"], chapter, verse) for b in books
                 for chapter, count in enumerate(b["counts"], 1) for verse in range(1, count+1)))
            db.executescript(phase11.SCHEMA.read_text(encoding="utf-8"))
            db.executescript(phase11.SEED.read_text(encoding="utf-8"))
            db.execute("PRAGMA user_version=6")
            db.commit()

    def test_seed_integrity_and_coverage(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "history.sqlite"
            self.fixture(path)
            with closing(sqlite3.connect(path)) as db:
                self.assertEqual(db.execute("PRAGMA integrity_check").fetchall(), [("ok",)])
                self.assertEqual(db.execute("PRAGMA foreign_key_check").fetchall(), [])
                self.assertEqual(db.execute("SELECT count(*) FROM church_era").fetchone(), (5,))
                self.assertEqual(db.execute("SELECT count(*) FROM church_event").fetchone(), (12,))
                self.assertEqual(db.execute("SELECT count(DISTINCT era_id) FROM church_event").fetchone(), (5,))
                self.assertEqual(db.execute("""SELECT count(*) FROM church_event e
                    WHERE NOT EXISTS (SELECT 1 FROM church_event_source s WHERE s.event_id=e.id)""").fetchone(), (0,))
                self.assertEqual(db.execute("SELECT count(*) FROM church_event WHERE start_year=0").fetchone(), (0,))

    def test_deterministic_export_and_no_overwrite(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            path = root / "history.sqlite"
            self.fixture(path)
            first, second = root / "first.js", root / "second.js"
            self.assertEqual(phase11.export_browser(path, first), 12)
            self.assertEqual(phase11.export_browser(path, second), 12)
            self.assertEqual(first.read_bytes(), second.read_bytes())
            text = first.read_text(encoding="utf-8")
            self.assertTrue(text.startswith("/* Generated from Phase 11 SQLite v6."))
            self.assertIn("const FOT_CHURCH_HISTORY = ", text)
            self.assertIn("Thomas Helwys", text)
            with self.assertRaises(ValueError):
                phase11.export_browser(path, first)


if __name__ == "__main__":
    unittest.main()
