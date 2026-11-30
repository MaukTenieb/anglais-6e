# Contrôle du hongrois : chaque forme du lexique (pluriel, accusatif) et chaque forme suffixée par js/hu.js
# passe par le correcteur Hunspell hu_HU de LibreOffice (https://github.com/LibreOffice/dictionaries/tree/master/hu_HU).
# Témoin : la même forme avec l'harmonie inverse doit être refusée, preuve que le contrôle distingue le juste du faux.
# Usage : HU_DIC=<dossier>/hu_HU python3 tests/hongrois.py   (hunspell requis)
import json, os, subprocess, sys
D = os.environ.get('HU_DIC', '/home/claude/dl/hu/hu_HU')
js = r"""
import { LEX, suffix, harmony } from './js/hu.js';
const K = ['ban', 'ba', 'bol', 'nak', 'rol', 'tol', 'nal', 'hoz', 'on'];
const out = { lex: [], gen: [], wrong: [] };
const swap = { ban: 'ben', ben: 'ban', ba: 'be', be: 'ba', ból: 'ből', ből: 'ból', nak: 'nek', nek: 'nak', ról: 'ről', ről: 'ról', tól: 'től', től: 'tól', nál: 'nél', nél: 'nál' };
for (const [w, , pl, acc] of LEX) {
  out.lex.push([w, w], [w, pl], [w, acc]);
  for (const k of K) {
    const f = suffix(w, k); out.gen.push([w, f, k]);
    const m = f.match(/(ban|ben|ba|be|ból|ből|nak|nek|ról|ről|tól|től|nál|nél)$/);
    if (m) out.wrong.push([w, f.slice(0, -m[1].length) + swap[m[1]], k]);
  }
}
console.log(JSON.stringify(out));
"""
data = json.loads(subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True, check=True).stdout)
def rejected(forms):
  r = subprocess.run(['hunspell', '-d', D, '-i', 'utf-8', '-l'], input='\n'.join(forms), capture_output=True, text=True)
  return set(r.stdout.split())
for name, rows in [('lexique', data['lex']), ('formes produites', data['gen'])]:
  bad = rejected([r[1] for r in rows]); badrows = [r for r in rows if r[1] in bad]
  print(f'{name} : {len(rows) - len(badrows)} / {len(rows)} acceptées', badrows[:30])
rows = data['wrong']; bad = rejected([r[1] for r in rows])
print(f'témoin, harmonie inversée : {len(bad & set(r[1] for r in rows))} / {len(rows)} refusées')
sys.exit(1 if any(r[1] in rejected([r[1] for r in data['gen']]) for r in data['gen']) else 0)
