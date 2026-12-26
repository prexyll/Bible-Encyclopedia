"""Schema v13: Comparative Religion and Doctrinal Studies.

Additive migration of a schema-v12 master into a new file, strict validation, and the
deterministic browser export data/comparative-studies.js. No existing row is changed.
"""
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path
import argparse, hashlib, json, os, re, shutil, sqlite3, tempfile
import fot_doctrine

HERE = Path(__file__).resolve().parent
SCHEMA = HERE / 'fot_comparative_schema_v13.sql'
SEED = HERE / 'fot_comparative_v13.sql'
ASSET = 'data/comparative-studies.js'
VERSION = 13
SLUGS = ('mormonism', 'jehovahs-witnesses', 'iglesia-ni-cristo', 'kingdom-of-jesus-christ', 'mcgi-ang-dating-daan',
         'seventh-day-adventist', 'oneness-pentecostalism', 'pentecostal-charismatic', 'born-again-evangelical',
         'communism-marxism', 'freemasonry', 'knights-of-columbus', 'islam', 'atheism-agnosticism')
CATEGORY_COUNTS = {'organizations': 5, 'movements': 4, 'ideologies': 1, 'fraternal': 2, 'worldviews': 2}
# Scripture that the owner's task requires in every study (stored once, shared).
REQUIRED = {6: ('1 Corinthians 13:8-10', '1 Corinthians 14:27-33', '2 Corinthians 12:12', 'Hebrews 2:3-4', '1 John 4:1'),
            7: ('Colossians 3:16', 'Ephesians 5:19', 'Psalms 150:1-6', 'John 4:24', '1 Corinthians 14:40'),
            9: ('Romans 3:23', 'Romans 6:23', 'Romans 5:8', 'Romans 10:9-13', 'Ephesians 2:8-9')}


# v15 puts salvation and worship first (owner-approved order). Shared Scripture moves with its section.
ORDER_V15 = ('Founder and History', 'Salvation', 'Worship Style', 'Major Doctrinal Errors', 'Miracle Practices',
             'Music and Biblical Worship', 'Beliefs About God and Jesus Christ', 'Biblical Evaluation', 'How to Share the Gospel')


def layout(db):
    """(comparison section, required shared Scripture by section) for this schema version."""
    if db.execute('PRAGMA user_version').fetchone()[0] < 15:
        return 5, REQUIRED
    return 4, {5: REQUIRED[6], 6: REQUIRED[7], 9: REQUIRED[9]}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def has_table(db, name):
    return db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?", (name,)).fetchone() is not None


def reference_labels(db, table, owner, ident):
    return [f'{name} {ch}:{a}' + (f'-{z}' if z != a else '') for name, ch, a, z in db.execute(
        f'SELECT b.name_kjv,r.chapter,r.first_verse,r.last_verse FROM {table} r JOIN book b ON b.id=r.book_id '
        f'WHERE r.{owner}=? ORDER BY r.ordinal', (ident,))]


def contiguous(rows):
    return [r[0] for r in rows] == list(range(1, len(rows) + 1))


def check_quotations(db):
    """Text inside curly quotation marks must be exact KJV wording from the verse cited right after it."""
    books = {name: ident for ident, name in db.execute('SELECT id,name_kjv FROM book')}
    books['Psalm'] = books['Psalms']
    pattern = re.compile(r'“([^”]+)”(?: \(((?:[1-3] )?[A-Z][a-z]+) (\d+):(\d+)\))?')
    total = 0
    texts = 'SELECT id,body FROM comparative_point UNION ALL SELECT -id,teaching||char(10)||position FROM comparative_comparison'
    if has_table(db, 'comparative_doctrine_part'):
        texts += " UNION ALL SELECT 'doctrine '||doctrine_id||'.'||ordinal,body FROM comparative_doctrine_part"
    for ident, body in db.execute(texts):
        for words, book, chapter, verse in pattern.findall(body):
            require(book in books, f'Quotation has no KJV reference: {ident}: {words}')
            row = db.execute("SELECT text FROM verse_text WHERE edition_id='KJV' AND book_id=? AND chapter=? AND verse=?",
                             (books[book], int(chapter), int(verse))).fetchone()
            require(row and words.rstrip('.,;').casefold() in row[0].casefold(), f'Quotation is not exact KJV: {book} {chapter}:{verse}: {words}')
            total += 1
    return total


def check_links(db):
    """Every related study must exist in this same master, under the title that is shown."""
    def titles(name, pick):
        return dict(pick(json.loads(p)) for p, in db.execute('SELECT payload FROM dataset_record WHERE dataset_name=?', (name,)))
    slug = lambda s: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s.lower()))
    known = {'lesson': titles('LESSONS', lambda x: (str(x[0]), x[1])), 'theology': titles('THEOLOGY', lambda x: (str(x['n']), x['t'])),
             'term': titles('TERMS', lambda x: (slug(x['t']), x['t']))}
    for module, kind in ((11, 'church-history'), (12, 'missionary-history'), (13, 'philippine-history')):
        known[kind] = {str(i): t for i, t in db.execute('SELECT id,title FROM historical_study WHERE module=?', (module,))}
    for study, kind, target, label in db.execute('SELECT study_id,kind,target,label FROM comparative_link'):
        if kind != 'story':  # stories are drawn in js/stories.js; the JavaScript test checks them
            require(known[kind].get(target) == label, f'Unknown related study: {study}: {kind} {target} {label}')


def validate(db):
    require(db.execute('PRAGMA user_version').fetchone()[0] >= VERSION, 'Expected schema v13 or later')
    require(db.execute('PRAGMA integrity_check').fetchall() == [('ok',)] and not db.execute('PRAGMA foreign_key_check').fetchall(),
            'Comparative studies integrity failed')
    require(tuple(s for s, in db.execute('SELECT slug FROM comparative_study ORDER BY id')) == SLUGS, 'Comparative study inventory mismatch')
    require(dict(db.execute('SELECT category_id,count(*) FROM comparative_study GROUP BY category_id')) == CATEGORY_COUNTS, 'Category inventory mismatch')
    require(contiguous(db.execute('SELECT number FROM comparative_section ORDER BY number').fetchall())
            and db.execute('SELECT count(*) FROM comparative_section').fetchone() == (9,), 'Nine sections are required')
    comparison, required = layout(db)
    if db.execute('PRAGMA user_version').fetchone()[0] >= 15:
        require(tuple(t for t, in db.execute('SELECT title FROM comparative_section ORDER BY number')) == ORDER_V15, 'Section order mismatch')
        require(db.execute('SELECT count(*) FROM comparative_comparison').fetchone() == (94,), 'Comparison rows were lost')
        require(not db.execute("""SELECT 1 FROM comparative_source s LEFT JOIN comparative_source_check c ON c.study_id=s.study_id AND c.source_ordinal=s.ordinal
            WHERE c.status IS NULL OR (s.url IS NULL AND c.status<>'not-opened')""").fetchone(), 'Source without an honest check status')
    for ident, slug in db.execute('SELECT id,slug FROM comparative_study').fetchall():
        for section in range(1, 10):
            rows = db.execute('SELECT ordinal FROM comparative_point WHERE study_id=? AND section=? ORDER BY ordinal', (ident, section)).fetchall()
            if section == comparison:
                rows = db.execute('SELECT ordinal FROM comparative_comparison WHERE study_id=? ORDER BY ordinal', (ident,)).fetchall()
            require(contiguous(rows) and len(rows) >= (6 if section == comparison else 2), f'Incomplete section {section}: {slug}')
        for table, minimum in (('comparative_source', 3), ('comparative_link', 3)):
            rows = db.execute(f'SELECT ordinal FROM {table} WHERE study_id=? ORDER BY ordinal', (ident,)).fetchall()
            require(contiguous(rows) and len(rows) >= minimum, f'Incomplete {table}: {slug}')
        require(db.execute("SELECT count(*) FROM comparative_source WHERE study_id=? AND kind IN ('primary','official')", (ident,)).fetchone()[0] >= 1,
                f'No primary or official source: {slug}')
        unused = db.execute('SELECT ordinal FROM comparative_source s WHERE study_id=? AND ' + ' AND '.join(
            f'NOT EXISTS(SELECT 1 FROM {t} c WHERE c.study_id=s.study_id AND c.source_ordinal=s.ordinal)'
            for t in ('comparative_point_source', 'comparative_comparison_source'))
            + (' AND NOT EXISTS(SELECT 1 FROM comparative_doctrine_source c JOIN comparative_doctrine d ON d.id=c.doctrine_id '
               'WHERE d.study_id=s.study_id AND c.source_ordinal=s.ordinal)' if has_table(db, 'comparative_doctrine') else ''), (ident,)).fetchall()
        require(not unused, f'Source listed but never cited: {slug}: {unused}')
        require(db.execute('''SELECT 1 FROM (SELECT r.* FROM comparative_point_reference r JOIN comparative_point p ON p.id=r.point_id WHERE p.study_id=?1
            UNION ALL SELECT r.* FROM comparative_comparison_reference r JOIN comparative_comparison c ON c.id=r.comparison_id WHERE c.study_id=?1)
            WHERE book_id=49 AND chapter=2 AND first_verse<=8 AND last_verse>=9''', (ident,)).fetchone(), f'Ephesians 2:8-9 is missing: {slug}')
    require(not db.execute('SELECT 1 FROM comparative_point WHERE length(trim(body))<80 OR trim(heading)=\'\'').fetchone(), 'Incomplete study text')
    require(not db.execute("SELECT 1 FROM comparative_source WHERE trim(title)='' OR trim(publisher)='' OR trim(published)='' OR trim(rights)=''").fetchone(), 'Incomplete publication information')
    require(not db.execute('SELECT 1 FROM comparative_point_source s JOIN comparative_point p ON p.id=s.point_id WHERE p.study_id IS NOT s.study_id').fetchone()
            and not db.execute('SELECT 1 FROM comparative_comparison_source s JOIN comparative_comparison c ON c.id=s.comparison_id WHERE c.study_id<>s.study_id').fetchone(), 'Citation belongs to another study')
    require(not db.execute("""SELECT 1 FROM comparative_point p WHERE basis_id IN ('official','allegation')
        AND NOT EXISTS(SELECT 1 FROM comparative_point_source s WHERE s.point_id=p.id)""").fetchone(), 'Official teaching or allegation without a source')
    require(not db.execute("""SELECT 1 FROM comparative_comparison c WHERE NOT EXISTS(SELECT 1 FROM comparative_comparison_reference r
        WHERE r.comparison_id=c.id)""").fetchone(), 'Comparison without a KJV reference')
    for table, key in (('comparative_point_reference', 'point_id'), ('comparative_comparison_reference', 'comparison_id')):
        require(not db.execute(f'''SELECT 1 FROM {table} r WHERE (SELECT count(*) FROM canonical_verse v WHERE v.book_id=r.book_id AND v.chapter=r.chapter
            AND v.verse BETWEEN r.first_verse AND r.last_verse)<>r.last_verse-r.first_verse+1''').fetchone(), 'Invalid Scripture range')
        for ident, in db.execute(f'SELECT DISTINCT {key} FROM {table}').fetchall():
            require(contiguous(db.execute(f'SELECT ordinal FROM {table} WHERE {key}=? ORDER BY ordinal', (ident,)).fetchall()), 'Scripture order gap')
    for section, refs in required.items():
        found = set()
        for ident, in db.execute('SELECT id FROM comparative_point WHERE study_id IS NULL AND section=?', (section,)).fetchall():
            found.update(reference_labels(db, 'comparative_point_reference', 'point_id', ident))
        require(set(refs) <= found, f'Required shared Scripture missing in section {section}: {sorted(set(refs)-found)}')
    if has_table(db, 'comparative_doctrine'):
        fot_doctrine.validate(db)
    if has_table(db, 'verse_text'):
        check_quotations(db)
    if has_table(db, 'dataset_record'):
        check_links(db)


def points(db, where, args):
    result = []
    for ident, section, heading, body, basis in db.execute(
            f'SELECT id,section,heading,body,basis_id FROM comparative_point WHERE {where} ORDER BY section,ordinal', args).fetchall():
        result.append({'section': section, 'heading': heading, 'body': body, 'basis': basis,
            'sources': [n for n, in db.execute('SELECT source_ordinal FROM comparative_point_source WHERE point_id=? ORDER BY source_ordinal', (ident,))],
            'refs': reference_labels(db, 'comparative_point_reference', 'point_id', ident)})
    return result


def render(db):
    validate(db)
    version = db.execute('PRAGMA user_version').fetchone()[0]
    checks = dict(((i, n), s) for i, n, s in db.execute('SELECT study_id,source_ordinal,status FROM comparative_source_check')) if version >= 15 else {}
    data = {
        'categories': [dict(id=i, title=t, description=d) for i, t, d in db.execute('SELECT id,title,description FROM comparative_category ORDER BY ordinal')],
        'sections': [t for t, in db.execute('SELECT title FROM comparative_section ORDER BY number')],
        'basis': {i: {'label': l, 'evaluation': bool(e)} for i, l, e in db.execute('SELECT id,label,is_evaluation FROM comparative_basis ORDER BY ordinal')},
        'shared': points(db, 'study_id IS NULL', ()), 'studies': []}
    for ident, slug, category, title, cls, names, founder, origin, summary in db.execute('SELECT * FROM comparative_study ORDER BY id').fetchall():
        rows = []
        for cid, teaching, basis, position in db.execute('SELECT id,teaching,basis_id,position FROM comparative_comparison WHERE study_id=? ORDER BY ordinal', (ident,)).fetchall():
            rows.append({'teaching': teaching, 'basis': basis, 'position': position,
                'sources': [n for n, in db.execute('SELECT source_ordinal FROM comparative_comparison_source WHERE comparison_id=? ORDER BY source_ordinal', (cid,))],
                'refs': reference_labels(db, 'comparative_comparison_reference', 'comparison_id', cid)})
        data['studies'].append({'id': ident, 'slug': slug, 'category': category, 'title': title, 'classification': cls, 'names': names,
            'founder': founder, 'origin': origin, 'summary': summary, 'points': points(db, 'study_id=?', (ident,)), 'comparison': rows,
            'sources': [dict(kind=k, title=t, publisher=p, published=y, url=u, **({'check': checks[ident, o]} if checks else {})) for o, k, t, p, y, u in db.execute(
                'SELECT ordinal,kind,title,publisher,published,url FROM comparative_source WHERE study_id=? ORDER BY ordinal', (ident,))],
            'links': [dict(kind=k, target=t, label=l) for k, t, l in db.execute('SELECT kind,target,label FROM comparative_link WHERE study_id=? ORDER BY ordinal', (ident,))]})
        doctrines = fot_doctrine.render(db, ident, reference_labels) if has_table(db, 'comparative_doctrine') else []
        if doctrines:  # only the studies that have a comparison carry the key; the others are exported as before
            data['studies'][-1]['doctrines'] = doctrines
    traditions = fot_doctrine.traditions(db, reference_labels) if has_table(db, 'comparative_doctrine') else []
    if traditions:
        data['traditions'] = traditions
    if version >= 15:
        data = {'comparisonSection': layout(db)[0], **data}
    stamp = (44 if has_table(db, 'comparative_doctrine') and db.execute("SELECT 1 FROM comparative_doctrine WHERE slug='pent-hebrews'").fetchone() else
             43 if has_table(db, 'comparative_doctrine') and db.execute("SELECT 1 FROM comparative_doctrine WHERE slug='jw-baptism'").fetchone() else
             42 if db.execute("SELECT 1 FROM comparative_basis WHERE id='reported'").fetchone() else
             41 if has_table(db, 'comparative_doctrine') else 15 if version >= 15 else 13)
    return (f'/* Generated from the Foundation of Truth SQLite master, schema v{stamp}. Do not edit. */\nconst FOT_COMPARATIVE = '
            + json.dumps(data, ensure_ascii=False, indent=1) + ';\n').encode('utf-8')


def apply(db):
    db.executescript(SCHEMA.read_text(encoding='utf-8'))
    db.executescript(SEED.read_text(encoding='utf-8'))
    db.execute(f'PRAGMA user_version={VERSION}')


def snapshot(db):
    """Digest of every table, to prove that old content is untouched."""
    result = {}
    for name, in db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").fetchall():
        digest = hashlib.sha256()
        for row in db.execute(f'SELECT * FROM "{name}"'):
            digest.update(repr(row).encode('utf-8'))
        result[name] = digest.hexdigest()
    return result


def migrate(source, destination):
    from fot_master import validate as validate_master
    source, destination = Path(source).resolve(), Path(destination).resolve()
    require(source.is_file() and not destination.exists() and source != destination and destination.name != 'encyclopedia.sqlite',
            'Source must exist and destination must be new')
    destination.parent.mkdir(parents=True, exist_ok=True)
    backup = destination.with_suffix('.source-backup.sqlite')
    with source.open('rb') as src, backup.open('xb') as dst:
        shutil.copyfileobj(src, dst)
    fd, name = tempfile.mkstemp(prefix='.fot-comparative-', suffix='.sqlite', dir=destination.parent)
    os.close(fd)
    temporary = Path(name)
    try:
        with closing(sqlite3.connect(source.as_uri() + '?mode=ro', uri=True)) as original, closing(sqlite3.connect(temporary)) as target:
            require(original.execute('PRAGMA user_version').fetchone() == (VERSION - 1,), 'Expected a schema-v12 master')
            validate_master(original)
            before = snapshot(original)
            original.backup(target)
            target.execute('PRAGMA foreign_keys=ON')
            apply(target)
            after = snapshot(target)
            require(all(after[t] == d for t, d in before.items()), 'An existing table changed')
            target.execute('INSERT INTO schema_migration VALUES(?,?,?)', (VERSION,
                hashlib.sha256(SCHEMA.read_bytes() + SEED.read_bytes()).hexdigest(), datetime.now(timezone.utc).isoformat()))
            target.commit()
            validate_master(target)
            print(f'{len(before)} existing tables unchanged; Scripture quotations checked: {check_quotations(target)}')
        if os.name == 'nt':
            os.rename(temporary, destination)
        else:
            os.link(temporary, destination)
    finally:
        temporary.unlink(missing_ok=True)
    return destination


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--master', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--export', action='store_true', help='Write the browser asset from an existing v13 master')
    args = parser.parse_args()
    if args.export:
        with closing(sqlite3.connect(args.master.resolve().as_uri() + '?mode=ro', uri=True)) as db:
            raw = render(db)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with args.output.open('xb') as out:
            out.write(raw)
        print(f'{args.output}: {len(raw):,} bytes')
    else:
        print('New schema-v13 master:', migrate(args.master, args.output))
