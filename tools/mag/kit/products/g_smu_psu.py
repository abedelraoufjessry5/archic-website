"""SIMON Ultra magnetic intelligent power supplies, 32 x 31 mm section, black (pictured dark grey).
SMU7B 100W L220, SMU24B 300W L422, SMU51B 2.4G smart 100W L220.
Picture: plain square-section bar in two parts: a shorter darker end section (about 0.35 of the length) and the
longer main section, with a joint line between them."""
from lib import grp
from products._g_common import box

SERIES = 'SMU'
RIG = {"height": 31, "light": False, "aperture": {"y": 0, "r": 15}, "explode": {"end": [-20, 0, 0]}}
VARIANTS = {'SMU7B': dict(L=220), 'SMU24B': dict(L=422), 'SMU51B': dict(L=220)}


def build(L=220):
    W, H = 32, 31
    Le = round(0.35 * L)
    gap = 0.8
    Lm = L - Le - gap
    main = box([Lm, H, W], [L / 2 - Lm / 2, -H / 2, 0], 'g_grey')
    end = box([Le, H - 0.6, W - 0.6], [-L / 2 + Le / 2, -H / 2, 0], 'black')
    core = box([gap + 0.4, H - 3, W - 3], [-L / 2 + Le + gap / 2, -H / 2, 0], 'black_in')
    return [main, core] + grp([end], 'end')
