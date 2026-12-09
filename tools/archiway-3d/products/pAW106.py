"""AW106 bell push: photos (all 4 finishes) show one face piece covering the whole plate (no split line, no visible button
outline), a line-drawn bell symbol a little below and left of centre, and the ARCH print bottom right.
The bell is lifted from the AW106WH photo (box 304,394 - 404,498 px, never redrawn); its colour and position are read from
each finish's own photo (DG print is very faint, so it stays at the WH position). Push travel / depth not visible -> plain."""
from products._a import rocker_plate, mark_at_photo, print_decal, grp
NAME = 'bell-push'
IDS = ['AW106DG', 'AW106WH', 'AW106GD', 'AW106BK']
RIG = {'height': 86, 'light': False, 'explode': {'button': [0, 0, 18]}}


def build(fin):
    bell, _ = print_decal('AW106WH', (304, 394, 404, 498), 'AW106' + fin, 'print_bell_' + fin)
    return rocker_plate(fin, group='button') + grp(bell + mark_at_photo(fin), 'button')
