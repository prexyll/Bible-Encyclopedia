"""Every new scene, in the order of the course."""
import importlib

SCENES = {}
for _n in ('scenes_a', 'scenes_b', 'scenes_c', 'scenes_d'):
    try:
        SCENES.update(importlib.import_module(_n).SCENES)
    except ModuleNotFoundError as e:
        if e.name != _n:
            raise
