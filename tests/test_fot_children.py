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
import fot_art  # noqa: E402
import fot_children as children  # noqa: E402
import fot_updates  # noqa: E402
from fot_jesus import book_numbers, coordinates  # noqa: E402

EDITION = {'en': 'KJV', 'tl': 'ADB', 'ceb': 'BUGNA'}
_books = {}


def chapter(edition, book, number):
    if (edition, book) not in _books:
        text = (ROOT / 'data' / 'bible' / edition / f'{book}.js').read_text(encoding='utf-8')
        _books[edition, book] = json.loads(text[text.index('['):text.rindex(']') + 1])
    return _books[edition, book][number - 1]


def book_chapters(book):
    chapter('KJV', book, 1)
    return _books['KJV', book]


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


class SplitWords(unittest.TestCase):
    CANNOT = ((44, 4, 16), (44, 4, 20), (44, 5, 39), (54, 5, 25), (55, 2, 13), (58, 9, 5))
    ONE_WORD = {**{place: ('can not', 'cannot') for place in CANNOT}, (54, 2, 7): ('Where unto', 'Whereunto'), (54, 6, 12): ('where unto', 'whereunto'),
                (55, 1, 11): ('Where unto', 'Whereunto'), (55, 2, 9): ('Where in', 'Wherein'), (58, 6, 17): ('Where in', 'Wherein')}

    def test_kjv_words_are_whole(self):
        for (book, c, verse), (split, whole) in self.ONE_WORD.items():
            text = chapter('KJV', book, c)[verse - 1]
            self.assertIn(whole, text, (book, c, verse))
            self.assertNotIn(split, text, (book, c, verse))
        found = [book for book in range(1, 67) for _ in re.findall(r'\b(?:can not|[Ww]here unto)\b', (ROOT / f'data/bible/KJV/{book}.js').read_text(encoding='utf-8'))]
        self.assertEqual(found, [23], 'only Isaiah 38:18, where the King James text has two words')
        self.assertIn('death can not celebrate thee', chapter('KJV', 23, 38)[17])

    def test_the_step_takes_out_only_those_spaces(self):
        db = sqlite3.connect(':memory:')
        db.execute('CREATE TABLE verse_text (edition_id TEXT, book_id INTEGER, chapter INTEGER, verse INTEGER, text TEXT)')
        rows = {}
        for book in {b for b, _, _ in self.ONE_WORD} | {23}:
            for c, verses in enumerate(book_chapters(book), 1):
                for verse, text in enumerate(verses, 1):
                    split, whole = self.ONE_WORD.get((book, c, verse), ('', ''))
                    rows[book, c, verse] = text
                    db.execute("INSERT INTO verse_text VALUES('KJV',?,?,?,?)", (book, c, verse, text.replace(whole, split) if whole else text))
        self.assertNotEqual(rows[44, 4, 20], db.execute('SELECT text FROM verse_text WHERE book_id=44 AND chapter=4 AND verse=20').fetchone()[0])
        for _ in range(2):  # a second time changes nothing
            db.executescript((ROOT / 'tools/fot_bugna_v52.sql').read_text(encoding='utf-8'))
            self.assertEqual({row[:3]: row[3] for row in db.execute('SELECT book_id,chapter,verse,text FROM verse_text')}, rows)
        self.assertIn('fot_bugna_v52.sql', fot_updates.STEPS[52])


class Lessons(unittest.TestCase):
    def test_step_and_app_files_are_current(self):
        self.assertEqual(children.SQL_49.read_text(encoding='utf-8'), children.step_sql())
        files = children.build()
        for path, raw in files.items():
            self.assertEqual((ROOT / path).read_bytes(), raw, path)
        # No stale file in ministry/data; Codex's review scripts in ministry/art/data are checked in test_fot_static_art.
        self.assertEqual(sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / 'ministry/data').iterdir()),
                         sorted(path for path in files if path.startswith('ministry/data/')))
        with children.memory_database() as db:
            for reference in children.references(db):
                coordinates(reference, book_numbers())  # stops on a verse that is not in the Bible

    def test_no_article_is_written_twice(self):
        # Regression: RT-T25 in Cebuano read "ang ang Dios". Other doubled words ("usa usa", "iya iya") are correct.
        twice = re.compile(r'\b(ang|sa|ng|nga|the|a|an) \1\b', re.IGNORECASE)
        for path in sorted((ROOT / 'content-review/children-youth').glob('*.txt')):
            self.assertIsNone(twice.search(path.read_text(encoding='utf-8')), path.name)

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

    def test_no_quiz_question_ends_with_its_own_answer(self):
        # RT-R14 (Tagalog) once ran the blank word into the question itself, before the options.
        for file in sorted((ROOT / 'content-review/children-youth').glob('??-*.txt')):
            question = None
            for line in file.read_text(encoding='utf-8').split('\n'):
                if line.startswith('? '):
                    question = line[2:].rstrip(' .\u2026').lower()
                elif line.startswith('* ') and question:
                    answer = line[2:].rstrip(' .\u2026').lower()
                    self.assertFalse(question.endswith(' ' + answer), f'{file.name}: "{answer}" is already in the question')

    def test_safeguarding_directions_stay_in_every_language(self):
        # Found in the safeguarding check of 2026-12-29 (content-review/children-youth-safeguarding.md).
        def text(name, lang):
            return (ROOT / f'content-review/children-youth/RT-{name}.{lang}.txt').read_text(encoding='utf-8')
        directions = [
            # Help that names a parent also says what to do when the parent may be the danger.
            (('F09', 'J12', 'J18', 'R06', 'R09', 'R12', 'R14', 'T31', 'T38'),
             ('If a parent may be the danger', 'Kung maaaring ang magulang ang panganib', 'Kon posible nga ang ginikanan ang kakuyaw')),
            # A sexual picture of a young person is never collected as proof.
            (('R02', 'R09'), ('A leader never asks to see', 'Hindi kailanman humihiling ang lider', 'Ang lider dili gayod mangayo')),
            (('R09',), ('Do not copy or forward the picture', 'Huwag kopyahin o ipasa ang larawan', 'Ayaw kopyaha o ipasa ang hulagway')),
            # Private cards may hold a cry for help.
            (('R08', 'R14'), ('Leaders read the cards before', 'Babasahin ng mga lider ang mga kard bago', 'Basahon sa mga lider ang mga kard sa dili pa')),
            (('R11', 'T02', 'T38'), ('Leaders read them before anyone goes home', 'Babasahin ng mga lider ang mga ito bago', 'Basahon kini sa mga lider sa dili pa')),
            (('R08',), ('If there is danger now', 'Kung may panganib ngayon', 'Kon adunay kakuyaw karon')),
            (('R02', 'R04'), ('If that adult does nothing', 'Kung walang gawin ang matandang iyon', 'Kon walay buhaton kadtong hamtonga'))]
        for names, words in directions:
            for name in names:
                for lang, wanted in zip(('en', 'tl', 'ceb'), words):
                    self.assertIn(wanted, text(name, lang), f'RT-{name} {lang}')
        # The quiz is also used in games: a prayer to die is not a blank to fill in.
        for (lesson, age, lang), body in children.lessons().items():
            for q in body['quiz']:
                self.assertNotRegex(json.dumps(q, ensure_ascii=False), r'take away my|kunin mo ang aking|kuhaa ang akong', f'{age}-{lesson} {lang}')

    def test_the_right_answer_is_not_always_in_the_same_place(self):
        # Regression (v247 review): 1,385 of 1,468 questions showed the right answer first, on the lesson page,
        # the slides and the printed sheet. The source may list it anywhere; the app files must not show a pattern.
        places = {}
        for (lesson, age, lang), body in children.lessons().items():
            seen = [q['correct'] for q in body['quiz']]
            self.assertGreater(len(set(seen)), 1, f'{age}-{lesson} {lang}')
            for q in body['quiz']:
                places.setdefault((lang, len(q['choices'])), []).append(q['correct'])
        for (lang, size), seen in places.items():
            for place in range(size):
                share = seen.count(place) / len(seen)
                self.assertTrue(0.8 / size < share < 1.2 / size, f'{lang}: place {place + 1} of {size} is right in {share:.0%}')

    def test_moving_the_right_answer_changes_no_words(self):
        for path in sorted(children.SOURCES.glob('*.txt')):
            source, app = children.parse(path, spread=False)['quiz'], children.parse(path)['quiz']
            words = lambda quiz: [(q['id'], q['q'], q['choices'][q['correct']], sorted(q['choices']), q['why']) for q in quiz]
            self.assertEqual(words(app), words(source), path.name)

    def test_reporting_abuse_never_waits_for_witnesses(self):
        # 1 Timothy 5:19 asks for two or three witnesses. Cited for reporting harm, it must not silence one child.
        said = {'en': 'one child’s word is enough', 'tl': 'sapat ang salita ng isang bata', 'ceb': 'igo na ang pulong sa usa ka bata'}
        found = 0
        for path in sorted(children.SOURCES.glob('*.txt')):
            for line in path.read_text(encoding='utf-8').splitlines():
                if '[1 Timothy 5:19' in line:
                    found += 1
                    self.assertIn(said[path.name.split('.')[1]], line, path.name)
        self.assertEqual(found, 9)

    def test_no_quiz_answer_is_a_wish_to_die(self):
        # Regression: RT-T31 asked what Elijah asked for, and the answer to press was "die". Games use the quiz too.
        # BA-T36 stays: "If I perish, I perish" is Esther's courage to save others, not a wish.
        for (lesson, age, lang), body in children.lessons().items():
            for q in body['quiz']:
                if (age, lesson) == ('BA', 'T36'):
                    continue
                self.assertNotIn(q['choices'][q['correct']].strip('.').lower(), ('die', 'mamatay', 'to die'), f'{age}-{lesson} {lang}')

    def test_the_ascended_lord_is_not_yet_on_davids_throne(self):
        # Regression: BA-J28 said the crucified one "now reigns" and is "ruling with the Father". Now He sits at the
        # Father's right hand (Hebrews 1:3); He will reign on David's throne when He comes (Luke 1:32-33).
        lessons = children.lessons()
        old = ('now reigns', 'ruling with the Father', 'Naghahari na ngayon', 'naghaharing kasama ng Ama',
               'karon nagahari', 'nagahari uban sa Amahan')
        for (lesson, age, lang), body in lessons.items():
            for text in strings(body):
                for words in old:
                    self.assertNotIn(words, text, f'{age}-{lesson} {lang}')
        for lang in EDITION:
            answer = lessons['J28', 'BA', lang]['discussion'][1][1]
            for reference in ('[Hebrews 1:3]', '[Luke 1:32-33]'):
                self.assertIn(reference, answer, lang)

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
        activities = json.loads((children.SOURCES / 'activities.json').read_text(encoding='utf-8'))
        self.assertEqual(len({a['id'] for a in activities}), len(activities))
        with children.memory_database() as db:
            art = json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])['art']
        fot_art.check(art)
        have = {(lesson, age) for lesson, age, _ in written}
        for name, scene in art['scenes'].items():
            self.assertIn((scene['lesson'], scene['age']), have, name)
        # A production tree holds every picture the app names (tools/release_tree.py), and no draft or unused one; a review
        # tree must hold every one.
        import fot_static_art
        lists, _ = fot_art.exports(art)
        files = {layer[0] for picture in lists['art.en'].values() for layer in picture['layers']}
        files |= {card['file'] for card in lists['cards.en']} | {sheet['file'] for sheets in lists['coloring.en'].values() for sheet in sheets}
        self.assertGreater(len(files), 200)
        if fot_static_art.REVIEW:
            files |= {asset['file'] for asset in art['assets'].values() if asset.get('file')}
        for file in sorted(files):
            self.assertTrue((ROOT / 'ministry/art' / file).is_file(), file)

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
        for item in bank['resources']:
            for reference in item['ref'].split(';'):
                coordinates(reference.strip(), book_numbers())
            for key in ('title', 'aim', 'prepare', 'steps', 'care'):
                self.assertEqual(sorted(item[key]), ['ceb', 'en', 'tl'], item['id'])
                self.assertTrue(all(item[key].values()), item['id'])
            for key in ('prepare', 'steps', 'care'):
                self.assertEqual(len({len(v) for v in item[key].values()}), 1, item['id'])
        # Every activity item that names lessons names real, permanent lesson IDs.
        known = {x['id'] for x in json.loads((children.SOURCES / 'course.json').read_text(encoding='utf-8'))['lessons']}
        for kind in ('who', 'events', 'cases'):
            for item in bank[kind]:
                self.assertTrue(set(item.get('lessons', [])) <= known, item['id'])
        # The activity index holds every written lesson's own questions, so the app never loads them one by one.
        written = children.lessons()
        for age in ('LE', 'BA', 'RT'):
            for lang in ('en', 'tl', 'ceb'):
                text = children.build()[f'ministry/data/quiz.{age}.{lang}.js'].decode('utf-8')
                index = json.loads(text[text.index('{', text.index('FOTChildren.add(')):text.rindex(')')])
                self.assertEqual(sorted(index['quiz']), sorted(x for x, a, l in written if a == age and l == 'en'))
                for lesson, quiz in index['quiz'].items():
                    self.assertEqual(quiz, written.get((lesson, age, lang), written[lesson, age, 'en'])['quiz'])
        # Enough for a round at every level.
        self.assertGreaterEqual(sum(x['level'] == 1 for x in bank['who']), 5)
        self.assertGreaterEqual(len(bank['cases']), 10)

    def test_timeline_events_follow_the_app_timeline(self):
        bank = json.loads((children.SOURCES / 'bank.json').read_text(encoding='utf-8'))
        text = (ROOT / 'data/history.js').read_text(encoding='utf-8')
        years = {x['id']: x['year'] for x in json.loads(text[text.index('['):text.index('];') + 1])}
        order = [years[x['history']] for x in bank['events'] if x['history']]
        self.assertEqual(order, sorted(order))

    def test_nothing_is_approved_without_the_owner(self):
        with closing(sqlite3.connect(':memory:')) as db:
            db.executescript(children.SQL_49.read_text(encoding='utf-8'))
            self.assertEqual(db.execute('SELECT DISTINCT status FROM children_lesson').fetchall(), [('draft',)])
            self.assertEqual(db.execute('SELECT DISTINCT status FROM children_bank').fetchall(), [('draft',)])


class Compositor(unittest.TestCase):
    ALT = {'en': 'a', 'tl': 'b', 'ceb': 'c'}

    def art(self):
        asset = lambda kind, file, **more: dict(kind=kind, file=file, status='approved', size=[100, 200], **more)
        return {'assets': {'BG-HILL': dict(asset('background', 'backgrounds/hill.webp'), size=[960, 600]),
                           'CHR-A': {'kind': 'character', 'status': 'planned'},
                           'POS-A-STAND': asset('pose', 'poses/a.webp', of='CHR-A', anchor=[50, 200], points={'face': [60, 40]}),
                           'EXP-A-CALM': asset('expression', 'expressions/calm.svg', of='CHR-A', anchor=[10, 10])},
                'scenes': {'SCN-F08-LE-01': {'lesson': 'F08', 'age': 'LE', 'status': 'approved', 'size': [960, 600], 'alt': self.ALT, 'layers': [
                    {'asset': 'BG-HILL'},
                    {'id': 'a', 'asset': 'POS-A-STAND', 'x': 300, 'y': 580, 'scale': 2},
                    {'asset': 'EXP-A-CALM', 'attach': {'to': 'a', 'point': 'face'}}]}}}

    def layers(self, art):
        return fot_art.pictures(art)['SCN-F08-LE-01']['layers']

    def test_layers_are_placed_by_anchor_scale_and_attachment(self):
        self.assertEqual(self.layers(self.art()), [
            ['backgrounds/hill.webp', 0, 0, 960, 600, 0],
            ['poses/a.webp', 200, 180, 200, 400, 0],        # the feet (50,200) stand on (300,580), twice the size
            ['expressions/calm.svg', 300, 240, 200, 400, 0]])  # its (10,10) sits on the face at (320,260)

    def test_a_flipped_character_takes_its_expression_with_it(self):
        art = self.art()
        art['scenes']['SCN-F08-LE-01']['layers'][1]['flip'] = True
        self.assertEqual([x[1:] for x in self.layers(art)[1:]], [[200, 180, 200, 400, 1], [100, 240, 200, 400, 1]])

    def test_only_whole_and_approved_pictures_reach_the_app(self):
        art = self.art()
        art['scenes']['SCN-F08-LE-01']['status'] = 'draft'
        self.assertEqual(fot_art.pictures(art), {})

        def spoil(change):
            art = self.art()
            change(art['assets'], art['scenes']['SCN-F08-LE-01'])
            with self.assertRaises(ValueError):
                fot_art.pictures(art)

        spoil(lambda a, s: a['BG-HILL'].update(status='draft'))
        spoil(lambda a, s: a['BG-HILL'].update(file='hill.png'))
        spoil(lambda a, s: a['BG-HILL'].update(file='../hill.svg'))
        spoil(lambda a, s: s.update(alt={'en': 'a'}))
        spoil(lambda a, s: s['layers'].append({'asset': 'OBJ-NONE'}))
        spoil(lambda a, s: s['layers'][2]['attach'].update(point='hand'))
        spoil(lambda a, s: s['layers'][1].update(attach={'to': 'a', 'point': 'face'}))

    def test_nothing_is_shown_while_nothing_is_approved(self):
        # The v49 art map approves nothing. Since the owner's approval in the v50 step (2026-12-28) the app shows three
        # pictures: tests/test_fot_art_pictures.py.
        with closing(sqlite3.connect(':memory:')) as db:
            db.executescript(children.SQL_49.read_text(encoding='utf-8'))
            files = children.render(db)
        self.assertNotIn('ministry/data/art.en.js', files)
        self.assertNotIn(b'"pictures"', files['ministry/data/course.js'])


if __name__ == '__main__':
    unittest.main()
