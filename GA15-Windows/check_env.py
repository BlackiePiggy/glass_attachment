"""Read-only preflight for GA15. No installation, project edits or firmware actions."""
import argparse
import hashlib
import json
import os
import platform
import struct
import subprocess
import sys
from importlib import metadata
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = HERE.parent
WINDOWS = sys.platform == 'win32'


def verify_files():
    manifest = HERE / 'FILES.sha256'
    failed = []
    lines = manifest.read_text(encoding='utf-8').splitlines()
    for line in lines:
        expect, name = line.split('  ', 1)
        p = (BASE / name).resolve()
        if BASE not in p.parents or not p.is_file():
            failed.append(name)
            continue
        with p.open('rb') as f:
            digest = hashlib.sha256()
            for chunk in iter(lambda: f.read(1024 * 1024), b''):
                digest.update(chunk)
        if digest.hexdigest() != expect:
            failed.append(name)
    print('Files matching release:', len(lines)-len(failed), '/', len(lines))
    for name in failed:
        print('MISSING or CHANGED:', name)
    return not failed


def find_exe(name, patterns):
    # Do not search the working directory for executables.
    roots = [Path(os.environ[k]) for k in ('ProgramFiles', 'ProgramW6432', 'LOCALAPPDATA') if os.environ.get(k)]
    for base in roots:
        for pat in patterns:
            for p in sorted(base.glob(pat), reverse=True):
                if p.is_file():
                    return p
    for folder in os.get_exec_path():
        if not os.path.isabs(folder):
            continue
        p = Path(folder) / name
        if p.is_file() and p.parent.resolve() not in {Path.cwd().resolve(), HERE, BASE}:
            return p
    return None


def check_bridge(exe):
    try:
        run = subprocess.run([str(exe), 'doctor'], cwd=exe.parent,
                             capture_output=True, timeout=20, check=False)
        response = json.loads(run.stdout.decode('utf-8-sig').strip())
        value = response.get('value') or {}
        print('LCEDA doctor: connected =', value.get('connected'), 'versionMatch =', value.get('versionMatch'))
        return run.returncode == 0 and response.get('ok') is True and value.get('connected') is True and value.get('versionMatch') is not False
    except (ValueError, OSError, subprocess.TimeoutExpired, AttributeError) as err:
        print('LCEDA doctor unavailable:', type(err).__name__, '- check the editor and run lceda-pro doctor manually.')
        return False


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--doctor', action='store_true', help='Invoke the official LCEDA local diagnostic on Windows')
    parser.add_argument('--files-only', action='store_true', help='Check the release files only')
    args = parser.parse_args()
    ok = verify_files()
    if args.files_only:
        return 0 if ok else 1
    print('OS:', platform.system(), platform.release(), platform.machine())
    print('Python:', platform.python_version(), struct.calcsize('P')*8, 'bits')
    if sys.version_info[:2] != (3, 12) or struct.calcsize('P') != 8:
        print('NOTE: the recommended Windows runtime is Python 3.12 x64.')
    for line in (HERE / 'requirements.txt').read_text().splitlines():
        name, target = line.split('==')
        try:
            installed = metadata.version(name)
        except metadata.PackageNotFoundError:
            installed = 'NOT FOUND'
        print(name, installed, '(expected ' + target + ')')
        ok = ok and installed == target
    if not WINDOWS:
        print('SKIPPED: Windows programs and editor connection on this OS.')
        return 2
    tools = {
        'LCEDA': ('lceda-pro.exe', ['lceda-pro/lceda-pro.exe','Programs/lceda-pro/lceda-pro.exe']),
        'FreeCAD (optional)': ('FreeCAD.exe', ['FreeCAD*/bin/FreeCAD.exe','Programs/FreeCAD*/bin/FreeCAD.exe']),
        'Git': ('git.exe', ['Git/cmd/git.exe','Programs/Git/cmd/git.exe']),
        'VS Code (optional)': ('Code.exe', ['Microsoft VS Code/Code.exe','Programs/Microsoft VS Code/Code.exe'])
    }
    for label, (binary, patterns) in tools.items():
        p = find_exe(binary, patterns)
        print(label + ':', p or 'not found in common paths or PATH')
        if not p and 'optional' not in label:
            ok = False
        if label == 'LCEDA' and p and args.doctor:
            connected = check_bridge(p)
            ok = ok and connected
    print('Fusion/FreeCAD launch, STEP import, EDA project import and DRC still require separate checks.')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
