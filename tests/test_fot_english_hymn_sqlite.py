import sqlite3
from contextlib import closing
import tempfile
import unittest
from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from fot_seed_english_hymns import seed,TITLES
class EnglishHymnSQLiteTests(unittest.TestCase):
    def test_starter_records_round_trip_and_idempotence(self):
        with tempfile.TemporaryDirectory() as folder:
            dbfile=Path(folder)/"candidate.sqlite"
            with closing(sqlite3.connect(dbfile)) as db, db:
                db.execute("PRAGMA user_version=3")
                db.executescript((ROOT/"tools/fot_schema_v3_extension.sql").read_text(encoding="utf-8"))
                db.execute("PRAGMA user_version=3")
            self.assertEqual(seed(dbfile),12)
            self.assertEqual(seed(dbfile),12)
            with closing(sqlite3.connect(dbfile)) as db, db:
                rows=db.execute("SELECT number,title,rights FROM hymn WHERE language='en' ORDER BY number").fetchall()
                self.assertEqual(rows,[(f"E{i:03d}",title,"unreviewed") for i,title in enumerate(TITLES,1)])
                self.assertEqual(db.execute("SELECT count(*) FROM hymn_part").fetchone()[0],0)
if __name__=="__main__":
    unittest.main()
