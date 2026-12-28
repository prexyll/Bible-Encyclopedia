"""Prepare draft bindings for approved paintings shared across compatible lessons."""
import csv
import json
from pathlib import Path
import sqlite3
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
TOOLS = ROOT / 'tools'
sys.path.insert(0, str(TOOLS))
import fot_art

PAINTINGS = [
    ('SCN-F08-LE-01', 'Classroom gift analogy for salvation received by faith, Ephesians 2:8–10.',
     ('F08-BA', 'F08-RT', 'L01-LE', 'L01-BA', 'L01-RT')),
    ('SCN-F10-RT-01', 'Philip explains Scripture to the Ethiopian officer before his baptism, Acts 8.',
     ('F10-LE', 'F10-BA', 'J32-LE', 'J32-BA', 'J32-RT')),
    ('SCN-F12-BA-01', 'Jesus teaches listeners about prayer, Matthew 6:5–15.',
     ('F12-LE', 'F12-RT')),
]


def course_art(db):
    payload = json.loads(db.execute('SELECT payload FROM children_course WHERE id=1').fetchone()[0])
    assert payload['keep'] is True
    return payload['art']


def prepare_database():
    db = sqlite3.connect(':memory:')
    db.executescript("""CREATE TABLE children_course(id INTEGER PRIMARY KEY,payload TEXT);
    INSERT INTO children_course VALUES(1,'{"keep":true}');""")
    git = ['git', '-c', 'safe.directory=' + ROOT.as_posix()]
    for path in ('fot_art_v49.sql', 'fot_static_art_v50.sql', 'fot_art_v50.sql'):
        db.executescript(subprocess.check_output(
            [*git, 'show', f'origin/claude/ministry-graphics:tools/{path}'], cwd=ROOT).decode())
    steps = ('batch02', 'batch03_svg', 'batch03_scenes', 'batch03_vectors', 'batch04_diagrams',
             'batch05_classroom', 'batch06_layers', 'batch06_scenes')
    for step in steps:
        db.executescript((TOOLS / f'fot_art_{step}.sql').read_text(encoding='utf-8'))
    return db


def main():
    db = prepare_database()
    before = course_art(db)
    approved = fot_art.pictures(before)
    statements = ['-- Draft cross-lesson bindings to existing approved paintings. No asset copies or approvals.']
    bindings = {}
    for original_id, shows, targets in PAINTINGS:
        original = before['scenes'][original_id]
        assert original['status'] == 'approved'
        assert len(original['layers']) == 1
        layer = original['layers'][0]
        asset = before['assets'][layer['asset']]
        assert asset['status'] == 'approved'
        assert (ROOT / 'ministry/art' / asset['file']).stat().st_size < 100_000
        for target in targets:
            subject, age = target.split('-')
            ident = f'SCN-{target}-01'
            assert ident not in before['scenes'], ident
            bindings[f'{age}-{subject}'] = ident, original_id
            record = dict(lesson=subject, age=age, status='draft', shows=shows,
                          size=original['size'], alt=original['alt'], layers=[layer])
            value = json.dumps(record, ensure_ascii=False, separators=(',', ':')).replace("'", "''")
            key = f'$.art.scenes."{ident}"'
            statements.append(f"UPDATE children_course SET payload=json_set(payload,'{key}',json('{value}')) "
                              f"WHERE id=1 AND json_type(payload,'{key}') IS NULL;")
    sql = '\n'.join(statements) + '\n'
    db.executescript(sql)
    after = course_art(db)
    db.executescript(sql)
    assert course_art(db) == after
    assert after['assets'] == before['assets']
    assert all(after['scenes'][key] == value for key, value in before['scenes'].items())
    assert fot_art.pictures(after) == approved
    for ident, original_id in bindings.values():
        assert fot_art.compose(ident, after['scenes'][ident], after['assets']) == fot_art.compose(
            original_id, before['scenes'][original_id], before['assets'])
    (TOOLS / 'fot_art_batch07_reuse.sql').write_text(sql, encoding='utf-8')
    checklist = HERE.parent / 'batch-03/coverage.csv'
    with checklist.open(encoding='utf-8', newline='') as stream:
        rows = list(csv.reader(stream))
    for row in rows[1:]:
        if row[1] in bindings:
            ident = bindings[row[1]][0]
            row[5] = ' | '.join(dict.fromkeys(filter(None, [*row[5].split(' | '), ident])))
    with checklist.open('w', encoding='utf-8', newline='') as stream:
        csv.writer(stream).writerows(rows)
    assigned = [row for row in rows[1:] if row[4] or row[5]]
    assert len(rows) == 336
    print(len(bindings), 'new draft bindings')
    print(len({row[0] for row in assigned}), 'subjects and', len(assigned), 'lesson versions with bindings')


if __name__ == '__main__':
    main()
