"""Foundations, Living and Hope, Real Life. Modern scenes use the same cast in every lesson."""
import math

from cast import CAST
from paint import INK, bumpy, mix, tones
from people import CARRY, CHEST, GIVE, HOLD, POINT, PRAISE, PRAY, PRAY_HELD, REST, TALK, TEACH, WELCOME, WOOD, held, person, spear, staff, toward
from places import fence, flowers, gable
from scenery import *  # noqa: F401,F403
from scenes_j import LAP, P, STAFF, pool

SCENES = {}


def scene(ident, ref, en, tl, ceb):
    def add(f):
        SCENES[ident] = dict(draw=f, ref=ref, alt=dict(en=en, tl=tl, ceb=ceb))
        return f
    return add


READ = dict(front=lambda c: bible(c, -168, -560, .8), near=dict(to=(-104, -556), bend=-1, hand='grip', ha=96), far=dict(to=(-196, -548), bend=-1, hand='grip', ha=96))
STAND = dict(near=REST, far=REST)
WAVE = dict(near=REST, far=dict(up=70, fore=146, hand='open'))


def yard(c, church=False):
    land(c, sky=('#bfe0ea', '#f5f1da'), hills=('#a9bf8f', '#93ad73', '#a3b36c'), ground=('#a7b566', '#7f9350'), tufts=20, rocks=0, clouds=3, bushes=6)


@scene('F03', 'Genesis 1:27; Psalm 139:14', 'Two happy children stand in a garden that God made.', 'Dalawang masayang bata sa hardin na ginawa ng Dios.', 'Duha ka malipayong bata sa tanaman nga gibuhat sa Dios.')
def _(c):
    yard(c); tree(c, 210, 680, 1.25, '#6f9152'); palm(c, 1370, 640, 1.0); flowers(c, 30, 1500, 830, 1010, 46)
    P(c, 'nena', 480, 950, 1.05, flip=True, mood='joy', near=REST, far=dict(up=60, fore=136, hand='open')); P(c, 'tim', 1060, 950, 1.05, mood='joy', near=REST, far=dict(up=60, fore=136, hand='open'))
    bird(c, 690, 130, .9, '#d98f5a'); bird(c, 860, 215, .7, '#8fb0c0', True)


@scene('F04', 'Romans 3:23', 'A child looks sorry beside a broken pot while a parent comes near.', 'Nagsisisi ang bata sa tabi ng basag na paso habang lumalapit ang magulang.', 'Nagmahay ang bata tupad sa nabuak nga kolon samtang nagpaduol ang ginikanan.')
def _(c):
    modern(c); P(c, 'tim', 620, 940, .96, flip=True, mood='sad', tilt=-10, look=(0, 1), **CHEST); P(c, 'mum', 1060, 940, .78, mood='calm', near=REST, far=dict(up=36, fore=84, hand='open'))
    t, dark = tones('#b8693f'), ('#6d3a22', '#3f2014', '#8f5334')
    c.blob(360, 992, 150, 13, '#4a3018', .35, 6)
    c.shape(c.smooth([(262, 900), (300, 880, 'c'), (340, 896), (388, 872, 'c'), (420, 890), (452, 868, 'c'), (440, 920), (300, 930)]), dark, depth=(-6, -8), outline=2.8)  # the inside of the lower half
    c.shape(c.smooth([(246, 916), (262, 892, 'c'), (296, 920, 'c'), (326, 902, 'c'), (356, 930, 'c'), (390, 906, 'c'), (424, 926, 'c'), (456, 866, 'c'), (462, 920), (420, 978), (380, 994, 'c'), (320, 994, 'c'), (276, 972)]), t, depth=(-12, -10), outline=3)
    c.fill(c.smooth([(400, 1000), (470, 978), (560, 996), (520, 1016), (420, 1014)]), '#6d4a2e', .95, 3)
    c.shape(c.smooth([(170, 996, 'c'), (176, 960), (214, 940), (236, 960, 'c'), (208, 968), (204, 1000, 'c')]), t, depth=(-5, -5), outline=2.8)  # the rim, broken off
    for q in ([(508, 984), (530, 940), (584, 950), (566, 992)], [(120, 1006), (148, 982), (164, 1012)], [(590, 1010), (616, 990), (640, 1012)]):
        c.shape(c.smooth([(*a, 'c') for a in q]), t, depth=(-5, -5), blur=5, outline=2.8)
    with c.push(480, 990, 1, 62):
        tuft(c, 0, 0, 1.6, n=7)


@scene('F06', 'John 1:14', 'Jesus walks and talks with ordinary people in a village.', 'Lumalakad at nakikipag-usap si Jesus sa mga karaniwang tao sa nayon.', 'Naglakaw ug nakigsulti si Jesus sa mga yanong tawo sa baryo.')
def _(c):
    land(c); village(c, 560, .75, 5); P(c, 'jesus', 760, 950, .8, mood='smile', near=REST, far=dict(up=50, fore=100, hand='open')); P(c, 'w1', 390, 950, .7, flip=True, mood='smile', **CHEST); P(c, 'b1', 220, 960, .8, flip=True, mood='joy', **STAND); P(c, 'm1', 970, 945, .72, mood='smile', **STAND); P(c, 'm4', 1250, 950, .7, mood='calm', near=REST, far=dict(up=20, fore=84, hand='grip', under=staff())); P(c, 'g1', 1430, 965, .8, mood='smile', **STAND)


@scene('F07', '1 Corinthians 15:3-4', 'Three empty crosses on a distant hill and an open, empty tomb in the morning light.', 'Tatlong krus na walang laman sa malayong burol at bukas na libingang walang laman sa liwanag ng umaga.', 'Tulo ka krus nga walay sulod sa halayo nga bungtod ug abli nga lubnganan nga walay sulod sa kahayag sa buntag.')
def _(c):
    land(c, sky=('#f0c090', '#fff1c9'), hills=('#b5a888', '#a3a273', '#a7ab70'), ground=('#b9b878', '#8c9258'), tufts=26, rocks=3)
    glow(c, 420, 380, 420, '#ffe9a0', .9)
    c.shape(c.smooth([(120, 590, 'c'), (250, 500), (390, 440), (530, 500), (700, 590, 'c')]), tones('#8a7f5c'), depth=(-16, -18), blur=18, outline=2.8)
    for x, y, k in ((290, 486, .34), (392, 452, .46), (494, 490, .34)):
        cross(c, x, y, k)
    tomb(c, 1120, 900, 1.35); glow(c, 1090, 800, 130, '#fff3c4', .4)


@scene('F09', 'John 10:27-29', 'A father holds his child\'s hand on the way home.', 'Hawak ng ama ang kamay ng kanyang anak pauwi.', 'Gigunitan sa amahan ang kamot sa iyang anak pauli.')
def _(c):
    c.rng.seed(3); yard(c); gable(c, 1010, 650, .95); tree(c, 230, 660, 1.2, '#6f9152'); fence(c, -20, 420, 720, 70)
    child, man = ('nena', 590, 960, .95), ('dad', 830, 950, .8)
    P(c, child[0], *child[1:], pose='walk', mood='joy', look=(.3, -.8), near=dict(to=toward(*child, 700, 572, 'walk'), bend=1, hand='rest', ha=-112), far=REST); P(c, man[0], *man[1:], pose='walk', mood='smile', look=(-.3, .8), near=REST, far=dict(to=toward(*man, 742, 512, 'walk'), bend=-1, hand='grip', ha=40, side='back'))


def wind(c, leaves):
    """Leaves carried by the wind, and a few soft lines for its way."""
    for y, x0, x1 in ((150, 380, 800), (96, 800, 1200), (330, 1130, 1500)):
        c.line([(x0, y), ((2 * x0 + x1) / 3, y - 26), ((x0 + 2 * x1) / 3, y + 18), (x1, y - 14)], [1, 5, 5, 1], '#fffaf0', .75)
    for x, y, a, k in leaves:
        with c.push(x, y, k, a):
            c.shape(c.smooth([(-24, 0, 'c'), (-4, -11), (24, 0, 'c'), (-4, 11)]), tones(('#8fa04e', '#c9a03f', '#6f9152')[(x + y) % 3]), depth=(-3, -3), blur=3, outline=2.2)
            c.line([(-20, 0), (14, 0)], [1.4, 1], INK, .5)


def washing(c, x0, x1, y):
    """A clothes line; the wind lifts the cloths."""
    for x in (x0, x1):
        c.shape(c.ribbon([(x, y - 26), (x, y + 250)], [15, 17]), WOOD, depth=(-4, -2), blur=3, outline=2.8)
    c.line([(x0, y), ((x0 + x1) / 2, y + 16), (x1, y)], [3, 3, 3], '#5e4a34')
    for i, color in enumerate(('#efe3c6', '#8fb0c0', '#d98f7a')):
        x, w = x0 + 46 + i * 106, 82
        t = y + 10
        c.shape(c.smooth([(x, t, 'c'), (x + w, t, 'c'), (x + w + 34, t + 58), (x + w + 78, t + 92, 'c'), (x + 62, t + 124), (x + 48, t + 108, 'c'), (x + 22, t + 54)]), tones(color), depth=(-9, -6), blur=6,
                folds=[([(x + 30, t + 10), (x + 52, t + 60), (x + 86, t + 104)], 7)], outline=2.8)


@scene('F11', 'John 14:16-17; 1 Corinthians 6:19', 'A mother reads the Bible with her children outside while the wind moves the leaves and the clothes on the line.', 'Nagbabasa ng Biblia ang ina kasama ang kanyang mga anak sa labas habang ginagalaw ng hangin ang mga dahon at sampay.', 'Nagbasa sa Biblia ang inahan uban sa iyang mga anak sa gawas samtang gipalihok sa hangin ang mga dahon ug hinayhay.')
def _(c):
    yard(c)
    with c.push(190, 720, 1, 6):
        tree(c, 0, 0, 1.45, '#6f9152')
    washing(c, 1150, 1500, 500)
    wind(c, ((330, 180, -20, 1.2), (470, 120, 24, 1.0), (640, 230, -12, 1.1), (560, 330, 20, .9), (930, 210, 26, 1.0), (1130, 160, -18, 1.2), (1290, 260, 14, 1.0), (1190, 400, -28, .9), (1420, 370, 18, 1.0)))
    P(c, 'tim', 392, 965, 1.02, flip=True, mood='joy', look=(.2, -.7), near=REST, far=dict(up=62, fore=128, hand='open', side='palm'))
    P(c, 'mum', 830, 955, .84, mood='smile', look=(-.2, .5), **READ); P(c, 'nena', 1070, 965, 1.0, mood='smile', look=(-.2, -.4), **CHEST)


@scene('F13', 'Hebrews 10:24-25', 'A church family sings and listens to the Bible together.', 'Magkakasamang umaawit at nakikinig sa Biblia ang pamilya ng iglesia.', 'Nagdungan sa pag-awit ug pagpaminaw sa Biblia ang pamilya sa iglesia.')
def _(c):
    modern(c, '#ece2cc', shelf=False); 
    P(c, 'pastor', 250, 900, .74, flip=True, mood='talk', near=dict(up=0, fore=74), far=dict(up=66, fore=112, hand='open')); box(c, ((210, 930), (400, 930), (392, 668), (218, 668)), WOOD, depth=(-14, -10), outline=3.6); box(c, ((200, 672), (410, 672), (396, 640), (214, 640)), tones('#a87546'), depth=(-6, -6), outline=3.2); bible(c, 306, 646, .8)
    for n, x, y, k, a in (('lolo', 700, 850, .6, STAND), ('lola', 890, 850, .6, STAND), ('mum', 1090, 850, .6, STAND), ('mara', 1290, 850, .6, STAND), ('ben', 1450, 850, .6, STAND), ('kai', 600, 985, .7, STAND), ('nena', 770, 990, .84, STAND), ('dad', 1030, 985, .7, READ), ('tim', 1205, 990, .86, STAND), ('jo', 1390, 990, .8, STAND)):
        P(c, n, x, y, k, mood='sing' if n not in ('lolo', 'dad') else 'smile', **a)


@scene('F14', '1 Corinthians 11:23-26', 'Unleavened bread and a cup on a table beside an open Bible.', 'Tinapay na walang lebadura at isang saro sa mesa sa tabi ng bukas na Biblia.', 'Tinapay nga walay libadura ug usa ka kopa sa lamesa tupad sa abli nga Biblia.')
def _(c):
    painted(c, 'study'); slab_table(c, -160, 1700, 960, 640, '#f3ead2'); bible(c, 420, 830, 2.1); plate(c, 830, 850, 2.4, '#e2d3ae'); bread(c, 830, 858, 2.3, True); cup(c, 1160, 880, 2.6)


@scene('F15', 'Acts 1:8; Ephesians 2:10', 'A teenager shares a Bible verse with a neighbour at the gate.', 'Ibinabahagi ng tinedyer ang talata ng Biblia sa kapitbahay sa may tarangkahan.', 'Gipaambit sa tin-edyer ang bersikulo sa Biblia sa silingan duol sa ganghaan.')
def _(c):
    yard(c); gable(c, 960, 690, 1.12); palm(c, 1470, 700, 1.1); fence(c, -20, 700, 800, 96); fence(c, 1130, 1560, 800, 96); [box(c, ((x - 14, 806), (x + 14, 806), (x + 14, 676), (x - 14, 676)), WOOD, outline=2.8) for x in (712, 1118)]; [c.shape(c.ribbon([(716, y), (808, y + 52)], [9, 9]), tones('#c9a878'), blur=2, outline=2) for y in (726, 774)]; [box(c, ((722 + i * 18, 806 + i * 10), (735 + i * 18, 813 + i * 10), (735 + i * 18, 707 + i * 10), (722 + i * 18, 700 + i * 10)), tones('#c9a878'), blur=2, outline=2) for i in range(5)]  # the gate stands open
    P(c, 'mara', 560, 950, .8, flip=True, mood='talk', **READ); P(c, 'mum', 990, 950, .8, mood='smile', **CHEST); P(c, 'kai', 340, 955, .8, flip=True, mood='smile', **STAND)


@scene('L02', 'Galatians 5:22-23', 'A strong tree full of good fruit beside a stream.', 'Matibay na punong hitik sa mabuting bunga sa tabi ng batis.', 'Lig-ong kahoy nga puno sa maayong bunga tupad sa sapa.')
def _(c):
    yard(c); tree(c, 800, 900, 1.95, '#6f9152', fruited='#e0a23f')
    d = c.smooth([(-20, 960, 'c'), (400, 940), (900, 990), (1560, 930, 'c'), (1560, 1050, 'c'), (-20, 1050, 'c')]); c.shape(d, ('#6fa9b4', '#3f7480', '#b5dadb'), outline=2.6)


@scene('L03', 'Philippians 4:6-7', 'A child and grandmother thank God together at the table.', 'Magkasamang nagpapasalamat sa Dios ang bata at lola sa mesa.', 'Nagdungan sa pagpasalamat sa Dios ang bata ug lola sa lamesa.')
def _(c):
    painted(c, 'study'); P(c, 'tim', 540, 960, 1.0, flip=True, mood='pray', near=PRAY_HELD['near'], far=PRAY_HELD['far'], tilt=PRAY['tilt']); P(c, 'lola', 1040, 960, .82, mood='pray', near=PRAY_HELD['near'], far=PRAY_HELD['far'], tilt=PRAY['tilt']); table(c, 790, 985, 250, 190); bowl(c, 790, 792, 1.1, filled='#f3ead2')


@scene('L04', 'James 1:22-25', 'A youth reads the Bible and then helps carry a neighbour\'s basket.', 'Binubuhat ng kabataan ang basket ng kapitbahay matapos basahin ang Biblia.', 'Gitabangan sa batan-on pagdala ang bukag sa silingan human mabasa ang Biblia.')
def _(c):
    yard(c); gable(c, 60, 660, 1.0); tree(c, 1390, 650, 1.05, '#6f9152')
    P(c, 'kai', 600, 950, .82, flip=True, pose='walk', mood='smile', front=lambda c: basket(c, -166, -536, 1.1, fruits(*HARVEST)), **CARRY); P(c, 'lola', 1050, 950, .78, mood='joy', near=REST, far=dict(up=40, fore=96, hand='open'))


def roman_shield(c, x, y, k=1.0):
    """The great curved shield of a Roman soldier: wood and leather, a metal rim and boss."""
    m, g = tones('#a9adb0'), ('#d9a93f', '#8a5c17', '#ffe9a0')
    with c.push(x, y, k):
        d = c.smooth([(-130, -270, 'c'), (0, -300), (130, -270, 'c'), (142, 0), (130, 270, 'c'), (0, 240), (-130, 270, 'c'), (-142, 0)]); c.shape(d, tones('#9c3b2c'), depth=(-34, -8), blur=20, outline=4.4); c.stroke(c.smooth([(-118, -256, 'c'), (0, -284), (118, -256, 'c'), (129, 0), (118, 254, 'c'), (0, 225), (-118, 254, 'c'), (-129, 0)]), 4, '#d9a93f')
        for s in (-1, 1):
            for t in (-1, 1):
                c.shape(c.ribbon([(s * 34, t * 44), (s * 62, t * 120), (s * 92, t * 196)], [16, 22, 8]), g, depth=(-4, -4), blur=3, outline=2.4)
        c.shape(c.ribbon([(0, -250), (0, 206)], [13, 13]), g, depth=(-3, -3), blur=3, outline=2.4); box(c, ((-56, 56), (56, 56), (56, -56), (-56, -56)), m, outline=3.4); c.shape(c.smooth([(40 * math.cos(a * math.pi / 5), 40 * math.sin(a * math.pi / 5)) for a in range(10)]), m, depth=(-14, -12), blur=9, outline=3.2)


def roman_armour(c):
    m, g, leather = tones('#a9adb0'), ('#d9a93f', '#8a5c17', '#ffe9a0'), tones('#80502d')
    with c.push(290, 300, 1.12):  # helmet, seen from the side: bowl, brow band, cheek piece, neck guard, crest
        c.shape(c.smooth([(-104, -92, 'c'), (-116, -146), (-50, -196), (40, -200), (120, -150), (146, -60, 'c'), (104, -44), (76, -92), (20, -118), (-50, -106)]), tones('#9c3b2c'), folds=[([(-60, -186), (-52, -134)], 7), ([(-10, -196), (-6, -142)], 7), ([(44, -190), (36, -138)], 7), ([(92, -164), (76, -122)], 7)], outline=3.4)
        c.shape(c.smooth([(70, 20, 'c'), (112, 40), (150, 84, 'c'), (96, 92), (60, 70, 'c')]), m, depth=(-6, -6), outline=3.6)
        c.shape(c.smooth([(-104, 10, 'c'), (-104, -60), (-56, -122), (20, -134), (84, -104), (108, -40), (100, 44, 'c'), (40, 36), (-20, 14)]), m, depth=(-18, -14), outline=4); c.shape(c.ribbon([(-112, 6), (-40, -8), (30, 14), (102, 38)], [15, 18, 18, 14]), g, blur=3, outline=2.8)
        c.shape(c.smooth([(-10, 16, 'c'), (46, 22, 'c'), (52, 80), (26, 128), (-24, 142, 'c'), (-34, 104), (-10, 72)]), m, depth=(-8, -6), outline=3.4); c.blob(18, 40, 5, 5, '#8a5c17', 1, 0)
    with c.push(768, 330):  # breastplate with leather strips below
        for i in range(8):
            x = -128 + i * 33; box(c, ((x, 286), (x + 29, 286), (x + 27, 190), (x + 2, 190)), leather, blur=3, outline=2.6); c.blob(x + 14, 268, 4, 4, '#d9a93f', 1, 0)
        c.shape(c.smooth([(-128, -190, 'c'), (-76, -196, 'c'), (-54, -150), (0, -128), (54, -150), (76, -196, 'c'), (128, -190, 'c'), (124, -120), (152, -70), (140, 60), (130, 190, 'c'), (0, 216), (-130, 190, 'c'), (-140, 60), (-152, -70), (-124, -120)]), m, depth=(-24, -14), folds=[([(0, -110), (-2, 20), (0, 200)], 12)], outline=4)
        for s in (-1, 1):
            c.line([(s * 124, -36), (s * 82, 6), (s * 30, 4), (s * 8, -20)], [2, 7, 7, 2], m[1], .8, 2); c.line([(s * 20, 60), (s * 60, 52), (s * 92, 66)], [1, 5, 1], m[1], .7, 2); box(c, ((s * 102 - 24, -172), (s * 102 + 24, -172), (s * 102 + 24, -206), (s * 102 - 24, -206)), leather, blur=3, outline=2.8)
    c.shape(c.ribbon([(540, 726), (768, 746), (996, 726)], [44, 46, 44]), leather, outline=4); box(c, ((724, 780), (812, 780), (812, 712), (724, 712)), g, outline=3.4); box(c, ((742, 764), (794, 764), (794, 728), (742, 728)), leather, blur=3, outline=2.4); c.shape(c.ribbon([(756, 746), (816, 746)], [8, 8]), g, blur=2, outline=2)
    for x in (570, 620, 670, 866, 916, 966):
        c.blob(x, 733 + 10 * (1 - abs(x - 768) / 230), 7, 7, '#d9a93f', 1, 0)
    roman_shield(c, 1270, 380, 1.06)
    c.shape(c.smooth([(196, 852, 'c'), (450, 846, 'c'), (520, 880, 'c'), (450, 914, 'c'), (196, 908, 'c')]), tones('#c9ced0'), depth=(-5, -9), outline=3.6); c.line([(210, 880), (360, 880), (496, 880)], [2, 5, 1], '#7f8488', .8)  # short sword
    c.shape(c.smooth([(170, 836, 'c'), (204, 836), (210, 880), (204, 924), (170, 924, 'c')]), tones('#a87546'), blur=4, outline=3.4); c.shape(c.ribbon([(174, 880), (96, 880)], [32, 30]), tones('#e6d6b0'), blur=4, outline=3.2); [c.line([(x, 866), (x, 894)], [3, 3], INK, .6) for x in (116, 134, 152)]; c.shape(c.smooth([(78 + 28 * math.cos(a * math.pi / 4), 880 + 28 * math.sin(a * math.pi / 4)) for a in range(8)]), tones('#a87546'), blur=5, outline=3.4)
    for x in (900, 1170):  # soldier's sandals: a thick sole, open straps, laces round the ankle
        with c.push(x, 962, 1.06):
            c.shape(c.smooth([(118, -170, 'c'), (190, -172, 'c'), (194, -110), (196, -20, 'c'), (100, -20, 'c'), (112, -80)]), ('#5e3a20', '#3a2212', '#7a5030'), depth=(-6, -6), outline=2.8)
            for a, b in (((112, -150), (194, -154)), ((112, -116), (195, -122)), ((108, -82), (195, -90)), ((92, -52), (195, -58)), ((56, -14), (100, -62)), ((24, -12), (72, -44)), ((-2, -14), (38, -30))):
                c.shape(c.ribbon([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3), b], [13, 13, 13]), leather, depth=(-2, -3), blur=2, outline=2.2)
            c.shape(c.ribbon([(18, -26), (62, -50), (108, -84)], [12, 13, 12]), leather, depth=(-2, -3), blur=2, outline=2.2); c.shape(c.smooth([(-16, -14, 'c'), (90, -12), (200, -14, 'c'), (202, 4, 'c'), (-10, 4, 'c')]), tones('#43260f'), blur=3, outline=2.8)
            for q in range(7):
                c.blob(6 + q * 30, 5, 4, 3, '#a9adb0', 1, 0)


@scene('L05', 'Ephesians 6:13-17', 'Helmet, breastplate, belt, shield, sword and shoes: the armour Paul used as a picture.', 'Turbante, baluti, sinturon, kalasag, tabak at sapatos: ang baluting ginamit ni Pablo na larawan.', 'Helmet, taming sa dughan, bakos, taming, espada ug sapatos: ang hinagiban nga gigamit ni Pablo nga hulagway.')
def _(c):
    wash(c, '#e9d9b8', '#c9a878'); roman_armour(c)


@scene('L06', '2 Corinthians 9:7', 'Children pack food in a box to share with a family.', 'Naglalagay ng pagkain sa kahon ang mga bata upang ibahagi sa isang pamilya.', 'Nagbutang og pagkaon sa kahon ang mga bata aron ipaambit sa usa ka pamilya.')
def _(c):
    modern(c); table(c, 768, 950, 620, 210); box(c, ((620, 746), (910, 746), (920, 610), (610, 610)), tones('#c99a5f'), depth=(-14, -10), outline=3.8)
    [fruit(c, x, 600 - (i % 2) * 14, 30, k, True) for i, (x, k) in enumerate(((655, '#d9a93f'), (715, '#8fa04e'), (775, '#d9833f'), (838, '#c9503f'), (885, '#d9b65a')))]
    box(c, ((610, 650), (920, 650), (920, 612), (610, 612)), tones('#b98a50'), outline=3); bread(c, 1000, 742, 1.0); P(c, 'jo', 440, 960, 1.0, flip=True, mood='joy', near=REST, far=dict(up=60, fore=100)); P(c, 'nena', 1130, 960, 1.05, mood='smile', near=REST, far=dict(up=70, fore=110)); P(c, 'mum', 1340, 930, .78, mood='smile', **CHEST)


@scene('L07', '1 Peter 4:10', 'Young people and adults clean and fix a church room together.', 'Magkakasamang naglilinis at nag-aayos ng silid ng iglesia ang mga kabataan at matatanda.', 'Nagtinabangay ang mga batan-on ug hamtong sa pagpanglimpyo ug pag-ayo sa lawak sa iglesia.')
def _(c):
    modern(c, '#ece2cc')

    def broom(c):
        c.shape(c.ribbon([(0, -300), (0, 250)], [11, 11]), WOOD, blur=2, outline=2.4); c.shape(c.smooth([(-18, 240, 'c'), (18, 240, 'c'), (50, 350, 'c'), (-50, 350, 'c')]), tones('#d9b45a'), folds=[([(-10, 250), (-22, 340)], 5), ([(10, 250), (22, 340)], 5)], outline=2.6)
    P(c, 'kai', 380, 950, .82, flip=True, mood='smile', near=REST, far=dict(up=20, fore=70, hand='grip', under=held(broom))); seat(c, 780, 950, 1.0, 'chair'); P(c, 'lolo', 1010, 950, .78, mood='calm', look=(-.3, .6), near=REST, far=dict(up=44, fore=56, hand='rest')); P(c, 'jo', 1300, 950, .8, mood='smile', front=lambda c: [box(c, ((-240, -500 - i * 26), (-90, -500 - i * 26), (-90, -526 - i * 26), (-240, -526 - i * 26)), tones(k), depth=(-4, -4), blur=3, outline=2.4) for i, k in enumerate(('#8c3b34', '#3f6f8a', '#5f7f4a'))], near=dict(to=(-96, -508), bend=-1, hand='rest', ha=96), far=dict(to=(-130, -496), bend=-1, hand='rest', ha=96))


@scene('L09', 'Romans 11:17-24', 'An old olive tree with grafted branches.', 'Matandang puno ng olibo na may mga isinugpong na sanga.', 'Karaan nga kahoy nga olibo nga may gisumpay nga mga sanga.')
def _(c):
    painted(c, 'hill'); c.fill(c.smooth([(760, 960), (1100, 900), (1400, 960), (1100, 1010)]), '#8a5c34', .3, 16); tree(c, 1080, 950, 1.75, '#7f8f5a')
    new = tones('#a87546'); c.shape(c.ribbon([(1080, 762), (1112, 716), (1200, 634), (1330, 560)], [5, 34, 26, 11]), new, depth=(-6, -6), outline=3.2); c.shape(c.ribbon([(1210, 624), (1270, 650), (1330, 656)], [16, 12, 6]), new, depth=(-3, -3), blur=3, outline=2.6)
    for i in range(5):  # the graft is bound with cord
        c.shape(c.ribbon([(1096 + i * 11, 706 - i * 12), (1122 + i * 11, 738 - i * 12)], [8, 8]), tones('#d9bd8a'), blur=2, depth=(-2, -2), outline=2)

    def leaf(x, y, a, r=46):
        u, v = math.cos(a), math.sin(a); c.shape(c.smooth([(x, y, 'c'), (x + u * r * .5 - v * 11, y + v * r * .5 + u * 11), (x + u * r, y + v * r, 'c'), (x + u * r * .5 + v * 11, y + v * r * .5 - u * 11)]), tones('#9fb86a'), depth=(-3, -3), blur=3, outline=1.8)
    for i in range(9):  # leaves on both sides of the twig
        q = i / 8; x, y = 1200 + 130 * q, 634 - 74 * q
        leaf(x, y, -1.5 + q * .5); leaf(x, y, .75 - q * .4)
        if i < 6:
            x, y = 1230 + 100 * i / 5, 634 + 22 * i / 5; leaf(x, y, -.7, 38); leaf(x, y, .95, 38)
    leaf(1330, 560, -.5); leaf(1330, 656, .1)


@scene('L11', 'Isaiah 11:6-9', 'A wolf, a lamb, a lion and a calf rest together near a little child.', 'Magkakasamang namamahinga ang lobo, kordero, leon at guya malapit sa munting bata.', 'Nagdungan sa pagpahulay ang lobo, nating karnero, leyon ug nating baka duol sa gamayng bata.')
def _(c):
    painted(c, 'pasture'); beast(c, 1160, 880, 1.2, 'lion'); beast(c, 1390, 985, .62, 'ox', look='calf'); P(c, dict(CAST['b1'], age=4), 800, 965, .82, mood='joy', near=REST, far=REST); sheep(c, 590, 985, .36)
    w = tones('#8a8a88'); c.push(215, 940, 1.1, flip=True)
    for x in (-40, 104, -66, 84):
        far = x in (-40, 104); t = (mix(w[0], w[1], .5), w[1], w[0]) if far else w; y = -10 if far else 0
        c.shape(c.ribbon([(x, -80), (x + (8 if x > 50 else 2), -44), (x, y - 6)], [34, 24, 17]), t, depth=(-4, -3), blur=4, outline=2.8); c.shape(c.smooth([(x - 24, y + 4), (x - 21, y - 10), (x + 4, y - 14), (x + 11, y + 4)]), t, depth=(-3, -3), blur=3, outline=2.4); [c.line([(x - 17 + q * 8, y - 7), (x - 18 + q * 8, y + 2)], [1, 1.8], INK, .7) for q in range(2)]
    c.shape(c.smooth(bumpy([(92, -136), (134, -138), (176, -96), (190, -40), (168, -46), (138, -90), (104, -100)], 4, 14, c.rng)), w, outline=2.8); c.shape(c.smooth([(-90, -150), (0, -162), (96, -146), (112, -90), (70, -58), (-60, -56), (-104, -96)]), w, depth=(-14, -16), outline=3.2)
    c.shape(c.smooth([(-60, -190), (-84, -236, 'c'), (-104, -206), (-128, -240, 'c'), (-140, -196), (-168, -168), (-220, -150), (-216, -128), (-150, -122), (-84, -110), (-60, -140)]), w, depth=(-10, -10), outline=3.2); c.blob(-52, -140, 34, 30, w[0], 1, 8); c.blob(-216, -146, 9, 8, '#241c17', 1, 0); c.blob(-142, -178, 6, 6, '#1c0e07', 1, 0); c.line([(-212, -130), (-184, -128), (-160, -136)], [1, 3.4, 1]); c.m.pop()


@scene('L12', 'Revelation 20:12; 2 Corinthians 5:10', 'Open books lie before a great white throne; no person is drawn on it.', 'Bukas na mga aklat sa harap ng malaking puting luklukan; walang iginuhit na nakaupo.', 'Abli nga mga basahon atubangan sa dakong puti nga trono; walay gidrowing nga naglingkod.')
def _(c):
    wash(c, '#a9bccb', '#f7eed6'); glow(c, 768, 360, 620, '#fffbe6', .95)
    for i in range(5):
        box(c, ((300 - i * 50, 780 + i * 46), (1236 + i * 50, 780 + i * 46), (1236 + i * 50, 734 + i * 46), (300 - i * 50, 734 + i * 46)), tones('#ece4d0'), depth=(-8, -10), outline=2.8)
    w = tones('#f7f2e4'); c.shape(c.smooth([(570, 740, 'c'), (580, 200), (768, 110), (956, 200), (966, 740, 'c')]), w, depth=(-20, -14), outline=3.6); c.shape(c.smooth([(640, 560, 'c'), (646, 240), (768, 180), (890, 240), (896, 560, 'c')]), tones('#e2d8bf'), depth=(-12, -10), outline=2.8); box(c, ((540, 740), (996, 740), (996, 560), (540, 560)), w, depth=(-16, -14), outline=3.6)
    for x in (540, 930):
        box(c, ((x, 570), (x + 66, 570), (x + 66, 450), (x, 450)), w, outline=3.2)
    bible(c, 470, 930, 1.8, -4); bible(c, 1070, 930, 1.8, 4, color='#7a4a2e')


@scene('L13', 'Revelation 22:1-5', 'A clear river and the tree of life, with bright light over the land.', 'Malinaw na ilog at ang punungkahoy ng buhay, na may maliwanag na ilaw sa lupain.', 'Tin-aw nga suba ug ang kahoy sa kinabuhi, nga may hayag nga suga sa yuta.')
def _(c):
    land(c, sky=('#f7e3b0', '#fffbe6'), hills=('#b5cf9a', '#9fbf80', '#a9c276'), ground=('#a9c270', '#86a356'), tufts=26, rocks=0, clouds=0, path=False); glow(c, 768, 330, 620, '#fffbe0', .95)
    d = c.smooth([(720, 480, 'c'), (816, 480, 'c'), (860, 640), (1060, 1040, 'c'), (420, 1040, 'c'), (680, 640)]); c.shape(d, ('#9fd3dc', '#5fa0b0', '#f0fbfb'), outline=2.6)
    with c.clip(d):
        for i in range(40):
            y = c.rng.uniform(500, 1020); w = (y - 440) * .5; x = 768 + c.rng.uniform(-w, w); c.line([(x, y), (x + 30, y - 4), (x + 60, y)], [.5, 4, .5], '#ffffff', .8)
    for x, k in ((330, 1.75), (1230, 1.75)):
        tree(c, x, 860, k, '#6fa05a', fruited='#e6b04a')


@scene('R01', '1 Corinthians 15:33', 'Three friends talk and read together under a tree.', 'Tatlong magkakaibigan ang nag-uusap at nagbabasa sa ilalim ng puno.', 'Tulo ka managhigala nagsultihanay ug nagbasa ubos sa kahoy.')
def _(c):
    yard(c); tree(c, 640, 780, 2.0, '#6f9152'); P(c, 'kai', 380, 960, .84, flip=True, mood='talk', near=REST, far=dict(up=24, fore=84, hand='open')); P(c, 'mara', 860, 965, .82, mood='smile', **READ); P(c, 'jo', 1160, 960, .84, mood='joy', **STAND)


@scene('R03', 'Ephesians 4:29', 'A teenager stops and thinks before sending a message on a phone.', 'Nag-iisip muna ang tinedyer bago magpadala ng mensahe sa telepono.', 'Naghunahuna una ang tin-edyer sa dili pa magpadala og mensahe sa telepono.')
def _(c):
    painted(c, 'study')

    def phone(c):
      with c.push(0, 10, .74):
        c.shape(c.smooth([(-30, 34, 'c'), (30, 34, 'c'), (30, -80, 'c'), (-30, -80, 'c')]), ('#3a3f46', '#1c2024', '#6b727a'), depth=(-4, -4), blur=3, outline=2.4); c.fill('M-23 -70 L23 -70 L23 22 L-23 22 Z', '#dcebf0'); [c.fill(f'M{a} {b} h{w} v14 h-{w} Z', k) for a, b, w, k in ((-18, -62, 26, '#9fc3cf'), (-6, -40, 24, '#e6c88a'), (-18, -18, 30, '#9fc3cf'))]
    P(c, 'kai', 820, 1000, 1.0, mood='calm', look=(-.3, .8), near=REST, far=dict(up=30, fore=118, hand='grip', under=held(phone)))


@scene('R04', 'Ephesians 6:1-3', 'A son helps his mother wash the dishes.', 'Tinutulungan ng anak ang kanyang ina sa paghuhugas ng pinggan.', 'Gitabangan sa anak ang iyang inahan sa paghugas sa mga plato.')
def _(c):
    modern(c, shelf=False); P(c, 'mum', 500, 900, .82, flip=True, mood='smile', near=dict(up=20, fore=50), far=dict(up=36, fore=62)); P(c, 'kai', 1040, 910, .86, mood='smile', front=lambda c: c.shape(c.smooth([(-170 + 62 * math.cos(a * math.pi / 5), -560 + 62 * math.sin(a * math.pi / 5)) for a in range(10)]), tones('#f3f0e6'), depth=(-8, -6), outline=3), near=dict(to=(-104, -560), bend=-1, hand='grip', ha=96), far=dict(to=(-200, -540), bend=-1, hand='grip', ha=96))
    box(c, ((560, 1040), (980, 1040), (980, 740), (560, 740)), tones('#b98a5a'), depth=(-16, -12), outline=3.6); box(c, ((540, 750), (1000, 750), (980, 712), (560, 712)), tones('#e6dcc4'), depth=(-6, -8), outline=3.2); bowl(c, 720, 728, 1.6, '#8fb0b8', '#e6f3f0')
    for i in range(3):
        c.shape(c.smooth([(870 + i * 26 + 20 * math.cos(a * math.pi / 4), 680 + 40 * math.sin(a * math.pi / 4)) for a in range(8)]), tones('#f3f0e6'), depth=(-5, -4), blur=4, outline=2.4)


@scene('R05', '1 Timothy 6:6-8', 'A family is thankful for a simple meal.', 'Nagpapasalamat ang pamilya sa simpleng pagkain.', 'Nagpasalamat ang pamilya sa yano nga pagkaon.')
def _(c):
    modern(c); 
    for n, x, k, f in (('dad', 380, .84, True), ('jo', 620, 1.0, True), ('nena', 920, 1.06, False), ('mum', 1150, .84, False)):
        P(c, n, x, 940, k, flip=f, **(PRAY_HELD if n in ('jo', 'mum') else PRAY))
    table(c, 768, 1040, 900, 220, cloth='#f3ead2'); bowl(c, 620, 818, 1.3, filled='#f7f3e6'); bowl(c, 900, 818, 1.1, filled='#8fa04e'); plate(c, 762, 822, 1.0); fishy(c, 762, 812, .8); cup(c, 1040, 818, .9, '#a5cfd2')


@scene('R06', 'Colossians 3:23', 'A teacher helps students with honest work in class.', 'Tinutulungan ng guro ang mga mag-aaral sa tapat na gawain sa klase.', 'Gitabangan sa magtutudlo ang mga estudyante sa matinud-anong buhat sa klase.')
def _(c):
    painted(c, 'class'); P(c, 'ana', 330, 900, .78, flip=True, mood='talk', near=REST, far=dict(up=60, fore=104, hand='open'))
    for n, x in (('kai', 760), ('mara', 1080), ('jo', 1390)):
        seat(c, x, 960, .78, 'chair'); P(c, n, x, 960, .78, pose='sit', mood='smile', near=dict(up=22, fore=80), far=dict(up=22, fore=88) if n == 'jo' else dict(up=8, fore=74)); table(c, x - 130, 975, 190, 215); box(c, ((x - 190, 758), (x - 80, 758), (x - 96, 744), (x - 176, 744)), tones('#fbf7ea'), depth=(-3, -3), blur=3, outline=2.4)


@scene('R07', '1 Peter 3:15', 'Two students talk kindly, and one answers with an open Bible.', 'Magiliw na nag-uusap ang dalawang mag-aaral, at sumasagot ang isa gamit ang bukas na Biblia.', 'Malulotong nag-istorya ang duha ka estudyante, ug ang usa mitubag gamit ang abli nga Biblia.')
def _(c):
    painted(c, 'class'); P(c, 'mara', 520, 950, .84, flip=True, mood='talk', **READ); P(c, 'kai', 1020, 950, .86, mood='calm', near=REST, far=dict(up=44, fore=100, hand='open'))


@scene('R08', 'Romans 8:28-39', 'A friend sits quietly beside someone who is sad.', 'Tahimik na nakaupo ang kaibigan sa tabi ng taong malungkot.', 'Hilom nga naglingkod ang higala tupad sa tawo nga naguol.')
def _(c):
    yard(c); tint(c, '#d9d3c0', .5); tree(c, 1290, 700, 1.4, '#7d9560'); box(c, ((420, 780), (1080, 780), (1080, 740), (420, 740)), WOOD, depth=(-8, -8), outline=3.4); [box(c, ((x, 930), (x + 34, 930), (x + 34, 780), (x, 780)), WOOD, outline=3.2) for x in (470, 1000)]
    P(c, 'kai', 600, 940, .8, flip=True, pose='sit', mood='sad', tilt=-10, look=(0, 1), **LAP); P(c, 'lolo', 900, 940, .82, pose='sit', mood='calm', near=dict(up=14, fore=66), far=dict(to=toward('lolo', 900, 940, .82, 716, 590, 'sit'), bend=-1, hand='rest', ha=100))


@scene('R09', 'Psalm 101:3; Philippians 4:8', 'A youth puts the phone face down and opens the Bible.', 'Inilapag ng kabataan ang telepono at binuksan ang Biblia.', 'Gibutang sa batan-on ang telepono ug giablihan ang Biblia.')
def _(c):
    painted(c, 'study'); me = ('mara', 850, 1160, .94); at = lambda x, y: toward(*me, x, y, 'stand', 14)
    slab_table(c, 60, 1480, 940, 660); P(c, *me, mood='smile', look=(-.3, .8), lean=14, shadow=False, only='far', far=dict(to=at(610, 716), bend=-1, hand='rest', ha=60))
    with c.clip('M0 0 H1536 V662 H0 Z'):
        P(c, *me, mood='smile', look=(-.3, .8), lean=14, shadow=False, near=dict(hidden=True), far=dict(hidden=True))
    P(c, *me, lean=14, shadow=False, only='far', far=dict(to=at(610, 716), bend=-1, hand='rest', ha=60)); bible(c, 670, 770, 1.7); P(c, *me, lean=14, shadow=False, only='near', near=dict(to=at(806, 716), bend=-1, hand='rest', ha=70))
    box(c, ((1080, 830), (1190, 830), (1172, 796), (1094, 796)), ('#3a3f46', '#1c2024', '#6b727a'), depth=(-3, -3), blur=3, outline=2.8)


@scene('R10', 'Genesis 2:24', 'A husband and wife walk with their grandchildren.', 'Naglalakad ang mag-asawa kasama ang kanilang mga apo.', 'Naglakaw ang magtiayon uban sa ilang mga apo.')
def _(c):
    yard(c); gable(c, 1090, 650, .95); tree(c, 200, 660, 1.2, '#6f9152'); P(c, 'lolo', 660, 950, .8, pose='walk', mood='smile', **STAND); P(c, 'lola', 880, 950, .78, pose='walk', mood='smile', **STAND); P(c, 'tim', 440, 965, .86, pose='walk', mood='joy', **STAND); P(c, 'nena', 1090, 965, .84, pose='walk', mood='joy', **STAND)


@scene('R11', '1 Corinthians 10:13; Proverbs 3:5-6', 'A youth stops where the road divides and chooses the good way.', 'Huminto ang kabataan sa sangang-daan at pinili ang mabuting daan.', 'Mihunong ang batan-on sa sanga sa dalan ug gipili ang maayong dalan.')
def _(c):
    yard(c)
    for q in ([(640, 1040, 'c'), (680, 860), (520, 720), (280, 560, 'c'), (330, 550, 'c'), (640, 700), (800, 800), (900, 1040, 'c')], [(820, 1040, 'c'), (740, 800), (980, 680), (1220, 550, 'c'), (1270, 560, 'c'), (1080, 710), (880, 850), (900, 1040, 'c')]):
        c.fill(c.smooth(q), '#e6cfa0', 1, 4)
    glow(c, 300, 450, 260, '#fff0b0', .9); c.fill('M1000 0 L1560 0 L1560 640 L1080 640 Z', '#5a6470', .35, 60); [bush(c, x, y, k, '#6b6f4c') for x, y, k in ((1100, 640, .9), (1330, 640, 1.2), (1240, 740, 1.1), (1420, 760, 1.4))]
    [rock(c, x, y, k, '#8f8a80') for x, y, k in ((1090, 720, .5), (1180, 650, .4), (1000, 760, .5))]
    P(c, 'kai', 770, 975, .8, mood='calm', look=(-.6, -.3), near=REST, far=dict(up=30, fore=70))


@scene('R12', 'Galatians 6:1-2; James 5:16', 'A young man tells the truth and asks for help. An adult he trusts and a counsellor listen, with an open Bible on the table.', 'Nagsasabi ng totoo at humihingi ng tulong ang isang binata. Nakikinig ang isang nakatatandang pinagkakatiwalaan niya at isang tagapayo, at may bukas na Biblia sa mesa.', 'Nagsulti sa tinuod ug nangayo og tabang ang usa ka batan-ong lalaki. Naminaw ang usa ka hamtong nga iyang gisaligan ug usa ka magtatambag, ug adunay abli nga Biblia sa lamesa.')
def _(c):
    painted(c, 'study')
    for n, x, flip in (('dad', 330, True), ('kai', 640, True), ('ana', 1210, False)):
        with c.push(x, 950, 1, flip=flip):
            seat(c, 0, 0, .84, 'chair')
    P(c, 'kai', 640, 950, .84, flip=True, pose='sit', mood='talk', tilt=-7, look=(0, .3), **LAP)
    P(c, 'dad', 330, 950, .84, flip=True, pose='sit', mood='calm', near=dict(up=14, fore=66), far=dict(to=toward('dad', 330, 950, .84, 548, 552, 'sit', flip=True), bend=-1, hand='rest', ha=80, side='back', laid=True))
    P(c, 'ana', 1210, 950, .84, pose='sit', mood='calm', look=(0, .1), **LAP)
    table(c, 925, 985, 290, 170); bible(c, 900, 800, 1.0); cup(c, 1022, 812, .7, '#a5cfd2')


@scene('R13', 'Daniel 1:8-16', 'Young Daniel politely refuses the king\'s food and asks for vegetables and water.', 'Magalang na tumatanggi ang batang si Daniel sa pagkain ng hari at humihingi ng gulay at tubig.', 'Matinahurong mibalibad ang batan-ong si Daniel sa pagkaon sa hari ug nangayo og utanon ug tubig.')
def _(c):
    hall(c, '#dcc08c', drape='#4b5f8a'); P(c, 'danielboy', 520, 930, .82, flip=True, mood='talk', near=REST, far=dict(up=50, fore=112, hand='open')); P(c, 'm5', 330, 920, .72, flip=True, mood='calm', **STAND); P(c, 'm4', 1130, 930, .76, mood='worry', near=REST, far=dict(up=36, fore=84)); table(c, 830, 950, 320, 190); bowl(c, 760, 758, 1.1, '#d9a93f', '#9c4a2a'); cup(c, 850, 758, 1.0); bread(c, 930, 758, .9)


@scene('R14', '1 Kings 19:4-8', 'Tired Elijah rests under a juniper tree with bread and water beside him.', 'Namamahinga ang pagod na si Elias sa ilalim ng punong enebro, may tinapay at tubig sa tabi.', 'Nagpahulay ang gikapoy nga si Elias ubos sa kahoyng enebro, may tinapay ug tubig sa kiliran.')
def _(c):
    painted(c, 'horeb'); tree(c, 960, 860, 1.7, '#77834b'); P(c, 'elijah', 860, 960, .84, pose='floor', mood='sad', tilt=-12, look=(0, 1), near=dict(up=14, fore=60), far=dict(up=24, fore=70)); bread(c, 480, 975, 1.2, True); jar(c, 380, 980, .7)


@scene('R18', 'Ephesians 4:32', 'Two friends forgive each other and shake hands.', 'Nagpapatawaran at nagkakamayan ang dalawang magkaibigan.', 'Nagpasayloay ug naglamano ang duha ka managhigala.')
def _(c):
    yard(c); tree(c, 1330, 660, 1.2, '#6f9152'); gable(c, 60, 650, .95)
    a, b = ('ben', 960, 950, .84), ('kai', 580, 950, .84)  # right hands: palm against palm, fingers closed round the other's hand
    P(c, 'ben', *a[1:], mood='smile', near=REST, far=dict(to=toward(*a, 802, 488), bend=-1, hand='rest', ha=96)); P(c, 'kai', *b[1:], flip=True, mood='smile', near=REST, far=dict(to=toward(*b, 738, 488, flip=True), bend=-1, hand='grip', ha=88))


@scene('R19', 'Titus 2:1; 1 Timothy 4:13-16', 'A teacher explains the Bible to a small group of youth.', 'Ipinaliliwanag ng guro ang Biblia sa maliit na grupo ng kabataan.', 'Gipatin-aw sa magtutudlo ang Biblia sa gamayng grupo sa mga batan-on.')
def _(c):
    painted(c, 'study'); P(c, 'pastor', 330, 930, .82, flip=True, mood='talk', **READ)
    for n, x in (('jo', 800), ('mara', 1080), ('kai', 1360)):
        seat(c, x, 960, .82, 'chair'); P(c, n, x, 960, .82, pose='sit', mood='smile', **LAP)
