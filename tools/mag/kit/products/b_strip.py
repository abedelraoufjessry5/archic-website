"""MG19: connection strip with six square clips; the picture shows two strips."""
from products.b_acc import *

SERIES = 'MG'
RIG = {"height": 3, "light": False, "aperture": {"y": 0, "r": 5}, "explode": {}}
VARIANTS = {'MG19': dict()}


def build():
    L, W = 90, 10; p = []
    for z, dx in ((-9, 6), (9, -6)):
        p.append(rbox([L, 1.0, W], [dx, -2.0, z], 'alu'))
        for i in range(6):
            p.append(rbox([5, 1.5, 5], [dx - L / 2 + L * (i + 0.5) / 6, -0.75, z], 'black'))
    return p
