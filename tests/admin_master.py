"""A small master for the tests of the administrator's tool: the lessons and hymns of the app, in the tables of schema v60.

The owner's master is not in the repository. This one is made from the app's own data files with the CREATE statements of the
schema steps, so the editor can be tested on every computer: python tests/admin_master.py <new file>
"""
from functools import lru_cache
from pathlib import Path
import json
import re
import sqlite3
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import fot_lesson_editor as editor  # noqa: E402

TABLES = '''source_asset dataset dataset_record book chapter canonical_verse curriculum_topic curriculum_lesson discipleship_course discipleship_step
topic_lesson topic_lesson_block topic_lesson_reference topic_lesson_translation topic_lesson_block_translation jesus_lesson jesus_lesson_record jesus_lesson_block
jesus_lesson_reference jesus_lesson_event related_study related_study_block related_study_reference calendar_lesson calendar_lesson_reference bc_ad_lesson bc_ad_section
bc_ad_reference bc_ad_source bc_ad_chart bible_history_lesson bible_history_section bible_history_reference bible_history_source bible_history_chart church_era
historical_study historical_section historical_source historical_reference historical_location historical_related daniel_seventy_weeks_lesson daniel_seventy_weeks_section
daniel_seventy_weeks_timeline fot_gospel_sharing_lesson fot_gospel_sharing_section fot_gospel_sharing_part fot_gospel_road fot_gospel_road_step fot_gospel_standard
fot_gospel_standard_lesson gospel_requirement gospel_standard_study gospel_standard_part gospel_standard_point visual visual_link hymn hymn_part hymn_detail'''.split()


@lru_cache(maxsize=None)
def sources():
    names = [ROOT / 'tools/fot_schema_v2.sql', *sorted((ROOT / 'tools').glob('*.sql')), *sorted((ROOT / 'tools').glob('fot_*.py'))]
    return [p.read_text(encoding='utf-8') for p in names]


def statement(table):
    for text in sources():
        m = re.search(r'CREATE TABLE(?: IF NOT EXISTS)? ' + table + r'\s*\(', text)
        if not m:
            continue
        depth, at = 1, m.end()
        while depth:
            depth += {'(': 1, ')': -1}.get(text[at], 0)
            at += 1
        rest = re.match(r'\s*(?:WITHOUT ROWID|STRICT)?', text[at:])
        return text[m.start():at + rest.end()]
    raise ValueError(f'No schema step makes the table {table}')


@lru_cache(maxsize=None)
def written_by_hand():
    """These older files are JavaScript, not JSON: the build's own reader (Node) reads them."""
    return editor.audit.extract_roots(ROOT, ['data/terms.js', 'data/gospel-harmony.js', 'data/history.js', 'data/gospel-chronology.js'])['datasets']


def data(path, name):
    if path in written_by_hand():
        return written_by_hand()[path][name]
    return editor.spans((ROOT / path).read_text(encoding='utf-8'))[name][0]


def put(db, table, *rows):
    for row in rows:
        db.execute(f'INSERT INTO {table} VALUES({",".join("?" * len(row))})', row)


def dataset(db, path, name):
    value = data(path, name)
    if not db.execute('SELECT 1 FROM source_asset WHERE path=?', (path,)).fetchone():
        text = (ROOT / path).read_text(encoding='utf-8')
        comments = '\n'.join(l for l in text.splitlines() if l.startswith('//') and not l.startswith('// Generated from Foundation of Truth SQLite'))
        db.execute('INSERT INTO source_asset(path,scope,sha256,byte_count,rights_review,comments) VALUES(?,?,?,?,?,?)', (path, 'browser', '0' * 64, len(text), 'test', comments))
    rows = list(value.items()) if isinstance(value, dict) else list(enumerate(value))
    put(db, 'dataset', (path, name, 'object' if isinstance(value, dict) else 'array', len(rows)))
    put(db, 'dataset_record', *[(path, name, i, str(k), editor.dump(v)) for i, (k, v) in enumerate(rows)])


def build(target):
    target = Path(target)
    target.unlink(missing_ok=True)
    db = sqlite3.connect(target, isolation_level=None)
    db.executescript('PRAGMA journal_mode=MEMORY; PRAGMA synchronous=OFF; BEGIN; PRAGMA defer_foreign_keys=ON;')
    for table in TABLES:
        db.execute(statement(table))
    for i, b in enumerate(data('data/books.js', 'BIBLE_BOOKS'), 1):
        put(db, 'book', (i, b['KJV'], b['ADB'], b['BUGNA']))
        put(db, 'chapter', *[(i, c, n) for c, n in enumerate(b['counts'], 1)])
        put(db, 'canonical_verse', *[(i, c, v) for c, n in enumerate(b['counts'], 1) for v in range(1, n + 1)])
    for path, names in {'data/lessons.js': ('LESSON_TOPICS', 'LESSONS', 'BOOKLESSONS'), 'data/theology.js': ('THEO_CATS', 'THEOLOGY'), 'data/passage-notes.js': ('PASSAGE_NOTES',),
                        'data/terms.js': ('TERMS',), 'data/history.js': ('PROPHECIES',), 'data/gospel-harmony.js': ('GOSPEL_HARMONY',), 'data/gospel-chronology.js': ('GOSPEL_CHRONOLOGY',)}.items():
        for name in names:
            dataset(db, path, name)
    put(db, 'curriculum_topic', *[(k, i, n) for i, (k, n) in enumerate(data(editor.CURRICULUM, 'CURRICULUM_TOPICS').items(), 1)])
    put(db, 'curriculum_lesson', *[(l[0], l[2], l[1], editor.dump(l)) for l in data(editor.CURRICULUM, 'CURRICULUM')])
    every = lambda kind: editor.records(kind, data(*editor.STORE[kind]))
    course = data(*editor.STORE['disciple'])
    put(db, 'discipleship_course', (1, course['title'], course['intro']))
    put(db, 'discipleship_step', *[(s['step'], s['title'], editor.dump(s)) for s in course['steps']])
    put(db, 'topic_lesson', *[(x['slug'], i, x['group'], x['t'], x['step'], x['main'], x['summary']) for i, x in enumerate(every('topic'))])
    for x in every('jesus'):
        put(db, 'jesus_lesson', (x['n'], x['p'], x['t']))
        put(db, 'jesus_lesson_record', *[(x['n'], i, e) for i, e in enumerate(x['records'])])
    put(db, 'calendar_lesson', *[(x['id'], x['title'], x['history'], x['bible']) for x in every('calendar')])
    put(db, 'bc_ad_lesson', *[(x['id'], x['title'], x['summary'], x['application'], x['tool']) for x in every('bcad')])
    put(db, 'bible_history_lesson', *[(x['id'], x['title'], x['summary'], x['application']) for x in every('bh')])
    put(db, 'church_era', *[tuple(e[k] for k in ('id', 'slug', 'title', 'start', 'end')) for e in data('data/church-history.js', 'FOT_CHURCH_HISTORY')['eras']])
    for x in every('history'):
        put(db, 'historical_study', tuple(x[k] for k in ('id', 'module', 'title', 'year', 'era', 'category', 'people', 'date_note', 'application', 'illustration')))
        put(db, 'historical_source', *[tuple(s[k] for k in ('study_id', 'ordinal', 'title', 'url', 'kind', 'rights')) for s in x['sources']])
        put(db, 'historical_location', *[tuple(s[k] for k in ('study_id', 'ordinal', 'name', 'lat', 'lon', 'certainty')) for s in x['locations']])
        put(db, 'historical_related', *[(x['id'], r) for r in x['related']])
    daniel, five, standards = (every(k)[0] for k in ('daniel', 'five', 'standards'))
    put(db, 'daniel_seventy_weeks_lesson', (daniel['id'], daniel['title'], daniel['doctrine'], daniel['summary'], daniel['notes']))
    put(db, 'fot_gospel_sharing_lesson', (five['id'], five['title'], five['subtitle'], five['source']))
    put(db, 'fot_gospel_sharing_section', *[(five['id'], i, s['title'], s['explanation'], s['refs']) for i, s in enumerate(five['sections'], 1)])
    put(db, 'fot_gospel_sharing_part', *[(five['id'], 1, 'sin-types', i, s['title'], s['explanation'], s['refs']) for i, s in enumerate(five['sinTypes'], 1)],
        *[(five['id'], 2, 'requirements', i, 'Before v34', '-', '') for i in range(1, 7)])
    put(db, 'gospel_requirement', *[(i, s['title'], s['refs']) for i, s in enumerate(five['requirements'])])
    put(db, 'fot_gospel_standard_lesson', ('before-v34', 'Before v34', '-'))
    put(db, 'fot_gospel_standard', *[(i, 'Before v34', '-', 'John 3:16') for i in range(1, 5)])
    put(db, 'gospel_standard_study', ('three-standards', standards['title'], standards['intro']))
    put(db, 'gospel_standard_part', *[(i, 'three-standards', s['title'], s['refs']) for i, s in enumerate(standards['sections'], 1)])
    put(db, 'fot_gospel_road', *[(x['id'], x['title'], x['description']) for x in every('road')])
    for v in data('data/visuals.js', 'FOT_VISUALS'):
        put(db, 'visual', (v['id'], v['batch'], v['slug'], v['title'], editor.dump(v)))
        put(db, 'visual_link', *[(v['id'], kind, str(n)) for kind in ('lesson', 'theology') for n in v.get(kind, [])])
    for h in data('data/fot-english-hymns.js', 'FOT_ENGLISH_HYMNS'):
        put(db, 'hymn', ('en', h['number'], h['title'], h['author'], '', h['source'], h['rights'], h['rightsNote']))
        put(db, 'hymn_part', *[('en', h['number'], i, {'v': 'verse', 'c': 'chorus'}[h['parts'][n][0]], h['parts'][n][1]) for i, n in enumerate(h['order'], 1)])
        put(db, 'hymn_detail', ('en', h['number'], h['year'], h['category'], h['refs'], h['refsBy'], h['textCheck']))
    for x in every('study'):  # the block it stands behind is written below, with lesson 8
        put(db, 'related_study', (x['id'], x['t'], x['label'], x['back'], x['lesson'], x['after']))
    # The parts of these lessons go in through the editor's own writing code.
    for kind in ('topic', 'jesus', 'study', 'calendar', 'bcad', 'bh', 'history', 'daniel', 'road', 'standards'):
        for x in every(kind):
            editor.write(db, kind, editor.key_of(kind, x), x)
    db.execute("UPDATE related_study SET after_block=? WHERE id='wine'", (every('study')[0]['after'],))
    for language in ('tl', 'ceb'):
        text = (ROOT / f'data/topic-lessons.{language}.js').read_text(encoding='utf-8')
        for slug, w in json.loads(text[text.index(']=') + 2:].rstrip().rstrip(';')).items():
            english = next(x for x in every('topic') if x['slug'] == slug)
            put(db, 'topic_lesson_translation', (slug, language, w['status'], editor.topic_print(english), w['group'], w['t'], w['summary']))
            put(db, 'topic_lesson_block_translation', *[(slug, i, language, b[2]) for i, b in enumerate(w['blocks']) if b[0] != 'passage'])
    db.execute('COMMIT')
    db.executescript((ROOT / 'tools/fot_lessons_v60.sql').read_text(encoding='utf-8').replace('\r\n', '\n'))
    db.execute('PRAGMA user_version=60')
    db.close()
    return target


if __name__ == '__main__':
    print(build(sys.argv[1]))
