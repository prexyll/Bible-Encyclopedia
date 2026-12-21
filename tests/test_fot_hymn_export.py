import sqlite3
from contextlib import closing
import tempfile
import unittest
from pathlib import Path
import sys
import json
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from fot_export_hymns import export
class HymnExportTests(unittest.TestCase):
    def test_export_deterministic_and_unreviewed_lyrics_absent(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);dbfile=root/"v3.sqlite"
            with closing(sqlite3.connect(dbfile)) as db, db:
                db.executescript((ROOT/"tools/fot_schema_v3_extension.sql").read_text(encoding="utf-8"))
                db.execute("PRAGMA user_version=3")
                db.execute("INSERT INTO hymn(language,number,title) VALUES ('ceb','1','Unreviewed')")
                db.execute("INSERT INTO hymn(language,number,title,rights) VALUES ('en','E001','Approved','public-domain')")
                db.execute("INSERT INTO hymn_part VALUES ('en','E001',1,'verse','Approved stanza')")
            a,b=root/"one.js",root/"two.js"
            self.assertEqual(export(dbfile,a),2)
            self.assertEqual(export(dbfile,b),2)
            self.assertEqual(a.read_bytes(),b.read_bytes())
            data=json.loads(a.read_text(encoding="utf-8").split("=",1)[1].rstrip(";\n"))
            self.assertEqual(len(data),2)
            self.assertNotIn("verses",next(x for x in data if x["language"]=="ceb"))
            self.assertEqual(next(x for x in data if x["language"]=="en")["verses"],["Approved stanza"])
if __name__=="__main__":
    unittest.main()
