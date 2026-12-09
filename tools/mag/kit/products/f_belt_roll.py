"""MGU30B: flexible belt 28.5*3 mm, 20 m per roll (picture: black roll with a free end). Roll diameter worked out from
20 m x 3 mm wound on a small core (not given in the list)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 280, "light": False, "aperture": {"y": 0, "r": 14}, "explode": {}}
VARIANTS = {'MGU30B': {}}
def build():
    W, t, r0 = 28.5, 3.0, 4.0
    Ro = math.sqrt(20000 * t / math.pi + r0 * r0)
    roll = lathe([(r0, -W / 2), (Ro, -W / 2), (Ro, W / 2), (r0, W / 2), (r0, -W / 2)], 'black', seg=96)
    roll.apply_transform(trimesh.transformations.rotation_matrix(math.pi / 2, [1, 0, 0]))   # axis along z
    roll.apply_translation([0, -Ro, 0])
    tail = box(0, 160, -2 * Ro, -2 * Ro + t, -W / 2, W / 2, 'black')
    return [roll, tail]
