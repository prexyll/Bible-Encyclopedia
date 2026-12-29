"""Convert original FOT masters; compare measured WebP settings, never author scenes."""
from pathlib import Path
import json
import sys
from PIL import Image, ImageChops, ImageStat

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'graphics-production'))
from lock import guard  # noqa: E402

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
ITEMS = [
    ('POS-JESUS-TEACH-RIGHT', 'characters/CHR-JESUS/teach-right', 480),
    ('POS-LISTENER-A-ATTENTIVE', 'characters/CHR-LISTENER-A/attentive', 384),
    ('BG-GALILEE-HILLSIDE', 'backgrounds/BG-GALILEE-HILLSIDE', 768),
    ('OBJ-BARLEY-LOAF', 'objects/OBJ-BARLEY-LOAF', 320),
]

def main():
    records = []
    candidates = HERE / 'evidence' / 'compression'
    candidates.mkdir(parents=True, exist_ok=True)
    for ident, target, width in ITEMS:
        master = Image.open(HERE / 'masters' / (ident + '.png'))
        image = master.resize((width, round(master.height * width / master.width)), Image.Resampling.LANCZOS)
        for quality in (70, 80, 90):
            file = candidates / (ident + f'.q{quality}.webp')
            image.save(file, 'WEBP', quality=quality, method=6, exact=True)
            decoded = Image.open(file).convert('RGBA')
            # Composite only to measure conversion error; source artwork is not retouched.
            background = Image.new('RGBA', image.size, '#fff8e9')
            before = Image.alpha_composite(background, image.convert('RGBA')).convert('RGB')
            after = Image.alpha_composite(background, decoded).convert('RGB')
            rms = ImageStat.Stat(ImageChops.difference(before, after)).rms
            records.append({'id': ident, 'quality': quality, 'bytes': file.stat().st_size,
                            'size': list(image.size), 'rgbRmsOnCream': round(sum(rms)/3, 3)})
            if quality == 80:
                dest = guard(ROOT / 'ministry/art' / (target + '.webp'))
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(file.read_bytes())
        dest = guard(ROOT / 'ministry/art' / (target + '.projection.webp'))
        master.save(dest, 'WEBP', quality=80, method=6, exact=True)
    (HERE / 'evidence/compression-measurements.json').write_text(json.dumps(records, indent=2)+'\n')
    print(json.dumps([r for r in records if r['quality']==80], indent=2))

if __name__ == '__main__':
    main()
