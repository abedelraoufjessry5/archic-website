"""MG29 / MG167: 35 mm magnetic grille box, 10W, L136*W34*H140 (MG p5 row 92).
Picture: flat box (136 x 140, 34 thick) hung from the adapter by a short round pivot; 5 square cells on one 136 x 34 face.
Light face is that side face (+Z), so the cells look sideways; adapter (126 mm, from the drawing) on the large face below."""
from lib import rbox, cyl, grp
from products._e_common import cells_row
import numpy as np
SERIES = 'MG'
L, T, D = 136, 34, 140          # length along cells, thickness (cell face height), depth
AL, AW, AH = 126, 20, 18
RIG = {"height": T + 12 + AH, "light": True, "aperture": {"y": -T / 2, "r": 15},
       "explode": {"emit": [0, 0, 12], "adapter": [0, -15, 0]}}
VARIANTS = {'MG29': {}, 'MG167': {}}

def build():
    body = [rbox([L, T, D], [0, -T / 2, 0], 'grey_dark')]           # picture: dark grey finish
    # 5 square cells on the front face (z = +D/2): build them on a top face then rotate to face +Z
    cb, ce = cells_row(5, 25.5, 22, 0.0)
    import trimesh
    R = trimesh.transformations.rotation_matrix(np.pi / 2, [1, 0, 0])
    for m in cb + ce:
        m.apply_transform(R); m.apply_translation([0, -T / 2, D / 2])
    piv = [cyl([0, -T, -D / 2 + 30], [0, -T - 12, -D / 2 + 30], 8, 'black', 24)]
    ad = [rbox([AL, AH, AW], [0, -T - 12 - AH / 2, -D / 2 + 30], 'grey_dark')]
    return body + cb + grp(ce, 'emit') + piv + grp(ad, 'adapter')
