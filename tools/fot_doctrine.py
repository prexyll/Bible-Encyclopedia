"""Schema v41: doctrinal comparisons in Comparative Religion.

A comparison belongs either to one of the comparative studies or to a tradition that has no study yet
(Roman Catholicism), which holds its own source list. One comparison has five parts, always in this order: the doctrine being taught, the Scripture used to support it,
the Scripture that clarifies it, rightly dividing, and the biblical conclusion. Existing study text is not changed.
The owner-readable drafts are content-review/comparative-doctrine/*.md.

    python fot_doctrine.py generate     # writes the newest SQL step (v44) from the drafts

v41 holds the first comparisons. v42 holds the claim corrections (claim-corrections.md) and the comparisons of the other
studies. v43 (FILES_43) and v44 (FILES_44) add further subjects. v41 and v42 are released. After a step is released, do not regenerate it: write a new schema step instead.
Apply it with fot_updates.py. fot_comparative_studies.py validates and exports the result.
"""
import argparse
from pathlib import Path
import re

import fot_db as audit
from fot_jesus import book_numbers, coordinates, insert, quote

HERE = Path(__file__).resolve().parent
DRAFTS = HERE.parent / 'content-review' / 'comparative-doctrine'
SQL_41 = HERE / 'fot_comparative_v41.sql'
# Draft files, in the order their comparisons are shown.
FILES = ('sabbath.md', 'roman-catholicism.md')
SQL_42 = HERE / 'fot_comparative_v42.sql'
CORRECTIONS = DRAFTS / 'claim-corrections.md'
FILES_42 = ('iglesia-ni-cristo.md', 'mcgi-ang-dating-daan.md', 'jehovahs-witnesses.md', 'kingdom-of-jesus-christ.md', 'seventh-day-adventist.md',
            'mormonism.md', 'oneness-pentecostalism.md', 'pentecostal-charismatic.md', 'born-again-evangelical.md', 'islam.md',
            'atheism-agnosticism.md', 'communism-marxism.md', 'freemasonry.md')
# These comparisons rest on an authority that is not the Bible (or on a page that offers no confirmed verse): their 'used' part
# names that authority and lists no passage. Every other comparison must list the verses the group uses.
OWN_AUTHORITY = ('lds-godhead', 'islam-god', 'islam-jesus', 'islam-cross', 'islam-scripture', 'islam-salvation', 'atheism-knowledge',
                 'atheism-ethics', 'marx-religion', 'mason-god', 'mason-oath', 'islam-judgment', 'islam-prayer', 'kojc-god')
SQL_43 = HERE / 'fot_comparative_v43.sql'
# v43: more subjects for studies that already have comparisons.
FILES_43 = ('jehovahs-witnesses-2.md', 'mormonism-2.md', 'seventh-day-adventist-2.md', 'iglesia-ni-cristo-2.md', 'islam-2.md')
SQL_44 = HERE / 'fot_comparative_v44.sql'
# v44: the remaining studies: Pentecostal, Oneness, MCGI, Kingdom of Jesus Christ and born-again.
FILES_44 = ('pentecostal-charismatic-2.md', 'oneness-pentecostalism-2.md', 'mcgi-ang-dating-daan-2.md', 'kingdom-of-jesus-christ-2.md',
            'born-again-evangelical-2.md')
PARTS = ('teaching', 'used', 'clarifies', 'divide', 'conclusion')
BASIS = {'teaching': 'official', 'used': 'official', 'clarifies': 'scripture', 'divide': 'baptist', 'conclusion': 'baptist'}
RIGHTS = 'External reference. Facts are summarized in original words; only short phrases are quoted.'

SCHEMA_41 = """CREATE TABLE comparative_tradition(id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE CHECK(slug GLOB '[a-z]*'), name TEXT NOT NULL CHECK(length(name)>0),
  summary TEXT NOT NULL CHECK(length(summary)>0), note TEXT NOT NULL CHECK(length(note)>0));
CREATE TABLE comparative_tradition_source(tradition_id INTEGER NOT NULL REFERENCES comparative_tradition(id), ordinal INTEGER NOT NULL CHECK(ordinal>0),
  kind TEXT NOT NULL CHECK(kind IN ('primary','official','independent','reference','news','critical')), title TEXT NOT NULL, publisher TEXT NOT NULL, published TEXT NOT NULL,
  url TEXT CHECK(url IS NULL OR url GLOB 'https://*'), rights TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('opened','excerpt','not-opened')), checked_on TEXT NOT NULL,
  PRIMARY KEY(tradition_id,ordinal));
CREATE TABLE comparative_doctrine(id INTEGER PRIMARY KEY, study_id INTEGER REFERENCES comparative_study(id), tradition_id INTEGER REFERENCES comparative_tradition(id),
  slug TEXT NOT NULL CHECK(slug GLOB '[a-z]*'), section INTEGER REFERENCES comparative_section(number), title TEXT NOT NULL CHECK(length(title)>0),
  CHECK((study_id IS NULL)<>(tradition_id IS NULL)), CHECK((section IS NULL)=(study_id IS NULL)), UNIQUE(study_id,slug), UNIQUE(tradition_id,slug));
CREATE TABLE comparative_doctrine_part(doctrine_id INTEGER NOT NULL REFERENCES comparative_doctrine(id), ordinal INTEGER NOT NULL CHECK(ordinal>0),
  part TEXT NOT NULL CHECK(part IN ('teaching','used','clarifies','divide','conclusion')), heading TEXT NOT NULL, body TEXT NOT NULL,
  basis_id TEXT NOT NULL REFERENCES comparative_basis(id), PRIMARY KEY(doctrine_id,ordinal));
CREATE TABLE comparative_doctrine_reference(doctrine_id INTEGER NOT NULL, part_ordinal INTEGER NOT NULL, ordinal INTEGER NOT NULL CHECK(ordinal>0),
  book_id INTEGER NOT NULL, chapter INTEGER NOT NULL, first_verse INTEGER NOT NULL, last_verse INTEGER NOT NULL CHECK(last_verse>=first_verse),
  PRIMARY KEY(doctrine_id,part_ordinal,ordinal), FOREIGN KEY(doctrine_id,part_ordinal) REFERENCES comparative_doctrine_part(doctrine_id,ordinal),
  FOREIGN KEY(book_id,chapter,first_verse) REFERENCES canonical_verse(book_id,chapter,verse),
  FOREIGN KEY(book_id,chapter,last_verse) REFERENCES canonical_verse(book_id,chapter,verse));
-- source_ordinal numbers the source list of the comparison's own study or tradition.
CREATE TABLE comparative_doctrine_source(doctrine_id INTEGER NOT NULL, part_ordinal INTEGER NOT NULL, source_ordinal INTEGER NOT NULL,
  PRIMARY KEY(doctrine_id,part_ordinal,source_ordinal), FOREIGN KEY(doctrine_id,part_ordinal) REFERENCES comparative_doctrine_part(doctrine_id,ordinal));"""

def require(condition, message):
    if not condition:
        raise ValueError(message)


def parse(path):
    """':: study slug' or ':: tradition slug', then ':: doctrine slug | title' blocks.
    Inside a block: '# part'; '## heading'; '! basis'; '= source numbers'; '@ references'; other lines are the body."""
    meta, sources, doctrines, kind = {}, [], [], None
    for line in path.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if not line:
            continue
        if line.startswith(':: source '):
            fields = [x.strip() for x in line[len(':: source '):].split('|')]
            require(len(fields) == 8, f'{path.name}: a source needs 8 fields: {line[:60]}')
            sources.append(fields)
        elif line.startswith(':: checked '):
            continue
        elif line.startswith(':: doctrine '):
            slug, title, *section = (x.strip() for x in line[len(':: doctrine '):].split('|'))
            doctrines.append({'slug': slug, 'title': title, 'parts': [], **({'section': int(section[0])} if section else {})})
            kind = None
        elif line.startswith(':: '):
            key, value = line[3:].split(' ', 1)
            meta[key] = value
        elif line.startswith('# '):
            kind = line[2:]
            require(doctrines and kind in PARTS, f'{path.name}: unknown part {kind}')
        elif line.startswith('## '):
            require(kind, f'{path.name}: heading before a part')
            doctrines[-1]['parts'].append({'part': kind, 'heading': line[3:], 'basis': BASIS[kind], 'sources': [], 'refs': [], 'body': []})
        else:
            require(doctrines and doctrines[-1]['parts'], f'{path.name}: text before a heading')
            part = doctrines[-1]['parts'][-1]
            if line.startswith('! '):
                part['basis'] = line[2:]
            elif line.startswith('= '):
                part['sources'] = [int(x) for x in line[2:].split(',')]
            elif line.startswith('@ '):
                part['refs'] += [x.strip() for x in line[2:].split(';')]
            else:
                part['body'].append(line)
    require(('study' in meta) != ('tradition' in meta), f'{path.name}: name a study or a tradition')
    require({'section'} <= set(meta) if 'study' in meta else {'name', 'summary', 'note'} <= set(meta), f'{path.name}: missing heading lines')
    require(doctrines, f'{path.name}: no comparison')
    for d in doctrines:
        order = [PARTS.index(p['part']) for p in d['parts']]
        require(order == sorted(order) and set(order) == set(range(len(PARTS))), f"{path.name}: {d['slug']}: all five parts are needed, in order")
    return meta, sources, doctrines


def doctrine_rows(name, ident, tradition, books, out):
    """Appends the SQL of one draft file; returns the last comparison and tradition numbers used."""
    meta, sources, doctrines = parse(DRAFTS / name)
    if 'study' in meta:
        study = f"(SELECT id FROM comparative_study WHERE slug={quote(meta['study'])})"
        owner, section = f'{study},NULL', int(meta['section'])
        for line in (DRAFTS / name).read_text(encoding='utf-8').splitlines():
            if line.startswith(':: checked '):
                ordinal, status, checked_on = (x.strip() for x in line[len(':: checked '):].split('|'))
                out.append(f'UPDATE comparative_source_check SET status={quote(status)},checked_on={quote(checked_on)} '
                           f'WHERE study_id={study} AND source_ordinal={int(ordinal)};')
        for ordinal, kind, title, publisher, published, url, status, checked_on in sources:
            out += source_sql(study, ordinal, kind, title, publisher, published, url, status, checked_on)
    else:
        tradition += 1
        owner, section = f'NULL,{tradition}', None
        out.append(insert('comparative_tradition', tradition, meta['tradition'], meta['name'], meta['summary'], meta['note']))
        for ordinal, kind, title, publisher, published, url, status, checked_on in sources:
            out.append(insert('comparative_tradition_source', tradition, int(ordinal), kind, title, publisher, published,
                              None if url == '-' else url, RIGHTS, status, checked_on))
    for d in doctrines:
        ident += 1
        values = ','.join(quote(x) for x in (d['slug'], d.get('section', section), d['title']))
        out.append(f'INSERT INTO comparative_doctrine VALUES({ident},{owner},{values});')
        for i, part in enumerate(d['parts'], 1):
            out.append(insert('comparative_doctrine_part', ident, i, part['part'], part['heading'], ' '.join(part['body']), part['basis']))
            for j, ref in enumerate(part['refs'], 1):
                book, chapter, verse, end_chapter, end_verse = coordinates(ref, books)
                require(chapter == end_chapter, f'{name}: a reference must stay in one chapter: {ref}')
                out.append(insert('comparative_doctrine_reference', ident, i, j, book, chapter, verse, end_verse))
            for source in part['sources']:
                out.append(insert('comparative_doctrine_source', ident, i, source))
    return ident, tradition


def source_sql(study, ordinal, kind, title, publisher, published, url, status, checked_on):
    values = ','.join(quote(x) for x in (kind, title, publisher, published, None if url == '-' else url, RIGHTS))
    return [f'INSERT INTO comparative_source VALUES({study},{int(ordinal)},{values});',
            f'INSERT INTO comparative_source_check VALUES({study},{int(ordinal)},{quote(status)},{quote(checked_on)});']


def parse_corrections(path=CORRECTIONS):
    """The studies of claim-corrections.md, each with its new sources, source checks and entry changes."""
    studies, entry, basis = [], None, []
    for line in path.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if not studies and not line.startswith(':: '):
            continue
        if not line:
            continue
        if line.startswith(':: basis '):
            basis.append([x.strip() for x in line[len(':: basis '):].split('|')])
        elif line.startswith(':: study ') or line == ':: shared':
            studies.append({'slug': line[len(':: study '):] if line != ':: shared' else None, 'sources': [], 'checks': [], 'entries': [], 'new': []})
            entry = None
        elif line.startswith(':: source '):
            studies[-1]['sources'].append([x.strip() for x in line[len(':: source '):].split('|')])
        elif line.startswith(':: checked '):
            studies[-1]['checks'].append([x.strip() for x in line[len(':: checked '):].split('|')])
        elif line.startswith('~ '):
            fields = [x.strip() for x in line[2:].split('|')]
            entry = {'type': fields[0], 'key': fields[1:], 'add': [], 'basis': None, 'text': None, 'changes': [], 'answers': []}
            require(entry['type'] in ('point', 'row', 'shared'), f'Unknown entry: {line}')
            studies[-1]['entries'].append(entry)
        else:
            require(entry, f'Directive before an entry: {line[:60]}')
            if line.startswith('= '):
                entry['add'] = [int(x) for x in line[2:].split(',')]
            elif line.startswith('! '):
                entry['basis'] = line[2:]
            elif line.startswith('> '):
                entry['text'] = line[2:]
            elif line.startswith('% '):
                old, new = (x.strip() for x in line[2:].split('=>'))
                entry['changes'].append((old, new))
            elif line.startswith('split: '):
                moved, _, answer = (x.strip() for x in line[len('split: '):].partition('=>'))
                entry['changes'].append((moved, ''))
                entry['answers'].append((f"{entry['key'][1]}: our answer", 'baptist', answer or moved))
            elif line.startswith('report: '):
                moved = line[len('report: '):]
                entry['changes'].append((moved, ''))
                entry['answers'].append((f"{entry['key'][1]}: what others report", 'reported', 'Reports say: ' + moved))
            elif line.startswith('+ answer | '):
                heading, kind, body = (x.strip() for x in line[len('+ answer | '):].split('|', 2))
                entry['answers'].append((heading, kind, body))
            else:
                raise ValueError(f'Unknown directive: {line[:60]}')
    return basis, studies


def correction_sql(out):
    basis, studies = parse_corrections()
    for ident, label in basis:
        out.append(f'INSERT INTO comparative_basis SELECT {quote(ident)},max(ordinal)+1,{quote(label)},0 FROM comparative_basis;')
    for block in studies:
        study = 'NULL' if block['slug'] is None else f"(SELECT id FROM comparative_study WHERE slug={quote(block['slug'])})"
        for source in block['sources']:
            out += source_sql(study, *source)
        for ordinal, status, checked_on in block['checks']:
            out.append(f'UPDATE comparative_source_check SET status={quote(status)},checked_on={quote(checked_on)} '
                       f'WHERE study_id={study} AND source_ordinal={int(ordinal)};')
        for entry in block['entries']:
            if entry['type'] == 'row':
                table, key = 'comparative_comparison', 'comparison_id'
                ident = f"(SELECT id FROM comparative_comparison WHERE study_id={study} AND ordinal={int(entry['key'][0])})"
            else:
                section, heading = int(entry['key'][0]), entry['key'][1]
                table, key = 'comparative_point', 'point_id'
                ident = f'(SELECT id FROM comparative_point WHERE study_id IS {study} AND section={section} AND heading={quote(heading)})'
            column = 'teaching' if entry['type'] == 'row' else 'body'
            for old, new in entry['changes']:
                out.append(f"UPDATE {table} SET {column}=trim(replace(replace({column},{quote(old)},{quote(new)}),'  ',' ')) WHERE id={ident};")
            # Answers go right after the paragraph they came from, and keep its Scripture; a reported one also keeps its sources.
            for offset, (heading_, kind, body) in enumerate(entry['answers'], 1):
                require(entry['type'] == 'point', 'Only a study paragraph can be split')
                out += [f'UPDATE comparative_point SET ordinal=ordinal+1000 WHERE study_id IS {study} AND section={section} '
                        f'AND ordinal>(SELECT ordinal FROM comparative_point WHERE id={ident})+{offset - 1};',
                        f'UPDATE comparative_point SET ordinal=ordinal-999 WHERE study_id IS {study} AND section={section} AND ordinal>1000;',
                        f'INSERT INTO comparative_point SELECT (SELECT max(id)+1 FROM comparative_point),study_id,section,ordinal+{offset},'
                        f'{quote(heading_)},{quote(body)},{quote(kind)} FROM comparative_point WHERE id={ident};',
                        'INSERT INTO comparative_point_reference SELECT (SELECT max(id) FROM comparative_point),ordinal,book_id,chapter,'
                        f'first_verse,last_verse FROM comparative_point_reference WHERE point_id={ident};']
                if kind == 'reported':
                    out.append('INSERT INTO comparative_point_source SELECT (SELECT max(id) FROM comparative_point),study_id,source_ordinal '
                               f'FROM comparative_point_source WHERE point_id={ident};')
            for source in entry['add']:
                out.append(f'INSERT OR IGNORE INTO {table}_source SELECT id,study_id,{source} FROM {table} WHERE id={ident};')
            if entry['basis']:
                out.append(f"UPDATE {table} SET basis_id={quote(entry['basis'])} WHERE id={ident};")
            if entry['text']:
                out.append(f"UPDATE comparative_comparison SET teaching={quote(entry['text'])} WHERE id={ident};")


def doctrine_sql():
    books = book_numbers()
    out = ['-- Schema v41: doctrinal comparisons in Comparative Religion. New tables and new source rows only.',
           '-- Generated by tools/fot_doctrine.py from content-review/comparative-doctrine/.', SCHEMA_41]
    ident = tradition = 0
    for name in FILES:
        ident, tradition = doctrine_rows(name, ident, tradition, books, out)
    return '\n'.join(out) + '\n'


def update_sql():
    books = book_numbers()
    out = ['-- Schema v42: claim corrections and the doctrinal comparisons of the other studies.',
           '-- Generated by tools/fot_doctrine.py from content-review/comparative-doctrine/.']
    correction_sql(out)
    ident = tradition = 0
    for name in FILES:  # number on from the v41 comparisons
        meta, _, doctrines = parse(DRAFTS / name)
        ident, tradition = ident + len(doctrines), tradition + ('tradition' in meta)
    for name in FILES_42:
        ident, tradition = doctrine_rows(name, ident, tradition, books, out)
    return '\n'.join(out) + '\n'


def more_sql():
    books = book_numbers()
    out = ['-- Schema v43: more doctrinal comparisons.',
           '-- Generated by tools/fot_doctrine.py from content-review/comparative-doctrine/.']
    ident = tradition = 0
    for name in FILES + FILES_42:  # number on from the released comparisons
        meta, _, doctrines = parse(DRAFTS / name)
        ident, tradition = ident + len(doctrines), tradition + ('tradition' in meta)
    for name in FILES_43:
        ident, tradition = doctrine_rows(name, ident, tradition, books, out)
    return '\n'.join(out) + '\n'


def rest_sql():
    books = book_numbers()
    out = ['-- Schema v44: doctrinal comparisons of the remaining studies.',
           '-- Generated by tools/fot_doctrine.py from content-review/comparative-doctrine/.']
    ident = tradition = 0
    for name in FILES + FILES_42 + FILES_43:  # number on from the earlier comparisons
        meta, _, doctrines = parse(DRAFTS / name)
        ident, tradition = ident + len(doctrines), tradition + ('tradition' in meta)
    for name in FILES_44:
        ident, tradition = doctrine_rows(name, ident, tradition, books, out)
    return '\n'.join(out) + '\n'


def validate(db):
    """Checks for a master at v41 or later. fot_comparative_studies.validate calls this."""
    if db.execute("SELECT 1 FROM comparative_basis WHERE id='reported'").fetchone():  # v42: every official claim is backed
        for table, key in (('comparative_point', 'point_id'), ('comparative_comparison', 'comparison_id')):
            unbacked = db.execute(f'''SELECT t.id,t.study_id FROM {table} t WHERE t.basis_id='official' AND NOT EXISTS(
                SELECT 1 FROM {table}_source x JOIN comparative_source s ON s.study_id=x.study_id AND s.ordinal=x.source_ordinal
                JOIN comparative_source_check c ON c.study_id=x.study_id AND c.source_ordinal=x.source_ordinal
                WHERE x.{key}=t.id AND s.kind IN ('primary','official') AND c.status<>'not-opened')''').fetchall()
            require(not unbacked, f'Official teaching without an official source that was read: {table} {unbacked}')
    doctrines = db.execute('SELECT id,study_id,tradition_id,slug FROM comparative_doctrine ORDER BY id').fetchall()
    require(doctrines, 'No doctrinal comparison')
    used = set()
    for ident, study, tradition, slug in doctrines:
        rows = db.execute('SELECT ordinal,part,heading,body,basis_id FROM comparative_doctrine_part WHERE doctrine_id=? ORDER BY ordinal', (ident,)).fetchall()
        require([r[0] for r in rows] == list(range(1, len(rows) + 1)), f'Part order gap: {slug}')
        order = [PARTS.index(r[1]) for r in rows]
        require(order == sorted(order) and set(order) == set(range(len(PARTS))), f'All five parts are needed, in order: {slug}')
        listed = dict((n, (kind, status)) for n, kind, status in (db.execute(
            'SELECT ordinal,kind,status FROM comparative_tradition_source WHERE tradition_id=?', (tradition,)) if study is None else db.execute(
            'SELECT x.ordinal,x.kind,c.status FROM comparative_source x JOIN comparative_source_check c ON c.study_id=x.study_id AND c.source_ordinal=x.ordinal WHERE x.study_id=?', (study,))))
        for ordinal, part, heading, body, basis in rows:
            where = f'{slug}: {part}: {heading}'
            require(heading.strip() and len(body.strip()) >= 60, f'Incomplete text: {where}')
            refs = db.execute('SELECT count(*) FROM comparative_doctrine_reference WHERE doctrine_id=? AND part_ordinal=?', (ident, ordinal)).fetchone()[0]
            require(refs or part not in ('used', 'clarifies') or (part == 'used' and slug in OWN_AUTHORITY), f'No Scripture: {where}')
            cited = [n for n, in db.execute('SELECT source_ordinal FROM comparative_doctrine_source WHERE doctrine_id=? AND part_ordinal=?', (ident, ordinal))]
            require(all(n in listed for n in cited), f'Citation is not in the source list: {where}')
            used |= {(study, tradition, n) for n in cited}
            # What a group teaches, and how it reads a verse, must rest on its own material that was actually read.
            require(part not in ('teaching', 'used') or any(listed[n][0] in ('primary', 'official') and listed[n][1] != 'not-opened' for n in cited),
                    f'No official source that was read: {where}')
        conclusion = {r[4] for r in rows if r[1] == 'conclusion'}
        require({'scripture', 'baptist'} <= conclusion, f'The conclusion must separate what Scripture states from what the study concludes: {slug}')
    for tradition, ordinal in db.execute('SELECT tradition_id,ordinal FROM comparative_tradition_source'):
        require((None, tradition, ordinal) in used, f'Unused tradition source {ordinal}')
    require(not db.execute('''SELECT 1 FROM comparative_doctrine_reference r WHERE (SELECT count(*) FROM canonical_verse v WHERE v.book_id=r.book_id
        AND v.chapter=r.chapter AND v.verse BETWEEN r.first_verse AND r.last_verse)<>r.last_verse-r.first_verse+1''').fetchone(), 'Invalid Scripture range')


def comparisons(db, column, owner, reference_labels):
    result = []
    for ident, slug, section, title in db.execute(f'SELECT id,slug,section,title FROM comparative_doctrine WHERE {column}=? ORDER BY section,id', (owner,)).fetchall():
        parts = []
        for ordinal, part, heading, body, basis in db.execute(
                'SELECT ordinal,part,heading,body,basis_id FROM comparative_doctrine_part WHERE doctrine_id=? ORDER BY ordinal', (ident,)).fetchall():
            refs = [f'{name} {chapter}:{first}' + (f'-{last}' if last != first else '') for name, chapter, first, last in db.execute(
                'SELECT b.name_kjv,r.chapter,r.first_verse,r.last_verse FROM comparative_doctrine_reference r JOIN book b ON b.id=r.book_id '
                'WHERE r.doctrine_id=? AND r.part_ordinal=? ORDER BY r.ordinal', (ident, ordinal))]
            parts.append({'part': part, 'heading': heading, 'body': body, 'basis': basis,
                          'sources': [n for n, in db.execute('SELECT source_ordinal FROM comparative_doctrine_source WHERE doctrine_id=? AND part_ordinal=? ORDER BY source_ordinal', (ident, ordinal))],
                          'refs': refs})
        result.append({'slug': slug, **({} if section is None else {'section': section}), 'title': title, 'parts': parts})
    return result


def render(db, study, reference_labels):
    """The comparisons of one study, for data/comparative-studies.js."""
    return comparisons(db, 'study_id', study, reference_labels)


def traditions(db, reference_labels):
    """The traditions that have comparisons and no study of their own yet."""
    result = []
    for ident, slug, name, summary, note in db.execute('SELECT id,slug,name,summary,note FROM comparative_tradition ORDER BY id').fetchall():
        sources = [{'kind': k, 'title': t, 'publisher': p, 'published': d, 'url': u, 'check': c} for k, t, p, d, u, c in db.execute(
            'SELECT kind,title,publisher,published,url,status FROM comparative_tradition_source WHERE tradition_id=? ORDER BY ordinal', (ident,))]
        result.append({'slug': slug, 'name': name, 'summary': summary, 'note': note, 'sources': sources,
                       'doctrines': comparisons(db, 'tradition_id', ident, reference_labels)})
    return result

def generate():
    # A released step is never written again; only the newest one is generated.
    for path, text in ((SQL_44, rest_sql()),):
        path.write_text(text, encoding='utf-8', newline='\n')
        print(f'{path.name}: {len(text):,} characters')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['generate'])
    parser.parse_args()
    generate()
