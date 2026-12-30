"""Schema v56, part 1: when what each Bible book tells about took place, and the events in Isaiah and Jeremiah (owner, 2026-12-30).

The years on the Timeline are the years of the events, never the year a book was written. Each book says what its years
are (story, ministry, letter and so on) and how they are known. The Tagalog and Cebuano texts are drafts until a native
reader has checked them, and are exported only while the English they were made from is unchanged.

    python fot_timeline_books.py generate     # writes the SQL step from content-review/timeline-books/

After the step is released, do not regenerate it: write a new schema step instead.
Apply it with fot_updates.py.
"""
import argparse
from pathlib import Path

import fot_db as audit
from fot_jesus import book_numbers, coordinates, insert
from fot_prayer import require
from fot_translations import LANGUAGES, STATUS, fingerprint, same_shape

HERE = Path(__file__).resolve().parent
REVIEW = HERE.parent / 'content-review' / 'timeline-books'
SQL = HERE / 'fot_timeline_books_v56.sql'
ASSET = 'data/timeline-books.js'
WHAT, CERTAINTY, KINDS = ('story', 'ministry', 'life', 'letter', 'words', 'patmos', 'none'), ('exact', 'about', 'disputed'), ('told', 'foretold')

SCHEMA = """CREATE TABLE timeline_book (book_id INTEGER PRIMARY KEY CHECK(book_id BETWEEN 1 AND 66), name TEXT NOT NULL UNIQUE, start_year INTEGER NOT NULL CHECK(start_year<>0), end_year INTEGER NOT NULL CHECK(end_year>=start_year AND end_year<>0),
  what TEXT NOT NULL CHECK(what IN ('story','ministry','life','letter','words','patmos','none')), certainty TEXT NOT NULL CHECK(certainty IN ('exact','about','disputed')), date_basis TEXT NOT NULL CHECK(length(date_basis)>0));
CREATE TABLE timeline_book_translation (book_id INTEGER NOT NULL REFERENCES timeline_book(book_id), language TEXT NOT NULL CHECK(language IN ('tl','ceb')), status TEXT NOT NULL CHECK(status IN ('draft','reviewed')),
  english TEXT NOT NULL CHECK(length(english)=16), about TEXT NOT NULL CHECK(length(about)>0), date_basis TEXT NOT NULL CHECK(length(date_basis)>0), PRIMARY KEY(book_id,language)) WITHOUT ROWID;
CREATE TABLE timeline_book_event (id TEXT PRIMARY KEY CHECK(length(id)>0), ordinal INTEGER NOT NULL UNIQUE, book_id INTEGER NOT NULL REFERENCES timeline_book(book_id), kind TEXT NOT NULL CHECK(kind IN ('told','foretold')),
  year INTEGER CHECK(year IS NULL OR year<>0), certainty TEXT NOT NULL CHECK(certainty IN ('exact','about','disputed')), event_id TEXT NOT NULL, title TEXT NOT NULL CHECK(length(title)>0), summary TEXT NOT NULL CHECK(length(summary)>0), source TEXT NOT NULL CHECK(length(source)>0)) WITHOUT ROWID;
CREATE TABLE timeline_book_event_reference (event_id TEXT NOT NULL REFERENCES timeline_book_event(id), ordinal INTEGER NOT NULL, label TEXT NOT NULL, book_id INTEGER NOT NULL,
  chapter INTEGER NOT NULL, verse INTEGER NOT NULL, end_chapter INTEGER NOT NULL, end_verse INTEGER NOT NULL, PRIMARY KEY(event_id,ordinal)) WITHOUT ROWID;
CREATE TABLE timeline_book_event_translation (event_id TEXT NOT NULL REFERENCES timeline_book_event(id), language TEXT NOT NULL CHECK(language IN ('tl','ceb')), status TEXT NOT NULL CHECK(status IN ('draft','reviewed')),
  english TEXT NOT NULL CHECK(length(english)=16), title TEXT NOT NULL CHECK(length(title)>0), summary TEXT NOT NULL CHECK(length(summary)>0), PRIMARY KEY(event_id,language)) WITHOUT ROWID;"""


def split(text):
    return [x.strip() for x in text.split(';') if x.strip()]


def read(name, fields, keys):
    """':: status draft', then '@ a | b | ...' and 'key: value' lines."""
    status, records = None, []
    for line in (REVIEW / name).read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        if line.startswith(':: status '):
            status = line[10:]
        elif line.startswith('@ '):
            values = [x.strip() for x in line[2:].split('|')]
            require(len(values) == len(fields), f'Wrong number of fields: {line[:60]}')
            records.append(dict(zip(fields, values)))
        else:
            key, value = line.split(':', 1)
            require(key in keys and key not in records[-1], f'Unknown or repeated line: {line[:60]}')
            records[-1][key] = value.strip()
    require(status in STATUS, f'{name}: no status')
    for x in records:
        require(all(x.get(k) for k in keys), f'{name}: {x[fields[0]]} is not complete')
    return status, records


def pair(text):
    parts = [x.strip() for x in text.split(' | ')]
    require(len(parts) == 2 and all(parts), f'Two texts are needed: {text[:60]}')
    return parts


def books():
    return read('BOOKS.txt', ('book', 'start', 'end', 'what', 'certainty'), ('en', *LANGUAGES))


def events():
    return read('EVENTS.txt', ('id', 'book', 'kind', 'year', 'certainty', 'event'), ('r', 's', 'en', *LANGUAGES))


def books_sql():
    numbers = book_numbers()
    out = ['-- Schema v56, part 1: the years each Bible book tells about, and the events in Isaiah and Jeremiah. New tables only.',
           '-- Generated by tools/fot_timeline_books.py from content-review/timeline-books/.', SCHEMA]
    status, records = books()
    require([numbers[x['book']][0] for x in records] == list(range(1, 67)), 'The 66 books are not in order')
    for n, x in enumerate(records, 1):
        out.append(insert('timeline_book', n, x['book'], int(x['start']), int(x['end']), x['what'], x['certainty'], x['en']))
        for language in LANGUAGES:
            about, basis = pair(x[language])
            same_shape(f'{language} {x["book"]}', x['en'], basis)
            out.append(insert('timeline_book_translation', n, language, status, fingerprint([x['en']]), about, basis))
    status, records = events()
    for n, x in enumerate(records):
        english = pair(x['en'])
        out.append(insert('timeline_book_event', x['id'], n, numbers[x['book']][0], x['kind'], int(x['year']) if x['year'] else None, x['certainty'], x['event'], *english, x['s']))
        out += [insert('timeline_book_event_reference', x['id'], i, ref, *coordinates(ref, numbers)) for i, ref in enumerate(split(x['r']))]
        for language in LANGUAGES:
            local = pair(x[language])
            for a, b in zip(english, local):
                same_shape(f'{language} {x["id"]}', a, b)
            out.append(insert('timeline_book_event_translation', x['id'], language, status, fingerprint(english), *local))
    return '\n'.join(out) + '\n'


def validate(db):
    """Checks for a master at v56 or later."""
    require(db.execute('SELECT count(*) FROM timeline_book').fetchone()[0] == 66, 'The Timeline does not hold all 66 books')
    history = {r[0] for r in db.execute("SELECT json_extract(payload,'$.id') FROM dataset_record WHERE dataset_name='HISTORY'")}
    for i, year, target in db.execute('SELECT id,year,event_id FROM timeline_book_event').fetchall():
        require(not target or target in history and year, f'{i}: unknown event {target}')
        refs = db.execute('SELECT label,book_id,chapter,verse,end_chapter,end_verse FROM timeline_book_event_reference WHERE event_id=?', (i,)).fetchall()
        require(refs, f'{i}: no Scripture reference')
        for label, book, chapter, verse, end_chapter, end_verse in refs:
            found = db.execute('SELECT count(*) FROM canonical_verse WHERE book_id=? AND (chapter,verse) IN ((?,?),(?,?))', (book, chapter, verse, end_chapter, end_verse)).fetchone()[0]
            require(found == (1 if (chapter, verse) == (end_chapter, end_verse) else 2), f'Reference is not in the KJV: {label}')
    for language in LANGUAGES:
        status, about, told = local_texts(db, language)
        require(len(about) == 66 and len(told) == db.execute('SELECT count(*) FROM timeline_book_event').fetchone()[0], f'A {language} text is missing or out of date')


def local_texts(db, language):
    """The texts whose English has not changed since they were made."""
    status, about, told = set(), {}, {}
    for n, st, mark, basis, a, b in db.execute('''SELECT b.book_id,t.status,t.english,b.date_basis,t.about,t.date_basis FROM timeline_book b JOIN timeline_book_translation t USING(book_id)
                                                  WHERE t.language=? ORDER BY b.book_id''', (language,)):
        if mark == fingerprint([basis]):
            status.add(st)
            about[str(n - 1)] = [a, b]
    for i, st, mark, title, summary, a, b in db.execute('''SELECT e.id,t.status,t.english,e.title,e.summary,t.title,t.summary FROM timeline_book_event e JOIN timeline_book_event_translation t ON t.event_id=e.id
                                                           WHERE t.language=? ORDER BY e.ordinal''', (language,)):
        if mark == fingerprint([title, summary]):
            status.add(st)
            told[i] = [a, b]
    return ('draft' if 'draft' in status else 'reviewed'), about, told


def render(db):
    """data/timeline-books.js and its two translations, from the Timeline book tables only."""
    head = '/* Generated from the Foundation of Truth SQLite master (schema v56). Do not edit. */\n'
    rows = [list(r) for r in db.execute('SELECT start_year,end_year,what,certainty,date_basis FROM timeline_book ORDER BY book_id')]
    told = []
    for i, book, kind, year, certainty, target, title, summary, source in db.execute(
            'SELECT id,book_id,kind,year,certainty,event_id,title,summary,source FROM timeline_book_event ORDER BY ordinal').fetchall():
        refs = [r[0] for r in db.execute('SELECT label FROM timeline_book_event_reference WHERE event_id=? ORDER BY ordinal', (i,))]
        x = {'id': i, 'bk': book - 1, 'f': int(kind == 'foretold'), 'y': year, 'c': certainty, 'e': target, 't': title, 'x': summary, 'r': refs, 's': source}
        told.append({k: v for k, v in x.items() if v not in ('', None) and (k, v) != ('f', 0)})
    out = {ASSET: head + 'const TIMELINE_BOOKS=[\n' + ',\n'.join(audit.dump(x) for x in rows) + '\n];\nconst TIMELINE_BOOK_EVENTS=[\n' + ',\n'.join(audit.dump(x) for x in told) + '\n];\n'}
    for language in LANGUAGES:
        status, about, events_ = local_texts(db, language)
        name = f'timeline-books.{language}'
        out[f'data/{name}.js'] = head + f'(globalThis.FOT_TRANSLATED=globalThis.FOT_TRANSLATED||{{}})[{audit.dump(name)}]={audit.dump({"status": status, "books": about, "events": events_})};\n'
    return {path: text.encode('utf-8') for path, text in out.items()}


def generate():
    text = books_sql()
    SQL.write_text(text, encoding='utf-8', newline='\n')
    print(f'{SQL.name}: {len(text):,} characters')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['generate'])
    parser.parse_args()
    generate()
