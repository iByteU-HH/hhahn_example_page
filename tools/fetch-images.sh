#!/usr/bin/env bash
# Lädt die Originalbilder von www.helmuthhahn.de nach assets/img  (macOS/Linux/Git-Bash)
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p assets/img
python3 - <<'PY'
import json, urllib.request, pathlib
cfg = json.load(open('tools/images.json', encoding='utf-8'))
for name, path in cfg['images'].items():
    t = pathlib.Path('assets/img') / name
    if t.exists(): print('  vorhanden ', name); continue
    try:
        urllib.request.urlretrieve(cfg['base'] + path, t); print('  geladen   ', name)
    except Exception as e: print('  FEHLER    ', name, e)
PY
