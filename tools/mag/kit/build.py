r"""Build magnetic products to GLB + rig.json.
    python build.py MG1 MG2 ...        (codes; each code is listed in one products/<file>.py VARIANTS dict)
A product file products/<name>.py defines:
    SERIES = 'MG'                      # LF / MG / MGU / MS / MC
    RIG = {...}                        # see BRIEF.md (mm)
    VARIANTS = {'MG1': dict(...), ...} # one entry per order code, params passed to build()
    def build(**params) -> list of trimesh parts (mm, Y up), tagged with lib.grp
Writes /home/claude/mag/out/<CODE>/model.glb and rig.json."""
import sys, os, json, importlib, glob
import trimesh
KIT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, KIT)
OUT = os.path.join(os.path.dirname(KIT), 'out')

def index():
    idx = {}
    for f in sorted(glob.glob(os.path.join(KIT, 'products', '*.py'))):
        name = os.path.basename(f)[:-3]
        if name.startswith('_'): continue
        try: m = importlib.import_module('products.' + name)
        except Exception as e: print('IMPORT FAIL', name, e); continue
        for code in getattr(m, 'VARIANTS', {}): idx[code] = m
    return idx

def build(code, idx=None):
    idx = idx or index(); m = idx[code]; params = m.VARIANTS[code] or {}
    sc = trimesh.Scene()
    for i, p in enumerate(m.build(**params)):
        g = (p.metadata or {}).get('group', 'body'); sc.add_geometry(p, node_name=f'{g}__{i}', geom_name=f'{g}__{i}')
    sc.apply_scale(0.001)
    d = os.path.join(OUT, code); os.makedirs(d, exist_ok=True); path = os.path.join(d, 'model.glb'); sc.export(path)
    rig = dict(getattr(m, 'RIG', {}) or {}); rig.update(params.get('rig', {}) if isinstance(params.get('rig'), dict) else {})
    rig.update({'id': code, 'name': code, 'zoho': None, 'frames': []}); rig.pop('rig', None)
    json.dump(rig, open(os.path.join(d, 'rig.json'), 'w'), indent=1)
    print(code, os.path.getsize(path) // 1024, 'KB')
    return path

if __name__ == '__main__':
    idx = index()
    for c in sys.argv[1:]: build(c, idx)
