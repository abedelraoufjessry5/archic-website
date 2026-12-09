"""SIMON Ultra SMU22B magnetic decorative pendant track light 7W, D85 x 35 x 105 mm, 24 deg, black.
Picture: round disc head (D85, 35 thick) with grooves round its lower edge and a lens set in a reflector at the centre
of its face, an angled arm under it down to a knuckle and a small adapter block. Light face up, as pictured.
Arm, knuckle and block sizes from the picture proportions."""
from lib import grp, lathe, cyl
from products._g_common import box

SERIES = 'SMU'
RIG = {"height": 105, "light": True, "aperture": {"y": 0, "r": 17}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {'SMU22B': dict()}


def build():
    D, T, H = 85, 35, 105
    R = D / 2
    g = 1.2   # groove depth
    prof = [(0, -T), (R - 2, -T), (R, -T + 2), (R, -T + 7), (R - g, -T + 7.5), (R, -T + 8), (R, -T + 12),
            (R - g, -T + 12.5), (R, -T + 13), (R, -1.5), (R - 1.5, 0), (18, 0), (18, -1)]
    disc = lathe(prof, 'black', seg=96)
    refl = lathe([(18, -1), (10, -9), (0, -9.5)], 'grey', seg=48)
    lens = lathe([(0, -6.5), (9.5, -8.6)], 'lens', seg=48)
    # arm from under the disc (off-centre, as pictured) down to the knuckle above the adapter block
    ab_h, ab_l, ab_w = 18, 32, 26
    y_k = -H + ab_h + 8
    arm = cyl([R * 0.35, -T + 2, 0], [-R * 0.15, y_k, 0], 7, 'black', 20)
    knuckle = cyl([-R * 0.15, y_k, -12], [-R * 0.15, y_k, 12], 9, 'black', 24)
    block = box([ab_l, ab_h, ab_w], [-R * 0.15, -H + ab_h / 2, 0], 'black')
    return [disc, refl, arm, knuckle] + grp([lens], 'emit') + grp([block], 'adapter')
