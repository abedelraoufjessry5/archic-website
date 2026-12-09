"""AW304 TV + telephone socket: same plate, F connector and shutter as AW303 (positions re-checked on the AW304 photos:
round opening x -12.0..-12.4, square opening edges within 1 px); the shutter's embossed symbol is a telephone,
taken from each AW304 photo."""
from products.pAW303 import socket
NAME = 'tv-telephone-socket'
IDS = ['AW304DG', 'AW304WH', 'AW304GD', 'AW304BK']
RIG = {'height': 86, 'light': False, 'explode': {'module': [0, 0, 14], 'connector': [0, 0, 18]}}
def build(fin):
    return socket('AW304' + fin, fin)
