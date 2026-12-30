"""New scenes 3: Ruth to Job."""
import random

from kit import *  # noqa: F401,F403
from kit import P, place, sheep, slab_table
import scenes_a
from scenes_a import scene as _scene
from scenes_b import ripple

SCENES = {}


def scene(ident, *a, **k):
    def add(f):
        _scene(ident, *a, **k)(f)
        SCENES[ident] = scenes_a.SCENES.pop(ident)
        return f
    return add


@scene('T23X', 'T23', 'Ruth Goes With Naomi', 'Ruth 1:14-18', 'Ruth holds on to Naomi on the road and will not leave her, while Orpah goes back.',
       'Kumapit si Ruth kay Naomi sa daan at ayaw siyang iwan, habang bumabalik si Orpa.', 'Mikupot si Ruth kang Naomi sa dalan ug dili mobiya kaniya, samtang mibalik si Orpa.')
def _(c):
    place(c, 'COUNTRY-ROAD')
    P(c, like('w2', mantle='shawl', mantlecolor='#5f8a94'), 880, 640, .42, flip=True, pose='walk', back=True, near=REST, far=REST)
    bundle = lambda c, up: c.shape(c.smooth([up(q) for q in ((60, -690), (150, -700), (196, -640), (186, -560), (120, -530), (70, -570))]), tones('#c98a5a'), depth=(-9, -9), blur=8, outline=3, folds=[([up((90, -680)), up((120, -620)), up((110, -550))], 9)])
    P(c, like('naomi', extra=bundle, mantle=None), 600, 1000, 1.06, mood='sad', look=(-.6, .3), tilt=-10, near=dict(hidden=True, up=16, fore=50), far=REST)
    P(c, 'ruth', 360, 1000, 1.02, flip=True, mood='calm', look=(-.6, -.1), tilt=6, lean=13, near=dict(to=(-120, -600), bend=-1, hand='rest', ha=100), far=dict(to=(-170, -660), bend=-1, hand='rest', ha=100))
    P(c, 'naomi', 600, 1000, 1.06, only='near', near=dict(to=(-148, -560), bend=-1, hand='rest', ha=94))


@scene('T24X', 'T24', 'Here Am I', '1 Samuel 3:4-9', 'At night Samuel runs to old Eli and says, Here am I.',
       'Sa gabi, tumakbo si Samuel sa matandang si Eli at nagsabi, Narito ako.', 'Sa kagabhion, midagan si Samuel ngadto sa tigulang nga si Eli ug miingon, Ania ako.')
def _(c):
    room(c, '#b9a07c', window=(330, 250), night=True, shelf=False)
    glow(c, 1440, 420, 620, '#ffd98a', .8)
    lampstand(c, 1440, 800, 330); lamp(c, 1456, 476, .9)
    # Eli's bed
    wood = tones('#7d5533')
    box(c, ((900, 890), (1480, 890), (1480, 820), (900, 820)), wood, depth=(-5, -8), outline=3.2)
    for x in (930, 1420):
        box(c, ((x, 985), (x + 34, 985), (x + 34, 886), (x, 886)), wood, depth=(-5, -4), outline=3)
    c.shape(c.smooth([(890, 830, 'c'), (900, 780), (1180, 770), (1470, 778), (1490, 830, 'c')]), tones('#e6d6b4'), depth=(-10, -8), blur=8, outline=3)
    c.shape(c.smooth([(1330, 780), (1340, 726), (1420, 712), (1484, 730), (1490, 784)]), tones('#f3ebd8'), depth=(-8, -8), outline=3)
    eli = like('eli', mantle=None, gear=None)
    P(c, eli, 1120, 1010, 1.04, pose='sit', mood='talk', look=(-.1, -.2), tilt=-5, lean=5, near=dict(up=-14, fore=40), far=dict(up=36, fore=96, hand='open'))
    c.shape(c.smooth([(1150, 800), (1260, 770), (1400, 790), (1440, 860), (1420, 960, 'c'), (1290, 940), (1170, 966, 'c'), (1160, 880)]), tones('#6f8f8a'), depth=(-12, -12), outline=3.2, folds=[([(1230, 790), (1250, 860), (1230, 940)], 13), ([(1350, 790), (1370, 860), (1350, 940)], 13)])
    P(c, 'samuelboy', 420, 1000, 1.24, flip=True, pose='walk', mood='talk', look=(-.6, -.1), tilt=6, lean=15, near=dict(up=-34, fore=30), far=dict(up=58, fore=108, hand='open'))


@scene('T26X', 'T26', 'David Speaks to Saul', '1 Samuel 17:32-39', 'David tells king Saul that the LORD will deliver him. Saul’s armour lies on the ground.',
       'Sinasabi ni David kay haring Saul na ililigtas siya ng PANGINOON. Nakalapag sa lupa ang baluti ni Saul.', 'Giingnan ni David si haring Saul nga ang GINOO magluwas kaniya. Naghigda sa yuta ang hinagiban ni Saul.', ('armour',))
def _(c):
    place(c, 'GREEN-HILLS')
    tent(c, 1290, 760, 1.0)
    for x in (60, 1490):
        P(c, 'soldier', x, 820, .7, flip=x < 100, near=REST, far=dict(up=20, fore=80, hand='grip', under=held(spear)))
    seat(c, 1080, 1000, 1.06, 'stool')
    P(c, like('saul', gear='crown'), 1080, 1000, 1.08, pose='sit', mood='worry', look=(-.6, 0), tilt=-3, lean=6, near=dict(to=(-10, -560), bend=-1, hand='fist', ha=100), far=dict(up=30, fore=70, hand='open'))
    brass = tones('#cf973a')
    c.shape(c.smooth([(610, 990, 'c'), (600, 900), (640, 860), (690, 880), (740, 860), (786, 900), (776, 990, 'c')]), brass, depth=(-10, -10), outline=3.2, folds=[([(692, 884), (690, 984)], 8)])
    c.shape(c.smooth([(800, 1000, 'c'), (806, 930), (850, 890), (896, 930), (902, 1000, 'c')]), brass, depth=(-9, -8), outline=3.2); c.shape(c.smooth([(842, 894), (848, 850), (856, 850), (862, 894)]), tones('#a9573a'), outline=2.6)
    P(c, 'david', 430, 1005, 1.0, flip=True, mood='smile', look=(-.6, 0), tilt=4, lean=4, near=dict(up=8, fore=56, hand='grip', under=staff(280, 470)), far=dict(up=92, fore=140, hand='point'))


@scene('T30X', 'T30', 'The Barrel of Meal and the Cruse of Oil', '1 Kings 17:10-16', 'The widow bakes for Elijah and her son. The meal and the oil do not run out.',
       'Nagluto ang balo para kay Elias at sa kanyang anak. Hindi naubos ang harina at ang langis.', 'Nagluto ang balo alang kang Elias ug sa iyang anak. Wala mahurot ang harina ug ang lana.')
def _(c):
    place(c, 'COURTYARD-KITCHEN')
    P(c, 'elijah', 340, 985, 1.0, flip=True, mood='smile', look=(-.5, .5), tilt=-6, near=REST, far=dict(up=44, fore=92, hand='open'))
    table(c, 800, 990, 540, 210, 1.1)
    c.shape(c.smooth([(640, 712, 'c'), (600, 640), (606, 550), (640, 500, 'c'), (790, 500, 'c'), (824, 550), (830, 640), (790, 712, 'c')]), tones('#c0774a'), depth=(-18, -10), outline=3.4)
    c.shape(c.smooth(circle(715, 498, 82, 20)), tones('#f6ecd4'), depth=(-4, -5), outline=3); c.shape(c.smooth(bumpy(circle(715, 488, 62, 24), 5, 26, c.rng)), tones('#fffaf0'), depth=(-5, -6), outline=2.4)
    vial(c, 912, 722, 1.35, 0, '#9a6a40'); bread(c, 1010, 716, 1.0, True); bread(c, 1012, 700, .96, True)
    P(c, like('w1', robe='#6f7f8a'), 1200, 985, 1.0, mood='joy', look=(-.6, .5), tilt=-9, lean=6, front=lambda c: bowl(c, -160, -500, 1.15, '#a9764c', '#f3ead2'), near=dict(to=(-116, -506), bend=-1, hand='rest', ha=96), far=dict(to=(-196, -496), bend=-1, hand='rest', ha=96))
    P(c, 'b2', 1430, 1010, 1.12, mood='joy', look=(-.6, -.3), tilt=8, **WELCOME)


@scene('T31X', 'T31', 'Elijah Repairs the Altar', '1 Kings 18:30-35', 'Elijah builds the altar of the LORD again with twelve stones while the people watch.',
       'Muling itinayo ni Elias ang dambana ng PANGINOON gamit ang labindalawang bato habang nanonood ang bayan.', 'Gitukod pag-usab ni Elias ang halaran sa GINOO gamit ang napulo ug duha ka bato samtang nagtan-aw ang katawhan.', ('some',))
def _(c):
    land(c, sky=('#9dbccb', '#f9e6bf'), hills=('#bda683', '#ae9770', '#b59c68'), ground=('#cdb07a', '#9f8050'), horizon=430, tufts=8, rocks=3, bushes=3, clouds=2)
    crowd = (('m1', 1050, .56, 'calm'), ('w3', 1150, .54, 'worry'), ('m5', 1250, .56, 'calm'), ('w1', 1360, .54, 'calm'), ('m6', 1470, .57, 'worry'))
    for i, (n, x, k, mood) in enumerate(crowd):
        P(c, n, x, 800 + i % 2 * 14, k, mood=mood, look=(-.5, .2), near=REST if i % 2 else dict(to=(-20, -620), bend=-1, hand='rest', ha=112), far=REST)
    c.shape(c.smooth([(360, 990), (480, 940), (760, 930), (1040, 944), (1140, 990), (1010, 1022), (760, 1030), (480, 1024)]), tones('#8a6a42'), depth=(-6, -8), outline=3)  # the trench
    r = random.Random(6)
    tone = ('#b7a58a', '#a8957a', '#c4b294')
    n = 0
    for row, count in enumerate((5, 4, 2)):
        for i in range(count):
            w, x, y = 100, 760 + (i - (count - 1) / 2) * 104 + (0 if row < 2 else -52), 976 - row * 78
            c.shape(c.smooth([(x - w * .5, y), (x - w * .52, y - 48), (x - w * .3, y - 76), (x + w * .26, y - 78 + r.uniform(-3, 3)), (x + w * .5, y - 46), (x + w * .48, y), (x, y + 3)]), tones(tone[n % 3]), depth=(-10, -9), blur=7, outline=3.2)
            n += 1

    def twelfth(c):
        c.shape(c.smooth([(-206, -506), (-214, -560), (-180, -596), (-116, -596), (-86, -560), (-92, -510), (-146, -500)]), tones('#c4b294'), depth=(-10, -9), blur=7, outline=3.2)
    P(c, 'elijah', 420, 960, .98, flip=True, mood='calm', look=(-.6, .6), tilt=-10, lean=12, front=twelfth, near=dict(to=(-108, -500), bend=-1, hand='rest', ha=96), far=dict(to=(-190, -494), bend=-1, hand='rest', ha=96))
    for a, b in (((160, 1010), (330, 990)), ((150, 988), (320, 1012))):
        c.shape(c.ribbon([a, b], [24, 22]), WOOD, depth=(-4, -4), outline=2.8)


@scene('T32X', 'T32', 'Naaman Is Healed', '2 Kings 5:14-15', 'Naaman comes up from the Jordan with clean skin, and his servants rejoice.',
       'Umahon si Naaman sa Jordan na malinis na ang balat, at nagalak ang kanyang mga lingkod.', 'Mihaw-as si Naaman gikan sa Jordan nga limpyo na ang panit, ug nalipay ang iyang mga sulugoon.', ('water',))
def _(c):
    place(c, 'JORDAN')
    c.shape(c.smooth([(900, 870, 'c'), (980, 790), (1200, 740), (1570, 720, 'c'), (1570, 960, 'c')]), tones('#c9ae74'), depth=(-6, -14), blur=14, outline=2.8)
    for n, x, k, pose in (('m5', 1180, .74, dict(mood='joy', near=REST, far=dict(up=70, fore=122, hand='open', side='palm'))), ('m4', 1350, .74, dict(mood='smile', **CHEST))):
        P(c, n, x, 800, k, look=(-.6, .2), tilt=-3, **pose)
    robe = tones('#8c3b34')
    c.shape(c.smooth([(1080, 860), (1090, 800), (1150, 776), (1220, 800), (1236, 860), (1160, 876)]), robe, depth=(-10, -10), outline=3, folds=[([(1120, 796), (1140, 830), (1120, 866)], 9)])
    c.shape(c.smooth([(-30, 780, 'c'), (300, 766), (800, 800), (1200, 900), (1570, 920, 'c'), (1570, 1060, 'c'), (-30, 1060, 'c')]), tones('#5fa3b4'), depth=(-6, -18), blur=18, outline=3)
    P(c, like('naaman', robe='#e9dcc0', gear=None, armour=None, mantle=None, sleeve='short'), 640, 1200, 1.16, mood='joy', look=(-.3, .8), tilt=-9, shadow=False, near=dict(up=-10, fore=100, hand='open', side='back'), far=dict(up=40, fore=122, hand='open', side='palm'))
    c.shape(c.smooth([(-30, 880, 'c'), (300, 890), (640, 872), (1000, 892), (1300, 940), (1570, 950, 'c'), (1570, 1060, 'c'), (-30, 1060, 'c')]), tones('#5fa3b4'), depth=(-6, -16), blur=18, outline=2.6)
    for x, y, w in ((640, 906, 190), (300, 940, 130), (960, 950, 130), (560, 990, 160), (1240, 1000, 130), (160, 830, 100)):
        ripple(c, x, y, w)
    r = random.Random(4)
    for _ in range(12):
        x, y, s = r.choice((r.uniform(440, 520), r.uniform(770, 850))), r.uniform(560, 830), r.uniform(7, 12)
        c.shape(c.smooth([(x, y - s * 1.8, 'c'), (x + s, y), (x, y + s), (x - s, y)]), ('#dff2f4', '#8fc3cf', '#ffffff'), depth=(-1, -1), blur=1, outline=1.8)


@scene('T33X', 'T33', 'Jonah Under the Gourd', 'Jonah 4:5-11', 'Jonah sits in the shade of the gourd and looks at the city that God spared.',
       'Nakaupo si Jonas sa lilim ng halamang tumubo at nakatingin sa lunsod na hindi winasak ng Dios.', 'Naglingkod si Jonas sa landong sa tanom ug nagtan-aw sa siyudad nga wala laglaga sa Dios.', ('gourd',))
def _(c):
    land(c, sky=('#f2c98a', '#fdf0cf'), hills=('#d3b083', '#c7a06c', '#cca765'), ground=('#dcb67a', '#b18850'), horizon=420, tufts=5, rocks=3, bushes=2, clouds=1)
    c.shape(c.smooth(circle(250, 190, 78)), ('#fff0b0', '#f0c860', '#fffbe0'), depth=(-3, -3), outline=2.6)
    far_town(c, 500, 9, .3, 90, 620, rise=60); wall(c, 60, 700, 560, 130, '#c9a97a', 26, True, (380, 34, 80))
    # the booth and the gourd that came up over it
    for x in (900, 1420):
        beam(c, (x, 960), (x + 6, 380), 24, '#8a6a48')
    beam(c, (850, 390), (1480, 380), 24, '#8a6a48')
    P(c, 'jonah', 1150, 1000, 1.1, pose='floor', mood='worry', look=(-.7, -.1), tilt=-6, lean=4, near=dict(to=(-40, -740), bend=-1, hand='fist', ha=150), far=dict(up=10, fore=60))
    vine = tones('#6f8a3a')
    c.shape(c.ribbon([(1440, 990), (1462, 800), (1424, 620), (1454, 440), (1340, 340), (1120, 320), (930, 350), (880, 470)], [26, 22, 20, 18, 18, 16, 14, 8]), vine, depth=(-3, -3), outline=2.8)

    def leaf(x, y, k, a):
        with c.push(x, y, k, a):
            c.shape(c.smooth([(0, 40, 'c'), (-50, 34), (-78, -4), (-46, -20, 'c'), (-40, -60), (0, -88, 'c'), (40, -60), (46, -20, 'c'), (78, -4), (50, 34)]), tones('#8aa64a'), depth=(-9, -9), blur=8, outline=2.8)
            c.line([(0, 36), (0, -60)], [2.6, 1.4], INK, .8)
            for s in (-1, 1):
                c.line([(0, 10), (s * 46, -4)], [2, 1.2], INK, .8)
    for x, y, k, a in ((880, 340, 1.0, -30), (980, 270, 1.1, -10), (1090, 340, 1.0, 14), (1180, 256, 1.15, 4), (1290, 330, 1.05, -12), (1390, 270, 1.1, 16), (1476, 380, 1.0, 40), (1486, 560, .9, 60), (1400, 660, .8, -40), (1478, 780, .85, 50), (870, 470, .8, -10)):
        leaf(x, y, k, a)
    for x, y in ((1010, 420), (1330, 428)):
        c.shape(c.smooth([(x - 8, y - 40), (x + 8, y - 40), (x + 14, y - 10), (x + 34, y + 30), (x + 20, y + 66), (x - 20, y + 66), (x - 34, y + 30), (x - 14, y - 10)]), tones('#d9b04a'), depth=(-7, -5), outline=2.8)


@scene('T35X', 'T35', 'Daniel Prays at His Open Window', 'Daniel 6:10', 'Daniel kneels by his open windows toward Jerusalem and gives thanks to God, as he did before.',
       'Lumuhod si Daniel sa tabi ng bukas na mga bintana na nakaharap sa Jerusalem at nagpasalamat sa Dios, gaya ng dati.', 'Miluhod si Daniel tupad sa mga bukas nga bintana nga nag-atubang sa Jerusalem ug nagpasalamat sa Dios, sama sa una.', ('watchers',))
def _(c):
    room(c, '#d2b283', window=(-400, 100), shelf=False)
    # two wide open windows with shutters
    for x in (330, 760):
        c.shape(c.smooth(quad((x - 130, 520), (x + 130, 520), (x + 130, 190), (x - 130, 190))), ('#bfe0e4', '#8dbcc4', '#eef8f2'), depth=(-4, -4), outline=3.4)
        c.shape(c.smooth([(x - 128, 518, 'c'), (x - 128, 440), (x - 40, 400), (x + 60, 430), (x + 128, 410), (x + 128, 518, 'c')]), tones('#b9b37c'), depth=(-4, -8), outline=2.4)
        for s in (-1, 1):
            q = x + s * 130
            c.shape(c.smooth(quad((q, 524), (q + s * 78, 556), (q + s * 78, 156), (q, 186))), tones('#9a6a40'), depth=(-6, -6), outline=3.2)
            for y in (270, 356, 442):
                c.line([(q + s * 8, y), (q + s * 70, y - (270 - y) * .04)], [2.4, 2.4], INK, .7)
        box(c, ((x - 150, 548), (x + 150, 548), (x + 150, 520), (x - 150, 520)), tones('#a87546'), outline=3)
    if not c.plain:
        c.fill('M210 540L540 540L980 1024L420 1024Z', '#fff3c4', .28, 14)
    # two of the men who wanted to find a fault look in at the door
    box(c, ((1200, 860), (1450, 860), (1450, 300), (1200, 300)), ('#6d5440', '#3a2a1e', '#8a6f56') if not c.plain else tones('#ffffff'), outline=3.4)
    P(c, like('m2', robe='#5f7f8a'), 1370, 856, .6, mood='stern', look=(-.8, .3), near=REST, far=REST)
    P(c, like('m6', robe='#8f5a4a'), 1284, 860, .58, mood='talk', look=(-.8, .3), tilt=-4, near=REST, far=dict(up=40, fore=92, hand='point'))
    rug(c, 300, 960, 1010, 110, '#7f4a52'); jar(c, 1100, 850, .8)
    P(c, 'daniel', 700, 1006, 1.16, pose='kneel', **PRAY)


@scene('T36X', 'T36', 'Esther Speaks at the Banquet', 'Esther 7:1-6', 'At the banquet queen Esther tells the king the truth, and Haman is afraid.',
       'Sa piging, sinabi ni reyna Esther sa hari ang katotohanan, at natakot si Haman.', 'Sa kumbira, gisultihan ni rayna Ester ang hari sa kamatuoran, ug nahadlok si Haman.')
def _(c):
    hall(c, '#d6b98a', drape='#7f4a72')
    P(c, like('m3', robe='#4f5a4a', mantlecolor='#b98a3f', gear=None), 1320, 990, 1.0, mood='fear', look=(-.6, .1), lean=-9, tilt=4, near=dict(up=-20, fore=16, hand='open'), far=dict(up=56, fore=112, hand='open', side='palm'))
    P(c, 'king', 820, 1010, 1.06, flip=True, mood='stern', look=(-.6, 0), near=dict(up=-10, fore=30, hand='fist'), far=dict(up=30, fore=70, hand='open'), shadow=False)
    P(c, 'esther', 390, 1000, 1.04, flip=True, mood='talk', look=(-.6, .1), tilt=3, near=dict(to=(-10, -620), bend=-1, hand='rest', ha=112), far=dict(up=70, fore=94, hand='point'))
    slab_table(c, 560, 1180, 900, 790, '#efe3c6')
    bowl(c, 700, 852, 1.0, '#d9a93f'); fruit(c, 676, 800, 22, '#a9573a'); fruit(c, 716, 798, 22, '#7f9a4c'); fruit(c, 698, 778, 22, '#e0a23f')
    cup(c, 840, 872, 1.1); cup(c, 1040, 870, 1.1); plate(c, 940, 856, .9); bread(c, 940, 850, .8, True)


@scene('T37X', 'T37', 'Ezra Reads the Law', 'Nehemiah 8:1-8', 'Ezra stands on a platform of wood and reads the book of the law, and all the people listen.',
       'Nakatayo si Ezra sa plataporma na kahoy at binabasa ang aklat ng kautusan, at nakikinig ang buong bayan.', 'Nagbarog si Esdras sa entablado nga kahoy ug nagbasa sa basahon sa kasugoan, ug naminaw ang tibuok katawhan.', ('some',))
def _(c):
    place(c, 'CITY-GATE')
    wood = tones('#a87546')
    for x, k in ((1066, .58), (1450, .58)) if not c.simple else ():  # others stand beside him
        P(c, 'm6' if x < 1200 else 'm2', x, 790, k, mood='calm', look=(-.3, .3), near=REST, far=REST)
    ezra = like('priest', robe='#e6d8b6', mantle='cloak', mantlecolor='#5f7f6a')
    P(c, ezra, 1280, 790, .8, mood='talk', look=(-.4, .5), tilt=-5, front=lambda c: scroll(c, -170, -540, 1.05, 0, 170, 120), near=dict(to=(-92, -540), bend=-1, hand='grip', ha=96), far=dict(to=(-262, -534), bend=-1, hand='grip', ha=96))
    box(c, ((1010, 960), (1530, 960), (1530, 800), (1010, 800)), wood, depth=(-12, -12), outline=3.4); box(c, ((996, 812), (1544, 812), (1544, 784), (996, 784)), tones('#b98a5a'), outline=3.2)
    for x in range(1090, 1520, 86):
        c.line([(x, 818), (x, 954)], [2.6, 2.6], INK, .7)
    crowd = [('m1', 110, 880, .74), ('w1', 260, 872, .7), ('m5', 410, 880, .74), ('w3', 560, 874, .7), ('m4', 710, 880, .74), ('w2', 860, 876, .7)]
    front = [('w4', 180, 1010, .92, CHEST), ('b1', 400, 1012, 1.06, dict(near=REST, far=REST)), ('m3', 600, 1010, .94, dict(near=REST, far=REST)), ('g1', 800, 1012, 1.06, PRAISE)]
    for i, (n, x, y, k) in enumerate(crowd if not c.simple else crowd[::3]):
        P(c, n, x, y, k, flip=True, mood='calm', look=(-.5, -.3), tilt=4, near=REST if i % 2 else dict(to=(-20, -620), bend=-1, hand='rest', ha=112), far=REST)
    for n, x, y, k, pose in front:
        P(c, n, x, y, k, flip=True, mood='smile' if n in ('b1', 'g1') else 'calm', look=(-.6, -.4), tilt=6, **pose)


@scene('T38X', 'T38', 'The LORD Blesses Job', 'Job 42:10-15', 'The LORD blesses Job again. He is well, with his daughters beside him and many animals.',
       'Muling pinagpala ng PANGINOON si Job. Malusog siya, kasama ang kanyang mga anak na babae at maraming hayop.', 'Gipanalanginan pag-usab sa GINOO si Job. Himsog siya, uban sa iyang mga anak nga babaye ug daghang mananap.', ('some',))
def _(c):
    place(c, 'GREEN-HILLS')
    tent(c, 1330, 720, .7)
    for x, y, k, kind, f in ((150, 640, .44, 'camel', False), (330, 650, .42, 'ox', True), (1010, 640, .42, 'donkey', False), (520, 630, .4, 'camel', True)):
        beast(c, x, y, k, kind, f)
    for x, y, k, f in ((90, 860, .34, False), (240, 900, .4, True), (1420, 900, .38, False), (1290, 850, .3, True)):
        sheep(c, x, y, k, f)
    P(c, like('w1', robe='#d98f7a', age=22), 490, 990, .96, flip=True, mood='joy', look=(-.6, 0), tilt=5, near=REST, far=dict(up=44, fore=80, hand='rest'))
    P(c, like('w2', robe='#5f8f8a', age=20), 1010, 995, .96, mood='smile', look=(-.6, 0), tilt=-7, near=dict(to=(-10, -622), bend=-1, hand='rest', ha=112), far=dict(up=36, fore=70, hand='rest'))
    P(c, like('job', robe='#e2d3ac', mantle='cloak', mantlecolor='#5f7fa0', sash='#a9573a'), 750, 1000, 1.04, mood='joy', look=(-.2, -.8), tilt=9, near=dict(up=-48, fore=-104, hand='open'), far=dict(up=48, fore=104, hand='open'))
    P(c, 'g2', 1230, 1012, 1.12, mood='joy', look=(-.5, -.3), lean=6, near=REST, far=dict(up=70, fore=118, hand='open', side='palm'))
