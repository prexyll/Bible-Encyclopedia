"""Jesus and His Church. Jesus is drawn as a man in simple clothes: no halo, no light around His head."""
from cast import CAST
from paint import INK, mix, tones
from people import CARRY, CHEST, GIVE, HOLD, HOLD_BABY, POINT, PRAISE, PRAY, PRAY_HELD, REST, TALK, TEACH, WELCOME, WOOD, held, person, spear, staff, toward
from places import lampstand, manger_back, manger_front, stable, swell
from scenery import *  # noqa: F401,F403

SCENES = {}
STAFF = dict(near=REST, far=dict(up=30, fore=88, hand='grip', under=staff()))
LAP = dict(near=dict(up=14, fore=66), far=dict(up=-6, fore=62))  # each hand on its own thigh


def scene(ident, ref, en, tl, ceb):
    def add(f):
        SCENES[ident] = dict(draw=f, ref=ref, alt=dict(en=en, tl=tl, ceb=ceb))
        return f
    return add


def P(c, name, x, y, k=.6, **pose):
    person(c, CAST[name] if isinstance(name, str) else name, x, y, k, **pose)


def pool(c, y, y1=1050, x0=-20, x1=1560, a=.94):
    """Water in front of people who stand in it."""
    d = c.smooth([(x0, y, 'c'), ((x0 * 2 + x1) / 3, y - 5), ((x0 + x1 * 2) / 3, y + 5), (x1, y, 'c'), (x1, y1, 'c'), (x0, y1, 'c')])
    c.fill(d, '#5f9ba8', a)
    with c.clip(d):
        for i in range(int((x1 - x0) * (y1 - y) / 2600)):
            x, yy = c.rng.uniform(x0, x1), c.rng.uniform(y + 8, y1)
            c.line([(x, yy), (x + 34, yy - 5), (x + 70, yy)], [.5, 4, .5], c.rng.choice(['#e6f3f0', '#3f7480', '#b5dadb']), .6)


def ripple(c, x, y, w):
    for k in (1, 1.5):
        c.line([(x - w * k, y), (x - w * k * .4, y + 9 * k), (x + w * k * .4, y + 9 * k), (x + w * k, y)], [1, 4, 4, 1], '#eef7f3', .85)


@scene('J01', 'Luke 2:7-16', 'Baby Jesus lies in a manger with Mary and Joseph beside Him as shepherds come.', 'Nakahiga ang sanggol na Jesus sa sabsaban, katabi sina Maria at Jose, habang dumarating ang mga pastol.', 'Naghigda ang masuso nga si Jesus sa pasungan, tupad ni Maria ug Jose, samtang miabot ang mga magbalantay.')
def _(c):
    stable(c); beast(c, 1440, 800, .82, 'ox')
    lampstand(c, 640, 770, 250); glow(c, 640, 500, 330, '#ffd98a', .7); glow(c, 760, 720, 420, '#ffd98a', .6)
    P(c, 'josephn', 1190, 925, .68, mood='smile', look=(-.2, 1), tilt=-8, **CHEST)
    manger_back(c, 760, 905, .95); baby(c, 770, 712, 1.4, awake=True, lie=-80); manger_front(c, 760, 905, .95)
    P(c, 'mary', 1050, 965, .68, pose='kneel', mood='smile', look=(-.3, 1), tilt=-10, near=dict(up=8, fore=50), far=dict(up=30, fore=66))
    P(c, 'm3', 290, 925, .62, flip=True, mood='joy', near=REST, far=dict(up=20, fore=84, hand='grip', under=staff())); P(c, 'b1', 555, 975, .72, flip=True, pose='kneel', mood='joy', near=REST, far=REST); P(c, 'm5', 120, 940, .62, flip=True, mood='smile', **CHEST); sheep(c, 370, 985, .24, True)


@scene('J02', 'Matthew 2:9-11', 'Wise men kneel before the young child Jesus and Mary in a house, with gifts.', 'Nakaluhod ang mga pantas sa harap ng batang Jesus at ni Maria sa bahay, may dalang mga handog.', 'Nangluhod ang mga maalamon atubangan sa batang si Jesus ug ni Maria sa balay, nga may mga gasa.')
def _(c):
    room(c, night=True, window=(470, 210), shelf=False); c.blob(474, 170, 7, 7, '#fff6c8', 1, 0); glow(c, 474, 170, 50, '#fff0b0', .9); glow(c, 1000, 640, 520, '#ffd98a', .65)
    seat(c, 1130, 940, .7, 'stool'); P(c, 'mary', 1130, 940, .7, pose='sit', mood='smile', near=dict(up=14, fore=60), far=dict(up=20, fore=40)); P(c, dict(CAST['jesusboy'], age=2), 975, 975, .9, mood='smile', near=REST, far=dict(up=50, fore=86, hand='open'))

    def chest(c):
        c.shape(c.smooth([(-226, -520, 'c'), (-112, -520, 'c'), (-112, -582, 'c'), (-168, -606), (-226, -582, 'c')]), ('#d9a93f', '#8a5c17', '#ffe9a0'), depth=(-6, -5), blur=5, outline=2.8); c.line([(-226, -580), (-112, -580)], [3, 3], INK)

    def phial(c):
        jar(c, -170, -528, .5, '#7a4a8a')

    def pot(c):
        bowl(c, -166, -540, .95, '#d9a93f', '#e9dcc0')
    for n, x, y, pose, f, col in (('m2', 725, 960, 'kneel', chest, '#3f6f8a'), ('m4', 450, 950, 'kneel', phial, '#8c3b34'), ('m1', 200, 930, 'stand', pot, '#5f7f4a')):
        P(c, dict(CAST[n], mantle='cloak', mantlecolor=col, trim_hem='#d9a93f', gear='turban'), x, y, .66, flip=True, pose=pose, mood='smile', front=f, **CARRY)
    P(c, 'josephn', 1360, 930, .68, mood='calm', near=REST, far=REST)


@scene('J03', 'Luke 2:46-49', 'Twelve-year-old Jesus sits with the teachers in the temple, listening and asking questions.', 'Nakaupo ang labindalawang taong Jesus kasama ang mga guro sa templo, nakikinig at nagtatanong.', 'Naglingkod ang dose anyos nga si Jesus uban sa mga magtutudlo sa templo, naminaw ug nangutana.')
def _(c):
    hall(c, '#dfcba4'); 
    for n, x, m, a in (('m4', 1300, 'smile', LAP), ('m2', 1060, 'calm', CHEST)):
        seat(c, x, 920, .68, 'bench'); P(c, n, x, 920, .68, pose='sit', mood=m, **a)
    seat(c, 270, 920, .68, 'bench'); P(c, 'nicodemus', 270, 920, .68, flip=True, pose='sit', mood='talk', near=dict(up=14, fore=66), far=dict(up=50, fore=98, hand='open'))
    seat(c, 690, 940, .68, 'stool'); P(c, 'jesusboy', 690, 940, .8, flip=True, pose='sit', mood='talk', near=dict(up=14, fore=66), far=dict(up=50, fore=104, hand='open')); P(c, 'mary', 90, 850, .5, flip=True, mood='joy', near=REST, far=REST); scroll(c, 890, 950, .62, -5)


@scene('J04', 'John 1:29-34', 'John the Baptist points to Jesus by the river.', 'Itinuturo ni Juan Bautista si Jesus sa tabi ng ilog.', 'Gitudlo ni Juan Bautista si Jesus daplin sa suba.')
def _(c):
    painted(c, 'water'); P(c, 'jesus', 420, 880, .62, flip=True, pose='walk', mood='calm', near=REST, far=REST); P(c, 'john', 960, 950, .74, mood='talk', near=REST, far=dict(up=70, fore=94, hand='point')); P(c, 'm5', 1190, 940, .66, mood='smile', **CHEST); P(c, 'w1', 1370, 950, .64, mood='calm', near=REST, far=REST)


@scene('J05', 'Matthew 3:16-17', 'Jesus comes up out of the water after John baptized Him, and the Spirit comes down like a dove.', 'Umahon si Jesus sa tubig matapos bautismuhan ni Juan, at bumaba ang Espiritu na gaya ng kalapati.', 'Mihaw-as si Jesus gikan sa tubig human bautismohi ni Juan, ug mikanaog ang Espiritu sama sa salampati.')
def _(c):
    land(c, path=False, rocks=0, tufts=0, bushes=9); palm(c, 170, 520, .55); palm(c, 1400, 510, .5); water(c, 500, 1024, deep='#4f8d9a'); c.fill(c.smooth([(620, -20, 'c'), (820, -20, 'c'), (980, 560, 'c'), (520, 560, 'c')]), '#fff6d6', .5, 30)
    P(c, 'jesus', 720, 1080, .84, mood='pray', shadow=False, tilt=PRAY['tilt'], near=PRAY['near'], far=PRAY['far']); P(c, 'john', 1010, 1080, .84, mood='calm', shadow=False, near=REST, far=dict(to=toward('john', 1010, 1080, .84, 862, 560), bend=-1, hand='rest', ha=84))
    water(c, 800, 1024, deep='#4a8794', light='#5f9ba8', n=60); ripple(c, 730, 806, 120); ripple(c, 1010, 806, 120); bird(c, 730, 200, 1.2, '#fbf8ee')


@scene('J06', 'Matthew 4:1-4', 'Jesus stands alone in the wilderness among the stones, trusting the words of God.', 'Nag-iisa si Jesus sa ilang sa gitna ng mga bato, nagtitiwala sa salita ng Dios.', 'Nag-inusara si Jesus sa kamingawan taliwala sa mga bato, nagsalig sa pulong sa Dios.')
def _(c):
    painted(c, 'horeb'); P(c, 'jesus', 800, 950, .84, mood='calm', look=(-.3, -.4), near=REST, far=dict(up=44, fore=104, hand='open'))
    for x, y, k in ((430, 960, .8), (520, 985, .6), (350, 990, .6), (1130, 970, .9), (1230, 990, .6)):
        rock(c, x, y, k, '#c9a87a')


@scene('J07', 'Mark 1:16-20', 'Jesus calls the fishermen Simon and Andrew beside the sea of Galilee.', 'Tinatawag ni Jesus ang mga mangingisdang sina Simon at Andres sa tabi ng dagat ng Galilea.', 'Gitawag ni Jesus ang mga mangingisda nga si Simon ug Andres daplin sa dagat sa Galilea.')
def _(c):
    painted(c, 'lake'); boat(c, 1180, 730, .95, sail=False); boat_front(c, 1180, 730, .95)
    P(c, 'jesus', 330, 950, .76, flip=True, mood='smile', near=REST, far=dict(up=58, fore=104, hand='open')); P(c, 'peter', 760, 950, .7, mood='joy', near=REST, far=dict(up=30, fore=80)); P(c, 'andrew', 990, 950, .7, mood='smile', **CHEST)
    net_heap(c, 1300, 995, .9)


@scene('J08', 'John 3:1-8', 'Nicodemus talks with Jesus at night.', 'Nakikipag-usap si Nicodemo kay Jesus sa gabi.', 'Nakigsulti si Nicodemo kang Jesus sa kagabhion.')
def _(c):
    room(c, night=True, window=(760, 190), shelf=False); glow(c, 760, 640, 480, '#ffd98a', .8)
    seat(c, 430, 940, .8, 'bench'); P(c, 'jesus', 430, 940, .8, flip=True, pose='sit', mood='talk', near=dict(up=14, fore=66), far=dict(up=48, fore=100, hand='open')); seat(c, 1130, 940, .8, 'bench'); P(c, 'nicodemus', 1130, 940, .8, pose='sit', mood='worry', near=dict(up=14, fore=66), far=dict(up=24, fore=74)); table(c, 770, 930, 230, 160); lamp(c, 770, 768, 1.2)


@scene('J09', 'John 4:7-26', 'Jesus talks with the woman of Samaria beside the well.', 'Nakikipag-usap si Jesus sa babaeng taga-Samaria sa tabi ng balon.', 'Nakigsulti si Jesus sa babaye nga taga-Samaria tupad sa atabay.')
def _(c):
    painted(c, 'well'); picture(c, 'objects/OBJ-STONE-WELL-SAMARIA.projection.webp', 560, 620, 420, 340); seat(c, 370, 950, .74); P(c, 'jesus', 370, 950, .74, flip=True, pose='sit', mood='talk', near=dict(up=14, fore=66), far=dict(up=54, fore=104, hand='open')); P(c, 'samaritan', 1130, 960, .76, mood='calm', **CHEST); picture(c, 'objects/OBJ-WATER-JAR-SAMARIA.projection.webp', 930, 800, 130, 170)


@scene('J10', 'Matthew 7:24-27', 'A house stands firm on the rock while a house on sand falls in the storm.', 'Matatag ang bahay sa bato habang bumabagsak ang bahay sa buhangin sa bagyo.', 'Lig-on ang balay sa bato samtang napukan ang balay sa balas sa unos.')
def _(c):
    land(c, sky=('#5f6d7c', '#b9bcb0'), hills=('#8d9580', '#828a6e', '#8f8a68'), ground=('#c9ad7c', '#a07f52'), clouds=0, bushes=3)
    for x, y in ((200, 100), (560, 70), (950, 110), (1340, 80)):
        cloud(c, x, y, 2.3, '#6f7884')
    c.shape(c.smooth([(820, 900, 'c'), (900, 800), (1060, 768), (1290, 776), (1440, 820), (1520, 900, 'c')]), tones('#d9bd8a'), depth=(-10, -14), outline=2.8)
    with c.push(1120, 850, 1.15, 13):
        house(c, -130, 0, 270, 200, '#d3b184')
        for q in ([(-20, -200), (0, -150), (-30, -100), (10, -40), (-8, 0)], [(90, -200), (70, -130), (100, -80)]):
            c.line(q, [2, 7, 6, 5, 2][:len(q)], '#3f2a1c')
    for x, y, r in ((960, 850, .5), (1330, 850, .6)):
        rock(c, x, y, r, '#c9a87a')
    swell(c, 850, 1010, 4, '#4f7f8c', True, 20)
    rk = c.smooth([(30, 1000, 'c'), (70, 850), (110, 720), (190, 636), (380, 610), (590, 618), (700, 700), (736, 850), (790, 1000, 'c'), (420, 1030)]); c.shape(rk, tones('#a3937c'), depth=(-22, -28), blur=22, outline=3.6)
    with c.clip(rk):
        for q in ([(200, 650), (170, 760), (210, 870), (180, 990)], [(400, 640), (430, 730), (390, 830), (420, 960)], [(590, 640), (560, 760), (610, 880), (590, 990)], [(90, 800), (190, 780), (300, 810)], [(430, 850), (560, 830), (700, 860)]):
            c.line(q, [2, 12, 8, 2], '#6b5d4a', .4, 5); c.line(q, [.6, 3, 2, .6], INK, .6)
    house(c, 230, 646, 290, 216, '#dcc49c')
    for x, w in ((60, 190), (260, 230), (500, 210), (690, 130)):  # the flood beats against the rock
        c.line([(x, 942), (x + w * .3, 906), (x + w * .6, 926), (x + w, 946)], [3, 24, 17, 3], '#eef7f3', .92, 2)
    swell(c, 950, 1000, 2, '#4f7f8c', True, 18)
    for i in range(130):
        x, y = c.rng.uniform(0, 1560), c.rng.uniform(0, 860); c.line([(x, y), (x - 14, y + 44)], [1, 2.6], '#e6eef0', .55)


@scene('J11', 'Luke 8:5-8', 'A sower scatters seed on the path, the stones, the thorns and the good ground.', 'Naghahasik ang manghahasik ng binhi sa daan, sa batuhan, sa tinikan at sa mabuting lupa.', 'Nagsabod ang magpupugas og binhi sa dalan, sa batoon, sa katunokan ug sa maayong yuta.')
def _(c):
    land(c, path=False, tufts=6, rocks=0); tree(c, 1420, 600, .8)
    c.fill(c.smooth([(-20, 1040, 'c'), (-20, 880, 'c'), (300, 700, 'c'), (420, 700, 'c'), (270, 1040, 'c')]), '#e6cfa0', 1, 4)
    for i in range(16):
        rock(c, c.rng.uniform(400, 620), c.rng.uniform(760, 1000), c.rng.uniform(.25, .5))
    for x, y in ((690, 1000), (730, 900), (660, 840), (760, 970)):
        bush(c, x, y, .9, '#76804c')
        for a in range(5):
            c.line([(x - 30 + a * 16, y - 20), (x - 34 + a * 18, y - 74)], [4, 1], '#5e4a2a')
    c.fill(c.smooth([(840, 1040, 'c'), (860, 700, 'c'), (1560, 700, 'c'), (1560, 1040, 'c')]), '#7a5230', .95, 5)
    for i in range(7):
        c.line([(860, 730 + i * 46), (1200, 736 + i * 46), (1556, 728 + i * 46)], [3, 8, 3], '#50331c', .6)
    for i in range(6):
        wheat(c, 1200, 1530, 760 + i * 46, .5 + i * .06, 13)

    def bag(c):
        c.shape(c.smooth([(36, -560), (96, -570), (112, -450), (60, -420), (18, -450)]), tones('#c9a56a'), depth=(-6, -6), outline=2.8); c.shape(c.ribbon([(-60, -724), (-14, -650), (60, -560)], [11, 11, 11]), tones('#8a5c34'), blur=2, depth=(-2, -2), outline=2)
    P(c, dict(CAST['m3'], mantle=None), 1010, 950, .76, pose='walk', mood='smile', front=bag, near=dict(up=8, fore=30, hand='grip'), far=dict(up=64, fore=80, hand='open'))
    for i in range(26):
        x = c.rng.uniform(470, 850); c.blob(x, 700 + (850 - x) * .32 + c.rng.uniform(-50, 60), 5, 4, '#f0d58a', 1, 0)
    for x, y in ((230, 860), (300, 800)):
        bird(c, x, y, .5, '#6b5a4a', True, False)


@scene('J12', 'Mark 4:37-41', 'Jesus stands in the ship and tells the storm to be still while the disciples look on.', 'Nakatayo si Jesus sa daong at inuutusan ang bagyo na tumahimik habang nakatingin ang mga alagad.', 'Nagtindog si Jesus sa sakayan ug gimandoan ang unos nga mohilom samtang nagtan-aw ang mga tinun-an.')
def _(c):
    wash(c, '#56657a', '#c9c3ae', 0, 700)
    for x, y in ((180, 110), (560, 70), (980, 120), (1380, 90)):
        cloud(c, x, y, 2.4, '#76808c')
    water(c, 470, 1024, storm=True); swell(c, 500, 880, 5, '#3f7480', True, 30); boat(c, 780, 850, 1.75, sail=False)
    k = .68
    P(c, 'peter', 800, 850, k * .95, mood='fear', shadow=False, **CHEST); P(c, 'johnd', 965, 860, k * .92, mood='worry', shadow=False, near=dict(up=0, fore=60), far=REST); P(c, 'andrew', 1130, 855, k * .9, mood='fear', shadow=False, near=REST, far=REST); P(c, 'jesus', 560, 850, k, mood='calm', shadow=False, near=REST, far=dict(up=84, fore=108, hand='open'))
    boat_front(c, 780, 850, 1.75); swell(c, 905, 1005, 3, '#3f7480', True, 18)


@scene('J13', 'John 6:9-11', 'A lad gives his five loaves and two fishes, and Jesus gives thanks.', 'Ibinibigay ng bata ang limang tinapay at dalawang isda, at nagpapasalamat si Jesus.', 'Gihatag sa bata ang lima ka tinapay ug duha ka isda, ug nagpasalamat si Jesus.')
def _(c):
    painted(c, 'hill')
    for i in range(20):
        x = 60 + i * 76 + c.rng.uniform(-14, 14); P(c, c.rng.choice(['m1', 'm3', 'w1', 'w2', 'm5', 'w3', 'm2']), x, 640 + (i % 3) * 22, .2, pose='floor', near=REST, far=REST, flip=x < 760)
    P(c, 'jesus', 900, 950, .78, mood='pray', tilt=PRAY['tilt'], near=PRAY['near'], far=PRAY['far']); P(c, 'b1', 580, 960, .86, flip=True, mood='smile', look=(0, -.6), front=lambda c: basket(c, -168, -536, 1.0, loaves(5, 2)), **CARRY); P(c, 'andrew', 1160, 950, .72, mood='smile', **CHEST); P(c, 'philip', 1370, 950, .7, mood='worry', near=REST, far=REST)


@scene('J14', 'Luke 10:33-35', 'The Samaritan kneels to help the hurt man beside the road.', 'Lumuhod ang Samaritano upang tulungan ang sugatang lalaki sa tabi ng daan.', 'Miluhod ang Samarianhon aron tabangan ang samaran nga tawo daplin sa dalan.')
def _(c):
    painted(c, 'horeb'); beast(c, 1240, 860, 1.05, 'donkey')
    P(c, 'm2', 120, 700, .3, pose='walk', near=REST, far=REST); P(c, 'priest', 250, 690, .28, pose='walk', near=REST, far=REST)
    P(c, dict(CAST['m1'], gear='band', gearcolor='#f3ead2', mantle=None), 610, 960, .74, flip=True, pose='floor', mood='sad', lean=-10, near=REST, far=dict(up=30, fore=70), look=(0, -.5))
    P(c, dict(CAST['m3'], robe='#c9a052', mantlecolor='#3f7f6a'), 900, 960, .76, pose='kneel', mood='worry', lean=6, look=(-.2, .5), near=dict(up=14, fore=60), far=dict(up=52, fore=76, hand='rest')); jar(c, 1120, 985, .45); bowl(c, 1190, 985, .5, filled='#d9b45a')


@scene('J15', 'Luke 15:4-6', 'The shepherd carries the lost sheep home on his shoulders with joy.', 'Buong galak na pasan ng pastol ang nawalang tupa pauwi.', 'Malipayong gipas-an sa magbalantay ang nawala nga karnero pauli.')
def _(c):
    painted(c, 'pasture')
    for x, y, k, f in ((230, 880, .28, False), (360, 930, .3, False), (150, 960, .32, True), (480, 890, .27, False), (1330, 890, .28, False)):
        sheep(c, x, y, k, f)
    P(c, dict(CAST['m3'], mantle=None, robe='#d9b878'), 850, 950, .8, pose='walk', mood='joy', front=lambda c: sheep(c, 10, -604, .54), near=dict(to=(52, -596), bend=-1, hand='grip', ha=120, l1=.8, l2=.72), far=dict(to=(-64, -596), bend=1, hand='grip', ha=-120, l1=.8, l2=.72, front=True))


@scene('J16', 'Luke 15:20-24', 'The father runs to hug his son who came home.', 'Tumatakbo ang ama upang yakapin ang anak na umuwi.', 'Midagan ang amahan aron gakson ang anak nga miuli.')
def _(c):
    land(c); house(c, 1080, 720, 360, 260); tree(c, 180, 620, .95)
    son = dict(CAST['m5'], robe='#a58a68', shoes=None); hold = dict(to=toward('m2', 840, 950, .76, 640, 470), bend=-1, hand='rest', ha=88)
    P(c, 'm2', 840, 950, .76, only='far', far=hold)  # his far arm goes behind his son
    P(c, son, 640, 950, .74, flip=True, mood='sad', tilt=-12, look=(0, .6), near=REST, far=REST)
    P(c, 'm2', 840, 950, .76, pose='walk', mood='joy', tilt=-6, near=dict(to=toward('m2', 840, 950, .76, 672, 520), bend=-1, hand='rest', ha=92), far=dict(hidden=True)); P(c, 'm1', 1290, 860, .5, mood='joy', near=REST, far=dict(up=50, fore=110, hand='open'))


@scene('J17', 'Mark 10:13-16', 'Jesus sits and welcomes the children.', 'Nakaupo si Jesus at tinatanggap ang mga bata.', 'Naglingkod si Jesus ug gidawat ang mga bata.')
def _(c):
    painted(c, 'hill'); seat(c, 860, 940, .8); P(c, 'jesus', 860, 940, .8, pose='sit', mood='smile', near=dict(up=14, fore=66), far=dict(to=toward('jesus', 860, 940, .8, 690, 590, 'sit'), bend=-1, hand='rest', ha=96))
    P(c, 'g1', 600, 960, .8, flip=True, mood='joy', near=REST, far=REST); P(c, 'b2', 430, 965, .82, flip=True, mood='smile', near=REST, far=REST); P(c, 'b1', 1100, 965, .8, mood='joy', **CHEST); P(c, 'g2', 270, 970, .8, flip=True, mood='smile', near=REST, far=REST); P(c, 'w1', 1300, 940, .68, mood='smile', front=lambda c: baby(c, -78, -556, 1.1), **HOLD_BABY)


def graveclothes(c):
    """Strips of linen wound round body and legs, one end hanging loose (John 11:44)."""
    linen = ('#fbf6e6', '#c9b48a', '#ffffff')
    for a, b, q in ((-668, -632, 62), (-600, -640, 68), (-560, -524, 70), (-470, -508, 74), (-410, -372, 82), (-320, -356, 88), (-262, -226, 92), (-170, -206, 98), (-112, -84, 100)):
        c.shape(c.ribbon([(-q + 9, a), (0, (a + b) / 2 + 9), (q - 5, b)], [17, 27, 17]), linen, depth=(-3, -5), blur=4, outline=2)
    c.shape(c.smooth([(60, -520, 'c'), (88, -516, 'c'), (112, -430), (104, -350, 'c'), (78, -346, 'c'), (84, -430)]), linen, depth=(-4, -3), blur=4, outline=2.2)


@scene('J18', 'John 11:41-44', 'Jesus calls and Lazarus comes out of the tomb alive as Martha and Mary look on.', 'Tumawag si Jesus at lumabas si Lazaro sa libingan na buhay habang nakatingin sina Marta at Maria.', 'Mitawag si Jesus ug migula si Lazaro sa lubnganan nga buhi samtang nagtan-aw si Marta ug Maria.')
def _(c):
    land(c, rocks=3); tomb(c, 1130, 850, 1.35); P(c, dict(CAST['lazarus'], robe='#f3ead2', mantle=None, gear='turban', gearcolor='#fbf6e6', sash=None), 1090, 880, .62, mood='smile', near=REST, far=REST, front=graveclothes)
    P(c, 'jesus', 560, 950, .76, flip=True, mood='talk', near=REST, far=dict(up=72, fore=112, hand='open')); P(c, 'martha', 350, 950, .68, flip=True, mood='joy', **CHEST); P(c, 'maryb', 170, 960, .68, flip=True, mood='joy', near=REST, far=REST)


@scene('J19', 'Luke 19:4-6', 'Zacchaeus looks down from the sycomore tree as Jesus calls him.', 'Nakatingin si Zaqueo mula sa puno ng sikomoro habang tinatawag siya ni Jesus.', 'Nagtan-aw si Zaqueo gikan sa kahoyng sikomoro samtang gitawag siya ni Jesus.')
def _(c):
    land(c); village(c, 480, .4, 4, x0=60, x1=700); tree(c, 1080, 900, 1.85, '#7b8c4e')
    bark = tones('#8b6a48'); c.shape(c.smooth([(1050, 730, 'c'), (1010, 672), (930, 612), (820, 574), (770, 566, 'c'), (830, 556), (950, 574), (1050, 618), (1120, 660, 'c')]), bark, depth=(-8, -8), outline=3.2); c.line([(1076, 640), (1084, 690), (1070, 740)], [46, 58, 34], bark[0], 1, 4)
    P(c, 'zacchaeus', 930, 640, .56, pose='sit', mood='joy', shadow=False, look=(-.4, .8), near=dict(up=-6, fore=20), far=dict(up=50, fore=110, hand='open'))
    P(c, 'jesus', 500, 960, .76, flip=True, mood='smile', look=(-.3, -1), near=REST, far=dict(up=84, fore=128, hand='open')); P(c, 'm1', 290, 950, .68, flip=True, mood='calm', near=REST, far=REST, look=(-.3, -.6)); P(c, 'w3', 130, 960, .66, flip=True, mood='smile', near=REST, far=REST, look=(-.3, -.6)); P(c, 'm4', 1350, 960, .68, mood='stern', look=(-.3, -.4), **CHEST)


@scene('J20', 'Matthew 21:7-9', 'Jesus rides toward Jerusalem while people hold branches and spread clothes.', 'Nakasakay si Jesus patungong Jerusalem habang may hawak na sanga at naglalatag ng damit ang mga tao.', 'Nagsakay si Jesus paingon sa Jerusalem samtang naggunit og mga sanga ug nagbuklad og bisti ang mga tawo.')
def _(c):
    land(c); wall(c, 0, 620, 560, 190, '#cdb48a', 30, True, (180, 56, 130)); palm(c, 1380, 660, 1.0)

    def frond(c):
        c.line([(0, 60), (0, -60), (20, -200)], [8, 7, 3], '#6f8a48')
        for i in range(9):
            y = -40 - i * 17
            for s in (-1, 1):
                c.line([(i * 2, y), (s * 46 + i * 2, y - 40)], [8, 2], '#7f9c50')
    beast(c, 830, 880, 1.3, 'donkey'); P(c, 'jesus', 870, 880, .74, pose='sit', seat=76, mood='calm', shadow=False, near=dict(up=14, fore=60, hand='grip'), far=dict(up=-4, fore=58, hand='grip'))
    for x, w, k in ((420, 200, '#8c3b34'), (610, 170, '#3f6f8a')):
        c.shape(c.smooth([(x, 960), (x + 30, 924, 'c'), (x + w, 920, 'c'), (x + w + 20, 962, 'c'), (x + w / 2, 974)]), tones(k), outline=2.6, folds=[([(x + 40, 930), (x + w / 2, 950), (x + w, 926)], 9)])
    for n, x, y, f, m in (('m5', 60, 940, True, 'joy'), ('b1', 286, 965, True, 'sing'), ('w1', 1210, 950, False, 'joy'), ('g1', 1450, 975, False, 'sing')):
        P(c, n, x, y, .66 if n in ('m5', 'w1') else .78, flip=f, mood=m, near=REST, far=dict(up=44 if n != 'm5' else 106, fore=120 if n != 'm5' else 128, hand='grip', under=held(frond)))


@scene('J21', 'John 13:4-15', 'Jesus kneels and washes a disciple\'s feet.', 'Nakaluhod si Jesus at hinuhugasan ang mga paa ng alagad.', 'Nagluhod si Jesus ug gihugasan ang mga tiil sa tinun-an.')
def _(c):
    room(c, night=True, window=(250, 240), shelf=False); glow(c, 800, 600, 560, '#ffd98a', .55)
    for x, n, m in ((1150, 'johnd', 'calm'), (1380, 'andrew', 'calm')):
        seat(c, x, 910, .7, 'bench'); P(c, n, x, 910, .7, pose='sit', mood=m, **LAP)
    seat(c, 880, 930, .74, 'bench'); P(c, 'peter', 880, 930, .74, pose='sit', mood='worry', look=(-.3, .8), **LAP)
    jar(c, 300, 960, .8); bowl(c, 770, 992, 1.7, '#a9764c', '#8fc0c4')

    def towel(c):  # girded with a towel; its end hangs down
        c.shape(c.smooth([(-34, -512, 'c'), (26, -506, 'c'), (44, -400), (52, -300, 'c'), (-10, -290, 'c'), (-24, -400)]), ('#f7f1e0', '#c4b48e', '#ffffff'), folds=[([(-10, -500), (4, -400), (12, -298)], 9)], outline=2.6)
    me, at = dict(CAST['jesus'], mantle=None, sash='#f7f1e0', knot=False), (545, 965, .78)
    P(c, me, *at, flip=True, pose='kneel', mood='calm', lean=36, look=(-.3, 1), front=towel, near=dict(to=toward(me, *at, 716, 872, 'kneel', 36, True), bend=-1, hand='rest', ha=74), far=dict(to=toward(me, *at, 742, 838, 'kneel', 36, True), bend=-1, hand='rest', ha=80))


@scene('J22', 'John 14:1-6', 'Jesus speaks to His disciples around a low table.', 'Nakikipag-usap si Jesus sa Kanyang mga alagad sa paligid ng mababang mesa.', 'Nakigsulti si Jesus sa Iyang mga tinun-an libot sa mubo nga lamesa.')
def _(c):
    room(c, night=True, window=(1290, 220), shelf=False); glow(c, 760, 640, 560, '#ffd98a', .75)
    P(c, 'jesus', 760, 850, .74, pose='floor', mood='talk', t=.4, near=dict(up=6, fore=60), far=dict(up=34, fore=96, hand='open')); P(c, 'johnd', 1040, 860, .7, pose='floor', mood='calm', **LAP); P(c, 'philip', 470, 860, .7, flip=True, pose='floor', mood='worry', **LAP)
    table(c, 760, 960, 620, 110); bread(c, 640, 848, 1.1, True); cup(c, 780, 846, .9); lamp(c, 920, 846, .9); P(c, 'peter', 1290, 970, .74, pose='floor', mood='worry', **LAP); P(c, 'm3', 230, 970, .74, flip=True, pose='floor', mood='worry', **CHEST)


@scene('J23', 'Matthew 26:36-46; Luke 22:41', 'Jesus prays in Gethsemane while His disciples sleep.', 'Nananalangin si Jesus sa Getsemani habang natutulog ang mga alagad.', 'Nag-ampo si Jesus sa Getsemane samtang nangatulog ang mga tinun-an.')
def _(c):
    land(c, night=True, path=False, rocks=2); tree(c, 260, 760, 1.5, '#4f6350'); tree(c, 1330, 720, 1.3, '#55694f'); rock(c, 620, 900, 2.2, '#6f7480')
    P(c, 'jesus', 830, 950, .84, pose='kneel', near=PRAY_HELD['near'], far=PRAY_HELD['far'], mood='pray', tilt=PRAY['tilt'])
    P(c, 'peter', 1180, 940, .6, pose='floor', mood='sleep', tilt=-14, near=REST, far=REST); P(c, 'johnd', 1360, 960, .6, pose='floor', mood='sleep', tilt=-14, near=REST, far=REST)


@scene('J24', 'Luke 23:33-49', 'Three crosses stand far away under a dark sky while friends of Jesus watch.', 'Tatlong krus sa malayo sa ilalim ng madilim na langit habang nakatingin ang mga kaibigan ni Jesus.', 'Tulo ka krus sa layo ubos sa mangitngit nga langit samtang nagtan-aw ang mga higala ni Jesus.')
def _(c):
    land(c, sky=('#4d5262', '#c79a78'), hills=('#6f6a66', '#66605a', '#6b6054'), ground=('#8f7a60', '#5f4d3c'), clouds=0, tufts=10, rocks=4)
    for x, y in ((160, 100), (520, 70), (980, 90), (1380, 120)):
        cloud(c, x, y, 2.3, '#5a5a68')
    top = [(250, 690), (400, 630), (560, 520), (760, 430), (960, 520), (1120, 630), (1290, 690)]; c.shape(c.smooth([(200, 760, 'c'), *top, (1340, 760, 'c'), (770, 780)]), tones('#66594b'), depth=(-20, -22), blur=22, outline=0); c.line(top, [1, 3, 3, 3, 3, 3, 1], INK, .9)
    for i in range(30):
        tuft(c, c.rng.uniform(260, 1300), c.rng.uniform(700, 760), .8)
    for x, y, k in ((640, 480, .34), (770, 442, .46), (900, 486, .34)):
        cross(c, x, y, k)
    P(c, 'mary', 450, 960, .7, flip=True, mood='sad', tilt=-10, look=(0, 1), **CHEST); P(c, 'johnd', 250, 950, .72, flip=True, mood='sad', near=REST, far=REST); P(c, 'w2', 1120, 965, .7, pose='kneel', mood='sad', tilt=-14, near=PRAY['near'], far=PRAY['far']); P(c, 'w3', 1390, 950, .68, mood='sad', tilt=-10, near=REST, far=REST)


@scene('J25', 'Matthew 28:5-6; Mark 16:5-6; Luke 24:1-6', 'Women come to the open tomb, and an angel in white says that Jesus is risen.', 'Dumating ang mga babae sa bukas na libingan, at sinabi ng isang anghel na nakaputi na nabuhay si Jesus.', 'Miabot ang mga babaye sa abli nga lubnganan, ug usa ka anghel nga nagsul-ob og puti miingon nga nabanhaw si Jesus.')
def _(c):
    land(c, sky=('#f0c9a0', '#fff1c9'), hills=('#b5b088', '#9fa673', '#a7ab70'), ground=('#b9b878', '#8c9258'), tufts=22, rocks=2); glow(c, 260, 330, 330, '#ffe9a0', .8); tomb(c, 1090, 850, 1.55); glow(c, 1080, 730, 170, '#fff3c4', .5); tree(c, 170, 620, .9)
    P(c, 'angel', 860, 930, .72, flip=False, mood='smile', near=dict(up=-60, fore=-96, hand='open'), far=REST); P(c, 'mary', 500, 950, .7, flip=True, mood='joy', near=dict(up=4, fore=60, hand='grip', under=held(lambda c: jar(c, 0, 100, .5))), far=dict(up=40, fore=116, hand='open')); P(c, 'w3', 300, 955, .68, flip=True, mood='joy', **CHEST); P(c, 'w2', 130, 965, .68, flip=True, mood='smile', near=REST, far=REST)


@scene('J26', 'John 21:9-17', 'The risen Jesus speaks with Peter beside a fire on the shore.', 'Kausap ng muling nabuhay na si Jesus si Pedro sa tabi ng apoy sa dalampasigan.', 'Nakigsulti ang nabanhaw nga si Jesus kang Pedro tupad sa kalayo sa baybayon.')
def _(c):
    painted(c, 'lake'); boat(c, 1300, 680, .6, sail=False); boat_front(c, 1300, 680, .6); coals(c, 740, 975, 1.25); fishy(c, 722, 950, .72); fishy(c, 772, 966, .6, '#9fb0a0', True); c.shape(c.smooth([(850, 990), (856, 962), (900, 950), (960, 952), (1000, 968), (996, 992), (920, 1000)]), tones('#b7a58a'), depth=(-8, -8), outline=2.8); bread(c, 924, 966, .85)
    seat(c, 430, 940, .76); P(c, 'jesus', 430, 940, .76, flip=True, pose='sit', mood='smile', near=dict(up=14, fore=66), far=dict(up=54, fore=102, hand='open')); P(c, 'peter', 1120, 960, .78, pose='kneel', mood='sad', tilt=-6, **CHEST)


@scene('J27', 'Matthew 28:16-20', 'The risen Jesus sends His disciples to teach all nations.', 'Isinusugo ng muling nabuhay na si Jesus ang mga alagad upang turuan ang lahat ng bansa.', 'Gipadala sa nabanhaw nga si Jesus ang mga tinun-an aron tudloan ang tanang kanasoran.')
def _(c):
    painted(c, 'hill', True); P(c, 'jesus', 370, 930, .78, flip=True, mood='talk', near=REST, far=dict(up=72, fore=112, hand='open'))
    for n, x, y, m, a in (('peter', 860, 950, 'joy', CHEST), ('johnd', 1030, 940, 'smile', dict(near=REST, far=REST)), ('andrew', 1200, 955, 'smile', CHEST), ('james', 1380, 945, 'joy', dict(near=REST, far=REST))):
        P(c, n, x, y, .7, mood=m, **a)


@scene('J28', 'Acts 1:9-11', 'The disciples look up as Jesus is taken up and a cloud receives Him.', 'Nakatingala ang mga alagad habang iniaakyat si Jesus at tinatanggap Siya ng ulap.', 'Nagyahat ang mga tinun-an samtang gidala si Jesus sa itaas ug gidawat Siya sa panganod.')
def _(c):
    painted(c, 'hill'); P(c, 'jesus', 900, 470, .4, mood='smile', t=.3, shadow=False, near=dict(up=-40, fore=-70, hand='open'), far=dict(up=40, fore=70, hand='open'))
    for x, y, r in ((780, 480, 90), (900, 505, 110), (1020, 480, 90), (700, 510, 60), (1100, 510, 60), (840, 540, 80), (970, 540, 80)):
        c.blob(x, y, r, r * .5, '#fffaf0', .97, 9)
    up = dict(look=(-.2, -1), tilt=10)
    for n, x, f, m, a in (('peter', 1430, False, 'joy', dict(near=REST, far=dict(up=84, fore=130, hand='open'))), ('james', 1110, False, 'smile', CHEST), ('johnd', 640, True, 'joy', dict(near=REST, far=dict(up=84, fore=130, hand='open'))), ('andrew', 450, True, 'smile', CHEST), ('m3', 270, True, 'smile', dict(near=REST, far=REST))):
        P(c, n, x, 970, .56, flip=f, mood=m, **a, **up)


@scene('J29', 'Acts 2:14-41', 'Peter preaches to the crowd in Jerusalem on the day of Pentecost.', 'Nangangaral si Pedro sa maraming tao sa Jerusalem sa araw ng Pentecostes.', 'Nagwali si Pedro sa panon sa mga tawo sa Jerusalem sa adlaw sa Pentecostes.')
def _(c):
    land(c, tufts=0, rocks=0); wall(c, 0, 1536, 620, 260, '#d6bf96', 36, True, (1240, 70, 180))
    for i in range(3):
        box(c, ((60 - i * 20, 760 + i * 34), (560 + i * 30, 760 + i * 34), (560 + i * 30, 726 + i * 34), (60 - i * 20, 726 + i * 34)), tones('#cbb892'), depth=(-6, -8), outline=2.8)
    P(c, 'johnd', 160, 730, .54, flip=True, mood='smile', near=REST, far=REST); P(c, 'james', 260, 730, .54, flip=True, mood='smile', near=REST, far=REST); P(c, 'peter', 430, 750, .66, flip=True, mood='talk', near=REST, far=dict(up=78, fore=124, hand='open'))
    for n, x, y, k in (('m1', 760, 780, .5), ('w2', 900, 790, .5), ('m4', 1040, 780, .5), ('m2', 1180, 790, .5), ('w1', 1330, 785, .5), ('m3', 1460, 790, .5), ('w3', 800, 960, .62), ('m5', 980, 970, .62), ('b2', 1110, 985, .72), ('w4', 1250, 965, .62), ('m6', 1430, 970, .62)):
        P(c, n, x, y, k, mood=c.rng.choice(['calm', 'smile', 'worry', 'joy']), look=(-.4, -.6), **c.rng.choice([CHEST, dict(near=REST, far=REST)]))


@scene('J30', 'Acts 2:42-47', 'Believers pray, listen to teaching and share food in a home.', 'Nananalangin, nakikinig sa aral at nagsasalu-salo ang mga mananampalataya sa isang tahanan.', 'Nag-ampo, naminaw sa pagtulon-an ug nag-ambit sa pagkaon ang mga magtutuo sa usa ka balay.')
def _(c):
    room(c, window=(1330, 230), shelf=False); P(c, 'peter', 300, 930, .72, flip=True, mood='talk', near=dict(to=(-100, -560), bend=-1, hand='grip', ha=96), front=lambda c: scroll(c, -150, -590, .8, 0), far=dict(to=(-196, -570), bend=-1, hand='grip', ha=100))
    P(c, 'w1', 740, 860, .64, pose='floor', mood='smile', **LAP); P(c, 'm1', 950, 860, .66, pose='floor', mood='smile', **CHEST); P(c, 'w3', 1160, 860, .64, pose='floor', mood='joy', **LAP); table(c, 920, 960, 560, 96); bread(c, 800, 860, 1.0); bread(c, 900, 862, .9); cup(c, 1000, 860, .8); basket(c, 1100, 862, .6, loaves(3)); P(c, 'm5', 1400, 970, .7, pose='floor', mood='smile', **LAP); P(c, 'g1', 520, 985, .76, flip=True, pose='floor', mood='joy', **LAP)


@scene('J31', 'Acts 7:54-60', 'Stephen kneels and looks up to heaven in prayer.', 'Nakaluhod si Esteban at tumitingala sa langit habang nananalangin.', 'Nagluhod si Esteban ug nagyahat sa langit samtang nag-ampo.')
def _(c):
    land(c); wall(c, 900, 1536, 640, 250, '#cdb48a', 34, True, (1240, 60, 160)); c.fill(c.smooth([(330, -20, 'c'), (560, -20, 'c'), (900, 900, 'c'), (460, 900, 'c')]), '#fff6d0', .4, 34)
    P(c, 'stephen', 690, 950, .88, pose='kneel', mood='calm', look=(-.2, -1), tilt=12, near=PRAY['near'], far=PRAY['far']); P(c, 'm1', 1120, 830, .44, mood='stern', near=dict(up=0, fore=30, hand='fist'), far=REST); P(c, 'm4', 1250, 830, .44, mood='stern', near=REST, far=REST); P(c, 'm3', 1380, 830, .44, mood='stern', near=dict(up=0, fore=30, hand='fist'), far=REST)
    for x, y, k in ((420, 980, .4), (960, 985, .4), (500, 1000, .3)):
        rock(c, x, y, k)


@scene('J33', 'Acts 9:3-6', 'Saul falls to the ground on the Damascus road as a light from heaven shines.', 'Nadapa si Saulo sa daan ng Damasco nang magliwanag ang ilaw mula sa langit.', 'Natumba si Saulo sa dalan sa Damasco sa dihang misidlak ang kahayag gikan sa langit.')
def _(c):
    painted(c, 'horeb', True); c.fill(c.smooth([(420, -20, 'c'), (760, -20, 'c'), (1060, 980, 'c'), (420, 980, 'c')]), '#fffbe0', .62, 34); glow(c, 600, 40, 420, '#fffbe0', .9)
    P(c, dict(CAST['paul'], age=34), 760, 960, .8, pose='floor', mood='fear', lean=-12, look=(-.2, -1), near=dict(up=-24, fore=-10), far=dict(up=100, fore=150, hand='open')); P(c, 'm5', 1160, 930, .64, mood='fear', near=REST, far=dict(up=40, fore=116, hand='open')); P(c, 'm1', 1340, 930, .64, mood='fear', near=REST, far=REST)


@scene('J34', 'Acts 10:24-48', 'Peter tells Cornelius and his family about Jesus.', 'Ibinabalita ni Pedro si Jesus kay Cornelio at sa kanyang sambahayan.', 'Gisugilon ni Pedro si Jesus kang Cornelio ug sa iyang panimalay.')
def _(c):
    hall(c, '#dcc6a0', drape='#8c3b34'); P(c, 'peter', 370, 930, .74, flip=True, mood='talk', near=REST, far=dict(up=60, fore=106, hand='open')); P(c, 'cornelius', 790, 930, .72, mood='smile', **CHEST); P(c, 'w2', 980, 930, .66, mood='smile', near=REST, far=REST); P(c, 'b1', 1120, 950, .78, mood='joy', near=REST, far=REST); P(c, 'g2', 1250, 950, .76, mood='smile', near=REST, far=REST); P(c, 'soldier', 1400, 920, .68, mood='calm', near=REST, far=REST)


@scene('J35', 'Acts 13:2-5', 'Barnabas and Saul, who is also called Paul, leave on a ship to preach the word of God.', 'Umaalis sina Bernabe at Saulo, na tinatawag ding Pablo, sakay ng barko upang ipangaral ang salita ng Dios.', 'Mibiya si Bernabe ug si Saulo, nga gitawag usab og Pablo, sakay sa barko aron iwali ang pulong sa Dios.')
def _(c):
    painted(c, 'lake'); boat(c, 1020, 735, 1.5); P(c, 'paul', 930, 725, .5, mood='smile', shadow=False, near=REST, far=dict(up=60, fore=120, hand='open')); P(c, 'barnabas', 1080, 730, .5, mood='joy', shadow=False, near=REST, far=REST); boat_front(c, 1020, 735, 1.5)
    P(c, 'm1', 330, 960, .72, flip=True, mood='smile', near=REST, far=dict(up=84, fore=146, hand='open')); P(c, 'w1', 130, 970, .7, flip=True, mood='smile', **CHEST)


@scene('J36', 'Acts 16:25-34', 'Paul and Silas sing in the prison, and the jailer comes with a light.', 'Umaawit sina Pablo at Silas sa bilangguan, at dumating ang tagapamahala na may ilaw.', 'Nag-awit si Pablo ug Silas sa bilanggoan, ug miabot ang magbalantay nga may suga.')
def _(c):
    room(c, '#a89a86', ('#8d7a62', '#5f4f3e'), night=True, window=(700, 200), shelf=False)
    for x, y in ((664, 134), (700, 112), (736, 134)):
        c.line([(x, y), (x, 294)], [8, 8], '#2b2420')
    box(c, ((1100, 860), (1400, 860), (1400, 380), (1100, 380)), ('#3a2f2a', '#1c1512', '#5f5046'), outline=3.6)
    P(c, 'paul', 330, 940, .76, flip=True, pose='floor', mood='sing', look=(-.2, -.8), **LAP); P(c, 'silas', 790, 950, .76, pose='floor', mood='sing', look=(-.2, -.8), **LAP)

    def torch(c):
        c.shape(c.ribbon([(0, 90), (0, -130)], [12, 16]), WOOD, depth=(-3, -2), blur=2, outline=2.4); fire(c, 0, -118, .75, False)
    glow(c, 1060, 560, 420, '#ffcf6a', .6); P(c, dict(CAST['soldier'], gear=None, beard='mid'), 1200, 940, .76, mood='worry', near=REST, far=dict(up=40, fore=100, hand='grip', under=held(torch)))
