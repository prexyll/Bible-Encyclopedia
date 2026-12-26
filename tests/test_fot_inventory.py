"""Both supported inventories must reject omissions, substitutions and damaged metadata."""
import copy
import json
from pathlib import Path
import sqlite3
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import fot_db as audit
import fot_master as master


class InventoryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.complete = audit.extract_roots(ROOT, [audit.HYMN_ASSET])["datasets"][audit.HYMN_ASSET][audit.HYMN_DATASET]
        # The historical title-only inventory (schemas before v23): the twelve starter titles, without lyrics.
        cls.hymns = [{"language": "en", "number": r["number"], "title": r["title"], "rights": "unreviewed",
                      "source": "FOT starter title list"} for r in cls.complete[:12]]

    def database(self, version, hymns=True):
        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        db.executescript((audit.SCHEMA if version == 1 else master.SCHEMA).read_text(encoding="utf-8"))
        paths = sorted(audit.BASELINE_ASSETS | ({audit.HYMN_ASSET} if hymns else set()))
        for i, path in enumerate(paths, 1):
            if version == 1:
                db.execute("INSERT INTO source_asset(path,scope,sha256,byte_count,content) VALUES(?,?,?,?,?)",
                           (path, "browser", "0"*64, 0, b""))
            else:
                db.execute("INSERT INTO source_asset VALUES(?,?,?,?,?,?,?)", (i,path,"browser","0"*64,0,"test",""))
        if hymns:
            audit.put_dataset(db, audit.HYMN_ASSET, audit.HYMN_DATASET, self.hymns)
        return db

    def test_both_inventories_in_both_schemas(self):
        for version in (1, 2):
            for hymns in (False, True):
                with self.subTest(version=version, hymns=hymns):
                    self.assertEqual(audit.validate_inventory(self.database(version, hymns)), 442 if hymns else 441)

    def test_every_published_data_file_is_classified(self):
        """A new data file must be named as legacy input or master output before the build accepts it."""
        published = {p.relative_to(ROOT).as_posix() for p in (ROOT / "data").rglob("*") if p.is_file()}
        known = audit.BASELINE_ASSETS | {audit.HYMN_ASSET} | audit.LEGACY_ADDITIONS | audit.MASTER_GENERATED | audit.DERIVED_ASSETS
        self.assertEqual(sorted(published - known), [])
        self.assertEqual(sorted(audit.MASTER_GENERATED & (audit.BASELINE_ASSETS | audit.LEGACY_ADDITIONS)), [])
        self.assertEqual(sorted(set(audit.tracked(ROOT)) & (audit.MASTER_GENERATED | audit.DERIVED_ASSETS)), [])

    def test_missing_substituted_and_extra_assets_are_rejected(self):
        for version in (1, 2):
            for replacement in (None, "data/unverified.js"):
                with self.subTest(version=version, replacement=replacement):
                    db = self.database(version)
                    db.execute("DELETE FROM source_asset WHERE path='data/strongs/G0.js'")
                    if replacement:
                        if version == 1:
                            db.execute("INSERT INTO source_asset(path,scope,sha256,byte_count,content) VALUES(?,?,?,?,?)",
                                       (replacement,"browser","0"*64,0,b""))
                        else:
                            db.execute("INSERT INTO source_asset VALUES(999,?,?,?,?,?,?)", (replacement,"browser","0"*64,0,"test",""))
                    with self.assertRaisesRegex(ValueError, "inventory mismatch"):
                        audit.validate_inventory(db)
            db = self.database(version)
            if version == 1:
                db.execute("INSERT INTO source_asset(path,scope,sha256,byte_count,content) VALUES(?,?,?,?,?)",
                           ("data/unverified.js","browser","0"*64,0,b""))
            else:
                db.execute("INSERT INTO source_asset VALUES(999,?,?,?,?,?,?)", ("data/unverified.js","browser","0"*64,0,"test",""))
            with self.assertRaisesRegex(ValueError, "inventory mismatch"):
                audit.validate_inventory(db)
            db = self.database(version)
            db.execute("UPDATE source_asset SET scope='authoring' WHERE path=?", (audit.HYMN_ASSET,))
            with self.assertRaisesRegex(ValueError, "without its published asset"):
                audit.validate_inventory(db)

    def test_hymnal_header_and_record_loss_are_rejected(self):
        for version in (1, 2):
            for sql in (
                "DELETE FROM dataset_record WHERE dataset_name='FOT_ENGLISH_HYMNS' AND ordinal=11",
                "UPDATE dataset SET record_count=11 WHERE name='FOT_ENGLISH_HYMNS'",
                "UPDATE dataset SET shape='object' WHERE name='FOT_ENGLISH_HYMNS'",
            ):
                db = self.database(version)
                db.execute(sql)
                with self.assertRaises(ValueError):
                    audit.validate_inventory(db)

    def test_hymnal_language_numbers_rights_and_title_metadata(self):
        for version in (1, 2):
            for field, value in (("language", "ceb"), ("number", "E002"), ("rights", "public-domain"),
                                 ("source", ""), ("title", ""), ("lyrics", "unapproved text"),
                                 ("title", self.hymns[1]["title"])):
                with self.subTest(version=version, field=field, value=value):
                    db = self.database(version)
                    record = copy.deepcopy(self.hymns[0])
                    record[field] = value
                    db.execute("UPDATE dataset_record SET payload=? WHERE dataset_name=? AND ordinal=0",
                               (json.dumps(record), audit.HYMN_DATASET))
                    with self.assertRaises(ValueError):
                        audit.validate_inventory(db)

    def test_export_writes_the_hymns_from_v23_even_when_the_master_predates_the_file(self):
        db = sqlite3.connect(":memory:")
        db.execute("CREATE TABLE source_asset(path TEXT, scope TEXT)")
        db.execute("INSERT INTO source_asset VALUES('data/meta.js','browser')")
        self.assertEqual(master.export_paths(db, 22), ["data/meta.js"])
        self.assertEqual(master.export_paths(db, 23), [audit.HYMN_ASSET, "data/meta.js"])
        db.execute("INSERT INTO source_asset VALUES(?,'browser')", (audit.HYMN_ASSET,))
        self.assertEqual(master.export_paths(db, 47), [audit.HYMN_ASSET, "data/meta.js"])

    def test_structured_hymnal_export_and_parity(self):
        db = self.database(2)
        raw = master.render_asset(db, audit.HYMN_ASSET).decode()
        # Decode the generated classic script using the same isolated extractor.
        import subprocess
        proc = subprocess.run(["node", "-e", "const vm=require('node:vm');let s='';process.stdin.on('data',d=>s+=d);process.stdin.on('end',()=>process.stdout.write(JSON.stringify(vm.runInNewContext(s+';FOT_ENGLISH_HYMNS'))));"],
                              input=raw, capture_output=True, encoding="utf-8", check=True)
        decoded = json.loads(proc.stdout)
        self.assertEqual(decoded, self.hymns)
        roots = {audit.HYMN_ASSET: {audit.HYMN_DATASET: decoded}}
        audit.project(db, audit.HYMN_ASSET, raw, roots, [], verify=True)
        decoded[0]["title"] = "Changed title"
        with self.assertRaisesRegex(ValueError, "parity failure"):
            audit.project(db, audit.HYMN_ASSET, raw, roots, [], verify=True)

    def test_complete_public_domain_hymnal_is_validated(self):
        """Schema v23 exports whole hymns; damaged or unpublishable records must be rejected."""
        for version in (1, 2):
            def database():
                db = self.database(version, hymns=False)
                if version == 1:
                    db.execute("INSERT INTO source_asset(path,scope,sha256,byte_count,content) VALUES(?,?,?,?,?)",
                               (audit.HYMN_ASSET, "browser", "0"*64, 0, b""))
                else:
                    db.execute("INSERT INTO source_asset VALUES(999,?,?,?,?,?,?)",
                               (audit.HYMN_ASSET, "browser", "0"*64, 0, "test", ""))
                audit.put_dataset(db, audit.HYMN_ASSET, audit.HYMN_DATASET, self.complete)
                return db
            self.assertEqual(audit.validate_inventory(database()), 442)
            for field, value in (("language", "ceb"), ("number", "E002"), ("rights", "unreviewed"), ("source", ""),
                                 ("author", ""), ("title", ""), ("parts", []), ("order", [99]),
                                 ("lyrics", "unapproved text"), ("title", self.complete[1]["title"])):
                with self.subTest(version=version, field=field, value=value):
                    db = database()
                    record = copy.deepcopy(self.complete[0])
                    record[field] = value
                    db.execute("UPDATE dataset_record SET payload=? WHERE dataset_name=? AND ordinal=0",
                               (json.dumps(record), audit.HYMN_DATASET))
                    with self.assertRaises(ValueError):
                        audit.validate_inventory(db)
            db = database()
            db.execute("DELETE FROM dataset_record WHERE dataset_name=? AND ordinal=100", (audit.HYMN_DATASET,))
            with self.assertRaises(ValueError):
                audit.validate_inventory(db)


if __name__ == "__main__":
    unittest.main()
