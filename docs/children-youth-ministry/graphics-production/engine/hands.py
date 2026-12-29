"""Close-up sheet of every hand in a set of pictures (HAND-RULES.md, rule 5)."""
from PIL import Image, ImageDraw


def sheet(named, path, least=14, cell=190, across=8):
    """named: [(name, canvas, rendered picture)]. Hands smaller than `least` in the picture are too small to judge."""
    cells, faults = [], []
    for name, c, im in named:
        k = im.width / c.w
        for i, h in enumerate(c.hands):
            real = h['arm']
            if h['wrong']:
                faults.append((name, i, real, h['side'], h['kind'], h['wrong']))
            if h['r'] < least:
                continue
            r = h['r'] * 1.15
            x, y = h['x'] + h['dx'] * h['r'] * .45, h['y'] + h['dy'] * h['r'] * .45
            part = im.convert('RGBA').crop(tuple(int(v * k) for v in (x - r, y - r, x + r, y + r))).resize((cell, cell), 1)
            tile = Image.new('RGB', (cell, cell + 16), '#fff8e9')
            tile.paste(part, (0, 0), part)
            ImageDraw.Draw(tile).text((3, cell + 2), f"{name} {i} {real} {h['side']} {h['kind']}" + (' WRONG' if h['wrong'] else ''), fill='red' if h['wrong'] else 'black')
            cells.append(tile)
    out = Image.new('RGB', (across * cell, max(1, -(-len(cells) // across)) * (cell + 16)), 'white')
    for i, t in enumerate(cells):
        out.paste(t, (i % across * cell, i // across * (cell + 16)))
    out.save(path)
    return faults
