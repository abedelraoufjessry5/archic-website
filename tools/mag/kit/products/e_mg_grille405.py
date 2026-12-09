"""MG26 / MG109 / MG165: 35 mm magnetic grille linear, 30W, L405*W34*H50.5 (MG Magnet Light p5 row 88-89).
Drawing: body 405 long, 50.5 high, 15 cells in 3 groups of 5 in a band at the light face, short adapter (~95 mm) on the back."""
from lib import rbox, grp
from products._e_common import cells_row
SERIES = 'MG'
L, W, H = 405, 34, 50.5
AL, AW, AH = 95, 20, 8          # adapter: length from the drawing proportion, height from the drawing
RIG = {"height": H + AH, "light": True, "aperture": {"y": 0, "r": 15}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {'MG26': {}, 'MG109': {}, 'MG165': {}}

def build():
    body = [rbox([L, H, W], [0, -H / 2, 0], 'black')]
    cb, ce = [], []
    pitch = 25.0
    for g in (-1, 0, 1):                       # 3 groups of 5 cells
        b, e = cells_row(5, pitch, 20, 0.0, x0=g * 130.0)
        cb += b; ce += e
    ad = [rbox([AL, AH, AW], [0, -H - AH / 2, 0], 'black')]
    return body + cb + grp(ce, 'emit') + grp(ad, 'adapter')
