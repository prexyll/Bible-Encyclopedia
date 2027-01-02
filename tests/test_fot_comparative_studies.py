"""Schemas v13 to v15: validation fails closed, export is deterministic, and the published asset matches the SQL."""
from contextlib import closing
from pathlib import Path
import json, sqlite3, sys, unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
sys.path.insert(1, str(ROOT / 'tests'))
from admin_edits import published  # noqa: E402
from approved_labels import relabel
import fot_comparative_studies as comparative
import fot_doctrine
import fot_lessons_v14 as lessons
import fot_updates as updates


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
    comparative.validate(db)  # the earlier order is still a valid v13 master
    before = {t: db.execute(f'SELECT count(*) FROM {t}').fetchone()[0] for t in ('comparative_point', 'comparative_comparison', 'comparative_source')}
    lessons.apply(db)
    db.execute('PRAGMA user_version=14')
    db.executescript((ROOT / 'tools/fot_comparative_v15.sql').read_text(encoding='utf-8'))
    db.execute('PRAGMA user_version=15')
    db.commit()
    after = {t: db.execute(f'SELECT count(*) FROM {t}').fetchone()[0] for t in before}
    assert after['comparative_point'] == before['comparative_point'] and after['comparative_comparison'] == before['comparative_comparison'] == 94
    assert before['comparative_source'] == 88 < after['comparative_source']
    # The owner's master has the v24 label wording, so later steps are written against it.
    db.executescript(''.join(line for line in (ROOT / 'tools/fot_labels_v24.sql').read_text(encoding='utf-8').splitlines(True)
                             if line.startswith('UPDATE comparative_')))
    db.executescript((ROOT / 'tools/fot_comparative_v41.sql').read_text(encoding='utf-8'))
    db.executescript((ROOT / 'tools/fot_comparative_v42.sql').read_text(encoding='utf-8'))
    db.executescript((ROOT / 'tools/fot_comparative_v43.sql').read_text(encoding='utf-8'))
    db.executescript((ROOT / 'tools/fot_comparative_v44.sql').read_text(encoding='utf-8'))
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
        self.assertEqual(relabel(first), published(comparative.ASSET))

    def test_kjv_quotations_are_exact(self):
        self.assertGreaterEqual(comparative.check_quotations(self.db), 25)

    def test_damaged_content_fails_closed(self):
        for sql in ("DELETE FROM comparative_comparison_reference WHERE comparison_id=1",
                    "DELETE FROM comparative_point_source WHERE point_id=(SELECT id FROM comparative_point WHERE basis_id='allegation')",
                    "UPDATE comparative_study SET slug='wrong' WHERE id=14",
                    "UPDATE comparative_point SET body='placeholder' WHERE id=20",
                    "UPDATE comparative_source SET published='' WHERE study_id=3 AND ordinal=1",
                    "UPDATE comparative_study SET category_id='organizations' WHERE slug='islam'",
                    "DELETE FROM comparative_point_reference WHERE point_id=(SELECT id FROM comparative_point WHERE study_id IS NULL AND section=6 AND ordinal=1)",
                    "DELETE FROM comparative_source_check WHERE study_id=3 AND source_ordinal=1",
                    "UPDATE comparative_section SET title='Miracles' WHERE number=5",
                    "UPDATE comparative_point SET body=replace(body,'before me there was no God formed','before me there was no god made') WHERE body LIKE '%before me there was no God formed%'"):
            with self.subTest(sql=sql):
                self.assertGreater(self.db.execute(sql).rowcount, 0)
                with self.assertRaises(ValueError):
                    comparative.validate(self.db)
                self.db.rollback()
        comparative.validate(self.db)

    def test_damaged_doctrinal_comparison_fails_closed(self):
        for sql in ("DELETE FROM comparative_doctrine_reference WHERE doctrine_id=1",  # the group's verses or the clarifying verses
                    "DELETE FROM comparative_doctrine_source WHERE doctrine_id=2 AND part_ordinal=1",  # teaching without its source
                    "UPDATE comparative_doctrine_source SET source_ordinal=source_ordinal+90 WHERE doctrine_id=2 AND part_ordinal=1",
                    "UPDATE comparative_doctrine_part SET basis_id='scripture' WHERE doctrine_id=2 AND part='conclusion'",
                    "UPDATE comparative_tradition_source SET status='not-opened'"):
            with self.subTest(sql=sql):
                self.assertGreater(self.db.execute(sql).rowcount, 0)
                with self.assertRaises(ValueError):
                    comparative.validate(self.db)
                self.db.rollback()
        comparative.validate(self.db)

    def test_doctrine_sql_is_generated_from_the_drafts(self):
        self.assertEqual(fot_doctrine.doctrine_sql(), fot_doctrine.SQL_41.read_text(encoding='utf-8'))
        self.assertEqual(fot_doctrine.update_sql(), fot_doctrine.SQL_42.read_text(encoding='utf-8'))
        self.assertEqual(fot_doctrine.more_sql(), fot_doctrine.SQL_43.read_text(encoding='utf-8'))
        self.assertEqual(fot_doctrine.rest_sql(), fot_doctrine.SQL_44.read_text(encoding='utf-8'))

    def test_every_official_claim_cites_a_source_that_was_read(self):
        for sql in ("DELETE FROM comparative_point_source WHERE point_id=(SELECT id FROM comparative_point WHERE basis_id='official')",
                    "DELETE FROM comparative_comparison_source WHERE comparison_id=(SELECT id FROM comparative_comparison WHERE basis_id='official')"):
            with self.subTest(sql=sql):
                self.assertGreater(self.db.execute(sql).rowcount, 0)
                with self.assertRaises(ValueError):
                    comparative.validate(self.db)
                self.db.rollback()
        comparative.validate(self.db)

    def test_daniel_and_gospel_assets_are_exports_of_the_master(self):
        first = lessons.render(self.db)
        self.assertEqual(first, lessons.render(self.db))
        self.assertEqual(set(first), set(lessons.ASSETS))
        # Schema v34 rewrote these two; test_fot_gospel_requirements.py compares them with their export.
        for path, raw in first.items():
            if path in ('data/fot-gospel-five-things.js', 'data/fot-gospel-three-standards.js'):
                continue
            self.assertEqual(relabel(raw), published(path), path)

    def test_damaged_gospel_content_fails_closed(self):
        for sql in ("DELETE FROM fot_gospel_road_step WHERE road_id='acts' AND ordinal=1",
                    "UPDATE fot_gospel_sharing_part SET kjv_references='Romans 3:99' WHERE ordinal=3 AND part_group='requirements'",
                    "UPDATE fot_gospel_sharing_section SET title='Other' WHERE ordinal=1",
                    "DELETE FROM daniel_seventy_weeks_timeline WHERE ordinal=7"):
            with self.subTest(sql=sql):
                self.assertGreater(self.db.execute(sql).rowcount, 0)
                with self.assertRaises(ValueError):
                    lessons.validate(self.db)
                self.db.rollback()
        lessons.validate(self.db)

    def test_invalid_scripture_coordinates_are_refused(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute('INSERT INTO comparative_point_reference VALUES(1,99,65,2,1,1)')  # Jude has one chapter
        self.db.rollback()

    def test_migration_never_overwrites(self):
        with self.assertRaises(ValueError):
            comparative.migrate(ROOT / 'tools/fot_comparative_v13.sql', ROOT / 'tools/fot_comparative_v13.sql')
        with self.assertRaises(ValueError):
            updates.migrate(ROOT / 'tools/fot_pdf_v17.sql', ROOT / 'tools/fot_pdf_v17.sql')


if __name__ == '__main__':
    unittest.main()
