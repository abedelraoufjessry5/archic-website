"""LF28/LF29/LF30: linear magnetic module, 34*65 section (picture: 34 high, 65 wide); 135 mm 10W (5 cells), 268 mm 20W (10 cells), 268 mm 12W opal 105°.
Light face up; on the back (bottom here): a round magnetic pad and a slotted end block (picture)."""
from lib import grp, rbox
from products._a_common import ycyl, FIN

SERIES = 'LF'
RIG = {"height": 38, "light": True, "aperture": {"y": 0, "r": 14}, "explode": {"emit": [0, 12, 0]}}
VARIANTS = {
    'LF28B': dict(L=135, cells=5, finish='black'), 'LF29B': dict(L=268, cells=10, finish='black'),
    'LF30B': dict(L=268, cells=0, finish='black'),
    'LF28GD': dict(L=135, cells=5, finish='gold'), 'LF29GD': dict(L=268, cells=10, finish='gold'),
    'LF30GD': dict(L=268, cells=0, finish='gold'),
}

def build(L=135, cells=5, finish='black'):
    f = FIN[finish]; W, H = 65.0, 34.0
    parts = [rbox([L, H, W], [0, -H / 2, 0], f)]
    emit = []
    if cells:
        pitch = (L - 4.0) / cells
        for i in range(cells):
            x = -L / 2 + 2.0 + pitch * (i + 0.5)
            parts.append(rbox([pitch - 1.6, 0.6, W - 4.0], [x, 0.05, 0], 'black_in'))
            emit.append(ycyl(0.2, 0.7, 3.5, 'led', 16, x=x))
    else:
        parts.append(rbox([L - 2.0, 0.6, W - 2.0], [0, 0.05, 0], f))
        emit.append(rbox([L - 3.0, 1.0, W - 8.0], [0, 0.6, 0], 'opal'))
    adapter = [ycyl(-H - 3.0, -H, 8.0, f, 32, x=-L * 0.25),                       # round pad
               rbox([10, 4.0, 20], [L / 2 - 5, -H - 2.0, 0], f),                    # end block with a slot
               rbox([10.2, 3.0, 4.0], [L / 2 - 5, -H - 2.5, 0], 'black_in')]
    return parts + grp(emit, 'emit') + grp(adapter, 'adapter')
