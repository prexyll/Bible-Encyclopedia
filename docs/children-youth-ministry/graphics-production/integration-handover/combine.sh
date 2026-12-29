#!/bin/sh
# Puts the curriculum branch and this branch together, in a NEW review branch or a separate folder. It commits and pushes nothing.
# Run in a clean checkout of claude/ministry-artwork-integration:   sh docs/children-youth-ministry/graphics-production/integration-handover/combine.sh
# Tried with curriculum commits 1fca570 and d8b3a6b. If the patch does not fit a newer one, stop and settle that file by hand (INTEGRATION-HANDOVER.md).
set -e
THEIRS=${1:-origin/claude/ministry-safeguarding-review}
PATCH=$(git rev-parse --show-toplevel)/docs/children-youth-ministry/graphics-production/integration-handover/combine.patch
cd "$(git rev-parse --show-toplevel)"
git merge --no-commit --no-ff "$THEIRS" || true
# Start from the curriculum's own files, then add what the pictures need.
git checkout "$THEIRS" -- ministry/classroom.js ministry/games.js ministry/games-more.js ministry/pack.js tests/test-areas.mjs tools/fot_children.py
git apply --index "$PATCH"
# Generated files are made again, never merged by hand.
git checkout --ours -- ministry/pack.json offline-manifest.json
python3 -c "import sys; sys.path.insert(0, 'tools'); import fot_children as c; from pathlib import Path; [Path(k).write_bytes(v) for k, v in c.build().items()]"
node tools/build-offline.mjs
git add ministry offline-manifest.json
echo "Files still in conflict (must be none):"; git diff --name-only --diff-filter=U
