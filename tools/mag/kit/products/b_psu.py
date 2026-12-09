"""MG60 / MG61: in-track power supply for the 20 mm track, L280*W22*H25 (100W / 200W), black body with track
adapter on top and an output cable (picture). MG62 / MG63 / MG64: in-track power supply for the 35 mm track,
215*34*50 (100W / 200W / 300W), dark grey case with a black track adapter on top (picture)."""
import os
from products.b_acc import *

SERIES = 'MG'
RIG = {"height": 25, "light": False, "aperture": {"y": 0, "r": 8}, "explode": {"adapter": [0, 12, 0]}}
VARIANTS = {'MG60': dict(kind=20), 'MG61': dict(kind=20),
            'MG62': dict(kind=35, rig={"height": 50, "aperture": {"y": 0, "r": 10}}),
            'MG63': dict(kind=35, rig={"height": 50, "aperture": {"y": 0, "r": 10}}),
            'MG64': dict(kind=35, rig={"height": 50, "aperture": {"y": 0, "r": 10}})}


def build(kind=20, rig=None):
    if kind == 20:
        L, W, H, ha, wa = 280, 22, 25, 6, 16
        body = [rbox([L, H - ha, W], [0, -ha - (H - ha) / 2, 0], 'black')]
        ad = [rbox([L - 4, ha, wa], [0, -ha / 2, 0], 'black')]
        ad += [rbox([8, 0.4, 4], [x, 0.1, 0], 'white') for x in (-L * 0.22, -L * 0.07)]
        x0 = L / 2; y0 = -H + 6
        pts = [np.array([x0 - 2, y0, 0]), np.array([x0 + 12, y0, 0])] + arc_pts([x0 + 12, y0, 0], [x0 - 40, y0, -60], 45, axis=0)[1:]
        cab = tube(pts, 2.2, 'black'); e = pts[-1]
        cab += [cyl(e, e + [-8, 0, -3 + 3 * k], 0.6, 'copper', 6) for k in range(3)]
        return body + cab + grp(ad, 'adapter')
    L, W, H, ha, wa = 215, 34, 50, 12, 20
    body = [rbox([L, H - ha, W], [0, -ha - (H - ha) / 2, 0], 'grey_dark')]
    ad = [rbox([L - 6, ha, wa], [0, -ha / 2, 0], 'black')]
    ad += [rbox([10, 0.4, 5], [x, 0.1, 0], 'white') for x in (-L * 0.3, L * 0.05)]
    return body + grp(ad, 'adapter')
