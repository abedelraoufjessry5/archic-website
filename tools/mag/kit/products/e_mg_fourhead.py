"""MG134 / MG135: 35 mm magnetic light with 4 round heads, 4*3W, L173.5*W34*H58.6 (MG p5 rows 90-91).
Picture/drawing: rectangular body with 4 cylinder heads in a row on the light side; adapter strip on the back."""
from lib import rbox, cyl, grp
SERIES = 'MG'
L, W, H = 173.5, 34, 58.6
BH = 28.8; HH = H - BH; HR = 16.0          # body / head split from the drawing proportion (60:62), head dia ~32
AL, AW, AH = 156, 20, 12
RIG = {"height": H + AH, "light": True, "aperture": {"y": 0, "r": 13}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {'MG134': {}, 'MG135': {}}

def build():
    parts = [rbox([L, BH, W], [0, -HH - BH / 2, 0], 'black')]
    emit = []
    pitch = 40.0
    for i in range(4):
        x = (i - 1.5) * pitch
        parts.append(cyl([x, -HH, 0], [x, 0, 0], HR, 'black', 40))
        parts.append(cyl([x, -0.0, 0], [x, 0.15, 0], HR - 1.6, 'grey', 40))       # light grey inner reflector ring (picture)
        parts.append(cyl([x, 0.15, 0], [x, 0.3, 0], HR - 5.5, 'black_in', 32))
        emit.append(cyl([x, 0.3, 0], [x, 0.45, 0], 4.5, 'led', 20))
    ad = [rbox([AL, AH, AW], [0, -H - AH / 2, 0], 'black')]
    return parts + grp(emit, 'emit') + grp(ad, 'adapter')
