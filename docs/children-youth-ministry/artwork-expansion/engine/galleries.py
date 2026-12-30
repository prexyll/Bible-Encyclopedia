"""python3 galleries.py FOLDER: the approval galleries as JPG pages in ../gallery, and one PDF of all of them in FOLDER.

The PDF stays outside the repository: a test keeps every PDF out, because of the owner's private notes.
"""
import csv
import html
import inspect
import json
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image

import plan

HERE = Path(__file__).resolve().parent
OUT, ROOT = HERE.parent / 'gallery', HERE.parents[3]
ART, SAMPLES = ROOT / 'ministry/art', HERE.parent / 'samples/out'
TMP = Path(sys.argv[1]).resolve() / 'gallery-images'
TMP.mkdir(parents=True, exist_ok=True)
e = html.escape


def data(name):
    return json.loads((ROOT / f'ministry/data/{name}.js').read_text(encoding='utf-8').split('FOTChildren.add(', 1)[1].split(',', 1)[1].rsplit(')', 1)[0])


course, art, coloring = data('course'), data('art.en'), data('coloring.en')
TITLE = {x['id']: x['title']['en'] for x in course['lessons']}


def img(path, width=900):
    f = TMP / (path.parent.name + '-' + path.stem + '.jpg')
    if not f.exists():
        im = Image.open(path).convert('RGB')
        im.resize((width, round(width * im.height / im.width)), Image.LANCZOS).save(f, quality=84)
    return f'<img src="{f.as_uri()}">'


picture = lambda n: img(ART / f'storybook/production/{n}.webp')
sheet = lambda n: img(ART / f'coloring/OBJ-COLORING-{n}.webp')
sample = lambda n, kind='.projection': img(SAMPLES / f'{n}{kind}.webp')
fig = lambda image, text: f'<figure>{image}<figcaption>{text}</figcaption></figure>'
pages = []


def page(name, title, text, items, columns):
    pages.append((name, f'<section><h1>{e(title)}</h1><p>{text}</p><div class="g" style="grid-template-columns:repeat({columns},1fr)">{"".join(items)}</div></section>'))


def split(name, title, text, items, columns, size):
    parts = [items[i:i + size] for i in range(0, len(items), size)]
    for i, part in enumerate(parts, 1):
        page(f'{name}-{i}' if len(parts) > 1 else name, title + (f' ({i} of {len(parts)})' if len(parts) > 1 else ''), text, part, columns)


both = lambda n: picture(f'SCN-{n}-ART') + sheet(n)
S = dict(S01='T12', S02='J09', S03='J32', S04='F10', S05='F01', S06='F12X', S07='T05X', S08='J16X', S09='R15', S10='J01X')
pair = [fig(f'<div class="two">{both(n)}</div>', f'<b>{k}. {e(plan.NEW[n]["title"])}</b> — lesson {plan.NEW[n]["lesson"]}, {e(plan.NEW[n]["ref"])}') for k, n in S.items()]
split('1-samples', 'The 10 samples: colour on the left, coloring sheet on the right', 'S04 and S05 are the improved versions.', pair, 2, 6)
page('2-poses', 'S04 and S05: the stiff poses, before and after', 'Before on the left, after on the right.',
     [fig(sample('S04'), 'S04 before'), fig(picture('SCN-F10-ART'), 'S04 after'), fig(sample('S05'), 'S05 before'), fig(picture('SCN-F01-ART'), 'S05 after')], 2)
easy = [n for n, _, _, simple in plan.sheets() if simple]
split('3-simple-sheets', 'Simpler coloring sheets for ages 3–6', 'Full sheet (ages 7–18) on the left, simple sheet (ages 3–6) on the right. S07 is T05X, S10 is J01X.',
      [fig(f'<div class="two">{sheet(n[:-5])}{sheet(n)}</div>', f'<b>{n[:-5]}</b> {e(TITLE[n[:3]])}') for n in sorted(easy, key=lambda n: n[:4] not in ('T05X', 'J01X'))], 2, 6)
FIX = [('T09', 'SCN-T09B-ART', 'SCN-T09B-ART-V2', 'Genesis 28:11: a stone for his pillow. The ladder no longer stands on Jacob.'), ('J02', 'SCN-J02-ART', 'SCN-J02-ART-V2', 'Matthew 2:11: a young child. Jesus looks younger.'),
       ('T21', 'SCN-T21-ART', 'SCN-T21-ART-V2', 'Joshua 6:4: seven priests with trumpets, and the ark.'), ('T11', 'SCN-T11-ART', 'SCN-T11-ART-V2', 'Exodus 2:3: the basket is in the flags by the river’s brink.'),
       ('F05', 'SCN-F07-ART', 'SCN-F05-ART', 'Its own picture. Before, it borrowed the picture of F07.')]
split('4-corrections', 'The five corrected pictures: before and after', 'Before on the left, after on the right. The approved files are kept.',
      [fig(f'<div class="two">{picture(a)}{picture(b)}</div>', f'<b>{k} {e(TITLE[k])}.</b> {e(t)}') for k, a, b, t in FIX], 1, 2)
words = data('LE-L01.en')
strip = lambda s: e(re.sub(r'[\[\]]', '', s))
text = ''.join(f'<h3>{strip(x[1])}</h3>' if x[0] == 'h' else f'<p>{strip(x[1])}</p>' for x in words['explanation'] if x[0] in 'hp')
page('5-L01-and-J32', 'F08 gift picture beside lesson L01, and S03 for J32', 'The words are those of the lesson for ages 3–6, unchanged.',
     [fig(img(ART / 'storybook/scenes/SCN-F08-LE-01.webp'), 'F08 picture, now also shown in L01'), f'<div class="words"><h2>L01 {strip(words["title"])}</h2>{text}</div>',
      fig(picture('SCN-J32-ART'), f'J32 {e(TITLE["J32"])}: the chariot (S03)'), fig(picture('SCN-J32X-ART'), 'J32, second scene')], 2)
extra = [fig(f'<div class="two">{both(n)}</div>', f'<b>{plan.NEW[n]["lesson"]}</b> {e(plan.NEW[n]["title"])}, {e(plan.NEW[n]["ref"])}') for n in plan.EXTRA]
assert len(extra) == 41, len(extra)
split('6-extra-scenes', 'The 41 extra scenes', 'Each lesson shows it below its main picture.', extra, 3, 12)
used = {}
for n, s in plan.NEW.items():
    for p in re.findall(r"place\(c, '([A-Z-]+)'", inspect.getsource(s['draw'])):
        used.setdefault('BG-' + p, []).append(n)
with (HERE.parents[1] / 'graphics-production/backgrounds.csv').open(newline='', encoding='utf-8-sig') as f:
    places = [x for x in csv.DictReader(f) if x['Artwork ID'].startswith('BG-')]
assert len(places) == 47 and set(used) <= {x['Artwork ID'] for x in places}
split('7-backgrounds', f'The 47 approved backgrounds and their lessons', f'{len(used)} of them are now used in new pictures (green). The others stay ready for later pictures.',
      [fig(img(ART / f'backgrounds/library/{x["Artwork ID"]}.webp', 600), f'<b>{x["Artwork ID"][3:]}</b><br>Suits: {e(x["Useful for lessons"])}' + (f'<br><b class="ok">Used in: {", ".join(used[x["Artwork ID"]])}</b>' if x['Artwork ID'] in used else '')) for x in places], 5, 15)
subjects = []
for x in course['lessons']:
    k, files = x['id'], []
    for a in art.values():
        if a.get('lesson') == k and a['layers'][0][0] not in files:
            files.append(a['layers'][0][0])
    if k == 'R02':
        subjects.append(fig('<div class="none">No picture and no sheet (your decision)</div>', f'<b>R02</b> {e(TITLE[k])}'))
        continue
    subjects.append(fig('<div class="two">' + ''.join(img(ART / f) for f in files) + ''.join(img(ART / s['file']) for s in coloring[k]) + '</div>', f'<b>{k}</b> {e(TITLE[k])}' + (' · with a simple sheet' if any('EASY' in s['file'] for s in coloring[k]) else '')))
split('8-every-subject', 'Every subject: its pictures and coloring sheets', 'Pictures first, then sheets.', subjects, 4, 16)

CSS = """@page{size:420mm 297mm;margin:0}*{box-sizing:border-box}body{margin:0;font:15px/1.3 Arial,sans-serif;color:#111;background:#fff}section{width:1587px;padding:24px;break-after:page}
h1{font-size:26px;margin:0 0 4px}p{margin:0 0 10px}.g{display:grid;gap:14px}figure{margin:0;break-inside:avoid}img{width:100%;display:block;border:1px solid #999}.two{display:grid;grid-template-columns:1fr 1fr;gap:5px}
figcaption{padding:3px 0}.words h3{margin:8px 0 2px;font-size:17px}.ok{color:#17692f}.none{border:1px dashed #999;padding:40px 8px;text-align:center}"""
body = ''.join(f'<div id="p{i}">{b}</div>' for i, (_, b) in enumerate(pages))
f = TMP / 'all.html'
f.write_text(f'<!DOCTYPE html><meta charset="utf-8"><style>{CSS}</style>{body}', encoding='utf-8')
for old in OUT.glob('[1-9]-*.jpg'):
    old.unlink()
JS = """const {chromium}=require('playwright');(async()=>{const [url,out,pdf,names]=process.argv.slice(1),b=await chromium.launch(),p=await b.newPage({viewport:{width:1587,height:1122}});await p.goto(url);
for(const [i,n] of JSON.parse(names).entries()){const s=p.locator('#p'+i+' section');await s.screenshot({path:out+'/'+n+'.jpg',type:'jpeg',quality:80});console.log(n,Math.round((await s.boundingBox()).height))}
const h=Math.ceil(Math.max(...await p.locator('section').evaluateAll(l=>l.map(s=>s.offsetHeight))))+2;await p.addStyleTag({content:'@page{size:1587px '+h+'px}'});await p.pdf({path:pdf,preferCSSPageSize:true,printBackground:true});await b.close()})()"""
subprocess.run(['node', '-e', JS, f.as_uri(), str(OUT), str(TMP.parent / 'FOT-artwork-approval.pdf'), json.dumps([n for n, _ in pages])], check=True)
