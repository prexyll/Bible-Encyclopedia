"""Posable storybook people drawn with the J09 v5 method.

A person is a dict (skin, hair, beard, clothes); a pose is the keyword arguments of `person()`. All people face the
picture's LEFT unless flip=True. So 'near' is the person's own LEFT arm and 'far' the RIGHT arm; flipped, near is the
RIGHT arm. `hand()` works out the thumb's side from the arm and from which side of the hand shows (HAND-RULES.md),
so a hand cannot come out as the other hand.
Body units: 900 tall, ground at y = 0, x = 0 between the feet. Arm angles: 0 hangs down, 90 points forward (left),
180 up, -90 back.
"""
import math

import hair as styles
import hand as jointed

from paint import INK, bumpy, lerp, mix, resample, tones

SKINS = {'olive': ('#c68a5c', '#8a4c2e', '#ecbb8c'), 'brown': ('#ad7048', '#6f3b22', '#d9a176'),
         'dark': ('#7f4c2f', '#472415', '#b07b55'), 'light': ('#d7a176', '#9c5f3d', '#f4cfa8'),
         'tan': ('#c98f63', '#8d5233', '#efc29a')}
HAIRS = {'black': ('#2e2019', '#140c08', '#6b5040'), 'brown': ('#4a2f1f', '#24140b', '#8a6244'),
         'grey': ('#9a9088', '#5d534c', '#d8d0c6'), 'white': ('#cfc7ba', '#8f8576', '#efe8db'), 'red': ('#7b4124', '#3f1d0e', '#b87647'),
         'pepper': ('#6e635b', '#38302b', '#b5aaa0')}
LEATHER = ('#80502d', '#43260f', '#b98455')
WOOD = ('#8a5e38', '#4e2f18', '#bb8d5d')


def turn(p, a, o=(0, 0)):
    r = math.radians(a)
    x, y = p[0] - o[0], p[1] - o[1]
    return (o[0] + x * math.cos(r) - y * math.sin(r), o[1] + x * math.sin(r) + y * math.cos(r))


def way(a, length):
    """A step of this length in the direction of an arm angle."""
    return -math.sin(math.radians(a)) * length, math.cos(math.radians(a)) * length


# ---------------------------------------------------------------- hands
def natural_side(near, ha):
    """Which side of the hand a relaxed arm shows, for a figure turned to picture-left (before mirroring).

    The near arm reaching forward or hanging shows its back, thumb up or inward; lifted out behind the body it shows the
    palm. The far arm reaching forward is seen from inside: the palm, thumb on top; hanging or crossing the chest: back.
    """
    ha = (ha + 180) % 360 - 180
    if near:
        return 'palm' if -180 <= ha < -55 else 'back'
    return 'palm' if ha > 50 or ha < -165 else 'back'


def check_hand(c, x, y, ha, fore, kind, which, side, size, seen_from_behind, along=False, laid=False):
    """HAND-RULES.md as a check: note every hand for the close-up sheet, with whatever is wrong with it."""
    left_of = (which == 'left') == (side == 'palm')
    dx, dy = way(ha, 1)
    thumb_y = -dx if left_of else dx  # picture-up is negative
    wrong = []
    if abs(dx) > .8 and thumb_y > 0 and kind != 'flat' and not laid:  # laid on a shoulder: the thumb is behind it, not drawn
        wrong.append('thumb underneath')
    if dy > .8 and side == 'back' and (dy if left_of else -dy) * (1 if which == 'left' else -1) > 0 and not seen_from_behind:
        wrong.append('thumb on the outside')
    turn_ = abs((ha - fore + 180) % 360 - 180)
    if turn_ > 60:
        wrong.append(f'wrist bent {turn_:.0f}')
    if along:
        wrong.append('closed along the pole')
    A, B, C, D, E, F = c.m[-1]
    mirrored = A * D - B * C < 0
    c.hands.append(dict(x=A * x + C * y + E, y=B * x + D * y + F, r=80 * size * math.hypot(A, B), side=side, kind=kind,
                        arm={'left': 'right', 'right': 'left'}[which] if mirrored else which, wrong=wrong, dx=(A * dx + C * dy) / math.hypot(A, B), dy=(B * dx + D * dy) / math.hypot(A, B)))


def hand(c, x, y, angle, kind, skin, arm, side, size=1.0, thumbless=False):
    jointed.hand(c, x, y, angle, kind, skin, arm, side, size, thumbless, mix)


# ---------------------------------------------------------------- head: 200 units, eye line y = 0, faces left
FACE1 = [(-28, -78), (-54, -50), (-60, -20), (-55, -3), (-59, 20), (-55, 46), (-46, 74), (-30, 94), (-8, 101), (14, 97),
         (40, 77), (61, 40), (69, 0), (62, -48), (32, -82)]
FACE0 = [(-38, -80), (-59, -48), (-65, -16), (-65, 4), (-63, 26), (-56, 52), (-42, 77), (-22, 96), (0, 101), (22, 96),
         (42, 77), (60, 40), (65, 4), (60, -48), (38, -80)]

SHAPES = {'oval': (1, 1, 1), 'round': (1.05, 1.13, .95), 'square': (1.01, 1.2, 1), 'long': (.97, .97, 1.08), 'heart': (1.04, .86, 1), 'wide': (1.06, 1.1, .99)}


def shaped(points, name, t):
    """The same head with another build below the eyes: (cheeks, jaw, length)."""
    cheek, jaw, long = SHAPES[name]
    out = []
    for x, y, *more in points:
        if y > 0:
            low, mid = min(1, max(0, (y - 34) / 40)), max(0, 1 - abs(y - 26) / 40)
            x = 4 * t + (x - 4 * t) * (1 + (cheek - 1) * mid + (jaw - 1) * low * (1 if y < 96 else .5))
            y *= 1 + (long - 1) * min(1, y / 60)
        out.append((x, y, *more))
    return out


def head(c, p, t=1.0, mood='calm', look=(0, 0), back=False):
    base, dark, light = skin = SKINS[p.get('skin', 'olive')]
    hair = HAIRS[p.get('hair', 'black')]
    style, gear, age = p.get('style', 'neat'), p.get('gear'), p.get('age', 30)
    child, woman = age < 13, p.get('woman')
    rng = c.rng
    own = p.get('face', {})
    build = own.get('shape', 'oval')

    def L(a, b):
        return a + (b - a) * t

    face = lerp(FACE0, FACE1, t)
    if child:  # rounder, softer jaw
        face = [(x * 1.02, y * (.93 if y > 0 else 1)) for x, y in face]
    elif not woman and p.get('jaw', 1) != 1:
        face = [(x * (p['jaw'] if y > 30 else 1), y) for x, y in face]
    elif woman:
        face = [(x * (.93 if y > 40 else 1), y * (.97 if y > 0 else 1)) for x, y in face]

    if back:
        d = c.smooth([(-66, 20), (-74, -30), (-60, -78), (-20, -104), (30, -104), (72, -78), (86, -28), (78, 30), (58, 72), (6, 84), (-44, 70)])
        if gear in ('veil', 'cloth'):
            tone = tones(p.get('gearcolor', '#eeddb8'))
            d = c.smooth([(-72, 20), (-78, -34), (-56, -88), (0, -114), (56, -100), (90, -50), (94, 30), (110, 130), (90, 196), (0, 206), (-86, 192), (-88, 100)])
            c.shape(d, tone, folds=[([(0, -104), (14, 20), (20, 190)], 14), ([(50, -90), (66, 40), (72, 180)], 12), ([(-40, -90), (-44, 40), (-50, 180)], 12)])
        else:
            low = 60
            if style in ('long', 'side', 'waves', 'braid', 'curls'):
                low = 150
                d = c.smooth([(-66, 20), (-74, -30), (-60, -78), (-20, -104), (30, -104), (72, -78), (86, -28), (88, 60), (92, 140), (50, 166), (6, 170), (-44, 162), (-78, 136), (-74, 60)])
            elif 'edge' in styles.STYLES.get(style, {}):
                d = c.smooth(bumpy([(-66, 20), (-74, -30), (-60, -78), (-20, -104), (30, -104), (72, -78), (86, -28), (78, 30), (58, 72), (6, 84), (-44, 70)], *styles.STYLES[style]['edge'], rng))
            c.shape(d, hair, depth=(-10, -7), blur=6)
            with c.clip(d):
                c.between([(-62, low), (-66, -30), (0, -96)], [(76, low), (80, -30), (10, -96)], 22, [1, 4, 1.5], [hair[2], hair[1], hair[0]], .5, 4)
        return

    # hair behind the head
    if gear not in ('veil', 'cloth', 'turban', 'helmet'):
        styles.behind(c, style, t, hair)

    if style in ('bald', 'receding'):  # the bare forehead shows the skull
        k = {-28: (-24, -92), 69: (76, 2), 62: (88, -42), 32: (44, -98)}
        if t > .4:
            face = [k.get(q[0], q) if q[1] < 5 and q[0] in k else q for q in FACE1]

    # face
    face = shaped(face, build, t)
    d = c.smooth(face)

    def paint():
        c.blob(L(62, 62), 20, 18, 60, dark, .5, 9, 8)
        c.blob(L(30, 34), 34, 19, 13, '#c4533c', .32 if not child else .42, 8)
        c.blob(L(-32, -47), 34, L(17, 9), 12, '#c4533c', .3 if not child else .4, 7)
        c.blob(L(0, -14), -42, 34, 14, light, .75, 9)
        c.blob(L(28, 26), 22, 16, 7, light, .5, 6)
        c.blob(L(-28, -39), 1, L(17, 13), 9, dark, .28, 5)
        c.blob(L(28, 9), 1, 19, 9, dark, .28, 5)
        c.blob(0, -74, 80, 18, dark, .55, 9)
        c.blob(L(0, -14), 90, 14, 6, light, .55, 5)
        c.blob(L(0, -10), 104, 40, 9, dark, .5, 6)

    c.shape(d, skin, depth=(-9, -5), blur=6, outline=3, paint=paint)
    if age >= 50:
        for y, o in ((-44, .5), (-33, .4)):
            c.line([(L(-26, -40), y + 2), (L(0, -14), y - 2), (L(26, 14), y + 1)], [.4, 1.6, .4], dark, o)
        c.line([(L(-22, -34), 46), (L(-28, -40), 56), (L(-27, -38), 66)], [.4, 1.7, .4], dark, .6)
        c.line([(L(22, -2), 44), (L(29, 9), 55), (L(29, 8), 68)], [.4, 2, .4], dark, .65)
        c.line([(L(12, -6), 17), (L(26, 10), 21), (L(40, 24), 16)], [.4, 1.6, .4], dark, .5)
        c.line([(L(46, 30), 2), (L(54, 38), -1)], [1.4, .3], dark, .6)
        c.line([(L(46, 30), 6), (L(54, 38), 9)], [1.4, .3], dark, .6)

    # eyes
    dx, dy = look
    size = 1.18 if child else 1.06 if woman else .94
    smile = mood in ('smile', 'joy')

    def eye(cx, cy, w, far):
        w *= size * own.get('eye', 1)
        h = w * (.5 if child or mood in ('fear', 'joy') else .43) * own.get('open', 1)
        cx += own.get('gap', 0) * (-1 if far else 1)
        up_ = own.get('slant', 0) * 1.6 * (1 if far else -1)  # the outer corner of each eye goes up
        if mood in ('shut', 'sleep', 'pray'):
            c.line([(cx - w / 2, cy + 1), (cx - w * .1, cy + h * .45), (cx + w / 2, cy)], [1.4, 3.6, 1.6], '#2a140b')
            c.line([(cx - w * .4, cy - h * .7), (cx, cy - h), (cx + w * .42, cy - h * .65)], [.4, 1.6, .4], dark, .7)
            return
        top = [(cx - w / 2, cy + 1 - up_), (cx - w * .22, cy - h * .68 - up_ * .5), (cx + w * .2, cy - h * .7 + up_ * .5), (cx + w / 2, cy + up_)]
        low = [(cx + w * .2, cy + h * .5), (cx - w * .22, cy + h * .5)]
        d = c.smooth([(*top[0], 'c'), top[1], top[2], (*top[3], 'c'), *low])
        c.fill(d, '#fbf4e6')
        with c.clip(d):
            ix, iy, r = cx - w * .1 * t + dx * w * .2, cy - h * .04 + dy * h * .3, w * (.29 if child else .26)
            c.blob(ix, iy, r, r * 1.05, p.get('iris', '#4f2b17'), 1, 0)
            c.blob(ix, iy, r * .58, r * .6, '#160a05', 1, 0)
            c.blob(ix - r * .34, iy - r * .4, r * .28, r * .28, '#ffffff', 1, 0)
            c.line([(x, y + 1.5) for x, y in top], [2, 6, 6, 2], dark, .5, 1.5)
        c.line(top, [1.6, 4, 4.2, 2.2], '#24110a')
        if woman:
            k = -1 if far and t > .6 else 1
            c.line([(cx + k * w * .42, cy - h * .4), (cx + k * w * .62, cy - h * .72)], [2.4, .4], '#24110a')
        c.line([(cx - w * .34, low[1][1] + 1), (cx, low[1][1] + 2.4), (cx + w * .34, low[0][1])], [.3, 1.3, .3], dark, .7)
        c.line([(cx - w * .4, cy - h * .98), (cx, cy - h * 1.22), (cx + w * .44, cy - h * .92)], [.4, 1.5, .4], dark, .75)

    ey = 6 if child else 2
    eye(L(-27, -38), ey, L(29, 23), True)
    eye(L(27, 9), ey, L(29, 31), False)
    # brows: (inner lift, outer lift)
    inner, outer = {'sad': (-8, 4), 'worry': (-8, 3), 'fear': (-10, -4), 'stern': (6, -4), 'joy': (-5, -3), 'pray': (-1, 2)}.get(mood, (0, 0))
    brow = mix(hair[0], '#2a1a12', .45) if p.get('hair') not in ('white', 'grey') else hair[1]
    w = (2.6 if woman or child else 5) * own.get('brow', 1)
    by = ey - (24 if child else 21)
    arch = own.get('arch', 0)
    c.line([(L(-12, -26), by + 1 + inner), (L(-26, -40), by - 4 - arch + (inner + outer) / 2), (L(-43, -54), by + 4 + outer)], [w * .8, w * 1.1, .8], brow)
    c.line([(L(12, -6), by + 1 + inner), (L(28, 11), by - 5 - arch + (inner + outer) / 2), (L(45, 31), by + 4 + outer)], [w * .9, w * 1.25, .9], brow)

    # nose
    nw, nl = own.get('nose', (1, 1))
    n = (.74 if child else .9 if woman else p.get('nose', 1.04)) * nl
    tip, wing = (L(-1, -36 * (.96 if not child else .88)), 34 * n + 4), (L(13, -15) + 11 * (nw - 1) * (1 + (nw > 1)), 38 * n + 4)
    bridge = own.get('bridge', 0)
    c.line([(L(9, -10), 0), (L(10, -14), 16 * n), (L(12, -17), 30 * n)], [2, 6, 3], dark, .35, 2.5)
    if t > .5:
        c.line([(L(-7, -25), -8), (L(-7, -29) - bridge, 12 * n), (tip[0] - 1, tip[1] - 7), (tip[0] - 1, tip[1] + 2), (tip[0] + 8, tip[1] + 7)],
               [.6, 1.7, 2.6, 2.8, 1.4])
    else:
        c.line([(L(-7, -25), 2), (L(-8, -29), 18 * n), (L(-11, -36), tip[1] - 4)], [.3, 1.4, .5], INK, .6)
        c.line([(L(-13, -36), tip[1] - 3), (L(-13, -36), tip[1] + 4), (L(-6, -30), tip[1] + 5)], [.8, 2.2, 1])
        c.line([(L(-5, -28), tip[1] + 6), (L(0, -25), tip[1] + 9), (L(6, -20), tip[1] + 6)], [.8, 1.8, .8])
    c.line([(wing[0] - 3, wing[1] - 8), (wing[0] + 3, wing[1] - 1), (wing[0] - 3, wing[1] + 5), (wing[0] - 9, wing[1] + 4)], [.7, 2.2, 2.2, 1])
    c.blob(L(0, -29), tip[1] - 6, 4.5, 6, light, .8, 3)
    c.blob(L(0, -25), tip[1] + 12, 14, 4, dark, .4, 3)
    marks = own.get('marks')
    if marks == 'freckles':
        for x, y in ((14, 26), (22, 31), (30, 25), (37, 31), (24, 21), (-42, 24), (-47, 30), (-39, 31)):
            c.blob(L(x + 4 if x > 0 else x + 12, x), y, 1.7, 1.5, dark, .5, 0)
    elif marks == 'mole':
        c.blob(L(26, 14), 51, 2.1, 2.1, dark, .95, 0)

    # beard
    my = (60 if child else 63) * (1 + (SHAPES[build][2] - 1) * .9)
    mx, hw, hf = L(0, -21), L(20, 23) * (.8 if child else .92 if woman else 1) * own.get('mouth', 1), L(20, 14) * (.8 if child else 1) * own.get('mouth', 1)
    full = own.get('lip', 1) * (1.15 if woman else 1)
    beard = p.get('beard')
    if beard:
        length = {'short': 4, 'mid': 26, 'long': 70}[beard]
        o1 = [(65, 0), (66, 38), (50, 78), (24, 104), (-6, 111), (-30, 106), (-48, 84), (-57, 56), (-58, 34)]
        o0 = [(63, 2), (62, 42), (48, 78), (24, 104), (0, 111), (-24, 104), (-48, 78), (-62, 42), (-63, 2)]
        i1 = [(-55, 33), (-51, 46), (-41, 54), (-32, 47), (-22, 51), (-9, 47), (8, 55), (34, 48), (52, 24), (57, 0)]
        i0 = [(-57, 4), (-52, 34), (-34, 54), (-14, 47), (0, 51), (14, 47), (34, 54), (46, 44), (54, 28), (57, 2)]
        o0, o1, i0, i1 = (shaped(q, build, t) for q in (o0, o1, i0, i1))
        cx = L(0, -12)
        out = [(x + (cx - x) * min(1, max(0, y - 60) / 60) * (.32 if beard == 'long' else .1 if beard == 'mid' else 0),
                y + length * max(0, 1 - abs(x - cx) / 62) ** .8 * (1 if y > 60 else 0)) for x, y in lerp(o0, o1, t)]
        shape = out + lerp(i0, i1, t)
        tone = HAIRS[p.get('beardcolor', p.get('hair', 'black'))]
        low = bumpy(shape, 2.6, 9, rng) if beard != 'short' else shape
        d = c.smooth(low)
        c.shape(d, tone, depth=(-9, -7), blur=6, outline=2.6)
        with c.clip(d):
            a, z = lerp(i0, i1, t)[::-1], out
            for k in range(46):
                f = (k + rng.random()) / 46 * .98
                u, v = resample(a, 41)[int(f * 40)], resample(z, 41)[int(f * 40)]
                mid = ((u[0] + v[0]) / 2 + (cx - u[0]) * -.1 + rng.uniform(-3, 3), (u[1] + v[1]) / 2 + 3)
                low3 = ((mid[0] + v[0] * 2) / 3 + rng.uniform(-3, 3), (mid[1] + v[1] * 2) / 3)
                c.line([u, mid, low3, (v[0] + rng.uniform(-4, 4), v[1] + 3)], [.6, 2.6, .8], [tone[2], tone[1], tone[0], tone[2]][k % 4], .5)
            c.line([(mx - 12, 53), (mx, 51), (mx + 14, 53)], [1, 4, 1], tone[2], .4, 2)

    # mouth
    lip, low_lip = ('#a14b3a', '#bd6752') if not beard else (mix(dark, '#a14b3a', .5), '#b8644f')
    a, b = (mx - hf, my), (mx + hw, my - 1)
    lift = {'smile': 5, 'joy': 6, 'sad': -5, 'worry': -3, 'stern': -2, 'fear': -2}.get(mood, 1.5)
    if mood in ('joy', 'talk', 'fear', 'sing'):
        gape = {'joy': 15, 'talk': 10, 'fear': 13, 'sing': 17}[mood]
        a, b = (a[0] + (4 if mood != 'joy' else 0), a[1] - lift * .6), (b[0] - (6 if mood != 'joy' else 0), b[1] - lift * .6)
        d = c.smooth([(*a, 'c'), (mx - 5, my - 3), (mx + 5, my - 3), (*b, 'c'), (mx + 9, my + gape), (mx - 4, my + gape + 1)])
        c.fill(d, '#5a1d16')
        with c.clip(d):
            c.line([(a[0], my - 3), (mx, my - 1), (b[0], my - 3)], [6, 7, 6], '#fbf4e6')
            c.blob(mx + 2, my + gape + 1, 11, 6, '#c76a5a', 1, 1.5)
        c.stroke(d, 2.2, '#4f1d12')
        c.line([(mx - 7, my + gape + 4), (mx + 3, my + gape + 6), (mx + 12, my + gape + 3)], [.6, 3, .6], low_lip, .8, 1)
    else:
        a, b = (a[0], a[1] - lift), (b[0], b[1] - lift)
        mid = my + (1 if lift >= 0 else -3)
        c.fill(c.smooth([(*a, 'c'), (mx - 6, mid - 1 - 4 * full), (mx - 1, mid - 3.4), (mx + 5, mid - 1 - 4 * full), (*b, 'c'), (mx + 2, mid + 1)]), lip, .9)
        c.fill(c.smooth([(a[0] + 4, a[1] + 1, 'c'), (mx, mid + 1), (b[0] - 5, b[1] + 1, 'c'), (mx + 8, mid + 7 * full), (mx - 6, mid + 7 * full)]), low_lip, .95)
        c.line([a, (mx - 5, mid), (mx + 6, mid), b], [1, 2.4, 2.4, 1], '#4f1d12')
        if not beard:
            c.line([(b[0] + 2, b[1] - 4), (b[0] + 5, b[1] + 1), (b[0] + 2, b[1] + 5)], [.4, 1.7, .4], dark, .7)
            c.blob(mx + 1, mid + 7 + 7 * full, 11, 3, dark, .35, 2.5)
    if marks == 'dimple' and not beard:
        c.line([(b[0] + 9, b[1] - 6), (b[0] + 12, b[1]), (b[0] + 9, b[1] + 6)], [.4, 2, .4], dark, .75)

    # hair
    covered = gear in ('veil', 'cloth', 'helmet', 'turban')

    def ear(x, k=1):
        c.shape(c.smooth([(x - 9 * k, -4), (x + 1 * k, -13), (x + 11 * k, -7), (x + 12 * k, 10), (x + 4 * k, 27), (x - 6 * k, 30), (x - 10 * k, 14)]),
                skin, depth=(-4, -3), blur=3, outline=2.6)
        c.line([(x - 4 * k, -3), (x + 5 * k, -3), (x + 5 * k, 10), (x - 2 * k, 18)], [1, 2.4, 1.8, .6], dark, .85)

    if style == 'bald':  # side hair only
        outline = lerp([(62, -34), (78, -30), (82, 6), (76, 44), (64, 40), (60, 0)], [(56, -34), (74, -50), (94, -30), (97, 6), (84, 42), (68, 40), (71, 8), (59, 6)], t)
        d = c.smooth(bumpy(outline, 2.4, 15, rng))
        c.shape(d, hair, depth=(-9, -7), blur=6, outline=2.8)
        with c.clip(d):
            styles.texture(c, 'waves', hair, rng, (50, -50, 100, 50), (66, -50), [(58, 6), (70, 40), (84, 42), (98, 6)])
    elif style != 'none':
        styles.before(c, style if not covered or woman else 'neat', t, hair, woman)
    if not covered and styles.shows_ear(style):
        ear(L(68, 71))
        if t < .4:
            ear(-68, -1)

    # head coverings
    cloth = tones(p.get('gearcolor', '#eeddb8'))
    if gear in ('veil', 'cloth'):
        if t > .5:
            d = c.smooth([(-60, -34), (-56, -78), (-28, -104), (16, -116), (62, -104), (98, -66), (110, -8), (112, 60), (126, 130), (146, 196, 'c'),
                          (104, 206), (54, 196, 'c'), (70, 140), (76, 80), (74, 24), (62, -26), (34, -60), (0, -72), (-32, -66), (-52, -42)])
            folds = [([(20, -100), (76, -60), (92, 30), (104, 190)], 14), ([(-30, -88), (30, -88), (76, -40), (84, 40)], 8), ([(92, 60), (106, 130), (130, 196)], 9)]
        else:
            d = c.smooth([(-96, 196, 'c'), (-102, 110), (-90, 20), (-86, -44), (-58, -94), (0, -116), (58, -94), (86, -44), (90, 20), (102, 110), (96, 196, 'c'),
                          (52, 200, 'c'), (66, 110), (67, 30), (60, -30), (34, -62), (0, -72), (-34, -62), (-60, -30), (-67, 30), (-66, 110), (-52, 200, 'c')])
            folds = [([(20, -104), (72, -40), (80, 60), (76, 190)], 12), ([(-20, -104), (-72, -40), (-80, 60), (-76, 190)], 12)]
        c.shape(d, cloth, depth=(-12, -7), folds=folds)
        if gear == 'cloth':  # a man's head cloth has a cord
            cord = [(L(-66, -61), -44), (L(-40, -34), -76), (L(4, 14), -88), (L(50, 62), -76), (L(80, 98), -46)]
            for o in (0, 7):
                c.shape(c.ribbon([(x, y + o) for x, y in cord], [7, 7]), tones(p.get('cord', '#7a4a2a')), depth=(-2, -2), blur=2, outline=1.6)
        else:
            edge = [(L(-62, -55), -36), (L(-34, -34), -68), (L(0, 2), -78), (L(36, 38), -64), (L(64, 67), -26), (L(70, 78), 30)]
            c.line(edge, [2, 4, 4, 2], mix(cloth[0], p.get('trim', '#6597a5'), .8), .9)
    elif gear == 'turban':
        d = c.smooth([(L(-66, -64), -30), (L(-74, -70), -70), (-40, -112), (14, -124), (68, -110), (100, -66), (90, -24), (56, -34), (0, -52), (-40, -44)])
        c.shape(d, cloth, folds=[([(-60, -50), (0, -90), (80, -90)], 10), ([(-50, -80), (10, -112), (70, -104)], 8), ([(-30, -52), (30, -66), (90, -46)], 9)])
    elif gear == 'crown':
        gold = ('#d9a93f', '#8a5c17', '#ffe9a0')
        top = [(-62, -60), (-66, -104), (-40, -84), (-22, -122), (0, -90), (22, -126), (42, -90), (70, -116), (76, -62)]
        d = c.smooth([(x + L(0, 8), y, 'c') for x, y in top] + [(L(44, 50), -52), (L(0, 6), -46), (L(-40, -34), -50)])
        c.shape(d, gold, depth=(-8, -5), blur=5)
        for x in (-34, 2, 40):
            c.blob(x + L(0, 8), -68 + abs(x) * -.05, 5.5, 5.5, '#9c3b2c' if x == 2 else '#3f7f8a', 1, 0)
        c.line([(L(-62, -54), -58), (L(-40, -34), -52), (L(0, 6), -48), (L(44, 50), -54), (76, -64)], [2, 3, 3, 2], gold[2], .9)
    elif gear == 'band':
        c.shape(c.ribbon([(L(-66, -62), -40), (L(-36, -34), -62), (L(4, 14), -70), (L(48, 60), -58), (L(78, 98), -26)], [10, 11, 11, 10]), cloth, depth=(-3, -3), blur=3, outline=2)
    elif gear == 'helmet':
        metal = tones(p.get('gearcolor', '#b58a4a'))
        d = c.smooth([(L(-66, -62), -34), (L(-68, -62), -78), (-30, -116), (18, -124), (66, -106), (98, -62), (100, 0), (92, 44), (76, 40), (72, -6), (54, -36), (0, -54), (-40, -48)])
        c.shape(d, metal, depth=(-12, -8))
        c.line([(L(-66, -62), -40), (-36, -56), (4, -62), (58, -44), (76, -4)], [4, 6, 6, 4], metal[1], .7)


# ---------------------------------------------------------------- the whole figure
def sandal(c, x, y, skin, s=1.0, rot=0, shoe=None):
    """A foot pointing left with its sole on y."""
    with c.push(x, y, s, rot):
        if shoe:
            tone = tones(shoe)
            c.shape(c.smooth([(24, -44), (20, -26), (-14, -22), (-44, -15), (-54, -6), (-50, 1), (40, 1), (48, -14), (46, -44)]), tone, depth=(-6, -4), blur=4)
            c.line([(-54, -2), (0, 0), (46, -1)], [5, 6, 5], '#f3ead8')
            c.line([(-54, 3), (0, 4), (47, 3)], [1, 2, 1])
            for k in range(3):
                c.line([(-8 + k * 10, -22 - k * 4), (2 + k * 10, -17 - k * 4)], [2, 2], '#f3ead8')
            return
        c.shape(c.smooth([(16, -46), (8, -28), (-18, -20), (-46, -14), (-53, -6), (-42, -1), (0, -2), (42, -4), (50, -18), (47, -34), (47, -50)]), skin, depth=(-7, -4), blur=5)
        for i in range(4):
            c.line([(-46 + i * 8, -14 - i * 1.4), (-48 + i * 8, -8), (-45 + i * 8, -4)], [.8, 1.8, .8], INK, .75)
        c.shape(c.smooth([(-55, -5), (-30, -2), (0, -3), (42, -5), (53, -5), (49, 5), (10, 6), (-34, 6), (-54, 2)]), LEATHER, depth=(-3, -4), blur=3, outline=2.4)
        for strap in ([(-30, -17), (-20, -8), (-14, -3)], [(2, -26), (-9, -15), (-24, -3)], [(6, -34), (26, -28), (47, -31)]):
            c.shape(c.ribbon(strap, [7, 7]), LEATHER, depth=(-2, -2), blur=2, outline=1.6)


def calf(c, a, b, skin):
    """Bare lower leg joined to its foot without a seam."""
    c.shape(c.ribbon([a, ((a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2), b], [56, 46, 32]), skin, depth=(-7, -4), blur=5, outline=2.8)
    c.line([(b[0] - 1, b[1] - 6), (b[0] - 2, b[1] + 16)], [26, 30], skin[0])


def limb(c, a, b, w, skin, bulge=.0):
    mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    c.shape(c.ribbon([a, mid, b], [w[0], (w[0] + w[1]) / 2 + bulge, w[1]]), skin, depth=(-7, -4), blur=5, outline=2.8)


def solve(shoulder, target, l1, l2, bend):
    """Elbow for a wrist target; bend +1 or -1 chooses the side."""
    dx, dy = target[0] - shoulder[0], target[1] - shoulder[1]
    dist = max(1, math.hypot(dx, dy))
    if dist > (l1 + l2) * .985:
        k = (l1 + l2) * .985 / dist
        dx, dy, dist = dx * k, dy * k, dist * k
        target = (shoulder[0] + dx, shoulder[1] + dy)
    cosv = max(-1, min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)))
    a = math.atan2(dy, dx) + bend * math.acos(cosv)
    return (shoulder[0] + l1 * math.cos(a), shoulder[1] + l1 * math.sin(a)), target


def at_side(spec):
    """An empty arm that hangs at the side: nothing held, nothing reached for."""
    return 'to' not in spec and not spec.get('under') and spec.get('hand', 'rest') == 'rest' and abs(spec.get('up', 8)) <= 12 and 0 <= spec.get('fore', 14) <= 34


def relaxed(c, spec, near):
    """A loose arm at the side (owner, 2026-12-29): elbow a little behind the body and softly bent, forearm forward, the
    hand in line with it. People differ by a few degrees, from where they stand, so a group is not in step."""
    more = 2.5 * math.sin(c.m[-1][4] * .37 + c.m[-1][5] * .11)
    up, fore = spec.get('up', 8), spec.get('fore', 14)
    if near:
        up, fore = min(up, 4) - 11 + more, fore + max(0, 22 - fore) * .55 - more * .8
    else:  # the far arm swings a little forward, so that its hand is seen beside the body
        up, fore = max(up, 4) - 2 - more * .6, fore + max(0, 25 - fore) * .7 + more * .6
    return dict(spec, up=up, fore=fore)


def arm(c, p, shoulder, spec, which, skin, cloth, behind=False):
    """spec: up, fore (angles) or to=(x, y), bend; hand, ha (hand angle), side, hold(c, x, y, angle) drawn under the fingers."""
    loose = at_side(spec)
    if loose:
        spec = relaxed(c, spec, which == 'left')
    l1, l2 = 142 * spec.get('l1', 1), 128 * spec.get('l2', 1)
    if 'to' in spec:
        elbow, wrist = solve(shoulder, spec['to'], l1, l2, spec.get('bend', 1))
    else:
        s = way(spec.get('up', 8), l1)
        elbow = (shoulder[0] + s[0], shoulder[1] + s[1])
        s = way(spec.get('fore', 14), l2)
        wrist = (elbow[0] + s[0], elbow[1] + s[1])
    fore = math.degrees(math.atan2(-(wrist[0] - elbow[0]), wrist[1] - elbow[1]))
    w = p.get('build', 1)
    sleeve = p.get('sleeve', 'half')
    slim = .84 if p.get('woman') or p.get('age', 30) < 13 else 1
    ha, kind = spec.get('ha', fore), spec.get('hand', 'rest')
    side = spec.get('side') or natural_side(which == 'left', ha)
    size = 1.06 * (.9 if p.get('woman') else .86 if p.get('age', 30) < 13 else 1) * spec.get('hs', 1)
    real = {'left': 'right', 'right': 'left'}[which] if behind else which  # seen from behind, the arms change sides
    if behind and 'side' not in spec:  # and a hand held out shows its back, thumb on top
        dx = way(ha, 1)[0]
        side = 'back' if abs(dx) < .5 or (real == 'left') == (dx < 0) else 'palm'
    along = bool(kind == 'grip' and spec.get('under') and abs(way(ha, 1)[0]) < .7)  # a pole lies across the palm, not along it
    draw_hand = lambda: (check_hand(c, *wrist, ha, fore, kind, real, side, size, behind, along, spec.get('laid')), hand(c, *wrist, ha, kind, skin, real, side, size, thumbless=behind or spec.get('laid', False)))
    if spec.get('under'):
        spec['under'](c, *wrist, spec.get('ha', fore))
    if not spec.get('sleeve_over'):
        start = {'none': 0, 'short': .35}.get(sleeve, .5)  # inside the sleeve, so that no skin shows above it
        a0 = (shoulder[0] + (elbow[0] - shoulder[0]) * start, shoulder[1] + (elbow[1] - shoulder[1]) * start)
        near_elbow = ((a0[0] + elbow[0] * 5) / 6, (a0[1] + elbow[1] * 5) / 6), ((wrist[0] + elbow[0] * 5) / 6, (wrist[1] + elbow[1] * 5) / 6)
        path, widths = [a0, *near_elbow, wrist], [44, 42, 41, 25 / w]
        if loose:  # one soft curve through the elbow, with the swell of the forearm
            path = [a0, ((a0[0] + elbow[0]) / 2 + 1, (a0[1] + elbow[1]) / 2), elbow, (elbow[0] + (wrist[0] - elbow[0]) * .36 + 2, elbow[1] + (wrist[1] - elbow[1]) * .36), wrist]
            widths = [44, 43, 38, 39, 25 / w]
        c.shape(c.ribbon(path, [v * slim * w for v in widths]), skin, depth=(-7, -4), blur=5, outline=2.8)
        draw_hand()
    # sleeve: shoulder, elbow and part of the forearm, opening like a bell
    reach, bell = {'short': (.0, 58), 'half': (.34, 60), 'long': (.86, 46), 'wide': (.72, 84), 'none': (0, 0)}[sleeve]
    up = math.degrees(math.atan2(-(elbow[0] - shoulder[0]), elbow[1] - shoulder[1]))
    if sleeve == 'none':
        return elbow, wrist, fore
    if sleeve == 'short':
        k = .72
        end = (shoulder[0] + (elbow[0] - shoulder[0]) * k, shoulder[1] + (elbow[1] - shoulder[1]) * k)
        path, widths = [shoulder, ((shoulder[0] + end[0]) / 2, (shoulder[1] + end[1]) / 2), end], [58 * w, 66 * w, 66 * w]
        tip = up
    else:
        inside = math.radians(180 - abs((fore - up + 180) % 360 - 180))  # the angle in the crook of the elbow
        if inside < 2.4:  # the cuff lies clear of the crook: no corner may stand up beside the forearm there
            reach = max(reach, min(.8, (31 * w / math.tan(max(.5, inside) / 2) + 12) / max(1, math.dist(elbow, wrist))))
        end = (elbow[0] + (wrist[0] - elbow[0]) * reach, elbow[1] + (wrist[1] - elbow[1]) * reach)
        path, widths = [shoulder, ((shoulder[0] + elbow[0]) / 2, (shoulder[1] + elbow[1]) / 2), elbow, end], [58 * w, 66 * w, 62 * w, bell * slim]
        tip = fore
    low = abs(up) < 60  # the shoulder of a lowered arm is round and falls away; it is not a square cap
    if low:
        widths[0] = 42 * w
    # outline by hand so that the open end is a cut, not a round cap
    line = resample(path, 9)
    left, right = [], []
    for i, (x, y) in enumerate(line):
        a, b = line[max(i - 1, 0)], line[min(i + 1, 8)]
        n = math.dist(a, b) or 1
        f = i / 8 * (len(widths) - 1)
        j = min(int(f), len(widths) - 2)
        r = (widths[j] + (widths[j + 1] - widths[j]) * (f - j)) / 2
        nx, ny = -(b[1] - a[1]) / n * r, (b[0] - a[0]) / n * r
        left.append((x + nx, y + ny))
        right.append((x - nx, y - ny))
    for side in (left, right):  # a sharp elbow must not turn the inner edge over itself
        for _ in range(3):
            for i in range(1, 9):
                step = (line[i][0] - line[i - 1][0]) * (side[i][0] - side[i - 1][0]) + (line[i][1] - line[i - 1][1]) * (side[i][1] - side[i - 1][1])
                if step < 0:
                    side[i] = side[i - 1] = ((side[i][0] + side[i - 1][0]) / 2, (side[i][1] + side[i - 1][1]) / 2)
    if sleeve != 'short':  # in the crook of a bent elbow the two halves of the sleeve meet in one point
        for side in (left, right):
            deep = [i for i in range(1, 8) if any(math.dist(side[i], q) < math.dist(r, q) - 3 for q, r in zip(line, side) if q is not line[i])]
            if deep:
                a, b = max(0, deep[0] - 1), min(8, deep[-1] + 1)
                (x1, y1), (x2, y2), (x3, y3), (x4, y4) = side[max(0, a - 1)], side[a], side[b], side[min(8, b + 1)] if b < 8 else (side[8][0] + line[8][0] - line[7][0], side[8][1] + line[8][1] - line[7][1])
                k = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
                m = ((side[a][0] + side[b][0]) / 2, (side[a][1] + side[b][1]) / 2)
                if abs(k) > 1:
                    q = (((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / k, ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / k)
                    m = q if math.dist(q, m) < 34 else m
                for i in deep:
                    side[i] = m
    if sleeve == 'wide':  # cloth hangs down from the forearm
        for side in (left, right):
            if side[8][1] == max(left[8][1], right[8][1]):
                for i, k in ((6, 10), (7, 24), (8, 30)):
                    side[i] = (side[i][0], side[i][1] + k * abs(math.sin(math.radians(tip))))
    u = way(tip, 7)
    top, corner = way(up + 180, 15 if low else 24), .3 if low else .55
    pts = [(shoulder[0] + top[0], shoulder[1] + top[1])] + [(left[0][0] + top[0] * corner, left[0][1] + top[1] * corner)] + left[1:-1] + [(*left[-1], 'c'), (end[0] + u[0], end[1] + u[1]), (*right[-1], 'c')] + right[1:-1][::-1] + [(right[0][0] + top[0] * corner, right[0][1] + top[1] * corner)]
    inside = [((l[0] * .45 + r[0] * .55), (l[1] * .45 + r[1] * .55)) for l, r in zip(left, right)]
    folds = [([inside[1], inside[3], inside[5]], 9)]
    if sleeve != 'short':
        folds += [([left[3], line[5], right[6]], 7), ([line[6], ((line[7][0] + right[7][0]) / 2, (line[7][1] + right[7][1]) / 2), right[8]], 6)]
    c.shape(c.smooth(pts), cloth, depth=(-12, -8), blur=7, folds=folds)
    if spec.get('merge'):
        qx, qy = spec['merge']
        c.line([(qx + 6, qy - 12), (qx, qy + 14), (qx + 2, qy + 44)], [10, 20, 4], cloth[0], 1, 2.5)
        if low:  # the body's own shoulder line runs on into the sleeve
            c.line([(qx - 4, qy + 8), (qx + 12, qy - 3), (qx + 27, qy - 7), (qx + 39, qy - 1)], [12, 15, 14, 5], cloth[0], 1, 1.2)
    trim = p.get('trim_sleeve')
    if trim:
        c.shape(c.ribbon([left[-1], (end[0] + u[0] * .6, end[1] + u[1] * .6), right[-1]], [8, 9, 8]), tones(trim), depth=(-3, -3), blur=2, outline=1.8)
    if spec.get('sleeve_over'):
        draw_hand()
    return elbow, wrist, fore


def person(c, p, x=0, y=0, scale=1.0, flip=False, pose='stand', near=None, far=None, mood='calm', look=(0, 0), t=1.0,
           tilt=0, lean=0, shadow=True, back=False, only=None, front=None, seat=0, last=None):
    """Draw one person with the feet (or the seat's ground) at (x, y). `front(c)` draws something held before the body."""
    skin = SKINS[p.get('skin', 'olive')]
    age = p.get('age', 30)
    size = scale * p.get('size', 1.0 if age >= 16 else .55 + .028 * age)
    big = p.get('headsize', 1.0 if age >= 16 else 1.42 - .026 * age)
    bare = p.get('bare')  # before Genesis 3:21: shoulders only, always behind high bushes
    robe, w = skin if bare else tones(p.get('robe', '#eadcbc')), p.get('build', 1.0) * (.92 if p.get('woman') else 1)
    near, far = near or {}, far or {}
    if mood == 'pray' and pose != 'bow' and (tilt > -10 or any(a.get('hand') == 'flat' or a.get('to', (0, 0))[1] < -520 or a.get('fore', 0) > 45 for a in (near, far))):
        raise ValueError('praying: hands down and head bowed, use PRAY or PRAY_HELD')
    c.push(x, y, size, flip=flip)
    drop = {'stand': 0, 'walk': 0, 'sit': 226, 'kneel': 236, 'bow': 236, 'floor': 340}[pose] - seat
    hip = (0, -452 + drop)

    def up(q):  # upper-body point, leaned about the hip
        return turn((q[0], q[1] + drop), -lean, hip)

    sh = w * (1 if age >= 16 else .94)  # shoulders: a grown person's are about 1.8 heads wide, as in the approved paintings
    sn, sf = up((71 * sh, -695)), up((-65 * sh, -693))
    if shadow and only != 'upper':
        wide = {'sit': (-60, 190), 'kneel': (40, 190), 'bow': (0, 230), 'floor': (-40, 230)}.get(pose, (0, 150))
        c.blob(wide[0] + 18, 6, wide[1], 17, '#4a3018', .3, 8)
        c.blob(wide[0] + 6, 4, wide[1] * .6, 9, '#3a2410', .35, 5)
    modern = p.get('modern')
    mantle = p.get('mantle')
    mt = tones(p.get('mantlecolor', '#b66c4b'))

    # cloak behind
    if mantle in ('cloak', 'cape'):
        bottom = {'stand': -110, 'walk': -120}.get(pose, -60 + 0 * drop)
        d = c.smooth([up((-70 * w, -740)), up((20, -752)), up((92 * w, -724)), up((116 * w, -600)), up((122 * w, -470)),
                      (146 * w, (bottom + hip[1]) / 2), (150 * w, bottom, 'c'), (60, bottom + 24), (-40, bottom + 10), (-88 * w, bottom - 10, 'c'), up((-84 * w, -480)), up((-86 * w, -620))])
        c.shape(d, mt, folds=[([up((96 * w, -650)), up((108 * w, -470)), (126 * w, bottom - 10)], 14)])

    far_front = far.get('front')
    if only == 'near':  # an arm that lies on a thing drawn after the person
        arm(c, p, sn, dict(near, to=up(near['to']), merge=(sn[0] - 27 * w, sn[1] - 8)), 'left', skin, robe if not modern else tones(p.get('shirt', '#5f8f8a')), back)
        c.m.pop()
        return
    if only == 'far':  # an arm that goes behind another person: drawn first, on its own
        arm(c, p, sf, dict(far, to=up(far['to'])) if 'to' in far else far, 'right', skin, robe if not modern else tones(p.get('shirt', '#5f8f8a')), back)
        c.m.pop()
        return
    if not far_front and not far.get('hidden'):
        arm(c, p, sf, dict(far, to=up(far['to'])) if 'to' in far else far, 'right', skin, robe if not modern else tones(p.get('shirt', '#5f8f8a')), back)

    if modern:
        legs(c, p, pose, drop, w, skin)
    else:
        gown(c, p, pose, drop, w, skin, robe, up)

    # upper body
    top = p.get('shirt') if modern else p.get('robe', '#eadcbc')
    tone = skin if bare else tones(top or '#5f8f8a')
    waist = -500 if not modern else -430
    neckline = [up((-26, -747)), up((-18, -733)), up((4, -726)), up((27, -734)), up((36, -749))]
    body = [up((-46 * sh, -737)), up((-72 * sh, -722)), up((-83 * sh, -676)), up((-74 * w, -590)), up((-65 * w, -540)), up((-68 * w, waist - 16)), (*up((-(79 if modern else 74) * w, waist)), 'c'),
            up((0, waist + 14)), (*up(((86 if modern else 80) * w, waist)), 'c'), up((74 * w, waist - 22)), up((70 * w, -548)), up((84 * w, -620)), up((91 * sh, -680)), up((80 * sh, -723)), up((56 * sh, -739))]
    if modern:  # a loose shirt hangs straight over the hips
        body[4], body[5], body[9], body[10] = up((-72 * w, -540)), up((-78 * w, waist - 30)), up((85 * w, waist - 30)), up((78 * w, -548))
    if p.get('woman'):
        body[3], body[11] = up((-72 * w, -600)), up((72 * w, -540))
    d = c.smooth([(*q, 'c') if i in (0, 4) else q for i, q in enumerate(neckline)] + body[::-1])
    folds = [([up((-46 * w, -700)), up((-36, -620)), up((-30, -520))], 9), ([up((40 * w, -690)), up((34, -610)), up((18, -520))], 11),
             ([up((4, -700)), up((2, -610)), up((-6, -530))], 7)]
    c.shape(d, tone, depth=(-16, -6), blur=10, folds=[] if bare else folds if not modern else folds[:2])
    # neck and collar
    # The neck grows out of the head: its top follows the skull and jaw however the head bows or turns (owner, 2026-12-29).
    # It is short and easy: the head rests a little forward and low, the sides curve out into the shoulders.
    hx, hy = up((3, -767))
    hs, hr = .69 * big * (.97 if p.get('woman') else 1), math.radians(-lean * .6 + tilt)

    def on_head(x, y):
        x, y = (x - 10) * hs, (y - 92) * hs
        return hx + x * math.cos(hr) - y * math.sin(hr), hy + x * math.sin(hr) + y * math.cos(hr)

    # Narrower than the jaw, a little wider where it meets the shoulders.
    wide = 1 if age < 13 else -3 if p.get('woman') else 1
    spots = ((50, 46) if not back else (44, 44), (-15, 74))
    nape, throat = (on_head(*q) for q in spots)
    rear, fore = up((37 + wide, -750)), up((-27 - wide, -748))
    d = c.smooth([throat, (throat[0] * .5 + fore[0] * .5 + 2, throat[1] * .45 + fore[1] * .55), fore, up((-16, -733)), up((4, -727)), up((26, -734)), rear,
                  (nape[0] * .6 + rear[0] * .4 - 2, nape[1] * .45 + rear[1] * .55), nape, on_head(40, 0), on_head(0, 20)])
    chin = on_head(-2, 104)
    neck = c.t(nape), c.t(throat)
    c.shape(d, skin, depth=(-8, -4), blur=5, outline=2.6, paint=lambda: c.blob(chin[0] + 6, chin[1] + 4, 44, 13, skin[1], .75, 6))
    collar = p.get('collar', mix(tone[0], '#7a4a2a', .25))
    # The neckline lies round the foot of the neck and runs out to nothing where it goes behind it: no blunt ends.
    band = [(*up((-25, -745)), 'c'), up((-19, -740)), up((4, -734)), up((27, -742)), (*up((35, -747)), 'c'), up((29, -733)), up((4, -724)), up((-23, -732))]
    if not bare:
        c.shape(c.smooth(band), tones(collar), depth=(-2, -3), blur=2, outline=1.8)
    if modern and p.get('polo'):
        c.shape(c.smooth([up((-30, -752)), (*up((-2, -734)), 'c'), (*up((-22, -712)), 'c'), up((-42, -734))]), tone, depth=(-3, -3), blur=3, outline=2)
        c.shape(c.smooth([up((36, -754)), (*up((0, -734)), 'c'), (*up((22, -708)), 'c'), up((50, -734))]), tone, depth=(-3, -3), blur=3, outline=2)
    if p.get('armour'):
        metal = tones(p['armour'])
        d = c.smooth([up((-66 * w, -712)), up((0, -716)), up((74 * w, -712)), up((80 * w, -620)), up((70 * w, -500)), up((0, -486)), up((-66 * w, -500)), up((-74 * w, -620))])
        c.shape(d, metal, depth=(-16, -8), folds=[([up((0, -700)), up((-4, -600)), up((-2, -500))], 8), ([up((-50, -650)), up((-20, -632)), up((-6, -650))], 6), ([up((6, -650)), up((30, -632)), up((60, -650))], 6)])
    sash = p.get('sash', '#8a5c34' if not modern else None)
    if sash:
        d = c.smooth([up((-68 * w, -526)), up((-10, -512)), up((40, -514)), up((74 * w, -528)), up((76 * w, -500)), up((36, -486)), up((-12, -484)), up((-70 * w, -498))])
        c.shape(d, tones(sash), depth=(-8, -5), blur=5, folds=[([up((-60 * w, -512)), up((0, -500)), up((68 * w, -514))], 5)], outline=2.6)
        if pose in ('stand', 'walk') and p.get('knot', True):
            for q in ([(-22, -492), (-28, -440), (-38, -394, 'c'), (-20, -390, 'c'), (-12, -440), (-6, -492)], [(-10, -492), (-6, -444), (-6, -408, 'c'), (10, -412, 'c'), (8, -450), (4, -492)]):
                c.shape(c.smooth([(*up(k[:2]), *k[2:]) for k in q]), tones(sash), depth=(-4, -3), blur=3, outline=2.2)
            c.shape(c.smooth([up((-26, -508)), up((-8, -514)), up((8, -506)), up((4, -488)), up((-12, -484)), up((-26, -492))]), tones(sash), depth=(-4, -4), blur=3, outline=2.2)

    # mantle in front
    if mantle == 'drape':  # over the near shoulder, across the chest to the far hip
        low = hip[1]
        d = c.smooth([up((20, -758)), up((64 * w, -748)), up((92 * w, -700)), up((56 * w, -640)), up((14, -570)), up((-30 * w, -500)), (-70 * w, low + 26, 'c'),
                      (-92 * w, low - 40 + 0), up((-78 * w, -530)), up((-50 * w, -600)), up((-14, -680)), up((6, -730))])
        c.shape(d, mt, depth=(-12, -8), folds=[([up((34, -744)), up((10, -650)), up((-40 * w, -560)), (-76 * w, low - 20)], 12),
                                               ([up((62 * w, -734)), up((34, -650)), up((-14, -570)), (-62 * w, low - 6)], 12)])
        if pose in ('stand', 'walk'):  # the end hangs behind the near hip
            d = c.smooth([up((74 * w, -730)), up((96 * w, -690)), up((104 * w, -560)), (118 * w, -400), (126 * w, -250, 'c'), (100 * w, -236), (78 * w, -256, 'c'), (72 * w, -420), up((70 * w, -580))])
            c.shape(d, mt, folds=[([up((88 * w, -660)), (92 * w, -480), (104 * w, -256)], 12)])
    elif mantle in ('cloak', 'cape'):
        low = {'stand': -210, 'walk': -210}.get(pose, hip[1] + 40)
        for q, fold in (([(-34, -758), (-70 * w, -738), (-90 * w, -690), (-92 * w, -560), (-90 * w, -470), None, (-46 * w, -480), (-40 * w, -620), (-28, -720)], [(-60 * w, -720), (-72 * w, -600), (-70 * w, -470)]),
                        ([(42, -760), (74 * w, -746), (98 * w, -700), (104 * w, -560), (106 * w, -470), None, (58 * w, -480), (50 * w, -620), (34, -720)], [(66 * w, -720), (80 * w, -600), (84 * w, -470)])):
            if mantle == 'cape' and q[0][0] < 0:
                continue
            sgn = -1 if q[0][0] < 0 else 1
            pts = [up(k) for k in q[:5]] + [((sgn * 108 + 6) * w, low - 6, 'c'), ((sgn * 82 + 6) * w, low + 10), ((sgn * 50 + 6) * w, low - 2, 'c'), ((sgn * 52 + 4) * w, low - 130 if pose in ('stand', 'walk') else (low + up(q[6])[1]) / 2)] + [up(k) for k in q[6:]]
            c.shape(c.smooth(pts), mt, depth=(-11, -6), folds=[([up(k) for k in fold] + [((sgn * 72 + 8) * w, low - 10)], 12)])
    elif mantle == 'shawl':
        d = c.smooth([up((-34, -762)), up((-78 * w, -736)), up((-98 * w, -676)), up((-60 * w, -640)), up((0, -616)), up((56 * w, -634)), up((104 * w, -668)), up((84 * w, -738)), up((42, -764)), up((6, -728))])
        c.shape(d, mt, folds=[([up((-60 * w, -726)), up((-20, -676)), up((20, -640))], 10), ([up((66 * w, -732)), up((30, -680)), up((-10, -640))], 10)])

    if front:  # what is held follows a body that sits or kneels
        with c.push(0, drop):
            front(c)
    if p.get('extra'):
        p['extra'](c, up)
    late = near.get('over') or near.get('hidden')

    def near_arm():
        n = dict(near)
        if 'to' in n:
            n['to'] = up(n['to'])
        if not (back and mantle or p.get('armour')):
            n['merge'] = (sn[0] - 27 * w, sn[1] - 8)
        elbow, _, _ = arm(c, p, sn, n, 'left', skin, robe if not modern else tone, back)
        if mantle in ('drape', 'cloak', 'cape', 'shawl') and not back:  # the mantle wraps the shoulder and upper arm
            k = {'shawl': .5}.get(mantle, .62)
            e = (sn[0] + (elbow[0] - sn[0]) * k, sn[1] + (elbow[1] - sn[1]) * k)
            q = math.dist(elbow, sn) or 1
            nx, ny = -(elbow[1] - sn[1]) / q * 38 * w, (elbow[0] - sn[0]) / q * 38 * w
            a, b = (e[0] + nx, e[1] + ny), (e[0] - nx, e[1] - ny)
            if a[0] > b[0]:
                a, b = b, a
            m1, m2 = ((sn[0] + e[0]) / 2 - abs(nx) * .95, (sn[1] + e[1]) / 2 + 6), ((sn[0] + e[0]) / 2 + abs(nx) * 1.05, (sn[1] + e[1]) / 2 - 4)
            d = c.smooth([up((30, -760)), up((62 * w, -746)), (sn[0] + 34 * w, sn[1] - 14), m2, (*b, 'c'), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 8), (*a, 'c'), m1, up((26 * w, -700))])
            c.shape(d, mt, depth=(-12, -7), folds=[([up((44, -748)), ((sn[0] + e[0]) / 2 + 6, (sn[1] + e[1]) / 2), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)], 11), ([up((36, -742)), m1, a], 7)])

    if 'to' in far:
        far = dict(far, to=up(far['to']))
    if far_front:
        if mantle not in ('cloak', 'shawl') and not p.get('armour'):
            far = dict(far, merge=(sf[0] + 20 * w, sf[1] - 6))
        arm(c, p, sf, far, 'right', skin, robe if not modern else tone, back)
    if not late:
        near_arm()
    with c.push(hx, hy, hs, math.degrees(hr)):
        with c.push(-10, -92):
            c.necks += [(top, c.t(spot)) for top, spot in zip(neck, spots)]
            head(c, p, t, mood, look, back)
    if last:  # at the lips: drawn over the face, under the near hand
        with c.push(0, drop):
            last(c)
    if late and not near.get('hidden'):
        near_arm()
    c.m.pop()


def toward(p, x, y, scale, X, Y, pose='stand', lean=0, flip=False, seat=0):
    """The wrist target `to` that puts this person's wrist on the page point (X, Y)."""
    if isinstance(p, str):
        from cast import CAST
        p = CAST[p]
    age = p.get('age', 30)
    size = scale * p.get('size', 1.0 if age >= 16 else .55 + .028 * age)
    drop = {'stand': 0, 'walk': 0, 'sit': 226, 'kneel': 236, 'bow': 236, 'floor': 340}[pose] - seat
    a, b = turn(((X - x) / size * (-1 if flip else 1), (Y - y) / size), lean, (0, -452 + drop))
    return a, b - drop


def gown(c, p, pose, drop, w, skin, robe, up):
    """The skirt of a tunic with the feet, for each posture."""
    hem = {'ankle': -52, 'calf': -128, 'knee': -240}[p.get('hem', 'ankle')]
    trim = p.get('trim_hem')
    if pose in ('stand', 'walk'):
        stride = 78 if pose == 'walk' else 0
        fx, nx = -44 - stride, 36 + stride
        bare = p.get('barefoot')
        if stride:
            nx += 6
        for x, y, s, rot in ((fx, -6, .96, 0), (nx, -4 if stride else 0, 1.0, 9 if stride else 0)):
            sandal(c, x, y, skin, s, rot)
            if hem < -60 or stride:
                calf(c, (x * .72, min(hem, -70) - 20), (x + 28, y - 36), skin)
        a, b = (-98 - stride * .75) * w, (104 + stride * .62) * w
        belt = [(-68 * w, -512), (-82 * w, -400)], [(90 * w, -400), (74 * w, -512)]
        if p.get('modern'):  # a skirt starts inside the loose shirt
            belt = [(-58 * w, -470), (-74 * w, -420), (-80 * w, -370)], [(88 * w, -370), (80 * w, -420), (62 * w, -470)]
        d = c.smooth([*belt[0], ((-74 * w + a) / 2 - 4, (hem - 400) / 2 - 10), (a, hem, 'c'), (a * .55, hem + 14), (0, hem + 2 - stride * .2), (b * .5, hem + 14), (b, hem - 2, 'c'),
                      ((80 * w + b) / 2 + 4, (hem - 400) / 2 - 10), *belt[1]])
        folds = [([(-40, -460), (-52, -330), (a * .7, hem - 6)], 15), ([(-8, -462), (-14, -300), (a * .22, hem)], 15), ([(28, -462), (36, -300), (b * .36, hem)], 17),
                 ([(58 * w, -450), (68 * w, -300), (b * .74, hem - 4)], 14)]

        def paint():
            c.blob(-60 * w, -260, 18, 150, robe[2], .4, 14, 6)
            c.blob(94 * w, -240, 24, 190, robe[1], .5, 14, -5)
            if trim:
                for o, k in ((-16, 13), (-30, 3), (-2, 3)):
                    c.line([(a, hem + o), (a * .55, hem + 14 + o), (0, hem + 2 + o), (b * .5, hem + 14 + o), (b, hem - 2 + o)], [k, k], trim, .9)
        c.shape(d, robe, depth=(-20, -6), blur=12, folds=folds, paint=paint)
    elif pose == 'sit':  # thighs forward to the left, shins down
        for kx, fx, s in ((-168, -176, .96), (-128, -118, 1.0)):
            sandal(c, fx, -2 if s < 1 else 2, skin, s)
            if hem < -60:
                calf(c, (fx + 24, hem - 30), (fx + 28, -38), skin)
        d = c.smooth([(-68 * w, -505 + drop), (-100, -268), (-176, -272), (-206, -238), (-200, -150), (-204, hem, 'c'), (-150, hem + 14), (-86, hem + 6, 'c'), (-66, -130), (-10, -160),
                      (60, -150), (96 * w, -180), (94 * w, -240), (74 * w, -505 + drop)])
        c.shape(d, robe, depth=(-16, -10), blur=11, folds=[([(40, -220), (-60, -226), (-170, -236)], 14), ([(60, -186), (-20, -184), (-120, -200)], 12), ([(-184, -230), (-178, -150), (-182, hem)], 13),
                                                          ([(-142, -214), (-134, -140), (-140, hem + 4)], 13), ([(-104, -190), (-98, -120), (-104, hem)], 11)])
    elif pose in ('kneel', 'bow'):  # knees under the hips, lower legs behind
        sandal(c, 176, -2, skin, .95, 0)
        d = c.smooth([(-68 * w, -505 + drop), (-92 * w, -170), (-108 * w, -50), (-116 * w, -4, 'c'), (-20, 6), (80, 4), (196, 2, 'c'), (206, -34), (150, -70), (104 * w, -130), (94 * w, -190), (74 * w, -505 + drop)])
        c.shape(d, robe, depth=(-16, -10), blur=11, folds=[([(-40, -210), (-60, -110), (-80, -6)], 14), ([(0, -210), (-4, -110), (-14, 0)], 14), ([(46, -200), (60, -100), (70, -2)], 14), ([(74 * w, -170), (120, -60), (180, -8)], 13)])
    elif pose == 'floor':  # sitting on the ground, legs folded to the left
        d = c.smooth([(-68 * w, -505 + drop), (-116, -100), (-214, -66), (-236, -20), (-190, 4), (0, 8), (120, 4), (138 * w, -30), (108 * w, -94), (74 * w, -505 + drop)])
        sandal(c, 118, 0, skin, .9)
        c.shape(d, robe, depth=(-16, -10), blur=11, folds=[([(30, -96), (-80, -66), (-200, -34)], 14), ([(60, -60), (-40, -32), (-150, -14)], 13), ([(84 * w, -90), (92, -40), (70, -4)], 11)])


def legs(c, p, pose, drop, w, skin):
    """Modern trousers or a long skirt, with shoes."""
    cloth, shoe = tones(p.get('trousers', '#44566c')), p.get('shoes', '#6d4a34')
    if p.get('skirt'):
        q = dict(p, hem='calf')
        gown(c, q, pose, drop, w, skin, tones(p['skirt']), None)
        return
    short = p.get('shorts')
    if pose in ('stand', 'walk'):
        st = 60 if pose == 'walk' else 0
        for hx, kx, fx, fy, s in ((-34, -40 - st, -44 - st * 1.5, -6, .96), (38, 44 + st * .6, 40 + st * 1.6, 0, 1.0)):
            sandal(c, fx, fy, skin, s, 12 if st and s == 1 else 0, shoe=shoe)
            hipp, knee, ank = (hx * w, -440), (kx * w, -236), ((fx + 26) * 1, -30 + fy)
            if short:
                calf(c, knee, (ank[0], ank[1] - 6), skin)
                d = c.ribbon([hipp, ((hx + kx) / 2 * w, -340), (kx * w, -236)], [80 * w, 82 * w, 80 * w])
            else:
                d = c.ribbon([hipp, ((hx + kx) / 2 * w, -340), knee, ank], [78 * w, 78 * w, 64 * w, 54 * w])
            c.shape(d, cloth, depth=(-12, -5), folds=[([(hx * w + 14, -420), (kx * w + 10, -300), (kx * w + 4, -244)], 8)])
        c.shape(c.smooth([(-70 * w, -474), (0, -470), (76 * w, -474), (74 * w, -410), (30, -385), (0, -372), (-30, -385), (-70 * w, -410)]), cloth, outline=0)
    else:  # sit
        for kx, fx, s, yy in ((-170, -176, .96, -10), (-134, -126, 1.0, 0)):
            sandal(c, fx, yy, skin, s, shoe=shoe)
            c.shape(c.ribbon([(kx + 6, -226), (fx + 16, -120), (fx + 24, -34 + yy)], [70 * w, 60 * w, 54 * w]), cloth, depth=(-10, -5), folds=[([(kx + 14, -200), (fx + 20, -120), (fx + 24, -50)], 7)])
            c.shape(c.ribbon([(26, -230 + yy * .6), (-70, -240 + yy * .6), (kx + 4, -230)], [96 * w, 86 * w, 72 * w]), cloth, depth=(-10, -8), folds=[([(20, -210), (-60, -224), (kx + 10, -214)], 8)])


# ---------------------------------------------------------------- arm presets and people
def held(draw):
    """A long thing in a closed hand: draw(c) is called with the grip at the origin, upright, whatever the arm does."""
    def under(c, x, y, angle):
        dx, dy = way(angle, 34)
        a, b, cc, d, e, f = c.m[-1]
        c.m.append((abs(c.s) if a >= 0 else -abs(c.s), 0, 0, abs(c.s), a * (x + dx) + cc * (y + dy) + e, b * (x + dx) + d * (y + dy) + f))
        draw(c)
        c.m.pop()
    return under


def staff(top=330, foot=560, crook=True):
    def draw(c):
        c.shape(c.ribbon([(2, -top), (-2, 0), (4, foot)], [13, 14, 12]), WOOD, depth=(-3, -2), blur=2, outline=2.4)
        if crook:
            c.shape(c.ribbon([(2, -top + 6), (4, -top - 46), (-26, -top - 74), (-56, -top - 48), (-54, -top - 14)], [13, 13, 12, 11, 9]), WOOD, depth=(-3, -2), blur=2, outline=2.4)
            c.line([(2, -top + 14), (3, -top - 20)], [9, 9], WOOD[0])
    return held(draw)


def spear(c):
    c.shape(c.ribbon([(0, -470), (0, 0), (0, 420)], [9, 10, 9]), WOOD, depth=(-3, -2), blur=2, outline=2.2)
    c.shape(c.smooth([(0, -548, 'c'), (15, -500), (6, -462, 'c'), (-6, -462, 'c'), (-15, -500)]), tones('#a9adb0'), depth=(-4, -3), blur=2, outline=2.2)


REST = dict(up=2, fore=10)
# Prayer (owner, 2026-12-29): hands down, head bowed. Never palms pressed together: Scripture does not give that gesture.
PRAY = dict(near=dict(up=2, fore=20), far=dict(up=4, fore=16), mood='pray', tilt=-19)
# The same, one hand holding the other, low before the body (owner, 2026-12-29).
PRAY_HELD = dict(near=dict(to=(10, -470), bend=-1, hand='grip', ha=68, l1=.95, l2=.9), far=dict(to=(-46, -486), bend=1, hand='rest', ha=-40, l1=.88, l2=.8, front=True), mood='pray', tilt=-19)
TALK = dict(near=dict(up=0, fore=42), far=dict(up=48, fore=98, hand='open', side='palm'))
TEACH = dict(near=dict(up=8, fore=64), far=dict(up=58, fore=128, hand='open', side='palm'))
POINT = dict(near=dict(up=-4, fore=16), far=dict(up=70, fore=94, hand='point'))
CHEST = dict(near=dict(to=(-6, -622), bend=-1, hand='rest', ha=118, side='back'))
WELCOME = dict(near=dict(up=36, fore=74, hand='open', side='back'), far=dict(up=58, fore=104, hand='open', side='palm'))
PRAISE = dict(near=dict(up=-150, fore=-172, hand='open', side='palm'), far=dict(up=140, fore=168, hand='open', side='palm'))
GIVE = dict(near=dict(to=(-150, -560), bend=-1, hand='rest', ha=98, side='back'), far=dict(to=(-172, -566), bend=-1, hand='open', ha=92, side='palm'))
# Both hands under a bowl or box before the chest; both arms round a baby.
CARRY = dict(near=dict(to=(-112, -540), bend=-1, hand='rest', ha=96), far=dict(to=(-150, -524), bend=-1, hand='rest', ha=96))
HOLD_BABY = dict(near=dict(to=(-50, -540), bend=-1, hand='rest', ha=96), far=dict(to=(-60, -530), bend=-1, hand='rest', ha=80))
HOLD = dict(near=dict(to=(-88, -560), bend=-1, hand='grip', ha=100), far=dict(to=(-116, -566), bend=-1, hand='grip', ha=100, front=False))
