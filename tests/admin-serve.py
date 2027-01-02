"""Starts the Administrator panel on a practice copy of the app, for the browser tests. It writes one line of JSON with the
address, and stops when its input is closed: python tests/admin-serve.py <folder> [--bible]
A folder that was made before is opened again, with everything saved in it.
A person who starts it gets the same in plain lines (docs/v267/REVIEW-LOCALLY.md)."""
from pathlib import Path
import json
import subprocess
import sys
import threading

sys.path[:0] = [str(Path(__file__).resolve().parent)]
import admin_master  # noqa: E402
import admin_site  # noqa: E402

folder = Path(sys.argv[1]).resolve()  # other folders are worked in later, so a short name must be made whole first
app, remote, master = folder / 'practice/app', folder / 'practice/github.git', folder / 'master.sqlite'
if not master.exists():
    admin_site.build(folder / 'practice', bible=None if '--bible' in sys.argv else ('KJV/43.js', 'KJV/45.js', 'KJV/46.js', 'KJV/1.js', 'KJV/19.js'))
    admin_master.build(folder / 'master.sqlite')
sys.path.insert(0, str(app / 'tools'))
for name in [n for n in sys.modules if n.startswith('fot_')]:  # the modules of the practice copy, not of this repository
    del sys.modules[name]
sys.path[:] = [p for p in sys.path if Path(p or '.').resolve() != admin_master.ROOT / 'tools']
import fot_admin  # noqa: E402

home = fot_admin.Home(folder / 'private')
server, panel = fot_admin.serve(home, 0)
panel.content.refresh(fetch=None)
threading.Thread(target=server.serve_forever, daemon=True).start()
print(json.dumps({'address': panel.address(), 'port': panel.port, 'master': str(master), 'home': str(home.folder), 'remote': str(remote), 'app': str(app), 'site': str(panel.content.site)}), flush=True)
if sys.stdin.isatty():
    print(f'\nOpen in the browser:  {panel.address()}\nPractice master:      {master}\nPractice app:         {panel.content.site / "index.html"}\nStop with Ctrl+C.', flush=True)
try:
    sys.stdin.read()
except KeyboardInterrupt:
    pass
server.shutdown()
