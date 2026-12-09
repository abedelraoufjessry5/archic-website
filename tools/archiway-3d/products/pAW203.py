"""AW203 Universal socket with USB-A and USB-C (Zoho "multi socket 13A with A+C", KS60-055).
Traced from photos/AW203*.jpg: USB-A port, USB-C port and rocker on the top row, universal earth opening and two
universal line openings below, ARCH print bottom right. No neon in these photos."""
from way_lib import plate
from products._c import Ctx, socket_set

NAME = 'universal-socket-with-usb-a-and-usb-c'
IDS = ['AW203DG', 'AW203WH', 'AW203GD', 'AW203BK']
RIG = {'height': 86, 'light': False, 'explode': {'rocker': [0, 0, 18]}}

REF = 'AW203GD'
SPEC = [
    ('open', (195, 228, 289, 272), dict(core='buffer', rimw=0.55, brass='sample', brass_L=75, min_brass=0.15)),  # USB-A: shell + tongue
    ('open', (346, 226, 409, 253), dict(core='buffer', rimw=0.55, brass='sample', brass_L=75, min_brass=0.15)),  # USB-C
    ('rocker', (453, 205, 533, 325), {}),
    ('open', (278, 308, 336, 422), dict(core='buffer', rimw=0.5, brass_L=999, min_brass=0.3)),   # earth: only the dim brass bits that show
    ('open', (210, 437, 288, 496), dict(core='dark', brass=False)),
    ('open', (326, 437, 404, 496), dict(core='dark', brass=False)),
]


def build(fin):
    ref = Ctx(REF); own = Ctx('AW203' + fin)
    holes, parts, _ = socket_set(ref, own, SPEC)
    return plate(fin, holes=holes) + parts + own.mark()
