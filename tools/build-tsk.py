"""Cross references from the Treasury of Scripture Knowledge (public domain).

Run after build-data.py:  python tools/build-tsk.py path/to/tsk.sqlite
Reads the MySword TSK module and keeps only the links and the few words they belong to.
Writes data/tsk/1.js ... 66.js and the tsk_links table in db/encyclopedia.sqlite.
"""
import collections, html, json, pathlib, re, sqlite3, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
books = json.loads(re.search(r'BIBLE_BOOKS=(\[.*\])', (ROOT / 'data/books.js').read_text('utf8')).group(1))
counts = {b['id']: b['counts'] for b in books}
ok = lambda b, c, v: b in counts and 1 <= c <= len(counts[b]) and 1 <= v <= counts[b][c - 1]
LINK = re.compile(r"<a class='bible' href='#b(\d+)\.(\d+)\.(\d+)(?:-(\d+)\.(\d+)\.(\d+))?'>(.*?)</a>")
src = sqlite3.connect(f'file:{pathlib.Path(sys.argv[1]).as_posix()}?mode=ro', uri=True)

out = collections.defaultdict(dict)                       # book -> "c:v" -> [[words, [refs]]]
back = collections.defaultdict(lambda: collections.defaultdict(list))
bad, total = [], 0
for b, c, v, data in src.execute('select book,chapter,fromverse,data from commentary order by book,chapter,fromverse'):
    if not ok(b, c, v): bad.append((b, c, v)); continue
    groups, words, seen = [], '', set()
    for para in re.split(r'</p>', data):
        links = LINK.findall(para)
        text = html.unescape(re.sub(r'<[^>]+>', '', LINK.sub('', para))).strip(' ;,\r\n')
        if text and not links:
            w = text.split('.')[0].strip(); words = w if 0 < len(w) <= 40 else ''
        refs = []
        for B, C, V, B2, C2, V2, label in links:
            if re.fullmatch(r'[\d\s,-]+', label): continue   # chapter outline, not a cross reference
            B, C, V = int(B), int(C), int(V)
            end = (int(B2), int(C2), int(V2)) if B2 else (B, C, V)
            if B == 57 and C > 1: B, end = 50, (50, *end[1:])     # source typed Philemon for Philippians
            if ok(B, C, V) and V == 1 and end[1] == C and end[2] > counts[B][C - 1] and C < end[2] <= len(counts[B]):
                end = (B, end[2], counts[B][end[2] - 1])     # "Jer 50:1-51" means chapters 50 to 51
            if not ok(B, C, V) or not ok(*end) or end[0] != B or end < (B, C, V): bad.append((b, c, v, label)); continue
            if (B, C, V) == (b, c, v): continue
            key = f'{B}.{C}.{V}' + (f'-{end[1]}.{end[2]}' if end != (B, C, V) else '')
            if key in seen: continue
            seen.add(key); refs.append(key)
            back[B][f'{C}:{V}'].append(f'{b}.{c}.{v}')
        if refs:
            total += len(refs)
            if groups and groups[-1][0] == words: groups[-1][1] += refs
            else: groups.append([words, refs])
    if groups:
        have = out[b].setdefault(f'{c}:{v}', []); have += groups

(ROOT / 'data/tsk').mkdir(exist_ok=True)
for b in counts:
    o = {k: [[w, ' '.join(r)] for w, r in g] for k, g in out[b].items()}
    i = {k: ' '.join(dict.fromkeys(r)) for k, r in back[b].items()}
    dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    (ROOT / f'data/tsk/{b}.js').write_text(f'TSK_BOOK({b},{dump(o)},{dump(i)})\n', 'utf8', newline='\n')
db = sqlite3.connect(ROOT / 'db/encyclopedia.sqlite')
db.executescript('drop table if exists tsk_links; create table tsk_links(book int,chapter int,verse int,words text,target text);')
db.executemany('insert into tsk_links values(?,?,?,?,?)', ((b, *map(int, k.split(':')), w, r) for b in out for k, g in out[b].items() for w, rs in g for r in rs))
db.execute('create index tsk_from on tsk_links(book,chapter,verse)'); db.commit(); db.close()
print(f'{total:,} links from {sum(map(len, out.values())):,} verses; {len(bad)} unreadable targets left out', bad[:8])
