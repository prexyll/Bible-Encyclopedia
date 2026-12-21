import sqlite3
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SQL = (ROOT / "tools" / "fot_schema_v3_extension.sql").read_text(encoding="utf-8")

class V3CandidateTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.executescript(SQL)
        self.db.execute("PRAGMA foreign_keys=ON")

    def tearDown(self):
        self.db.close()

    def test_media_catalog_round_trip(self):
        row = ("m1", "Lesson", "video", "media/lesson.mp4", "", "permission", "Owner")
        self.db.execute("INSERT INTO media_asset VALUES (?,?,?,?,?,?,?)", row)
        self.assertEqual(self.db.execute("SELECT * FROM media_asset WHERE id='m1'").fetchone(), row)

    def test_unreviewed_hymn_blocks_lyrics(self):
        self.db.execute("INSERT INTO hymn(language,number,title) VALUES ('ceb','1','Sample')")
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO hymn_part VALUES ('ceb','1',1,'verse','Sample text')")

    def test_reviewed_hymn_order_and_rights_downgrade(self):
        self.db.execute("INSERT INTO hymn(language,number,title,rights) VALUES ('en','1','Sample','public-domain')")
        self.db.execute("INSERT INTO hymn_part VALUES ('en','1',2,'chorus','Chorus')")
        self.db.execute("INSERT INTO hymn_part VALUES ('en','1',1,'verse','Verse')")
        self.assertEqual(self.db.execute("SELECT lyric FROM hymn_part ORDER BY ordinal").fetchall(), [('Verse',),('Chorus',)])
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("UPDATE hymn SET rights='unreviewed' WHERE language='en' AND number='1'")

    def test_foreign_keys(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO hymn_part VALUES ('ceb','999',1,'verse','Missing hymn')")

if __name__ == "__main__":
    unittest.main()
