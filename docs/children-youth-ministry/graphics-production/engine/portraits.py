"""Batch 11: the Who Am I? portraits. Waist-up, transparent, each with the thing that the clues or the passage name."""
from cast import CAST
from paint import Canvas, tones, INK
from people import CHEST, GIVE, HOLD, PRAY, PRAY_HELD, REST, TALK, WOOD, held, person, spear, staff
import scenery as s

W, H = 800, 900


def harp(c):
    """A small harp of Bible times: two curved arms, a yoke and a sounding box, with strings between them."""
    for i in range(7):
        x = -228 + i * 17
        c.line([(x, -742), (x + (3 - i) * 1.6, -520)], [3.4, 3.4], '#5e3a1c'); c.line([(x, -742), (x + (3 - i) * 1.6, -520)], [1.5, 1.5], '#f7ecc8')
    for q in ([(-232, -510), (-262, -590), (-262, -680), (-234, -768)], [(-122, -510), (-92, -590), (-92, -680), (-120, -768)]):
        c.shape(c.ribbon(q, [22, 19, 17, 13]), WOOD, depth=(-4, -3), blur=3, outline=2.6)
    c.shape(c.ribbon([(-276, -744), (-177, -750), (-78, -744)], [15, 17, 15]), WOOD, depth=(-3, -4), blur=3, outline=2.6)
    c.shape(c.smooth([(-254, -528, 'c'), (-177, -538), (-100, -528, 'c'), (-98, -488), (-126, -462), (-177, -456), (-228, -462), (-256, -488)]), tones('#a87546'), depth=(-7, -6), blur=5, outline=2.8)
    c.shape(c.ribbon([(-222, -512), (-177, -517), (-132, -512)], [7, 8, 7]), WOOD, depth=(-2, -2), blur=2, outline=1.8)


def saw(c):
    s.box(c, ((-10, -170), (8, -170), (8, 70), (-10, 70)), WOOD, depth=(-3, -2), blur=2, outline=2.4)
    s.box(c, ((-52, -210), (44, -210), (44, -162), (-52, -162)), tones('#a87546'), depth=(-5, -4), blur=4, outline=2.6)


def waves(c):
    for y, k in ((770, ('#7fb3bb', '#4a8794', '#c3e0df')), (820, ('#5f9ba8', '#33707e', '#a9d0d0'))):
        top = [(40 + i * 60, y + (0 if i % 2 else 26)) for i in range(13)]
        c.shape(c.smooth([(40, 896, 'c'), *top, (760, 896, 'c')]), k, depth=(-6, -8), outline=3)


def coins(c):
    c.shape(c.smooth([(-170, -500), (-190, -560), (-160, -604), (-168, -628, 'c'), (-112, -630, 'c'), (-120, -604), (-86, -560), (-100, -500), (-136, -488)]), tones('#8a5c34'), depth=(-8, -6), outline=2.6)
    c.line([(-164, -606), (-140, -600), (-118, -606)], [5, 6, 5], '#d9a93f')


def sheaf(c):
    with c.push(-128, -500, 1.05, 14):
        s.wheat(c, -26, 26, 0, 1.25, 34)
        c.shape(c.ribbon([(-36, -52), (0, -44), (36, -52)], [12, 13, 12]), WOOD, depth=(-2, -2), blur=2, outline=2)


def net(c):
    pts = [(-200, -600), (-150, -628), (-92, -606), (-70, -520), (-60, -420), (-120, -380), (-190, -410), (-216, -510)]
    d = c.smooth(pts)
    c.fill(d, '#cdb588', .55)
    with c.clip(d):
        for i in range(-3, 14):
            c.line([(-240 + i * 20, -640), (-180 + i * 20, -370)], [2, 2], '#7a5f3a'); c.line([(-60 - i * 20 + 120, -640), (-240 - i * 20 + 240, -370)], [2, 2], '#7a5f3a')
    c.stroke(d, 2.6)
    s.fishy(c, -140, -470, .8)


PORTRAITS = {  # name: (person, pose, alt en, alt tl, alt ceb)
    'ADAM': ('adam', dict(mood='smile', far=dict(up=26, fore=124, hand='open'), after=lambda c: s.bird(c, 150, 660, 1.1, '#8fb0c0', True, False)),
             'Adam, the first man, holds out his hand beside a small bird.', 'Si Adan, ang unang tao, ay nakaunat ang kamay sa tabi ng munting ibon.', 'Si Adan, ang unang tawo, nagtuyhad sa kamot tupad sa gamayng langgam.'),
    'NOAH': ('noah', dict(mood='smile', far=dict(up=34, fore=112, hand='grip', under=held(saw))),
             'Noah holds a wooden mallet for building the ark.', 'Si Noe ay may hawak na malyetang kahoy sa paggawa ng daong.', 'Si Noe naggunit og maso nga kahoy sa paghimo sa arka.'),
    'DAVID': ('david', dict(mood='smile', front=harp, near=dict(to=(-104, -612), bend=-1, hand='rest', ha=104), far=dict(to=(-196, -482), bend=-1, hand='rest', ha=96)),
              'Young David plays a small harp.', 'Tumutugtog ng maliit na alpa ang batang si David.', 'Nagtugtog og gamayng alpa ang batan-ong si David.'),
    'DANIEL': ('daniel', dict(PRAY_HELD), 'Daniel, an old man, prays with his head bowed.', 'Si Daniel, isang matandang lalaki, ay nananalanging nakayuko ang ulo.', 'Si Daniel, usa ka tigulang, nag-ampo nga nagduko ang ulo.'),
    'JONAH': ('jonah', dict(mood='worry', **CHEST, after=waves), 'Jonah looks worried above the waves of the sea.', 'Nababahala si Jonas sa ibabaw ng mga alon ng dagat.', 'Nabalaka si Jonas ibabaw sa mga balod sa dagat.'),
    'MARY': ('mary', dict(mood='smile', front=lambda c: s.baby(c, -84, -556, 1.35), near=dict(to=(-50, -540), bend=-1, hand='rest', ha=96), far=dict(to=(-60, -530), bend=-1, hand='rest', ha=80), tilt=-8, look=(-.4, 1)),
             'Mary holds the baby Jesus wrapped in cloth.', 'Karga ni Maria ang sanggol na si Jesus na nakabalot sa lampin.', 'Gikugos ni Maria ang masuso nga si Jesus nga giputos sa panapton.'),
    'ABRAHAM': ('abraham', dict(mood='calm', look=(-.6, -1), far=dict(up=8, fore=84, hand='grip', under=staff(170, 420))), 'Abraham holds a staff and looks up.', 'May hawak na tungkod si Abraham at tumitingala.', 'Naggunit og sungkod si Abraham ug nagyahat.'),
    'JOSEPH': ('joseph', dict(mood='smile', near=dict(up=0, fore=34), far=dict(up=24, fore=124, hand='open')), 'Joseph wears the fine linen and gold of an Egyptian ruler.', 'Suot ni Jose ang pinong lino at ginto ng isang pinuno sa Egipto.', 'Nagsul-ob si Jose og pinong lino ug bulawan sa usa ka pangulo sa Ehipto.'),
    'SAMUEL': ('samuelboy', dict(mood='calm', look=(-.6, -.6), t=.75, front=lambda c: s.lamp(c, -132, -572, 1.0), near=dict(to=(-96, -566), bend=-1, hand='rest', ha=100), far=dict(up=2, fore=20)), 'The boy Samuel holds a lamp and listens.', 'Ang batang si Samuel ay may hawak na ilawan at nakikinig.', 'Ang batang si Samuel naggunit og suga ug naminaw.'),
    'ESTHER': ('esther', dict(mood='calm', t=.7, **CHEST), 'Queen Esther wears a crown and holds one hand to her heart.', 'Nakakorona si Reina Esther at nasa dibdib ang isang kamay.', 'Nagkorona si Rayna Ester ug ang usa ka kamot anaa sa dughan.'),
    'PETER': ('peter', dict(mood='smile', front=net, near=dict(to=(-92, -590), bend=-1, hand='grip', ha=100), far=dict(to=(-170, -600), bend=-1, hand='grip', ha=100)), 'Peter the fisherman holds a net with a fish.', 'Si Pedro na mangingisda ay may hawak na lambat na may isda.', 'Si Pedro nga mangingisda naggunit og pukot nga may isda.'),
    'ZACCHAEUS': ('zacchaeus', dict(mood='joy', front=coins, near=dict(to=(-92, -580), bend=-1, hand='grip', ha=95), far=dict(up=22, fore=132, hand='open')), 'Zacchaeus, a rich tax collector, holds out a bag of money gladly.', 'Si Zaqueo, mayamang maniningil ng buwis, ay masayang nag-aabot ng supot ng salapi.', 'Si Zaqueo, dato nga maniningil og buhis, malipayong nagtunol og puyo sa salapi.'),
    'RUTH': ('ruth', dict(mood='smile', front=sheaf, near=dict(to=(-84, -560), bend=-1, hand='grip', ha=98), far=dict(to=(-120, -520), bend=-1, hand='grip', ha=98)), 'Ruth holds a sheaf of barley.', 'May hawak na bigkis ng sebada si Ruth.', 'Naggunit og binangan sa sebada si Ruth.'),
    'ELIJAH': ('elijah', dict(mood='stern', far=dict(up=88, fore=165, hand='open')), 'Elijah wears a rough mantle and raises one hand.', 'Suot ni Elias ang magaspang na balabal at nakataas ang isang kamay.', 'Nagsul-ob si Elias og sapnot nga kupo ug gipataas ang usa ka kamot.'),
    'NICODEMUS': ('nicodemus', dict(mood='worry', front=lambda c: s.lamp(c, -140, -566, .9), near=dict(to=(-100, -560), bend=-1, hand='rest', ha=100), far=dict(up=10, fore=30)), 'Nicodemus, a ruler of the Jews, carries a small lamp.', 'Si Nicodemo, pinuno ng mga Judio, ay may dalang munting ilawan.', 'Si Nicodemo, pangulo sa mga Judio, nagdala og gamayng suga.'),
    'TIMOTHY': ('timothy', dict(mood='smile', front=lambda c: s.scroll(c, -128, -590, 1.0, 6), look=(-.4, 1), near=dict(to=(-60, -580), bend=-1, hand='grip', ha=94), far=dict(to=(-166, -590), bend=-1, hand='grip', ha=94, front=False)), 'Young Timothy reads a scroll of the holy scriptures.', 'Binabasa ng batang si Timoteo ang balumbon ng banal na kasulatan.', 'Gibasa sa batan-ong si Timoteo ang linukot sa balaang kasulatan.'),
    'PAUL': ('paul', dict(mood='talk', front=lambda c: s.scroll(c, -96, -548, .72, 80), near=dict(to=(-60, -560), bend=-1, hand='grip', ha=94), far=dict(up=22, fore=128, hand='open')), 'Paul speaks and holds a letter written on a scroll.', 'Nagsasalita si Pablo at may hawak na liham na nakasulat sa balumbon.', 'Nagsulti si Pablo ug naggunit og sulat sa linukot.'),
    'MOSES': ('moses', dict(mood='calm', near=dict(up=0, fore=24), far=dict(up=10, fore=84, hand='grip', under=staff(170, 420))), 'Moses holds a shepherd\'s staff.', 'May hawak na tungkod ng pastol si Moises.', 'Naggunit og sungkod sa magbalantay si Moises.'),
    'PHILIP': ('philip', dict(mood='talk', near=dict(to=(-6, -622), bend=-1, hand='rest', ha=118), far=dict(up=30, fore=126, hand='open')), 'Philip the evangelist speaks gladly about Jesus.', 'Masayang ibinabalita ni Felipe na ebanghelista si Jesus.', 'Malipayong nagsangyaw si Felipe nga ebanghelista mahitungod kang Jesus.'),
}


def draw(name):
    key, pose, *_ = PORTRAITS[name]
    p, pose = CAST[key], dict(pose)
    after = pose.pop('after', None)
    child = p.get('age', 30) < 16
    size = p.get('size', 1.0 if not child else .55 + .028 * p['age'])
    c = Canvas(W, H)
    k = 1.42 / size * (1 if not child else .96)
    top = 900 if not child else 900 + 40
    person(c, p, 500, 50 + top * k * size + (0 if p.get('gear') != 'crown' else 20), k, shadow=False, **pose)
    if after:
        after(c)
    return c
