"""MG14: power feed connector with cable (SIZE: 150 cm wire). Block proportions from the picture/drawing;
the cable is shown as a short loop (the real wire is 150 cm), with the red and blue wire ends of the picture."""
from products.b_acc import *

SERIES = 'MG'
RIG = {"height": 40, "light": False, "aperture": {"y": 0, "r": 7}, "explode": {}}
VARIANTS = {'MG14': dict()}


def build():
    L, W, H = 48, 14, 12
    p = block(L, W, H)
    pts = [np.array([L / 2, -H / 2, 0]), np.array([L / 2 + 10, -H / 2, 0])] + arc_pts([L / 2 + 10, -H / 2, 0], [L / 2 - 10, -H / 2, -60], 50, axis=0)[1:]
    p += tube(pts, 2.6, 'black')
    end = pts[-1]
    p.append(cyl(end, end + [-10, 0, -6], 0.9, 'b_wire_red', 8))
    p.append(cyl(end, end + [-4, 0, -11], 0.9, 'b_wire_blue', 8))
    return p
