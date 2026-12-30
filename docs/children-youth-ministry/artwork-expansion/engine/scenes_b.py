"""New scenes 2: Jacob to Gideon, with the corrected T09, T11 and T21."""
import random

from kit import *  # noqa: F401,F403
from kit import P, place, sheep
import scenes_a
from scenes_a import scene as _scene

SCENES = {}


def scene(ident, *a, **k):
    def add(f):
        _scene(ident, *a, **k)(f)
        SCENES[ident] = scenes_a.SCENES.pop(ident)
        return f
    return add


WHITE = ('#e9f6f4', '#a9d3d8', '#ffffff')


def ripple(c, x, y, w, h=13):
    c.shape(c.ribbon([(x - w, y), (x, y + h), (x + w, y)], [2, 9, 2]), WHITE, depth=(-1, -1), blur=1, outline=1.8)


def crag(c, x, y, k=1.0, color='#a89a84'):
    """A rough stone with corners, not a pillow."""
    with c.push(x, y, k):
        t = tones(color)
        c.blob(0, 4, 130, 14, '#2a2018', .35, 7)
        c.shape(c.smooth([(-124, 2, 'c'), (-112, -44, 'c'), (-70, -74, 'c'), (-14, -66, 'c'), (48, -88, 'c'), (104, -56, 'c'), (126, 2, 'c')]), t, depth=(-14, -10), blur=8, outline=3)
        for q in ([(-70, -74), (-46, -40), (-58, 0)], [(48, -88), (34, -46), (52, 0)], [(-46, -40), (34, -46)]):
            c.line(q, [2.4] * len(q), INK, .75)


@scene('T09B', 'T09', 'Jacob’s Dream at Bethel', 'Genesis 28:11-15', 'Jacob sleeps with his head on a stone and dreams of a ladder that reaches to heaven, with angels on it.',
       'Natutulog si Jacob na may bato sa ulunan at nananaginip ng hagdang umaabot sa langit, na may mga anghel.', 'Natulog si Jacob nga may bato sa ulohan ug nagdamgo ug hagdan nga miabot sa langit, nga may mga manolonda.', ('angels', 'ladder'))
def _(c):
    land(c, night=True, horizon=600, tufts=10, rocks=0, bushes=4)
    for q, a in ((620, .7), (330, .9)):
        glow(c, 1120, 40, q, '#fff0b8', a)
    # the ladder stands on the ground behind Jacob, and goes up into the light
    foot, top = ((470, 770), (690, 770)), ((1010, -30), (1150, -30))
    at = lambda s, t: tuple(foot[s][i] + (top[s][i] - foot[s][i]) * t for i in (0, 1))
    c.blob(580, 774, 170, 13, '#141a20', .45, 7)
    rail = tones('#e6d2a4')
    for i in range(16):
        t = 1 - (1 - (i + .6) / 16) ** 1.15
        c.shape(c.ribbon([at(0, t), at(1, t)], [15 - 6 * t, 15 - 6 * t]), rail, depth=(-2, -3), blur=2, outline=2.4)
    for s in (0, 1):
        c.shape(c.ribbon([at(s, 0), at(s, .5), at(s, 1)], [24, 19, 14]), rail, depth=(-4, -3), blur=3, outline=2.8)
    for t, k, back in ((.27, .4, False), (.6, .3, True), (.82, .24, False)):
        x, y = (at(0, t)[0] + at(1, t)[0]) / 2, (at(0, t)[1] + at(1, t)[1]) / 2
        P(c, 'angel', x, y, k, pose='walk', mood='smile', flip=back, back=back, shadow=False, near=dict(up=10, fore=40), far=dict(up=40, fore=74, hand='rest'))
    for x, y, k in ((120, 800, .8), (1420, 830, .7), (1330, 760, .45), (250, 740, .4)):
        crag(c, x, y, k, '#7d7a78')
    crag(c, 1176, 966, 1.2, '#b3a68f')
    with c.push(330, 912, 1, 90):
        P(c, like('jacob', gear=None, mantle=None), 0, 0, .92, mood='sleep', shadow=False, near=dict(up=0, fore=20), far=dict(up=0, fore=0, hidden=True))
    # his cloak covers him
    c.shape(c.smooth([(300, 976), (296, 850), (350, 800), (520, 790), (700, 806), (838, 800), (856, 860), (846, 940), (830, 992), (640, 1002), (440, 996)]), tones('#8a4a3f'), depth=(-14, -14), blur=12, outline=3.4,
            folds=[([(420, 806), (450, 890), (420, 986)], 14), ([(580, 800), (610, 890), (580, 992)], 14), ([(730, 812), (752, 890), (724, 990)], 14)])
    c.shape(c.ribbon([(330, 1008), (640, 1016), (960, 1004)], [12, 13, 12]), WOOD, depth=(-3, -3), blur=2, outline=2.4)


@scene('T10X', 'T10', 'Joseph Is Sold', 'Genesis 37:23-28', 'Joseph’s brothers sell him to merchants with camels, and he looks back sadly.',
       'Ipinagbili si Jose ng kanyang mga kapatid sa mga mangangalakal na may mga kamelyo, at malungkot siyang lumilingon.', 'Gibaligya si Jose sa iyang mga igsoon ngadto sa mga magpapatigayon nga may mga kamelyo, ug masulob-on siyang milingi.', ('some',))
def _(c):
    place(c, 'WILDERNESS')
    beast(c, 480, 690, .6, 'camel', True); beast(c, 1190, 940, 1.2, 'camel', True)
    for q, col in ((-1, '#a9573a'), (1, '#5f8a94')):
        x, y = 1180 + q * 66, 590
        c.shape(c.smooth([(x - 74, y + 90), (x - 80, y + 10), (x - 40, y - 34), (x + 40, y - 30), (x + 78, y + 14), (x + 70, y + 100), (x, y + 116)]), tones(col), depth=(-8, -8), outline=3)
    c.line([(1040, 640), (1180, 622), (1320, 644)], [9, 9, 9], '#4e2f18')
    # the pit that was empty (Genesis 37:24)
    c.shape(c.smooth(circle(500, 1000, 150, 34)), tones('#a88a62'), depth=(-6, -6), outline=3); c.shape(c.smooth(circle(500, 995, 112, 20)), ('#3b2a1e', '#1d130c', '#5a4432') if not c.plain else tones('#cccccc'), outline=2.8)

    def purse(c):
        c.shape(c.smooth([(-16, -6), (-34, 34), (-26, 66), (0, 74), (26, 66), (34, 34), (16, -6)]), tones('#8a5c34'), depth=(-4, -4), blur=4, outline=2.6)
    P(c, like('m2', robe='#7a8a5a'), 90, 880, .8, flip=True, mood='stern', look=(-.4, 0), near=REST, far=dict(up=6, fore=30))
    P(c, 'm3', 290, 960, .94, flip=True, mood='stern', look=(-.5, .4), tilt=-6, near=REST, far=dict(up=40, fore=86, hand='open'))
    P(c, like('m1', robe='#5f7f8a', mantlecolor='#c99a4a'), 700, 965, .96, mood='talk', look=(-.5, .4), lean=4, near=REST, far=dict(up=44, fore=82, hand='grip', under=held(purse)))
    P(c, like('joseph', age=17, gear=None, mantle=None, robe='#efe3c6', sash='#8a5c34', beard=None), 1000, 1000, 1.0, flip=False, pose='walk', look=(-.6, .1), lean=-6, **dict(PRAY_HELD, mood='sad', tilt=-8))


@scene('T11', 'T11', 'A Baby in a Basket', 'Exodus 2:3-4', 'Baby Moses lies in his basket among the reeds at the river’s edge while his sister watches from a distance.',
       'Nakahiga ang sanggol na si Moises sa kanyang basket sa gitna ng mga tambo sa gilid ng ilog habang nagbabantay sa malayo ang kanyang kapatid.', 'Naghigda ang masuso nga si Moises sa iyang basket taliwala sa mga tangbo sa daplin sa suba samtang nagbantay sa layo ang iyang igsoong babaye.', ('basket', 'sister'), simple=False)
def _(c):
    land(c, sky=('#a9d2dc', '#fbf0d0'), hills=('#c9bd8c', '#bdb079', '#b4b56c'), ground=('#cdb77c', '#a58d50'), horizon=330, tufts=0, rocks=0, bushes=3, clouds=2)
    palm(c, 1230, 470, .8); palm(c, 1400, 500, 1.05); palm(c, 640, 420, .45)
    river = tones('#5f9fae')
    c.shape(c.smooth([(-40, 440, 'c'), (300, 446), (700, 470), (900, 560), (1000, 700), (980, 860), (1100, 1060, 'c'), (-40, 1060, 'c')]), river, depth=(-10, -22), blur=22, outline=3.2)
    white = ('#e4f3f1', '#a9d3d8', '#ffffff')
    for x, y, w in ((220, 560, 110), (560, 600, 90), (120, 700, 90), (300, 840, 120), (180, 960, 130), (760, 960, 100), (420, 500, 80)):
        c.shape(c.ribbon([(x - w, y), (x - w * .3, y + 10), (x + w * .3, y + 10), (x + w, y)], [2, 8, 8, 2]), white, depth=(-1, -1), blur=1, outline=1.8)
    reed = lambda x, y, h, a, k=1: (c.shape(c.ribbon([(x, y), (x + a * .3, y - h * .5), (x + a, y - h)], [15 * k, 13 * k, 3]), tones('#7f9a4c' if int(x) % 2 else '#6f8a42'), depth=(-3, -2), blur=2, outline=2.4))
    head = lambda x, y, k=1: c.shape(c.ribbon([(x, y), (x + 3, y - 60 * k)], [20 * k, 18 * k]), tones('#8a5a34'), depth=(-3, -3), blur=2, outline=2.4)
    r = random.Random(8)
    for x in range(390, 960, 40):  # flags behind the ark
        h = r.uniform(230, 330); a = r.uniform(-30, 30); reed(x, 800, h, a)
        if x % 3 == 0:
            head(x + a, 800 - h + 20)
    # the ark of bulrushes: daubed dark with pitch, an open lid, the child inside (Exodus 2:3)
    with c.push(690, 880, 1.42):
        c.blob(0, 0, 210, 18, '#1f4a55', .5, 8)
        weave = tones('#b98a4c')
        c.shape(c.smooth([(-172, -92, 'c'), (-120, -128), (0, -140), (120, -128), (172, -92, 'c'), (120, -70), (-120, -70)]), ('#7a5630', '#4a3018', '#a87a48'), depth=(-6, -8), outline=3)
        baby(c, 14, -84, 1.12, lie=-76, awake=True)
        d = c.smooth([(-182, -100, 'c'), (-156, -34), (-110, 0), (110, 0), (156, -34), (182, -100, 'c'), (0, -58)])
        c.shape(d, weave, depth=(-14, -10), blur=10, outline=3.2)
        with c.clip(d):
            for i in range(-8, 9):
                c.line([(i * 26 - 8, -110), (i * 23, 6)], [2.4, 2.4], INK, .8)
            c.shape(c.smooth([(-190, -26, 'c'), (0, -14), (190, -26, 'c'), (190, 20, 'c'), (-190, 20, 'c')]), tones('#5a4030'), depth=(-3, -4), blur=4, outline=2.6)
        c.shape(c.ribbon([(-184, -100), (-90, -74), (0, -62), (90, -74), (184, -100)], [17] * 5), weave, depth=(-3, -3), blur=3, outline=2.8)
    for x, h, a in ((400, 250, -26), (440, 210, -10), (478, 170, 12), (900, 190, -12), (944, 270, 14), (984, 220, 30)):  # and before it
        reed(x, 985, h, a, 1.25)
        if h > 200:
            head(x + a, 985 - h + 24, 1.1)
    # his sister stood afar off
    P(c, 'miriam', 1290, 860, .82, mood='worry', look=(-.7, .5), tilt=-7, lean=8, near=dict(to=(-24, -610), bend=-1, hand='rest', ha=112), far=dict(up=30, fore=60))
    for x, h, a in ((1130, 210, -14), (1166, 260, 6), (1204, 190, 16)):
        reed(x, 900, h, a, 1.1)


@scene('T11X', 'T11', 'Pharaoh’s Daughter Finds the Baby', 'Exodus 2:5-9', 'Pharaoh’s daughter kneels by the river and finds baby Moses, and his sister comes to speak with her.',
       'Lumuhod sa tabi ng ilog ang anak na babae ni Faraon at natagpuan ang sanggol na si Moises, at lumapit ang kapatid nito upang makipag-usap.', 'Nagluhod sa daplin sa suba ang anak nga babaye ni Paraon ug nakakita sa masuso nga si Moises, ug miduol ang iyang igsoong babaye aron makigsulti.', ('basket',))
def _(c):
    place(c, 'EGYPT')
    c.shape(c.smooth([(-40, 800, 'c'), (300, 810), (520, 860), (640, 1060, 'c'), (-40, 1060, 'c')]), tones('#5f9fae'), depth=(-10, -20), blur=20, outline=3.2)
    reed = lambda x, y, h, a: c.shape(c.ribbon([(x, y), (x + a * .3, y - h * .5), (x + a, y - h)], [17, 15, 3]), tones('#7f9a4c'), depth=(-3, -2), blur=2, outline=2.4)
    for x, h, a in ((60, 330, -20), (110, 260, 10), (160, 380, 0), (214, 280, 24), (270, 200, 20)):
        reed(x, 960, h, a)
    gold = '#e0b04a'
    princess = like('w1', robe='#f3ead2', mantle='shawl', mantlecolor='#3f8a8a', sash=gold, trim_sleeve=gold, gear=None, collar=gold, hair='black', style='bob')
    P(c, like('w2', robe='#c98a5a', gear=None), 1150, 930, .86, mood='smile', look=(-.5, .7), tilt=-10, lean=6, near=dict(to=(-30, -600), bend=-1, hand='rest', ha=110), far=REST)
    P(c, princess, 840, 990, 1.08, pose='kneel', mood='smile', look=(-.5, .8), tilt=-12, lean=12, near=dict(up=20, fore=64, hand='open'), far=dict(up=44, fore=72, hand='open'))
    with c.push(560, 985, 1.18):
        c.blob(0, 0, 200, 16, '#4a3018', .4, 8)
        c.shape(c.smooth([(-172, -92, 'c'), (-120, -128), (0, -140), (120, -128), (172, -92, 'c'), (120, -70), (-120, -70)]), ('#7a5630', '#4a3018', '#a87a48'), depth=(-6, -8), outline=3)
        baby(c, 14, -86, 1.12, awake=True)
        d = c.smooth([(-182, -100, 'c'), (-156, -34), (-110, 0), (110, 0), (156, -34), (182, -100, 'c'), (0, -58)]); c.shape(d, tones('#b98a4c'), depth=(-14, -10), blur=10, outline=3.2)
        with c.clip(d):
            for i in range(-8, 9):
                c.line([(i * 26 - 8, -110), (i * 23, 6)], [2.4, 2.4], INK, .8)
        c.shape(c.ribbon([(-184, -100), (-90, -74), (0, -62), (90, -74), (184, -100)], [17] * 5), tones('#b98a4c'), depth=(-3, -3), blur=3, outline=2.8)
    P(c, 'miriam', 1390, 985, 1.06, pose='walk', mood='talk', look=(-.6, .1), lean=8, near=dict(up=-14, fore=16), far=dict(up=50, fore=96, hand='open'))


@scene('T14X', 'T14', 'Israel Sings to the LORD', 'Exodus 15:1, 20-21', 'On the far shore Miriam and the women play timbrels, and Israel sings to the LORD.',
       'Sa kabilang pampang, tumutugtog ng pandereta si Miriam at ang mga babae, at umaawit ang Israel sa PANGINOON.', 'Sa tabok nga baybayon, nagtugtog og pandereta si Miriam ug ang mga babaye, ug nag-awit ang Israel sa GINOO.', ('timbrel',))
def _(c):
    land(c, sky=('#9fd0de', '#fdefc8'), hills=('#c9ae84', '#bd9d6c', '#c6a56c'), ground=('#e0c48c', '#b99455'), horizon=300, tufts=3, rocks=1, bushes=0, clouds=3)
    c.shape(c.smooth([(-30, 340, 'c'), (400, 334), (1100, 342), (1570, 334, 'c'), (1570, 600, 'c'), (1100, 610), (500, 640), (-30, 620, 'c')]), tones('#4f93a6'), depth=(-6, -22), blur=20, outline=3)
    white = ('#e9f6f4', '#a9d3d8', '#ffffff')
    for x, y, w in ((160, 420, 90), (560, 400, 80), (980, 420, 90), (1360, 400, 90), (330, 500, 120), (800, 510, 120), (1240, 520, 120)):
        c.shape(c.ribbon([(x - w, y), (x, y + 12), (x + w, y)], [2, 9, 2]), white, depth=(-1, -1), blur=1, outline=1.8)
    c.shape(c.ribbon([(-30, 624), (500, 644), (1100, 614), (1570, 604)], [16, 22, 18, 14]), white, depth=(-2, -2), blur=2, outline=2)

    def timbrel(c):
        c.shape(c.smooth(circle(0, -52, 62)), tones('#c98a4a'), depth=(-5, -5), blur=4, outline=3); c.shape(c.smooth(circle(0, -52, 48)), tones('#f3e6c6'), depth=(-4, -4), blur=4, outline=2.4)
        for i in range(8):
            a = i * math.pi / 4; c.shape(c.smooth(circle(56 * math.cos(a), -52 + 56 * math.sin(a), 9, 9, 8)), tones('#e0b04a'), depth=(-1, -1), blur=1, outline=1.8)
    ring = held(timbrel)
    old = like('miriam', age=60, robe='#d98f5a', mantle='shawl', mantlecolor='#5f8a94')
    crowd = (('m1', 90, 800, .6, True), ('w3', 250, 790, .56, True), ('m4', 1180, 800, .6, False), ('m6', 1330, 790, .6, False), ('b1', 1450, 810, .7, False))
    for n, x, y, k, f in crowd if not c.simple else ():
        P(c, n, x, y, k, flip=f, mood='sing', tilt=5, near=REST, far=dict(up=110, fore=150, hand='open', side='palm') if n in ('m1', 'm6') else dict(up=26, fore=60))
    if not c.simple:
        P(c, 'moses', 560, 800, .64, flip=True, mood='sing', look=(0, -.6), tilt=8, near=REST, far=dict(up=60, fore=112, hand='open', side='palm'))
    P(c, 'w1', 290, 1000, .94, flip=True, pose='walk', mood='joy', lean=6, tilt=8, near=dict(up=-60, fore=-130, hand='open'), far=dict(up=60, fore=140, hand='open', side='palm'))
    P(c, old, 850, 1000, 1.0, pose='walk', mood='sing', look=(-.3, -.5), tilt=8, lean=-5, near=dict(to=(40, -640), bend=-1, hand='rest', ha=140), far=dict(up=60, fore=104, hand='grip', under=ring))
    P(c, 'w2', 1210, 1004, .94, pose='walk', mood='joy', lean=8, tilt=-6, near=dict(up=-40, fore=-70, hand='rest'), far=dict(up=70, fore=100, hand='grip', under=ring))
    P(c, 'g1', 1440, 1010, 1.0, mood='joy', tilt=8, look=(-.4, -.4), **PRAISE)


@scene('T18X', 'T18', 'Joshua and Caleb Trust the LORD', 'Numbers 14:6-9', 'Joshua and Caleb speak to the people: the land is good, and the LORD is with us.',
       'Nagsasalita sina Josue at Caleb sa bayan: mabuti ang lupain, at kasama natin ang PANGINOON.', 'Nagsulti si Josue ug Caleb sa katawhan: maayo ang yuta, ug uban kanato ang GINOO.', ('some',))
def _(c):
    place(c, 'TENT-CAMP')
    P(c, 'joshua', 560, 985, 1.0, flip=True, mood='talk', look=(-.5, 0), lean=5, near=dict(to=(-20, -620), bend=-1, hand='rest', ha=112), far=dict(up=70, fore=116, hand='open'))
    P(c, 'caleb', 270, 1000, 1.0, flip=True, mood='talk', look=(-.5, 0), tilt=4, near=dict(to=(-6, -622), bend=-1, hand='rest', ha=118), far=REST)
    P(c, 'm2', 1010, 900, .82, mood='worry', look=(-.4, 0), tilt=-8, near=dict(to=(-30, -640), bend=-1, hand='fist', ha=140), far=REST)
    P(c, 'w4', 1200, 905, .8, mood='sad', tilt=-10, look=(-.2, .5), **CHEST)
    P(c, 'm6', 1370, 900, .84, mood='stern', look=(-.4, 0), near=REST, far=dict(up=30, fore=90, hand='open'))
    P(c, 'm5', 1000, 1010, .94, pose='floor', mood='sad', tilt=-14, look=(-.1, .6), near=dict(up=-10, fore=60), far=dict(up=20, fore=60))
    P(c, 'b2', 1420, 1010, 1.1, mood='smile', look=(-.6, -.2), tilt=4, near=REST, far=dict(up=20, fore=40))


BLUE = '#3f6fa5'


def ark(c, x, y, k=1.0):
    """The ark as it was carried: under a cloth wholly of blue, its staves on the priests' shoulders (Numbers 4:5-6; 7:9)."""
    with c.push(x, y, k):
        gold = tones('#dba83e')
        d = c.smooth([(-150, 0, 'c'), (-146, -130), (-120, -150), (-70, -156), (-40, -190), (0, -176), (40, -190), (70, -156), (120, -150), (146, -130), (150, 0, 'c'), (100, 14), (50, 2), (0, 14), (-50, 2), (-100, 14)])
        c.shape(d, tones(BLUE), depth=(-16, -14), blur=12, outline=3.2, folds=[([(-100, -140), (-110, -60), (-100, 6)], 12), ([(-30, -170), (-40, -70), (-36, 0)], 12), ([(50, -160), (48, -70), (56, 0)], 12), ([(110, -140), (116, -60), (110, 4)], 10)])


def staves(c, x0, x1, y, k=1.0):
    c.shape(c.ribbon([(x0, y), (x1, y)], [15 * k, 15 * k]), tones('#dba83e'), depth=(-3, -4), blur=3, outline=2.8)


PRIEST = [like('priest', age=a, hair=h, robe='#f3ecd8', mantle=None, sash=s) for a, h, s in ((40, 'black', '#a9573a'), (52, 'pepper', '#5f8a94'), (34, 'black', '#a9573a'), (46, 'black', '#5f8a94'), (60, 'pepper', '#a9573a'), (30, 'black', '#5f8a94'), (56, 'white', '#a9573a'))]
SHOULDER = dict(near=REST, far=dict(to=(-196, -742), bend=-1, hand='grip', front=True))


def bearers(c, x, y, k, pose='stand', flip=False, gap=250):
    """Four priests carry the ark; the far pair and the far stave are drawn first."""
    s = -1 if flip else 1
    top = y - 742 * k
    for q in (-1, 1):
        P(c, PRIEST[2 if q < 0 else 3], x + q * gap * k * 1.05 + 46 * k, y - 34 * k, k * .96, pose=pose, flip=flip, mood='calm', near=REST, far=REST)
    staves(c, x - gap * k * 1.9, x + gap * k * 1.9, top - 26 * k, k); ark(c, x + 14 * k, top - 8 * k, k * 1.02); staves(c, x - gap * k * 1.9, x + gap * k * 1.9, top + 6 * k, k)
    for q in (-1, 1):
        P(c, PRIEST[0 if q < 0 else 1], x + q * gap * k * 1.1, y, k, pose=pose, flip=flip, mood='calm', look=(-.3, 0), **SHOULDER)


@scene('T20X', 'T20', 'The Priests Stand in the Jordan', 'Joshua 3:14-17', 'The priests stand firm on dry ground in the Jordan with the ark of the covenant while Israel passes over.',
       'Matatag na nakatayo ang mga saserdote sa tuyong lupa sa Jordan dala ang kaban ng tipan habang tumatawid ang Israel.', 'Lig-ong nagbarog ang mga sacerdote sa mamala nga yuta sa Jordan nga nagdala sa arka sa pakigsaad samtang mitabok ang Israel.', ('ark',))
def _(c):
    land(c, sky=('#a4cfdc', '#fbeecb'), hills=('#b9b98a', '#a9ac74', '#b2b068'), ground=('#d6bb84', '#a98754'), horizon=340, tufts=4, rocks=2, bushes=4, clouds=2)
    c.shape(c.smooth([(-30, 520, 'c'), (420, 500), (1000, 520), (1570, 500, 'c'), (1570, 1060, 'c'), (-30, 1060, 'c')]), tones('#c9a56e'), depth=(-4, -20), blur=20, outline=2.8)
    # the waters which came down from above stood and rose up upon an heap (Joshua 3:16)
    d = c.smooth([(1130, 540, 'c'), (1150, 380), (1210, 270), (1300, 240), (1420, 214), (1570, 220, 'c'), (1570, 700, 'c'), (1400, 640), (1260, 590)])
    c.shape(d, tones('#5b9fb2'), depth=(-18, -16), blur=20, outline=3.4)
    for p in ([(1180, 400), (1290, 300), (1560, 280)], [(1170, 480), (1310, 380), (1560, 370)], [(1190, 550), (1330, 470), (1560, 470)], [(1290, 590), (1400, 560), (1560, 570)]):
        c.shape(c.ribbon(p, [3, 13, 4]), ('#e9f6f4', '#a9d3d8', '#ffffff'), depth=(-1, -1), blur=1, outline=1.8)
    r = random.Random(3)
    for _ in range(26 if not c.simple else 10):
        x, y = r.uniform(20, 1500), r.uniform(720, 1010); s = r.uniform(9, 22)
        c.shape(c.smooth(circle(x, y, s, s * .6, 9)), tones(r.choice(('#b7a58a', '#a8957a', '#c4b294'))), depth=(-3, -3), blur=3, outline=2)
    for i, (n, x, k) in enumerate((('m1', 90, .4), ('w1', 190, .38), ('b1', 268, .5), ('m4', 372, .4), ('w2', 470, .38), ('m2', 1010, .4), ('g1', 1090, .5))):
        P(c, n, x, 660 + i % 2 * 10, k, flip=True, pose='walk', mood='smile', look=(-.3, 0), near=dict(up=-12, fore=12), far=dict(up=20, fore=50))
    beast(c, 640, 668, .42, 'donkey', True)
    bearers(c, 760, 992, .84)


def horn(c, x, y, k=1.0, a=0):
    """A trumpet of a ram's horn, its small end at (x, y), going to the left and up."""
    with c.push(x, y, k, a):
        c.shape(c.ribbon([(6, 0), (-60, 8), (-130, -8), (-178, -62), (-190, -112)], [9, 17, 27, 38, 50]), tones('#d9bd86'), depth=(-5, -5), blur=5, outline=2.8)
        c.shape(c.smooth(circle(-191, -114, 27, 12, 10)), tones('#6d4a2e'), depth=(-1, -1), blur=1, outline=2.4)
        for q in ((-70, 8), (-104, 2), (-138, -14)):
            c.line([(q[0] - 3, q[1] - 13), (q[0] + 3, q[1] + 12)], [2, 2], INK, .7)


def trumpeter(c, p, x, y, k, flip=False):
    P(c, p, x, y, k, flip=flip, pose='walk', mood='calm', look=(-.4, -.1), last=lambda c: horn(c, -34, -800, 1.0, 4),
      near=dict(to=(-104, -778), bend=-1, hand='grip', ha=110, over=True), far=dict(to=(-150, -764), bend=-1, hand='grip'))


@scene('T21', 'T21', 'The Walls of Jericho', 'Joshua 6:3-9', 'Seven priests blow trumpets of rams’ horns before the ark as Israel walks around Jericho.',
       'Hinihipan ng pitong saserdote ang mga trumpetang sungay ng tupa sa unahan ng kaban habang lumilibot ang Israel sa Jerico.', 'Gihuyop sa pito ka sacerdote ang mga trompeta nga sungay sa laking karnero sa unahan sa arka samtang naglibot ang Israel sa Jerico.', ('ark', 'jericho'))
def _(c):
    land(c, sky=('#a9d0da', '#fbeecb'), hills=('#cbb68a', '#c0a673', '#c9ad72'), ground=('#ddc08a', '#b08c55'), horizon=300, tufts=5, rocks=2, bushes=2, clouds=2)
    wall(c, 90, 1450, 560, 330, '#c9ab78', 42, True, (770, 60, 130)); palm(c, 60, 560, .9); palm(c, 1490, 560, 1.0)
    for x in (130, 1330):
        wall(c, x - 60, x + 130, 570, 420, '#bd9d6a', 42, True)
    if not c.simple:
        behind(c)
    for i in range(7):
        trumpeter(c, PRIEST[(i * 3 + 1) % 7], 172 + i * 212, 985 + i % 2 * 14, .64)


def behind(c):
    # the ark follows the priests, and the rereward comes after the ark (Joshua 6:9)
    bearers(c, 1090, 770, .5, 'walk')
    for x, y in ((1330, 770), (1420, 776), (1505, 768)):
        P(c, 'soldier', x, y, .46, pose='walk', near=REST, far=dict(up=20, fore=80, hand='grip', under=held(spear)))
    P(c, 'joshua', 640, 770, .48, pose='walk', mood='calm', near=REST, far=dict(up=36, fore=70))
    for x in (330, 420):
        P(c, 'soldier', x, 768, .46, pose='walk', near=REST, far=dict(up=20, fore=80, hand='grip', under=held(spear)))


@scene('T21X', 'T21', 'The Wall Falls Down Flat', 'Joshua 6:20', 'The people shout with a great shout, and the wall of Jericho falls down flat.',
       'Sumigaw ang bayan nang napakalakas, at bumagsak ang pader ng Jerico.', 'Misinggit ang katawhan sa makusog nga singgit, ug naguba ang paril sa Jerico.', ('jericho',))
def _(c):
    land(c, sky=('#b7cfd2', '#f7e6c0'), hills=('#cbb68a', '#c0a673', '#c9ad72'), ground=('#ddc08a', '#b08c55'), horizon=320, tufts=5, rocks=0, bushes=2, clouds=2)
    wall(c, -30, 420, 640, 400, '#c9ab78', 46, True); wall(c, 1240, 1570, 640, 400, '#c9ab78', 46, True)
    r = random.Random(12)
    dust = ('#ead9b4', '#c9ad7c', '#fff8e4')
    for x, y, k in ((520, 420, 1.2), (760, 470, 1.5), (1010, 410, 1.3), (1180, 520, 1.1), (430, 560, 1.0)):
        c.shape(c.smooth(bumpy(circle(x, y, 130 * k, 74 * k), 14, 60, r)), dust, depth=(-10, -12), blur=16, outline=2.2)

    def block(x, y, w, h, a):
        with c.push(x, y, 1, a):
            box(c, ((-w, h), (w, h), (w, -h), (-w, -h)), tones(r.choice(('#c9ab78', '#bd9d6a', '#d6ba88'))), depth=(-8, -8), outline=3); box(c, ((w, h), (w + 18, h - 16), (w + 18, -h - 14), (w, -h)), tones('#a5865a'), depth=(-3, -3), outline=2.6); box(c, ((-w, -h), (w, -h), (w + 18, -h - 14), (-w + 18, -h - 14)), tones('#e2cb9c'), depth=(-3, -3), outline=2.6)
    for x, y, w, h, a in ((470, 300, 44, 26, -28), (590, 220, 40, 24, 34), (740, 280, 46, 26, -16), (880, 200, 40, 24, 22), (1020, 290, 44, 26, 40), (1160, 330, 42, 26, -30)):
        block(x, y, w, h, a)
    for row, (y, n) in enumerate(((690, 11), (640, 9), (592, 6))):
        for i in range(n):
            block(800 + (i - (n - 1) / 2) * 92 + r.uniform(-10, 10), y + r.uniform(-8, 8), 42, 24, r.uniform(-14, 14))
    shout = dict(mood='sing', tilt=8, look=(-.3, -.4))
    for n, x, y, k, f, arm in (('w1', 90, 850, .62, True, 0), ('m5', 1440, 860, .66, False, 1)):
        P(c, n, x, y, k, flip=f, near=REST, far=dict(up=120 if arm else 60, fore=160 if arm else 112, hand='open', side='palm'), **shout)
    P(c, 'joshua', 250, 1000, .98, flip=True, near=dict(up=-10, fore=20, hand='fist'), far=dict(up=100, fore=134, hand='open', side='palm'), **shout)
    P(c, 'b1', 540, 1012, .92, flip=True, **shout, **PRAISE)
    P(c, 'g1', 950, 1012, .9, **shout, near=REST, far=dict(up=110, fore=150, hand='open', side='palm'))
    trumpeter(c, PRIEST[1], 1180, 1004, .9)
    P(c, 'm1', 1440, 1012, .96, **shout, near=dict(up=-150, fore=-168, hand='open', side='palm'), far=REST)


@scene('T22X', 'T22', 'At the Water', 'Judges 7:4-7', 'Gideon watches his men drink. Some lap water from the hand, and others bow down on their knees.',
       'Pinagmamasdan ni Gideon ang pag-inom ng kanyang mga tauhan. Ang ilan ay umiinom mula sa kamay, at ang iba ay nakaluhod.', 'Gitan-aw ni Gideon ang iyang mga tawo nga nag-inom. Ang uban miinom gikan sa kamot, ug ang uban miluhod.', ('water',))
def _(c):
    place(c, 'JORDAN')
    c.shape(c.smooth([(-30, 900, 'c'), (300, 888), (800, 902), (1200, 890), (1570, 902, 'c'), (1570, 1060, 'c'), (-30, 1060, 'c')]), tones('#5fa3b4'), depth=(-6, -18), blur=18, outline=3)
    for n, x in (('m6', 1250), ('m2', 1130)) if not c.simple else ():
        P(c, n, x, 700, .5, mood='calm', near=REST, far=dict(up=20, fore=80, hand='grip', under=held(spear)))
    P(c, 'gideon', 140, 860, .92, flip=True, mood='calm', look=(-.5, .7), tilt=-10, near=dict(to=(-30, -640), bend=-1, hand='rest', ha=140), far=dict(up=26, fore=84, hand='grip', under=staff()))
    lap = dict(near=dict(to=(-66, -738), bend=-1, hand='rest', ha=150, over=True), far=dict(up=10, fore=50))
    for n, x, y, k in (('m5', 1130, 878, .84), ('m3', 1390, 886, .9)):  # they lap from the hand
        P(c, n, x, y, k, pose='kneel', mood='shut', tilt=-10, lean=8, **lap)
        for q in range(3):
            u, v = x - 78 * k - q % 2 * 14, y - 420 * k + q * 28
            c.shape(c.smooth([(u, v - 14, 'c'), (u + 8, v), (u, v + 9), (u - 8, v)]), ('#dff2f4', '#8fc3cf', '#ffffff'), depth=(-1, -1), blur=1, outline=1.8)
    for n, x, y, k, f in (('m1', 400, 906, .84, True), ('m4', 700, 892, .84, True)) if not c.simple else (('m4', 640, 892, .84, True),):  # they bow down upon their knees
        P(c, n, x, y, k, flip=f, pose='bow', mood='shut', lean=66, tilt=-4, near=dict(up=74, fore=30), far=dict(up=84, fore=30))
    for x, y, w in ((300, 930, 120), (780, 950, 150), (1220, 940, 120), (560, 1000, 120), (1010, 1006, 130)):
        c.shape(c.ribbon([(x - w, y), (x, y + 13), (x + w, y)], [2, 9, 2]), ('#e9f6f4', '#a9d3d8', '#ffffff'), depth=(-1, -1), blur=1, outline=1.8)
