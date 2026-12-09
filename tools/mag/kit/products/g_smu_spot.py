"""SIMON Ultra magnetic track spotlights on a stem, 24 deg, 2-CCT, black.
SMU12B D36 x 90 x H145 (7W), SMU53B D48 x 150 x H205 (12W).
Picture: compact box adapter on top, a short collar and round stem down to the back of a plain round head, head angled,
lens recessed in the open end. Adapter size from the picture proportions. Modelled turned over (head pointing up)."""
from products.g_sm_spot import spot

SERIES = 'SMU'
RIG = {"height": 145, "light": True, "aperture": {"y": -8, "r": 15}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {
    'SMU12B': dict(D=36, L=90, H=145, sr=4.5, rig={"height": 145, "aperture": {"y": -8, "r": 15}}),
    'SMU53B': dict(D=48, L=150, H=205, sr=5.5, rig={"height": 205, "aperture": {"y": -10, "r": 21}}),
}


def build(D=36, L=90, H=145, sr=4.5, rig=None):
    return spot(D, L, H, sr, (65, 26, 26), collar=(sr + 2.5, 8))
