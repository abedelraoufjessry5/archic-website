"""SIMON Classic SM180 smart knob with base, D70 x 62 mm, black.
Picture: black round base, a wider knurled silver ring on top, black glass top face inside a polished rim.
Base diameter from the picture proportions (about 0.82 of the knob). Top-face markings left out (plainest)."""
from lib import grp, lathe

SERIES = 'SM'
RIG = {"height": 62, "light": False, "aperture": {"y": 0, "r": 32}, "explode": {"knob": [0, 15, 0]}}
VARIANTS = {'SM180': dict()}


def build():
    D, H = 70, 62
    R, Rb, Hk = D / 2, 0.82 * D / 2, 20.0
    base = lathe([(0, -H), (Rb, -H), (Rb, -Hk), (0, -Hk)], 'black', seg=64)
    ring = lathe([(R - 6, -Hk), (R, -Hk), (R, -2.0), (R - 1.0, 0), (R - 3.0, 0), (R - 3.0, -1.0)], 'steel', seg=96)
    top = lathe([(0, -0.6), (R - 3.0, -0.6), (R - 3.0, -Hk + 1), (0, -Hk + 1)], 'gloss', seg=64)
    return [base] + grp([ring, top], 'knob')
