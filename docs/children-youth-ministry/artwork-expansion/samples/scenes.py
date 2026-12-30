"""Ten sample pictures for the owner's approval (2026-12-30). Nothing here is in the app.

They use the approved drawing engine and cast (../../graphics-production/engine) without changing it. One layered drawing
gives both the painted picture and the coloring sheet. New here: closer views, people at different heights and depths,
and objects of their own for each story (chariot, pigs, bed, well, rainbow).
"""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'graphics-production/engine'))
import people  # noqa: E402
from cast import CAST  # noqa: E402
from paint import INK, bumpy, mix, tones  # noqa: E402
from people import CHEST, PRAISE, PRAY, PRAY_HELD, REST, WOOD, person, staff  # noqa: E402
from places import PLACES, beam, far_town, flowers, modern_room, pane, plant, quad, road, rug  # noqa: E402
from scenery import *  # noqa: E402,F401,F403
from scenery import box, sheep, slab_table  # noqa: E402

SCENES = {}


def scene(ident, lesson, title, ref, alt, imagined, ages='LE BA RT'):
    def add(f):
        SCENES[ident] = dict(draw=f, lesson=lesson, title=title, ref=ref, alt=alt, imagined=imagined, ages=ages.split())
        return f
    return add


def P(c, name, x, y, k=.6, **pose):
    p = CAST[name] if isinstance(name, str) else name
    if c.plain and p.get('age', 30) < 20:  # dimples and freckles look like wrinkles in line art
        p = dict(p, face={k: v for k, v in p['face'].items() if k != 'marks'})
    person(c, p, x, y, k, **pose)


def like(name, **k):
    return dict(CAST[name], **k)


def circle(cx, cy, rx, ry=None, n=16):
    ry = ry or rx
    return [(cx + rx * math.cos(a * 2 * math.pi / n), cy + ry * math.sin(a * 2 * math.pi / n)) for a in range(n)]


def bare_foot(c, x, y, skin, s=1.0, rot=0, shoe=None):
    with c.push(x, y, s, rot):
        c.shape(c.smooth([(16, -46), (8, -28), (-18, -20), (-46, -15), (-55, -6), (-44, 2), (0, 1), (42, 1), (52, -14), (47, -34), (47, -50)]), skin, depth=(-7, -4), blur=5)
        for i in range(4):
            c.line([(-46 + i * 8, -14 - i * 1.4), (-48 + i * 8, -8), (-45 + i * 8, -3)], [.8, 1.8, .8], INK, .75)


def barefoot(c, *a, **k):
    keep, people.sandal = people.sandal, bare_foot
    try:
        P(c, *a, **k)
    finally:
        people.sandal = keep


def loose_sandal(c, x, y, k=1.0, rot=0):
    t = tones('#7a4f2e')
    with c.push(x, y, k, rot):
        c.shape(c.smooth([(-62, 0), (-40, -13), (10, -14), (52, -10), (62, 2), (40, 14), (-10, 13), (-48, 11)]), t, depth=(-4, -4), blur=3, outline=2.8)
        for q in ([(-34, -8), (-22, -34), (-6, 9)], [(-34, 7), (-22, -34), (-4, -10)], [(28, -10), (38, -32), (44, 8)]):
            c.shape(c.ribbon(q, [8, 8, 8]), t, depth=(-2, -2), blur=2, outline=2)


def flame(c, x, y, k=1.0, lean=0):
    """One tongue of fire: flat shapes with ink edges, so that it can be coloured in too."""
    with c.push(x, y, k, lean):
        for q, col in ((1, ('#e8792f', '#b84a1c', '#ffc06a')), (.56, ('#fbc850', '#e2762f', '#fff3b0'))):
            c.shape(c.smooth([(-30 * q, 0), (-40 * q, -46 * q), (-16 * q, -84 * q), (-6 * q, -140 * q, 'c'), (18 * q, -86 * q), (38 * q, -44 * q), (28 * q, 0), (0, 8 * q)]), col, depth=(-5, -5), blur=5, outline=2.4)


@scene('S01', 'T12', 'God Calls Moses', 'Exodus 3:1-6', 'Moses kneels barefoot before a bush that burns with fire and is not burned up. His shoes lie beside him.',
       'The look of the bush, the mountain and the clothes is imagined.')
def _(c):
    land(c, sky=('#8fb0bd', '#f6dcae'), hills=('#c99f74', '#b98a5e', '#c2935f'), ground=('#d8b27a', '#a67a48'), horizon=440, tufts=9, rocks=3, bushes=3, clouds=1)
    d = c.smooth([(620, 560, 'c'), (760, 380), (860, 300), (930, 190), (1040, 130), (1130, 190), (1230, 210), (1340, 330), (1440, 390), (1580, 560, 'c')])
    c.shape(d, tones('#b07c52'), depth=(-34, -26), blur=26, outline=3, folds=[([(1040, 140), (1010, 290), (930, 550)], 16), ([(1130, 200), (1160, 340), (1150, 550)], 14), ([(1300, 300), (1330, 420), (1400, 550)], 14)])
    c.shape(c.smooth([(-30, 566, 'c'), (300, 556), (768, 570), (1200, 556), (1570, 568, 'c'), (1570, 1060, 'c'), (-30, 1060, 'c')]), tones('#cfa56c'), depth=(-2, -26), blur=26, outline=2.4)
    specks(c, 0, 590, 1536, 1024, 120, ['#9a7040', '#ecd3a0']); rock(c, 1440, 900, .9); rock(c, 60, 760, .7); tuft(c, 760, 960, 1.3); tuft(c, 1380, 990, 1.4)
    for x, y, k, f in ((90, 640, .24, False), (232, 668, .28, True), (380, 628, .2, False)):
        sheep(c, x, y, k, f)
    glow(c, 1090, 640, 470, '#ffd36a', .75)
    c.blob(1100, 902, 230, 22, '#4a3018', .35, 10)
    for x, y, k, a in ((900, 700, 1.7, -16), (1000, 560, 1.9, -7), (1110, 500, 2.2, 0), (1230, 560, 1.9, 8), (1330, 700, 1.7, 17)):
        flame(c, x, y, k, a)
    stem = tones('#7a5232')
    for pts in ([(1110, 900), (1090, 800), (990, 690)], [(1110, 900), (1120, 790), (1110, 660)], [(1110, 900), (1140, 800), (1240, 690)]):
        c.shape(c.ribbon(pts, [58, 34, 16]), stem, depth=(-5, -4), outline=3)
    for x, y, rx, ry in ((960, 720, 100, 78), (1250, 716, 104, 80), (1040, 632, 104, 84), (1180, 626, 106, 84), (1108, 752, 122, 92)):
        c.shape(c.smooth(bumpy(circle(x, y, rx, ry), 11, 40, c.rng)), tones('#86924a'), depth=(-14, -14), blur=12, outline=3)
    for x, y, k, a in ((930, 742, .95, -8), (1046, 668, 1.05, -4), (1180, 690, 1.1, 5), (1286, 744, .9, 9), (1106, 800, 1.0, 0)):
        flame(c, x, y, k, a)
    barefoot(c, 'moses', 470, 960, 1.16, flip=True, pose='kneel', mood='fear', look=(-.6, .5), tilt=-8, near=dict(up=10, fore=50, hand='open'), far=dict(up=62, fore=126, hand='open'))
    loose_sandal(c, 90, 890, 1.15, -8); loose_sandal(c, 150, 985, 1.25, 6)
    c.shape(c.ribbon([(640, 1000), (960, 976)], [13, 13]), WOOD, depth=(-3, -3), blur=2, outline=2.6)


def well(c, x, y, k=1.0):
    with c.push(x, y, k):
        c.blob(0, 6, 230, 26, '#4a3018', .32, 10)
        for row, (yy, n) in enumerate(((0, 5), (-52, 6), (-104, 5))):
            for i in range(n):
                w = 372 - row * 6; a = -w / 2 + w / n * i; bow = 18 * (1 - ((i + .5) / n * 2 - 1) ** 2)
                c.shape(c.smooth([(a + 2, yy - 2 + bow), (a + 2, yy - 50 + bow), (a + w / n - 3, yy - 50 + bow), (a + w / n - 2, yy - 2 + bow)]), tones(('#b7a58a', '#a8957a', '#c4b294')[(i + row) % 3]), depth=(-8, -7), blur=6, outline=2.8)
        c.shape(c.smooth(circle(0, -152, 194, 40)), tones('#cbb892'), depth=(-6, -6), outline=3)
        c.shape(c.smooth(circle(0, -154, 138, 25)), ('#4a5a5e', '#26343a', '#7d9296') if not c.plain else tones('#cccccc'), depth=(-6, -8), outline=2.6)


@scene('S02', 'J09', 'The Woman at the Well', 'John 4:5-15', 'Jesus, resting by the well, speaks with a woman of Samaria who holds her water pot.',
       'Faces, clothes and the look of the well are imagined.')
def _(c):
    land(c, sky=('#a9cfdb', '#fbf0d2'), hills=('#b9bb8e', '#a9aa72', '#b8ae6a'), ground=('#d9bf84', '#ab8c54'), horizon=400, tufts=9, rocks=1, bushes=3, clouds=2)
    far_town(c, 450, 6, .34, 700, 1240, rise=70); road(c, [(560, 1500, 1060), (900, 1180, 800), (960, 1060, 620), (990, 1030, 480)])
    tree(c, 190, 700, 1.75)
    c.shape(c.smooth([(200, 1000), (196, 860), (220, 800), (330, 782), (450, 792), (490, 850), (496, 1000)]), tones('#b7a58a'), depth=(-20, -14), blur=14, outline=3.2)
    P(c, 'jesus', 370, 1010, 1.06, flip=True, pose='sit', mood='talk', look=(-.4, 0), near=dict(up=14, fore=66), far=dict(up=52, fore=104, hand='open'))
    well(c, 760, 965, 1.08)

    def pot(c):
        jar(c, -142, -500, 1.12, '#c07a4c')
    P(c, 'samaritan', 1200, 1010, 1.06, mood='calm', look=(-.5, .4), tilt=-5, front=pot, near=dict(to=(-94, -520), bend=-1, hand='rest', ha=96), far=dict(to=(-150, -508), bend=-1, hand='rest', ha=96))
    tuft(c, 1430, 990, 1.6); tuft(c, 90, 1000, 1.5)


def wheel(c, x, y, r):
    t = tones('#8a5a34')
    c.shape(c.smooth(circle(x, y, r)), t, depth=(-8, -8), outline=3.4)
    c.shape(c.smooth(circle(x, y, r * .8)), tones('#d9bd8a'), depth=(6, 6), blur=6, outline=2.8)
    for i in range(6):
        a = i * math.pi / 3 + .2
        c.shape(c.ribbon([(x + r * .1 * math.cos(a), y + r * .1 * math.sin(a)), (x + r * .82 * math.cos(a), y + r * .82 * math.sin(a))], [r * .15, r * .11]), t, depth=(-3, -3), blur=3, outline=2.6)
    c.shape(c.smooth(circle(x, y, r * .2)), tones('#b98a3f'), depth=(-4, -4), blur=4, outline=2.8)


ETHIOPIAN = like('m4', beard=None, robe='#efe0bc', mantle='drape', mantlecolor='#3f7f9a', sash='#3f7f9a', gear=None, style='coil', trim_hem='#3f7f9a')


@scene('S03', 'J32', 'Philip Explains the Scripture', 'Acts 8:26-35', 'Philip sits in the chariot with the officer from Ethiopia and tells him about Jesus from the open scroll.',
       'The kind of chariot, the clothes and the faces are imagined.')
def _(c):
    land(c, sky=('#9fc7d6', '#fbedca'), hills=('#cfae80', '#c39c69', '#cba46c'), ground=('#dcb87c', '#b18750'), horizon=440, tufts=8, rocks=3, bushes=5, clouds=2)
    road(c, [(-60, 1600, 1060), (-60, 1600, 880)], '#e6cc98'); palm(c, 1420, 620, 1.0)
    beast(c, 70, 930, 1.42, 'horse')
    c.shape(c.ribbon([(170, 730), (330, 760), (470, 800)], [18, 20, 22]), WOOD, depth=(-4, -4), outline=3)
    c.blob(800, 992, 420, 24, '#4a3018', .35, 10)
    red = tones('#a4483a'); gold = tones('#d2a04a')
    c.shape(c.smooth([(1130, 860, 'c'), (1236, 850, 'c'), (1262, 520), (1200, 470), (1130, 500, 'c')]), red, depth=(-16, -12), outline=3.4)
    c.defs.append('<clipPath id="above"><path d="M0 0H1536V860H0Z"/></clipPath>'); c.add('<g clip-path="url(#above)">')
    P(c, 'philip', 640, 1010, .96, flip=True, pose='sit', seat=90, mood='talk', look=(-.4, .5), near=REST, far=dict(up=44, fore=92, hand='open'), shadow=False)
    P(c, ETHIOPIAN, 1050, 1010, .98, pose='sit', seat=90, mood='smile', look=(-.3, .8), tilt=-6, shadow=False, front=lambda c: scroll(c, -168, -530, 1.02, 0, 158, 110),
      near=dict(to=(-96, -530), bend=-1, hand='grip', ha=96), far=dict(to=(-268, -524), bend=-1, hand='grip', ha=96))
    c.add('</g>')
    d = c.smooth([(456, 880, 'c'), (438, 700), (470, 640), (560, 650), (640, 720), (900, 736), (1130, 730), (1244, 690, 'c'), (1240, 880, 'c')])
    c.shape(d, red, depth=(-20, -14), blur=14, outline=3.6)
    c.shape(c.ribbon([(470, 644), (560, 654), (640, 722), (900, 738), (1130, 732), (1246, 692)], [22] * 6), gold, depth=(-4, -4), blur=4, outline=2.8)
    c.shape(c.ribbon([(456, 868), (850, 876), (1240, 868)], [26, 26, 26]), gold, depth=(-4, -4), blur=4, outline=2.8)
    for x in (560, 1130):
        c.shape(c.smooth(circle(x, 790 if x > 900 else 780, 30)), gold, depth=(-4, -4), blur=4, outline=2.6)
    wheel(c, 846, 842, 158)


@scene('S04', 'F10', 'Baptism', 'Acts 8:36-39; Romans 6:4', 'A pastor lifts a believer up out of the river after baptizing him, while the church watches with joy.',
       'An example from today. It is not a Bible event.')
def _(c):
    land(c, sky=('#a5d2e2', '#fbf4d8'), hills=('#a9c396', '#93b278', '#9fbd68'), ground=('#a5ba63', '#87a04e'), horizon=330, tufts=8, rocks=0, bushes=5, clouds=2)
    tree(c, 1400, 500, 1.2, '#6f9152'); palm(c, 140, 500, .9)
    for n, x, k, more in (('lola', 330, .56, dict(flip=True, mood='smile')), ('nena', 432, .68, dict(flip=True, mood='joy')), ('dad', 1050, .56, dict(mood='smile')), ('mum', 1156, .55, dict(mood='joy')), ('tim', 1246, .7, dict(mood='joy')), ('mara', 236, .54, dict(flip=True, mood='smile'))):
        P(c, n, x, 600, k, **dict(dict(near=REST, far=REST) if n != 'mum' else CHEST, **more))
    blue = tones('#5fa3b4')
    c.shape(c.smooth([(-30, 610, 'c'), (300, 596), (768, 612), (1200, 596), (1570, 612, 'c'), (1570, 1060, 'c'), (-30, 1060, 'c')]), blue, depth=(-6, -20), blur=20, outline=3)
    pastor = dict(pose='stand', mood='smile', look=(-.2, .8), tilt=-9, shadow=False)
    P(c, 'pastor', 960, 1230, 1.14, near=dict(hidden=True), far=dict(hidden=True), **pastor)
    P(c, like('kai', shirt='#f3ead2'), 690, 1262, 1.1, mood='joy', lean=-20, tilt=14, look=(0, -.5), shadow=False, near=dict(to=(10, -560), bend=-1, hand='grip', ha=68, l1=.95, l2=.9), far=dict(to=(-46, -576), bend=1, hand='rest', ha=-40, l1=.88, l2=.8, front=True))
    P(c, 'pastor', 960, 1230, 1.14, only='near', near=dict(to=(-150, -500), bend=-1, hand='rest', ha=104), **pastor)
    front = c.smooth([(-30, 806, 'c'), (200, 816), (460, 802), (700, 818), (960, 804), (1240, 816), (1570, 804, 'c'), (1570, 1060, 'c'), (-30, 1060, 'c')])
    c.shape(front, blue, depth=(-6, -16), blur=18, outline=2.4)
    r = c.rng
    for x, y, w in ((760, 862, 170), (1090, 872, 120), (520, 930, 150), (930, 942, 180), (300, 870, 120), (1380, 900, 120), (170, 975, 130), (1240, 985, 150), (640, 995, 120)):
        c.shape(c.ribbon([(x - w, y), (x - w * .4, y + 16), (x + w * .4, y + 16), (x + w, y)], [2, 11, 11, 2]), ('#e9f6f4', '#a9d3d8', '#ffffff'), depth=(-1, -1), blur=1, outline=1.8)
    for _ in range(16):
        x, y, s = r.choice((r.uniform(470, 580), r.uniform(840, 900))), r.uniform(600, 790), r.uniform(6, 11)
        c.shape(c.smooth([(x, y - s * 1.8, 'c'), (x + s, y), (x, y + s), (x - s, y)]), ('#dff2f4', '#8fc3cf', '#ffffff'), depth=(-1, -1), blur=1, outline=1.8)


@scene('S05', 'F01', 'The Bible Is God’s Word', '2 Timothy 3:15-16', 'A grandmother reads the Bible to two children who listen closely.',
       'An example from today. It is not a Bible event.')
def _(c):
    modern_room(c, '#ead9bc', ('#c79565', '#97683f')); pane(c, 330, 270, 380, 320, bars=1, frame='#a87546')
    # curtains
    for x in (110, 550):
        c.shape(c.smooth([(x - 44, 70, 'c'), (x + 44, 70, 'c'), (x + 38, 300), (x + 50, 510, 'c'), (x, 520), (x - 50, 510, 'c'), (x - 38, 300)]), tones('#d98f5a'), folds=[([(x - 14, 80), (x - 12, 300), (x - 20, 505)], 10), ([(x + 16, 80), (x + 14, 300), (x + 20, 505)], 10)], outline=2.8)
    beam(c, (330, 112), (330, 428), 9, '#a87546'); beam(c, (144, 270), (516, 270), 9, '#a87546'); beam(c, (40, 66), (620, 66), 14); bookshelf(c, 1370, 660, 1.5); plant(c, 1130, 640, 1.1)
    rug(c, 180, 1010, 1180, 170, '#7f9a86')
    chair = tones('#a9673f')
    c.shape(c.smooth([(760, 960, 'c'), (770, 560), (820, 420), (960, 380), (1090, 430), (1130, 580), (1130, 960, 'c')]), chair, depth=(-20, -16), blur=16, outline=3.6)
    P(c, 'lola', 890, 1010, 1.12, pose='sit', mood='smile', look=(-.3, .9), tilt=-9, front=lambda c: bible(c, -168, -520, 1.15), near=dict(to=(-88, -508), bend=-1, hand='grip', ha=96), far=dict(to=(-244, -500), bend=-1, hand='grip', ha=96))
    c.shape(c.smooth([(960, 1000, 'c'), (962, 760), (1010, 716), (1110, 716), (1150, 760), (1150, 1000, 'c')]), chair, depth=(-16, -14), blur=14, outline=3.4)
    P(c, 'nena', 420, 1010, 1.26, flip=True, pose='kneel', mood='joy', look=(-.4, -.1), tilt=4, near=dict(up=-2, fore=40), far=dict(up=30, fore=84, hand='rest'))
    P(c, 'tim', 1226, 1016, 1.24, mood='smile', look=(-.5, .7), tilt=-6, near=REST, far=dict(up=44, fore=88, hand='rest'))


@scene('S06', 'F12', 'Talking to God', 'Matthew 6:9; Philippians 4:6', 'A mother and her daughter pray beside the bed at night.',
       'An example from today. It is not a Bible event.', 'LE BA')
def _(c):
    modern_room(c, '#a9b4c4', ('#a58266', '#745641'))
    pane(c, 330, 270, 340, 330, bars=2, frame='#8a5e38')
    if not c.plain:
        c.fill('M163 108H497V432H163Z', '#1f2c4c', .82)
    for x, y, s in ((220, 160, 13), (420, 210, 11), (280, 330, 9), (450, 370, 12)):
        c.shape(c.smooth([(x + (s if i % 2 == 0 else s * .45) * 1.5 * math.sin(i * math.pi / 5), y - (s if i % 2 == 0 else s * .45) * 1.5 * math.cos(i * math.pi / 5), 'c') for i in range(10)]), ('#fff0b0', '#e6c45a', '#ffffff'), depth=(-1, -1), blur=1, outline=1.6)
    beam(c, (330, 105), (330, 435), 12, '#8a5e38'); beam(c, (163, 270), (497, 270), 12, '#8a5e38')
    glow(c, 1290, 430, 520, '#ffd98a', .75)
    box(c, ((1200, 770), (1400, 770), (1400, 560), (1200, 560)), WOOD, depth=(-12, -10), outline=3); c.line([(1210, 660), (1390, 660)], [2.6, 2.6]); c.blob(1300, 700, 8, 8, '#d9a93f', 1, 0)
    c.shape(c.ribbon([(1300, 560), (1300, 470)], [18, 14]), tones('#5f8f8a'), outline=2.8); c.shape(c.smooth([(1236, 480, 'c'), (1262, 370, 'c'), (1338, 370, 'c'), (1364, 480, 'c')]), ('#ffe6a0', '#e0a94c', '#fffbe0'), outline=3)
    # the bed: headboard, pillow, a patchwork cover to colour in
    box(c, ((700, 640), (1150, 640), (1150, 400), (700, 400)), tones('#8a5e38'), depth=(-14, -12), outline=3.4)
    c.shape(c.smooth([(740, 640), (730, 560), (800, 530), (1050, 530), (1120, 560), (1110, 640)]), tones('#f3ead2'), depth=(-10, -10), blur=10, outline=3)
    colors = ('#d98f7a', '#7f9a86', '#e2c25a', '#8fa9c0')
    rows = [(620, 690, 1160), (720, 650, 1200), (840, 604, 1246)]
    for i in range(2):
        (y0, a0, b0), (y1, a1, b1) = rows[i], rows[i + 1]
        for j in range(6):
            u, v = j / 6, (j + 1) / 6
            box(c, ((a1 + (b1 - a1) * u, y1), (a1 + (b1 - a1) * v, y1), (a0 + (b0 - a0) * v, y0), (a0 + (b0 - a0) * u, y0)), tones(colors[(i * 2 + j) % 4]), depth=(-5, -5), blur=6, outline=2.6)
    c.shape(c.smooth([(604, 838, 'c'), (1246, 838, 'c'), (1244, 985), (1100, 976), (925, 990), (760, 976), (606, 985)]), tones('#c97a6a'), depth=(-12, -12), blur=12, outline=3.2, folds=[([(760, 846), (756, 970)], 14), ([(925, 846), (925, 980)], 14), ([(1090, 846), (1096, 970)], 14)])
    P(c, 'mum', 1090, 1016, 1.12, pose='kneel', **PRAY_HELD)
    P(c, 'nena', 560, 1010, 1.34, flip=True, pose='kneel', **PRAY_HELD)


@scene('S07', 'T05', 'God Keeps Noah Safe', 'Genesis 8:18-20; 9:12-16', 'Noah thanks God beside an altar with his family. The ark rests behind them, and a rainbow is in the cloud.',
       'Faces, clothes and the look of the ark are imagined. The animals shown are examples.')
def _(c):
    land(c, sky=('#8fb4c6', '#f7efd2'), hills=('#a5b592', '#93a878', '#9fb06a'), ground=('#b5b868', '#84914c'), horizon=470, tufts=12, rocks=2, bushes=2, clouds=0)
    for i, col in enumerate(['#d9655a', '#e79a55', '#ecd06d', '#8fb878', '#6fa5b8', '#7f7cab']):
        r0, r1 = 640 - i * 30, 610 - i * 30
        arc = lambda r, a, b: [(800 + r * math.cos(math.radians(a + (b - a) * k / 12)), 610 - r * .82 * math.sin(math.radians(a + (b - a) * k / 12))) for k in range(13)]
        pts = arc(r0, 176, 4) + arc(r1, 4, 176)
        pts = [(*p, 'c') if k in (0, 12, 13, 25) else p for k, p in enumerate(pts)]
        if c.plain:
            c.shape(c.smooth(pts), tones(col), outline=2.4)
        else:
            c.fill(c.smooth(pts), col, .62, 1.5)
    for x, y, k in ((120, 470, 1.9), (1450, 470, 1.8)):
        c.shape(c.smooth(bumpy(circle(x, y, 74 * k, 30 * k), 13, 70, c.rng)), ('#f7f1e2', '#cfd3d0', '#ffffff'), depth=(-10, -14), blur=14, outline=2.2)
    hull, hole = tones('#9a6a40'), ('#4b382b', '#2b1d14', '#6d5440') if not c.plain else tones('#cccccc')
    c.shape(c.smooth([(240, 640, 'c'), (420, 560), (700, 520), (1000, 540), (1240, 640, 'c')]), tones('#97a765'), depth=(-10, -14), blur=16, outline=2.6)
    with c.push(180, 178, .54):
        c.shape(c.smooth([(780, 730, 'c'), (740, 640), (724, 520, 'c'), (1380, 520, 'c'), (1364, 640), (1320, 730, 'c')]), hull, depth=(-20, -16), blur=16, outline=5, folds=[([(735, 578), (1050, 588), (1372, 578)], 6), ([(750, 636), (1050, 648), (1356, 636)], 6), ([(768, 688), (1050, 700), (1334, 688)], 6)])
        box(c, ((830, 520), (1280, 520), (1280, 430), (830, 430)), tones('#b07d4c'), depth=(-12, -10), outline=4.6); c.shape(c.smooth(quad((790, 432), (1320, 432), (1262, 372), (848, 372))), tones('#7a5232'), depth=(-10, -10), outline=4.6); box(c, ((1030, 498), (1080, 498), (1080, 452), (1030, 452)), hole, outline=4)
        box(c, ((900, 722), (1010, 722), (1010, 570), (900, 570)), hole, outline=4.6); c.shape(c.smooth(quad((896, 724), (1014, 724), (980, 850), (840, 850))), tones('#b98a5a'), depth=(-6, -6), outline=4.6)
    beast(c, 560, 690, .34, 'camel'); beast(c, 720, 700, .32, 'donkey', flip=True); sheep(c, 400, 720, .17); sheep(c, 470, 740, .19, True)
    bird(c, 640, 190, .9, '#f5efe2'); bird(c, 1010, 250, .7, '#f5efe2', True)
    up = dict(look=(-.4, -.6), tilt=6)
    for n, x, y, k, more in (('w3', 960, 900, .66, dict(mood='smile', **CHEST)), ('m1', 1090, 900, .7, dict(mood='joy', near=REST, far=dict(up=126, fore=158, hand='open'))), ('w1', 1240, 900, .66, dict(mood='joy', near=REST, far=REST)), ('m3', 1390, 905, .7, dict(mood='smile', **CHEST))):
        P(c, n, x, y, k, **up, **more)
    altar(c, 620, 985, 1.2)
    for x, k, a in ((572, .75, -8), (620, .95, 0), (670, .75, 8)):
        flame(c, x, 812, k, a)
    P(c, 'noah', 270, 1010, 1.02, flip=True, pose='kneel', mood='joy', look=(-.3, -.9), tilt=12, **PRAISE)
    P(c, 'w2', 960, 1012, .86, pose='kneel', mood='smile', near=REST, far=REST, **up); P(c, 'm4', 1180, 1016, .9, pose='kneel', mood='joy', near=REST, far=REST, **up); P(c, 'w4', 1400, 1016, .86, pose='kneel', mood='smile', **CHEST, **up)


def pig(c, x, y, k=1.0, flip=False, down=True, color='#d9a08c'):
    t = tones(color); far = (mix(t[0], t[1], .45), t[1], t[0])
    with c.push(x, y, k, flip=flip):
        c.blob(0, 2, 170, 14, '#4a3018', .3, 7)
        for px, tone, yy in ((-64, far, -10), (92, far, -10), (-96, t, 0), (66, t, 0)):
            c.shape(c.ribbon([(px, -80), (px + 3, -40), (px, yy - 4)], [44, 34, 26]), tone, depth=(-4, -3), blur=4, outline=2.8)
            c.shape(c.smooth(quad((px - 15, yy + 3), (px + 13, yy + 3), (px + 11, yy - 11), (px - 13, yy - 11))), tones('#6d4a3a'), depth=(-2, -2), blur=2, outline=2.2)
        c.shape(c.ribbon([(132, -128), (160, -150), (172, -126), (152, -116), (160, -142)], [9, 8, 7, 6, 4]), t, depth=(-1, -1), blur=1, outline=2.2)
        c.shape(c.smooth([(-120, -120), (-90, -170), (0, -186), (96, -174), (140, -130), (132, -78), (80, -52), (-20, -44), (-100, -62)]), t, depth=(-14, -16), blur=12, outline=3.2)
        with c.push(-112, -108, 1, -22 if down else 6):
            c.shape(c.smooth([(44, -46), (0, -58), (-42, -36), (-66, -10), (-70, 22), (-38, 34), (8, 44), (46, 30)]), t, depth=(-9, -8), blur=8, outline=3)
            c.shape(c.smooth(circle(-68, 6, 13, 21, 10)), tones(mix(color, '#c46a5a', .35)), depth=(-2, -3), blur=3, outline=2.6)
            c.blob(-71, 0, 2.6, 4, '#4a2717', 1, 0); c.blob(-70, 13, 2.6, 4, '#4a2717', 1, 0); c.blob(-26, -16, 5, 5.4, '#1c0e07', 1, 0); c.line([(-52, 26), (-36, 26), (-22, 20)], [.8, 2.6, .8])
            c.shape(c.smooth([(-6, -46, 'c'), (-16, -86, 'c'), (26, -70), (30, -42)]), t, depth=(-4, -4), blur=4, outline=2.8)


@scene('S08', 'J16', 'The Son Who Came Home', 'Luke 15:14-19', 'The hungry son sits among the pigs and remembers his father’s house.',
       'A story Jesus told. Faces, clothes and place are imagined.')
def _(c):
    land(c, sky=('#b9b7a8', '#f3dcae'), hills=('#b9a47c', '#a8906a', '#b2966a'), ground=('#bf9a66', '#86643c'), horizon=400, tufts=6, rocks=2, bushes=1, clouds=2)
    dry = tones('#7a5a40')
    c.shape(c.ribbon([(1334, 716), (1328, 650), (1316, 520), (1350, 380), (1330, 240)], [92, 58, 42, 28, 10]), dry, depth=(-8, -6), outline=3.2)
    for q, w in (([(1322, 540), (1230, 440), (1150, 410)], [22, 14, 4]), ([(1346, 420), (1420, 330), (1500, 310)], [20, 12, 4]), ([(1228, 440), (1200, 360)], [10, 3]), ([(1420, 332), (1430, 250)], [10, 3])):
        c.shape(c.ribbon(q, w), dry, depth=(-3, -3), blur=3, outline=2.6)
    rail = '#8a6a48'
    for x in (30, 250, 470, 690, 910, 1130):
        beam(c, (x, 690), (x + 4, 530), 24, rail)
    for y in (570, 634):
        beam(c, (-20, y), (1180, y + 6), 17, rail)
    pig(c, 1120, 760, .82, True, False)
    c.shape(c.smooth([(436, 1000), (420, 880), (470, 806), (590, 786), (720, 800), (770, 870), (776, 1000)]), tones('#a8957a'), depth=(-20, -14), blur=14, outline=3.4)
    ragged = like('m5', robe='#a08562', sash='#5a4433', hem='calf')
    barefoot(c, ragged, 590, 1010, 1.2, pose='sit', mood='sad', look=(-.3, .3), tilt=-12, near=dict(up=-4, fore=72), far=dict(up=26, fore=58, hand='rest'))
    w = tones('#8a5e38')
    pig(c, 1010, 996, 1.18)
    pig(c, 160, 900, .95, True)
    c.shape(c.smooth(quad((560, 1034), (900, 1034), (930, 948), (530, 948))), w, depth=(-10, -8), outline=3.4); c.shape(c.smooth(circle(730, 948, 198, 22)), tones('#c9a35c'), depth=(-4, -5), blur=5, outline=2.8)
    for i, (x, a) in enumerate(((610, 14), (672, -18), (730, 8), (790, -12), (850, 20))):
        with c.push(x, 940, 1, a):
            c.shape(c.smooth([(-40, 0), (-20, -12), (18, -12), (42, -4), (18, 6), (-20, 7)]), tones(('#7a5232', '#94683a')[i % 2]), depth=(-2, -2), blur=2, outline=2.2)
    pig(c, 1400, 1010, .92, False)


@scene('S09', 'R15', 'Rightly Dividing the Word of Truth', '2 Timothy 2:15; Acts 17:11', 'Young people and a teacher compare Bible passages together around a table.',
       'An example from today. It is not a Bible event.', 'RT')
def _(c):
    modern_room(c, '#dfe0cf', ('#b98d62', '#8c6440')); pane(c, 768, 220, 420, 290, bars=1)
    for x in (698, 838):
        beam(c, (x, 78), (x, 362), 9, '#8a5e38')
    beam(c, (560, 220), (976, 220), 9, '#8a5e38'); bookshelf(c, 240, 640, 1.6); bookshelf(c, 1330, 640, 1.5)
    P(c, 'pastor', 770, 1150, 1.0, flip=False, mood='talk', look=(-.4, .5), near=dict(up=-4, fore=30), far=dict(up=36, fore=112, hand='open'), shadow=False)
    P(c, 'lia', 480, 1190, 1.0, flip=True, mood='smile', look=(-.2, .9), tilt=-10, near=REST, far=dict(up=4, fore=34), shadow=False)
    P(c, 'ben', 1050, 1190, 1.02, mood='calm', look=(-.2, .9), tilt=-12, **CHEST, shadow=False)
    slab_table(c, 60, 1480, 960, 770)
    bible(c, 500, 850, 1.7, -3, color='#3f5668'); bible(c, 830, 830, 1.5, 3); bible(c, 1090, 880, 1.7, 5, color='#7f3f3a')
    c.shape(c.smooth(quad((660, 944), (800, 944), (806, 880), (676, 880))), ('#fbf7ea', '#cdbf9f', '#ffffff'), blur=2, outline=2.8)
    for y in (894, 910, 926):
        c.line([(690, y), (786, y)], [2, 2], '#5a4a3a')
    c.shape(c.ribbon([(770, 930), (880, 916)], [10, 10]), tones('#d9a93f'), depth=(-2, -2), blur=2, outline=2.2)
    cup(c, 330, 866, 1.1, '#a5cfd2')
    P(c, 'mara', 1330, 1330, 1.36, mood='smile', look=(-.5, .6), tilt=-4, near=REST, far=dict(up=18, fore=52, hand='point'), shadow=False)
    P(c, 'kai', 170, 1340, 1.36, flip=True, mood='talk', look=(-.5, .2), tilt=-2, near=REST, far=dict(up=16, fore=50, hand='rest'), shadow=False)


@scene('S10', 'J01', 'The Saviour Is Born', 'Luke 2:8-14', 'At night the angel of the Lord tells the frightened shepherds the good news, and bright light shines round about them.',
       'Faces, clothes and place are imagined. The passage does not describe the angel’s look.')
def _(c):
    land(c, night=True, horizon=430, tufts=10, rocks=2, bushes=4)
    far_town(c, 470, 7, .3, 120, 560, color='#8f8a86', haze='#5d6884', rise=70)
    for q, col, a in ((820, '#ffcf70', .8), (640, '#ffdc8a', .95), (430, '#fff0b8', 1), (260, '#fffdf0', 1)):
        glow(c, 1080, 440, q, col, a)
    if c.plain:
        for i in range(14):
            a = math.radians(-172 + i * 12.5); c.line([(1080 + 330 * math.cos(a), 420 + 330 * math.sin(a)), (1080 + 520 * math.cos(a), 420 + 520 * math.sin(a))], [3, 3])
    P(c, 'angel', 1150, 800, .84, mood='smile', look=(-.4, .7), shadow=False, near=dict(up=20, fore=50, hand='open'), far=dict(up=62, fore=104, hand='open'))
    for x, y, k, f in ((960, 850, .3, False), (1330, 850, .34, True), (1420, 800, .28, False)):
        sheep(c, x, y, k, f)
    P(c, 'm1', 150, 950, .96, flip=True, mood='fear', look=(-.5, -.4), **CHEST)
    P(c, 'm3', 560, 910, .86, flip=True, mood='fear', look=(-.5, -.5), tilt=6, near=REST, far=dict(up=20, fore=84, hand='grip', under=staff()))
    P(c, 'b1', 350, 1000, 1.12, flip=True, mood='joy', look=(-.5, -.6), tilt=8, near=REST, far=REST)
    P(c, 'm2', 740, 1020, 1.02, flip=True, pose='kneel', mood='fear', look=(-.5, -.6), tilt=8, near=dict(up=0, fore=40), far=dict(up=40, fore=120, hand='open'))
    sheep(c, 1080, 1004, .38, True); sheep(c, 1330, 1010, .44, True); sheep(c, 500, 1016, .3, True)
