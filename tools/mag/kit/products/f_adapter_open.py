"""MGU32B: adapter 38.5*36*10.5 mm shown open: base plate with 4 spring pins and 2 rings, hinged lid (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 36, "light": False, "aperture": {"y": 0, "r": 17}, "explode": {"lid": [0, 10, -8]}}
VARIANTS = {'MGU32B': {}}
def build():
    base = slab(rrect(38.5, 36, 1.5), -4, 0, 'black')
    pins = []
    for x in (2, 10):
        for z in (-5, 5):
            pins.append(cyl([x, 0, z], [x, 3.5, z], 1.0, 'steel', 10)); pins.append(cyl([x, 0, z], [x, 1.2, z], 2.0, 'steel', 12))
    rings = [lathe([(2.2, 0.05), (3.6, 0.05), (3.6, 0.6), (2.2, 0.6), (2.2, 0.05)], 'black_in', seg=24) for _ in range(2)]
    rings[0].apply_translation([-9, 0, -7]); rings[1].apply_translation([-9, 0, 7])
    lid = slab(rrect(36, 34, 1.5), 0, 3, 'black')
    tab = box(-6, 6, 0, 3, 17, 21, 'black'); lidp = [lid, tab]
    for m in lidp:
        m.apply_translation([0, 0, 17])                                       # hinge line at the lid edge
        m.apply_transform(trimesh.transformations.rotation_matrix(math.radians(-70), [1, 0, 0]))
        m.apply_translation([0, 0, -17])
    return [base] + rings + pins + grp(lidp, 'lid')
