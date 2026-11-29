# Complète le lexique de Kokoro : possessifs, pluriels, nombres composés, prénoms des exercices.
import json, re, sys
D = '/home/claude/dl/kokoro-int8-multi-lang-v1_0/'
lex = {}
for f in ['lexicon-us-en.txt', 'lexicon-gb-en.txt']:
    for l in open(D + f, encoding='utf-8'):
        w, *p = l.split(); lex[w.lower()] = p
tok = set(l.split()[0] for l in open(D + 'tokens.txt', encoding='utf-8') if l.split())
NAMES = {'patrick': 'p ˈ æ t ɹ ɪ k', 'amelia': 'ə m ˈ i l i ə', 'ava': 'ˈ A v ə', 'dina': 'd ˈ i n ə', 'karim': 'k ə ɹ ˈ i m', 'kareem': 'k ə ɹ ˈ i m', 'mia': 'm ˈ i ə', 'myriam': 'm ˈ ɪ ɹ i ə m', 'neil': 'n ˈ i l', 'pamela': 'p ˈ æ m ə l ə', 'susie': 's ˈ u z i', 'matthias': 'm ə θ ˈ I ə s', 'sharjeel': 'ʃ ɑ ɹ ʤ ˈ i l', 'tyrone': 't aɪ ɹ ˈ oʊ n', 'idris': 'ˈ ɪ d ɹ ɪ s', 'tv': 't ˌ i v ˈ i', 'shh': 'ʃ', 'juan': 'w ˈ ɑ n', 'sofia': 's oʊ f ˈ i ə', 'jasmine': 'ʤ ˈ æ z m ɪ n', 'elsa': 'ˈ ɛ l s ə', 'dylan': 'd ˈ ɪ l ə n', 'hannah': 'h ˈ æ n ə', 'matilda': 'm ə t ˈ ɪ l d ə', 'liam': 'l ˈ i ə m', 'leo': 'l ˈ i oʊ', 'nils': 'n ˈ ɪ l z'}
REAL = set(lex)
for k, v in NAMES.items(): lex.setdefault(k, v.split())
SIB = set('s z ʃ ʒ ʧ ʤ'.split()); VOICELESS = set('p t k f θ'.split())
def suffix(p):
    last = p[-1]
    return ['ɪ', 'z'] if last in SIB else (['s'] if last in VOICELESS else ['z'])
def g2p(w):
    l = w.lower()
    if l in lex: return lex[l]
    if '-' in l:
        parts = [g2p(x) for x in l.split('-')]
        return sum(parts, []) if all(parts) else None
    for suf in ["'s", "s'", "'"]:
        if l.endswith(suf):
            b = g2p(w[:-len(suf)]) if suf != "s'" else g2p(w[:-1])
            if b: return b if suf == "s'" or suf == "'" else b + suffix(b)
    if l.endswith('ed'):
        for base in (l[:-1], l[:-2]):
            if (b := g2p(base)): return b + (['ɪ', 'd'] if b[-1] in ('t', 'd') else (['t'] if b[-1] in VOICELESS or b[-1] in ('ʃ', 'ʧ', 's') else ['d']))
    if l.endswith('ies') and (b := g2p(l[:-3] + 'y')): return b + ['z']
    if l.endswith('es') and (b := g2p(l[:-2])) and b[-1] in SIB: return b + ['ɪ', 'z']
    if l.endswith('s') and (b := g2p(l[:-1])): return b + suffix(b)
    return None
d = json.load(open(sys.argv[1]))
out, miss = {}, set()
for x in d:
    if x['t'].startswith('FR:'): continue
    for w in re.findall(r"[A-Za-z][A-Za-z'\-]*", x['t']):
        if w.lower() in REAL: continue
        p = g2p(w)
        if p and all(c in tok for c in p): out[w.lower()] = p
        else: miss.add(w)
with open(sys.argv[2], 'w', encoding='utf-8') as f:
    for w, p in sorted(out.items()): f.write(w + ' ' + ' '.join(p) + '\n')
print('ajoutés', len(out), 'manquants', sorted(miss))
