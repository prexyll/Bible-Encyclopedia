"""Draw the J09 Samaritan woman (quality test v2) as an SVG master.

    python3 content-review/j09-woman-test/v2/draw.py OUT.svg

Canvas 680 x 980, same ground anchor (395, 907) as the current drawing. Light from the upper left.
Method: anatomy landmarks -> smooth Bezier outlines -> clipped soft shading -> cloth folds -> linework.
"""
import math
import sys

W, H = 680, 980
INK = '#4a2717'
defs, body = [], []
_n = 0


# ---------- paths ----------
def smooth(points, closed=True, tension=1.0):
    """Catmull-Rom curve through the points as Bezier segments. (x, y, 'c') is a sharp corner."""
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


def sample(points, steps=12):
    """Points along an open Catmull-Rom line."""
    out, n = [], len(points)
    for i in range(n - 1):
        p0, p1, p2, p3 = points[max(i - 1, 0)], points[i], points[i + 1], points[min(i + 2, n - 1)]
        for s in range(steps):
            t = s / steps
            out.append(tuple(.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                                   + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    out.append(tuple(points[-1][:2]))
    return out


def ribbon(points, widths):
    """A filled stroke whose width changes along the line (brush line, limb, finger, fold)."""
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

    def cap(centre, start, end):
        r = math.dist(centre, start)
        return f'A{r:.1f} {r:.1f} 0 0 0 {end[0]:.1f} {end[1]:.1f}' if r > .3 else f'L{end[0]:.1f} {end[1]:.1f}'

    def pts(seq):
        return ''.join(f'L{x:.1f} {y:.1f}' for x, y in seq)

    return (f'M{left[0][0]:.1f} {left[0][1]:.1f}' + pts(left[1:]) + cap(line[-1], left[-1], right[-1])
            + pts(right[::-1][1:]) + cap(line[0], right[0], left[0]) + 'Z')


# ---------- painting ----------
def add(s):
    body.append(s)


def fill(d, color, extra=''):
    add(f'<path d="{d}" fill="{color}" {extra}/>')


def line(points, widths, color=INK, opacity=1, blur=0):
    f = f' filter="url(#b{blur})"' if blur else ''
    add(f'<path d="{ribbon(points, widths)}" fill="{color}" opacity="{opacity}"{f}/>')


class clip:
    def __init__(self, d):
        self.d = d

    def __enter__(self):
        global _n
        _n += 1
        defs.append(f'<clipPath id="c{_n}"><path d="{self.d}"/></clipPath>')
        add(f'<g clip-path="url(#c{_n})">')

    def __exit__(self, *_):
        add('</g>')


def inner(d, dx, dy, color, opacity, blur):
    """Soft shading inside a shape: the shape, moved by (dx, dy), is left unpainted."""
    add(f'<path d="M-200-200H900V1200H-200Z {d}" transform="translate({dx} {dy})" fill="{color}" '
        f'fill-rule="evenodd" opacity="{opacity}" filter="url(#b{blur})"/>')


def blob(cx, cy, rx, ry, color, opacity, blur=8, angle=0):
    add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{color}" opacity="{opacity}" '
        f'transform="rotate({angle} {cx} {cy})" filter="url(#b{blur})"/>')


def shape(d, base, shade, light, folds=(), depth=(-16, -8), blur=8, outline=3.4, paint=None):
    """Base colour, core shadow, rim light, folds, then the outline."""
    fill(d, base)
    with clip(d):
        inner(d, depth[0], depth[1], shade, .72, blur)
        inner(d, depth[0] * .35, depth[1] * .35, shade, .45, 3)
        inner(d, -depth[0] * .55, -depth[1] * .55, light, .55, blur)
        for points, width in folds:
            line(points, [1, width, width * .7, 1], shade, .7, 3)
            moved = [(x - width * .75, y - 1) for x, y in points]
            line(moved, [1, width * .65, width * .45, 1], light, .65, 3)
            line(points, [.3, 2.4, 1.6, .3], INK, .38)
        if paint:
            paint()
    if outline:
        add(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{outline}" stroke-linejoin="round"/>')


SKIN, SKIN_D, SKIN_L = '#bd7d52', '#7f4128', '#e8ae7c'
ROBE, ROBE_D, ROBE_L = '#b4603f', '#6f2c20', '#dd9066'
BLUE, BLUE_D, BLUE_L = '#4f7f8a', '#24454f', '#8fb8b9'
LINEN, LINEN_D, LINEN_L = '#eeddb8', '#a98a5c', '#fff5da'
HAIR, HAIR_D, HAIR_L = '#3a241a', '#170d09', '#7a5137'
LEATHER, LEATHER_D, LEATHER_L = '#80502d', '#43260f', '#b98455'


def skin(d, depth=(-9, -5), outline=3, paint=None, blur=5):
    shape(d, SKIN, SKIN_D, SKIN_L, depth=depth, blur=blur, outline=outline, paint=paint)


def finger(points, widths):
    d = ribbon(points, widths)
    skin(d, (-4, -3), 2.3, blur=3)
    return d


# ---------- the figure ----------
def shadow():
    blob(392, 928, 135, 17, '#4a3018', .34, 8)
    blob(385, 927, 80, 9, '#3a2410', .35, 5)


def back_cloth():
    d = smooth([(365, 130), (432, 118), (470, 170), (478, 250), (497, 330), (486, 392), (452, 372),
                (430, 300), (392, 240)])
    shape(d, '#d6c096', '#8a6c43', LINEN, folds=[([(440, 190), (462, 270), (474, 365)], 16)])


def foot(x, y, s):
    """A sandalled foot pointing left, sole on y."""
    def P(seq):
        return [(x + a * s, y + b * s, *c) for a, b, *c in seq]
    skin(smooth(P([(18, -58), (10, -30), (-20, -18), (-48, -13), (-52, -5), (-40, -1), (0, -3), (42, -5),
                   (50, -18), (44, -34), (46, -58)])), (-7, -4))
    for i in range(3):
        line(P([(-42 + i * 9, -13 - i * 1.2), (-44 + i * 9, -7), (-41 + i * 9, -3)]), [1, 2, 1], opacity=.75)
    sole = smooth(P([(-54, -5), (-30, -3), (0, -4), (42, -7), (53, -5), (48, 4), (12, 5), (-34, 5), (-52, 2)]))
    shape(sole, LEATHER, LEATHER_D, LEATHER_L, depth=(-4, -5), blur=3, outline=2.8)
    for strap, w in (([(-27, -18), (-16, -9), (-10, -4)], 7), ([(2, -26), (-8, -15), (-22, -4)], 6),
                     ([(10, -36), (27, -30), (46, -33)], 7)):
        d = ribbon(P(strap), [w * s, w * s])
        shape(d, LEATHER, LEATHER_D, LEATHER_L, depth=(-3, -3), blur=2, outline=1.8)


def reaching_arm():
    """Far arm: shoulder (330,292), elbow (283,392), wrist (217,402); the hand is open toward the well."""
    fore = smooth([(292, 376), (262, 385), (232, 391), (214, 393), (212, 414), (235, 417), (268, 418),
                   (295, 412)])
    skin(fore, (-5, -9))
    sleeve = smooth([(345, 262), (316, 278), (293, 318), (272, 366), (260, 384, 'c'), (270, 404),
                     (288, 424, 'c'), (312, 410), (338, 376), (360, 330), (368, 280)])
    shape(sleeve, ROBE, ROBE_D, ROBE_L,
          folds=[([(345, 292), (315, 340), (292, 380)], 12), ([(358, 330), (325, 372), (295, 405)], 10)])
    d = ribbon([(262, 383), (275, 403), (289, 421)], [7, 8, 7])
    shape(d, '#d8b37a', '#8f6a3a', '#f4dcae', depth=(-3, -3), blur=2, outline=2)
    # Hand, open and relaxed, thumb above: little finger first, so the nearer fingers overlap it.
    finger([(186, 415), (170, 421), (156, 423), (148, 422)], [12, 11, 9, 8])
    finger([(188, 408), (166, 413), (148, 414), (138, 411)], [13, 12, 10, 9])
    finger([(190, 401), (166, 403), (145, 402), (133, 398)], [13.5, 12.5, 10.5, 9])
    finger([(191, 395), (170, 393), (152, 390), (141, 385)], [13, 12, 10, 8.5])
    palm = smooth([(222, 391), (204, 388), (186, 389), (178, 397), (181, 411), (189, 421), (205, 420),
                   (222, 414)])
    skin(palm, (-6, -5), outline=0)
    line([(222, 391), (204, 388), (188, 389)], [1, 3, 2.4])
    line([(222, 415), (205, 421), (190, 421), (182, 418)], [1, 3, 2.6, 1.5])
    finger([(212, 395), (196, 382), (180, 375), (168, 375)], [19, 14, 10.5, 8.5])
    blob(214, 399, 11, 9, SKIN, 1, 3)
    line([(203, 402), (194, 407), (188, 415)], [.5, 2, .5], SKIN_D, .7)


def tunic():
    d = smooth([(362, 250), (336, 262), (318, 284), (325, 322), (334, 362), (338, 400), (333, 440),
                (318, 540), (304, 660), (292, 770), (280, 878, 'c'), (308, 889), (335, 880), (368, 894),
                (402, 884), (436, 893), (466, 882), (500, 884, 'c'), (484, 790), (474, 660), (470, 540),
                (462, 455), (446, 402), (456, 346), (468, 296), (448, 270), (414, 252), (390, 262)])

    def paint():
        blob(345, 640, 22, 190, ROBE_L, .5, 14, 8)
        blob(480, 660, 26, 220, ROBE_D, .55, 14, -6)
        blob(400, 442, 70, 16, ROBE_D, .65, 8)
        # Woven border above the hem.
        for dy, w, c in ((0, 13, '#d8b37a'), (-13, 3, '#e8cb93'), (13, 3, '#e8cb93')):
            line([(280, 852 + dy), (335, 858 + dy), (370, 868 + dy), (436, 866 + dy), (500, 858 + dy)],
                 [w, w, w, w], c, .9)
        for x in range(296, 494, 17):
            y = 852 + 14 * math.sin((x - 280) / 220 * math.pi)
            line([(x, y - 4), (x + 5, y), (x, y + 4)], [1.5, 2.5, 1.5], '#6f2c20', .85)

    shape(d, ROBE, ROBE_D, ROBE_L, paint=paint, depth=(-24, -6), blur=14, folds=[
        ([(372, 438), (355, 570), (336, 700), (322, 876)], 20),
        ([(398, 440), (396, 580), (384, 720), (374, 890)], 17),
        ([(420, 442), (432, 590), (436, 730), (444, 888)], 22),
        ([(346, 470), (332, 560), (318, 640), (304, 740)], 10),
        ([(446, 500), (458, 620), (466, 740), (482, 876)], 13),
        ([(352, 320), (368, 358), (374, 398)], 9), ([(330, 330), (352, 372), (356, 398)], 7)])


def sash():
    d = smooth([(336, 396), (372, 408), (412, 408), (448, 396), (453, 424), (414, 437), (372, 437),
                (333, 424)])
    shape(d, '#d2a35a', '#86592a', '#f2d594', depth=(-10, -5), blur=5, folds=[
        ([(340, 408), (382, 420), (448, 409)], 6)])
    for d, fold in (
            (smooth([(362, 428, 'c'), (356, 472), (343, 532, 'c'), (363, 536, 'c'), (371, 478), (377, 430, 'c')]),
             [(369, 434), (362, 480), (353, 528)]),
            (smooth([(372, 430, 'c'), (376, 472), (375, 512, 'c'), (393, 508, 'c'), (389, 466), (385, 430, 'c')]),
             [(379, 436), (383, 474), (384, 506)])):
        shape(d, '#d2a35a', '#86592a', '#f2d594', depth=(-5, -3), blur=3, outline=2.4, folds=[(fold, 4)])
    shape(smooth([(357, 413), (372, 418), (386, 413), (384, 428), (374, 434), (362, 431), (356, 424)]), '#c89650', '#86592a', '#f2d594',
          depth=(-4, -4), blur=3, outline=2.4)


def mantle():
    d = smooth([(418, 262), (450, 272), (474, 300), (484, 370), (490, 470), (498, 590), (508, 688, 'c'),
                (478, 678), (456, 700, 'c'), (446, 600), (434, 510), (416, 440), (396, 380), (386, 320),
                (398, 278)])

    def paint():
        line([(498, 670), (478, 661), (454, 680)], [9, 9, 9], '#d8b37a', .9)
        line([(496, 650), (476, 642), (452, 658)], [3, 3, 3], '#e8cb93', .9)

    shape(d, BLUE, BLUE_D, BLUE_L, paint=paint, depth=(-20, -6), folds=[
        ([(424, 290), (428, 390), (450, 470), (466, 680)], 17),
        ([(446, 284), (466, 390), (476, 520), (492, 674)], 14),
        ([(400, 300), (412, 380), (436, 440)], 10)])


def neck():
    d = smooth([(370, 200), (366, 232), (358, 256), (372, 272), (392, 278), (418, 262), (412, 234),
                (416, 196)])

    def paint():
        blob(382, 232, 40, 12, SKIN_D, .8, 5, -12)
    skin(d, (-9, -4), paint=paint)
    collar = ribbon([(354, 258), (371, 276), (394, 282), (420, 264)], [8, 10, 10, 8])
    shape(collar, '#d8b37a', '#8f6a3a', '#f4dcae', depth=(-3, -4), blur=2, outline=2)


def face():
    # Three-quarter view toward the left: brow, eye socket, cheek and chin shape the far contour.
    d = smooth([(362, 108), (336, 126), (327, 152), (329, 170), (325, 184), (328, 198), (336, 214),
                (347, 228), (361, 235), (378, 233), (398, 223), (413, 206), (421, 184), (424, 160), (412, 120),
                (388, 104)])

    def paint():
        blob(414, 176, 16, 48, SKIN_D, .5, 8, 10)
        blob(403, 193, 17, 12, '#c4533c', .36, 8)
        blob(337, 195, 8, 11, '#c4533c', .34, 5)
        blob(360, 137, 22, 12, SKIN_L, .75, 8)
        blob(396, 185, 13, 7, SKIN_L, .6, 5)
        blob(359, 227, 9, 5, SKIN_L, .65, 3)
        blob(344, 166, 10, 7, SKIN_D, .3, 5)
        blob(385, 166, 16, 7, SKIN_D, .26, 5)
        blob(390, 112, 55, 15, SKIN_D, .65, 8, 12)

    skin(d, (-9, -5), 3, paint)


def ear():
    d = smooth([(411, 170), (420, 163), (429, 168), (429, 182), (422, 196), (413, 198), (410, 186)])
    skin(d, (-4, -3), 2.6, blur=3)
    line([(416, 171), (424, 172), (423, 184), (417, 190)], [1, 2.4, 1.8, .6], SKIN_D, .9)
    add('<circle cx="417" cy="199" r="4.2" fill="#d8b37a" stroke="#4a2717" stroke-width="1.8"/>')


def eye(cx, cy, w, tilt):
    h = w * .46
    top = [(cx - w / 2, cy + tilt), (cx - w * .2, cy - h * .78), (cx + w * .2, cy - h * .72),
           (cx + w / 2, cy - tilt)]
    bottom = [(cx + w / 2, cy - tilt), (cx + w * .18, cy + h * .52), (cx - w * .22, cy + h * .5),
              (cx - w / 2, cy + tilt)]
    d = smooth([(*top[0], 'c'), top[1], top[2], (*top[3], 'c'), bottom[1], bottom[2]])
    fill(d, '#f7eee0')
    with clip(d):
        ix, r = cx - w * .1, w * .25
        add(f'<circle cx="{ix}" cy="{cy}" r="{r}" fill="#63351c"/>')
        add(f'<circle cx="{ix}" cy="{cy}" r="{r * .55}" fill="#1c0e07"/>')
        add(f'<circle cx="{ix - r * .32}" cy="{cy - r * .38}" r="{r * .25}" fill="#fff"/>')
        line([(x, y + 1) for x, y in top], [2, 6, 6, 2], '#7f4128', .45, 2)
    line(top, [1.6, 3.6, 3.8, 2.2], '#2a140b')
    line([(cx + w * .36, cy - h * .5), (cx + w * .56, cy - h * .62)], [2, .4], '#2a140b')
    line(bottom[::-1][:3], [.4, 1.3, 1.3], INK, .7)
    line([(cx - w * .36, cy - h * 1.08), (cx, cy - h * 1.35), (cx + w * .4, cy - h * 1.02)], [.4, 1.5, .4],
         SKIN_D, .8)


def features():
    line([(331, 159), (340, 153), (352, 156)], [1.4, 4.4, 2.6], '#3a2015')
    line([(368, 155), (384, 149), (404, 155)], [3, 4.8, 1.2], '#3a2015')
    eye(342.5, 170, 17.5, .4)
    eye(384, 170, 23.5, 1.2)
    # Nose: soft bridge shadow, tip, nostril and the shadow under it.
    line([(359, 165), (353, 180), (344, 193)], [3, 5, 3], SKIN_D, .5, 2)
    line([(356, 170), (348, 185), (342, 194), (345, 199), (352, 199)], [.3, 1.4, 2.4, 2.2, 1])
    line([(356, 193), (362, 196), (359, 200)], [.6, 2.4, 1])
    blob(353, 205, 9, 3, SKIN_D, .55, 2)
    blob(347, 188, 3, 7, SKIN_L, .9, 2, 30)
    # Mouth: a small closed smile.
    upper = smooth([(346, 213, 'c'), (353, 209.5), (358, 211), (364, 208.5), (377, 210, 'c'), (367, 214),
                    (356, 214.5)])
    fill(upper, '#9d4a39')
    lower = smooth([(348, 214, 'c'), (358, 215), (374, 211, 'c'), (367, 220), (357, 221)])
    fill(lower, '#bb6450')
    line([(345, 212), (354, 214.5), (365, 214), (378, 209)], [1, 2.2, 2.2, 1], '#4f1d12')
    line([(379, 206), (381, 210), (379, 213)], [.4, 1.6, .4], SKIN_D, .8)
    blob(361, 218, 6, 2, '#e79a80', .8, 2)


def hair():
    # Centre parting, waves framing the face, one lock over the near shoulder.
    front = smooth([(354, 110), (336, 126), (327, 154, 'c'), (338, 138), (352, 124), (370, 116, 'c'),
                    (384, 124), (400, 130), (411, 148), (412, 166, 'c'), (420, 157), (431, 166), (433, 192, 'c'),
                    (439, 168), (436, 142), (422, 112), (396, 94), (370, 96)])

    def strands():
        for pts in ([(368, 108), (392, 116), (416, 138), (424, 170), (420, 205)],
                    [(372, 100), (404, 106), (428, 134), (432, 170)],
                    [(364, 110), (346, 122), (332, 146)], [(380, 118), (404, 138), (410, 172)]):
            line(pts, [.5, 4, .5], HAIR_L, .85, 2)

    shape(front, HAIR, HAIR_D, HAIR_L, paint=strands, depth=(-9, -5), blur=5, outline=2.8)


def lock():
    """Hair falling behind the ear and beside the neck."""
    path = [(426, 178), (432, 214), (420, 248), (428, 282), (418, 314), (424, 336)]
    d = ribbon(path, [16, 26, 24, 22, 14, 2])
    fill(d, HAIR, f'stroke="{INK}" stroke-width="2.6"')
    with clip(d):
        for off, c, o in ((-6, HAIR_L, .9), (3, HAIR_D, .9), (8, HAIR_L, .5)):
            line([(x + off, y) for x, y in path], [1, 3, 2, 3, 1.5, .5], c, o)


def head_cloth():
    d = smooth([(336, 122), (352, 96), (384, 80), (420, 84), (446, 108), (460, 148), (464, 196),
                (474, 244), (490, 296, 'c'), (466, 290), (450, 306, 'c'), (434, 252), (436, 204),
                (438, 162), (424, 120), (398, 100), (368, 100)])
    shape(d, LINEN, LINEN_D, LINEN_L, depth=(-14, -6), folds=[
        ([(392, 88), (434, 106), (450, 160), (454, 230), (478, 290)], 12),
        ([(372, 92), (414, 100), (438, 140), (444, 190)], 7),
        ([(448, 190), (448, 240), (452, 294)], 10)])
    band = ribbon([(337, 122), (355, 103), (382, 94), (412, 101), (432, 124), (440, 162)],
                  [4, 9, 10, 10, 9, 7])
    shape(band, '#f3e4c2', LINEN_D, LINEN_L, depth=(-4, -5), blur=3, outline=2)
    line([(339, 121), (357, 103), (383, 95), (411, 102), (431, 125), (439, 160)], [.5, 2.6, 2.8, 2.8, 2.6, .5], BLUE, .9)


def resting_arm():
    """Near arm: shoulder (446,292), elbow (468,404), wrist (438,492); fingertips at mid thigh."""
    fore = smooth([(462, 414), (452, 446), (437, 472), (428, 492), (446, 501), (461, 481), (478, 452),
                   (489, 420)])
    skin(fore, (-10, -4))
    # Hand hanging by the hip: fingers together and gently bent, thumb toward the front.
    finger([(445, 516), (448, 534), (446, 548), (441, 556)], [10.5, 10, 8.5, 7.5])
    finger([(437, 518), (437, 540), (433, 556), (427, 563)], [11.5, 11, 9.5, 8.5])
    finger([(429, 516), (426, 540), (421, 556), (415, 562)], [12, 11.5, 10, 8.5])
    finger([(422, 512), (415, 532), (408, 545), (402, 549)], [12, 11, 9.5, 8])
    palm = smooth([(429, 489), (420, 504), (417, 517), (428, 526), (441, 525), (450, 519), (451, 505),
                   (447, 497)])
    skin(palm, (-6, -5), outline=0)
    line([(429, 490), (420, 503), (416, 517)], [1, 2.8, 2.4])
    line([(447, 497), (451, 507), (450, 520)], [1, 3, 2.4])
    finger([(431, 497), (415, 509), (406, 521), (404, 530)], [15, 12, 9.5, 8])
    blob(436, 498, 10, 10, SKIN, 1, 3)
    sleeve = smooth([(424, 272), (452, 276), (474, 300), (486, 350), (498, 400), (494, 432, 'c'),
                     (476, 430), (454, 412, 'c'), (444, 380), (428, 340), (412, 300)])
    shape(sleeve, ROBE, ROBE_D, ROBE_L, depth=(-18, -8), folds=[
        ([(440, 300), (456, 356), (480, 404)], 12), ([(428, 330), (452, 384), (476, 420)], 9),
        ([(478, 350), (466, 388), (458, 410)], 7)])
    d = ribbon([(453, 413), (474, 429), (495, 431)], [8, 9, 8])
    shape(d, '#d8b37a', '#8f6a3a', '#f4dcae', depth=(-3, -3), blur=2, outline=2)
    # The mantle wraps the shoulder and upper arm.
    d = smooth([(396, 262), (430, 260), (462, 276), (481, 308), (492, 352), (500, 392, 'c'), (478, 388),
                (456, 396, 'c'), (438, 360), (422, 322), (404, 292), (392, 272, 'c')])
    shape(d, BLUE, BLUE_D, BLUE_L, depth=(-18, -7), blur=8, folds=[
        ([(408, 268), (442, 298), (462, 340), (466, 388)], 13),
        ([(432, 266), (466, 296), (480, 340), (490, 386)], 9),
        ([(402, 276), (420, 310), (436, 346)], 7)])


class head:
    def __enter__(self):
        add('<g transform="translate(372 240) scale(1.06) translate(-372 -240)">')

    def __exit__(self, *_):
        add('</g>')


def svg():
    def on_head(*parts):
        def draw():
            with head():
                for part in parts:
                    part()
        return draw

    for part in (shadow, on_head(back_cloth), lambda: foot(356, 909, .86), lambda: foot(424, 924, .98), reaching_arm,
                 tunic, mantle, sash, neck,
                 on_head(lock, face, ear, features, hair, head_cloth), resting_arm):
        # A grown woman's build: the figure (not its ground shadow) is a little broader than drawn.
        if part is not shadow:
            add('<g transform="translate(395 0) scale(1.07 1) translate(-395 0)">')
        part()
        if part is not shadow:
            add('</g>')
    blurs = ''.join(f'<filter id="b{s}" x="-60%" y="-60%" width="220%" height="220%" '
                    f'color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="{s}"/></filter>'
                    for s in (2, 3, 5, 8, 14))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<defs>{blurs}{"".join(defs)}</defs>{"".join(body)}</svg>\n')


if __name__ == '__main__':
    with open(sys.argv[1], 'w', encoding='utf-8') as out:
        out.write(svg())
