"""Put one transparent full-body woman into the J09 well scene and compare it with the current one.

    python3 content-review/j09-woman-test/place.py NEW.png

NEW.png must have a transparent background and show the woman facing left (toward the well).
Writes new-scene.png and comparison.png beside this file. The plate and jar are not changed.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
# Where the current drawing stands, in the 1536 x 1024 scene: ground line, middle of the feet, height.
CURRENT = Image.open(HERE / 'woman-current.png').convert('RGBA')
BOX = CURRENT.getbbox()
K = .66 / 2  # scene units for each pixel of woman-current.png (2x render, scene scale .66)
LEFT, TOP = 1046 - 395 * .66, 910 - 907 * .66
GROUND = TOP + BOX[3] * K
HEIGHT = (BOX[3] - BOX[1]) * K


def feet_middle(figure):
    """Middle of the lowest 4% of the figure."""
    bottom = figure.crop((0, int(figure.height * .96), figure.width, figure.height)).getbbox()
    return (bottom[0] + bottom[2]) / 2


def scene(path):
    figure = Image.open(path).convert('RGBA')
    if figure.getchannel('A').getextrema()[0] == 255:
        sys.exit('The picture has no transparent background.')
    figure = figure.crop(figure.getbbox())
    base = CURRENT.crop(BOX)
    foot_x = LEFT + (BOX[0] + feet_middle(base)) * K
    scale = HEIGHT / figure.height
    figure = figure.resize((round(figure.width * scale), round(HEIGHT)), Image.LANCZOS)
    out = Image.open(HERE / 'plate-background-and-well.png').convert('RGBA')
    out.alpha_composite(figure, (round(foot_x - feet_middle(figure)), round(GROUND - figure.height)))
    out.alpha_composite(Image.open(HERE / 'jar-in-front.png').convert('RGBA'))
    return out.convert('RGB')


def main(path):
    old, new = scene(HERE / 'woman-current.png'), scene(path)
    new.save(HERE / 'new-scene.png')
    sheet = Image.new('RGB', (1536, 560), '#fff8e9')
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default(size=30)
    for x, title, image in ((0, 'Current drawing', old), (776, 'New painting', new)):
        draw.text((x + 12, 8), title, fill='#382f29', font=font)
        sheet.paste(image.resize((760, 507), Image.LANCZOS), (x, 50))
    sheet.save(HERE / 'comparison.png')


if __name__ == '__main__':
    main(sys.argv[1])
