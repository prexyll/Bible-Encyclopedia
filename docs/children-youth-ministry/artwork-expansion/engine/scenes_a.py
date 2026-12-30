"""New scenes 1: foundations and Genesis to Exodus."""
from kit import *  # noqa: F401,F403
from kit import P, place, samples, scenes_t, sheep, slab_table

SCENES = {}


def scene(ident, lesson, title, ref, en, tl, ceb, imagined=(), kind='event', ages='LE BA RT', sheet=True, simple=False, picture=True, box=None):
    """ident: the subject, X for an extra scene, or the subject itself for a new or corrected main picture."""
    def add(f):
        SCENES[ident] = dict(draw=f, lesson=lesson, title=title, ref=ref, alt=dict(en=en, tl=tl, ceb=ceb), imagined=imagined, kind=kind, ages=ages.split(), sheet=sheet, simple=simple, picture=picture, box=box)
        return f
    return add


GRASS_LAND = dict(sky=('#a5d2e2', '#fbf4d8'), hills=('#a9c396', '#93b278', '#9fbd68'), ground=('#a5ba63', '#87a04e'))


@scene('F01', 'F01', 'The Bible Is God’s Word', '2 Timothy 3:15-16', 'A grandmother reads the Bible to two children who listen closely.',
       'Binabasa ng lola ang Biblia sa dalawang batang nakikinig nang mabuti.', 'Gibasa sa lola ang Biblia sa duha ka bata nga naminaw pag-ayo.', kind='today')
def _(c):
    modern_room(c, '#ead9bc', ('#c79565', '#97683f')); pane(c, 330, 270, 380, 320, bars=1, frame='#a87546')
    for x in (110, 550):
        c.shape(c.smooth([(x - 44, 70, 'c'), (x + 44, 70, 'c'), (x + 38, 300), (x + 50, 510, 'c'), (x, 520), (x - 50, 510, 'c'), (x - 38, 300)]), tones('#d98f5a'), folds=[([(x - 14, 80), (x - 12, 300), (x - 20, 505)], 10), ([(x + 16, 80), (x + 14, 300), (x + 20, 505)], 10)], outline=2.8)
    beam(c, (330, 112), (330, 428), 9, '#a87546'); beam(c, (144, 270), (516, 270), 9, '#a87546'); beam(c, (40, 66), (620, 66), 14); bookshelf(c, 1390, 660, 1.45); plant(c, 1180, 640, 1.0)
    rug(c, 150, 1050, 1220, 170, '#7f9a86')
    chair = tones('#a9673f')
    # Tim leans over the back of the chair to see the page
    P(c, 'tim', 1122, 960, 1.2, mood='joy', look=(-.6, .9), tilt=-16, lean=17, shadow=False, near=dict(up=-6, fore=40), far=dict(up=30, fore=80))
    c.shape(c.smooth([(730, 960, 'c'), (736, 560), (786, 430), (920, 392), (1050, 440), (1096, 580), (1100, 960, 'c')]), chair, depth=(-20, -16), blur=16, outline=3.6)
    P(c, 'tim', 1122, 960, 1.2, only='near', lean=17, near=dict(to=(-46, -560), bend=-1, hand='rest', ha=84))
    P(c, 'lola', 870, 1010, 1.12, pose='sit', mood='smile', look=(-.6, .8), tilt=-12, lean=5, front=lambda c: bible(c, -172, -500, 1.15, -5), near=dict(to=(-92, -492), bend=-1, hand='grip', ha=96), far=dict(to=(-250, -470), bend=-1, hand='grip', ha=96))
    c.shape(c.smooth([(926, 1000, 'c'), (928, 768), (976, 724), (1076, 724), (1116, 768), (1116, 1000, 'c')]), chair, depth=(-16, -14), blur=14, outline=3.4)
    # Nena sits on the rug, leans in and points at a line of the page
    P(c, 'nena', 392, 1012, 1.34, flip=True, pose='kneel', mood='joy', look=(-.6, .3), tilt=-4, lean=9, near=dict(up=8, fore=36, hand='rest'), far=dict(up=48, fore=74, hand='point'))


@scene('F05', 'F05', 'God’s Three Requirements', '1 Peter 1:15-16; Hebrews 9:22; Hebrews 11:6', 'A teacher and children hold three large cards: a crown, a cross and an open hand.',
       'Hawak ng guro at ng mga bata ang tatlong malalaking kard: korona, krus at bukas na kamay.', 'Gikuptan sa magtutudlo ug sa mga bata ang tulo ka dagkong kard: korona, krus ug abli nga kamot.', ('cards3',), 'today')
def _(c):
    place(c, 'SUNDAY-SCHOOL')
    wcard = lambda c, w, h: c.shape(c.smooth(quad((-w, h), (w, h), (w, -h), (-w, -h))), ('#fbf7ea', '#cdbf9f', '#ffffff'), depth=(-5, -5), blur=5, outline=3.4)

    def crown(c):
        with c.push(-150, -560, 1, -3):
            wcard(c, 118, 136); g = tones('#e0a93a')
            c.shape(c.smooth([(-70, 54, 'c'), (-88, -52, 'c'), (-44, -10, 'c'), (0, -78, 'c'), (44, -10, 'c'), (88, -52, 'c'), (70, 54, 'c')]), g, depth=(-7, -7), outline=3); c.shape(c.smooth(quad((-72, 84), (72, 84), (70, 54), (-70, 54))), g, outline=3)
            for x, y in ((-88, -58), (0, -86), (88, -58)):
                c.shape(c.smooth(circle(x, y, 11)), tones('#a9573a'), depth=(-2, -2), blur=2, outline=2.4)

    def crosscard(c):
        with c.push(-150, -560, 1, 2):
            wcard(c, 118, 136); r = tones('#a4342c')
            c.shape(c.smooth(quad((-18, 104), (18, 104), (18, -36), (66, -36), (66, -68), (18, -68), (18, -108), (-18, -108), (-18, -68), (-66, -68), (-66, -36), (-18, -36))), r, depth=(-5, -5), blur=5, outline=3)

    def handcard(c):
        with c.push(-150, -560, 1, -2):
            wcard(c, 118, 136)
            pts = [(-40, 108), (-46, 40), (-76, 8), (-92, -22), (-76, -34), (-44, -8), (-46, -60), (-44, -92), (-26, -92), (-20, -56), (-16, -106), (4, -108), (8, -58), (16, -98), (36, -96), (34, -48), (46, -72), (64, -66), (56, -10), (48, 40), (44, 108)]
            c.shape(c.smooth(pts), tones('#d9a070'), depth=(-7, -6), blur=6, outline=3)
            for q in ([(-14, -48), (-10, -20)], [(12, -50), (12, -20)], [(-34, 24), (0, 10), (34, 26)]):
                c.line(q, [2, 3, 1] if len(q) == 3 else [2.4, 1.4], INK, .8)
    grip = dict(near=dict(to=(-40, -520), bend=-1, hand='grip', ha=96), far=dict(to=(-262, -520), bend=-1, hand='grip', ha=96, front=False))
    P(c, 'ana', 1290, 1004, .98, mood='smile', look=(-.6, .5), tilt=-7, lean=3, near=REST, far=dict(up=52, fore=108, hand='open'))
    P(c, 'tim', 930, 1010, 1.22, mood='joy', look=(-.1, .1), tilt=5, front=handcard, **grip)
    P(c, 'jo', 600, 1006, 1.08, mood='smile', look=(-.2, 0), tilt=-3, front=crosscard, **grip)
    P(c, 'nena', 300, 1010, 1.2, mood='joy', look=(.2, 0), tilt=4, front=crown, **grip)


@scene('F08', 'F08', 'Saved by Grace Through Faith', 'Ephesians 2:8-9', 'A father gives a wrapped present, and his child receives it with open hands.',
       'Ibinibigay ng ama ang isang regalo, at tinatanggap ito ng bata nang bukas ang mga kamay.', 'Gihatag sa amahan ang usa ka regalo, ug gidawat kini sa bata nga bukas ang mga kamot.', ('gift',), 'words', picture=False, simple=False)
def _(c):
    place(c, 'FAMILY-ROOM')

    def gift(c):
        with c.push(-216, -510, 1.05, 0):
            t, g = tones('#e0a93a'), tones('#7f9a4c')
            box(c, ((-100, 40), (30, 62), (30, -70), (-100, -88)), t, outline=3.2); box(c, ((30, 62), (100, 36), (100, -86), (30, -70)), (t[1], t[1], t[0]), outline=3.2); box(c, ((-100, -88), (30, -70), (100, -86), (-26, -106)), (t[2], t[0], t[2]), outline=3.2)
            box(c, ((-50, 49), (-22, 54), (-22, -77), (-50, -81)), g, outline=2.6)
            for s in (-1, 1):
                c.shape(c.smooth([(0, -96), (s * 30, -146), (s * 78, -150), (s * 74, -112), (s * 30, -94)]), g, depth=(-4, -4), outline=2.8)
            c.shape(c.smooth(circle(0, -100, 17, 14)), g, outline=2.6)
    seat(c, 1130, 1010, 1.08, 'stool')
    P(c, 'nena', 520, 1010, 1.2, flip=True, mood='joy', look=(-.6, .2), tilt=4, lean=7, near=dict(up=20, fore=74, hand='open'), far=dict(up=44, fore=84, hand='open'))
    P(c, 'dad', 1130, 1010, 1.08, pose='sit', mood='smile', look=(-.6, .3), tilt=-4, lean=9, front=gift, near=dict(to=(-126, -484), bend=-1, hand='rest', ha=80), far=dict(to=(-210, -456), bend=-1, hand='rest', ha=84))


@scene('F10', 'F10', 'Salvation and Baptism', 'Acts 8:36-39; Romans 6:4', 'A pastor lifts a believer up out of the river after baptizing him, while the church watches with joy.',
       'Itinataas ng pastor mula sa ilog ang isang mananampalatayang binautismuhan niya, at masayang nanonood ang iglesia.', 'Gipatindog sa pastor gikan sa suba ang usa ka magtotoo nga iyang gibautismohan, ug malipayong nagtan-aw ang iglesya.', ('immersion',), 'today', box=(110, 40, 1476))
def _(c):
    land(c, horizon=330, tufts=8, rocks=0, bushes=5, clouds=2, **GRASS_LAND)
    tree(c, 1400, 500, 1.2, '#6f9152'); palm(c, 120, 500, .9)
    # the church on the bank: each one takes part in another way
    P(c, 'lola', 310, 606, .57, flip=True, mood='joy', tilt=3, near=dict(to=(-60, -600), bend=-1, hand='rest', ha=110), far=dict(to=(-76, -590), bend=-1, hand='rest', ha=100))
    P(c, 'mara', 205, 604, .55, flip=True, mood='smile', look=(-.4, .5), tilt=-8, near=REST, far=dict(up=40, fore=70))
    P(c, 'nena', 432, 618, .7, flip=True, mood='joy', lean=8, near=REST, far=dict(up=112, fore=150, hand='open', side='palm'))
    P(c, 'dad', 1350, 604, .57, mood='smile', look=(-.5, .6), tilt=-8, lean=3, near=REST, far=dict(up=24, fore=46))
    P(c, 'mum', 1450, 610, .55, mood='sing', tilt=5, **CHEST)
    P(c, 'tim', 1250, 622, .7, pose='walk', mood='joy', lean=12, near=dict(up=-30, fore=20), far=dict(up=92, fore=122, hand='open', side='palm'))
    blue = tones('#5fa3b4')
    c.shape(c.smooth([(-30, 624, 'c'), (300, 610), (768, 626), (1200, 610), (1570, 626, 'c'), (1570, 1060, 'c'), (-30, 1060, 'c')]), blue, depth=(-6, -20), blur=20, outline=3)
    # the believer rises and looks up; the pastor bends over him with one arm behind his back
    pastor = dict(pose='stand', mood='joy', look=(-.6, .6), tilt=-6, lean=7, shadow=False)
    P(c, 'pastor', 1010, 1200, 1.14, near=dict(hidden=True), far=dict(hidden=True), **pastor)
    P(c, like('kai', shirt='#f3ead2'), 640, 1250, 1.1, mood='joy', lean=-16, tilt=17, look=(-.2, -.9), shadow=False, near=dict(to=(-6, -560), bend=-1, hand='rest', ha=110), far=dict(up=76, fore=140, hand='open', side='palm'))
    P(c, 'pastor', 1010, 1200, 1.14, only='near', near=dict(to=(-196, -520), bend=-1, hand='rest', ha=92), **pastor)
    front = c.smooth([(-30, 806, 'c'), (200, 816), (460, 798), (700, 820), (960, 800), (1240, 816), (1570, 804, 'c'), (1570, 1060, 'c'), (-30, 1060, 'c')])
    c.shape(front, blue, depth=(-6, -16), blur=18, outline=2.4)
    white = ('#e9f6f4', '#a9d3d8', '#ffffff')
    for x, y, w in ((760, 862, 170), (1090, 872, 120), (520, 930, 150), (930, 942, 180), (300, 870, 120), (1380, 900, 120), (170, 975, 130), (1240, 985, 150), (640, 995, 120)):
        c.shape(c.ribbon([(x - w, y), (x - w * .4, y + 16), (x + w * .4, y + 16), (x + w, y)], [2, 11, 11, 2]), white, depth=(-1, -1), blur=1, outline=1.8)
    r = c.rng
    for x0, x1, y0, y1, n in ((440, 560, 560, 780, 11), (700, 790, 700, 790, 5)):
        for _ in range(n):
            x, y, s = r.uniform(x0, x1), r.uniform(y0, y1), r.uniform(7, 12)
            c.shape(c.smooth([(x, y - s * 1.8, 'c'), (x + s, y), (x, y + s), (x - s, y)]), ('#dff2f4', '#8fc3cf', '#ffffff'), depth=(-1, -1), blur=1, outline=1.8)


def furs(name, color):
    """Coats of skins (Genesis 3:21)."""
    def fur(c, up):
        for y, w, a in ((-700, 82, 0), (-300, 86, 0)):
            pts = [up((x, y + (10 if i % 2 else -8))) for i, x in enumerate(range(-int(w), int(w) + 1, 18))]
            c.shape(c.ribbon(pts, [20] * len(pts)), tones(mix(color, '#fff3d4', .35)), depth=(-3, -3), blur=3, outline=2.2)
    return like(name, robe=color, sash='#5a3a22', collar=color, sleeve='short', extra=lambda c, up: None)


@scene('T03X', 'T03', 'God’s Promise and Care', 'Genesis 3:15, 21', 'Adam and Eve wear coats of skins that God made for them, and look up as they remember His promise.',
       'Suot nina Adan at Eva ang mga damit na balat na ginawa ng Dios para sa kanila, at tumitingala sila habang inaalala ang Kanyang pangako.', 'Nagsul-ob si Adan ug Eva sa mga sinina nga panit nga gihimo sa Dios alang kanila, ug mihangad sila samtang nahinumdom sa Iyang saad.', ('unseen', 'coats'))
def _(c):
    place(c, 'GARDEN')
    if not c.plain:
        for q, a in ((700, .55), (420, .7)):
            glow(c, 760, 60, q, '#fff0b8', a)
    skins = [('adam', '#9a6f45', 620, 1.02, dict(mood='worry', look=(-.4, -.9), tilt=10, near=dict(up=-2, fore=12), far=dict(up=30, fore=72, hand='open'))),
             ('eve', '#b58a5c', 960, .99, dict(mood='smile', look=(-.3, -1), tilt=12, near=dict(to=(-24, -610), bend=-1, hand='rest', ha=112), far=REST))]
    for n, col, x, k, pose in skins:
        def spots(c, up, col=col):
            r = __import__('random').Random(5)
            for px, py in ((-44, -640), (36, -600), (-20, -560), (50, -660), (-40, -420), (24, -380), (-8, -320), (52, -300), (-52, -300)):
                q = up((px, py)) if py < -480 else (px, py)
                c.shape(c.smooth(circle(q[0], q[1], r.uniform(9, 15), r.uniform(7, 11), 7)), tones(mix(col, '#4a2c18', .4)), depth=(-1, -1), blur=1, outline=1.4)
        P(c, like(n, robe=col, sash='#5a3a22', sleeve='short', hem='calf', extra=spots), x, 980, k, flip=n == 'adam', **pose)
    green = tones('#6f8a3a')
    c.shape(c.ribbon([(1170, 985), (1220, 966), (1270, 985), (1320, 1002), (1370, 984), (1420, 968), (1470, 978), (1500, 966)], [6, 20, 24, 24, 24, 22, 24, 20]), green, depth=(-3, -4), blur=3, outline=2.8)
    c.shape(c.smooth([(1486, 978), (1492, 950), (1522, 940), (1546, 952), (1540, 976), (1510, 984)]), green, depth=(-3, -3), blur=3, outline=2.8); c.blob(1518, 956, 3.6, 3.6, '#1c0e07', 1, 0)


@scene('T07X', 'T07', 'Abram Looks at the Stars', 'Genesis 15:5-6', 'At night Abram looks up at more stars than he can count, and believes the LORD.',
       'Sa gabi, tinitingala ni Abram ang mga bituing hindi niya mabilang, at sumasampalataya siya sa PANGINOON.', 'Sa kagabhion, mihangad si Abram sa mga bitoon nga dili niya maihap, ug mituo siya sa GINOO.', ('unseen',))
def _(c):
    land(c, night=True, horizon=620, tufts=12, rocks=3, bushes=3)
    tent(c, 1290, 850, 1.05, '#8a6a52'); tent(c, 1010, 760, .5, '#7d6149')
    fire(c, 1050, 900, .7); glow(c, 1050, 860, 330, '#ffb45a', .7)
    star = lambda x, y, s, a=0: c.shape(c.smooth([(x + (s if i % 2 == 0 else s * .42) * math.sin(i * math.pi / 5 + a), y - (s if i % 2 == 0 else s * .42) * math.cos(i * math.pi / 5 + a), 'c') for i in range(10)]), ('#fff0b0', '#e6c45a', '#ffffff'), depth=(-1, -1), blur=1, outline=1.8)
    r = __import__('random').Random(4)
    spots = [(x + r.uniform(-34, 34), y + r.uniform(-24, 24)) for y in range(60, 470, 92) for x in range(60 + (y // 92 % 2) * 60, 1510, 128)]
    for x, y in spots:
        if not (180 < x < 560 and y > 130):
            star(x, y, r.uniform(12, 25) if not c.simple else 28, r.uniform(-.3, .3))
    P(c, 'abraham', 380, 1010, 1.02, flip=True, mood='joy', look=(-.4, -1), tilt=15, lean=-5, near=dict(to=(-20, -610), bend=-1, hand='rest', ha=112), far=dict(up=112, fore=142, hand='open', side='palm'))


@scene('T08X', 'T08', 'Abraham and Isaac Climb the Mountain', 'Genesis 22:6-8', 'Isaac carries the wood up the mountain and asks a question. Abraham walks beside him with the fire.',
       'Pasan ni Isaac ang kahoy paakyat ng bundok at nagtatanong siya. Kasabay niyang lumalakad si Abraham na may dalang apoy.', 'Gipas-an ni Isaac ang kahoy patungas sa bukid ug nangutana siya. Naglakaw tupad niya si Abraham nga nagdala sa kalayo.', ('knife',))
def _(c):
    land(c, sky=('#8fc0d2', '#fbe9c4'), hills=('#c9b088', '#bda074', '#c7a970'), ground=('#d2b37c', '#a5824e'), horizon=520, tufts=4, rocks=0, bushes=3, clouds=3)
    c.shape(c.smooth([(820, 660, 'c'), (1040, 520), (1210, 380), (1380, 250), (1560, 180, 'c'), (1560, 760, 'c'), (820, 760, 'c')]), tones('#b9946a'), depth=(-24, -20), blur=22, outline=3, folds=[([(1230, 390), (1240, 540), (1180, 700)], 14), ([(1400, 260), (1420, 460), (1370, 690)], 14)])
    c.shape(c.smooth([(-30, 1000, 'c'), (300, 950), (760, 850), (1160, 740), (1566, 600, 'c'), (1566, 1060, 'c'), (-30, 1060, 'c')]), tones('#cda972'), depth=(-10, -26), blur=24, outline=3)
    for x, y, k in ((1330, 790, .9), (1440, 760, .6), (120, 1000, .8), (980, 960, 1.0)):
        rock(c, x, y, k)
    tuft(c, 860, 990, 1.5); tuft(c, 1250, 900, 1.4); bush(c, 1420, 700, .9, '#7c8c4a')

    def pot(c):
        with c.push(0, 10):
            bowl(c, 0, 44, .9, '#7a5a40'); fire(c, 0, 14, .8, False)
    P(c, 'abraham', 380, 962, .98, flip=True, pose='walk', mood='sad', look=(-.5, .5), tilt=-9, lean=5, near=dict(up=6, fore=66, hand='grip', under=held(pot)), far=dict(up=46, fore=70))

    def load(c, up):
        for i, (a, b) in enumerate(((0, 0), (26, 12), (12, 30), (44, 34), (-8, 46), (30, 56))):
            q, w = up((88 + a, -770 + b * 1.4)), up((112 + a, -470 + b))
            c.shape(c.ribbon([q, w], [30, 28]), tones(('#94683a', '#7a5232', '#a87546')[i % 3]), depth=(-5, -4), blur=4, outline=2.8)
        for y in (-690, -540):
            q, w = up((70, y)), up((158, y + 26)); c.line([q, w], [8, 8], '#4e2f18')
    P(c, like('isaac', extra=load), 800, 880, 1.02, flip=True, pose='walk', mood='talk', look=(.8, -.2), tilt=8, lean=13, near=dict(to=(20, -640), bend=-1, hand='grip', ha=150), far=dict(up=36, fore=70))
