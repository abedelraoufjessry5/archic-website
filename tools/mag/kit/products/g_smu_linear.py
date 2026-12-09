"""SIMON Ultra magnetic linear diffuser lights, 32 x 11 mm section, 105 deg, black.
SMU9B 300 mm 12W, SMU20B 600 mm 24W, SMU26B 900 mm 36W.
Picture (light face view): thin flat black bar, white opal face inset with a narrow black border all round.
The back (track side) is not shown, so it is kept plain."""
from lib import grp
from products._g_common import box

SERIES = 'SMU'
RIG = {"height": 11, "light": True, "aperture": {"y": 0, "r": 13}, "explode": {"emit": [0, 8, 0]}}
VARIANTS = {'SMU9B': dict(L=300), 'SMU20B': dict(L=600), 'SMU26B': dict(L=900)}


def build(L=300):
    W, H = 32, 11
    frame = box([L, H - 0.5, W], [0, -(H - 0.5) / 2 - 0.5, 0], 'black')
    rim = [box([L, 0.5, 2.5], [0, -0.25, s * (W / 2 - 1.25)], 'black') for s in (-1, 1)] + \
          [box([3, 0.5, W - 5], [s * (L / 2 - 1.5), -0.25, 0], 'black') for s in (-1, 1)]
    opal = box([L - 6, 0.6, W - 5], [0, -0.35, 0], 'opal')
    return [frame] + rim + grp([opal], 'emit')
