import sqlite3
from contextlib import closing
import tempfile
import unittest
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from fot_v3_candidate import migrate

class CandidateMigrationTests(unittest.TestCase):
    def test_preserves_v2_tables_and_rejects_overwrite(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            src, dst = root / "v2.sqlite", root / "v3.sqlite"
            with closing(sqlite3.connect(src)) as db, db:
                db.execute("PRAGMA user_version=2")
                for name in ("source_asset","verse_text","dataset_record","cross_reference","reading_assignment"):
                    db.execute(f"CREATE TABLE {name}(id INTEGER PRIMARY KEY, payload TEXT)")
                    db.execute(f"INSERT INTO {name} VALUES (1,?)", (name,))
                db.commit()
            migrate(src, dst)
            with closing(sqlite3.connect(dst)) as db, db:
                self.assertEqual(db.execute("PRAGMA user_version").fetchone()[0], 3)
                self.assertEqual(db.execute("SELECT count(*) FROM hymn").fetchone()[0], 0)
                self.assertEqual(db.execute("SELECT count(*) FROM media_asset").fetchone()[0], 0)
                self.assertEqual(db.execute("SELECT payload FROM verse_text").fetchone()[0], "verse_text")
            with closing(sqlite3.connect(src)) as db, db:
                self.assertEqual(db.execute("PRAGMA user_version").fetchone()[0], 2)
            with self.assertRaises(ValueError):
                migrate(src, dst)
if __name__ == "__main__":
    unittest.main()
