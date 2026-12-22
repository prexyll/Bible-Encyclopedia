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
from approved_labels import relabel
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

    def test_rejects_missing_provenance_references_and_rights(self):
        for statement in (
            "DELETE FROM church_event_source WHERE event_id=1",
            "DELETE FROM church_event_reference WHERE event_id=1",
            "UPDATE church_event_source SET rights_note='' WHERE event_id=1",
            "DELETE FROM canonical_verse WHERE book_id=40 AND chapter=28 AND verse=19",
        ):
            with self.subTest(statement=statement), tempfile.TemporaryDirectory() as folder:
                path = Path(folder) / "history.sqlite"
                self.fixture(path)
                with closing(sqlite3.connect(path)) as db:
                    db.execute(statement)
                    db.commit()
                    with self.assertRaises(ValueError):
                        phase11.render(db)

    def test_migration_preserves_earlier_phase_exports_and_closes_files(self):
        from test_fot_phase10_bible_history_sqlite import Phase10Tests
        import fot_phase8_calendar_sqlite as phase8
        import fot_phase9_bc_ad_sqlite as phase9
        import fot_phase10_bible_history_sqlite as phase10
        import hashlib
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            v4, v5, v6 = (root / name for name in ('v4.sqlite','v5.sqlite','v6.sqlite'))
            Phase10Tests().fixture(v4)
            phase10.migrate(v4,v5)
            digest = hashlib.sha256(v5.read_bytes()).digest()
            with closing(sqlite3.connect(v5)) as db:
                before = [engine.render(db) for engine in (phase8,phase9,phase10)]
            phase11.migrate(v5,v6)
            self.assertEqual(hashlib.sha256(v5.read_bytes()).digest(),digest)
            with closing(sqlite3.connect(v6)) as db:
                self.assertEqual([engine.render(db) for engine in (phase8,phase9,phase10)],before)
                self.assertEqual(relabel(phase11.render(db)),(ROOT/'data/church-history.js').read_bytes().replace(b'\r\n',b'\n'))
            with self.assertRaises(ValueError):
                phase11.migrate(v5,v6)
            moved = root/'renamed.sqlite'
            v6.rename(moved)
            moved.unlink()


if __name__ == "__main__":
    unittest.main()
