"""AW502 Mounting frame, double — traced from photos/AW502.jpg like AW501 (frame outline, wide opening with its
protective cover, 4 corner eyelets, 2 side slots, edge notches). SIZE: not measurable; height set to 86 mm like
AW501 (assumed), width from the photo's own width:height of the black frame (625 x 370 px -> 1.689 -> 145.3 mm)."""
from products.pAW501 import build as _b
NAME = 'mounting-frame-double'
IDS = ['AW502']
RIG = {'height': 86, 'light': False, 'explode': {'cover': [0, 0, 14]}}
def build(fin):
    return _b(fin, pid='AW502', w=None)
