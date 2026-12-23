import os, sqlite3, stat, sys, tempfile, unittest
from contextlib import closing
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import fot_master_store as store


class MasterStore(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name).resolve()
        self.folder = self.root / 'store'
        self.source = self.root / 'v9.sqlite'
        with closing(sqlite3.connect(self.source)) as db:
            db.execute('CREATE TABLE t(x)')
            db.execute('PRAGMA user_version=9')
        self.env = mock.patch.dict(os.environ, FOT_MASTER_DIR=str(self.folder))
        self.env.start()

    def tearDown(self):
        self.env.stop()
        for path in self.folder.glob('*.sqlite'):
            path.chmod(stat.S_IREAD | stat.S_IWRITE)
        self.temp.cleanup()

    def test_save_verify_copy_never_overwrites(self):
        saved = store.save(self.source)
        store.verify()
        with self.assertRaises(OSError):
            store.save(self.source)
        store.copy('v9.sqlite', self.root / 'work.sqlite')
        with self.assertRaises(OSError):
            store.copy('v9.sqlite', self.root / 'work.sqlite')
        self.assertEqual(saved.read_bytes(), self.source.read_bytes())

    def test_a_changed_or_missing_master_is_reported(self):
        saved = store.save(self.source)
        saved.chmod(stat.S_IREAD | stat.S_IWRITE)
        saved.write_bytes(saved.read_bytes() + b'x')
        with self.assertRaisesRegex(ValueError, 'CHANGED'):
            store.verify()
        saved.unlink()
        with self.assertRaisesRegex(ValueError, 'MISSING'):
            store.verify()

    def test_the_store_may_not_be_inside_a_checkout(self):
        (self.root / '.git').mkdir()
        with self.assertRaisesRegex(ValueError, 'outside every Git checkout'):
            store.save(self.source)


if __name__ == '__main__':
    unittest.main()
