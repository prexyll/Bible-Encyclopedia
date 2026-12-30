"""What is made for which lesson. One place for the whole production; make_all.py draws it, records.py registers it.

NEW pictures: 5 corrected (V2), 4 subjects without a picture (F01, J09, R15, T12), J32, and 41 extra scenes.
SHEETS: a coloring sheet for every subject except R02 (kept without a picture by the owner's decision).
"""
import kit  # noqa: F401  puts the engine on the path
import corrections
import scenes_flr
import scenes_j
import scenes_t
import samples_words
import scenes_new

OLD = {**scenes_t.SCENES, **scenes_j.SCENES, **scenes_flr.SCENES}  # the approved scenes of the first production
for _n, _draw in corrections.REPLACES.items():  # as the owner approved them after the corrections: Solomon sleeps
    OLD[_n] = dict(OLD[_n], draw=_draw, **({'alt': dict(zip(('en', 'tl', 'ceb'), corrections.WORDS[_n][2]))} if corrections.WORDS[_n][2] else {}))
NEW = {**scenes_new.SCENES, **samples_words.SCENES}

CORRECTED = {'T09B': 'T09B', 'J02': 'J02', 'T21': 'T21', 'T11': 'T11', 'F05': 'F07'}  # new picture -> the approved one it takes the place of
REUSED = {'F08': ('SCN-F08-LE-01', 'BA RT'), 'F10': ('SCN-F10-RT-01', 'LE BA'), 'F12': ('SCN-F12-BA-01', 'LE RT'), 'L01': ('SCN-F08-LE-01', 'LE BA RT')}
FIRST = ('F01', 'T12', 'J09', 'J32', 'R15')  # subjects that had no picture
NUMBER = {'F10': '04', 'F12X': '03', 'T33X': '03', 'J09X': '03', 'J32X': '03'}  # the next free scene number; 02 for all others
EXTRA = [n for n in NEW if n not in CORRECTED and n not in FIRST and NEW[n]['picture']]

SHARED_SHEET = {'F02': 'J05', 'L01': 'F08', 'L08': 'F15', 'R16': 'F15', 'L10': 'J28', 'R17': 'R11', 'R20': 'F13'}
KEPT_SHEET = 'F03 F13 J01 J02 J07 J10 J12 J13 J15 J17 J19 J21 J25 J27 L03 L05 L11 T01 T02 T05 T07 T11 T14 T16 T18 T20 T23 T26 T30 T33 T35 T37 T39'.split()
# Older scenes that get their first sheet, with the part of the picture that the sheet shows (x, y, width); None is all of it.
BOX = dict(T08=(60, 200, 1236), T15=(270, 180, 1260), T19=(60, 170, 1281), T22=(130, 100, 1386), T25=(200, 250, 1161), T27=(250, 200, 1236), T28=(0, 60, 1476),
           T29=(300, 200, 1236), T40=(280, 180, 1256), T41=(200, 250, 1161), J06=(180, 130, 1341), J08=(200, 180, 1266), J14=(60, 130, 1341), J22=(80, 150, 1311),
           J24=(80, 90, 1401), J26=(300, 200, 1236), J30=(180, 150, 1311), J31=(350, 220, 1186), J33=(440, 285, 1096), J36=(150, 100, 1386), R11=(300, 180, 1236), R06=(205, 110, 1331), R07=(205, 110, 1331))
OLD_SHEET = ('F04 F06 F07 F09 F11 F14 F15 T03 T04 T06 T08 T10 T13 T15 T17 T19 T22 T24 T25 T27 T28 T29 T31 T32 T34 T36 T38 T40 T41 '
             'J03 J04 J05 J06 J08 J11 J14 J16 J18 J20 J22 J23 J24 J26 J28 J29 J30 J31 J33 J34 J35 J36 L02 L04 L06 L07 L09 L12 L13 '
             'R01 R03 R04 R05 R06 R07 R08 R09 R10 R11 R12 R13 R14 R18 R19').split()
# Sheets with fewer people and no small things, for ages 3 to 6 only. The number leaves out the small people far away.
SIMPLE = {'T14': .33, 'J29': .6, 'F13': .72, **{n: 0 for n, s in NEW.items() if s['simple']}, **dict.fromkeys(('T21', 'T14X', 'T37X', 'J13X', 'J29X', 'T22X'), 0), 'T05X': .8, 'J01X': .9}

BATCHES = {1: 'F01-F15 T01-T05', 2: 'T06-T25', 3: 'T26-T41 J01-J04', 4: 'J05-J24', 5: 'J25-J36 L01-L08', 6: 'L09-L13 R01-R20'}


def lesson_of(name):
    return NEW[name]['lesson'] if name in NEW else name[:3]


def in_batch(lesson, n):
    return any(a <= lesson <= b and a[0] == lesson[0] for a, b in (r.split('-') for r in BATCHES[n].split()))


def pictures(batch=None):
    return [n for n, s in NEW.items() if s['picture'] and (batch is None or in_batch(s['lesson'], batch))]


def sheets(batch=None):
    """[(file stem, scene name, new or old, simple)]"""
    out = [(f'{n}-V2' if n in KEPT_SHEET else 'T09' if n == 'T09B' else n, n, NEW, False) for n, s in NEW.items() if s['sheet']]
    out += [(n, n, OLD, False) for n in OLD_SHEET]
    out += [(f'{n}-V2-EASY' if n in KEPT_SHEET and n in NEW else f'{n}-EASY', n, NEW if n in NEW else OLD, True) for n in SIMPLE]
    return [x for x in out if batch is None or in_batch(lesson_of(x[1]), batch)]
