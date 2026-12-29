"""Render v5 with the v2 pipeline, then make the close-up and check that only the hand changed.

    python3 content-review/j09-woman-test/v5/render.py
"""
import importlib.util
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
V2 = HERE.parent / 'v2'
spec = importlib.util.spec_from_file_location('v2render', V2 / 'render.py')
v2 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v2)


def on_linen(image):
    out = Image.new('RGB', image.size, '#fff8e9')
    out.paste(image, (0, 0), image)
    return out


def main():
    v2.HERE = HERE  # v2's pipeline draws with HERE/draw.py and writes its files into HERE
    v2.main()
    (HERE / 'woman-v2.png').replace(HERE / 'woman-v5.png')
    (HERE / 'woman-v2.svg').replace(HERE / 'woman-v5.svg')
    (HERE / 'scene-v2.png').replace(HERE / 'scene-v5.png')
    (HERE / 'comparison-v2.jpg').unlink()
    (HERE / 'beside-approved.jpg').unlink()

    old = Image.open(HERE.parent / 'v3' / 'woman-v3.png').convert('RGBA')
    new = Image.open(HERE / 'woman-v5.png').convert('RGBA')
    changed = ImageChops.difference(old, new).point(lambda p: 255 if p > 2 else 0)
    box = changed.convert('RGB').getbbox()
    print('changed area (of 1360 x 1960):', box)

    crop = (740, 920, 1000, 1150)
    sheet = Image.new('RGB', (1700, 690), '#fff8e9')
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default(size=30)
    for x, title, image in ((0, 'Before (looked like a right hand)', old), (860, 'v5: her left palm', new)):
        draw.text((x + 10, 12), title, fill='#382f29', font=font)
        sheet.paste(on_linen(image).crop(crop).resize((680, 601), Image.LANCZOS), (x, 55))
    sheet.save(HERE / 'hand-closeup.jpg', quality=93)


if __name__ == '__main__':
    main()
