"""LF24/LF25: magnetic module with adapter, stem and tilted cylinder head. Ф36*90*160 (7W) / Ф48*150*220 (12W), 24°.
Read as head Ф x head length x total height. Light face up: adapter at the bottom, head on top, lens end pointing up and out."""
import math
import numpy as np, trimesh
from lib import grp, cyl, tv
from products._a_common import ycyl, window, FIN

SERIES = 'LF'
RIG = {"height": 160, "light": True, "aperture": {"y": 0, "r": 15}, "explode": {"emit": [0, 10, 0]}}
VARIANTS = {
    'LF24B': dict(D=36, LH=90, H=160, finish='black'), 'LF25B': dict(D=48, LH=150, H=220, finish='black', rig={"height": 220}),
    'LF24GD': dict(D=36, LH=90, H=160, finish='gold'), 'LF25GD': dict(D=48, LH=150, H=220, finish='gold', rig={"height": 220}),
}
TILT = 35.0      # head axis from vertical (picture)

def build(D=36, LH=90, H=160, finish='black', rig=None):
    f = FIN[finish]; R = D / 2; k = D / 36.0
    ra, ha, rs = 11.0 * k, 28.0 * k, 4.0 * k                           # adapter / stem sizes scaled from the 7W picture
    a = math.radians(TILT); ax = np.array([math.sin(a), math.cos(a), 0.0])
    back = 10.0 * k                                                     # pivot sits this far from the head's back end
    top_reach = (LH - back) * math.cos(a) + R * math.sin(a)
    yp = -top_reach                                                     # pivot so that the head's top edge is at y=0
    p0 = np.array([0, yp, 0]) - ax * back; p1 = p0 + ax * LH
    y_ad = -H                                                           # adapter bottom
    parts = [ycyl(y_ad, y_ad + ha, ra, f, 40), window(ra, y_ad + ha * 0.45, ra * 0.8, ha * 0.4, 0),
             ycyl(y_ad + ha, yp, rs, f, 20),                             # stem up to the pivot
             cyl(p0, p1, R, f, 48),
             cyl(p1 - ax * 6, p1 + ax * 0.15, R - 1.5, 'black_in', 40)]  # recess at the lens end
    return parts + grp([cyl(p1 - ax * 6.6, p1 - ax * 6.0, R - 3.5, 'lens', 32)], 'emit')
