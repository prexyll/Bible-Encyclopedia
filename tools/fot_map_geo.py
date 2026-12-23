"""Build data/atlas.js: coastlines, lakes, rivers and height bands for the Bible map.

usage: python -I tools/fot_map_geo.py work/geo data/atlas.js

Sources (downloaded into work/geo, not kept in the repository):
  Natural Earth 1:10m (public domain): land, minor islands, rivers and lake centerlines, lakes.
  Terrain Tiles on AWS, terrarium PNG (SRTM, GMTED2010, ETOPO1): heights.
Paths are SVG, in thousandths of a degree: x = longitude, y = Mercator latitude as in js/map.js.
"""
import json, math, struct, sys, zlib
from pathlib import Path

GEO, OUT = Path(sys.argv[1]), Path(sys.argv[2])
HOLY = (33.0, 29.0, 37.0, 34.5)      # west, south, east, north: finest detail
WORLD = (-11.0, 10.0, 62.0, 60.0)    # the Bible lands, the Mediterranean and Europe (history maps)
EAST_US = (-80.0, 39.0, -68.0, 46.0)  # church history places


def inbox(p, b):
    return b[0] <= p[0] <= b[2] and b[1] <= p[1] <= b[3]


def tolerance(p):
    return 0.006 if inbox(p, HOLY) else 0.04 if inbox(p, WORLD) and p[1] <= 48 else 0.07 if inbox(p, WORLD) or inbox(p, EAST_US) else 0.45


def project(lon, lat):
    lat = max(-70.0, min(80.0, lat))
    return lon * 1000, -math.log(math.tan(math.pi / 4 + lat * math.pi / 360)) * 180 / math.pi * 1000


def simplify(pts, tol):
    """Douglas-Peucker with a tolerance that depends on where the point is."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (x1, y1), (x2, y2) = pts[a], pts[b]
        dx, dy = x2 - x1, y2 - y1
        length = math.hypot(dx, dy)
        best, index = 1.0, None
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dy * (px - x1) - dx * (py - y1)) / length if length else math.hypot(px - x1, py - y1)
            score = d / tol(pts[i])
            if score > best:
                best, index = score, i
        if index is not None:
            keep[index] = True
            stack += [(a, index), (index, b)]
    return [p for p, k in zip(pts, keep) if k]


def path(pts, close):
    q = [tuple(map(round, project(*p))) for p in pts]
    out = [q[0]]
    for p in q[1:]:
        if p != out[-1]:
            out.append(p)
    if len(out) < (3 if close else 2):
        return ''
    steps = ' '.join(f'{b[0] - a[0]} {b[1] - a[1]}' for a, b in zip(out, out[1:]))
    return f'M{out[0][0]} {out[0][1]}l{steps}'.replace(' -', '-') + ('z' if close else '')


def ring(r):
    """A closed outline, or '' when it is too small to see at the scale where it matters."""
    size = max(max(p[0] for p in r) - min(p[0] for p in r), max(p[1] for p in r) - min(p[1] for p in r))
    near = tolerance(r[0])
    if size < near * 2.5 or (near > 0.1 and size < 2.5):
        return ''
    half = len(r) // 2
    a, b = simplify(r[:half + 1], tolerance), simplify(r[half:], tolerance)
    return path(a + b[1:-1], True)


def features(name):
    return [f for f in json.loads((GEO / f'{name}.geojson').read_text(encoding='utf-8'))['features'] if f['geometry']]


def parts(geometry, kind):
    c = geometry['coordinates']
    return c if geometry['type'] == 'Multi' + kind else [c]


def land():
    out = []
    for name in ('ne_10m_land', 'ne_10m_minor_islands'):
        for f in features(name):
            for polygon in parts(f['geometry'], 'Polygon'):
                if max(p[1] for p in polygon[0]) < -56:
                    continue
                out += [ring(r) for r in polygon]
    return ''.join(out)


# Modern dams and canals did not exist in Bible times, so their water is not drawn.
def lakes():
    out, used = [], []
    for f in features('ne_10m_lakes'):
        p = f['properties']
        if p['featurecla'] == 'Reservoir' or p.get('name') in ('Great Bitter Lake', 'Lake Razazah'):
            continue
        for polygon in parts(f['geometry'], 'Polygon'):
            if inbox(polygon[0][0], WORLD) or p['scalerank'] <= 1:
                d = ''.join(ring(r) for r in polygon)
                if d:
                    out.append(d)
                    used.append(p.get('name'))
    return ''.join(out)


RIVERS = {'Nile': 'Nile', 'Rosetta Branch': 'Nile', 'Damietta Branch': 'Nile', 'Jordan': 'Jordan River',
          'Tigris': 'Tigris', 'Dicle': 'Tigris', 'Euphrates': 'Euphrates', 'Firat': 'Euphrates',
          'Al Furat': 'Euphrates', 'Shatt al Arab': '', 'Karkheh': ''}


def rivers():
    out = {}
    for f in features('ne_10m_rivers_lake_centerlines'):
        name = f['properties'].get('name')
        if name not in RIVERS:
            continue
        for line in parts(f['geometry'], 'LineString'):
            if not inbox(line[0], WORLD):
                continue
            d = path(simplify(line, lambda p: tolerance(p) * 0.6), False)
            if d:
                out.setdefault(RIVERS[name], []).append(d)
    return {k: ''.join(v) for k, v in out.items()}


def png(file):
    """Heights in metres from an 8-bit RGB terrarium tile."""
    data = file.read_bytes()
    if data[:8] != b'\x89PNG\r\n\x1a\n':
        raise ValueError(f'{file} is not a PNG')
    pos, idat = 8, b''
    while pos < len(data):
        n, kind = struct.unpack('>I4s', data[pos:pos + 8])
        body = data[pos + 8:pos + 8 + n]
        if kind == b'IHDR':
            width, height, depth, colour, _, _, interlace = struct.unpack('>IIBBBBB', body)
            if (depth, colour, interlace) != (8, 2, 0) or width > 512 or height > 512:
                raise ValueError(f'{file}: unexpected PNG layout')
        elif kind == b'IDAT':
            idat += body
        pos += 12 + n
    raw, stride, prior, rows = zlib.decompress(idat), width * 3, bytearray(width * 3), []
    for y in range(height):
        kind, line = raw[y * (stride + 1)], bytearray(raw[y * (stride + 1) + 1:(y + 1) * (stride + 1)])
        for i in range(stride):
            a = line[i - 3] if i >= 3 else 0
            b, c = prior[i], prior[i - 3] if i >= 3 else 0
            if kind == 1:
                line[i] = (line[i] + a) & 255
            elif kind == 2:
                line[i] = (line[i] + b) & 255
            elif kind == 3:
                line[i] = (line[i] + (a + b) // 2) & 255
            elif kind == 4:
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                line[i] = (line[i] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        rows.append([line[i] * 256 + line[i + 1] + line[i + 2] / 256 - 32768 for i in range(0, stride, 3)])
        prior = line
    return rows


def grid(z, step):
    """All tiles of one zoom, averaged over step x step pixels. Returns the grid and a point-to-lon/lat function."""
    tiles = [tuple(map(int, f.stem.split('_')[1:])) for f in GEO.glob(f't{z}_*.png')]
    x0, y0 = min(t[0] for t in tiles), min(t[1] for t in tiles)
    nx, ny = max(t[0] for t in tiles) - x0 + 1, max(t[1] for t in tiles) - y0 + 1
    full = [[0.0] * (nx * 256) for _ in range(ny * 256)]
    for x, y in tiles:
        for j, row in enumerate(png(GEO / f't{z}_{x}_{y}.png')):
            full[(y - y0) * 256 + j][(x - x0) * 256:(x - x0 + 1) * 256] = row
    small = [[sum(sum(full[j + v][i:i + step]) for v in range(step)) / step ** 2
              for i in range(0, nx * 256 - step + 1, step)] for j in range(0, ny * 256 - step + 1, step)]
    size = 2 ** z * 256

    def where(i, j):
        px, py = x0 * 256 + (i + 0.5) * step, y0 * 256 + (j + 0.5) * step
        return px / size * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * py / size))))
    return small, where


def contours(g, level, where, keep, tol, smallest):
    """Outlines around cells above `level` (marching squares), only where `keep` allows."""
    h, w = len(g), len(g[0])
    v = [[-1.0] * (w + 2)] + [[-1.0] + [g[j][i] - level if keep(i, j) else -1.0 for i in range(w)] + [-1.0]
                               for j in range(h)] + [[-1.0] * (w + 2)]
    links = {}
    for j in range(h + 1):
        for i in range(w + 1):
            corner = (v[j][i], v[j][i + 1], v[j + 1][i + 1], v[j + 1][i])
            case = sum(1 << n for n, c in enumerate(corner) if c > 0)
            if case in (0, 15):
                continue
            # edges as keys: ('h', i, j) joins (i, j)-(i+1, j); ('v', i, j) joins (i, j)-(i, j+1)
            edges = [('h', i, j), ('v', i + 1, j), ('h', i, j + 1), ('v', i, j)]
            cross = [edges[n] for n in range(4) if (corner[n] > 0) != (corner[(n + 1) % 4] > 0)]
            pairs = [(cross[0], cross[1])] if len(cross) == 2 else [(cross[0], cross[1]), (cross[2], cross[3])]
            for a, b in pairs:
                links.setdefault(a, []).append(b)
                links.setdefault(b, []).append(a)

    def point(edge):
        kind, i, j = edge
        a, b = v[j][i], v[j][i + 1] if kind == 'h' else v[j + 1][i]
        t = a / (a - b)
        return where(i + (t if kind == 'h' else 0) - 1, j + (t if kind == 'v' else 0) - 1)

    out, seen = [], set()
    for start in links:
        if start in seen:
            continue
        line, last, at = [], None, start
        while at not in seen:
            seen.add(at)
            line.append(point(at))
            nxt = [n for n in links[at] if n != last and n not in seen]
            if not nxt:
                break
            last, at = at, nxt[0]
        width = max(p[0] for p in line) - min(p[0] for p in line)
        height = max(p[1] for p in line) - min(p[1] for p in line)
        if len(line) > 5 and max(width, height) > smallest:
            half = len(line) // 2
            a = simplify(line[:half + 1], lambda p: tol)
            b = simplify(line[half:] + line[:1], lambda p: tol)
            out.append(path(a + b[1:-1], True))
    return ''.join(out)


def hills():
    g, where = grid(5, 2)
    everywhere = lambda i, j: True
    world = [contours(g, level, where, everywhere, 0.09, 0.6) for level in (800, 1600, 2600)]
    g, where = grid(7, 2)
    near = lambda i, j: inbox(where(i, j), (31.0, 27.5, 38.0, 35.5))
    holy = [contours(g, level, where, near, 0.012, 0.07) for level in (350, 700, 1100)]
    # The Jordan valley and Dead Sea lie below the sea. The box keeps the sea floor out.
    valley = [[-h for h in row] for row in g]
    rift = contours(valley, 100, where, lambda i, j: inbox(where(i, j), (35.28, 30.6, 35.75, 33.05)), 0.008, 0.05)
    return {'world': world, 'holy': holy, 'rift': rift}


# Other suggested sites for the two most disputed places (coordinates from OpenBible.info).
ALT = {'sinai': [['Jebel al-Lawz', 35.306, 28.654], ['Har Karkom', 34.75, 30.283], ['Jebel Sin Bishar', 32.961, 29.671]],
       'redsea': [['Bitter Lakes', 32.378, 30.338], ['Lake Timsah', 32.289, 30.578], ['Gulf of Aqaba', 34.75, 28.75]]}


def main():
    heights = hills()
    base = {'land': land(), 'lakes': lakes(), 'rivers': rivers(), 'alt': ALT}
    # Three files, so that a map loads only the heights it shows.
    files = {OUT.name: {'ATLAS': base},
             'atlas-hills.js': {'ATLAS_HILLS': heights['world']},
             'atlas-holy.js': {'ATLAS_HOLY': {'holy': heights['holy'], 'rift': heights['rift']}}}
    sql = ['-- Schema v27: the atlas drawing. Made by tools/fot_map_geo.py. Do not edit.',
           'CREATE TABLE map_geometry(path TEXT PRIMARY KEY, content TEXT NOT NULL);']
    for name, values in files.items():
        text = ('// Made by tools/fot_map_geo.py from Natural Earth (public domain) and AWS Terrain Tiles. Do not edit.\n' +
                ''.join(f'const {k}={json.dumps(v, separators=(",", ":"), ensure_ascii=False)};\n' for k, v in values.items()))
        OUT.with_name(name).write_text(text, encoding='utf-8', newline='\n')
        sql.append("INSERT INTO map_geometry VALUES('data/" + name + "','" + text.replace("'", "''") + "');")
        print(name, len(text.encode()) // 1024, 'KB, gzip', len(zlib.compress(text.encode(), 9)) // 1024, 'KB')
    Path(__file__).with_name('fot_atlas_v27.sql').write_text('\n'.join(sql) + '\n', encoding='utf-8', newline='\n')


main()
