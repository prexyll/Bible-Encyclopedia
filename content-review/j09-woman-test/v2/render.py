"""Render the v2 woman: SVG -> browser raster -> paint texture -> scene (existing compositor) -> comparison.

    python3 content-review/j09-woman-test/v2/render.py

Needs Pillow, numpy and a Playwright Chromium, plus the branch origin/codex/ministry-graphics-style-review
(read with `git show`; nothing on it is changed).
"""
import io
import json
import subprocess
import sys
import tempfile
import types
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
OLD = HERE.parent
REF = 'origin/codex/ministry-graphics-style-review'
SHOOT = """
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:680,height:980},deviceScaleFactor:3});
await p.setContent('<style>body{margin:0}</style>'+fs.readFileSync(process.argv[2],'utf8'));
await p.screenshot({path:process.argv[3],omitBackground:true});await b.close()})();
"""


def show(path):
    return subprocess.check_output(['git', '-C', str(HERE), 'show', f'{REF}:{path}'])


def noise(shape, cell, rng):
    small = rng.random((shape[0] // cell + 2, shape[1] // cell + 2)).astype(np.float32)
    big = Image.fromarray(small).resize((shape[1] + cell, shape[0] + cell), Image.BICUBIC)
    return np.asarray(big)[:shape[0], :shape[1]] - .5


def texture(image):
    """Painted surface: broad mottling, short slanted brush marks and fine grain. Fixed seed."""
    a = np.asarray(image).astype(np.float32)
    rng = np.random.default_rng(9)
    size = a.shape[:2]
    brush = noise(size, 7, rng)
    brush = sum(np.roll(brush, (k * 3, -k), (0, 1)) for k in range(6)) / 6
    tone = 1 + noise(size, 60, rng) * .09 + brush * .16 + noise(size, 3, rng) * .055
    a[..., :3] = np.clip(a[..., :3] * tone[..., None], 0, 255)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def main():
    with tempfile.TemporaryDirectory() as temp:
        temp = Path(temp)
        subprocess.run([sys.executable, str(HERE / 'draw.py'), str(HERE / 'woman-v2.svg')], check=True)
        (temp / 'shoot.js').write_text(SHOOT)
        subprocess.run(['node', str(temp / 'shoot.js'), str(HERE / 'woman-v2.svg'), str(temp / 'w.png')], check=True)
        woman = texture(Image.open(temp / 'w.png').convert('RGBA'))
    woman = woman.resize((1360, 1960), Image.LANCZOS)
    woman.save(HERE / 'woman-v2.png', optimize=True)

    # The scene, placed by the existing compositor with the existing layers; only the woman's file differs.
    fot_art = types.ModuleType('fot_art')
    fot_art.__file__ = str(HERE / 'fot_art.py')
    exec(compile(show('tools/fot_art.py'), 'fot_art.py', 'exec'), fot_art.__dict__)
    specs = {
        'BG-SAMARIA-WELL-PATH': ('backgrounds/', [1536, 1024], [0, 0]),
        'OBJ-STONE-WELL-SAMARIA': ('objects/', None, [442, 605]),
        'OBJ-WATER-JAR-SAMARIA': ('objects/', None, [282, 650]),
        'POS-SAMARITAN-WOMAN-TALK': ('characters/CHR-SAMARITAN-WOMAN/', [680, 980], [395, 907]),
    }
    assets, pictures = {}, {}
    for ident, (folder, size, anchor) in specs.items():
        if size is None:
            master = show(f'docs/children-youth-ministry/graphics-review/batch-09/masters/{ident}.svg').decode()
            head = master[:master.index('>')]
            size = [int(head.split(f'{key}="')[1].split('"')[0]) for key in ('width', 'height')]
        assets[ident] = dict(file=ident, size=size, anchor=anchor, points={})
        data = show(f'ministry/art/{folder}{ident}.projection.webp')
        pictures[ident] = Image.open(io.BytesIO(data)).convert('RGBA')
    layers = [dict(asset='BG-SAMARIA-WELL-PATH', x=0, y=0),
              dict(asset='OBJ-STONE-WELL-SAMARIA', x=610, y=843, scale=.68),
              dict(asset='POS-SAMARITAN-WOMAN-TALK', x=1046, y=910, scale=.66),
              dict(asset='OBJ-WATER-JAR-SAMARIA', x=811, y=886, scale=.25)]

    def compose(figure):
        pictures['POS-SAMARITAN-WOMAN-TALK'] = figure
        canvas = Image.new('RGBA', (1536, 1024))
        for name, x, y, w, h, flipped in fot_art.compose('J09', dict(layers=layers, size=[1536, 1024]), assets):
            assert not flipped
            part = pictures[name].resize((round(w), round(h)), Image.LANCZOS)
            canvas.alpha_composite(part, (round(x), round(y)))
        return canvas.convert('RGB')

    current = Image.open(OLD / 'woman-current.png').convert('RGBA')
    before, after = compose(current), compose(woman)
    after.save(HERE / 'scene-v2.png', optimize=True)

    sheet = Image.new('RGB', (1600, 1560), '#fff8e9')
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default(size=32)
    for x, title, scene, figure in ((0, 'Current drawing', before, current), (800, 'New drawing (v2)', after, woman)):
        draw.text((x + 20, 14), title, fill='#382f29', font=font)
        big = figure.resize((680, 980), Image.LANCZOS)
        sheet.paste(big, (x + 60, 50), big)
        sheet.paste(scene.resize((780, 520), Image.LANCZOS), (x + 10, 1032))
    sheet.save(HERE / 'comparison-v2.jpg', quality=92)

    # Same height beside an approved painting, to judge the finish.
    scene = Image.open(io.BytesIO(show('ministry/art/storybook/scenes/SCN-F10-RT-01.projection.webp'))).convert('RGB')
    approved = scene.crop((330, 30, 730, 940))
    figure = woman.crop(woman.getbbox())
    approved = approved.resize((round(approved.width * 900 / approved.height), 900), Image.LANCZOS)
    figure = figure.resize((round(figure.width * 900 / figure.height), 900), Image.LANCZOS)
    pair = Image.new('RGB', (approved.width + figure.width + 90, 960), '#fff8e9')
    pair.paste(approved, (30, 50))
    pair.paste(figure, (approved.width + 60, 50), figure)
    draw = ImageDraw.Draw(pair)
    draw.text((30, 12), 'Approved painting (F10)', fill='#382f29', font=ImageFont.load_default(size=24))
    draw.text((approved.width + 60, 12), 'New drawing (v2)', fill='#382f29', font=ImageFont.load_default(size=24))
    pair.save(HERE / 'beside-approved.jpg', quality=93)
    print(json.dumps({'svg_bytes': (HERE / 'woman-v2.svg').stat().st_size,
                      'png_bytes': (HERE / 'woman-v2.png').stat().st_size}))


if __name__ == '__main__':
    main()
