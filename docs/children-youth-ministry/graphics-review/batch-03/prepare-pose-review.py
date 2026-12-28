from pathlib import Path
import csv, hashlib, io, json, subprocess
from PIL import Image, ImageChops, ImageStat

here = Path('docs/children-youth-ministry/graphics-review/batch-03')
out = here / 'pose-review'
out.mkdir(exist_ok=True)
measurements = []
for source in sorted((here / 'masters').glob('POS-*.png')):
    with Image.open(source) as master:
        for profile, size in [('lesson', (480, 720)), ('projection', master.size)]:
            before = master.resize(size, Image.Resampling.LANCZOS)
            for quality in ((70, 80, 90) if profile == 'lesson' else (80,)):
                encoded = io.BytesIO()
                before.save(encoded, 'WEBP', quality=quality, method=6, exact=True)
                data = encoded.getvalue()
                with Image.open(io.BytesIO(data)) as result:
                    assert result.size == size
                    assert result.getchannel('A').tobytes() == before.getchannel('A').tobytes()
                    cream = Image.new('RGBA', size, '#fff8e9')
                    a = Image.alpha_composite(cream, before).convert('RGB')
                    b = Image.alpha_composite(cream, result).convert('RGB')
                    error = sum(ImageStat.Stat(ImageChops.difference(a, b)).rms) / 3
                name = f'{source.stem}.{profile}.webp'
                if quality == 80:
                    (out / name).write_bytes(data)
                measurements.append([source.stem, profile, quality, *size, len(data),
                                     round(error, 3), hashlib.sha256(data).hexdigest()])

with (out / 'measurements.csv').open('w', newline='', encoding='utf-8') as stream:
    writer = csv.writer(stream)
    writer.writerow(['pose', 'profile', 'quality', 'width', 'height', 'bytes', 'rgb_rms_on_cream', 'sha256'])
    writer.writerows(measurements)

ref = 'origin/claude/cool-curie-kzy8jy'
git = ['git', '-c', 'safe.directory=' + Path.cwd().as_posix()]
commit = subprocess.check_output([*git, 'rev-parse', ref]).decode().strip()
course = json.loads(subprocess.check_output([*git, 'show', f'{commit}:content-review/children-youth/course.json']))
approved = {'LE-F08': 'SCN-F08-LE-01', 'RT-F10': 'SCN-F10-RT-01', 'BA-F12': 'SCN-F12-BA-01'}
drafts = {'BA-F12': 'SCN-F12-BA-02', 'LE-F12': 'SCN-F12-LE-02', 'RT-F10': 'SCN-F10-RT-03'}
for subject in ('F01', 'T12'):
    for age in ('LE', 'BA', 'RT'):
        drafts[f'{age}-{subject}'] = f'SCN-{subject}-{age}-01'
rows = []
for subject in course['lessons']:
    for age, reading in subject['reading'].items():
        lesson = f"{age}-{subject['id']}"
        rows.append([subject['id'], lesson, subject['title']['en'], reading,
                     approved.get(lesson, ''), drafts.get(lesson, '')])
assert len(course['lessons']) == 125 and len(rows) == 335
assert len({row[1] for row in rows}) == len(rows)
with (here / 'coverage.csv').open('w', newline='', encoding='utf-8') as stream:
    writer = csv.writer(stream)
    writer.writerow(['subject', 'lesson', 'english_title', 'reading', 'approved_scene', 'draft_scene'])
    writer.writerows(rows)
print(commit, len(rows), 'lesson versions')
