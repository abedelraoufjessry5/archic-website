"""LF31: magnetic module Ф100*150, 4W 110°: clear glass globe Ф100 with a frosted inner ball, collar and adapter (picture).
Light face up: globe on top, adapter at the bottom."""
import trimesh
from trimesh.visual.material import PBRMaterial
from lib import grp, lathe, ball, tv
from products._a_common import ycyl, window, FIN

SERIES = 'LF'
RIG = {"height": 150, "light": True, "aperture": {"y": 0, "r": 50}, "explode": {"emit": [0, 20, 0]}}
VARIANTS = {'LF31B': dict(finish='black'), 'LF31GD': dict(finish='gold')}
GLASS = PBRMaterial(name='glass_clear', baseColorFactor=[0.9, 0.92, 0.94, 0.28], roughnessFactor=0.05, alphaMode='BLEND', doubleSided=True)

def build(finish='black'):
    f = FIN[finish]
    g = trimesh.creation.icosphere(subdivisions=3, radius=50.0); g.apply_translation([0, -50, 0])
    g.visual = trimesh.visual.TextureVisuals(material=GLASS)
    inner = ball([0, -50, 0], 35.0, 'opal')
    body = [lathe([(0, -96), (18, -96), (24, -104), (24, -108), (15, -110), (0, -110)], f, 48),    # collar under the globe
            ycyl(-150, -110, 15.0, f, 40), window(15.0, -128, 10, 14, 0)]                     # adapter with window
    return body + [g] + grp([inner], 'emit')
