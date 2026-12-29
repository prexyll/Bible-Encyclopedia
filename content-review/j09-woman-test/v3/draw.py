"""v3: the v2 drawing with only the extended hand redrawn.

The extended arm (left of the picture) is HER RIGHT arm: she faces the viewer's left, turned partly toward us.
It is a right hand, palm toward the viewer: thumb on top, thumb pad beside the wrist, little finger underneath.
"""
import sys
from pathlib import Path

import importlib.util  # noqa: E402

spec = importlib.util.spec_from_file_location('v2draw', Path(__file__).resolve().parent.parent / 'v2' / 'draw.py')
v = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v)

PALM, PALM_D, PALM_L = '#cb8e62', '#8a4a2e', '#ecb88a'  # palms are a little lighter than the arm
CREASE = '#8a4429'


def palm_finger(points, widths):
    v.shape(v.ribbon(points, widths), PALM, PALM_D, PALM_L, depth=(-3, -4), blur=3, outline=2.2)


def reaching_arm():
    """Her right arm: shoulder (330,292), elbow (283,392), wrist (217,402); open hand toward the well."""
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
    palm_finger([(192, 418), (174, 425), (163, 426), (154, 424)], [10, 9, 8, 7])
    palm_finger([(192, 411), (170, 417), (153, 417), (141, 414)], [11.5, 10.5, 9, 8])
    palm_finger([(192, 403), (169, 406), (149, 405), (135, 401)], [12, 11, 9.5, 8])
    palm_finger([(194, 396), (174, 395), (156, 392), (143, 387)], [12, 11, 9.5, 8])
    # Joint creases seen from the palm side: two on each finger.
    for x, y, tilt in ((175, 424, 3), (163, 425, 2), (172, 416, 3), (156, 417, 2), (171, 406, 3),
                       (153, 405, 2), (176, 395, 3), (160, 393, 2)):
        v.line([(x + tilt * .4, y - 4.5), (x - 1, y), (x + tilt * .4, y + 4.5)], [.4, 1.3, .4], CREASE, .75)

    # The palm runs straight out of the wrist; no outline across the wrist itself.
    palm = v.smooth([(220, 394), (208, 390), (196, 389), (189, 392), (186, 402), (187, 413), (191, 421),
                     (200, 423), (212, 419), (220, 411)])
    # Soft edges, so the palm blends into the wrist and the finger roots.
    v.fill(palm, PALM, 'filter="url(#b2)"')
    v.blob(206, 418, 16, 5, PALM_D, .45, 3)
    v.blob(195, 400, 7, 9, PALM_L, .5, 3)
    v.line([(223, 413), (212, 419), (200, 423), (190, 421)], [1.6, 2.8, 2.8, 2])
    # Where the fingers leave the palm.
    for y in (398, 406, 414):
        v.line([(190.5, y - 3), (188.5, y), (190.5, y + 3)], [.2, .8, .2], CREASE, .45)
    # Thumb and its pad are one form: it grows from the heel of the palm, beside the wrist, up and forward.
    thumb = v.smooth([(218, 394), (207, 388), (197, 379), (185, 372), (175, 369, 'c'), (170, 374),
                      (176, 380), (187, 385), (194, 393), (196, 402), (201, 410), (211, 411), (218, 405)])
    v.fill(thumb, PALM, 'filter="url(#b2)"')
    with v.clip(thumb):
        v.blob(204, 410, 16, 6, PALM_D, .35, 3)
    v.line([(221, 393), (207, 387), (197, 379), (185, 372), (175, 369), (170, 374), (176, 380), (187, 385),
            (193, 391)], [.6, 2.4, 2.6, 2.6, 2.4, 2.4, 2.4, 2, .8])
    v.blob(206, 401, 8, 7, PALM_L, .75, 3)
    # Creases: around the thumb pad, the head and heart lines, thumb joint.
    v.line([(192, 392), (196, 403), (204, 411), (217, 413)], [.5, 1.9, 1.8, .5], CREASE, .9)
    v.line([(191, 395), (193, 406), (199, 417)], [.4, 1.3, .3], CREASE, .75)
    v.line([(189, 405), (192, 413), (193, 419)], [.3, 1.2, .5], CREASE, .7)
    v.line([(190, 376), (187, 380), (186, 384)], [.3, 1.2, .3], CREASE, .75)


v.reaching_arm = reaching_arm

if __name__ == '__main__':
    with open(sys.argv[1], 'w', encoding='utf-8') as out:
        out.write(v.svg())
