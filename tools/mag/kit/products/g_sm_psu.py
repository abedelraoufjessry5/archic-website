"""SIMON Classic magnetic: SM179 2.4G dimmable driver and SM60 / SM61 / SM133 48V track power supplies.
Picture (shared look): black bar, a small cable block on the side at one end, black cable looping along the bar,
stripped wire ends (brown, blue, yellow-green). Size per code from the description (L x W x H)."""
from lib import grp, tv
from products._g_common import box, path

SERIES = 'SM'
RIG = {"height": 25, "light": False, "aperture": {"y": 0, "r": 11}, "explode": {"cable": [0, 0, 25]}}
VARIANTS = {
    'SM179': dict(L=265, W=22, H=25, rig={"height": 25}),
    'SM60': dict(L=245, W=48, H=29, rig={"height": 29}),
    'SM61': dict(L=300, W=22, H=25, rig={"height": 25}),
    'SM133': dict(L=380, W=22, H=25, rig={"height": 25}),
}


def build(L=265, W=22, H=25, rig=None):
    body = box([L, H, W], [0, -H / 2, 0], 'black')
    yc = -H / 2; z0 = W / 2
    gland = box([16, 12, 10], [-L / 2 + 22, yc, z0 + 5], 'black')
    # cable: out of the gland, along the bar, round the far end loop and back to the wire ends (as pictured)
    import math
    xu, zu, ru = L * 0.18, z0 + 46, 13.0           # U-turn of the loop (picture: about 2/3 along the bar)
    arcp = [(xu + ru * math.sin(math.radians(a)), yc - 10, zu - ru * math.cos(math.radians(a))) for a in range(0, 181, 30)]
    pts = [(-L / 2 + 22, yc, z0 + 10), (-L / 2 + 32, yc - 6, z0 + 24), (xu - 40, yc - 10, zu - ru)] + arcp + \
          [(-L / 2 + 30, yc - 6, zu + ru + 2), (-L / 2 + 5, yc - 4, zu + ru)]
    cable = path(pts, 2.6, 'black')
    end = pts[-1]
    wires = []
    for i, m in enumerate(('g_brown', 'g_blue', 'g_yg')):
        wires += path([end, (end[0] - 18, end[1] + 2 * (i - 1), end[2] - 4 + 4 * (i - 1))], 0.9, m, 6)
    return [body, gland] + grp(cable + wires, 'cable')
