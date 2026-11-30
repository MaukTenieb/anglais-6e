# Compare deux séries de captures ; échoue si un écran change de plus de 0,2 % de ses pixels.
import sys, os
import numpy as np
from PIL import Image, ImageChops
A, B = sys.argv[1], sys.argv[2]; bad = []
for f in sorted(x for x in os.listdir(A) if x.endswith('.png')):
  a = Image.open(os.path.join(A, f)).convert('RGB'); b = Image.open(os.path.join(B, f)).convert('RGB')
  d = 100.0 if a.size != b.size else (np.asarray(ImageChops.difference(a, b)).sum(2) > 24).mean() * 100
  if d > 0.2: bad.append((f, round(float(d), 2)))
print('écrans qui changent :', bad); sys.exit(1 if bad else 0)
