"""MS13: input module (connects the DC power supply with the track), 2 x 0.15 m wires 0.75 mm2. SIZE L17*H16*W6mm.
   Drawing: module 50 long, 8 high; black lead, then red and blue wire ends (picture).
MS14: connect module for all the track, SIZE L207XH16XW6mm. Drawing/picture: two modules joined by a black rod.
Model: module section W6 (SIZE) x H8 (drawing); overall MS14 length 207 (SIZE) with drawing proportions. Contacts on top."""
from lib import rbox, cyl, grp
SERIES = 'MS'
RIG = {"height": 8, "light": False, "aperture": {"y": 0, "r": 3}, "explode": {}}
VARIANTS = {'MS13': dict(kind='input'), 'MS14': dict(kind='link')}
MW, MH = 6.0, 8.0

def module(x0, L):
    p = [rbox([L, MH, MW], [x0 + L / 2, -MH / 2, 0], 'black')]
    for f in (0.2, 0.5, 0.8):
        p.append(cyl([x0 + L * f, -0.2, 0], [x0 + L * f, 0.15, 0], 1.0, 'steel', 12))
    return p

def build(kind='input'):
    if kind == 'input':
        Lm, Ls, Lw = 50.0, 120.0, 30.0          # 150 mm lead = black sheath + wire ends
        x0 = -(Lm + Ls + Lw) / 2
        p = module(x0, Lm)
        p.append(cyl([x0 + Lm, -MH / 2, 0], [x0 + Lm + Ls, -MH / 2, 0], 2.2, 'black', 12))
        p.append(cyl([x0 + Lm + Ls, -MH / 2, 1.0], [x0 + Lm + Ls + Lw, -MH / 2, 1.0], 0.9, 'red', 8))
        p.append(cyl([x0 + Lm + Ls, -MH / 2, -1.0], [x0 + Lm + Ls + Lw, -MH / 2, -1.0], 0.9, 'blue', 8))
        return p
    Lm, Lr = 57.0, 93.0
    x0 = -103.5
    return module(x0, Lm) + [cyl([x0 + Lm, -MH / 2, 0], [x0 + Lm + Lr, -MH / 2, 0], 2.2, 'black', 12)] + module(x0 + Lm + Lr, Lm)

from lib import MATS, mat
MATS.setdefault('blue', mat('wire_blue', (30, 60, 170), 0.5))
