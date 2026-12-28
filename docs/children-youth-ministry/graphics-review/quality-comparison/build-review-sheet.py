"""Build a same-size review sheet from existing approved art and draft previews."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
REVIEW = HERE.parent
ROOT = REVIEW.parents[2]
APPROVED = ROOT / 'ministry/art/storybook/scenes'

PAIRS = [
    ('F08 · The gift', APPROVED / 'SCN-F08-LE-01.webp',
     'R06 · Mara and her teacher', REVIEW / 'batch-10/SCN-R06-RT-01.jpg'),
    ('F10 · Philip and the Ethiopian officer', APPROVED / 'SCN-F10-RT-01.webp',
     'T11 · Miriam watches the basket', REVIEW / 'batch-08/SCN-T11-BA-01.jpg'),
    ('F12 · Jesus teaches about prayer', APPROVED / 'SCN-F12-BA-01.webp',
     'J09 · The woman arrives at the well', REVIEW / 'batch-09/SCN-J09-BA-01.jpg'),
]


def build():
    font_dir = Path('C:/Windows/Fonts')
    heading = ImageFont.truetype(str(font_dir / 'segoeuib.ttf'), 32)
    label = ImageFont.truetype(str(font_dir / 'segoeui.ttf'), 24)
    sheet = Image.new('RGB', (1576, 1770), '#f5eee0')
    draw = ImageDraw.Draw(sheet)
    draw.text((12, 10), 'Approved storybook paintings', font=heading, fill='#382f29')
    draw.text((796, 10), 'Current local drafts', font=heading, fill='#382f29')
    for row, pair in enumerate(PAIRS):
        y = 57 + row * 566
        for index, (title, path) in enumerate([(pair[0], pair[1]), (pair[2], pair[3])]):
            x = 12 + index * 784
            draw.text((x, y), title, font=label, fill='#382f29')
            with Image.open(path) as art:
                display = art.convert('RGB').resize((768, 512), Image.Resampling.LANCZOS)
            sheet.paste(display, (x, y + 38))
    sheet.save(HERE / 'storybook-comparison.jpg', quality=95, subsampling=0)


if __name__ == '__main__':
    build()
