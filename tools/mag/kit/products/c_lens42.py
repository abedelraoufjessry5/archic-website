"""MG page 3, rows 58-59: short spot bar with a row of 6 round lenses, for the 20 mm magnetic track, SIZE L132 x W22 x H42.
Picture/drawing: black body, end caps rounded on the light side, a recessed louvre band along the lower front, six round
lenses in a row on the light side, track adapter on top. Modelled light side up: lenses at y=0, body and adapter below."""
from lib import rbox, cyl, grp
from products._c_common import adapter, extrude_x, round_rect

SERIES = 'MG'
RIG = {"height": 52, "light": True, "aperture": {"y": 0, "r": 4}, "explode": {"emit": [0, 10, 0], "adapter": [0, -15, 0]}}
VARIANTS = {'MG76': dict(length=132), 'MG77': dict(length=132)}

def build(length=132, n=6):
    W, H, R = 22, 42, 9                       # W, H from SIZE; rounded light-side corners as the end caps show
    body = extrude_x(round_rect(W, -H, 0, r_top=R), length - 4, 'black')
    caps = [extrude_x(round_rect(W, -H, 0, r_top=R), 2, 'black', x0=s) for s in (-length / 2, length / 2 - 2)]
    band = rbox([length - 4, 12, 0.6], [0, -R - 5, -(W / 2 + 0.2)], 'black_in')     # louvre band on the pictured face
    pitch = (length - 16) / n; parts = [body, band] + caps; lenses = []
    for i in range(n):
        x = -(length - 16) / 2 + pitch * (i + 0.5)
        parts.append(cyl([x, -1.2, 0], [x, 0.15, 0], 4.6, 'black_in', 24))
        lenses.append(cyl([x, -0.6, 0], [x, 0.3, 0], 3.6, 'lens', 24))
    return parts + grp(lenses, 'emit') + grp([adapter(100, 10, 14, y_top=-H)], 'adapter')
