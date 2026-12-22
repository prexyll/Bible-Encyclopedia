"""Build the FOT English Hymnal migration (schema v23) from two public-domain sources.

Sources (downloaded by the operator, never committed):
  * The Otterbein Hymnal, E. S. Lorenz, 1890. Project Gutenberg eBook #16455 (public domain in the USA).
  * Open Hymnal Project, OpenHymnal2014.06.abc, openhymnal.org (each score carries its own rights line).

Wording is taken as printed. A hymn is left out rather than edited.
Usage:
  python tools/fot_import_english_hymns.py --otterbein pg16455.txt --openhymnal OpenHymnal2014.06.abc
"""
import argparse, difflib, hashlib, html, json, re
from pathlib import Path

HERE = Path(__file__).resolve().parent
otter = oh = ''


def key(s):
    return re.sub(r'[^a-z]', '', s.lower())


# ---------------- Otterbein ----------------
def parse_otterbein():
    body = otter[otter.index('\n1     Gloria Patri.'):otter.index('*** END OF')]
    heads = list(re.finditer(r'^(\d{1,3}) {2,}(\S.*)$', body, re.M))
    out = []
    for i, m in enumerate(heads):
        n = int(m.group(1))
        chunk = body[m.end(): heads[i + 1].start() if i + 1 < len(heads) else len(body)]
        blocks = [b for b in re.split(r'\n\s*\n', chunk) if b.strip()]
        theme, parts, credits, stanza_no = '', [], [], 0
        for b in blocks:
            lines = b.split('\n')
            first = lines[0].strip()
            if first.startswith('_') and not parts:
                theme = re.sub(r'\(\d+\)\s*$', '', first).strip().strip('_').strip().rstrip('.')
                continue
            if all(l.startswith('     ') and not re.match(r'\s+Cho', l) for l in lines) and re.search(r'\d{4}\.?$|^[A-Z][\w.\'-]+(\s+[\w.\'-]+){0,5}\.?$', lines[-1].strip()) and parts:
                credits += [l.strip() for l in lines]
                continue
            # trim a trailing credit that shares the block with the last stanza
            while len(lines) > 1 and lines[-1].startswith('     ') and re.search(r'\b1[5-8]\d\d\.?$', lines[-1].strip()):
                credits.insert(0, lines.pop().strip())
            kind = 'verse'
            if re.match(r'\s*Cho(\.|rus)', lines[0]) or re.match(r'\s*Ref(\.|rain)', lines[0]):
                kind = 'chorus'
                lines[0] = re.sub(r'^\s*(Cho\.|Chorus[.:]?|Ref\.|Refrain[.:]?)\s*-*\s*', '', lines[0])
            else:
                lines[0] = re.sub(r'^\d{1,2} +', '', lines[0])
            text = '\n'.join(l.strip() for l in lines).strip()
            if text:
                parts.append({'kind': kind, 'text': text})
        credit = ' '.join(credits)
        ym = re.search(r'\b(1[0-9]\d\d)\b', credit)
        author = re.sub(r'[,.]?\s*\(?\b1[0-9]\d\d\b.*$', '', credit).strip().rstrip('.,')
        title_meter = m.group(2)
        out.append({'n': n, 'head': title_meter, 'theme': theme, 'parts': parts, 'author': author,
                    'year': int(ym.group(1)) if ym else None, 'credit': credit})
    return out


# ---------------- Open Hymnal ----------------
def meter_of(s):
    nums = [int(x) for x in re.findall(r'\d+', s)]
    u = s.upper()
    named = {'CM': [8, 6, 8, 6], 'LM': [8, 8, 8, 8], 'SM': [6, 6, 8, 6], 'CMD': [8, 6, 8, 6] * 2, 'LMD': [8] * 8,
             'SMD': [6, 6, 8, 6] * 2}
    w = re.sub(r'[^A-Z]', '', u.split(' WITH')[0])
    if not nums and w in named:
        return named[w]
    if re.search(r'\bD\b', u):
        nums = nums * 2
    return nums


def syllables(line):
    """Return [(syllable, ends_word)] for one ABC w: line."""
    line = line.replace('\\-', '‐').replace('~', ' \x00')
    out = []
    for tok in re.findall(r'[^\s-]+-?|-', line):
        if tok in ('*', '_', '|', '-'):
            continue
        t = tok.replace('*', '').replace('_', '').replace('|', '')
        if not t:
            continue
        glued = t.startswith('\x00')
        t = t.replace('\x00', '')
        ends = not t.endswith('-')
        t = t.rstrip('-').replace('‐', '-')
        if not t:
            continue
        if glued and out:
            out[-1] = (out[-1][0] + ' ' + t, ends)
        else:
            out.append((t, ends))
    return out


def join(syl):
    s = ''
    for t, e in syl:
        s += t + (' ' if e else '')
    return re.sub(r'\s+', ' ', s).strip()


def split_lines(syl, meter):
    """Split by metre; every break must fall between words. None if it does not fit."""
    if not meter:
        return None
    lines, i = [], 0
    k = 0
    while i < len(syl):
        n = meter[k % len(meter)]
        chunk = syl[i:i + n]
        if len(chunk) < n or not chunk[-1][1]:
            return None
        lines.append(join(chunk))
        i += n
        k += 1
    return lines


def punct_lines(syl):
    lines, cur = [], []
    for t, e in syl:
        cur.append((t, e))
        if e and len(cur) >= 5 and re.search(r'[,;:.!?]["\')]?$', t):
            lines.append(join(cur))
            cur = []
    if cur:
        lines.append(join(cur))
    return lines


def parse_openhymnal():
    out = []
    chunks = re.split(r'^X: *', oh, flags=re.M)
    for before, tune in zip(chunks, chunks[1:]):
        # The %OH metadata block is printed just above the tune it describes.
        meta = {m.group(1): m.group(2).strip() for m in re.finditer(r'^%OH(\w+) +(.*)$', before, re.M)}
        num = int(tune.split('\n')[0])
        title = re.search(r'^T: *(.*)$', tune, re.M).group(1).strip()
        credits = [c.strip() for c in re.findall(r'^C: *(.*)$', tune, re.M)]
        words = ' '.join(c for c in credits if not re.match(r'(Music|copyright|Setting|Tune)', c, re.I))
        rights_line = next((c for c in credits if c.lower().startswith('copyright')), '')
        # systems: consecutive w: lines of the first voice that has words
        systems, voice, cur, last_voice = [], None, [], None
        for line in tune.split('\n'):
            v = re.match(r'\[V: *([^\]]+)\]', line)
            if v or line.startswith('% '):
                if v:
                    last_voice = v.group(1).strip()
                if cur:
                    systems.append(cur)
                    cur = []
            elif line.startswith('w:'):
                if voice is None:
                    voice = last_voice
                cur.append(line[2:].strip())
        if cur:
            systems.append(cur)
        nverse = max((len(s) for s in systems), default=0)
        verses = [[] for _ in range(nverse)]
        refrain, seen_multi, pre = [], False, []
        for s in systems:
            if len(s) == nverse and not (nverse > 1 and refrain):
                seen_multi = True
                for i, l in enumerate(s):
                    verses[i] += syllables(re.sub(r'^\s*\d+\.\s*~?', '', l))
            elif len(s) == 1 and nverse > 1 and seen_multi:
                refrain += syllables(s[0])
            else:
                pre.append(len(s))
        extra, block = [], []
        for w in re.findall(r'^W:(.*)$', tune, re.M):
            w = w.strip()
            if not w:
                if block:
                    extra.append(block)
                    block = []
            else:
                block.append(w)
        if block:
            extra.append(block)
        meter = meter_of(meta.get('METRICAL', ''))
        parts, quality = [], 'metre'
        for syl in verses:
            lines = split_lines(syl, meter)
            if lines is None:
                lines, quality = punct_lines(syl), 'punctuation'
            parts.append({'kind': 'verse', 'text': '\n'.join(lines)})
        for b in extra:
            if not re.match(r'^\(?\d+[.)]', b[0]) and not parts:
                quality = 'odd'
            kind = 'chorus' if re.match(r'^(refrain|chorus)\b', b[0], re.I) else 'verse'
            b = [re.sub(r'^(\d+[.)]\s*~?|(refrain|chorus)\s*[:.]?\s*)', '', x, flags=re.I).replace('~', ' ').strip() for x in b]
            parts.append({'kind': kind, 'text': '\n'.join(x for x in b if x)})
        chorus = ''
        if refrain:
            used = len(parts[0]['text'].split('\n')) if parts else 0
            rest = meter[used % len(meter):] + meter[:used % len(meter)] if meter else []
            chorus = '\n'.join(split_lines(refrain, rest) or punct_lines(refrain))
        ym = re.search(r'\b(\d{3,4})\b', words)
        clean = lambda s: html.unescape(re.sub(r'\s+', ' ', s)).strip()
        out.append({'x': num, 'title': clean(title), 'words': clean(words), 'rights': rights_line,
                    'author': clean(meta.get('AUTHOR', '')), 'translator': clean(meta.get('TRANSLATOR', '')),
                    'year': int(ym.group(1)) if ym else None, 'category': meta.get('CATEGORY', ''),
                    'scrip': clean(meta.get('SCRIP', '')), 'meter': meta.get('METRICAL', ''),
                    'parts': [p for p in parts if p['text']], 'chorus': chorus, 'quality': quality,
                    'nverse': nverse, 'odd': pre})
    return out




# ---------------- curation ----------------
STARTERS = ["Amazing Grace", "Holy, Holy, Holy", "What a Friend We Have in Jesus", "Blessed Assurance", "Rock of Ages",
            "Nearer, My God, to Thee", "All Hail the Power of Jesus' Name", "Jesus Paid It All",
            "When I Survey the Wondrous Cross", "There Is a Fountain Filled with Blood",
            "Come Thou Fount of Every Blessing", "To God Be the Glory"]

# Open Hymnal hymns left out after doctrinal screening, with the reason.
SKIP_CATEGORIES = {'BAPTISMAL LIFE': 'sacramental baptism', "LORD'S SUPPER": 'sacramental communion',
                   'CONFESSION/ABSOLUTION': 'priestly absolution', 'GOOD THURSDAY': 'sacramental communion'}
SKIP_TITLES = {
    "Gabriel's Message": 'Marian emphasis', 'To Jordan Came Our Lord, The Christ': 'saving power given to baptism',
    'Holy Spirit, Ever Dwelling': 'absolution language', 'Alleluia, Sing To Jesus!': 'eucharistic priest and victim',
    'Built on the Rock': 'baptismal grace', 'O Lord We Praise Thee': 'communion real presence',
    'His Gifts': 'baptism washes from sin', 'Lord, Who at Cana\'s Wedding Feast': 'altar rite',
    'Wilt Thou, O Man, Live Happily': 'Sabbath keeping taught as Christian duty',
    'Day of Wrath, O Day of Mourning': 'one general judgment (not premillennial)',
    'The Day is Surely Drawing Near': 'one general judgment (not premillennial)'}

# Otterbein hymns chosen for Baptist congregational use: number -> (title, KJV references chosen by FOT editor).
OTTERBEIN = {
    65: ('Holy Bible, Book Divine', '2 Timothy 3:16'), 69: ('How Precious Is the Book Divine', 'Psalm 119:105'),
    75: ('Come, Thou Almighty King', '1 Timothy 1:17'), 81: ('God Moves in a Mysterious Way', 'Romans 11:33'),
    96: ('While Shepherds Watched Their Flocks', 'Luke 2:8-14'), 113: ('Ride On, Ride On in Majesty', 'Matthew 21:9'),
    121: ('Alas! and Did My Savior Bleed', 'Romans 5:8'), 131: ('In the Cross of Christ I Glory', 'Galatians 6:14'),
    132: ('Sweet the Moments, Rich in Blessing', '1 Corinthians 1:18'), 145: ('The Lord Is Risen Indeed', 'Luke 24:34'),
    156: ('The Head That Once Was Crowned with Thorns', 'Hebrews 2:9'), 166: ('Come, Holy Spirit, Heavenly Dove', 'Romans 5:5'),
    186: ('There Is a Fountain Filled with Blood', 'Zechariah 13:1'), 194: ('Depth of Mercy', '1 Timothy 1:15'),
    195: ('Blow Ye the Trumpet, Blow', 'Leviticus 25:9'), 197: ('Jesus Paid It All', '1 Peter 1:18-19'),
    223: ('Come, Ye Sinners, Poor and Needy', 'Matthew 11:28'), 235: ('Just As I Am', 'John 6:37'),
    240: ('Approach, My Soul, the Mercy-Seat', 'Hebrews 4:16'), 264: ('Jesus, My All, to Heaven Is Gone', 'John 14:6'),
    266: ('Jesus, I My Cross Have Taken', 'Mark 8:34'), 267: ('Love Divine, All Love Excelling', 'Romans 5:5'),
    286: ('Majestic Sweetness Sits Enthroned', 'Hebrews 2:9'), 291: ('Jesus, the Very Thought of Thee', 'Psalm 104:34'),
    295: ('How Sweet the Name of Jesus Sounds', 'Song of Solomon 1:3'), 298: ('Children of the Heavenly King', 'Romans 8:17'),
    303: ('Oh, Could I Speak the Matchless Worth', 'Philippians 3:8'), 312: ('Fade, Fade, Each Earthly Joy', '1 John 2:17'),
    315: ('Revive Us Again', 'Psalm 85:6'), 316: ('Rejoice and Be Glad', 'Philippians 4:4'),
    319: ('Awake, My Soul, to Joyful Lays', 'Psalm 63:3'), 330: ('Oh, for a Closer Walk with God', 'Genesis 5:24'),
    334: ('I Heard the Voice of Jesus Say', 'Matthew 11:28'), 335: ("How Gentle God's Commands", '1 Peter 5:7'),
    336: ("Grace! 'Tis a Charming Sound", 'Ephesians 2:8'), 337: ('Behold What Wondrous Grace', '1 John 3:1'),
    340: ('Jesus, Lover of My Soul', 'Psalm 57:1'), 345: ('In Heavenly Love Abiding', 'Psalm 23:4'),
    349: ('As Pants the Hart', 'Psalm 42:1'), 356: ('God Is the Refuge of His Saints', 'Psalm 46:1'),
    360: ('The Lord My Shepherd Is', 'Psalm 23:1'), 364: ('Oh, for a Faith That Will Not Shrink', 'Luke 17:5'),
    384: ('From Every Stormy Wind That Blows', 'Hebrews 4:16'), 387: ('Sweet Hour of Prayer', '1 Thessalonians 5:17'),
    389: ('Lord, Teach Us How to Pray Aright', 'Luke 11:1'), 391: ("Prayer Is the Soul's Sincere Desire", 'Romans 8:26'),
    398: ('Behold the Throne of Grace', 'Hebrews 4:16'), 401: ('Awake, My Soul, Stretch Every Nerve', 'Philippians 3:14'),
    404: ('Sow in the Morn Thy Seed', 'Ecclesiastes 11:6'), 406: ('Go, Labor On', 'John 9:4'),
    415: ("We're Marching to Zion", 'Psalm 149:2'), 419: ('I Love to Tell the Story', 'Psalm 66:16'),
    424: ('Soldiers of Christ, Arise', 'Ephesians 6:11'), 426: ('Am I a Soldier of the Cross', '1 Corinthians 16:13'),
    428: ('Stand Up, Stand Up for Jesus', 'Ephesians 6:14'), 435: ('I Love Thy Kingdom, Lord', 'Psalm 26:8'),
    436: ('Revive Thy Work, O Lord', 'Habakkuk 3:2'), 466: ('Oh, Happy Day', '2 Chronicles 15:15'),
    468: ('How Sweet, How Heavenly Is the Sight', 'John 13:35')}
# Year the Otterbein book does not print, checked in a second reference.
YEAR_NOTES = {197: (1865, 'Year from Wikipedia and Hymnary.org (the Otterbein book prints no year).')}
OTTERBEIN_CATEGORY = [(62, 71, 'Holy Scriptures'), (72, 90, 'God'), (91, 116, 'Christ'), (117, 140, 'Cross'),
                      (141, 163, 'Resurrection and Reign'), (164, 177, 'Holy Spirit'), (178, 201, 'Salvation'),
                      (202, 231, 'Invitation'), (232, 255, 'Repentance and Conversion'), (256, 285, 'Consecration'),
                      (286, 329, 'Praise to Christ'), (330, 383, 'Faith and Trust'), (384, 399, 'Prayer'),
                      (400, 433, 'Christian Service'), (434, 473, 'Church and Missions')]
OH_CATEGORY = {'CHRISTMAS': 'Christ', 'ADVENT': 'Christ', 'EPIPHANY': 'Christ', 'TRANSFIGURATION': 'Christ',
               'PALM SUNDAY': 'Christ', 'REDEEMER': 'Praise to Christ', 'LENT': 'Repentance and Conversion',
               'GOOD FRIDAY': 'Cross', 'EASTER': 'Resurrection and Reign', 'ASCENSION': 'Resurrection and Reign',
               'PENTECOST': 'Holy Spirit', 'TRINITY': 'God', 'WORD OF GOD': 'Holy Scriptures',
               'REFORMATION': 'Holy Scriptures', 'JUSTIFICATION': 'Salvation', 'CROSS AND COMFORT': 'Faith and Trust',
               'TRUST': 'Faith and Trust', 'END TIMES': 'Second Coming and Heaven', 'HEAVEN': 'Second Coming and Heaven',
               'COMMUNION OF SAINTS': 'Church and Missions', 'MISSIONS': 'Church and Missions',
               'CONSECRATION': 'Consecration', 'NEW OBEDIENCE': 'Consecration', 'STEWARDSHIP': 'Christian Service',
               'PRAYER': 'Prayer', 'PRAISE': 'Praise', 'OPENING SONGS': 'Worship', 'CLOSING SONGS': 'Worship',
               'THANKSGIVING': 'Praise', 'MORNING': 'Morning and Evening', 'EVENING': 'Morning and Evening',
               'CHRISTIAN HOME': 'Christian Home', 'FUNERAL': 'Second Coming and Heaven', 'LIFE': 'Christian Home'}

BOOKS = {'gen': 1, 'ex': 2, 'exod': 2, 'lev': 3, 'num': 4, 'deut': 5, 'dt': 5, 'josh': 6, 'judg': 7, 'ruth': 8,
         '1sam': 9, '2sam': 10, '1kg': 11, '1kgs': 11, '2kg': 12, '2kgs': 12, '1chr': 13, '2chr': 14, 'ezra': 15, 'neh': 16,
         'est': 17, 'esth': 17, 'job': 18, 'ps': 19, 'psalm': 19, 'prov': 20, 'eccl': 21, 'ecc': 21, 'song': 22, 'songofsolomon': 22,
         'is': 23, 'isa': 23, 'jer': 24, 'lam': 25, 'ezek': 26, 'ez': 26, 'dan': 27, 'hos': 28, 'joel': 29, 'amos': 30,
         'obad': 31, 'jon': 32, 'jonah': 32, 'mic': 33, 'nah': 34, 'hab': 35, 'zeph': 36, 'hag': 37, 'zech': 38,
         'mal': 39, 'mt': 40, 'matt': 40, 'matthew': 40, 'mk': 41, 'mark': 41, 'lk': 42, 'luke': 42, 'jn': 43, 'john': 43,
         'acts': 44, 'rom': 45, 'romans': 45, '1cor': 46, '1corinthians': 46, '2cor': 47, 'gal': 48, 'galatians': 48,
         'eph': 49, 'ephesians': 49, 'phil': 50, 'philippians': 50, 'col': 51, '1thess': 52, '1th': 52, '1thessalonians': 52,
         '2thess': 53, '2th': 53, '1tim': 54, '1timothy': 54, '2tim': 55, '2timothy': 55, 'tit': 56, 'titus': 56,
         'philem': 57, 'phm': 57, 'heb': 58, 'hebrews': 58, 'jas': 59, 'james': 59, '1pt': 60, '1pet': 60, '1peter': 60,
         '2pt': 61, '2pet': 61, '1jn': 62, '1john': 62, '2jn': 63, '3jn': 64, 'jude': 65, 'rev': 66, 'genesis': 1,
         'leviticus': 3, 'psalms': 19, 'ecclesiastes': 21, 'zechariah': 38, 'habakkuk': 35, '2chronicles': 14}


def references(text, books):
    """Turn a source reference list into full KJV references; drop any verse that does not exist."""
    out, book, chapter = [], None, None
    for piece in re.split(r'[,;]', text):
        m = re.match(r'^\s*((?:[123]\s?)?[A-Za-z][A-Za-z ]*?\.?)\s*(\d.*)?$', piece.strip())
        rest = piece.strip()
        if m:
            book = BOOKS.get(re.sub(r'[\s.]', '', m.group(1)).lower())
            chapter, rest = None, (m.group(2) or '').strip()
        v = re.match(r'^(?:(\d+):)?(\d+)(?:-(\d+))?$', rest)
        if not v or not book:
            continue
        if v.group(1):
            chapter = int(v.group(1))
        elif m and chapter is None:
            continue
        first, last = int(v.group(2)), int(v.group(3) or v.group(2))
        b = books[book - 1]
        if chapter and chapter <= len(b['counts']) and 1 <= first <= last <= b['counts'][chapter - 1]:
            out.append(f"{b['KJV']} {chapter}:{first}" + (f'-{last}' if last != first else ''))
    return '; '.join(dict.fromkeys(out))


def clean_parts(parts):
    """Drop printed stanza labels and stray index numbers. The words themselves are not changed."""
    out = []
    for p in parts:
        text = re.sub(r'^(\d{1,2}(\(alt\))?[.,]?\s+)', '', p['text'].strip())
        if text and not re.fullmatch(r'\(\d+\)', text):
            out.append({'kind': p['kind'], 'text': text})
    return out


def person(text):
    """'Newton, John (1725-1807);...' -> 'John Newton; ...'"""
    if text.strip().lower() == 'none':
        return ''
    names = []
    for one in text.split(';'):
        one = re.sub(r'\s*\([^)]*\)', '', one).strip()
        if ',' in one:
            last, first = one.split(',', 1)
            one = (first.strip() + ' ' + last.strip()).strip()
        if one:
            names.append(one)
    return '; '.join(names)


def words_of(parts):
    return re.findall(r'[a-z]+', ' '.join(p['text'] for p in parts).lower().replace("'", ''))


def sing_order(parts):
    """One chorus after the first verse is sung after every verse; otherwise keep the printed order."""
    chorus = [p for p in parts if p['kind'] == 'chorus']
    if len(chorus) != 1:
        return parts
    out = []
    for p in parts:
        if p['kind'] == 'verse':
            out += [p, chorus[0]]
    return out


def collect(books):
    otterbein = {r['n']: r for r in parse_otterbein()}
    records, excluded, seen = [], [], set()

    def add(title, parts, **meta):
        parts = clean_parts(parts)
        first = re.sub(r'[^a-z]', '', parts[0]['text'].lower())[:30]
        if first in seen or re.sub(r'[^a-z]', '', title.lower()) in seen:
            return
        seen.update((first, re.sub(r'[^a-z]', '', title.lower())))
        records.append({'title': title, 'parts': sing_order(clean_parts(parts)), **meta})

    # Otterbein choices first: they have the printed stanza lines.
    for n, (title, refs) in OTTERBEIN.items():
        r = otterbein[n]
        year, note = r['year'], ''
        if n in YEAR_NOTES:
            year, note = YEAR_NOTES[n]
        category = next(c for a, b, c in OTTERBEIN_CATEGORY if a <= n <= b)
        add(title, r['parts'], author=re.sub(r'^(Mrs|Miss|Rev|Bp|Dr)\.\s*', '', r['author']), translator='', year=year,
            category=category, refs=references(refs, books), refs_by='FOT editor',
            source=f'The Otterbein Hymnal (1890), no. {n}; Project Gutenberg eBook #16455',
            rights_note='Public domain in the USA (published 1890). ' + note, check_words=words_of(r['parts']))
    for r in parse_openhymnal():
        reason = SKIP_CATEGORIES.get(r['category']) or SKIP_TITLES.get(r['title'])
        if reason:
            excluded.append((r['title'], reason))
            continue
        parts = list(r['parts'])
        if r['chorus']:
            parts.insert(1, {'kind': 'chorus', 'text': r['chorus']})
        parts = [{'kind': p['kind'], 'text': re.sub(r'[ \t]+', ' ', p['text'].replace('\\', '').replace('_', '')).strip()}
                 for p in parts]
        parts[0]['text'] = re.sub(r'^\d\.?\s*', '', parts[0]['text'])
        title = r['title'].replace(' (Lyra)', '').strip()
        rights = r['rights'].lower()
        if 'public domain' not in rights or not parts:
            excluded.append((title, 'rights line is not public domain'))
            continue
        if not r['year'] or not r['author']:
            excluded.append((title, 'source gives no year or author'))
            continue
        if r['year'] > 1930 or re.search(r'copyright\s+(19[3-9]\d|20\d\d)', r['words'] + ' ' + r['rights'], re.I):
            excluded.append((title, 'modern text (after 1930)'))
            continue
        same = next((x for x in records if difflib.SequenceMatcher(
            None, x['check_words'][:40], words_of(parts)[:40], autojunk=False).ratio() > .7), None)
        if same:
            ratio = difflib.SequenceMatcher(None, same['check_words'], words_of(parts), autojunk=False).find_longest_match()
            if ratio.size >= 20:
                same['cross_checked'] = 'Opening text agrees with the Open Hymnal Project edition.'
            continue
        add(title, parts, author=person(r['author']), translator=person(r['translator']), year=r['year'],
            category=OH_CATEGORY[r['category']], refs=references(r['scrip'], books), refs_by='Open Hymnal Project',
            source=f"Open Hymnal Project, edition 2014.06, hymn X:{r['x']} (openhymnal.org)",
            rights_note=re.sub(r'^copyright:\s*', '', r['rights'], flags=re.I), check_words=words_of(parts))
    records = [r for r in records if r['refs'] or excluded.append((r['title'], 'no checkable Scripture reference'))]
    return records, excluded


def number(records):
    key_of = lambda t: re.sub(r'[^a-z]', '', t.lower())
    starters = [key_of(t) for t in STARTERS]
    first = []
    for want, title in zip(starters, STARTERS):
        match = next((r for r in records if key_of(r['title']) == want or key_of(r['title']).startswith(want)), None)
        if match is None:
            raise SystemExit('Starter hymn missing: ' + title)
        match['title'] = title
        first.append(match)
    rest = sorted((r for r in records if r not in first), key=lambda r: key_of(r['title']))
    for i, r in enumerate(first + rest, 1):
        r['number'] = f'E{i:03}'
    return first + rest


def sql(value):
    if value is None:
        return 'NULL'
    if isinstance(value, int):
        return str(value)
    return "'" + str(value).replace("'", "''") + "'"


def write(records, output):
    lines = ['-- Generated by tools/fot_import_english_hymns.py. Schema v23: FOT English Hymnal.',
             '-- Public-domain texts as printed in their sources. Doctrinal screening: owner review pending.',
             (HERE / 'fot_english_hymnal_tables.sql').read_text(encoding='utf-8')]
    for r in records:
        credit = r['author'] + (f" (tr. {r['translator']})" if r['translator'] else '')
        lines.append("INSERT INTO hymn(language,number,title,author,source,rights,permission_note) VALUES('en',"
                     + ','.join(sql(x) for x in (r['number'], r['title'], credit, r['source'], 'public-domain',
                                                r['rights_note'].strip())) + ');')
        lines.append('INSERT INTO hymn_detail VALUES(\'en\',' + ','.join(sql(x) for x in (
            r['number'], r['year'], r['category'], r['refs'], r['refs_by'],
            r.get('cross_checked', 'Single source; not cross-checked.'))) + ');')
        for i, p in enumerate(r['parts'], 1):
            lines.append(f"INSERT INTO hymn_part VALUES('en',{sql(r['number'])},{i},{sql(p['kind'])},{sql(p['text'])});")
    output.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--otterbein', type=Path, required=True)
    ap.add_argument('--openhymnal', type=Path, required=True)
    ap.add_argument('--output', type=Path, default=HERE / 'fot_english_hymnal_v23.sql')
    ap.add_argument('--report', type=Path)
    args = ap.parse_args()
    otter = args.otterbein.read_text(encoding='utf-8-sig').replace('\r', '')
    oh = args.openhymnal.read_text(encoding='latin-1').replace('\r', '')
    raw = (HERE.parent / 'data/books.js').read_text(encoding='utf-8')
    books = json.loads(raw[raw.index('=', raw.index('BIBLE_BOOKS')) + 1:].strip().rstrip(';'))
    records, excluded = collect(books)
    records = number(records)
    write(records, args.output)
    report = {'hymns': len(records), 'cross_checked': sum('cross_checked' in r for r in records),
              'excluded': excluded}
    if args.report:
        args.report.write_text(json.dumps(report, indent=1), encoding='utf-8')
    print('Hymns:', report['hymns'], 'cross-checked:', report['cross_checked'], 'excluded:', len(excluded))
