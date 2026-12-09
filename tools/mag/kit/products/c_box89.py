"""MG page 3, rows 46-49: box-shaped light for the 20 mm magnetic track, SIZE L x W22 x H89.
Picture/drawing: black rectangular body (89 mm tall as dimensioned, 22 mm deep), a split line across the face with a
small rectangular notch above it in the middle, a 22 mm band at the light end, light on the end face (white in the picture),
joined by a short round neck to a 100 mm track adapter.
Modelled light face up: light face at y=0, body below, neck and adapter at the bottom."""
from lib import rbox, cyl, grp

SERIES = 'MG'
RIG = {"height": 109, "light": True, "aperture": {"y": 0, "r": 11}, "explode": {"emit": [0, 10, 0], "adapter": [0, -18, 0]}}
VARIANTS = {c: dict(length=L) for L, cs in ((110, ('MG41', 'MG98', 'MG147')), (220, ('MG42', 'MG99', 'MG148'))) for c in cs}

def build(length=110):
    W, H = 22, 89                                   # SIZE / drawing
    body = rbox([length, H - 1, W], [0, -1 - (H - 1) / 2, 0], 'black')
    lens = rbox([length - 2, 1, W - 2], [0, -0.5, 0], 'opal')
    zf = -(W / 2 + 0.15)                              # front face lines (drawing): band 22 mm from the light end,
    lines = [rbox([length - 0.4, 0.8, 0.5], [0, y, zf], 'black_in') for y in (-22, -0.55 * H)]   # split at ~45 % from the far end
    notch = rbox([20, 0.22 * H, 0.5], [0, -0.55 * H - 0.11 * H, zf], 'black_in')   # notch above the split, centred
    neck = cyl([0, -H, 0], [0, -H - 10, 0], 7.5, 'black', 24)
    ad = rbox([100, 10, 14], [0, -H - 15, 0], 'black')
    return [body, neck] + lines + [notch] + grp([lens], 'emit') + grp([ad], 'adapter')
