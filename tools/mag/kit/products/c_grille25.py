"""MG page 3, rows 54-57: grille (cell) light for the 20 mm magnetic track, SIZE L x W22 x H25.
Picture/drawing: black bar, solid upper part, light side made of a row of square cells (10 on the 172 mm, 20 on the 341 mm),
each cell with a small LED lens, the cells open to the sides as the picture shows; track adapter (about 100 mm) on top.
Drawing proportions: cell row about 41 % of the height. Modelled light side up: cells on top (y=0), body and adapter below."""
from lib import rbox, grp
from products._c_common import adapter

SERIES = 'MG'
RIG = {"height": 34, "light": True, "aperture": {"y": -6, "r": 7}, "explode": {"emit": [0, 10, 0], "adapter": [0, -15, 0]}}
VARIANTS = {c: dict(length=L, n=n) for L, n, cs in ((172, 10, ('MG37', 'MG96', 'MG151')),
                                                    (341, 20, ('MG38', 'MG97', 'MG152'))) for c in cs}

def build(length=172, n=10):
    W, H, Hc, e, f = 22, 25, 10, 2.5, 1.6         # W, H from SIZE; cell row depth, end wall, fin thickness (drawing)
    body = rbox([length, H - Hc, W], [0, -Hc - (H - Hc) / 2, 0], 'black')
    inner = length - 2 * e; pitch = inner / n
    fins = [rbox([e, Hc, W], [s * (length / 2 - e / 2), -Hc / 2, 0], 'black') for s in (-1, 1)]
    fins += [rbox([f, Hc, W], [-inner / 2 + pitch * i, -Hc / 2, 0], 'black') for i in range(1, n)]
    rails = [rbox([inner, 1.5, 1.5], [0, -0.75, s * (W / 2 - 0.75)], 'black') for s in (-1, 1)]   # drawing: cells closed at the light edge
    floor = rbox([inner, 1.0, W], [0, -Hc + 0.5, 0], 'black_in')
    lenses = [rbox([pitch - f - 3, 2.5, W - 10], [-inner / 2 + pitch * (i + 0.5), -Hc + 2.25, 0], 'lens') for i in range(n)]
    return [body, floor] + fins + rails + grp(lenses, 'emit') + grp([adapter(100, 9, 14, y_top=-H)], 'adapter')
