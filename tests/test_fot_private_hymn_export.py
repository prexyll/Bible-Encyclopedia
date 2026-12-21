import json
import sqlite3
from contextlib import closing
import tempfile
import unittest
from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from fot_import_private_cebuano import import_private
from fot_export_private_hymns import export_private

class PrivateExportTests(unittest.TestCase):
    def test_private_sqlite_roundtrip_all_254_original_texts(self):
        with tempfile.TemporaryDirectory() as tmp:
            base=Path(tmp); dbfile=base/"candidate.sqlite"; source=base/"source.json"; result=base/"export.json"
            with closing(sqlite3.connect(dbfile)) as db, db:
                db.executescript((ROOT/"tools/fot_schema_v3_extension.sql").read_text(encoding="utf-8"))
                db.execute("PRAGMA user_version=3")
            originals=[{"language":"ceb","number":str(i),"title":f"Title {i}",
                        "english_reference":f"English {i}","raw_body":f"Stanza {i}\nChorus {i}",
                        "source":"Owner source"} for i in range(1,255)]
            source.write_text(json.dumps(originals),encoding="utf-8")
            self.assertEqual(import_private(dbfile,source),254)
            self.assertEqual(export_private(dbfile,result),254)
            exported=json.loads(result.read_text(encoding="utf-8"))
            self.assertEqual([(x["number"],x["raw_body"]) for x in exported],
                             [(x["number"],x["raw_body"]) for x in originals])
            with self.assertRaises(ValueError):
                export_private(dbfile,result)

if __name__=="__main__":
    unittest.main()
