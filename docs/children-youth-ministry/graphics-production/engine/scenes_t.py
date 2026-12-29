"""Old Testament scenes. One picture for a subject; all ages and languages share it."""
import math

from cast import CAST
from paint import INK, Canvas, bumpy, mix, tones
from people import CARRY, CHEST, GIVE, HOLD, HOLD_BABY, POINT, PRAISE, PRAY, PRAY_HELD, REST, TALK, TEACH, WELCOME, WOOD, held, person, spear, staff, toward
from places import den, flowers
from scenery import *  # noqa: F401,F403

SCENES = {}


def scene(ident, ref, en, tl, ceb):
    def add(f):
        SCENES[ident] = dict(draw=f, ref=ref, alt=dict(en=en, tl=tl, ceb=ceb))
        return f
    return add


def P(c, name, x, y, k=.6, **pose):
    p = CAST[name] if isinstance(name, str) else name
    person(c, p, x, y, k, **pose)


STAFF = dict(near=REST, far=dict(up=30, fore=88, hand='grip', under=staff()))


@scene('T01', 'Genesis 1', 'Land, sea, plants, birds, fish and animals that God made, under the sun.', 'Lupa, dagat, halaman, ibon, isda at mga hayop na ginawa ng Dios, sa ilalim ng araw.', 'Yuta, dagat, mga tanom, langgam, isda ug mananap nga gibuhat sa Dios, ubos sa adlaw.')
def _(c):
    land(c, sky=('#bcdde4', '#fbf0d2'), hills=('#a9bf8f', '#93ad73', '#a3b36c'), ground=('#a7b566', '#7f9350'), tufts=26, rocks=2, clouds=3, bushes=8)
    glow(c, 250, 170, 230, '#ffe9a0', .8); c.blob(250, 170, 58, 58, '#fff3bf', 1, 3)
    d = c.smooth([(-40, 1050, 'c'), (-40, 640, 'c'), (180, 660), (420, 720), (560, 820), (520, 920), (640, 1050, 'c')])
    c.shape(d, ('#6fa9b4', '#3f7480', '#b5dadb'), outline=2.4)
    with c.clip(d):
        for i in range(46):
            x, y = c.rng.uniform(-20, 600), c.rng.uniform(660, 1020); c.line([(x, y), (x + 30, y - 5), (x + 60, y)], [.5, 4, .5], '#e6f3f0', .6)
        fishy(c, 160, 800, .9); fishy(c, 330, 890, .8, '#d99a5a', True); fishy(c, 120, 950, .7, '#7fa38c')
    tree(c, 1360, 660, 1.15, '#6f9152'); palm(c, 1040, 600, .7); tree(c, 700, 560, .42, '#86a05c')
    flowers(c, 660, 1500, 860, 1010, 26); beast(c, 1180, 900, .95, 'lion'); beast(c, 860, 740, .55, 'ox'); beast(c, 1300, 690, .5, 'camel', True); sheep(c, 720, 930, .3); sheep(c, 860, 960, .24, True)
    bird(c, 560, 220, 1, '#d98f5a'); bird(c, 760, 300, .7, '#8fb0c0', True); bird(c, 960, 190, .8, '#f2ece0')


@scene('T02', 'Genesis 2:19-20', 'Adam behind green bushes in the garden of Eden, with animals he named.', 'Si Adan sa likod ng luntiang mga halaman sa halamanan ng Eden, kasama ang mga hayop na pinangalanan niya.', 'Si Adan luyo sa lunhaw nga mga tanom sa tanaman sa Eden, uban sa mga mananap nga iyang ginganlan.')
def _(c):
    land(c, sky=('#c6e0dc', '#f7efd0'), hills=('#a3bb8a', '#8fa96e', '#8da35c'), ground=('#a3b163', '#768a4a'), tufts=34, rocks=2, bushes=14)
    tree(c, 170, 640, 1.2, '#6f8f4e'); tree(c, 1390, 620, 1.05, '#7d9a55'); palm(c, 1090, 600, .75)
    beast(c, 1180, 800, .7, 'donkey')
    P(c, dict(CAST['adam'], bare=True, sash=None), 800, 1180, .74, mood='smile', shadow=False, **POINT)  # Genesis 2:25: before any clothes, so bushes stand high in front of him
    for x, y, k, col in ((690, 985, 2.4, '#6f8a48'), (920, 985, 2.4, '#77924e'), (805, 1030, 3.2, '#6b8644')):
        bush(c, x, y, k, col)
    beast(c, 330, 930, .95, 'lion', True); sheep(c, 470, 1000, .3, True); beast(c, 1330, 960, .8, 'ox')
    bird(c, 610, 330, .9, '#d98f5a', True); bird(c, 960, 260, .7, '#8fb0c0')


@scene('T03', 'Genesis 3:7-10', 'Adam and Eve, clothed in fig leaves, hide among the trees of the garden.', 'Nagtatago sina Adan at Eva, na may damit na dahon ng igos, sa mga punong kahoy ng halamanan.', 'Si Adan ug Eva, nga nagsul-ob og mga dahon sa igos, nanago taliwala sa mga kahoy sa tanaman.')
def _(c):
    land(c, sky=('#b9c9c4', '#f0dfb8'), hills=('#93a57d', '#7f9565', '#7d9055'), ground=('#93a058', '#667a42'), tufts=30, rocks=2, bushes=10)
    tree(c, 300, 720, 1.5, '#5f7f45'); tree(c, 1330, 700, 1.35, '#66854a'); palm(c, 1080, 600, .7)
    leafy = lambda n, col: dict(CAST[n], robe=col, sash='#5f7038', collar=col)  # Genesis 3:7: fig leaves sewed together
    P(c, leafy('adam', '#7f9150'), 700, 980, .74, mood='sad', tilt=-8, look=(0, 1), **CHEST); P(c, leafy('eve', '#8b9c5a'), 900, 990, .72, mood='sad', tilt=-10, look=(0, 1), near=dict(to=(-40, -600), bend=-1, hand='rest', ha=110), far=REST)
    for x, k in ((560, 2.3), (740, 2.0), (930, 2.3), (1090, 1.9)):
        bush(c, x, 1010, k, '#6f8a48')
    tint(c, '#e3d3b4', .5)


@scene('T04', 'Genesis 4:2-5', 'Abel kneels by his offering from the flock while Cain turns away beside his offering from the ground.', 'Nakaluhod si Abel sa tabi ng kanyang handog mula sa kawan, at nakatalikod si Cain sa tabi ng kanyang handog mula sa lupa.', 'Nagluhod si Abel tupad sa iyang halad gikan sa panon, ug mitalikod si Cain tupad sa iyang halad gikan sa yuta.')
def _(c):
    land(c, path=False); tree(c, 1400, 600, .9)
    altar(c, 400, 800, .75, True); altar(c, 1050, 800, .75)
    basket(c, 1050, 700, .62, fruits(*HARVEST))
    P(c, CAST['m5'], 660, 940, .62, pose='kneel', **PRAY); sheep(c, 215, 930, .3, True); sheep(c, 120, 850, .22)
    P(c, 'esau', 1270, 940, .64, flip=True, mood='stern', near=dict(up=-8, fore=40, hand='fist'), far=REST); wheat(c, 1330, 1530, 980, .9, 30)


@scene('T05', 'Genesis 7:7-9', 'Noah watches pairs of animals walk to the great ark.', 'Pinagmamasdan ni Noe ang pares-pares na hayop na papunta sa malaking daong.', 'Nagtan-aw si Noe sa tinagurha nga mga mananap nga paingon sa dakong arka.')
def _(c):
    land(c, sky=('#9fb2ba', '#e9dcc0'), clouds=5, rocks=3)
    hull = c.smooth([(620, 380, 'c'), (1500, 380, 'c'), (1520, 560), (1440, 700, 'c'), (700, 700, 'c'), (610, 560)])
    c.shape(hull, tones('#94653c'), depth=(-30, -30), blur=24, outline=4)
    with c.clip(hull):
        for y in range(410, 700, 34):
            c.line([(600, y), (1060, y + 8), (1520, y)], [2, 2.6, 2], INK, .55)
        for x in range(640, 1520, 90):
            c.line([(x, 380), (x, 700)], [2, 2], INK, .25)
    box(c, ((760, 380), (1360, 380), (1360, 270), (760, 270)), tones('#a87546'), depth=(-14, -12), outline=3.4)
    box(c, ((730, 276), (1390, 276), (1330, 216), (790, 216)), tones('#7a4f2e'), depth=(-10, -12), outline=3.4)
    box(c, ((1030, 344), (1090, 344), (1090, 300), (1030, 300)), ('#3f2a1c', '#20130b', '#5f4530'), outline=2.8)  # "a window" (Genesis 6:16)
    box(c, ((860, 700), (1010, 700), (1010, 490), (860, 490)), ('#3f2a1c', '#20130b', '#5f4530'), depth=(-14, -10), outline=3.4)
    box(c, ((850, 700), (1020, 700), (900, 880), (640, 880)), tones('#a87546'), depth=(-10, -10), outline=3.2)
    for i in range(1, 6):
        c.line([(850 - i * 35, 700 + i * 30), (1020 - i * 20, 700 + i * 30)], [3, 3], INK, .5)
    beast(c, 1150, 860, .6, 'camel'); beast(c, 1380, 880, .6, 'camel'); beast(c, 830, 838, .4, 'ram', True); beast(c, 700, 872, .4, 'ram', True, 'female')
    beast(c, 520, 950, .58, 'lion', True); beast(c, 312, 962, .55, 'lion', True, 'female'); beast(c, 1090, 1000, .5, 'donkey'); beast(c, 1310, 1005, .5, 'donkey')
    P(c, 'noah', 120, 985, .64, flip=True, mood='smile', **TALK); bird(c, 300, 250, .8); bird(c, 440, 200, .8)


@scene('T06', 'Genesis 11:3-9', 'Builders stand confused beside the unfinished tower of Babel.', 'Litong nakatayo ang mga manggagawa sa tabi ng hindi natapos na tore ng Babel.', 'Naglibog ang mga magtutukod tupad sa wala mahuman nga torre sa Babel.')
def _(c):
    land(c, hills=('#c9b78f', '#c2a977', '#cdb07a'), rocks=3, tufts=8)
    for i, (w, h) in enumerate(((620, 120), (500, 115), (390, 110), (280, 100))):
        y = 720 - i * 112
        wall(c, 930 - w / 2, 930 + w / 2, y, h, mix('#c79a68', '#e2c08c', i / 4), 24, False, (930, 32, 72) if i % 2 == 0 else None)
    for x in (800, 860):
        c.line([(x, 390), (x, 270)], [9, 9], WOOD[0])
    c.line([(790, 300), (960, 296)], [8, 8], WOOD[0]); c.line([(690, 720), (770, 500)], [6, 6], WOOD[1]); c.line([(724, 726), (800, 506)], [6, 6], WOOD[1])
    for i in range(8):
        c.line([(695 + i * 9, 700 - i * 25), (730 + i * 9, 704 - i * 25)], [5, 5], WOOD[1])
    P(c, 'm3', 190, 950, .62, flip=True, mood='talk', **TEACH); P(c, 'm4', 590, 960, .62, mood='worry', near=dict(up=-4, fore=120, hand='open', side='back'), far=dict(up=40, fore=110, hand='open', side='palm'))
    P(c, 'm5', 1120, 960, .62, flip=True, mood='worry', near=REST, far=dict(up=20, fore=60, hand='open')); P(c, 'm2', 1440, 960, .62, mood='talk', near=REST, far=dict(up=44, fore=112, hand='open'))
    for i in range(7):
        box(c, ((770 + i % 4 * 62, 960 - i // 4 * 34), (828 + i % 4 * 62, 960 - i // 4 * 34), (828 + i % 4 * 62, 928 - i // 4 * 34), (770 + i % 4 * 62, 928 - i // 4 * 34)), tones('#b9704a'), depth=(-6, -5), blur=5, outline=2.6)


@scene('T07', 'Genesis 12:1-5', 'Abram and Sarai travel with their animals to the land God would show.', 'Naglalakbay sina Abram at Sarai kasama ang mga hayop patungo sa lupaing ituturo ng Dios.', 'Nagpanaw si Abram ug Sarai uban sa mga mananap ngadto sa yuta nga ipakita sa Dios.')
def _(c):
    painted(c, 'horeb')
    P(c, 'abraham', 520, 930, .66, pose='walk', mood='calm', look=(-.6, -.4), **STAFF); beast(c, 860, 900, .86, 'donkey')
    box(c, ((800, 750), (930, 750), (940, 690), (790, 690)), tones('#a9573a'), depth=(-8, -6), outline=2.8); c.line([(800, 720), (930, 720)], [6, 6], '#e2c27a')
    P(c, 'sarah', 1080, 940, .62, pose='walk', near=REST, far=dict(up=20, fore=60)); beast(c, 1330, 900, .7, 'camel'); sheep(c, 215, 970, .3); sheep(c, 110, 900, .24)


@scene('T08', 'Genesis 22:12-13', 'Abraham holds Isaac safely and points to the ram that God provided.', 'Yakap ni Abraham si Isaac na ligtas at itinuturo ang tupang inihanda ng Dios.', 'Gigakos ni Abraham si Isaac nga luwas ug gitudlo ang laking karnero nga giandam sa Dios.')
def _(c):
    painted(c, 'horeb', True); altar(c, 1230, 830, .8)
    bush(c, 330, 850, 2.1, '#6f7a45'); beast(c, 420, 880, .95, 'ram', True); bush(c, 270, 900, 1.6, '#77834b')
    P(c, 'isaac', 930, 935, .74, mood='smile', near=REST, far=REST); P(c, 'abraham', 760, 930, .7, mood='joy', far=dict(up=72, fore=92, hand='point'), near=dict(to=toward('abraham', 760, 930, .7, 868, 470), bend=1, hand='rest', ha=-88))


@scene('T09', 'Genesis 25:29-34', 'Hungry Esau reaches for the bowl of stew that Jacob holds.', 'Inaabot ng gutom na si Esau ang mangkok ng nilagang hawak ni Jacob.', 'Gikab-ot sa gigutom nga si Esau ang yahong sa linat-an nga gikuptan ni Jacob.')
def _(c):
    land(c); tent(c, 1080, 790, 1.25, '#7d6149'); fire(c, 760, 955, .5); c.shape(c.smooth([(706, 850, 'c'), (712, 890), (740, 906), (782, 906), (808, 890), (816, 850, 'c')]), ('#4a4038', '#241c17', '#7a6c5e'), outline=3); c.line([(706, 850), (760, 858), (816, 850)], [6, 8, 6], '#9c4a2a')
    P(c, 'jacob', 1000, 950, .66, mood='calm', front=lambda c: bowl(c, -160, -546, 1.0, filled='#9c4a2a'), **CARRY); P(c, 'esau', 520, 950, .68, flip=True, mood='talk', near=dict(up=20, fore=56), far=dict(up=64, fore=84, hand='open', side='palm'), lean=8)
    c.line([(330, 960), (430, 700)], [8, 6], WOOD[0])


@scene('T09B', 'Genesis 28:11-15', 'Jacob sleeps with his head on a stone at Bethel and dreams of a ladder with angels going up and down.', 'Natutulog si Jacob na nakahilig sa bato sa Bethel at nananaginip ng hagdang may mga anghel na umaakyat at bumababa.', 'Natulog si Jacob nga nag-unlan og bato sa Betel ug nagdamgo og hagdan nga may mga anghel nga nagsaka ug nanaog.')
def _(c):
    land(c, night=True, rocks=6); glow(c, 1080, 40, 420, '#fff0c0', .85); wood = ('#e9dcb8', '#a99a78', '#fffbe9')
    foot, top = ((700, 820), (900, 820)), ((1030, -30), (1110, -30))
    side = lambda s, q: (foot[s][0] + (top[s][0] - foot[s][0]) * q, foot[s][1] + (top[s][1] - foot[s][1]) * q)
    for i in range(1, 17):
        q = 1 - (1 - i / 17.5) ** 1.35; a, b = side(0, q), side(1, q); w = 17 - 9 * q
        c.shape(c.ribbon([a, b], [w, w]), wood, depth=(-2, -3), blur=3, outline=1.8)
    for s in (0, 1):
        c.shape(c.ribbon([side(s, 0), side(s, .5), side(s, 1)], [24, 17, 10]), wood, depth=(-4, -3), blur=4, outline=2.4)
    P(c, 'angel', *(lambda a, b: ((a[0] + b[0]) / 2 + 6, a[1]))(side(0, .4), side(1, .4)), .25, mood='calm', shadow=False, near=REST, far=REST); P(c, dict(CAST['angel'], hair='black'), *(lambda a, b: ((a[0] + b[0]) / 2 + 10, a[1]))(side(0, .72), side(1, .72)), .18, back=True, shadow=False, near=REST, far=REST)
    rock(c, 1130, 925, 1.0)
    with c.push(600, 866, 1, 90):
        P(c, 'jacob', 0, 0, .62, mood='sleep', shadow=False, near=REST, far=REST, flip=True)
    c.shape(c.smooth([(556, 950), (570, 836), (680, 800), (800, 806), (880, 806), (904, 950), (740, 972)]), tones('#7a4a3a'), folds=[([(630, 824), (650, 880), (640, 940)], 13), ([(740, 808), (760, 880), (750, 944)], 13), ([(840, 810), (850, 880), (840, 940)], 11)], outline=3)


@scene('T10', 'Genesis 45:4-15', 'Joseph forgives his brothers and holds out his arms to them.', 'Pinatawad ni Jose ang kanyang mga kapatid at iniunat ang mga bisig sa kanila.', 'Gipasaylo ni Jose ang iyang mga igsoon ug gibuklad ang mga bukton ngadto kanila.')
def _(c):
    hall(c, '#dcc08c', drape='#3f7f8a')
    P(c, 'joseph', 1130, 920, .7, mood='smile', **WELCOME)
    P(c, 'm1', 590, 940, .62, flip=True, pose='kneel', mood='worry', look=(0, -1), near=REST, far=REST); P(c, 'm3', 400, 900, .62, flip=True, mood='sad', tilt=-6, **CHEST); P(c, 'm5', 210, 930, .62, flip=True, mood='worry', near=REST, far=REST); P(c, 'isaac', 790, 905, .7, flip=True, mood='joy', **CHEST)
    jar(c, 1400, 900, .8)


@scene('T11', 'Exodus 2:3-6', 'The sister of baby Moses watches his basket among the reeds.', 'Binabantayan ng kapatid na babae ng sanggol na si Moises ang kanyang basket sa mga tambo.', 'Gibantayan sa igsoong babaye sa masuso nga si Moises ang iyang bukag taliwala sa mga bugang.')
def _(c):
    painted(c, 'nile')
    picture(c, 'foregrounds/FG-NILE-BASKET-WATERLINE.projection.webp', 560, 740, 340 * 1.2, 80 * 1.2); picture(c, 'objects/OBJ-NILE-BASKET-INFANT.projection.webp', 540, 588, 440, 279)
    if c.plain:
        from cards import CARDS
        with c.push(480, 480, .78):
            CARDS['BASKET-BABY']['draw'](c)
    P(c, 'miriam', 250, 990, .92, flip=True, mood='worry', look=(-.4, .4), near=dict(up=2, fore=30), far=dict(up=36, fore=128, hand='rest', side='palm'))
    for x, y, k in ((330, 560, 1), (30, 640, .8), (980, 590, .9)):
        picture(c, 'foregrounds/FG-NILE-REEDS.projection.webp', x, y, 400 * k, 460 * k)


@scene('T13', 'Exodus 12:7-11', 'An Israelite father marks the doorposts of his house while his family is ready inside.', 'Nilalagyan ng amang Israelita ng tanda ang haligi ng pinto habang handa ang pamilya sa loob.', 'Gibutangan sa amahang Israelita og timaan ang haligi sa pultahan samtang andam ang pamilya sa sulod.')
def _(c):
    land(c, night=True, tufts=4, rocks=1, bushes=2)
    house(c, 420, 880, 760, 600, '#dcc49c', door=False)
    d = c.smooth([(*q, 'c') for q in ((650, 880), (960, 880), (960, 480), (650, 480))])
    c.shape(d, ('#e8b860', '#a86a2c', '#ffe6a4'), depth=(-20, -14), blur=20, outline=4)
    with c.clip(d):
        P(c, 'w1', 880, 868, .4, mood='calm', near=REST, far=REST, shadow=False); P(c, 'b1', 760, 868, .46, flip=True, mood='calm', near=REST, far=REST, shadow=False)
    for q in (((626, 880), (656, 880), (656, 470), (626, 470)), ((954, 880), (984, 880), (984, 470), (954, 470)), ((616, 486), (994, 486), (994, 452), (616, 452))):
        box(c, q, WOOD, depth=(-6, -5), blur=5, outline=3)
    for q in ([(640, 520), (642, 600), (640, 690)], [(969, 510), (970, 580), (968, 650)], [(700, 469), (800, 471), (900, 468)]):
        c.line(q, [6, 16, 5], '#8c2f26', .9)
    P(c, 'm1', 500, 950, .66, flip=True, mood='calm', near=dict(up=4, fore=40, hand='grip'), far=dict(up=112, fore=122, hand='grip', under=held(lambda c: tuft(c, 0, -30, 1.0))), look=(0, -.6)); bowl(c, 640, 960, .7, filled='#8c2f26')
    glow(c, 800, 700, 380, '#ffd98a', .7)


@scene('T14', 'Exodus 14:21-22', 'Moses holds out his staff as Israel walks through the sea on dry ground.', 'Iniuunat ni Moises ang tungkod habang tumatawid ang Israel sa dagat sa tuyong lupa.', 'Gituyhad ni Moises ang sungkod samtang mitabok ang Israel sa dagat sa mala nga yuta.')
def _(c):
    wash(c, '#7f97a6', '#ecdcb8', 0, 420); wash(c, '#d8bd88', '#b38d5a', 400, 1024)
    c.fill(c.smooth([(620, 400, 'c'), (920, 400, 'c'), (1200, 1030, 'c'), (330, 1030, 'c')]), '#e0c793', .9, 6); specks(c, 400, 430, 1150, 1020, 120, ['#a5804e', '#f0dcae'])
    for s in (-1, 1):
        x = lambda v: 768 + s * v
        d = c.smooth([(x(110), 420), (x(150), 250), (x(260), 150), (x(480), 90), (x(820), 60, 'c'), (x(820), 1060, 'c'), (x(420), 1040, 'c'), (x(260), 760), (x(160), 540)])
        c.shape(d, ('#4f8f9a', '#2b5a68', '#a5d3d3'), depth=(-24, -20), blur=26, outline=3)
        with c.clip(d):
            for i in range(26):
                v = c.rng.uniform(140, 780); y = c.rng.uniform(140, 1000)
                c.line([(x(v), y), (x(v + 40), y - 26), (x(v + 90), y - 10)], [.6, 8, .6], c.rng.choice(['#d9eeec', '#2f6472', '#86bcc0']), .55)
        c.line([(x(112), 420), (x(150), 252), (x(260), 150), (x(480), 88), (x(820), 58)], [6, 22, 26, 26, 22], '#eef7f3', .9)
    for n, a, y, k in (('m2', 700, 520, .2), ('w1', 760, 530, .2), ('m3', 820, 540, .21), ('w3', 720, 610, .28), ('m4', 810, 620, .29), ('b1', 760, 640, .34), ('w2', 860, 720, .38), ('m1', 690, 730, .39), ('g1', 780, 745, .45)):
        P(c, n, a, y, k, back=True, pose='walk', near=REST, far=REST)
    c.shape(c.smooth([(-20, 1050, 'c'), (-20, 905, 'c'), (120, 880), (300, 892), (440, 930), (520, 990), (560, 1050, 'c')]), tones('#cfae78'), depth=(-10, -14), outline=3); specks(c, 0, 920, 500, 1015, 26, ['#a5804e', '#f0dcae'])  # Moses stands on the shore
    P(c, 'moses', 250, 985, .72, flip=True, mood='calm', near=REST, far=dict(up=88, fore=108, hand='grip', under=staff(220, 420)), look=(0, -.4)); sheep(c, 920, 830, .2, True)


@scene('T15', 'Exodus 16:14-18', 'Families gather manna from the ground in the morning.', 'Nagtitipon ng mana ang mga pamilya mula sa lupa sa umaga.', 'Namunit ang mga pamilya og mana gikan sa yuta sa buntag.')
def _(c):
    land(c, sky=('#e7c9a4', '#fbeecb'), hills=('#c6ab84', '#bb9a6c', '#cbab74'), tufts=6)
    for x, y, k in ((260, 640, .6), (560, 610, .45), (1280, 640, .65), (1000, 600, .4)):
        tent(c, x, y, k, c.rng.choice(['#7d6149', '#8f6f4e', '#6d5a4c']))
    for _ in range(420):
        x, y = c.rng.uniform(0, 1536), c.rng.uniform(690, 1020); r = 2 + (y - 690) / 90
        c.blob(x, y, r, r * .7, '#fffdf2', .95, 0)
    P(c, 'w1', 520, 930, .62, pose='kneel', mood='smile', lean=16, near=dict(up=36, fore=30, hand='rest'), far=dict(up=50, fore=36, hand='open', side='palm')); basket(c, 330, 960, .8, lambda c: [c.blob(q, -60, 16, 9, '#fffdf2', 1, 1) for q in (-46, -18, 12, 42)])
    P(c, 'm3', 880, 940, .64, flip=True, mood='joy', front=lambda c: bowl(c, -160, -546, 1.0, filled='#fffdf2'), **CARRY); P(c, 'g1', 1130, 950, .72, mood='smile', front=lambda c: bowl(c, -160, -546, .95, '#8a6a4a', '#fffdf2'), **CARRY); P(c, 'b1', 1380, 960, .72, pose='kneel', mood='joy', lean=16, near=dict(up=40, fore=30), far=dict(up=50, fore=40))


def tablets(c, x=0, y=0, k=1.0):
    with c.push(x, y, k):
        for q in (-62, 6):
            c.shape(c.smooth([(q, 0, 'c'), (q, -96), (q + 28, -128), (q + 56, -96), (q + 56, 0, 'c')]), tones('#b9b0a0'), depth=(-8, -6), blur=6, outline=2.8)
            for i in range(5):
                c.line([(q + 12, -88 + i * 17), (q + 44, -88 + i * 17)], [2, 2], '#5f574c', .7)


@scene('T16', 'Exodus 32:15; Exodus 20', 'Moses comes down from mount Sinai with two tables of stone.', 'Bumababa si Moises mula sa bundok ng Sinai dala ang dalawang tapyas na bato.', 'Milugsong si Moises gikan sa bukid sa Sinai dala ang duha ka papan nga bato.')
def _(c):
    painted(c, 'horeb')
    P(c, 'moses', 820, 950, .84, pose='walk', mood='calm', front=lambda c: tablets(c, -140, -524, 1.2), near=dict(to=(-104, -528), bend=-1, hand='rest', ha=94), far=dict(to=(-176, -512), bend=-1, hand='rest', ha=96))
    for x, y in ((170, 160), (330, 120), (90, 230)):
        cloud(c, x, y, 1.7, '#8f959c')


@scene('T17', 'Exodus 40:34-38', 'The tabernacle stands in its court with the cloud above it.', 'Nakatayo ang tabernakulo sa looban nito at nasa itaas ang ulap.', 'Nagbarog ang tabernakulo sa hawanan niini ug anaa sa ibabaw ang panganod.')
def _(c):
    land(c, hills=('#c9b28c', '#bf9f6e', '#cdae76'), tufts=4, rocks=2, bushes=1, clouds=0)
    for x, y, k in ((130, 560, .4), (330, 548, .32), (1230, 548, .34), (1430, 565, .42)):
        tent(c, x, y, k, '#7d6149')
    for i, (a, b, r) in enumerate(((790, 330, 120), (720, 230, 130), (850, 190, 140), (780, 90, 170), (650, 60, 130), (930, 70, 140))):
        c.blob(a, b, r, r * .6, '#fbf7ea', .8, 24)
    box(c, ((560, 660), (1000, 660), (1000, 430), (560, 430)), tones('#8c4a3f'), depth=(-18, -14), outline=3.4)
    box(c, ((540, 440), (1020, 440), (980, 380), (580, 380)), tones('#6d4a3a'), depth=(-12, -12), outline=3.4)
    for i, k in enumerate(('#4b5f9a', '#7a4a8a', '#b03f3a', '#efe6cf', '#4b5f9a', '#7a4a8a', '#b03f3a')):
        c.shape(c.smooth([(*q, 'c') for q in ((620 + i * 46, 660), (666 + i * 46, 660), (664 + i * 46, 452), (622 + i * 46, 452))]), tones(k), depth=(-8, -3), blur=6, outline=2)
    fence = lambda a, b, ya, yb, h, n: [c.shape(c.smooth([(*q, 'c') for q in ((a + (b - a) * i / n, ya + (yb - ya) * i / n), (a + (b - a) * (i + 1) / n, ya + (yb - ya) * (i + 1) / n), (a + (b - a) * (i + 1) / n, ya + (yb - ya) * (i + 1) / n - h), (a + (b - a) * i / n, ya + (yb - ya) * i / n - h))]), ('#f3ead2', '#bda77d', '#fffaf0'), depth=(-8, -4), blur=8, outline=2.4) for i in range(n)]
    brass_altar(c, 850, 845, .55); bowl(c, 1040, 800, 1.0, '#b08a4a', '#7fb0b8')
    P(c, 'priest', 700, 840, .42, flip=True, near=REST, far=dict(up=40, fore=100, hand='open', side='palm'))
    fence(130, 560, 910, 910, 110, 6); fence(1060, 1430, 910, 910, 110, 5)
    for i, k in enumerate(('#4b5f9a', '#7a4a8a', '#b03f3a', '#4b5f9a')):
        box(c, ((560 + i * 12, 910), (574 + i * 12, 910), (574 + i * 12, 790), (560 + i * 12, 790)), tones(k), outline=1.8, blur=3)
    P(c, 'm1', 330, 1000, .44, flip=True, near=REST, far=dict(up=20, fore=60)); sheep(c, 480, 1000, .22)


@scene('T18', 'Numbers 13:23-30', 'Two of the spies carry a great cluster of grapes on a staff.', 'Buhat ng dalawa sa mga tiktik ang malaking kumpol ng ubas sa isang pingga.', 'Gipas-an sa duha sa mga espiya ang dakong pungpong sa ubas sa usa ka yayongan.')
def _(c):
    painted(c, 'hill')
    c.shape(c.ribbon([(390, 452), (780, 458), (1130, 452)], [15, 16, 15]), WOOD, depth=(-3, -3), blur=3, outline=3)
    P(c, 'caleb', 1010, 930, .7, mood='joy', pose='walk', near=dict(up=0, fore=30), far=dict(to=toward('caleb', 1010, 930, .7, 912, 492, 'walk'), bend=-1, hand='grip', ha=172)); P(c, 'joshua', 560, 940, .7, mood='smile', pose='walk', near=dict(up=-20, fore=30), far=dict(to=toward('joshua', 560, 940, .7, 462, 490, 'walk'), bend=-1, hand='grip', ha=172))
    c.line([(785, 440), (785, 500)], [8, 7], '#6d4a2e')
    for i, n in enumerate((3, 4, 5, 5, 4, 3, 2, 1)):
        for j in range(n):
            x, y = 785 + (j - (n - 1) / 2) * 36, 500 + i * 32
            c.shape(c.smooth([(x + 20 * math.cos(a), y + 20 * math.sin(a)) for a in (q * math.pi / 4 for q in range(8))]), tones('#6d4a84'), depth=(-6, -6), blur=5, outline=2.2)
    for s in (-1, 1):
        c.shape(c.smooth([(785, 470, 'c'), (785 + s * 50, 440), (785 + s * 96, 480, 'c'), (785 + s * 70, 516), (785 + s * 30, 506)]), GRASS, outline=2.4)


@scene('T19', 'Numbers 21:8-9', 'Moses lifts up the serpent of brass and the people look at it.', 'Itinataas ni Moises ang ahas na tanso at tumitingin dito ang mga tao.', 'Gipataas ni Moises ang bitin nga tumbaga ug ang katawhan mitan-aw niini.')
def _(c):
    painted(c, 'horeb', True)
    c.shape(c.ribbon([(780, 930), (780, 330)], [20, 16]), WOOD, depth=(-4, -2), blur=4, outline=3); c.shape(c.ribbon([(690, 366), (870, 366)], [14, 14]), WOOD, depth=(-3, -3), blur=3, outline=2.8)
    c.shape(c.ribbon([(800, 560), (740, 520), (800, 480), (828, 440), (760, 410), (730, 370), (790, 320), (838, 300), (822, 262), (786, 262)], [6, 16, 22, 24, 24, 24, 22, 20, 18, 22]), ('#c98a3f', '#7a4a1c', '#f7d58a'), depth=(-5, -5), blur=5, outline=2.8)
    c.blob(782, 258, 3.4, 3.4, '#1c0e07', 1, 0)
    P(c, 'moses', 1060, 940, .72, mood='talk', near=REST, far=dict(up=84, fore=126, hand='point'), look=(0, -1))
    up = dict(look=(-.3, -1))
    P(c, 'w1', 360, 950, .62, flip=True, pose='kneel', mood='joy', far=dict(up=60, fore=156, hand='open', side='palm'), near=REST, **up); P(c, 'm5', 190, 930, .62, flip=True, mood='smile', **CHEST, **up); P(c, 'b1', 640, 960, .7, flip=True, mood='joy', near=REST, far=REST, **up); P(c, 'm2', 1300, 940, .62, mood='calm', **CHEST, **up)


@scene('T20', 'Joshua 4:4-7; Joshua 4:20-22', 'Joshua tells children about the twelve stones taken from the Jordan.', 'Ikinukuwento ni Josue sa mga bata ang labindalawang bato na kinuha sa Jordan.', 'Gisuginlan ni Josue ang mga bata bahin sa napulo ug duha ka bato nga gikuha sa Jordan.')
def _(c):
    painted(c, 'water')
    for i, (x, y) in enumerate([(690, 900), (790, 905), (890, 900), (990, 896), (740, 850), (840, 852), (940, 848), (790, 800), (890, 800), (820, 754), (870, 752), (846, 712)]):
        rock(c, x, y, .72, ['#b7a58a', '#a8957a', '#c4b294'][i % 3], i % 2)
    P(c, 'joshua', 1170, 950, .7, mood='talk', **TEACH); P(c, 'b1', 480, 950, .78, flip=True, mood='joy', near=REST, far=dict(up=60, fore=90, hand='point')); P(c, 'g1', 330, 960, .78, flip=True, mood='smile', near=REST, far=REST)


@scene('T21', 'Joshua 6:4-16', 'Priests blow trumpets as Israel walks around the walls of Jericho.', 'Humihihip ng trumpeta ang mga saserdote habang lumalakad ang Israel sa paligid ng Jerico.', 'Nagpatingog og trumpeta ang mga pari samtang ang Israel naglibot sa Jerico.')
def _(c):
    land(c, hills=('#c9b78f', '#c2a977', '#cdb07a'), tufts=10)
    wall(c, 380, 1500, 660, 270, '#cfae7e', 38, True, (980, 62, 170)); wall(c, 300, 480, 670, 350, '#c7a676', 38); wall(c, 1330, 1536, 670, 350, '#c7a676', 38)

    def horn(c):
        c.shape(c.ribbon([(-96, -756), (-160, -748), (-220, -776), (-262, -838)], [9, 18, 28, 42]), tones('#d9c9a0'), depth=(-4, -4), blur=4, outline=2.6)
    blow = dict(last=horn, near=dict(to=(-100, -722), bend=-1, hand='grip', ha=140, over=True), far=dict(to=(-186, -712), bend=-1, hand='grip', ha=140))
    for x, n in ((330, 'priest'), (610, dict(CAST['priest'], beard='mid', hair='black', age=35, mantlecolor='#7a4a6a', face=CAST['james']['face'])), (890, dict(CAST['priest'], hair='grey', face=CAST['m2']['face'], mantlecolor='#4f7f8a'))):
        P(c, n, x, 960, .64, pose='walk', **blow)
    P(c, 'joshua', 1150, 960, .66, pose='walk', mood='calm', near=REST, far=REST); P(c, 'soldier', 1440, 960, .62, pose='walk', near=REST, far=dict(up=20, fore=80, hand='grip', under=held(spear)))


@scene('T22', 'Judges 7:16-20', 'Gideon and his men hold torches and pitchers at night near the camp of Midian.', 'May hawak na sulo at banga si Gideon at ang mga tauhan niya sa gabi, malapit sa kampo ng Midian.', 'Naggunit og sulo ug banga si Gideon ug ang iyang mga tawo sa kagabhion, duol sa kampo sa Midian.')
def _(c):
    land(c, night=True, rocks=4)
    for x, y, k in ((960, 560, .35), (1120, 575, .42), (1300, 560, .36), (1440, 580, .4), (820, 575, .3)):
        tent(c, x, y, k, '#5a5560'); c.blob(x, y - 20, 24, 14, '#f0b45a', .6, 8)

    def torch(c):
        c.shape(c.ribbon([(0, 90), (0, -130)], [12, 16]), WOOD, depth=(-3, -2), blur=2, outline=2.4); fire(c, 0, -118, .75, False)
    for x, y, k, n in ((250, 940, .58, 'm5'), (980, 960, .58, 'm3'), (1230, 940, .56, 'caleb')):
        P(c, n, x, y, k, flip=True, mood='stern', near=dict(up=0, fore=60, hand='grip', under=held(lambda c: jar(c, 0, 90, .5))), far=dict(up=98, fore=128, hand='grip', under=held(torch)))
    P(c, 'gideon', 590, 960, .74, flip=True, mood='talk', near=dict(up=0, fore=50, hand='grip', under=held(lambda c: jar(c, 0, 90, .5))), far=dict(up=102, fore=130, hand='grip', under=held(torch)))


@scene('T23', 'Ruth 2:2-12', 'Boaz speaks kindly to Ruth as she gathers grain in his field.', 'Magiliw na kinakausap ni Booz si Ruth habang namumulot siya ng butil sa bukid.', 'Malulotong nakigsulti si Booz kang Ruth samtang namunit siya og lugas sa uma.')
def _(c):
    land(c, hills=('#b9b98a', '#c2a966', '#d1ae5a'), ground=('#dcb863', '#b98f45'), tufts=6, rocks=1); tree(c, 1400, 610, .85); village(c, 480, .26, 4, x0=300, x1=760)
    wheat(c, 0, 1536, 660, .62, 170); wheat(c, 0, 330, 900, 1.1, 50); wheat(c, 1260, 1536, 900, 1.1, 44)
    P(c, 'm5', 330, 760, .4, lean=24, near=dict(up=40, fore=30), far=dict(up=46, fore=36))

    def sheaf(c):
        with c.push(-128, -500, 1.0, 12):
            wheat(c, -26, 26, 0, 1.25, 30); c.shape(c.ribbon([(-36, -52), (0, -44), (36, -52)], [12, 13, 12]), WOOD, blur=2, outline=2)
    P(c, 'ruth', 620, 950, .72, flip=True, mood='smile', front=sheaf, near=dict(to=(-84, -560), bend=-1, hand='grip', ha=98), far=dict(to=(-120, -520), bend=-1, hand='grip', ha=98)); P(c, 'boaz', 1030, 950, .72, mood='talk', **TEACH); basket(c, 800, 960, .8, lambda c: wheat(c, -50, 50, -50, .5, 26))


@scene('T24', '1 Samuel 3:8-10', 'The boy Samuel kneels by his mat and listens at night.', 'Nakaluhod ang batang si Samuel sa tabi ng banig at nakikinig sa gabi.', 'Nagluhod ang batang si Samuel tupad sa banig ug naminaw sa kagabhion.')
def _(c):
    room(c, night=True, window=(1150, 260), shelf=False)
    c.shape(c.smooth([(820, 860), (1330, 850), (1400, 910), (860, 930)]), tones('#8a6a7a'), outline=3, folds=[([(900, 870), (1100, 880), (1340, 870)], 10)])
    c.shape(c.smooth([(1180, 850), (1240, 816), (1340, 826), (1370, 870), (1250, 884)]), tones('#d9cba8'), outline=2.8)
    P(c, 'samuelboy', 700, 930, 1.05, pose='kneel', mood='calm', look=(-.3, -1), near=PRAY['near'], far=PRAY['far'], tilt=6)
    table(c, 300, 890, 260, 170); lamp(c, 320, 716, 1.2); glow(c, 270, 660, 420, '#ffd98a', .8)


@scene('T25', '1 Samuel 10:1', 'Samuel anoints Saul with oil to be king of Israel.', 'Pinapahiran ng langis ni Samuel si Saul upang maging hari ng Israel.', 'Gidihogan ni Samuel og lana si Saul aron mahimong hari sa Israel.')
def _(c):
    painted(c, 'hill'); P(c, 'saul', 660, 960, .72, flip=True, pose='kneel', mood='calm', tilt=-10, look=(0, 1), **CHEST)

    def oil(c):  # "a vial of oil"; it runs down on his head
        with c.push(0, 0, 1, -118):
            vial(c, 0, 52, 1.0)
        c.line([(-44, 24), (-52, 60), (-50, 96)], [4, 7, 2], '#d9a93f')
    P(c, 'samuel', 960, 950, .76, mood='calm', look=(0, .6), near=REST, far=dict(to=toward('samuel', 960, 950, .76, 772, 316), bend=-1, hand='grip', ha=104, under=held(oil)))


@scene('T26', '1 Samuel 17:40-49', 'Young David stands before the giant Goliath with a sling.', 'Nakatayo ang batang si David sa harap ng higanteng si Goliath na may tirador.', 'Nagtindog ang batan-ong si David atubangan sa higante nga si Goliat nga may lambuyog.')
def _(c):
    painted(c, 'horeb', True)
    for i in range(9):
        P(c, 'soldier', 760 + i * 84, 610 + (i % 2) * 14, .22, near=REST, far=dict(up=20, fore=80, hand='grip', under=held(spear)))
    g = dict(CAST['soldier'], beard='mid', hair='black', build=1.25, robe='#7a3b34', armour='#8f8a80', gearcolor='#8f8a80')
    P(c, g, 1120, 975, .88, mood='stern', near=dict(up=-14, fore=20, hand='fist'), far=dict(up=10, fore=84, hand='grip', under=held(spear)))

    def sling(c):
        c.line([(0, 0), (-30, 60), (-34, 130)], [6, 6, 6], '#5e3a1c'); c.line([(4, 0), (6, 66), (-20, 132)], [6, 6, 6], '#5e3a1c'); c.blob(-28, 136, 17, 12, '#8a5c34', 1, 0); c.blob(-28, 131, 10, 9, '#d9cdb8', 1, 0)
    P(c, 'david', 400, 970, .74, flip=True, mood='calm', look=(-.2, -.8), near=REST, far=dict(up=40, fore=78, hand='grip', under=held(sling)))
    for x, y in ((180, 980), (222, 990), (264, 978), (206, 1002), (250, 1006)):
        c.shape(c.smooth([(x - 15, y), (x, y - 11), (x + 15, y), (x, y + 10)]), tones('#b3a898'), depth=(-3, -3), blur=3, outline=2.2)


@scene('T27', '1 Samuel 24:4-12', 'David holds a piece of Saul\'s robe outside the cave and will not harm him.', 'Hawak ni David ang piraso ng balabal ni Saul sa labas ng yungib at hindi siya sasaktan.', 'Gikuptan ni David ang piraso sa kupo ni Saul gawas sa langub ug dili siya pasakitan.')
def _(c):
    painted(c, 'horeb')
    t = tones('#b08a5c'); d = c.smooth([(900, 910, 'c'), (930, 720), (1000, 610), (1050, 470), (1170, 380), (1300, 340), (1420, 390), (1560, 360, 'c'), (1560, 910, 'c')]); c.shape(d, t, depth=(-30, -24), blur=24, outline=3.4)
    with c.clip(d):
        for p in ([(1060, 480), (1090, 580), (1040, 690), (1070, 800)], [(1190, 390), (1170, 470), (1220, 530)], [(1420, 400), (1470, 520), (1440, 640), (1500, 780)], [(1540, 420), (1510, 520), (1560, 600)], [(960, 700), (1000, 780), (970, 880)]):
            c.line([(a + 8, b + 3) for a, b in p], [2, 14, 10, 2], t[1], .45, 5); c.line(p, [.8, 4, 3, .8], INK, .6)
    c.shape(c.smooth([(1130, 890, 'c'), (1120, 780), (1150, 660), (1230, 580), (1330, 590), (1400, 680), (1430, 790), (1420, 890, 'c')]), ('#4a382b', '#1f140d', '#6e5641'), depth=(-22, -16), blur=16, outline=3.4)
    for x, y, k in ((1090, 905, .9), (1470, 910, 1.1), (1540, 880, .9)):
        rock(c, x, y, k, '#b08a5c')
    bush(c, 1500, 930, .8, '#7a8450')

    def rag(c):
        c.shape(c.smooth([(-14, 0, 'c'), (18, 4, 'c'), (34, 90, 'c'), (10, 74, 'c'), (-10, 100, 'c'), (-26, 80, 'c')]), tones('#7a3b34'), folds=[([(2, 4), (4, 44), (0, 90)], 8)], outline=2.6)
    P(c, 'davidman', 1010, 940, .74, mood='talk', near=REST, far=dict(up=60, fore=104, hand='grip', under=held(rag))); P(c, dict(CAST['saul'], gear='crown'), 480, 940, .72, flip=True, mood='sad', tilt=-6, **CHEST)


@scene('T28', '1 Kings 3:5-14', 'Young king Solomon asks God for wisdom.', 'Humihingi ng karunungan sa Dios ang batang haring si Solomon.', 'Nangayo og kaalam sa Dios ang batan-ong hari nga si Solomon.')
def _(c):
    hall(c, '#d9c08f', drape='#6b4a7a', night=True); P(c, 'solomon', 830, 930, .84, pose='kneel', **PRAY); table(c, 400, 860, 260, 150); lamp(c, 420, 700, 1.2); scroll(c, 1210, 880, 1.0, -8); glow(c, 380, 650, 460, '#ffd98a', .8)


@scene('T29', '1 Kings 11:30-32; 1 Kings 12', 'The prophet Ahijah tears a new garment into twelve pieces before Jeroboam.', 'Pinupunit ng propetang si Ahias ang bagong kasuotan sa labindalawang piraso sa harap ni Jeroboam.', 'Gigisi sa propeta nga si Ahias ang bag-ong bisti ngadto sa napulo ug duha ka piraso atubangan ni Jeroboam.')
def _(c):
    land(c, path=True); village(c, 500, .3, 4, x0=800, x1=1400); tree(c, 170, 640, .95)
    t = tones('#4f7f8a')

    def cloth(c):
        c.shape(c.smooth([(-60, -560, 'c'), (-130, -556), (-190, -566, 'c'), (-210, -420, 'c'), (-150, -440), (-128, -400, 'c'), (-100, -436), (-60, -410, 'c')]), t, outline=2.8, folds=[([(-90, -556), (-96, -500), (-80, -420)], 10), ([(-160, -560), (-170, -500), (-180, -430)], 10)]); c.line([(-128, -556), (-124, -520), (-134, -480)], [3, 4, 1], INK)
    P(c, 'm2', 980, 950, .74, mood='calm', front=cloth, near=dict(to=(-60, -560), bend=-1, hand='grip', ha=96), far=dict(to=(-170, -572), bend=-1, hand='grip', ha=96)); P(c, 'gideon', 470, 950, .72, flip=True, mood='worry', near=REST, far=dict(up=50, fore=96, hand='open', side='palm'))
    for i in range(10):
        x, y = 610 + (i % 5) * 62 + (i // 5) * 26, 950 + (i // 5) * 40
        with c.push(x, y, 1, c.rng.uniform(-24, 24)):
            c.shape(c.smooth([(-26, -8, 'c'), (0, -13), (24, -9, 'c'), (28, 8, 'c'), (6, 6), (-22, 12, 'c')]), t, depth=(-4, -3), blur=3, outline=2.2, folds=[([(-8, -8), (-4, 0), (-6, 8)], 5)])


@scene('T30', '1 Kings 17:4-6', 'Ravens bring bread to Elijah beside the brook Cherith.', 'Dinadalhan ng mga uwak ng tinapay si Elias sa tabi ng batis ng Cherith.', 'Gidad-an sa mga uwak og tinapay si Elias tupad sa sapa sa Kerit.')
def _(c):
    painted(c, 'horeb')
    d = c.smooth([(-20, 760, 'c'), (200, 770), (380, 830), (560, 920), (700, 1040, 'c'), (300, 1040, 'c'), (180, 940), (-20, 880, 'c')])
    c.shape(d, ('#6fa9b4', '#3f7480', '#b5dadb'), outline=2.6)
    with c.clip(d):
        for i in range(26):
            x, y = c.rng.uniform(0, 640), c.rng.uniform(780, 1020); c.line([(x, y), (x + 26, y - 5), (x + 52, y)], [.5, 4, .5], '#e6f3f0', .7)
    seat(c, 960, 950, .74); P(c, 'elijah', 960, 950, .74, pose='sit', mood='smile', look=(-.4, -.8), near=REST | dict(up=20, fore=80), far=dict(up=64, fore=110, hand='open', side='palm'))
    for x, y, k, f in ((600, 420, 1.1, True), (400, 250, .9, True), (1240, 300, .9, False)):
        bird(c, x, y, k, '#3f3a44', f); bread(c, x + (72 if f else -72) * k, y + 2, .5)


@scene('T31', '1 Kings 18:36-39', 'The fire of the LORD falls on the altar after Elijah prays, and the people fall on their faces.', 'Bumaba ang apoy ng PANGINOON sa dambana pagkatapos manalangin ni Elias, at nagpatirapa ang mga tao.', 'Nahulog ang kalayo sa GINOO sa halaran human mag-ampo si Elias, ug mihapa ang mga tawo.')
def _(c):
    painted(c, 'horeb', True)
    c.fill(c.smooth([(560, -20, 'c'), (700, -20, 'c'), (690, 300), (720, 560, 'c'), (560, 560, 'c'), (590, 300)]), '#f6b443', .85, 14); c.fill(c.smooth([(600, -20, 'c'), (660, -20, 'c'), (655, 300), (680, 560, 'c'), (600, 560, 'c'), (620, 300)]), '#fff3b8', .9, 8)
    ditch = lambda rx, ry, y=884: c.smooth([(640 + rx * math.cos(a * math.pi / 9), y + ry * math.sin(a * math.pi / 9)) for a in range(18)])  # the trench goes round the altar
    c.shape(ditch(262, 58), tones('#8a6238'), depth=(-4, -5), outline=2.8); c.shape(ditch(244, 48), ('#5f8f9a', '#2f5a66', '#a5d3d3'), depth=(-4, -6), blur=6, outline=2); c.shape(ditch(196, 32, 880), tones('#cfa66a'), depth=(-4, -4), outline=2.4)
    twelve_stones(c, 640, 896, 1.12); fire(c, 640, 706, 2.0, False); glow(c, 640, 560, 460, '#ffcf6a', .7)
    P(c, 'elijah', 1070, 950, .76, **PRAY_HELD)
    for x, n, y, f in ((50, 'm1', 895, True), (60, 'm5', 1008, True), (1485, 'm3', 1000, False)):
        P(c, n, x, y, .56, flip=f, pose='bow', lean=60, mood='pray', near=dict(up=70, fore=80, hand='flat'), far=dict(up=75, fore=85, hand='flat', side='palm'))


@scene('T32', '2 Kings 5:2-4', 'The small servant girl tells Naaman\'s wife about the prophet in Samaria.', 'Sinasabi ng munting aliping babae sa asawa ni Naaman ang tungkol sa propeta sa Samaria.', 'Gisultihan sa gamayng sulugoon nga babaye ang asawa ni Naaman mahitungod sa propeta sa Samaria.')
def _(c):
    hall(c, '#dcc39a', drape='#8c3b34'); seat(c, 960, 930, .74, 'stool'); P(c, dict(CAST['w2'], robe='#7f5a8a', trim_hem='#d9a93f', sash='#d9a93f'), 960, 930, .74, pose='sit', mood='calm', near=dict(up=14, fore=66), far=dict(up=30, fore=98)); P(c, dict(CAST['g1'], age=10), 560, 940, .84, flip=True, mood='talk', near=REST, far=dict(up=60, fore=104, hand='open', side='palm')); P(c, 'naaman', 1270, 920, .7, mood='sad', near=REST, far=dict(to=(-62, -604), bend=1, hand='rest', ha=-112, front=True)); jar(c, 230, 920, .9)


@scene('T33', 'Jonah 3:4-5', 'Jonah preaches at the gate of the great city Nineveh and the people listen.', 'Nangangaral si Jonas sa pintuan ng malaking lunsod ng Nineve at nakikinig ang mga tao.', 'Nagwali si Jonas sa ganghaan sa dakong siyudad sa Nineve ug naminaw ang mga tawo.')
def _(c):
    land(c, tufts=5, rocks=2); wall(c, 200, 1536, 680, 330, '#c9a474', 40, True, (1000, 96, 250)); wall(c, 760, 900, 690, 420, '#bf9866', 40); wall(c, 1100, 1240, 690, 420, '#bf9866', 40)
    P(c, 'jonah', 460, 950, .74, flip=True, mood='talk', near=REST, far=dict(up=74, fore=128, hand='open', side='palm')); P(c, 'm2', 800, 930, .64, mood='sad', tilt=-8, **CHEST); P(c, 'w2', 1110, 940, .62, **(PRAY | dict(mood='worry'))); P(c, 'm4', 1330, 970, .62, pose='kneel', mood='sad', tilt=-12, **CHEST); P(c, 'b2', 950, 985, .72, mood='worry', near=REST, far=REST)


@scene('T33B', 'Jonah 1:15-17', 'A great fish swims beneath the ship in the storm.', 'Lumalangoy ang malaking isda sa ilalim ng barko sa gitna ng bagyo.', 'Naglangoy ang dakong isda ilalom sa sakayan taliwala sa unos.')
def _(c):
    wash(c, '#4f5f70', '#a9b0a8', 0, 620); [cloud(c, x, y, 2.2, '#6f7884') for x, y in ((200, 90), (620, 60), (1050, 110), (1400, 70))]
    boat(c, 980, 492, .85, rot=-7); P(c, 'm5', 1040, 472, .3, shadow=False, mood='fear', **PRAISE); P(c, 'm3', 890, 478, .3, shadow=False, mood='fear', near=REST, far=dict(up=70, fore=60, hand='open', side='palm')); boat_front(c, 980, 492, .85, rot=-7)
    c.n += 1
    d = c.smooth([(-20, 500, 'c'), (180, 450), (380, 520), (600, 470), (820, 520), (1040, 476), (1260, 524), (1400, 470), (1560, 510, 'c'), (1560, 1050, 'c'), (-20, 1050, 'c')])
    c.shape(d, ('#3f7480', '#1f4552', '#8fc0c4'), depth=(-6, -30), blur=30, outline=3)
    f = c.smooth([(330, 800), (420, 690), (640, 640), (860, 680), (1010, 750), (1130, 660, 'c'), (1110, 780), (1150, 900, 'c'), (1000, 830), (840, 890), (600, 910), (420, 880)])
    c.shape(f, tones('#5f7f94'), depth=(-20, -34), blur=26, outline=4)
    with c.clip(f):
        c.blob(600, 900, 320, 70, '#d5dfdc', .8, 14); [c.line([(380 + i * 36, 860), (480 + i * 36, 880), (560 + i * 36, 900)], [1, 2.4, 1], INK, .35) for i in range(8)]
    c.line([(332, 806), (420, 826), (520, 812)], [1.5, 5, 1.5]); c.blob(470, 752, 12, 12, '#1c0e07', 1, 0); c.blob(466, 748, 3.6, 3.6, '#ffffff', 1, 0); c.shape(c.smooth([(660, 850), (720, 960, 'c'), (780, 850)]), tones('#52708a'), outline=3.4)
    for i in range(60):
        x, y = c.rng.uniform(0, 1500), c.rng.uniform(520, 1010); c.line([(x, y), (x + 34, y - 8), (x + 68, y)], [.6, 5, .6], '#cfe6e4', .35)


@scene('T34', '2 Chronicles 36:17-20', 'People of Judah walk sadly away from Jerusalem toward Babylon.', 'Malungkot na lumalakad ang mga taga-Juda palayo sa Jerusalem patungong Babilonia.', 'Masulob-ong naglakaw ang mga taga-Juda palayo sa Jerusalem paingon sa Babilonia.')
def _(c):
    land(c, sky=('#b9a79c', '#ecd3ae'), hills=('#b7a083', '#ab8f69', '#b99a68'), path=False, tufts=6); wall(c, 960, 1480, 560, 130, '#b99a70', 28, True, (1220, 40, 90))
    for x in (1040, 1160, 1390):
        for i, r in enumerate((60, 80, 100)):
            c.blob(x + i * 22, 380 - i * 80, r * .6, r * .5, '#6f6660', .35, 20)
    for n, x, y, k, a in (('soldier', 150, 930, .68, dict(near=REST, far=REST)), ('m2', 470, 940, .66, dict(mood='sad', tilt=-10, look=(0, 1), near=REST, far=dict(up=20, fore=70, hand='grip', under=staff()))), ('w1', 680, 945, .64, dict(mood='sad', tilt=-10, front=lambda c: baby(c, -78, -556, 1.1), **HOLD_BABY)),
                          ('b1', 850, 960, .74, dict(mood='sad', near=REST, far=REST)), ('m1', 1030, 940, .66, dict(mood='worry', near=REST, far=REST)), ('w3', 1210, 940, .62, dict(mood='sad', tilt=-10, near=REST, far=dict(up=10, fore=40)))):
        P(c, n, x, y, k, pose='walk', **a)
    beast(c, 1440, 930, .7, 'donkey')


@scene('T35', 'Daniel 6:10-23', 'Daniel is safe among quiet lions in the den.', 'Ligtas si Daniel kasama ang mga tahimik na leon sa yungib.', 'Luwas si Daniel taliwala sa hilom nga mga leyon sa langub.')
def _(c):
    den(c)
    beast(c, 1130, 860, .95, 'lion'); beast(c, 360, 880, .95, 'lion', True); P(c, 'daniel', 780, 950, .78, pose='kneel', **PRAY_HELD); beast(c, 1350, 985, 1.0, 'lion', look='female'); beast(c, 210, 1000, .9, 'lion', True, 'female')


@scene('T36', 'Esther 5:1-2; Esther 7:3-6', 'Queen Esther touches the top of the king\'s golden sceptre.', 'Hinihipo ni Reina Esther ang dulo ng gintong setro ng hari.', 'Gihikap ni Rayna Ester ang tumoy sa bulawan nga setro sa hari.')
def _(c):
    hall(c, '#dcc08c', drape='#4b5f8a'); seat(c, 1090, 920, .76, 'throne')

    def scepter(c):
        c.shape(c.ribbon([(0, 60), (0, -200)], [9, 9]), ('#d9a93f', '#8a5c17', '#ffe9a0'), blur=2, outline=2.2); c.blob(0, -208, 15, 15, '#d9a93f', 1, 0)
    P(c, 'king', 1090, 920, .76, pose='sit', mood='calm', near=dict(up=10, fore=80), far=dict(up=50, fore=86, hand='grip', under=held(scepter))); P(c, 'esther', 640, 940, .78, flip=True, mood='talk', near=dict(to=(-6, -622), bend=-1, hand='rest', ha=118), far=dict(to=toward('esther', 640, 940, .78, 802, 474, flip=True), bend=-1, hand='rest', ha=100)); P(c, 'm1', 270, 900, .62, flip=True, mood='worry', near=REST, far=REST)


@scene('T37', 'Nehemiah 4:6-17', 'Nehemiah and the families build the wall of Jerusalem together.', 'Magkakasamang itinatayo ni Nehemias at ng mga pamilya ang pader ng Jerusalem.', 'Nagtinabangay si Nehemias ug ang mga pamilya sa pagtukod sa paril sa Jerusalem.')
def _(c):
    land(c, tufts=6); village(c, 520, .34, 5, x0=100, x1=900); wall(c, 560, 1000, 760, 170, '#cdb48a', 42, False); wall(c, 980, 1536, 760, 320, '#cdb48a', 42, True); wall(c, 300, 580, 764, 84, '#cdb48a', 42, False)

    def block(c):
        c.shape(c.smooth([(-210, -520, 'c'), (-90, -520, 'c'), (-90, -590, 'c'), (-210, -590, 'c')]), tones('#c4ad86'), outline=2.8)
    P(c, 'nehemiah', 260, 950, .74, flip=True, mood='talk', **POINT); P(c, 'm3', 640, 950, .66, flip=True, pose='walk', front=block, near=dict(to=(-90, -530), bend=-1, hand='rest', ha=92), far=dict(to=(-120, -516), bend=-1, hand='rest', ha=92, side='palm')); P(c, 'w1', 900, 940, .62, flip=True, mood='smile', front=lambda c: basket(c, -162, -536, .95, lambda c: [rock(c, q, -52, .42) for q in (-34, 32, 0)]), **CARRY); P(c, 'm5', 1140, 950, .64, flip=True, mood='talk', near=REST, far=dict(up=70, fore=110, hand='open')); P(c, 'b1', 1440, 965, .74, mood='joy', **CHEST)
    for x in (420, 480, 1290):
        box(c, ((x, 985), (x + 70, 985), (x + 70, 945), (x, 945)), tones('#c4ad86'), depth=(-6, -5), blur=5, outline=2.8)


@scene('T38', 'Job 1:20-22; Job 2:11-13', 'Job sits in sorrow and still looks up to God, with friends beside him.', 'Nakaupo si Job sa kalungkutan at tumitingala pa rin sa Dios, kasama ang mga kaibigan.', 'Naglingkod si Job sa kaguol ug nagyahat gihapon sa Dios, uban ang mga higala.')
def _(c):
    c.rng.seed(3); land(c, sky=('#b9b6b4', '#ecd9b6'), hills=('#b3a68c', '#a5946f', '#b59c70')); tree(c, 200, 640, 1.0, '#8a8558')
    P(c, 'job', 780, 960, .8, pose='floor', mood='sad', look=(-.2, -1), tilt=8, near=dict(up=6, fore=60), far=dict(up=50, fore=120, hand='open', side='palm')); seat(c, 1130, 940, .66); P(c, 'm2', 1130, 940, .66, pose='sit', mood='sad', tilt=-6, near=dict(up=20, fore=80), far=dict(up=24, fore=76)); P(c, 'm3', 390, 950, .68, flip=True, pose='floor', mood='sad', tilt=-8, near=dict(up=20, fore=70), far=dict(up=30, fore=70)); P(c, 'm4', 1360, 930, .66, mood='worry', **CHEST)


@scene('T39', 'Psalm 23:1-3', 'A shepherd leads his sheep beside still waters.', 'Inaakay ng pastol ang kanyang mga tupa sa tabi ng tahimik na tubig.', 'Gigiyahan sa magbalantay ang iyang mga karnero daplin sa malinawong tubig.')
def _(c):
    painted(c, 'pasture')
    d = c.smooth([(-40, 760, 'c'), (180, 770), (420, 830), (470, 910), (380, 1040, 'c'), (-40, 1040, 'c')]); c.shape(d, ('#7fb0b8', '#4f8794', '#c3e0df'), outline=2.6)
    with c.clip(d):
        for i in range(18):
            x, y = c.rng.uniform(-20, 420), c.rng.uniform(790, 1020); c.line([(x, y), (x + 30, y - 3), (x + 60, y)], [.5, 3, .5], '#eef7f3', .7)
    for x, y in ((60, 780), (430, 860), (460, 940)):
        tuft(c, x, y, 1.3)
    P(c, dict(CAST['davidman'], beard='mid', robe='#dccba4', mantlecolor='#6b7b4b', hem='calf'), 660, 900, .7, mood='smile', look=(-.2, .5), **STAFF)
    for x, y, k, f in ((840, 930, .3, False), (1010, 890, .28, False), (960, 980, .32, False), (1160, 950, .3, False), (1300, 900, .27, False), (520, 960, .3, False)):
        sheep(c, x, y, k, f)


@scene('T40', 'Isaiah 9:6-7', 'Isaiah writes the promises of the coming Saviour on a scroll.', 'Isinusulat ni Isaias sa balumbon ang mga pangako tungkol sa darating na Tagapagligtas.', 'Gisulat ni Isaias sa linukot ang mga saad mahitungod sa umaabot nga Manluluwas.')
def _(c):
    room(c, window=(330, 270), shelf=False); seat(c, 1010, 930, .8, 'stool'); table(c, 640, 930, 470, 190); c.shape(c.smooth([(560, 736, 'c'), (850, 736, 'c'), (820, 700, 'c'), (590, 700, 'c')]), ('#f3e3b8', '#c4a266', '#fffbe6'), depth=(-6, -4), outline=2.8); [c.line([(612 + i * 4, 707 + i * 8), (790 + i * 6, 707 + i * 8)], [1.6, 1.6], INK, .5) for i in range(3)]; [c.shape(c.ribbon([(x, 694), (x2, 742)], [17, 17]), WOOD, blur=3, depth=(-3, -3), outline=2.4) for x, x2 in ((588, 558), (822, 854))]

    def reed(c):
        c.line([(14, 40), (-20, -70)], [4, 6], '#8a5c34')
    P(c, 'isaiah', 1010, 930, .8, pose='sit', mood='calm', look=(-.3, 1), tilt=-6, near=dict(up=14, fore=66), far=dict(to=(-218, -536), bend=-1, hand='grip', ha=70, under=held(lambda c: c.line([(-34, 44), (34, -76)], [4, 9], '#5e3a1c')))); lamp(c, 490, 718, 1.0); jar(c, 1330, 900, .8)
    for i in range(4):
        with c.push(1330 + i * 28 - 30, 330, 1):
            c.shape(c.ribbon([(0, 0), (0, -110)], [24, 24]), ('#e6cf9c', '#b08d55', '#fff3d0'), blur=4, outline=2.4)
    box(c, ((1250, 350), (1480, 350), (1480, 330), (1250, 330)), WOOD, blur=3, outline=2.6)


@scene('T41', 'Isaiah 53:6-7', 'A quiet lamb stands beside an open scroll of Isaiah.', 'Isang tahimik na kordero ang nakatayo sa tabi ng bukas na balumbon ni Isaias.', 'Usa ka hilom nga nating karnero nagtindog tupad sa giablihan nga linukot ni Isaias.')
def _(c):
    painted(c, 'pasture'); rock(c, 1010, 930, 2.4); scroll(c, 1010, 740, 2.3, -4, 150, 96); sheep(c, 560, 930, .72, True)
    for x, y in ((260, 960), (780, 990), (1290, 980)):
        tuft(c, x, y, 1.5)
