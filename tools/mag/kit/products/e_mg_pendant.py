"""MG pendants for 20/35 mm magnetic track, 48VDC (MG p5 rows 101-106). Pictures show the luminaire and its cable only
(no adapter in the picture, so none is modelled). Hang: light face at the bottom (y = 0), body upward.
  MG50/MG116/MG170: plain tube D39*H290, 9W.
  MG51/MG117/MG171: cone D54*H290 (narrow top, wide open bottom), 7W.
  MG49/MG118/MG172: D39*H290, tube D39 with a wider collar (~59 x 60, drawing) in the lower part, small top cap, 9W.
  NOTE: the photo shows the collar near the top; the dimensioned drawing shows it low. The drawing is followed.
Cable length is not given: a short piece is drawn as in the picture."""
from lib import cyl, lathe, grp
SERIES = 'MG'
RIG = {"height": 290, "light": True, "hang": True, "aperture": {"y": 0, "r": 15}, "explode": {"emit": [0, -12, 0]}}
VARIANTS = {}
for c in ('MG50', 'MG116', 'MG170'): VARIANTS[c] = dict(kind='tube', rig={"aperture": {"y": 0, "r": 15}})
for c in ('MG51', 'MG117', 'MG171'): VARIANTS[c] = dict(kind='cone', rig={"aperture": {"y": 0, "r": 22}})
for c in ('MG49', 'MG118', 'MG172'): VARIANTS[c] = dict(kind='collar', rig={"aperture": {"y": 0, "r": 15}, "height": 310})
CABLE = 80.0

def build(kind='tube', rig=None):
    H = 290.0; parts = []; emit = []
    if kind == 'tube':
        R = 19.5
        parts.append(lathe([(0, H), (R, H), (R, 0), (R - 2, 0), (R - 2, 4), (0, 4)], 'black', 48))
        emit.append(cyl([0, 4.1, 0], [0, 4.3, 0], 8, 'led', 24))
        top = H
    elif kind == 'cone':
        R, r = 27.0, 4.0
        parts.append(lathe([(0, H), (r, H), (R, 0), (R - 1.5, 0), (R - 1.5, 3), (0, 3)], 'black', 48))
        parts.append(lathe([(R - 1.6, 0.2), (R - 1.6, 3), (0, 3)], 'gold', 48))   # picture: light inner rim at the bottom
        emit.append(cyl([0, 3.1, 0], [0, 3.3, 0], 9, 'led', 24))
        top = H
    else:
        # measured on the drawing (290 mm = tube): tube 39 dia, collar ~59 dia x 60 high from 53 to 113 mm above the bottom,
        # top cap ~16 dia x 20 above the tube
        Rt, Rc = 19.5, 29.5
        prof = [(0, H + 20), (8, H + 20), (8, H), (Rt, H), (Rt, 113), (Rc, 113), (Rc, 53), (Rt, 53), (Rt, 0), (Rt - 2, 0), (Rt - 2, 3), (0, 3)]
        parts.append(lathe(prof, 'black', 48))
        emit.append(cyl([0, 3.1, 0], [0, 3.3, 0], 8, 'led', 24))
        top = H + 20
    parts.append(cyl([0, top, 0], [0, top + CABLE, 0], 1.6, 'black', 10))
    return parts + grp(emit, 'emit')
