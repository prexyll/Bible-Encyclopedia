"""v5: v3 (right palm on the extended right arm) plus her LEFT hand redrawn as an open left palm."""
import importlib.util
import sys
from pathlib import Path

spec = importlib.util.spec_from_file_location('v3draw', Path(__file__).resolve().parent.parent / 'v3' / 'draw.py')
v3 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v3)
v, PALM, PALM_D, PALM_L, CREASE = v3.v, v3.PALM, v3.PALM_D, v3.PALM_L, v3.CREASE


def resting_arm():
    """Her left arm: forearm, hand, then the sleeve and mantle unchanged."""
    fore = v.smooth([(462, 414), (452, 446), (437, 472), (428, 492), (446, 501), (461, 481), (478, 452),
                   (489, 420)])
    v.skin(fore, (-10, -4))
    # Her LEFT hand, palm toward the viewer: thumb on the outer side, away from the body; little finger inside.
    for points, widths in (([(421, 520), (415, 535), (412, 545), (411, 551)], [9.5, 9, 8, 7]),
                           ([(428, 523), (424, 542), (421, 554), (419, 561)], [10.5, 10, 9, 8]),
                           ([(436, 523), (435, 544), (433, 558), (431, 566)], [11, 10.5, 9.5, 8]),
                           ([(444, 520), (447, 538), (447, 551), (445, 560)], [11, 10.5, 9, 8])):
        v.shape(v.ribbon(points, widths), PALM, PALM_D, PALM_L, depth=(-4, -3), blur=3, outline=2.2)
    for x, y in ((415, 536), (412.5, 545), (423.5, 541), (421, 553), (435, 543), (433, 556), (446.5, 537),
                 (446.5, 550)):
        v.line([(x - 4.5, y - 1.2), (x, y + .8), (x + 4.5, y - .6)], [.4, 1.2, .4], CREASE, .75)
    palm = v.smooth([(430, 492), (423, 504), (417, 517), (420, 525), (430, 528), (441, 526), (449, 520),
                     (451, 508), (446, 499)])
    v.fill(palm, PALM, 'filter="url(#b2)"')
    v.blob(421, 512, 5, 11, PALM_D, .4, 3, 22)
    v.line([(429, 490), (422, 505), (416, 518), (419, 524)], [1, 2.8, 2.6, 2])
    thumb = v.smooth([(445, 496), (454, 503), (461, 514), (467, 527), (468, 535, 'c'), (462, 537), (457, 531),
                      (453, 522), (447, 520), (439, 515), (437, 504)])
    v.fill(thumb, PALM, 'filter="url(#b2)"')
    v.line([(445, 496), (454, 503), (461, 514), (467, 527), (468, 535), (462, 537), (457, 531), (453, 522),
            (449, 519)], [.8, 2.4, 2.6, 2.6, 2.4, 2.4, 2.4, 2, .6])
    v.blob(445, 508, 5, 8, PALM_L, .7, 3, -25)
    # Creases around the thumb pad and across the palm; thumb joint.
    v.line([(446, 521), (439, 515), (436, 506), (437, 497)], [.4, 1.7, 1.6, .4], CREASE, .9)
    v.line([(445, 521), (435, 514), (427, 511)], [.4, 1.3, .3], CREASE, .75)
    v.line([(440, 520), (431, 519), (422, 516)], [.3, 1.2, .4], CREASE, .7)
    v.line([(457, 522), (461, 521), (464, 518)], [.3, 1.2, .3], CREASE, .75)
    sleeve = v.smooth([(424, 272), (452, 276), (474, 300), (486, 350), (498, 400), (494, 432, 'c'),
                     (476, 430), (454, 412, 'c'), (444, 380), (428, 340), (412, 300)])
    v.shape(sleeve, v.ROBE, v.ROBE_D, v.ROBE_L, depth=(-18, -8), folds=[
        ([(440, 300), (456, 356), (480, 404)], 12), ([(428, 330), (452, 384), (476, 420)], 9),
        ([(478, 350), (466, 388), (458, 410)], 7)])
    d = v.ribbon([(453, 413), (474, 429), (495, 431)], [8, 9, 8])
    v.shape(d, '#d8b37a', '#8f6a3a', '#f4dcae', depth=(-3, -3), blur=2, outline=2)
    # The mantle wraps the shoulder and upper arm.
    d = v.smooth([(396, 262), (430, 260), (462, 276), (481, 308), (492, 352), (500, 392, 'c'), (478, 388),
                (456, 396, 'c'), (438, 360), (422, 322), (404, 292), (392, 272, 'c')])
    v.shape(d, v.BLUE, v.BLUE_D, v.BLUE_L, depth=(-18, -7), blur=8, folds=[
        ([(408, 268), (442, 298), (462, 340), (466, 388)], 13),
        ([(432, 266), (466, 296), (480, 340), (490, 386)], 9),
        ([(402, 276), (420, 310), (436, 346)], 7)])


v.resting_arm = resting_arm

if __name__ == '__main__':
    with open(sys.argv[1], 'w', encoding='utf-8') as out:
        out.write(v.svg())
