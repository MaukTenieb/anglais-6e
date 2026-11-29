# Cherche, pour chaque nom concret, une image du domaine public sur Internet Archive.
# Priorité : étiquettes d'allumettes d'époque (Vintage Matchbox Labels, marque du domaine public),
# puis collections de musées en CC0. Exclut toute image générée par IA.
import json, re, sys, urllib.parse, urllib.request, io, os
from PIL import Image
WORDS = sys.argv[1].split(',')
OUT = sys.argv[2]
BAD = re.compile(r'(\bai\b|sora|midjourney|dall|stable.?diffusion|generated|\.7z|controller)', re.I)
def q(query, rows=12):
    u = 'https://archive.org/advancedsearch.php?' + urllib.parse.urlencode({'q': query, 'fl[]': ['identifier', 'title', 'licenseurl'], 'rows': rows, 'output': 'json'}, doseq=True)
    return json.load(urllib.request.urlopen(u, timeout=40))['response']['docs']
def files(ident):
    return json.load(urllib.request.urlopen(f'https://archive.org/metadata/{ident}/files', timeout=40))['result']
res = {}
for w in WORDS:
    found = None
    for query in [f'title:("{w}") AND title:(matchbox) AND mediatype:image', f'title:("{w}") AND mediatype:image AND licenseurl:*publicdomain*']:
        try: docs = q(query)
        except Exception as e: print('err', w, e); continue
        docs = [d for d in docs if not BAD.search(d['identifier'] + ' ' + d.get('title', '')) and re.search(r'\b' + re.escape(w) + r's?\b', d.get('title', ''), re.I) and 'publicdomain' in d.get('licenseurl', 'publicdomain')]
        docs.sort(key=lambda d: (not d['identifier'].startswith('mbp-'), len(d.get('title', ''))))
        for d in docs[:3]:
            try:
                fs = [f for f in files(d['identifier']) if re.search(r'\.(jpe?g|png)$', f['name'], re.I) and 'thumb' not in f['name'].lower()]
                if not fs: continue
                fs.sort(key=lambda f: -int(f.get('size', 0) or 0))
                url = f"https://archive.org/download/{d['identifier']}/{urllib.parse.quote(fs[0]['name'])}"
                im = Image.open(io.BytesIO(urllib.request.urlopen(url, timeout=60).read())).convert('RGB')
                im.thumbnail((360, 360))
                fn = re.sub(r'[^a-z0-9]+', '-', w.lower()).strip('-') + '.webp'
                im.save(os.path.join(OUT, fn), quality=78)
                found = {'f': fn, 'id': d['identifier'], 'title': d.get('title', ''), 'lic': d.get('licenseurl', ''), 'src': f"https://archive.org/details/{d['identifier']}"}
                break
            except Exception as e: print('dl', w, d['identifier'], e)
        if found: break
    print(w, '→', found and found['id'], flush=True)
    if found: res[w] = found
p = os.path.join(OUT, 'credits.json')
old = json.load(open(p)) if os.path.exists(p) else {}
old.update(res); json.dump(old, open(p, 'w'), ensure_ascii=False, indent=1)
