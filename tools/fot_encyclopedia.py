"""Schema v45: the Biblical and Theological Glossary, the People and Places profiles, and the drawing connections.

The writing source is content-review/encyclopedia/ (see its README.md). Only new tables are added: the 28 earlier
terms, the timeline names and the drawing records are not changed or copied.

    python fot_encyclopedia.py check        # checks every reference, phrase and Strong's number in the authoring files
    python fot_encyclopedia.py generate     # writes the v45 SQL step from the authoring files

After the step is released, do not regenerate it: write a new schema step instead.
Apply it with fot_updates.py.
"""
import argparse
import functools
import json
from pathlib import Path
import re

import fot_db as audit
from fot_jesus import book_numbers, coordinates, insert
from fot_prayer import split_refs

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SOURCE = ROOT / 'content-review' / 'encyclopedia'
SQL_45 = HERE / 'fot_encyclopedia_v45.sql'
INDEX = 'data/encyclopedia-index.js'
DETAIL = {'term': 'data/encyclopedia-terms.js', 'person': 'data/encyclopedia-people.js', 'place': 'data/encyclopedia-places.js'}
ASSETS = (INDEX, *DETAIL.values())
FOLDERS = {'term': 'terms', 'person': 'people', 'place': 'places'}
CONSTANTS = {'term': 'ENCYCLOPEDIA_TERMS', 'person': 'ENCYCLOPEDIA_PEOPLE', 'place': 'ENCYCLOPEDIA_PLACES'}
BASES = ('scripture', 'interpretation', 'history', 'tradition', 'uncertain')
LINKS = ('term', 'person', 'place', 'theology', 'lesson', 'prophecy', 'event', 'map', 'comparative')
DRAWING_TARGETS = ('term', 'person', 'place', 'prophecy', 'event', 'map')
TERM_CATEGORIES = (
    ('bibliology', 'Bibliology'), ('theology', 'Theology Proper'), ('christology', 'Christology'), ('pneumatology', 'Pneumatology'),
    ('anthropology', 'Anthropology'), ('hamartiology', 'Hamartiology'), ('soteriology', 'Soteriology'), ('ecclesiology', 'Ecclesiology'),
    ('angelology', 'Angelology'), ('satanology', 'Satanology'), ('demonology', 'Demonology'), ('eschatology', 'Eschatology'),
    ('covenants', 'Dispensations and Covenants'), ('living', 'Christian Living'), ('places-customs', 'Biblical places, objects and customs'),
    ('comparative', 'Comparative Religion and Doctrinal Studies'), ('interpretation', 'Interpretation and Rightly Dividing'))
NAME_CATEGORIES = (
    ('ot', 'Old Testament'), ('nt', 'New Testament'), ('jesus', 'Jesus’ Life and Ministry'), ('acts', 'Acts and Paul’s journeys'),
    ('ancient', 'Ancient civilizations and kingdoms'), ('jewish', 'Jewish history'), ('church', 'Church history'),
    ('bible', 'Bible translation and preservation'), ('martyr', 'Martyrs and missionaries'), ('baptist', 'Baptist history'),
    ('compare', 'Comparative Religion and Doctrinal Studies'), ('prophecy', 'Prophecy and Eschatology'))

SCHEMA_45 = """CREATE TABLE encyclopedia_category (code TEXT PRIMARY KEY, scope TEXT NOT NULL CHECK(scope IN ('term','name')), ordinal INTEGER NOT NULL, title TEXT NOT NULL CHECK(length(title)>0));
CREATE TABLE encyclopedia_assignment (kind TEXT NOT NULL CHECK(kind IN ('term','person','place')), name TEXT NOT NULL CHECK(length(name)>0), ordinal INTEGER NOT NULL,
  category TEXT NOT NULL REFERENCES encyclopedia_category(code), PRIMARY KEY(kind,name,category));
CREATE TABLE encyclopedia_entry (kind TEXT NOT NULL CHECK(kind IN ('term','person','place')), slug TEXT NOT NULL CHECK(length(slug)>0), ordinal INTEGER NOT NULL,
  title TEXT NOT NULL CHECK(length(title)>0), name TEXT NOT NULL CHECK(length(name)>0), main_refs TEXT NOT NULL, summary TEXT NOT NULL CHECK(length(summary)>0),
  PRIMARY KEY(kind,slug), UNIQUE(kind,name));
CREATE TABLE encyclopedia_fact (kind TEXT NOT NULL, slug TEXT NOT NULL, ordinal INTEGER NOT NULL, label TEXT NOT NULL, value TEXT NOT NULL,
  basis TEXT NOT NULL CHECK(basis IN ('scripture','interpretation','history','tradition','uncertain')), PRIMARY KEY(kind,slug,ordinal), FOREIGN KEY(kind,slug) REFERENCES encyclopedia_entry(kind,slug));
CREATE TABLE encyclopedia_section (kind TEXT NOT NULL, slug TEXT NOT NULL, ordinal INTEGER NOT NULL, field TEXT NOT NULL, heading TEXT NOT NULL CHECK(length(heading)>0),
  basis TEXT NOT NULL CHECK(basis IN ('scripture','interpretation','history','tradition','uncertain')), PRIMARY KEY(kind,slug,ordinal), FOREIGN KEY(kind,slug) REFERENCES encyclopedia_entry(kind,slug));
CREATE TABLE encyclopedia_block (kind TEXT NOT NULL, slug TEXT NOT NULL, section_ordinal INTEGER NOT NULL, ordinal INTEGER NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('p','ul','ol','table','refs','words')), body TEXT NOT NULL CHECK(json_valid(body)),
  PRIMARY KEY(kind,slug,section_ordinal,ordinal), FOREIGN KEY(kind,slug,section_ordinal) REFERENCES encyclopedia_section(kind,slug,ordinal));
CREATE TABLE encyclopedia_reference (kind TEXT NOT NULL, slug TEXT NOT NULL, section_ordinal INTEGER NOT NULL, block_ordinal INTEGER NOT NULL, ordinal INTEGER NOT NULL, label TEXT NOT NULL, phrase TEXT NOT NULL,
  book_id INTEGER NOT NULL, chapter INTEGER NOT NULL, verse INTEGER NOT NULL, end_chapter INTEGER NOT NULL, end_verse INTEGER NOT NULL,
  PRIMARY KEY(kind,slug,section_ordinal,block_ordinal,ordinal), FOREIGN KEY(kind,slug) REFERENCES encyclopedia_entry(kind,slug),
  FOREIGN KEY(book_id,chapter,verse) REFERENCES canonical_verse(book_id,chapter,verse), FOREIGN KEY(book_id,end_chapter,end_verse) REFERENCES canonical_verse(book_id,chapter,verse));
CREATE TABLE encyclopedia_alias (kind TEXT NOT NULL, slug TEXT NOT NULL, ordinal INTEGER NOT NULL, alias TEXT NOT NULL CHECK(length(alias)>0),
  PRIMARY KEY(kind,slug,ordinal), FOREIGN KEY(kind,slug) REFERENCES encyclopedia_entry(kind,slug));
CREATE TABLE encyclopedia_map_place (kind TEXT NOT NULL, slug TEXT NOT NULL, ordinal INTEGER NOT NULL, map_id TEXT NOT NULL CHECK(length(map_id)>0),
  PRIMARY KEY(kind,slug,ordinal), FOREIGN KEY(kind,slug) REFERENCES encyclopedia_entry(kind,slug));
CREATE TABLE encyclopedia_word (kind TEXT NOT NULL, slug TEXT NOT NULL, ordinal INTEGER NOT NULL, strong_id TEXT NOT NULL, ref TEXT NOT NULL, english TEXT NOT NULL, meaning TEXT NOT NULL CHECK(length(meaning)>0),
  PRIMARY KEY(kind,slug,ordinal), FOREIGN KEY(kind,slug) REFERENCES encyclopedia_entry(kind,slug));
CREATE TABLE encyclopedia_link (kind TEXT NOT NULL, slug TEXT NOT NULL, ordinal INTEGER NOT NULL,
  target_type TEXT NOT NULL CHECK(target_type IN ('term','person','place','theology','lesson','prophecy','event','map','comparative')), target TEXT NOT NULL CHECK(length(target)>0),
  PRIMARY KEY(kind,slug,ordinal), FOREIGN KEY(kind,slug) REFERENCES encyclopedia_entry(kind,slug));
CREATE TABLE encyclopedia_drawing_link (visual_id INTEGER NOT NULL REFERENCES visual(id), ordinal INTEGER NOT NULL,
  target_type TEXT NOT NULL CHECK(target_type IN ('term','person','place','prophecy','event','map')), target TEXT NOT NULL CHECK(length(target)>0), PRIMARY KEY(visual_id,target_type,target));"""


def require(condition, message):
    if not condition:
        raise ValueError(message)


def categories_file():
    """kind | name | codes -> [(kind, name, [codes])]."""
    out = []
    known = {'term': {c for c, _ in TERM_CATEGORIES}, 'person': {c for c, _ in NAME_CATEGORIES}}
    known['place'] = known['person']
    for line in (SOURCE / 'categories.txt').read_text(encoding='utf-8').splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        kind, name, codes = [x.strip() for x in line.split('|')]
        codes = codes.split()
        require(kind in known and codes and set(codes) <= known[kind], f'categories.txt: bad line {line}')
        out.append((kind, name, codes))
    require(len({(k, n) for k, n, _ in out}) == len(out), 'categories.txt: a name is listed twice')
    return out


def drawing_file():
    """number | type:target; type:target -> [(number, [(type, target)])]."""
    out = []
    for line in (SOURCE / 'drawing-links.txt').read_text(encoding='utf-8').splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        number, links = line.split('|', 1)
        pairs = [tuple(x.strip().split(':', 1)) for x in links.split(';') if x.strip()]
        require(all(len(p) == 2 and p[0] in DRAWING_TARGETS and p[1] for p in pairs) and len(set(pairs)) == len(pairs),
                f'drawing-links.txt: bad line {line}')
        out.append((int(number), pairs))
    require(len({n for n, _ in out}) == len(out), 'drawing-links.txt: a drawing is listed twice')
    return out


def cells(line):
    return [x.strip() for x in line.strip().strip('|').split('|')]


def parse(path):
    """One authoring file -> {meta, facts, links, summary, sections:[{field, basis, heading, blocks}]}."""
    meta, facts, links, summary, sections = {}, [], [], [], []
    open_block = None  # the list, table or word group that the next line may continue

    def block(kind, item):
        nonlocal open_block
        require(sections, f'{path.name}: text before the first heading must be plain')
        if open_block is None or open_block[0] != kind:
            open_block = [kind, []]
            sections[-1]['blocks'].append(open_block)
        open_block[1].append(item)

    for raw in path.read_text(encoding='utf-8').splitlines():
        line = raw.strip()
        if not line:
            open_block = None
            continue
        if line.startswith(':: '):
            key, value = line[3:].split(' ', 1)
            if key == 'fact':
                fact = cells(value)
                require(len(fact) == 3 and fact[2] in BASES, f'{path.name}: bad fact {value}')
                facts.append(fact)
            elif key == 'link':
                kind, target = value.split(':', 1)
                require(kind in LINKS, f'{path.name}: unknown link {value}')
                links.append((kind, target.strip()))
            else:
                meta[key] = value
        elif line.startswith('## '):
            field, basis, heading = cells(line[3:])
            require(basis in BASES, f'{path.name}: unknown basis {basis}')
            sections.append({'field': field, 'basis': basis, 'heading': heading, 'blocks': []})
            open_block = None
        elif not sections:
            require(not line.startswith(('@', '-', '|', '=', '#')), f'{path.name}: unexpected line {line[:40]}')
            summary.append(line)
        elif line.startswith('@ '):
            open_block = None
            sections[-1]['blocks'].append(['refs', split_refs(line[2:])])
        elif line.startswith('- '):
            block('ul', line[2:])
        elif m := re.match(r'\d+\. (.+)$', line):
            block('ol', m[1])
        elif line.startswith('|'):
            block('table', cells(line))
        elif line.startswith('= '):
            word = [x.strip() for x in line[2:].split('|')]
            require(len(word) == 4 and re.fullmatch(r'[GH][1-9]\d*', word[0]), f'{path.name}: bad word {line}')
            block('words', word)
        else:
            require(not line.startswith('#'), f'{path.name}: unknown line {line[:40]}')
            open_block = None
            sections[-1]['blocks'].append(['p', line])
    require({'kind', 'slug', 'title', 'categories', 'main'} <= set(meta), f'{path.name}: missing heading lines')
    require(meta['slug'] == path.stem and FOLDERS.get(meta['kind']) == path.parent.name, f'{path.name}: kind or slug differs from its file')
    require(summary and sections and all(s['blocks'] for s in sections), f'{path.name}: missing definition or section text')
    for section in sections:
        for kind, body in section['blocks']:
            if kind == 'table':
                require(len(body) > 1 and len({len(r) for r in body}) == 1, f'{path.name}: uneven table')
    return {'meta': meta, 'facts': facts, 'links': links, 'summary': ' '.join(summary), 'sections': sections}


def slugify(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


@functools.cache
def bible(book):
    """The King James text of one book, from the app's own file: [chapter][verse]."""
    source = (ROOT / 'data' / 'bible' / 'KJV' / f'{book}.js').read_text(encoding='utf-8').strip().rstrip(';')
    return json.loads(source[source.index('[['):source.rindex(']]') + 2])


@functools.cache
def tagged(book):
    """The same book with Strong's numbers, where the app has them."""
    source = (ROOT / 'data' / 'plus' / f'{book}.js').read_text(encoding='utf-8').strip().rstrip(';')
    return json.loads(source[source.index('[['):source.rindex(']]') + 2])


@functools.cache
def strong_file(name):
    source = (ROOT / 'data' / 'strongs' / f'{name}.js').read_text(encoding='utf-8')
    return json.loads(source[source.index('{'):source.rindex('}') + 1])


def strong_entry(number):
    return strong_file(f'{number[0]}{int(number[1:]) // 500}').get(number[1:])


def verses(ref, books, source=bible):
    book, chapter, verse, end_chapter, end_verse = coordinates(ref, books)
    text = source(book)
    out = []
    for c in range(chapter, end_chapter + 1):
        first = verse if c == chapter else 1
        last = end_verse if c == end_chapter else len(text[c - 1])
        out += text[c - 1][first - 1:last]
    return ' '.join(out)


def plain(text):
    return ' '.join(re.sub(r'[^a-z0-9]+', ' ', text.lower().replace('æ', 'ae').replace('œ', 'oe').replace('’', '').replace("'", '')).split())


# ---------- the compact batch files ----------
# letter -> (field, basis, heading). The order here is the order on the page.
TERM_SECTIONS = {
    'E': ('explanation', 'interpretation', 'Detailed biblical explanation'),
    'W': ('original', 'scripture', 'Original Hebrew and Greek words'),
    'H': ('background', 'history', 'Historical or cultural background'),
    'R': ('rightly', 'interpretation', 'Rightly Dividing Scripture'),
    'M': ('mistakes', 'interpretation', 'Common misunderstandings'),
    'X': ('distinction', 'interpretation', 'Difference from similar terms'),
    'U': ('note', 'uncertain', 'Where believers differ'),
}
NAME_SECTIONS = {
    'B': ('life', 'scripture', 'What the Bible records'),
    'Y': ('history', 'history', 'Life and history'),
    'E': ('events', 'history', 'Important events in order'),
    'G': ('significance', 'interpretation', 'Why it matters'),
    'R': ('rightly', 'interpretation', 'Read with care'),
    'H': ('background', 'history', 'Historical background'),
    'A': ('archaeology', 'history', 'What has been found'),
    'T': ('tradition', 'tradition', 'Tradition'),
    'U': ('uncertain', 'uncertain', 'What is not certain'),
    'W': ('original', 'scripture', 'The name in the original language'),
}
FACT_BASIS = {'s': 'scripture', 'i': 'interpretation', 'h': 'history', 't': 'tradition', 'u': 'uncertain'}
BIBLE_CATEGORIES = {'ot', 'nt', 'jesus', 'acts'}
# Words in a label that are not the name itself.
COMMA_TITLES = ('Pastor, Elder and Bishop', 'Prophet, Priest and King')
NOT_A_NAME = {'the', 'of', 'son', 'sons', 'mount', 'mountains', 'sea', 'river', 'city', 'valley', 'land', 'pool', 'brook', 'plain', 'plains', 'wilderness', 'king', 'and', 'in', 'at', 'apostle', 'prophet', 'priest'}


def ref_list(text):
    """'John 3:16 "so loved"; Romans 5:8' -> [(ref, phrase)]."""
    out = []
    for part in re.findall(r'(?:[^;"]|"[^"]*")+', text):
        match = re.fullmatch(r'\s*([^"]+?)\s*(?:"([^"]*)")?\s*', part)
        require(match, f'bad reference list: {text}')
        out.append((match[1], match[2] or ''))
    return out


def batch_entry(lines, where):
    head = [x.strip() for x in lines[0][3:].split('|')]
    require(len(head) == 4 and head[0] in FOLDERS, f'{where}: bad heading {lines[0]}')
    kind, title, codes, main = head
    later = title.endswith(' †')
    name = title[:-2] if later else title
    term = kind == 'term'
    if codes == '-':  # the categories already given in categories.txt
        codes = ' '.join(listed_categories().get((kind, name), []))
        require(codes, f'{where}: {name} is not in categories.txt')
    table = TERM_SECTIONS if term else NAME_SECTIONS
    meta = {'kind': kind, 'title': name, 'name': name, 'categories': codes}
    found, facts, links, summary, maps, aliases, tag_word = {}, [], [], '', [], [], None
    order, current = [], None

    def section(letter):
        if letter not in found:
            found[letter] = []
            order.append(letter)
        return found[letter]

    def add(letter, type_, item):
        blocks = section(letter)
        if type_ in ('ul', 'table', 'words') and blocks and blocks[-1][0] == type_:
            blocks[-1][1].append(item)
        else:
            blocks.append([type_, item if type_ in ('p', 'refs') else [item]])

    for line in lines[1:]:
        key, _, value = line.partition(':')
        value = value.strip()
        require(value and len(key) == 1, f'{where}: {name}: bad line {line}')
        if key == 'S':
            summary = value
        elif key == 'N':
            meta['title'] = value
        elif key == 'K':
            aliases += [x.strip() for x in value.split(',')]
        elif key == 'O':
            tag_word = value
        elif key == 'P':
            maps += [x.strip() for x in value.split(',')]
        elif key == 'F':
            label, text, basis = [x.strip() for x in value.split('|')]
            facts.append([label, text, FACT_BASIS[basis]])
        elif key == 'L':
            for group in value.split(';'):
                type_, _, targets = group.strip().partition(':')
                require(type_ in LINKS and targets, f'{where}: {name}: bad link {group}')
                for title_ in COMMA_TITLES:  # a glossary title may hold a comma of its own
                    targets = targets.replace(title_, title_.replace(',', '\0'))
                links += [(type_, x.strip().replace('\0', ',')) for x in targets.split('|' if type_ in ('person', 'place') else ',')]
        elif key == 'V':
            require(current, f'{where}: {name}: V before any section')
            section(current).append(['refs', ref_list(value)])
        elif key == 'W':
            word = [x.strip() for x in value.split('|')]
            require(len(word) == 4, f'{where}: {name}: bad word {line}')
            current = 'W'
            add('W', 'words', word)
        else:
            require(key in table or (term and key == 'D'), f'{where}: {name}: unknown line {line[:40]}')
            if key == 'M':
                add('M', 'ul', value)
            elif key == 'X':
                other, text = [x.strip() for x in value.split('|', 1)]
                if 'X' not in found:
                    add('X', 'table', ['Term', 'How it differs'])
                add('X', 'table', [other, text])
            elif key == 'E' and not term:
                add('E', 'ul', value)
            elif key == 'D':
                raise ValueError(f'{where}: {name}: unknown line D')
            else:
                add(key, 'p', value)
            current = key
    require(summary, f'{where}: {name}: no summary line (S:)')
    refs = [] if main == '-' else ref_list(main)
    if term and later:
        blocks = found.setdefault('W', [])
        if 'W' not in order:
            order.append('W')
        blocks.insert(0, ['p', f'The words “{name}” are not found as a term in the King James Bible. It is a later word used for what the passages here teach.'
                          if ' ' in name else f'The word “{name}” is not found in the King James Bible. It is a later word used for what the passages here teach.'])
    if not term and BIBLE_CATEGORIES & set(codes.split()):
        cited = [r for r, _ in refs] + [r for blocks in found.values() for type_, body in blocks if type_ == 'refs' for r, _ in body]
        words = [w for w in re.split(r'[ -]', re.sub(r'\(.*?\)', ' ', name)) if w and w.lower() not in NOT_A_NAME]
        word = name_word(tag_word or words[0], cited) if words or tag_word else None
        if word:
            found['W'] = [['words', [word]]]
            order.append('W')
    require(order, f'{where}: {name}: no sections')
    sections = [{'field': table[k][0], 'basis': table[k][1], 'heading': table[k][2], 'blocks': found[k]} for k in table if k in found]
    meta['slug'] = slugify(name)
    return {'meta': meta, 'facts': facts, 'links': links, 'summary': summary, 'sections': sections, 'main': refs, 'maps': maps, 'aliases': aliases, 'where': where}


def name_word(word, refs):
    """The Strong's number tagged on a name in the passages the entry cites, with the dictionary's own words."""
    books = book_numbers_cached()
    for ref in refs:
        match = re.search(rf'\b{re.escape(word)}(?:\'s|’s)?\{{(\d+)\}}', verses(ref, books, tagged))
        if not match:
            continue
        book, chapter, verse, end_chapter, end_verse = coordinates(ref, books)
        for c in range(chapter, end_chapter + 1):
            for v, text in enumerate(tagged(book)[c - 1], 1):
                if (c == chapter and v < verse) or (c == end_chapter and v > end_verse):
                    continue
                hit = re.search(rf'\b{re.escape(word)}(?:\'s|’s)?\{{(\d+)\}}', text)
                if hit:
                    number = ('H' if book <= 39 else 'G') + hit[1]
                    entry = strong_entry(number)
                    if not entry or not re.search(rf'(?i)\b{re.escape(word[:4])}', f'{entry[4]} {entry[6]}'):
                        return None
                    name = next(b for b, (i, _) in books.items() if i == book and b != 'Psalm')
                    return [number, f'{name} {c}:{v}', word, f'Strong’s dictionary: {entry[4].strip().rstrip(".")}.']
    return None


@functools.cache
def listed_categories():
    return {(k, n): c for k, n, c in categories_file()}


def read_refs():
    """Passages that do not repeat the entry's name, read by the author and confirmed to support it. Lines: name|reference."""
    path = SOURCE / 'read-refs.txt'
    lines = path.read_text(encoding='utf-8').splitlines() if path.exists() else []
    return {tuple(line.split('|', 1)) for line in lines if '|' in line and not line.startswith('#')}


def problems():
    """Checks of the authoring files against the app's King James text and Strong's numbers. Returns messages."""
    books, out = book_numbers_cached(), []
    positions, at, read = {}, 0, read_refs()
    for book in range(1, 67):
        for c, chapter in enumerate(bible(book), 1):
            for v in range(1, len(chapter) + 1):
                positions[(book, c, v)] = at
                at += 1
    for kind, entry in all_entries():
        title = entry['meta'].get('name', entry['meta']['title'])
        label = f"{entry['where']}: {title}"
        if kind == 'term':
            keys = [w[:5] for w in plain(re.sub(r'\(.*?\)', ' ', title)).split() if len(w) > 3 or len(plain(title).split()) == 1]
        else:
            keys = [w for w in plain(re.sub(r'\(.*?\)', ' ', title)).split() if w not in NOT_A_NAME]
        keys += [plain(a) for a in entry['aliases']]
        refs = [(r, q, True) for r, q in entry['main']]
        for section in entry['sections']:
            for type_, body in section['blocks']:
                if type_ == 'refs':
                    refs += [(r, q, True) for r, q in body]
                elif type_ == 'words':
                    for strong, ref, english, *_ in body:
                        try:
                            text = verses(ref, books)
                            book, chapter, verse, _, _ = coordinates(ref, books)
                        except (ValueError, IndexError, KeyError):
                            out.append(f'{label}: bad reference {ref}')
                            continue
                        found = strong_entry(strong)
                        if not found:
                            out.append(f'{label}: unknown number {strong}')
                            continue
                        at, used = 0, set()
                        for step in str(found[7] or '').split():
                            at += int(step, 36)
                            used.add(at)
                        if positions[(book, chapter, verse)] not in used:
                            out.append(f'{label}: {strong} is not used in {ref}')
                        if english.lower() not in text.lower():
                            out.append(f'{label}: "{english}" is not in {ref}: {text[:200]}')
                        refs.append((ref, '', False))
                else:
                    for text in (body if isinstance(body, list) else [body]):
                        for cell in (text if isinstance(text, list) else [text]):
                            for ref in re.findall(r'\b((?:[1-3] )?[A-Z][a-z]+(?: of Solomon)? \d+:\d+(?:-\d+)?)', cell):
                                refs.append((ref, '', False))
        for ref, phrase, proof in refs:
            try:
                text = plain(verses(ref, books))
            except (ValueError, IndexError, KeyError):
                out.append(f'{label}: bad reference {ref}')
                continue
            if phrase and plain(phrase) not in text:
                out.append(f'{label}: "{phrase}" is not in {ref}: {text[:260]}')
            elif proof and not phrase and not entry.get('sample') and (title, ref) not in read and not any(k and k in text for k in keys):
                out.append(f'{label}: {ref} needs a phrase: {text[:220]}')
    return out


@functools.cache
def book_numbers_cached():
    return book_numbers()


def batches():
    for path in sorted((SOURCE / 'batches').glob('*.txt')):
        lines, start = [], 0
        for number, raw in enumerate(path.read_text(encoding='utf-8').splitlines() + ['@@ '], 1):
            line = raw.strip()
            if not line or line.startswith('#'):
                continue
            if line.startswith('@@'):
                if lines:
                    yield batch_entry(lines, f'{path.name}:{start}')
                lines, start = [], number
                if line == '@@':
                    continue
            require(lines or line.startswith('@@ '), f'{path.name}:{number}: text outside an entry')
            lines.append(line)


@functools.cache
def all_entries():
    out = []
    for kind, folder in FOLDERS.items():
        for path in sorted((SOURCE / folder).glob('*.md')):
            entry = parse(path)
            entry['main'] = [(r, '') for r in split_refs(entry['meta']['main'])]
            for section in entry['sections']:
                for block in section['blocks']:
                    if block[0] == 'refs':
                        block[1] = [(r, '') for r in block[1]]
            entry.update(maps=[x.strip() for x in entry['meta'].get('maps', '').split(',') if x.strip()],
                         aliases=[x.strip() for x in entry['meta'].get('aliases', '').split(',') if x.strip()], where=path.name, sample=True)
            out.append((kind, entry))
    out += [(e['meta']['kind'], e) for e in batches()]
    seen = set()
    for kind, entry in out:
        for key in ((kind, entry['meta']['slug']), (kind, 'name', entry['meta'].get('name', entry['meta']['title']))):
            require(key not in seen, f"{entry['where']}: {key[-1]} is written twice")
            seen.add(key)
    # People and places share one directory, so a name may belong to only one of the two.
    shared = {e['meta'].get('name', e['meta']['title']) for k, e in out if k == 'person'} & {e['meta'].get('name', e['meta']['title']) for k, e in out if k == 'place'}
    require(not shared, f'a person and a place share a name: {sorted(shared)}')
    # A link may use the label shown (“James (son of Zebedee)”); it is stored under the name that identifies the entry.
    identity = {(kind, entry['meta']['title']): entry['meta'].get('name', entry['meta']['title']) for kind, entry in out}
    names = {(kind, entry['meta'].get('name', entry['meta']['title'])) for kind, entry in out}
    # An alias works the same way when only one entry of that kind carries it.
    aliased = {}
    for kind, entry in out:
        for alias in entry['aliases']:
            aliased.setdefault((kind, alias), set()).add(entry['meta'].get('name', entry['meta']['title']))
    for key, owners in aliased.items():
        if len(owners) == 1 and key not in names:
            identity.setdefault(key, next(iter(owners)))
    for _, entry in out:
        entry['links'] = [(type_, identity.get((type_, target), target)) for type_, target in entry['links']]
    return out


def entries():
    count = dict.fromkeys(FOLDERS, 0)
    for kind, entry in all_entries():
        yield kind, count[kind], entry
        count[kind] += 1


def step_sql():
    books = book_numbers()
    out = ['-- Schema v45: glossary, people and place profiles, categories and drawing connections. New tables only.',
           '-- Generated by tools/fot_encyclopedia.py from content-review/encyclopedia/.', SCHEMA_45]
    for scope, listed in (('term', TERM_CATEGORIES), ('name', NAME_CATEGORIES)):
        out += [insert('encyclopedia_category', code, scope, i, title) for i, (code, title) in enumerate(listed)]
    assigned = {}
    for i, (kind, name, codes) in enumerate(categories_file()):
        assigned[(kind, name)] = codes
        out += [insert('encyclopedia_assignment', kind, name, i, code) for code in codes]
    for kind, ordinal, entry in entries():
        meta = entry['meta']
        slug, name = meta['slug'], meta.get('name', meta['title'])
        codes = meta['categories'].split()
        if (kind, name) in assigned:
            require(assigned[(kind, name)] == codes, f'{slug}: categories differ from categories.txt')
        else:
            out += [insert('encyclopedia_assignment', kind, name, len(assigned), code) for code in codes]
        out.append(insert('encyclopedia_entry', kind, slug, ordinal, meta['title'], name, '|'.join(r for r, _ in entry['main']), entry['summary']))
        out += [insert('encyclopedia_reference', kind, slug, -1, 0, i, ref, phrase, *coordinates(ref, books)) for i, (ref, phrase) in enumerate(entry['main'])]
        out += [insert('encyclopedia_alias', kind, slug, i, alias) for i, alias in enumerate(entry['aliases'])]
        out += [insert('encyclopedia_map_place', kind, slug, i, place) for i, place in enumerate(entry['maps'])]
        out += [insert('encyclopedia_fact', kind, slug, i, *fact) for i, fact in enumerate(entry['facts'])]
        words = 0
        for s, section in enumerate(entry['sections']):
            out.append(insert('encyclopedia_section', kind, slug, s, section['field'], section['heading'], section['basis']))
            for b, (type_, body) in enumerate(section['blocks']):
                out.append(insert('encyclopedia_block', kind, slug, s, b, type_, audit.dump([r for r, _ in body] if type_ == 'refs' else body)))
                if type_ == 'refs':
                    out += [insert('encyclopedia_reference', kind, slug, s, b, i, ref, phrase, *coordinates(ref, books)) for i, (ref, phrase) in enumerate(body)]
                elif type_ == 'words':
                    for strong, ref, english, meaning in body:
                        coordinates(ref, books)
                        out.append(insert('encyclopedia_word', kind, slug, words, strong, ref, english, meaning))
                        words += 1
        out += [insert('encyclopedia_link', kind, slug, i, *link) for i, link in enumerate(entry['links'])]
    for number, pairs in drawing_file():
        out += [insert('encyclopedia_drawing_link', number, i, *pair) for i, pair in enumerate(pairs)]
    return '\n'.join(out) + '\n'


def verse_positions(db):
    """(book, chapter, verse) -> its place in the whole Bible, counted from 0, as the Strong's dictionary counts."""
    rows = db.execute('SELECT book_id,chapter,verse FROM canonical_verse ORDER BY book_id,chapter,verse').fetchall()
    return {row: i for i, row in enumerate(rows)}


def used_at(payload):
    at, out = 0, set()
    for step in str(json.loads(payload)[7] or '').split():
        at += int(step, 36)
        out.add(at)
    return out


def validate(db):
    """Checks for a master at v45 or later."""
    books = book_numbers()
    positions = verse_positions(db)
    for kind, slug, title in db.execute('SELECT kind,slug,title FROM encyclopedia_entry'):
        require(db.execute('SELECT 1 FROM encyclopedia_section WHERE kind=? AND slug=?', (kind, slug)).fetchone(), f'{title}: no sections')
        require(db.execute('SELECT 1 FROM encyclopedia_assignment WHERE kind=? AND name=(SELECT name FROM encyclopedia_entry WHERE kind=? AND slug=?)',
                           (kind, kind, slug)).fetchone(), f'{title}: no category')
    words = db.execute('SELECT strong_id,ref,english FROM encyclopedia_word').fetchall()
    lexemes = {}
    for strong, ref, english in words:
        if strong not in lexemes:
            row = db.execute('SELECT payload FROM dataset_record WHERE dataset_name=? AND record_key=?', (f'strong:{strong[0]}{int(strong[1:]) // 500}', strong[1:])).fetchone()
            require(row, f'Unknown Strong\'s number {strong}')
            lexemes[strong] = used_at(row[0])
        book, chapter, verse, _, _ = coordinates(ref, books)
        require(positions[(book, chapter, verse)] in lexemes[strong], f'{strong} is not used in {ref}')
        text = db.execute("SELECT text FROM verse_text WHERE edition_id='KJV' AND book_id=? AND chapter=? AND verse=?", (book, chapter, verse)).fetchone()
        require(text and english.lower() in text[0].lower(), f'"{english}" is not in the King James text of {ref}')
    for ref, phrase, book, chapter, verse, end_chapter, end_verse in db.execute(
            "SELECT label,phrase,book_id,chapter,verse,end_chapter,end_verse FROM encyclopedia_reference WHERE phrase<>''").fetchall():
        text = ' '.join(r[0] for r in db.execute(
            "SELECT text FROM verse_text WHERE edition_id='KJV' AND book_id=? AND (chapter,verse) BETWEEN (?,?) AND (?,?) ORDER BY chapter,verse",
            (book, chapter, verse, end_chapter, end_verse)))
        require(plain(phrase) in plain(text), f'"{phrase}" is not in the King James text of {ref}')
    for kind, slug, s, b, body in db.execute("SELECT kind,slug,section_ordinal,ordinal,body FROM encyclopedia_block WHERE type='refs'").fetchall():
        labels = [r[0] for r in db.execute('SELECT label FROM encyclopedia_reference WHERE kind=? AND slug=? AND section_ordinal=? AND block_ordinal=? ORDER BY ordinal',
                                           (kind, slug, s, b))]
        require(labels == json.loads(body), f'{slug}: references differ from the passage')


def header(name):
    return f'/* Generated from the Foundation of Truth SQLite master (schema v45). Do not edit. */\nconst {name}='


def render(db):
    """The four app files, generated from the encyclopedia tables only."""
    def rows(sql, *args):
        return db.execute(sql, args).fetchall()

    index = {'categories': {scope: [list(r) for r in rows('SELECT code,title FROM encyclopedia_category WHERE scope=? ORDER BY ordinal', scope)]
                            for scope in ('term', 'name')},
             'assign': {kind: {} for kind in FOLDERS}, 'entries': {kind: [] for kind in FOLDERS}, 'drawings': {}}
    for kind, name, code in rows('SELECT a.kind,a.name,a.category FROM encyclopedia_assignment a JOIN encyclopedia_category c ON c.code=a.category ORDER BY a.ordinal,c.ordinal'):
        index['assign'][kind].setdefault(name, []).append(code)
    for number, target_type, target in rows('SELECT visual_id,target_type,target FROM encyclopedia_drawing_link ORDER BY visual_id,ordinal'):
        index['drawings'].setdefault(str(number), []).append([target_type, target])
    details = {kind: {} for kind in FOLDERS}
    for kind, slug, title, name, main, summary in rows('SELECT kind,slug,title,name,main_refs,summary FROM encyclopedia_entry ORDER BY kind,ordinal'):
        item = {'slug': slug, 't': title, 'n': name, 'd': summary, 'refs': [x for x in main.split('|') if x]}
        for key, sql in (('a', 'SELECT alias FROM encyclopedia_alias WHERE kind=? AND slug=? ORDER BY ordinal'),
                         ('m', 'SELECT map_id FROM encyclopedia_map_place WHERE kind=? AND slug=? ORDER BY ordinal'),
                         ('w', 'SELECT DISTINCT strong_id FROM encyclopedia_word WHERE kind=? AND slug=? ORDER BY ordinal')):
            values = [r[0] for r in rows(sql, kind, slug)]
            if values:
                item[key] = values
        back = {}
        for type_, target in rows("SELECT target_type,target FROM encyclopedia_link WHERE kind=? AND slug=? AND target_type IN ('theology','lesson','prophecy') ORDER BY ordinal", kind, slug):
            back.setdefault(type_, []).append(target)
        if back:
            item['l'] = back
        index['entries'][kind].append(item)
        sections = []
        for ordinal, field, heading, basis in rows('SELECT ordinal,field,heading,basis FROM encyclopedia_section WHERE kind=? AND slug=? ORDER BY ordinal', kind, slug):
            blocks = []
            for type_, body in rows('SELECT type,body FROM encyclopedia_block WHERE kind=? AND slug=? AND section_ordinal=? ORDER BY ordinal', kind, slug, ordinal):
                value = json.loads(body)
                if type_ == 'words':
                    value = []
                    for strong, ref, english, meaning in json.loads(body):
                        lemma = rows('SELECT original,transliteration FROM lexeme WHERE strong_id=?', strong)[0]
                        value.append([strong, lemma[0], lemma[1], ref, english, meaning])
                blocks.append([type_, value])
            sections.append({'f': field, 'h': heading, 'basis': basis, 'blocks': blocks})
        details[kind][slug] = {
            'facts': [list(r) for r in rows('SELECT label,value,basis FROM encyclopedia_fact WHERE kind=? AND slug=? ORDER BY ordinal', kind, slug)],
            'sections': sections,
            'links': [list(r) for r in rows('SELECT target_type,target FROM encyclopedia_link WHERE kind=? AND slug=? ORDER BY ordinal', kind, slug)]}
    out = {INDEX: header('ENCYCLOPEDIA') + audit.dump(index) + ';\n'}
    for kind, path in DETAIL.items():
        out[path] = header(CONSTANTS[kind]) + audit.dump(details[kind]) + ';\n'
    return {path: text.encode('utf-8') for path, text in out.items()}


def generate():
    text = step_sql()
    SQL_45.write_text(text, encoding='utf-8', newline='\n')
    print(f'{SQL_45.name}: {len(text):,} characters')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['generate', 'check'])
    if parser.parse_args().command == 'generate':
        generate()
    else:
        found = problems()
        print('\n'.join(found))
        total = dict.fromkeys(FOLDERS, 0)
        for kind, _ in all_entries():
            total[kind] += 1
        print(f'{total}: {len(found)} problems')
        raise SystemExit(bool(found))
