"""LF12/LF13 suspender. Black: adjustable suspender (iron), thin rod with an end sleeve; gold: plain aluminium rod (picture)."""
from products._a_common import ycyl, FIN

SERIES = 'LF'
RIG = {"height": 250, "light": False, "hang": True, "aperture": {"y": -250, "r": 3}, "explode": {}}
VARIANTS = {
    'LF12B': dict(L=250, r=3.0, sleeve=True, finish='black', rig={"height": 250, "aperture": {"y": -250, "r": 3}}),
    'LF13B': dict(L=500, r=3.0, sleeve=True, finish='black', rig={"height": 500, "aperture": {"y": -500, "r": 3}}),
    'LF12GD': dict(L=250, r=10.0, sleeve=False, finish='gold', rig={"height": 250, "aperture": {"y": -250, "r": 10}}),
    'LF13GD': dict(L=500, r=10.0, sleeve=False, finish='gold', rig={"height": 500, "aperture": {"y": -500, "r": 10}}),
}

def build(L=250, r=3.0, sleeve=False, finish='black', rig=None):
    parts = [ycyl(-L, 0, r, FIN[finish], 24)]
    if sleeve: parts.append(ycyl(-L, -L + 12, r + 1.2, FIN[finish], 24))
    return parts
