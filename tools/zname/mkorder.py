# Mixed order for the Simon products that have photos (they sit first in every list): the best-photographed first,
# one kind after another, so a list never opens on ten floodlights in a row. Writes simon_order.json (ids in order).
import json, re
items = json.load(open('simon/simon_items.json')); cms = json.load(open('zname/simon_photos.json'))
FAM = [('FL30', 'FL30'), ('FL52', 'FL52'), ('HB32C', 'HB32C'), ('HB32', 'HB32'), ('SFL39', 'SFL39'), ('Valor LED DL', 'Valor'), ('CP20', 'CP20'), ('CP35', 'CP35'), ('CP36', 'CP36'),
       ('CD20', 'CD20'), ('CD30S', 'CD30S'), ('KC1 Module', 'KC1M'), ('KC1', 'KC1F'), ('frame KC1', 'KC1F'), ('SMB65C', 'MCB'), ('CS20A', 'CS20A'), ('CS20', 'CS20'), ('CH22', 'CH22'),
       ('PL22E', 'PL22E'), ('T5 batten', 'T5'), ('G9', 'G9'), ('A60', 'A60'), ('RS20', 'RS20'), ('I7', 'i7'), ('Simpad', 'Simpad'), ('Detector', 'sensor'), ('Sensor', 'sensor'),
       ('Remote', 'remote'), ('lock', 'lock'), ('curtain', 'curtain'), ('doorphone', 'door'), ('RGB', 'rgb')]
def fam(n):
    for k, f in FAM:
        if k.lower() in n.lower(): return f
    return n.split()[1]
def base(i): return re.sub(r'([WB])[346](-\d+)?$', r'\1', i.replace('SIMON-', ''))
BUCKETS = ['Downlights & spots', 'Smart home', 'Wiring devices & protection', 'Floodlights & outdoor', 'LED strips, T5 & panels', 'Lamps, frames & holders', 'Track lights']
rows = [dict(id=it['id'], g=it['g'], f=fam(it['n']['en']), b=base(it['id']), real=cms[it['id']]['real'], k=k) for k, it in enumerate(items) if it['id'] in cms]
# each family: its lead pieces (one per product, best photographed first), then the other colour temperatures
fams = {}
for r in rows: fams.setdefault(r['f'], []).append(r)
FQ = {}
for f, l in fams.items():
    seen, lead, rest = set(), [], []
    for r in sorted(l, key=lambda r: (-r['real'], r['k'])):
        (rest if r['b'] in seen else lead).append(r); seen.add(r['b'])
    FQ[f] = dict(q=lead + rest, best=max(r['real'] for r in l), k=min(r['k'] for r in l), g=l[0]['g'])
# passes: every family gives one piece per pass; inside a pass the kinds take turns (spot, smart, breaker, flood...)
order = []
while any(v['q'] for v in FQ.values()):
    per = {g: [f for f, v in sorted(FQ.items(), key=lambda kv: (-kv[1]['best'], kv[1]['k'])) if v['q'] and v['g'] == g] for g in BUCKETS}
    while any(per.values()):
        for g in BUCKETS:
            if per[g]: order.append(FQ[per[g].pop(0)]['q'].pop(0))
assert len(order) == len(rows)
json.dump([r['id'] for r in order], open('zname/simon_order.json', 'w'), indent=0)
for i, r in enumerate(order[:30]): print(i + 1, r['id'], r['f'], r['real'])
print(len(order))
