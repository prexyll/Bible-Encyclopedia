import json
from pathlib import Path
import sqlite3
import sys
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
import fot_master as master
import fot_db as audit


class MasterTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.executescript(master.SCHEMA.read_text(encoding="utf-8"))

    def tearDown(self):
        self.db.close()

    def test_no_raw_script_storage_and_record_edit_changes_generated_script(self):
        self.db.execute("INSERT INTO source_asset VALUES(1,?,?,?,?,?,?)",
                        ("data/lessons.js","browser","0"*64,100,"test","// Source credit"))
        audit.put_dataset(self.db,"data/lessons.js","LESSONS",[[1,"Original lesson","full content"]])
        first=master.render_asset(self.db,"data/lessons.js")
        self.db.execute("UPDATE dataset_record SET payload=? WHERE dataset_name='LESSONS'",
                        (json.dumps([1,"Edited lesson","full content"]),))
        second=master.render_asset(self.db,"data/lessons.js")
        self.assertIn(b"Original lesson",first)
        self.assertNotIn(b"Original lesson",second)
        self.assertIn(b"Edited lesson",second)
        self.assertIn(b"// Source credit",second)
        self.assertNotIn("content",[r[1] for r in self.db.execute("PRAGMA table_info(source_asset)")])

    def test_distinct_js_undefined_null_and_missing(self):
        self.assertEqual(master.js_value({"big":master.UNDEFINED,"other":None}),
                         '{"big":void 0,"other":null}')

    def test_reference_group_boundaries(self):
        self.assertEqual(list(master.group_numbers("tsk",{"1:1":[["same","1.1.2 1.1.3"],["same","1.1.4"]]})),
                         [0,0,1])
        self.assertEqual(list(master.group_numbers("mysword",{"Gen.1.1":["Gen.1.2"],"Gen.1.2":["Gen.1.3"]})),
                         [0,1])

    def test_strong_index_derived_from_entry(self):
        self.db.execute("INSERT INTO source_asset VALUES(1,?,?,?,?,?,?)",
                        ("data/strongs/G0.js","browser","0"*64,100,"test",""))
        entry=["λόγος","logos","log-os","noun","definition",[],[["word",2],["speech",1]],"1 2 3"]
        audit.put_dataset(self.db,"data/strongs/G0.js","strong:G0",{"1":entry})
        self.db.execute("INSERT INTO strong_find_order VALUES(0,'G1')")
        self.assertEqual(master.strong_find(self.db),[["G1","λόγος","logos","word, speech",3]])

    def test_scripture_generated_from_rows(self):
        self.db.execute("INSERT INTO source_asset VALUES(1,?,?,?,?,?,?)",
                        ("data/bible/KJV/1.js","browser","0"*64,100,"test",""))
        self.db.execute("INSERT INTO edition VALUES('KJV','en','KJV',0)")
        self.db.execute("INSERT INTO book VALUES(1,'Genesis','Genesis','Genesis')")
        self.db.execute("INSERT INTO chapter VALUES(1,1,2)")
        self.db.executemany("INSERT INTO canonical_verse VALUES(1,1,?)",[(1,),(2,)])
        self.db.executemany("INSERT INTO verse_text VALUES('KJV',1,1,?,?,?)",
                            [(1,"first","data/bible/KJV/1.js"),(2,"second","data/bible/KJV/1.js")])
        self.assertEqual(audit.parse_call(master.render_asset(self.db,"data/bible/KJV/1.js").decode(),"BE_BOOK"),
                         ["KJV",1,[["first","second"]]])


if __name__=="__main__":
    unittest.main()
