"""What every new picture shares: the approved engine, the helpers of the approved samples, and the coloring canvas.

One drawing function gives the painted picture and the coloring sheet. `c.plain` is true on a sheet, `c.simple` on the
sheet for ages 3 to 6 (fewer people, no small things)."""
import sys
import zlib
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
ROOT = HERE.parents[2]
sys.path[:0] = [str(HERE / 'samples'), str(HERE.parent / 'graphics-production/engine')]
import scenes as samples  # noqa: E402  the ten approved samples
import scenery  # noqa: E402
import scenes_flr  # noqa: E402
import scenes_j  # noqa: E402
import scenes_t  # noqa: E402
from paint import INK, Canvas, bounds, bumpy, dark, mix, resample, tones  # noqa: E402,F401
from places import PLACES  # noqa: E402
from samples_helpers import *  # noqa: E402,F401,F403

FLAMES = {'#e2762f', '#f6b443', '#f8b53f', '#fff3b0', '#ff7a2a', '#fbc850', '#e8792f'}


class LineArt(Canvas):
    """The same drawing as pure black lines on white, bold enough for small hands and weak printers."""

    def __init__(self, simple=False):
        super().__init__(plain=True)
        self.simple, self.box = simple, None

    def stroke(self, d, width=3, color=INK, opacity=1):
        if dark(color) and not (self.simple and width * self.s < .7):
            self.add(f'<path d="{d}" fill="none" stroke="#000" stroke-width="{max(3.2, width * self.s * 1.35) * (1.25 if self.simple else 1):.2f}" stroke-linejoin="round" stroke-linecap="round"/>')

    def fill(self, d, color, opacity=1, blur=0, extra=''):
        super().fill(d, color, opacity, blur, extra)
        if opacity >= .85 and not blur * self.s > 4 and not dark(color):  # what is only paint in the picture needs an edge here
            x0, y0, x1, y1 = bounds(d)
            if color in FLAMES or ((x1 - x0) * (y1 - y0) > 50_000 and y1 - y0 > 90):
                self.stroke(d, 2.2)

    def svg(self):
        text = super().svg()
        if not self.box:
            return text
        x, y, w = self.box
        return text.replace(f'viewBox="0 0 {self.w} {self.h}"', f'viewBox="{x} {y} {w} {w * 2 / 3:.1f}"', 1)


_cloud = scenery.cloud


def cloud(c, x, y, k=1.0, color='#fffaf0'):
    """On a sheet a cloud has an edge; in the picture it is the engine's own."""
    if not c.plain:
        return _cloud(c, x, y, k, color)
    if getattr(c, 'box', None) and y - 62 * k * 1.35 < c.box[1]:
        return  # the edge of the sheet would cut it
    with c.push(x, y, k * 1.35):
        c.shape(c.smooth([(-100, 14), (-112, -8), (-84, -26), (-58, -44), (-20, -40), (6, -62), (52, -58), (70, -32), (104, -28), (116, 0), (98, 16), (0, 20)]), tones('#ffffff'), outline=2)




for _m in (scenery, scenes_t, scenes_j, scenes_flr, samples, __import__('places'), sys.modules[__name__]):
    _m.cloud = cloud


def _water(c, y0, y1, *more, _paint=scenery.water, **kw):
    """Water on a sheet: an edge and a few waves, so that who stands in it does not stand on the ground."""
    if not c.plain:
        return _paint(c, y0, y1, *more, **kw)
    c.shape(c.smooth([(-30, y0, 'c'), (400, y0 + 5), (800, y0 - 4), (1200, y0 + 5), (1570, y0, 'c'), (1570, 1060, 'c'), (-30, 1060, 'c')]), tones('#ffffff'), depth=(0, 0), blur=1, outline=3)
    for i, y in enumerate(range(int(y0) + 46, int(y1), 62)):
        for x in range(120 + i % 2 * 190, 1536, 380):
            c.line([(x - 80, y), (x, y + 13), (x + 80, y)], [1, 4, 1])


scenes_j.water = _water


def canvas(name, draw, plain=False, simple=False, box=None, least=0):
    c = LineArt(simple) if plain else Canvas()
    c.simple, c.least = simple, least
    if plain:
        c.box = box
    c.rng.seed(zlib.crc32(name.encode()))
    draw(c)
    return c


def _only_near(module):
    """On a simple sheet of an older scene the small people far away are left out."""
    P = module.P

    def near(c, name, x, y, k=.6, **pose):
        if not (getattr(c, 'simple', False) and k < getattr(c, 'least', 0) and name != 'angel'):
            P(c, name, x, y, k, **pose)
    module.P = near


def _only_big_sheep(c, x, y, k=.6, *more, _sheep=samples.sheep, **kw):
    if not (getattr(c, 'simple', False) and k < getattr(c, 'least', 0) * .36):
        _sheep(c, x, y, k, *more, **kw)


for _m in (scenes_t, scenes_j, scenes_flr, samples):
    _only_near(_m)
samples.sheep = _only_big_sheep


def place(c, name):
    """One of the 47 approved backgrounds, drawn (not pasted) so that it has a coloring version too."""
    PLACES[name]['draw'](c)
