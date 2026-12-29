"""Painting primitives of the J09 v5 method, usable at any place, size and mirroring in one scene.

Every point goes through the current transform, so light always comes from the upper left, also on a figure that is
turned over. Curves, ribbons, clipped soft shading, folds and ink lines are the ones of j09-woman-test/v2/draw.py.
"""
import math
import random

INK = '#4a2717'


class Canvas:
    def __init__(self, w=1536, h=1024, plain=False):
        self.plain = plain  # line art for colouring: white shapes, ink lines, no paint
        self.w, self.h = w, h
        self.defs, self.body, self.blurs, self.m, self.n = [], [], {}, [(1, 0, 0, 1, 0, 0)], 0
        self.hands = []  # every hand drawn, for the close-up check
        self.necks = []  # (neck's top, the place on the head it must meet) for every person
        self.rng = random.Random(9)

    # ---- transform: x' = a x + c y + e, y' = b x + d y + f
    def push(self, x=0, y=0, scale=1, rot=0, flip=False, sx=1):
        r = math.radians(rot)
        k = -1 if flip else 1
        a, b, c, d = math.cos(r) * scale * k * sx, math.sin(r) * scale * k * sx, -math.sin(r) * scale, math.cos(r) * scale
        if flip:
            b, c = -math.sin(r) * scale * sx, math.sin(r) * scale
        A, B, C, D, E, F = self.m[-1]
        self.m.append((A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * x + C * y + E, B * x + D * y + F))
        return self

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.m.pop()

    @property
    def s(self):
        a, b, c, d, *_ = self.m[-1]
        return math.sqrt(abs(a * d - b * c))

    def t(self, p):
        a, b, c, d, e, f = self.m[-1]
        return (a * p[0] + c * p[1] + e, b * p[0] + d * p[1] + f, *p[2:])

    def add(self, s):
        self.body.append(s)

    def blur(self, size):
        size = max(.6, round(size * 2) / 2)
        if size not in self.blurs:
            self.blurs[size] = f'b{str(size).replace(".", "_")}'
        return f'filter="url(#{self.blurs[size]})"'

    def svg(self):
        blurs = ''.join(f'<filter id="{k}" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB">'
                        f'<feGaussianBlur stdDeviation="{v}"/></filter>' for v, k in self.blurs.items())
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" viewBox="0 0 {self.w} {self.h}">'
                f'<defs>{blurs}{"".join(self.defs)}</defs>{"".join(self.body)}</svg>\n')

    # ---- paths (made in page units)
    def smooth(self, pts, closed=True):
        return smooth([self.t(p) for p in pts], closed)

    def ribbon(self, pts, widths):
        return ribbon([self.t(p)[:2] for p in pts], [w * self.s for w in widths])

    # ---- paint
    def fill(self, d, color, opacity=1, blur=0, extra=''):
        if self.plain:
            if opacity < .85 or blur * self.s > 4:
                return
            color, opacity, blur = ('#1d1d1d' if dark(color) else '#ffffff'), 1, 0
        self.add(f'<path d="{d}" fill="{color}" opacity="{opacity}" {self.blur(blur * self.s) if blur else ""} {extra}/>')

    def stroke(self, d, width=3, color=INK, opacity=1):
        if self.plain:
            if not dark(color):
                return
            width, color, opacity = max(width * 1.15, 2.4 / self.s), '#1d1d1d', 1
        self.add(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{max(.9, width * self.s):.2f}" opacity="{opacity}" '
                 'stroke-linejoin="round" stroke-linecap="round"/>')

    def line(self, pts, widths, color=INK, opacity=1, blur=0):
        if self.plain:
            if not dark(color) or opacity < .55 or blur:
                return
            opacity = 1
        self.fill(self.ribbon(pts, widths), color, opacity, blur)

    def blob(self, cx, cy, rx, ry, color, opacity=1, blur=8, angle=0):
        pts = [(cx + rx * math.cos(a) * math.cos(math.radians(angle)) - ry * math.sin(a) * math.sin(math.radians(angle)),
                cy + rx * math.cos(a) * math.sin(math.radians(angle)) + ry * math.sin(a) * math.cos(math.radians(angle)))
               for a in (k * math.pi / 6 for k in range(12))]
        self.fill(self.smooth(pts), color, opacity, blur)

    def clip(self, d):
        return Clip(self, d)

    def inner(self, d, dx, dy, color, opacity, blur):
        """The part of the shape that its own copy, moved by (dx, dy), does not cover."""
        k = self.s
        x0, y0, x1, y1 = bounds(d)
        m = 60 * k + abs(dx * k) + abs(dy * k)
        x0, y0, x1, y1 = x0 - m, y0 - m, x1 + m, y1 + m
        self.add(f'<path d="M{x0:.0f} {y0:.0f}H{x1:.0f}V{y1:.0f}H{x0:.0f}Z {d}" transform="translate({dx * k:.1f} {dy * k:.1f})" '
                 f'fill="{color}" fill-rule="evenodd" opacity="{opacity}" {self.blur(blur * k)}/>')

    def shape(self, d, tones, folds=(), depth=(-14, -8), blur=8, outline=3, paint=None):
        """Base colour, core shadow, rim light, folds, then the ink outline. tones = (base, shade, light)."""
        base, shade, light = tones
        if self.plain:
            self.add(f'<path d="{d}" fill="#ffffff"/>')
            for pts, w in folds:
                self.line(pts, [.4, 2.4, 1.8, .4], INK)
            if outline:
                self.stroke(d, outline)
            return
        self.fill(d, base)
        with self.clip(d):
            self.inner(d, *depth, shade, .62, blur)
            self.inner(d, depth[0] * .35, depth[1] * .35, shade, .4, blur * .4)
            self.inner(d, -depth[0] * .5, -depth[1] * .5, light, .6, blur)
            for pts, w in folds:
                self.fold(pts, w, shade, light)
            if paint:
                paint()
        if outline:
            self.stroke(d, outline)

    def fold(self, pts, w, shade, light):
        self.line(pts, [1, w, w * .7, 1], shade, .62, 3)
        a, b = self.t(pts[0]), self.t(pts[-1])
        side = -1 if self.m[-1][0] >= 0 else 1
        self.line([(x + side * w * .75, y - 1) for x, y in pts], [1, w * .65, w * .45, 1], light, .6, 3)
        self.line(pts, [.3, 2.2, 1.6, .3], INK, .5)

    def between(self, a, b, n, widths, colors, opacity=.8, jitter=2, start=0, end=1):
        """n brush strokes whose paths run from guide a to guide b: hair, beards, grass, wood, woven cloth."""
        if self.plain:
            return
        a, b = resample(a, 7), resample(b, 7)
        for i in range(n):
            k = start + (end - start) * (i + .5) / n
            off = [self.rng.uniform(-jitter, jitter) for _ in range(2)]
            pts = [(p[0] + (q[0] - p[0]) * k + off[0], p[1] + (q[1] - p[1]) * k + off[1]) for p, q in zip(a, b)]
            self.line(pts, widths, colors[i % len(colors)], opacity)


def dark(color):
    return color.startswith('#') and sum(int(color[i:i + 2], 16) * k for i, k in ((1, .3), (3, .59), (5, .11))) < 72


class Clip:
    def __init__(self, c, d):
        self.c, self.d = c, d

    def __enter__(self):
        self.c.n += 1
        self.c.defs.append(f'<clipPath id="c{self.c.n}"><path d="{self.d}"/></clipPath>')
        self.c.add(f'<g clip-path="url(#c{self.c.n})">')

    def __exit__(self, *_):
        self.c.add('</g>')


def bounds(d):
    import re
    n = [float(v) for v in re.findall(r'-?\d+\.?\d*', re.sub(r'A[^LCMZ]*', '', d))]
    return min(n[::2]), min(n[1::2]), max(n[::2]), max(n[1::2])


def smooth(points, closed=True, tension=1.0):
    """Catmull-Rom curve as Bezier segments. (x, y, 'c') is a sharp corner."""
    n = len(points)
    d = [f'M{points[0][0]:.1f} {points[0][1]:.1f}']
    for i in range(n if closed else n - 1):
        p1, p2 = points[i], points[(i + 1) % n]
        p0 = points[(i - 1) % n] if closed or i else p1
        p3 = points[(i + 2) % n] if closed or i + 2 < n else p2
        k = tension / 6
        a = p1[:2] if len(p1) > 2 else (p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k)
        b = p2[:2] if len(p2) > 2 else (p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k)
        d.append(f'C{a[0]:.1f} {a[1]:.1f} {b[0]:.1f} {b[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}')
    return ''.join(d) + ('Z' if closed else '')


def sample(points, steps=10):
    out, n = [], len(points)
    for i in range(n - 1):
        p0, p1, p2, p3 = points[max(i - 1, 0)], points[i], points[i + 1], points[min(i + 2, n - 1)]
        for s in range(steps):
            t = s / steps
            out.append(tuple(.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                                   + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    out.append(tuple(points[-1][:2]))
    return out


def resample(points, n):
    line = sample([p[:2] for p in points]) if len(points) > 2 else [p[:2] for p in points]
    total, at = [0], 0
    for a, b in zip(line, line[1:]):
        total.append(total[-1] + math.dist(a, b))
    out = []
    for i in range(n):
        goal = total[-1] * i / (n - 1)
        while at < len(total) - 2 and total[at + 1] < goal:
            at += 1
        span = total[at + 1] - total[at] or 1
        k = (goal - total[at]) / span
        out.append(tuple(line[at][j] + (line[at + 1][j] - line[at][j]) * k for j in (0, 1)))
    return out


def ribbon(points, widths):
    """A filled stroke whose width changes along the line."""
    line = sample(points)
    left, right = [], []
    for i, (x, y) in enumerate(line):
        t = i / (len(line) - 1) * (len(widths) - 1)
        k = min(int(t), len(widths) - 2)
        w = (widths[k] + (widths[k + 1] - widths[k]) * (t - k)) / 2
        a, b = line[max(i - 1, 0)], line[min(i + 1, len(line) - 1)]
        length = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
        nx, ny = -(b[1] - a[1]) / length, (b[0] - a[0]) / length
        left.append((x + nx * w, y + ny * w))
        right.append((x - nx * w, y - ny * w))
    # At a sharp bend (an elbow) the inner edge would turn over itself: leave out the points that lie inside the stroke.
    def clear(side):
        half = [math.dist(p, q) for p, q in zip(side, line)]
        return [p for i, p in enumerate(side) if i in (0, len(side) - 1)
                or all(math.dist(p, q) > min(half[i], h) - .6 for q, h in zip(line, half))]

    left, right = clear(left), clear(right)

    def cap(centre, start, end):
        r = math.dist(centre, start)
        return f'A{r:.1f} {r:.1f} 0 0 0 {end[0]:.1f} {end[1]:.1f}' if r > .3 else f'L{end[0]:.1f} {end[1]:.1f}'

    def pts(seq):
        return ''.join(f'L{x:.1f} {y:.1f}' for x, y in seq)

    return (f'M{left[0][0]:.1f} {left[0][1]:.1f}' + pts(left[1:]) + cap(line[-1], left[-1], right[-1])
            + pts(right[::-1][1:]) + cap(line[0], right[0], left[0]) + 'Z')


def lerp(a, b, t):
    return [(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t) for p, q in zip(a, b)]


def bumpy(points, amp, every, rng):
    """Curly outline: a scalloped version of a closed outline."""
    count = max(4, int(sum(math.dist(a[:2], b[:2]) for a, b in zip(points, points[1:] + points[:1])) / every))
    line = resample(points + points[:1], count * 4 + 1)
    out = []
    for i, p in enumerate(line[:-1]):
        a, b = line[i - 1] if i else line[-2], line[i + 1]
        length = math.dist(a, b) or 1
        k = amp * (-.35, .75, 1, .75)[i % 4] * rng.uniform(.85, 1.2)
        out.append((p[0] + (b[1] - a[1]) / length * k, p[1] - (b[0] - a[0]) / length * k))
    return out


def mix(a, b, t):
    pa, pb = (tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in (a, b))
    return '#' + ''.join(f'{round(x + (y - x) * t):02x}' for x, y in zip(pa, pb))


def tones(base, dark=.42, light=.42):
    """Warm shadow and light of a cloth or stone colour."""
    return base, mix(base, '#3b1c10', dark), mix(base, '#fff3d4', light)
