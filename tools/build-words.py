"""Build data/plus (KJV with Strong's numbers), data/strongs (Hebrew and Greek) and data/webster (1828)
from three free MySword modules. Usage: python -I tools/build-words.py <folder with the .mybible files>"""
import collections, html, json, pathlib, re, sqlite3, sys
sys.stdout.reconfigure(encoding='utf8')
SRC, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parent.parent / 'data'
db = lambda f: sqlite3.connect(f'file:{(SRC / f).as_posix()}?mode=ro', uri=True)
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('\u2028', ' ').replace('\u2029', ' ').replace('</', '<\\/')
def write(d, f, s): (OUT / d).mkdir(exist_ok=True); (OUT / d / f).write_text(s, encoding='utf8', newline='\n')
plain = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()

# 1. KJV+. A number follows its English word as {430}; added words (italics) are in [ ].
books, uses, words, vid, diff = {}, collections.defaultdict(list), collections.defaultdict(collections.Counter), 0, []
SKIP = {'the', 'a', 'an', 'and', 'of', 'to', 'unto', 'in', 'for', 'that', 'but', 'with', 'from', 'shall', 'will', 'be', 'is', 'was', 'were', 'are', 'i', 'he', 'they', 'thou', 'ye', 'it', 'she', 'we', 'his', 'her', 'my', 'thy', 'their', 'your', 'our', 'him', 'them', 'me', 'thee', 'you', 'had', 'have', 'hath', 'did', 'not', 'by', 'on', 'upon', 'as', 'at', 'when', 'then', 'or', 'so', 'if'}
for b, c, v, t in db('kjv.bbl.mybible').execute('select Book,Chapter,Verse,Scripture from Bible order by Book,Chapter,Verse'):
    L = 'H' if b < 40 else 'G'
    t = re.sub(r'<RF[^>]*>.*?<Rf>', '', t, flags=re.S); t = re.sub(r'<XW[HG]\d+[^>]*>', '', t)
    assert '{' not in t and '[' not in t, (b, c, v)
    assert all(x == L for x in re.findall(r'<W([HG])', t)), (b, c, v, t)
    t = t.replace('<FI>', '[').replace('<Fi>', ']'); t = re.sub(r'<W[HG](\d+)x?[^>]*>', r'{\1}', t); t = re.sub(r'<[^>]+>', '', t)
    t = re.sub(r'\s+', ' ', t).strip(); t = re.sub(r'\} (?=[,.;:?!])', '}', t)
    books.setdefault(b, []); [books[b].append([]) for _ in range(c - len(books[b]))]; books[b][c - 1].append(t)
    for seg, nums in re.findall(r'([^{}]*)((?:\{\d+\})+)', t):
        w = re.sub(r"[^a-z' -]", '', seg.lower()).split()
        while len(w) > 1 and w[0] in SKIP: w.pop(0)
        for i, n in enumerate(re.findall(r'\d+', nums)):
            k = L + n
            if not uses[k] or uses[k][-1] != vid: uses[k].append(vid)
            if w and i == 0 and len(w) < 5: words[k][' '.join(w)] += 1
    vid += 1
for b, chs in books.items():
    kjv = json.loads(re.search(r'\[\[.*\]\]', (OUT / f'bible/KJV/{b}.js').read_text('utf8'), re.S)[0])
    assert [len(x) for x in kjv] == [len(x) for x in chs], b
    for c, ch in enumerate(chs):
        for v, t in enumerate(ch):
            p = re.sub(r'\s+', ' ', re.sub(r'\{\d+\}|[\[\]]', '', t)).strip(); q = kjv[c][v]
            if re.sub(r'[^a-z]', '', p.lower()) != re.sub(r'[^a-z]', '', q.lower()): diff.append((b, c + 1, v + 1, p, q))
    write('plus', f'{b}.js', f'BE_PLUS({b},{dump(chs)});')
print('verses', vid, 'verses whose letters differ from our KJV', len(diff))
for d in diff[:25]: print(' ', d)

# 2. Strong's numbers: [word, sound, how to say it, part of speech, Strong's meaning, BDB or Thayer lines, KJV words, verses]
def lines(s):
    out, depth = [], -1
    for tag, text in re.findall(r'(<[^>]+>)?([^<]*)', s):
        if tag.startswith('<ol'): depth += 1
        elif tag == '</ol>': depth -= 1
        elif tag == '<li>': out.append([max(depth, 0), ''])
        if text and out: out[-1][1] += html.unescape(text)
    return [[d, re.sub(r'\s+', ' ', t).strip()] for d, t in out if t.strip()]
B36 = '0123456789abcdefghijklmnopqrstuvwxyz'
def b36(n): return (b36(n // 36) if n > 35 else '') + B36[n % 36]
chunks, find, miss = collections.defaultdict(dict), [], set(uses)
for w, d in db('strong.dct.mybible').execute('select word,data from dictionary'):
    if "Strong's Definition" not in d or not re.fullmatch(r'[HG]\d+', w): continue
    g = lambda n: plain((re.search(rf'<p>{n}: ?(.*?)</p>', d, re.S) or ['', ''])[1])
    body = re.search(r"<strong>(?:BDB|Thayer) Definition</strong>:</p>(.*?)(?:<p>Origin|<p>TWOT|<p>TDNT|<p>Part\(s\)|<p><strong>)", d, re.S)
    st = plain(re.search(r"Strong's Definition</strong>:(.*?)</p>", d, re.S)[1]).replace(' ;', ';').replace(' ,', ',').replace(': -', ' KJV:')
    kw = [[x, n] for x, n in words[w].most_common(10)]; miss.discard(w); last, rf = 0, []
    for u in uses[w]: rf.append(b36(u - last)); last = u
    chunks[f'{w[0]}{int(w[1:]) // 500}'][w[1:]] = [g('Original'), g('Transliteration'), g('Phonetic'), re.sub(r'\s+$', '', g(r'Part\(s\) of speech')), st, lines(body[1]) if body else [], kw, ' '.join(rf)]
    find.append([w, g('Original'), g('Transliteration'), ', '.join(x for x, _ in kw[:6]), len(uses[w])])
for k, o in chunks.items(): write('strongs', f'{k}.js', f'BE_STRONG("{k}",{dump(o)});')
write('strongs', 'find.js', f'BE_STRONG("find",{dump(find)});')
print('Strong entries', len(find), 'files', len(chunks), 'numbers in the Bible with no entry', sorted(miss))

# 3. Webster 1828, split into files of about 200 KB; index.js holds the first word of each file.
rows = []
for w, d in db('webster.dct.mybible').execute('select word,data from dictionary'):
    ps = [plain(x) for x in re.split(r'</?p>|<br ?/?>', d)]; ps = [x for x in ps if x]
    if ps: rows.append([w.strip(), '\n'.join(ps)])
rows.sort(key=lambda r: (r[0].lower(), r[0])); parts, size = [[]], 0
for r in rows:
    if size > 200000: parts.append([]); size = 0
    parts[-1].append(r); size += len(r[0]) + len(r[1])
for i, p in enumerate(parts): write('webster', f'{i}.js', f'BE_WEB({i},{dump(p)});')
write('webster', 'index.js', f'BE_WEB("index",{dump([p[0][0].lower() for p in parts])});')
print('Webster words', len(rows), 'files', len(parts))
