"""Reusable backgrounds: places without people (owner, 2026-12-29).

One drawing per place, made of the shared objects of scenery.py and the parts below. The lower middle stays calm, for
people and text; what tells the place stands at the sides and behind. Light (morning, sunset, night, rain ...) is a
small separate layer (`LIGHTS`), so it is not a second drawing. Places are imagined from the Bible text and from what
is known of buildings of that time; they are never a claim about one exact spot. No writing, no idols, no halo.
"""
import math

from paint import INK, bumpy, mix, tones
from people import WOOD
from scenery import *  # noqa: F401,F403
from scenery import box, fruit, net_heap

PLACES = {}
THATCH = ('#c9a55c', '#8a6630', '#ecd08a')
EARTH = ('#c6a272', '#94704a')
BRICK = '#b9704a'


def place(name, group, en, use):
    def add(f):
        PLACES[name] = dict(draw=f, group=group, title=en, use=use)
        return f
    return add


# ---------------------------------------------------------------- parts
def quad(*pts):
    return [(*p, 'c') for p in pts]


def ground(c, y, near, far=None, n=120):
    """Bare floor or earth from y to the bottom edge."""
    wash(c, far or mix(near, '#fff3d4', .25), near, y, c.h)
    specks(c, 0, y + 10, c.w, c.h, n, [mix(near, INK, .28), mix(near, '#fff3d4', .5)])


def boards(c, x0, y0, x1, y1, color='#8a5e38', n=6, up=False):
    """A wall or floor of planks."""
    t = tones(color)
    d = c.smooth(quad((x0, y1), (x1, y1), (x1, y0), (x0, y0)))
    c.shape(d, t, depth=(-16, -10), blur=14, outline=3)
    with c.clip(d):
        for i in range(1, n):
            k = i / n
            a, b = ((x0 + (x1 - x0) * k, y0), (x0 + (x1 - x0) * k, y1)) if up else ((x0, y0 + (y1 - y0) * k), (x1, y0 + (y1 - y0) * k))
            c.line([a, b], [2.4, 2.4], INK, .6)
        for _ in range(n * 3):
            x, y = c.rng.uniform(x0, x1), c.rng.uniform(y0, y1)
            q = c.rng.uniform(30, 90)
            c.line([(x, y), (x, y + q)] if up else [(x, y), (x + q, y)], [.4, 2], t[1], .4)


def beam(c, a, b, w=30, color='#7a5232'):
    """A squared timber from a to b."""
    n = math.dist(a, b) or 1
    ox, oy = -(b[1] - a[1]) / n * w / 2, (b[0] - a[0]) / n * w / 2
    c.shape(c.smooth(quad((a[0] + ox, a[1] + oy), (b[0] + ox, b[1] + oy), (b[0] - ox, b[1] - oy), (a[0] - ox, a[1] - oy))), tones(color), depth=(-7, -5), blur=5, outline=2.8)
    for k in (.3, -.15):
        p = [(a[0] + (b[0] - a[0]) * t + ox * k * 2, a[1] + (b[1] - a[1]) * t + oy * k * 2) for t in (.08, .5, .92)]
        c.line(p, [.5, 2, .5], INK, .4)


def straw(c, x0, x1, y0, y1, n=120, long=46):
    """Loose straw on the ground."""
    for _ in range(n):
        x, y = c.rng.uniform(x0, x1), c.rng.uniform(y0, y1)
        k = .5 + (y - y0) / max(1, y1 - y0) * .7
        a = c.rng.uniform(-.5, .5)
        c.line([(x, y), (x + long * k, y + long * k * a)], [3.2 * k, 1.6 * k], c.rng.choice(['#e6c46a', '#c99a3f', '#f3dc95', '#b98835']), .9)


def heap(c, x, y, w, h, n=70):
    """A heap of hay standing on y."""
    d = c.smooth(bumpy([(x - w / 2, y), (x - w * .42, y - h * .55), (x - w * .12, y - h), (x + w * .2, y - h * .92), (x + w * .45, y - h * .4), (x + w / 2, y), (x, y + 6)], 5, 24, c.rng))
    c.shape(d, THATCH, depth=(-16, -14), blur=12, outline=2.8)
    with c.clip(d):
        for _ in range(n):
            a, b = c.rng.uniform(x - w / 2, x + w / 2), c.rng.uniform(y - h, y)
            s = c.rng.uniform(-1, 1)
            c.line([(a, b), (a + 22 * s, b + 24)], [2.6, .8], c.rng.choice([THATCH[1], THATCH[2], '#a87f3c']), .8)


def manger_back(c, x, y, k=1.0):
    """A wooden feeding trough, its feet on y: legs, the inside and the hay behind the one who lies in it."""
    with c.push(x, y, k):
        c.blob(0, 4, 190, 14, '#4a3018', .35, 8)
        for s in (-1, 1):
            beam(c, (s * 142, -128), (s * 104, 0), 20); beam(c, (s * 84, -104), (s * 152, 0), 20)
        c.shape(c.smooth(quad((-176, -176), (176, -176), (150, -224), (-150, -224))), ('#5a3a22', '#2f1c10', '#8a5e38'), depth=(-6, -8), blur=8, outline=3)
        hay(c, -158, 158, -186, 74, 46)


def hay(c, x0, x1, y, n, high):
    d = c.smooth(bumpy([(x0, y + 12), (x0 + 10, y - 14), ((x0 * 2 + x1) / 3, y - 30), ((x0 + x1 * 2) / 3, y - 30), (x1 - 10, y - 14), (x1, y + 12)], 4, 22, c.rng))
    c.shape(d, THATCH, depth=(-6, -8), blur=7, outline=0)
    for _ in range(n):
        x = c.rng.uniform(x0, x1)
        c.line([(x, y + 8), (x + c.rng.uniform(-26, 26), y - c.rng.uniform(high * .4, high))], [4, 1.4], c.rng.choice(['#e6c46a', '#c99a3f', '#f3dc95', '#b98835']))


def manger_front(c, x, y, k=1.0):
    """The front boards of the trough, with hay hanging over the edge."""
    with c.push(x, y, k):
        for i, (a, b, w1, w2) in enumerate(((-178, -146, 178, 170), (-144, -112, 169, 160), (-110, -80, 159, 150))):
            c.shape(c.smooth(quad((-w1, a), (w1, a), (w2, b), (-w2, b))), tones(('#96683f', '#8a5e38', '#7d5432')[i]), depth=(-10, -6), blur=6, outline=3)
            for _ in range(5):
                q = c.rng.uniform(-w2 + 14, w2 - 70)
                c.line([(q, a + 16), (q + 56, a + 15)], [.5, 2.2], INK, .4)
        for s in (-1, 1):
            beam(c, (s * 126, -186), (s * 118, -74), 22, '#6d4728')
            for yy in (-162, -128, -95):
                c.blob(s * 122, yy, 3.4, 3.4, '#2f1c10', 1, 0)
        for _ in range(26):
            q = c.rng.uniform(-150, 150)
            c.line([(q, -186), (q + c.rng.uniform(-14, 14), -170 + c.rng.uniform(0, 26))], [3.6, 1.2], c.rng.choice(['#e6c46a', '#c99a3f', '#f3dc95']))


def rack(c, x, y, w=230, h=150):
    """A hay rack on the wall: straw behind slanting bars."""
    heap(c, x + w / 2, y + h * .78, w * 1.02, h * .86, 50)
    beam(c, (x - 12, y + h), (x + w + 12, y + h), 18)
    for i in range(7):
        beam(c, (x + 8 + i * (w - 16) / 6, y + 26), (x + 14 + i * (w - 28) / 6, y + h), 10)
    beam(c, (x - 12, y + 26), (x + w + 12, y + 26), 14)


def stable(c, night=True, open_=True):
    """An animal shelter built against the rock: posts, a thatched roof, a hay rack, straw. Not a house room."""
    stone = ('#8f7a62', '#5d4b3b') if night else ('#b39a78', '#87694a')
    wash(c, stone[1], stone[0], 0, 700)
    with c.clip(c.smooth(quad((0, 60), (c.w, 60), (c.w, 676), (0, 676)))):  # rough field stones, no plaster
        y, row = 96, 0
        while y < 700:
            x = -60 + (row % 2) * 46
            while x < c.w:
                w = c.rng.uniform(86, 150)
                c.shape(c.smooth(bumpy([(x + 4, y + 62), (x + 2, y + 10), (x + w * .5, y + 2), (x + w - 4, y + 10), (x + w - 3, y + 60), (x + w * .5, y + 68)], 2, 40, c.rng)),
                        tones(mix(stone[0], c.rng.choice([stone[1], '#cdb48a', '#a58f72']), c.rng.uniform(.1, .5))), depth=(-8, -7), blur=7, outline=1.8)
                x += w
            y += 68
            row += 1
    ground(c, 660, '#8d6a44' if night else '#b98f5f', '#a9835a' if night else '#cfa978', 60)
    c.blob(768, 668, 900, 20, '#3a2414', .45, 14)
    if open_:  # the open side: the hills of Bethlehem
        d = c.smooth(quad((560, 660), (990, 660), (990, 196), (560, 196)))
        with c.clip(d):
            sky = ('#1f2c47', '#5d6d88') if night else ('#bfdce0', '#f7ecd0')
            wash(c, *sky, 190, 600)
            if night:
                for _ in range(34):
                    c.blob(c.rng.uniform(566, 984), c.rng.uniform(200, 470), s := c.rng.uniform(1.2, 2.8), s, '#fdf3d0', c.rng.uniform(.6, 1), 0)
            c.shape(c.smooth([(540, 560, 'c'), (650, 520), (790, 488), (900, 520), (1010, 540, 'c'), (1010, 680, 'c'), (540, 680, 'c')]), tones('#465366' if night else '#a9a272'), depth=(-4, -14), outline=2)
            for x, y, k in ((730, 516, .16), (786, 508, .2), (850, 522, .15)):
                house(c, x, y, 240, 170, '#8a8478' if night else '#dcc49c', door=False, k=k, dark=False)
            c.shape(c.smooth([(540, 610, 'c'), (700, 590), (860, 604), (1010, 588, 'c'), (1010, 680, 'c'), (540, 680, 'c')]), tones('#5a5f52' if night else '#b9a56c'), depth=(-4, -10), outline=2)
        beam(c, (560, 670), (560, 180), 34); beam(c, (990, 670), (990, 180), 34); beam(c, (536, 196), (1014, 196), 32)
        for a, b in (((568, 300), (650, 206)), ((982, 300), (900, 206))):
            beam(c, a, b, 18)
    # roof: poles with thatch hanging over the edge
    d = c.smooth(bumpy([(-60, -40), (c.w + 60, -40), (c.w + 60, 74), (c.w * .75, 92), (c.w * .5, 82), (c.w * .25, 94), (-60, 76)], 5, 26, c.rng))
    for x in range(40, c.w, 210):
        beam(c, (x, -20), (x + 20, 128), 24)
    c.shape(d, tones('#a5803f') if night else THATCH, depth=(-8, -26), blur=18, outline=3)
    for _ in range(220):
        x = c.rng.uniform(-20, c.w + 20); y = c.rng.uniform(0, 74)
        c.line([(x, y), (x + c.rng.uniform(-8, 8), y + 34)], [3, 1], c.rng.choice(['#8a6630', '#d9b667', '#6d4e24']), .7)
    for x in (40, c.w - 40):
        beam(c, (x, 1000), (x, 60), 44)
    rack(c, 1130, 330, 260, 170)
    straw(c, -30, c.w, 690, 1010, 210)
    heap(c, 1400, 760, 230, 120)


def gable(c, x, y, k=1.0, wallc='#e6dcc4', roof='#a9573a', flip=False, porch=True):
    """A present-day Filipino family house: painted walls, metal roof, glass windows, a door and a small porch."""
    with c.push(x, y, k, flip=flip):
        t, r = tones(wallc, .3), tones(roof)
        c.blob(190, 4, 260, 14, '#4a3018', .3, 8)
        box(c, ((0, 0), (380, 0), (380, -190), (0, -190)), t, depth=(-16, -10), blur=12, outline=2.8)
        box(c, ((0, 0), (380, 0), (380, -40), (0, -40)), tones(mix(wallc, '#8a7a64', .45)), depth=(-5, -5), outline=2.2)
        c.shape(c.smooth(quad((-40, -182), (420, -182), (350, -296), (30, -296))), r, depth=(-10, -14), outline=3)
        for i in range(11):
            c.line([(-30 + i * 44, -184), (40 + i * 30, -294)], [2.2, 1.6], r[1], .7)
        for a in (36, 276):
            box(c, ((a, -66), (a + 76, -66), (a + 76, -150), (a, -150)), tones('#f7f2e2', .3), outline=2.4)
            box(c, ((a + 6, -72), (a + 70, -72), (a + 70, -144), (a + 6, -144)), ('#a9cdd6', '#7fa9b4', '#e2f2f2'), depth=(-6, -6), blur=5, outline=1.8)
            c.line([(a + 38, -72), (a + 38, -144)], [4, 4], '#f7f2e2'); c.line([(a + 6, -108), (a + 70, -108)], [4, 4], '#f7f2e2')
        box(c, ((156, 0), (232, 0), (232, -148), (156, -148)), tones('#7a4f2e'), depth=(-6, -6), outline=2.6); c.blob(220, -70, 4.4, 4.4, '#d9a93f', 1, 0)
        if porch:
            c.shape(c.smooth(quad((126, -156), (262, -156), (246, -192), (142, -192))), r, depth=(-5, -6), outline=2.6)
            for a in (132, 250):
                box(c, ((a, 0), (a + 9, 0), (a + 9, -156), (a, -156)), tones('#f3ead6', .3), depth=(-2, -2), blur=2, outline=1.8)
        for a in (20, 300, 344):
            box(c, ((a - 11, 4), (a + 13, 4), (a + 16, -20), (a - 14, -20)), tones('#b9704a'), blur=3, depth=(-3, -3), outline=2); bush(c, a, -16, .36, '#6f9152')


def fence(c, x0, x1, y, h=70, step=34, color='#c9a878'):
    for yy in (y - h * .32, y - h * .72):
        beam(c, (x0, yy), (x1, yy), 9, color)
    x = x0 + step / 2
    while x < x1:
        c.shape(c.smooth([(x - 7, y, 'c'), (x + 7, y, 'c'), (x + 7, y - h * .9, 'c'), (x, y - h, 'c'), (x - 7, y - h * .9, 'c')]), tones(color), depth=(-3, -3), blur=2, outline=2)
        x += step


def cypress(c, x, y, k=1.0, color='#5f7848'):
    with c.push(x, y, k):
        c.blob(6, 2, 40, 7, '#4a3018', .3, 5)
        box(c, ((-6, 2), (7, 2), (6, -40), (-5, -40)), tones('#7a5c3c'), blur=2, depth=(-3, -2), outline=2)
        d = c.smooth(bumpy([(0, -330), (22, -240), (34, -140), (28, -50), (0, -24), (-28, -50), (-34, -140), (-22, -240)], 4, 18, c.rng)); t = tones(color)
        c.shape(d, t, depth=(-10, -8), blur=8, outline=2.4)
        with c.clip(d):
            for _ in range(40):
                a, b = c.rng.uniform(-32, 32), c.rng.uniform(-320, -30); c.line([(a, b + 16), (a + 3, b)], [3.4, .6], t[1 + c.rng.randrange(2)], .6)


def cedar(c, x, y, k=1.0, color='#5d7a52'):
    """A cedar of Lebanon: a strong trunk and flat tiers of branches."""
    with c.push(x, y, k):
        c.blob(10, 2, 120, 12, '#4a3018', .3, 8)
        c.shape(c.smooth([(-44, 6, 'c'), (-22, -30), (-18, -200), (-8, -470, 'c'), (8, -470, 'c'), (18, -200), (24, -30), (46, 5, 'c'), (0, 0)]), tones('#83593b'), depth=(-9, -4), blur=6, outline=2.6)
        t = tones(color)
        for yy, w in ((-130, 200), (-210, 214), (-290, 180), (-364, 140), (-430, 92), (-484, 48)):
            for s in (-1, 1):
                d = c.smooth(bumpy([(s * -10, yy - 6), (s * w * .45, yy - 34), (s * w, yy - 14), (s * w * .8, yy + 12), (s * w * .3, yy + 18), (s * -10, yy + 20)][::s], 5, 20, c.rng))
                c.shape(d, t, depth=(-7, -9), blur=6, outline=2.2)
                with c.clip(d):
                    for _ in range(12):
                        a, b = s * c.rng.uniform(0, w), yy + c.rng.uniform(-30, 14); c.line([(a - 9, b), (a, b - 5), (a + 9, b)], [.5, 3.4, .5], t[1 + c.rng.randrange(2)], .6)


def arch(c, x, y, w, h, tone=('#4a382b', '#1f140d', '#6e5641'), rim='#cdb48a', outline=3):
    """A round-headed opening standing on y, with a stone rim."""
    for g, t in ((20, tones(rim)), (0, tone)):
        a, hh = w / 2 + g, h + g
        pts = [(x - a, y, 'c'), (x - a, y - hh + a)] + [(x + a * math.cos(q), y - hh + a + a * math.sin(q)) for q in (math.pi * (1 + i / 6) for i in range(1, 6))] + [(x + a, y - hh + a), (x + a, y, 'c')]
        c.shape(c.smooth(pts), t, depth=(-9, -7), blur=8, outline=outline)
    for i in range(1, 8):
        q = math.pi * (1 + i / 8); a = w / 2
        c.line([(x + a * math.cos(q), y - h + a + a * math.sin(q)), (x + (a + 20) * math.cos(q), y - h + a + (a + 20) * math.sin(q))], [1.8, 1.8], INK, .6)


def awning(c, x, y, w, color='#a9573a', posts=230, stripes=True, tilt=20):
    """A cloth roof of a market stall; its front edge at y."""
    for a in (x + 10, x + w - 10):
        beam(c, (a, y + posts), (a, y - 30), 12)
    d = c.smooth([(x + tilt, y - 84, 'c'), (x + w - tilt, y - 84, 'c'), (x + w + 8, y, 'c'), *[(x + w - w * i / 6, y + (16 if i % 2 else 2)) for i in range(1, 6)], (x - 8, y, 'c')])
    c.shape(d, tones(color), depth=(-8, -10), blur=8, outline=2.8)
    if stripes:
        with c.clip(d):
            for i in range(0, 8, 2):
                c.fill(c.smooth(quad((x + w * i / 8, y + 22), (x + w * (i + 1) / 8, y + 22), (x + tilt + (w - 2 * tilt) * (i + 1) / 8, y - 90), (x + tilt + (w - 2 * tilt) * i / 8, y - 90))), '#f0e2c2', .8)
        c.stroke(d, 2.8)


def counter(c, x, y, w, h=100, color='#a87546'):
    box(c, ((x, y), (x + w, y), (x + w, y - h), (x, y - h)), tones(color), depth=(-10, -8), outline=2.8)
    box(c, ((x - 10, y - h + 6), (x + w + 10, y - h + 6), (x + w - 14, y - h - 26), (x + 14, y - h - 26)), tones(mix(color, '#fff3d4', .25)), depth=(-5, -6), outline=2.6)
    for i in range(1, 5):
        c.line([(x + w * i / 5, y - h + 8), (x + w * i / 5, y)], [2, 2], INK, .4)


def sack(c, x, y, k=1.0, fill='#d9b45a', color='#c9ad7c'):
    with c.push(x, y, k):
        c.blob(4, 0, 50, 8, '#4a3018', .3, 5)
        c.shape(c.smooth([(-44, 0, 'c'), (-52, -40), (-42, -78, 'c'), (42, -78, 'c'), (52, -40), (44, 0, 'c'), (0, 5)]), tones(color), depth=(-9, -5), blur=6, folds=[([(-20, -70), (-26, -36), (-22, -4)], 7), ([(20, -70), (26, -36), (18, -4)], 7)], outline=2.6)
        c.shape(c.smooth([(-44, -78), (-20, -96), (20, -96), (44, -78), (0, -70)]), tones(fill), depth=(-4, -4), blur=4, outline=2.2)


def lampstand(c, x, y, h=230, k=1.0):
    """A plain clay lamp on a stand."""
    beam(c, (x, y), (x, y - h), 12); box(c, ((x - 34, y), (x + 34, y), (x + 20, y - 14), (x - 20, y - 14)), WOOD, blur=3, outline=2.4); box(c, ((x - 28, y - h), (x + 28, y - h), (x + 28, y - h - 8), (x - 28, y - h - 8)), WOOD, blur=2, outline=2.2)
    lamp(c, x, y - h - 8, .8 * k)


def rug(c, x, y, w, d=70, color='#8c4a3f', band='#e2c27a'):
    c.shape(c.smooth(quad((x, y), (x + w, y), (x + w - d * .7, y - d), (x + d * .7, y - d))), tones(color), depth=(-6, -6), outline=2.6)
    for k in (.18, .82):
        a, b = d * .7 * k, y - d * k
        c.line([(x + a + 10, b), (x + w - a - 10, b)], [5, 5], band, .9)


def far_town(c, y, n=7, k=.28, x0=300, x1=1240, color='#dcc49c', haze='#d9d3bd', rise=70):
    """A town on its hill, far away: houses in rows, higher ones behind."""
    for row in range(3, 0, -1):
        for i in range(n - row + 1):
            x = x0 + (x1 - x0) * (i + .5 * row + c.rng.uniform(-.15, .15)) / n
            top = 1 - abs((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2
            house(c, x, y - row * rise * .34 * max(0, top) - top * rise * .3, c.rng.uniform(190, 260), c.rng.uniform(130, 210), mix(color, haze, .15 + row * .1), door=row == 1 and i % 2 == 0, k=k * (1 - row * .06))


def road(c, pts, color='#e6cfa0'):
    """A road that gets narrower into the distance: [(left, right, y), ...] from near to far."""
    a = [(l, y) for l, r, y in pts]; b = [(r, y) for l, r, y in pts][::-1]
    d = c.smooth([(*a[0], 'c'), *a[1:-1], (*a[-1], 'c'), (*b[0], 'c'), *b[1:-1], (*b[-1], 'c')])
    c.fill(d, color, 1, 3)
    with c.clip(d):
        for l, r, y in pts[:-1]:
            for _ in range(14):
                x = c.rng.uniform(l, r); q = (r - l) / 14
                c.line([(x, y - c.rng.uniform(0, 60)), (x + q, y - c.rng.uniform(0, 60))], [.6, 3], mix(color, INK, .35), .3)


def lake(c, y0, y1, deep='#4f8794', light='#a5cfd2', n=70):
    water(c, y0, y1, deep, light, n=n)
    c.line([(0, y0), (c.w, y0)], [2, 2], INK, .5)


def shore(c, pts, color=('#d9bd8a', '#b9935f', '#f3dfb4')):
    c.shape(c.smooth(pts), color, depth=(-6, -14), blur=14, outline=2.4)


def tiled(c, y, x0=0, x1=None, color='#cbb892', n=16, vanish=768, rows=(.06, .17, .34, .6)):
    """Stone paving in perspective."""
    x1 = x1 or c.w
    wash(c, mix(color, '#fff3d4', .2), mix(color, '#7a5a3a', .35), y, c.h)
    for i in range(-n, n + 1):
        c.line([(vanish + i * 70, y), (vanish + i * 250, c.h)], [1, 2.2], INK, .3)
    for k in rows:
        c.line([(x0, y + (c.h - y) * k), (x1, y + (c.h - y) * k)], [1.8, 1.8], INK, .3)


def pane(c, x, y, w, h, light=('#bfd9dc', '#8db4bb', '#eef7ef'), frame='#8a5e38', bars=2, view=True):
    """A present-day window with a frame; (x, y) is its middle."""
    box(c, ((x - w / 2 - 12, y + h / 2 + 12), (x + w / 2 + 12, y + h / 2 + 12), (x + w / 2 + 12, y - h / 2 - 12), (x - w / 2 - 12, y - h / 2 - 12)), tones(frame, .35), outline=2.6)
    d = c.smooth(quad((x - w / 2, y + h / 2), (x + w / 2, y + h / 2), (x + w / 2, y - h / 2), (x - w / 2, y - h / 2)))
    c.shape(d, light, depth=(-8, -8), blur=8, outline=2)
    if view:
        with c.clip(d):
            for q, r, k in ((-.3, .34, '#8fa35f'), (.25, .28, '#7a9152'), (.02, .22, '#9fb56e')):
                c.blob(x + w * q, y + h * .5, w * r, h * .3, k, .85, 3)
    for i in range(1, bars):
        c.line([(x - w / 2 + w * i / bars, y - h / 2), (x - w / 2 + w * i / bars, y + h / 2)], [6, 6], frame)
    c.line([(x - w / 2, y), (x + w / 2, y)], [6, 6], frame)
    box(c, ((x - w / 2 - 22, y + h / 2 + 26), (x + w / 2 + 22, y + h / 2 + 26), (x + w / 2 + 22, y + h / 2 + 10), (x - w / 2 - 22, y + h / 2 + 10)), tones(frame, .35), blur=3, outline=2.4)


def modern_room(c, wallc, floor, horizon=640, planks=True):
    """An empty present-day room with a side wall, so that rooms do not all look at one flat wall."""
    wash(c, mix(wallc, '#ffffff', .2), wallc, 0, horizon)
    wash(c, floor[0], floor[1], horizon, c.h)
    for i in range(-8, 26):
        c.line([(c.w / 2 + (i - 8) * 92, horizon + 4), (c.w / 2 + (i - 8) * 260, c.h)], [1, 2], INK, .2 if planks else .14)
    if not planks:
        for k in (.12, .3, .56):
            c.line([(0, horizon + (c.h - horizon) * k), (c.w, horizon + (c.h - horizon) * k)], [1.6, 1.6], INK, .16)
    box(c, ((-10, horizon + 4), (c.w + 10, horizon + 4), (c.w + 10, horizon - 24), (-10, horizon - 24)), tones('#f3ead6', .3), depth=(-3, -6), blur=4, outline=2)


def plant(c, x, y, k=1.0, pot='#b9704a'):
    with c.push(x, y, k):
        for a, h in ((-70, 120), (-35, 170), (0, 190), (35, 160), (72, 110)):
            c.shape(c.smooth([(a * .1, -70, 'c'), (a * .7 - 20, -70 - h * .6), (a * 1.2, -70 - h, 'c'), (a * .7 + 18, -70 - h * .5)]), tones('#6f9152'), depth=(-5, -4), blur=4, outline=2.2)
        box(c, ((-36, 0), (36, 0), (48, -76), (-48, -76)), tones(pot), depth=(-7, -5), blur=5, outline=2.6)


def light_shaft(c, pts, a=.3):
    c.fill(c.smooth(quad(*pts)), '#fff3cf', a, 20)


# ---------------------------------------------------------------- Bible locations
@place('BETHLEHEM-STABLE', 'Bible locations', 'An animal shelter at Bethlehem with a manger', 'J01')
def _(c):
    stable(c, False); manger_back(c, 780, 880, 1.0); manger_front(c, 780, 880, 1.0)


@place('BETHLEHEM-STABLE-NIGHT', 'Bible locations', 'The animal shelter at Bethlehem at night, in lamplight', 'J01')
def _(c):
    stable(c); lampstand(c, 330, 800, 210); glow(c, 330, 560, 420, '#ffd98a', .7); glow(c, 780, 740, 380, '#ffd98a', .5); manger_back(c, 780, 880, 1.0); manger_front(c, 780, 880, 1.0)


@place('BETHLEHEM-FIELDS', 'Bible locations', 'Shepherds\' fields below the town of Bethlehem', 'J01 T23 T26')
def _(c):
    land(c, sky=('#bcd8e0', '#f7ecd2'), hills=('#b5b38c', '#a7a873', '#b3b06c'), ground=('#b9b266', '#8d8a4c'), tufts=20, rocks=4, bushes=5, clouds=3)
    far_town(c, 470, 7, .26, 560, 1130, rise=90); tree(c, 150, 640, 1.05); tree(c, 1420, 610, .8)
    rock(c, 1290, 720, .9); rock(c, 1350, 742, .6)


@place('JERUSALEM', 'Bible locations', 'Jerusalem with its walls and the temple, seen from the mount of Olives', 'J20 J24 T34 T37')
def _(c):
    land(c, sky=('#b9d4de', '#fbeccb'), hills=('#c3b48e', '#b8a679', '#bfa56f'), ground=('#b6ac6a', '#8b8450'), horizon=400, tufts=18, rocks=3, bushes=4, clouds=3)
    c.shape(c.smooth([(-40, 620, 'c'), (200, 520), (500, 470), (1000, 470), (1330, 520), (1580, 610, 'c'), (1580, 700, 'c'), (-40, 700, 'c')]), tones('#b7a274'), depth=(-8, -20), blur=18, outline=2.4)
    far_town(c, 452, 9, .27, 170, 760, '#e0cda4', rise=60); far_town(c, 456, 5, .25, 1060, 1420, '#d6c096', rise=40)
    box(c, ((790, 452), (1070, 452), (1070, 400), (790, 400)), tones('#d9c69c'), outline=2.4)  # temple platform
    box(c, ((868, 402), (994, 402), (994, 256), (868, 256)), ('#f3ead2', '#cdb88c', '#fffdf2'), depth=(-10, -8), outline=2.8); box(c, ((858, 258), (1004, 258), (1004, 242), (858, 242)), ('#e2bd62', '#a87f2c', '#fff0b8'), blur=3, outline=2.2)
    box(c, ((908, 402), (954, 402), (954, 316), (908, 316)), ('#b98a3f', '#7a551c', '#efcf8a'), blur=4, outline=2.2)
    for x in (880, 896, 966, 982):
        box(c, ((x - 4, 402), (x + 4, 402), (x + 4, 292), (x - 4, 292)), ('#fbf5e2', '#cdb88c', '#ffffff'), blur=2, depth=(-2, -1), outline=1.4)
    wall(c, 60, 1470, 540, 92, '#cdb48a', 23, True, (420, 30, 66)); wall(c, 30, 130, 552, 140, '#c4a97c', 23, True); wall(c, 1400, 1500, 552, 140, '#c4a97c', 23, True); wall(c, 720, 800, 546, 122, '#c4a97c', 23, True)
    road(c, [(560, 900, 1040), (520, 760, 820), (440, 560, 660), (408, 446, 560)]); tree(c, 70, 880, 1.15); tree(c, 1470, 850, 1.05); tree(c, 1180, 700, .5)


@place('NAZARETH', 'Bible locations', 'The hill village of Nazareth', 'J03 F06')
def _(c):
    land(c, hills=('#b9b78c', '#a9a872', '#b5a868'), ground=('#d2b885', '#a98a5a'), tufts=10, rocks=3, bushes=4)
    for x, y, w, h, col in ((980, 600, 260, 200, '#dcc49c'), (1220, 640, 290, 230, '#d2b387'), (250, 560, 210, 170, '#e4d0ac'), (470, 540, 190, 160, '#cba982'), (690, 530, 170, 150, '#dcc49c')):
        house(c, x, y, w, h, col, k=.8)
    house(c, -90, 760, 330, 300, '#dcc49c'); cypress(c, 400, 640, .8); cypress(c, 1180, 600, .7)
    for i in range(7):  # outside steps to the flat roof
        box(c, ((330 + i * 0, 760 - i * 34), (420 - i * 12, 760 - i * 34), (420 - i * 12, 726 - i * 34), (330, 726 - i * 34)), tones('#cba982'), blur=4, depth=(-5, -5), outline=2.2)
    road(c, [(500, 1040, 1040), (560, 920, 820), (640, 800, 660), (700, 760, 560)]); jar(c, 260, 800, .5); tree(c, 1440, 700, .9)


@place('GALILEE-HARBOUR', 'Bible locations', 'A fishing shore on the sea of Galilee with boats and nets', 'J07 J26')
def _(c):
    land(c, sky=('#b5d5df', '#fbeed0'), hills=('#a3ad9a', '#97a183', '#9fa673'), horizon=330, tufts=0, rocks=0, bushes=0, clouds=3)
    lake(c, 392, 780); far_town(c, 404, 5, .14, 1130, 1400, rise=20)
    shore(c, [(-40, 700, 'c'), (260, 690), (620, 730), (980, 780), (1300, 790), (1580, 760, 'c'), (1580, 1060, 'c'), (-40, 1060, 'c')])
    boat(c, 330, 640, .62); boat_front(c, 330, 640, .62); boat(c, 1210, 690, .86, sail=False); boat_front(c, 1210, 690, .86)
    beam(c, (60, 930), (60, 650), 16); beam(c, (300, 940), (300, 670), 16)  # nets drying on poles
    d = c.smooth([(60, 668, 'c'), (180, 712), (300, 688, 'c'), (296, 830), (240, 880), (120, 868), (64, 820)]); c.fill(d, '#cdb588', .45)
    with c.clip(d):
        for i in range(-10, 30):
            c.line([(i * 18, 660), (i * 18 + 130, 890)], [2, 2], '#7a5f3a', .9); c.line([(i * 18 + 130, 660), (i * 18, 890)], [2, 2], '#7a5f3a', .9)
    c.line([(60, 668), (180, 712), (300, 688)], [4, 4, 4], '#6d4a2e'); basket(c, 1420, 940, .9, lambda c: [fishy(c, q, -66, .5, k) for q, k in ((-30, '#8fa3a6'), (24, '#a9b0a0'))]); rock(c, 1050, 900, .7); tuft(c, 430, 780, 1.1)


@place('JERICHO', 'Bible locations', 'The city of palm trees behind its high walls', 'T21 J19')
def _(c):
    land(c, sky=('#c3dbe0', '#fbeac4'), hills=('#cbb18a', '#c0a273', '#c9a96c'), ground=('#dcbd85', '#b38d58'), tufts=8, rocks=3, bushes=3)
    far_town(c, 440, 8, .3, 380, 1180, '#dcc096', rise=60)
    wall(c, 240, 1310, 640, 200, '#cfae7e', 34, True, (780, 62, 158)); wall(c, 180, 330, 654, 290, '#c49f6d', 34, True); wall(c, 1240, 1390, 654, 290, '#c49f6d', 34, True); wall(c, 640, 720, 646, 240, '#c49f6d', 34, True); wall(c, 840, 920, 646, 240, '#c49f6d', 34, True)
    road(c, [(560, 1080, 1040), (650, 960, 860), (710, 860, 720), (726, 834, 640)]); palm(c, 90, 760, 1.05); palm(c, 1470, 730, .95); palm(c, 1160, 690, .62); palm(c, 420, 700, .58)


@place('EGYPT', 'Bible locations', 'Egypt: the river Nile, palms and great stone buildings', 'T10 T11 T13')
def _(c):
    land(c, sky=('#c9dcd9', '#fbe9bf'), hills=('#dcc293', '#d5b67f', '#dcbc80'), ground=('#e0c48a', '#bf9a5e'), horizon=390, tufts=0, rocks=0, bushes=0, clouds=1)
    for x, y, w, h in ((1130, 452, 330, 210), (960, 452, 230, 140)):  # pyramids, old already in Joseph's time
        c.shape(c.smooth(quad((x - w / 2, y), (x + w * .14, y), (x, y - h))), tones('#dcbf88'), depth=(-12, -8), outline=2.4); c.shape(c.smooth(quad((x + w * .14, y), (x + w / 2, y - 8), (x, y - h))), tones('#b3905c'), depth=(-8, -6), outline=2.4)
    for a, b in ((150, 330), (430, 610)):  # a gate building with sloping walls; plain, no figures
        c.shape(c.smooth(quad((a, 600), (b, 600), (b - 24, 250), (a + 24, 250))), tones('#d2b27a'), depth=(-20, -14), blur=16, outline=3); box(c, ((a + 14, 262), (b - 14, 262), (b - 8, 236), (a + 8, 236)), tones('#c49f64'), blur=4, outline=2.6)
        for i in range(1, 9):
            c.line([(a + i * 2.6, 600 - i * 38), (b - i * 2.6, 600 - i * 38)], [1.8, 1.8], INK, .35)
    box(c, ((318, 600), (442, 600), (442, 350), (318, 350)), tones('#c49f64'), depth=(-10, -8), outline=2.8); box(c, ((342, 600), (418, 600), (418, 410), (342, 410)), ('#5b4030', '#2f1f15', '#7d5d45'), outline=2.8)
    d = c.smooth([(-20, 720, 'c'), (400, 700), (900, 690), (1560, 720, 'c'), (1560, 860, 'c'), (900, 850), (400, 866), (-20, 880, 'c')]); c.shape(d, ('#6fa9b4', '#3f7480', '#b5dadb'), depth=(-4, -10), outline=2.6)
    with c.clip(d):
        for _ in range(60):
            x, y = c.rng.uniform(-30, 1540), c.rng.uniform(706, 870); c.line([(x, y), (x + 34, y - 4), (x + 68, y)], [.5, 3.6, .5], '#e6f3f0', .6)
    palm(c, 820, 676, .72); palm(c, 1470, 684, .95); palm(c, 60, 700, .8)
    for x in (30, 90, 1250, 1330, 1400, 1500):
        for q in range(5):
            c.line([(x + q * 12, 890), (x + q * 14 - 8, 850 - (q % 3) * 26)], [6, 1.4], ['#7d8a4a', '#5f7040', '#98a45f'][q % 3])


@place('BABYLON', 'Bible locations', 'Babylon: a great gate of blue glazed brick', 'T34 T35 R13')
def _(c):
    wash(c, '#c3d6da', '#f7e6c4', 0, 700); [cloud(c, x, y, k) for x, y, k in ((240, 110, 1.2), (1250, 90, 1.4))]
    for i, (w, h) in enumerate(((420, 60), (330, 54), (250, 48), (170, 44))):  # the stepped tower far behind
        box(c, ((1270 - w / 2, 520 - i * 54), (1270 + w / 2, 520 - i * 54), (1270 + w / 2 - 10, 520 - i * 54 - h), (1270 - w / 2 + 10, 520 - i * 54 - h)), tones(mix('#c69a68', '#d9d3bd', .35)), depth=(-8, -6), outline=2)
    tiled(c, 640, color='#d2b484'); blue = '#3f6f9a'
    wall(c, -20, 470, 660, 250, '#c69a68', 25, True); wall(c, 1070, 1560, 660, 250, '#c69a68', 25, True)
    for a, b in ((440, 640), (896, 1096)):
        wall(c, a, b, 670, 470, blue, 24, True)
        for y in (600, 452, 304):
            for x in range(a + 20, b - 20, 40):
                c.shape(c.smooth([(x + 18 + 13 * math.cos(q * math.pi / 4), y + 13 * math.sin(q * math.pi / 4)) for q in range(8)]), ('#f0dfb0', '#c79a4a', '#fffbe6'), blur=2, depth=(-2, -2), outline=1.4)
                [c.line([(x + 18, y), (x + 18 + 12 * math.cos(q * math.pi / 4), y + 12 * math.sin(q * math.pi / 4))], [1, 1.6], '#a87f2c', .9) for q in range(8)]
            c.line([(a, y - 26), (b, y - 26)], [6, 6], '#d9a93f'); c.line([(a, y + 26), (b, y + 26)], [6, 6], '#d9a93f')
    wall(c, 636, 900, 670, 400, blue, 24, True); arch(c, 768, 670, 170, 290, ('#f0dcae', '#c9a870', '#fff6d8'), '#d9a93f'); palm(c, 250, 720, .8); palm(c, 1450, 720, .85)


@place('WILDERNESS', 'Bible locations', 'The dry wilderness of Judaea', 'J06 T30')
def _(c):
    land(c, sky=('#c9dbdb', '#fbe8c2'), hills=('#d6b98c', '#caa673', '#d3ab72'), ground=('#e0bf88', '#ba9159'), tufts=5, rocks=3, bushes=2, clouds=1)
    for pts, col in (([(-40, 700, 'c'), (-30, 330), (90, 250), (230, 290), (300, 420), (380, 560), (470, 700, 'c')], '#c69a66'), ([(1120, 690, 'c'), (1190, 520), (1270, 380), (1400, 300), (1580, 270, 'c'), (1580, 700, 'c')], '#bd8f5c')):
        c.blob((pts[0][0] + pts[-1][0]) / 2, 698, 300, 20, '#4a3018', .3, 10)
        d = c.smooth(pts); c.shape(d, tones(col), depth=(-26, -20), blur=20, outline=3)
        with c.clip(d):
            for i in range(7):
                y = 330 + i * 56; x0, x1 = min(p[0] for p in pts), max(p[0] for p in pts); c.line([(x0, y), ((x0 + x1) / 2, y + 14), (x1, y - 6)], [2, 8, 2], tones(col)[1], .45, 2); c.line([(x0, y), ((x0 + x1) / 2, y + 12), (x1, y - 6)], [1, 2, 1], INK, .4)
    for x, y, k in ((470, 712, .8), (400, 722, .55), (540, 728, .4), (330, 730, .5), (1100, 706, .7), (1180, 720, .5), (1040, 722, .4), (240, 726, .4)):  # stones fallen from the cliffs
        rock(c, x, y, k, '#c79c68')


@place('SINAI', 'Bible locations', 'Mount Sinai with a cloud on its top', 'T16 R14')
def _(c):
    land(c, sky=('#a9bcc4', '#f3dfb8'), hills=('#c9a57a', '#bf9566', '#c79c66'), ground=('#d9b681', '#ad8452'), horizon=470, tufts=5, rocks=6, bushes=2, clouds=0)
    for pts, col in (([(60, 640, 'c'), (200, 500), (290, 380), (370, 330), (440, 370), (520, 330), (640, 640, 'c')], '#c08e63'), ([(900, 640, 'c'), (1040, 360), (1120, 300), (1190, 340), (1260, 330), (1370, 470), (1500, 640, 'c')], '#ba875b'),
                     ([(330, 648, 'c'), (450, 470), (520, 400), (560, 280), (620, 220), (660, 130), (720, 96), (770, 130), (830, 100), (890, 190), (950, 240), (1000, 370), (1090, 480), (1200, 648, 'c')], '#a9744c')):
        d = c.smooth(pts); t = tones(col); c.shape(d, t, depth=(-34, -26), blur=26, outline=3)
        with c.clip(d):
            x0, x1 = pts[0][0], pts[-1][0]
            for i in range(9):
                a = x0 + (x1 - x0) * (i + .8) / 10; m = (x0 + x1) / 2; top = 640 - 470 * max(.12, 1 - abs(a - m) / (x1 - x0) * 2)
                p = [(m + (a - m) * .45, top), (m + (a - m) * .7 + 14, (top + 640) / 2 - 30), (a - 10, 640)]
                c.line(p, [2, 14, 5], t[1 + i % 2], .45, 4); c.line(p, [.6, 3, .8], INK, .5)
    for x, y, rx, ry in ((640, 130, 120, 40), (760, 90, 170, 56), (890, 130, 130, 42), (770, 140, 200, 40)):
        c.blob(x, y, rx, ry, '#e9e8e2', .8, 16)
    for x, y, k in ((190, 640, .34), (1300, 650, .38), (1420, 640, .3), (90, 660, .4)):
        tent(c, x, y, k, '#7d6149')


@place('VALLEY', 'Bible locations', 'A green valley with a brook, between two hills', 'T26 T39')
def _(c):
    wash(c, '#b9d6df', '#f9efd3', 0, 560); [cloud(c, x, y, k) for x, y, k in ((420, 120, 1.4), (1080, 90, 1.1), (760, 190, .8))]
    c.shape(c.smooth([(300, 520, 'c'), (560, 400), (800, 370), (1040, 410), (1300, 520, 'c'), (1300, 640, 'c'), (300, 640, 'c')]), tones('#a9b59a', .25, .3), depth=(-6, -16), blur=14, outline=1.8)
    ground(c, 520, '#8f9c55', '#b3b76f', 90)
    for pts, col in (([(-40, 170, 'c'), (160, 220), (380, 360), (600, 520), (690, 610, 'c'), (300, 720), (-40, 760, 'c')], '#a3ab66'), ([(1580, 130, 'c'), (1380, 200), (1160, 350), (950, 510), (860, 600, 'c'), (1220, 700), (1580, 750, 'c')], '#98a25e')):
        c.shape(c.smooth(pts), tones(col), depth=(-10, -26), blur=24, outline=2.6)
    for x, y, k in ((120, 330, .5), (300, 430, .42), (1360, 330, .52), (1180, 460, .4), (1500, 430, .6), (60, 520, .6)):
        tree(c, x, y, k, '#7a8a4c')
    d = c.smooth([(735, 560, 'c'), (742, 560, 'c'), (800, 610), (850, 690), (760, 800), (900, 920), (1060, 1040, 'c'), (560, 1040, 'c'), (620, 900), (640, 790), (770, 690), (770, 612)]); c.shape(d, ('#7fb8c0', '#4a8794', '#d0e8e6'), depth=(-5, -5), outline=2.4)
    with c.clip(d):
        for _ in range(34):
            y = c.rng.uniform(610, 1020); x = c.rng.uniform(600, 1040); q = (y - 540) * .1; c.line([(x, y), (x + q, y - 3), (x + 2 * q, y)], [.5, 3.4, .5], '#f0f8f5', .8)
    for x, y, k in ((600, 880, .5), (930, 860, .4), (690, 760, .3), (1090, 970, .6)):
        rock(c, x, y, k)
    for _ in range(18):
        tuft(c, c.rng.choice((c.rng.uniform(0, 540), c.rng.uniform(1100, 1530))), c.rng.uniform(740, 1010), c.rng.uniform(.7, 1.3))


@place('JORDAN', 'Bible locations', 'The river Jordan between green banks', 'J04 J05 T20')
def _(c):
    land(c, sky=('#bfdbe2', '#faf0d6'), hills=('#b9bd98', '#a6ad78', '#9fa866'), ground=('#a9ac60', '#82874a'), horizon=360, tufts=0, rocks=0, bushes=3, clouds=3)
    d = c.smooth([(560, 434, 'c'), (700, 446), (860, 490), (1000, 570), (1240, 700), (1580, 760, 'c'), (1580, 960, 'c'), (900, 900), (300, 960), (-40, 900, 'c'), (-40, 740, 'c'), (300, 690), (600, 600), (690, 520), (640, 464)]); c.shape(d, ('#7fb0b0', '#44786f', '#cfe6dc'), depth=(-5, -12), blur=12, outline=2.6)
    with c.clip(d):
        for _ in range(80):
            x, y = c.rng.uniform(-20, 1540), c.rng.uniform(460, 940); q = (y - 380) * .09; c.line([(x, y), (x + q, y - 4), (x + 2 * q, y)], [.5, 4, .5], c.rng.choice(['#eef7f0', '#5f9088', '#bcd9d0']), .6)
    tree(c, 170, 650, 1.25, '#6f8a4a'); tree(c, 1390, 640, 1.15, '#7a9150'); palm(c, 1130, 560, .6); tree(c, 420, 540, .5, '#8a9a58')
    for x0, y in ((0, 760), (120, 700), (1330, 760), (1440, 790), (30, 1000), (1380, 1000), (1470, 985)):  # reeds
        for q in range(9):
            h = c.rng.uniform(70, 130); a = x0 + q * 11; c.line([(a, y), (a + c.rng.uniform(-6, 10), y - h * .6), (a + c.rng.uniform(-18, 22), y - h)], [6, 5, 1], ['#7f8f4a', '#5f7340', '#a5ad66'][q % 3])
            if q % 3 == 0: c.line([(a, y - h * .8), (a + 1, y - h * 1.1)], [8, 7], '#7a5230')


@place('OPEN-SEA', 'Bible locations', 'The open sea with rolling waves', 'T33 J12 J35')
def _(c):
    wash(c, '#a9ccd9', '#f7ecd2', 0, 470); [cloud(c, x, y, k) for x, y, k in ((220, 130, 1.6), (760, 90, 1.2), (1240, 170, 1.7), (980, 260, .9))]
    c.shape(c.smooth([(1050, 452, 'c'), (1190, 410), (1340, 396), (1580, 420, 'c'), (1580, 460, 'c')]), tones('#a9b3a6', .2, .3), outline=1.6)
    lake(c, 450, 1024, '#3f7f90', '#9fcbd0', 60); swell(c, 560, 1100, 6)


def swell(c, y0, y1, n=5, deep='#3f7f90', foam=True, high=26):
    """Rows of rolling waves, each a full band of water with a light crest."""
    for i in range(n):
        k = i / max(1, n - 1); y = y0 + (y1 - y0) * k ** 1.15; amp, step = high * (.45 + k), 120 + 150 * k; shift = c.rng.uniform(0, step)
        top, x = [], -step - shift
        while x < c.w + step:
            top += [(x, y + amp * .55), (x + step * .32, y - amp * .35), (x + step * .55, y - amp), (x + step * .72, y - amp * .2)]
            x += step
        d = c.smooth([(-60, y1 + 120, 'c'), (-60, y + amp, 'c'), *[p for p in top if -60 < p[0] < c.w + 60], (c.w + 60, y + amp, 'c'), (c.w + 60, y1 + 120, 'c')])
        tone = mix('#7fb5bf', deep, .25 + .6 * k); c.shape(d, tones(tone, .4, .45), depth=(-4, -16 - 10 * k), blur=12, outline=1.6 + k)
        if foam:
            for a in range(2, len(top) - 1, 4):
                p, q = top[a - 1], top[a + 1]; m = top[a]
                if -40 < m[0] < c.w + 40:
                    c.line([(p[0], p[1] + 3), (m[0], m[1] + 4), (q[0], q[1] + 4)], [1, 5 + 6 * k, 1], '#eff8f5', .9)
                    c.line([(p[0] - 10, p[1] + 22 + 10 * k), (p[0] + 34, p[1] + 14 + 10 * k), (p[0] + 80, p[1] + 26 + 10 * k)], [.5, 3 + 2 * k, .5], '#d5eceb', .55)


# ---------------------------------------------------------------- buildings of Bible times
def plaster(c, wallc, floor, horizon=640, stones=20):
    """A plain plastered wall and an earth floor, without window or beams."""
    wash(c, mix(wallc, '#6d4a2e', .25), wallc, 0, horizon)
    for _ in range(12):
        c.blob(c.rng.uniform(0, c.w), c.rng.uniform(80, horizon), c.rng.uniform(120, 260), c.rng.uniform(30, 70), mix(wallc, c.rng.choice(['#fff3d4', '#6d4a2e']), .16), .3, 30)
    for _ in range(stones):
        x, y = c.rng.uniform(0, c.w), c.rng.uniform(110, horizon - 30); c.line([(x, y), (x + 46, y + 1)], [.5, 2], mix(wallc, INK, .4), .35); c.line([(x + 46, y), (x + 46, y + 20)], [2, .5], mix(wallc, INK, .4), .35)
    wash(c, floor[0], floor[1], horizon, c.h); c.line([(0, horizon), (c.w, horizon)], [2.6, 2.6], INK, .7); specks(c, 0, horizon + 10, c.w, c.h, 100, [mix(floor[1], INK, .3), mix(floor[0], '#fff3d4', .4)])


def rafters(c, y=30, n=8):
    for i in range(n):
        x = (i + .5) * c.w / n; box(c, ((x - 24, y + 30), (x + 24, y + 30), (x + 20, -8), (x - 20, -8)), WOOD, depth=(-6, -6), blur=5, outline=2.6)
    box(c, ((-10, y), (c.w + 10, y), (c.w + 10, -10), (-10, -10)), WOOD, depth=(-3, -8), blur=5, outline=2.6)


def outlook(c, x, y, w, h, night=False):
    """The country seen through a doorway or window: call inside a clip."""
    wash(c, *(('#1f2c47', '#5d6d88') if night else ('#bfdce0', '#f7ecd0')), y - h, y)
    c.shape(c.smooth([(x - w, y - h * .3, 'c'), (x - w * .3, y - h * .42), (x + w * .3, y - h * .34), (x + w, y - h * .44, 'c'), (x + w, y + 20, 'c'), (x - w, y + 20, 'c')]), tones('#465366' if night else '#a9b07c'), depth=(-4, -10), outline=1.8)
    c.shape(c.smooth([(x - w, y - h * .14, 'c'), (x, y - h * .2), (x + w, y - h * .12, 'c'), (x + w, y + 20, 'c'), (x - w, y + 20, 'c')]), tones('#5a5f52' if night else '#c9b27c'), depth=(-4, -8), outline=1.8)


@place('HOUSE', 'Bible-era buildings', 'Inside a family house', 'J16 J30 J36 T32')
def _(c):
    plaster(c, '#dcc49c', EARTH); rafters(c)
    d = c.smooth(quad((1120, 646), (1310, 646), (1310, 260), (1120, 260))); c.shape(d, ('#e5d8b4', '#c4b184', '#fbf4dd'), outline=3)
    with c.clip(d):
        outlook(c, 1215, 646, 190, 386)
    beam(c, (1112, 650), (1112, 244), 26); beam(c, (1318, 650), (1318, 244), 26); beam(c, (1090, 250), (1340, 250), 26)
    box(c, ((80, 640), (420, 640), (420, 560), (80, 560)), tones('#cba982'), depth=(-8, -8), outline=2.8); c.shape(c.smooth([(92, 562, 'c'), (110, 526), (390, 526), (410, 562, 'c')]), tones('#a9573a'), outline=2.6, folds=[([(180, 530), (190, 560)], 8), ([(300, 530), (300, 560)], 8)]); c.shape(c.smooth([(104, 530), (112, 494), (176, 494), (184, 530)]), tones('#4f7f8a'), outline=2.4)
    beam(c, (120, 330), (460, 330), 18); jar(c, 180, 320, .36); jar(c, 270, 320, .28, '#9d7a55'); bowl(c, 350, 320, .55); bowl(c, 416, 320, .4, '#9d7a55')
    x, y = 700, 250; arch(c, x, y + 110, 100, 170, ('#bfd9dc', '#8db4bb', '#e9f3ea')); light_shaft(c, ((660, 340), (745, 340), (980, 900), (700, 900)), .22)
    jar(c, 540, 690, .75); jar(c, 1400, 760, 1.0); basket(c, 1440, 840, .7); rug(c, 560, 860, 460, 90)


@place('UPPER-ROOM-EVENING', 'Bible-era buildings', 'A large upper room made ready, in the evening', 'J21 J22 J28')
def _(c):
    wallc = mix('#d8bf96', '#4a3524', .42); plaster(c, wallc, ('#8d6a48', '#5f4531')); rafters(c, 34, 7)
    for x in (330, 768, 1206):
        d = c.smooth([(x - 80, 460, 'c'), (x - 80, 250), (x, 176), (x + 80, 250), (x + 80, 460, 'c')]); arch(c, x, 460, 160, 280, ('#3a4a70', '#1f2a48', '#7f86a0'), mix('#cdb48a', '#4a3524', .4))
        with c.clip(d):
            far_town(c, 452, 4, .15, x - 90, x + 90, '#6f6e78', '#3f4a66', 26)
            for _ in range(8):
                c.blob(x + c.rng.uniform(-70, 70), c.rng.uniform(200, 340), 2, 2, '#fdf3d0', 1, 0)
    lampstand(c, 150, 700, 230); lampstand(c, 1390, 700, 230); glow(c, 150, 440, 380, '#ffd98a', .8); glow(c, 1390, 440, 380, '#ffd98a', .8)
    rug(c, 330, 880, 880, 150, '#7a3f3a'); box(c, ((500, 830), (1040, 830), (1000, 762), (540, 762)), tones('#a87546'), outline=2.8); box(c, ((500, 852), (1040, 852), (1040, 828), (500, 828)), WOOD, outline=2.6)
    for x in (520, 1000):
        box(c, ((x, 884), (x + 22, 884), (x + 22, 852), (x, 852)), WOOD, outline=2.4)


@place('TEMPLE-COURT', 'Bible-era buildings', 'A court of the temple at Jerusalem', 'J03 T28 J34')
def _(c):
    wash(c, '#b9d6e0', '#f9edd0', 0, 640); [cloud(c, x, y, k) for x, y, k in ((520, 90, 1.2), (1080, 140, 1.0))]; tiled(c, 640, color='#d9c8a2')
    wall(c, -20, 1560, 640, 210, '#d9c69c', 42, False); box(c, ((-20, 436), (1560, 436), (1560, 414), (-20, 414)), tones('#e6d6ae'), blur=4, outline=2.6)
    box(c, ((560, 640), (980, 640), (980, 130), (560, 130)), ('#f3ead2', '#cdb88c', '#fffdf2'), depth=(-22, -16), blur=16, outline=3.4); box(c, ((536, 140), (1004, 140), (1004, 96), (536, 96)), ('#e2bd62', '#a87f2c', '#fff0b8'), depth=(-5, -8), blur=6, outline=3)
    box(c, ((694, 604), (846, 604), (846, 290), (694, 290)), ('#c99a48', '#7a551c', '#f3d794'), depth=(-12, -10), outline=3.4); c.line([(770, 292), (770, 604)], [3, 3], INK, .7)
    for y in (350, 430, 510):
        for x in (712, 786):
            box(c, ((x, y + 58), (x + 44, y + 58), (x + 44, y), (x, y)), ('#d9ad58', '#8a6424', '#f7dfa0'), blur=4, depth=(-4, -4), outline=2)
    for x in (610, 662, 878, 930):
        column(c, x, 604, 440, 42, '#f0e6cc')
    for i in range(3):
        box(c, ((520 - i * 26, 640 + i * 20), (1020 + i * 26, 640 + i * 20), (1020 + i * 26, 616 + i * 20), (520 - i * 26, 616 + i * 20)), tones('#dccba4'), blur=5, depth=(-5, -6), outline=2.6)
    for x in (70, 230, 390, 1146, 1306, 1466):  # the covered walk along the court
        column(c, x, 720, 420, 58, '#e2d2ac')
    for a, b in ((-20, 460), (1076, 1560)):
        box(c, ((a, 304), (b, 304), (b, 258), (a, 258)), tones('#dccba4'), depth=(-5, -8), outline=2.8); box(c, ((a, 262), (b, 262), (b - 10, 232), (a + 10, 232)), tones('#a9704a'), outline=2.8)


@place('SYNAGOGUE', 'Bible-era buildings', 'Inside a synagogue in Galilee', 'J03 J33')
def _(c):
    wash(c, '#a98f6a', '#d6c196', 0, 640); wall(c, -20, 1560, 644, 560, '#d2bc90', 56, False); tiled(c, 640, color='#c4ab80')
    box(c, ((-10, 92), (1546, 92), (1546, -10), (-10, -10)), WOOD, depth=(-6, -14), outline=3); rafters(c, 84, 9)
    for x in (300, 1236):
        arch(c, x, 330, 110, 170, ('#cfe3e4', '#9dc0c5', '#f3faf5'), '#dcc79c'); light_shaft(c, ((x - 40, 330), (x + 50, 330), (x + (768 - x) * .5 + 130, 900), (x + (768 - x) * .5 - 90, 900)), .2)
    arch(c, 768, 600, 230, 380, ('#8a6a4a', '#5b412c', '#b38e64'), '#e2cfa4')  # the niche with the chest for the scrolls
    box(c, ((690, 590), (846, 590), (846, 380), (690, 380)), tones('#8a5e38'), depth=(-10, -8), outline=3); c.shape(c.smooth([(682, 384, 'c'), (768, 336), (854, 384, 'c')]), tones('#9c6d42'), outline=3); c.line([(768, 384), (768, 588)], [3, 3], INK, .8); [c.blob(x, 480, 6, 6, '#d9a93f', 1, 0) for x in (752, 784)]
    for x in (690, 846):
        lampstand(c, x + (-90 if x < 768 else 90), 630, 200)
    for i in range(3):  # stone benches along the walls
        for a, b in ((-20, 520 - i * 60), (1016 + i * 60, 1560)):
            box(c, ((a, 660 + i * 44), (b, 660 + i * 44), (b, 616 + i * 44), (a, 616 + i * 44)), tones('#c9b28a'), depth=(-6, -8), outline=2.6)
    column(c, 470, 800, 730, 70, '#d9c69c'); column(c, 1066, 800, 730, 70, '#d9c69c')
    box(c, ((640, 850), (900, 850), (900, 760), (640, 760)), WOOD, depth=(-10, -8), outline=3); box(c, ((620, 768), (920, 768), (890, 730), (650, 730)), tones('#a87546'), outline=2.8); scroll(c, 770, 742, .9, 0, 170, 60)


@place('MARKET', 'Bible-era buildings', 'A market street with fruit, cloth and jars', 'J19 T10')
def _(c):
    land(c, hills=('#c9bd98', '#bdaa7c', '#c4ad78'), ground=('#d9bd8a', '#b08c5a'), tufts=0, rocks=0, bushes=0, clouds=2)
    house(c, -60, 690, 330, 380, '#dcc49c'); house(c, 1100, 690, 330, 400, '#d2b387'); far_town(c, 520, 5, .5, 420, 1000, '#dcc49c', rise=70)
    arch(c, 1420, 700, 110, 210); awning(c, 70, 470, 380, '#a9573a', 300); awning(c, 1080, 480, 400, '#3f6f8a', 300)
    counter(c, 90, 800, 340); counter(c, 1100, 810, 360)
    for x, k in ((130, ((-34, '#c98a3a'), (0, '#d9a33f'), (34, '#c98a3a'))), (262, ((-34, '#8c3b54'), (0, '#7a3a5a'), (34, '#8c3b54'))), (386, ((-34, '#8fa04e'), (0, '#a3b05a'), (34, '#8fa04e')))):
        basket(c, x, 692, .62, fruits(*k))
    for i, k in enumerate(('#8c3b34', '#d9b65a', '#4f7f8a', '#7a4a6a', '#e2d3ac')):
        c.shape(c.smooth(quad((1130 + i * 64, 700), (1186 + i * 64, 700), (1186 + i * 64, 668), (1130 + i * 64, 668))), tones(k), depth=(-4, -4), blur=4, outline=2.4); c.line([(1130 + i * 64, 684), (1186 + i * 64, 684)], [2, 2], INK, .5)
    for i, k in enumerate(('#7a4a6a', '#c98a3a', '#4f7f8a')):  # cloth that hangs from the stall's pole
        c.shape(c.smooth([(1300 + i * 56, 500, 'c'), (1348 + i * 56, 500, 'c'), (1350 + i * 56, 622, 'c'), (1324 + i * 56, 630), (1298 + i * 56, 620, 'c')]), tones(k), folds=[([(1316 + i * 56, 506), (1314 + i * 56, 620)], 8)], outline=2.4)
    sack(c, 500, 850, .95); sack(c, 580, 872, .8, '#e6dcc0'); sack(c, 40, 880, .9, '#a9753f'); jar(c, 1010, 850, .85); jar(c, 940, 880, .62, '#9d7a55'); jar(c, 1490, 900, .9); road(c, [(520, 1010, 1040), (620, 900, 860), (680, 830, 700), (700, 810, 600)], '#e2c893')


@place('CITY-GATE', 'Bible-era buildings', 'The gate of a walled city, with benches for the elders', 'T23 T33 J18')
def _(c):
    land(c, hills=('#c9bd98', '#bdaa7c', '#c4ad78'), ground=('#d9bd8a', '#b08c5a'), horizon=390, tufts=6, rocks=2, bushes=0, clouds=3)
    wall(c, -20, 1560, 690, 330, '#cdb48a', 44, True)
    wall(c, 330, 560, 710, 510, '#c4a97c', 44, True); wall(c, 976, 1206, 710, 510, '#c4a97c', 44, True); wall(c, 556, 980, 700, 440, '#d2ba90', 44, True)
    d = c.smooth([(658, 700, 'c'), (658, 460), (690, 390), (768, 356), (846, 390), (878, 460), (878, 700, 'c')]); arch(c, 768, 700, 220, 344, ('#f0dfb6', '#c9a870', '#fff6d8'), '#e2cfa4')
    with c.clip(d):
        far_town(c, 640, 3, .5, 650, 900, '#dcc49c', rise=50); road(c, [(690, 860, 720), (730, 800, 640), (748, 780, 600)])
    for s in (-1, 1):  # the open doors
        a = 768 + s * 112; box(c, ((a, 704), (a + s * 92, 752), (a + s * 92, 420), (a, 410)), WOOD, depth=(-8, -8), outline=3); [c.line([(a, 460 + i * 80), (a + s * 92, 474 + i * 90)], [7, 7], '#4e4038', .9) for i in range(3)]
    for a in (150, 1130):
        box(c, ((a, 800), (a + 260, 800), (a + 260, 756), (a, 756)), tones('#c9b28a'), depth=(-6, -8), outline=2.8); box(c, ((a - 12, 760), (a + 272, 760), (a + 262, 736), (a - 2, 736)), tones('#dcc9a2'), blur=4, outline=2.6)
    road(c, [(420, 1120, 1040), (560, 980, 860), (650, 886, 705)], '#e2c893')


@place('PALACE', 'Bible-era buildings', 'The hall of a king', 'T10 T28 T36 R13')
def _(c):
    hall(c, '#dcc08c', drape='#8c3b34'); arch(c, 768, 610, 330, 440, ('#e9d3a0', '#b98f52', '#fff0c8'), '#d9a93f')
    for i in range(4):
        box(c, ((520 - i * 44, 650 + i * 34), (1016 + i * 44, 650 + i * 34), (1016 + i * 44, 616 + i * 34), (520 - i * 44, 616 + i * 34)), tones('#dcc9a2'), depth=(-5, -7), blur=5, outline=2.6)
    c.shape(c.smooth(quad((610, 1040), (926, 1040), (850, 620), (686, 620))), tones('#8c3b34'), depth=(-8, -6), outline=2.8); c.line([(636, 1040), (698, 620)], [9, 5], '#d9a93f'); c.line([(900, 1040), (838, 620)], [9, 5], '#d9a93f')
    t = tones('#b98a3f'); box(c, ((690, 616), (846, 616), (846, 330), (690, 330)), t, depth=(-10, -8), outline=3); c.shape(c.smooth([(684, 336, 'c'), (724, 300), (768, 286), (812, 300), (852, 336, 'c')]), t, outline=3); box(c, ((708, 520), (828, 520), (828, 350), (708, 350)), tones('#7a2f3a'), outline=2.6)
    box(c, ((672, 620), (864, 620), (864, 520), (672, 520)), t, depth=(-10, -8), outline=3); box(c, ((684, 530), (852, 530), (852, 508), (684, 508)), tones('#8c3b34'), blur=4, outline=2.6)
    for x in (668, 844):
        box(c, ((x, 528), (x + 24, 528), (x + 24, 440), (x, 440)), t, blur=4, outline=2.6)
    for x in (320, 1216):
        beam(c, (x, 760), (x, 560), 12, '#b98a3f'); bowl(c, x, 566, 1.1, '#b98a3f'); fire(c, x, 548, .55, False)


@place('PRISON', 'Bible-era buildings', 'A stone prison with a barred window and stocks', 'J36 T10')
def _(c):
    wash(c, '#5f564c', '#8a7d6c', 0, 660); wall(c, -20, 1560, 664, 700, '#9c8d78', 62, False); tiled(c, 660, color='#8f8068'); d = c.smooth(quad((560, 330), (760, 330), (760, 150), (560, 150)))
    c.shape(d, ('#bcd4dc', '#8aa9b6', '#e6f0f0'), outline=4)
    for x in range(590, 760, 34):
        beam(c, (x, 338), (x, 142), 12, '#4a423c')
    light_shaft(c, ((566, 330), (756, 330), (1010, 960), (640, 960)), .3)
    box(c, ((1130, 680), (1370, 680), (1370, 240), (1130, 240)), ('#4e4038', '#241b16', '#776a5c'), depth=(-10, -8), outline=3.6)
    for x in range(1150, 1370, 40):
        beam(c, (x, 684), (x, 236), 13, '#4a423c')
    for y in (330, 470, 610):
        beam(c, (1126, y), (1374, y), 14, '#4a423c')
    box(c, ((1330, 500), (1362, 500), (1362, 440), (1330, 440)), tones('#6f6258'), blur=3, outline=2.6)
    beam(c, (130, 800), (560, 800), 40); beam(c, (130, 762), (560, 762), 36); [c.blob(x, 781, 17, 17, '#241b16', 1, 0) for x in (210, 290, 400, 480)]; [box(c, ((x, 850), (x + 40, 850), (x + 40, 742), (x, 742)), WOOD, outline=2.8) for x in (112, 540)]
    for x, y in ((250, 430), (420, 430)):
        c.blob(x, y, 12, 12, '#3a3430', 1, 0)
        for i in range(8):
            c.shape(c.smooth([(x + 8 * math.cos(q * math.pi / 4), y + 26 + i * 22 + 13 * math.sin(q * math.pi / 4)) for q in range(8)]), ('#6f6860', '#3a3430', '#a39a8e'), depth=(-2, -2), blur=2, outline=2)
    straw(c, 820, 1480, 780, 960, 90); jar(c, 1460, 780, .6)


@place('CARPENTER-SHOP', 'Bible-era buildings', 'A carpenter\'s workshop', 'J03 T05')
def _(c):
    plaster(c, '#d9c096', EARTH); rafters(c); d = c.smooth(quad((90, 640), (390, 640), (390, 200), (90, 200))); c.shape(d, ('#e5d8b4', '#c4b184', '#fbf4dd'), outline=3)
    with c.clip(d):
        outlook(c, 240, 640, 260, 440); far_town(c, 500, 3, .2, 140, 380, rise=20)
    beam(c, (82, 650), (82, 190), 28); beam(c, (398, 650), (398, 190), 28); beam(c, (56, 194), (424, 194), 28); light_shaft(c, ((110, 640), (380, 640), (760, 1000), (260, 1000)), .22)
    beam(c, (560, 250), (1040, 250), 16)  # tools on the wall
    c.shape(c.smooth(quad((590, 268), (700, 262), (700, 300), (590, 286))), tones('#a9adb0'), blur=3, outline=2.4); [c.line([(596 + i * 9, 288 + i * .9), (600 + i * 9, 296 + i * .9), (604 + i * 9, 288 + i * .9)], [1.6, 1.6, 1.6], INK) for i in range(11)]; beam(c, (700, 282), (736, 286), 22)
    beam(c, (800, 260), (800, 400), 13); box(c, ((770, 300), (830, 300), (830, 268), (770, 268)), tones('#a87546'), blur=3, outline=2.4); beam(c, (900, 260), (900, 390), 12); c.shape(c.smooth(quad((900, 268), (950, 262), (958, 306), (900, 296))), tones('#a9adb0'), blur=3, outline=2.4); beam(c, (1000, 262), (1000, 330), 14); box(c, ((992, 390), (1008, 390), (1010, 330), (990, 330)), tones('#a9adb0'), blur=2, outline=2.2)
    boards(c, 1130, 180, 1230, 700, '#a87546', 1, True); boards(c, 1240, 230, 1330, 706, '#96683f', 1, True); boards(c, 1346, 150, 1450, 712, '#b98455', 1, True)
    box(c, ((620, 730), (1090, 730), (1050, 684), (660, 684)), tones('#b07d4c'), depth=(-10, -8), outline=3); box(c, ((620, 764), (1090, 764), (1090, 728), (620, 728)), WOOD, outline=2.8)
    for x in (640, 1040):
        box(c, ((x, 880), (x + 34, 880), (x + 34, 764), (x, 764)), WOOD, outline=2.8)
    beam(c, (680, 700), (1010, 692), 26, '#c99a62'); c.shape(c.smooth(quad((800, 684), (880, 682), (872, 650), (812, 652))), tones('#7a5232'), blur=4, outline=2.6)
    for _ in range(46):  # shavings
        x, y = c.rng.uniform(560, 1160), c.rng.uniform(870, 990); c.line([(x, y), (x + 9, y - 9), (x + 20, y - 2), (x + 12, y + 5)], [1, 4, 4, 1], c.rng.choice(['#e6c28a', '#d9ad6d', '#f3dcae']))
    c.shape(c.smooth([(1400 + 70 * math.cos(q * math.pi / 6), 830 + 70 * math.sin(q * math.pi / 6)) for q in range(12)]), tones('#a87546'), outline=3); c.shape(c.smooth([(1400 + 50 * math.cos(q * math.pi / 6), 830 + 50 * math.sin(q * math.pi / 6)) for q in range(12)]), ('#a37c54', '#7a5a3a', '#c4a27a'), outline=2.4); [beam(c, (1400 - 60 * math.cos(q), 830 - 60 * math.sin(q)), (1400 + 60 * math.cos(q), 830 + 60 * math.sin(q)), 12) for q in (.3, 1.35, 2.4)]


@place('THRESHING-FLOOR', 'Bible-era buildings', 'A farm at harvest time, with a threshing floor', 'T23 J11')
def _(c):
    land(c, sky=('#c0dbe0', '#fdeec6'), hills=('#b9b98a', '#c2a966', '#d1ae5a'), ground=('#d9b465', '#b18a48'), horizon=390, tufts=0, rocks=1, bushes=2, clouds=2)
    wheat(c, 0, 1536, 520, .5, 170); house(c, 1090, 640, 330, 250, '#dcc49c'); tree(c, 160, 600, 1.0)
    c.shape(c.smooth([(340, 800), (520, 716), (780, 690), (1040, 716), (1220, 800), (1040, 900), (780, 930), (520, 900)]), ('#e2c993', '#b99a62', '#fbeac0'), depth=(-10, -10), outline=2.8)
    for i in range(20):
        q = i / 20 * 2 * math.pi; rock(c, 780 + 452 * math.cos(q), 812 + 122 * math.sin(q), .28 + .12 * math.sin(q))
    heap(c, 780, 800, 300, 130, 110); straw(c, 480, 1080, 760, 890, 120)
    for x, y in ((90, 830), (190, 860), (1330, 820), (1430, 850), (1380, 900)):
        with c.push(x, y, 1.25):
            wheat(c, -26, 26, 0, 1.0, 26); c.shape(c.ribbon([(-24, -46), (0, -42), (24, -46)], [9, 10, 9]), WOOD, blur=2, outline=2)
    beam(c, (980, 860), (1090, 640), 11); [c.line([(1090, 640), (1090 + q, 580)], [8, 4], '#8a5e38') for q in (-14, 14, 40)]; sack(c, 1200, 720, .7); sack(c, 1270, 734, .6)


@place('WELL', 'Bible-era buildings', 'A stone well under a tree outside a village', 'J09 T11')
def _(c):
    land(c, hills=('#bdbb92', '#aeab78', '#b9ae6e'), ground=('#d2ba80', '#a78c56'), tufts=14, rocks=3, bushes=4, clouds=2); far_town(c, 470, 6, .3, 760, 1300, rise=60); tree(c, 250, 700, 1.35)
    road(c, [(840, 1300, 1040), (880, 1120, 800), (980, 1060, 600), (1010, 1050, 500)])
    c.blob(640, 806, 230, 26, '#4a3018', .32, 10)
    for row, (y, n) in enumerate(((800, 6), (752, 6), (706, 6))):
        for i in range(n):
            w = 340 - row * 8; a = 640 - w / 2 + w / n * i + (0 if row % 2 else 6); bow = 14 * (1 - ((i + .5) / n * 2 - 1) ** 2)
            c.shape(c.smooth([(a + 2, y - 2 + bow), (a + 2, y - 46 + bow), (a + w / n - 3, y - 46 + bow), (a + w / n - 2, y - 2 + bow)]), tones(c.rng.choice(['#b7a58a', '#a8957a', '#c4b294'])), depth=(-8, -7), blur=6, outline=2.6)
    c.shape(c.smooth([(640 + 176 * math.cos(q * math.pi / 8), 664 + 34 * math.sin(q * math.pi / 8)) for q in range(16)]), tones('#cbb892'), depth=(-6, -6), outline=2.8); c.shape(c.smooth([(640 + 126 * math.cos(q * math.pi / 8), 662 + 21 * math.sin(q * math.pi / 8)) for q in range(16)]), ('#3a4a50', '#1f2a30', '#5f747a'), depth=(-4, -6), outline=2.6)
    jar(c, 860, 830, .8); bowl(c, 460, 840, .9, '#8a5e38'); box(c, ((1230, 860), (1480, 860), (1460, 810), (1250, 810)), tones('#b7a58a'), outline=2.8); box(c, ((1244, 820), (1466, 820), (1446, 800), (1264, 800)), ('#6fa9b4', '#3f7480', '#b5dadb'), blur=4, outline=2.4)


# ---------------------------------------------------------------- nature
@place('GARDEN', 'Nature', 'A garden with fruit trees, flowers and a stream', 'T01 T02 T03')
def _(c):
    land(c, sky=('#bfe0e0', '#fbf3d6'), hills=('#a9c395', '#97b47c', '#9dbb6c'), ground=('#a9bb66', '#7c9350'), horizon=370, tufts=22, rocks=0, bushes=12, clouds=2)
    tree(c, 520, 560, .55, '#88a85e'); tree(c, 960, 548, .5, '#7fa25a'); cypress(c, 1110, 590, .7); cypress(c, 420, 570, .6); tree(c, 150, 760, 1.55, '#6f9152', fruited='#d9833f'); tree(c, 1390, 750, 1.5, '#7b9a55', fruited='#c9503f'); palm(c, 1130, 640, .72)
    d = c.smooth([(690, 486, 'c'), (700, 484, 'c'), (770, 560), (700, 650), (800, 780), (760, 900), (900, 1040, 'c'), (520, 1040, 'c'), (560, 900), (640, 780), (600, 650), (720, 560)]); c.shape(d, ('#86c0c8', '#4f8f9a', '#dcf0ec'), depth=(-5, -5), outline=2.4)
    with c.clip(d):
        for _ in range(36):
            y = c.rng.uniform(520, 1020); x = c.rng.uniform(530, 890); q = (y - 460) * .08; c.line([(x, y), (x + q, y - 3), (x + 2 * q, y)], [.5, 3.2, .5], '#f3fbf8', .85)
    flowers(c, 0, 520, 800, 1010, 26); flowers(c, 930, 1536, 800, 1010, 28)


def flowers(c, x0, x1, y0, y1, n, colors=('#e8a0a0', '#f4e08a', '#f5f0e4', '#b59ad0')):
    for _ in range(n):
        x, y, k = c.rng.uniform(x0, x1), c.rng.uniform(y0, y1), c.rng.uniform(.8, 1.25); col = c.rng.choice(colors)
        c.line([(x, y), (x + 1, y - 26 * k)], [2.6, 2], '#5d7a3c')
        for a in range(5):
            c.blob(x + 7 * k * math.cos(a * 1.26), y - 30 * k + 7 * k * math.sin(a * 1.26), 5 * k, 5 * k, col, 1, 0)
        c.blob(x, y - 30 * k, 3.5 * k, 3.5 * k, '#d9a93f', 1, 0)


@place('OLIVE-GROVE-NIGHT', 'Nature', 'The olive garden of Gethsemane at night', 'J23')
def _(c):
    land(c, night=True, tufts=14, rocks=3, bushes=4); c.blob(1160, 150, 46, 46, '#fdf6dc', 1, 1.5); glow(c, 1160, 150, 220, '#dfe6f2', .7)
    c.shape(c.smooth([(-40, 560, 'c'), (200, 500), (460, 480), (720, 540), (900, 580, 'c'), (700, 596), (-40, 640, 'c')]), tones('#3b475a'), depth=(-4, -12), outline=2); wall(c, 60, 560, 520, 46, '#5f6a7c', 16, True); far_town(c, 470, 5, .15, 150, 480, '#7b8292', '#3f4a5e', 24)
    for x, y, k, col in ((900, 640, .7, '#4f6350'), (1180, 650, .75, '#55694f'), (190, 800, 1.5, '#4a5f4c'), (1400, 830, 1.6, '#4f6450'), (620, 660, .6, '#4c614e')):
        tree(c, x, y, k, col)
    rock(c, 760, 880, 2.0, '#6f7480'); rock(c, 1030, 920, .9, '#666b78'); tint(c, '#aab4d0', .5); c.blob(1160, 150, 44, 44, '#fdf6dc', 1, 1.5)


@place('CEDAR-FOREST', 'Nature', 'The cedars of Lebanon', 'T28')
def _(c):
    land(c, sky=('#bcd6dc', '#f4efd8'), hills=('#a9b9ac', '#93a88c', '#86a077'), ground=('#93a05c', '#6d7f46'), horizon=380, tufts=26, rocks=3, bushes=8, clouds=2)
    c.shape(c.smooth([(420, 440, 'c'), (560, 260), (640, 200), (720, 260), (800, 230), (960, 440, 'c')]), tones('#b3bcb4', .2, .4), depth=(-8, -12), outline=1.8); c.fill(c.smooth([(560, 262), (640, 200), (720, 260), (690, 270), (640, 250), (600, 280)]), '#fbfaf2', .95)
    for x, y, k, col in ((560, 560, .5, '#7a957a'), (980, 560, .5, '#7a957a'), (720, 550, .42, '#86a088'), (860, 548, .4, '#86a088'), (360, 660, .85, '#668660'), (1190, 660, .88, '#668660'), (110, 860, 1.45, '#557349'), (1450, 850, 1.4, '#587649')):
        cedar(c, x, y, k, col)
    beam(c, (840, 880), (1180, 850), 46, '#83593b'); c.shape(c.smooth([(842 + 13 * math.cos(q * math.pi / 5), 880 + 26 * math.sin(q * math.pi / 5)) for q in range(10)]), tones('#d9b27c'), blur=3, outline=2.6)


@place('DESERT-DUNES', 'Nature', 'Sand hills under a hot sky', 'T07 T14')
def _(c):
    wash(c, '#bcdbe4', '#fdeec9', 0, 560); c.blob(1180, 170, 60, 60, '#fff6d0', 1, 3); glow(c, 1180, 170, 260, '#ffeeb0', .7)
    for i, (y, col, pts) in enumerate(((430, '#ead0a0', ((-40, 60), (200, 10), (460, 40), (760, -30), (1060, 30), (1320, -10), (1580, 40))), (540, '#e2c08a', ((-40, -20), (260, 40), (520, -50), (800, 50), (1100, -40), (1580, 50))), (680, '#d9b077', ((-40, 60), (300, -50), (700, 60), (1080, 0), (1330, -70), (1580, 0))), (850, '#cfa268', ((-40, -40), (330, 40), (760, -10), (1200, 60), (1580, -30))))):
        t = tones(col); top = [(x, y + d) for x, d in pts]; d = c.smooth([(-60, 1100, 'c'), (*top[0], 'c'), *top[1:-1], (*top[-1], 'c'), (1600, 1100, 'c')]); c.shape(d, t, depth=(-6, -22), blur=22, outline=2 + i * .3)
        with c.clip(d):
            for a in range(1, len(top) - 1, 2):
                x, yy = top[a]; c.fill(c.smooth([(x, yy), (x + 150, yy + 50), (x + 330, yy + 150), (x + 60, yy + 170), (x + 20, yy + 80)]), t[1], .3, 14)
            for _ in range(20):
                x, yy = c.rng.uniform(0, 1500), y + c.rng.uniform(40, 170); c.line([(x, yy), (x + 60, yy - 6), (x + 130, yy + 2)], [.5, 2.2, .5], t[1], .4)
    palm(c, 200, 640, .5); palm(c, 252, 650, .42); tuft(c, 1240, 900, 1.2, ('#a99a5a', '#7d6f3e', '#c9bb78'))


@place('CAVE', 'Nature', 'Inside a cave, looking out', 'T27 J18')
def _(c):
    wash(c, '#bcd8dc', '#f7ecd0', 0, 1024); c.shape(c.smooth([(300, 560, 'c'), (520, 470), (760, 440), (1010, 500), (1260, 540, 'c'), (1260, 760, 'c'), (300, 760, 'c')]), tones('#b9a878', .3), depth=(-6, -18), outline=2); c.shape(c.smooth([(300, 640, 'c'), (700, 600), (1260, 650, 'c'), (1260, 800, 'c'), (300, 800, 'c')]), tones('#c9ae74', .3), depth=(-6, -14), outline=2); tree(c, 610, 650, .45); bush(c, 980, 680, .7)
    hole = c.smooth([(1110, 740), (1130, 560), (1050, 380), (900, 260), (740, 230), (560, 290), (430, 430), (390, 600), (420, 740), (620, 800), (900, 806)]); t = ('#7a6350', '#3f2f25', '#a98d72')
    c.add(f'<path d="M-20 -20H1560V1050H-20Z {hole}" fill="{t[0] if not c.plain else "#ffffff"}" fill-rule="evenodd"/>')
    if not c.plain:
        c.add(f'<g clip-path="url(#cave)">'); c.defs.append(f'<clipPath id="cave"><path clip-rule="evenodd" d="M-20 -20H1560V1050H-20Z {hole}"/></clipPath>')
        for _ in range(26):
            a, r = c.rng.uniform(0, 6.28), c.rng.uniform(1.05, 1.9); x, y = 768 + 400 * r * math.cos(a), 520 + 300 * r * math.sin(a); c.blob(x, y, c.rng.uniform(70, 170), c.rng.uniform(40, 90), c.rng.choice([t[1], t[2], t[1]]), .35, 26)
        c.stroke(hole, 60, t[2], .35); c.stroke(hole, 22, t[2], .5)
        for i in range(15):
            a = i / 15 * 6.28 + .2; p = [(768 + 390 * r * math.cos(a + (r - 1) * .3), 520 + 300 * r * math.sin(a + (r - 1) * .3)) for r in (1.08, 1.35, 1.7)]; c.line(p, [1, 7, 1.5], INK, .5)
        c.add('</g>')
    c.stroke(hole, 4); c.shape(c.smooth([(-30, 860, 'c'), (300, 800), (700, 790), (1160, 806), (1580, 870, 'c'), (1580, 1060, 'c'), (-30, 1060, 'c')]), ('#8f755c', '#4e3b2e', '#c4a683'), depth=(-8, -20), blur=18, outline=2.8); c.fill(c.smooth([(420, 806), (1120, 806), (1300, 1040, 'c'), (300, 1040, 'c')]), '#f3dfb0', .35, 30)
    for x, y, k in ((160, 900, 1.2), (290, 940, .7), (1330, 890, 1.3), (1450, 950, .8), (1210, 960, .5)):
        rock(c, x, y, k, '#8d765f')


@place('LION-DEN', 'Nature', 'The den of lions, a pit in the rock with light from above', 'T35')
def _(c):
    den(c)


def den(c):
    """A pit cut in the rock; light falls through its mouth."""
    wash(c, '#3f3129', '#7d6350', 0, 760); t = ('#7f6753', '#3f2f25', '#ab8f75')
    for pts, col in (([(-40, -40, 'c'), (560, -40, 'c'), (540, 60), (470, 130), (420, 300), (300, 480), (240, 690), (260, 800, 'c'), (-40, 830, 'c')], t), ([(1580, -40, 'c'), (900, -40, 'c'), (930, 70), (1010, 150), (1090, 330), (1220, 470), (1290, 690), (1270, 800, 'c'), (1580, 830, 'c')], t)):
        d = c.smooth(pts); c.shape(d, col, depth=(-30, -26), blur=28, outline=3.4)
        with c.clip(d):
            s = -1 if pts[0][0] < 0 else 1
            for i in range(9):
                y = 60 + i * 84; x = 768 + s * (300 + i * 34); p = [(x, y), (x + s * 130, y + 26), (x + s * 300, y - 10), (x + s * 520, y + 30)]; c.line(p, [2, 14, 8, 2], t[1], .4, 5); c.line(p, [.8, 3, 2, .8], INK, .55)
    c.shape(c.smooth([(566, -20, 'c'), (590, 60), (690, 96), (810, 90), (890, 50), (900, -20, 'c')]), ('#cfe6ee', '#9cc3cb', '#ffffff'), outline=3.4)
    ground(c, 760, '#8d6f52', '#b08d68', 80); c.line([(0, 762), (500, 752), (1030, 756), (1536, 764)], [2, 3, 3, 2], INK, .6); c.fill(c.smooth(quad((600, 60), (880, 60), (1120, 930), (430, 930))), '#ffeebc', .34, 26); c.blob(775, 900, 360, 60, '#ffeebc', .4, 26)
    for x, y, k in ((90, 860, 1.1), (1440, 850, 1.2), (330, 800, .5), (1220, 806, .5)):
        rock(c, x, y, k, '#8a7360')


@place('GREEN-HILLS', 'Nature', 'Green hills with flowers under a wide sky', 'J13 J17 J27 F03')
def _(c):
    wash(c, '#a9d3e2', '#f7f3da', 0, 600); [cloud(c, x, y, k) for x, y, k in ((260, 130, 1.7), (840, 90, 1.3), (1280, 180, 1.8), (620, 250, .9))]
    for pts, col in ((((-40, 520), (240, 430), (520, 470), (820, 380), (1140, 450), (1580, 400)), '#a9c0a0'), (((-40, 560), (300, 540), (620, 480), (980, 560), (1300, 470), (1580, 520)), '#9dbb80'), (((-40, 610), (340, 570), (760, 640), (1160, 580), (1580, 640)), '#a5c06c'), (((-40, 720), (420, 700), (900, 740), (1580, 700)), '#96b25a')):
        c.shape(c.smooth([(-60, 1100, 'c'), (*pts[0], 'c'), *pts[1:-1], (*pts[-1], 'c'), (1600, 1100, 'c')]), tones(col, .3), depth=(-6, -22), blur=20, outline=2.2)
    for x, y, k in ((610, 494, .3), (680, 500, .26), (1320, 486, .34), (250, 556, .36), (1180, 600, .42), (1440, 660, .7), (110, 690, .8)):
        tree(c, x, y, k, '#7f9c58')
    flowers(c, 0, 1536, 830, 1015, 56); [tuft(c, c.rng.uniform(0, 1536), c.rng.uniform(770, 1010), c.rng.uniform(.7, 1.3), ('#6f8a48', '#4f6a36', '#a3b86a')) for _ in range(26)]


# ---------------------------------------------------------------- daily life in Bible times
@place('COURTYARD-KITCHEN', 'Daily life', 'A courtyard where bread is baked in a clay oven', 'T09 T32')
def _(c):
    wash(c, '#bcdbe2', '#fbf0d2', 0, 420); far_town(c, 330, 6, .3, 500, 1040, rise=40); wall(c, -20, 1560, 650, 330, '#dcc49c', 64, False); box(c, ((-20, 332), (1560, 332), (1560, 306), (-20, 306)), tones('#e6d6ae'), blur=4, outline=2.6)
    ground(c, 646, '#c49e6a', '#dcbd8a', 110); c.line([(0, 648), (1536, 648)], [2.6, 2.6], INK, .7); d = c.smooth(quad((1200, 650), (1370, 650), (1370, 380), (1200, 380))); c.shape(d, ('#5b4030', '#2f1f15', '#7d5d45'), outline=3); beam(c, (1180, 376), (1390, 376), 24)
    c.blob(330, 806, 170, 18, '#4a3018', .35, 8); c.shape(c.smooth([(180, 800, 'c'), (184, 690), (226, 590), (290, 556), (370, 556), (434, 590), (476, 690), (480, 800, 'c'), (330, 812)]), tones('#b9805a'), depth=(-22, -16), blur=16, outline=3.2); c.shape(c.smooth([(290, 566), (330, 578), (370, 566), (330, 554)]), ('#4e2f1e', '#241309', '#7a4a30'), outline=2.6); d = c.smooth([(280, 800, 'c'), (284, 730), (330, 700), (376, 730), (380, 800, 'c')]); c.shape(d, ('#3a2014', '#1c0e07', '#6b3a20'), outline=3); fire(c, 330, 800, .5); glow(c, 330, 760, 150, '#ffb75a', .8)
    for q, y in ((330, 540), (344, 500), (326, 460)):
        c.blob(q, y, 26, 18, '#e6e0d2', .5, 9)
    beam(c, (560, 440), (980, 440), 16); [c.line([(620 + i * 90, 446), (620 + i * 90, 480)], [3, 3], '#8a5e38') for i in range(4)]; [[c.blob(620 + i * 90 + a, 494 + b, 10, 10, k, 1, 0) for a, b in ((-8, 0), (8, 2), (0, 14), (-4, 28), (6, 30))] for i, k in enumerate(('#e2d3ac', '#a9573a', '#e2d3ac', '#a9573a'))]
    c.shape(c.smooth([(600, 800), (640, 760), (760, 748), (880, 760), (920, 800), (880, 836), (760, 848), (640, 836)]), tones('#b3a898'), depth=(-10, -12), outline=3); c.shape(c.smooth([(680, 776), (760, 740), (840, 776), (760, 800)]), tones('#9d917f'), outline=2.8); beam(c, (760, 772), (760, 700), 13)  # hand mill
    sack(c, 1010, 830, .95); jar(c, 1120, 840, .85); jar(c, 1460, 850, 1.0); jar(c, 1400, 880, .6, '#9d7a55'); box(c, ((520, 930), (700, 930), (690, 914), (530, 914)), WOOD, blur=3, outline=2.4); [bread(c, x, 916, .75, True) for x in (560, 612, 664)]


@place('FISHING-BOAT', 'Daily life', 'On board a fishing boat on the lake', 'J07 J12')
def _(c):
    wash(c, '#a9d0de', '#fbf0d4', 0, 460); [cloud(c, x, y, k) for x, y, k in ((260, 120, 1.4), (1250, 100, 1.5))]
    for pts, col in ((((-40, 400), (300, 330), (640, 372), (1000, 320), (1300, 360), (1580, 330)), '#a3ada0'), (((-40, 430), (420, 400), (900, 420), (1580, 392)), '#9aa685')):
        c.shape(c.smooth([(-60, 470, 'c'), (*pts[0], 'c'), *pts[1:-1], (*pts[-1], 'c'), (1600, 470, 'c')]), tones(col, .25), depth=(-4, -12), outline=1.8)
    lake(c, 446, 1024, '#3f7f90', '#9fcbd0', 80); swell(c, 560, 700, 3, high=14); beam(c, (768, 900), (768, -30), 30); beam(c, (330, 66), (1206, 40), 20)
    c.shape(c.smooth([(350, 76, 'c'), (1186, 52, 'c'), (1230, 200), (1180, 350, 'c'), (768, 390), (360, 372, 'c'), (400, 220)]), ('#ead9b4', '#b89a68', '#fff8e4'), folds=[([(480 + i * 150, 84 - i * 5), (520 + i * 150, 220), (490 + i * 150, 370)], 18) for i in range(5)], outline=3.2)
    c.shape(c.smooth([(-40, 700, 'c'), (300, 760), (768, 780), (1236, 760), (1580, 690, 'c'), (1580, 1060, 'c'), (-40, 1060, 'c')]), (WOOD[1], '#2b180c', WOOD[0]), depth=(-6, -20), outline=3.2)
    boards(c, 80, 850, 1456, 1040, '#a87546', 5); c.shape(c.ribbon([(-40, 700), (300, 760), (768, 780), (1236, 760), (1580, 690)], [40, 36, 34, 36, 40]), tones('#b98455'), depth=(-4, -8), blur=6, outline=3)
    beam(c, (150, 880), (640, 880), 40, '#96683f'); net_heap(c, 1190, 960, 1.05)


@place('SHEEPFOLD', 'Daily life', 'A stone sheepfold on the hills', 'J15 T39 L11')
def _(c):
    land(c, sky=('#b9d8df', '#fbf0d2'), hills=('#aebd98', '#9fb07c', '#a5b56c'), ground=('#a9b465', '#7f8e4c'), horizon=360, tufts=22, rocks=2, bushes=5, clouds=3); tree(c, 1390, 640, 1.2)
    def stones(x0, x1, y, h, curve=0):
        rows = int(h / 30)
        for r in range(rows):
            x = x0 + (r % 2) * 18
            while x < x1:
                w = c.rng.uniform(44, 72); yy = y - r * 30 - curve * math.sin((x - x0) / (x1 - x0) * math.pi); c.shape(c.smooth([(x + 2, yy), (x + 1, yy - 26), (x + w * .5, yy - 32), (x + w - 2, yy - 26), (x + w - 2, yy), (x + w * .5, yy + 2)]), tones(c.rng.choice(['#b7a58a', '#a8957a', '#c4b294'])), depth=(-6, -5), blur=5, outline=2.2); x += w
    stones(330, 1120, 600, 100, 24); c.blob(720, 700, 380, 60, '#8a7f45', .35, 20); straw(c, 420, 1040, 640, 760, 60)
    for x0, x1 in ((200, 560), (840, 1240)):
        c.blob((x0 + x1) / 2, 822, (x1 - x0) / 2 + 20, 14, '#4a3018', .3, 8); stones(x0, x1, 820, 150)
        for i in range(9):  # thorns laid on the wall
            x = x0 + 20 + i * (x1 - x0 - 40) / 8; c.line([(x - 24, 676), (x + 4, 650), (x + 30, 672)], [2, 5, 2], '#7a6a42'); c.line([(x - 6, 662), (x + 6, 636)], [3, 1], '#5e5230')
    beam(c, (580, 830), (580, 640), 18); beam(c, (820, 830), (820, 640), 18); beam(c, (820, 700), (700, 760), 12); beam(c, (820, 790), (700, 850), 12); beam(c, (704, 850), (704, 740), 12)


@place('COUNTRY-ROAD', 'Daily life', 'A road through the hills', 'J14 J16 J20 J33 R11')
def _(c):
    land(c, sky=('#b9d6de', '#fbecc8'), hills=('#bdb691', '#aea676', '#b9a56a'), ground=('#cbb574', '#9f8850'), horizon=380, tufts=20, rocks=5, bushes=6, clouds=3)
    road(c, [(360, 1010, 1040), (640, 1060, 860), (820, 1070, 720), (760, 930, 610), (690, 790, 530), (760, 820, 470), (800, 836, 440)]); tree(c, 190, 700, 1.25); cypress(c, 1230, 620, .8); cypress(c, 1300, 640, .95); cypress(c, 1380, 664, 1.1); tree(c, 520, 560, .45)
    box(c, ((1190, 880), (1230, 880), (1224, 790), (1196, 790)), tones('#b7a58a'), outline=2.6); rock(c, 1280, 890, .8)


@place('ROOFTOP', 'Daily life', 'The flat roof of a house, looking over the town', 'J34 T24')
def _(c):
    wash(c, '#a9cfdc', '#fbedc9', 0, 560); [cloud(c, x, y, k) for x, y, k in ((330, 110, 1.4), (1120, 150, 1.6))]; c.shape(c.smooth([(-40, 480, 'c'), (300, 400), (700, 440), (1100, 380), (1580, 450, 'c'), (1580, 640, 'c'), (-40, 640, 'c')]), tones('#b9b691', .25), depth=(-5, -14), outline=1.8)
    far_town(c, 600, 11, .42, -60, 1500, '#dcc49c', rise=60); palm(c, 1210, 640, .55); cypress(c, 420, 640, .7); tiled(c, 640, color='#d9c096', rows=(.2, .5)); wall(c, -20, 1560, 730, 110, '#e2cfa8', 60, False); box(c, ((-20, 634), (1560, 634), (1560, 606), (-20, 606)), tones('#ecdcb8'), blur=4, outline=2.8)
    for a in (90, 470):
        beam(c, (a, 880), (a, 430), 16)
    c.shape(c.smooth([(60, 470, 'c'), (80, 420, 'c'), (490, 420, 'c'), (512, 470, 'c'), (400, 486), (280, 470), (170, 488)]), tones('#e2d3ac'), outline=2.8, folds=[([(200, 424), (190, 478)], 10), ([(360, 424), (370, 478)], 10)])
    box(c, ((120, 880), (440, 880), (440, 850), (120, 850)), tones('#a9573a'), blur=5, outline=2.6); c.shape(c.smooth([(130, 852), (136, 816), (210, 814), (220, 852)]), tones('#4f7f8a'), outline=2.4)
    beam(c, (1330, 1040), (1290, 640), 14); beam(c, (1420, 1040), (1380, 640), 14); [beam(c, (1292 + i * 8.5, 690 + i * 78), (1386 + i * 8.5, 690 + i * 78), 12) for i in range(5)]; jar(c, 1150, 860, .8); basket(c, 1010, 880, .8, fruits(*HARVEST))


@place('TENT-CAMP', 'Daily life', 'Tents in the open country', 'T07 T09 T15 T22')
def _(c):
    land(c, hills=('#cbb58e', '#bfa376', '#c7a870'), ground=('#dcc08a', '#b28f5a'), tufts=10, rocks=4, bushes=4, clouds=2); tent(c, 1010, 610, .55, '#6d5a4c'); tent(c, 640, 590, .42, '#8f6f4e'); tent(c, 1180, 790, 1.2, '#7d6149'); tent(c, 270, 760, 1.05, '#8a6a4c', True); palm(c, 800, 620, .6)
    fire(c, 720, 850, .75); [rock(c, 720 + 86 * math.cos(q), 862 + 24 * math.sin(q), .26) for q in (.2, .9, 1.6, 2.3, 3, 3.8, 5.6)]; jar(c, 560, 880, .7); sack(c, 1430, 880, .8); rug(c, 860, 930, 260, 60)


@place('ISRAELITE-VILLAGE-NIGHT', 'Daily life', 'A village street at night with lamplight in the windows', 'T13 J01 J08')
def _(c):
    land(c, night=True, tufts=4, rocks=1, bushes=2); c.blob(300, 140, 42, 42, '#fdf6dc', 1, 1.5); glow(c, 300, 140, 200, '#dfe6f2', .6)
    for x, y, w, h, k in ((560, 560, 200, 150, .7), (760, 550, 210, 170, .7), (960, 570, 200, 150, .7)):
        house(c, x, y, w, h, '#dcc49c', k=k, dark=True)
    house(c, -60, 760, 420, 330, '#dcc49c', dark=True); house(c, 1090, 780, 400, 350, '#d2b387', dark=True); road(c, [(470, 1060, 1040), (580, 940, 840), (650, 860, 700), (690, 800, 590)], '#6b6a68')
    for x, y, r in ((150, 700, 190), (1290, 710, 200), (640, 540, 80), (836, 520, 80)):
        glow(c, x, y, r, '#ffcf7a', .8)
    jar(c, 420, 800, .6, '#7a4a38')


# ---------------------------------------------------------------- teaching scenes, present day
@place('SUNDAY-SCHOOL', 'Teaching scenes', 'A Sunday school room with small chairs and a board', 'F13 R06')
def _(c):
    modern_room(c, '#e6e0c4', ('#d2a673', '#a87c50')); pane(c, 230, 290, 240, 250); box(c, ((560, 470), (1040, 470), (1040, 170), (560, 170)), tones('#8a5e38'), outline=3); box(c, ((576, 456), (1024, 456), (1024, 184), (576, 184)), ('#4f6f5f', '#35503f', '#6f9080'), depth=(-8, -8), outline=2.4)
    for q in ([(650, 380), (720, 300), (790, 380)], [(790, 390), (870, 280), (950, 390)]):
        c.line(q, [3, 4, 3], '#f3ead6', .8)
    c.blob(905, 240, 20, 20, '#f4e08a', .8, 2); bookshelf(c, 1300, 654, 1.05)
    for i, k in enumerate(('#d98f5a', '#8fb0c0', '#8fa35f', '#d4a356', '#b66c4b')):  # paper flags, no writing
        x = 420 + i * 170; c.shape(c.smooth(quad((x, 92), (x + 70, 92), (x + 35, 146))), tones(k), blur=3, depth=(-3, -3), outline=2.2)
    c.line([(380, 80), (768, 100), (1190, 80)], [3, 3, 3], '#8a6a4a')
    rug(c, 330, 900, 880, 170, '#6f8fa0', '#efe3c6')
    for x, y, k, s in ((250, 850, '#c96a4a', 1), (420, 800, '#5f8f8a', 1), (1120, 800, '#d4a356', -1), (1290, 850, '#7a9152', -1)):
        with c.push(x, y, .95, flip=s < 0):
            for a in (-44, 40):
                beam(c, (a, 0), (a + 4, -92), 10)
            box(c, ((-58, -84), (58, -84), (46, -108), (-46, -108)), tones(k), blur=4, outline=2.6); beam(c, (-50, -90), (-56, -210), 10); beam(c, (-14, -106), (-20, -216), 10); box(c, ((-66, -160), (-10, -166), (-12, -214), (-68, -208)), tones(k), blur=4, outline=2.6)


@place('CLASSROOM', 'Teaching scenes', 'A school classroom with desks', 'R06 R07')
def _(c):
    modern_room(c, '#dfe3d2', ('#c4b294', '#9c8a6c'), planks=False); box(c, ((420, 460), (1120, 460), (1120, 140), (420, 140)), tones('#9a7a52'), outline=3); box(c, ((438, 444), (1102, 444), (1102, 156), (438, 156)), ('#3f5f50', '#2a4537', '#5f8070'), depth=(-10, -10), outline=2.6); box(c, ((420, 478), (1120, 478), (1120, 460), (420, 460)), WOOD, blur=3, outline=2.4); [box(c, ((620 + i * 60, 462), (650 + i * 60, 462), (650 + i * 60, 454), (620 + i * 60, 454)), tones(k), blur=1, depth=(-1, -1), outline=1.4) for i, k in enumerate(('#fbf7ea', '#e8c95a', '#d98f7a'))]
    pane(c, 200, 290, 230, 260); pane(c, 1340, 290, 230, 260); box(c, ((640, 660), (940, 660), (940, 560), (640, 560)), tones('#a87546'), depth=(-10, -8), outline=2.8); box(c, ((622, 568), (958, 568), (936, 538), (644, 538)), tones('#b98455'), blur=4, outline=2.6); [box(c, ((690, 540 - i * 14), (770, 540 - i * 14), (770, 528 - i * 14), (690, 528 - i * 14)), tones(k), blur=2, outline=2) for i, k in enumerate(('#8c3b34', '#3f6f8a', '#d4a356'))]
    for x, y, k in ((210, 850, 1), (470, 800, .85), (1080, 800, .85), (1340, 850, 1)):
        with c.push(x, y, k):
            for a in (-104, 92):
                beam(c, (a, 0), (a * .94, -146), 11, '#6f6a62')
            box(c, ((-124, -142), (116, -142), (96, -180), (-104, -180)), tones('#c99a62'), blur=5, outline=2.8); box(c, ((-124, -120), (116, -120), (116, -144), (-124, -144)), tones('#a87546'), blur=4, outline=2.6)


@place('CHURCH-INTERIOR', 'Teaching scenes', 'A simple church room with pews and a pulpit', 'F13 L07 R20')
def _(c):
    modern_room(c, '#ece4cf', ('#c4935f', '#946a42')); box(c, ((430, 560), (1106, 560), (1106, 120), (430, 120)), tones('#dccdae'), depth=(-10, -10), outline=2.8)
    beam(c, (768, 440), (768, 160), 24, '#83593b'); beam(c, (676, 250), (860, 250), 24, '#83593b')  # a plain, empty cross
    for x in (200, 1336):
        pane(c, x, 300, 170, 330)
    light_shaft(c, ((120, 470), (290, 470), (560, 960), (260, 960)), .2)
    for i in range(3):
        box(c, ((400 - i * 24, 640 + i * 18), (1136 + i * 24, 640 + i * 18), (1136 + i * 24, 606 + i * 18), (400 - i * 24, 606 + i * 18)), tones('#b07d4c'), blur=5, depth=(-5, -6), outline=2.6)
    box(c, ((690, 610), (846, 610), (836, 440), (700, 440)), tones('#8a5e38'), depth=(-12, -10), outline=3); box(c, ((670, 446), (866, 446), (846, 414), (690, 414)), tones('#a87546'), blur=5, outline=2.8); bible(c, 768, 424, .8); plant(c, 480, 606, .8); plant(c, 1056, 606, .8, '#5f8f8a')
    for row, (y, w, k) in enumerate(((760, 370, .8), (860, 440, 1.0), (980, 520, 1.25))):
        for s in (-1, 1):
            a = 768 + s * (110 + row * 24); b = a + s * w * 1.35; x0, x1 = min(a, b), max(a, b); box(c, ((x0, y), (x1, y), (x1, y - 108 * k), (x0, y - 108 * k)), tones('#a06f43'), depth=(-10, -10), outline=2.8); box(c, ((x0 - 6, y - 104 * k), (x1 + 6, y - 104 * k), (x1 + 6, y - 122 * k), (x0 - 6, y - 122 * k)), tones('#b98455'), blur=4, outline=2.6); [c.line([(x0 + (x1 - x0) * i / 5, y - 100 * k), (x0 + (x1 - x0) * i / 5, y)], [2, 2], INK, .35) for i in range(1, 5)]


@place('BIBLE-STUDY-ROOM', 'Teaching scenes', 'A room for Bible study with a round table and books', 'R19 F01 L04')
def _(c):
    modern_room(c, '#e2dcc8', ('#b98d62', '#8c6440')); pane(c, 768, 290, 420, 270, bars=3); bookshelf(c, 260, 654, 1.35); bookshelf(c, 1310, 654, 1.1); plant(c, 1130, 660, 1.0)
    rug(c, 330, 900, 880, 150, '#7f5a4a'); c.blob(768, 880, 260, 20, '#4a3018', .3, 10); box(c, ((738, 870), (798, 870), (790, 730), (746, 730)), WOOD, outline=2.8); c.shape(c.smooth([(768 + 270 * math.cos(q * math.pi / 8), 742 + 52 * math.sin(q * math.pi / 8)) for q in range(16)]), WOOD, outline=2.8); c.shape(c.smooth([(768 + 270 * math.cos(q * math.pi / 8), 726 + 52 * math.sin(q * math.pi / 8)) for q in range(16)]), tones('#b07d4c'), depth=(-8, -8), outline=2.8)
    bible(c, 690, 716, .9, -6); bible(c, 860, 730, .8, 8, '#3f5668'); c.shape(c.smooth(quad((760, 764), (826, 762), (830, 744), (768, 744))), ('#fbf7ea', '#cdbf9f', '#ffffff'), blur=2, outline=2); c.line([(788, 760), (846, 742)], [4, 2], '#3f6f8a')
    for x, s in ((420, 1), (1116, -1)):
        with c.push(x, 900, 1.05, flip=s < 0):
            for a in (-50, 46):
                beam(c, (a, 0), (a + 4, -112), 12)
            box(c, ((-66, -104), (66, -104), (52, -132), (-52, -132)), tones('#a87546'), blur=4, outline=2.6); beam(c, (-56, -112), (-66, -272), 12); beam(c, (-16, -130), (-26, -278), 12); box(c, ((-78, -206), (-14, -212), (-18, -270), (-80, -264)), tones('#a87546'), blur=4, outline=2.6)


@place('FAMILY-ROOM', 'Teaching scenes', 'A Filipino family living room', 'F04 L03 R05 R08')
def _(c):
    modern_room(c, '#ead9bc', ('#c79565', '#97683f')); pane(c, 330, 280, 330, 270, bars=3, frame='#a87546')
    for s, x in ((-1, 150), (1, 510)):
        c.shape(c.smooth([(x - 34, 120, 'c'), (x + 34, 120, 'c'), (x + 30, 300), (x + 38, 470, 'c'), (x, 478), (x - 38, 470, 'c'), (x - 30, 300)]), tones('#d98f5a'), folds=[([(x - 12, 124), (x - 10, 300), (x - 16, 470)], 9), ([(x + 14, 124), (x + 12, 300), (x + 16, 470)], 9)], outline=2.6)
    beam(c, (90, 114), (570, 114), 12); [box(c, ((x, 300), (x + w, 300), (x + w, 300 - h), (x, 300 - h)), tones('#a87546'), outline=2.6) for x, w, h in ((800, 150, 120), (980, 110, 140))]
    box(c, ((812, 288), (938, 288), (938, 192), (812, 192)), ('#bfdce0', '#8fb0b8', '#eef7ef'), blur=4, outline=2); c.fill(c.smooth([(814, 286, 'c'), (814, 262), (874, 246), (936, 258), (936, 286, 'c')]), '#8fa35f', .9, 1); box(c, ((992, 288), (1078, 288), (1078, 172), (992, 172)), ('#f3e6c8', '#cdb88c', '#fffaf0'), blur=4, outline=2); c.blob(1035, 240, 24, 30, '#d98f7a', .8, 2)
    c.blob(930, 800, 340, 22, '#4a3018', .3, 10); t = tones('#7f9a86')  # a wooden sofa with cushions
    box(c, ((650, 700), (1210, 700), (1210, 540), (650, 540)), tones('#8a5e38'), depth=(-10, -8), outline=3); [box(c, ((676 + i * 176, 690), (838 + i * 176, 690), (832 + i * 176, 548), (682 + i * 176, 548)), t, depth=(-10, -8), outline=2.6) for i in range(3)]; box(c, ((640, 740), (1220, 740), (1200, 688), (660, 688)), t, depth=(-8, -10), outline=2.8); box(c, ((640, 776), (1220, 776), (1220, 738), (640, 738)), WOOD, outline=2.8)
    for x in (620, 1200):
        box(c, ((x, 806), (x + 40, 806), (x + 40, 610), (x, 610)), WOOD, outline=2.8)
    rug(c, 480, 960, 860, 130, '#a9573a'); box(c, ((770, 912), (1080, 912), (1040, 868), (810, 868)), tones('#b07d4c'), outline=2.8); [box(c, ((x, 950), (x + 18, 950), (x + 18, 912), (x, 912)), WOOD, outline=2.4) for x in (786, 1046)]; bible(c, 920, 884, .75); plant(c, 1370, 800, 1.35); bookshelf(c, 160, 700, .9)


@place('HOME-DINING', 'Teaching scenes', 'A family dining table at home', 'L03 R05 L06')
def _(c):
    modern_room(c, '#e3e2c8', ('#cda877', '#a27d52'), planks=False); pane(c, 1180, 270, 330, 230, bars=2); box(c, ((120, 650), (560, 650), (560, 470), (120, 470)), tones('#d9c9a2'), depth=(-10, -8), outline=2.8); [box(c, ((132 + i * 144, 640), (264 + i * 144, 640), (264 + i * 144, 500), (132 + i * 144, 500)), tones('#c4ad80'), blur=5, outline=2.4) for i in range(3)]; [c.blob(250 + i * 144, 570, 5, 5, '#6d5a44', 1, 0) for i in range(3)]; box(c, ((106, 480), (574, 480), (560, 454), (120, 454)), tones('#efe6d0'), blur=4, outline=2.6)
    bowl(c, 220, 456, .8, '#5f8f8a'); jar(c, 340, 456, .4); fruit(c, 440, 440, 18, '#d9a93f'); fruit(c, 474, 442, 17, '#d9833f'); beam(c, (130, 270), (540, 270), 16); [cup(c, 180 + i * 60, 262, .7, '#7a4f2e') for i in range(3)]; [bowl(c, 400 + i * 80, 262, .6, '#efe6d0') for i in range(2)]
    c.line([(768, 0), (768, 150)], [4, 4], '#6d5a44'); c.shape(c.smooth([(690, 226, 'c'), (720, 160), (768, 144), (816, 160), (846, 226, 'c')]), tones('#d4a356'), outline=2.8); glow(c, 768, 260, 240, '#fff0c0', .6)
    for x in (440, 640, 860, 1060):
        beam(c, (x, 720), (x, 560), 11); beam(c, (x + 80, 720), (x + 80, 560), 11); [beam(c, (x - 4, y), (x + 84, y), 12) for y in (576, 616)]
    c.blob(768, 930, 470, 24, '#4a3018', .3, 10); [box(c, ((x, 930), (x + 30, 930), (x + 30, 780), (x, 780)), WOOD, outline=2.8) for x in (350, 1156)]; box(c, ((300, 780), (1236, 780), (1140, 690), (396, 690)), tones('#b98455'), depth=(-10, -10), outline=3); box(c, ((300, 808), (1236, 808), (1236, 778), (300, 778)), WOOD, outline=2.8)
    bowl(c, 768, 746, 1.2, '#efe6d0', '#f7f3e6'); [bowl(c, x, 760, .7, '#5f8f8a', '#f7f3e6') for x in (480, 620, 930, 1070)]


@place('BARANGAY-STREET', 'Teaching scenes', 'A quiet street of a Filipino town', 'F15 L04 R10 R18')
def _(c):
    land(c, sky=('#a9d3e2', '#f7f3da'), hills=('#a9c0a0', '#9dbb80', '#a5c06c'), ground=('#a3b665', '#7f9350'), horizon=350, tufts=10, rocks=0, bushes=4, clouds=3); palm(c, 520, 520, .55); palm(c, 1010, 520, .6); gable(c, 560, 540, .5, '#dfe3d2', '#4f7f8a'); gable(c, 800, 536, .46, '#ead9bc', '#8a5e38')
    gable(c, 40, 700, 1.05); gable(c, 1040, 700, 1.05, '#d9e2dc', '#5f7f5a'); road(c, [(330, 1210, 1040), (560, 980, 780), (690, 850, 600), (730, 790, 520)], '#d6cdb8'); fence(c, -20, 470, 780, 84); fence(c, 1090, 1560, 780, 84); palm(c, 1490, 700, 1.1); flowers(c, 20, 330, 830, 900, 12); flowers(c, 1230, 1520, 830, 900, 12)


@place('CHURCH-YARD', 'Teaching scenes', 'A small church building among trees', 'F13 F09 R20')
def _(c):
    land(c, sky=('#a9d3e2', '#f9f4da'), hills=('#a9c0a0', '#9dbb80', '#a5c06c'), ground=('#a3b665', '#7a8f4c'), horizon=370, tufts=16, rocks=0, bushes=4, clouds=3); tree(c, 170, 690, 1.35, '#6f9152'); tree(c, 1400, 670, 1.15, '#7b9a55'); palm(c, 1190, 600, .8); c.blob(760, 676, 330, 18, '#4a3018', .3, 10)
    box(c, ((820, 670), (1080, 640), (1080, 400), (820, 400)), tones('#cfc2a0'), depth=(-10, -8), outline=2.8); c.shape(c.smooth(quad((660, 270), (980, 270), (1110, 410), (820, 410))), tones('#8c4a3a'), depth=(-8, -12), outline=3); c.shape(c.smooth([(500, 670, 'c'), (820, 670, 'c'), (820, 410, 'c'), (660, 262, 'c'), (500, 410, 'c')]), tones('#f0e8d4', .3), depth=(-16, -12), outline=3); beam(c, (484, 424), (668, 252), 15, '#8c4a3a'); beam(c, (652, 252), (838, 424), 15, '#8c4a3a')
    box(c, ((606, 670), (714, 670), (714, 490), (606, 490)), tones('#7a4f2e'), outline=2.8); c.line([(660, 490), (660, 670)], [3, 3], INK, .8); beam(c, (660, 400), (660, 316), 11, '#7a4f2e'); beam(c, (632, 344), (688, 344), 11, '#7a4f2e'); [pane(c, x, 560, 44, 90, bars=1) for x in (552, 768)]; [pane(c, x, 530 - (x - 890) * .06, 40, 96, bars=1) for x in (890, 1010)]; road(c, [(480, 1000, 1040), (560, 850, 820), (610, 714, 672)], '#ddd3bb'); flowers(c, 30, 460, 820, 980, 18); flowers(c, 1040, 1500, 820, 980, 18)


# ---------------------------------------------------------------- light: one small layer over any place
# Lamplight: where the window glass of each room is and where its light stands (owner, 2026-12-29: dark windows, a warm room).
# glass: ('pane', x, y, w, h, bars) as pane() draws it, ('arch', x, y, w, h) as arch(), ('box', x0, y0, x1, y1) for a doorway.
# day: the sunbeams painted on the floor, which the evening takes away.
ROOMS = {
    'HOUSE': dict(lamp=((800, 430),), glass=(('arch', 700, 360, 100, 170), ('box', 1125, 263, 1305, 644)), day=(((660, 340), (745, 340), (980, 900), (700, 900)),)),
    'SYNAGOGUE': dict(lamp=((597, 404), (936, 404)), glass=(('arch', 300, 330, 110, 170), ('arch', 1236, 330, 110, 170))),
    'PALACE': dict(lamp=((319, 500), (1216, 500)), glass=()),
    'PRISON': dict(lamp=((900, 470),), glass=(('box', 562, 152, 584, 328), *(('box', x + 6, 152, 758 if x > 700 else x + 28, 328) for x in range(590, 760, 34))), day=(((566, 330), (756, 330), (1010, 960), (640, 960)),)),
    'CARPENTER-SHOP': dict(lamp=((860, 430),), glass=(('box', 96, 208, 384, 640),), day=(((110, 640), (380, 640), (760, 1000), (260, 1000)),)),
    'SUNDAY-SCHOOL': dict(lamp=((800, 380),), glass=(('pane', 230, 290, 240, 250, 2),)),
    'CLASSROOM': dict(lamp=((768, 400),), glass=(('pane', 200, 290, 230, 260, 2), ('pane', 1340, 290, 230, 260, 2))),
    'CHURCH-INTERIOR': dict(lamp=((768, 380),), glass=(('pane', 200, 300, 170, 330, 2), ('pane', 1336, 300, 170, 330, 2))),
    'BIBLE-STUDY-ROOM': dict(lamp=((768, 560),), glass=(('pane', 768, 290, 420, 270, 3),)),
    'FAMILY-ROOM': dict(lamp=((880, 420),), glass=(('pane', 330, 280, 330, 270, 3),), curtain=(186, 474)),
    'HOME-DINING': dict(lamp=((768, 250),), glass=(('pane', 1180, 270, 330, 230, 2),)),
}


def lamplight(name):
    """The same room in the evening: night in the windows, warm light round the lamp, darker corners."""
    room, k = ROOMS[name], .625  # the room is drawn 1536 wide, the layer 960
    n = lambda v: f'{v * k:.0f}'
    d = ''
    for kind, *g in room['glass']:
        if kind == 'arch':
            x, y, w, h = g; a = w / 2
            d += f'M{n(x - a)} {n(y)}V{n(y - h + a)}a{n(a)} {n(a)} 0 0 1 {n(w)} 0V{n(y)}Z'
        elif kind == 'box':
            d += f'M{n(g[0])} {n(g[1])}H{n(g[2])}V{n(g[3])}H{n(g[0])}Z'
        else:
            x, y, w, h, bars = g
            left, right = room.get('curtain', (x - w / 2, x + w / 2))
            for i in range(bars):
                x0, x1 = max(left, x - w / 2 + w * i / bars + (3 if i else 0)), min(right, x - w / 2 + w * (i + 1) / bars - (3 if i < bars - 1 else 0))
                for y0, y1 in ((y - h / 2, y - 3), (y + 3, y + h / 2)):
                    d += f'M{n(x0)} {n(y0)}H{n(x1)}V{n(y1)}H{n(x0)}Z'
    lamps = room['lamp']
    x, y = sum(p[0] for p in lamps) / len(lamps), sum(p[1] for p in lamps) / len(lamps)
    stop = lambda *rows: ''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in rows)
    circle = lambda i, x, y, r, s: f'<radialGradient id="{i}" gradientUnits="userSpaceOnUse" cx="{n(x)}" cy="{n(y)}" r="{r}">{s}</radialGradient>'
    defs = circle('a', x, y, 620, stop((0, '#ffb95e', .2), (.3, '#9a5216', .28), (.62, '#4a2412', .5), (1, '#1d0f12', .78)))
    body = ''
    for i, q in enumerate(room.get('day', ())):  # soft steps, for a filter is slow on an old device
        out = ((-1, -.4), (1, -.4), (1, 1), (-1, 1))
        body += ''.join('<path fill="#4a2810" opacity=".018" d="M' + 'L'.join(f'{n(px + sx * m)} {n(py + sy * m)}' for (px, py), (sx, sy) in zip(q, out)) + 'Z"/>' for m in range(30, -31, -10))
    body += '<rect width="960" height="640" fill="url(#a)"/>'
    for i, (lx, ly) in enumerate(lamps if len(lamps) > 1 else ()):
        defs += circle(f'l{i}', lx, ly, 210, stop((0, '#ffd27a', .42), (1, '#ffb04a', 0)))
        body += f'<rect width="960" height="640" fill="url(#l{i})"/>'
    if d:
        defs += f'<linearGradient id="n" x1="0" y1="0" x2="0" y2="1">{stop((0, "#0d1428", .97), (1, "#1b2540", .92))}</linearGradient>'
        body += f'<path fill="url(#n)" d="{d}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640"><defs>{defs}</defs>{body}</svg>\n'


def light(kind):
    """An SVG of gradients only: no filter, no picture, a few hundred bytes. It lies over the background, under people."""
    if kind.startswith('LAMPLIGHT-'):
        return lamplight(kind[10:])
    grad = lambda i, stops, more='x1="0" y1="0" x2="0" y2="1"': f'<linearGradient id="{i}" {more}>' + ''.join(f'<stop offset="{o}" stop-color="{k}" stop-opacity="{a}"/>' for o, k, a in stops) + '</linearGradient>'
    sun = lambda i, x, y, r, k, a: f'<radialGradient id="{i}" gradientUnits="userSpaceOnUse" cx="{x}" cy="{y}" r="{r}"><stop offset="0" stop-color="{k}" stop-opacity="{a}"/><stop offset="1" stop-color="{k}" stop-opacity="0"/></radialGradient>'
    rect = lambda i: f'<rect width="960" height="640" fill="url(#{i})"/>'
    if kind == 'MORNING':
        defs, body = grad('a', ((0, '#ffd9a8', .34), (.5, '#fff1cf', .26), (1, '#ffe2b0', .1))) + sun('b', 150, 120, 620, '#fff4c8', .62), rect('a') + rect('b')
    elif kind == 'SUNSET':
        defs, body = grad('a', ((0, '#8a4f7a', .42), (.36, '#f08a4a', .44), (.6, '#c8643c', .32), (1, '#5a2f3a', .42))) + sun('b', 760, 250, 460, '#ffd98a', .62), rect('a') + rect('b')
    elif kind == 'NIGHT':
        defs, body = grad('a', ((0, '#0f1a38', .84), (.45, '#223358', .7), (1, '#141f3a', .74))) + sun('b', 770, 110, 420, '#cdd9f2', .3), rect('a') + rect('b')
        defs += '<circle id="s" r="1.3" fill="#fdf3d0"/>'
        body += ''.join(f'<use href="#s" x="{(i * 173 + 41) % 950}" y="{(i * i * 37 + 19) % 92 + 8}"/>' for i in range(34)) + '<circle cx="770" cy="84" r="24" fill="#fdf6dc"/>'
    elif kind == 'RAIN':
        defs = grad('a', ((0, '#4d5a68', .66), (.5, '#6b7884', .44), (1, '#46525c', .4))) + '<pattern id="r" width="96" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate(14)"><path d="M12 0v26M44 34v30M76 10v24M28 78v28M62 88v24M90 62v22" stroke="#e6eef0" stroke-width="1.6" stroke-linecap="round" opacity=".55"/></pattern>'
        body = rect('a') + rect('r')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640"><defs>{defs}</defs>{body}</svg>\n'


LIGHTS = {'MORNING': 'Early light', 'SUNSET': 'Evening sun', 'NIGHT': 'Night with moon and stars', 'RAIN': 'Rain under a dark sky'}
LIGHTS.update({f'LAMPLIGHT-{n}': 'Evening lamplight: ' + PLACES[n]['title'] for n in ROOMS})
INSIDE = ['BETHLEHEM-STABLE', *ROOMS]  # the stable has an evening picture of its own
DARK = [n for n in PLACES if n.endswith(('-NIGHT', '-EVENING'))] + ['CAVE', 'LION-DEN']


NOT_TOGETHER = {('FISHING-BOAT', 'NIGHT'), ('DESERT-DUNES', 'RAIN')}  # the moon would lie on the sail; a sun is painted in the sky


def lights_of(name):
    """The light layers that suit a place: the open sky ones outside, lamplight inside, none on a place already dark."""
    return () if name in DARK else tuple(f'LAMPLIGHT-{n}' for n in (name,) if n in ROOMS) if name in INSIDE else tuple(k for k in ('MORNING', 'SUNSET', 'NIGHT', 'RAIN') if (name, k) not in NOT_TOGETHER)
