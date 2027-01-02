import json
import sqlite3
import sys
import tempfile
import unittest
from contextlib import closing
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
sys.path.insert(1, str(ROOT / 'tests'))
from admin_edits import published  # noqa: E402
from approved_labels import relabel
import fot_phase8_calendar_sqlite as phase8
import fot_phase9_bc_ad_sqlite as phase9
import fot_phase10_bible_history_sqlite as phase10

class Phase10Tests(unittest.TestCase):
    def fixture(self,path):
        books=json.loads((ROOT/"data/books.js").read_text(encoding="utf-8-sig").split("=",1)[1].strip().removesuffix(";"))
        with closing(sqlite3.connect(path)) as db, db:
            db.executescript("PRAGMA user_version=3; CREATE TABLE schema_migration(version INTEGER PRIMARY KEY,checksum TEXT,applied_at TEXT); CREATE TABLE book(id INTEGER PRIMARY KEY,name_kjv TEXT); CREATE TABLE canonical_verse(book_id INTEGER,chapter INTEGER,verse INTEGER,PRIMARY KEY(book_id,chapter,verse));")
            db.executemany("INSERT INTO book VALUES(?,?)",[(b["id"],b["KJV"]) for b in books])
            db.executemany("INSERT INTO canonical_verse VALUES(?,?,?)",[(b["id"],c,v) for b in books for c,n in enumerate(b["counts"],1) for v in range(1,n+1)])
            db.executescript(phase8.SCHEMA)
            for lesson in phase8.load_source(ROOT/"data/calendar-lessons.js"):
                db.execute("INSERT INTO calendar_lesson VALUES(?,?,?,?)",(lesson["id"],lesson["title"],lesson["history"],lesson["bible"]))
                db.executemany("INSERT INTO calendar_lesson_reference VALUES(?,?,?)",[(lesson["id"],n,r.strip()) for n,r in enumerate(lesson["refs"].split(";"))])
        prior=path.with_name("phase9-source.sqlite")
        path.rename(prior)
        phase9.migrate(prior,path)

    def test_migration_and_deterministic_export(self):
        with tempfile.TemporaryDirectory() as folder:
            src=Path(folder)/"v4.sqlite"; dest=Path(folder)/"v5.sqlite"
            self.fixture(src)
            original=src.read_bytes()
            phase10.migrate(src,dest)
            self.assertEqual(src.read_bytes(),original)
            with closing(sqlite3.connect(dest)) as db:
                self.assertEqual(db.execute("PRAGMA user_version").fetchone(),(5,))
                self.assertEqual(db.execute("SELECT count(*) FROM calendar_lesson").fetchone(),(19,))
                self.assertEqual(db.execute("SELECT count(*) FROM calendar_lesson_reference").fetchone(),(43,))
                with closing(sqlite3.connect(src)) as prior:
                    self.assertEqual(phase8.render(db),phase8.render(prior))
                self.assertEqual(db.execute("PRAGMA integrity_check").fetchall(),[("ok",)])
                self.assertEqual(db.execute("PRAGMA foreign_key_check").fetchall(),[])
                self.assertEqual(db.execute("SELECT count(*) FROM bible_history_lesson").fetchone(),(14,))
                self.assertEqual(relabel(phase10.render(db)),published("data/bible-history-lessons.js"))
                self.assertEqual(relabel(phase9.render(db)),published("data/bc-ad-lessons.js"))
            with self.assertRaises(ValueError): phase10.migrate(src,dest)

    def test_wrong_version_leaves_no_output(self):
        with tempfile.TemporaryDirectory() as folder:
            src=Path(folder)/"bad.sqlite"; dest=Path(folder)/"out.sqlite"
            with closing(sqlite3.connect(src)) as db:
                db.execute("PRAGMA user_version=2")
            with self.assertRaises(ValueError): phase10.migrate(src,dest)
            self.assertFalse(dest.exists())

    def test_invalid_reference_leaves_no_output(self):
        with tempfile.TemporaryDirectory() as folder:
            src=Path(folder)/"bad.sqlite"; dest=Path(folder)/"out.sqlite"
            self.fixture(src)
            with closing(sqlite3.connect(src)) as db, db:
                db.execute("DELETE FROM canonical_verse WHERE book_id=2 AND chapter=24 AND verse=4")
            with self.assertRaises(sqlite3.IntegrityError): phase10.migrate(src,dest)
            self.assertFalse(dest.exists())

if __name__=="__main__": unittest.main()
