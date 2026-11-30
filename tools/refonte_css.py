# Réécrit css/app.css en sections : base, puis un bloc @media par condition (formats en fin).
# La cascade d'origine reste exacte : quand une règle change de place devant une règle
# concurrente (même propriété, sélecteurs compatibles, médias simultanés, même importance,
# même spécificité), sa déclaration est recopiée dans la section concernée, à son rang d'origine.
# Usage : python3 tools/refonte_css.py ENTREE SORTIE
import sys, re, itertools, tinycss2

SRC, DST = sys.argv[1], sys.argv[2]
sheet = tinycss2.parse_stylesheet(open(SRC).read(), skip_comments=False, skip_whitespace=True)

def ser(x): return tinycss2.serialize(x).strip()
def norm_media(q):
  q = re.sub(r'\s+', ' ', q.strip())
  parts = [p.strip() for p in q.split(',')]
  out = []
  for p in parts:
    if p.startswith('not '): out.append(p); continue
    fs = sorted(re.findall(r'\([^()]*\)', p), key=lambda f: (0 if 'orientation' in f else 1, f))
    out.append(' and '.join(fs) if ' and ' in p or len(fs) == 1 else p)
  return ', '.join(out)

# ---------- aplatissement ----------
items = []   # dict(media, sel, decls[(name, value, imp)], idx, comment)
other = []   # @font-face, @keyframes : (kind, texte)
pending = []
def clean_comment(c):
  t = c.strip()
  t = re.sub(r'^Jury \d+\s*(:\s*)?', '', t)
  t = re.sub(r'^=+\s*(Second|Troisième)? ?pass(age|e) (du )?jury\s*(:\s*)?', '', t, flags=re.I)
  t = t.strip(' =')
  return t or None
def decls_of(content):
  out = []
  for d in tinycss2.parse_blocks_contents(content, skip_comments=True, skip_whitespace=True):
    if d.type == 'declaration':
      out.append((d.lower_name, ser(d.value), d.important))
    elif d.type == 'error': raise SystemExit('déclaration illisible : ' + repr(d))
    else: raise SystemExit('règle imbriquée inattendue')
  return out
def walk(rules, media):
  global pending
  for r in rules:
    if r.type == 'comment':
      c = clean_comment(r.value)
      if c: pending.append(c)
    elif r.type == 'qualified-rule':
      items.append(dict(media=media, sel=re.sub(r'\s+', ' ', ser(r.prelude)), decls=decls_of(r.content), idx=len(items), comment=' ; '.join(pending) or None))
      pending = []
    elif r.type == 'at-rule' and r.at_keyword == 'media':
      if media: raise SystemExit('@media imbriqué')
      walk(tinycss2.parse_blocks_contents(r.content, skip_comments=False, skip_whitespace=True), norm_media(ser(r.prelude)))
    elif r.type == 'at-rule':
      other.append((r.at_keyword, r.serialize().strip(), ' ; '.join(pending) or None)); pending = []
    else: raise SystemExit('inattendu : ' + r.type)
walk(sheet, None)

# ---------- médias ----------
ENVS = []
for w in [320, 360, 390, 414, 480, 520, 559, 560, 561, 599, 600, 601, 640, 700, 768, 844, 899, 900, 901, 999, 1000, 1024, 1280, 1366, 1920]:
  for h in [320, 360, 390, 480, 519, 520, 521, 559, 560, 561, 599, 600, 639, 640, 700, 768, 800, 819, 820, 821, 844, 900, 1080]:
    for touch in (0, 1):
      for rm in (0, 1): ENVS.append(dict(width=w, height=h, touch=touch, rm=rm))
def feat(f, e):
  m = re.fullmatch(r'\(\s*([a-z-]+)\s*:\s*([a-z0-9-]+)\s*\)', f.strip())
  if not m: raise SystemExit('requête inconnue : ' + f)
  k, v = m.groups()
  num = lambda: int(v.replace('px', ''))
  if k == 'min-width': return e['width'] >= num()
  if k == 'max-width': return e['width'] <= num()
  if k == 'min-height': return e['height'] >= num()
  if k == 'max-height': return e['height'] <= num()
  if k == 'orientation': return (e['height'] >= e['width']) == (v == 'portrait')
  if k == 'hover': return (v == 'none') == bool(e['touch'])
  if k == 'pointer': return (v == 'coarse') == bool(e['touch'])
  if k == 'prefers-reduced-motion': return (v == 'reduce') == bool(e['rm'])
  raise SystemExit('trait inconnu : ' + k)
def query(q, e):
  q = q.strip()
  if q.startswith('not '):
    inner = q[4:].strip()
    if inner.startswith('(') and inner.endswith(')') and inner.count('(') > 1: inner = inner[1:-1]
    return not query(inner, e)
  return all(feat(f, e) for f in re.findall(r'\([^()]*\)', q))
def mlist(m, e): return True if m is None else any(query(p, e) for p in split_top(m))
def split_top(m):
  out, depth, cur = [], 0, ''
  for ch in m:
    if ch == '(': depth += 1
    if ch == ')': depth -= 1
    if ch == ',' and depth == 0: out.append(cur); cur = ''
    else: cur += ch
  out.append(cur); return [x.strip() for x in out]
_co = {}
def comatch(a, b):
  k = (a, b)
  if k not in _co: _co[k] = any(mlist(a, e) and mlist(b, e) for e in ENVS)
  return _co[k]

# ---------- sélecteurs ----------
def split_list(sel):
  out, depth, cur = [], 0, ''
  for ch in sel:
    if ch in '([': depth += 1
    if ch in ')]': depth -= 1
    if ch == ',' and depth == 0: out.append(cur.strip()); cur = ''
    else: cur += ch
  out.append(cur.strip()); return out
def strip_fn(s, fn):
  # remplace chaque fn(...) par un repère et renvoie les arguments
  args = []; out = ''; i = 0
  while i < len(s):
    m = re.match(r':' + fn + r'\(', s[i:])
    if m:
      j = i + len(m.group(0)); depth = 1; k = j
      while depth:
        if s[k] == '(': depth += 1
        if s[k] == ')': depth -= 1
        k += 1
      args.append(s[j:k-1]); out += '\x00'; i = k
    else: out += s[i]; i += 1
  return out, args
def spec(s):
  a = b = c = 0
  for fn, mode in (('where', 'zero'), ('is', 'max'), ('not', 'max'), ('has', 'max')):
    s, args = strip_fn(s, fn)
    for arg in args:
      if mode == 'max':
        sa = max(spec(x) for x in split_list(arg)); a += sa[0]; b += sa[1]; c += sa[2]
  s = re.sub(r'\[[^\]]*\]', lambda m: (' .attr '), s)
  a += len(re.findall(r'#[\w-]+', s))
  b += len(re.findall(r'\.[\w-]+', s)) + len(re.findall(r'(?<!:):(?!:)[\w-]+', s))
  c += len(re.findall(r'::[\w-]+', s)) + len(re.findall(r'(?:^|[\s>+~(])([a-zA-Z][\w-]*)', s))
  return (a, b, c)
def last_compound(s):
  s, _ = strip_fn(s, 'has'); s, _ = strip_fn(s, 'not'); s, _ = strip_fn(s, 'where')
  s2, isargs = strip_fn(s, 'is')
  parts = re.split(r'\s*[\s>+~]\s*', s2.strip())
  comp = parts[-1]
  pe = re.findall(r'::?(before|after|placeholder|selection|marker|-webkit-[\w-]+|backdrop|first-letter|first-line)', comp)
  classes = set(re.findall(r'\.([\w-]+)', comp)); ids = set(re.findall(r'#([\w-]+)', comp))
  tag = re.match(r'^([a-zA-Z][\w-]*)', comp); tag = tag.group(1).lower() if tag else None
  if '\x00' in comp:  # :is(...) final : on reste prudent
    classes = set(); ids = set(); tag = None
  return (pe[0] if pe else None, classes, ids, tag)
def overlap1(x, y):
  px, cx, ix, tx = last_compound(x); py, cy, iy, ty = last_compound(y)
  if px != py: return False
  if tx and ty and tx != ty: return False
  if ix and iy and ix != iy: return False
  if cx and cy and not (cx & cy): return False
  return True

# ---------- propriétés ----------
SH = {'inset': {'top', 'right', 'bottom', 'left'}, 'gap': {'row-gap', 'column-gap'}, 'font': {'line-height'},
      'place-items': {'align-items', 'justify-items'}, 'place-content': {'align-content', 'justify-content'},
      'place-self': {'align-self', 'justify-self'}, 'flex-flow': {'flex-direction', 'flex-wrap'},
      'grid-area': {'grid-row', 'grid-column', 'grid-row-start', 'grid-row-end', 'grid-column-start', 'grid-column-end'},
      'grid': {'grid-template-columns', 'grid-template-rows', 'grid-template-areas', 'grid-auto-flow', 'grid-auto-rows', 'grid-auto-columns'},
      'grid-template': {'grid-template-columns', 'grid-template-rows', 'grid-template-areas'},
      'overflow': {'overflow-x', 'overflow-y'}, 'mask': {'-webkit-mask', '-webkit-mask-image', 'mask-image'},
      'all': None}
def pconf(p, q):
  if p == q or p.startswith(q + '-') or q.startswith(p + '-'): return True
  for k, v in SH.items():
    if v is None and (p == k or q == k): return True
    if v and ((p == k and q in v) or (q == k and p in v)): return True
  if p.lstrip('-').replace('webkit-', '') == q.lstrip('-').replace('webkit-', ''): return True
  return False

def conflict(X, M):
  """déclarations de X en concurrence avec M (X d'origine après M, et X passerait devant)"""
  if not comatch(X['media'], M['media']): return []
  pairs = [(sx, sm) for sx in split_list(X['sel']) for sm in split_list(M['sel']) if overlap1(sx, sm) and spec(sx) == spec(sm)]
  if not pairs: return []
  out = []
  for (n, v, imp) in X['decls']:
    if any(pconf(n, n2) and imp == imp2 for (n2, v2, imp2) in M['decls']): out.append((n, v, imp))
  return out

# ---------- sections ----------
FORMATS = [norm_media(x) for x in ['(orientation: portrait) and (max-width: 600px)', '(orientation: landscape) and (max-height: 560px)', '(min-width: 1000px) and (min-height: 640px)']]
NAMES = {None: 'Base, tous formats', FORMATS[0]: 'Téléphone en portrait', FORMATS[1]: 'Téléphone en paysage', FORMATS[2]: 'Ordinateur',
         '(prefers-reduced-motion: reduce)': 'Mouvement réduit', '(hover: hover) and (pointer: fine)': 'Souris', '(hover: none), (pointer: coarse)': 'Écran tactile'}
medias = []
for it in items:
  if it['media'] not in medias: medias.append(it['media'])
def rank(m):
  if m is None: return (0, 0)
  if m in FORMATS: return (2, FORMATS.index(m))
  if m in ('(hover: hover) and (pointer: fine)', '(hover: none), (pointer: coarse)'): return (3, 0 if 'fine' in m else 1)
  if 'reduced-motion' in m: return (4, 0)
  ORDER = ['(orientation: portrait)', '(orientation: landscape)', '(max-width: 600px)', '(min-width: 600px)', '(min-width: 601px), (orientation: landscape)',
           '(min-width: 700px)', '(min-width: 901px)', '(min-width: 1000px)', '(min-height: 640px) and (min-width: 900px)', '(min-height: 600px) and (min-width: 1000px)',
           '(max-height: 820px)', '(orientation: landscape) and (max-height: 520px)', 'not ((orientation: landscape) and (max-height: 560px))']
  return (1, ORDER.index(m))
R = {m: rank(m) for m in medias}

# ---------- recopies pour garder la cascade ----------
copies = []
for X in items:
  for M in items:
    if M['idx'] < X['idx'] and R[M['media']] > R[X['media']]:
      d = conflict(X, M)
      if d: copies.append((M['media'], X, d))
# une recopie par (section, règle) : union des déclarations
merged = {}
for (m, X, d) in copies:
  key = (m, X['idx'])
  have = merged.setdefault(key, [])
  for x in d:
    if x not in have: have.append(x)
extra = []
for (m, idx), d in merged.items():
  X = items[idx]
  # la recopie vaut pour X.media et m à la fois
  sub = None if X['media'] is None else X['media']
  extra.append(dict(media=m, sub=sub, sel=X['sel'], decls=[x for x in X['decls'] if x in d], idx=idx + 0.5, comment=None, copy=True))
print('règles :', len(items), '; recopies nécessaires :', len(extra), file=sys.stderr)
for e in extra: print('  recopie', e['sel'], '→', NAMES.get(e['media'], e['media']), e['decls'], ('dans ' + e['sub']) if e['sub'] else '', file=sys.stderr)

# ---------- simplification : déclarations écrasées, règles en double, !important superflus ----------
def conds(e): return tuple(x for x in (e['media'], e.get('sub')) if x)
_cm = {}
def comatch2(a, b):
  k = (conds(a), conds(b))
  if k not in _cm: _cm[k] = any(all(mlist(c, env) for c in k[0] + k[1]) for env in ENVS)
  return _cm[k]
def sel_pairs(a, b): return [(x, y) for x in split_list(a['sel']) for y in split_list(b['sel']) if overlap1(x, y)]
def rivals(D, E, n, imp):
  if not comatch2(D, E): return []
  return [(n2, imp2) for (n2, v2, imp2) in E['decls'] if pconf(n, n2)]
COVER = {'background': 'background-', 'margin': 'margin-', 'padding': 'padding-', 'animation': 'animation-', 'transition': 'transition-',
         'overflow': 'overflow-', 'font': ('font-size', 'font-family', 'font-weight', 'font-style', 'line-height'), 'inset': ('top', 'right', 'bottom', 'left'), 'gap': ('row-gap', 'column-gap')}
def covers(e, d):
  if e == d: return True
  c = COVER.get(e)
  return bool(c) and (d.startswith(c) if isinstance(c, str) else d in c)
allit = items + extra
final = []
for m in sorted(medias, key=lambda m: R[m]):
  final += sorted([dict(i) for i in allit if i['media'] == m], key=lambda i: i['idx'])
for e in final: e['decls'] = list(e['decls'])
key = lambda e: (e['media'], e.get('sub'), e['sel'])
dead = 0
for i, D in enumerate(final):
  keep = []
  for (n, v, imp) in D['decls']:
    if any(key(E) == key(D) and any(covers(n2, n) and imp2 >= imp for (n2, v2, imp2) in E['decls']) for E in final[i+1:]): dead += 1
    else: keep.append((n, v, imp))
  D['decls'] = keep
final = [e for e in final if e['decls']]
def blocked(decls, between, sel_entry):
  for E in between:
    if not comatch2(sel_entry, E): continue
    pairs = [(x, y) for x in split_list(sel_entry['sel']) for y in split_list(E['sel']) if overlap1(x, y) and spec(x) == spec(y)]
    if not pairs: continue
    for (n, v, imp) in decls:
      if any(pconf(n, n2) and imp == imp2 for (n2, v2, imp2) in E['decls']): return True
  return False
merges = 0; changed = True
while changed:
  changed = False
  for i, A in enumerate(final):
    for j in range(i + 1, len(final)):
      B = final[j]
      if key(B) != key(A): continue
      between = final[i+1:j]
      if not blocked(B['decls'], between, B):
        A['decls'] += B['decls']
      elif not blocked(A['decls'], between, A):
        B['decls'][:0] = A['decls']; A['decls'] = []
      else: continue
      if B['comment'] and B is not A: A['comment'] = ' ; '.join(x for x in (A['comment'], B['comment']) if x)
      if A['decls']: del final[j]
      else:
        B['comment'] = A['comment'] if not B['comment'] else ' ; '.join(x for x in (A['comment'], B['comment']) if x); del final[i]
      merges += 1; changed = True; break
    if changed: break
# propriétés posées en style en ligne par js/app.js, avec l'élément qui les reçoit
INLINE = [('width', 'i'), ('height', 'div'), ('left', '.spark'), ('left', '.popnum'), ('left', '.match-fall'), ('top', '.spark'), ('top', '.popnum'),
          ('top', '.match-fall'), ('transform', '*'), ('background', '.spark'), ('background-image', '.mask'), ('background-position', '.mask'), ('animation-duration', 'i'), ('animation-delay', '*')]
def inline_risk(D, n):
  for (p, el) in INLINE:
    if not pconf(n, p): continue
    if el == '*': return True
    if any(overlap1(x, el) for x in split_list(D['sel'])): return True
  return False
ANIM = set()
for kind, txt, com in other:
  if kind == 'keyframes': ANIM |= set(re.findall(r'([a-z-]+)\s*:', re.sub(r'^[^{]*\{', '', txt, count=1)))
pos = {id(e): k for k, e in enumerate(final)}
# !important retirés par groupes : un groupe réunit les déclarations importantes concurrentes ;
# il redevient normal quand chaque membre l'emporte déjà sur chaque déclaration normale concurrente.
imps = [(D, k) for D in final for k, (n, v, imp) in enumerate(D['decls']) if imp]
def beats(D, n, E, n2):
  for (x, y) in sel_pairs(D, E):
    sx, sy = spec(x), spec(y)
    if sy > sx or (sy == sx and pos[id(E)] > pos[id(D)]): return False
  return True
def rivals_of(D, k):
  n = D['decls'][k][0]; out = []
  for E in final:
    if not comatch2(D, E) or not sel_pairs(D, E): continue
    for k2, (n2, v2, imp2) in enumerate(E['decls']):
      if (E is D and k2 == k) or not pconf(n, n2): continue
      out.append((E, k2))
  return out
parent = {}
def find(x):
  while parent.setdefault(x, x) != x: x = parent[x]
  return x
R_ = {}
for (D, k) in imps:
  R_[(id(D), k)] = rivals_of(D, k)
  for (E, k2) in R_[(id(D), k)]:
    if E['decls'][k2][2]: parent[find((id(E), k2))] = find((id(D), k))
groups = {}
for (D, k) in imps: groups.setdefault(find((id(D), k)), []).append((D, k))
freed = 0
for g in groups.values():
  ok = True
  for (D, k) in g:
    n = D['decls'][k][0]
    if inline_risk(D, n) or any(pconf(n, x) for x in ANIM): ok = False; break
    for (E, k2) in R_[(id(D), k)]:
      if not E['decls'][k2][2] and not beats(D, n, E, E['decls'][k2][0]): ok = False; break
    if not ok: break
  if ok:
    for (D, k) in g:
      n, v, _ = D['decls'][k]; D['decls'][k] = (n, v, False); freed += 1
print('déclarations écrasées retirées :', dead, '; règles fusionnées :', merges, '; !important retirés :', freed, file=sys.stderr)
allit = final

# ---------- écriture ----------
def fmt_decls(ds): return '; '.join(f'{n}: {v}{" !important" if imp else ""}' for (n, v, imp) in ds)
out = ['/* Feuille de style de l\'appli Anglais 6e. Ordre : polices et variables, base commune, seuils intermédiaires, puis un bloc par format',
       '   (téléphone en portrait, téléphone en paysage, ordinateur), souris et tactile, mouvement réduit, animations. Générée par tools/refonte_css.py. */']
for kind, txt, com in other:
  if kind == 'font-face': out.append(txt)
for m in sorted(medias, key=lambda m: R[m]):
  rs = [i for i in allit if i['media'] == m]
  title = NAMES.get(m, 'Seuil intermédiaire ' + (m or ''))
  out.append('')
  out.append(f'/* ===== {title} ===== */')
  ind = '' if m is None else '  '
  if m is not None: out.append(f'@media {m} {{')
  for r in rs:
    if r.get('comment'): out.append(f'{ind}/* {r["comment"]} */')
    line = f'{r["sel"]} {{ {fmt_decls(r["decls"])} }}'
    if r.get('sub'): out.append(f'{ind}@media {r["sub"]} {{ {line} }}')
    else: out.append(ind + line)
  if m is not None: out.append('}')
out.append(''); out.append('/* ===== Animations ===== */')
for kind, txt, com in other:
  if kind != 'font-face':
    if com: out.append(f'/* {com} */')
    out.append(txt)
open(DST, 'w').write('\n'.join(out) + '\n')
