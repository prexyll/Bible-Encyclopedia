"""Steps v48 and v49: the Colossians correction, and the Children and Youth Ministry lessons and their app files."""
from contextlib import closing
import json
from pathlib import Path
import re
import sqlite3
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import fot_children as children  # noqa: E402
from fot_jesus import book_numbers, coordinates  # noqa: E402

EDITION = {'en': 'KJV', 'tl': 'ADB', 'ceb': 'BUGNA'}
_books = {}


def chapter(edition, book, number):
    if (edition, book) not in _books:
        text = (ROOT / 'data' / 'bible' / edition / f'{book}.js').read_text(encoding='utf-8')
        _books[edition, book] = json.loads(text[text.index('['):text.rindex(']') + 1])
    return _books[edition, book][number - 1]


def verses(edition, reference):
    book, first, verse, last, end = coordinates(reference, book_numbers())
    out = []
    for c in range(first, last + 1):
        rows = chapter(edition, book, c)
        out += rows[(verse - 1 if c == first else 0):(end if c == last else len(rows))]
    return ' '.join(out)


def strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, (list, tuple)):
        for item in value:
            yield from strings(item)
    elif isinstance(value, dict):
        for item in value.values():
            yield from strings(item)


class Colossians(unittest.TestCase):
    def test_whatsoever_is_one_word(self):
        # Confirmed typing error (2026-12-28): 3:17 and 3:23 read "what soever".
        for verse in (17, 23):
            self.assertIn('And whatsoever ye do', chapter('KJV', 51, 3)[verse - 1])
        for book in range(1, 67):
            text = (ROOT / f'data/bible/KJV/{book}.js').read_text(encoding='utf-8')
            self.assertNotIn('what soever', text, book)

    def test_the_step_corrects_only_those_two_verses(self):
        db = sqlite3.connect(':memory:')
        db.execute('CREATE TABLE verse_text (edition_id TEXT, book_id INTEGER, chapter INTEGER, verse INTEGER, text TEXT)')
        db.executemany('INSERT INTO verse_text VALUES(?,?,?,?,?)', [
            ('KJV', 51, 3, 17, 'And what soever ye do'), ('KJV', 51, 3, 23, 'And what soever ye do'),
            ('KJV', 51, 3, 24, 'what soever'), ('ADB', 51, 3, 23, 'what soever')])
        db.executescript((ROOT / 'tools/fot_kjv_v48.sql').read_text(encoding='utf-8'))
        self.assertEqual([r[0] for r in db.execute('SELECT text FROM verse_text ORDER BY rowid')],
                         ['And whatsoever ye do', 'And whatsoever ye do', 'what soever', 'what soever'])


class Lessons(unittest.TestCase):
    def test_step_and_app_files_are_current(self):
        self.assertEqual(children.SQL_49.read_text(encoding='utf-8'), children.step_sql())
        files = children.build()
        for path, raw in files.items():
            self.assertEqual((ROOT / path).read_bytes(), raw, path)
        self.assertEqual(sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / 'ministry/data').iterdir()), sorted(files))
        with children.memory_database() as db:
            for reference in children.references(db):
                coordinates(reference, book_numbers())  # stops on a verse that is not in the Bible

    def test_bible_quotations_are_exact(self):
        # Curly quotation marks are kept for the Bible. Each quotation is followed by its verse in [brackets].
        count = 0
        for (lesson, age, lang), body in children.lessons().items():
            for text in strings(body):
                for match in re.finditer('“([^”]*)”', text):
                    after = re.search(r'\[([^\]]+)\]', text[match.end():])
                    refs = [after[1]] if after else re.findall(r'\[([^\]]+)\]', text[:match.start()])[-1:]
                    if not refs:  # a quiz reason that only repeats the verse of its question
                        refs = [m for q in body['quiz'] if q['why'] == text for m in re.findall(r'\[([^\]]+)\]', ' '.join([q['q'], *q['choices']]))]
                    where = f'{age}-{lesson} {lang}: {match[1]}'
                    self.assertTrue(refs, where)
                    words = match[1].rstrip('.,;:')
                    self.assertTrue(any(words in verses(EDITION[lang], r) for r in refs), f'{where} {refs}')
                    count += 1
        self.assertGreater(count, 60)

    def test_every_language_has_the_same_lesson(self):
        written = children.lessons()
        for lesson, age, lang in written:
            english = written[lesson, age, 'en']
            other = written[lesson, age, lang]
            shape = lambda x: ([k for k, _ in x['explanation']], len(x['objectives']), len(x['discussion']), len(x['application']),
                               [(len(q['choices']), q['correct']) for q in x['quiz']], [len(items) for _, items in x['teacher']])
            self.assertEqual(shape(other), shape(english), f'{age}-{lesson} {lang}')
            refs = lambda x: sorted(set(re.findall(r'\[([^\]]+)\]', ' '.join(strings(x)))))
            self.assertEqual(refs(other), refs(english), f'{age}-{lesson} {lang}')

    def test_permanent_ids_and_art_are_kept_apart_from_lessons(self):
        written = children.lessons()
        for (lesson, age, lang), body in written.items():
            english = written[lesson, age, 'en']
            self.assertEqual([q['id'] for q in body['quiz']], [q['id'] for q in english['quiz']], f'{age}-{lesson} {lang}')
            self.assertEqual([d[2] for d in body['discussion']], [d[2] for d in english['discussion']], f'{age}-{lesson} {lang}')
        art = json.loads((children.SOURCES / 'art.json').read_text(encoding='utf-8'))
        activities = json.loads((children.SOURCES / 'activities.json').read_text(encoding='utf-8'))
        self.assertEqual(len({a['id'] for a in activities}), len(activities))
        have = {(lesson, age) for lesson, age, _ in written}
        for name, scene in art['scenes'].items():
            self.assertRegex(name, r'^SCN-[FT]\d\d-(LE|BA|RT)-\d\d$')
            self.assertIn((scene['lesson'], scene['age']), have, name)
            self.assertLessEqual(set(scene['characters']), set(art['characters']), name)
            for field in ('illustration', 'animation'):  # optional; a named file must exist
                if scene[field] is not None:
                    self.assertTrue((ROOT / 'ministry/art' / scene[field]).is_file(), name)

    def test_activity_content_is_whole_in_three_languages(self):
        bank = json.loads((children.SOURCES / 'bank.json').read_text(encoding='utf-8'))
        ids = [x['id'] for kind in children.KINDS for x in bank[kind]]
        self.assertEqual(len(set(ids)), len(ids))
        for kind, keys in {'who': ('name', 'clues'), 'events': ('name',), 'cases': ('case', 'q', 'choices', 'why')}.items():
            for item in bank[kind]:
                for reference in item['ref'].split(';'):
                    coordinates(reference.strip(), book_numbers())
                for key in keys:
                    self.assertEqual(sorted(item[key]), ['ceb', 'en', 'tl'], item['id'])
                    self.assertTrue(all(item[key].values()), item['id'])
                    if key in ('clues', 'choices'):
                        self.assertEqual({len(v) for v in item[key].values()}, {3 if key == 'clues' else 4}, item['id'])
                        self.assertTrue(all(len(set(v)) == len(v) for v in item[key].values()), item['id'])
        # Enough for a round at every level.
        self.assertGreaterEqual(sum(x['level'] == 1 for x in bank['who']), 5)
        self.assertGreaterEqual(len(bank['cases']), 10)

    def test_timeline_events_follow_the_app_timeline(self):
        bank = json.loads((children.SOURCES / 'bank.json').read_text(encoding='utf-8'))
        text = (ROOT / 'data/history.js').read_text(encoding='utf-8')
        years = {x['id']: x['year'] for x in json.loads(text[text.index('['):text.index('];') + 1])}
        order = [years[x['history']] for x in bank['events'] if x['history']]
        self.assertEqual(order, sorted(order))

    def test_only_described_svg_and_webp_pictures_reach_the_app(self):
        alt = {'en': 'a', 'tl': 'b', 'ceb': 'c'}
        registry = {'scenes': {'SCN-1': {'lesson': 'F08', 'age': 'LE', 'illustration': 'scenes/a.webp', 'alt': alt},
                               'SCN-2': {'lesson': 'F08', 'age': 'LE', 'illustration': None, 'alt': None}},
                    'characters': {'CHR-A': 'A name only', 'CHR-B': {'illustration': 'characters/b.svg', 'alt': alt}}}
        self.assertEqual(sorted(children.art(registry)), ['CHR-B', 'SCN-1'])
        for file, words in (('a.png', alt), ('../a.svg', alt), ('a.svg', {'en': 'a'})):
            with self.assertRaises(ValueError):
                children.art({'scenes': {'S': {'illustration': file, 'alt': words}}, 'characters': {}})

    def test_nothing_is_approved_without_the_owner(self):
        with closing(sqlite3.connect(':memory:')) as db:
            db.executescript(children.SQL_49.read_text(encoding='utf-8'))
            self.assertEqual(db.execute('SELECT DISTINCT status FROM children_lesson').fetchall(), [('draft',)])
            self.assertEqual(db.execute('SELECT DISTINCT status FROM children_bank').fetchall(), [('draft',)])


if __name__ == '__main__':
    unittest.main()
