"""SIMON Classic 20 mm magnetic linear diffuser lights, black, W22.
SM141 L340 x H25 (12W), SM142 L678 x H25 (24W): black bar, white opal face along the top, black end caps,
track adapter plate centred underneath (about 1/3 of the 340 bar in the picture).
SM144 L702 x H42 adjustable (20W): same bar on a taller adapter block (picture: short block at the middle)."""
from lib import grp
from products._g_common import box

SERIES = 'SM'
RIG = {"height": 25, "light": True, "aperture": {"y": 0, "r": 10}, "explode": {"emit": [0, 10, 0], "adapter": [0, -15, 0]}}
VARIANTS = {
    'SM141': dict(L=340, H=25, Hb=18, A=(100, 14)),
    'SM142': dict(L=678, H=25, Hb=18, A=(100, 14)),
    'SM144': dict(L=702, H=42, Hb=22, A=(85, 18), rig={"height": 42}),
}


def build(L=340, H=25, Hb=18, A=(100, 14), rig=None):
    W = 22
    body = box([L - 4, Hb - 1.5, W], [0, -(Hb - 1.5) / 2 - 1.5, 0], 'black')
    caps = [box([2, Hb, W], [s * (L / 2 - 1), -Hb / 2, 0], 'black') for s in (-1, 1)]
    opal = box([L - 4, 1.5, W - 1.0], [0, -0.75, 0], 'opal')
    ah = H - Hb
    ad = box([A[0], ah, A[1]], [0, -Hb - ah / 2, 0], 'black')
    return [body] + caps + grp([opal], 'emit') + grp([ad], 'adapter')
