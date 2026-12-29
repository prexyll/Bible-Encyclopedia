"""Draw, export, register and list the production artwork (batches 11 to 15).

    python3 produce.py            everything
    python3 produce.py T J        only these batches' pictures; the registry patch and the lists are always whole

Writes only NEW file names below ministry/art, the draft patch tools/fot_art_production.sql, and the review sheets,
CHECKLIST.md and checklist.csv beside this folder. The patch makes drafts; approval.py adds what the owner approved
(../approvals.csv) in a patch of its own, and stops this program when an approved picture would change.
"""
import csv
import hashlib
import json
import subprocess
import sys
import zlib
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

import approval
import backgrounds
import cards
import corrections
import descriptions as said
import hands
import places
import portraits
import scenes_flr
import scenes_j
import scenes_t
from paint import Canvas
from studio import raster

HERE = Path(__file__).resolve().parent.parent
ROOT = HERE.parents[2]
ART = ROOT / 'ministry/art'
SQL = ROOT / 'tools/fot_art_production.sql'
PLATE = '#FFF8E9'
AGES = ('LE', 'BA', 'RT')
SCENES = {**scenes_t.SCENES, **scenes_j.SCENES, **scenes_flr.SCENES}
SCENES.pop('J09')  # the owner approved the v5 woman; her layered scene stays

for _n in corrections.accepted():  # a corrected picture, once the owner has approved its files
    _key, _say, _alt = corrections.WORDS[_n]
    said.SAY[_key] = _say
    SCENES[_n] = dict(SCENES[_n], draw=corrections.REPLACES[_n], **(dict(alt=dict(zip(('en', 'tl', 'ceb'), _alt))) if _alt else {}))

# lesson -> pictures it shares with another lesson; no second drawing of the same event
SHARED = {'F02': 'J05', 'F05': 'F07', 'F11': 'L07', 'L08': 'F15', 'L10': 'J28', 'R12': 'R11', 'R16': 'F15', 'R17': 'R11', 'R20': 'F13'}
# The owner (2026-12-29): reuse a picture only where it fits the lesson. These two do not (REVIEW.md) and stay drafts.
NOT_FITTING = {'F11': 'sweeping a room does not show that the Holy Ghost lives in believers', 'R12': 'the two roads could say that leaving an addiction is only a choice'}
KEPT = {'F01': 'painted study with Mara (batch 03)', 'F08': 'approved painting', 'F10': 'approved painting', 'F12': 'approved painting', 'L01': 'approved F08 painting',
        'J32': 'approved F10 painting', 'T12': 'painted Moses and the bush (batch 07)', 'J09': 'approved v5 woman in the batch 09 scene', 'R15': 'painted study with Mara (batch 03)'}
TEXT_ONLY = {'R02': 'Purity: a sensitive subject; the lesson is clear without a picture'}
COLORING = 'T01 T02 T05 T07 T11 T14 T16 T18 T20 T23 T26 T30 T33B T35 T37 T39 J01 J02 J07 J10 J12 J13 J15 J17 J19 J21 J25 J27 F03 F13 L03 L05 L11'.split()
DROP = {'T09B': ('T09', '02'), 'T33B': ('T33', '02')}


def lesson_of(name):
    return DROP.get(name, (name, '01'))


def canvas(name, plain=False, draw=None):
    c = Canvas(plain=plain)
    c.rng.seed(zlib.crc32(name.encode()))
    (draw or SCENES[name]['draw'])(c)
    return c


def encode(image, **kw):
    if image.mode == 'RGBA':
        clean = Image.new('RGBA', image.size)  # no hidden colour below the transparent parts
        clean.alpha_composite(image)
        image = clean
    data = BytesIO()
    image.save(data, 'WEBP', **{'method': 4 if image.mode == 'RGBA' else 6, **kw})
    return data.getvalue()


def save(image, path, **kw):
    approval.put(path, encode(image, **kw))


def scene_files(im):
    rgb = im.convert('RGB')
    small = rgb.resize((960, 640), Image.LANCZOS)
    for q in (80, 75, 70, 62):  # a lesson picture stays below 100 KB
        data = encode(small, quality=q)
        if len(data) < 100_000:
            break
    return {'.projection.webp': encode(rgb, quality=82), '.webp': data}


def sheet_page(im):
    page = Image.new('RGBA', im.size, 'white')
    page.alpha_composite(im)
    return page.convert('L').point(lambda v: round(v / 17) * 17)


def sheet_file(im):
    return encode(sheet_page(im).convert('RGB'), lossless=True, quality=50, method=3)


def scene_batch(names, sheet):
    cs = [canvas(n) for n in names]
    images = raster(cs)
    for n, im in zip(names, images):
        for end, data in scene_files(im).items():
            approval.put(ART / f'storybook/production/SCN-{n}-ART{end}', data)
    contact(images, names, sheet, 480, 320, 4)
    for a in range(0, len(names), 14):
        wrong = hands.sheet(list(zip(names, cs, images))[a:a + 14], HERE / f'sheets/{sheet}-hands-{a // 14 + 1}.jpg')
        if wrong:
            raise SystemExit(f'hands to correct: {wrong}')


def contact(images, names, sheet, w, h, across):
    label, gap = 26, 10
    out = Image.new('RGB', (across * (w + gap), -(-len(images) // across) * (h + label)), PLATE)
    font = ImageFont.load_default(17)
    for i, (im, n) in enumerate(zip(images, names)):
        x, y = i % across * (w + gap), i // across * (h + label)
        part = im.convert('RGBA').resize((w, h), Image.LANCZOS)
        out.paste(part, (x, y + label), part)
        ImageDraw.Draw(out).text((x + 6, y + 3), n, fill='#4a2717', font=font)
    (HERE / 'sheets').mkdir(exist_ok=True)
    out.save(HERE / f'sheets/{sheet}.jpg', quality=84)


def people():
    names = list(portraits.PORTRAITS)
    cs = [portraits.draw(n) for n in names]
    images = raster(cs)
    for n, im in zip(names, images):
        save(im, ART / f'storybook/portraits/CHR-{n}.projection.webp', quality=84)
        save(im.resize((480, 540), Image.LANCZOS), ART / f'storybook/portraits/CHR-{n}.webp', quality=80)
    contact(images, names, 'batch-11-portraits', 380, 428, 5)
    if wrong := hands.sheet(list(zip(names, cs, images)), HERE / 'sheets/batch-11-portraits-hands-1.jpg'):
        raise SystemExit(f'hands to correct: {wrong}')


def things():
    names = list(cards.CARDS)
    images = [cards.fit(im, 800) for im in raster([cards.draw(n) for n in names])]
    for n, im in zip(names, images):
        save(im, ART / f'objects/cards/OBJ-CARD-{n}.projection.webp', quality=84)
        save(im.resize((400, 400), Image.LANCZOS), ART / f'objects/cards/OBJ-CARD-{n}.webp', quality=80)
    contact(images, names, 'batch-15-cards', 240, 240, 8)


def coloring():
    images = raster([canvas(n, True) for n in COLORING], 2, 0)
    flat = []
    for n, im in zip(COLORING, images):
        flat.append(sheet_page(im))
        approval.put(ART / f'coloring/OBJ-COLORING-{n}.webp', sheet_file(im))
    contact(flat, COLORING, 'batch-15-coloring', 480, 320, 4)


def profile(file):
    data = (ART / file).read_bytes()
    with Image.open(ART / file) as im:
        w, h = im.size
    return dict(src=file, width=w, height=h, bytes=len(data), sha256=hashlib.sha256(data).hexdigest())


def asset(kind, stem, size, projection=True, **more):
    profiles = {'lesson': profile(stem + '.webp')}
    if projection:
        profiles['projection'] = profile(stem + '.projection.webp')
    return dict(kind=kind, status='draft', file=stem + '.webp', size=size, anchor=[0, 0], points={}, profiles=profiles, lighting='neutral', expression='none', attachments={}, **more)


def registry():
    assets, scenes = {}, {}
    for n, (_, _, en, tl, ceb) in portraits.PORTRAITS.items():
        assets[f'CHR-{n}'] = asset('character', f'storybook/portraits/CHR-{n}', [480, 540], alt=dict(en=en, tl=tl, ceb=ceb), note=said.portrait(n), review=said.REVIEW)
    for n, s in SCENES.items():
        assets[f'SCN-{n}-ART'] = asset('scene-image', f'storybook/production/SCN-{n}-ART', [960, 640])
    for n, k in cards.CARDS.items():
        assets[f'OBJ-CARD-{n}'] = asset('object', f'objects/cards/OBJ-CARD-{n}', [400, 400], alt=k['alt'], lessons=k['lessons'].split(), review=said.REVIEW, **(dict(note=said.thing(said.CARDS[n])) if n in said.CARDS else {}))
    for n in COLORING:
        assets[f'OBJ-COLORING-{n}'] = asset('object', f'coloring/OBJ-COLORING-{n}', [1536, 1024], False, alt=SCENES[n]['alt'], note=said.scene(n, SCENES[n]['ref']), review=said.REVIEW, lessons=[lesson_of(n)[0]], use='coloring')
    for n, p in places.PLACES.items():  # the background library: one file for the lesson page and the projector
        assets[f'BG-{n}'] = asset('background', f'backgrounds/library/BG-{n}', [960, 640], False, about=p['title'], group=p['group'], lights=[f'OBJ-LIGHT-{k}' for k in places.lights_of(n)], **(dict(note=said.thing(said.PLACES[n]), review=said.REVIEW) if n in said.PLACES else {}))
    for k, about in places.LIGHTS.items():
        assets[f'OBJ-LIGHT-{k}'] = dict(kind='object', status='draft', file=f'backgrounds/library/OBJ-LIGHT-{k}.svg', size=[960, 640], anchor=[0, 0], points={}, profiles={}, about=about, use='light')
    uses = [(n, *lesson_of(n)) for n in SCENES] + [(source, lesson, '01') for lesson, source in SHARED.items()]
    for n, lesson, number in uses:
        for age in (('RT',) if lesson[0] == 'R' else AGES):
            s = SCENES[n]
            scenes[f'SCN-{lesson}-{age}-{number}'] = dict(lesson=lesson, age=age, status='draft', size=[960, 640], layers=[dict(asset=f'SCN-{n}-ART', x=0, y=0)],
                                                          shows=said.scene(n, s['ref'])['en'], alt=s['alt'], note=said.scene(n, s['ref']), review=said.REVIEW)
    return assets, scenes


def patch(assets, scenes):
    q = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace("'", "''")
    out = ['-- DRAFT artwork, batches 11 to 15, made by docs/children-youth-ministry/graphics-production/engine/produce.py.',
           '-- Additive. Apply after fot_art_batch10_classroom.sql and fot_art_j09_woman_v5.sql. An approved record is never changed; a second run changes nothing.']
    for group, records in (('assets', assets), ('scenes', scenes)):
        for key, value in records.items():
            path = f'$.art.{group}."{key}"'
            out.append(f"UPDATE children_course SET payload=json_set(payload,'{path}',json('{q(value)}')) WHERE id=1 AND coalesce(json_extract(payload,'{path}.status'),'planned')!='approved';")
    # R15 uses the painted study with Mara that F01 has; nothing is drawn or copied.
    out.append("UPDATE children_course SET payload=json_set(payload,'$.art.scenes.\"SCN-R15-RT-01\"',json_set(json_extract(payload,'$.art.scenes.\"SCN-F01-RT-01\"'),"
               "'$.lesson','R15','$.status','draft')) WHERE id=1 AND coalesce(json_extract(payload,'$.art.scenes.\"SCN-R15-RT-01\".status'),'planned')!='approved';")
    SQL.write_text('\n'.join(out) + '\n', encoding='utf-8')


def lists(assets, scenes):
    course = json.loads((ROOT / 'content-review/children-youth/course.json').read_text(encoding='utf-8'))
    acts = json.loads((ROOT / 'content-review/children-youth/activities.json').read_text(encoding='utf-8'))
    kb = lambda n: f"{assets[n]['profiles']['lesson']['bytes'] / 1000:.0f}"
    pkb = lambda n: f"{assets[n]['profiles']['projection']['bytes'] / 1000:.0f}" if 'projection' in assets[n]['profiles'] else ''
    rows, native, ok = [], 'Tagalog and Cebuano descriptions need a native reader', approval.approved()
    status = lambda n: f'approved {ok[n]}' if n in ok else 'draft'
    todo = lambda n, more: more if n in ok else f'owner review; {more}'
    for lesson in course['lessons']:
        i, title = lesson['id'], lesson['title']['en']
        if i in TEXT_ONLY:
            rows.append(['(none)', i, title, TEXT_ONLY[i], 'not needed', 'text only', '', '', '', ''])
            continue
        if i in KEPT:
            done = i in ('F08', 'F10', 'F12')
            rows.append([f'SCN-{i}-..-01', i, title, KEPT[i], 'existing', 'approved' if done else 'draft', '', '', 'earlier layers', '' if done else 'owner review'])
        for n in SCENES:
            if lesson_of(n)[0] == i:
                rows.append([f'SCN-{n}-ART', i, title, SCENES[n]['alt']['en'], 'new', status(f'SCN-{n}-ART'), kb(f'SCN-{n}-ART'), pkb(f'SCN-{n}-ART'), 'engine: people, scenery', todo(f'SCN-{n}-ART', native)])
        if i in SHARED:
            n = SHARED[i]
            rows.append([f'SCN-{n}-ART', i, title, SCENES[n]['alt']['en'], f'shared with {n}', 'not used: ' + NOT_FITTING[i] if i in NOT_FITTING else 'approved for this lesson too', kb(f'SCN-{n}-ART'), pkb(f'SCN-{n}-ART'), 'same file', 'a picture of its own, if the owner wants one' if i in NOT_FITTING else native])
    for n in portraits.PORTRAITS:
        rows.append([f'CHR-{n}', 'ACT-003', 'Who Am I?', portraits.PORTRAITS[n][2], 'new', status(f'CHR-{n}'), kb(f'CHR-{n}'), pkb(f'CHR-{n}'), 'engine: people; transparent', todo(f'CHR-{n}', native)])
    for n, k in cards.CARDS.items():
        rows.append([f'OBJ-CARD-{n}', k['lessons'], 'Picture cards', k['alt']['en'], 'new', status(f'OBJ-CARD-{n}'), kb(f'OBJ-CARD-{n}'), pkb(f'OBJ-CARD-{n}'), 'engine: objects; transparent', todo(f'OBJ-CARD-{n}', native)])
    for n in COLORING:
        rows.append([f'OBJ-COLORING-{n}', lesson_of(n)[0], 'Colouring sheet, A4 landscape', SCENES[n]['alt']['en'], 'new', status(f'OBJ-COLORING-{n}'), kb(f'OBJ-COLORING-{n}'), '', 'line art of the lesson picture', todo(f'OBJ-COLORING-{n}', native)])
    for n, p in places.PLACES.items():
        rows.append([f'BG-{n}', p['use'], 'Background library', p['title'], 'new', status(f'BG-{n}'), kb(f'BG-{n}'), 'same file', 'engine: scenery, places', todo(f'BG-{n}', 'not used by a lesson yet')])
    for k, about in places.LIGHTS.items():
        rows.append([f'OBJ-LIGHT-{k}', '', 'Light layer over a background', about, 'new', 'draft', '<1.5', 'same file', 'gradients only', 'owner review'])
    need = {'ACT-003': '19 portraits (CHR-…)', 'ACT-018': 'lesson pictures in Bible order (SCN-…-ART); no new drawing', 'ACT-024': 'cards OBJ-CARD-LAMB, SCROLL, MANGER, DONKEY, COINS, EMPTY-TOMB',
            'ACT-027': 'picture cards for ages 3–6 (OBJ-CARD-…)', 'ACT-028': 'picture cards, two of each (OBJ-CARD-…)', 'ACT-001': 'picture cards for picture questions, ages 3–6', 'ACT-039': 'projection copies of portraits and cards',
            'ACT-045': 'lesson pictures and cards as teaching cards', 'ACT-037': 'F07, F08 and F15 lesson pictures', 'ACT-019': 'none: the app\'s own map', 'ACT-020': 'none: the app\'s own map', 'ACT-021': 'none: a family tree is text and lines',
            'ACT-042': 'none: the prompt must stay in words', 'ACT-043': 'none: learners draw', 'ACT-044': 'picture cards as clues, printed'}
    for a in acts:
        rows.append(['(see right)', a['id'], a['name'], need.get(a['id'], 'none: the game is about words'), 'reuse' if a['id'] in need and not need[a['id']].startswith('none') else 'not needed', '', '', '', '', ''])
    head = ['Artwork ID', 'Lesson or activity', 'Title', 'Illustration', 'New or existing', 'Status', 'Lesson KB', 'Projector KB', 'Made from', 'Still to do']
    with (HERE / 'checklist.csv').open('w', newline='', encoding='utf-8') as f:
        csv.writer(f).writerows([head, *rows])
    total = sum(p['bytes'] for a in assets.values() for p in a['profiles'].values())
    count = lambda kind: sum(a['kind'] == kind for a in assets.values())
    text = ['# Graphics production checklist', '', 'Made by `engine/produce.py`; do not edit by hand. The same table is in `checklist.csv`.', '',
            f"- **{len(SCENES)}** new lesson pictures; one picture serves all ages and the three languages.", f'- **{len(portraits.PORTRAITS)}** Who Am I? portraits, **{len(cards.CARDS)}** picture cards, **{len(COLORING)}** colouring sheets, **{len(places.PLACES)}** backgrounds with **{len(places.LIGHTS)}** light layers.',
            f'- **{len(scenes)}** scene records. New files: {total / 1e6:.1f} MB in all.',
            f'- **{len(ok)}** pictures and backgrounds are approved by the owner (`approvals.csv`). They are in the app on the review branch only.',
            '- F08, F10 and F12 are unchanged. J09 has the approved v5 woman.', '', '| ' + ' | '.join(head) + ' |', '|' + ' --- |' * len(head)]
    text += ['| ' + ' | '.join(str(v).replace('|', '/') for v in r) + ' |' for r in rows]
    (HERE / 'CHECKLIST.md').write_text('\n'.join(text) + '\n', encoding='utf-8')


if __name__ == '__main__':
    only = sys.argv[1:]
    jobs = {'P': people, 'T': lambda: scene_batch(list(scenes_t.SCENES), 'batch-12-old-testament'), 'J': lambda: scene_batch([n for n in scenes_j.SCENES if n in SCENES], 'batch-13-jesus-and-church'),
            'F': lambda: scene_batch(list(scenes_flr.SCENES), 'batch-14-foundations-living-real-life'), 'K': things, 'C': coloring, 'B': lambda: subprocess.run([sys.executable, backgrounds.__file__], check=True), 'L': lambda: None}
    for key, job in jobs.items():
        if not only or key in only:
            job()
    if not only or 'L' in only:
        records = registry()
        patch(*records)
        approval.patch(*records, {f'SCN-{lesson}-{age}-01' for lesson in NOT_FITTING for age in AGES})
        lists(*records)
