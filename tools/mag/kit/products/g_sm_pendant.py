"""SIMON Classic SM170 20 mm magnetic pendant anti-glare cylinder light 9W, D39 x 290 mm, black.
Picture: plain black cylinder hanging on a black cable, lens set deep inside the open bottom end (anti-glare).
Cylinder length from the picture proportions (about 3.75 x D); cable up to the 290 mm overall height.
The track end of the cable is not shown in the picture, so it is left out."""
from lib import grp, lathe, cyl
from products._g_common import head, shift

SERIES = 'SM'
RIG = {"height": 290, "light": True, "hang": True, "aperture": {"y": -290, "r": 16}, "explode": {"emit": [0, -12, 0]}}
VARIANTS = {'SM170': dict()}


def build():
    D, H = 39, 290
    L = round(3.75 * D)
    # head: open (light) end at the bottom y=-H, back end up
    hb, lens = head(D, L, 14)
    hp = hb + [lens]
    for p in hp: p.apply_scale([1, -1, 1]); p.invert()
    shift(hp, [0, -H + L, 0])
    yt = -H + L
    neck = lathe([(0, yt + 8), (4.5, yt + 8), (8, yt - 0.5), (0, yt - 0.5)], 'black', seg=32)   # short taper at the cable entry (picture)
    cable = cyl([0, yt + 7, 0], [0, 0, 0], 3.4, 'black', 12)
    grp([lens], 'emit')
    return [cable, neck] + hp
