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

class PrivateCebuanoImportTests(unittest.TestCase):
    def test_254_records_preserved_and_public_export_excludes_private_lyrics(self):
        with tempfile.TemporaryDirectory() as tmp:
            base=Path(tmp); dbfile=base/"candidate.sqlite"; source=base/"private.json"
            with closing(sqlite3.connect(dbfile)) as db, db:
                db.executescript((ROOT/"tools/fot_schema_v3_extension.sql").read_text(encoding='utf-8'))
                db.execute("PRAGMA user_version=3")
            records=[{"language":"ceb","number":str(i),"title":f"Hymn {i}",
                      "english_reference":f"English {i}","raw_body":f"Verse {i}\nChorus {i}",
                      "source":"Owner encoded"} for i in range(1,255)]
            source.write_text(json.dumps(records),encoding="utf-8")
            self.assertEqual(import_private(dbfile,source),254)
            self.assertEqual(import_private(dbfile,source),254)
            with closing(sqlite3.connect(dbfile)) as db, db:
                self.assertEqual(db.execute("SELECT count(*) FROM hymn WHERE language='ceb'").fetchone()[0],254)
                self.assertEqual(db.execute("SELECT count(*) FROM hymn_part").fetchone()[0],0)
                self.assertEqual(db.execute("SELECT raw_body FROM hymn_private_source WHERE number='254'").fetchone()[0],"Verse 254\nChorus 254")
            from fot_export_hymns import export
            output=base/"public.js"
            export(dbfile,output)
            self.assertNotIn("Verse 254",output.read_text(encoding='utf-8'))
            self.assertIn("Hymn 254",output.read_text(encoding='utf-8'))

    def test_rejects_missing_number(self):
        with tempfile.TemporaryDirectory() as tmp:
            base=Path(tmp);dbfile=base/"candidate.sqlite";source=base/"bad.json"
            with closing(sqlite3.connect(dbfile)) as db, db:
                db.executescript((ROOT/"tools/fot_schema_v3_extension.sql").read_text(encoding='utf-8'))
                db.execute("PRAGMA user_version=3")
            source.write_text(json.dumps([{"language":"ceb","number":"1","title":"A","raw_body":"Text"}]*254),encoding='utf-8')
            with self.assertRaises(ValueError):
                import_private(dbfile,source)
if __name__=="__main__":
    unittest.main()
