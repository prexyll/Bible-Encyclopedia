"""Schema v49: Children and Youth Ministry lessons, kept in their own tables and exported to ministry/data/.

The lessons are written in content-review/children-youth/: one file for each lesson, age group and language.
A lesson stays "draft" until the owner approves it. The app says so on the page.

    python fot_children.py generate     # writes the v49 SQL step and the app files from those lessons

After the step is released, do not regenerate it: write a new schema step instead.
Apply it with fot_updates.py.
"""
import argparse
from contextlib import closing
import hashlib
import json
from pathlib import Path
import re
import sqlite3

import fot_art

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SOURCES = ROOT / 'content-review' / 'children-youth'
SQL_49 = HERE / 'fot_children_v49.sql'
ART_49 = HERE / 'fot_art_v49.sql'  # written by hand: the art registry's rows
# The art-map steps after v49: fot_updates.STEPS[50], STEPS[51], STEPS[53] and STEPS[55] (tests/test_fot_integration.py keeps them equal).
LATER_ART = ('fot_static_art_v50.sql', 'fot_art_v50.sql',
             'fot_art_batch02.sql', 'fot_art_batch03_svg.sql', 'fot_art_batch03_vectors.sql', 'fot_art_batch03_scenes.sql',
             'fot_art_batch04_diagrams.sql', 'fot_art_batch05_classroom.sql', 'fot_art_batch06_layers.sql', 'fot_art_batch06_scenes.sql',
             'fot_art_batch07_reuse.sql', 'fot_art_batch08_nile.sql', 'fot_art_batch09_samaria.sql', 'fot_art_batch10_classroom.sql',
             'fot_art_v51.sql',
             'fot_art_j09_woman_v5.sql', 'fot_art_production.sql', 'fot_art_production_approval.sql', 'fot_art_v53.sql',
             'fot_art_v55.sql', 'fot_art_v55_approval.sql')
# What the owner has approved for the public. Only this goes into the public package (tools/public_release.py):
# a lesson as (lesson, age, language); an activity, a teacher's page or a picture's description as (its ID, language).
APPROVED = frozenset()
LISTS = ('objectives', 'application')
SCHEMA = """CREATE TABLE children_course (id INTEGER PRIMARY KEY CHECK(id=1), payload TEXT NOT NULL CHECK(json_valid(payload)));
CREATE TABLE children_lesson (lesson TEXT NOT NULL, age TEXT NOT NULL CHECK(age IN ('LE','BA','RT')), lang TEXT NOT NULL CHECK(lang IN ('en','tl','ceb')),
  status TEXT NOT NULL CHECK(status IN ('draft','approved')), payload TEXT NOT NULL CHECK(json_valid(payload)), PRIMARY KEY(lesson,age,lang));
CREATE TABLE children_bank (kind TEXT NOT NULL, id TEXT PRIMARY KEY, position INTEGER NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('draft','approved')), payload TEXT NOT NULL CHECK(json_valid(payload)));"""
PLAY = ('who', 'events', 'cases')  # play.<lang>.js
MORE = ('whosaid', 'riddles', 'mysteries', 'places', 'family', 'kings', 'prophets', 'rightly', 'apologetics', 'terms',
        'facts', 'prophecy', 'journeys', 'charades', 'drawing', 'treasure', 'gospel', 'peer')  # more.<lang>.js
KINDS = PLAY + MORE + ('resources',)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def dump(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def parse(path, spread=True):
    """'title:' then '## part' sections. See any lesson file for the shape. spread=False keeps the choices as written."""
    lesson, part = {}, None
    for number, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
        line = line.rstrip()
        where = f'{path.name} line {number}'
        if not line:
            continue
        if line.startswith('title: '):
            lesson['title'] = line[7:]
        elif line.startswith('## '):
            part = line[3:]
            lesson[part] = []
        elif part == 'doctrine':
            lesson[part].append(line)
        elif part in LISTS:
            require(line.startswith('- '), f'{where}: expected "- "')
            lesson[part].append(line[2:])
        elif part == 'explanation':
            kind, text = ('h', line[4:]) if line.startswith('### ') else ('view', line[2:]) if line.startswith('> ') else ('p', line)
            lesson[part].append([kind, text])
        elif part == 'discussion':
            if line.startswith('- '):
                number, text = permanent(line[2:], 'D', where)
                lesson[part].append([text, '', number])
            else:
                require(line.startswith('  = ') and lesson[part], f'{where}: expected an answer')
                lesson[part][-1][1] = line[4:]
        elif part == 'quiz':
            if line.startswith('? '):
                number, text = permanent(line[2:], 'Q', where)
                lesson[part].append({'id': number, 'q': text, 'choices': [], 'correct': None, 'why': ''})
            elif line[:2] in ('- ', '* '):
                item = lesson[part][-1]
                if line[0] == '*':
                    require(item['correct'] is None, f'{where}: two right answers')
                    item['correct'] = len(item['choices'])
                item['choices'].append(line[2:])
            else:
                require(line.startswith('= '), f'{where}: unexpected line')
                lesson[part][-1]['why'] = line[2:]
        elif part == 'teacher':
            if line.startswith('### '):
                lesson[part].append([line[4:], []])
            else:
                require(line.startswith('- ') and lesson[part], f'{where}: expected "- "')
                lesson[part][-1][1].append(line[2:])
        else:
            require(False, f'{where}: unknown part')
    for name in ('title', 'objectives', 'doctrine', 'explanation', 'application', 'discussion', 'quiz', 'teacher'):
        require(lesson.get(name), f'{path.name}: no {name}')
    for ids in ([d[2] for d in lesson['discussion']], [q['id'] for q in lesson['quiz']]):
        require(len(set(ids)) == len(ids), f'{path.name}: a question ID is used twice')
    require(all(a for _, a, _ in lesson['discussion']), f'{path.name}: a discussion question has no answer')
    require(all(q['correct'] is not None and len(q['choices']) > 1 and q['why'] for q in lesson['quiz']), f'{path.name}: a quiz question is not whole')
    if spread:
        spread_answers(path.name[:6], lesson['quiz'])
    return lesson


def spread_answers(lesson, quiz):
    """Moves each right answer to a place that depends only on the lesson and the question's order: every place once,
    in a mixed order, before any place comes again. Every build and every language gets the same places."""
    for size in {len(q['choices']) for q in quiz}:
        for index, q in enumerate([q for q in quiz if len(q['choices']) == size]):
            mixed = sorted(range(size), key=lambda place: hashlib.sha256(f'{lesson}/{size}/{index // size}/{place}'.encode()).digest())
            right = q['choices'].pop(q['correct'])
            q['correct'] = mixed[index % size]
            q['choices'].insert(q['correct'], right)


def permanent(text, kind, where):
    """'#Q01 Who did God give?' -> ('Q01', the question). The number stays with the question when lines move."""
    match = re.fullmatch(rf'#({kind}\d\d) (.+)', text)
    require(match, f'{where}: a question needs its permanent ID, #{kind}01')
    return match[1], match[2]


def lessons():
    """{(lesson, age, language): parsed lesson} for every written file."""
    out = {}
    for path in sorted(SOURCES.glob('*.txt')):
        match = re.fullmatch(r'(LE|BA|RT)-([FTJLR]\d\d)\.(en|tl|ceb)\.txt', path.name)
        require(match, f'Unexpected file name: {path.name}')
        out[match[2], match[1], match[3]] = parse(path)
    return out


def step_sql():
    quote = lambda s: "'" + s.replace("'", "''") + "'"
    course = json.loads((SOURCES / 'course.json').read_text(encoding='utf-8'))
    bank = json.loads((SOURCES / 'bank.json').read_text(encoding='utf-8'))
    out = ['-- Schema v49: Children and Youth Ministry. Generated by tools/fot_children.py from content-review/children-youth/.',
           SCHEMA, f'INSERT INTO children_course VALUES(1,{quote(dump(course))});']
    for (lesson, age, lang), body in sorted(lessons().items()):
        status = 'approved' if (lesson, age, lang) in APPROVED else 'draft'
        out.append(f"INSERT INTO children_lesson VALUES('{lesson}','{age}','{lang}','{status}',{quote(dump(body))});")
    for kind in KINDS:
        for position, item in enumerate(bank[kind]):
            status = 'approved' if all((item['id'], lang) in APPROVED for lang in ('en', 'tl', 'ceb')) else 'draft'
            out.append(f"INSERT INTO children_bank VALUES('{kind}','{item['id']}',{position},'{status}',{quote(dump(item))});")
    return '\n'.join(out) + '\n' + ART_49.read_text(encoding='utf-8')


def memory_database(later=LATER_ART):
    db = sqlite3.connect(':memory:')
    db.executescript(SQL_49.read_text(encoding='utf-8'))
    # Later data-only steps that change the ministry's art map, so the checkout shows what the master would.
    for script in later:
        db.executescript((HERE / script).read_text(encoding='utf-8'))
    return closing(db)


def validate(db):
    """Every verse a lesson names must be in the master's Bible."""
    from fot_jesus import book_numbers, coordinates
    fot_art.check(json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0]).get('art', {}))
    books = book_numbers()
    for reference in sorted(references(db)):
        book, chapter, verse, end_chapter, end_verse = coordinates(reference, books)
        for c, v in ((chapter, verse), (end_chapter, end_verse)):
            require(db.execute('SELECT 1 FROM canonical_verse WHERE book_id=? AND chapter=? AND verse=?', (book, c, v)).fetchone(),
                    f'Reference is not in the Bible: {reference}')


def references(db):
    course = json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])
    texts = [value for x in course['lessons'] for key in ('reading', 'memory') for value in x.get(key, {}).values()]
    texts += [json.loads(p)['ref'] for p, in db.execute('SELECT payload FROM children_bank')]
    out = {part.strip() for value in texts for part in value.split(';')}
    for payload, in db.execute('SELECT payload FROM children_lesson'):
        out.update(re.findall(r'\[([^\]"\\]+ \d+:\d+(?:-\d+)?)\]', payload))
    return out


def render(db):
    """The app files: a short course list, then one file for each lesson and language, loaded only when opened."""
    from fot_static_art import public_course
    stored = json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])
    art = stored.get('art', {})  # read before public_course, which leaves the art map out of the course list
    course = public_course(stored)
    rows = db.execute('SELECT lesson,age,lang,status,payload FROM children_lesson ORDER BY lesson,age,lang').fetchall()
    course['ready'] = {}
    out = {}
    note = '// Generated from the Foundation of Truth SQLite master (schema v49). Do not edit.\n'
    # Pictures have their own files, apart from the words: the course only says in which languages, and which lessons
    # have a coloring sheet.
    drawn, about = fot_art.exports(art)
    course.update(about)
    for name, data in drawn.items():
        out[f'ministry/data/{name}.js'] = note + f'FOTChildren.add("{name}",{dump(data)});\n'
    for lesson, age, lang, status, payload in rows:
        key = f'{age}-{lesson}'
        course['ready'].setdefault(key, []).append(lang)
        out[f'ministry/data/{key}.{lang}.js'] = note + f'FOTChildren.add({dump(f"{key}.{lang}")},{dump(dict(json.loads(payload), status=status))});\n'
    # One activity file for each language, so a phone loads only the words it shows.
    bank = db.execute('SELECT kind,status,payload FROM children_bank ORDER BY kind,position').fetchall()
    for lang in ('en', 'tl', 'ceb'):
        # The teacher's written instructions have their own file: the activities do not need them.
        for name, kinds in (('play', PLAY), ('more', MORE), ('resources', ('resources',))):
            mine = [(kind, status, payload) for kind, status, payload in bank if kind in kinds]
            items = {'items' if name == 'resources' else kind: [] for kind in kinds}
            for kind, status, payload in mine:
                items['items' if name == 'resources' else kind].append({k: v[lang] if isinstance(v, dict) else v for k, v in json.loads(payload).items()})
            items['status'] = 'approved' if all(status == 'approved' for _, status, _ in mine) else 'draft'
            if name == 'resources':
                items['words'] = sum(kind == 'terms' for kind, _, _ in bank)  # the printed bingo and crossword need some
            out[f'ministry/data/{name}.{lang}.js'] = note + f'FOTChildren.add("{name}.{lang}",{dump(items)});\n'
    # One question index for each age and language: the activities load it instead of every lesson file. A lesson not
    # yet translated gives its English questions, as the lesson page itself does.
    bodies = {(lesson, age, lang): (status, json.loads(payload)) for lesson, age, lang, status, payload in rows}
    titles = {}
    for age in ('LE', 'BA', 'RT'):
        ready = [x['id'] for x in course['lessons'] if f'{age}-{x["id"]}' in course['ready']]
        for lang in ('en', 'tl', 'ceb'):
            used = {x: bodies[x, age, lang if (x, age, lang) in bodies else 'en'] for x in ready}
            # The own title of each lesson, for the lesson lists and their search.
            titles.setdefault(lang, {}).update({f'{age}-{x}': body['title'] for x, (_, body) in used.items()})
            index = {'status': 'approved' if all(s == 'approved' for s, _ in used.values()) else 'draft',
                     'quiz': {x: body['quiz'] for x, (_, body) in used.items()}}
            out[f'ministry/data/quiz.{age}.{lang}.js'] = note + f'FOTChildren.add("quiz.{age}.{lang}",{dump(index)});\n'
            # Discussion questions and practice steps, loaded only for the two activities that use them.
            talk = {'status': index['status'], 'lessons': {x: [[[q, a] for q, a, _ in body['discussion']], body['application']]
                                                           for x, (_, body) in used.items()}}
            out[f'ministry/data/talk.{age}.{lang}.js'] = note + f'FOTChildren.add("talk.{age}.{lang}",{dump(talk)});\n'
    for lang, own in titles.items():
        out[f'ministry/data/titles.{lang}.js'] = note + f'FOTChildren.add("titles.{lang}",{dump(own)});\n'
    out['ministry/data/course.js'] = note + f'FOTChildren.add("course",{dump(course)});\n'
    files = {path: text.encode('utf-8') for path, text in out.items()}
    from fot_static_art import render as render_static_art
    files.update(render_static_art(db))
    return files


def build():
    with memory_database() as db:
        return render(db)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['generate'])
    parser.parse_args()
    SQL_49.write_text(step_sql(), encoding='utf-8', newline='\n')
    files = build()
    (ROOT / 'ministry' / 'data').mkdir(parents=True, exist_ok=True)
    for path, raw in files.items():
        (ROOT / path).write_bytes(raw)
    print(f'{SQL_49.name} and {len(files)} files in ministry/data')
