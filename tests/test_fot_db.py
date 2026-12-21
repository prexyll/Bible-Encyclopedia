"""Fast schema/importer tests; the workflow also validates the real full checkout."""
import importlib.util
from pathlib import Path
import sqlite3
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("fot_db", ROOT / "tools/fot_db.py")
fot = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fot)


class FOTTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.executescript(fot.SCHEMA.read_text(encoding="utf-8"))
        self.db.execute("INSERT INTO source_asset(path,scope,sha256,byte_count,content) VALUES(?,?,?,?,?)",
                        ("data/test.js", "browser", fot.digest(b"test"), 4, b"test"))

    def tearDown(self):
        self.db.close()

    def test_full_record_round_trip(self):
        for i, data in enumerate([["KJV", {"text": "λόγος", "refs": ["John 1:1"]}],
                                  {"a": [1,2], "b": None}, "text", []]):
            fot.put_dataset(self.db, "data/test.js", str(i), data)
            self.assertEqual(fot.get_dataset(self.db, "data/test.js", str(i)), data)

    def test_json_callback_rejects_non_json(self):
        self.assertEqual(fot.parse_call('BE_BOOK("KJV",57,[["verse"]]);\n', "BE_BOOK"),
                         ["KJV", 57, [["verse"]]])
        with self.assertRaises(ValueError):
            fot.parse_call("BE_BOOK(process.exit(),57,[])", "BE_BOOK")

    def test_reference_range(self):
        row, = list(fot.cross_rows("data/test.js", "tsk", {"1:1": [["word", "43.3.16-4.1"]]}, 1))
        self.assertEqual(row, ("data/test.js", 0, "tsk", "word", 1, 1, 1, 43, 3, 16, 4, 1))

    def test_fk_enforced(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO chapter VALUES(1,1,1)")
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO dataset VALUES('data/missing.js','X','array',0)")

    def test_reading_coordinates(self):
        plan = [["Titus"] * 7 for _ in range(52)]
        books = [{"counts": [2]} for _ in range(66)]
        books[55]["counts"] = [16,15,15]
        rows = fot.reading_rows(plan, {"Titus":56}, books)
        self.assertEqual(len(rows), 364)
        self.assertEqual(rows[0], ("public-52",1,0,"Epistles","Titus",56,1,3))
        self.assertEqual(rows[-1][1:4], (52,6,"Gospels"))

    def test_refuse_existing_and_legacy_database(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            old = root / "encyclopedia.sqlite"
            old.write_bytes(b"legacy")
            with self.assertRaises(ValueError):
                fot.build(root, old)
            self.assertEqual(old.read_bytes(), b"legacy")
            existing = root / "fot.sqlite"
            existing.write_bytes(b"previous candidate")
            with self.assertRaises(ValueError):
                fot.build(root, existing)
            self.assertEqual(existing.read_bytes(), b"previous candidate")

    def test_safe_path(self):
        with tempfile.TemporaryDirectory() as directory:
            with self.assertRaises(ValueError):
                fot.safe_asset(Path(directory), "data/../../private")
            with self.assertRaises(ValueError):
                fot.safe_asset(Path(directory), "data/..\\private")

    def test_database_publication_never_overwrites(self):
        with tempfile.TemporaryDirectory() as directory:
            source, dest = Path(directory)/"staged.sqlite", Path(directory)/"master.sqlite"
            source.write_bytes(b"new")
            dest.write_bytes(b"existing")
            with self.assertRaises(OSError):
                fot.publish_database(source, dest)
            self.assertEqual(dest.read_bytes(), b"existing")
            self.assertEqual(source.read_bytes(), b"new")
            dest.unlink()
            fot.publish_database(source, dest)
            self.assertEqual(dest.read_bytes(), b"new")


if __name__ == "__main__":
    unittest.main()
