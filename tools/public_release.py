"""Builds the folder that may go to the public: the app, and of the ministry only what the owner has approved.

    python3 tools/public_release.py OUT            # makes the folder OUT (it must not exist) and checks it
    python3 tools/public_release.py --check OUT    # only checks a folder

A draft is not hidden or labelled here: its file is not in the folder. What is approved is written in one place,
APPROVED in tools/fot_children.py. While that is empty, the package has no ministry folder and no Teach entry for it.

- Only the kinds of files the app runs on are copied (SITE). Sources, tests, tools, documents and SQL steps never are.
- The ministry's files are not copied. They are made again from approved rows only, so that lists, titles, quizzes and
  activities hold no draft either. Without an approved translation, a title or picture description is in English.
- A picture goes in only when the SQLite record says it is approved, its bytes are the ones the owner approved (SHA-256,
  in the record and in the artwork session's approvals.csv), and an approved lesson or activity uses it. A changed picture
  is a draft again. Review copies, projector copies and corrections that still wait are never taken.
- Afterwards leaks() reads the finished folder from the start and compares it with every draft source. If one draft
  sentence, title or picture is found, the folder is deleted and the command fails.

Nothing is published, pushed or deployed. See docs/children-youth-ministry/PUBLIC-RELEASE.md.
"""
import argparse
import csv
import functools
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
import fot_children  # noqa: E402

LANGS, AGES = ('en', 'tl', 'ceb'), ('LE', 'BA', 'RT')
# The public app, as it is on the site today, without its ministry.
SITE = re.compile(r'\.nojekyll|(?:index|fot-live|hymnal-review|media-review|protected-hymnal-setup)\.html|sw\.js|icon\.svg|manifest\.webmanifest'
                  r'|offline-manifest\.json|icons/[\w-]+\.png|css/[\w-]+\.css|css/fonts/[\w.-]+\.(?:woff2|txt)|js/(?:generated/)?[\w-]+(?:\.(?:tl|ceb))?\.js|data/(?:[\w-]+/)*[\w-]+(?:\.(?:tl|ceb))?\.js')
PROGRAM = ('view', 'pack', 'home', 'icons', 'games', 'games-more', 'scenes', 'stage', 'classroom')
MARKED = re.compile(r'[ \t]*/\* ministry(?:: [^*]*)? \*/\n.*?/\* end ministry \*/\n', re.S)
PUBLISHED = 'origin/main'
# The owner's approval of each picture file: written by graphics-production/engine/approval.py on the artwork branch.
APPROVALS = [ROOT / 'docs/children-youth-ministry' / folder / 'approvals.csv' for folder in ('graphics-production', 'artwork-expansion')]
# Approved before that list was made (tools/fot_art_v50.sql); their hashes are in the SQLite record only.
EARLIER = frozenset(f'storybook/scenes/{key}.webp' for key in ('SCN-F08-LE-01', 'SCN-F10-RT-01', 'SCN-F12-BA-01'))
# The lists of pictures: art.js (all languages in one), or art.en.js, cards.en.js and coloring.en.js for each language.
ART_LIST = re.compile(r'ministry/data/(art|cards|coloring)(?:\.(\w+))?\.js')
SENTENCE = 25  # shorter pieces ("Read the verse again.") are also found in approved text


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def script_value(text):
    """The object or list in FOTChildren.add("name",…);"""
    return json.loads(text[text.index(',', text.index('FOTChildren.add(')) + 1:text.rindex(')')])


@functools.lru_cache
def art_registry():
    with fot_children.memory_database() as db:
        return json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0]).get('art', {})


def approved_art(art=None, listed=None):
    """{file: SHA-256} of the pictures the owner approved: the SQLite record and the approval list must agree."""
    art = art_registry() if art is None else art
    if listed is None:
        listed = {}
        for path in APPROVALS:
            if path.exists():
                with path.open(newline='', encoding='utf-8') as f:
                    listed.update({row['File']: row['SHA-256'] for row in csv.DictReader(f)})
    out, refused = {}, set()
    for asset in art.get('assets', {}).values():
        file = asset.get('file')
        if not file:
            continue
        recorded = {p.get('sha256') for p in asset.get('profiles', {}).values() if p.get('src') == file}
        good = asset['status'] == 'approved' and len(recorded) == 1 and (listed[file] in recorded if file in listed else file in EARLIER)
        out.update({file: recorded.pop()} if good else {})
        refused.update(() if good else (file,))
    return {file: sha for file, sha in out.items() if file not in refused}


def described(key, record, lang, approved):
    """May the words of this picture be public in this language? English with its picture; a translation after a native reader."""
    return record.get('status') == 'approved' and (lang == 'en' or (key, lang) in approved or str((record.get('review') or {}).get(lang, '')).startswith('checked'))


def shown_art(kind, value, lessons, approved):
    """One list of pictures with only what belongs to approved lessons and activities."""
    if kind == 'cards':  # for the games of the youngest
        return value if any(age == 'LE' for _, age, _ in lessons) else []
    if kind == 'coloring':
        mine = {lesson: [x for x in many if any((lesson, age, 'en') in lessons for age in x.get('ages', AGES))] for lesson, many in value.items()}
        return {lesson: many for lesson, many in mine.items() if many}
    out = {}
    for key, picture in value.items():
        if 'lesson' not in picture:  # a portrait: the answer of a Who Am I? question
            if (key.replace('CHR-', 'WHO-'), 'en') in approved:
                out[key] = picture
        elif 'ages' in picture:
            ages = [age for age in picture['ages'] if (picture['lesson'], age, 'en') in lessons]
            if ages:
                out[key] = dict(picture, ages=ages)
        elif (picture['lesson'], picture['age'], 'en') in lessons:
            out[key] = picture
    return out


def without_waiting(kind, value, art=None):
    """The same list without the pictures that still wait for the owner's review (status 'review')."""
    waiting = {a['file'] for a in (art or art_registry()).get('assets', {}).values() if a.get('status') == 'review'}
    good = lambda x: not waiting.intersection(art_names(fot_children.dump(x)))
    if kind == 'cards':
        return [x for x in value if good(x)]
    if kind == 'coloring':
        return {lesson: [x for x in many if good(x)] for lesson, many in value.items()}
    return {key: x for key, x in value.items() if good(x)}


def art_names(text):
    return re.findall(r'"([^" ]+\.(?:webp|svg|png|jpe?g))"', text)


@functools.lru_cache
def sources():
    return fot_children.lessons()


def ministry_files(approved):
    """{path: bytes} of the ministry with only what is approved; {} when no lesson is."""
    drafts = sources()
    lessons = {x for x in approved if len(x) == 3}
    require(lessons <= set(drafts), f'Approved, but not written: {sorted(lessons - set(drafts))}')
    for lesson, age, lang in sorted(lessons):
        require((lesson, age, 'en') in lessons, f'{age}-{lesson}: the English lesson must be approved before its {lang} translation')
    if not lessons:
        return {}
    langs, out, course = [x for x in LANGS if any(lang == x for *_, lang in lessons)], {}, None
    for lang in langs:
        with fot_children.memory_database() as db:
            db.executemany("UPDATE children_lesson SET status='approved' WHERE lesson=? AND age=? AND lang=?", sorted(lessons))
            db.execute("DELETE FROM children_lesson WHERE status<>'approved'")
            for item, in db.execute('SELECT id FROM children_bank').fetchall():
                if (item, lang) in approved:
                    db.execute("UPDATE children_bank SET status='approved' WHERE id=?", (item,))
                else:
                    db.execute('DELETE FROM children_bank WHERE id=?', (item,))
            made = fot_children.render(db)
        for path, raw in made.items():
            if re.fullmatch(rf'ministry/data/[\w.-]+\.{lang}\.js', path) and not ART_LIST.fullmatch(path):
                text = raw.decode('utf-8')
                # Links from activity content to a lesson that is not in the package would lead nowhere.
                out[path] = text.encode('utf-8')
        course = made
    head, _, body = course['ministry/data/course.js'].decode('utf-8').partition('FOTChildren.add(')
    value = script_value('FOTChildren.add(' + body)
    english = lambda title, ok: {lang: title[lang if ok(lang) else 'en'] for lang in LANGS}
    value['lessons'] = [dict(x, title=english(x['title'], lambda lang: any((x['id'], age, lang) in lessons for age in AGES)))
                        for x in value['lessons'] if any(key.endswith('-' + x['id']) for key in value['ready'])]
    for key in ('ages', 'levels'):
        value[key] = [dict(x, title=english(x['title'], langs.__contains__)) for x in value[key]]
    value['langs'] = langs
    # Approved pictures of approved lessons, and the portraits of approved Who Am I? answers.
    named = {'art': 'pictures'}
    for kind in ('art', 'cards', 'coloring'):
        value.pop(named.get(kind, kind), None)
    good, records = approved_art(), {**art_registry().get('assets', {}), **art_registry().get('scenes', {})}
    for path, raw in sorted(course.items()):
        found = ART_LIST.fullmatch(path)
        if not found or (found[2] or 'en') not in langs:
            continue
        kind, lang = found.groups()
        shown = shown_art(kind, without_waiting(kind, script_value(raw.decode('utf-8'))), lessons, approved)
        if not shown:
            continue
        if kind == 'art' and not lang:
            shown = {key: dict(x, alt=english(x['alt'], lambda k, key=key: described(key, records[key], k, approved))) for key, x in shown.items()}
        text = head + f'FOTChildren.add("{path[14:-3]}",{fot_children.dump(shown)});\n'
        for name in art_names(text):
            require(name in good, f'{name}: {path} shows it, and its approval is missing or is for other bytes')
            out['ministry/art/' + name] = (ROOT / 'ministry/art' / name).read_bytes()
            require(hashlib.sha256(out['ministry/art/' + name]).hexdigest() == good[name], f'{name}: the file is not the one the owner approved')
        out[path] = text.encode('utf-8')
        if kind == 'coloring':
            value[kind] = sorted(shown)
        elif lang:
            value.setdefault(named.get(kind, kind), []).append(lang)
        else:
            value['pictures'] = True
    out['ministry/data/course.js'] = (head + f'FOTChildren.add("course",{fot_children.dump(value)});\n').encode('utf-8')
    for name in PROGRAM:
        out[f'ministry/{name}.js'] = (ROOT / 'ministry' / f'{name}.js').read_bytes()
    out['ministry/ministry.css'] = (ROOT / 'ministry/ministry.css').read_bytes()
    # The interface words of a language are English until its native reader has checked them: ('ui', lang) in APPROVED.
    for lang in langs:
        shown = lang if lang == 'en' or ('ui', lang) in approved else 'en'
        for name in ('ui', 'guide'):
            out[f'ministry/{name}.{lang}.js'] = (ROOT / f'ministry/{name}.{shown}.js').read_text(encoding='utf-8').replace(f'"{name}.{shown}"', f'"{name}.{lang}"').encode('utf-8')
    return out


def build(folder, approved=None):
    folder, approved = Path(folder), frozenset(fot_children.APPROVED if approved is None else approved)
    require(not folder.exists(), f'{folder} exists already. Name a new folder.')
    ministry = ministry_files(approved)
    tracked = subprocess.run(['git', 'ls-files', '-z'], cwd=ROOT, check=True, capture_output=True, text=True).stdout.split('\0')
    for path in filter(SITE.fullmatch, tracked):
        (folder / path).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / path, folder / path)
    for path, raw in ministry.items():
        (folder / path).parent.mkdir(parents=True, exist_ok=True)
        (folder / path).write_bytes(raw)
    if not ministry:
        menus = folder / 'js/menus.js'
        text, count = MARKED.subn('', menus.read_text(encoding='utf-8'))
        require(count == 3, 'js/menus.js: the ministry marks have changed')
        menus.write_text(text, encoding='utf-8', newline='\n')
    # The offline lists name each file with its size and hash, so they are made from this folder.
    (folder / 'tools').mkdir()
    shutil.copyfile(HERE / 'build-offline.mjs', folder / 'tools/build-offline.mjs')
    subprocess.run(['node', str(folder / 'tools/build-offline.mjs')], check=True, stdout=subprocess.DEVNULL)
    shutil.rmtree(folder / 'tools')
    found = leaks(folder, approved)
    if found:
        shutil.rmtree(folder)
        raise SystemExit('Not made: the package would hold what is not approved.\n' + '\n'.join(found[:40]))
    return folder


def pieces(text):
    """The sentences of a file, however they are put together."""
    return {x.strip() for x in re.split(r'["\n<>]|\\n|(?<=[.?!”:])\s', text) if len(x.strip()) >= SENTENCE}


def written(value):
    """Every string in a lesson or bank item, with its language when it has one."""
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for x in value.values():
            yield from written(x)
    elif isinstance(value, (list, tuple)):
        for x in value:
            yield from written(x)


@functools.lru_cache
def draft_sentences(approved):
    """{sentence: where it is written} of every lesson, activity and picture description that is not approved."""
    drafts, allowed = {}, set()
    def add(name, ok, strings):
        for piece in pieces('\n'.join(strings)):
            allowed.add(piece) if ok else drafts.setdefault(piece, name)
    for (lesson, age, lang), body in sources().items():
        add(f'{age}-{lesson}.{lang}', (lesson, age, lang) in approved, written(body))
    bank = json.loads((fot_children.SOURCES / 'bank.json').read_text(encoding='utf-8'))
    for item in (x for kind in fot_children.KINDS for x in bank[kind]):
        for lang in LANGS:
            add(f"{item['id']}.{lang}", (item['id'], lang) in approved, (s for x in item.values() if isinstance(x, dict) for s in written(x[lang])))
    with fot_children.memory_database() as db:
        course = json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])
    for x in course['lessons']:
        for lang in LANGS:
            add(f"the {lang} title of {x['id']}", any((x['id'], age, lang) in approved for age in AGES), [x['title'][lang]])
    art = course.get('art', {})
    for key, record in (x for part in art.values() if isinstance(part, dict) for x in part.items() if isinstance(x[1], dict)):
        for field in ('alt', 'note'):
            for lang, text in (record.get(field) or {}).items():
                add(f'{key}.{lang}', described(key, record, lang, approved), [text])
    return {s: where for s, where in drafts.items() if s not in allowed}


def public_today(path):
    """The file as the site has it now (the branch GitHub Pages publishes), or nothing."""
    git = lambda *args: subprocess.run(['git', *args], cwd=ROOT, capture_output=True, text=True, encoding='utf-8')
    require(git('rev-parse', '--verify', '-q', PUBLISHED).returncode == 0, f'{PUBLISHED} is needed to compare with the public site: git fetch origin main')
    return git('show', f'{PUBLISHED}:{path}').stdout


@functools.lru_cache(maxsize=None)
def drafts_in(path, changed, approved):
    """The draft sentences in this file. Remembered while the file does not change."""
    return pieces(path.read_text(encoding='utf-8', errors='replace')) & draft_sentences(approved).keys()


def leaks(folder, approved=None):
    """What must not be in this folder. It reads the finished files and does not trust how they were made."""
    folder, approved = Path(folder), frozenset(fot_children.APPROVED if approved is None else approved)
    files = sorted(p.relative_to(folder).as_posix() for p in folder.rglob('*') if p.is_file())
    found, ministry = [], [f for f in files if f.startswith('ministry/')]
    lessons = {x for x in approved if len(x) == 3}
    langs = {lang for *_, lang in lessons}
    allowed = {f'ministry/{name}.js' for name in PROGRAM} | {'ministry/pack.json', 'ministry/ministry.css', 'ministry/data/course.js'}
    allowed |= {f'ministry/{name}.{lang}.js' for lang in langs for name in ('ui', 'guide')}
    allowed |= {f'ministry/data/{age}-{lesson}.{lang}.js' for lesson, age, lang in lessons}
    allowed |= {f'ministry/data/{name}.{lang}.js' for lang in langs for name in ('play', 'more', 'resources', 'titles', *(f'{k}.{age}' for k in ('quiz', 'talk') for age in AGES))}
    if not lessons:
        allowed = set()
        for path in ('js/menus.js', 'js/main.js', 'index.html'):
            if 'teach/children' in (folder / path).read_text(encoding='utf-8'):
                found.append(f'{path}: leads to the ministry, which is not in the package')
    # Pictures: the folder's own lists are not trusted either. Each must be approved, unchanged, named and wanted.
    good, names = approved_art(), set()
    for f in filter(ART_LIST.fullmatch, ministry):
        kind, lang = ART_LIST.fullmatch(f).groups()
        if not lessons or (lang or 'en') not in langs:
            continue
        text = (folder / f).read_text(encoding='utf-8')
        value = script_value(text)
        allowed.add(f)
        names.update(art_names(text))
        if value != shown_art(kind, value, lessons, approved):
            found.append(f'{f}: a picture of a lesson or activity that is not approved')
    for f in ministry:
        name = f.removeprefix('ministry/art/')
        if name != f and name in names and name in good:
            allowed.add(f)
            if hashlib.sha256((folder / f).read_bytes()).hexdigest() != good[name]:
                found.append(f'{f}: not the bytes the owner approved')
    found += [f'{f}: not a file of the public app' for f in files if not f.startswith('ministry/') and not SITE.fullmatch(f)]
    found += [f'{f}: not approved' for f in ministry if f not in allowed]
    if 'ministry/data/course.js' in files:
        course = script_value((folder / 'ministry/data/course.js').read_text(encoding='utf-8'))
        ready = {(key[3:], key[:2], lang) for key, listed in course['ready'].items() for lang in listed}
        found += [f'ministry/data/course.js: lists {x}, not approved' for x in sorted(ready - lessons)]
        for x in course['lessons']:
            found += [f"ministry/data/course.js: the {lang} title of {x['id']} is not approved" for lang in LANGS
                      if x['title'][lang] != x['title']['en'] and not any((x['id'], age, lang) in lessons for age in AGES)]
            if not any((x['id'], age, 'en') in lessons for age in AGES):
                found.append(f"ministry/data/course.js: names {x['id']}, not approved")
    # Every text file, wherever it is: a draft sentence must not be anywhere. Bible words are in the Bible files anyway.
    drafts = draft_sentences(approved)
    for f in files:
        if not re.search(r'\.(?:js|json|html|css|webmanifest)$', f) or f.startswith('data/bible/'):
            continue
        if f.startswith('ministry/') and re.search(r'"status":\s*"(?!approved")', (folder / f).read_text(encoding='utf-8', errors='replace')):
            found.append(f'{f}: holds something marked as not approved')
        stat = (folder / f).stat()
        same = drafts_in(folder / f, (stat.st_mtime_ns, stat.st_size), approved)
        if same and not f.startswith('ministry/'):
            same = same - pieces(public_today(f))  # a short sentence such as “Jesus is the good shepherd.” is also in a tract
        found += [f'{f}: “{piece[:80]}” from {drafts[piece]}' for piece in sorted(same)]
    return found


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    if args.check:
        found = leaks(args.folder)
        require(not found, '\n'.join(found[:40]))
    else:
        build(args.folder)
    files = [p for p in args.folder.rglob('*') if p.is_file()]
    held = [p for p in files if p.relative_to(args.folder).parts[0] == 'ministry']
    print(f'{args.folder}: {len(files)} files, {sum(p.stat().st_size for p in files) / 1e6:.1f} MB, {len(held)} of the ministry. No draft found.')


if __name__ == '__main__':
    main()
