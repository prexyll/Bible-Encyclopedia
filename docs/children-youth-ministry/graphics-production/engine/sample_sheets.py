"""The hand samples for the owner's approval: python3 sample_sheets.py -> ../hand-samples/"""
import zlib
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

import handtest
import hands
import scenes_flr
import scenes_t
from cast import CAST
from paint import Canvas
from people import person
from studio import raster

OUT = Path(__file__).resolve().parent.parent / 'hand-samples'
ART = Path(__file__).resolve().parents[4] / 'ministry/art/storybook/scenes'
PICK = {'T20': ('1-teaching-pointing-resting', scenes_t), 'T22': ('2-holding', scenes_t), 'L03': ('3-praying', scenes_flr)}
FONT = ImageFont.load_default(24)


def scene(name, module):
    c = Canvas()
    c.rng.seed(zlib.crc32(name.encode()))
    module.SCENES[name]['draw'](c)
    return c


def views():
    """One man seen three-quarter to each side, nearly from the front, nearly from the side, and from behind."""
    c = Canvas(2420, 900)
    c.add('<rect width="2420" height="900" fill="#FFF8E9"/>')
    pose = dict(near=dict(up=2, fore=12), far=dict(up=44, fore=112, hand='open'))
    for i, more in enumerate((dict(), dict(flip=True), dict(t=.5), dict(t=1.25), dict(back=True))):
        person(c, CAST['davidman'], (330, 640, 1340, 1780, 2220)[i], 850, .88, **pose, **more)
    if wrong := [h for h in c.hands if h['wrong']]:
        raise SystemExit(f'views: {wrong}')
    return c


def crop(image, x, y, r, size):
    return image.convert('RGB').crop(tuple(int(v) for v in (x - r, y - r, x + r, y + r))).resize((size, size), Image.LANCZOS)


def closeups(name, c, image, path, cell=460):
    """Every hand of the picture from a 3x drawing, named, for a look at each finger."""
    k = image.width / c.w
    tiles = [(crop(image, (h['x'] + h['dx'] * h['r'] * .4) * k, (h['y'] + h['dy'] * h['r'] * .4) * k, h['r'] * 1.1 * k, cell), f"{h['arm']} hand, {h['side']}") for h in c.hands]
    across = 4 if len(tiles) > 6 else 3 if len(tiles) != 4 else 2
    out = Image.new('RGB', (across * cell, -(-len(tiles) // across) * (cell + 40)), '#fff8e9')
    for i, (t, label) in enumerate(tiles):
        x, y = i % across * cell, i // across * (cell + 40)
        out.paste(t, (x, y + 40))
        ImageDraw.Draw(out).text((x + 10, y + 7), label, fill='#4a2717', font=FONT)
    out.save(path, quality=90)


def big(c, k=3):
    """The picture drawn k times larger, without the paint texture."""
    import studio
    keep, studio.texture = studio.texture, lambda im, s=1: im
    d = Canvas(c.w * k, c.h * k)
    d.svg = lambda: c.svg().replace(f'width="{c.w}" height="{c.h}" viewBox', f'width="{c.w * k}" height="{c.h * k}" viewBox', 1)
    try:
        return raster([d], 1)[0]
    finally:
        studio.texture = keep


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    cs = {n: scene(n, m) for n, (_, m) in PICK.items()}
    images = raster([*cs.values(), handtest.plate(), views()], 2)
    for (n, c), im in zip(cs.items(), images):
        wrong = [h for h in c.hands if h['wrong']]
        if wrong:
            raise SystemExit(f'{n}: {wrong}')
        im.convert('RGB').save(OUT / f'sample-{PICK[n][0]}.jpg', quality=92)
        closeups(n, c, big(c), OUT / f'sample-{PICK[n][0]}-hands.jpg')
    images[3].convert('RGB').save(OUT / 'every-hand-pose.jpg', quality=92)
    images[4].convert('RGB').save(OUT / 'views.jpg', quality=92)
