"""Schema v13: validation fails closed, export is deterministic, and the published asset matches the SQL."""
from contextlib import closing
from pathlib import Path
import json, sqlite3, sys, unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import fot_comparative_studies as comparative


def fixture():
    db = sqlite3.connect(':memory:')
    db.executescript('''CREATE TABLE book(id INTEGER PRIMARY KEY,name_kjv TEXT);
        CREATE TABLE canonical_verse(book_id INTEGER,chapter INTEGER,verse INTEGER,PRIMARY KEY(book_id,chapter,verse));
        CREATE TABLE verse_text(edition_id TEXT,book_id INTEGER,chapter INTEGER,verse INTEGER,text TEXT);''')
    books = json.loads((ROOT / 'data/books.js').read_text(encoding='utf-8-sig').split('=', 1)[1].strip().removesuffix(';'))
    for book in books:
        db.execute('INSERT INTO book VALUES(?,?)', (book['id'], book['KJV']))
        raw = (ROOT / f"data/bible/KJV/{book['id']}.js").read_text(encoding='utf-8')
        chapters = json.loads('[' + raw[raw.index('(') + 1:raw.rindex(')')] + ']')[2]
        for c, verses in enumerate(chapters, 1):
            db.executemany('INSERT INTO canonical_verse VALUES(?,?,?)', ((book['id'], c, v) for v in range(1, len(verses) + 1)))
            db.executemany("INSERT INTO verse_text VALUES('KJV',?,?,?,?)", ((book['id'], c, v, t) for v, t in enumerate(verses, 1)))
    db.commit()  # the pragma is ignored inside a transaction
    db.execute('PRAGMA foreign_keys=ON')
    comparative.apply(db)
    db.commit()
    return db


class ComparativeStudyTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.db = fixture()

    @classmethod
    def tearDownClass(cls):
        cls.db.close()

    def test_published_asset_is_the_deterministic_export(self):
        first = comparative.render(self.db)
        self.assertEqual(first, comparative.render(self.db))
        self.assertEqual(first, (ROOT / comparative.ASSET).read_bytes().replace(b'\r\n', b'\n'))

    def test_kjv_quotations_are_exact(self):
        self.assertGreaterEqual(comparative.check_quotations(self.db), 25)

    def test_damaged_content_fails_closed(self):
        for sql in ("DELETE FROM comparative_comparison_reference WHERE comparison_id=1",
                    "DELETE FROM comparative_point_source WHERE point_id=(SELECT id FROM comparative_point WHERE basis_id='allegation')",
                    "UPDATE comparative_study SET slug='wrong' WHERE id=14",
                    "UPDATE comparative_point SET body='placeholder' WHERE id=20",
                    "UPDATE comparative_source SET published='' WHERE study_id=3 AND ordinal=1",
                    "UPDATE comparative_study SET category_id='organizations' WHERE slug='islam'",
                    "DELETE FROM comparative_point_reference WHERE point_id=(SELECT id FROM comparative_point WHERE study_id IS NULL AND section=7 AND ordinal=1)",
                    "UPDATE comparative_point SET body=replace(body,'before me there was no God formed','before me there was no god made') WHERE body LIKE '%before me there was no God formed%'"):
            with self.subTest(sql=sql):
                self.assertGreater(self.db.execute(sql).rowcount, 0)
                with self.assertRaises(ValueError):
                    comparative.validate(self.db)
                self.db.rollback()
        comparative.validate(self.db)

    def test_invalid_scripture_coordinates_are_refused(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute('INSERT INTO comparative_point_reference VALUES(1,99,65,2,1,1)')  # Jude has one chapter
        self.db.rollback()

    def test_migration_never_overwrites(self):
        with self.assertRaises(ValueError):
            comparative.migrate(ROOT / 'tools/fot_comparative_v13.sql', ROOT / 'tools/fot_comparative_v13.sql')


if __name__ == '__main__':
    unittest.main()
