# Enregistre les phrases hongroises du parcours français → hongrois avec Piper hu_HU anna (sherpa-onnx 1.12.40),
# à −18 LUFS comme les voix anglaises. Clé dans voix/index.json : « HU:<texte> ».
# Choix de la voix : tests/voix_hu.py (anna, 16,2 % d'erreur par caractère, la meilleure des trois voix Piper).
# Usage : PIPER=<dossier vits-piper-hu_HU-anna-medium> python3 tools/tts_hu.py
import sherpa_onnx, json, hashlib, subprocess, os, sys, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.environ['PIPER']
JS = r"""
const { make, rngFrom } = await import(process.argv[1] + '/js/gen.js');
const { CHAPTERS } = await import(process.argv[1] + '/js/data.js');
const out = new Set();
for (const c of CHAPTERS.filter(c => c.p === 'fr-hu')) {
  for (const [hu] of c.ex) out.add(hu);
  for (let k = 0; k < 40000; k++) { const it = make(c.id, rngFrom(k * 2654435761 + c.id.charCodeAt(2)), 1 + k % 3); if (!it) continue;
    if (it.say) out.add(it.say); if (it.ty === 'pairs') it.pairs.forEach(p => out.add(p[0])); }
}
console.log(JSON.stringify([...out]));
"""
texts = json.loads(subprocess.run(['node', '--input-type=module', '-e', JS, ROOT], capture_output=True, text=True, check=True).stdout)
onnx = next(f for f in os.listdir(D) if f.endswith('.onnx'))
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f'{D}/{onnx}', tokens=f'{D}/tokens.txt', data_dir=f'{D}/espeak-ng-data'), num_threads=4)))
OUT = os.path.join(ROOT, 'voix'); idx_p = os.path.join(OUT, 'index.json')
idx = json.load(open(idx_p))
n = 0
for t in texts:
  k = 'HU:' + t
  if k in idx and os.path.exists(os.path.join(OUT, idx[k])): continue
  h = hashlib.sha1(f'hu-anna|{t}'.encode()).hexdigest()[:12] + '.mp3'
  a = tts.generate(t, sid=0, speed=0.9)
  pcm = (np.clip(np.asarray(a.samples, dtype=np.float32), -1, 1) * 32767).astype('<i2').tobytes()
  subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(a.sample_rate), '-ac', '1', '-i', '-', '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-18:TP=-1.5', '-ar', '24000', '-b:a', '40k', os.path.join(OUT, h)], input=pcm, check=True)
  idx[k] = h; n += 1
json.dump(idx, open(idx_p, 'w'), ensure_ascii=False)
print(f'phrases hongroises : {len(texts)}, enregistrées dans cette passe : {n}')
