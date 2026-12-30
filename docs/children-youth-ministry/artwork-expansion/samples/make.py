"""python3 make.py [S01 ...]: the painted picture and the coloring sheet of every sample, from one drawing."""
import sys
import zlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE)]
from scenes import SCENES  # noqa: E402  (also puts the engine on the path)
import hands  # noqa: E402
from paint import Canvas, INK, dark  # noqa: E402
from studio import raster  # noqa: E402
from PIL import Image  # noqa: E402


class LineArt(Canvas):
    """The same drawing as pure black lines on white: bolder than the engine's own, for small hands and weak printers."""

    def __init__(self):
        super().__init__(plain=True)

    def stroke(self, d, width=3, color=INK, opacity=1):
        if dark(color):
            self.add(f'<path d="{d}" fill="none" stroke="#000" stroke-width="{max(3.2, width * self.s * 1.35):.2f}" stroke-linejoin="round" stroke-linecap="round"/>')


def canvas(name, plain=False):
    c = LineArt() if plain else Canvas()
    c.rng.seed(zlib.crc32(name.encode()))
    SCENES[name]['draw'](c)
    return c


if __name__ == '__main__':
    names = sys.argv[1:] or list(SCENES)
    colour, line = [canvas(n) for n in names], [canvas(n, True) for n in names]
    (HERE / 'out').mkdir(exist_ok=True)
    painted = raster(colour)
    for n, im in zip(names, painted):
        rgb = im.convert('RGB')
        rgb.save(HERE / f'out/{n}.projection.webp', quality=82, method=6)
        small = rgb.resize((960, 640), Image.LANCZOS)
        for q in (80, 75, 70, 62):
            small.save(HERE / f'out/{n}.webp', quality=q, method=6)
            if (HERE / f'out/{n}.webp').stat().st_size < 100_000:
                break
    for c in line:  # twice the size, for sharp edges on A4
        c.big = c.svg().replace(f'width="{c.w}" height="{c.h}"', f'width="{c.w * 2}" height="{c.h * 2}"', 1)
        c.w, c.h, c.svg = c.w * 2, c.h * 2, (lambda s: lambda: s)(c.big)
    for n, im in zip(names, raster(line, 1, 0)):
        page = Image.new('RGBA', im.size, 'white')
        page.alpha_composite(im)
        page.convert('L').point(lambda v: 255 if v > 140 else 0).convert('RGB').save(HERE / f'out/{n}.coloring.webp', lossless=True, quality=100, method=4)
    wrong = hands.sheet(list(zip(names, colour, painted)), HERE / 'out/hands.jpg')
    print('hands to correct:', wrong or 'none')
    for n in names:
        print(n, *(f'{p.name[4:]}={p.stat().st_size // 1000}KB' for p in sorted((HERE / 'out').glob(f'{n}.*'))))
