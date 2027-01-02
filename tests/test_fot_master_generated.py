"""Strict current-master verification rejects missing, extra and edited release assets."""
from contextlib import closing
import json
from pathlib import Path
import sqlite3
import sys
import tempfile
import unittest
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import fot_master as master

class GeneratedMasterVerificationTests(unittest.TestCase):
    def test_inventory_bytes_dictionary_and_manifest(self):
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder); database=root/'master.sqlite'; app=root/'app'
            (app/'data').mkdir(parents=True)
            index=app/master.dictionary.INDEX_PATH
            index.parent.mkdir(parents=True)
            index.write_bytes(b'dictionary')
            asset=app/'data/lessons.js'; asset.write_bytes(b'lesson')
            with closing(sqlite3.connect(database)) as db:
                db.executescript("PRAGMA user_version=2; CREATE TABLE source_asset(path TEXT,scope TEXT); INSERT INTO source_asset VALUES('data/lessons.js','browser'); CREATE TABLE content_release(baseline_commit TEXT); INSERT INTO content_release VALUES('baseline');")
                db.commit()
            manifest={'baseline_commit':'baseline','schema_version':2,'mode':'structured SQL export','assets':[{'path':'data/lessons.js','sha256':master.audit.digest(b'lesson'),'bytes':6}]}
            manifest_path=app/'fot-content-manifest.json'
            manifest_path.write_text(json.dumps(manifest),encoding='utf-8')
            with patch.object(master,'validate') as validate, patch.object(master,'treasury',return_value=None), patch.object(master,'render_asset',return_value=b'lesson'), patch.object(master.dictionary,'render',return_value=b'dictionary'):
                master.verify_master_generated(database,app)
                validate.assert_called_once()
                for target,bad in ((asset,b'edited'),(index,b'bad-index'),(manifest_path,b'{}')):
                    original=target.read_bytes();target.write_bytes(bad)
                    with self.assertRaises(ValueError):
                        master.verify_master_generated(database,app)
                    target.write_bytes(original)
                extra=app/'data/unreviewed.js';extra.write_bytes(b'extra')
                with self.assertRaises(ValueError):
                    master.verify_master_generated(database,app)
                extra.unlink();asset.unlink()
                with self.assertRaises(ValueError):
                    master.verify_master_generated(database,app)
