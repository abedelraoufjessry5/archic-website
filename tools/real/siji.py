# Supplier studio photos (四季 folder) -> the site products they show. Matched by the supplier code in the Zoho name and by finish colour, checked by eye.
import json, os
from PIL import Image
D = '/mnt/user-data/uploads/四季 伊拉克206'
M = {
 'MB20168-2.jpg': ['B4_CM134B_black-wall-lamp-2-clear-heads'],
 'MB20267GD.png': ['B4_CM137G_gold-2-head-wall-lamp'],
 'MB22071W-40 BK.jpg': ['B4_CM129B_wave-crystal-fringe-wall-lamp-40-black'],
 'MB22071W-40.jpg': ['B4_CM129G_wave-crystal-fringe-wall-lamp-40-gold'],
 'MB23097-40.jpg': ['B4_CM038B_wall-lamp-led-bar-spot-40-black'],
 'MB3651 (9).JPG': ['B4_WM008B_wall-lamp-blade-disc-black'],
 'MB3651AB.jpg': ['B4_WM008G_wall-lamp-blade-disc-gold'],
 'MD20124-1.jpg': ['B4_PL004G_gold-bar-pendant-blue-half-moon-glass'],
 'MD20124-1清光.png': ['B4_PL005G_gold-bar-pendant-clear-half-moon-glass'],
 'MD20124-1金.jpg': ['B4_PL003G_gold-bar-pendant-amber-half-moon-glass'],
 'MD20168-120.jpg': ['B4_CM132B_black-linear-pendant-7-clear-heads-1200'],
 'MD20168-65BK(1).jpg': ['B4_CM131B_black-ring-pendant-8-clear-heads-d650'],
 'MD20168-85.jpg': ['B4_CM133B_black-ring-pendant-10-clear-heads-d850'],
 'MD20212-120.jpg': ['B4_CM041G_gold-linear-pendant-30-spot-stubs'],
 'MD20212-60.jpg': ['B4_CM040G_gold-ring-pendant-40-spot-stubs'],
 'MD20267B-16GD.png': ['B4_CM135G_gold-16-head-curved-arm-pendant'],
 'MD20267L-10GD.png': ['B4_CM136G_gold-10-head-linear-pendant'],
 'MD20310-1.jpg': ['B4_CM049G_free-curve-loop-pendant-small-gold', 'B4_CM050G_free-curve-loop-pendant-medium-gold', 'B4_CM051G_free-curve-loop-pendant-large-gold'],
 'MD22071H-S GBK.png': ['B4_CM128B_s-wave-crystal-fringe-pendant-120-black'],
 'MD22071H-S.jpg': ['B4_CM128G_s-wave-crystal-fringe-pendant-120-gold'],
 'MD22071W-60.jpg': ['B4_CM126B_wavy-ring-crystal-fringe-pendant-d60-black'],
 'MD22071W-80.jpg': ['B4_CM127G_wavy-ring-crystal-fringe-pendant-d80-gold', 'B4_CM126G_wavy-ring-crystal-fringe-pendant-d60-gold'],
 'MD22071W-80GBK.png': ['B4_CM127B_wavy-ring-crystal-fringe-pendant-d80-black'],
 'MD23097-80.jpg': ['B4_CM037B_ring-pendant-d80-three-spots-black'],
 'ML20212.jpg': ['B4_ML20212_black-floor-lamp-20-spot-stubs'],
 'ML22071F-40.jpg': ['B4_CM130G_round-crystal-fringe-floor-lamp-d40-gold'],
 'ML23097-1.jpg': ['B4_CM039B_floor-lamp-led-pole-two-spots-black'],
}
os.makedirs('views', exist_ok=True); man = {}
for f, slugs in M.items():
    im = Image.open(f'{D}/{f}'); im.draft('RGB', (2000, 2000)); im = im.convert('RGB'); im.thumbnail((1400, 1400), Image.LANCZOS)
    for s in slugs:
        os.makedirs(f'views/{s}', exist_ok=True); im.save(f'views/{s}/1.webp', 'WEBP', quality=84, method=6); man[s] = 1
json.dump(man, open('views/supplier.json', 'w'), indent=0)
print(len(man), 'supplier products with a real photo')
