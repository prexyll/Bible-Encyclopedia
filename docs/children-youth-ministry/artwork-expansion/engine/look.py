"""python3 look.py out.jpg NAME[:line|:simple] ...   a contact sheet to look at while drawing."""
import sys

import scenes_new
from kit import canvas
from studio import raster
from PIL import Image, ImageDraw, ImageFont

if __name__ == '__main__':
    cs = []
    for q in sys.argv[2:]:
        n, _, mode = q.partition(':')
        s = scenes_new.SCENES[n]
        cs.append(canvas(n, s['draw'], bool(mode), mode == 'simple', s.get('box')))
    ims = raster(cs, 1)
    w, h = 960, 640
    out = Image.new('RGB', (w * 2, -(-len(cs) // 2) * h), 'white')
    for i, (q, c, im) in enumerate(zip(sys.argv[2:], cs, ims)):
        page = Image.new('RGBA', im.size, 'white'); page.alpha_composite(im)
        at = (i % 2 * w, i // 2 * h)
        out.paste(page.convert('RGB').resize((w, h), 1), at)
        ImageDraw.Draw(out).text((at[0] + 6, at[1] + 4), q + (f'  HANDS {[(k["arm"], k["kind"], k["wrong"]) for k in c.hands if k["wrong"]]}' if any(k['wrong'] for k in c.hands) else ''), fill='red', font=ImageFont.load_default(20))
    out.save(sys.argv[1], quality=85)
