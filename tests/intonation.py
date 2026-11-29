# Mesure l'intonation des voix de l'exercice v2.into : hauteur des 20 % finaux / hauteur des 60 % initiaux (pyin).
# Échoue si une question ne finit pas plus haut que 0,9 ou si une affirmation finit au-dessus de 0,9.
import json, sys, os, numpy as np, librosa
D = os.path.join(os.path.dirname(__file__), '..', 'voix'); idx = json.load(open(os.path.join(D, 'index.json')))
S = ["You're tired", 'She likes pizza', "It's raining", 'You have a dog', "He's at school", "They're French", "You're ready", 'Tom plays the guitar']
bad = 0
for s in S:
    r = {}
    for e in '.?':
        y, sr = librosa.load(os.path.join(D, idx[s + e]), sr=16000); f0, _, _ = librosa.pyin(y, fmin=70, fmax=400, sr=sr); f0 = f0[~np.isnan(f0)]; n = len(f0)
        r[e] = np.median(f0[int(n * .8):]) / np.median(f0[:int(n * .6)])
    ok = r['?'] > 0.9 and r['.'] < 0.9; bad += not ok
    print(('ok    ' if ok else 'ÉCHEC ') + f"{s:22s} affirmation {r['.']:.2f}  question {r['?']:.2f}")
print(f'paires examinées : {len(S)}'); sys.exit(1 if bad else 0)
