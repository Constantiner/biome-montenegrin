# Development helper: merges explanation texts (id<TAB>text per line) into content/species/<biome>.json.
import json, sys
biome, path = sys.argv[1], sys.argv[2]
texts = {}
for line in open(path, encoding='utf-8'):
    line = line.rstrip('\n')
    if not line.strip() or line.startswith('#'):
        continue
    i, t = line.split('\t', 1)
    texts[i] = t.strip()
f = f'content/species/{biome}.json'
d = json.load(open(f, encoding='utf-8'))
ids = [s['id'] for s in d['species']]
missing = [i for i in ids if i not in texts]
extra = [i for i in texts if i not in ids]
for s in d['species']:
    if s['id'] in texts:
        s['explanation'] = texts[s['id']]
json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(biome, 'applied', len(texts), 'missing', missing, 'unknown', extra)
