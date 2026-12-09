"""MG page 3, rows 38-41: linear light for the 20 mm magnetic track, SIZE L x W22 x H42.
Picture/drawing: black bar, end caps rounded on the light side, light strip running along the light side,
track adapter plate (about 100 mm) centred on top."""
from lib import grp
from products._c_common import adapter, extrude_x, round_rect

SERIES = 'MG'
RIG = {"height": 52, "light": True, "aperture": {"y": 0, "r": 11}, "explode": {"emit": [0, 10, 0], "adapter": [0, -15, 0]}}
VARIANTS = {c: dict(length=L) for L, cs in ((360, ('MG82', 'MG83', 'MG143')), (702, ('MG84', 'MG85', 'MG144'))) for c in cs}

def build(length=360):
    W, H, R, D = 22, 42, 8, 9            # W, H from SIZE; R = rounded light-side corners, D = light strip depth
    body = extrude_x(round_rect(W, -H, -D), length - 4, 'black')
    caps = [extrude_x(round_rect(W, -H, 0, r_top=R), 2, 'black', x0=s) for s in (-length / 2, length / 2 - 2)]
    strip = extrude_x(round_rect(W - 0.6, -D - 0.5, -0.3, r_top=R - 0.3), length - 4, 'opal')
    return [body] + caps + grp([strip], 'emit') + grp([adapter(100, 10, 14, y_top=-H)], 'adapter')
