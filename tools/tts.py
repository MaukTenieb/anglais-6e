# Pré-enregistre les phrases avec Kokoro 82M (int8, sherpa-onnx). Sortie : audio/<hash>.mp3 + audio/index.json
import sherpa_onnx, json, hashlib, subprocess, os, sys, numpy as np
D = os.environ.get('KOKORO', '/home/claude/dl/kokoro-int8-multi-lang-v1_0/')
OUT = sys.argv[2] if len(sys.argv) > 2 else 'audio'
import re
U='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety']
def w(n):
    n=int(n)
    if n<20: return U[n]
    if n<100: return T[n//10]+('-'+U[n%10] if n%10 else '')
    return str(n)
def spell(t):
    t = re.sub(r'\bSt\b', 'Saint', t); t = re.sub(r'\bUSA\b', 'U S A', t)
    t = re.sub(r'\b(\d{1,2}):(\d{2})\b', lambda m: w(m.group(1)) + (" o'clock" if m.group(2) == '00' else ' ' + (('oh ' + w(m.group(2))) if int(m.group(2)) < 10 else w(m.group(2)))), t)
    return re.sub(r'\b\d{1,2}\b', lambda m: w(m.group(0)), t)
def mk(lang, lex):
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=D+'model.int8.onnx', voices=D+'voices.bin', tokens=D+'tokens.txt', lexicon=lex, data_dir=D+'espeak-ng-data', dict_dir=D+'dict', lang=lang), num_threads=4)))
en = mk('en-gb', D+'lexicon-gb-en.txt,'+D+'lexicon-extra2.txt,'+D+'lexicon-us-en.txt'); fr = None
items = json.load(open(sys.argv[1]))
idx_p = os.path.join(OUT, 'index.json')
idx = json.load(open(idx_p)) if os.path.exists(idx_p) else {}
for i, it in enumerate(items):
    t, v = it['t'], it['v']
    if t in idx and os.path.exists(os.path.join(OUT, idx[t])): continue
    h = hashlib.sha1(f'{v}|{t}'.encode()).hexdigest()[:12] + '.mp3'
    if t.startswith('FR:'):
        if fr is None: fr = mk('fr', '')
        a = fr.generate(t[3:], sid=v, speed=1.0)
    else:
        a = en.generate(spell(t), sid=v, speed=0.92)
    s = np.clip(np.asarray(a.samples, dtype=np.float32), -1, 1)
    pcm = (s * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(a.sample_rate), '-ac', '1', '-i', '-', '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-18:TP=-1.5', '-ar', '24000', '-b:a', '40k', os.path.join(OUT, h)], input=pcm, check=True)
    idx[t] = h
    if i % 50 == 0:
        json.dump(idx, open(idx_p, 'w'), ensure_ascii=False); print(i, len(items), flush=True)
json.dump(idx, open(idx_p, 'w'), ensure_ascii=False); print('fin', len(idx))
