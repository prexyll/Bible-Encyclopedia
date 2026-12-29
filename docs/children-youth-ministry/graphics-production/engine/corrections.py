"""Three pictures corrected to the Bible text (owner, 2026-12-29). The owner approved them on the same day.

Drawn into ../corrections/, never over the approved files: the app's folder keeps the pictures the owner approved until the
owner approves these.

    python3 corrections.py            draw them, with a before-and-after sheet
    python3 corrections.py accept     ONLY after the owner's approval: puts them in place of the old files, writes the new
                                      hashes in ../approvals.csv, and makes the records and lists again

produce.py draws a corrected picture, and uses its new words, as soon as approvals.csv names its files.
"""
import csv
import hashlib
import shutil
import sys
from datetime import date
from pathlib import Path

from cast import CAST
from paint import INK, mix, tones
from people import CARRY, CHEST, PRAY, REST, held, spear
from places import PLACES
from scenery import *
from scenes_t import P

BRASS = '#cf973a'
BUILD, TALL, AT = 1.36, 1.03, (1110, 994)  # six cubits and a span (1 Samuel 17:4), about 2.9 metres; David is drawn about 1.65
GRASS_GREEN = ('#7f9c48', '#4f6d2f', '#a9bd6c')


def mail(c, up):
    """Goliath's coat of mail, greaves and belt, over the soldier's tunic (1 Samuel 17:5-6)."""
    metal, w = tones(BRASS), BUILD
    for top, bottom in (((-42, -212), (-20, -52)), ((30, -212), (62, -48))):  # greaves of brass upon his legs
        mid = ((top[0] + bottom[0]) / 2 - 5, (top[1] + bottom[1]) / 2)
        c.shape(c.ribbon([top, mid, bottom], [66, 60, 44]), metal, depth=(-9, -4), blur=5, outline=3)
        c.line([(top[0] - 6, top[1] + 26), (mid[0] - 6, mid[1]), (bottom[0] - 4, bottom[1] - 14)], [3, 5, 2], metal[2], .9)
        for y in (.24, .8):
            x, yy = top[0] + (bottom[0] - top[0]) * y, top[1] + (bottom[1] - top[1]) * y
            c.line([(x - 27, yy), (x, yy + 6), (x + 27, yy)], [3, 4, 3], metal[1], .9)
    coat = c.smooth([(-54 * w, -716), (0, -706), (26 * w, -712), (33 * w, -684), (52 * w, -634), (71 * w, -540), (84 * w, -420), (92 * w, -318, 'c'), (40 * w, -304), (0, -312),
                     (-40 * w, -304), (-88 * w, -318, 'c'), (-78 * w, -420), (-65 * w, -540), (-74 * w, -640)])

    def scales():
        for row in range(20):
            y = -704 + row * 21
            for col in range(-8, 9):
                x = col * 26 + (13 if row % 2 else 0)
                c.line([(x - 13, y - 4), (x - 10, y + 9), (x, y + 15), (x + 10, y + 9), (x + 13, y - 4)], [1.6, 2.6, 3, 2.6, 1.6], metal[1], .8)
                c.line([(x - 6, y + 2), (x - 2, y + 7)], [2.4, 2], metal[2], .9)
    c.shape(coat, metal, depth=(-20, -8), blur=12, paint=scales, folds=[], outline=3.2)
    if c.plain:  # the coloring sheet: fewer, larger scales
        with c.clip(coat):
            for row in range(12):
                for col in range(-5, 6):
                    x, y = col * 42 + (21 if row % 2 else 0), -716 + row * 36
                    c.line([(x - 21, y - 4), (x - 16, y + 15), (x, y + 25), (x + 16, y + 15), (x + 21, y - 4)], [2.2] * 5, INK)
    belt = c.smooth([(-70 * w, -526), (0, -510), (76 * w, -528), (78 * w, -494), (0, -476), (-72 * w, -494)])
    c.shape(belt, tones('#4e2f18'), depth=(-6, -5), blur=4, outline=2.8)
    c.shape(c.smooth([(-24, -522), (18, -522), (20, -470), (-24, -470)]), metal, depth=(-4, -4), blur=3, outline=2.6)


def long_spear(c):
    c.shape(c.ribbon([(0, -300), (0, 0), (0, 520)], [15, 16, 14]), tones('#7a4a2a'), depth=(-3, -2), blur=2, outline=2.6)
    c.shape(c.smooth([(0, -392, 'c'), (18, -334), (9, -292, 'c'), (-9, -292, 'c'), (-18, -334)]), tones('#9a9a96'), depth=(-5, -3), blur=3, outline=2.6)


def t26(c):
    painted(c, 'horeb', True)
    for i in range(9):
        P(c, 'soldier', 760 + i * 84, 610 + (i % 2) * 14, .22, near=REST, far=dict(up=20, fore=80, hand='grip', under=held(spear)))
    with c.push(*AT, TALL):  # a target of brass between his shoulders
        disc = tones(mix(BRASS, '#6d4a2e', .18))
        c.shape(c.smooth([(96 + 118 * x, -640 + 132 * y) for x, y in ((0, -1), (.71, -.71), (1, 0), (.71, .71), (0, 1), (-.71, .71), (-1, 0), (-.71, -.71))]), disc, depth=(-12, -8), outline=3.4)
        c.line([(152, -742), (190, -690), (198, -630), (182, -574), (150, -538)], [2, 4, 4, 4, 2], disc[1], .8)
    g = dict(CAST['soldier'], beard='mid', hair='black', build=BUILD, robe='#7a3b34', armour=None, gearcolor=BRASS, knot=False, extra=mail)
    P(c, g, *AT, TALL, mood='stern', look=(-.5, .8), near=dict(up=-14, fore=20, hand='fist'), far=dict(up=10, fore=84, hand='grip', under=held(long_spear)))

    def sling(c):
        c.line([(0, 0), (-30, 60), (-34, 130)], [6, 6, 6], '#5e3a1c'); c.line([(4, 0), (6, 66), (-20, 132)], [6, 6, 6], '#5e3a1c'); c.blob(-28, 136, 17, 12, '#8a5c34', 1, 0); c.blob(-28, 131, 10, 9, '#d9cdb8', 1, 0)
    P(c, 'david', 360, 975, .58, flip=True, mood='calm', look=(-.2, -1), tilt=6, near=REST, far=dict(up=40, fore=78, hand='grip', under=held(sling)))
    for x, y in ((180, 980), (222, 990), (264, 978), (206, 1002), (250, 1006)):
        c.shape(c.smooth([(x - 15, y), (x, y - 11), (x + 15, y), (x, y + 10)]), tones('#b3a898'), depth=(-3, -3), blur=3, outline=2.2)


def j13(c):
    PLACES['GREEN-HILLS']['draw'](c)
    r = c.rng

    def grass(x, y, k, n=7):
        if not c.plain:
            return tuft(c, x, y, k, GRASS_GREEN, n)
        for a in (-1, -.45, .1, .6, 1.1):  # thin blades to color between
            c.line([(x + a * 9 * k, y), (x + a * 15 * k, y - 24 * k), (x + a * 28 * k, y - (50 - abs(a) * 14) * k)], [2.4, 2.2, 1.4], INK)

    for i in range(110 if c.plain else 420):  # much grass
        y = (700 if c.plain else 520) + (240 if c.plain else 520) * r.random() ** .8
        grass(r.uniform(-10, c.w + 10), y, .22 + (y - 520) / 520 * .75)
    for i in range(20):
        x = 60 + i * 76 + r.uniform(-14, 14); y = 640 + (i % 3) * 22
        P(c, r.choice(['m1', 'm3', 'w1', 'w2', 'm5', 'w3', 'm2']), x, y, .2, pose='floor', near=REST, far=REST, flip=x < 760)
        for k in () if c.plain else (-34, -8, 22):
            tuft(c, x + k, y + 6, .3, GRASS_GREEN, 6)
    P(c, 'jesus', 900, 950, .78, mood='pray', tilt=PRAY['tilt'], near=PRAY['near'], far=PRAY['far']); P(c, 'b1', 580, 960, .86, flip=True, mood='smile', look=(0, -.6), front=lambda c: basket(c, -168, -536, 1.0, loaves(5, 2)), **CARRY); P(c, 'andrew', 1160, 950, .72, mood='smile', **CHEST); P(c, 'philip', 1370, 950, .7, mood='worry', near=REST, far=REST)
    for i in range(46):  # and in front of the feet
        x = 20 + i * 33 + r.uniform(-12, 12)
        grass(x, r.uniform(972, 1020), r.uniform(.6, 1.0), 8)


def t28(c):
    room(c, '#c9ae86', window=(1130, 260), night=True, shelf=False)
    glow(c, 1130, 260, 420, '#dfe6f4', .45)
    wood = tones('#7d5533')
    c.shape(c.smooth([(350, 500, 'c'), (384, 474), (418, 500, 'c'), (420, 968, 'c'), (352, 968, 'c')]), wood, depth=(-7, -4), blur=5, outline=3.2)
    c.shape(c.smooth([(392, 700, 'c'), (1400, 700, 'c'), (1412, 862, 'c'), (392, 862, 'c')]), tones('#e6d6b4'), depth=(-10, -12), blur=8, outline=3)
    c.shape(c.smooth([(366, 846, 'c'), (1430, 846, 'c'), (1430, 906, 'c'), (366, 906, 'c')]), wood, depth=(-5, -8), blur=5, outline=3.2)
    c.shape(c.smooth([(424, 700), (440, 664), (540, 652), (636, 668), (650, 740), (640, 836), (540, 856), (438, 844), (420, 770)]), tones('#f3ebd8'), depth=(-10, -10), blur=8,
            folds=[([(452, 690), (480, 720), (478, 760)], 8), ([(620, 690), (600, 730)], 7)], outline=3)
    sleeper = dict(CAST['solomon'], gear=None, mantle=None)
    with c.push(1316, 766, 1, -90):
        P(c, sleeper, 0, 0, .94, mood='sleep', shadow=False, near=REST, far=REST)
    # the cover lies over him from the chest down, and hangs over the side of the bed
    c.shape(c.smooth([(690, 662), (780, 640), (900, 652), (1060, 656), (1220, 640), (1370, 662), (1412, 720), (1410, 900), (1396, 946, 'c'), (1240, 960), (1060, 944), (880, 962), (716, 944, 'c'), (700, 860), (672, 760)]), tones('#6b4a7a'), depth=(-16, -18), blur=12,
            folds=[([(780, 664), (806, 780), (790, 930)], 16), ([(930, 672), (950, 800), (930, 936)], 16), ([(1090, 676), (1112, 800), (1090, 930)], 16), ([(1250, 664), (1270, 790), (1256, 940)], 14)], outline=3.4)
    c.shape(c.smooth([(690, 658), (736, 646), (752, 760), (786, 942), (716, 950, 'c'), (694, 860), (668, 760)]), tones('#efe3c6'), depth=(-8, -6), blur=6, folds=[([(712, 670), (722, 790), (748, 930)], 8)], outline=3)
    c.shape(c.smooth([(1396, 640, 'c'), (1424, 620), (1452, 640, 'c'), (1454, 972, 'c'), (1396, 972, 'c')]), wood, depth=(-6, -4), blur=5, outline=3.2)
    table(c, 176, 860, 300, 130); lamp(c, 118, 726, .8)
    gold = tones('#d9a93f')  # his crown is laid aside
    c.shape(c.smooth([(206, 728, 'c'), (194, 668, 'c'), (218, 694, 'c'), (232, 656, 'c'), (250, 692, 'c'), (270, 656, 'c'), (284, 694, 'c'), (308, 668, 'c'), (296, 728, 'c')]), gold, depth=(-6, -4), blur=4, outline=2.6)
    glow(c, 110, 670, 360, '#ffd98a', .7)


REPLACES = {'T26': t26, 'J13': j13, 'T28': t28}
WORDS = {  # the new line of the note, and the new description: used only after the owner's approval
    'T26': ('brass', ('Goliath’s height was six cubits and a span [1 Samuel 17:4]. He had an helmet, greaves and a target of brass, and a coat of mail [1 Samuel 17:5-6]. Their shapes are imagined.',
                      'Anim na siko at isang dangkal ang taas ni Goliath [1 Samuel 17:4]. Siya ay may helmet na tanso, baluti, mga pananggalang na tanso sa binti at isang tansong nasa pagitan ng mga balikat [1 Samuel 17:5-6]. Likhang-isip ang mga hugis.',
                      'Unom ka maniko ug usa ka dangaw ang gitas-on ni Goliat [1 Samuel 17:4]. Siya may helmet nga tumbaga, kutamaya, mga panalipod nga tumbaga sa bitiis ug usa ka tumbaga taliwala sa iyang mga abaga [1 Samuel 17:5-6]. Hinanduraw ang mga porma.'),
            ('Young David stands with a sling before the giant Goliath, who wears brass armour.', 'Nakatayo ang batang si David na may tirador sa harap ng higanteng si Goliath na nakasuot ng baluting tanso.',
             'Nagtindog ang batan-ong si David nga may lambuyog atubangan sa higante nga si Goliat nga nagsul-ob og hinagiban nga tumbaga.')),
    'J13': ('grass', ('There was much grass in the place [John 6:10].', 'Madamo ang lugar na iyon [John 6:10].', 'Daghan ang balili niadtong dapita [John 6:10].'), None),
    'T28': ('dream', ('God spoke with Solomon in a dream by night in Gibeon [1 Kings 3:5]. The room, bed, lamp and crown are imagined.',
                      'Nakipag-usap ang Dios kay Solomon sa panaginip sa gabi sa Gabaon [1 Kings 3:5]. Likhang-isip ang silid, higaan, ilawan at korona.',
                      'Nakigsulti ang Dios kang Solomon sa damgo sa kagabhion sa Gabaon [1 Kings 3:5]. Hinanduraw ang lawak, higdaanan, lampara ug korona.'),
            ('Young king Solomon sleeps at Gibeon. God speaks to him in a dream.', 'Natutulog ang batang haring si Solomon sa Gabaon. Nakikipag-usap sa kanya ang Dios sa panaginip.',
             'Natulog ang batan-ong hari nga si Solomon sa Gabaon. Ang Dios nakigsulti kaniya sa damgo.')),
}
OUT = Path(__file__).resolve().parent.parent / 'corrections'
COLORED = ('T26', 'J13')  # T28 has no coloring sheet


def files(name):
    stem = f'storybook/production/SCN-{name}-ART'
    return {f'SCN-{name}-ART': [stem + '.webp', stem + '.projection.webp'], **({f'OBJ-COLORING-{name}': [f'coloring/OBJ-COLORING-{name}.webp']} if name in COLORED else {})}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.exists() else None


def accepted():
    """The corrected pictures whose new files the owner has approved."""
    import approval
    return [n for n in REPLACES if all(approval.FILES.get(f) == digest(OUT / Path(f).name) for group in files(n).values() for f in group)]


def draw():
    from io import BytesIO
    from PIL import Image, ImageDraw, ImageFont
    import approval
    import hands
    import produce
    from studio import raster
    names = list(REPLACES)
    cs = [produce.canvas(n, draw=REPLACES[n]) for n in names]
    images = raster(cs)
    if wrong := hands.sheet(list(zip(names, cs, images)), OUT / 'hands.jpg'):
        raise SystemExit(f'hands to correct: {wrong}')
    new = {f'SCN-{n}-ART{end}': data for n, im in zip(names, images) for end, data in produce.scene_files(im).items()}
    for n, im in zip(COLORED, raster([produce.canvas(n, True, REPLACES[n]) for n in COLORED], 2, 0)):
        new[f'OBJ-COLORING-{n}.webp'] = produce.sheet_file(im)
    for name, data in new.items():
        (OUT / name).write_bytes(data)
    pairs = [(f'{n}: {what}', f) for n in names for what, f in (('lesson picture', f'storybook/production/SCN-{n}-ART.projection.webp'), ('coloring sheet', f'coloring/OBJ-COLORING-{n}.webp')) if (OUT / Path(f).name).exists()]
    sheet, font = Image.new('RGB', (1960, len(pairs) * 700), '#FFF8E9'), ImageFont.load_default(26)
    for i, (label, f) in enumerate(pairs):
        for k, (folder, word) in enumerate(((approval.ART / f, 'approved now'), (OUT / Path(f).name, 'corrected, waits for the owner'))):
            im = Image.open(folder).convert('RGB').resize((960, 640), Image.LANCZOS)
            sheet.paste(im, (10 + k * 980, i * 700 + 46))
            ImageDraw.Draw(sheet).text((14 + k * 980, i * 700 + 8), f'{label}, {word}', fill='#4a2717', font=font)
    sheet.save(OUT / 'before-after.jpg', quality=86)


def accept():
    import approval
    rows, today = approval.rows(), date.today().isoformat()
    for n in REPLACES:
        for ident, group in files(n).items():
            for f in group:
                shutil.copyfile(OUT / Path(f).name, approval.ART / f)
                for row in rows:
                    if row['File'] == f:
                        row.update({'Approved on': today, 'SHA-256': digest(OUT / Path(f).name)})
    with approval.LIST.open('w', newline='', encoding='utf-8') as out:
        table = csv.DictWriter(out, approval.HEAD)
        table.writeheader()
        table.writerows(rows)


if __name__ == '__main__':
    import subprocess
    OUT.mkdir(exist_ok=True)
    if sys.argv[1:] == ['accept']:
        accept()
        subprocess.run([sys.executable, 'produce.py', 'L'], check=True, cwd=Path(__file__).parent)
    else:
        draw()
