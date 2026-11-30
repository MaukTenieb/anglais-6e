# Compare les styles calculés de deux séries (capture_det.py avec STYLES=1) ; échoue au premier écart.
# Usage : python3 tests/compare_styles.py AVANT APRES
import sys, os, json, re
A, B = sys.argv[1] + '/styles', sys.argv[2] + '/styles'; n = 0; bad = 0
for f in sorted(os.listdir(A)):
  a = json.load(open(os.path.join(A, f))); b = json.load(open(os.path.join(B, f)))
  for k in sorted(set(a) | set(b)):
    if k not in a or k not in b: bad += 1; print(f, k, 'élément absent d\'une série'); continue
    for p in a[k]:
      if p in ('--roll', '--dur'): continue  # mesures du téléprompteur faites en JS
      n += 1
      if p.startswith('background-position') and re.match(r'^[\d.]+% 0px$', str(a[k][p])) and re.match(r'^[\d.]+% 0px$', str(b[k].get(p))): continue  # pose du Mask, minutée en JS
      if a[k][p] != b[k].get(p):
        bad += 1
        if bad <= 40: print(f, k, p, repr(a[k][p]), '→', repr(b[k].get(p)))
print(f'styles comparés : {n}, écarts : {bad}'); sys.exit(1 if bad else 0)
