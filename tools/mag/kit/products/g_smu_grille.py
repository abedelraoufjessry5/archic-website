"""SIMON Ultra magnetic linear grille lights, 2-CCT, black.
SMU10B 240 x 20 x 11 mm (10W, 30 deg), SMU21B 468 x 32 x 20 mm (20W, 105 deg). One shared picture:
flat black bar with two staggered rows of round cells (12 per row), a joint line across the middle and a raised end
piece at one end. Back (track side) not shown: kept plain."""
import numpy as np
from lib import grp, cyl
from products._g_common import box

SERIES = 'SMU'
RIG = {"height": 11, "light": True, "aperture": {"y": 0, "r": 8}, "explode": {"emit": [0, 8, 0]}}
VARIANTS = {'SMU10B': dict(L=240, W=20, H=11), 'SMU21B': dict(L=468, W=32, H=20, rig={"height": 20, "aperture": {"y": 0, "r": 14}})}


def build(L=240, W=20, H=11, rig=None):
    n = 12; Le = 8; rise = 3.0
    body = box([L - Le, H, W], [-Le / 2, -H / 2, 0], 'black')
    end = box([Le, H + rise, W], [L / 2 - Le / 2, -H / 2 + rise / 2, 0], 'black')
    joint = box([0.8, 0.3, W - 1], [-Le / 2, 0.05, 0], 'black_in')
    pitch = (L - Le - 8) / n; d = min(pitch * 0.55, W * 0.36)
    cells, leds = [], []
    for i in range(n):
        for row, s in ((0, -1), (1, 1)):
            x = -L / 2 + 4 + pitch * (i + 0.25 + 0.5 * row)
            z = s * W / 4
            cells.append(cyl([x, -0.2, z], [x, 0.2, z], d / 2, 'grey_dark', 18))
            leds.append(cyl([x, 0.2, z], [x, 0.35, z], d * 0.28, 'lens', 12))
    return [body, end, joint] + cells + grp(leds, 'emit')
