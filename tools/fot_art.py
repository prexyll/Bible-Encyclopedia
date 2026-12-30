"""The static compositor of the Children and Youth Ministry's pictures (docs/children-youth-ministry/GRAPHICS.md).

The one record of assets and scene compositions is `art` in the SQLite master (children_course.payload). This module
checks it and turns each approved scene into a flat list of placed files, so that the app only has to draw them.
Nothing here is animated, and there is no file of its own to maintain by hand.
"""
import re

KINDS = {'character': 'CHR', 'pose': 'POS', 'expression': 'EXP', 'background': 'BG', 'object': 'OBJ', 'scene-image': 'SCN', 'foreground': 'FG'}
FILES = ('.svg', '.webp')
LANGUAGES = ('en', 'tl', 'ceb')
# 'review': finished and shown on the review branch, but the owner has not seen it yet. tools/public_release.py never takes it.
STATUS = ('planned', 'draft', 'review', 'approved')
SHOWN = ('review', 'approved')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def pair(value, what):
    require(isinstance(value, list) and len(value) == 2 and all(isinstance(n, (int, float)) for n in value), f'{what}: two numbers')
    return value


def check(art):
    """IDs, kinds and references of every record, approved or not."""
    assets, scenes = art.get('assets', {}), art.get('scenes', {})
    for key, asset in assets.items():
        require(asset.get('kind') in KINDS, f'{key}: unknown kind')
        require(re.fullmatch(rf"{KINDS[asset['kind']]}-[A-Z0-9-]+", key), f'{key}: the ID does not fit the kind')
        require(asset.get('status') in STATUS, f'{key}: unknown status')
        if asset.get('of'):
            require(asset['of'] in assets, f'{key}: belongs to an unknown asset')
        if asset.get('file') is None:
            require(asset['status'] == 'planned', f'{key}: only a planned asset has no file')
            continue
        require(asset['file'].endswith(FILES) and '..' not in asset['file'] and not asset['file'].startswith('/'),
                f"{key}: a picture is SVG or WebP below ministry/art: {asset['file']}")
        require(all(n > 0 for n in pair(asset.get('size'), f'{key} size')), f'{key}: size')
        pair(asset.get('anchor', [0, 0]), f'{key} anchor')
        for name, point in asset.get('points', {}).items():
            pair(point, f'{key} point {name}')
    for key, scene in scenes.items():
        require(re.fullmatch(r'SCN-[FTJLR]\d\d-(LE|BA|RT)-\d\d', key), f'{key}: a scene ID names its lesson and age')
        require(key[4:].startswith(f"{scene['lesson']}-{scene['age']}-"), f'{key}: the ID and the lesson differ')
        require(scene.get('status') in STATUS, f'{key}: unknown status')
        layers = scene.get('layers', [])
        require(layers or scene['status'] == 'planned', f'{key}: only a planned scene has no layers')
        names = [layer['id'] for layer in layers if 'id' in layer]
        require(len(set(names)) == len(names), f'{key}: a layer name is used twice')
        for layer in layers:
            require(layer.get('asset') in assets, f"{key}: unknown asset {layer.get('asset')}")
        if scene['status'] != 'planned':
            compose(key, scene, assets)


def compose(key, scene, assets):
    """[[file, x, y, width, height, flipped]] from bottom to top, in the scene's own units."""
    layers = scene['layers']
    named = {layer['id']: n for n, layer in enumerate(layers) if 'id' in layer}
    placed = {}

    def place(n, seen=()):
        require(n not in seen, f'{key}: layers are attached in a circle')
        if n not in placed:
            layer = layers[n]
            asset = assets[layer['asset']]
            require(asset.get('file'), f"{key}: {layer['asset']} has no file")
            scale, flip = layer.get('scale', 1), bool(layer.get('flip'))
            require(scale > 0, f'{key}: scale')
            x, y = layer.get('x', 0), layer.get('y', 0)
            attach = layer.get('attach')
            if attach:
                require(attach.get('to') in named, f'{key}: attached to an unknown layer')
                parent = place(named[attach['to']], (*seen, n))
                points = parent['asset'].get('points', {})
                require(attach.get('point') in points, f"{key}: no attachment point {attach.get('point')}")
                ax, ay = parent['asset'].get('anchor', [0, 0])
                px, py = points[attach['point']]
                # The offset and the point turn over with a flipped parent, and grow with it.
                side = -1 if parent['flip'] else 1
                x = parent['x'] + side * (px - ax + x) * parent['scale']
                y = parent['y'] + (py - ay + y) * parent['scale']
                scale, flip = scale * parent['scale'], flip != parent['flip']
            placed[n] = {'x': x, 'y': y, 'scale': scale, 'flip': flip, 'asset': asset}
        return placed[n]

    out = []
    for n in range(len(layers)):
        item = place(n)
        asset, scale = item['asset'], item['scale']
        width, height = (v * scale for v in asset['size'])
        ax, ay = (v * scale for v in asset.get('anchor', [0, 0]))
        left = item['x'] - (width - ax if item['flip'] else ax)
        out.append([asset['file'], *(round(v, 2) for v in (left, item['y'] - ay, width, height)), 1 if item['flip'] else 0])
    return out


def pictures(art):
    """What the app may show: approved scenes whose every asset is approved, approved portraits (for Who Am I?), and what waits
    for the owner's review (such a scene may use approved assets too)."""
    check(art)
    assets = art.get('assets', {})
    out = {}

    def described(key, alt):
        require(alt and all(alt.get(lang) for lang in LANGUAGES), f'{key}: a picture needs its description in three languages')
        return alt

    for key, scene in sorted(art.get('scenes', {}).items(), key=lambda x: x[0].rsplit('-', 1)[1]):  # by number: the main picture of a lesson before its other scenes
        if scene['status'] not in SHOWN:
            continue
        for layer in scene['layers']:
            require(assets[layer['asset']]['status'] in SHOWN[SHOWN.index(scene['status']):], f"{key}: {layer['asset']} is not approved")
        out[key] = {'size': pair(scene.get('size'), f'{key} size'), 'alt': described(key, scene.get('alt')),
                    'lesson': scene['lesson'], 'age': scene['age'], 'layers': compose(key, scene, assets)}
    for key, asset in assets.items():
        if asset['kind'] == 'character' and asset['status'] in SHOWN:
            out[key] = {'size': asset['size'], 'alt': described(key, asset.get('alt')),
                        'layers': [[asset['file'], 0, 0, *asset['size'], 0]]}
    return out


def files(shown):
    return sorted({layer[0] for picture in shown.values() for layer in picture['layers']})


def checked(record, lang):
    """English is checked against the KJV; the other languages wait for a native reader (the record's `review`)."""
    return lang == 'en' or str(record.get('review', {}).get(lang, '')).startswith('checked')


def sheets(records, note):
    """{lesson: [{file, note, ages?}]}: the sheet of the main picture, then those of its other scenes.

    A simpler sheet for ages 3 to 6 (`ages`, `simple_of`) takes the place of the full one for that age only."""
    simple = {a['simple_of']: a['ages'] for a in records.values() if 'simple_of' in a}
    out = {}
    for key, a in sorted(records.items(), key=lambda x: (x[1].get('order', 1), x[0])):
        for lesson in a['lessons']:
            ages = a.get('ages') or ([x for x in ('LE', 'BA', 'RT') if x not in simple[key]] if key in simple and lesson == a['lessons'][0] else None)
            out.setdefault(lesson, []).append({'file': a['file'], **note(a), **({'ages': ages} if ages else {})})
    return dict(sorted(out.items()))


def exports(art):
    """({name: data} for ministry/data/, {field: value} for the course list): one file for each kind and language.

    A language is written only when a native reader has checked every record of that kind. Until then the app shows the
    English description, and never an unchecked one."""
    shown, assets, scenes = pictures(art), art.get('assets', {}), art.get('scenes', {})
    ready_made = {k: a for k, a in assets.items() if a['status'] in SHOWN}
    kinds = {'art': {k: scenes.get(k) or assets[k] for k in shown},
             'cards': {k: a for k, a in ready_made.items() if k.startswith('OBJ-CARD-')},
             'coloring': {k: a for k, a in ready_made.items() if a.get('use') == 'coloring' and not a.get('replaced_by')}}
    out, course = {}, {}
    for kind, records in kinds.items():
        ready = [lang for lang in LANGUAGES if records and all(checked(r, lang) for r in records.values())]
        for lang in ready:
            note = lambda r: {'note': r['note'][lang]} if 'note' in r else {}
            if kind == 'art':
                data, same = {}, {}  # a picture that serves several ages is listed once
                for key, picture in shown.items():
                    part = {'size': picture['size'], 'alt': picture['alt'][lang], 'layers': picture['layers'], **note(records[key])}
                    if 'lesson' in picture:
                        used = (picture['lesson'], str(part))
                        if used in same:
                            same[used]['ages'].append(picture['age'])
                            continue
                        part.update(lesson=picture['lesson'], ages=[picture['age']])
                        same[used] = part
                    data[key] = part
            elif kind == 'cards':
                data = [{'word': a['alt'][lang], 'file': a['file']} for a in records.values()]
            else:
                data = sheets(records, note)
            out[f'{kind}.{lang}'] = data
        if ready:
            course[{'art': 'pictures'}.get(kind, kind)] = sorted(data) if kind == 'coloring' else ready
    return out, course
