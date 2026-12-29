"""v4: the v2 drawing with a LEFT hand on the extended arm, as the owner asked.

Back of the hand toward the viewer, thumb on top: knuckles and nails show, no palm creases.
Only the hand differs from v2.
"""
import sys
from pathlib import Path

import importlib.util  # noqa: E402

spec = importlib.util.spec_from_file_location('v2draw', Path(__file__).resolve().parent.parent / 'v2' / 'draw.py')
v = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v)

def reaching_arm():
    """The extended arm with a left hand."""
    fore = v.smooth([(292, 376), (262, 385), (232, 391), (214, 393), (212, 414), (235, 417), (268, 418),
                     (295, 412)])
    v.skin(fore, (-5, -9))
    sleeve = v.smooth([(345, 262), (316, 278), (293, 318), (272, 366), (260, 384, 'c'), (270, 404),
                       (288, 424, 'c'), (312, 410), (338, 376), (360, 330), (368, 280)])
    v.shape(sleeve, v.ROBE, v.ROBE_D, v.ROBE_L,
            folds=[([(345, 292), (315, 340), (292, 380)], 12), ([(358, 330), (325, 372), (295, 405)], 10)])
    d = v.ribbon([(262, 383), (275, 403), (289, 421)], [7, 8, 7])
    v.shape(d, '#d8b37a', '#8f6a3a', '#f4dcae', depth=(-3, -3), blur=2, outline=2)

    # Fingers, little finger first (underneath), index last (beside the thumb). Middle finger is longest.
    v.finger([(192, 418), (174, 425), (163, 426), (154, 424)], [10, 9, 8, 7])
    v.finger([(192, 411), (170, 417), (153, 417), (141, 414)], [11.5, 10.5, 9, 8])
    v.finger([(192, 403), (169, 406), (149, 405), (135, 401)], [12, 11, 9.5, 8])
    v.finger([(194, 396), (174, 395), (156, 392), (143, 387)], [12, 11, 9.5, 8])
    # Nails on the finger tips, and one joint wrinkle on each finger.
    for x, y, angle in ((158, 424, -10), (145.5, 414, -12), (139.5, 401, -15), (147.5, 387.5, -20 + 40)):
        v.add(f'<ellipse cx="{x}" cy="{y}" rx="4.2" ry="2.2" fill="#d89c7a" stroke="#7f4128" '
              f'stroke-width="1" transform="rotate({angle} {x} {y})"/>')
    for x, y in ((173, 424.5), (168, 416.5), (167, 405.5), (173, 394.5)):
        v.line([(x + 1, y - 3.5), (x - .8, y), (x + 1, y + 3.5)], [.3, 1.1, .3], v.SKIN_D, .7)
    # Back of the hand, running straight out of the wrist.
    back = v.smooth([(220, 393), (208, 390), (196, 389), (189, 392), (186, 402), (187, 413), (191, 421),
                     (200, 422), (212, 417), (220, 412)])
    v.fill(back, v.SKIN, 'filter="url(#b2)"')
    v.blob(205, 416, 17, 6, v.SKIN_D, .45, 3)
    v.blob(204, 399, 14, 6, v.SKIN_L, .4, 3)
    v.line([(222, 413), (212, 418), (200, 422), (190, 421)], [1.6, 2.8, 2.8, 2])
    # Knuckles and the faint tendons leading to them.
    for y in (395.5, 403, 411, 417.5):
        v.line([(193, y - 3.2), (189.5, y), (193, y + 3.2)], [.3, 1.6, .3], v.SKIN_D, .85)
        v.blob(193, y, 3, 2.4, v.SKIN_L, .8, 2)
    for start, end in (((214, 399), (196, 396)), ((215, 403), (196, 404)), ((214, 408), (196, 411))):
        v.line([start, end], [.3, 1.1], v.SKIN_D, .35)
    # Thumb, seen from its side and back, lying on the upper edge of the hand.
    thumb = v.smooth([(218, 394), (207, 389), (197, 380), (185, 372), (175, 369, 'c'), (170, 374),
                      (176, 380), (187, 385), (194, 393), (201, 399), (212, 400)])
    v.fill(thumb, v.SKIN, 'filter="url(#b2)"')
    with v.clip(thumb):
        v.blob(190, 390, 16, 3, v.SKIN_D, .45, 2, 35)
    v.line([(221, 393), (207, 388), (197, 379), (185, 372), (175, 369), (170, 374), (176, 380), (187, 385),
            (194, 392), (201, 398)], [.6, 2.4, 2.6, 2.6, 2.4, 2.4, 2.4, 2, 1.4, .4])
    v.add('<ellipse cx="176.5" cy="373" rx="5.2" ry="3" fill="#d89c7a" stroke="#7f4128" stroke-width="1" '
          'transform="rotate(30 176.5 373)"/>')
    v.line([(191, 377), (188, 381), (187.5, 385)], [.3, 1.2, .3], v.SKIN_D, .7)


v.reaching_arm = reaching_arm

if __name__ == '__main__':
    with open(sys.argv[1], 'w', encoding='utf-8') as out:
        out.write(v.svg())
