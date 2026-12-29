"""The hand of every person: built from joints, not from a drawn outline that is copied or mirrored.

Local frame: the wrist is (0, 0), +x runs along the middle finger, -y is the THUMB side. A left palm and a right back
have the thumb on the viewer's left of the finger direction, a right palm and a left back on the right; `hand` sets
the frame from that rule, so a hand can never carry the other hand's thumb. The numbers below are proportions of a
real adult hand (middle finger = 100): index about 91, ring about 94, little about 74, thumb to the middle joint of
the index's first bone. `check_build` proves them and every pose; it runs when this file is loaded.
"""
import math

DIGITS = ('index', 'middle', 'ring', 'little')
KNUCKLE = {'index': (46, -13.6), 'middle': (48.5, -4.4), 'ring': (46, 4.8), 'little': (40.5, 13.2)}  # a shallow arch
BONES = {'index': (20, 12.5, 10), 'middle': (22, 14, 10.5), 'ring': (20.5, 13, 10.3), 'little': (15.5, 9.5, 9)}
WIDTH = {'index': (11.2, 10.6, 9.6, 7.8), 'middle': (11.4, 10.8, 9.8, 8), 'ring': (11, 10.4, 9.4, 7.6), 'little': (9.8, 9, 8.2, 6.8)}
THUMB_ROOT, THUMB_BONES, THUMB_WIDTH = (9, -7), (20, 16, 12.5), (15, 13.2, 11.6, 8.6)

# spread: each finger's angle away from the hand's axis (- = toward the thumb), in degrees.
# curl: bend at the three joints toward the palm; it shortens the bone that the viewer sees.
# turn: how much of the hand's width is seen; below 1 it is turned a little to its side, as a relaxed or praying hand is.
# sway: how much the curl also shows sideways (a hand is almost never seen quite flat). thumb: angles of its bones.
POSES = {
    'open': dict(spread=(-8, -1, 6, 15), curl=(6, 12, 8), sway=.10, thumb=(-52, -42, -36)),
    'rest': dict(spread=(-3, 0, 3, 7), curl=(20, 28, 16), sway=.17, thumb=(-36, -18, -6), turn=.9),
    'hang': dict(spread=(-3, -1, 1, 3), curl=(24, 32, 20), sway=.2, thumb=(-26, -8, 4), turn=.8),
    'flat': dict(spread=(-1.5, -.5, .8, 2), curl=(2, 4, 3), sway=.0, thumb=(-26, -10, -4), turn=.74),
    'point': dict(spread=(-3, 0, 2, 4), curl=(2, 4, 3), sway=.0, thumb=(-34, 4, 26)),
}


def step(p, angle, length):
    a = math.radians(angle)
    return (p[0] + math.cos(a) * length, p[1] + math.sin(a) * length)


def finger(name, pose):
    """The four joints of one finger: knuckle, two finger joints, tip."""
    k = DIGITS.index(name)
    p, out, bent = KNUCKLE[name], [KNUCKLE[name]], 0
    more = 1 + .12 * k  # the little-finger side always curls a little more
    for bone, bend in zip(BONES[name], pose['curl']):
        bent += bend * more
        p = step(p, pose['spread'][k] + bent * pose['sway'], bone * max(.25, math.cos(math.radians(bent))))
        out.append(p)
    return out


def thumb(pose):
    p, out = THUMB_ROOT, [THUMB_ROOT]
    for bone, a in zip(THUMB_BONES, pose['thumb']):
        p = step(p, a, bone)
        out.append(p)
    return out


def check_build():
    """Proportions and joint limits of every pose. A broken number stops the drawing instead of reaching a picture."""
    length = {n: sum(b) for n, b in BONES.items()}
    assert len(BONES) + 1 == 5, 'five digits'
    assert length['middle'] > length['ring'] > length['index'] > length['little'], 'finger lengths'
    assert .88 <= length['index'] / length['middle'] <= .96 and .7 <= length['little'] / length['middle'] <= .8, 'finger proportions'
    assert .85 <= length['middle'] / KNUCKLE['middle'][0] <= 1.05, 'palm and finger length'
    for name, bones in BONES.items():
        assert bones[0] > bones[1] >= bones[2], f'{name}: bones get shorter toward the tip'
    for key, pose in POSES.items():
        assert list(pose['spread']) == sorted(pose['spread']) and pose['spread'][3] - pose['spread'][0] <= 30, f'{key}: fingers may not cross'
        assert all(0 <= b <= 95 for b in pose['curl']), f'{key}: a finger bends only toward the palm'
        tips = [finger(n, pose)[3][1] for n in DIGITS]
        assert all(b - a > 5 for a, b in zip(tips, tips[1:])), f'{key}: fingertips overlap'
        assert all(p[1] < KNUCKLE['index'][1] + 24 for p in thumb(pose)), f'{key}: the thumb stays on its side'
        assert max(abs(b - a) for a, b in zip(pose['thumb'], pose['thumb'][1:])) <= 45, f'{key}: thumb joints'


check_build()


def hand(c, x, y, angle, kind, skin, arm, side, size=1.0, thumbless=False, mix=None):
    """arm: 'left' or 'right' as the person has it; side: 'palm' or 'back' toward the viewer; angle: where the fingers point."""
    dx, dy = -math.sin(math.radians(angle)) * size, math.cos(math.radians(angle)) * size
    pose = POSES.get('hang' if kind == 'rest' and dy > .8 * size else kind, {})
    m = pose.get('turn', 1) if (arm == 'left') == (side == 'palm') else -pose.get('turn', 1)  # thumb on the viewer's left of the finger direction
    A, B, C, D, E, F = c.m[-1]
    a, b, e, f = dx, dy, -dy * m, dx * m
    c.m.append((A * a + C * b, B * a + D * b, A * e + C * f, B * e + D * f, A * x + C * y + E, B * x + D * y + F))
    base, dark, light = skin
    palm = side == 'palm'
    tone = (mix(base, light, .5), mix(dark, base, .35), light) if palm else skin
    crease = mix(dark, base, .1)
    c.hand_turn = pose.get('turn', 1)
    try:
        c.blob(0, 0, 9, 8.6 / c.hand_turn, tone[0], .9, 3)  # the skin runs on over the wrist
        if kind in ('grip', 'fist'):
            closed(c, tone, light, crease, palm, None, thumbless)
        elif kind == 'point':
            closed(c, tone, light, crease, palm, finger('index', POSES['point']), thumbless)
        else:
            spread(c, pose, tone, light, crease, palm, thumbless)
    finally:
        c.m.pop()


def digit(c, pts, w, tone, depth=(-3.5, -3)):
    c.shape(c.ribbon(pts, w), tone, depth=depth, blur=3, outline=2)


def nail(c, a, b, w, light, crease):
    """A small rounded nail at the tip of the bone a-b."""
    k = math.dist(a, b) or 1
    ux, uy = (b[0] - a[0]) / k, (b[1] - a[1]) / k
    x, y = b[0] + ux * .6, b[1] + uy * .6
    pts = [(-3.4, -.5), (-2.6, -.95), (1.6, -.9), (3.1, 0), (1.6, .9), (-2.6, .95), (-3.4, .5)]
    h = w * .3
    c.fill(c.smooth([(x + ux * p - uy * q * h, y + uy * p + ux * q * h) for p, q in pts]), light, .95)
    c.line([(x + ux * -3.2 - uy * -.8 * h, y + uy * -3.2 + ux * -.8 * h), (x + ux * -3.9, y + uy * -3.9), (x + ux * -3.2 - uy * .8 * h, y + uy * -3.2 + ux * .8 * h)], [.5, .9, .5], crease, .7)


def across(c, a, b, at, w, crease, opacity=.6, bow=1.0):
    """A crease across a finger at the point `at`, square to the bone a-b."""
    k = math.dist(a, b) or 1
    ux, uy = (b[0] - a[0]) / k, (b[1] - a[1]) / k
    h = w * .34
    c.line([(at[0] - uy * -h, at[1] + ux * -h), (at[0] + ux * bow, at[1] + uy * bow), (at[0] - uy * h, at[1] + ux * h)], [.3, 1.1, .3], crease, opacity)


BODY = [(-1, -10.5), (3, -11.5), (14, -14.5), (28, -18.6), (42, -19.4), (51, -18), (55, -13.6), (54, -9), (58, -4.4), (55, .4), (54.6, 4.8), (50, 9.2), (47.6, 13.4), (44, 18.4),
        (33, 19.4), (18, 16.6), (5, 12.4), (-1, 10.5)]


def wrist(c, pts):
    """Open the hand's edge to the forearm's width at the wrist, however far the hand is turned: no step, no tick."""
    grow = 12 / c.hand_turn - 10.6
    return [(x, y + math.copysign(grow * min(1, max(0, (16 - x) / 16)), y), *more) for x, y, *more in pts]


def palm_body(c, tone, reach=0):
    d = c.smooth(wrist(c, [(px - reach * (px > 40), py) for px, py in BODY]))
    c.fill(d, tone[0])
    with c.clip(d):
        c.blob(24, 17, 26, 5, tone[1], .32, 4)
    c.line(wrist(c, [(-2, 10.6), (5, 12.4), (18, 16.6), (33, 19.4), (43 - reach, 18.6)]), [2.4, 2, 2.2, 2.1, 1.2])


def thumb_join(c, tone, web, thumbless):
    """Back of the hand: the thumb grows out of the hand as one skin surface (owner, 2026-12-29). No ink line runs
    between them; ink begins only at the web, where thumb and hand really part."""
    edge = [(-2, -10.6), (3, -11.5), (14, -14.5), (28, -18.6), (42, -19.4), (50, -18.4)]
    if thumbless:
        c.line(wrist(c, edge), [2.4, 2, 2.2, 2.2, 2, 1])
        return
    c.line(wrist(c, [(-2, -10.6), (2, -11.2), (4, -12)]), [2.4, 2, 1.8])
    c.line([(5, -8), (12, -11), (20, -15.5), (web - 7, -18.6)], [9, 9, 8, 5], tone[0], 1, 1.6)  # skin over the join
    c.line([(web, -19.2), ((web + 50) / 2, -19.6), (50, -18.4)], [.4, 1.9, 1])


def spread(c, pose, tone, light, crease, palm, thumbless):
    t = thumb(pose)
    if not palm and not thumbless:  # the thumb lies behind the palm when the back is seen
        digit(c, t, THUMB_WIDTH, tone)
        nail(c, t[2], t[3], THUMB_WIDTH[3], light, crease)
        across(c, t[1], t[2], t[2], THUMB_WIDTH[2], crease, .5)
    for name in reversed(DIGITS):
        pts, w = finger(name, pose), WIDTH[name]
        digit(c, pts, w, tone)
        if palm:
            for i in (1, 2):
                across(c, pts[i - 1], pts[i], pts[i], w[i], crease)
        else:
            nail(c, pts[2], pts[3], w[3], light, crease)
            across(c, pts[0], pts[1], pts[1], w[1], crease, .5, -.8)
            across(c, pts[1], pts[2], pts[2], w[2], crease, .4, -.8)
    palm_body(c, tone)
    if palm:
        c.line(wrist(c, [(-2, -10.6), (3, -11.4), (9, -13)]), [2.4, 2, 1.2])
        c.line([(29, -18.8), (42, -19.4), (50, -18.4)], [1.2, 2, 1])
        digit(c, t, THUMB_WIDTH, tone)
        across(c, t[1], t[2], t[2], THUMB_WIDTH[2], crease)
        d = c.smooth([(2, -11), (12, -13.5), (24, -14.5), (27, -8), (20, 0), (8, 3), (1, -2)])  # the ball of the thumb
        c.fill(d, tone[0], 1, 1.6)
        c.blob(14, -7.5, 8, 4.5, light, .55, 3)
        c.blob(27, 11, 13, 4.5, light, .35, 3)
        c.line([(31, -15), (26, -4), (15, 3.5), (6, 5)], [.4, 1.5, 1.3, .3], crease, .8)      # life line
        c.line([(33, -13), (33, -2), (27, 9)], [.3, 1.2, .3], crease, .6)                       # head line
        c.line([(46, -7), (42, 2), (41, 14)], [.3, 1.2, .4], crease, .6)                        # heart line
        for (px, py), w in (((57, -13.8), 7), ((60, -4.4), 7), ((56.6, 4.8), 7), ((49.6, 13.4), 6)):
            c.line([(px, py - w / 2), (px + .8, py), (px, py + w / 2)], [.3, 1.1, .3], crease, .6)  # where each finger meets the palm
    else:
        thumb_join(c, tone, 26 if pose['thumb'][0] < -45 else 37, thumbless)
        for name in DIGITS:
            px, py = KNUCKLE[name]
            c.blob(px - 1, py, 4.2, 3.4, light, .45, 2)
            c.line([(px + 2, py - 3), (px + 4, py), (px + 2, py + 3)], [.3, 1, .3], crease, .45)
            c.line([(px - 8, py * .93), (px - 22, py * .66)], [1.8, .4], tone[1], .28, 1)
    webs = [(56, -9.2), (56.6, .4), (52, 9.2)]
    for px, py in webs:  # the soft skin between two fingers
        c.line([(px - 1.4, py - 1.6), (px - 3, py), (px - 1.4, py + 1.6)], [.8, 1.8, .8])


def closed(c, tone, light, crease, palm, index, thumbless):
    """A hand closed round something, or pointing: `index` is then the straight finger's joints."""
    names = [n for n in DIGITS if not (index and n == 'index')]
    rows = {'index': (-13.2, 0), 'middle': (-4.3, 1.6), 'ring': (4.7, .6), 'little': (13, -3)}
    if index:
        index = [(30, -12.2), *index]
        rows = {'middle': (-3.6, -1), 'ring': (5, -2), 'little': (13, -5)}
        digit(c, index, (11.4, *WIDTH['index']), tone)
        if palm:
            for i in (2, 3):
                across(c, index[i - 1], index[i], index[i], WIDTH['index'][i - 1], crease)
        else:
            nail(c, index[3], index[4], WIDTH['index'][3], light, crease)
            across(c, index[1], index[2], index[2], WIDTH['index'][1], crease, .5, -.8)
    if not palm and not thumbless:  # only the thumb's end shows beyond the index
        t = [(8, -9), (24, -18.5), (38, -23), (48, -20)] if not index else [(8, -9), (24, -19), (38, -23.6), (47, -21.5)]
        digit(c, t, THUMB_WIDTH, tone)
        nail(c, t[2], t[3], THUMB_WIDTH[3], light, crease)
    if not palm:
        for n in reversed(names):  # first bones to the knuckle bend; the rest of the finger is on the far side
            y, o = rows[n]
            digit(c, [(34, y), (45 + o, y), (54 + o, y + .4)], [w * 1.05 for w in WIDTH[n][:3]], tone)
    body = [(-1, -10.5), (3, -11.5), (14, -14.5), (28, -18.4), (39, -18.6), (43, -9), (44, 0), (42.5, 10), (37, 18.4), (24, 18.6), (8, 13.4), (-1, 10.5)]
    d = c.smooth(wrist(c, body))
    c.fill(d, tone[0])
    with c.clip(d):
        c.blob(22, 16, 24, 5, tone[1], .32, 4)
    c.line(wrist(c, [(-2, 10.6), (8, 13.4), (24, 18.6), (37, 18.6)]), [2.4, 2.2, 2.2, 1.2])
    if palm:
        c.line(wrist(c, [(-2, -10.6), (3, -11.5), (14, -14.5), (28, -18.4), (39, -18.8)]), [2.4, 2, 2.2, 2.2, 1.2])
    else:
        thumb_join(c, tone, 37, thumbless)
    if palm:  # the fingers come back over what is held: middle joint far out, nail toward the wrist
        for n in reversed(names):
            y, o = rows[n]
            pts = [(50 + o, y), (40 + o, y + .3), (28 + o * .5, y + .6)]
            digit(c, pts, [w * 1.06 for w in WIDTH[n][:3]], tone)
            nail(c, pts[1], pts[2], WIDTH[n][2], light, crease)
            across(c, pts[0], pts[1], pts[1], WIDTH[n][1], crease, .5, .8)
        t = [(7, -7), (21, -15.5), (33, -12), (44, -6.5)] if not index else [(7, -7), (21, -14), (33, -9), (43, -3)]
        digit(c, t, THUMB_WIDTH, tone)
        nail(c, t[2], t[3], THUMB_WIDTH[3], light, crease)
        across(c, t[1], t[2], t[2], THUMB_WIDTH[2], crease, .5)
        c.blob(10, -5, 9, 6, tone[0], 1, 2.4)
    else:
        for n in names:
            y, o = rows[n]
            c.blob(41, y, 4, 3.4, light, .45, 2)
            c.line([(41 + o, y - 3.2), (43.4 + o, y), (41 + o, y + 3.2)], [.3, 1.2, .3], crease, .55)
