"""SIMON Classic 20 mm magnetic track spotlights on a stem, black, 2-CCT.
SM158 D36 x L90 x H125 (7W), SM159 D48 x L150 x H185 (12W), SM160 D58 x L155 x H205 (18W).
Picture: long thin track adapter on top, round stem down to the back of a plain round head, head angled about 45 deg,
lens recessed in the open end. Modelled turned over (adapter at the bottom, head pointing up)."""
from lib import grp, lathe
from products._g_common import box, head, rot, shift, flip, ymax, ymin

SERIES = 'SM'
RIG = {"height": 125, "light": True, "aperture": {"y": -8, "r": 15}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {
    'SM158': dict(D=36, L=90, H=125, sr=4.0, rig={"height": 125, "aperture": {"y": -8, "r": 15}}),
    'SM159': dict(D=48, L=150, H=185, sr=5.0, rig={"height": 185, "aperture": {"y": -10, "r": 21}}),
    'SM160': dict(D=58, L=155, H=205, sr=5.5, rig={"height": 205, "aperture": {"y": -12, "r": 26}}),
}


def spot(D, L, H, sr, adapter, tilt=45.0, rec=None, D_back=None, L_back=0.0, collar=None):
    """Installed orientation (adapter on top), then turned over. adapter = (length, height, width)."""
    import math
    r = D / 2
    hb, lens = head(D, L, rec or 0.2 * D, D_back=D_back, L_back=L_back)
    hp = hb + [lens]
    # head axis +y; stem meets the head side 0.2 L from the back. Put that point at the origin, axis pointing down-sideways
    rb = (D_back / 2) if D_back else r
    shift(hp, [rb, -0.2 * L, 0])
    rot(hp, tilt - 180, [0, 0, 1])
    low = ymin(hp)
    top = H + low                                     # adapter top so the total height is H
    al, ah, aw = adapter
    ad = box([al, ah, aw], [0, top - ah / 2, 0], 'black')
    parts = [ad]
    y_st = top - ah
    if collar:
        cr, ch = collar
        parts.append(lathe([(0, y_st), (cr, y_st), (cr, y_st - ch), (0, y_st - ch)], 'black', seg=32)); y_st -= ch
    parts.append(lathe([(0, y_st), (sr, y_st), (sr, -0.35 * D), (0, -0.35 * D)], 'black', seg=24))
    parts += hp
    grp([ad], 'adapter'); grp([lens], 'emit')
    flip(parts); shift(parts, [0, -ymax(parts), 0])
    return parts


def build(D=36, L=90, H=125, sr=4.0, rig=None):
    return spot(D, L, H, sr, (100, 12, 20))
