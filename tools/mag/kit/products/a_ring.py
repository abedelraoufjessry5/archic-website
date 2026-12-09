"""LF02/LF03/LF40: round magnetic track (ring D600/800/1000), suspended from a round canopy by 3 wires, 3 holders on the ring."""
import math
from lib import grp, lathe, cyl
from products._a_common import ycyl, FIN
from products.a_track import section

SERIES = 'LF'
RIG = {"height": 290, "light": False, "hang": True, "aperture": {"y": -290, "r": 300}, "explode": {"canopy": [0, 40, 0]}}
VARIANTS = {
    'LF02B': dict(D=600, finish='black'), 'LF03B': dict(D=800, finish='black'), 'LF40B': dict(D=1000, finish='black'),
    'LF02GD': dict(D=600, finish='gold'), 'LF03GD': dict(D=800, finish='gold'),
}
for _v in VARIANTS.values():
    _v['rig'] = {"height": 267, "aperture": {"y": -264, "r": _v['D'] / 2}}
# from the picture (scaled on the D600 ring): canopy ~150 x 25, wire drop ~220, holders ~16 x 50
CAN_R, CAN_H, DROP = 75.0, 25.0, 220.0

def build(D=600, finish='black', rig=None):
    f = FIN[finish]; R = D / 2.0
    y_ring_top = -(CAN_H + DROP)
    prof = [(R + z, y + y_ring_top) for z, y in list(section().exterior.coords)]
    parts = [lathe(prof, f, seg=int(120 + D / 6))]
    canopy = [ycyl(-CAN_H, 0, CAN_R, f, 64)]
    for k in range(3):
        a = math.radians(90 + 120 * k); c, s = math.cos(a), math.sin(a)
        parts.append(ycyl(y_ring_top - 22, y_ring_top + 32, 8.0, f, 24, x=R * c, z=R * s))      # holder on the ring
        parts.append(cyl([0.8 * CAN_R * c, -CAN_H, 0.8 * CAN_R * s], [R * c, y_ring_top + 32, R * s], 0.6, 'steel', 6))
    return parts + grp(canopy, 'canopy')
