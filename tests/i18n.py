# Textes de l'écran (js/i18n/fr.js, en.js, hu.js) : mêmes clés dans les trois langues, orthographe passée par Hunspell.
# Usage : HU_DIC=<dossier>/hu_HU python3 tests/i18n.py   (hunspell, hunspell-fr et hunspell-en-gb requis)
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = r"""
const L = {}; for (const l of ['fr', 'en', 'hu']) L[l] = (await import(process.argv[1] + '/js/i18n/' + l + '.js')).default;
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? flat(v, p + k + '.') : [[p + k, v]]);
const out = {};
for (const [l, d] of Object.entries(L)) out[l] = flat(d).map(([k, v]) => [k, typeof v === 'function' ? (v.length === 0 ? v() : v(...Array(v.length).fill('2'))) : v]).map(([k, v]) => [k, Array.isArray(v) ? v.join(' ') : String(v)]);
console.log(JSON.stringify(out));
"""
r = subprocess.run(['node', '--input-type=module', '-e', JS, ROOT], capture_output=True, text=True)
if r.returncode: print(r.stderr); sys.exit(1)
T = json.loads(r.stdout)
keys = {l: {k for k, _ in v} for l, v in T.items()}
bad = 0
for l in ('en', 'hu'):
  miss, extra = keys['fr'] - keys[l], keys[l] - keys['fr']
  print(f'clés {l} : {len(keys[l])} / {len(keys["fr"])}', 'manquantes', sorted(miss), 'en trop', sorted(extra))
  bad += len(miss) + len(extra)
# Noms propres des Masks et mots du jeu, exemptés du correcteur
SKIP = set('Unkle Maukie dogXim Dogxim Naphta Pên Ts ui Honey Buzzard Hátra Lövés Croisière Noire Aube Silent Pact Maiden Call Plague Justinian Poisoned Well Cadaver Synod Truce Grand Colonel Malika Auvergne Korhogo Fauna Mauk Tenieb Kokoro XP QCM Memory C7H5N3O6 Masks Mask Internet Archive Apache of Archive-on'.split()) | {"Ts'ui"}
# Abréviations des jours (Auj., Sze, Szo)
SKIP |= {'Auj', 'Sze', 'Szo'}
DIC = {'fr': 'fr', 'en': 'en_GB', 'hu': os.environ.get('HU_DIC', 'hu_HU')}
for l, items in T.items():
  words = sorted({w for _, v in items for w in re.findall(r"[^\W\d_]+(?:['’-][^\W\d_]+)*", v) if w not in SKIP and len(w) > 1})
  r = subprocess.run(['hunspell', '-d', DIC[l], '-i', 'utf-8', '-l'], input='\n'.join(words), capture_output=True, text=True)
  wrong = sorted(set(r.stdout.split()) - SKIP)
  print(f'{l} : {len(words)} mots examinés, refusés par Hunspell : {wrong}')
  if not words: bad += 1
  bad += len(wrong)
print('défauts', bad)
sys.exit(1 if bad else 0)
