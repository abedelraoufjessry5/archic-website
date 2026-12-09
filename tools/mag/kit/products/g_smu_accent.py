"""SIMON Ultra mini spotlights on a square base, 48 x 35 x 60 mm, black.
SMU16B mini accent spotlight 6W, 30 deg: square base with a round tube (D35) standing on it, lens deep inside the tube.
SMU17B wide-angle flood spotlight 4W, 160 deg: same base with a white frosted round diffuser (D35) on it.
Base height and the small step at its foot from the picture proportions. Light face up."""
from lib import grp, lathe
from products._g_common import box

SERIES = 'SMU'
RIG = {"height": 60, "light": True, "aperture": {"y": 0, "r": 16}, "explode": {"emit": [0, 12, 0]}}
VARIANTS = {'SMU16B': dict(top='tube'), 'SMU17B': dict(top='opal')}


def build(top='tube'):
    S, D, H = 48, 35, 60
    hb, step = 38, 4                                 # base : top about 63 : 37 in the pictures
    yb = -(H - hb)                                   # base top
    base = box([S, hb - step, S], [0, yb - (hb - step) / 2, 0], 'black')
    foot = box([S - 4, step, S - 4], [0, -H + step / 2, 0], 'black')
    r = D / 2
    if top == 'tube':
        tube = lathe([(0, yb), (r, yb), (r, 0), (r - 1.5, 0), (r - 1.5, yb + 6), (0, yb + 6)], 'black', seg=64)
        inner = lathe([(r - 1.52, yb + 6), (r - 1.52, -0.3)], 'black_in', seg=64)
        lens = lathe([(0, yb + 6.3), (r - 1.6, yb + 6.3)], 'lens', seg=48)
        return [base, foot, tube, inner] + grp([lens], 'emit')
    dome = lathe([(0, yb), (r, yb), (r, -3), (r - 1.5, -0.6), (r - 4, 0), (0, 0)], 'opal', seg=64)
    return [base, foot] + grp([dome], 'emit')
