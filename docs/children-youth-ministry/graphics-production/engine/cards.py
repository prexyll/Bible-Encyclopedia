"""Picture cards: one thing on a transparent plate. For matching, sequencing, picture quizzes, bingo and teaching cards."""
import math

from paint import INK, Canvas, mix, tones
from people import WOOD
from scenery import *  # noqa: F401,F403
from scenes_t import tablets

W = 600
GOLD = ('#d9a93f', '#8a5c17', '#ffe9a0')
METAL = tones('#a9adb0')
CARDS = {}


from places import hay, manger_back, manger_front  # noqa: E402
from scenes_flr import roman_shield  # noqa: E402


def card(name, en, tl, ceb, lessons):
    def add(f):
        CARDS[name] = dict(draw=f, lessons=lessons, alt=dict(en=en, tl=tl, ceb=ceb))
        return f
    return add


def ring(cx, cy, rx, ry, n=10):
    return [(cx + rx * math.cos(a * 2 * math.pi / n), cy + ry * math.sin(a * 2 * math.pi / n)) for a in range(n)]


@card('ARK', 'Noah\'s ark', 'Daong ni Noe', 'Arka ni Noe', 'T05')
def _(c):
    hull = c.smooth([(50, 330, 'c'), (550, 330, 'c'), (530, 440), (470, 500, 'c'), (130, 500, 'c'), (70, 440)]); c.shape(hull, tones('#94653c'), depth=(-14, -16), outline=5)
    with c.clip(hull):
        for y in (372, 412, 452):
            c.line([(40, y), (300, y + 4), (560, y)], [3, 3, 3], INK, .6)
    box(c, ((250, 500), (350, 500), (350, 366), (250, 366)), ('#3f2a1c', '#20130b', '#5f4530'), outline=4)
    box(c, ((130, 330), (470, 330), (470, 230), (130, 230)), tones('#a87546'), outline=5); box(c, ((104, 236), (496, 236), (440, 160), (160, 160)), tones('#7a4f2e'), outline=5)
    box(c, ((274, 306), (326, 306), (326, 264), (274, 264)), ('#3f2a1c', '#20130b', '#5f4530'), outline=3.6)


@card('RAINBOW', 'A rainbow and clouds', 'Bahaghari at mga ulap', 'Balangaw ug mga panganod', 'T05')
def _(c):
    for i, k in enumerate(('#c8534a', '#e08f4a', '#e8c95a', '#7fa860', '#5f93b8', '#7a6aa8')):
        r = 240 - i * 24
        pts = [(300 + r * math.cos(math.pi * (1 + j / 12)), 430 + r * math.sin(math.pi * (1 + j / 12))) for j in range(13)]
        c.shape(c.ribbon(pts, [24] * 3), tones(k), depth=(-3, -4), blur=4, outline=3)
    for x in (110, 490):
        c.shape(c.smooth([(x - 90, 440), (x - 60, 390), (x, 374), (x + 60, 392), (x + 90, 440), (x + 50, 470), (x - 50, 470)]), ('#f3f4f0', '#b8c4c8', '#ffffff'), outline=4)


@card('LAMB', 'A lamb', 'Kordero', 'Nating karnero', 'T04 T13 T41 J04 J15')
def _(c):
    sheep(c, 310, 510, .72)


@card('LION', 'A lion', 'Leon', 'Leyon', 'T35 T01')
def _(c):
    beast(c, 330, 480, 1.35, 'lion')


@card('DONKEY', 'A donkey', 'Asno', 'Asno', 'J20 J14')
def _(c):
    beast(c, 330, 520, 1.45, 'donkey')


@card('CAMEL', 'A camel', 'Kamelyo', 'Kamelyo', 'T07 T01')
def _(c):
    beast(c, 320, 540, 1.35, 'camel')


@card('OX', 'An ox', 'Baka', 'Baka', 'T01 J01')
def _(c):
    beast(c, 330, 500, 1.4, 'ox')


@card('RAM', 'A ram', 'Lalaking tupa', 'Laking karnero', 'T08')
def _(c):
    beast(c, 310, 500, 1.7, 'ram')


@card('DOVE', 'A white dove', 'Puting kalapati', 'Puti nga salampati', 'J05 T05')
def _(c):
    bird(c, 300, 350, 3.0, '#fbf8ee')


@card('RAVEN', 'A raven with bread', 'Uwak na may tinapay', 'Uwak nga may tinapay', 'T30')
def _(c):
    bird(c, 330, 340, 2.7, '#3f3a44'); bread(c, 118, 350, 1.2)


@card('GREAT-FISH', 'A great fish', 'Malaking isda', 'Dakong isda', 'T33')
def _(c):
    fishy(c, 300, 310, 4.2, '#5f7f94')


@card('FIVE-LOAVES', 'Five loaves and two fishes', 'Limang tinapay at dalawang isda', 'Lima ka tinapay ug duha ka isda', 'J13')
def _(c):
    basket(c, 300, 500, 2.5, loaves(5, 2))


@card('BREAD-CUP', 'Unleavened bread and a cup', 'Tinapay na walang lebadura at saro', 'Tinapay nga walay libadura ug kopa', 'F14')
def _(c):
    plate(c, 210, 450, 2.5, '#e2d3ae'); bread(c, 210, 458, 2.4, True); cup(c, 490, 480, 2.4)


@card('WATER-JAR', 'A clay water jar', 'Bangang luwad', 'Banga nga kolon', 'J09 T22')
def _(c):
    jar(c, 300, 530, 2.7)


@card('OIL-LAMP', 'An oil lamp', 'Ilawang de-langis', 'Suga nga lana', 'T24 T22')
def _(c):
    lamp(c, 310, 420, 3.0, False)


@card('SCROLL', 'A scroll', 'Balumbon', 'Linukot', 'T40 T41 J32')
def _(c):
    scroll(c, 300, 300, 2.9)


@card('BIBLE', 'An open Bible', 'Bukas na Biblia', 'Abli nga Biblia', 'F01 R15')
def _(c):
    bible(c, 300, 430, 3.0)


@card('TABLETS', 'Two tables of stone', 'Dalawang tapyas na bato', 'Duha ka papan nga bato', 'T16')
def _(c):
    tablets(c, 300, 500, 3.0)


@card('ALTAR', 'A stone altar with fire', 'Dambanang bato na may apoy', 'Halaran nga bato nga may kalayo', 'T04 T17 T31')
def _(c):
    altar(c, 300, 540, 1.7, True)


@card('TENT', 'A tent', 'Tolda', 'Tolda', 'T07 T09')
def _(c):
    tent(c, 300, 480, 1.4)


@card('BASKET-BABY', 'A baby in a basket', 'Sanggol sa basket', 'Masuso sa bukag', 'T11')
def _(c):
    c.shape(c.smooth([(60, 330), (120, 270), (300, 250), (480, 270), (540, 330), (520, 400), (300, 430), (80, 400)]), ('#6d4a2e', '#3f2818', '#9c7348'), outline=5); baby(c, 300, 320, 2.1)
    d = c.smooth([(52, 330, 'c'), (300, 380), (548, 330, 'c'), (510, 440), (400, 490), (200, 490), (90, 440)]); c.shape(d, tones('#b98a4e'), depth=(-14, -16), outline=5)
    with c.clip(d):
        for i in range(-2, 16):
            c.line([(40 * i, 330), (40 * i + 90, 500)], [3, 3], INK, .6); c.line([(40 * i + 90, 330), (40 * i, 500)], [3, 3], INK, .6)


@card('BURNING-BUSH', 'The bush that burned and was not consumed', 'Ang punong nag-aapoy na hindi natutupok', 'Ang kahoy nga nagdilaab apan wala mahurot', 'T12')
def _(c):
    fire(c, 300, 470, 2.6, False); bush(c, 300, 540, 3.2, '#76804c')


@card('GRAPES', 'A great cluster of grapes on a staff', 'Malaking kumpol ng ubas sa tikin', 'Dakong pungpong sa ubas sa yayongan', 'T18')
def _(c):
    c.shape(c.ribbon([(30, 110), (300, 118), (570, 110)], [22, 24, 22]), WOOD, outline=4.4); c.line([(300, 118), (300, 180)], [10, 9], '#6d4a2e')
    for i, n in enumerate((3, 4, 5, 5, 4, 3, 2, 1)):
        for j in range(n):
            c.shape(c.smooth(ring(300 + (j - (n - 1) / 2) * 48, 200 + i * 42, 27, 27, 8)), tones('#6d4a84'), depth=(-6, -6), blur=5, outline=3)


@card('BRASS-SERPENT', 'The serpent of brass on a pole', 'Ang ahas na tanso sa tikin', 'Ang bitin nga tumbaga sa haligi', 'T19')
def _(c):
    c.shape(c.ribbon([(300, 570), (300, 90)], [26, 22]), WOOD, outline=4.4); c.shape(c.ribbon([(170, 140), (430, 140)], [20, 20]), WOOD, outline=4)
    c.shape(c.ribbon([(330, 460), (240, 400), (330, 340), (370, 280), (270, 230), (230, 160), (320, 90), (400, 70), (380, 30), (320, 36)], [8, 24, 32, 34, 34, 34, 32, 28, 26, 32]), ('#c98a3f', '#7a4a1c', '#f7d58a'), depth=(-7, -7), blur=6, outline=4); c.fill(c.smooth(ring(316, 32, 5, 5, 6)), '#1c0e07')


@card('TRUMPET', 'A ram\'s horn trumpet', 'Trumpetang sungay ng tupa', 'Trumpeta nga sungay sa karnero', 'T21 T22')
def _(c):
    c.shape(c.ribbon([(552, 420), (470, 486), (330, 480), (210, 370), (150, 210)], [20, 36, 62, 90, 124]), tones('#d9c9a0'), depth=(-10, -10), outline=5)
    for q in ([(236, 330), (300, 420), (400, 470)], [(190, 260), (220, 330), (262, 384)]):
        c.line(q, [2, 7, 2], '#a58f62', .8, 1)
    c.shape(c.ribbon([(566, 408), (540, 432)], [26, 24]), tones('#a87546'), blur=3, outline=4)
    with c.push(146, 200, 1, -20):
        c.shape(c.smooth(ring(0, -8, 74, 36, 12)), tones('#e6d9b4'), depth=(-3, -3), blur=3, outline=4.4); c.shape(c.smooth(ring(0, -7, 56, 24, 12)), ('#5f5038', '#33291a', '#8a7a5a'), depth=(-3, -5), blur=5, outline=2.6)


@card('HARP', 'A small harp', 'Maliit na alpa', 'Gamayng alpa', 'T25 T39')
def _(c):
    from portraits import harp
    with c.push(652, 1530, 1.98):
        harp(c)


@card('SLING-STONES', 'A sling and five smooth stones', 'Tirador at limang makinis na bato', 'Lambuyog ug lima ka hamis nga bato', 'T26')
def _(c):
    c.shape(c.ribbon([(120, 90), (170, 230), (290, 330)], [12, 12, 12]), tones('#8a5c34'), outline=3.4); c.shape(c.ribbon([(480, 80), (440, 220), (310, 330)], [12, 12, 12]), tones('#8a5c34'), outline=3.4); c.shape(c.smooth(ring(300, 340, 80, 40)), tones('#8a5c34'), outline=4.4)
    for x, y in ((130, 480), (220, 510), (310, 480), (400, 510), (490, 480)):
        c.shape(c.smooth(ring(x, y, 44, 32, 8)), tones('#b3a898'), outline=4)


@card('CROWN', 'A king\'s crown', 'Korona ng hari', 'Korona sa hari', 'T25 T28 L11')
def _(c):
    c.shape(c.smooth([(100, 440, 'c'), (80, 200, 'c'), (190, 320, 'c'), (300, 150, 'c'), (410, 320, 'c'), (520, 200, 'c'), (500, 440, 'c'), (300, 466)]), GOLD, depth=(-14, -12), outline=5); c.shape(c.ribbon([(100, 440), (300, 466), (500, 440)], [38, 40, 38]), GOLD, outline=4.4)
    for x, k in ((190, '#8c3b34'), (300, '#3f6f8a'), (410, '#5f7f4a')):
        c.shape(c.smooth(ring(x, 456 if x == 300 else 450, 14, 14, 8)), tones(k), outline=3)


@card('BRICKS-WALL', 'A stone wall being built', 'Pader na bato na itinatayo', 'Paril nga bato nga gitukod', 'T37')
def _(c):
    for j in range(5):
        for i in range(5 - j // 2):
            x, y = 50 + i * 100 + (j % 2) * 50, 520 - j * 74
            if x < 520 - j * 40:
                box(c, ((x, y), (x + 96, y), (x + 96, y - 70), (x, y - 70)), tones(c.rng.choice(['#cdb48a', '#c4a77a', '#d6c09a'])), outline=4)


@card('FISHING-BOAT', 'A fishing boat', 'Bangkang pangisda', 'Sakayan sa pangisda', 'J07 J12 J35')
def _(c):
    boat(c, 300, 480, .9); boat_front(c, 300, 480, .9)


@card('NET', 'A net with fish', 'Lambat na may isda', 'Pukot nga may isda', 'J07')
def _(c):
    d = c.smooth([(80, 200), (300, 130), (520, 200), (500, 420), (300, 520), (100, 420)]); c.shape(d, ('#e6d3a4', '#b99a62', '#fff3d0'), outline=5)
    fishy(c, 230, 280, 1.5); fishy(c, 370, 370, 1.5, '#d99a5a', True); fishy(c, 240, 430, 1.2, '#7fa38c')
    with c.clip(d):
        for i in range(-6, 16):
            c.line([(i * 50, 100), (i * 50 + 260, 540)], [3, 3], INK, .6); c.line([(i * 50 + 260, 100), (i * 50, 540)], [3, 3], INK, .6)


@card('MANGER', 'A manger with straw', 'Sabsaban na may dayami', 'Pasungan nga may dagami', 'J01')
def _(c):
    manger_back(c, 300, 520, 1.5); hay(c, 90, 510, 232, 60, 74); manger_front(c, 300, 520, 1.5)


@card('STAR', 'A bright star', 'Maningning na bituin', 'Hayag nga bituon', 'J02 T01')
def _(c):
    c.shape(c.smooth([(300 + (240 if i % 2 == 0 else 96) * math.sin(i * math.pi / 5), 310 - (240 if i % 2 == 0 else 96) * math.cos(i * math.pi / 5), 'c') for i in range(10)]), ('#f3d36a', '#c99a2f', '#fff6c8'), outline=5)


@card('SEED-WHEAT', 'Ripe wheat', 'Hinog na trigo', 'Hinog nga trigo', 'J11 T23')
def _(c):
    wheat(c, 150, 450, 560, 2.6, 26)


@card('HOUSE-ROCK', 'A house on a rock', 'Bahay sa ibabaw ng bato', 'Balay sa ibabaw sa bato', 'J10')
def _(c):
    c.shape(c.smooth([(30, 550, 'c'), (60, 420), (160, 370), (440, 366), (540, 430), (570, 550, 'c')]), tones('#a3937c'), depth=(-16, -18), outline=5); house(c, 140, 390, 270, 210)


@card('COINS', 'A bag of money', 'Supot ng salapi', 'Puyo sa salapi', 'J19 R05 L06')
def _(c):
    c.shape(c.smooth([(190, 520), (130, 400), (180, 270), (230, 200), (210, 140, 'c'), (390, 134, 'c'), (370, 200), (420, 270), (470, 400), (410, 520), (300, 540)]), tones('#8a5c34'), depth=(-18, -16), outline=5); c.shape(c.ribbon([(216, 206), (300, 220), (384, 206)], [18, 20, 18]), GOLD, outline=3.4)
    for x, y in ((90, 520), (500, 530), (150, 556), (450, 562)):
        c.shape(c.smooth(ring(x, y, 40, 24)), GOLD, depth=(-4, -4), blur=4, outline=3.4)


@card('BASIN-TOWEL', 'A basin of water and a towel', 'Palangganang may tubig at tuwalya', 'Planggana nga may tubig ug tualya', 'J21')
def _(c):
    bowl(c, 290, 500, 3.6, '#a9764c', '#8fc0c4'); linen = ('#f7f1e0', '#c4b48e', '#ffffff')  # the towel lies over the rim, in soft folds
    c.shape(c.smooth([(318, 356, 'c'), (380, 338), (452, 352), (478, 380), (490, 470), (508, 556, 'c'), (450, 572), (392, 560), (330, 574, 'c'), (328, 480), (312, 400)]), linen, folds=[([(360, 352), (372, 450), (364, 562)], 14), ([(420, 350), (436, 450), (440, 566)], 14)], outline=4.4)
    c.line([(330, 536), (392, 526), (450, 538), (500, 524)], [5, 5, 5, 5], '#8c5a4a', .8); c.line([(330, 522), (392, 512), (450, 524), (497, 510)], [2.5] * 4, '#8c5a4a', .8)


@card('EMPTY-CROSS', 'An empty cross', 'Krus na walang laman', 'Krus nga walay sulod', 'F07 F08 J24')
def _(c):
    c.shape(c.smooth([(60, 570, 'c'), (180, 500), (300, 480), (420, 500), (540, 570, 'c')]), tones('#a3a273'), outline=5); cross(c, 300, 500, 1.35)


@card('EMPTY-TOMB', 'The open, empty tomb', 'Ang bukas at walang lamang libingan', 'Ang abli ug walay sulod nga lubnganan', 'F07 J25')
def _(c):
    tomb(c, 270, 500, .92)


@card('PALM-BRANCH', 'A palm branch', 'Sanga ng palma', 'Sanga sa palma', 'J20')
def _(c):
    c.shape(c.ribbon([(170, 560), (270, 330), (430, 60)], [18, 14, 6]), tones('#6f8a48'), outline=3.4)
    for i in range(12):
        k = i / 11; x, y = 230 + 200 * k, 430 - 350 * k; n = 170 - 90 * k
        for s in (-1, 1):
            a = math.radians(-62 + s * 48); c.shape(c.smooth([(x, y), (x + n * .5 * math.cos(a) - 10, y + n * .5 * math.sin(a) - 8), (x + n * math.cos(a), y + n * math.sin(a), 'c'), (x + n * .5 * math.cos(a) + 10, y + n * .5 * math.sin(a) + 10)]), tones('#7f9c50'), depth=(-3, -3), blur=3, outline=3)


@card('FRUIT-TREE', 'A tree with good fruit', 'Punong may mabuting bunga', 'Kahoy nga may maayong bunga', 'L02')
def _(c):
    tree(c, 300, 560, 1.22, '#6f9152', fruited='#e0a23f')


@card('SHIELD', 'A shield', 'Kalasag', 'Taming', 'L05')
def _(c):
    roman_shield(c, 300, 310, .96)


@card('CLOUD-FIRE', 'The pillar of cloud over the tabernacle', 'Ang haliging ulap sa ibabaw ng tabernakulo', 'Ang haliging panganod ibabaw sa tabernakulo', 'T17')
def _(c):
    c.shape(c.smooth([(210, 330), (170, 270), (200, 200), (170, 130), (230, 60), (330, 40), (430, 90), (400, 160), (430, 230), (390, 300), (380, 330)]), ('#f3f4f0', '#b8c4c8', '#ffffff'), outline=4.4)
    box(c, ((120, 540), (480, 540), (480, 370), (120, 370)), tones('#8c4a3f'), outline=5); box(c, ((96, 380), (504, 380), (460, 320), (140, 320)), tones('#6d4a3a'), outline=5)
    for i, k in enumerate(('#4b5f9a', '#7a4a8a', '#b03f3a', '#efe6cf', '#4b5f9a', '#7a4a8a', '#b03f3a')):
        box(c, ((174 + i * 36, 540), (210 + i * 36, 540), (210 + i * 36, 392), (174 + i * 36, 392)), tones(k), depth=(-6, -3), blur=5, outline=3)


def draw(name, plain=False):
    c = Canvas(W + 400, W + 400, plain)  # room around it; `fit` trims the picture
    c.card = True
    with c.push(200, 200):
        CARDS[name]['draw'](c)
    return c


def fit(image, size, margin=.05):
    """The drawing alone, centred on a square transparent plate."""
    from PIL import Image
    part = image.crop(image.getchannel('A').point(lambda v: 255 * (v > 6)).getbbox())
    k = size * (1 - 2 * margin) / max(part.size)
    part = part.resize((round(part.width * k), round(part.height * k)), Image.LANCZOS)
    out = Image.new('RGBA', (size, size))
    out.alpha_composite(part, ((size - part.width) // 2, (size - part.height) // 2))
    return out
