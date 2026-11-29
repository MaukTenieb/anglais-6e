# Exercice d'intonation (v2.into) : fait monter la fin des questions et descendre celle des affirmations. Kokoro rend les deux à plat ou en descente.
# Méthode : Praat (parselmouth), courbe de hauteur remplacée sur les 45 % finaux, resynthèse par overlap-add.
# Usage : python3 tools/intonation.py voix   (relance sans risque : un fichier déjà traité est marqué dans voix/intonation.json)
import json, os, sys, subprocess, numpy as np, parselmouth
from parselmouth.praat import call
D = sys.argv[1] if len(sys.argv) > 1 else 'voix'
S = ["You're tired", 'She likes pizza', "It's raining", 'You have a dog', "He's at school", "They're French", "You're ready", 'Tom plays the guitar']
idx = json.load(open(os.path.join(D, 'index.json')))
done_p = os.path.join(D, 'intonation.json'); done = json.load(open(done_p)) if os.path.exists(done_p) else {}
for s, e in [(s, e) for s in S for e in '?.']:
    t = s + e; f = idx.get(t)
    if not f or done.get(t) == f: continue
    src = os.path.join(D, f); wav = '/tmp/_q.wav'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-ar', '24000', '-ac', '1', wav], check=True)
    snd = parselmouth.Sound(wav); dur = snd.duration
    fr = snd.to_pitch().selected_array['frequency']; base = float(np.median(fr[fr > 0]))
    man = call(snd, 'To Manipulation', 0.01, 75, 400); tier = call(man, 'Extract pitch tier')
    call(tier, 'Remove points between', dur * 0.55, dur)
    up = e == '?'
    call(tier, 'Add point', dur * 0.60, base * (0.95 if up else 1.0)); call(tier, 'Add point', dur * 0.97, base * (1.45 if up else 0.7))
    call([tier, man], 'Replace pitch tier'); call(man, 'Get resynthesis (overlap-add)').save(wav, 'WAV')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-18:TP=-1.5', '-ar', '24000', '-b:a', '40k', src], check=True)
    done[t] = f; print('courbe appliquée :', t)
json.dump(done, open(done_p, 'w'), ensure_ascii=False, indent=1)
