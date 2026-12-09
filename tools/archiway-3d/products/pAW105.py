"""AW105 switch with indicator, marked 45A (Zoho "45A GRID SWITCH"). Photos (all 4 finishes): one face piece covering the whole
plate (no split line), a deep-red rectangular indicator window near the top centre with a thin dark edge, the print "45A"
below it and the ARCH print bottom right.
Measured (px, WH/GD photos): window x 330.5..388, y 225.7..244.7 -> 9.3 x 3.05 mm, centre (-0.1, 18.9) mm; "45A" lifted
from the AW105WH photo (box 316,470 - 390,505), its colour and position read from each finish's own photo.
Not visible -> plain: lens depth (flush with the face), window corner radius ~0.45 mm (2-3 px)."""
from products._a import rocker_plate, mark_at_photo, print_decal, ppx, rrect, slab, grp, RK_T
from shapely.affinity import translate
NAME = 'indicator-switch-45a'
IDS = ['AW105DG', 'AW105WH', 'AW105GD', 'AW105BK']
RIG = {'height': 86, 'light': False, 'explode': {'rocker': [0, 0, 18]}}

WX0, WX1, WY0, WY1 = 330.5, 388.0, 225.7, 244.7      # indicator window, px


def build(fin):
    (x0, y1), (x1, y0) = ppx(WX0, WY0), ppx(WX1, WY1)
    win = translate(rrect(x1 - x0, y1 - y0, 0.45), (x0 + x1) / 2, (y0 + y1) / 2)
    lens = win.buffer(-0.2)
    parts = rocker_plate(fin, holes=[win])
    rk = [slab(win, -RK_T, -0.3, 'way_dark'), slab(lens, -RK_T, -0.05, 'a_lens')]
    txt, _ = print_decal('AW105WH', (316, 470, 390, 505), 'AW105' + fin, 'print_45A_' + fin)
    return parts + grp(rk + txt + mark_at_photo(fin), 'rocker')
