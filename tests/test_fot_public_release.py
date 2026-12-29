"""The public package holds no draft of the ministry, and the check finds one that was put there."""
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
        # The approved picture of that lesson comes with it; its descriptions in other languages are not approved.
        art = public_release.script_value((self.some / 'ministry/data/art.js').read_text(encoding='utf-8'))
        self.assertEqual(list(art), ['SCN-F08-LE-01'])
        self.assertEqual(len(set(art['SCN-F08-LE-01']['alt'].values())), 1)
        self.assertEqual([f for f in self.files(self.some) if f.startswith('ministry/art/')], ['ministry/art/storybook/scenes/SCN-F08-LE-01.webp'])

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
        names = sorted(p.stem for p in (ROOT / 'ministry').glob('*.js'))
        self.assertEqual(names, sorted(public_release.PROGRAM))
        for name in names:
            self.assertIn(f'"ministry/{name}.js"', master)


if __name__ == '__main__':
    unittest.main()
