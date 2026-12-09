"""MGU39B: ring fixed in the ceiling to hold the belt or as a feeder, D86*40 mm, cut-out D75: flange, round body,
side spring clips (picture)."""
from products._f_util import *
from lib import helix
SERIES = 'MGU'
RIG = {"height": 40, "light": False, "aperture": {"y": -40, "r": 43}, "explode": {"clips": [0, 10, 0]}}
VARIANTS = {'MGU39B': {}}
def build():
    fl = lathe([(9, -40), (43, -40), (43, -36), (9, -36), (9, -40)], 'black', seg=72)
    body = lathe([(9, -36), (36, -36), (36, -6), (9, -6), (9, -36)], 'black', seg=72)
    clips = []
    for s in (-1, 1):
        clips.append(box(s * 30 - 2, s * 30 + 2, -6, 0, -6, 6, 'black'))
        clips.append(box(min(s * 30, s * 47), max(s * 30, s * 47), -3, 0, -3, 3, 'black'))
        clips += helix([s * 33, -10, 0], [0, 1, 0], 2.2, 8, 5, 0.45, 'steel')
    return [fl, body] + grp(clips, 'clips')
