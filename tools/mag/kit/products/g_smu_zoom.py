"""SIMON Ultra SMU54B magnetic zoomable track spotlight 7W, D43 x 125 x H185, 15-50 deg, black.
Picture: compact box adapter, collar and stem to the back of the head; the head has a narrower back section and a
wider front section (D43) with the lens recessed in the open end. Back section size from the picture proportions."""
from products.g_sm_spot import spot

SERIES = 'SMU'
RIG = {"height": 185, "light": True, "aperture": {"y": -9, "r": 18}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {'SMU54B': dict()}


def build():
    return spot(43, 125, 185, 5.0, (65, 26, 26), collar=(7.5, 8), D_back=34, L_back=55)
