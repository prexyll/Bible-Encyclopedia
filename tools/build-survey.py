"""Build data/survey.js from "Bible Survey, Lecture Notes" by Matthew B. Gage (CC BY-NC-SA 3.0).
First: pdftotext -layout -enc UTF-8 "Bible Survey.pdf" bs.txt    Then: python -I tools/build-survey.py bs.txt"""
import json, pathlib, re, sys
sys.stdout.reconfigure(encoding='utf8')
N = 'Genesis,Exodus,Leviticus,Numbers,Deuteronomy,Joshua,Judges,Ruth,I Samuel,II Samuel,I Kings,II Kings,I Chronicles,II Chronicles,Ezra,Nehemiah,Esther,Job,Psalms,Proverbs,Ecclesiastes,Song of Solomon,Isaiah,Jeremiah,Lamentations,Ezekiel,Daniel,Hosea,Joel,Amos,Obadiah,Jonah,Micah,Nahum,Habakkuk,Zephaniah,Haggai,Zechariah,Malachi,Matthew,Mark,Luke,John,Acts,Romans,I Corinthians,II Corinthians,Galatians,Ephesians,Philippians,Colossians,I Thessalonians,II Thessalonians,I Timothy,II Timothy,Titus,Philemon,Hebrews,James,I Peter,II Peter,I John,II John,III John,Jude,Revelation'.split(',')
out, cur, sec = [], None, None
split = lambda s: [x.strip() for x in re.split(r'\s*-\s+', s, maxsplit=1)] if re.search(r'-\s', s) else [s.strip(), '']
def last(s):  # "Title - 1:1-10": the verses are after the last " - "
    m = re.match(r'(.*\S)\s*-\s+((?:Chapter|Psalm|vs|\d).*)$', s); return [m[1], m[2].strip()] if m else [s.strip(), '']
for raw in pathlib.Path(sys.argv[1]).read_text('utf8').replace('\ufb01', 'fi').replace('\ufb02', 'fl').replace('\f', '\n').split('\n'):
    s = re.sub(r'\s+', ' ', raw).strip()
    if not s: continue
    if re.match(r'Lesson \d+$', s): cur = None; continue
    if len(out) < 66 and s == N[len(out)] and raw[:1] != ' ' and len(raw.strip()) < 18 and s == raw.strip():
        cur = {'rows': [], 'out': [], 'keys': []}; out.append(cur); sec = None; continue
    if cur is None: continue
    m = re.match(r'(.+?)\s*-$', s)
    if m: sec = m[1]; cur['h' if sec not in ('Outline', 'Authors', 'Some Types of Psalms') else '_'] = sec; continue
    m = re.match(r'([IVX]+)\. ?(.+)$', s)
    if m and sec == 'Outline': cur['out'].append([0, *last(m[2])]); continue
    m = re.match(r'([A-D])\. (.+)$', s)
    if m and sec == 'Outline': cur['out'].append([1, *last(m[2])]); continue
    if s[0] in '•\uf0b7●\ufffd' or ord(s[0]) > 0x2000:
        t = s[1:].strip()
        if sec == 'Authors': cur.setdefault('au', []).append(t)
        elif sec == 'Some Types of Psalms': cur['h'] = sec; cur['keys'].append(last(t))
        elif sec == 'Note': cur['keys'].append(split(t)[::-1])
        else: cur['keys'].append(last(t))
        continue
    k, v = split(s); assert v, (N[len(out) - 1], s); cur['rows'].append([k, v])
assert len(out) == 66, (len(out), N[len(out)])
out[18]['rows'].insert(0, ['Authors', ', '.join(out[18].pop('au')).replace('New Testament authors)', 'New Testament authors)')])
for i, b in enumerate(out):
    b.pop('_', None); assert b['rows'] and (b['out'] or i == 18), N[i]
    if not b['keys']: b.pop('keys'); b.pop('h', None)
p = pathlib.Path(__file__).resolve().parent.parent / 'data/survey.js'
# The Writer entries are not in the lecture notes. They come from the master (schema v35), so keep them.
for b, old in zip(out, json.loads(p.read_text('utf8').split('const SURVEY=', 1)[1].strip().rstrip(';'))):
    b['writer'] = old['writer']
p.write_text('// "Bible Survey, Lecture Notes" by Matthew B. Gage, Baptist Basics University, BaptistBasics.org. Licence: CC BY-NC-SA 3.0.\n// Changed for this app: put into a list for each book, with the verses made into links. Made by tools/build-survey.py\nconst SURVEY=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf8', newline='\n')
print('books', len(out), 'outline lines', sum(len(b['out']) for b in out), 'labels', sorted({r[0] for b in out for r in b['rows']}), {b.get('h') for b in out})
for i in (5, 18, 32, 44, 56): print(N[i], out[i])
print([ (N[i],x) for i,b in enumerate(out) for x in b['out'] if not x[2]])
