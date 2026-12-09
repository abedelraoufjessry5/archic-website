"""SIMON Ultra SMU15B magnetic recessed round spotlight 7W, D54 x 63 x 98 mm, 24 deg, black.
Picture: short round black base, a round head with a rounded back sitting on it, turned about 35 deg, deep black
reflector and lens in its open end. Head length 63 (size), base fills the rest of the 98 mm height."""
import math
from lib import grp, lathe, arc, chain
from products._g_common import rot, shift, ymax, ymin

SERIES = 'SMU'
RIG = {"height": 98, "light": True, "aperture": {"y": -8, "r": 21}, "explode": {"emit": [0, 12, 0], "head": [0, 20, 0]}}
VARIANTS = {'SMU15B': dict()}


def build():
    D, Lh, H = 54, 63, 98
    R = D / 2; rh = 0.92 * R; t = 1.6; tilt = 35.0
    # head along +y: rounded back (y=0), open light end at y=Lh
    prof = chain(arc(0, rh, rh, -90, 0, 10), [(rh, Lh), (rh - t, Lh), (rh - t, Lh - 12), (0, Lh - 12)])
    shell = lathe(prof, 'black', seg=48)
    inner = lathe([(rh - t - 0.02, Lh - 12), (rh - t - 0.02, Lh - 0.2)], 'black_in', seg=48)
    lens = lathe([(0, Lh - 11.6), (rh - t - 0.1, Lh - 11.6)], 'lens', seg=48)
    hp = [shell, inner, lens]
    shift(hp, [0, -rh, 0])                       # pivot at the centre of the rounded back
    rot(hp, -tilt, [0, 0, 1])
    shift(hp, [0, -ymax(hp), 0])
    yb = ymin(hp) + rh * 0.55                    # base top: head back sits down into the base (picture)
    base = lathe([(0, -H), (R, -H), (R, yb), (0, yb)], 'black', seg=64)
    grp([lens], 'emit'); grp([shell, inner], 'head')
    return [base] + hp
