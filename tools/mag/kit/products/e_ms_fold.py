"""MS folding linear lights, black, 3000K/4000K, CRI>90 (MS list rows 16-18):
  MS39: 9W, 105 deg, LED 2835, L290*H68*W10mm, opal.   MS40: 4.5W, 60 deg, 3030, L150*H68*W10mm, 14 cells.
  MS41: 9W, 60 deg, 3030, L290*H68*W10mm, 28 cells (drawing: 2 x 14).
Picture/drawing: a flat back panel (34 high, adapters with notches at both ends of its edge) and a 34 x 10 light bar hinged on
its other edge, folded out at an angle (~45 deg in the picture). Folded flat the piece is 68 x 10. Light face up in the model."""
import math, numpy as np, trimesh
from lib import rbox, grp
from products._e_common import cells_row, extrude_x
SERIES = 'MS'
RIG = {"height": 60, "light": True, "aperture": {"y": 0, "r": 15}, "explode": {"emit": [0, 10, 0], "adapter": [0, -12, 0]}}
VARIANTS = {'MS39': dict(L=290, face='opal'), 'MS40': dict(L=150, face='cells', n=14), 'MS41': dict(L=290, face='cells', n=28)}
ANG = 45.0

def build(L=290, face='opal', n=14):
    # light bar: 34 wide (z), 10 thick, light face at y=0
    bar = [rbox([L, 10, 34], [0, -5, 0], 'black')]
    if face == 'opal':
        cb, emit = [], [rbox([L - 8, 0.4, 28], [0, 0.0, 0], 'opal')]
    else:
        cb, emit = cells_row(n, (L - 10) / n, 7.0, 0.0)
    # back panel hinged on the bar's back edge H=(z=-17, y=-10), 34 long, 3 thick, opened ANG from the folded-flat position
    a = math.radians(ANG)
    u = np.array([-math.cos(a), -math.sin(a)]); nrm = np.array([-u[1], u[0]]) * -1
    Hh = np.array([-17.0, -10.0])
    q = lambda P: [tuple(x) for x in P]
    pan = extrude_x(q([Hh, Hh + 34 * u, Hh + 34 * u + 3 * nrm, Hh + 3 * nrm]), L, 'black')
    F = Hh + 34 * u + 1.5 * nrm - 3 * nrm
    ad = []
    for sx in (-1, 1):
        m = extrude_x(q([F, F + 8 * u, F + 8 * u + 6 * nrm, F + 6 * nrm]), 45, 'black'); m.apply_translation([sx * (L / 2 - 22.5), 0, 0]); ad.append(m)
    return bar + [pan] + cb + grp(emit, 'emit') + grp(ad, 'adapter')
