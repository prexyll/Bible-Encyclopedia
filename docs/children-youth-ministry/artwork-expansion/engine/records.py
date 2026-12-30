"""python3 records.py   writes tools/fot_art_v55.sql from plan.py, the words and the finished files.

The new pictures and sheets get the status 'review': the app on the review branch shows them, and tools/public_release.py
never takes them. When the owner approves, approve.py lists their hashes and writes the approval step.
Approved records are not changed, but for two things: an approved scene of the four lessons T09, T11, T21 and J02 shows the
corrected picture, F05 its own picture; and an approved sheet says which lesson shares it or which sheet replaces it."""
import json

import plan
import words
from kit import ROOT
import descriptions as said
from produce import AGES, asset

SQL = ROOT / 'tools/fot_art_v55.sql'


def ages(lesson, wanted=AGES):
    return ('RT',) if lesson[0] == 'R' else wanted


def picture_key(name):
    return f"SCN-{name}-ART{'-V2' if name in plan.CORRECTED and name != 'F05' else ''}"


def records():
    assets, scenes = {}, {}
    for n in plan.pictures():
        s, key = plan.NEW[n], picture_key(n)
        assets[key] = asset('scene-image', f'storybook/production/{key}', [960, 640])
        number = '02' if n == 'T09B' else '01' if n in plan.CORRECTED else plan.NUMBER.get(n, '02')
        note = words.note(n, s)
        for age in ages(s['lesson'], s['ages']):
            scenes[f"SCN-{s['lesson']}-{age}-{number}"] = dict(lesson=s['lesson'], age=age, status='draft', size=[960, 640], layers=[dict(asset=key, x=0, y=0)], shows=note['en'], alt=s['alt'], note=note, review=said.REVIEW)
    for stem, n, source, simple in plan.sheets():
        lesson, s = plan.lesson_of(n), source[n]
        shared = [k for k, v in plan.SHARED_SHEET.items() if v == n]
        extra = {}
        if simple:  # the full sheet is then for the older ages
            extra = dict(ages=['LE'], simple_of=f"OBJ-COLORING-{'T09' if n == 'T09B' else n}")
        if lesson != n and n != 'T09B':
            extra['order'] = 2  # after the main sheet of the lesson
        assets[f'OBJ-COLORING-{stem}'] = asset('object', f'coloring/OBJ-COLORING-{stem}', [1536, 1024], False, alt=s['alt'], note=words.note(n, s) if source is plan.NEW else said.scene(n, s['ref']),
                                               review=said.REVIEW, lessons=[lesson, *(shared if not simple else ())], use='coloring', **extra)
    for a in (*assets.values(), *scenes.values()):
        a['status'] = 'review'
    return assets, scenes


def sql(assets, scenes):
    q = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace("'", "''")
    set_ = lambda path, value: f"UPDATE children_course SET payload=json_set(payload,'{path}',json('{q(value)}')) WHERE id=1;"
    out = ['-- v55: the ministry artwork expansion (owner, 2026-12-30: production approved; the new pictures still wait for the owner\'s look, status "review").',
           '-- Made by docs/children-youth-ministry/artwork-expansion/engine/records.py. Do not edit by hand. A second run changes nothing. Lessons do not change.',
           '-- v54 belongs to the Study Navigation session.']
    out += [set_(f'$.art.assets."{k}"', v) for k, v in assets.items()]
    out += [set_(f'$.art.scenes."{k}"', v) for k, v in scenes.items()]
    out.append('-- Approved pictures for the lessons without one (the owner approved this use on 2026-12-30).')
    for lesson, (_, which) in plan.REUSED.items():
        for age in which.split():
            out.append(f"UPDATE children_course SET payload=json_set(payload,'$.art.scenes.\"SCN-{lesson}-{age}-01\".status','approved') WHERE id=1 AND json_extract(payload,'$.art.scenes.\"SCN-{lesson}-{age}-01\".layers[0].asset')='{plan.REUSED[lesson][0]}';")
    out.append('-- Approved sheets: another lesson shares F13; T11 and J02 are replaced by corrected ones, and their files are kept.')
    out.append(set_('$.art.assets."OBJ-COLORING-F13".lessons', ['F13', 'R20']))
    for n in ('T11', 'J02'):
        out.append(set_(f'$.art.assets."OBJ-COLORING-{n}".replaced_by', f'OBJ-COLORING-{n}-V2'))
    SQL.write_text('\n'.join(out) + '\n', encoding='utf-8')


if __name__ == '__main__':
    made = records()
    sql(*made)
    print(len(made[0]), 'assets', len(made[1]), 'scenes', SQL.stat().st_size // 1000, 'KB')
