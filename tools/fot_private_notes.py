"""Build the owner's private Bible Notes backup from his own PDF. The app does not read these files (since v174).

The result holds the complete text, so it must stay outside Git and outside the public app.
Every page is checked word by word against the PDF. Pages with drawings also carry a page picture.
SQLite is the source: a private copy of the master receives the notes in its own tables, and the JSON
file is generated from that private SQLite file. The public master is only read.

    python tools/fot_private_notes.py --pdf NOTES.pdf --master work/v21.sqlite \\
        --sqlite /private/FOT-Private-Bible-Notes-Master.sqlite --output /private/FOT-Private-Bible-Notes.json
"""
from collections import Counter
from contextlib import closing
from pathlib import Path
import argparse, base64, hashlib, json, re, shutil, sqlite3
import pymupdf

ROOT = Path(__file__).resolve().parents[1]


def rows(page):
    """Text rows in reading order: [indent, style, text]; style 2 = topic heading, 1 = bold, 0 = normal."""
    spans = [s for b in page.get_text('dict')['blocks'] for l in b.get('lines', []) for s in l['spans'] if s['text'].strip()]
    spans.sort(key=lambda s: (s['origin'][1], s['bbox'][0]))
    lines = []
    for span in spans:
        # Superscripts such as 1st sit a little higher than their line.
        if lines and abs(span['origin'][1] - lines[-1][0]['origin'][1]) <= 6.5:
            lines[-1].append(span)
        else:
            lines.append([span])
    result = []
    for line in lines:
        line.sort(key=lambda s: s['bbox'][0])
        text, end = '', None
        for span in line:
            gap = 0 if end is None else span['bbox'][0] - end
            text += ('   ' if gap > 14 else ' ' if gap > 1.5 and not text.endswith(' ') else '') + span['text']
            end = span['bbox'][2]
        main = max(line, key=lambda s: len(s['text']))
        bold = bool(main['flags'] & 16)
        result.append([max(0, min(8, round((line[0]['bbox'][0] - 72) / 36))), 2 if bold and main['size'] >= 13 else 1 if bold else 0, text.strip()])
    return result


# Spellings in the notes that differ from the KJV book names. Names without their number stay unlinked.
SPELLINGS = {'Psalm': 'Psalms', 'Rev': 'Revelation', 'Reve': 'Revelation', 'Revelations': 'Revelation', 'Matt': 'Matthew', 'Mathew': 'Matthew',
    'Zachariah': 'Zechariah', 'Zaechiah': 'Zechariah', 'Gen': 'Genesis', 'Genes': 'Genesis', 'Hebrew': 'Hebrews', 'Colossian': 'Colossians',
    'Collosians': 'Colossians', 'Col': 'Colossians', 'Deut': 'Deuteronomy', 'Act': 'Acts', 'Judge': 'Judges', 'Umbers': 'Numbers', 'Number': 'Numbers',
    'Haggi': 'Haggai', 'Ephesions': 'Ephesians', 'Ester': 'Esther', 'Ecclesiastics': 'Ecclesiastes', 'Phillip': 'Philippians',
    '2 Corinthian': '2 Corinthians', '1 Corinthian': '1 Corinthians', '1 Corinth': '1 Corinthians', '1 Cor': '1 Corinthians', '2 Cor': '2 Corinthians',
    '1 Thessalonian': '1 Thessalonians', '1 King': '1 Kings', '2 Sam': '2 Samuel', '2 Chron': '2 Chronicles', '1 Pete': '1 Peter'}
HEADINGS = {'DANIEL': 'Daniel', 'Samuel': '1 Samuel', 'Book of 1 Corinthians': '1 Corinthians', 'Book of 2 Corinthians': '2 Corinthians'}


def references(pages, topics, reviewed, db):
    """Every Bible place of every page: (page, line, book, chapter, verse, last verse). Line 0 comes from the page review;
    verse 0 is a whole chapter; chapter 0 is a whole book."""
    ids = {name: i for i, name in db.execute('SELECT id,name_kjv FROM book')}
    size = {(b, c): v for b, c, v in db.execute('SELECT book_id,chapter,max(verse) FROM canonical_verse GROUP BY book_id,chapter')}
    chapters = Counter(b for b, _ in size)
    names = {**ids, **{k: ids[v] for k, v in SPELLINGS.items()}}
    word = '|'.join(re.escape(n).replace('\\ ', ' ?') for n in sorted(names, key=len, reverse=True))
    lookup = {n.replace(' ', '').lower(): b for n, b in names.items()}
    first = re.compile(rf'(?<![A-Za-z])({word})\.? *(\d+)(?: *[:;](?=\d) *(\d+))?(?: *- *(?:(\d+):)?(\d+))?(?!\d)', re.I)
    more = re.compile(r' *(?:[,;&]|and) *(\d+)(?: *: *(\d+))?(?: *- *(?:(\d+):)?(\d+))?(?![\d:]| *[A-Z][a-z])')
    found, unread = [], 0

    def add(page, line, b, c, v, c2, v2):
        nonlocal unread
        if chapters[b] == 1 and not v:
            c, v, c2, v2 = 1, c, 1, c2 if c2 != c else c
        if not ((b, c) in size and (b, c2) in size and c <= c2 and v <= size[b, c] and (not v or c2 > c or v <= v2)):
            unread += 1
            return
        for ch in range(c, c2 + 1):
            start = v if ch == c else 1 if v else 0
            end = (min(v2, size[b, ch]) if ch == c2 else size[b, ch]) if v else 0
            found.append((page, line, b, ch, start, end))

    for page in pages:
        for number, (_, _, text) in enumerate(page['lines'], 1):
            text = re.sub(' *(?:—|--+) *', ' | ', text).replace('–', '-')  # a long dash ends a reference; a short one is a range
            text = re.sub(r'\b([123])(?:st|nd|rd) (?=[A-Z])', r'\1 ', text)
            for m in first.finditer(text):
                b, c, v = lookup[m[1].replace(' ', '').lower()], int(m[2]), int(m[3] or 0)
                if not v and m[1] == m[1].lower():
                    continue  # small letters without a verse are ordinary words
                last = int(m[5] or 0)
                add(page['n'], number, b, c, v, int(m[4] or (last if last and not v else c)), last or v)
                verse, at = bool(v), m.end()
                while (n := more.match(text, at)):
                    x, y, last, at = int(n[1]), int(n[2] or 0), int(n[4] or 0), n.end()
                    if y:
                        c, verse = x, True
                        add(page['n'], number, b, c, y, int(n[3] or c), last or y)
                    elif verse:
                        add(page['n'], number, b, c, x, c, last or x)
                    else:
                        add(page['n'], number, b, x, 0, last or x, 0)
    for page, checks in reviewed:
        for x in json.loads(checks):
            if 'canonical' in x:
                name, c, v, v2 = x['canonical']
                found.append((page, 0, ids[name], c, v, v2))
    # A topic with the name of a Bible book covers the pages up to the next topic. "Numbers" in the notes means counting.
    for i, topic in enumerate(topics):
        name = re.split(' *[-—(]', topic['t'])[0].strip()
        name = HEADINGS.get(name, re.sub(' +', ' ', name))
        if name in ids and name != 'Numbers':
            end = next((x['n'] for x in topics[i + 1:] if x['n'] > topic['n']), topic['n'])
            found += [(n, 0, ids[name], 0, 0, 0) for n in range(topic['n'], end)]
    # A page that names no verse continues the page before it, so it stays with that page's reviewed verses.
    for n in range(2, len(pages) + 1):
        if not any(x[0] == n for x in found):
            found += [(n, 0, *x[2:]) for x in found if x[0] == n - 1 and x[1] == 0 and x[3]]
    return sorted(set(found)), unread


def build(pdf, master):
    raw, notes = Path(pdf).read_bytes(), []
    review = {}
    with closing(sqlite3.connect(Path(master).resolve().as_uri() + '?mode=ro', uri=True)) as db:
        source = db.execute('SELECT id FROM pdf_source WHERE sha256=?', (hashlib.sha256(raw).hexdigest(),)).fetchone()
        if not source:
            raise ValueError('This PDF is not the reviewed edition')
        review = dict(db.execute('SELECT page,decision FROM pdf_page_assessment WHERE source_id=?', source))
        titles = {n: '; '.join(json.loads(t)) for n, t in db.execute('SELECT page,topics FROM pdf_page_assessment WHERE source_id=?', source)}
        reviewed = db.execute('SELECT page,reference_checks FROM pdf_page_assessment WHERE source_id=?', source).fetchall()
    topics = []
    with pymupdf.open(stream=raw, filetype='pdf') as doc:
        for number, page in enumerate(doc, 1):
            lines = rows(page)
            squash = lambda t: Counter(''.join(t.split()))
            if squash(''.join(x[2] for x in lines)) != squash(page.get_text()):
                raise ValueError(f'Text of page {number} is not complete')
            item = {'n': number, 'lines': lines}
            if number in review:
                item['review'], item['title'] = review[number], titles[number]
            if any(d['rect'].height > 6 for d in page.get_drawings()) or page.get_images():
                item['image'] = 'data:image/jpeg;base64,' + base64.b64encode(page.get_pixmap(dpi=100, colorspace=pymupdf.csGRAY).tobytes('jpeg', jpg_quality=60)).decode()
            topics += [{'t': x[2].strip(' -—:'), 'n': number} for x in lines if x[1] == 2 and len(x[2]) > 1]
            notes.append(item)
    with closing(sqlite3.connect(Path(master).resolve().as_uri() + '?mode=ro', uri=True)) as db:
        links, unread = references(notes, topics, reviewed, db)
    missing = {p['n'] for p in notes} - {x[0] for x in links}
    if missing:
        raise ValueError(f'Pages without a place in the Bible: {sorted(missing)}')
    print(f'{len(links)} Bible places; {unread} written references do not exist in the KJV and stay as plain text')
    return {'format': 'fot-private-notes', 'version': 1, 'title': 'Bible Notes', 'topics': topics, 'links': [list(x) for x in links], 'pages': notes}


SCHEMA = """
CREATE TABLE private_note_info(key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE private_note_page(page INTEGER PRIMARY KEY, title TEXT, text TEXT NOT NULL, review TEXT, picture_jpeg BLOB);
CREATE TABLE private_note_line(page INTEGER NOT NULL REFERENCES private_note_page(page), line INTEGER NOT NULL, indent INTEGER NOT NULL,
    style INTEGER NOT NULL CHECK(style IN (0,1,2)), text TEXT NOT NULL, PRIMARY KEY(page,line)) WITHOUT ROWID;
CREATE TABLE private_note_topic(position INTEGER PRIMARY KEY, topic TEXT NOT NULL, page INTEGER NOT NULL REFERENCES private_note_page(page));
CREATE TABLE private_note_reference(page INTEGER NOT NULL REFERENCES private_note_page(page), line INTEGER NOT NULL, book_id INTEGER NOT NULL REFERENCES book(id),
    chapter INTEGER NOT NULL, verse INTEGER NOT NULL, verse_end INTEGER NOT NULL, PRIMARY KEY(page,line,book_id,chapter,verse,verse_end)) WITHOUT ROWID;
CREATE INDEX private_note_reference_place ON private_note_reference(book_id,chapter,verse,verse_end);
"""
PICTURE = 'data:image/jpeg;base64,'


def save(data, master, target, source_hash):
    """Write the notes into a new private copy of the master."""
    if Path(target).exists():
        raise ValueError('The private SQLite file already exists; choose a new name or move the old file')
    shutil.copyfile(master, target)
    with closing(sqlite3.connect(target)) as db:
        db.execute('PRAGMA foreign_keys=ON')
        db.executescript(SCHEMA)
        info = {**{k: str(data[k]) for k in ('format', 'version', 'title')}, 'source_sha256': source_hash}
        db.executemany('INSERT INTO private_note_info VALUES(?,?)', info.items())
        for p in data['pages']:
            image = p.get('image')
            db.execute('INSERT INTO private_note_page VALUES(?,?,?,?,?)', (p['n'], p.get('title'), '\n'.join(x[2] for x in p['lines']), p.get('review'),
                       base64.b64decode(image.removeprefix(PICTURE)) if image else None))
            db.executemany('INSERT INTO private_note_line VALUES(?,?,?,?,?)', [(p['n'], i, *x) for i, x in enumerate(p['lines'], 1)])
        db.executemany('INSERT INTO private_note_topic VALUES(?,?,?)', [(i, x['t'], x['n']) for i, x in enumerate(data['topics'], 1)])
        db.executemany('INSERT INTO private_note_reference VALUES(?,?,?,?,?,?)', data['links'])
        db.commit()
        if db.execute('PRAGMA integrity_check').fetchone() != ('ok',) or db.execute('PRAGMA foreign_key_check').fetchone():
            raise ValueError('The private SQLite file is not sound')


def load(target):
    """Generate the browser import data from the private SQLite file."""
    with closing(sqlite3.connect(Path(target).resolve().as_uri() + '?mode=ro', uri=True)) as db:
        info = dict(db.execute('SELECT key,value FROM private_note_info'))
        pages = []
        for number, title, review, picture in db.execute('SELECT page,title,review,picture_jpeg FROM private_note_page ORDER BY page').fetchall():
            item = {'n': number, 'lines': [list(x) for x in db.execute('SELECT indent,style,text FROM private_note_line WHERE page=? ORDER BY line', (number,))]}
            if review is not None:
                item['review'] = review
            if title is not None:
                item['title'] = title
            if picture is not None:
                item['image'] = PICTURE + base64.b64encode(picture).decode()
            pages.append(item)
        topics = [{'t': t, 'n': n} for t, n in db.execute('SELECT topic,page FROM private_note_topic ORDER BY position')]
        links = [list(x) for x in db.execute('SELECT page,line,book_id,chapter,verse,verse_end FROM private_note_reference ORDER BY 1,2,3,4,5,6')]
    return {'format': info['format'], 'version': int(info['version']), 'title': info['title'], 'topics': topics, 'links': links, 'pages': pages}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('pdf', 'master', 'sqlite', 'output'):
        parser.add_argument('--' + name, type=Path, required=True)
    args = parser.parse_args()
    if any(p.resolve().is_relative_to(ROOT) for p in (args.output, args.sqlite)):
        raise SystemExit('Choose an output folder outside the public repository')
    built = build(args.pdf, args.master)
    save(built, args.master, args.sqlite, hashlib.sha256(args.pdf.read_bytes()).hexdigest())
    data = load(args.sqlite)
    if data != built:
        raise SystemExit('The SQLite notes differ from the PDF')
    args.output.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f"{len(data['pages'])} pages, {len(data['topics'])} topics, {sum('image' in p for p in data['pages'])} page pictures, "
          f"{sum('review' in p for p in data['pages'])} reviewed pages, {args.output.stat().st_size:,} bytes; all text verified")
