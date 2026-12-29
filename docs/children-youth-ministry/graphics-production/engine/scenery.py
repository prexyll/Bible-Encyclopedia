"""Reusable scenery, buildings, furniture, animals and props in the same painted line-and-wash manner."""
import base64
import math
import random
from pathlib import Path

from paint import INK, bumpy, mix, resample, tones

ART = Path(__file__).resolve().parents[4] / 'ministry/art'
STONE, WOOD, GRASS = tones('#c9b28c'), tones('#8a5e38'), ('#7d8450', '#4f5733', '#a9ab6c')


def picture(c, file, x, y, w, h, flip=False, opacity=1):
    """An existing painted layer, unchanged, in page units."""
    if c.plain:
        return
    x, y, w, h = x, y, w, h
    data = base64.b64encode((ART / file).read_bytes()).decode()
    turn = f' transform="translate({2 * x + w} 0) scale(-1 1)"' if flip else ''
    c.add(f'<image href="data:image/webp;base64,{data}" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="none" opacity="{opacity}"{turn}/>')


def painted(c, name, flip=False):
    if c.plain:  # line art: a simple open place instead of the painting
        if name in ('study', 'class'):
            modern(c, board=name == 'class')
        else:
            land(c, path=False, bushes=0 if name == 'pasture' else 5)
            if name in ('water', 'lake', 'nile'):
                y = {'water': 480, 'lake': 440, 'nile': 560}[name]
                c.shape(c.smooth([(-20, y, 'c'), (700, y, 'c'), (1560, y, 'c'), (1560, y + 230, 'c'), (900, y + 260), (-20, y + 160, 'c')]), ('#6fa9b4', '#3f7480', '#b5dadb'))
        return
    picture(c, {'water': 'backgrounds/BG-DESERT-WATER.daylight', 'hill': 'backgrounds/BG-GALILEE-HILLSIDE', 'horeb': 'backgrounds/BG-HOREB-WILDERNESS',
                'study': 'backgrounds/BG-MODERN-HOME-STUDY', 'nile': 'backgrounds/BG-NILE-QUIET-BANK', 'pasture': 'backgrounds/BG-ROLLING-SHEEP-PASTURE',
                'lake': 'backgrounds/BG-GALILEE-LAKESHORE-CALM', 'well': 'backgrounds/BG-SAMARIA-WELL-PATH',
                'class': 'backgrounds/BG-MODERN-SCHOOL-CLASSROOM'}[name] + '.projection.webp', 0, 0, 1536, 1024, flip)


def sheep(c, x, y, k=.3, flip=False):
    if c.plain:
        w = ('#ffffff',) * 3
        with c.push(x, y, k * .92, flip=flip):
            for a in (-120, -60, 90, 150):
                c.shape(c.ribbon([(a, -170), (a, -8)], [44, 36]), w, outline=8)
            c.shape(c.smooth(bumpy([(-190, -300), (-120, -420), (60, -440), (220, -390), (260, -270), (190, -160), (0, -140), (-140, -170)], 16, 50, c.rng)), w, outline=8)
            c.shape(c.smooth([(-180, -400), (-250, -420), (-320, -360), (-340, -290), (-280, -260), (-190, -300)]), w, outline=8)
            c.shape(c.smooth([(-190, -400), (-130, -390), (-140, -330), (-190, -350)]), w, outline=7)
            c.fill(c.smooth([(-262 + 11 * q, -345 + 11 * v) for q, v in ((1, 0), (0, 1), (-1, 0), (0, -1))]), '#1d1d1d')
        return
    with c.push(x, y, k):
        ax, ay, s = c.m[-1][4], c.m[-1][5], c.s
    picture(c, 'objects/OBJ-SHEEP-STANDING.projection.webp', ax - (768 - 391 if flip else 391) * s, ay - 497 * s, 768 * s, 560 * s, flip)


def boat_painted(c, x, y, k=1, flip=False):
    picture(c, 'objects/OBJ-GALILEE-FISHING-BOAT.projection.webp', x - 460 * k, y - 359 * k, 928 * k, 480 * k, flip)


def wash(c, top, bottom, y0=0, y1=1024, stops=()):
    if c.plain:
        return
    c.n += 1
    inner = ''.join(f'<stop offset="{o}" stop-color="{k}"/>' for o, k in ((0, top), *stops, (1, bottom)))
    c.defs.append(f'<linearGradient id="g{c.n}" x1="0" y1="0" x2="0" y2="1">{inner}</linearGradient>')
    c.add(f'<rect x="0" y="{y0}" width="{c.w}" height="{y1 - y0}" fill="url(#g{c.n})"/>')


def specks(c, x0, y0, x1, y1, n, colors, size=5):
    for _ in range(n):
        x, y = c.rng.uniform(x0, x1), c.rng.uniform(y0, y1)
        s = size * (.5 + (y - y0) / max(1, y1 - y0))
        c.line([(x, y), (x + s * 2, y + c.rng.uniform(-1, 1)), (x + s * 4, y)], [.4, s * .35, .4], c.rng.choice(colors), .45)


def tuft(c, x, y, k=1.0, color=GRASS, n=9):
    for i in range(n):
        a = (i - (n - 1) / 2) / n * 1.9 + c.rng.uniform(-.12, .12)
        h = c.rng.uniform(26, 46) * k
        c.line([(x + a * 8 * k, y), (x + a * h * .35, y - h * .6), (x + a * h * .9, y - h * (1 - abs(a) * .3))], [4.4 * k, 3.4 * k, .5], color[i % 3], .95)


def rock(c, x, y, k=1.0, color='#b7a58a', flip=False):
    with c.push(x, y, k, flip=flip):
        c.blob(6, 2, 78, 9, '#4a3018', .3, 5)
        d = c.smooth([(-70, 0), (-74, -26), (-48, -56), (-8, -66), (34, -54), (64, -30), (72, 0), (0, 5)])
        c.shape(d, tones(color), depth=(-14, -10), blur=8, outline=2.6)
        c.line([(-10, -62), (-2, -40), (-16, -20)], [.5, 2, .4], INK, .6)
        c.line([(34, -50), (30, -32), (42, -14)], [.5, 1.8, .4], INK, .5)


def bush(c, x, y, k=1.0, color='#76804c'):
    with c.push(x, y, k):
        d = c.smooth(bumpy([(-64, 0), (-72, -34), (-40, -66), (4, -78), (44, -62), (70, -30), (62, 0), (0, 6)], 7, 20, c.rng))
        t = tones(color)
        c.shape(d, t, depth=(-12, -10), blur=8, outline=2.4)
        with c.clip(d):
            for _ in range(46):
                a, b = c.rng.uniform(-66, 66), c.rng.uniform(-74, 0)
                c.line([(a - 5, b + 3), (a, b - 4), (a + 6, b)], [.6, 3.4, .6], t[1 + c.rng.randrange(2)], .6)


def union(c, parts, tone, outline=2.6, **kw):
    """Several shapes drawn as one: ink only round the whole, never where they join."""
    for d in parts:
        c.stroke(d, outline * 2)
    for d in parts:
        c.shape(d, tone, outline=0, **kw)


def fruit(c, x, y, r=17, color='#e0a23f', leaf=False):
    c.shape(c.smooth([(x + r * math.cos(a * math.pi / 4), y + r * 1.04 * math.sin(a * math.pi / 4)) for a in range(8)]), tones(color), depth=(-r * .3, -r * .3), blur=r * .25, outline=2.2)
    if leaf:
        c.line([(x, y - r), (x + r * .2, y - r * 1.5)], [r * .18, r * .13], '#5e3a1c')


def fruits(*places):
    """Fruit in the mouth of a basket: (x, colour)."""
    return lambda c: [fruit(c, x, -66 - (i % 2) * 5, 17, k) for i, (x, k) in enumerate(places)]


HARVEST = ((-44, '#c98a3a'), (-14, '#8fa04e'), (18, '#b9643a'), (46, '#d9b65a'))


def tree(c, x, y, k=1.0, color='#7b8752', seed_leaves=130, fruited=None):
    """Olive-like tree; the ground at (x, y)."""
    with c.push(x, y, k):
        c.blob(10, 2, 130, 12, '#4a3018', .28, 8)
        bark = tones('#8b6a48')
        # one trunk: roots that spread on the ground, and branches that grow out of it without a joint
        trunk = c.smooth([(-58, 6, 'c'), (-34, -8), (-22, -40), (-26, -96), (-20, -150), (-34, -206), (-52, -262, 'c'), (-34, -258, 'c'), (-14, -206), (6, -178),
                          (36, -216), (78, -270, 'c'), (96, -260, 'c'), (56, -196), (24, -136), (16, -84), (22, -36), (36, -8), (62, 5, 'c'), (28, 6), (4, 2), (-22, 8)])
        c.shape(trunk, bark, depth=(-9, -4), blur=6, outline=2.6)
        c.line([(-6, -10), (-10, -90), (2, -160)], [1, 4, 1], bark[1], .7)
        c.line([(8, -20), (4, -90), (14, -150)], [1, 3, 1], INK, .5)
        t = tones(color)
        own = random.Random(round(x * 7 + y * 13))  # every tree has its own crown, always the same at the same place
        side = own.choice((-1, 1))
        for n, (cx, cy, r) in enumerate(((90, -290, 92), (-90, -280, 96), (0, -350, 110), (30, -268, 86))):
            cx, cy, r = cx * side + own.uniform(-16, 16), cy + own.uniform(-20, 14), r * own.uniform(.84, 1.08)
            pts = [(cx + r * math.cos(a) * 1.15, cy + r * math.sin(a) * .72) for a in (i * math.pi / 5 for i in range(10))]
            d = c.smooth(bumpy(pts, 9, 24, c.rng))
            c.shape(d, t, depth=(-16, -14), blur=10, outline=2.4)
            with c.clip(d):
                for _ in range(seed_leaves // 4):
                    a, b = cx + c.rng.uniform(-r, r) * 1.1, cy + c.rng.uniform(-r, r) * .7
                    c.line([(a - 8, b + 4), (a, b - 3), (a + 8, b - 5)], [.6, 4.6, .6], t[1 + c.rng.randrange(2)], .7)
            if fruited:  # fruit hangs inside its own part of the crown
                for a, b in (((.66, .1), (.35, -.3), (.9, -.25)), ((-.66, .1), (-.35, -.35), (-.9, -.2)), ((-.6, -.2), (.05, -.42), (.6, -.25)), ((-.55, .15), (0, -.1), (.55, .2), (.1, .42)))[n]:
                    fruit(c, cx + a * r * (side if n < 2 else 1), cy + b * r, 13, fruited, True)


def palm(c, x, y, k=1.0):
    with c.push(x, y, k):
        c.blob(10, 2, 70, 9, '#4a3018', .28, 6)
        c.shape(c.smooth([(-34, 5, 'c'), (-18, -12), (-11, -50), (-3, -150), (-15, -330, 'c'), (3, -330, 'c'), (21, -150), (13, -50), (19, -12), (36, 4, 'c'), (0, 0)]), tones('#9a7a52'), depth=(-6, -3), blur=4, outline=2.4)
        for i in range(12):
            c.line([(-14 + i * .6, -20 - i * 25), (2 + i * .3, -14 - i * 25), (18 - i * .6, -22 - i * 25)], [.6, 2.4, .6], INK, .5)
        g = tones('#74854a')
        for ax, ay, bx, by in ((-90, -400, -170, -330), (90, -404, 170, -330), (-60, -440, -150, -440), (60, -444, 150, -430), (-30, -470, -70, -520), (34, -470, 80, -510), (-50, -370, -96, -270), (50, -370, 96, -266)):
            c.shape(c.ribbon([(-6, -332), (ax, ay), (bx, by)], [10, 34, 2]), g, depth=(-5, -5), blur=4, outline=2)
            for u in resample([(-6, -332), (ax, ay), (bx, by)], 9)[2:-1]:
                c.line([(u[0], u[1] - 10), (u[0] + (6 if bx > 0 else -6), u[1] + 12)], [.6, 1.6], INK, .45)


def cloud(c, x, y, k=1.0, color='#fffaf0'):
    with c.push(x, y, k):
        for a, b, rx, ry in ((0, 0, 90, 20), (-34, -14, 40, 22), (22, -22, 46, 28), (62, -8, 34, 18)):
            c.blob(a, b, rx, ry, color, .85, 7)


def land(c, sky=('#cfe0e2', '#faf0d8'), hills=('#b9b391', '#a9a272', '#c3ab78'), ground=('#d9bd8a', '#b9935f'), horizon=430, tufts=16, rocks=5,
         night=False, path=False, clouds=2, grass=GRASS, bushes=5):
    """Open country: sky, three lines of hills, ground, plants. Every picture varies through the canvas's own random numbers."""
    if night:
        sky, hills, ground, grass = ('#1f2c47', '#51607a'), ('#3d4a5e', '#354253', '#3f4a4c'), ('#4e5350', '#2f3537'), ('#46543f', '#28342b', '#64704f')
    wash(c, sky[0], sky[1], 0, horizon + 90)
    r = c.rng
    if night:
        for _ in range(90):
            c.blob(r.uniform(0, c.w), r.uniform(0, horizon * .85), s := r.uniform(1, 2.6), s, '#fdf3d0', r.uniform(.5, 1), 0)
    else:
        for _ in range(clouds):
            cloud(c, r.uniform(120, c.w - 120), r.uniform(60, horizon * .45), r.uniform(.8, 1.5))
    for i, color in enumerate(hills):
        y = horizon - 60 + i * 40
        amp = 60 - i * 14
        pts = [(-60, y + 220)] + [(x, y + math.sin(x / (170 + i * 40) + r.uniform(0, 1.2) + i * 2) * amp * r.uniform(.6, 1.1)) for x in range(-60, c.w + 121, 110)] + [(c.w + 60, y + 220)]
        d = c.smooth(pts)
        c.shape(d, tones(color, .25, .3), depth=(-6, -18), blur=14, outline=1.6 if i < 2 else 2)
        if i:
            for _ in range(10):
                x = r.uniform(0, c.w)
                c.blob(x, y + 26 + r.uniform(0, 24), r.uniform(8, 20), r.uniform(5, 9), mix(color, grass[1], .5), .7, 2)
    y = horizon + 58
    wash(c, ground[0], ground[1], y, c.h)
    c.line([(0, y), (c.w * .3, y - 7), (c.w * .7, y + 5), (c.w, y - 3)], [14, 14, 14, 14], ground[0])
    c.line([(0, y - 6), (c.w * .3, y - 13), (c.w * .7, y - 2), (c.w, y - 9)], [1.4, 2, 2, 1.4], INK, .5)
    for _ in range(7):
        c.blob(r.uniform(0, c.w), r.uniform(y + 60, c.h), r.uniform(90, 260), r.uniform(10, 26), mix(ground[1], '#fff3d4', r.choice((0, .5))), .35, 16)
    if path:
        c.fill(c.smooth([(c.w * .54, y - 2, 'c'), (c.w * .5, y + 60), (c.w * .3, y + 200), (c.w * .1, c.h + 20, 'c'), (c.w * .74, c.h + 20, 'c'), (c.w * .62, y + 200), (c.w * .58, y + 60), (c.w * .57, y - 2, 'c')]), mix(ground[0], '#fff3d4', .4), .8, 5)
    specks(c, 0, y + 10, c.w, c.h, 170, [mix(ground[1], INK, .3), mix(ground[0], '#fff3d4', .5)])
    for _ in range(bushes):
        bush(c, r.uniform(20, c.w), y + r.uniform(6, 26), r.uniform(.35, .7), mix(grass[0], ground[0], .15))
    for _ in range(rocks):
        rock(c, r.choice((r.uniform(0, 260), r.uniform(c.w - 260, c.w))), r.uniform(y + 90, c.h - 10), r.uniform(.4, 1), mix('#b7a58a', ground[1], .35 if not night else .8), r.random() < .5)
    for _ in range(tufts):
        yy = r.uniform(y + 20, c.h)
        tuft(c, r.uniform(0, c.w), yy, .5 + (yy - y) / (c.h - y) * .9, grass)


def water(c, y0, y1, deep='#3f7480', light='#8fc0c4', storm=False, n=120):
    wash(c, light, deep, y0, y1)
    r = c.rng
    for _ in range(n):
        y = y0 + (y1 - y0) * r.random() ** 1.2
        k = .3 + (y - y0) / (y1 - y0) * 1.4
        x, w = r.uniform(-40, c.w), r.uniform(30, 90) * k
        lift = (22 if storm else 4) * k
        c.line([(x, y), (x + w * .5, y - lift), (x + w, y)], [.5, (7 if storm else 3.4) * k, .5], r.choice(['#d9eeec', mix(deep, '#10242c', .35), light]), .5)


def house(c, x, y, w=260, h=200, color='#dcc49c', door=True, k=1.0, flip=False, dark=False):
    """Flat-roofed plastered stone house with a side wall; its front corner on the ground at (x, y)."""
    with c.push(x, y, k, flip=flip):
        t = tones(color if not dark else mix(color, '#2c3850', .55))
        side = c.smooth([(*q, 'c') for q in ((w, 0), (w + w * .42, -26), (w + w * .42, -h - 8), (w, -h))])
        c.shape(side, (t[1] if not dark else t[1], mix(t[1], INK, .3), t[0]), depth=(-10, -6), outline=2.6)
        d = c.smooth([(*q, 'c') for q in ((0, 0), (w, 0), (w, -h), (0, -h))])
        c.shape(d, t, depth=(-18, -10), blur=14, outline=2.8)
        c.shape(c.smooth([(*q, 'c') for q in ((-8, -h + 12), (w + 4, -h + 12), (w + w * .42 + 8, -h), (w + w * .42 + 8, -h - 18), (w + 4, -h - 8), (-8, -h - 8))]), t, depth=(-4, -5), blur=4, outline=2.4)
        for _ in range(9):
            a, b = c.rng.uniform(10, w - 50), c.rng.uniform(-h + 30, -10)
            c.line([(a, b), (a + 34, b)], [.5, 2], t[1], .45)
            c.line([(a + 34, b), (a + 34, b + 14)], [2, .5], t[1], .45)
        if door:
            q = w * .5
            c.shape(c.smooth([(q - 34, 0, 'c'), (q - 34, -96), (q, -122), (q + 34, -96), (q + 34, 0, 'c')]), tones('#6b4a30' if not dark else '#caa04e'), depth=(-9, -6), outline=2.6)
        a = w * .17
        c.shape(c.smooth([(a - 16, -h * .52, 'c'), (a - 16, -h * .74), (a + 16, -h * .74), (a + 16, -h * .52, 'c')]), ('#4b382b', '#2b1d14', '#6d5440') if not dark else tones('#e0b04f'), depth=(-4, -4), blur=3, outline=2.2)


def village(c, y, k=.6, n=5, dark=False, x0=0, x1=None):
    x1 = x1 or c.w
    for i in range(n):
        x = x0 + (x1 - x0) * i / n + c.rng.uniform(0, 30)
        house(c, x, y + c.rng.uniform(-8, 8), c.rng.uniform(190, 280), c.rng.uniform(150, 250), c.rng.choice(['#dcc49c', '#d2b387', '#e4d0ac', '#cba982']), k=k, flip=False, dark=dark)


def wall(c, x0, x1, y, h, color='#cdb48a', course=38, battlement=True, gate=None, dark=False):
    """City wall of dressed stone from x0 to x1 standing on y."""
    t = tones(color if not dark else mix(color, '#26334a', .55))
    c.shape(c.smooth([(*q, 'c') for q in ((x0, y), (x1, y), (x1, y - h), (x0, y - h))]), t, depth=(-20, -12), blur=16, outline=3)
    row, yy = 0, y - h
    face = c.clip(c.smooth([(*q, 'c') for q in ((x0, y), (x1, y), (x1, y - h), (x0, y - h))]))
    face.__enter__()
    while yy < y - 4:
        c.line([(x0, yy), (x1, yy + 1)], [1.6, 1.6], INK, .5)
        x = x0 + (course if row % 2 else 0)
        while x < x1:
            c.line([(x, yy), (x + 1, min(y, yy + course))], [1.5, 1.5], INK, .45)
            if c.rng.random() < .35:
                c.fill(f'M{x + 3:.0f} {yy + 3:.0f}h{course * 2 - 6}v{course - 6}h-{course * 2 - 6}z', c.rng.choice([t[1], t[2]]), .3)
            x += course * 2
        yy += course
        row += 1
    face.__exit__()
    if battlement:
        x = x0
        while x < x1 - 20:
            c.shape(c.smooth([(*q, 'c') for q in ((x, y - h), (x + 36, y - h), (x + 36, y - h - 34), (x, y - h - 34))]), t, depth=(-6, -5), blur=5, outline=2.6)
            x += 66
    if gate:
        g, w, gh = gate
        c.shape(c.smooth([(g - w, y, 'c'), (g - w, y - gh * .66), (g, y - gh), (g + w, y - gh * .66), (g + w, y, 'c')]), ('#5b4030', '#2f1f15', '#7d5d45'), depth=(-16, -10), outline=3.4)


def column(c, x, y, h, w=54, color='#dcc8a2'):
    t = tones(color)
    c.shape(c.smooth([(*q, 'c') for q in ((x - w * .42, y - 26), (x + w * .42, y - 26), (x + w * .38, y - h + 34), (x - w * .38, y - h + 34))]), t, depth=(-14, -2), blur=9, outline=2.8)
    for k in (-.18, .04, .22):
        c.line([(x + w * k, y - 30), (x + w * k * .95, y - h + 38)], [2, 2], t[1], .5, 1)
    for yy, hh, ww in ((y, 28, .62), (y - h + 36, 38, .66)):
        c.shape(c.smooth([(*q, 'c') for q in ((x - w * ww, yy), (x + w * ww, yy), (x + w * ww, yy - hh), (x - w * ww, yy - hh))]), t, depth=(-8, -6), blur=5, outline=2.6)


def hall(c, wallc='#d9c197', floor=('#c6a272', '#9a744a'), columns=(150, 480, 1056, 1386), horizon=610, drape=None, night=False):
    """Palace, temple court or large public room."""
    if night:
        wallc, floor = mix(wallc, '#3a3440', .5), tuple(mix(f, '#2c2830', .5) for f in floor)
    wash(c, mix(wallc, '#5a3c26', .22), wallc, 0, horizon)
    wash(c, floor[0], floor[1], horizon, c.h)
    c.shape(c.smooth([(*q, 'c') for q in ((-10, horizon), (c.w + 10, horizon), (c.w + 10, horizon - 30), (-10, horizon - 30))]), tones(mix(wallc, '#7a5a38', .25)), depth=(-4, -6), blur=5, outline=2.4)
    for i in range(-10, 27):
        c.line([(c.w / 2 + (i - 8) * 74, horizon), (c.w / 2 + (i - 8) * 230, c.h)], [1, 2], INK, .28)
    for k in (.07, .2, .4, .68):
        c.line([(0, horizon + (c.h - horizon) * k), (c.w, horizon + (c.h - horizon) * k)], [1.6, 1.6], INK, .28)
    c.shape(c.smooth([(*q, 'c') for q in ((-10, 86), (c.w + 10, 86), (c.w + 10, 34), (-10, 34))]), tones(mix(wallc, '#8a5c34', .3)), depth=(-4, -10), blur=6, outline=2.6)
    for x in range(20, c.w, 64):
        c.line([(x, 60), (x + 16, 46), (x + 32, 60), (x + 48, 74)], [1, 4, 4, 1], '#8a4a32', .55)
    if drape:
        for x, s in ((columns[1] + 30, 1), (columns[-2] - 30, -1)):
            pts = [(x, 86, 'c'), (x + s * 150, 86, 'c'), (x + s * 110, 240), (x + s * 34, 380), (x + s * 30, 560, 'c'), (x - s * 10, 560, 'c')]
            c.shape(c.smooth(pts), tones(drape), folds=[([(x + s * 40, 90), (x + s * 40, 260), (x + s * 8, 540)], 18), ([(x + s * 90, 90), (x + s * 70, 250), (x + s * 20, 400)], 14)])
    for x in columns:
        column(c, x, horizon + 34, horizon - 40)


def room(c, wallc='#d8bf96', floor=('#b98f62', '#8d6540'), horizon=640, window=(1130, 250), door=None, night=False, shelf=True, beams=True):
    """Inside a simple plastered house."""
    if night:
        wallc, floor = mix(wallc, '#4a3524', .5), tuple(mix(f, '#2a1d16', .5) for f in floor)
    wash(c, mix(wallc, '#6d4a2e', .25), wallc, 0, horizon)
    for _ in range(14):
        c.blob(c.rng.uniform(0, c.w), c.rng.uniform(80, horizon), c.rng.uniform(120, 260), c.rng.uniform(30, 70), c.rng.choice([mix(wallc, '#fff3d4', .16), mix(wallc, '#6d4a2e', .16)]), .3, 30)
    for _ in range(26):
        x, y = c.rng.uniform(0, c.w), c.rng.uniform(110, horizon - 30)
        c.line([(x, y), (x + 46, y + 1)], [.5, 2], mix(wallc, INK, .4), .35)
        c.line([(x + 46, y), (x + 46, y + 20)], [2, .5], mix(wallc, INK, .4), .35)
    wash(c, floor[0], floor[1], horizon, c.h)
    c.line([(0, horizon), (c.w, horizon)], [2.6, 2.6], INK, .7)
    specks(c, 0, horizon + 10, c.w, c.h, 110, [mix(floor[1], INK, .3), mix(floor[0], '#fff3d4', .4)])
    if beams:
        for x in range(60, c.w, 210):
            c.shape(c.smooth([(*q, 'c') for q in ((x, 58), (x + 50, 58), (x + 46, -8), (x + 4, -8))]), WOOD, depth=(-6, -6), blur=5, outline=2.6)
        c.shape(c.smooth([(*q, 'c') for q in ((-10, 26), (c.w + 10, 26), (c.w + 10, -10), (-10, -10))]), WOOD, depth=(-3, -8), blur=5, outline=2.6)
    if window:
        x, y = window
        d = c.smooth([(x - 74, y + 96, 'c'), (x - 74, y - 40), (x, y - 92), (x + 74, y - 40), (x + 74, y + 96, 'c')])
        c.shape(d, ('#29385a', '#17223c', '#4b5c80') if night else ('#bfd9dc', '#8db4bb', '#e9f3ea'), depth=(-10, -8), outline=3.4)
        if night:
            with c.clip(d):
                for _ in range(12):
                    c.blob(x + c.rng.uniform(-70, 70), y + c.rng.uniform(-80, 90), 2, 2, '#fdf3d0', 1, 0)
        c.shape(c.smooth([(*q, 'c') for q in ((x - 92, y + 114), (x + 92, y + 114), (x + 92, y + 94), (x - 92, y + 94))]), tones(wallc), depth=(-4, -5), blur=4, outline=2.6)
    if door:
        c.shape(c.smooth([(door - 84, horizon + 6, 'c'), (door - 84, 330), (door, 262), (door + 84, 330), (door + 84, horizon + 6, 'c')]), ('#26334a', '#141d30', '#43536f') if night else ('#e5d8b4', '#c4b184', '#fbf4dd'), depth=(-10, -8), outline=3.4)
    if shelf:
        c.shape(c.smooth([(*q, 'c') for q in ((90, 330), (330, 330), (330, 312), (90, 312))]), WOOD, depth=(-3, -5), blur=3, outline=2.4)
        jar(c, 135, 312, .32); jar(c, 215, 312, .26, '#9d7a55'); bowl(c, 285, 312, .5)


def modern(c, wallc='#e8dcc0', floor=('#c79a68', '#a1744a'), horizon=640, window=(300, 270), board=False, shelf=True):
    """A plain present-day room."""
    wash(c, mix(wallc, '#ffffff', .1), wallc, 0, horizon)
    wash(c, floor[0], floor[1], horizon, c.h)
    c.shape(c.smooth([(*q, 'c') for q in ((-10, horizon + 4), (c.w + 10, horizon + 4), (c.w + 10, horizon - 26), (-10, horizon - 26))]), tones('#f3ead6', .3), depth=(-3, -6), blur=4, outline=2)
    for i in range(-8, 26):
        c.line([(c.w / 2 + (i - 8) * 92, horizon + 4), (c.w / 2 + (i - 8) * 260, c.h)], [1, 2], INK, .22)
    if window:
        x, y = window
        c.shape(c.smooth([(*q, 'c') for q in ((x - 150, y + 130), (x + 150, y + 130), (x + 150, y - 140), (x - 150, y - 140))]), tones('#f7efdc', .3), outline=2.8)
        d = c.smooth([(*q, 'c') for q in ((x - 132, y + 112), (x + 132, y + 112), (x + 132, y - 122), (x - 132, y - 122))])
        c.shape(d, ('#c3dfe4', '#9cc3cb', '#eef7ef'), outline=2.2)
        with c.clip(d):
            c.blob(x - 60, y + 110, 120, 60, '#8fa35f', .9, 3); c.blob(x + 90, y + 104, 90, 74, '#7a9152', .9, 3); c.blob(x + 20, y - 60, 60, 12, '#ffffff', .8, 6)
        c.line([(x, y - 122), (x, y + 112)], [7, 7], '#f7efdc'); c.line([(x - 132, y - 6), (x + 132, y - 6)], [7, 7], '#f7efdc')
    if board:
        c.shape(c.smooth([(*q, 'c') for q in ((board - 200, 420), (board + 200, 420), (board + 200, 170), (board - 200, 170))]), ('#f8f4e8', '#d8d0bc', '#ffffff'), outline=5)
    if shelf:
        bookshelf(c, 1290, horizon + 14)


def bookshelf(c, x, y, k=1.0):
    with c.push(x, y, k):
        c.shape(c.smooth([(*q, 'c') for q in ((-120, 0), (120, 0), (120, -250), (-120, -250))]), WOOD, outline=3)
        for yy in (-12, -92, -172):
            c.fill(c.smooth([(*q, 'c') for q in ((-108, yy), (108, yy), (108, yy - 66), (-108, yy - 66))]), WOOD[1])
            a = -104
            while a < 90:
                w, h = c.rng.uniform(11, 20), c.rng.uniform(40, 60)
                c.shape(c.smooth([(*q, 'c') for q in ((a, yy), (a + w, yy), (a + w, yy - h), (a, yy - h))]), tones(c.rng.choice(['#6f8f86', '#b66c4b', '#d4a356', '#5b6f8a', '#8c9a5c', '#e2d3ac'])), depth=(-3, -2), blur=2, outline=1.6)
                a += w + 1


# ---------------------------------------------------------------- furniture, vessels and other props
def box(c, pts, tone, **kw):
    c.shape(c.smooth([(*q, 'c') for q in pts]), tone, **kw)


def jar(c, x, y, k=1.0, color='#b8693f', handles=True):
    with c.push(x, y, k):
        t = tones(color)
        c.blob(6, 0, 56, 9, '#4a3018', .3, 5)
        if handles:
            for s in (-1, 1):
                c.shape(c.ribbon([(s * 24, -146), (s * 62, -138), (s * 54, -98)], [11, 11, 11]), t, depth=(-3, -2), blur=2, outline=2.4)
        c.shape(c.smooth([(-26, -176), (-22, -150), (-56, -108), (-60, -62), (-38, -14), (-26, 0, 'c'), (26, 0, 'c'), (38, -14), (60, -62), (56, -108), (22, -150), (26, -176)]), t, depth=(-16, -6), blur=8, outline=2.8)
        c.shape(c.smooth([(-32, -176), (0, -168), (32, -176), (0, -184)]), (t[1], t[1], t[0]), outline=2.4)
        c.line([(-55, -92), (0, -80), (55, -92)], [2, 4, 2], t[1], .7)


def bowl(c, x, y, k=1.0, color='#a9764c', filled=None):
    with c.push(x, y, k):
        c.shape(c.smooth([(-52, -40, 'c'), (-42, -12), (-18, 0), (18, 0), (42, -12), (52, -40, 'c')]), tones(color), depth=(-8, -5), blur=5, outline=2.6)
        c.shape(c.smooth([(-52, -40), (0, -30), (52, -40), (0, -50)]), tones(filled or mix(color, '#2b170c', .4)), depth=(-3, -3), blur=3, outline=2.2)


def cup(c, x, y, k=1.0, filled='#6d2430'):
    with c.push(x, y, k):
        c.shape(c.smooth([(-24, -52, 'c'), (-20, -14), (-14, 0), (14, 0), (20, -14), (24, -52, 'c')]), tones('#a9764c'), depth=(-6, -3), blur=4, outline=2.4)
        c.shape(c.smooth([(-24, -52), (0, -46), (24, -52), (0, -58)]), tones(filled), depth=(-2, -2), blur=2, outline=2)


def bread(c, x, y, k=1.0, flat=False):
    with c.push(x, y, k):
        if flat:  # unleavened: a thin round cake, browned in spots
            c.shape(c.smooth([(54 * math.cos(a * math.pi / 7), -9 + 13 * math.sin(a * math.pi / 7)) for a in range(14)]), tones('#d9b070'), depth=(-5, -5), blur=4, outline=2.2)
            for a, b, r in ((-26, -12, 6), (4, -5, 7), (28, -13, 5), (-6, -16, 4), (18, -3, 4), (-36, -6, 4)):
                c.blob(a, b, r, r * .45, '#8a5626', .55, 1.5)
            return
        h = 34
        c.shape(c.smooth([(-46, -6), (-38, -h), (0, -h - 9), (38, -h), (46, -6), (0, 3)]), tones('#cf9a56'), depth=(-8, -6), blur=5, outline=2.4)
        for a in (-18, 0, 18):
            c.line([(a - 4, -h + 2), (a + 4, -h + 10)], [1, 2.6], '#8a5626', .7)


def basket(c, x, y, k=1.0, fill=None):
    with c.push(x, y, k):
        t = tones('#b98a52')
        c.blob(6, 0, 78, 9, '#4a3018', .3, 5)
        if fill:
            fill(c)
        d = c.smooth([(-76, -62, 'c'), (-62, -16), (-46, 0), (46, 0), (62, -16), (76, -62, 'c'), (0, -54)])
        c.shape(d, t, depth=(-12, -6), blur=7, outline=2.8)
        with c.clip(d):
            for r in range(5):
                for i in range(12):
                    a = -76 + i * 14 + (7 if r % 2 else 0)
                    c.line([(a, -50 + r * 11), (a + 6, -45 + r * 11), (a + 12, -50 + r * 11)], [.8, 3, .8], t[1], .7)
        c.shape(c.ribbon([(-76, -62), (0, -52), (76, -62)], [9, 10, 9]), t, depth=(-2, -3), blur=2, outline=2)


def loaves(n=5, fish=0):
    def fill(c):
        for i in sorted(range(n), key=lambda v: -(v % 2)):  # the odd ones lie behind and higher: every loaf can be counted
            bread(c, -46 + i * 92 / max(1, n - 1), -50 - (i % 2) * 24, .6)
        for i in range(fish):
            fishy(c, -30 + i * 58, -106 + i * 4, .52, ('#8fa3a6', '#9fb0a0')[i % 2], bool(i))
    return fill


def fishy(c, x, y, k=1.0, color='#8fa3a6', flip=False):
    with c.push(x, y, k, flip=flip):
        c.shape(c.smooth([(-60, 0), (-34, -20), (10, -20), (44, -5), (66, -22, 'c'), (62, 0), (66, 22, 'c'), (44, 5), (10, 20), (-34, 18)]), tones(color), depth=(-5, -7), blur=5, outline=2.4)
        c.blob(-42, -4, 3.4, 3.4, '#1c0e07', 1, 0)
        c.line([(-28, -14), (-22, 0), (-28, 14)], [.6, 2, .6], INK, .7)


def table(c, x, y, w=520, h=150, k=1.0, cloth=None, low=False):
    """Table with its front feet on y; its top at y - h."""
    with c.push(x, y, k):
        c.blob(0, 2, w * .55, 12, '#4a3018', .3, 8)
        for a in (-w / 2 + 34, w / 2 - 34):
            box(c, ((a - 13, 0), (a + 13, 0), (a + 15, -h + 10), (a - 15, -h + 10)), WOOD, depth=(-5, -3), blur=4, outline=2.6)
        box(c, ((-w / 2, -h), (w / 2, -h), (w / 2 - 44, -h - 46), (-w / 2 + 44, -h - 46)), tones('#a87546'), depth=(-10, -8), outline=2.8)
        box(c, ((-w / 2, -h + 22), (w / 2, -h + 22), (w / 2, -h), (-w / 2, -h)), WOOD, depth=(-4, -5), blur=4, outline=2.8)
        if cloth:
            t = tones(cloth)
            c.shape(c.smooth([(-w / 2 + 70, -h - 46, 'c'), (w / 2 - 70, -h - 46, 'c'), (w / 2 - 34, -h, 'c'), (w / 2 - 40, -h + 74, 'c'), (0, -h + 84), (-w / 2 + 40, -h + 74, 'c'), (-w / 2 + 34, -h, 'c')]), t, folds=[([(q, -h), (q * 1.02, -h + 74)], 12) for q in (-w * .3, -w * .1, w * .12, w * .3)])


def seat(c, x, y, k=1.0, kind='rock', w=170, h=226, color='#b7a58a'):
    """Something to sit on under a seated person (their x, y and scale); the person's back is to the right."""
    with c.push(x, y, k):
        if kind == 'rock':
            c.shape(c.smooth([(-84, 0), (-90, -90), (-76, -190), (-20, -222), (70, -224), (132, -190), (152, -80), (146, 0)]), tones(color), depth=(-18, -12), blur=12, outline=3)
            c.line([(90, -216), (80, -140), (110, -80)], [.6, 2.4, .5], INK, .6)
        elif kind in ('stool', 'bench'):
            r = 118 if kind == 'stool' else w
            for a in (-60, r - 22):
                box(c, ((a, 0), (a + 22, 0), (a + 20, -150), (a + 2, -150)), WOOD, depth=(-5, -3), blur=4, outline=2.6)
            box(c, ((-84, -146), (r, -146), (r, -176), (-84, -176)), WOOD, depth=(-4, -6), blur=5, outline=2.8)
        elif kind == 'throne':
            t = tones('#b98a3f')
            box(c, ((96, 0), (170, 0), (182, -700), (104, -700)), t, outline=3)
            c.shape(c.smooth([(100, -690), (142, -740), (186, -690)]), t, outline=3)
            box(c, ((-92, 0), (150, 0), (150, -176), (-92, -176)), t, outline=3)
            box(c, ((-96, -168), (150, -168), (150, -196), (-96, -196)), tones('#8c3b34'), depth=(-4, -6), blur=5, outline=2.6)
        elif kind == 'chair':
            t = tones(color)
            for a in (-66, 96):
                c.shape(c.ribbon([(a + 6, -160), (a, 0)], [15, 12]), t, depth=(-4, -2), blur=3, outline=2.4)
            box(c, ((-80, -146), (120, -146), (120, -172), (-80, -172)), t, depth=(-4, -6), blur=5, outline=2.6)
            c.shape(c.ribbon([(112, -150), (124, -300), (134, -440)], [16, 16, 16]), t, depth=(-4, -3), blur=3, outline=2.6)
            c.shape(c.smooth([(84, -300), (96, -450), (146, -452), (138, -300)]), t, depth=(-6, -5), blur=5, outline=2.6)


def bible(c, x, y, k=1.0, rot=0, open_=True, color='#6d3b2a'):
    with c.push(x, y, k, rot):
        if open_:
            c.shape(c.smooth([(-74, -34, 'c'), (0, -22), (74, -34, 'c'), (80, 26, 'c'), (0, 36), (-80, 26, 'c')]), tones(color), depth=(-4, -4), blur=3, outline=2.6)
            for s in (-1, 1):
                c.shape(c.smooth([(0, -28, 'c'), (s * 34, -46), (s * 68, -40, 'c'), (s * 72, 16, 'c'), (s * 36, 12), (0, 28, 'c')]), ('#fbf3dc', '#d9c69a', '#ffffff'), depth=(-5, -3), blur=5, outline=2.2)
                for i in range(6):
                    c.line([(s * 12, -26 + i * 8), (s * 36, -33 + i * 8), (s * 60, -30 + i * 8)], [1.2, 1.2, 1.2], '#8a7a62', .6)
        else:
            box(c, ((-44, 30), (44, 30), (44, -58), (-44, -58)), tones(color), depth=(-7, -5), blur=5, outline=2.6)
            c.line([(-34, 30), (-34, -58)], [2, 2], INK, .5)


def scroll(c, x, y, k=1.0, rot=0, w=150, h=100):
    with c.push(x, y, k, rot):
        d = c.smooth([(-w / 2, -h / 2, 'c'), (0, -h / 2 + 8), (w / 2, -h / 2, 'c'), (w / 2, h / 2, 'c'), (0, h / 2 + 8), (-w / 2, h / 2, 'c')])
        c.shape(d, ('#f0dfb6', '#c5a56d', '#fff7de'), depth=(-8, -6), blur=8, outline=2.6)
        for i in range(5):
            c.line([(-w / 2 + 18, -h / 2 + 20 + i * h / 6.4), (0, -h / 2 + 26 + i * h / 6.4), (w / 2 - 18, -h / 2 + 20 + i * h / 6.4)], [1.4, 1.4, 1.4], '#8a7450', .5)
        for s in (-1, 1):
            c.shape(c.ribbon([(s * w / 2, -h / 2 - 16), (s * w / 2, h / 2 + 16)], [15, 15]), WOOD, depth=(-4, -2), blur=3, outline=2.4)
            c.shape(c.ribbon([(s * w / 2, -h / 2 + 2), (s * w / 2, h / 2 - 2)], [22, 22]), ('#e6cf9c', '#b08d55', '#fff3d0'), depth=(-5, -2), blur=4, outline=2.2)


def fire(c, x, y, k=1.0, logs=True):
    with c.push(x, y, k):
        c.blob(0, -50, 130, 110, '#ffcf6a', .35, 30)
        if logs:
            for a, b in (((-62, -4), (50, -26)), ((62, -4), (-50, -26)), ((-40, 4), (44, 2))):
                c.shape(c.ribbon([a, b], [18, 16]), WOOD, depth=(-4, -3), blur=3, outline=2.4)
        for pts, col in (([(-46, -12), (-58, -60), (-30, -96), (-22, -148, 'c'), (4, -104), (22, -132, 'c'), (34, -84), (52, -50), (40, -12), (0, -4)], '#e2762f'),
                         ([(-28, -12), (-34, -48), (-12, -76), (-4, -108, 'c'), (14, -70), (32, -44), (24, -12), (0, -6)], '#f6b443'), ([(-14, -12), (-14, -36), (2, -62, 'c'), (14, -34), (12, -12)], '#fff0a8')):
            c.fill(c.smooth(pts), col, .96, 1)


def altar(c, x, y, k=1.0, burning=False, stones=True):
    with c.push(x, y, k):
        c.blob(0, 2, 170, 14, '#4a3018', .3, 8)
        r = c.rng
        for row, (yy, n, w) in enumerate(((0, 4, 300), (-48, 4, 280), (-96, 3, 264))):
            for i in range(n):
                a = -w / 2 + w / n * i
                q = w / n
                c.shape(c.smooth([(a + 3, yy - 2), (a + 2, yy - 44), (a + q * .5, yy - 50 + r.uniform(-3, 3)), (a + q - 2, yy - 44), (a + q - 3, yy - 2), (a + q * .5, yy + 1)]), tones(r.choice(['#b7a58a', '#a8957a', '#c4b294'])), depth=(-9, -7), blur=6, outline=2.8)
        for a in (-90, -30, 30, 90):
            c.shape(c.ribbon([(a - 50, -146), (a + 50, -154)], [18, 18]), WOOD, depth=(-4, -3), blur=3, outline=2.4)
    if burning:
        fire(c, x, y - 146 * k, 1.3 * k, False)


def lamp(c, x, y, k=1.0, glow=True):
    with c.push(x, y, k):
        if glow:
            c.blob(-46, -52, 120, 110, '#ffd981', .45, 34)
        c.shape(c.smooth([(-50, -22, 'c'), (-24, -32), (20, -34), (44, -20), (38, -4), (0, 0), (-30, -6)]), tones('#b8693f'), depth=(-6, -5), blur=4, outline=2.4)
        c.shape(c.ribbon([(40, -24), (62, -30), (48, -8)], [8, 8, 8]), tones('#b8693f'), depth=(-2, -2), blur=2, outline=2)
        c.fill(c.smooth([(-52, -24), (-60, -40), (-50, -64, 'c'), (-40, -40)]), '#f8b53f'); c.fill(c.smooth([(-52, -26), (-55, -38), (-50, -50, 'c'), (-45, -38)]), '#fff3b0')


def tent(c, x, y, k=1.0, color='#7d6149', flip=False):
    with c.push(x, y, k, flip=flip):
        t = tones(color)
        c.blob(0, 2, 300, 16, '#4a3018', .3, 8)
        c.fill(c.smooth([(*q, 'c') for q in ((-256, 0), (-150, -208), (30, -248), (186, -204), (290, 0))]), t[1])
        c.shape(c.smooth([(*q, 'c') for q in ((-260, 0), (-150, -210), (30, -250), (20, 0))]), (t[1], mix(t[1], INK, .4), t[0]), outline=3)
        c.shape(c.smooth([(-150, -210, 'c'), (30, -250, 'c'), (190, -206, 'c'), (300, 0, 'c'), (160, 8), (20, 0, 'c'), (10, -120)]), t, folds=[([(30, -240), (90, -120), (130, 0)], 16), ([(150, -210), (200, -110), (230, 0)], 14), ([(30, -240), (40, -110), (60, 0)], 12)], outline=3)
        c.fill(c.smooth([(-196, 0, 'c'), (-128, -170), (-60, 0, 'c')]), '#2f2018', .9)
        for a, b in (((-150, -210), (-330, 10)), ((190, -206), (370, 10))):
            c.line([a, b], [3, 3], '#b99a68')




def boat(c, x, y, k=1.0, sail=True, flip=False, rot=0):
    """Fishing boat; its waterline at y. People stand at y - 40 k behind `boat_front`."""
    with c.push(x, y, k, rot, flip=flip):
        if sail:
            c.shape(c.ribbon([(20, -30), (24, -420)], [15, 11]), WOOD, depth=(-4, -2), blur=3, outline=2.6)
            c.shape(c.ribbon([(-150, -392), (190, -412)], [10, 10]), WOOD, depth=(-3, -3), blur=2, outline=2.4)
            c.shape(c.smooth([(-146, -386, 'c'), (184, -406, 'c'), (214, -250), (176, -128, 'c'), (20, -108), (-140, -132, 'c'), (-112, -260)]), ('#ead9b4', '#b89a68', '#fff8e4'), folds=[([(-60, -384), (-40, -260), (-64, -124)], 14), ([(60, -390), (90, -260), (60, -116)], 16), ([(130, -396), (164, -260), (130, -124)], 12)], outline=3)
        c.shape(c.smooth([(-300, -92, 'c'), (0, -46), (300, -100, 'c'), (260, -60), (-250, -54)]), (WOOD[1], '#2b180c', WOOD[0]), outline=2.8)


def boat_front(c, x, y, k=1.0, flip=False, rot=0):
    with c.push(x, y, k, rot, flip=flip):
        d = c.smooth([(-306, -96, 'c'), (-150, -46), (0, -34), (150, -48), (306, -106, 'c'), (276, -24), (210, 34), (0, 52), (-214, 34), (-284, -26)])
        c.shape(d, tones('#9a6a40'), depth=(-10, -18), blur=12, outline=3.2)
        with c.clip(d):
            for o in (22, 46, 70):
                c.line([(-306, -96 + o), (-150, -46 + o), (0, -34 + o), (150, -48 + o), (306, -106 + o)], [2, 2.6, 2.6, 2.6, 2], INK, .55)
        c.shape(c.ribbon([(-308, -98), (-150, -48), (0, -36), (150, -50), (308, -108)], [13, 13, 13, 13, 13]), tones('#b98455'), depth=(-3, -4), blur=3, outline=2.6)
        for a in range(-280, 300, 66):
            c.line([(a, 46 - abs(a) * .1), (a + 34, 38 - abs(a) * .1), (a + 66, 46 - abs(a) * .1)], [1, 7, 1], '#e6f3f0', .85)


def cross(c, x, y, k=1.0):
    with c.push(x, y, k):
        for pts in (((-15, 0), (15, 0), (14, -420), (-14, -420)), ((-140, -300), (140, -300), (140, -330), (-140, -330))):
            box(c, pts, WOOD, depth=(-6, -4), blur=5, outline=2.8)
        c.line([(-4, -10), (-2, -290)], [1.6, 1.6], WOOD[1], .8); c.line([(-130, -314), (130, -316)], [1.6, 1.6], WOOD[1], .8)


def tomb(c, x, y, k=1.0, open_=True, color='#bfa983', flip=False):
    """Rock-cut tomb; with the round stone rolled aside when open."""
    with c.push(x, y, k, flip=flip):
        t = tones(color)
        c.shape(c.smooth([(-420, 10), (-430, -160), (-330, -330), (-140, -430), (90, -440), (300, -350), (430, -170), (440, 10)]), t, depth=(-26, -20), blur=20, outline=3.2)
        for p in ([(-300, -300), (-250, -200), (-280, -80)], [(200, -380), (240, -260), (220, -160)], [(330, -240), (310, -140), (350, -50)], [(-120, -416), (-90, -350), (-130, -300)]):
            c.line(p, [.6, 4, .6], INK, .55); c.line([(a + 7, b + 2) for a, b in p], [1, 9, 1], t[2], .5, 3)
        d = c.smooth([(-104, 6, 'c'), (-108, -150), (-60, -232), (20, -240), (84, -170), (88, 6, 'c')])
        c.shape(d, ('#4a382b', '#1f140d', '#6e5641'), depth=(-20, -14), blur=14, outline=3.4)
        if open_:
            c.shape(c.smooth([(-60, -26, 'c'), (66, -26, 'c'), (66, -56, 'c'), (-60, -56, 'c')]), tones('#93806a'), outline=2.4)
            c.shape(c.smooth([(-46, -56), (-30, -70), (10, -66), (44, -74), (56, -56), (0, -50)]), ('#f3ead2', '#b9a987', '#ffffff'), depth=(-5, -4), blur=4, outline=2)
        sx = 196 if open_ else -8
        c.blob(sx + 8, 8, 130, 14, '#4a3018', .35, 8)
        c.blob(sx, -118, 124, 124, INK, 1, 0)
        c.shape(c.smooth([(sx + 120 * math.cos(a), -118 + 120 * math.sin(a)) for a in (i * math.pi / 6 for i in range(12))]), tones(mix(color, '#8d8374', .4)), depth=(-24, -16), blur=16, outline=0)
        c.line([(sx - 50, -160), (sx - 10, -120), (sx - 30, -70)], [.6, 3, .6], INK, .5)


def rainbow(c, x, y, r, w=16, opacity=.6):
    for i, col in enumerate(['#d9655a', '#e79a55', '#ecd06d', '#8fb878', '#6fa5b8', '#7f7cab']):
        c.add(f'<path d="M{x - r + i * w} {y}A{r - i * w} {r - i * w} 0 0 1 {x + r - i * w} {y}" fill="none" stroke="{col}" stroke-width="{w + 1}" opacity="{opacity}" {c.blur(3)}/>')


def wheat(c, x0, x1, y, k=1.0, n=60):
    for i in sorted((c.rng.uniform(-24, 24), c.rng.uniform(x0, x1)) for _ in range(n)):
        x, yy = i[1], y + i[0] * k
        h, b = c.rng.uniform(90, 130) * k, c.rng.uniform(-14, 14) * k
        c.line([(x, yy), (x + b * .3, yy - h * .6), (x + b, yy - h)], [3.2 * k, 2.6 * k, 1.6 * k], c.rng.choice(['#b98d3e', '#d3ab55', '#9d7430']))
        c.line([(x + b, yy - h + 4), (x + b * 1.2, yy - h - 16 * k), (x + b * 1.7, yy - h - 34 * k)], [3 * k, 11 * k, 2 * k], c.rng.choice(['#d9ac4f', '#e5c06a', '#c39239']))


# ---------------------------------------------------------------- animals: facing left, the ground at y
def beast(c, x, y, k=1.0, kind='donkey', flip=False, look=None):
    """Four-legged animals from one construction: far legs, tail, body, near legs, neck and head."""
    spec = {'donkey': dict(col='#9a8a7a', body=[(-120, -190), (-60, -212), (40, -204), (112, -196), (124, -150), (96, -112), (0, -100), (-96, -112), (-130, -150)], leg=(20, 13), hoof='#3b2a20', neck=[(-96, -170), (-138, -226), (-164, -268)], nw=[72, 54, 44]),
            'camel': dict(col='#c79b62', body=[(-120, -250), (-50, -276), (0, -350), (44, -346), (76, -280), (124, -250), (128, -200), (90, -166), (0, -156), (-90, -166), (-130, -206)], leg=(22, 14), hoof='#7c5a34', neck=[(-104, -216), (-170, -210), (-196, -290), (-196, -350)], nw=[74, 52, 38, 34]),
            'lion': dict(col='#cf9f58', body=[(-120, -170), (-40, -186), (60, -176), (124, -164), (136, -116), (100, -78), (0, -72), (-100, -78), (-130, -120)], leg=(28, 24), hoof=None, neck=[(-96, -146), (-140, -172)], nw=[80, 70]),
            'ox': dict(col='#a56f45', body=[(-130, -210), (-70, -224), (40, -212), (128, -212), (138, -150), (104, -100), (0, -92), (-100, -100), (-140, -150)], leg=(26, 17), hoof='#2f2018', neck=[(-104, -170), (-160, -196)], nw=[92, 70]),
            'horse': dict(col='#8a5a38', body=[(-130, -238), (-60, -254), (40, -246), (124, -250), (138, -196), (104, -146), (0, -136), (-104, -146), (-140, -190)], leg=(24, 14), hoof='#2f2018', neck=[(-104, -206), (-152, -280), (-178, -330)], nw=[92, 64, 46]),
            'ram': dict(col='#e6d9bd', body=[(-90, -130), (-40, -146), (40, -142), (92, -130), (98, -92), (70, -62), (0, -56), (-72, -62), (-98, -94)], leg=(15, 11), hoof='#3b2a20', neck=[(-78, -112), (-108, -140)], nw=[52, 40])}[kind]
    t = tones(spec['col'])
    with c.push(x, y, k, flip=flip):
        r = c.rng
        body = spec['body']
        base = max(p[1] for p in body)
        width = max(p[0] for p in body)
        c.blob(6, 2, width * 1.2, 12, '#4a3018', .3, 7)
        (a, b) = spec['leg']

        def leg(px, far):
            tone = t if not far else (mix(t[0], t[1], .5), t[1], t[0])
            foot = -4 if not far else -14
            c.shape(c.ribbon([(px, base - 40), (px + 5, base * .5), (px - 1, foot)], [a * 2.1, a, b]), tone, depth=(-5, -3), blur=4, outline=2.6)
            if spec['hoof']:
                box(c, ((px - b * .7 - 2, foot + 6), (px + b * .6, foot + 6), (px + b * .45, foot - 8), (px - b * .5, foot - 8)), tones(spec['hoof']), depth=(-2, -2), blur=2, outline=2)
            else:
                c.shape(c.smooth([(px - 24, foot + 5), (px - 20, foot - 12), (px + 6, foot - 14), (px + 12, foot + 5)]), tone, depth=(-3, -3), blur=3, outline=2.4)
        for px in (-width * .52, width * .74):
            leg(px, True)
        if kind == 'lion':
            c.shape(c.ribbon([(120, -140), (170, -120), (176, -60), (200, -40)], [14, 12, 11, 10]), t, depth=(-3, -3), blur=3, outline=2.4)
            c.shape(c.smooth(bumpy([(192, -52), (216, -48), (222, -24), (200, -18), (186, -32)], 4, 12, r)), tones('#7a4a26'), outline=2.2)
        else:
            rump = min((p for p in body if p[0] > width * .9), key=lambda p: p[1])  # the tail grows out of the rump
            c.shape(c.ribbon([(rump[0] - 12, rump[1] + 14), (width + 18, rump[1] + 46), (width + 14, min(rump[1] + 92, base * .4) if kind == 'ram' else base * .55)], [14, 9, 14]), tones(mix(spec['col'], '#3b2a20', .35)), depth=(-3, -2), blur=3, outline=2.2)
        for px in (-width * .7, width * .54):
            leg(px, False)
        d = c.smooth(body) if kind != 'ram' else c.smooth(bumpy(body, 6, 18, r))
        c.shape(d, t, depth=(-14, -16), blur=12, outline=3)
        if kind == 'ram':
            with c.clip(d):
                for _ in range(50):
                    q, w = r.uniform(-90, 90), r.uniform(-140, -60)
                    c.line([(q - 6, w), (q, w - 6), (q + 6, w)], [.6, 2.6, .6], t[1], .55)
        n = spec['neck']
        nx, ny = n[-1]
        if kind == 'lion' and look == 'female':
            c.shape(c.smooth([(nx + 78, ny + 60), (nx + 66, ny + 6), (nx + 44, ny - 34), (nx, ny - 48), (nx - 44, ny - 30), (nx - 50, ny + 10), (nx - 20, ny + 44), (nx + 30, ny + 78)]), t, depth=(-9, -7), outline=2.6); c.blob(nx + 72, ny + 40, 34, 40, t[0], 1, 9)
        elif kind == 'lion':
            c.shape(c.smooth(bumpy([(nx + 66, ny + 74), (nx + 84, ny + 10), (nx + 60, ny - 56), (nx, ny - 84), (nx - 56, ny - 56), (nx - 66, ny + 6), (nx - 44, ny + 66), (nx + 10, ny + 98)], 9, 22, r)), tones('#8a5628'), depth=(-12, -9), outline=2.8)
        else:
            c.shape(c.ribbon(n, spec['nw']), t, depth=(-9, -6), blur=7, outline=2.8)
            c.blob(n[0][0] + 26, n[0][1] - 6, 34, 26, t[0], 1, 7)
        if kind == 'horse' or kind == 'donkey':
            c.line([(n[0][0] + 14, n[0][1] - 44), (n[1][0] + 24, n[1][1] - 16), (nx + 22, ny - 22)], [16, 15, 8], mix(spec['col'], '#2b1a10', .6))
        # head, muzzle to the left
        with c.push(nx, ny, {'camel': .92, 'lion': 1.08, 'ox': 1.1, 'ram': .74}.get(kind, 1)):
            if kind == 'lion':
                c.shape(c.smooth([(46, -30), (0, -48), (-40, -30), (-62, 0), (-60, 24), (-30, 36), (14, 34), (46, 10)]), t, depth=(-8, -6), blur=6, outline=2.6)
                c.fill(c.smooth([(-66, 0), (-52, -6), (-46, 4), (-56, 12)]), '#5a3526'); c.line([(-56, 12), (-48, 22), (-28, 20)], [1, 2.4, 1])
                for q in (-24, 18):
                    c.shape(c.smooth([(q - 9, -38), (q, -58), (q + 14, -50), (q + 10, -34)]), t, depth=(-3, -3), blur=3, outline=2.2)
            else:
                ears = {'donkey': 62, 'camel': 20, 'horse': 32, 'ox': 24 if look == 'calf' else 0}.get(kind, 0)
                if ears:
                    for q in (22, 4):
                        c.shape(c.smooth([(q - 8, -24), (q - 4, -26 - ears * .7), (q + 8, -26 - ears), (q + 15, -28 - ears * .5), (q + 10, -20)]), t, depth=(-4, -3), blur=3, outline=2.4)
                c.shape(c.smooth([(34, -20), (6, -36), (-26, -24), (-72, 12), (-90, 34), (-82, 54), (-56, 58), (-14, 38), (24, 32), (38, 8)]), t, depth=(-8, -6), blur=6, outline=2.8)
                c.blob(-74, 42, 20, 15, mix(t[0], '#fff3d4', .5) if kind != 'ram' else t[1], .7, 5)
                c.fill(c.smooth([(-82, 34), (-74, 30), (-70, 37), (-77, 41)]), '#3b2418'); c.line([(-80, 52), (-60, 50), (-44, 42)], [.6, 2.2, .6])
                if kind == 'ox' and look != 'calf':
                    for q in (-1, 1):
                        c.shape(c.ribbon([(8 + q * 8, -28), (12 + q * 34, -52), (8 + q * 30, -84)], [16, 13, 3]), tones('#e4d6b4'), depth=(-3, -3), blur=3, outline=2.4)
                if kind == 'ram' and look == 'female':
                    c.shape(c.smooth([(18, -22), (44, -20), (52, -4), (30, -4)]), t, depth=(-3, -3), blur=3, outline=2.2)
                elif kind == 'ram':
                    c.shape(c.ribbon([(6, -22), (30, -48), (62, -26), (54, 14), (24, 14), (30, -10)], [24, 23, 20, 15, 10, 4]), tones('#a98a5c'), depth=(-4, -4), blur=4, outline=2.6)
                    for q in range(6):
                        c.line([(24 + q * 7, -52 + abs(q - 2) * 5), (28 + q * 6, -30 + abs(q - 2) * 4)], [1, 1.6], INK, .5)
            c.blob(-14, -4, 6, 5.4, '#1c0e07', 1, 0); c.blob(-16, -6, 1.8, 1.8, '#ffffff', 1, 0)
            c.line([(-26, -8), (-14, -13), (-2, -6)], [.8, 2.6, .8])


def bird(c, x, y, k=1.0, color='#f2ece0', flip=False, flying=True):
    with c.push(x, y, k, flip=flip):
        t = tones(color)
        if flying:
            c.shape(c.smooth([(4, -6), (26, -62), (70, -92, 'c'), (62, -46), (36, -2)]), (mix(t[0], t[1], .4), t[1], t[0]), depth=(-4, -4), blur=4, outline=2.2)
        c.shape(c.smooth([(-58, -12), (-40, -26), (-18, -18), (30, -14), (58, -3), (86, -6, 'c'), (100, 2), (92, 7, 'c'), (100, 14), (88, 18, 'c'), (90, 27), (72, 22, 'c'), (50, 15), (10, 20), (-26, 10), (-42, -4)]), t, depth=(-6, -6), blur=5, outline=2.4)
        c.fill(c.smooth([(-58, -14, 'c'), (-74, -8, 'c'), (-57, -5, 'c')]), '#c98a3a'); c.blob(-46, -14, 2.6, 2.6, '#1c0e07', 1, 0)
        c.shape(c.smooth([(-6, -8), (-16, -60), (-2, -112, 'c'), (8, -100, 'c'), (16, -104), (20, -88, 'c'), (30, -88), (31, -70, 'c'), (40, -66), (38, -44, 'c'), (44, -36), (32, -4)] if flying else [(-8, -8), (20, -12), (72, 4, 'c'), (34, 14), (2, 10)]), t, depth=(-6, -4), blur=5, outline=2.4)
        for q in range(3):
            c.line([(4 + q * 8, -14), (6 + q * 8, -60 + q * 6)] if flying else [(10 + q * 12, -4), (30 + q * 12, 2)], [1, 1.8], INK, .45)


def tint(c, color='#5d6ea6', opacity=.6):
    """Evening or night light over everything drawn so far; lamps and fires are drawn after it."""
    if c.plain:
        return
    c.add(f'<rect width="{c.w}" height="{c.h}" fill="{color}" opacity="{opacity}" style="mix-blend-mode:multiply"/>')


def glow(c, x, y, r, color='#ffdf94', opacity=.5):
    if c.plain or getattr(c, 'card', False):
        return
    c.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}" opacity="{opacity}" style="mix-blend-mode:soft-light" {c.blur(r * .35)}/>')
    c.blob(x, y, r * .7, r * .6, color, opacity * .4, r * .3)


def baby(c, x, y, k=1.0, skin=('#c98f63', '#8d5233', '#efc29a'), flip=False, awake=False, lie=-76):
    """A newborn in swaddling clothes, lying with the head to the left (owner, 2026-12-29: it must never look like a
    caterpillar). The head lies in line with the body, in a hood of the same cloth; the folds run along the body, never
    across it. Drawn upright, crown up, then laid down by `lie` degrees."""
    cloth = ('#efe2c2', '#b59a6a', '#fffaf0')
    with c.push(x, y, k, flip=flip), c.push(-52, -26, 1, lie):
        hood = [(0, -39), (25, -31), (37, -8), (35, 14), (40, 34), (43, 60), (36, 92), (24, 122), (8, 138), (-10, 137), (-25, 120), (-37, 92), (-43, 60), (-40, 34), (-35, 14), (-37, -8), (-25, -31)]
        c.shape(c.smooth(hood), cloth, depth=(-8, -6), blur=7, outline=2.6)
        face = [(0, -28), (17, -23), (26, -8), (28, 7), (21, 20), (8, 27), (-8, 27), (-21, 20), (-28, 7), (-26, -8), (-17, -23)]
        d = c.smooth(face)
        c.shape(d, skin, depth=(-4, -4), blur=4, outline=2, paint=lambda: (c.blob(-16, 10, 7, 5, '#d06a55', .5, 3), c.blob(16, 10, 7, 5, '#d06a55', .5, 3), c.blob(0, -34, 30, 9, skin[1], .5, 4)))
        with c.clip(d):  # soft, thin hair at the crown
            c.fill(c.smooth([(-24, -36), (24, -36), (21, -18), (13, -21), (6, -16), (0, -21), (-7, -17), (-14, -21), (-22, -17)]), '#3f281c', .92)
        c.stroke(d, 2)
        for e in (-10.5, 10.5):
            if awake:
                c.blob(e, 1, 3.3, 4, '#1c0e07', 1, 0)
                c.blob(e - 1, -.6, 1.1, 1.2, '#ffffff', 1, 0)
                c.line([(e - 5, -2), (e, -4.6), (e + 5, -2)], [.5, 1.6, .5], '#2a140b')
            else:
                c.line([(e - 5.5, 1), (e, 4), (e + 5.5, 1)], [.6, 2, .6], '#2a140b')
            c.line([(e - 5, -9), (e, -11), (e + 5, -9.5)], [.4, 1.4, .4], '#3a241a', .8)
        c.line([(-2.6, 9), (0, 10.6), (2.6, 9)], [.5, 1.7, .5], skin[1])
        c.line([(-5.5, 16), (0, 19), (5.5, 16)], [.6, 2, .6], '#8a3a2c')
        # the cloth: one side is laid over the other under the chin and tucked in at the side
        under = c.smooth([(-34, 20, 'c'), (-17, 25), (0, 34), (16, 48), (12, 74), (-6, 96), (-34, 98, 'c'), (-42, 62)])
        c.shape(under, cloth, depth=(-6, -5), blur=5, outline=0)
        c.line([(-34, 20), (-17, 25), (0, 34), (16, 48)], [1.4, 2.4, 2.4, 1], INK, .9)
        over = c.smooth([(35, 19, 'c'), (18, 27), (0, 42), (-19, 64), (-39, 80, 'c'), (-34, 101), (-24, 121), (-9, 136), (8, 137), (24, 121), (36, 92), (42, 60), (40, 36)])
        c.shape(over, cloth, depth=(-8, -6), blur=6, outline=2.4, folds=[([(27, 36), (12, 66), (-2, 124)], 6), ([(34, 52), (28, 84), (10, 128)], 5), ([(2, 52), (-12, 80), (-14, 122)], 5)])


def slab_table(c, x0, x1, front, back, cloth=None, wood='#a87546'):
    """A table seen close, with a deep top: things stand on it, not on its edge."""
    d = (front - back) * .85
    if cloth:
        t = tones(cloth)
        c.shape(c.smooth([(x0 + 20, front - 4, 'c'), (x1 - 20, front - 4, 'c'), (x1 - 30, c.h + 20, 'c'), (x0 + 30, c.h + 20, 'c')]), t, depth=(-10, -10), outline=3, folds=[([(x0 + (x1 - x0) * q, front + 10), (x0 + (x1 - x0) * q * 1.01, c.h)], 18) for q in (.12, .3, .52, .71, .88)])
        box(c, ((x0, front), (x1, front), (x1 - d, back), (x0 + d, back)), t, depth=(-8, -10), outline=3)
    else:
        for x in (x0 + 60, x1 - 100):
            box(c, ((x, c.h + 20), (x + 40, c.h + 20), (x + 40, front), (x, front)), tones(mix(wood, '#2b170c', .25)), outline=3)
        box(c, ((x0, front + 34), (x1, front + 34), (x1, front - 2), (x0, front - 2)), tones(mix(wood, '#2b170c', .2)), depth=(-6, -6), outline=3)
        box(c, ((x0, front), (x1, front), (x1 - d, back), (x0 + d, back)), tones(wood), depth=(-10, -10), outline=3)
        for q in (.3, .62):
            yy = back + (front - back) * q; c.line([(x0 + d * (1 - q) + 20, yy), (x1 - d * (1 - q) - 20, yy)], [1.6, 1.6], INK, .3)


def plate(c, x, y, k=1.0, color='#f3ead2'):
    with c.push(x, y, k):
        for r, dy, t in ((1, 0, tones(color)), (.72, -2, tones(mix(color, '#b9a987', .18)))):
            c.shape(c.smooth([(74 * r * math.cos(a * math.pi / 8), dy + 19 * r * math.sin(a * math.pi / 8)) for a in range(16)]), t, depth=(-4, -4), blur=4, outline=2.2)


def net_heap(c, x, y, k=1.0):
    """A fishing net in a heap, with wooden floats along its rope."""
    with c.push(x, y, k):
        c.blob(0, 0, 200, 14, '#4a3018', .3, 8)
        d = c.smooth(bumpy([(-196, -8), (-160, -70), (-60, -112), (70, -104), (170, -60), (200, -6), (0, 10)], 6, 40, c.rng)); c.shape(d, tones('#c4a676'), depth=(-10, -14), outline=2.8)
        with c.clip(d):
            for i in range(-12, 14):
                c.line([(i * 24 - 60, -130), (i * 24 + 60, 20)], [2, 2], '#6b5230', .8); c.line([(i * 24 + 60, -130), (i * 24 - 60, 20)], [2, 2], '#6b5230', .8)
        rope = [(-190, -14), (-120, -52), (-30, -40), (60, -66), (140, -30), (190, -10)]; c.line(rope, [5, 5, 5], '#6d4a2e')
        for i in range(8):
            q = resample(rope, 17)[1 + i * 2]; c.shape(c.smooth([(q[0] + 14 * math.cos(a * math.pi / 4), q[1] + 9 * math.sin(a * math.pi / 4)) for a in range(8)]), tones('#d9b27c'), blur=2, depth=(-2, -2), outline=2)


def coals(c, x, y, k=1.0):
    """A fire of coals, low and red (John 21:9)."""
    with c.push(x, y, k):
        c.blob(0, -4, 126, 22, '#3a2a22', .75, 7); c.blob(0, -14, 96, 17, '#ff7a2a', .95, 6); c.blob(0, -15, 60, 10, '#ffd36a', .9, 5)
        own = random.Random(9)
        for row, (n, w, yy) in enumerate(((7, 98, -24), (8, 108, -13), (7, 98, -1))):
            for i in range(n):
                q, w2, r = -w + 2 * w * i / (n - 1) + own.uniform(-6, 6), yy + own.uniform(-3, 3), own.uniform(9, 14)
                d = c.smooth([(q + r * own.uniform(.8, 1.15) * math.cos(b * math.pi / 3), w2 + r * .62 * own.uniform(.8, 1.2) * math.sin(b * math.pi / 3)) for b in range(6)])
                c.shape(d, tones(own.choice(('#3f332e', '#4d3a32', '#7a3a24', '#a8482a'))), depth=(-3, -2), blur=2, outline=1.4)
                c.line([(q - r * .5, w2 + 3), (q + r * .4, w2 + 5)], [1, 3], '#ff9a3c', .9)
        glow(c, 0, -24, 150, '#ffb45a', .55)


def vial(c, x, y, k=1.0, rot=0, color='#d9cba8'):
    """A small oil flask, its mouth up; turned with `rot`."""
    with c.push(x, y, k, rot):
        c.shape(c.smooth([(-9, -96, 'c'), (-9, -70), (-28, -44), (-30, -14), (-16, 0), (16, 0), (30, -14), (28, -44), (9, -70), (9, -96, 'c')]), tones(color), depth=(-5, -4), blur=4, outline=2.4); box(c, ((-14, -92), (14, -92), (14, -102), (-14, -102)), tones(mix(color, '#7a5a34', .4)), blur=2, outline=2)


def brass_altar(c, x, y, k=1.0, lit=True):
    """The altar of burnt offering: square, of brass, a horn on each corner, a grate and rings (Exodus 27:1-8)."""
    brass = ('#c98a3f', '#7a4a1c', '#f7d58a')
    with c.push(x, y, k):
        c.blob(0, 4, 170, 14, '#4a3018', .35, 8); box(c, ((-130, -150), (130, -150), (104, -186), (-104, -186)), ('#6b4a2a', '#3a2414', '#9c7348'), outline=3)
        if lit:
            for a in (-60, 0, 56):
                c.shape(c.ribbon([(a - 44, -160), (a + 44, -172)], [15, 14]), WOOD, blur=3, outline=2.4)
            fire(c, 0, -160, 1.1, False)
        for s in (-1, 1):
            c.shape(c.smooth([(s * 100, -180, 'c'), (s * 104, -206), (s * 118, -222, 'c'), (s * 116, -196), (s * 122, -178, 'c')]), brass, blur=3, outline=2.4)
        box(c, ((-134, 0), (134, 0), (134, -152), (-134, -152)), brass, depth=(-14, -10), outline=3.2)
        for i in range(-5, 6):
            c.line([(i * 22 - 11, -84), (i * 22 + 11, -30)], [3, 3], '#7a4a1c'); c.line([(i * 22 + 11, -84), (i * 22 - 11, -30)], [3, 3], '#7a4a1c')
        for yy in (-90, -26):
            c.line([(-132, yy), (132, yy)], [6, 6], '#7a4a1c')
        for s in (-1, 1):
            c.shape(c.smooth([(s * 134 - 15, -148, 'c'), (s * 134 - 9, -178), (s * 146, -196, 'c'), (s * 134 + 11, -172), (s * 134 + 9, -148, 'c')]), brass, blur=3, outline=2.6)
            c.shape(c.ribbon([(s * 150, 8), (s * 150, -70)], [9, 9]), WOOD, blur=2, outline=2)


def twelve_stones(c, x, y, k=1.0):
    """Elijah's altar: twelve stones, each to be counted (1 Kings 18:31), wood on top."""
    with c.push(x, y, k):
        for row, n in enumerate((5, 4, 3)):
            w = 300 / 5
            for i in range(n):
                a = (i - (n - 1) / 2) * w * 1.06; c.shape(c.smooth(bumpy([(a - w / 2, -4 - row * 58), (a - w / 2 + 2, -50 - row * 58), (a, -58 - row * 58), (a + w / 2 - 2, -50 - row * 58), (a + w / 2, -4 - row * 58), (a, 2 - row * 58)], 2, 30, c.rng)), tones(('#b7a58a', '#a8957a', '#c4b294')[(i + row) % 3]), depth=(-9, -8), blur=7, outline=2.8)
        for a, b in ((-80, 60), (-50, 90), (-96, 30)):
            c.shape(c.ribbon([(a, -176), (b, -192)], [18, 16]), WOOD, blur=3, outline=2.6)
