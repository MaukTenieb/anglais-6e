# Chapitres du parcours français → hongrois : chaque forme hongroise produite passe Hunspell hu_HU,
# chaque fausse forme proposée en distracteur (pluriel, accusatif, suffixe) en sort refusée.
# Usage : HU_DIC=<dossier>/hu_HU python3 tests/chapitres_hu.py
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = r"""
const { make, rngFrom } = await import(process.argv[1] + '/js/gen.js');
const { CHAPTERS } = await import(process.argv[1] + '/js/data.js');
const { ALL_FAKES } = await import(process.argv[1] + '/js/hu-gen.js');
const good = new Set(), fake = new Set(); let n = 0;
for (const c of CHAPTERS.filter(c => c.p === 'fr-hu')) {
  for (const [hu] of c.ex) good.add(hu);
  for (let k = 0; k < 3000; k++) { const it = make(c.id, rngFrom(k * 7919 + c.id.charCodeAt(2)), 1 + k % 3); if (!it) continue; n++;
    if (it.say) good.add(it.say);
    if (it.ty === 'pairs') it.pairs.forEach(p => good.add(p[0])); else if (it.key.indexOf('hu1.fam') !== 0) it.ans.forEach(a => good.add(a));
    if (it.ty === 'choice' && /^hu1\.(ban|hoz)/.test(it.key)) it.opts.filter(o => o !== it.ans[0]).forEach(o => fake.add(o));
  }
}
ALL_FAKES().forEach(f => fake.add(f));
console.log(JSON.stringify({ n, good: [...good], fake: [...fake] }));
"""
r = subprocess.run(['node', '--input-type=module', '-e', JS, ROOT], capture_output=True, text=True)
if r.returncode: print(r.stderr); sys.exit(1)
d = json.loads(r.stdout)
D = os.environ.get('HU_DIC', 'hu_HU')
spell = lambda ws: set(subprocess.run(['hunspell', '-d', D, '-i', 'utf-8', '-l'], input='\n'.join(ws), capture_output=True, text=True).stdout.split())
SKIP = {'Ø', 'Péter', 'Anna'}
words = sorted({w for s in d['good'] for w in re.findall(r'[^\W\d_]+', s) if w not in SKIP})
bad = sorted(spell(words))
fakes = sorted({f for f in d['fake'] if ' ' not in f and f != 'Ø'})
ok_fake = sorted(set(fakes) - spell(fakes))
print(f'exercices produits : {d["n"]}')
print(f'mots hongrois des réponses, phrases et exemples : {len(words)}, refusés par Hunspell : {bad}')
print(f'fausses formes proposées : {len(fakes)}, acceptées par Hunspell (à retirer) : {ok_fake}')
bad_n = len(bad) + len(ok_fake) + (0 if words and fakes else 1)
print('défauts', bad_n); sys.exit(1 if bad_n else 0)
