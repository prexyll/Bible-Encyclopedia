"""Pictures that an older drawing script may not write over. Each script that writes to ministry/art calls `guard`."""
from pathlib import Path

ART = Path(__file__).resolve().parents[3] / 'ministry/art'
LOCKED = (  # a file, or a folder with everything in it
    'storybook/scenes/',      # the owner's approved F08, F10 and F12 paintings
    'storybook/production/', 'storybook/portraits/', 'objects/cards/', 'coloring/',  # made by engine/produce.py only
    'characters/CHR-SAMARITAN-WOMAN/',  # J09: the approved v5 woman replaces the batch 09 drawing
)


def guard(path):
    """The path itself, or an error when it is an improved picture."""
    name = Path(path).resolve().relative_to(ART).as_posix()
    if name.startswith(LOCKED):
        raise SystemExit(f'{name} is an improved picture. This older script may not write over it (graphics-production/lock.py).')
    return path
