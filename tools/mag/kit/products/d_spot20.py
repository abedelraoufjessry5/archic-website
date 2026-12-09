"""20 mm track cylinder spot on a stem, head angled as in the picture and drawing.
MG45/MG100 (5W) and MG46/MG101/MG158 (7W): D36 x L90, H125.  MG47/MG102 (9W), MG48/MG103/MG159 (12W),
MG44/MG132/MG160 (18W): D48 x L150, H185. Plain tube, recessed lens at the open end, stem to a plain adapter."""
import math
import numpy as np, trimesh
from lib import tv, grp, lathe
from products._d_common import box, flip_x, shift_y, ymax

SERIES = 'MG'
RIG = {"height": 125, "light": True, "aperture": {"y": -9, "r": 11.4}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
S = dict(D=36, L=90, H=125, stem_r=5.0)
B = dict(D=48, L=150, H=185, stem_r=6.0)
def _v(d, h): return dict(d, rig={"height": h, "aperture": {"y": -9 if d['D'] == 36 else -12, "r": d['D'] / 2 - 6.6}})
VARIANTS = {c: _v(S, 125) for c in ('MG45', 'MG100', 'MG46', 'MG101', 'MG158')}
VARIANTS.update({c: _v(B, 185) for c in ('MG47', 'MG102', 'MG48', 'MG103', 'MG159', 'MG44', 'MG132', 'MG160')})
TILT = 30.0   # head angle as seen in the picture / front drawing

def build(D=36, L=90, H=125, stem_r=5.0, rig=None):
    r = D / 2; t = 1.6; rec = 10.0 if D == 36 else 13.0
    # head along +y in its own frame: back end y=0, open (light) end y=L
    shell = lathe([(0, 0), (r, 0), (r, L), (r - t, L), (r - t, rec * 0 + L - rec), (0, L - rec)], 'black', seg=48)
    inner = lathe([(r - t - 0.01, L - rec), (r - t - 0.01, L - 0.2)], 'black_in', seg=48)
    lens = lathe([(0, L - rec + 0.3), (r - t - 5.0, L - rec + 0.3)], 'lens', seg=48)       # small lens, dark recess (picture)
    ring = lathe([(r - t - 5.0, L - rec + 0.31), (r - t, L - rec + 0.31)], 'black_in', seg=48)
    head = [shell, inner, ring]
    grp([lens], 'emit')
    # hanging orientation: head points down and sideways (tilt in the adapter's plane, as in the picture)
    piv = 0.12 * L                                    # stem enters the head near its back end (picture)
    Rm = trimesh.transformations.rotation_matrix(math.pi - math.radians(TILT), [0, 0, 1])
    for p in head + [lens]:
        p.apply_translation([0, -piv, 0]); p.apply_transform(Rm)
    hp = head + [lens]
    low = min(p.bounds[0][1] for p in hp)
    top = H + low                                     # adapter top so the total height is H
    ad_h = 12.0
    ad = tv(box([110, ad_h, 12], [0, top - ad_h / 2, 0]), 'black')
    col = lathe([(0, top - ad_h), (stem_r + 2.5, top - ad_h), (stem_r, top - ad_h - 6), (0, top - ad_h - 6)], 'black', seg=24)
    stem = lathe([(0, top - ad_h - 6), (stem_r, top - ad_h - 6), (stem_r, 0), (0, 0)], 'black', seg=24)
    parts = [ad, col, stem] + hp
    grp([ad], 'adapter'); grp(head, 'head')
    flip_x(parts); shift_y(parts, -ymax(parts)); _centre(parts)
    return parts

def _centre(parts):
    lo = [min(p.bounds[0][i] for p in parts) for i in range(3)]; hi = [max(p.bounds[1][i] for p in parts) for i in range(3)]
    for p in parts: p.apply_translation([-(lo[0] + hi[0]) / 2, 0, -(lo[2] + hi[2]) / 2])
    return parts
