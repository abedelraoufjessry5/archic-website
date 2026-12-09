"""SIMON Ultra SMU13B magnetic surface round spotlight 8W, D54 x 75 mm, 24 deg, black.
Picture: plain black cylinder, black cone reflector inside the open end, white lens at its centre.
Back (track side) not shown: kept plain."""
from lib import grp, lathe

SERIES = 'SMU'
RIG = {"height": 75, "light": True, "aperture": {"y": 0, "r": 25}, "explode": {"emit": [0, 12, 0]}}
VARIANTS = {'SMU13B': dict()}


def build():
    D, H = 54, 75
    R = D / 2
    shell = lathe([(0, -H), (R, -H), (R, 0), (R - 1.2, 0), (R - 1.2, -1.0)], 'black', seg=64)
    cone = lathe([(R - 1.2, -1.0), (12, -13), (0, -13.5)], 'black_in', seg=64)
    lens = lathe([(0, -8.5), (6, -9.2), (9.5, -11), (11.7, -12.8)], 'opal', seg=48)
    return [shell, cone] + grp([lens], 'emit')
