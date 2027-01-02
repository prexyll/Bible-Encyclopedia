"""The lesson editor of the administrator (schema v60): one save, one lesson, every earlier text kept."""
from pathlib import Path
import hashlib
import json
import shutil
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(ROOT / 'tools'), str(ROOT / 'tests')]
import admin_master  # noqa: E402
import fot_lesson_editor as editor  # noqa: E402
import fot_updates  # noqa: E402


def digest_of(db):
    tables = [t for t, in db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT IN ('canonical_verse','chapter') ORDER BY name")]
    return hashlib.sha256(repr([(t, sorted(map(repr, db.execute(f'SELECT * FROM {t}')))) for t in tables]).encode()).hexdigest()


class Editor(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.home = tempfile.TemporaryDirectory()
        cls.first = admin_master.build(Path(cls.home.name) / 'first.sqlite')

    @classmethod
    def tearDownClass(cls):
        cls.home.cleanup()

    def setUp(self):
        path = Path(self.home.name) / f'{self.id()}.sqlite'
        shutil.copyfile(self.first, path)
        self.db = editor.connect(path)
        self.addCleanup(self.db.close)

    def all(self):
        return {(kind, editor.key_of(kind, r)): editor.dump(r) for kind in editor.KINDS for r in editor.of_kind(self.db, kind)}

    def changed(self, before):
        after = self.all()
        return sorted(k for k in before.keys() | after.keys() if before.get(k) != after.get(k))

    def refused(self, text, *args, **more):
        before = digest_of(self.db)
        with self.assertRaises(editor.Problem) as error:
            editor.save(self.db, *args, **more)
        self.assertIn(text, str(error.exception))
        self.assertEqual(digest_of(self.db), before, 'a refused save changed the master')

    def test_step_60_only_adds_tables(self):
        self.assertEqual((fot_updates.STEPS[60], fot_updates.MAY_CHANGE[60]), (('fot_lessons_v60.sql',), ()))
        sql = (ROOT / 'tools/fot_lessons_v60.sql').read_text(encoding='utf-8')
        self.assertNotRegex(sql, r'(?m)^(UPDATE|DELETE|DROP|ALTER|INSERT)')

    def test_every_lesson_is_read_checked_and_written_back_word_for_word(self):
        before = self.all()
        self.assertGreater(len(before), 800)
        for kind in editor.KINDS:
            self.db.execute('BEGIN')
            self.db.execute('PRAGMA defer_foreign_keys=ON')
            for record in editor.of_kind(self.db, kind):
                with self.subTest(kind=kind, item=editor.key_of(kind, record)):
                    editor.check(self.db, kind, record)
                    self.assertEqual(editor.dump(editor.normal(self.db, kind, record, record)), editor.dump(record))
                    editor.write(self.db, kind, editor.key_of(kind, record), record)
            editor.validate_kind(self.db, kind)
            self.db.execute('COMMIT')
        self.assertEqual(self.changed(before), [])

    def test_the_owners_example(self):
        """Correct a paragraph, add a point, insert a verse, save once: only that lesson changes, and it can be put back."""
        for number in ('5', '110'):
            with self.subTest(number):
                before = self.all()
                opened = editor.open_lesson(self.db, 'lesson', number)
                old, new = opened['record'], json.loads(editor.dump(opened['record']))
                new[8][0][1] = 'A **corrected** sentence.'
                new[8].append(['A new teaching point', 'God is ~~faithful~~.', ['1 Corinthians 1:9', 'Lamentations 3:22-23'], []])
                saved = editor.save(self.db, 'lesson', number, new, opened['base'], note='Corrected')
                self.assertEqual(self.changed(before), [('lesson', number)])
                lesson = editor.read(self.db, 'lesson', number)
                self.assertEqual(lesson, saved['record'])
                self.assertEqual((lesson[3], lesson[5][-2:]), (len(set(lesson[6])), ['1 Corinthians', 'Lamentations'] if 'Lamentations' not in old[5] and '1 Corinthians' not in old[5] else lesson[5][-2:]))
                past = editor.history(self.db, 'lesson', number)
                self.assertEqual([(r['action'], r['note']) for r in past], [('edit', 'Corrected')])
                editor.restore(self.db, past[0]['id'])
                self.assertEqual(editor.read(self.db, 'lesson', number), old)
                self.assertEqual(self.changed(before), [])
                self.assertEqual([r['action'] for r in editor.history(self.db, 'lesson', number)], ['restore', 'edit'])
                # The restored text can itself be undone.
                editor.restore(self.db, past[0]['id'], 'after')
                self.assertEqual(editor.read(self.db, 'lesson', number), lesson)

    def test_the_books_of_the_first_lessons_follow_their_verses(self):
        lesson = editor.read(self.db, 'lesson', '5')
        lesson[8][0][2].append('Obadiah 1:21')
        editor.save(self.db, 'lesson', '5', lesson)
        self.assertIn([5, lesson[1], 1], editor.dataset(self.db, 'BOOKLESSONS')['Obadiah'])
        before = {k: editor.dump(v) for k, v in editor.dataset(self.db, 'BOOKLESSONS').items()}
        editor.save(self.db, 'lesson', '5', editor.read(self.db, 'lesson', '5'))
        self.assertEqual({k: editor.dump(v) for k, v in editor.dataset(self.db, 'BOOKLESSONS').items()}, before)

    def test_an_unchanged_save_writes_nothing(self):
        digest = digest_of(self.db)
        for kind in editor.KINDS:
            item = editor.key_of(kind, editor.of_kind(self.db, kind)[0])
            self.assertFalse(editor.save(self.db, kind, item, editor.read(self.db, kind, item))['changed'], kind)
        self.assertEqual(digest_of(self.db), digest)

    def test_each_kind_saves_and_goes_back(self):
        for kind, spec in editor.KINDS.items():
            with self.subTest(kind):
                before = self.all()
                record = editor.of_kind(self.db, kind)[0]
                item, new = editor.key_of(kind, record), json.loads(editor.dump(record))
                new[spec['title']] = new[spec['title']] + ' (corrected)'
                saved = editor.save(self.db, kind, item, new)
                self.assertEqual(self.changed(before), [(kind, item)])
                editor.restore(self.db, saved['revision'])
                self.assertEqual(self.changed(before), [])

    def test_what_is_wrong_is_named_and_nothing_is_saved(self):
        good = lambda: editor.read(self.db, 'lesson', '5')
        for text, change in (('is not in the King James Bible', lambda r: r[8][0][2].append('John 3:99')), ('not a Bible reference', lambda r: r[8][0][2].append('Jhon 3:16')),
                             ('is empty', lambda r: r.__setitem__(1, '  ')), ('no explanation and no Bible verse', lambda r: r[8].append(['Empty', '', [], []])),
                             ('is empty', lambda r: r[8].clear()), ('same number of cells', lambda r: r[8][0].__setitem__(3, [['a', 'b'], ['c']])),
                             ('Choose', lambda r: r.__setitem__(2, 'nothing')), ('already has the title', lambda r: r.__setitem__(1, editor.read(self.db, 'lesson', '6')[1])),
                             ('number of a lesson', lambda r: r.__setitem__(0, 6))):
            with self.subTest(text):
                record = good()
                change(record)
                self.refused(text, 'lesson', '5', record)
        self.refused('saved somewhere else', 'lesson', '5', good(), base='0' * 16)
        self.refused('two chapters', 'bcad', '1', {**editor.read(self.db, 'bcad', '1'), 'refs': ['John 1:19-2:2']})
        step = editor.read(self.db, 'disciple', '1')
        step['duties'][0]['refs'] = []
        if step['duties'][0]['kind'] != 'practice':
            self.refused('needs a Bible verse', 'disciple', '1', step)

    def test_a_failure_while_saving_leaves_nothing_half_done(self):
        write = editor.write
        try:
            def breaks(db, kind, item, record):
                write(db, kind, item, record)
                raise ValueError('the disk is full')
            editor.write = breaks
            record = editor.read(self.db, 'jesus', '3')
            record['t'] = 'Changed'
            self.refused('nothing was saved', 'jesus', '3', record)
        finally:
            editor.write = write

    def test_a_revision_cannot_be_changed_or_removed(self):
        record = editor.read(self.db, 'lesson', '5')
        record[1] += ' (new)'
        editor.save(self.db, 'lesson', '5', record)
        for sql in ('DELETE FROM lesson_revision', "UPDATE lesson_revision SET note='x'"):
            with self.assertRaises(Exception):
                self.db.execute(sql)

    def test_add_and_remove_a_lesson(self):
        top = max(int(n) for n, *_ in editor.listing(self.db)['lesson'])
        before, files = self.all(), [editor.render(self.db, a) for a in (editor.LESSONS, editor.CURRICULUM)]
        record = [0, 'A new lesson', 'salvation', 0, 0, [], [], 'The opening.', [['First', 'Words.', ['John 3:16'], []]]]
        added = editor.save(self.db, 'lesson', '', record)
        number = str(top + 1)  # the next one after the last lesson of the app
        self.assertEqual(added['item'], number)
        self.assertEqual(editor.read(self.db, 'lesson', number)[3:7], [1, 0, ['John'], ['John 3:16']])
        self.assertEqual(self.changed(before), [('lesson', number)])
        with self.assertRaises(editor.Conflict):
            editor.delete(self.db, 'lesson', number, 'x')
        editor.delete(self.db, 'lesson', number, added['base'])
        self.assertEqual(self.changed(before), [])
        self.assertEqual(editor.render(self.db, editor.LESSONS), files[0])
        # A number is never used again: a kept link or a saved note could point to the old lesson.
        self.assertEqual(editor.save(self.db, 'lesson', '', record)['item'], str(top + 2))

    def test_an_english_hymn_is_added_changed_and_removed(self):
        before, file = self.all(), editor.render(self.db, 'data/fot-english-hymns.js')
        hymn = {'title': 'A New Hymn', 'author': 'A Writer', 'year': 1850, 'category': 'Praise', 'refs': 'Psalm 100:1', 'source': 'An old book', 'rightsNote': 'Written before 1930.',
                'textCheck': 'Checked with the book.', 'parts': [['v', 'One\nTwo'], ['c', 'Sing'], ['v', 'Three'], ['c', 'Sing ']], 'order': [0, 1, 2, 3]}
        added = editor.save(self.db, 'hymn', '', hymn)
        self.assertEqual((added['item'], added['record']['order'], len(added['record']['parts'])), ('E293', [0, 1, 2, 1], 3))
        self.assertEqual(self.changed(before), [('hymn', 'E293')])
        self.refused('must be a year', 'hymn', 'E293', {**added['record'], 'year': 1999})
        self.refused('is empty', 'hymn', 'E293', {**added['record'], 'rightsNote': ''})
        editor.delete(self.db, 'hymn', 'E293', added['base'])
        self.assertEqual(editor.render(self.db, 'data/fot-english-hymns.js'), file)
        old = editor.read(self.db, 'hymn', 'E100')
        gone = editor.delete(self.db, 'hymn', 'E100', editor.fingerprint(old))
        editor.validate_kind(self.db, 'hymn')
        self.assertEqual(self.changed(before), [('hymn', 'E100')], 'the other hymns keep their numbers')
        editor.restore(self.db, gone['revision'])
        self.assertEqual(self.changed(before), [])

    def test_a_removed_lesson_comes_back(self):
        free = next(str(n) for n in range(102, 0, -1) if not editor.used_by(self.db, n))
        files = editor.render(self.db, editor.LESSONS)
        gone = editor.delete(self.db, 'lesson', free, editor.fingerprint(editor.read(self.db, 'lesson', free)))
        self.assertFalse(editor.exists(self.db, 'lesson', free))
        editor.restore(self.db, gone['revision'])
        self.assertEqual(editor.render(self.db, editor.LESSONS), files)

    def test_a_lesson_in_use_stays(self):
        used = next(n for n in range(1, 130) if editor.used_by(self.db, n))
        with self.assertRaisesRegex(editor.Problem, 'so it stays'):
            editor.delete(self.db, 'lesson', str(used), editor.fingerprint(editor.read(self.db, 'lesson', str(used))))
        self.assertTrue(editor.exists(self.db, 'lesson', str(used)))

    def test_the_study_about_the_wine_stays_behind_its_part(self):
        after = lambda: self.db.execute('SELECT after_block FROM related_study').fetchone()[0]
        lesson = editor.read(self.db, 'jesus', '8')
        at, words = after(), lesson['blocks'][after()]
        lesson['blocks'].insert(1, ['text', 0, 'A new paragraph near the start.'])
        editor.save(self.db, 'jesus', '8', lesson)
        self.assertEqual(after(), at + 1)
        self.assertEqual(editor.read(self.db, 'jesus', '8')['blocks'][after()], words)

    def test_the_same_event_lines_name_only_gospels_that_are_read_there(self):
        item = next(x for x in editor.of_kind(self.db, 'jesus') if x['events'])
        key, rows = next(iter(item['events'].items()))
        self.assertEqual(editor.events(item), item['events'])
        end = next((i for i in range(int(key) + 1, len(item['blocks'])) if item['blocks'][i][0] == 'heading' and item['blocks'][i][1] < 3), len(item['blocks']))
        item['blocks'] = [b for i, b in enumerate(item['blocks']) if not (int(key) < i < end and b[0] == 'passage')]
        self.assertNotIn(key, editor.events(item))

    # ---------- Tagalog and Cebuano ----------

    def test_a_translation_keeps_the_english_verses_and_order(self):
        words = editor.read(self.db, 'lesson', '5')
        words[1], words[8][0][0], words[8][0][1], words[8][0][2] = 'Pamagat', 'Unang punto', 'Mga salita.', ['John 1:1']
        before = self.all()
        saved = editor.save(self.db, 'lesson', '5', words, language='tl')
        self.assertEqual(self.changed(before), [], 'the English changed')
        self.assertEqual(saved['record'][8][0][2], editor.read(self.db, 'lesson', '5')[8][0][2])
        files = editor.render_words(self.db)
        self.assertEqual(list(files), ['data/lessons.tl.js'])
        text = files['data/lessons.tl.js'].decode()
        self.assertEqual(json.loads(text[text.index(']=') + 2:-2])['5']['x'][1], 'Pamagat')

    def test_an_english_change_holds_its_translation_back_until_it_is_checked(self):
        for kind, item in (('lesson', '5'), ('topic', 'seven-feasts')):
            with self.subTest(kind):
                title = editor.KINDS[kind]['title']
                words = editor.open_lesson(self.db, kind, item, 'tl')
                words['record'][title] = 'Pamagat'
                editor.save(self.db, kind, item, words['record'], words['base'], 'tl', status='reviewed')
                state = lambda: editor.open_lesson(self.db, kind, item)['words'].get('tl')
                self.assertEqual(state(), 'reviewed')
                english = editor.read(self.db, kind, item)
                english[title] += '!'  # a small correction
                editor.save(self.db, kind, item, english, words_still_right=True)
                self.assertEqual(state(), 'reviewed')
                english = editor.read(self.db, kind, item)
                if kind == 'lesson':
                    english[8].insert(0, ['A new first point', 'New.', ['John 3:16'], []])
                else:
                    english['blocks'].insert(1, ['text', 0, 'A new paragraph.'])
                result = editor.save(self.db, kind, item, english)
                self.assertIn('tl', result['old_words'])
                self.assertEqual(state(), 'old')
                from fot_translations import lessons as shown
                self.assertFalse('data/lessons.tl.js' in editor.render_words(self.db) if kind == 'lesson' else item in shown(self.db, 'tl'), 'old words would be shown')
                # The words moved with their parts; the new part waits in English.
                carried = editor.open_lesson(self.db, kind, item, 'tl')
                self.assertEqual(carried['record'][title], 'Pamagat')
                part = (lambda r: r[8]) if kind == 'lesson' else (lambda r: r['blocks'])
                self.assertEqual(part(carried['record'])[0 if kind == 'lesson' else 1], part(english)[0 if kind == 'lesson' else 1])
                editor.save(self.db, kind, item, carried['record'], carried['base'], 'tl', status='draft')
                self.assertEqual(state(), 'draft')

    def test_the_approved_topic_translations_move_with_an_edit(self):
        old = editor.translation(self.db, 'topic', 'seven-feasts', 'ceb')[2]
        english = editor.read(self.db, 'topic', 'seven-feasts')
        english['blocks'].insert(2, ['text', 0, 'A new paragraph.'])
        editor.save(self.db, 'topic', 'seven-feasts', english)
        new = editor.translation(self.db, 'topic', 'seven-feasts', 'ceb')[2]
        self.assertEqual(new['blocks'][:2] + new['blocks'][3:], old['blocks'])

    # ---------- the app's files ----------

    def site(self):
        site = Path(self.home.name) / f'{self.id()}-site'
        (site / 'data').mkdir(parents=True)
        for f in {a for kind in editor.KINDS for a, _ in editor.assets(kind)} | {'index.html', 'sw.js', 'data/topic-lessons.tl.js', 'data/topic-lessons.ceb.js'}:
            (site / f).write_bytes((ROOT / f).read_bytes().replace(b'\r\n', b'\n'))
        return site

    def test_the_app_files_change_only_in_the_saved_lesson(self):
        site = self.site()
        every = {(kind, editor.key_of(kind, r), 'en') for kind in editor.KINDS for r in editor.of_kind(self.db, kind)[:3]}
        self.assertEqual(editor.update_files(self.db, site, every), [], 'an unchanged lesson changed its file')
        for kind in editor.KINDS:
            with self.subTest(kind):
                spec, record = editor.KINDS[kind], editor.of_kind(self.db, kind)[0]
                item = editor.key_of(kind, record)
                asset, name = editor.place(kind, item)
                old = (site / asset).read_text(encoding='utf-8')
                new = json.loads(editor.dump(record))
                new[spec['title']] += ' ✎'
                editor.save(self.db, kind, item, new)
                changed = editor.update_files(self.db, site, {(kind, item, 'en')})
                self.assertEqual(changed, [asset])
                text = (site / asset).read_text(encoding='utf-8')
                read = lambda t: {editor.key_of(kind, r): r for r in editor.records(kind, editor.spans(t)[name][0])}
                a, b = read(old), read(text)
                self.assertEqual([k for k in b if a[k] != b[k]], [item])
                self.assertEqual(b[item], editor.read(self.db, kind, item))

    def test_a_new_lesson_and_a_new_translation_reach_the_app(self):
        site = self.site()
        item = editor.save(self.db, 'lesson', '', [0, 'A new lesson', 'salvation', 0, 0, [], [], 'The opening.', [['First', 'Words.', ['John 3:16'], []]]])['item']
        words = editor.read(self.db, 'lesson', item)
        words[1] = 'Bagong leksyon'
        editor.save(self.db, 'lesson', item, words, language='tl')
        self.assertEqual(editor.update_files(self.db, site, {('lesson', item, 'en'), ('lesson', item, 'tl')}), ['data/curriculum-lessons.js', 'data/lessons.tl.js', 'index.html', 'sw.js'])
        later = (site / 'index.html').read_text(encoding='utf-8').split('<template id="later">')[1]
        self.assertRegex(later, r'<script src="data/lessons\.tl\.js\?v=\d+"></script>')
        editor.delete(self.db, 'lesson', item, editor.fingerprint(editor.read(self.db, 'lesson', item)))
        editor.update_files(self.db, site, {('lesson', item, 'en'), ('lesson', item, 'tl')})
        for f in ('data/curriculum-lessons.js', 'index.html', 'sw.js'):
            self.assertEqual((site / f).read_bytes(), (ROOT / f).read_bytes().replace(b'\r\n', b'\n'), f)
        self.assertFalse((site / 'data/lessons.tl.js').exists())


if __name__ == '__main__':
    unittest.main()
