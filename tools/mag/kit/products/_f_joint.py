"""Agent f: flat belt joints (PVC body with copper pins), helper shared by f_joint_*.py"""
import numpy as np
from shapely.ops import unary_union
from products._f_util import rrect, slab, pin, grp

def joint(arms, w, T=5.0, P=8.0, s=None, mat='black', core=None):
    """arms: list of (dir 'x+','x-','z+','z-', reach from centre to end face). w: arm width. Pins (2 per end) stick out P mm."""
    s = s if s is not None else w / 2 - 3.5
    polys = [rrect(*(core or (w, w)))]; parts = []
    for d, R in arms:
        if d[0] == 'x':
            sg = 1 if d[1] == '+' else -1
            polys.append(rrect(R, w, cx=sg * R / 2))
            for o in (-s, s): parts += pin([sg * R, -T / 2, o], [sg, 0, 0], P, 1.1)
        else:
            sg = 1 if d[1] == '+' else -1
            polys.append(rrect(w, R, cz=sg * R / 2))
            for o in (-s, s): parts += pin([o, -T / 2, sg * R], [0, 0, sg], P, 1.1)
    body = slab(unary_union(polys), -T, 0, mat)
    allp = [body] + grp(parts, 'pins')
    b = np.array([p.bounds for p in allp]); lo = b[:, 0].min(0); hi = b[:, 1].max(0)
    for p in allp: p.apply_translation([-(lo[0] + hi[0]) / 2, 0, -(lo[2] + hi[2]) / 2])
    return allp
