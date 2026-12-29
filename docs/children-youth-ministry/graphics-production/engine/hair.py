"""Hair of every person: a style is a hairline, an outline, an edge and a texture (owner, 2026-12-29: people must not all
have the same hair). Head frame of people.py: eye line y = 0, facing left; written for the three-quarter head (t = 1).
"""
import math

from paint import bumpy, mix, resample

OUTER = [(-60, -14), (-66, -42), (-58, -74), (-30, -99), (10, -108), (54, -98), (88, -66), (101, -22), (95, 10), (82, 40)]
SIDEBURN = [(68, 40), (71, 12), (60, 6), (57, -14)]
LINES = {  # the hairline from the near temple to the far one
    'round': [(50, -38), (30, -56), (2, -62), (-26, -60), (-46, -46), (-55, -28)],
    'side': [(52, -36), (42, -60), (30, -66), (8, -56), (-20, -46), (-42, -38), (-56, -22)],
    'high': [(54, -44), (45, -68), (26, -80), (10, -70), (-8, -70), (-22, -78), (-31, -88)],
    'up': [(52, -40), (36, -62), (6, -72), (-26, -72), (-48, -58), (-57, -34)],
    'bangs': [(52, -14), (34, -30), (4, -35), (-26, -32), (-46, -27), (-55, -14)],
    'messy': [(52, -20), (40, -46, 'c'), (28, -28), (16, -52, 'c'), (0, -30), (-10, -54, 'c'), (-26, -32), (-36, -52, 'c'), (-50, -26)],
    'centre': [(54, -8), (24, -46), (-22, -70), (-46, -44), (-56, -8)],
    'across': [(56, -8), (46, -42), (26, -70), (0, -56), (-32, -38), (-57, -6)],
}
# line: hairline; full: size of the hair about the skull; edge and texture; part: where the strands start; tail: drawn behind.
STYLES = {
    'short': dict(line='side', part=(36, -100)),
    'neat': dict(line='round', full=.97, part=(-8, -102)),
    'crop': dict(line='up', full=.94, texture='stipple'),
    'wavy': dict(line='side', full=1.03, edge=(3.4, 30), texture='waves', part=(30, -100)),
    'curly': dict(line='round', edge=(6.5, 13), texture='curls'),
    'coil': dict(line='round', full=.99, edge=(3, 7.5), texture='coils'),
    'swept': dict(line='up', full=1.02, lift=12, part=(-44, -86)),
    'receding': dict(line='high', full=.96, part=(10, -100)),
    'fringe': dict(line='bangs', part=(6, -102)),
    'tousled': dict(line='messy', full=1.02, tufts=True, part=(6, -98)),
    'page': dict(line='bangs', tail='page', part=(6, -102), ear=False),
    'long': dict(line='centre', tail='long', part=(-20, -98), ear=False),
    'mane': dict(line='centre', tail='mane', edge=(3, 20), part=(-20, -98), ear=False),
    'side': dict(line='across', tail='long', part=(26, -100), ear=False),
    'waves': dict(line='across', full=1.03, edge=(3.4, 32), texture='waves', tail='waves', part=(26, -100), ear=False),
    'curls': dict(line='centre', full=1.05, edge=(6, 15), texture='curls', tail='curls', ear=False),
    'bob': dict(line='bangs', tail='bob', part=(4, -102), ear=False),
    'braid': dict(line='centre', tail='long', part=(-20, -98), ear=False),
    'braids': dict(line='centre', part=(-20, -98), tail='braids'),
    'bun': dict(line='across', part=(26, -100), tail='bun'),
    'topbun': dict(line='up', full=.97, part=(40, -104), tail='topbun'),
    'ponytail': dict(line='up', full=.98, part=(92, -40), tail='ponytail'),
    'puffs': dict(line='up', full=.96, edge=(3, 8), texture='coils', tail='puffs'),
}
TAILS = {
    'long': [(-20, -90), (50, -98), (98, -50), (104, 20), (100, 90), (112, 150), (88, 186), (46, 176), (30, 100), (20, 0)],
    'mane': [(-20, -90), (50, -98), (92, -54), (94, 0), (86, 48), (92, 92), (80, 120), (56, 112), (34, 78), (20, 0)],
    'waves': [(-20, -90), (50, -100), (102, -50), (112, 20), (112, 90), (118, 134), (90, 160), (46, 150), (28, 90), (20, 0)],
    'curls': [(-24, -96), (44, -114), (108, -74), (130, -6), (130, 56), (108, 104), (66, 108), (36, 80), (20, 0)],
    'bob': [(-20, -90), (50, -98), (98, -50), (108, 10), (108, 62), (94, 94), (62, 92), (36, 76), (20, 0)],
    'page': [(-20, -90), (50, -98), (98, -50), (104, 10), (100, 56), (84, 76), (56, 74), (34, 60), (20, 0)],
    'ponytail': [(82, -58), (110, -74), (136, -46), (142, 6), (136, 66), (120, 106), (112, 70), (110, 20), (96, -14)],
}
LOWER = [(96, 6), (99, 34), (92, 58), (76, 62)]  # nape of long hair


def ring(x, y, r, squash=1.0):
    return [(x + r * math.cos(a), y + r * squash * math.sin(a)) for a in (k * math.pi / 5 for k in range(10))]


def plait(c, path, w, hair):
    c.shape(c.ribbon(path, [w, w * 1.08, w * .92, w * .45]), hair, depth=(-6, -4), blur=4)
    for x, y in resample(path, 9)[1:-1]:
        c.line([(x - w * .46, y - 8), (x, y + 3), (x + w * .46, y - 8)], [1, 2.4, 1], hair[1])
    x, y = resample(path, 9)[7]
    c.line([(x - w * .3, y), (x + w * .3, y)], [6, 6], '#a9573a')


def texture(c, kind, hair, rng, box, part=None, ends=None):
    """Strands, waves or curls inside the current clip."""
    x0, y0, x1, y1 = box
    area = (x1 - x0) * (y1 - y0) / 27000
    if kind == 'curls':
        for _ in range(int(64 * area)):
            x, y, r = rng.uniform(x0, x1), rng.uniform(y0, y1), rng.uniform(5, 9)
            c.line([(x - r, y), (x - r * .3, y - r), (x + r, y - r * .2), (x + r * .3, y + r * .8)], [.5, 2.6, 2, .5], rng.choice([hair[2], hair[1], hair[2]]), .6)
    elif kind in ('coils', 'stipple'):
        for _ in range(int((170 if kind == 'coils' else 120) * area)):
            x, y, r = rng.uniform(x0, x1), rng.uniform(y0, y1), 2.7 if kind == 'coils' else 1.5
            c.line([(x - r, y), (x, y - r), (x + r, y)], [.4, 1.7, .4], rng.choice([hair[2], hair[1], hair[2]]), .55)
    elif part:
        line = resample(ends, 35)
        for k in range(34):
            f = (k + rng.random() * .6) / 34
            end = line[int(f * 34)]
            mid = ((part[0] + end[0]) / 2 + (end[0] - part[0]) * .18, (part[1] + end[1]) / 2 - 16)
            path = [(part[0] + rng.uniform(-8, 8), part[1]), mid, (end[0], end[1] + 4)]
            if kind == 'waves':
                path = [(x + 4.5 * math.sin(i * 1.5 + k * .3), y + 3 * math.cos(i * 1.5)) for i, (x, y) in enumerate(resample(path, 8))]
            c.line(path, [.6, 3, 1], [hair[2], hair[1], hair[0]][k % 3], .5)


def at(t):
    """Move a point of the three-quarter head to the head turned by t."""
    def outer(q):
        return (q[0] * t + (q[0] - 17) * .92 * (1 - t), *q[1:])

    def inner(q):
        return (q[0] * t + (q[0] * 1.03 - 1) * (1 - t), *q[1:])
    return outer, inner


def behind(c, style, t, hair):
    """What hangs or stands behind the head; drawn before the face."""
    s, (outer, _), rng = STYLES.get(style, {}), at(t), c.rng
    tail = s.get('tail')
    if tail in TAILS:
        pts = [outer(q) for q in TAILS[tail]]
        edge = s.get('edge')
        d = c.smooth(bumpy(pts, edge[0] * 1.3, edge[1], rng) if edge else pts)
        c.shape(d, hair, depth=(-10, -7), blur=6)
        with c.clip(d):
            if s.get('texture') == 'curls':
                texture(c, 'curls', hair, rng, (0, -110, 130, 110))
            else:
                low = max(y for _, y in TAILS[tail])
                c.between([(30, -80), (40, 40), (52, low - 8)] if tail != 'ponytail' else [(92, -60), (112, 0), (118, low)],
                          [(80, -70), (104, 40), (104, low - 24)] if tail != 'ponytail' else [(112, -70), (138, 0), (130, low - 30)], 14, [1, 4, 1.5], [hair[2], hair[1]], .6, 3)
        if tail == 'ponytail':
            c.line([outer((88, -52)), outer((100, -36)), outer((104, -20))], [6, 9, 6], '#a9573a')
    elif tail == 'bun':
        c.shape(c.smooth([outer(q) for q in ((78, -52), (104, -62), (124, -42), (122, -14), (100, -4), (80, -18))]), hair, depth=(-6, -5), blur=5)
    elif tail == 'topbun':
        c.shape(c.smooth([outer(q) for q in ring(44, -120, 28, .86)]), hair, depth=(-6, -5), blur=5)
        c.line([outer((20, -104)), outer((44, -98)), outer((68, -98))], [5, 7, 5], '#7a4a2a')
    elif tail == 'puffs':
        for x, y, r in ((-40, -98, 27), (98, -72, 34)):
            d = c.smooth(bumpy([outer(q) for q in ring(x, y, r)], 3, 8, rng))
            c.shape(d, hair, depth=(-6, -5), blur=5)
            with c.clip(d):
                texture(c, 'coils', hair, rng, (x - r, y - r, x + r, y + r))
    elif tail == 'braids':
        plait(c, [(-50, 26), (-62, 74), (-60, 124), (-54, 166)], 20, hair)


def before(c, style, t, hair, woman):
    """The hair on the head itself, over the face."""
    s, (outer, inner), rng = STYLES[style], at(t), c.rng
    full, lift = s.get('full', 1), s.get('lift', 0)
    top = [(12 + (x - 12) * full, -20 + (y + 20) * full - lift * max(0, -y - 40) / 60 * (1.2 if x < 20 else .6)) for x, y in OUTER]
    if s['line'] == 'high':
        top[:3] = [(-34 + 22 * (1 - t), -94)]
    elif s['line'] == 'up':
        top[0] = (-58, -30)
    if s.get('tail') in ('long', 'waves', 'bob', 'page') or style == 'curls':
        top = top[:-1] + LOWER
        near = [(62, 34), (60, 12)]
    elif woman:
        near = [(70, 26), (64, 4)]
    else:
        near = SIDEBURN
    if s.get('tufts'):  # short locks stand up here and there
        top[2:2] = [(-63, -60, 'c')]
        top[4:6] = [(-32, -104, 'c'), (-20, -101), (-2, -111, 'c'), (12, -106), (30, -111, 'c'), (44, -101)]
    pts = [outer(q) for q in top] + [inner(q) for q in near + LINES[s['line']]]
    edge = s.get('edge')
    d = c.smooth(bumpy([q[:2] for q in pts], *edge, rng) if edge else pts)
    c.shape(d, hair, depth=(-9, -7), blur=6, outline=2.8)
    with c.clip(d):
        line = [inner(q)[:2] for q in LINES[s['line']][::-1] + near[::-1]] + [outer((90, 40))]
        texture(c, s.get('texture', 'strands'), hair, rng, (-70, -112, 104, 50), outer(s['part']) if 'part' in s else None, line)
    if s.get('tail') == 'braids':
        plait(c, [outer(q) for q in ((82, 26), (92, 74), (86, 126), (78, 170))], 23, hair)
    elif style == 'braid':
        plait(c, [outer(q) for q in ((76, 30), (86, 80), (74, 130), (68, 176))], 26, hair)


def shows_ear(style):
    return STYLES.get(style, {}).get('ear', True)


__all__ = ['STYLES', 'before', 'behind', 'mix', 'shows_ear']
