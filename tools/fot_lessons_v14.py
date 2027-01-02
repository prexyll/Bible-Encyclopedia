"""Schema v14: Daniel 9 and Gospel Sharing lessons inside the authoritative master.

The four reviewed SQL sources already in this repository are applied unchanged. The browser
files are then deterministic exports of the master, so no lesson is lost in a full export.
"""
import json, re, sqlite3
from pathlib import Path

HERE = Path(__file__).resolve().parent
VERSION = 14
SOURCES = ('fot_daniel_seventy_weeks.sql', 'fot_gospel_five_things.sql', 'fot_gospel_roads.sql',
           'fot_gospel_three_standards.sql', 'fot_gospel_v14.sql')
ASSETS = ('data/fot-daniel-lesson.js', 'data/fot-gospel-five-things.js', 'data/fot-gospel-roads.js', 'data/fot-gospel-three-standards.js')
COUNTS = {'daniel_seventy_weeks_lesson': 1, 'daniel_seventy_weeks_section': 11, 'daniel_seventy_weeks_timeline': 7,
          'fot_gospel_sharing_lesson': 1, 'fot_gospel_sharing_section': 6, 'fot_gospel_road': 7, 'fot_gospel_road_step': 33,
          'fot_gospel_standard': 4, 'fot_gospel_standard_lesson': 1, 'fot_gospel_sharing_part': 8}
REQUIREMENTS = [('Three Requirements of God', ''), ('1. Be Holy', '1 Peter 1:16'), ('2. Without Shedding of Blood', 'Hebrews 9:22'),
                ('3. Without Faith It Is Impossible to Please God', 'Hebrews 11:6')]
FIVE = ['Sin', 'Death', 'Judgment', 'Hell', 'Heaven', 'How to Respond to the Gospel']
ROADS = ['romans', 'john', 'corinthians', 'acts', 'ephesians', 'isaiah', 'revelation']


def require(condition, message):
    if not condition:
        raise ValueError(message)


def apply(db):
    for name in SOURCES:
        db.executescript((HERE / name).read_text(encoding='utf-8'))


def check_reference(db, text):
    match = re.fullmatch(r'(.+) (\d+):(\d+)(?:-(\d+))?', text)
    require(match, f'Unsupported reference: {text}')
    name, chapter, first, last = match[1], int(match[2]), int(match[3]), int(match[4] or match[3])
    row = db.execute('SELECT id FROM book WHERE name_kjv=?', ('Psalms' if name == 'Psalm' else name,)).fetchone()
    require(row and db.execute('SELECT count(*) FROM canonical_verse WHERE book_id=? AND chapter=? AND verse BETWEEN ? AND ?',
            (row[0], chapter, first, last)).fetchone()[0] == last - first + 1, f'Reference is not in the KJV: {text}')


def validate(db):
    edited = version(db) >= 60  # the administrator may change the words (tools/fot_lesson_editor.py); the references are still checked
    for table, count in COUNTS.items():
        require(db.execute(f'SELECT count(*) FROM {table}').fetchone() == (count,), f'Incomplete {table}')
    require(edited or [r[0] for r in db.execute('SELECT title FROM fot_gospel_sharing_section ORDER BY ordinal')] == FIVE, 'The original points changed')
    require([r[0] for r in db.execute('SELECT id FROM fot_gospel_road ORDER BY rowid')] == ROADS, 'Gospel Roads changed')
    for table in ('daniel_seventy_weeks_section', 'daniel_seventy_weeks_timeline', 'fot_gospel_sharing_section', 'fot_gospel_sharing_part'):
        for refs, in db.execute(f'SELECT kjv_references FROM {table}').fetchall():
            for ref in filter(None, (r.strip() for r in refs.split(';'))):
                check_reference(db, ref)
    for column, table in (('refs', 'fot_gospel_road_step'), ('kjv_references', 'fot_gospel_standard')):
        for refs, in db.execute(f'SELECT {column} FROM {table}').fetchall():
            for ref in refs.split(';'):
                check_reference(db, ref.strip())
    require(edited or [r[0] for r in db.execute("SELECT kjv_references FROM fot_gospel_sharing_part WHERE part_group='requirements' ORDER BY ordinal")][1:5]
            == ['2 Corinthians 5:21', 'Romans 3:26', 'Romans 6:23', 'Matthew 3:17'], 'The approved Scripture order changed')

    if version(db) >= 34:
        validate_requirements(db)


def version(db):
    return db.execute('PRAGMA user_version').fetchone()[0]


def validate_requirements(db):
    """v34: three headings with their verses in Five Things, and the complete lesson under the same headings."""
    edited = version(db) >= 60
    require(edited or db.execute('SELECT title,kjv_references FROM gospel_requirement ORDER BY ordinal').fetchall() == REQUIREMENTS,
            'The three requirements, their verses or their order changed')
    require(edited or [r[0] for r in db.execute('SELECT title FROM gospel_standard_part ORDER BY ordinal')] == [t for t, _ in REQUIREMENTS[1:]],
            'The complete lesson must use the three requirements as its structure')
    require(db.execute('SELECT count(*) FROM gospel_standard_study').fetchone() == (1,), 'Incomplete gospel_standard_study')
    require(edited or db.execute('SELECT count(DISTINCT part_ordinal),count(*) FROM gospel_standard_point').fetchone() == (3, 12),
            'Incomplete gospel_standard_point')
    for table in ('gospel_requirement', 'gospel_standard_part', 'gospel_standard_point'):
        for refs, in db.execute(f'SELECT kjv_references FROM {table}').fetchall():
            for ref in filter(None, (r.strip() for r in refs.split(';'))):
                check_reference(db, ref)


def asset(name, value, schema=14):
    return (f'/* Generated from the Foundation of Truth SQLite master, schema v{schema}. Do not edit. */\nconst ' + name + ' = '
            + json.dumps(value, ensure_ascii=False, indent=2) + ';\n').encode('utf-8')


def render(db):
    """All four browser files, keyed by path."""
    validate(db)
    rows = lambda sql, *keys: [dict(zip(keys, r)) for r in db.execute(sql)]
    daniel = rows('SELECT id,title,doctrine,summary,source_notes FROM daniel_seventy_weeks_lesson', 'id', 'title', 'doctrine', 'summary', 'notes')[0]
    daniel['sections'] = rows('SELECT ordinal,heading,explanation,kjv_references FROM daniel_seventy_weeks_section ORDER BY ordinal', 'ordinal', 'heading', 'explanation', 'refs')
    daniel['timeline'] = rows('SELECT ordinal,label,chronology,kjv_references,certainty FROM daniel_seventy_weeks_timeline ORDER BY ordinal', 'ordinal', 'label', 'chronology', 'refs', 'certainty')
    five = rows('SELECT id,title,subtitle,source FROM fot_gospel_sharing_lesson', 'id', 'title', 'subtitle', 'source')[0]
    five['sections'] = rows('SELECT title,explanation,kjv_references FROM fot_gospel_sharing_section ORDER BY ordinal', 'title', 'explanation', 'refs')
    part = "SELECT title,explanation,kjv_references FROM fot_gospel_sharing_part WHERE part_group='{}' ORDER BY ordinal"
    five['sinTypes'] = rows(part.format('sin-types'), 'title', 'explanation', 'refs')
    five['requirements'] = rows(part.format('requirements'), 'title', 'explanation', 'refs')
    roads = rows('SELECT id,title,description FROM fot_gospel_road ORDER BY rowid', 'id', 'title', 'description')
    for road in roads:
        road['steps'] = [dict(zip(('number', 'title', 'refs', 'explanation'), r)) for r in db.execute(
            'SELECT ordinal,title,refs,explanation FROM fot_gospel_road_step WHERE road_id=? ORDER BY ordinal', (road['id'],))]
    standards = rows('SELECT title,intro FROM fot_gospel_standard_lesson', 'title', 'intro')[0]
    standards['sections'] = rows('SELECT title,explanation,kjv_references FROM fot_gospel_standard ORDER BY ordinal', 'title', 'explanation', 'refs')
    schema = 14
    if version(db) >= 34:
        schema = 34
        five['requirements'] = rows("SELECT title,'',kjv_references FROM gospel_requirement ORDER BY ordinal", 'title', 'explanation', 'refs')
        standards = rows('SELECT title,intro FROM gospel_standard_study', 'title', 'intro')[0]
        standards['sections'] = rows('SELECT ordinal,title,kjv_references FROM gospel_standard_part ORDER BY ordinal', 'number', 'title', 'refs')
        for part in standards['sections']:
            part['points'] = [dict(zip(('title', 'explanation', 'refs'), r)) for r in db.execute(
                'SELECT title,explanation,kjv_references FROM gospel_standard_point WHERE part_ordinal=? ORDER BY ordinal', (part.pop('number'),))]
    return dict(zip(ASSETS, (asset('FOT_DANIEL_LESSON', daniel), asset('FOT_GOSPEL_FIVE_THINGS', five, schema),
                             asset('FOT_GOSPEL_ROADS', roads), asset('FOT_GOSPEL_STANDARDS', standards, schema))))
