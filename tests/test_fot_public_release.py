"""The public package holds no draft of the ministry, and the check finds one that was put there."""
import hashlib
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import fot_children  # noqa: E402
import public_release  # noqa: E402

# As if the owner had approved two lessons, one of them in Tagalog, and a few activities.
SOME = frozenset({('F08', 'LE', 'en'), ('F08', 'BA', 'en'), ('F08', 'LE', 'tl'), ('RID-01', 'en'), ('RID-02', 'en'), ('RID-01', 'tl')})


class PublicRelease(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.work = Path(tempfile.mkdtemp())
        cls.addClassCleanup(shutil.rmtree, cls.work)
        cls.today = public_release.build(cls.work / 'today')
        cls.some = public_release.build(cls.work / 'some', SOME)

    def files(self, folder):
        return {p.relative_to(folder).as_posix() for p in folder.rglob('*') if p.is_file()}

    def test_today_nothing_of_the_ministry_is_in_the_package(self):
        self.assertEqual(fot_children.APPROVED, frozenset(), 'something is approved now: change this test with it')
        files = self.files(self.today)
        self.assertEqual([f for f in files if f.startswith(('ministry', 'content-review', 'docs', 'tests', 'tools', 'db'))], [])
        self.assertEqual([f for f in files if f.endswith(('.sql', '.md', '.py', '.sqlite', '.txt', '.csv'))], [])
        menus = (self.today / 'js/menus.js').read_text(encoding='utf-8')
        self.assertNotIn('teach/children', menus)
        self.assertNotIn('Children', menus)
        self.assertIn("href:'#/hymnal'", menus)

    def test_every_other_file_of_the_app_is_the_one_in_the_repository(self):
        for path in self.files(self.today) - {'js/menus.js', 'offline-manifest.json'}:
            self.assertEqual((self.today / path).read_bytes(), (ROOT / path).read_bytes(), path)
        listed = json.loads((self.today / 'offline-manifest.json').read_text(encoding='utf-8'))
        for url, *_ in listed['shell'] + listed['library']:
            self.assertTrue((self.today / url.split('?')[0]).exists(), url)

    def test_only_what_is_approved_is_in_the_package(self):
        data = {f.removeprefix('ministry/data/') for f in self.files(self.some) if f.startswith('ministry/data/')}
        self.assertEqual({f for f in data if '-' in f}, {'LE-F08.en.js', 'BA-F08.en.js', 'LE-F08.tl.js'})
        self.assertEqual([f for f in data if '.ceb.' in f], [], 'no Cebuano is approved')
        course = public_release.script_value((self.some / 'ministry/data/course.js').read_text(encoding='utf-8'))
        self.assertEqual(course['ready'], {'LE-F08': ['en', 'tl'], 'BA-F08': ['en']})
        self.assertEqual(course['langs'], ['en', 'tl'])
        self.assertEqual([x['id'] for x in course['lessons']], ['F08'])
        self.assertEqual(course['lessons'][0]['title']['ceb'], course['lessons'][0]['title']['en'])
        more = lambda lang: public_release.script_value((self.some / f'ministry/data/more.{lang}.js').read_text(encoding='utf-8'))
        self.assertEqual([[x['id'] for x in more(lang)['riddles']] for lang in ('en', 'tl')], [['RID-01', 'RID-02'], ['RID-01']])
        self.assertEqual(more('en')['terms'], [])

    def art_lists(self, folder):
        return {f: public_release.script_value((folder / f).read_text(encoding='utf-8')) for f in self.files(folder) if public_release.ART_LIST.fullmatch(f)}

    def test_only_pictures_of_approved_lessons_are_in_the_package(self):
        lists = self.art_lists(self.some)
        self.assertEqual({f for f in lists if '.tl.' in f or '.ceb.' in f}, set(), 'no native reader has checked those words')
        scenes = [x for f, value in lists.items() if '/art' in f for x in value.values() if 'lesson' in x]
        self.assertTrue(scenes)
        self.assertEqual({x['lesson'] for x in scenes}, {'F08'})
        self.assertLessEqual({age for x in scenes for age in x.get('ages', [x.get('age')])}, {'LE', 'BA'})
        for x in scenes:
            if isinstance(x['alt'], dict):
                self.assertEqual(len(set(x['alt'].values())), 1, 'an unchecked description is in English')
        self.assertEqual([x for f, value in lists.items() if '/coloring' in f for x in value if x != 'F08'], [])
        named = {name for f in lists for name in public_release.art_names((self.some / f).read_text(encoding='utf-8'))}
        held = {f.removeprefix('ministry/art/') for f in self.files(self.some) if f.startswith('ministry/art/')}
        self.assertEqual(held, named)
        self.assertIn('storybook/scenes/SCN-F08-LE-01.webp', held)
        good = public_release.approved_art()
        for name in held:
            self.assertEqual(hashlib.sha256((self.some / 'ministry/art' / name).read_bytes()).hexdigest(), good[name])

    def test_a_picture_is_approved_only_with_its_record_and_its_bytes(self):
        def asset(status='approved', file='a.webp', sha='1' * 64):
            return {'status': status, 'file': file, 'profiles': {'lesson': {'src': file, 'sha256': sha}, 'projection': {'src': 'a.projection.webp', 'sha256': '2' * 64}}}
        approve = lambda assets, listed: public_release.approved_art({'assets': dict(enumerate(assets))}, listed)
        self.assertEqual(approve([asset()], {'a.webp': '1' * 64}), {'a.webp': '1' * 64})
        self.assertEqual(approve([asset()], {'a.webp': '3' * 64}), {}, 'other bytes than the owner approved')
        self.assertEqual(approve([asset()], {}), {}, 'not in the list of approvals')
        self.assertEqual(approve([asset('draft')], {'a.webp': '1' * 64}), {}, 'the record is a draft')
        self.assertEqual(approve([asset(), asset('draft')], {'a.webp': '1' * 64}), {}, 'one of two records is a draft')
        self.assertEqual(approve([dict(asset(), profiles={})], {'a.webp': '1' * 64}), {}, 'no hash in the record')
        for name in public_release.approved_art():
            self.assertNotIn('projection', name)

    def test_pictures_follow_the_lessons_the_owner_approved(self):
        lessons = {('J01', 'LE', 'en'), ('J02', 'BA', 'en')}
        art = {'SCN-J01-LE-01': {'lesson': 'J01', 'ages': ['LE', 'BA', 'RT']}, 'SCN-J03-LE-01': {'lesson': 'J03', 'ages': ['LE']}, 'CHR-PAUL': {}, 'CHR-RUTH': {}}
        shown = public_release.shown_art('art', art, lessons, {('WHO-PAUL', 'en')})
        self.assertEqual(shown, {'SCN-J01-LE-01': {'lesson': 'J01', 'ages': ['LE']}, 'CHR-PAUL': {}})
        self.assertEqual(public_release.shown_art('coloring', {'J01': [{'ages': ['LE']}, {'ages': ['BA', 'RT']}], 'J02': [{}], 'J03': [{}]}, lessons, ()), {'J01': [{'ages': ['LE']}], 'J02': [{}]})
        waits = {'assets': {'A': {'status': 'review', 'file': 'new.webp'}, 'B': {'status': 'approved', 'file': 'old.webp'}}}
        two = {'J01': [{'file': 'old.webp'}, {'file': 'new.webp'}], 'J02': [{'file': 'new.webp'}]}
        self.assertEqual(public_release.without_waiting('coloring', two, waits), {'J01': [{'file': 'old.webp'}], 'J02': []})
        self.assertEqual(public_release.without_waiting('art', {'X': {'layers': [['new.webp', 0]]}, 'Y': {'layers': [['old.webp', 0]]}}, waits), {'Y': {'layers': [['old.webp', 0]]}})
        self.assertEqual(public_release.shown_art('cards', [1], {('J02', 'BA', 'en')}, ()), [])
        record = {'status': 'approved', 'review': {'en': 'checked against the KJV', 'tl': 'native review pending', 'ceb': 'checked by a native reader'}}
        self.assertEqual([public_release.described('X', record, lang, ()) for lang in ('en', 'tl', 'ceb')], [True, False, True])

    def test_a_changed_or_unapproved_picture_is_found(self):
        folder = self.some / 'ministry/art'
        picture = folder / 'storybook/scenes/SCN-F08-LE-01.webp'
        good = picture.read_bytes()
        picture.write_bytes(good + b'0')
        self.assertTrue(any('not the bytes' in x for x in public_release.leaks(self.some, SOME)))
        picture.write_bytes(good)
        copies = ('storybook/scenes/SCN-F08-LE-01.projection.webp', 'storybook/scenes/SCN-F10-RT-01.webp', 'data/library.js')
        for name in copies:  # a projector copy, an approved picture of a lesson that is not, the review library
            (folder / name).parent.mkdir(exist_ok=True)
            (folder / name).write_bytes(good)
            self.assertTrue(any(name in x for x in public_release.leaks(self.some, SOME)), name)
            (folder / name).unlink()
        (folder / 'data').rmdir()
        path = next(self.some / f for f in self.art_lists(self.some) if '/art' in f)
        text = path.read_text(encoding='utf-8')
        path.write_text(text.replace('"lesson":"F08"', '"lesson":"F10"'), encoding='utf-8')
        self.assertTrue(any('lesson or activity that is not approved' in x for x in public_release.leaks(self.some, SOME)))
        path.write_text(text, encoding='utf-8')
        self.assertEqual(public_release.leaks(self.some, SOME), [])

    def test_a_translation_needs_its_english_lesson(self):
        with self.assertRaisesRegex(SystemExit, 'English lesson must be approved'):
            public_release.ministry_files({('F08', 'LE', 'tl')})

    def test_a_draft_put_in_the_package_is_found(self):
        lesson = (ROOT / 'ministry/data/RT-R16.en.js').read_text(encoding='utf-8')
        body = public_release.script_value(lesson)
        plants = {
            'a lesson file': ('ministry/data/RT-R16.en.js', lesson),
            'the same lesson marked approved': ('ministry/data/RT-R16.en.js', lesson.replace('"status":"draft"', '"status":"approved"')),
            'a translation': ('ministry/data/BA-F08.ceb.js', (ROOT / 'ministry/data/BA-F08.ceb.js').read_text(encoding='utf-8')),
            'a draft picture': ('ministry/art/scenes/SCN-F09-LE-01.webp', 'RIFF'),
            'its words in another file': ('js/extra.js', f'const x = {json.dumps(next(text for kind, text in body["explanation"] if kind == "p"), ensure_ascii=False)};'),
            'a picture for review': ('docs/children-youth-ministry/graphics-production/corrections/SCN-T26-ART.webp', 'RIFF'),
            'a test': ('tests/x.mjs', '//'), 'a tool': ('tools/x.py', '#'), 'a sheet of pictures': ('sheets/f11-r12-for-approval.jpg', 'x'), 'a drawing': ('icon2.psd', 'x'),
            'a source file': ('content-review/children-youth/RT-R16.en.txt', 'title: x'),
            'the database step': ('tools/fot_children_v49.sql', '-- x'),
        }
        for base, approved in ((self.today, frozenset()), (self.some, SOME)):
            self.assertEqual(public_release.leaks(base, approved), [])
            for what, (path, text) in plants.items():
                target = base / path
                self.assertFalse(target.exists(), path)
                fresh = [p for p in target.parents if not p.exists()]
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(text, encoding='utf-8')
                try:
                    self.assertTrue(public_release.leaks(base, approved), what)
                finally:
                    target.unlink()
                    for p in fresh:
                        p.rmdir()

    def test_a_draft_title_or_entry_is_found(self):
        course = self.some / 'ministry/data/course.js'
        good = course.read_text(encoding='utf-8')
        value = public_release.script_value(good)
        for change in (lambda c: c['ready'].update({'RT-R16': ['en']}),
                       lambda c: c['lessons'].append({'id': 'R16', 'title': {'en': 'x', 'tl': 'x', 'ceb': 'x'}}),
                       lambda c: c['lessons'][0]['title'].update(ceb='Ang Gasa')):
            changed = json.loads(json.dumps(value))
            change(changed)
            course.write_text(f'FOTChildren.add("course",{json.dumps(changed)});', encoding='utf-8')
            self.assertTrue(public_release.leaks(self.some, SOME))
        course.write_text(good, encoding='utf-8')
        menus = self.today / 'js/menus.js'
        good = menus.read_text(encoding='utf-8')
        menus.write_text((ROOT / 'js/menus.js').read_text(encoding='utf-8'), encoding='utf-8')
        self.assertTrue(public_release.leaks(self.today, frozenset()), 'an entry that leads to nothing')
        menus.write_text(good, encoding='utf-8')


    def test_every_program_file_of_the_ministry_is_known(self):
        """Regression: the owner's desktop build (tools/fot_master.py) left out two of them, so activities did not open there."""
        master = (ROOT / 'tools/fot_master.py').read_text(encoding='utf-8')
        words = [f'{name}.{lang}' for name in ('ui', 'guide') for lang in ('en', 'tl', 'ceb')]
        names = sorted(p.stem for p in (ROOT / 'ministry').glob('*.js'))
        self.assertEqual(names, sorted([*public_release.PROGRAM, *words]))
        self.assertIn('"ministry/ministry.css"', master)
        for name in names:
            self.assertIn(f'"ministry/{name}.js"', master)


if __name__ == '__main__':
    unittest.main()
