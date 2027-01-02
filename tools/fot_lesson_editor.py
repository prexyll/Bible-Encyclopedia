"""Schema v60: one official lesson at a time is read, checked, saved and put back. Used by tools/fot_admin.py.

The record an administrator edits is the record the app shows, read from the master by the same code that writes the app's
files. One save is one transaction: the earlier text goes to lesson_revision, the tables of that lesson change, and the
lesson is read again. When it does not come back word for word, nothing is saved. No other lesson is touched.
What each kind of lesson holds is described once, in admin/lesson-kinds.json, for the editor and for these checks.
"""
from contextlib import closing
from datetime import datetime, timezone
import difflib
import hashlib
import json
from pathlib import Path
import re
import sqlite3

import fot_db as audit

HERE = Path(__file__).resolve().parent
KINDS = json.loads((HERE.parent / 'admin/lesson-kinds.json').read_text(encoding='utf-8'))
GOSPELS = ('Matthew', 'Mark', 'Luke', 'John')
LANGUAGES = ('en', 'tl', 'ceb')
LESSONS, CURRICULUM = 'data/lessons.js', 'data/curriculum-lessons.js'
# The file and the name of the data of each kind. part: where the lessons stand in it; one: the whole value is one lesson.
STORE = {
    'theology': ('data/theology.js', 'THEOLOGY'), 'note': ('data/passage-notes.js', 'PASSAGE_NOTES'),
    'topic': ('data/topic-lessons.js', 'TOPIC_LESSONS'), 'disciple': ('data/discipleship.js', 'DISCIPLESHIP'),
    'jesus': ('data/jesus-lessons.js', 'JESUS_LESSONS'), 'study': ('data/related-studies.js', 'RELATED_STUDIES'),
    'calendar': ('data/calendar-lessons.js', 'FOT_CALENDAR_LESSONS'), 'bcad': ('data/bc-ad-lessons.js', 'FOT_BC_AD_LESSONS'),
    'bh': ('data/bible-history-lessons.js', 'FOT_BIBLE_HISTORY_LESSONS'), 'history': ('data/historical-studies.js', 'FOT_HISTORICAL_STUDIES'),
    'daniel': ('data/fot-daniel-lesson.js', 'FOT_DANIEL_LESSON'), 'five': ('data/fot-gospel-five-things.js', 'FOT_GOSPEL_FIVE_THINGS'),
    'hymn': ('data/fot-english-hymns.js', 'FOT_ENGLISH_HYMNS'), 'road': ('data/fot-gospel-roads.js', 'FOT_GOSPEL_ROADS'), 'standards': ('data/fot-gospel-three-standards.js', 'FOT_GOSPEL_STANDARDS')}
PART, ONE = {'disciple': 'steps'}, ('daniel', 'five', 'standards')
# The file of a translated kind is named after its English file (LESSON_WORDS in js/core.js).
WORDS = {'lesson': 'lessons', **{k: Path(STORE[k][0]).stem for k in ('theology', 'disciple', 'jesus', 'study', 'calendar', 'bcad', 'bh')}}


class Problem(ValueError):
    """What is wrong, in words for the administrator: [(place, message)]."""
    def __init__(self, *problems):
        self.problems = [p if isinstance(p, tuple) else ('', p) for p in problems]
        super().__init__('; '.join(m for _, m in self.problems))


class Conflict(Problem):
    pass


dump = audit.dump


def fingerprint(record):
    return hashlib.sha256(dump(record).encode('utf-8')).hexdigest()[:16]


def connect(path):
    db = sqlite3.connect(Path(path), isolation_level=None, timeout=10)
    db.execute('PRAGMA foreign_keys=ON')
    return db


# ---------- reading ----------

def render(db, asset):
    """The app file of one kind, made by the same code as the full export."""
    if asset in (LESSONS, 'data/theology.js', 'data/passage-notes.js'):
        from fot_master import render_asset
        return render_asset(db, asset)
    if asset.startswith(('data/fot-daniel', 'data/fot-gospel')):
        import fot_lessons_v14
        return fot_lessons_v14.render(db)[asset]
    if asset == STORE['history'][0]:
        import fot_historical_studies
        return fot_historical_studies.render(db, checked=True)
    module = {CURRICULUM: 'fot_curriculum', 'data/fot-english-hymns.js': 'fot_english_hymnal', 'data/topic-lessons.js': 'fot_prayer', 'data/discipleship.js': 'fot_discipleship', 'data/jesus-lessons.js': 'fot_jesus',
              'data/related-studies.js': 'fot_study', 'data/calendar-lessons.js': 'fot_phase8_calendar_sqlite', 'data/bc-ad-lessons.js': 'fot_phase9_bc_ad_sqlite',
              'data/bible-history-lessons.js': 'fot_phase10_bible_history_sqlite'}[asset]
    return __import__(module).render(db)


def spans(text):
    """{name: (value, start, end)} of the const values in a data file."""
    out = {}
    for m in re.finditer(r'^const (\w+) ?= ?', text, re.M):
        try:
            value, length = json.JSONDecoder().raw_decode(text[m.end():])
        except json.JSONDecodeError:
            continue
        out[m[1]] = (value, m.end(), m.end() + length)
    return out


def assets(kind):
    return [(LESSONS, 'LESSONS'), (CURRICULUM, 'CURRICULUM')] if kind == 'lesson' else [STORE[kind]]


def place(kind, item):
    """The file and data name that hold this lesson."""
    return ((CURRICULUM, 'CURRICULUM') if int(item) > 102 else (LESSONS, 'LESSONS')) if kind == 'lesson' else STORE[kind]


def records(kind, value):
    return [value] if kind in ONE else value[PART[kind]] if kind in PART else value


def key_of(kind, record):
    return kind if kind in ONE else str(record[KINDS[kind]['id']])


def of_kind(db, kind):
    return [r for asset, name in assets(kind) for r in records(kind, spans(render(db, asset).decode('utf-8'))[name][0])]


def read(db, kind, item):
    if kind == 'lesson' and not re.fullmatch(r'\d{1,6}', item):
        raise Problem('There is no such lesson.')
    asset, name = place(kind, item)
    found = next((r for r in records(kind, spans(render(db, asset).decode('utf-8'))[name][0]) if key_of(kind, r) == item), None)
    if found is None:
        raise Problem('There is no such lesson.')
    return found


def dataset(db, name):
    asset, = db.execute('SELECT asset_path FROM dataset WHERE name=?', (name,)).fetchone()
    return audit.get_dataset(db, asset, name)


def groups(db):
    """The lesson groups: the ten of the first lessons and those of the later ones."""
    return {**dict(db.execute('SELECT topic_key,name FROM curriculum_topic ORDER BY ordinal')), **dataset(db, 'LESSON_TOPICS')}


def listing(db):
    """Every lesson that can be edited: {kind: [[item, title, group, languages]]}."""
    words, topics, cats, out = {}, groups(db), [c[0] for c in dataset(db, 'THEO_CATS')], {}
    for kind, item, language, state in translations(db):
        words.setdefault((kind, item), {})[language] = state
    for kind, spec in KINDS.items():
        rows = []
        for r in of_kind(db, kind):
            group = r[spec['group']] if 'group' in spec else ''
            group = topics.get(group, group) if kind == 'lesson' else cats[group] if kind == 'theology' else group
            item = key_of(kind, r)
            rows.append([item, r[spec['title']], group, words.get((kind, item), {})])
        out[kind] = rows
    return out


# ---------- the shape of a record ----------

def fields_of(spec):
    return spec['fields']


def walk(fields, record, at=''):
    """(path, field, value) for every field, those of repeated parts included."""
    for f in fields:
        key = f['key']
        has = key in record if isinstance(record, dict) else key < len(record)
        value = record[key] if has else None
        yield f'{at}{key}', f, value
        if f['type'] == 'items' and has:
            for i, part in enumerate(value or []):
                yield from walk(f['item']['fields'], part, f'{at}{key}.{i}.')


def coordinates(db, ref):
    """'Matthew 9:35-38', 'John 1:19-2:2', 'Psalm 23' -> (book, chapter, verse, end chapter, end verse), or a Problem."""
    m = re.fullmatch(r'(.+?) (\d+)(?::(\d+)(?:-(?:(\d+):)?(\d+))?|-(\d+))?', str(ref))
    row = m and db.execute('SELECT id FROM book WHERE name_kjv=?', ('Psalms' if m[1] == 'Psalm' else m[1],)).fetchone()
    if not row:
        raise Problem(f'“{ref}” is not a Bible reference the app can read. Write it as John 3:16 or Romans 3:10-12.')
    last = lambda c: db.execute('SELECT max(verse) FROM canonical_verse WHERE book_id=? AND chapter=?', (row[0], c)).fetchone()[0] or 0
    chapter = int(m[2])
    end_chapter = int(m[4] or m[6] or chapter)
    verse, end_verse = int(m[3] or 1), int(m[5] or (m[3] or last(end_chapter)))
    if not (1 <= verse <= last(chapter) and 1 <= end_verse <= last(end_chapter) and (end_chapter, end_verse) >= (chapter, verse)):
        raise Problem(f'“{ref}” is not in the King James Bible.')
    return row[0], chapter, verse, end_chapter, end_verse


def split(refs):
    return [r.strip() for r in refs.split(';') if r.strip()]


def check(db, kind, record, language='en'):
    """Checks one lesson and nothing else. Every problem is named with its place, so the editor can show it there."""
    spec, problems = KINDS[kind], []
    bad = lambda path, message: problems.append((path, message))

    def refs(path, values):
        for ref in values:
            try:
                coordinates(db, ref)
            except Problem as error:
                bad(path, str(error))

    for path, f, value in walk(fields_of(spec), record):
        kind_, label = f['type'], f['label']
        if value is None:
            if not f.get('optional'):
                bad(path, f'“{label}” is missing.')
            continue
        text = value if isinstance(value, str) else ''
        if kind_ in ('line', 'rich', 'text', 'url', 'ref', 'refline') and not isinstance(value, str):
            bad(path, f'“{label}” must be words.')
            continue
        if f.get('required') and not (text.strip() if isinstance(value, str) else value or value == 0):
            bad(path, f'“{label}” is empty.')
        if kind_ in ('line', 'rich', 'url', 'ref', 'refline') and '\n' in text:
            bad(path, f'“{label}” must be one paragraph.')
        if kind_ == 'text' and re.search(r'\n\s*\n|^\n|\n$', text):
            bad(path, f'“{label}” has an empty paragraph.')
        if re.search(r'[\x00-\x08\x0b-\x1f\u2028\u2029]', text):
            bad(path, f'“{label}” has a hidden character. Type that part again.')
        if kind_ == 'url' and not re.fullmatch(r'https://\S+', text):
            bad(path, 'The web address must start with https://')
        if kind_ == 'refs':
            refs(path, value)
        elif kind_ == 'ref' and text:
            refs(path, [text])
        elif kind_ == 'refline':
            refs(path, split(text))
        elif kind_ == 'number' and not (isinstance(value, int) and f['least'] <= value <= f['most']):
            bad(path, f'“{label}” must be a year from {f["least"]} to {f["most"]}.')
        elif kind_ == 'hymn' and any(not words.strip() or re.search(r'[<>{}\\]', words) for _, words in value):
            bad(path, 'A verse or chorus is empty, or has a sign that does not belong in a song: < > { } \\')
        elif kind_ == 'rows' and value and len({len(r) for r in value}) > 1:
            bad(path, 'Every row of the table needs the same number of cells.')
        elif kind_ == 'choice':
            allowed = [str(c[0]) for c in f['choices']] if isinstance(f['choices'], list) else list(groups(db))
            if str(value) not in allowed:
                bad(path, f'Choose “{label}” from the list.')
        elif kind_ == 'items':
            if f.get('least') and len(value) < f['least']:
                bad(path, f'This lesson needs at least {f["least"]} {f["item"]["name"].lower()}s.')
        elif kind_ == 'lines' and any(not str(x).strip() for x in value):
            bad(path, f'“{label}” has an empty line.')
        elif kind_ == 'blocks':
            check_blocks(db, kind, f, value, path, bad)
        if f.get('least') and isinstance(value, str) and len(text.strip()) < f['least']:
            bad(path, f'“{label}” is too short: write at least {f["least"]} letters.')
    if kind == 'lesson' and any(not p[1] and not p[3] and not p[2] for p in record[8]):
        bad('8', 'A teaching point has no explanation and no Bible verse.')
    if kind == 'disciple' and any(d['kind'] != 'practice' and not d['refs'] for d in record['duties']):
        bad('duties', 'A command, promise, example or teaching of the Bible needs a Bible verse.')
    if problems:
        raise Problem(*problems)


def check_blocks(db, kind, f, blocks, path, bad):
    for i, block in enumerate(blocks):
        at = f'{path}.{i}'
        if not (isinstance(block, list) and len(block) == 3 and isinstance(block[1], int) and isinstance(block[2], str) and block[2].strip()):
            bad(at, 'This part is empty.')
            continue
        name, level, body = block
        if (f'heading{level}' if name == 'heading' else name) not in f['kinds']:
            bad(at, 'This kind of part cannot stand in this lesson.')
        elif name in ('list', 'table'):
            rows = json.loads(body)
            if not rows or any(not (x if name == 'list' else any(x)) for x in rows):
                bad(at, 'This list or table has an empty line.')
            if name == 'table' and len({len(r) for r in rows}) > 1:
                bad(at, 'Every row of the table needs the same number of cells.')
        elif name == 'passage':
            for ref in body.split('|'):
                try:
                    coordinates(db, ref)
                except Problem as error:
                    bad(at, str(error))
        elif '\n' in body:
            bad(at, 'A paragraph must be one paragraph.')
    if not blocks or blocks[0][0] != 'heading' and kind == 'topic':
        bad(path, 'The lesson must begin with a heading.')


def normal(db, kind, record, before=None):
    """The record as the master keeps it: worked-out parts are worked out, and parts the editor does not show stay."""
    record = json.loads(dump(record))
    if kind == 'lesson':
        number, title, topic, _, _, _, _, opening, points = record
        points = [[p[0], p[1], p[2], p[3] if len(p) > 3 and p[3] else []] for p in points]
        refs = list(dict.fromkeys(r for p in points for r in p[2]))
        books = list(dict.fromkeys(re.fullmatch(r'(.+?) \d+.*', r)[1] for r in refs if re.fullmatch(r'(.+?) \d+.*', r)))
        return [int(number), title, topic, len(refs), 0, books, refs, opening, points]
    if kind in ('bcad', 'bh', 'history'):
        record['refs'] = [re.sub(r'^Psalm ', 'Psalms ', r) for r in record['refs']]
    if kind == 'calendar':
        record['refs'] = '; '.join(split(record['refs']))
    if kind == 'history':
        record['sections'] = [{'study_id': record['id'], 'ordinal': i, 'heading': s['heading'], 'body': s['body']} for i, s in enumerate(record['sections'], 1)]
    for key in ('sections', 'timeline') if kind == 'daniel' else ():
        record[key] = [{**s, 'ordinal': i} for i, s in enumerate(record[key], 1)]
    if kind == 'hymn':  # a chorus that is sung again is kept once
        sung = [[name, '\n'.join(l.strip() for l in words.strip().splitlines())] for name, words in (record['parts'][i] for i in record['order'])]
        record['parts'] = [p for i, p in enumerate(sung) if p not in sung[:i]]
        record['order'] = [record['parts'].index(p) for p in sung]
        record |= {'language': 'en', 'rights': 'public-domain'}
    if kind == 'road':
        record['steps'] = [{'number': i, **{k: s[k] for k in ('title', 'refs', 'explanation')}} for i, s in enumerate(record['steps'], 1)]
    if kind == 'jesus':
        record['events'] = events(record)
    if before is not None and isinstance(record, dict):
        for f in fields_of(KINDS[kind]):  # an optional part that was emptied is left out, as in the other lessons
            if f.get('optional') and f['key'] in record and not record[f['key']]:
                del record[f['key']]
        # The keys stand in the order they had, so an unchanged lesson stays the same to the letter.
        record = {**{k: record[k] for k in before if k in record}, **record}
    return record


def events(record):
    """The “Same Event” lines: each stays on its heading and names only Gospels that are read there."""
    read_at, at = {}, None
    for i, (name, level, body) in enumerate(record['blocks']):
        if name == 'heading' and level < 3:
            at = i
            read_at[i] = set()
        elif name == 'passage' and at is not None:
            read_at[at] |= {g for g in GOSPELS for ref in body.split('|') if ref.startswith(g + ' ')}
    out = {}
    for key, rows in sorted((record.get('events') or {}).items(), key=lambda x: int(x[0])):
        kept = [[mark, subject, '|'.join(g for g in gospels.split('|') if g in read_at.get(int(key), ()))] for mark, subject, gospels in rows]
        kept = [row for row in kept if row[2]]
        if kept:
            out[key] = kept
    return out


# ---------- writing ----------

def rewrite(db, table, owner, ident, rows):
    """All the rows of one lesson in one of its tables."""
    db.execute(f'DELETE FROM {table} WHERE {owner}=?', (ident,))
    for row in rows:
        db.execute(f'INSERT INTO {table} VALUES({",".join("?" * (len(row) + 1))})', (ident, *row))


def write(db, kind, item, record):
    """Puts one checked record in its tables. Only this lesson's rows change."""
    if kind == 'lesson':
        return write_lesson(db, int(item), record)
    if kind == 'hymn':
        return write_hymn(db, item, record)
    if kind in ('theology', 'note'):
        asset, name = STORE[kind]
        key = KINDS[kind]['id']
        changed = db.execute(f"UPDATE dataset_record SET payload=? WHERE asset_path=? AND dataset_name=? AND json_extract(payload,'$.{key}')=?",
                             (dump(record), asset, name, int(item) if kind == 'theology' else item)).rowcount
        audit.require(changed == 1, 'The lesson was not found in the master')
    elif kind == 'disciple':
        db.execute('UPDATE discipleship_step SET title=?,payload=? WHERE step=?', (record['title'], dump(record), int(item)))
    elif kind in ('topic', 'jesus', 'study'):
        write_blocks(db, kind, item, record)
    elif kind == 'calendar':
        db.execute('UPDATE calendar_lesson SET title=?,historical_background=?,biblical_interpretation=? WHERE id=?', (record['title'], record['history'], record['bible'], int(item)))
        rewrite(db, 'calendar_lesson_reference', 'lesson_id', int(item), list(enumerate(split(record['refs']))))
    elif kind in ('bcad', 'bh'):
        name = {'bcad': 'bc_ad', 'bh': 'bible_history'}[kind]
        db.execute(f'UPDATE {name}_lesson SET title=?,summary=?,application=? WHERE id=?', (record['title'], record['summary'], record['application'], int(item)))
        for part, key in (('section', 'sections'), ('chart', 'chart'), ('source', 'sources')):
            rewrite(db, f'{name}_{part}', 'lesson_id', int(item), [(i, *row) for i, row in enumerate(record[key], 1)])
        rewrite(db, f'{name}_reference', 'lesson_id', int(item), one_chapter(db, record['refs']))
    elif kind == 'history':
        db.execute('UPDATE historical_study SET title=?,people=?,date_note=?,application=? WHERE id=?', (record['title'], record['people'], record['date_note'], record['application'], int(item)))
        rewrite(db, 'historical_section', 'study_id', int(item), [(s['ordinal'], s['heading'], s['body']) for s in record['sections']])
        rewrite(db, 'historical_reference', 'study_id', int(item), one_chapter(db, record['refs']))
    elif kind == 'daniel':
        db.execute('UPDATE daniel_seventy_weeks_lesson SET title=?,summary=?,source_notes=?', (record['title'], record['summary'], record['notes']))
        rewrite(db, 'daniel_seventy_weeks_section', 'lesson_id', record['id'], [(s['ordinal'], s['heading'], s['explanation'], s['refs']) for s in record['sections']])
        rewrite(db, 'daniel_seventy_weeks_timeline', 'lesson_id', record['id'], [(s['ordinal'], s['label'], s['chronology'], s['refs'], s['certainty']) for s in record['timeline']])
    elif kind == 'five':
        db.execute('UPDATE fot_gospel_sharing_lesson SET title=?,subtitle=?', (record['title'], record['subtitle']))
        for i, s in enumerate(record['sections'], 1):
            db.execute('UPDATE fot_gospel_sharing_section SET title=?,explanation=?,kjv_references=? WHERE ordinal=?', (s['title'], s['explanation'], s['refs'], i))
        ordinals = [n for n, in db.execute("SELECT ordinal FROM fot_gospel_sharing_part WHERE part_group='sin-types' ORDER BY ordinal")]
        for n, s in zip(ordinals, record['sinTypes'], strict=True):
            db.execute("UPDATE fot_gospel_sharing_part SET title=?,explanation=?,kjv_references=? WHERE part_group='sin-types' AND ordinal=?", (s['title'], s['explanation'], s['refs'], n))
        for i, s in enumerate(record['requirements']):
            db.execute('UPDATE gospel_requirement SET title=?,kjv_references=? WHERE ordinal=?', (s['title'], s['refs'], i))
    elif kind == 'road':
        db.execute('UPDATE fot_gospel_road SET title=?,description=? WHERE id=?', (record['title'], record['description'], item))
        rewrite(db, 'fot_gospel_road_step', 'road_id', item, [(s['number'], s['title'], s['refs'], s['explanation']) for s in record['steps']])
    elif kind == 'standards':
        db.execute('UPDATE gospel_standard_study SET title=?,intro=?', (record['title'], record['intro']))
        for i, s in enumerate(record['sections'], 1):
            db.execute('UPDATE gospel_standard_part SET title=?,kjv_references=? WHERE ordinal=?', (s['title'], s['refs'], i))
            rewrite(db, 'gospel_standard_point', 'part_ordinal', i, [(n, p['title'], p['explanation'], p['refs']) for n, p in enumerate(s['points'], 1)])


def one_chapter(db, refs):
    out = []
    for i, ref in enumerate(refs, 1):
        book, chapter, verse, end_chapter, end_verse = coordinates(db, ref)
        if chapter != end_chapter:
            raise Problem(('refs', f'“{ref}” goes over two chapters. In this lesson write it as two references.'))
        out.append((i, book, chapter, verse, end_verse))
    return out


def write_blocks(db, kind, item, record):
    table, owner = {'topic': ('topic_lesson', 'slug'), 'jesus': ('jesus_lesson', 'lesson_id'), 'study': ('related_study', 'study_id')}[kind]
    ident = int(item) if kind == 'jesus' else item
    blocks = record['blocks']
    if kind == 'jesus':
        # A related study stays behind the block it stood behind.
        old = [list(r) for r in db.execute('SELECT kind,level,body FROM jesus_lesson_block WHERE lesson_id=? ORDER BY ordinal', (ident,))]
        for study, after in db.execute('SELECT id,after_block FROM related_study WHERE lesson_id=?', (ident,)).fetchall():
            to = matched(old, blocks)
            at = next((to[i] for i in range(after, -1, -1) if i in to), 0)
            db.execute('UPDATE related_study SET after_block=? WHERE id=?', (at, study))
        db.execute('UPDATE jesus_lesson SET title=? WHERE id=?', (record['t'], ident))
        rewrite(db, 'jesus_lesson_event', 'lesson_id', ident, [(int(at), i, *row) for at, rows in record['events'].items() for i, row in enumerate(rows)])
    elif kind == 'topic':
        db.execute('UPDATE topic_lesson SET group_title=?,title=?,main_ref=?,summary=? WHERE slug=?', (record['group'], record['t'], record['main'], record['summary'], ident))
        keep_topic_words(db, ident, blocks)
    else:
        db.execute('UPDATE related_study SET title=?,label=?,back_label=? WHERE id=?', (record['t'], record['label'], record['back'], ident))
    rewrite(db, f'{table}_reference', owner, ident, [(i, j, ref, *coordinates(db, ref)) for i, (name, _, body) in enumerate(blocks) if name == 'passage' for j, ref in enumerate(body.split('|'))])
    rewrite(db, f'{table}_block', owner, ident, [(i, *block) for i, block in enumerate(blocks)])


def matched(old, new):
    """{old place: new place} of the parts that are the same, or that were changed in their place."""
    a, b, out = [dump(x) for x in old], [dump(x) for x in new], {}
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == 'equal' or tag == 'replace' and i2 - i1 == j2 - j1:
            out.update({i: j1 + i - i1 for i in range(i1, i2)})
    return out


def write_lesson(db, number, record):
    """record None removes the lesson."""
    if number > 102:
        shared = list(dataset(db, 'LESSON_TOPICS'))
        if record is None:
            db.execute('DELETE FROM curriculum_lesson WHERE id=?', (number,))
        else:
            topic = record[2]
            if not db.execute('SELECT 1 FROM curriculum_topic WHERE topic_key=?', (topic,)).fetchone():  # one of the first ten groups
                db.execute('INSERT INTO curriculum_topic VALUES(?,(SELECT max(ordinal)+1 FROM curriculum_topic),?)', (topic, groups(db)[topic]))
            db.execute('INSERT INTO curriculum_lesson VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET topic_key=excluded.topic_key,title=excluded.title,payload=excluded.payload',
                       (number, topic, record[1], dump(record)))
        # A group of the first lessons stands here only while a later lesson is in it.
        db.execute(f'DELETE FROM curriculum_topic WHERE topic_key IN ({",".join("?" * len(shared))}) AND topic_key NOT IN (SELECT topic_key FROM curriculum_lesson)', shared)
        return
    key = (LESSONS, 'LESSONS')
    if record is None:
        db.execute("DELETE FROM dataset_record WHERE asset_path=? AND dataset_name=? AND json_extract(payload,'$[0]')=?", (*key, number))
    elif not db.execute("UPDATE dataset_record SET payload=? WHERE asset_path=? AND dataset_name=? AND json_extract(payload,'$[0]')=?", (dump(record), *key, number)).rowcount:
        db.execute('INSERT INTO dataset_record VALUES(?,?,?,?,?)', (*key, number - 1, str(number - 1), dump(record)))  # a removed lesson that is put back
    db.execute('UPDATE dataset SET record_count=(SELECT count(*) FROM dataset_record WHERE asset_path=? AND dataset_name=?) WHERE asset_path=? AND name=?', (*key, *key))
    # Which lessons use a book of the Bible: worked out from the lessons, as tools/build-data.py does.
    by = {}
    for r in (json.loads(p) for p, in db.execute('SELECT payload FROM dataset_record WHERE asset_path=? AND dataset_name=? ORDER BY ordinal', key)):
        for ref in r[6]:
            by.setdefault(re.fullmatch(r'(.+?) \d+.*', ref)[1], {}).setdefault(r[0], [r[0], r[1], 0])[2] += 1
    books = (LESSONS, 'BOOKLESSONS')
    db.execute('DELETE FROM dataset_record WHERE asset_path=? AND dataset_name=?', books)
    db.executemany('INSERT INTO dataset_record VALUES(?,?,?,?,?)', [(*books, i, b, dump(sorted(v.values(), key=lambda x: -x[2]))) for i, (b, v) in enumerate(by.items())])
    db.execute('UPDATE dataset SET record_count=? WHERE asset_path=? AND name=?', (len(by), *books))


def write_hymn(db, number, record):
    db.execute("DELETE FROM hymn WHERE language='en' AND number=?", (number,))  # its parts and details go with it
    if record is None:
        return
    db.execute('INSERT INTO hymn VALUES(?,?,?,?,?,?,?,?)', ('en', number, record['title'], record['author'], '', record['source'], record['rights'], record['rightsNote']))
    for i, n in enumerate(record['order'], 1):
        db.execute('INSERT INTO hymn_part VALUES(?,?,?,?,?)', ('en', number, i, 'chorus' if record['parts'][n][0] == 'c' else 'verse', record['parts'][n][1]))
    db.execute('INSERT INTO hymn_detail VALUES(?,?,?,?,?,?,?)', ('en', number, record['year'], record['category'], record['refs'], record['refsBy'], record['textCheck']))


def used_by(db, number):
    """Where the master points to a lesson, so that one in use is not removed."""
    out = []
    for step, payload in db.execute('SELECT step,payload FROM discipleship_step ORDER BY step'):
        step_ = json.loads(payload)
        if ['lesson', number] in step_['reuse'] + step_['more']:
            out.append(f'New Believers step {step}')
    out += [f'Theology {r["n"]}' for r in dataset(db, 'THEOLOGY') if number in r['les']]
    out += [f'the term {r["t"]}' for r in dataset(db, 'TERMS') if number in r.get('l', [])]
    out += [f'the prophecy {r["en"]}' for r in dataset(db, 'PROPHECIES') if number in r.get('lessons', [])]
    out += [f'the drawing {t}' for t, in db.execute("SELECT v.title FROM visual_link l JOIN visual v ON v.id=l.visual_id WHERE l.kind='lesson' AND l.target=?", (str(number),))]
    return out


# ---------- Tagalog and Cebuano ----------

TEXT = ('line', 'rich', 'text', 'lines', 'rows')
SAME = ('passage', 'map', 'link')


def merge(kind, english, local):
    """The English record with the translated words in it. Bible references, links and order are always the English ones."""
    def part(fields, en, own):
        out = json.loads(dump(en))
        for f in fields:
            key = f['key']
            try:
                mine, yours = en[key], own[key]
            except (KeyError, IndexError, TypeError):
                continue
            if f['type'] == 'items':
                if len(mine) != len(yours):
                    raise Problem('The translation has another number of parts than the English.')
                out[key] = [part(f['item']['fields'], a, b) for a, b in zip(mine, yours)]
            elif f['type'] == 'blocks':
                if [b[:2] for b in mine] != [b[:2] for b in yours]:
                    raise Problem('The translation has other parts than the English.')
                out[key] = [a if a[0] in SAME else same_list(a, b) for a, b in zip(mine, yours)]
            elif f['type'] in TEXT and not f.get('english') and yours:
                if f['type'] in ('lines', 'rows') and (len(mine) != len(yours) or f['type'] == 'rows' and [len(r) for r in mine] != [len(r) for r in yours]):
                    raise Problem(f'“{f["label"]}” has another number of lines than the English.')
                out[key] = yours
        return out

    def same_list(a, b):
        if a[0] in ('list', 'table') and len(json.loads(a[2])) != len(json.loads(b[2])):
            raise Problem('A translated list or table has another number of lines than the English.')
        return [a[0], a[1], b[2]]
    return part(fields_of(KINDS[kind]), english, local)


def moved(kind, old, new, local):
    """Translated words carried to the changed English lesson. A new part keeps its English words until it is translated."""
    def part(fields, a, b, own):
        out = json.loads(dump(b))
        for f in fields:
            key, kept = f['key'], lambda x: key in x if isinstance(x, dict) else key < len(x)
            if not (kept(a) and kept(b) and kept(own)):
                continue
            if f['type'] in ('items', 'blocks'):
                for i, j in matched(a[key], b[key]).items():
                    if i >= len(own[key]):
                        continue
                    if f['type'] == 'items':
                        out[key][j] = part(f['item']['fields'], a[key][i], b[key][j], own[key][i])
                    elif b[key][j][0] not in SAME and own[key][i][0] == b[key][j][0] and (a[key][i] == b[key][j] or b[key][j][0] not in ('list', 'table')):
                        out[key][j] = [*b[key][j][:2], own[key][i][2]]
            elif f['type'] in TEXT and not f.get('english'):
                same = lambda x, y: f['type'] not in ('rows', 'lines') or [len(r) for r in x] == [len(r) for r in y] and len(x) == len(y)
                if same(b[key], own[key]):
                    out[key] = own[key]
        return out
    return part(fields_of(KINDS[kind]), old, new, local)


def keep_topic_words(db, slug, blocks):
    """The translated blocks of a topic lesson hang on its English blocks, so they step aside while those are rewritten."""
    db.execute('DELETE FROM topic_lesson_block_translation WHERE slug=?', (slug,))


def topic_print(record):
    from fot_translations import lesson_print
    return lesson_print(record['group'], record['t'], record['summary'], record['blocks'])


def translation(db, kind, item, language):
    """(status, fingerprint of its English, record), or None."""
    if kind != 'topic':
        row = db.execute('SELECT status,english,payload FROM lesson_translation WHERE kind=? AND item=? AND language=?', (kind, item, language)).fetchone()
        return row and (row[0], row[1], json.loads(row[2]))
    row = db.execute('SELECT status,english,group_title,title,summary FROM topic_lesson_translation WHERE slug=? AND language=?', (item, language)).fetchone()
    if not row:
        return None
    blocks = db.execute('''SELECT b.kind,b.level,coalesce(t.body,b.body) FROM topic_lesson_block b LEFT JOIN topic_lesson_block_translation t
                           ON t.slug=b.slug AND t.ordinal=b.ordinal AND t.language=? WHERE b.slug=? ORDER BY b.ordinal''', (language, item)).fetchall()
    return row[0], row[1], {**read(db, kind, item), 'group': row[2], 't': row[3], 'summary': row[4], 'blocks': [list(b) for b in blocks]}


def put_translation(db, kind, item, language, status, english, record, fresh):
    """english: the lesson the words were written from. fresh: they belong to the lesson as it is now."""
    if record is None:
        for table, key in (('topic_lesson_block_translation', 'slug'), ('topic_lesson_translation', 'slug')) if kind == 'topic' else ():
            db.execute(f'DELETE FROM {table} WHERE {key}=? AND language=?', (item, language))
        db.execute('DELETE FROM lesson_translation WHERE kind=? AND item=? AND language=?', (kind, item, language))
        return
    mark = topic_print(english) if kind == 'topic' else fingerprint(english)
    if not fresh:
        mark = 'needs-checking--'
    if kind != 'topic':
        db.execute('INSERT OR REPLACE INTO lesson_translation VALUES(?,?,?,?,?,?)', (kind, item, language, status, mark, dump(record)))
        return
    db.execute('DELETE FROM topic_lesson_block_translation WHERE slug=? AND language=?', (item, language))
    db.execute('INSERT OR REPLACE INTO topic_lesson_translation VALUES(?,?,?,?,?,?,?)', (item, language, status, mark, record['group'], record['t'], record['summary']))
    for i, (name, _, body) in enumerate(record['blocks']):
        if name not in SAME:
            db.execute('INSERT INTO topic_lesson_block_translation VALUES(?,?,?,?)', (item, i, language, body))


def current_mark(kind, english):
    return topic_print(english) if kind == 'topic' else fingerprint(english)


def translations(db):
    """(kind, item, language, 'draft' | 'reviewed' | 'old') of every translation."""
    rows = db.execute("SELECT kind,item,language,status,english FROM lesson_translation UNION ALL SELECT 'topic',slug,language,status,english FROM topic_lesson_translation").fetchall()
    return [(kind, item, language, status if english == current_mark(kind, read(db, kind, item)) else 'old') for kind, item, language, status, english in rows]


def render_words(db):
    """The translated lessons, one file for each kind and language that has any. Words that need checking stay out."""
    files = {}
    for kind, item, language, status, english, payload in db.execute('SELECT * FROM lesson_translation ORDER BY kind,item').fetchall():
        lesson = read(db, kind, item)
        if english == fingerprint(lesson):
            files.setdefault((WORDS[kind], language), {})[item] = {'status': status, 'x': merge(kind, lesson, json.loads(payload))}
    return {f'data/{name}.{language}.js': (
        '/* Generated from the Foundation of Truth SQLite master (schema v60). Do not edit. */\n'
        f'(globalThis.FOT_TRANSLATED=globalThis.FOT_TRANSLATED||{{}})[{dump(f"{name}.{language}")}]={dump(value)};\n').encode('utf-8')
        for (name, language), value in sorted(files.items())}


# ---------- saving ----------

def ready(db):
    version = db.execute('PRAGMA user_version').fetchone()[0]
    if version < 60:
        raise Problem(f'This master database is version {version}. The lesson editor needs version 60. Bring it up to date first.')


def validate_kind(db, kind):
    """The checks the full build makes for this kind of lesson. The other kinds were not touched."""
    name = {'lesson': 'fot_curriculum', 'topic': 'fot_prayer', 'disciple': 'fot_discipleship', 'jesus': 'fot_jesus', 'study': 'fot_study', 'bcad': 'fot_phase9_bc_ad_sqlite',
            'bh': 'fot_phase10_bible_history_sqlite', 'hymn': 'fot_english_hymnal', 'daniel': 'fot_lessons_v14', 'five': 'fot_lessons_v14', 'road': 'fot_lessons_v14', 'standards': 'fot_lessons_v14'}.get(kind)
    if name:
        __import__(name).validate(db)
    elif kind == 'history':
        import fot_historical_studies
        fot_historical_studies.complete(db)


def titles_differ(db, kind, item, record):
    title = KINDS[kind]['title']
    for r in of_kind(db, kind):
        if key_of(kind, r) != item and r[title].strip().casefold() == record[title].strip().casefold():
            raise Problem((str(title), f'Another {KINDS[kind]["one"]} already has the title “{record[title]}”.'))


def keep(db, kind, item, language, action, before, after, note=''):
    db.execute('INSERT INTO lesson_revision(kind,item,language,saved_at,action,note,before_payload,after_payload) VALUES(?,?,?,?,?,?,?,?)',
               (kind, item, language, datetime.now(timezone.utc).isoformat(timespec='seconds'), action, note[:300],
                None if before is None else dump(before), None if after is None else dump(after)))
    return db.execute('SELECT last_insert_rowid()').fetchone()[0]


def save(db, kind, item, record, base=None, language='en', note='', action='edit', words_still_right=False, status='draft'):
    """One save of one lesson. base: the fingerprint of the lesson that was opened, so a newer save is not lost."""
    if kind not in KINDS or language not in LANGUAGES:
        raise Problem('This kind of lesson is not known.')
    ready(db)
    db.execute('BEGIN IMMEDIATE')
    try:
        db.execute('PRAGMA defer_foreign_keys=ON')
        if language == 'en':
            result = save_english(db, kind, item, record, base, note, action, words_still_right)
        else:
            result = save_words(db, kind, item, record, base, language, note, action, status)
        db.execute('COMMIT')
        return result
    except BaseException as error:
        if db.in_transaction:
            db.execute('ROLLBACK')
        if isinstance(error, Problem) or not isinstance(error, (ValueError, sqlite3.Error)):
            raise
        raise Problem(f'The master refused this change, and nothing was saved: {error}') from error


def save_english(db, kind, item, record, base, note, action, words_still_right):
    new = item == ''
    if new:
        if not KINDS[kind].get('add'):
            raise Problem('A new lesson of this kind cannot be added here.')
        item, before = next_number(db, kind), None
        record = [int(item), *record[1:]] if kind == 'lesson' else {'refsBy': 'FOT editor', **record, 'number': item}
    else:
        before = read(db, kind, item) if action != 'restore' or exists(db, kind, item) else None
        if base and (before is None or base != fingerprint(before)):
            raise Conflict('This lesson was saved somewhere else after you opened it. Open it again before you save.')
    record = normal(db, kind, record, before)
    if key_of(kind, record) != item:
        raise Problem('The number of a lesson cannot be changed.')
    check(db, kind, record)
    titles_differ(db, kind, item, record)
    if record == before:
        return {'item': item, 'record': record, 'base': fingerprint(record), 'changed': False}
    words = {} if before is None else {x: translation(db, kind, item, x) for x in ('tl', 'ceb')}
    fresh = {x: w and w[1] == current_mark(kind, before) for x, w in words.items()}
    write(db, kind, item, record)
    for language, w in words.items():
        if w:
            put_translation(db, kind, item, language, w[0], record, moved(kind, before, record, w[2]), bool(fresh[language] and words_still_right))
    after = read(db, kind, item)
    if after != record:
        raise Problem('The lesson did not come back from the master as it was written. Nothing was saved.')
    record = after
    validate_kind(db, kind)
    revision = keep(db, kind, item, 'en', 'add' if before is None and action != 'restore' else action, before, record, note)
    return {'item': item, 'record': record, 'base': fingerprint(record), 'changed': True, 'revision': revision,
            'old_words': [x for x, w in words.items() if w and not (fresh[x] and words_still_right)]}


def next_number(db, kind):
    """A number is never used again, so a kept link or a saved schedule never opens another lesson or hymn."""
    used = [i for i, in db.execute('SELECT item FROM lesson_revision WHERE kind=?', (kind,))]
    if kind == 'hymn':
        now = [n for n, in db.execute("SELECT number FROM hymn WHERE language='en'")]
        return f'E{1 + max(int(n[1:]) for n in used + now):03}'
    return str(1 + max([102, *map(int, used), *(i for i, in db.execute('SELECT id FROM curriculum_lesson'))]))


def exists(db, kind, item):
    try:
        read(db, kind, item)
        return True
    except Problem:
        return False


def save_words(db, kind, item, record, base, language, note, action, status):
    if kind != 'topic' and kind not in WORDS:
        raise Problem('This lesson is kept in English only.')
    if status not in ('draft', 'reviewed'):
        raise Problem('Choose draft or checked.')
    english, old = read(db, kind, item), translation(db, kind, item, language)
    if base and base != words_base(english, old):
        raise Conflict('This lesson was saved somewhere else after you opened it. Open it again before you save.')
    record = merge(kind, english, record)
    check(db, kind, record, language)
    put_translation(db, kind, item, language, status, english, record, True)
    after = translation(db, kind, item, language)
    if after[2] != record:
        raise Problem('The lesson did not come back from the master as it was written. Nothing was saved.')
    revision = keep(db, kind, item, language, action if old else 'add', old and old[2], record, note)
    return {'item': item, 'record': record, 'base': words_base(english, after), 'changed': True, 'revision': revision, 'status': status, 'old_words': []}


def words_base(english, words):
    return fingerprint([fingerprint(english), words and [words[0], words[2]]])


def open_lesson(db, kind, item, language='en'):
    """What the editor needs to show one lesson."""
    ready(db)
    if kind not in KINDS:
        raise Problem('This kind of lesson is not known.')
    english = read(db, kind, item)
    out = {'kind': kind, 'item': item, 'language': language, 'record': english, 'base': fingerprint(english),
           'words': {x: s for k, i, x, s in translations(db) if (k, i) == (kind, item)}}
    if language != 'en':
        words = translation(db, kind, item, language)
        out |= {'english': english, 'record': words[2] if words else english, 'status': words[0] if words else 'draft', 'base': words_base(english, words), 'new': words is None}
    return out


def delete(db, kind, item, base):
    ready(db)
    if not KINDS[kind].get('delete'):
        raise Problem('A lesson of this kind cannot be removed here.')
    db.execute('BEGIN IMMEDIATE')
    try:
        db.execute('PRAGMA defer_foreign_keys=ON')
        before = read(db, kind, item)
        if base != fingerprint(before):
            raise Conflict('This lesson was saved somewhere else after you opened it. Open it again first.')
        uses = used_by(db, int(item)) if kind == 'lesson' else []
        if uses:
            raise Problem('Other parts of the app point to this lesson, so it stays: ' + ', '.join(uses[:6]) + '.')
        for language in ('tl', 'ceb'):
            words = translation(db, kind, item, language)
            if words:
                keep(db, kind, item, language, 'delete', words[2], None)
                put_translation(db, kind, item, language, '', None, None, False)
        write_lesson(db, int(item), None) if kind == 'lesson' else write_hymn(db, item, None)
        validate_kind(db, kind)
        revision = keep(db, kind, item, 'en', 'delete', before, None)
        db.execute('COMMIT')
        return {'item': item, 'revision': revision, 'title': before[KINDS[kind]['title']]}
    except BaseException:
        if db.in_transaction:
            db.execute('ROLLBACK')
        raise


def history(db, kind=None, item=None, limit=200):
    """The saved changes, newest first."""
    where, values = (' WHERE kind=? AND item=?', (kind, item)) if item else ('', ())
    rows = db.execute(f'SELECT id,kind,item,language,saved_at,action,note,before_payload,after_payload FROM lesson_revision{where} ORDER BY id DESC LIMIT ?', (*values, limit))
    out = []
    for ident, kind_, item_, language, at, action, note, before, after in rows.fetchall():
        title = json.loads(after or before)[KINDS[kind_]['title']]
        out.append({'id': ident, 'kind': kind_, 'item': item_, 'language': language, 'at': at, 'action': action, 'note': note, 'title': title, 'hasBefore': before is not None, 'hasAfter': after is not None})
    return out


def revision(db, ident, side):
    row = db.execute(f"SELECT kind,item,language,{'before_payload' if side == 'before' else 'after_payload'} FROM lesson_revision WHERE id=?", (ident,)).fetchone()
    if not row or row[3] is None:
        raise Problem('There is no such earlier version.')
    return row[0], row[1], row[2], json.loads(row[3])


def restore(db, ident, side='before', base=None):
    """Puts an earlier text back as a new save. Nothing in the history changes."""
    kind, item, language, record = revision(db, ident, side)
    return save(db, kind, item, record, base, language, f'Version {ident} put back', 'restore')


# ---------- the app's files ----------

def encode(text, name, value):
    """The new text of a data file with another value for one name, written the way the file is written."""
    from fot_master import js_value
    old, start, end = spans(text)[name]
    for write_ in (js_value, lambda v: json.dumps(v, ensure_ascii=False, indent=2), lambda v: json.dumps(v, ensure_ascii=False, indent=1)):
        if write_(old) == text[start:end]:
            return text[:start] + write_(value) + text[end:]
    raise Problem(f'The app file that holds {name} is not written the way the master writes it.')


def put_in(db, kind, item, text, name):
    """The app file with this one lesson as the master has it. Every other lesson in the file stays to the letter."""
    if kind == 'hymn':
        return render(db, STORE['hymn'][0]).decode('utf-8')
    value = spans(text)[name][0]
    lesson = read(db, kind, item) if exists(db, kind, item) else None
    if kind in ONE:
        return encode(text, name, lesson)
    rows = records(kind, value)
    at = next((i for i, r in enumerate(rows) if key_of(kind, r) == item), None)
    if lesson is None:
        rows[:] = [r for r in rows if key_of(kind, r) != item]
    elif at is None:
        rows.append(lesson)
        if kind == 'lesson':
            rows.sort(key=lambda r: r[0])
    else:
        if isinstance(lesson, dict):  # the parts keep the order they have in the file
            lesson = {**{k: lesson[k] for k in rows[at] if k in lesson}, **lesson}
        rows[at] = lesson
    text = encode(text, name, value)
    if name == 'LESSONS':
        text = encode(text, 'BOOKLESSONS', audit.get_dataset(db, LESSONS, 'BOOKLESSONS'))
    if name == 'CURRICULUM':
        text = encode(text, 'CURRICULUM_TOPICS', dict(db.execute('SELECT topic_key,name FROM curriculum_topic ORDER BY ordinal')))
    return text


def update_files(db, root, changes):
    """Writes the changed lessons into the app folder. changes: {(kind, item, language)}. Returns the files that changed."""
    root, out = Path(root), {}
    get = lambda f: out.get(f) or (root / f).read_bytes().decode('utf-8').replace('\r\n', '\n')
    for kind, item, language in sorted(changes):
        if language == 'en':
            asset, name = place(kind, item)
            out[asset] = put_in(db, kind, item, get(asset), name)
            if kind == 'jesus' and db.execute('SELECT 1 FROM related_study WHERE lesson_id=?', (int(item),)).fetchone():
                for study, in db.execute('SELECT id FROM related_study WHERE lesson_id=?', (int(item),)).fetchall():
                    out[STORE['study'][0]] = put_in(db, 'study', study, get(STORE['study'][0]), STORE['study'][1])
    import fot_translations as tr
    words = {**render_words(db), **{tr.asset('topic-lessons', x): tr.file('topic-lessons', x, tr.lessons(db, x)) for x in tr.LANGUAGES}}
    # A translated file is asked for only when it is listed (lessonWords in js/core.js), and saved for offline use (sw.js).
    for name in sorted(set(WORDS.values())):
        for language in ('tl', 'ceb'):
            f = f'data/{name}.{language}.js'
            if f not in words:
                out[f] = None
            # In sw.js the data files stand by their short name: 'topic-lessons.ceb','lessons.tl'.
            for page, line, entry, known in (('index.html', r'<script src="{}\?v=(\d+)"></script>\n', '<script src="{}?v={}"></script>\n', 'data/topic-lessons.ceb.js'), ('sw.js', r",'{}'", ",'{}'", 'topic-lessons.ceb')):
                text, own = get(page), f if page == 'index.html' else Path(f).stem
                there, first = (re.search(line.format(re.escape(x)), text) for x in (own, known))
                if f in words and not there:
                    out[page] = text[:first.end()] + entry.format(own, *first.groups()) + text[first.end():]
                elif f not in words and there:
                    out[page] = text[:there.start()] + text[there.end():]
    out.update({f: raw.decode('utf-8') for f, raw in words.items()})
    changed = []
    for f, text in out.items():
        path = root / f
        if text is None:
            if path.exists():
                path.unlink()
                changed.append(f)
        elif not path.exists() or path.read_bytes() != text.encode('utf-8'):
            path.write_bytes(text.encode('utf-8'))
            changed.append(f)
    return sorted(changed)
