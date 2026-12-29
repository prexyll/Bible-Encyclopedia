"""Jesus and His Church. Jesus is drawn as a man in simple clothes: no halo, no light around His head."""
from cast import CAST
from paint import INK, mix, tones
from people import CHEST, GIVE, HOLD, POINT, PRAISE, PRAY, PRAY_HELD, REST, TALK, TEACH, WELCOME, WOOD, held, person, spear, staff
from scenery import *  # noqa: F401,F403

SCENES = {}
STAFF = dict(near=REST, far=dict(up=30, fore=88, hand='grip', under=staff()))
LAP = dict(near=dict(up=14, fore=66), far=dict(up=26, fore=74))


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


@scene('J01', 'Luke 2:7-16', 'Mary and Joseph look at baby Jesus lying in a manger as shepherds come.', 'Pinagmamasdan nina Maria at Jose ang sanggol na Jesus sa sabsaban habang dumarating ang mga pastol.', 'Gitan-aw ni Maria ug Jose ang masuso nga si Jesus sa pasungan samtang miabot ang mga magbalantay.')
def _(c):
    room(c, night=True, window=(250, 230), shelf=False); beast(c, 1330, 800, .85, 'ox'); beast(c, 1130, 770, .62, 'donkey')
    glow(c, 780, 760, 470, '#ffd98a', .7)
    P(c, 'josephn', 960, 930, .68, mood='smile', look=(-.2, 1), tilt=-8, **CHEST); P(c, 'maryb', 1140, 960, .68, pose='kneel', mood='smile', look=(-.3, 1), tilt=-10, near=dict(up=8, fore=50), far=dict(up=36, fore=70))
    for a, b in (((690, 940), (850, 830)), ((850, 940), (690, 830))):
        c.line([a, b], [17, 17], INK); c.line([a, b], [12, 12], WOOD[0])

    def hay(n, low, high):
        for i in range(n):
            x = c.rng.uniform(632, 906); c.line([(x, low), (x + c.rng.uniform(-24, 24), c.rng.uniform(*high))], [3.4, 1.4], c.rng.choice(['#e6c46a', '#c99a3f', '#f3dc95']))
    c.fill(c.smooth([(634, 786, 'c'), (640, 756), (770, 740), (900, 756), (906, 786, 'c')]), '#c99a3f'); hay(70, 784, (716, 746))
    baby(c, 772, 742, 1.35, awake=True, lie=-80)  # lies in the hay, inside the manger
    hay(34, 792, (756, 772)); box(c, ((640, 846), (900, 846), (930, 778), (610, 778)), WOOD, depth=(-12, -10), outline=3.4)
    P(c, 'm3', 420, 930, .62, flip=True, mood='joy', near=REST, far=dict(up=20, fore=84, hand='grip', under=staff())); P(c, 'b1', 540, 965, .72, flip=True, pose='kneel', mood='joy', near=REST, far=dict(up=40, fore=74)); P(c, 'm5', 200, 940, .62, flip=True, mood='smile', **CHEST); sheep(c, 330, 985, .22, True)


@scene('J02', 'Matthew 2:9-11', 'Wise men kneel before the young child Jesus and Mary in a house, with gifts.', 'Nakaluhod ang mga pantas sa harap ng batang Jesus at ni Maria sa bahay, may dalang mga handog.', 'Nangluhod ang mga maalamon atubangan sa batang si Jesus ug ni Maria sa balay, nga may mga gasa.')
def _(c):
    room(c, night=True, window=(470, 210), shelf=False); c.blob(474, 170, 7, 7, '#fff6c8', 1, 0); glow(c, 474, 170, 50, '#fff0b0', .9); glow(c, 1000, 640, 520, '#ffd98a', .65)
    seat(c, 1130, 940, .7, 'stool'); P(c, 'maryb', 1130, 940, .7, pose='sit', mood='smile', near=dict(up=14, fore=60), far=dict(up=20, fore=40)); P(c, dict(CAST['jesusboy'], age=2), 975, 975, .9, mood='smile', near=REST, far=dict(up=50, fore=86, hand='open'))

    def chest(c):
        c.shape(c.smooth([(-226, -520, 'c'), (-112, -520, 'c'), (-112, -582, 'c'), (-168, -606), (-226, -582, 'c')]), ('#d9a93f', '#8a5c17', '#ffe9a0'), depth=(-6, -5), blur=5, outline=2.8); c.line([(-226, -580), (-112, -580)], [3, 3], INK)

    def phial(c):
        jar(c, -170, -510, .42, '#7a4a8a')

    def pot(c):
        bowl(c, -170, -526, .7, '#c98a3a', '#f0e6cc')
    for n, x, y, pose, f, col in (('m2', 700, 960, 'kneel', chest, '#3f6f8a'), ('m4', 470, 950, 'kneel', phial, '#8c3b34'), ('m1', 250, 930, 'stand', pot, '#5f7f4a')):
        P(c, dict(CAST[n], mantle='cloak', mantlecolor=col, trim_hem='#d9a93f', gear='turban'), x, y, .66, flip=True, pose=pose, mood='smile', front=f, near=dict(to=(-120, -534), bend=-1, hand='rest', ha=96), far=dict(to=(-140, -520), bend=-1, hand='rest', ha=96))
    P(c, 'josephn', 1360, 930, .68, mood='calm', near=REST, far=REST)


@scene('J03', 'Luke 2:46-49', 'Twelve-year-old Jesus sits with the teachers in the temple, listening and asking questions.', 'Nakaupo ang labindalawang taong Jesus kasama ang mga guro sa templo, nakikinig at nagtatanong.', 'Naglingkod ang dose anyos nga si Jesus uban sa mga magtutudlo sa templo, naminaw ug nangutana.')
def _(c):
    hall(c, '#dfcba4'); 
    for n, x, m, a in (('m4', 1300, 'smile', LAP), ('m2', 1040, 'calm', CHEST)):
        seat(c, x, 920, .68, 'bench'); P(c, n, x, 920, .68, pose='sit', mood=m, **a)
    seat(c, 270, 920, .68, 'bench'); P(c, 'nicodemus', 270, 920, .68, flip=True, pose='sit', mood='talk', near=dict(up=14, fore=66), far=dict(up=50, fore=98, hand='open'))
    seat(c, 690, 940, .68, 'stool'); P(c, 'jesusboy', 690, 940, .8, flip=True, pose='sit', mood='talk', near=dict(up=14, fore=66), far=dict(up=50, fore=104, hand='open')); P(c, 'maryb', 500, 850, .5, flip=True, mood='joy', near=REST, far=REST); scroll(c, 880, 985, .7, -5)


@scene('J04', 'John 1:29-34', 'John the Baptist points to Jesus by the river.', 'Itinuturo ni Juan Bautista si Jesus sa tabi ng ilog.', 'Gitudlo ni Juan Bautista si Jesus daplin sa suba.')
def _(c):
    painted(c, 'water'); P(c, 'jesus', 420, 880, .62, flip=True, pose='walk', mood='calm', near=REST, far=REST); P(c, 'john', 960, 950, .74, mood='talk', near=REST, far=dict(up=70, fore=94, hand='point')); P(c, 'm5', 1190, 940, .66, mood='smile', **CHEST); P(c, 'w1', 1370, 950, .64, mood='calm', near=REST, far=REST)


@scene('J05', 'Matthew 3:16-17', 'Jesus comes up out of the water after John baptized Him, and the Spirit comes down like a dove.', 'Umahon si Jesus sa tubig matapos bautismuhan ni Juan, at bumaba ang Espiritu na gaya ng kalapati.', 'Mihaw-as si Jesus gikan sa tubig human bautismohi ni Juan, ug mikanaog ang Espiritu sama sa salampati.')
def _(c):
    land(c, path=False, rocks=0, tufts=0, bushes=9); palm(c, 170, 520, .55); palm(c, 1400, 510, .5); water(c, 500, 1024, deep='#4f8d9a'); c.fill(c.smooth([(620, -20, 'c'), (820, -20, 'c'), (980, 560, 'c'), (520, 560, 'c')]), '#fff6d6', .5, 30)
    P(c, 'jesus', 720, 1080, .84, mood='pray', shadow=False, tilt=PRAY['tilt'], near=PRAY['near'], far=PRAY['far']); P(c, 'john', 1010, 1080, .84, mood='calm', shadow=False, near=REST, far=dict(up=44, fore=84, hand='rest'))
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
    n = c.smooth([(1110, 960), (1200, 900), (1330, 890), (1440, 930), (1470, 990), (1300, 1004), (1150, 1000)])
    c.shape(n, ('#b79a6c', '#7a5f3a', '#e0caa0'), depth=(-10, -12), outline=2.8)
    with c.clip(n):
        for i in range(-6, 26):
            c.line([(1100 + i * 20, 880), (1190 + i * 20, 1010)], [2, 2], '#5e4626', .8); c.line([(1190 + i * 20, 880), (1100 + i * 20, 1010)], [2, 2], '#5e4626', .8)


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
    c.shape(c.smooth([(60, 800, 'c'), (90, 680), (180, 620), (380, 600), (590, 610), (700, 680), (740, 800, 'c')]), tones('#a3937c'), depth=(-20, -26), blur=20, outline=3.4, folds=[([(200, 640), (240, 720), (220, 790)], 14), ([(520, 630), (550, 710), (530, 790)], 14)])
    house(c, 230, 626, 280, 210, '#dcc49c')
    with c.push(1090, 830, 1, 13):
        house(c, -130, 0, 270, 200, '#d3b184')
        for q in ([(-20, -200), (0, -150), (-30, -100), (10, -40), (-8, 0)], [(90, -200), (70, -130), (100, -80)]):
            c.line(q, [2, 7, 6, 5, 2][:len(q)], '#3f2a1c')
    for x, y, r in ((960, 850, .5), (1290, 870, .6), (1220, 890, .4)):
        rock(c, x, y, r, '#c9a87a')
    pool(c, 850); 
    for x in (880, 1010, 1160, 1300):
        c.shape(c.smooth([(x, 880), (x + 50, 838), (x + 120, 846), (x + 150, 884), (x + 90, 870)]), ('#8fc0c4', '#3f7480', '#ffffff'), depth=(-4, -6), outline=2.4)
    c.shape(c.smooth([(60, 850), (110, 780, 'c'), (690, 780, 'c'), (740, 850), (400, 880)]), tones('#a3937c'), depth=(-14, -18), outline=3)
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
        c.shape(c.smooth([(36, -560), (96, -570), (112, -450), (60, -420), (18, -450)]), tones('#c9a56a'), depth=(-6, -6), outline=2.8); c.line([(-40, -730), (10, -640), (60, -560)], [9, 9, 9], '#8a5c34')
    P(c, 'm3', 1010, 950, .76, pose='walk', mood='smile', front=bag, near=dict(up=8, fore=30, hand='grip'), far=dict(up=64, fore=80, hand='open'))
    for i in range(26):
        x = c.rng.uniform(470, 850); c.blob(x, 700 + (850 - x) * .32 + c.rng.uniform(-50, 60), 5, 4, '#f0d58a', 1, 0)
    for x, y in ((230, 860), (300, 800)):
        bird(c, x, y, .5, '#6b5a4a', True, False)


@scene('J12', 'Mark 4:37-41', 'Jesus stands in the ship and tells the storm to be still while the disciples look on.', 'Nakatayo si Jesus sa daong at inuutusan ang bagyo na tumahimik habang nakatingin ang mga alagad.', 'Nagtindog si Jesus sa sakayan ug gimandoan ang unos nga mohilom samtang nagtan-aw ang mga tinun-an.')
def _(c):
    wash(c, '#56657a', '#c9c3ae', 0, 700)
    for x, y in ((180, 110), (560, 70), (980, 120), (1380, 90)):
        cloud(c, x, y, 2.4, '#76808c')
    water(c, 470, 1024, storm=True); boat(c, 780, 850, 1.75, sail=False)
    k = .68
    P(c, 'jesus', 640, 850, k, mood='calm', shadow=False, near=REST, far=dict(up=84, fore=108, hand='open')); P(c, 'peter', 850, 850, k * .95, mood='fear', shadow=False, near=REST, far=dict(up=40, fore=120, hand='open')); P(c, 'johnd', 1010, 860, k * .92, mood='worry', shadow=False, near=dict(up=0, fore=60), far=REST); P(c, 'andrew', 470, 855, k * .9, flip=True, mood='fear', shadow=False, near=REST, far=REST)
    boat_front(c, 780, 850, 1.75); pool(c, 900, a=.8)
    for x, y in ((60, 900), (340, 930), (1080, 910), (1300, 950)):
        c.shape(c.smooth([(x, y + 30), (x + 60, y - 26), (x + 140, y - 34), (x + 190, y + 26), (x + 120, y + 4)]), ('#8fc0c4', '#3f7480', '#ffffff'), depth=(-5, -8), outline=2.6)


@scene('J13', 'John 6:9-11', 'A lad gives his five loaves and two fishes, and Jesus gives thanks.', 'Ibinibigay ng bata ang limang tinapay at dalawang isda, at nagpapasalamat si Jesus.', 'Gihatag sa bata ang lima ka tinapay ug duha ka isda, ug nagpasalamat si Jesus.')
def _(c):
    painted(c, 'hill')
    for i in range(20):
        x = 60 + i * 76 + c.rng.uniform(-14, 14); P(c, c.rng.choice(['m1', 'm3', 'w1', 'w2', 'm5', 'w3', 'm2']), x, 640 + (i % 3) * 22, .2, pose='floor', near=REST, far=REST, flip=x < 760)
    P(c, 'jesus', 900, 950, .78, mood='pray', tilt=PRAY['tilt'], near=PRAY['near'], far=PRAY['far']); P(c, 'b1', 580, 960, .86, flip=True, mood='smile', look=(0, -.6), front=lambda c: basket(c, -170, -500, .95, loaves(5, 2)), near=dict(to=(-110, -508), bend=-1, hand='grip', ha=96), far=REST); P(c, 'andrew', 1160, 950, .72, mood='smile', **CHEST); P(c, 'philip', 1370, 950, .7, mood='worry', near=REST, far=REST)


@scene('J14', 'Luke 10:33-35', 'The Samaritan kneels to help the hurt man beside the road.', 'Lumuhod ang Samaritano upang tulungan ang sugatang lalaki sa tabi ng daan.', 'Miluhod ang Samarianhon aron tabangan ang samaran nga tawo daplin sa dalan.')
def _(c):
    painted(c, 'horeb'); beast(c, 1240, 860, 1.05, 'donkey')
    P(c, 'm2', 120, 700, .3, pose='walk', near=REST, far=REST); P(c, 'priest', 250, 690, .28, pose='walk', near=REST, far=REST)
    P(c, dict(CAST['m1'], gear='band', gearcolor='#f3ead2', mantle=None), 610, 960, .74, flip=True, pose='floor', mood='sad', lean=-10, near=REST, far=dict(up=30, fore=70), look=(0, -.5))
    P(c, dict(CAST['m3'], robe='#c9a052', mantlecolor='#3f7f6a'), 900, 960, .76, pose='kneel', mood='worry', lean=6, look=(-.2, .5), near=dict(up=14, fore=60), far=dict(up=52, fore=76, hand='rest')); jar(c, 1010, 985, .45); bowl(c, 1080, 985, .5, filled='#d9b45a')


@scene('J15', 'Luke 15:4-6', 'The shepherd carries the lost sheep home on his shoulders with joy.', 'Buong galak na pasan ng pastol ang nawalang tupa pauwi.', 'Malipayong gipas-an sa magbalantay ang nawala nga karnero pauli.')
def _(c):
    painted(c, 'pasture')
    for x, y, k, f in ((230, 880, .28, False), (360, 930, .3, False), (150, 960, .32, True), (480, 890, .27, False), (1330, 890, .28, False)):
        sheep(c, x, y, k, f)
    P(c, dict(CAST['m3'], mantle=None, robe='#d9b878'), 850, 950, .8, pose='walk', mood='joy', front=lambda c: sheep(c, 24, -590, .52), near=dict(to=(70, -606), bend=-1, hand='grip', ha=130), far=dict(to=(-52, -606), bend=1, hand='grip', ha=-140, front=True))


@scene('J16', 'Luke 15:20-24', 'The father runs to hug his son who came home.', 'Tumatakbo ang ama upang yakapin ang anak na umuwi.', 'Midagan ang amahan aron gakson ang anak nga miuli.')
def _(c):
    land(c); house(c, 1080, 720, 360, 260); tree(c, 180, 620, .95)
    P(c, dict(CAST['m5'], robe='#a58a68', shoes=None), 620, 950, .74, flip=True, mood='sad', tilt=-10, look=(0, .6), near=REST, far=dict(up=30, fore=70)); P(c, 'm2', 850, 950, .76, pose='walk', mood='joy', near=dict(up=60, fore=84), far=dict(up=66, fore=88, hand='rest')); P(c, 'm1', 1290, 860, .5, mood='joy', near=REST, far=dict(up=50, fore=110, hand='open'))


@scene('J17', 'Mark 10:13-16', 'Jesus sits and welcomes the children.', 'Nakaupo si Jesus at tinatanggap ang mga bata.', 'Naglingkod si Jesus ug gidawat ang mga bata.')
def _(c):
    painted(c, 'hill'); seat(c, 860, 940, .8); P(c, 'jesus', 860, 940, .8, pose='sit', mood='smile', near=dict(up=20, fore=70), far=dict(up=56, fore=84, hand='rest'))
    P(c, 'g1', 590, 960, .8, flip=True, mood='joy', near=REST, far=dict(up=40, fore=80)); P(c, 'b2', 430, 965, .82, flip=True, mood='smile', near=REST, far=REST); P(c, 'b1', 1090, 965, .8, mood='joy', near=REST, far=dict(up=40, fore=84)); P(c, 'g2', 270, 970, .8, flip=True, mood='smile', near=REST, far=REST); P(c, 'w1', 1300, 940, .68, mood='smile', near=dict(to=(-60, -590), bend=-1, hand='rest', ha=100), far=REST, front=lambda c: baby(c, -80, -610, .9))


@scene('J18', 'John 11:41-44', 'Jesus calls and Lazarus comes out of the tomb alive as Martha and Mary look on.', 'Tumawag si Jesus at lumabas si Lazaro sa libingan na buhay habang nakatingin sina Marta at Maria.', 'Mitawag si Jesus ug migula si Lazaro sa lubnganan nga buhi samtang nagtan-aw si Marta ug Maria.')
def _(c):
    land(c, rocks=3); tomb(c, 1130, 850, 1.35); P(c, dict(CAST['lazarus'], robe='#f3ead2', mantle=None, gear=None), 1090, 880, .62, mood='smile', near=REST, far=REST)
    for y in (560, 610, 660, 710):
        c.line([(1054, y), (1090, y + 12), (1128, y - 2)], [3, 4, 3], '#b7a27c')
    P(c, 'jesus', 560, 950, .76, flip=True, mood='talk', near=REST, far=dict(up=72, fore=112, hand='open')); P(c, 'martha', 350, 950, .68, flip=True, mood='joy', **CHEST); P(c, 'mary', 170, 960, .68, flip=True, mood='joy', near=REST, far=REST)


@scene('J19', 'Luke 19:4-6', 'Zacchaeus looks down from the sycomore tree as Jesus calls him.', 'Nakatingin si Zaqueo mula sa puno ng sikomoro habang tinatawag siya ni Jesus.', 'Nagtan-aw si Zaqueo gikan sa kahoyng sikomoro samtang gitawag siya ni Jesus.')
def _(c):
    land(c); village(c, 480, .4, 4, x0=60, x1=700); tree(c, 1080, 900, 1.85, '#7b8c4e')
    c.shape(c.ribbon([(1090, 640), (940, 560), (800, 540)], [44, 34, 20]), WOOD, depth=(-8, -8), outline=3.2)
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
    beast(c, 830, 880, 1.3, 'donkey'); P(c, 'jesus', 870, 880, .74, pose='sit', seat=76, mood='calm', shadow=False, near=dict(up=14, fore=60, hand='grip'), far=dict(up=26, fore=70))
    for x, w, k in ((420, 200, '#8c3b34'), (610, 170, '#3f6f8a')):
        c.shape(c.smooth([(x, 960), (x + 30, 924, 'c'), (x + w, 920, 'c'), (x + w + 20, 962, 'c'), (x + w / 2, 974)]), tones(k), outline=2.6, folds=[([(x + 40, 930), (x + w / 2, 950), (x + w, 926)], 9)])
    for n, x, y, f, m in (('m5', 90, 940, True, 'joy'), ('b1', 255, 965, True, 'sing'), ('w1', 1190, 950, False, 'joy'), ('g1', 1440, 975, False, 'sing')):
        P(c, n, x, y, .66 if n in ('m5', 'w1') else .78, flip=f, mood=m, near=REST, far=dict(up=44, fore=120, hand='grip', under=held(frond)))


@scene('J21', 'John 13:4-15', 'Jesus kneels and washes a disciple\'s feet.', 'Nakaluhod si Jesus at hinuhugasan ang mga paa ng alagad.', 'Nagluhod si Jesus ug gihugasan ang mga tiil sa tinun-an.')
def _(c):
    room(c, night=True, window=(250, 240), shelf=False); glow(c, 800, 600, 560, '#ffd98a', .55)
    for x, n, m in ((1130, 'johnd', 'calm'), (1340, 'andrew', 'calm')):
        seat(c, x, 910, .7, 'bench'); P(c, n, x, 910, .7, pose='sit', mood=m, **LAP)
    seat(c, 880, 930, .74, 'bench'); P(c, 'peter', 880, 930, .74, pose='sit', mood='worry', look=(-.3, .8), **LAP)
    P(c, dict(CAST['jesus'], mantle=None, sash='#f7f1e0'), 520, 960, .78, flip=True, pose='kneel', mood='calm', lean=16, look=(-.3, 1), near=dict(up=30, fore=20), far=dict(up=40, fore=34, hand='rest')); bowl(c, 770, 985, 1.5, '#a9764c', '#8fc0c4'); jar(c, 330, 960, .8)


@scene('J22', 'John 14:1-6', 'Jesus speaks to His disciples around a low table.', 'Nakikipag-usap si Jesus sa Kanyang mga alagad sa paligid ng mababang mesa.', 'Nakigsulti si Jesus sa Iyang mga tinun-an libot sa mubo nga lamesa.')
def _(c):
    room(c, night=True, window=(1290, 220), shelf=False); glow(c, 760, 640, 560, '#ffd98a', .75)
    P(c, 'jesus', 760, 850, .74, pose='floor', mood='talk', t=.4, near=dict(up=6, fore=60), far=dict(up=52, fore=110, hand='open')); P(c, 'johnd', 1000, 860, .7, pose='floor', mood='calm', **LAP); P(c, 'philip', 520, 860, .7, flip=True, pose='floor', mood='worry', **LAP)
    table(c, 760, 960, 620, 110); bread(c, 640, 846, 1.0); cup(c, 780, 846, .9); lamp(c, 920, 846, .9); P(c, 'peter', 1260, 970, .74, pose='floor', mood='worry', **LAP); P(c, 'm3', 270, 970, .74, flip=True, pose='floor', mood='worry', near=dict(up=8, fore=60), far=dict(up=46, fore=104, hand='open'))


@scene('J23', 'Matthew 26:36-46', 'Jesus prays in Gethsemane while His disciples sleep.', 'Nananalangin si Jesus sa Getsemani habang natutulog ang mga alagad.', 'Nag-ampo si Jesus sa Getsemane samtang nangatulog ang mga tinun-an.')
def _(c):
    land(c, night=True, path=False, rocks=2); tree(c, 260, 760, 1.5, '#4f6350'); tree(c, 1330, 720, 1.3, '#55694f'); rock(c, 620, 900, 2.2, '#6f7480')
    P(c, 'jesus', 830, 950, .84, pose='kneel', near=PRAY_HELD['near'], far=PRAY_HELD['far'], mood='pray', tilt=PRAY['tilt'])
    P(c, 'peter', 1180, 940, .6, pose='floor', mood='sleep', tilt=-14, near=REST, far=REST); P(c, 'johnd', 1360, 960, .6, pose='floor', mood='sleep', tilt=-14, near=REST, far=REST)


@scene('J24', 'Luke 23:33-49', 'Three crosses stand on a distant hill under a dark sky while friends of Jesus mourn.', 'Tatlong krus sa malayong burol sa ilalim ng madilim na langit habang nagluluksa ang mga kaibigan ni Jesus.', 'Tulo ka krus sa halayo nga bungtod ubos sa mangitngit nga langit samtang nagbangotan ang mga higala ni Jesus.')
def _(c):
    land(c, sky=('#4d5262', '#c79a78'), hills=('#6f6a66', '#66605a', '#6b6054'), ground=('#8f7a60', '#5f4d3c'), clouds=0, tufts=10, rocks=4)
    for x, y in ((160, 100), (520, 70), (980, 90), (1380, 120)):
        cloud(c, x, y, 2.3, '#5a5a68')
    c.shape(c.smooth([(380, 660, 'c'), (560, 520), (760, 430), (960, 520), (1180, 660, 'c')]), tones('#5f5347'), depth=(-20, -22), blur=22, outline=3)
    for x, y, k in ((640, 480, .34), (770, 442, .46), (900, 486, .34)):
        cross(c, x, y, k)
    P(c, 'maryb', 420, 960, .7, flip=True, mood='sad', tilt=-10, look=(0, 1), **CHEST); P(c, 'johnd', 250, 950, .72, flip=True, mood='sad', near=REST, far=dict(up=44, fore=70)); P(c, 'mary', 1180, 965, .7, pose='kneel', mood='sad', tilt=-14, near=PRAY['near'], far=PRAY['far']); P(c, 'w3', 1360, 950, .68, mood='sad', tilt=-10, near=REST, far=REST)


@scene('J25', 'Luke 24:1-6', 'Women come to the open tomb and a messenger says that Jesus is risen.', 'Dumating ang mga babae sa bukas na libingan at sinabi ng sugo na nabuhay si Jesus.', 'Miabot ang mga babaye sa abli nga lubnganan ug ang mensahero miingon nga nabanhaw si Jesus.')
def _(c):
    land(c, sky=('#f0c9a0', '#fff1c9'), hills=('#b5b088', '#9fa673', '#a7ab70'), ground=('#b9b878', '#8c9258'), tufts=22, rocks=2); glow(c, 260, 330, 330, '#ffe9a0', .8); tomb(c, 1090, 850, 1.55); glow(c, 1080, 730, 170, '#fff3c4', .5); tree(c, 170, 620, .9)
    P(c, 'angel', 860, 930, .72, flip=False, mood='smile', near=dict(up=-60, fore=-96, hand='open'), far=REST); P(c, 'mary', 500, 950, .7, flip=True, mood='joy', near=dict(up=4, fore=60, hand='grip', under=held(lambda c: jar(c, 0, 100, .5))), far=dict(up=40, fore=116, hand='open')); P(c, 'w3', 300, 955, .68, flip=True, mood='joy', **CHEST); P(c, 'w2', 130, 965, .68, flip=True, mood='smile', near=REST, far=REST)


@scene('J26', 'John 21:9-17', 'The risen Jesus speaks with Peter beside a fire on the shore.', 'Kausap ng muling nabuhay na si Jesus si Pedro sa tabi ng apoy sa dalampasigan.', 'Nakigsulti ang nabanhaw nga si Jesus kang Pedro tupad sa kalayo sa baybayon.')
def _(c):
    painted(c, 'lake'); boat(c, 1300, 680, .6, sail=False); boat_front(c, 1300, 680, .6); fire(c, 770, 960, .8); fishy(c, 700, 985, .6); bread(c, 860, 985, .7)
    seat(c, 430, 940, .76); P(c, 'jesus', 430, 940, .76, flip=True, pose='sit', mood='smile', near=dict(up=14, fore=66), far=dict(up=54, fore=102, hand='open')); P(c, 'peter', 1070, 960, .78, pose='kneel', mood='sad', tilt=-6, **CHEST)


@scene('J27', 'Matthew 28:16-20', 'The risen Jesus sends His disciples to teach all nations.', 'Isinusugo ng muling nabuhay na si Jesus ang mga alagad upang turuan ang lahat ng bansa.', 'Gipadala sa nabanhaw nga si Jesus ang mga tinun-an aron tudloan ang tanang kanasoran.')
def _(c):
    painted(c, 'hill', True); P(c, 'jesus', 420, 930, .78, flip=True, mood='talk', near=REST, far=dict(up=72, fore=108, hand='open'))
    for n, x, y, m, a in (('peter', 800, 950, 'joy', CHEST), ('johnd', 980, 940, 'smile', dict(near=REST, far=REST)), ('andrew', 1160, 955, 'smile', CHEST), ('james', 1350, 945, 'joy', dict(near=REST, far=REST))):
        P(c, n, x, y, .7, mood=m, **a)


@scene('J28', 'Acts 1:9-11', 'The disciples look up as Jesus is taken up and a cloud receives Him.', 'Nakatingala ang mga alagad habang iniaakyat si Jesus at tinatanggap Siya ng ulap.', 'Nagyahat ang mga tinun-an samtang gidala si Jesus sa itaas ug gidawat Siya sa panganod.')
def _(c):
    painted(c, 'hill'); P(c, 'jesus', 900, 470, .4, mood='smile', t=.3, shadow=False, near=dict(up=-40, fore=-70, hand='open'), far=dict(up=40, fore=70, hand='open'))
    for x, y, r in ((780, 480, 90), (900, 505, 110), (1020, 480, 90), (700, 510, 60), (1100, 510, 60), (840, 540, 80), (970, 540, 80)):
        c.blob(x, y, r, r * .5, '#fffaf0', .97, 9)
    up = dict(look=(-.2, -1), tilt=10)
    for n, x, f, m, a in (('peter', 1290, False, 'joy', dict(near=REST, far=dict(up=84, fore=130, hand='open'))), ('james', 1120, False, 'smile', CHEST), ('johnd', 640, True, 'joy', dict(near=REST, far=dict(up=84, fore=130, hand='open'))), ('andrew', 450, True, 'smile', CHEST), ('m3', 270, True, 'smile', dict(near=REST, far=REST))):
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
    room(c, window=(300, 230)); P(c, 'peter', 330, 930, .72, flip=True, mood='talk', near=dict(to=(-100, -560), bend=-1, hand='grip', ha=96), front=lambda c: scroll(c, -150, -590, .8, 0), far=dict(to=(-196, -570), bend=-1, hand='grip', ha=100))
    P(c, 'w1', 720, 860, .64, pose='floor', mood='smile', **LAP); P(c, 'm1', 920, 860, .66, pose='floor', mood='smile', **LAP); P(c, 'w3', 1120, 860, .64, pose='floor', mood='joy', **LAP); table(c, 920, 960, 560, 96); bread(c, 800, 860, 1.0); bread(c, 900, 862, .9); cup(c, 1000, 860, .8); basket(c, 1100, 862, .6, loaves(3)); P(c, 'm5', 1350, 970, .7, pose='floor', mood='smile', **LAP); P(c, 'g1', 590, 985, .76, flip=True, pose='floor', mood='joy', **LAP)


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


@scene('J35', 'Acts 13:2-5', 'Barnabas and Paul leave on a ship to preach the word of God.', 'Umaalis sina Bernabe at Pablo sakay ng barko upang ipangaral ang salita ng Dios.', 'Mibiya si Bernabe ug Pablo sakay sa barko aron iwali ang pulong sa Dios.')
def _(c):
    painted(c, 'lake'); boat(c, 960, 800, 1.7); P(c, 'paul', 860, 790, .54, mood='smile', shadow=False, near=REST, far=dict(up=60, fore=120, hand='open')); P(c, 'barnabas', 1020, 795, .54, mood='joy', shadow=False, near=REST, far=dict(up=20, fore=60)); boat_front(c, 960, 800, 1.7)
    P(c, 'm1', 200, 960, .72, flip=True, mood='smile', near=REST, far=dict(up=84, fore=136, hand='open')); P(c, 'w1', 380, 970, .7, flip=True, mood='smile', **CHEST)


@scene('J36', 'Acts 16:25-34', 'Paul and Silas sing in the prison, and the jailer comes with a light.', 'Umaawit sina Pablo at Silas sa bilangguan, at dumating ang tagapamahala na may ilaw.', 'Nag-awit si Pablo ug Silas sa bilanggoan, ug miabot ang magbalantay nga may suga.')
def _(c):
    room(c, '#a89a86', ('#8d7a62', '#5f4f3e'), night=True, window=(700, 200), shelf=False)
    for x, y in ((664, 134), (700, 112), (736, 134)):
        c.line([(x, y), (x, 294)], [8, 8], '#2b2420')
    box(c, ((1100, 860), (1400, 860), (1400, 380), (1100, 380)), ('#3a2f2a', '#1c1512', '#5f5046'), outline=3.6)
    P(c, 'paul', 330, 940, .76, flip=True, pose='floor', mood='sing', look=(-.2, -.8), near=dict(up=14, fore=66), far=dict(up=26, fore=76)); P(c, 'silas', 740, 950, .76, pose='floor', mood='sing', look=(-.2, -.8), near=dict(up=14, fore=66), far=dict(up=26, fore=76))

    def torch(c):
        c.shape(c.ribbon([(0, 90), (0, -130)], [12, 16]), WOOD, depth=(-3, -2), blur=2, outline=2.4); fire(c, 0, -118, .75, False)
    glow(c, 1060, 560, 420, '#ffcf6a', .6); P(c, dict(CAST['soldier'], gear=None, beard='mid'), 1200, 940, .76, mood='worry', near=REST, far=dict(up=40, fore=100, hand='grip', under=held(torch)))
