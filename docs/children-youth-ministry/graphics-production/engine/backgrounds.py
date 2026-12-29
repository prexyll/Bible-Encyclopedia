"""Export the background library: one WebP a place, and small light layers that turn a place into morning, evening, night or rain.

    python3 backgrounds.py            all places, the light layers, the review sheets and backgrounds.csv
    python3 backgrounds.py CAVE WELL  only these places (then the sheets and the list again)

Budget (measured, 2026-12-29): a place is at most 65,000 bytes, all places and light layers together at most 2,000,000.
One file of 1280x853 serves the lesson page and the projector: two copies would cost twice as much, and SVG is larger
(13 to 575 KB compressed) and up to 12 times slower to draw on a slow phone. Every record is a draft (see produce.py).
"""
import csv
import sys
import zlib
from concurrent.futures import ProcessPoolExecutor
from io import BytesIO
from pathlib import Path

from PIL import Image

import approval
import places
from paint import Canvas
from studio import raster

HERE = Path(__file__).resolve().parent.parent
ART = HERE.parents[2] / 'ministry/art'
FOLDER = ART / 'backgrounds/library'
SIZE = (1280, 853)
EACH, TOTAL = 65_000, 2_000_000
QUALITY = 68


def file_of(name):
    return FOLDER / f'BG-{name}.webp'


def light_file(kind):
    return FOLDER / f'OBJ-LIGHT-{kind}.svg'


def draw(names):
    cs = []
    for n in names:
        c = Canvas()
        c.rng.seed(zlib.crc32(n.encode()))
        places.PLACES[n]['draw'](c)
        cs.append(c)
    for n, im in zip(names, raster(cs, 1, .7)):
        data = BytesIO()
        im.convert('RGB').resize(SIZE, Image.LANCZOS).save(data, 'WEBP', quality=QUALITY, method=6)
        if data.tell() > EACH:
            raise SystemExit(f'{n}: {data.tell()} bytes, more than {EACH}')
        approval.put(file_of(n), data.getvalue())


def lights():
    for old in FOLDER.glob('OBJ-LIGHT-*.svg'):
        if old.stem[10:] not in places.LIGHTS:
            old.unlink()
    for kind in places.LIGHTS:
        approval.put(light_file(kind), places.light(kind).encode('utf-8'))


def listing():
    rows = [[f'BG-{n}', p['group'], p['title'], p['use'], file_of(n).stat().st_size, ' '.join(places.lights_of(n)) or 'none: it is dark already'] for n, p in places.PLACES.items()]
    with (HERE / 'backgrounds.csv').open('w', newline='', encoding='utf-8') as f:
        csv.writer(f).writerows([['Artwork ID', 'Group', 'Place', 'Useful for lessons', 'Bytes', 'Light layers'], *rows])
    size = sum(r[4] for r in rows)
    light = sum(light_file(k).stat().st_size for k in places.LIGHTS)
    more = sum(len(places.lights_of(n)) for n in places.PLACES)
    if size + light > TOTAL:
        raise SystemExit(f'the library has {size + light} bytes, more than {TOTAL}')
    print(f'{len(rows)} backgrounds {size} bytes, average {size // len(rows)}; {len(places.LIGHTS)} light layers {light} bytes, {more} more views')


def approval_sheet():
    """One row for each kind of light: by day, and with the layer, which always lies behind the people (owner, 2026-12-29).

    Then every room by lamplight, for the windows of each are in another place."""
    from cast import CAST
    from paint import Canvas
    from produce import contact
    from scenes_flr import P, STAND
    from studio import raster
    rows = (('MORNING', 'COUNTRY-ROAD', 'paul'), ('SUNSET', 'GALILEE-HARBOUR', 'peter'), ('NIGHT', 'BETHLEHEM-FIELDS', 'm1'), ('RAIN', 'BARANGAY-STREET', 'kai'), *((f'LAMPLIGHT-{n}', n, who) for n, who in (('FAMILY-ROOM', 'mara'), ('HOUSE', 'paul'), ('CHURCH-INTERIOR', 'kai'))))
    people, light = [], []
    for kind, _, who in rows:
        c = Canvas(); P(c, who, 620, 960, .6, flip=True, mood='smile', **STAND); people.append(c)
        c = Canvas(); c.add(places.light(kind).replace('<svg ', '<svg width="1536" height="1024" ')); light.append(c)
    people, light = raster(people), raster(light, strength=0)
    out, names = [], []
    for (kind, place, _), person, lit in zip(rows, people, light):
        day = Image.open(file_of(place)).convert('RGBA').resize((1536, 1024), Image.LANCZOS)
        for label, layers in (('as it is', (person,)), (kind.split('-')[0].capitalize() + ', behind the person', (lit, person))):
            im = day.copy()
            for layer in layers:
                im.alpha_composite(layer)
            out.append(im); names.append(f'BG-{place}: {label}')
    contact(out, names, 'lights-for-approval', 640, 427, 2)
    rooms = []
    for name in places.ROOMS:
        c = Canvas(); c.add(places.light(f'LAMPLIGHT-{name}').replace('<svg ', '<svg width="1536" height="1024" ')); rooms.append(c)
    out = []
    for name, lit in zip(places.ROOMS, raster(rooms, strength=0)):
        out.append(Image.open(file_of(name)).convert('RGBA').resize((1536, 1024), Image.LANCZOS)); out[-1].alpha_composite(lit)
    contact(out, [f'BG-{n}' for n in places.ROOMS], 'lamplight-for-approval', 640, 427, 3)


def sheets():
    from produce import contact
    groups = {}
    for n, p in places.PLACES.items():
        groups.setdefault(p['group'], []).append(n)
    names = [n for g in groups.values() for n in g]
    for i in range(0, len(names), 24):
        part = names[i:i + 24]
        contact([Image.open(file_of(n)) for n in part], part, f'backgrounds-{i // 24 + 1}', 480, 320, 4)


if __name__ == '__main__':
    FOLDER.mkdir(parents=True, exist_ok=True)
    todo = sys.argv[1:] or list(places.PLACES)
    with ProcessPoolExecutor(3) as pool:
        list(pool.map(draw, [todo[i::6] for i in range(6) if todo[i::6]]))
    lights()
    listing()
    sheets()
    approval_sheet()
