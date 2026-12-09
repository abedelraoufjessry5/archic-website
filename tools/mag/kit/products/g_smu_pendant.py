"""SIMON Ultra SMU18GR magnetic luxury pendant light 7W, D69 x 160 mm, 30 deg, grey + gold.
Picture: round body with rounded top edge on a cable, a gold band wrapped round it at a slight angle, gold reflector
inside the open bottom end. Body length from the picture proportions (about 1.8 x D); cable up to the 160 mm height.
The track end of the cable is not shown, so it is left out. Hangs: light face at the bottom."""
from lib import grp, lathe, cyl, arc, chain
from products._g_common import rot, shift
import math

SERIES = 'SMU'
RIG = {"height": 160, "light": True, "hang": True, "aperture": {"y": -150, "r": 25}, "explode": {"emit": [0, -12, 0]}}
VARIANTS = {'SMU18GR': dict()}


def build():
    D, H = 69, 160
    R = D / 2
    L = round(1.8 * D)
    yb = -H; yt = -H + L
    prof = chain([(0, yt)], arc(R - 8, yt - 8, 8, 90, 0, 8), [(R, yb), (R - 2, yb), (R - 2, yb + 3)])
    body = lathe(prof, 'g_grey', seg=64)
    refl = lathe([(R - 2, yb + 3), (12, yb + 28), (0, yb + 28.5)], 'gold', seg=48)
    lens = lathe([(0, yb + 27.5), (11.5, yb + 27.5)], 'lens', seg=48)
    band = lathe([(R + 0.3, -5), (R + 2.2, -4), (R + 2.2, 4), (R + 0.3, 5)], 'gold', seg=64)
    rot([band], 12, [1, 0, 0]); shift([band], [0, yb + 0.45 * L, 0])
    cable = cyl([0, yt - 1, 0], [0, 0, 0], 2.5, 'black', 12)
    return [body, refl, band, cable] + grp([lens], 'emit')
