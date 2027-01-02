"""Schema v30, with the v36 Four Rights of Baptism in step 2: the New Believers discipleship course, read from the master and exported for the browser.

The content lives in fot_discipleship_v30.sql. Existing lessons and theology studies are referenced by number;
their words stay in their own records. To change the course after v30 is released, write a new schema step.
"""
import json, re

ASSET = 'data/discipleship.js'
STEPS = 14
TITLES = ('Assurance of Salvation', 'Why a Believer Should Be Baptized', 'Becoming Part of a Local Church', 'The Lord’s Supper',
          'Daily Bible Reading and Prayer', 'Christian Growth and Obedience', 'The Believer’s Responsibilities',
          'Spiritual Gifts and Their Purpose', 'Discovering Opportunities to Serve', 'Church Ministries and Involvement',
          'Stewardship, Giving and Faithfulness', 'Sharing the Gospel with Others', 'Christian Fellowship and Accountability',
          'Living a Faithful Christian Life')
KINDS = ('command', 'promise', 'pattern', 'teaching', 'practice', 'view')
PAGES = ('#/study/reading', '#/study/lesson/five-things-to-know-to-be-saved')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def steps(db):
    return [json.loads(p) for p, in db.execute('SELECT payload FROM discipleship_step ORDER BY step')]


def extra(step):
    """The v36 teaching a step may have: the Four Rights, then further teaching."""
    return step.get('rights', []) + step.get('teaching', [])


def references(step):
    """Every KJV reference a step names, including those written inside its sentences and table cells."""
    split = lambda s: [r.strip() for r in s.split(';') if r.strip()]
    out = split(step['main']) + split(step['related'])
    for duty in step['duties']:
        out += split(duty['refs'])
    for point in step['points']:
        out += point[2]
    for item in extra(step):
        out += item['refs']
    cells = [c for item in extra(step) for row in item.get('rows', []) for c in row]
    out += [c for c in cells if re.fullmatch(r'(?:[1-3] )?[A-Z][a-z]+ \d+:\d+(?:-\d+)?', c)]
    prose = [step['context'], step['apply'], *(d['text'] for d in step['duties']), *(p[1] for p in step['points']),
             step.get('intro', ''), *step.get('review', []), *(item['text'] for item in extra(step)), *cells]
    for text in prose:
        out += re.findall(r'\(((?:[1-3] )?[A-Z][a-z]+ \d+:\d+(?:-\d+)?)', text)
        # The later references in a group such as (Acts 8:12; Acts 18:8) are checked too.
        for group in re.findall(r'\(([^()]*\d+:\d+[^()]*;[^()]*)\)', text):
            out += [r.strip() for r in group.split(';')[1:]]
    return out


def check_reference(db, text):
    match = re.fullmatch(r'(.+) (\d+):(\d+)(?:-(\d+))?', text)
    require(match, f'Unsupported reference: {text}')
    name, chapter, first, last = match[1], int(match[2]), int(match[3]), int(match[4] or match[3])
    row = db.execute('SELECT id FROM book WHERE name_kjv=?', ('Psalms' if name == 'Psalm' else name,)).fetchone()
    require(row and last >= first and db.execute(
        'SELECT count(*) FROM canonical_verse WHERE book_id=? AND chapter=? AND verse BETWEEN ? AND ?',
        (row[0], chapter, first, last)).fetchone()[0] == last - first + 1, f'Reference is not in the KJV: {text}')


def validate(db):
    rows = db.execute('SELECT step,title,payload FROM discipleship_step ORDER BY step').fetchall()
    require([r[0] for r in rows] == list(range(1, STEPS + 1)), 'The course must have steps 1 to 14')
    # From v60 the administrator may change a title (tools/fot_lesson_editor.py).
    require(db.execute('PRAGMA user_version').fetchone()[0] >= 60 or tuple(r[1] for r in rows) == TITLES, 'Course subjects or their order changed')
    require(db.execute('SELECT count(*) FROM discipleship_course').fetchone() == (1,), 'Missing course heading')
    payloads = lambda name: [json.loads(p) for p, in db.execute(
        "SELECT payload FROM dataset_record WHERE asset_path=? AND dataset_name=? ORDER BY ordinal", name)]
    lessons = {r[0] for r in payloads(('data/lessons.js', 'LESSONS'))}
    lessons |= {n for n, in db.execute('SELECT id FROM curriculum_lesson')}
    studies = {r['n'] for r in payloads(('data/theology.js', 'THEOLOGY'))}
    for number, title, payload in rows:
        step = json.loads(payload)
        require(step['step'] == number and step['title'] == title, f'Step {number} heading differs from its record')
        for key in ('objective', 'main', 'context', 'apply', 'related', 'next'):
            require(step[key].strip(), f'Step {number} has no {key}')
        require(step['reuse'] and step['duties'], f'Step {number} needs teaching and responsibilities')
        require(all(d['kind'] in KINDS and d['title'] and d['text'] for d in step['duties']), f'Step {number} duty is incomplete')
        # A command or a promise is only called one when a verse is given for it.
        require(all(d['refs'] for d in step['duties'] if d['kind'] != 'practice'), f'Step {number} duty has no Scripture')
        for link in step['reuse'] + step['more']:
            if link[0] == 'page':
                require(link[1] in PAGES and link[2], f'Step {number} links to an unknown page')
            else:
                require(link[1] in {'lesson': lessons, 'theo': studies}[link[0]], f'Step {number} links to a missing {link[0]} {link[1]}')
        for item in extra(step):
            require(item['title'] and item['text'].strip(), f'Step {number} teaching is incomplete')
            require(len({len(row) for row in item.get('rows', [])}) < 2, f'Step {number} has an uneven table')
        for ref in references(step):
            check_reference(db, ref)


def render(db):
    validate(db)
    title, intro = db.execute('SELECT title,intro FROM discipleship_course').fetchone()
    course = {'title': title, 'intro': intro, 'steps': steps(db)}
    return ('// Generated from the Foundation of Truth SQLite master (schema v36). Do not edit.\n'
            'const DISCIPLESHIP=' + json.dumps(course, ensure_ascii=False, separators=(',', ':')) + ';\n').encode('utf-8')


def export(database, output):
    import sqlite3
    from contextlib import closing
    with closing(sqlite3.connect(database.resolve().as_uri() + '?mode=ro', uri=True)) as db:
        output.write_bytes(render(db))


if __name__ == '__main__':
    import argparse
    from pathlib import Path
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--database', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    export(args.database, args.output)
