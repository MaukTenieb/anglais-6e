# Voix hongroises Piper (sherpa-onnx 1.12.40 : la version 2 perd la phonétisation espeak-ng).
# 1. Chaque voix lit les 135 formes du lexique de js/hu.js ; Whisper small (ONNX, langue forcée hu) les retranscrit.
# 2. Chaque voix lit 15 phrases A1 ; score = erreur par caractère. Témoin : 15 phrases anglaises Kokoro de voix/, même Whisper.
# Usage : TTS=<dossier des modèles vits-piper-hu_HU-*> WHISPER=<dossier sherpa-onnx-whisper-small> python3 tests/voix_hu.py
import json, os, re, subprocess, sys, unicodedata
import numpy as np, sherpa_onnx
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEX = json.loads(subprocess.run(['node', '--input-type=module', '-e', "const m = await import(process.argv[1]); console.log(JSON.stringify(m.LEX))", ROOT + '/js/hu.js'], capture_output=True, text=True).stdout)
FORMS = [f for w in LEX for f in (w[0], w[2], w[3])]
TTS, WH = os.environ['TTS'], os.environ['WHISPER']
asr = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f'{WH}/small-encoder.int8.onnx', decoder=f'{WH}/small-decoder.int8.onnx', tokens=f'{WH}/small-tokens.txt', language='hu', task='transcribe', num_threads=4)
norm = lambda s: re.sub(r'[^\w]', '', unicodedata.normalize('NFC', s).lower())
def lev(a, b):
  d = list(range(len(b) + 1))
  for i, x in enumerate(a, 1):
    p, d[0] = d[0], i
    for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
  return d[-1]
res = {}
for v in sorted(x for x in os.listdir(TTS) if x.startswith('vits-piper-hu_HU')):
  D = f'{TTS}/{v}'; onnx = next(f for f in os.listdir(D) if f.endswith('.onnx'))
  tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f'{D}/{onnx}', tokens=f'{D}/tokens.txt', data_dir=f'{D}/espeak-ng-data'), num_threads=4)))
  ok, cer, miss = 0, 0, []
  for f in FORMS:
    a = tts.generate(f, sid=0, speed=0.9)
    s = asr.create_stream(); s.accept_waveform(a.sample_rate, np.pad(np.array(a.samples, dtype=np.float32), (4000, 8000))); asr.decode_stream(s)
    got = s.result.text.strip()
    if norm(got) == norm(f): ok += 1
    else: miss.append(f'{f}→{got}')
    cer += lev(norm(got), norm(f)) / max(1, len(norm(f)))
  res[v] = (ok, len(FORMS), cer / len(FORMS))
  print(f'{v} : {ok} / {len(FORMS)} formes retranscrites à l\'identique, erreur moyenne par caractère {cer / len(FORMS):.3f}', flush=True)
  print('  écarts :', miss[:12], flush=True)
print('formes examinées par voix :', len(FORMS))
HU = ['Ez egy nagy ház.', 'A macska a szobában alszik.', 'Kenyeret eszem.', 'Holnap Budapestre megyek.', 'A könyv az asztalon van.', 'Szeretem a zenét.', 'Hány óra van?', 'A gyerekek az iskolában vannak.', 'Nincs autóm.', 'Minden reggel kávét iszom.', 'A híd alatt folyik a Duna.', 'Magyarul tanulok.', 'A barátom orvos.', 'Hétfőn moziba megyünk.', 'Az ablak nyitva van.']
def run(r, sr, a): s = r.create_stream(); s.accept_waveform(sr, np.pad(np.asarray(a, dtype=np.float32), (3000, 6000))); r.decode_stream(s); return s.result.text.strip()
import random
asr_en = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f'{WH}/small-encoder.int8.onnx', decoder=f'{WH}/small-decoder.int8.onnx', tokens=f'{WH}/small-tokens.txt', language='en', task='transcribe', num_threads=4)
idx = json.load(open(ROOT + '/voix/index.json'))
en = [k for k in idx if re.fullmatch(r"[A-Z][a-z' ,]+[.?!]", k) and 4 <= len(k.split()) <= 7]; random.seed(2); en = random.sample(en, 15)
c = 0
for t in en:
  a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', ROOT + '/voix/' + idx[t], '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout, dtype=np.float32)
  c += lev(norm(run(asr_en, 16000, a)), norm(t)) / len(norm(t))
print(f'témoin Kokoro anglais, {len(en)} phrases : erreur par caractère {c / len(en):.3f}', flush=True)
for v in sorted(x for x in os.listdir(TTS) if x.startswith('vits-piper-hu_HU')):
  D = f'{TTS}/{v}'; onnx = next(f for f in os.listdir(D) if f.endswith('.onnx'))
  tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f'{D}/{onnx}', tokens=f'{D}/tokens.txt', data_dir=f'{D}/espeak-ng-data'), num_threads=4)))
  c = 0
  for t in HU:
    a = tts.generate(t, sid=0, speed=0.9); c += lev(norm(run(asr, a.sample_rate, a.samples)), norm(t)) / len(norm(t))
  print(f'{v}, {len(HU)} phrases : erreur par caractère {c / len(HU):.3f}', flush=True)
