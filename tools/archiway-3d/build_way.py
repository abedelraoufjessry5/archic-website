r"""Build an ARCHI WAY model in every finish it is sold in.
    python build_way.py AW101          -> out/AW101DG.glb, out/AW101WH.glb, ... + out/AW101xx.rig.json
products/pAW101.py defines:
    NAME     kebab-case English
    IDS      the site ids it covers, e.g. ["AW101DG", "AW101WH", "AW101GD", "AW101BK"]
    RIG      dict (see BRIEF.md)
    build(fin) -> list of trimesh parts in mm; fin is the 2-letter finish of the id ("DG","WH","GD","BK", or "" for AW501/AW502)
Node names in the GLB are '<group>__<i>' (see lib.grp)."""
import sys, os, json, importlib
import trimesh

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
OUT = os.path.join(HERE, 'out')


def fin_of(pid):
    return pid[-2:] if pid[-2:] in ('DG', 'WH', 'GD', 'BK') else ''


def build(base, only=None):
    m = importlib.import_module(f'products.p{base}')
    importlib.reload(m)
    os.makedirs(OUT, exist_ok=True)
    done = []
    for pid in m.IDS:
        if only and pid != only:
            continue
        sc = trimesh.Scene()
        for i, p in enumerate(m.build(fin_of(pid))):
            g = (p.metadata or {}).get('group', 'body')
            sc.add_geometry(p, node_name=f'{g}__{i}', geom_name=f'{g}__{i}')
        sc.apply_scale(0.001)                      # mm -> metres
        path = os.path.join(OUT, f'{pid}.glb')
        sc.export(path)
        rig = dict(getattr(m, 'RIG', {}) or {})
        rig.update({'id': pid, 'name': m.NAME, 'base': base})
        with open(os.path.join(OUT, f'{pid}.rig.json'), 'w', encoding='utf-8') as f:
            json.dump(rig, f, ensure_ascii=False, indent=1)
        print(pid, m.NAME, os.path.getsize(path) // 1024, 'KB ->', path)
        done.append(path)
    return done


if __name__ == '__main__':
    for b in sys.argv[1:]:
        build(b)
