"""MGU37B / MGU38B: black cylinder holder D65*45 mm with a top disc and two slots for the belt (picture).
MGU38B (with the extra 250 g weight) shows a joint line round the lower part."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 45, "light": False, "aperture": {"y": 0, "r": 32}, "explode": {}}
VARIANTS = {'MGU37B': dict(seam=False), 'MGU38B': dict(seam=True)}
def build(seam=False):
    R = 32.5
    prof = [(0, -45), (R - 2, -45), (R, -43)]
    if seam: prof += [(R, -21), (R - 0.8, -20.5), (R, -20)]
    prof += [(R, -2), (R - 2, 0), (0, 0)]
    body = lathe(prof, 'black', seg=72)
    disc = cyl([0, -0.2, 0], [0, 0.5, 0], 20, 'black', 48)
    slots = []
    for z in (-3.5, 3.5):
        s = box(-13, 13, 0.2, 0.6, z - 1, z + 1, 'black_in')
        s.apply_transform(trimesh.transformations.rotation_matrix(math.radians(35), [0, 1, 0])); slots.append(s)
    return [body, disc] + slots
