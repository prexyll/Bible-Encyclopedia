"""Foundations, Living and Hope, Real Life. Modern scenes use the same cast in every lesson."""
import math

from cast import CAST
from paint import INK, mix, tones
from people import CHEST, GIVE, HOLD, POINT, PRAISE, PRAY, PRAY_HELD, REST, TALK, TEACH, WELCOME, WOOD, held, person, spear, staff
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
    yard(c); tree(c, 210, 680, 1.25, '#6f9152'); palm(c, 1370, 640, 1.0); P(c, 'nena', 520, 950, 1.05, flip=True, mood='joy', near=REST, far=dict(up=60, fore=136, hand='open')); P(c, 'tim', 990, 950, 1.05, mood='joy', near=REST, far=dict(up=60, fore=136, hand='open'))
    for i in range(40):
        x, y = c.rng.uniform(40, 1500), c.rng.uniform(880, 1010)
        c.line([(x, y), (x, y - 24)], [2.6, 2], '#5d7a3c'); [c.blob(x + 7 * math.cos(a * 1.26), y - 28 + 7 * math.sin(a * 1.26), 5, 5, ['#e8a0a0', '#f4e08a', '#f5f0e4', '#b59ad0'][i % 4], 1, 0) for a in range(5)]
    bird(c, 1120, 270, .9, '#d98f5a'); bird(c, 430, 220, .7, '#8fb0c0', True)


@scene('F04', 'Romans 3:23', 'A child looks sorry beside a broken pot while a parent comes near.', 'Nagsisisi ang bata sa tabi ng basag na paso habang lumalapit ang magulang.', 'Nagmahay ang bata tupad sa nabuak nga kolon samtang nagpaduol ang ginikanan.')
def _(c):
    modern(c); P(c, 'tim', 620, 940, .96, flip=True, mood='sad', tilt=-10, look=(0, 1), **CHEST); P(c, 'mum', 1060, 940, .78, mood='calm', near=REST, far=dict(up=36, fore=84, hand='open'))
    t = tones('#b8693f')
    for q in ([(300, 960), (330, 900), (380, 890), (400, 950)], [(420, 975), (440, 930), (500, 945), (480, 985)], [(250, 990), (280, 965), (320, 985)], [(510, 1000), (530, 975), (560, 996)]):
        c.shape(c.smooth([(*a, 'c') for a in q]), t, depth=(-6, -6), blur=6, outline=2.8)
    tuft(c, 370, 965, 1.2, n=7); c.fill(c.smooth([(330, 985), (400, 966), (470, 996), (390, 1006)]), '#6d4a2e', .9, 3)


@scene('F06', 'John 1:14', 'Jesus walks and talks with ordinary people in a village.', 'Lumalakad at nakikipag-usap si Jesus sa mga karaniwang tao sa nayon.', 'Naglakaw ug nakigsulti si Jesus sa mga yanong tawo sa baryo.')
def _(c):
    land(c); village(c, 560, .75, 5); P(c, 'jesus', 760, 950, .8, mood='smile', near=REST, far=dict(up=50, fore=100, hand='open')); P(c, 'w1', 480, 950, .7, flip=True, mood='smile', **CHEST); P(c, 'b1', 330, 960, .8, flip=True, mood='joy', **STAND); P(c, 'm1', 1030, 945, .72, mood='smile', **STAND); P(c, 'm4', 1220, 950, .7, mood='calm', near=REST, far=dict(up=20, fore=84, hand='grip', under=staff())); P(c, 'g1', 1370, 965, .8, mood='smile', **STAND)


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
    yard(c); house(c, 980, 640, 360, 230, '#e6d3b0'); tree(c, 230, 660, 1.2, '#6f9152'); P(c, 'nena', 560, 960, .92, pose='walk', mood='joy', look=(.3, -.8), near=dict(to=(140, -560), bend=1, hand='rest', ha=-70), far=REST); P(c, 'dad', 850, 950, .8, pose='walk', mood='smile', look=(-.3, .8), near=REST, far=dict(up=26, fore=40, hand='grip', side='back'))


@scene('F13', 'Hebrews 10:24-25', 'A church family sings and listens to the Bible together.', 'Magkakasamang umaawit at nakikinig sa Biblia ang pamilya ng iglesia.', 'Nagdungan sa pag-awit ug pagpaminaw sa Biblia ang pamilya sa iglesia.')
def _(c):
    modern(c, '#ece2cc', shelf=False); 
    box(c, ((150, 900), (340, 900), (330, 640), (160, 640)), WOOD, depth=(-14, -10), outline=3.6)
    P(c, 'pastor', 300, 900, .72, flip=True, mood='talk', near=REST, far=dict(up=58, fore=108, hand='open')); box(c, ((130, 916), (290, 916), (276, 660), (144, 660)), WOOD, depth=(-12, -10), outline=3.6); bible(c, 210, 650, .8)
    for n, x, y, k, a in (('lolo', 720, 860, .6, STAND), ('lola', 860, 860, .6, STAND), ('mum', 1010, 860, .6, STAND), ('mara', 1160, 860, .6, STAND), ('ben', 1320, 860, .6, STAND), ('kai', 640, 985, .7, STAND), ('nena', 800, 990, .84, STAND), ('dad', 1010, 985, .7, READ), ('tim', 1210, 990, .86, STAND), ('jo', 1390, 990, .8, STAND)):
        P(c, n, x, y, k, mood='sing' if n not in ('lolo', 'dad') else 'smile', **a)


@scene('F14', '1 Corinthians 11:23-26', 'Unleavened bread and a cup on a table beside an open Bible.', 'Tinapay na walang lebadura at isang saro sa mesa sa tabi ng bukas na Biblia.', 'Tinapay nga walay libadura ug usa ka kopa sa lamesa tupad sa abli nga Biblia.')
def _(c):
    painted(c, 'study'); table(c, 768, 1040, 1500, 330, cloth='#f3ead2'); bible(c, 430, 660, 2.3); bread(c, 800, 690, 2.6, True); cup(c, 1130, 690, 3.0)


@scene('F15', 'Acts 1:8; Ephesians 2:10', 'A teenager shares a Bible verse with a neighbour at the gate.', 'Ibinabahagi ng tinedyer ang talata ng Biblia sa kapitbahay sa may tarangkahan.', 'Gipaambit sa tin-edyer ang bersikulo sa Biblia sa silingan duol sa ganghaan.')
def _(c):
    yard(c); house(c, 930, 680, 420, 280, '#e2d0b0'); palm(c, 1440, 700, 1.1); P(c, 'mara', 560, 950, .8, flip=True, mood='talk', **READ); P(c, 'mum', 990, 950, .8, mood='smile', **CHEST); P(c, 'kai', 340, 955, .8, flip=True, mood='smile', **STAND)


@scene('L02', 'Galatians 5:22-23', 'A strong tree full of good fruit beside a stream.', 'Matibay na punong hitik sa mabuting bunga sa tabi ng batis.', 'Lig-ong kahoy nga puno sa maayong bunga tupad sa sapa.')
def _(c):
    yard(c); tree(c, 800, 900, 2.35, '#6f9152')
    for x, y in ((600, 330), (700, 250), (820, 300), (930, 240), (1020, 340), (690, 400), (900, 400), (560, 440), (1060, 450)):
        c.shape(c.smooth([(x + 24 * math.cos(a * math.pi / 4), y + 26 * math.sin(a * math.pi / 4)) for a in range(8)]), tones('#e0a23f'), depth=(-7, -7), blur=6, outline=2.6); c.line([(x, y - 24), (x + 5, y - 36)], [4, 3], '#5e3a1c')
    d = c.smooth([(-20, 960, 'c'), (400, 940), (900, 990), (1560, 930, 'c'), (1560, 1050, 'c'), (-20, 1050, 'c')]); c.shape(d, ('#6fa9b4', '#3f7480', '#b5dadb'), outline=2.6)


@scene('L03', 'Philippians 4:6-7', 'A child and grandmother thank God together at the table.', 'Magkasamang nagpapasalamat sa Dios ang bata at lola sa mesa.', 'Nagdungan sa pagpasalamat sa Dios ang bata ug lola sa lamesa.')
def _(c):
    painted(c, 'study'); P(c, 'tim', 540, 960, 1.0, flip=True, mood='pray', near=PRAY_HELD['near'], far=PRAY_HELD['far'], tilt=PRAY['tilt']); P(c, 'lola', 1040, 960, .82, mood='pray', near=PRAY_HELD['near'], far=PRAY_HELD['far'], tilt=PRAY['tilt']); table(c, 790, 985, 250, 190); bowl(c, 790, 792, 1.1, filled='#f3ead2')


@scene('L04', 'James 1:22-25', 'A youth reads the Bible and then helps carry a neighbour\'s basket.', 'Binubuhat ng kabataan ang basket ng kapitbahay matapos basahin ang Biblia.', 'Gitabangan sa batan-on pagdala ang bukag sa silingan human mabasa ang Biblia.')
def _(c):
    yard(c); house(c, 80, 660, 380, 250, '#e2d0b0'); tree(c, 1390, 650, 1.05, '#6f9152')
    fruit = lambda c: [c.blob(q, -66, 17, 15, k, 1, 1) for q, k in ((-44, '#d9a93f'), (-14, '#8fa04e'), (18, '#d9833f'), (46, '#d9b65a'))]
    P(c, 'kai', 600, 950, .82, flip=True, pose='walk', mood='smile', front=lambda c: basket(c, -168, -470, 1.0, fruit), near=dict(to=(-110, -490), bend=-1, hand='grip', ha=96), far=dict(to=(-200, -480), bend=-1, hand='grip', ha=96)); P(c, 'lola', 1050, 950, .78, mood='joy', near=REST, far=dict(up=40, fore=96, hand='open'))


@scene('L05', 'Ephesians 6:13-17', 'Helmet, breastplate, belt, shield, sword and shoes: the armour Paul used as a picture.', 'Turbante, baluti, sinturon, kalasag, tabak at sapatos: ang baluting ginamit ni Pablo na larawan.', 'Helmet, taming sa dughan, bakos, taming, espada ug sapatos: ang hinagiban nga gigamit ni Pablo nga hulagway.')
def _(c):
    wash(c, '#e9d9b8', '#c9a878'); m, g = tones('#a9adb0'), ('#d9a93f', '#8a5c17', '#ffe9a0')
    c.shape(c.smooth([(170, 330), (180, 200), (290, 130), (400, 200), (410, 330, 'c'), (350, 320), (350, 420, 'c'), (300, 400), (230, 420, 'c'), (220, 330)]), m, depth=(-14, -10), outline=4); c.shape(c.ribbon([(176, 190), (230, 120), (300, 104), (370, 124), (420, 200)], [16, 40, 46, 40, 14]), tones('#8c3b34'), outline=3.4)
    c.shape(c.smooth([(620, 170, 'c'), (700, 200), (768, 210), (836, 200), (916, 170, 'c'), (950, 320), (900, 520, 'c'), (768, 550), (636, 520, 'c'), (586, 320)]), m, depth=(-20, -14), folds=[([(768, 220), (764, 380), (768, 540)], 12), ([(640, 330), (700, 360), (760, 330)], 10), ([(776, 330), (836, 360), (900, 330)], 10)], outline=4)
    c.shape(c.ribbon([(560, 680), (768, 710), (980, 680)], [46, 48, 46]), tones('#80502d'), outline=4); c.shape(c.smooth([(730, 676, 'c'), (806, 676, 'c'), (806, 742, 'c'), (730, 742, 'c')]), g, outline=3.4)
    d = c.smooth([(1150, 170), (1270, 130), (1390, 170), (1420, 380), (1270, 640, 'c'), (1120, 380)]); c.shape(d, tones('#8c3b34'), depth=(-20, -16), outline=4.4); c.line([(1270, 140), (1270, 626)], [14, 14], g[0]); c.line([(1132, 340), (1408, 340)], [14, 14], g[0]); c.shape(c.smooth([(1270 + 44 * math.cos(a * math.pi / 4), 340 + 44 * math.sin(a * math.pi / 4)) for a in range(8)]), g, outline=3.4)
    c.shape(c.smooth([(150, 860, 'c'), (420, 836, 'c'), (560, 870, 'c'), (420, 904, 'c'), (150, 890, 'c')]), tones('#c9ced0'), depth=(-6, -8), folds=[([(160, 874), (340, 870), (530, 870)], 7)], outline=3.6); c.shape(c.ribbon([(140, 800), (140, 946)], [24, 24]), g, outline=3.4); c.shape(c.ribbon([(130, 874), (40, 878)], [26, 28]), tones('#80502d'), outline=3.4)
    for x in (900, 1140):
        c.shape(c.smooth([(x + 90, 720, 'c'), (x + 176, 720, 'c'), (x + 184, 840), (x + 190, 926, 'c'), (x, 926, 'c'), (x + 8, 890), (x + 80, 860), (x + 98, 800)]), tones('#80502d'), depth=(-10, -8), folds=[([(x + 100, 850), (x + 140, 836), (x + 180, 850)], 8)], outline=3.8)
        c.shape(c.ribbon([(x - 4, 928), (x + 194, 928)], [14, 14]), tones('#43260f'), blur=2, outline=2.8)
        for y in (750, 780, 810):
            c.line([(x + 94, y), (x + 178, y)], [5, 5], '#d9a93f')


@scene('L06', '2 Corinthians 9:7', 'Children pack food in a box to share with a family.', 'Naglalagay ng pagkain sa kahon ang mga bata upang ibahagi sa isang pamilya.', 'Nagbutang og pagkaon sa kahon ang mga bata aron ipaambit sa usa ka pamilya.')
def _(c):
    modern(c); table(c, 768, 950, 620, 210); box(c, ((620, 746), (910, 746), (920, 610), (610, 610)), tones('#c99a5f'), depth=(-14, -10), outline=3.8)
    for x, k in ((660, '#d9a93f'), (720, '#8fa04e'), (780, '#d9833f'), (840, '#d9b65a')):
        c.blob(x, 604, 30, 24, k, 1, 1)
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
    c.shape(c.ribbon([(1090, 720), (1210, 600), (1330, 540)], [40, 28, 14]), tones('#a87546'), depth=(-6, -6), outline=3.2); c.shape(c.ribbon([(1108, 704), (1150, 664)], [50, 48]), tones('#e6d3a4'), depth=(-4, -4), blur=4, outline=2.8)
    for i in range(16):
        x, y = 1180 + i * 11, 640 - i * 8; s = 1 if i % 2 else -1; c.shape(c.smooth([(x, y), (x + 22, y + s * 22), (x + 54, y + s * 34), (x + 32, y + s * 10)]), tones('#9fb86a'), depth=(-3, -3), blur=3, outline=1.8)


@scene('L11', 'Isaiah 11:6-9', 'A wolf, a lamb, a lion and a calf rest together near a little child.', 'Magkakasamang namamahinga ang lobo, kordero, leon at guya malapit sa munting bata.', 'Nagdungan sa pagpahulay ang lobo, nating karnero, leyon ug nating baka duol sa gamayng bata.')
def _(c):
    painted(c, 'pasture'); beast(c, 1120, 880, 1.25, 'lion'); beast(c, 1330, 960, .8, 'ox'); sheep(c, 640, 985, .4, True); P(c, dict(CAST['b1'], age=4), 860, 975, 1.0, mood='joy', near=REST, far=dict(up=40, fore=80))
    w = tones('#8a8a88'); c.push(250, 940, 1.1, flip=True)
    for x in (-70, -40, 60, 88):
        c.shape(c.ribbon([(x, -70), (x, 0)], [26, 20]), w, outline=2.8)
    c.shape(c.ribbon([(100, -120), (160, -110), (190, -50)], [20, 34, 8]), w, outline=2.8); c.shape(c.smooth([(-90, -150), (0, -162), (96, -146), (112, -90), (70, -58), (-60, -56), (-104, -96)]), w, depth=(-14, -16), outline=3.2)
    c.shape(c.smooth([(-60, -190), (-84, -236, 'c'), (-104, -206), (-128, -240, 'c'), (-140, -196), (-168, -168), (-220, -150), (-216, -128), (-150, -122), (-84, -110), (-60, -140)]), w, depth=(-10, -10), outline=3.2); c.blob(-216, -146, 9, 8, '#241c17', 1, 0); c.blob(-142, -178, 6, 6, '#1c0e07', 1, 0); c.line([(-212, -130), (-184, -128), (-160, -136)], [1, 3.4, 1]); c.m.pop()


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
        tree(c, x, 860, k, '#6fa05a')
        for a, b in ((-110, -330), (-50, -400), (20, -350), (80, -420), (120, -330), (-20, -290)):
            c.shape(c.smooth([(x + a + 17 * math.cos(q * math.pi / 3), 860 + (b + 20) * k * .72 + 17 * math.sin(q * math.pi / 3)) for q in range(6)]), tones('#e6b04a'), depth=(-5, -5), blur=5, outline=2.2)


@scene('R01', '1 Corinthians 15:33', 'Three friends talk and read together under a tree.', 'Tatlong magkakaibigan ang nag-uusap at nagbabasa sa ilalim ng puno.', 'Tulo ka managhigala nagsultihanay ug nagbasa ubos sa kahoy.')
def _(c):
    yard(c); tree(c, 800, 780, 2.0, '#6f9152'); P(c, 'kai', 470, 960, .84, flip=True, mood='talk', near=REST, far=dict(up=24, fore=84, hand='open')); P(c, 'mara', 830, 965, .82, mood='smile', **READ); P(c, 'jo', 1130, 960, .84, mood='joy', **STAND)


@scene('R03', 'Ephesians 4:29', 'A teenager stops and thinks before sending a message on a phone.', 'Nag-iisip muna ang tinedyer bago magpadala ng mensahe sa telepono.', 'Naghunahuna una ang tin-edyer sa dili pa magpadala og mensahe sa telepono.')
def _(c):
    painted(c, 'study')

    def phone(c):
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
    table(c, 768, 1040, 900, 220, cloth='#f3ead2'); bowl(c, 620, 818, 1.3, filled='#f7f3e6'); bowl(c, 900, 818, 1.1, filled='#8fa04e'); fishy(c, 760, 815, .9); cup(c, 1040, 818, .9)


@scene('R06', 'Colossians 3:23', 'A teacher helps students with honest work in class.', 'Tinutulungan ng guro ang mga mag-aaral sa tapat na gawain sa klase.', 'Gitabangan sa magtutudlo ang mga estudyante sa matinud-anong buhat sa klase.')
def _(c):
    painted(c, 'class'); P(c, 'ana', 330, 900, .78, flip=True, mood='talk', near=REST, far=dict(up=60, fore=104, hand='open'))
    for n, x in (('kai', 760), ('mara', 1080), ('jo', 1390)):
        seat(c, x, 960, .78, 'chair'); P(c, n, x, 960, .78, pose='sit', mood='smile', near=dict(up=26, fore=84), far=dict(up=40, fore=84)); table(c, x - 130, 975, 190, 215); box(c, ((x - 190, 758), (x - 80, 758), (x - 96, 744), (x - 176, 744)), tones('#fbf7ea'), depth=(-3, -3), blur=3, outline=2.4)


@scene('R07', '1 Peter 3:15', 'Two students talk kindly, and one answers with an open Bible.', 'Magiliw na nag-uusap ang dalawang mag-aaral, at sumasagot ang isa gamit ang bukas na Biblia.', 'Malulotong nag-istorya ang duha ka estudyante, ug ang usa mitubag gamit ang abli nga Biblia.')
def _(c):
    painted(c, 'class'); P(c, 'mara', 520, 950, .84, flip=True, mood='talk', **READ); P(c, 'kai', 1020, 950, .86, mood='calm', near=REST, far=dict(up=44, fore=100, hand='open'))


@scene('R08', 'Romans 8:28-39', 'A friend sits quietly beside someone who is sad.', 'Tahimik na nakaupo ang kaibigan sa tabi ng taong malungkot.', 'Hilom nga naglingkod ang higala tupad sa tawo nga naguol.')
def _(c):
    yard(c); tint(c, '#d9d3c0', .5); tree(c, 1290, 700, 1.4, '#7d9560'); box(c, ((420, 780), (1080, 780), (1080, 740), (420, 740)), WOOD, depth=(-8, -8), outline=3.4); [box(c, ((x, 930), (x + 34, 930), (x + 34, 780), (x, 780)), WOOD, outline=3.2) for x in (470, 1000)]
    P(c, 'kai', 600, 940, .8, flip=True, pose='sit', mood='sad', tilt=-10, look=(0, 1), **LAP); P(c, 'lolo', 900, 940, .82, pose='sit', mood='calm', near=dict(up=14, fore=66), far=dict(up=50, fore=84))


@scene('R09', 'Psalm 101:3; Philippians 4:8', 'A youth puts the phone face down and opens the Bible.', 'Inilapag ng kabataan ang telepono at binuksan ang Biblia.', 'Gibutang sa batan-on ang telepono ug giablihan ang Biblia.')
def _(c):
    painted(c, 'study'); P(c, 'mara', 850, 900, .94, mood='smile', look=(-.3, .8), near=dict(up=16, fore=62), far=dict(up=40, fore=70)); table(c, 768, 1050, 1300, 280); bible(c, 640, 760, 1.9); box(c, ((1080, 770), (1200, 770), (1186, 744), (1096, 744)), ('#3a3f46', '#1c2024', '#6b727a'), depth=(-3, -3), blur=3, outline=2.8)


@scene('R10', 'Genesis 2:24', 'A husband and wife walk with their grandchildren.', 'Naglalakad ang mag-asawa kasama ang kanilang mga apo.', 'Naglakaw ang magtiayon uban sa ilang mga apo.')
def _(c):
    yard(c); house(c, 1090, 650, 330, 220, '#e6d3b0'); tree(c, 200, 660, 1.2, '#6f9152'); P(c, 'lolo', 660, 950, .8, pose='walk', mood='smile', **STAND); P(c, 'lola', 880, 950, .78, pose='walk', mood='smile', **STAND); P(c, 'tim', 440, 965, .86, pose='walk', mood='joy', **STAND); P(c, 'nena', 1090, 965, .84, pose='walk', mood='joy', **STAND)


@scene('R11', '1 Corinthians 10:13; Proverbs 3:5-6', 'A youth stops where the road divides and chooses the good way.', 'Huminto ang kabataan sa sangang-daan at pinili ang mabuting daan.', 'Mihunong ang batan-on sa sanga sa dalan ug gipili ang maayong dalan.')
def _(c):
    yard(c)
    for q in ([(640, 1040, 'c'), (680, 860), (520, 720), (280, 560, 'c'), (330, 550, 'c'), (640, 700), (800, 800), (900, 1040, 'c')], [(820, 1040, 'c'), (740, 800), (980, 680), (1220, 550, 'c'), (1270, 560, 'c'), (1080, 710), (880, 850), (900, 1040, 'c')]):
        c.fill(c.smooth(q), '#e6cfa0', 1, 4)
    glow(c, 300, 450, 260, '#fff0b0', .9); c.fill('M1000 0 L1560 0 L1560 640 L1080 640 Z', '#5a6470', .35, 60); [bush(c, x, y, k, '#6b6f4c') for x, y, k in ((1100, 640, .9), (1330, 640, 1.2), (1240, 740, 1.1), (1420, 760, 1.4))]
    [rock(c, x, y, k, '#8f8a80') for x, y, k in ((1090, 720, .5), (1180, 650, .4), (1000, 760, .5))]
    P(c, 'kai', 770, 975, .8, mood='calm', look=(-.6, -.3), near=REST, far=dict(up=30, fore=70))


@scene('R13', 'Daniel 1:8-16', 'Young Daniel politely refuses the king\'s food and asks for vegetables and water.', 'Magalang na tumatanggi ang batang si Daniel sa pagkain ng hari at humihingi ng gulay at tubig.', 'Matinahurong mibalibad ang batan-ong si Daniel sa pagkaon sa hari ug nangayo og utanon ug tubig.')
def _(c):
    hall(c, '#dcc08c', drape='#4b5f8a'); P(c, 'danielboy', 520, 930, .82, flip=True, mood='talk', near=REST, far=dict(up=50, fore=112, hand='open')); P(c, 'm5', 330, 920, .72, flip=True, mood='calm', **STAND); P(c, 'm4', 1130, 930, .76, mood='worry', near=REST, far=dict(up=36, fore=84)); table(c, 830, 950, 320, 190); bowl(c, 760, 758, 1.1, '#d9a93f', '#9c4a2a'); cup(c, 850, 758, 1.0); bread(c, 930, 758, .9)


@scene('R14', '1 Kings 19:4-8', 'Tired Elijah rests under a juniper tree with bread and water beside him.', 'Namamahinga ang pagod na si Elias sa ilalim ng punong enebro, may tinapay at tubig sa tabi.', 'Nagpahulay ang gikapoy nga si Elias ubos sa kahoyng enebro, may tinapay ug tubig sa kiliran.')
def _(c):
    painted(c, 'horeb'); tree(c, 960, 860, 1.7, '#77834b'); P(c, 'elijah', 860, 960, .84, pose='floor', mood='sad', tilt=-12, look=(0, 1), near=dict(up=14, fore=60), far=dict(up=24, fore=70)); bread(c, 480, 975, 1.2, True); jar(c, 380, 980, .7)


@scene('R18', 'Ephesians 4:32', 'Two friends forgive each other and shake hands.', 'Nagpapatawaran at nagkakamayan ang dalawang magkaibigan.', 'Nagpasayloay ug naglamano ang duha ka managhigala.')
def _(c):
    yard(c); tree(c, 1330, 660, 1.2, '#6f9152'); house(c, 90, 640, 330, 220, '#e6d3b0')
    P(c, 'ben', 950, 950, .84, mood='smile', near=REST, far=dict(to=(-170, -560), bend=-1, hand='grip', ha=90)); P(c, 'kai', 590, 950, .84, flip=True, mood='smile', near=REST, far=dict(to=(-170, -560), bend=-1, hand='grip', ha=90))


@scene('R19', 'Titus 2:1; 1 Timothy 4:13-16', 'A teacher explains the Bible to a small group of youth.', 'Ipinaliliwanag ng guro ang Biblia sa maliit na grupo ng kabataan.', 'Gipatin-aw sa magtutudlo ang Biblia sa gamayng grupo sa mga batan-on.')
def _(c):
    painted(c, 'study'); P(c, 'pastor', 330, 930, .82, flip=True, mood='talk', **READ)
    for n, x in (('jo', 800), ('mara', 1080), ('kai', 1360)):
        seat(c, x, 960, .82, 'chair'); P(c, n, x, 960, .82, pose='sit', mood='smile', near=dict(up=14, fore=66), far=dict(up=26, fore=74))
