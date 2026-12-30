"""New scenes 4: the life of Jesus and the first churches, with the corrected J02."""
import random

from kit import *  # noqa: F401,F403
from kit import P, place, sheep, slab_table, coals
from scenery import boat, boat_front, cross, lamp, tomb, water  # noqa: F401
import scenes_a
from places import swell
from scenes_a import scene as _scene
from scenes_b import WHITE, ripple

SCENES = {}


def scene(ident, *a, **k):
    def add(f):
        _scene(ident, *a, **k)(f)
        SCENES[ident] = scenes_a.SCENES.pop(ident)
        return f
    return add


GOLD = ('#d9a93f', '#8a5c17', '#ffe9a0')
MAGI = [like('m2', mantle='cloak', mantlecolor='#3f6f8a', trim_hem='#d9a93f', gear='turban'), like('m4', mantle='cloak', mantlecolor='#8c3b34', trim_hem='#d9a93f', gear='turban', gearcolor='#e0b04a'), like('m1', mantle='cloak', mantlecolor='#5f7f4a', trim_hem='#d9a93f', gear='turban')]


def chest(c):
    c.shape(c.smooth([(-226, -520, 'c'), (-112, -520, 'c'), (-112, -582, 'c'), (-168, -606), (-226, -582, 'c')]), GOLD, depth=(-6, -5), blur=5, outline=2.8)
    c.line([(-226, -580), (-112, -580)], [3, 3], INK)


def phial(c):
    jar(c, -170, -528, .5, '#7a4a8a')


def pot(c):
    bowl(c, -166, -540, .95, '#d9a93f', '#e9dcc0')


@scene('J02', 'J02', 'Wise Men Worship the Young Child', 'Matthew 2:9-11', 'In a house, wise men bring their treasures to the young child Jesus on Mary’s lap.',
       'Sa isang bahay, dinala ng mga pantas ang kanilang mga kayamanan sa batang Jesus na nasa kandungan ni Maria.', 'Sa usa ka balay, gidala sa mga maalamon ang ilang mga bahandi ngadto sa batang si Jesus nga anaa sa sabakan ni Maria.', ('magi',))
def _(c):
    room(c, night=True, window=(560, 210), shelf=False)
    c.shape(c.smooth([(560, 130, 'c'), (567, 158), (594, 164, 'c'), (567, 171), (560, 200, 'c'), (553, 171), (526, 164, 'c'), (553, 158)]), ('#fff6c8', '#f3d57a', '#ffffff'), depth=(-1, -1), blur=1, outline=1.8)
    glow(c, 560, 165, 70, '#fff0b0', .9); glow(c, 1080, 560, 560, '#ffd98a', .7)
    rug(c, 640, 970, 860, 90, '#7f4a52')
    P(c, 'josephn', 1400, 960, 1.0, mood='smile', look=(-.5, .5), tilt=-6, near=dict(to=(-10, -622), bend=-1, hand='rest', ha=112), far=REST)
    seat(c, 1130, 1000, 1.04, 'stool')
    P(c, 'mary', 1130, 1000, 1.06, pose='sit', mood='smile', look=(-.5, .6), tilt=-8, near=dict(hidden=True, up=14, fore=60), far=dict(to=(-126, -520), bend=-1, hand='rest', ha=84))
    child = like('jesusboy', age=1, robe='#f3ead2', sash=None)
    P(c, child, 1056, 826, 1.0, pose='sit', mood='joy', look=(-.6, .1), shadow=False, near=dict(up=30, fore=80, hand='open'), far=dict(up=60, fore=100, hand='open'))
    P(c, 'mary', 1130, 1000, 1.06, pose='sit', only='near', near=dict(to=(-84, -470), bend=-1, hand='rest', ha=84))
    for n, x, y, k, pose, f in ((MAGI[1], 120, 930, .92, 'stand', phial), (MAGI[2], 370, 965, .96, 'kneel', pot), (MAGI[0], 680, 1005, 1.0, 'kneel', chest)):
        P(c, n, x, y, k, flip=True, pose=pose, mood='smile', look=(-.6, .1), tilt=-3, lean=5 if pose == 'kneel' else 0, front=f, **CARRY)


@scene('J02X', 'J02', 'The Wise Men Follow the Star', 'Matthew 2:9-10', 'The wise men see the star again and rejoice as they travel to Bethlehem.',
       'Muling nakita ng mga pantas ang bituin at nagalak sila habang naglalakbay papuntang Bethlehem.', 'Nakita pag-usab sa mga maalamon ang bitoon ug nalipay sila samtang nagpanaw padulong sa Betlehem.', ('magi',))
def _(c):
    land(c, night=True, horizon=520, tufts=8, rocks=3, bushes=3)
    glow(c, 170, 170, 420, '#fff0b8', .9)
    c.shape(c.smooth([(170, 20, 'c'), (188, 146), (270, 170, 'c'), (188, 194), (170, 350, 'c'), (152, 194), (70, 170, 'c'), (152, 146)]), ('#fff6c8', '#f3d57a', '#ffffff'), depth=(-3, -3), blur=3, outline=2.8)
    far_town(c, 560, 6, .34, 120, 520, color='#8f8a86', haze='#5d6884', rise=60)
    c.shape(c.smooth([(420, 580, 'c'), (560, 580, 'c'), (900, 760), (1570, 900, 'c'), (1570, 1050, 'c'), (560, 1050, 'c'), (640, 820)]), tones('#8a7f6a'), depth=(-6, -10), blur=16, outline=2.4)
    beast(c, 1370, 900, 1.15, 'camel')
    P(c, MAGI[2], 1160, 985, .98, pose='walk', mood='smile', look=(-.4, -.6), tilt=8, near=dict(up=8, fore=56, hand='grip', under=staff(280, 470)), far=REST)
    P(c, MAGI[1], 840, 990, 1.0, pose='walk', mood='joy', look=(-.4, -.7), tilt=9, front=phial, **CARRY)
    P(c, MAGI[0], 480, 995, 1.02, pose='walk', mood='joy', look=(-.4, -.8), tilt=11, near=REST, far=dict(up=98, fore=138, hand='point'))


@scene('J09X', 'J09', 'Come, See a Man', 'John 4:28-30', 'The woman leaves her waterpot and tells the men of the city to come and see Jesus.',
       'Iniwan ng babae ang kanyang banga at sinabi sa mga tao sa lunsod na halina at tingnan si Jesus.', 'Gibiyaan sa babaye ang iyang banga ug giingnan ang mga tawo sa siyudad nga umari ug tan-awa si Jesus.')
def _(c):
    place(c, 'CITY-GATE')
    P(c, 'w1', 560, 990, 1.06, flip=True, mood='joy', look=(-.6, 0), lean=9, tilt=5, near=dict(to=(-10, -622), bend=-1, hand='rest', ha=112), far=dict(up=44, fore=88, hand='open'))
    P(c, 'm2', 900, 960, .96, mood='smile', look=(-.6, 0), tilt=-5, near=dict(to=(-40, -742), bend=-1, hand='rest', ha=150), far=REST)
    P(c, 'm5', 1130, 985, 1.0, mood='joy', look=(-.6, 0), pose='walk', near=dict(up=-20, fore=10), far=dict(up=30, fore=76))
    P(c, 'm4', 1370, 970, .96, mood='calm', look=(-.6, 0), near=REST, far=REST)
    P(c, 'b1', 220, 1000, 1.06, flip=True, mood='joy', look=(-.6, -.2), pose='walk', near=dict(up=-26, fore=10), far=dict(up=30, fore=70))


@scene('J12X', 'J12', 'Jesus Asleep in the Ship', 'Mark 4:37-38', 'Jesus sleeps on a pillow in the back of the ship while the storm fills it and the disciples are afraid.',
       'Natutulog si Jesus sa unan sa hulihan ng daong habang bumabagyo at natatakot ang mga alagad.', 'Natulog si Jesus sa unlan sa ulin sa barko samtang nagbagyo ug nahadlok ang mga tinun-an.', ('some',))
def _(c):
    wash(c, '#56657a', '#c9c3ae', 0, 700)
    for x, y in ((180, 110), (620, 60), (1040, 120), (1400, 80)):
        cloud(c, x, y, 2.2, '#76808c')
    water(c, 440, 1024, storm=True); swell(c, 480, 800, 5, '#3f7480', True, 34)
    # the hollow of the ship, seen from its side
    hull, deck = tones('#8a5e38'), tones('#a87546')
    c.shape(c.smooth([(60, 560, 'c'), (300, 640), (768, 670), (1240, 640), (1480, 540, 'c'), (1440, 960, 'c'), (120, 960, 'c')]), tones('#6a452a'), depth=(-10, -14), outline=3.4)
    beam(c, (720, 700), (740, -30), 34)
    P(c, 'andrew', 300, 900, .9, flip=True, mood='fear', look=(-.4, -.2), shadow=False, near=dict(up=-150, fore=-160, hand='open'), far=dict(up=30, fore=60))
    P(c, 'johnd', 520, 910, .9, flip=True, mood='worry', look=(-.6, .5), tilt=-8, lean=6, shadow=False, near=dict(to=(-20, -630), bend=-1, hand='rest', ha=118), far=dict(up=40, fore=78, hand='open'))
    # He was in the hinder part of the ship, asleep on a pillow
    c.shape(c.smooth([(860, 830, 'c'), (1400, 800, 'c'), (1400, 900, 'c'), (860, 910, 'c')]), deck, depth=(-6, -8), outline=3.2)
    c.shape(c.smooth([(1180, 806), (1190, 730), (1270, 704), (1370, 716), (1392, 780), (1330, 812)]), tones('#d9c9a0'), depth=(-12, -12), outline=3.2)
    with c.push(520, 768, 1, 90):
        P(c, like('jesus', mantle=None), 0, 0, .84, mood='sleep', shadow=False, near=dict(up=0, fore=20), far=dict(hidden=True, up=0, fore=0))
    c.shape(c.smooth([(730, 850), (724, 740), (790, 690), (960, 684), (1040, 700), (1050, 790), (1034, 860), (880, 872)]), tones('#8a4a3f'), depth=(-14, -14), outline=3.4, folds=[([(830, 696), (850, 780), (830, 866)], 13), ([(950, 690), (966, 780), (950, 868)], 13)])
    P(c, 'peter', 700, 960, .96, flip=True, pose='kneel', mood='fear', look=(-.5, .5), tilt=-6, lean=9, shadow=False, near=dict(up=30, fore=70), far=dict(up=62, fore=80, hand='rest'))
    c.shape(c.smooth([(20, 700, 'c'), (300, 850), (768, 890), (1240, 850), (1520, 690, 'c'), (1440, 1010, 'c'), (120, 1010, 'c')]), hull, depth=(-12, -18), outline=3.6)
    for y in (0, 52):
        c.line([(90, 800 + y), (320, 890 + y), (768, 928 + y), (1220, 890 + y), (1460, 794 + y)], [3] * 5, INK, .75)
    c.shape(c.ribbon([(14, 692), (300, 846), (768, 886), (1240, 846), (1526, 682)], [30, 28, 26, 28, 30]), tones('#b98455'), depth=(-4, -6), blur=5, outline=3)
    swell(c, 960, 1020, 2, '#3f7480', True, 26)


@scene('J13X', 'J13', 'Twelve Baskets Remain', 'John 6:12-13', 'After everyone has eaten, the disciples gather twelve baskets of the pieces that remain.',
       'Pagkatapos kumain ng lahat, tinipon ng mga alagad ang labindalawang basket ng natirang mga piraso.', 'Human makakaon ang tanan, gitigom sa mga tinun-an ang dose ka bukag sa nahibiling mga tipik.', ('some',))
def _(c):
    place(c, 'GREEN-HILLS')
    if not c.simple:
        for i in range(16):
            x = 50 + i * 96 + c.rng.uniform(-14, 14)
            P(c, ('m1', 'w1', 'm3', 'w2', 'm5', 'w3', 'm2')[i % 7], x, 640 + (i % 3) * 24, .24, pose='floor', near=REST, far=REST, flip=x < 760)
    P(c, 'jesus', 300, 960, .98, flip=True, mood='smile', look=(-.6, .1), near=REST, far=dict(up=50, fore=96, hand='open'))
    P(c, 'andrew', 700, 850, .84, flip=True, pose='walk', mood='joy', look=(-.6, .2), front=lambda c: basket(c, -168, -536, 1.0, loaves(4)), **CARRY)
    P(c, 'philip', 1330, 890, .9, mood='smile', look=(-.5, .4), tilt=-6, front=lambda c: basket(c, -168, -536, 1.0, loaves(5)), **CARRY)
    P(c, 'b1', 540, 990, 1.0, flip=True, mood='joy', look=(-.6, .1), tilt=5, near=dict(up=-40, fore=-70, hand='open'), far=dict(up=36, fore=70, hand='open'))
    spots = [(x, 930) for x in (760, 880, 1000, 1120)] + [(x, 1000) for x in (700, 820, 940, 1060, 1180, 1300)]  # with the two carried: twelve
    for i, (x, y) in enumerate(spots):
        basket(c, x, y, 1.0, loaves(3 + i % 3))


def purse(c):
    c.shape(c.smooth([(-16, -6), (-34, 34), (-26, 66), (0, 74), (26, 66), (34, 34), (16, -6)]), tones('#8a5c34'), depth=(-4, -4), blur=4, outline=2.6)


@scene('J14X', 'J14', 'The Samaritan Brings Him to an Inn', 'Luke 10:34-35', 'The Samaritan brings the hurt man to an inn and asks the host to take care of him.',
       'Dinala ng Samaritano ang sugatang lalaki sa bahay-panuluyan at hiniling sa may-ari na alagaan siya.', 'Gidala sa Samaritano ang samaran nga tawo ngadto sa balay-abotanan ug gihangyo ang tag-iya nga atimanon siya.', kind='story')
def _(c):
    land(c, sky=('#8fa8c0', '#f6d8a6'), hills=('#b0a07c', '#a2936c', '#a99665'), ground=('#cfae78', '#a28252'), horizon=380, tufts=8, rocks=2, bushes=2, clouds=2)
    house(c, 1330, 800, 620, 620, '#d9c197', door=False)
    box(c, ((1230, 800), (1450, 800), (1450, 340), (1230, 340)), ('#ffdf94', '#d9a45a', '#fff3c8'), outline=3.6)
    box(c, ((1200, 340), (1480, 340), (1480, 306), (1200, 306)), WOOD, outline=3.2)
    glow(c, 1340, 560, 330, '#ffdf94', .8)
    beast(c, 340, 960, 1.4, 'donkey', True)
    hurt = like('m1', gear='band', gearcolor='#f3ead2', mantle=None, robe='#c9b48a')
    P(c, hurt, 300, 960, .82, flip=True, pose='sit', seat=76, mood='worry', look=(-.2, .5), tilt=-12, lean=10, shadow=False, near=dict(up=20, fore=60), far=dict(up=24, fore=60))
    P(c, like('m3', robe='#c9a052', mantlecolor='#3f7f6a'), 830, 985, 1.02, flip=True, mood='calm', look=(-.6, 0), near=REST, far=dict(up=40, fore=74, hand='grip', under=held(purse)))
    P(c, like('m6', robe='#8f6a4a', mantle=None, sash='#efe3c6'), 1360, 970, 1.0, mood='smile', look=(-.6, .1), tilt=-5, near=dict(to=(-10, -622), bend=-1, hand='rest', ha=112), far=dict(up=36, fore=84, hand='open'))


@scene('J15X', 'J15', 'The Shepherd Searches', 'Luke 15:4', 'The shepherd leaves the ninety and nine and goes to look for the one lost sheep.',
       'Iniwan ng pastol ang siyamnapu’t siyam at hinanap ang isang nawawalang tupa.', 'Gibiyaan sa magbalantay ang kasiyaman ug siyam ug gipangita ang usa ka nawala nga karnero.', kind='story')
def _(c):
    land(c, sky=('#8fa6bd', '#f7d3a0'), hills=('#a3a583', '#93996c', '#8f9660'), ground=('#a7a062', '#756f42'), horizon=360, tufts=14, rocks=3, bushes=2, clouds=2)
    for x, y, k in ((1180, 470, .16), (1240, 480, .16), (1300, 468, .16), (1360, 482, .16), (1210, 500, .17), (1280, 504, .17), (1340, 506, .17), (1410, 498, .17)):
        sheep(c, x, y, k, int(x) % 3 == 0)
    c.shape(c.smooth([(-30, 760, 'c'), (-30, 470, 'c'), (170, 480), (330, 560), (420, 690), (520, 790), (480, 900), (300, 960), (-30, 980, 'c')]), tones('#9c8f7a'), depth=(-20, -20), blur=20, outline=3.4, folds=[([(150, 500), (190, 640), (120, 800)], 16), ([(330, 580), (330, 700), (400, 830)], 16)])
    sheep(c, 330, 880, .5, True)
    thorn = tones('#6d6a3a')
    for a in ([(150, 960), (190, 860), (290, 800), (380, 810)], [(190, 980), (300, 900), (430, 890), (510, 930)], [(140, 900), (230, 930), (370, 960), (470, 990)]):
        c.shape(c.ribbon(a, [15, 12, 9, 4]), thorn, depth=(-3, -3), outline=2.6)
        for i in range(1, 9):
            t = i / 9 * 3; j = min(2, int(t)); f = t - j; x, y = a[j][0] + (a[j + 1][0] - a[j][0]) * f, a[j][1] + (a[j + 1][1] - a[j][1]) * f
            c.shape(c.smooth([(x - 7, y, 'c'), (x + (-1) ** i * 6, y - 24, 'c'), (x + 7, y, 'c')]), thorn, depth=(-1, -1), blur=1, outline=2)
    P(c, like('m3', mantle=None, robe='#d9b878'), 990, 1000, 1.08, mood='joy', look=(-.7, .5), tilt=-6, lean=12, pose='walk', near=dict(up=8, fore=56, hand='grip', under=staff(280, 470)), far=dict(up=56, fore=90, hand='open'))


@scene('J18X', 'J18', 'Jesus Wept', 'John 11:33-36', 'Jesus weeps with Mary and her friends because Lazarus has died.',
       'Umiyak si Jesus kasama ni Maria at ng kanyang mga kaibigan dahil namatay si Lazaro.', 'Mihilak si Jesus uban ni Maria ug sa iyang mga higala tungod kay namatay si Lazaro.', ('some',))
def _(c):
    place(c, 'GARDEN')
    P(c, 'm2', 1190, 900, .84, mood='sad', tilt=-12, look=(-.2, .6), near=dict(to=(-34, -742), bend=-1, hand='rest', ha=150), far=REST)
    P(c, 'w3', 1390, 910, .82, mood='sad', tilt=-10, look=(-.2, .6), **CHEST)
    P(c, 'martha', 150, 930, .88, flip=True, mood='sad', tilt=-10, look=(-.3, .6), near=REST, far=dict(to=(-20, -620), bend=-1, hand='rest', ha=112))
    P(c, 'jesus', 520, 985, 1.08, flip=True, mood='sad', tilt=-14, look=(-.3, .8), near=dict(to=(-10, -622), bend=-1, hand='rest', ha=112), far=dict(up=36, fore=60))
    P(c, 'maryb', 850, 1000, 1.04, pose='kneel', mood='sad', tilt=-8, look=(-.3, .2), lean=6, near=dict(to=(-34, -746), bend=-1, hand='rest', ha=150), far=dict(up=28, fore=60))
    for x, y in ((545, 112), (516, 120)):  # tears
        c.shape(c.smooth([(x, y - 15, 'c'), (x + 8, y), (x, y + 8), (x - 8, y)]), ('#dff2f4', '#8fc3cf', '#ffffff'), depth=(-1, -1), blur=1, outline=1.8)


@scene('J19X', 'J19', 'Zacchaeus Gives Back', 'Luke 19:7-10', 'Zacchaeus stands and tells the Lord that he will give to the poor and pay back those he cheated.',
       'Tumayo si Zaqueo at sinabi sa Panginoon na magbibigay siya sa mga dukha at magsasauli sa kanyang mga dinaya.', 'Mitindog si Zaqueo ug miingon sa Ginoo nga mohatag siya sa mga kabos ug mobalik sa iyang mga gilimbongan.')
def _(c):
    place(c, 'HOUSE')
    P(c, 'jesus', 260, 985, 1.04, flip=True, mood='smile', look=(-.6, .1), tilt=-3, near=REST, far=dict(up=48, fore=96, hand='open'))
    P(c, like('zacchaeus'), 920, 980, .84, mood='joy', look=(-.6, -.3), tilt=6, near=dict(up=36, fore=74, hand='open'), far=dict(up=40, fore=74, hand='open'))
    P(c, 'w3', 1210, 985, .98, mood='joy', look=(-.6, .2), tilt=-5, near=dict(to=(-10, -622), bend=-1, hand='rest', ha=112), far=REST)
    P(c, 'b2', 1420, 1000, 1.06, mood='smile', look=(-.6, .1), near=REST, far=REST)
    table(c, 640, 1000, 400, 190, 1.0)
    c.shape(c.smooth([(540, 740), (516, 676), (548, 632), (536, 600, 'c'), (604, 600, 'c'), (592, 632), (628, 676), (606, 742)]), tones('#8a5c34'), depth=(-8, -7), outline=3.2)
    c.shape(c.ribbon([(546, 634), (594, 634)], [10, 10]), tones('#d9b98a'), depth=(-1, -1), blur=1, outline=2.4)
    for i, (x, y) in enumerate(((672, 752), (700, 740), (730, 752), (690, 726), (716, 724), (762, 756), (790, 750))):
        c.shape(c.smooth(circle(x, y, 19, 11)), GOLD if i % 2 else tones('#d9d2c0'), depth=(-3, -2), blur=2, outline=2.4)


@scene('J23X', 'J23', 'Jesus Is Arrested', 'John 18:3-8; Matthew 26:49-56', 'Men come at night with lanterns and torches, and Jesus goes with them willingly.',
       'Dumating sa gabi ang mga lalaking may dalang ilawan at sulo, at kusang sumama si Jesus sa kanila.', 'Miabot sa gabii ang mga tawo nga may mga lampara ug sulo, ug kinabubut-on nga miuban si Jesus kanila.', ('some',))
def _(c):
    place(c, 'OLIVE-GROVE-NIGHT')
    glow(c, 800, 330, 480, '#ffcf70', .8)

    def torch(c):
        c.shape(c.ribbon([(0, 90), (0, -150)], [13, 18]), WOOD, depth=(-3, -2), blur=2, outline=2.6); fire(c, 0, -138, .8, False)

    def lantern(c):
        c.line([(0, 0), (0, 30)], [4, 4], INK)
        c.shape(c.smooth([(-24, 34, 'c'), (24, 34, 'c'), (32, 110, 'c'), (-32, 110, 'c')]), ('#ffe08a', '#d99a3f', '#fff6cf'), depth=(-3, -3), blur=2, outline=2.8); box(c, ((-36, 122), (36, 122), (36, 108), (-36, 108)), tones('#7a5a3a'), outline=2.4); box(c, ((-28, 36), (28, 36), (20, 22), (-20, 22)), tones('#7a5a3a'), outline=2.4)
    P(c, 'soldier', 1465, 900, .84, mood='stern', look=(-.5, 0), near=REST, far=dict(up=20, fore=80, hand='grip', under=held(spear)))
    P(c, like('m2', robe='#5a5f6a'), 990, 960, .96, mood='stern', look=(-.6, 0), near=REST, far=dict(up=50, fore=96, hand='grip', under=held(torch)))
    P(c, like('m6', robe='#7a6a4a'), 1290, 940, .92, mood='stern', look=(-.6, .1), near=REST, far=dict(up=30, fore=62, hand='grip', under=held(lantern)))
    P(c, 'peter', 90, 900, .84, flip=True, mood='worry', look=(-.5, .1), near=dict(up=0, fore=40, hand='fist'), far=dict(up=20, fore=50))
    P(c, 'johnd', 270, 890, .8, flip=True, mood='fear', look=(-.5, 0), tilt=6, **CHEST)
    P(c, 'jesus', 500, 985, 1.06, flip=True, mood='calm', look=(-.6, .1), near=dict(up=6, fore=30, hand='open'), far=dict(up=22, fore=48, hand='open'))


@scene('J25X', 'J25', 'Behold My Hands and My Feet', 'Luke 24:36-43', 'The risen Jesus shows His disciples His hands and His feet, and they are glad.',
       'Ipinakita ng muling nabuhay na si Jesus sa Kanyang mga alagad ang Kanyang mga kamay at paa, at nagalak sila.', 'Gipakita sa nabanhaw nga si Jesus sa Iyang mga tinun-an ang Iyang mga kamot ug mga tiil, ug nalipay sila.', ('some',))
def _(c):
    place(c, 'UPPER-ROOM-EVENING')
    glow(c, 470, 420, 520, '#ffe9b0', .7)
    crowd = (('johnd', 900, 930, .9, dict(near=REST, far=dict(up=40, fore=86, hand='open'))), ('andrew', 1300, 920, .88, CHEST), ('peter', 1120, 985, 1.0, dict(near=dict(to=(-34, -742), bend=-1, hand='rest', ha=150), far=REST)), ('philip', 1440, 985, .96, dict(near=REST, far=dict(up=30, fore=70))))
    for n, x, y, k, pose in crowd if not c.simple else crowd[::2]:
        P(c, n, x, y, k, mood='joy', look=(-.6, .1), tilt=-3, **pose)
    mark = tones('#a8483c')
    P(c, 'jesus', 440, 990, 1.05, flip=True, mood='smile', look=(-.6, .1), near=dict(up=-46, fore=-84, hand='open', side='palm'), far=dict(up=46, fore=84, hand='open', side='palm'))



@scene('J26X', 'J26', 'Peter Weeps', 'Luke 22:55-62', 'Peter remembers the words of the Lord and goes outside and weeps.',
       'Naalala ni Pedro ang salita ng Panginoon, at siya’y lumabas at umiyak.', 'Nahinumdoman ni Pedro ang pulong sa Ginoo, ug migawas siya ug mihilak.')
def _(c):
    land(c, sky=('#3f5578', '#f0b98a'), hills=('#6f7488', '#676b78', '#6d6b66'), ground=('#a08c6c', '#6f5d44'), horizon=400, tufts=3, rocks=1, bushes=0, clouds=1)
    wall(c, 640, 1570, 760, 470, '#a8987c', 50, True, (1130, 90, 250))
    glow(c, 1130, 640, 200, '#ffb85a', .9); fire(c, 1130, 745, .8)
    for n, x, k, f in (('w3', 1040, .42, True), ('m6', 1215, .43, False)):
        P(c, n, x, 758, k, flip=f, mood='calm', near=REST, far=dict(up=40, fore=84, hand='open'))
    # the cock
    with c.push(860, 262, 1.0):
        for q, col in (([(30, -40), (80, -96), (110, -60), (96, 0)], '#3f5f5a'), ([(24, -30), (64, -70), (92, -30), (80, 16)], '#6f8a4c')):
            c.shape(c.ribbon(q, [16, 18, 14, 4]), tones(col), depth=(-3, -3), blur=3, outline=2.4)
        c.shape(c.smooth([(-34, -96), (-52, -50), (-30, -6), (20, 0), (44, -30), (16, -48), (-8, -70), (-10, -110), (-26, -118)]), tones('#b9643a'), depth=(-8, -8), blur=6, outline=2.8)
        c.shape(c.smooth([(-34, -114), (-44, -136, 'c'), (-28, -126), (-22, -146, 'c'), (-14, -126), (-2, -136, 'c'), (-8, -108)]), tones('#c0392f'), depth=(-2, -2), blur=2, outline=2.2)
        c.shape(c.smooth([(-34, -106, 'c'), (-58, -112, 'c'), (-36, -96, 'c')]), tones('#e0b04a'), depth=(-1, -1), blur=1, outline=2.2)
        c.blob(-24, -106, 3.4, 3.4, INK, 1, 0)
        for x in (-6, 12):
            c.line([(x, -2), (x, 18)], [4, 4], '#8a5c17')
    crag_seat = tones('#8f8473')
    c.shape(c.smooth([(240, 1000), (230, 880), (290, 800), (430, 780), (540, 820), (580, 910), (576, 1000)]), crag_seat, depth=(-18, -16), blur=14, outline=3.4)
    P(c, 'peter', 440, 1010, 1.16, pose='sit', mood='sad', look=(-.2, .8), tilt=-22, lean=12, near=dict(to=(-60, -742), bend=-1, hand='rest', ha=150), far=dict(up=14, fore=44))


@scene('J29X', 'J29', 'The Day of Pentecost', 'Acts 2:1-4', 'The disciples are together in one house, and tongues like as of fire sit upon each of them.',
       'Magkakasama ang mga alagad sa isang bahay, at may mga dilang parang apoy na lumapag sa bawat isa sa kanila.', 'Nagtigom ang mga tinun-an sa usa ka balay, ug may mga dila nga daw kalayo nga mitungtong sa matag usa kanila.', ('some',))
def _(c):
    place(c, 'HOUSE')
    if not c.plain:
        glow(c, 768, 260, 800, '#ffd98a', .7)
    tongue = lambda x, y: fire(c, x, y, .5, False)
    back = (('andrew', 420, 860, .74), ('mary', 640, 855, .72), ('james', 860, 860, .74), ('w3', 1080, 855, .72))
    front = (('johnd', 210, 975, .9, dict(near=REST, far=dict(up=60, fore=108, hand='open'))), ('peter', 560, 990, .96, WELCOME), ('philip', 930, 990, .92, CHEST), ('maryb', 1290, 980, .9, dict(near=REST, far=dict(up=50, fore=100, hand='open'))))
    top = lambda x, y, k: (x, y - 936 * k)
    for n, x, y, k in back if not c.simple else ():
        P(c, n, x, y, k, flip=x < 700, mood='joy', look=(-.2, -.7), near=REST, far=REST); tongue(*top(x, y, k))
    for n, x, y, k, pose in front:
        P(c, n, x, y, k, flip=x < 700, mood='joy', look=(-.2, -.7), **pose); tongue(*top(x, y, k))


@scene('J32X', 'J32', 'The Officer Is Baptized', 'Acts 8:36-39', 'The officer from Ethiopia believes, and Philip baptizes him in the water beside the road.',
       'Sumampalataya ang opisyal mula sa Etiopia, at binautismuhan siya ni Felipe sa tubig sa tabi ng daan.', 'Mituo ang opisyal gikan sa Etiopia, ug gibautismohan siya ni Felipe sa tubig daplin sa dalan.', ('some',))
def _(c):
    land(c, sky=('#a9d0da', '#fbeecb'), hills=('#cbb68a', '#c0a673', '#c9ad72'), ground=('#ddc08a', '#b08c55'), horizon=360, tufts=8, rocks=3, bushes=3, clouds=2)
    palm(c, 110, 600, 1.0); palm(c, 1440, 590, 1.1)
    c.shape(c.smooth([(-30, 730, 'c'), (300, 690), (800, 700), (1200, 684), (1570, 720, 'c'), (1570, 1060, 'c'), (-30, 1060, 'c')]), tones('#5fa3b4'), depth=(-6, -18), blur=18, outline=3)
    P(c, 'soldier', 1250, 670, .46, mood='smile', near=REST, far=REST); beast(c, 330, 670, .55, 'donkey', True)
    man = like('m4', robe='#f3ecd8', mantle=None, gear=None, sash='#d9a93f')
    P(c, man, 640, 1170, 1.08, flip=True, mood='joy', look=(-.2, -.6), tilt=8, lean=-15, shadow=False, near=dict(to=(-6, -570), bend=-1, hand='rest', ha=110), far=dict(up=70, fore=120, hand='open', side='palm'))
    P(c, 'philip', 980, 1160, 1.1, mood='joy', look=(-.6, .1), shadow=False, near=dict(to=(-190, -560), bend=-1, hand='rest', ha=100), far=dict(to=(-220, -640), bend=-1, hand='rest', ha=100))
    c.shape(c.smooth([(-30, 880, 'c'), (300, 872), (700, 884), (1100, 870), (1570, 886, 'c'), (1570, 1060, 'c'), (-30, 1060, 'c')]), tones('#5fa3b4'), depth=(-6, -16), blur=18, outline=2.6)
    for x, y, w in ((640, 920, 170), (990, 940, 160), (250, 930, 120), (1330, 930, 120), (460, 990, 130), (1160, 995, 130), (180, 780, 110), (1370, 790, 100)):
        ripple(c, x, y, w)


@scene('J33X', 'J33', 'Ananias Comes to Saul', 'Acts 9:17-18', 'Ananias puts his hands on Saul, and Saul receives his sight.',
       'Ipinatong ni Ananias ang kanyang mga kamay kay Saulo, at muling nakakita si Saulo.', 'Gipandongan ni Ananias si Saulo sa iyang mga kamot, ug nakakita pag-usab si Saulo.')
def _(c):
    room(c, '#d9c197', window=(300, 240), shelf=False)
    if not c.plain:
        c.fill('M250 330L420 330L980 1010L560 1010Z', '#fff3c4', .3, 14)
    jar(c, 140, 860, .9); rug(c, 420, 980, 940, 90, '#5f6f8a')
    seat(c, 980, 1000, 1.06, 'stool')
    P(c, 'paul', 980, 1000, 1.08, pose='sit', mood='joy', look=(-.3, -.6), tilt=6, near=dict(up=14, fore=60), far=dict(up=20, fore=60))
    P(c, like('m5', robe='#7a8a5a', beard='mid', mantle='cloak', mantlecolor='#c9a052', age=45), 640, 985, 1.08, flip=True, mood='smile', look=(-.5, .5), tilt=-9, lean=9, near=dict(to=(-216, -490), bend=-1, hand='rest', ha=92), far=dict(to=(-300, -712), bend=-1, hand='rest', ha=92))
    P(c, 'm6', 1370, 970, .96, mood='joy', look=(-.6, .2), **CHEST)


@scene('J36X', 'J36', 'The Jailer and His House Believe', 'Acts 16:32-34', 'The jailer brings Paul and Silas to his house, gives them food and rejoices with all his house.',
       'Dinala ng tagapagbilanggo sina Pablo at Silas sa kanyang bahay, pinakain sila at nagalak kasama ang buong sambahayan.', 'Gidala sa magbalantay sa bilanggoan si Pablo ug Silas sa iyang balay, gipakaon sila ug nalipay uban sa tibuok niyang panimalay.', ('some',))
def _(c):
    room(c, '#c9a878', window=(260, 240), night=True, shelf=False)
    glow(c, 768, 480, 700, '#ffd98a', .8)
    jailer = like('m5', robe='#8c4a3a', beard='short', age=38)
    P(c, jailer, 1010, 930, .98, mood='joy', look=(-.6, .3), tilt=-4, front=lambda c: (plate(c, -168, -534, 1.0), bread(c, -168, -552, .9)), **CARRY)
    P(c, 'w2', 1230, 940, .94, mood='smile', look=(-.6, .1), **CHEST)
    P(c, 'g2', 1420, 985, 1.06, mood='joy', look=(-.6, 0), tilt=5, near=REST, far=dict(up=40, fore=80))
    for n, x, m in (('silas', 180, 'smile'), ('paul', 480, 'talk')):
        seat(c, x, 990, 1.0, 'stool')
        P(c, n, x, 990, 1.0, flip=True, pose='sit', mood=m, look=(-.6, -.2), near=dict(up=14, fore=66), far=dict(up=44, fore=96, hand='open') if n == 'paul' else dict(up=20, fore=60))
    P(c, 'b2', 1130, 1012, .98, mood='joy', look=(-.6, 0), near=REST, far=dict(up=20, fore=50))
    table(c, 800, 1010, 380, 210, 1.0)
    bowl(c, 720, 756, .9, '#a9764c'); fruit(c, 700, 712, 20, '#a9573a'); fruit(c, 736, 710, 20, '#d9b04a'); cup(c, 830, 782, 1.0); cup(c, 900, 782, 1.0);
