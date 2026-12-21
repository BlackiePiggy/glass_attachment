"""Read-only verification of the delivered snapshot. Python 3.9+, no third-party dependencies."""
import hashlib
from pathlib import Path
import sys

BASE = Path(__file__).resolve().parent.parent

def verify(manifest):
    checked = 0
    errors = 0
    for line in manifest.read_text(encoding='utf-8-sig').splitlines():
        expected, key = line.split('  ', 1)
        path = (BASE / key).resolve()
        checked += 1
        if BASE not in path.parents or not path.is_file():
            print('Missing or invalid:', key)
            errors += 1
            continue
        digest = hashlib.sha256()
        with path.open('rb') as fh:
            for data in iter(lambda: fh.read(1048576), b''):
                digest.update(data)
        if digest.hexdigest() != expected:
            print('Changed:', key)
            errors += 1
    print(f'{manifest.name}: {checked-errors}/{checked} files match')
    return checked > 0 and errors == 0

if __name__ == '__main__':
    ok = verify(BASE/'HANDOFF'/'snapshot.sha256')
    offline = BASE/'HANDOFF'/'offline-extra.sha256'
    if offline.exists():
        ok = verify(offline) and ok
    sys.exit(0 if ok else 1)
