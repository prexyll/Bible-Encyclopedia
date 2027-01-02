"""Schema v54, part 3: Tagalog and Cebuano for the Seven Feasts lesson and the people of the Timeline (owner request, 2026-12-30).

English is the master and is not changed. A translation keeps the English structure, numbers and references. Each one is
a draft until a native reader has checked it, and carries the fingerprint of the English it was made from: when the
English changes, the translation is out of date, is not exported, and the app shows the English until it is checked.

    python fot_translations.py stamp        # after reading each translation against its English: writes the fingerprints
    python fot_translations.py generate     # writes the SQL step from content-review/

After the step is released, do not regenerate it: write a new schema step instead.
Apply it with fot_updates.py.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re

import fot_db as audit
from fot_feasts import LESSON, SLUG
from fot_jesus import insert
from fot_prayer import parse as parse_lesson, require
from fot_timeline_people import RECORDS, parse as parse_people

HERE = Path(__file__).resolve().parent
SQL = HERE / 'fot_translations_v54.sql'
LANGUAGES, STATUS = ('tl', 'ceb'), ('draft', 'reviewed')
PERSON_TEXT = ('name', 'group', 'measure', 't', 'b')

SCHEMA = """CREATE TABLE topic_lesson_translation (slug TEXT NOT NULL REFERENCES topic_lesson(slug), language TEXT NOT NULL CHECK(language IN ('tl','ceb')), status TEXT NOT NULL CHECK(status IN ('draft','reviewed')),
  english TEXT NOT NULL CHECK(length(english)=16), group_title TEXT NOT NULL CHECK(length(group_title)>0), title TEXT NOT NULL CHECK(length(title)>0), summary TEXT NOT NULL CHECK(length(summary)>0), PRIMARY KEY(slug,language)) WITHOUT ROWID;
CREATE TABLE topic_lesson_block_translation (slug TEXT NOT NULL, ordinal INTEGER NOT NULL, language TEXT NOT NULL, body TEXT NOT NULL CHECK(length(body)>0), PRIMARY KEY(slug,ordinal,language),
  FOREIGN KEY(slug,ordinal) REFERENCES topic_lesson_block(slug,ordinal), FOREIGN KEY(slug,language) REFERENCES topic_lesson_translation(slug,language)) WITHOUT ROWID;
CREATE TABLE timeline_person_translation (person_id TEXT NOT NULL REFERENCES timeline_person(id), language TEXT NOT NULL CHECK(language IN ('tl','ceb')), status TEXT NOT NULL CHECK(status IN ('draft','reviewed')),
  english TEXT NOT NULL CHECK(length(english)=16), name TEXT NOT NULL CHECK(length(name)>0), group_title TEXT NOT NULL CHECK(length(group_title)>0), measure TEXT NOT NULL CHECK(length(measure)>0),
  summary TEXT NOT NULL CHECK(length(summary)>0), date_basis TEXT NOT NULL CHECK(length(date_basis)>0), PRIMARY KEY(person_id,language)) WITHOUT ROWID;"""


def lesson_file(language):
    return LESSON.with_name(f'LESSON.{language}.md')


def people_file(language):
    return RECORDS.with_name(f'PEOPLE.{language}.txt')


def asset(kind, language):
    return f'data/{kind}.{language}.js'


ASSETS = [asset(kind, language) for kind in ('topic-lessons', 'timeline-people') for language in LANGUAGES]


def fingerprint(parts):
    return hashlib.sha256('\x1f'.join(parts).encode('utf-8')).hexdigest()[:16]


def lesson_print(group, title, summary, blocks):
    return fingerprint([group, title, summary, *(f'{kind}{level}{body}' for kind, level, body in blocks)])


def numbers(text):
    """Verse numbers, years, ages and counts written in figures: they never change in a translation."""
    return sorted(re.findall(r'\d+(?::\d+)?(?:-\d+(?::\d+)?)?', text))


def same_shape(where, english, local):
    require(numbers(english) == numbers(local), f'{where}: the numbers or references differ from the English')


def merge(blocks, local):
    """The translated words in the English order. The Scripture passages are the English record's own."""
    local, out = iter(local), []
    for kind, level, body in blocks:
        if kind != 'passage':
            text = next(local)
            require(tuple(text[:2]) == (kind, level), f'Another kind of block: {text[2][:60]}')
            require(kind != 'list' or len(json.loads(text[2])) == len(json.loads(body)), f'Another list length: {text[2][:60]}')
            same_shape(text[2][:60], body, text[2])
            body = text[2]
        out.append([kind, level, body])
    require(next(local, None) is None, 'The translation has more blocks than the English')
    return out


def parse_translated_people(language):
    """'= English | local' terms, '@ id | name | fingerprint', then t: and b:."""
    status, terms, people = None, {}, {}
    for line in people_file(language).read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        if line.startswith(':: status '):
            status = line[10:]
        elif line.startswith('= '):
            english, local = (x.strip() for x in line[2:].split('|'))
            terms[english] = local
        elif line.startswith('@ '):
            person, name, *mark = (x.strip() for x in line[2:].split('|'))
            require(person not in people, f'{person} is given twice')
            people[person] = {'name': name, 'english': mark[0] if mark else ''}
        else:
            key, value = line.split(':', 1)
            require(key in ('t', 'b'), f'Unknown line: {line[:60]}')
            people[person][key] = value.strip()
    require(status in STATUS, f'{language}: no status')
    return status, terms, people


def translations_sql():
    out = ['-- Schema v54: Tagalog and Cebuano drafts of the Seven Feasts lesson and the Timeline people. New tables only.',
           '-- Generated by tools/fot_translations.py from content-review/seven-feasts and content-review/timeline-people.', SCHEMA]
    meta, summary, blocks = parse_lesson(LESSON)
    people = parse_people()
    for language in LANGUAGES:
        m, local_summary, local = parse_lesson(lesson_file(language))
        require((m['slug'], m['language']) == (SLUG, language) and m['status'] in STATUS, f'{language}: the lesson heading differs')
        require(m['english'] == lesson_print(meta['group'], meta['title'], summary, blocks), f'{language}: the English lesson changed; check the translation, then stamp it')
        same_shape(f'{language} summary', summary, local_summary)
        out.append(insert('topic_lesson_translation', SLUG, language, m['status'], m['english'], m['group'], m['title'], local_summary))
        out += [insert('topic_lesson_block_translation', SLUG, i, language, body) for i, (kind, _, body) in enumerate(merge(blocks, local)) if kind != 'passage']
        status, terms, translated = parse_translated_people(language)
        require(list(translated) == [x['id'] for x in people], f'{language}: the people differ from the English list')
        for x in people:
            y = translated[x['id']]
            require(y['english'] == fingerprint([x[k] for k in PERSON_TEXT]), f'{language} {x["id"]}: the English changed; check the translation, then stamp it')
            for key in 'tb':
                same_shape(f'{language} {x["id"]} {key}', x[key], y[key])
            out.append(insert('timeline_person_translation', x['id'], language, status, y['english'], y['name'], terms[x['group']], terms[x['measure']], y['t'], y['b']))
    return '\n'.join(out) + '\n'


def lessons(db, language):
    """{slug: lesson} whose English has not changed since the translation was made."""
    out = {}
    for slug, status, english, group, title, summary, en_group, en_title, en_summary in db.execute(
            '''SELECT t.slug,t.status,t.english,t.group_title,t.title,t.summary,l.group_title,l.title,l.summary
               FROM topic_lesson_translation t JOIN topic_lesson l USING(slug) WHERE t.language=? ORDER BY l.ordinal''', (language,)).fetchall():
        rows = db.execute('''SELECT b.kind,b.level,b.body,t.body FROM topic_lesson_block b LEFT JOIN topic_lesson_block_translation t
                             ON t.slug=b.slug AND t.ordinal=b.ordinal AND t.language=? WHERE b.slug=? ORDER BY b.ordinal''', (language, slug)).fetchall()
        if english == lesson_print(en_group, en_title, en_summary, [r[:3] for r in rows]):
            out[slug] = {'status': status, 'group': group, 't': title, 'summary': summary, 'blocks': [[kind, level, local or body] for kind, level, body, local in rows]}
    return out


def people(db, language):
    status, terms, out = {}, {}, {}
    for row in db.execute('''SELECT p.id,t.status,t.english,p.name,p.group_title,p.measure,p.summary,p.date_basis,t.name,t.group_title,t.measure,t.summary,t.date_basis
                             FROM timeline_person_translation t JOIN timeline_person p ON p.id=t.person_id WHERE t.language=? ORDER BY p.ordinal''', (language,)):
        if row[2] != fingerprint(row[3:8]):
            continue
        status[row[1]] = True
        terms.update({row[4]: row[9], row[5]: row[10]})
        out[row[0]] = [row[8], row[11], row[12]]
    return {'status': 'draft' if 'draft' in status else 'reviewed', 'terms': terms, 'people': out}


def validate(db):
    """Checks for a master at v54 or later."""
    edited = db.execute('PRAGMA user_version').fetchone()[0] >= 60  # a lesson the administrator changed waits for its translation to be checked
    for language in LANGUAGES:
        require(edited or lessons(db, language).get(SLUG), f'The {language} Seven Feasts lesson is missing or out of date')
        for x in lessons(db, language).values():
            require(all(body for _, _, body in x['blocks']), 'An empty translated block')
        missing = db.execute('SELECT count(*) FROM timeline_person').fetchone()[0] - len(people(db, language)['people'])
        require(not missing, f'{missing} Timeline people have no current {language} text')
    require(not db.execute("""SELECT 1 FROM topic_lesson_translation t JOIN topic_lesson_block b USING(slug) LEFT JOIN topic_lesson_block_translation x
        ON x.slug=b.slug AND x.ordinal=b.ordinal AND x.language=t.language WHERE b.kind<>'passage' AND x.body IS NULL LIMIT 1""").fetchone(), 'A lesson block is not translated')


def file(kind, language, value):
    name = f'{kind}.{language}'
    return ('/* Generated from the Foundation of Truth SQLite master (schema v54). Do not edit. */\n'
            f'(globalThis.FOT_TRANSLATED=globalThis.FOT_TRANSLATED||{{}})[{audit.dump(name)}]={audit.dump(value)};\n').encode('utf-8')


def render(db):
    """The four files, each loaded only in its own language and with its own page."""
    return {asset(kind, language): file(kind, language, make(db, language))
            for kind, make in (('topic-lessons', lessons), ('timeline-people', people)) for language in LANGUAGES}


def stamp():
    meta, summary, blocks = parse_lesson(LESSON)
    prints = {x['id']: fingerprint([x[k] for k in PERSON_TEXT]) for x in parse_people()}
    for language in LANGUAGES:
        path = lesson_file(language)
        text = re.sub(r'(?m)^:: english .*\n', '', path.read_text(encoding='utf-8'))
        text = re.sub(r'(?m)^(:: status .*\n)', lambda m: m[1] + f':: english {lesson_print(meta["group"], meta["title"], summary, blocks)}\n', text, count=1)
        path.write_text(text, encoding='utf-8', newline='\n')
        path = people_file(language)
        path.write_text(re.sub(r'(?m)^@ ([^|]+?) \| ([^|\n]+?)(?: \| \w+)?$', lambda m: f'@ {m[1]} | {m[2]} | {prints[m[1]]}', path.read_text(encoding='utf-8')), encoding='utf-8', newline='\n')
        print(f'{language}: stamped')


def generate():
    text = translations_sql()
    SQL.write_text(text, encoding='utf-8', newline='\n')
    print(f'{SQL.name}: {len(text):,} characters')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['stamp', 'generate'])
    {'stamp': stamp, 'generate': generate}[parser.parse_args().command]()
