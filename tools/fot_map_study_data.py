"""Source records for the map study layer: added places, added or corrected map events, and the Numbers 33 journey.

Coordinates come from OpenBible.info (CC-BY); a station with no identification scoring about 350 or more is listed
but not placed on the map. Edit here, then run tools/fot_map_study.py. Schema v28 stores the result.
"""

# id: (Bible name, name today, where, country today, latitude, longitude, certainty)
PLACES = {
    # The two crossing points are illustrations. Each stands midway between the drawn banks.
    'redsea_x': ('Red Sea crossing? (proposed)', 'northern Gulf of Suez', 'others say the lakes north of it, or the Gulf of Aqaba', 'Egypt', 29.75, 32.555, 'debated'),
    'jordan_x': ('Jordan River crossing', 'Jordan River near Jericho', 'the exact ford is not named', 'Jordan and West Bank', 31.84, 35.547, 'likely'),
    'marah': ('Marah', 'Ain Hawarah', 'Sinai', 'Egypt', 29.346, 32.943, 'debated'),
    'elim': ('Elim', 'Wadi Gharandal', 'Sinai', 'Egypt', 29.255, 32.916, 'debated'),
    'dophkah': ('Dophkah', 'Serabit el-Khadim', 'Sinai', 'Egypt', 29.037, 33.459, 'debated'),
    'rephidim': ('Rephidim', 'Wadi Rufaiyil', 'others say Wadi Feiran', 'Egypt', 28.623, 33.880, 'debated'),
    'kibroth': ('Kibroth-hattaavah', 'Erweis el-Ebeirig', 'Sinai', 'Egypt', 28.789, 34.275, 'debated'),
    'hazeroth': ('Hazeroth', 'Ain el-Khadra', 'Sinai', 'Egypt', 28.897, 34.422, 'debated'),
    'benejaakan': ('Bene-jaakan', 'Birein', 'near the Sinai border', 'Egypt', 30.792, 34.473, 'debated'),
    'jotbathah': ('Jotbathah', 'Taba area', 'others say Yotvata', 'Egypt', 29.492, 34.897, 'debated'),
    'eziongeber': ('Ezion-geber', 'Pharaoh’s Island', 'others say Tell el-Kheleifeh', 'Egypt', 29.463, 34.860, 'debated'),
    'oboth': ('Oboth', 'Ein el-Weiba', 'Arabah', 'Israel', 30.617, 35.190, 'debated'),
    'iyeabarim': ('Ije-abarim', 'Medeineh area', 'east of Moab', 'Jordan', 30.956, 35.779, 'debated'),
    'dibon': ('Dibon-gad', 'Dhiban', 'Moab', 'Jordan', 31.502, 35.777, 'likely'),
    'almon': ('Almon-diblathaim', 'Moab plateau', 'near Madaba', 'Jordan', 31.639, 35.827, 'debated'),
    'shittim': ('Abel-shittim, plains of Moab', 'Tall el-Hammam', 'others say Tall Kafrayn', 'Jordan', 31.840, 35.674, 'likely'),
    'gilgal': ('Gilgal', 'Khirbet el-Mafjar area', 'east of Jericho', 'West Bank', 31.882, 35.460, 'debated'),
    'adam': ('Adam', 'Tell ed-Damiyeh', 'where the waters stood up', 'Jordan', 32.104, 35.547, 'likely'),
    'paran': ('Wilderness of Paran', 'east-central Sinai', '', 'Egypt', 30.30, 34.60, 'region'),
}

from pathlib import Path

RED_SEA = {'at': 2, 'a': [32.39, 29.75], 'b': [32.72, 29.75], 'label': 'Proposed crossing: place not certain',
           'from': 'west shore', 'to': 'east shore'}


def jordan(at, a, b, label, ark=False):
    return {'at': at, 'a': a, 'b': b, 'label': label, 'from': 'east bank' if a[0] > b[0] else 'west bank',
            'to': 'west bank' if a[0] > b[0] else 'east bank', 'ark': ark}


EAST, WEST = [35.583, 31.84], [35.512, 31.84]

# Corrections to earlier events, keyed by their number. Only the named fields change.
PATCH = {
    '12': {'p': ['rameses', 'succoth', 'redsea_x', 'marah', 'elim'], 'over': [RED_SEA], 'r': 'Exodus 12:37; Exodus 13:20-22; Exodus 14:21-22; Exodus 14:29; Exodus 15:22-27',
           'x': 'Israel leaves Rameses after the Passover and camps at Succoth and Etham. God opens the sea and they cross on dry ground, then travel by Marah to Elim. The Bible does not give the exact place of the crossing; the line shows one proposal.'},
    '13': {'p': ['elim', 'rephidim', 'sinai'], 'r': 'Exodus 16:1; Exodus 17:1; Exodus 19:1-2; Exodus 20:1-17',
           'x': 'From Elim Israel goes by the wilderness of Sin and Rephidim to Sinai, where God gives the law. Rephidim and Sinai are not certain.'},
    '15': {'p': ['gilgal', 'jericho'], 'r': 'Joshua 5:10; Joshua 6:1-20', 'x': 'From the camp at Gilgal, after the crossing of Jordan, Israel compasses Jericho seven days and the wall falls down flat.'},
    '24': {'r': 'Jonah 1:1-17; Jonah 2:1-10; Jonah 3:1-10', 'p': ['joppa', 'nineveh'], 'nokm': True,
           'v': ['Jonah 1:1-3', 'Jonah 3:1-10'],
           'toward': {'from': 0, 'to': [31.2, 33.1], 'label': 'Toward Tarshish (place not known)', 'note': 'Storm and great fish: place not told'},
           'x': 'God sends Jonah to Nineveh. At Joppa he takes ship for Tarshish instead. God sends a great wind, the sailors cast him into the sea, and a great fish swallows him. After three days and three nights it casts him out upon dry land, and he goes to Nineveh. Scripture does not say where in the sea this happened, where he came ashore, or what road he took.'},
    '43': {'r': 'Acts 8:1-3; Acts 9:1-19; Acts 22:4-16; Acts 26:9-18', 'nokm': True,
           'v': ['Acts 8:1-3; Acts 9:1-2', 'Acts 9:3-19; Acts 22:6-16; Acts 26:12-18'],
           'notes': [{'at': 1, 'text': 'Near Damascus the Lord appears (spot not told)'}],
           'more': [['#/map/bible/saul-leaves', 'Next: Arabia, Jerusalem, Tarsus and Antioch']],
           'x': 'Saul makes havock of the church at Jerusalem and takes letters to Damascus. As he comes near the city the risen Lord Jesus speaks to him. He is led blind into Damascus, where Ananias comes to him, he receives his sight and is baptized. Scripture does not mark the spot on the road, and the line shows direction, not the road he took.'},
    '48': {'p': ['caesarea', 'sidon', 'myra', 'cnidus', 'salmone', 'fairhavens', 'clauda', 'melita_i', 'syracuse', 'rhegium', 'puteoli', 'appii', 'taverns', 'rome'], 'nokm': True,
           'v': ['Acts 27:1-2', 'Acts 27:3', 'Acts 27:4-6', 'Acts 27:7', 'Acts 27:7', 'Acts 27:8-13', 'Acts 27:16-20', 'Acts 27:27-44; Acts 28:1-10', 'Acts 28:11-12', 'Acts 28:13', 'Acts 28:13-14', 'Acts 28:15', 'Acts 28:15', 'Acts 28:16'],
           'notes': [{'leg': 6, 'text': 'Storm: route reconstructed'}, {'at': 7, 'text': 'Shipwreck, then the viper'}],
           'x': 'Paul sails as a prisoner by Sidon, under Cyprus and to Myra, passes Cnidus and Salmone, and reaches Fair Havens. The sailors try for Phenice, run under Clauda and are driven many days by the tempest. All escape to Melita, where a viper fastens on his hand and he feels no harm. He goes on by Syracuse, Rhegium and Puteoli, the brethren meet him at Appii forum and the three taverns, and he comes to Rome. The ports are known places; the lines between them are reconstructed.'},
    '14': {'more': [['#/map/wilderness', 'Open the 40-year journey with every camp of Numbers 33']]},
}

# The two Jordan crossings with their own drawing. The table of events says where each one goes.
CROSSINGS = [
    {'id': 'jordan-crossing', 'g': 5, 't': 'Israel crosses the Jordan', 'c': 'Mitabok ang Israel sa Jordan', 'y': 'about 1406 BC',
     'r': 'Joshua 3:14-17; Joshua 4:1-9; Joshua 4:19-20', 'p': ['shittim', 'jordan_x', 'gilgal'], 'side': ['adam'], 'j': True, 'z': 0.2,
     'over': [jordan(1, EAST, WEST, 'Israel crosses on dry ground', ark=True)],
     'x': 'From the plains of Moab the priests carry the ark of the covenant into the Jordan. The waters from above stand up very far off, by the city Adam, and the people pass over against Jericho. Twelve stones are set up at Gilgal. The Bible does not name the exact ford.'},
    {'id': 'elijah-jordan', 'g': 8, 't': 'Elijah and Elisha cross the Jordan', 'c': 'Si Elias ug Eliseo mitabok sa Jordan', 'y': 'about 850 BC',
     'r': '2 Kings 2:1-15', 'p': ['gilgal', 'bethel', 'jericho', 'jordan_x'], 'j': True, 'z': 0.2,
     'over': [jordan(3, WEST, EAST, 'Elijah and Elisha cross; Elisha comes back')],
     'x': 'Elijah goes from Gilgal to Bethel, Jericho and the Jordan. He smites the waters with his mantle and they cross on dry ground. After Elijah is taken up, Elisha smites the waters and comes back. Which Gilgal is meant here is not certain.'},
]

# Numbers 33, in order: (number, camp, verse, place id or '', note)
CAMPS = [
    (1, 'Rameses', 3, 'rameses', 'Israel leaves the day after the Passover'), (2, 'Succoth', 5, 'succoth', ''),
    (3, 'Etham', 6, '', 'On the edge of the wilderness'), (4, 'Pi-hahiroth', 7, '', 'Before the crossing of the sea'),
    (5, 'Marah', 8, 'marah', 'After passing through the sea and three days in the wilderness'), (6, 'Elim', 9, 'elim', 'Twelve fountains and seventy palm trees'),
    (7, 'By the Red sea', 10, '', ''), (8, 'Wilderness of Sin', 11, '', 'Manna is given (Exodus 16)'),
    (9, 'Dophkah', 12, 'dophkah', ''), (10, 'Alush', 13, '', ''), (11, 'Rephidim', 14, 'rephidim', 'Water from the rock; war with Amalek (Exodus 17)'),
    (12, 'Wilderness of Sinai', 15, 'sinai', 'The law, the golden calf and the tabernacle (Exodus 19 to 40)'),
    (13, 'Kibroth-hattaavah', 16, 'kibroth', 'Quails and the plague (Numbers 11)'), (14, 'Hazeroth', 17, 'hazeroth', 'Miriam and Aaron speak against Moses (Numbers 12)'),
    (15, 'Rithmah', 18, '', ''), (16, 'Rimmon-parez', 19, '', ''), (17, 'Libnah', 20, '', ''), (18, 'Rissah', 21, '', 'Proposals are far apart'),
    (19, 'Kehelathah', 22, '', ''), (20, 'Mount Shapher', 23, '', ''), (21, 'Haradah', 24, '', ''), (22, 'Makheloth', 25, '', ''),
    (23, 'Tahath', 26, '', ''), (24, 'Tarah', 27, '', ''), (25, 'Mithcah', 28, '', ''), (26, 'Hashmonah', 29, '', ''), (27, 'Moseroth', 30, '', ''),
    (28, 'Bene-jaakan', 31, 'benejaakan', ''), (29, 'Hor-hagidgad', 32, '', ''), (30, 'Jotbathah', 33, 'jotbathah', ''), (31, 'Ebronah', 34, '', ''),
    (32, 'Ezion-gaber', 35, 'eziongeber', ''), (33, 'Wilderness of Zin, which is Kadesh', 36, 'kadesh', 'Miriam dies; Moses smites the rock (Numbers 20)'),
    (34, 'Mount Hor', 37, '', 'Aaron dies in the fortieth year (Numbers 33:38). Two places are proposed'),
    (35, 'Zalmonah', 41, '', ''), (36, 'Punon', 42, 'punon', 'The brass serpent is in this part of the journey (Numbers 21)'),
    (37, 'Oboth', 43, 'oboth', ''), (38, 'Ije-abarim', 44, 'iyeabarim', 'On the border of Moab'), (39, 'Dibon-gad', 45, 'dibon', ''),
    (40, 'Almon-diblathaim', 46, 'almon', ''), (41, 'Mountains of Abarim, before Nebo', 47, 'nebo', 'Moses views the land and dies (Deuteronomy 34)'),
    (42, 'Plains of Moab, by Jordan near Jericho', 48, 'shittim', 'Balaam, the second numbering and Moses’ last words'),
]

# The journey in parts: (id, title, Cebuano title, years, references, first camp, last camp, text)
STAGES = [
    ('all', 'The whole journey, Egypt to Canaan', 'Ang tibuok panaw', 'about 1446 to 1406 BC', 'Numbers 33:1-49; Numbers 14:33-34; Deuteronomy 2:14', 1, 42,
     'Numbers 33 lists these camps in order. Only those with a reasonable identification are on the map, and the lines show order, not roads. Israel is judged to wander forty years (Numbers 14:33-34). Deuteronomy 2:14 counts thirty-eight years from Kadesh-barnea until the crossing of the brook Zered.'),
    ('to-sea', 'Egypt to the sea', 'Gikan sa Ehipto ngadto sa dagat', 'year 1, first month', 'Numbers 33:3-8; Exodus 12:37; Exodus 14:21-22', 1, 4,
     'Israel leaves Rameses and comes to Pi-hahiroth by the sea, where God opens the waters (Exodus 14).'),
    ('to-sinai', 'The sea to Sinai', 'Gikan sa dagat ngadto sa Sinai', 'year 1, months 1 to 3', 'Numbers 33:8-15; Exodus 15:22-27; Exodus 19:1-2', 5, 12,
     'Bitter water at Marah, rest at Elim, manna in the wilderness of Sin, water and war at Rephidim, and the law at Sinai.'),
    ('to-kadesh', 'Sinai into the wilderness of Paran', 'Gikan sa Sinai ngadto sa Paran', 'year 2', 'Numbers 10:11-12; Numbers 11:35; Numbers 12:16; Numbers 13:26; Numbers 33:16-18', 12, 15,
     'The cloud leads Israel from Sinai into the wilderness of Paran. From Kadesh in Paran the spies are sent, and the people refuse to enter the land.'),
    ('judgment', 'The judgment and the long years', 'Ang paghukom ug ang taas nga katuigan', 'years 2 to 39', 'Numbers 14:26-35; Numbers 33:19-36; Deuteronomy 2:14-15', 15, 32,
     'Because of unbelief the men of war from twenty years old die in the wilderness, all but Caleb and Joshua. Most camps of these years cannot be identified. Deuteronomy 10:6-7 names some of them in a different order.'),
    ('zin-edom', 'Kadesh in Zin and round Edom', 'Kades sa Sin ug libot sa Edom', 'year 40', 'Numbers 20:1; Numbers 20:14-29; Numbers 21:4-9; Numbers 33:36-42', 32, 36,
     'Israel is again at Kadesh. Edom refuses a way through, Aaron dies on mount Hor, and the people go round the land of Edom.'),
    ('moab', 'To the plains of Moab', 'Ngadto sa kapatagan sa Moab', 'year 40', 'Numbers 21:10-20; Numbers 22:1; Numbers 33:43-49; Deuteronomy 34:1-8', 37, 42,
     'Israel passes the brook Zered and the river Arnon, defeats Sihon and Og, and camps opposite Jericho. Moses sees the land from Nebo and dies.'),
]


# The Genesis to Revelation audit is kept in a plain table beside this file.
EVENTS = []

# More detail for events in the table.
EXTRA = {
    'saul-leaves': {'nokm': True,
                    'v': ['Acts 9:20-22', 'Galatians 1:15-17', 'Galatians 1:17; Acts 9:23-25', 'Galatians 1:18-19; Acts 9:26-29; Acts 22:17-21', 'Acts 9:30', 'Acts 9:30; Galatians 1:21', 'Acts 11:25-26'],
                    'more': [['#/map/bible/45', "Paul's first journey"], ['#/map/bible/46', "Paul's second journey"], ['#/map/bible/47', "Paul's third journey"], ['#/map/bible/48', 'The voyage to Rome']]},
}


def _read():
    ready = {e['id']: e for e in CROSSINGS}
    for line in (Path(__file__).with_name('fot_map_study_events.txt')).read_text(encoding='utf-8').splitlines():
        if line.startswith('P|'):
            _, key, n, now, near, land, lat, lon, sure = line.split('|')
            PLACES[key] = (n, now, near, land, float(lat), float(lon), sure)
        elif line.startswith('C|'):
            _, key, after = line.split('|')
            EVENTS.append(dict(ready[key], a=after))
        elif line.startswith('E|'):
            _, key, after, g, t, c, y, r, p, flags, x = line.split('|')
            event = {'id': key, 'a': after, 'g': int(g), 't': t, 'c': c, 'y': y, 'r': r, 'p': p.split(), 'j': flags.startswith('j'), 'x': x}
            if ' over=' in flags:
                at, way, label = flags.split(' over=')[1].split(':')
                if event['p'][int(at)] == 'sea_x':
                    event['over'] = [{'at': int(at), 'a': [35.53, 32.85], 'b': [35.645, 32.85], 'label': label, 'from': 'west side', 'to': 'east side'}]
                    event['z'] = 0.3
                else:
                    a, b = (WEST, EAST) if way == 'west>east' else (EAST, WEST)
                    event['over'] = [jordan(int(at), a, b, label)]
            EVENTS.append(dict(event, **EXTRA.get(key, {})))


_read()
