"""Every hand pose, both sides, both arms, large: python3 handtest.py out.png"""
import sys

from paint import Canvas, mix, tones
from people import SKINS, limb, way
import hand as jointed

KINDS = ('open', 'rest', 'hang', 'flat', 'point', 'grip')


def plate():
    c = Canvas(1536, 1040)
    c.add('<rect width="1536" height="1040" fill="#FFF8E9"/>')
    n = 0
    for row, (arm, side) in enumerate((('left', 'palm'), ('left', 'back'), ('right', 'palm'), ('right', 'back'))):
        for col, kind in enumerate(KINDS):
            skin = SKINS[('olive', 'brown', 'tan', 'dark')[row]]
            with c.push(128 + col * 256, 215 + row * 258, 1.75):
                limb(c, (0, 40), (0, 0), (33, 22), skin)
                jointed.hand(c, 0, 0, 180, kind if kind != 'hang' else 'rest', skin, arm, side, 1, False, mix)
    return c


if __name__ == '__main__':
    from studio import raster
    raster([plate()], 2)[0].convert('RGB').save(sys.argv[1])
