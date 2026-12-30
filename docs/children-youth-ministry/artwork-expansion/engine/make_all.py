"""python3 make_all.py 1 [pictures|sheets]   draws one batch (1 to 6): lesson and projector pictures, coloring sheets, contact sheets.

A file that the owner has approved is never written over (approval.put stops the program). Run records.py afterwards.
"""
import sys
from pathlib import Path

import plan
from kit import HERE, ROOT, canvas
import approval
import hands
from PIL import Image, ImageDraw, ImageFont
from produce import encode, scene_files
from studio import raster

import approve  # noqa: E402  (what the owner approved of the expansion)
ART = ROOT / 'ministry/art'
OUT = HERE / 'gallery'
WIDE = 2304  # pixels of a sheet; an A4 page prints it at about 200 dots an inch


def put(path, data):
    if path.exists() and path.relative_to(ART).as_posix() in {**approval.FILES, **approve.files()}:
        raise SystemExit(f'{path.name} is approved and is kept')
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def grid(images, names, file, w=640, across=3):
    h, label = w * 2 // 3, 28
    page = Image.new('RGB', (across * (w + 10), -(-len(images) // across) * (h + label)), 'white')
    for i, (im, n) in enumerate(zip(images, names)):
        x, y = i % across * (w + 10), i // across * (h + label)
        page.paste(im.convert('RGB').resize((w, h), Image.LANCZOS), (x, y + label))
        ImageDraw.Draw(page).text((x + 6, y + 3), n, fill='#4a2717', font=ImageFont.load_default(18))
    OUT.mkdir(exist_ok=True)
    page.save(OUT / file, quality=82)


def make_pictures(batch):
    names = plan.pictures(batch)
    if not names:
        return
    cs = [canvas(n, plan.NEW[n]['draw']) for n in names]
    images = raster(cs)
    for n, im in zip(names, images):
        for end, data in scene_files(im).items():
            put(ART / f"storybook/production/SCN-{n}-ART{'-V2' if n in plan.CORRECTED and n != 'F05' else ''}{end}", data)
    grid(images, names, f'batch-{batch}-pictures.jpg')
    wrong = [(n, k['arm'], k['wrong']) for n, c in zip(names, cs) for k in c.hands if k['wrong']]
    print('pictures', len(names), 'hands to correct:', wrong or 'none')


def make_sheets(batch):
    jobs = plan.sheets(batch)
    cs = []
    for stem, n, source, simple in jobs:
        c = canvas(n, source[n]['draw'], True, simple, source[n].get('box') if source is plan.NEW else plan.BOX.get(n), plan.SIMPLE.get(n, 0))
        c.big = c.svg().replace(f'width="{c.w}" height="{c.h}"', f'width="{WIDE}" height="{WIDE * 2 // 3}"', 1)
        c.w, c.h, c.svg = WIDE, WIDE * 2 // 3, (lambda s: lambda: s)(c.big)
        cs.append(c)
    flat = []
    for (stem, *_), im in zip(jobs, raster(cs, 1, 0)):
        page = Image.new('RGBA', im.size, 'white')
        page.alpha_composite(im)
        page = page.convert('L').point(lambda v: 255 if v > 140 else 0).convert('RGB')
        put(ART / f'coloring/OBJ-COLORING-{stem}.webp', encode(page, lossless=True, quality=80, method=4))
        flat.append(page)
    for a in range(0, len(flat), 15):
        grid(flat[a:a + 15], [j[0] for j in jobs[a:a + 15]], f'batch-{batch}-coloring-{a // 15 + 1}.jpg')
    sizes = [(ART / f'coloring/OBJ-COLORING-{j[0]}.webp').stat().st_size for j in jobs]
    print('sheets', len(jobs), 'KB', sum(sizes) // 1000, 'largest', max(sizes) // 1000)


if __name__ == '__main__':
    batch, only = int(sys.argv[1]), sys.argv[2:]
    if not only or 'pictures' in only:
        make_pictures(batch)
    if not only or 'sheets' in only:
        make_sheets(batch)
