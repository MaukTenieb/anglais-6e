// Masks vivants : la planche découpée (8 poses) passe dans un shader WebGL.
// Profondeur tirée de la silhouette (densité d'alpha autour du pixel) : le centre du corps bouge plus que les bords.
// Respiration, balancement depuis les pieds, hochement de tête, parallaxe au pointeur. Zéro vidéo, zéro fichier en plus.
const VS = `attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;
const FS = `precision mediump float; varying vec2 uv; uniform sampler2D tex, dep; uniform float f, t, seed; uniform vec2 ptr, px; uniform float kj, kh;
float depth(vec2 q){ q = clamp(q, 0., 1.); return texture2D(dep, vec2((f + q.x) / 8., q.y)).r; }
void main(){
  float d = depth(uv), h = 1. - uv.y, w = t + seed;
  vec2 o = vec2(0.);
  o.x += sin(w * 1.25) * .010 * h * h * (.4 + d);                       // balancement depuis les pieds
  o.x += (uv.x - .5) * .022 * sin(w * 1.7) * exp(-pow((uv.y - .52) / .17, 2.)) * d; // cage thoracique
  o.y += .006 * sin(w * 1.7 + .6) * smoothstep(.45, .1, uv.y);           // hochement de tête
  o += ptr * .014 * d * d;                                              // parallaxe
  o.y -= kj * .045 * h * (.5 + d);                                      // élan de joie, depuis les pieds
  o.x += kh * .022 * sin(t * 47.) * (.3 + h);                          // recul à l'erreur
  vec2 q = uv - o;
  vec4 c = texture2D(tex, vec2((f + clamp(q.x, 0., 1.)) / 8., clamp(q.y, 0., 1.)));
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) c = vec4(0.);
  gl_FragColor = vec4(c.rgb * (.94 + .08 * d), c.a);
}`;
const imgs = new Map(), live = new Set(); let ptr = [0, 0], raf = 0;
const load = src => imgs.get(src) || (imgs.set(src, new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; })), imgs.get(src));
addEventListener('pointermove', e => { ptr = [(e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2]; }, { passive: true });
addEventListener('deviceorientation', e => { if (e.gamma != null) ptr = [Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 45) / 30))]; }, { passive: true });

const dcache = new WeakMap();
function depthMap(img) {
  if (dcache.has(img)) return dcache.get(img);
  const fw = 96, W = fw * 8, H = Math.round(img.height / (img.width / 8) * fw);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, W, H); const px = x.getImageData(0, 0, W, H).data;
  let a = new Float32Array(W * H); for (let i = 0; i < W * H; i++) a[i] = px[i * 4 + 3] / 255;
  const blur = (s, r) => { const t = new Float32Array(W * H), o = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const f0 = Math.floor(X / fw) * fw; let v = 0, n = 0; for (let k = -r; k <= r; k++) { const q = X + k; if (q >= f0 && q < f0 + fw) { v += s[y * W + q]; n++; } } t[y * W + X] = v / n; }
    for (let X = 0; X < W; X++) for (let y = 0; y < H; y++) { let v = 0, n = 0; for (let k = -r; k <= r; k++) { const q = y + k; if (q >= 0 && q < H) { v += t[q * W + X]; n++; } } o[y * W + X] = v / n; }
    return o; };
  a = blur(blur(a, 4), 6);
  const out = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) out[i] = Math.round(Math.min(1, a[i]) * 255);
  const r = [W, H, out]; dcache.set(img, r); return r;
}

export async function animate(el, src) {
  if (el._live || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el._live = 1;
  let img; try { img = await load(src); } catch { return; }
  const cv = document.createElement('canvas'); cv.className = 'mv live'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { premultipliedAlpha: false, alpha: true }); if (!gl) return;
  const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  // planche plus large que la limite de texture : on la réduit à 4096 px de large
  let srcImg = img; const max = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  if (img.width > max) { const c = document.createElement('canvas'); c.width = max; c.height = Math.round(img.height * max / img.width); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); srcImg = c; }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcImg);
  // profondeur calculée une fois : alpha réduit puis flouté (distance au bord approchée), texture 2
  const dt = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, dt);
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const [dw, dh, dd] = depthMap(img); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, dw, dh, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, dd);
  gl.activeTexture(gl.TEXTURE0);
  const U = n => gl.getUniformLocation(pr, n);
  const L = { f: U('f'), t: U('t'), seed: U('seed'), ptr: U('ptr'), px: U('px'), kj: U('kj'), kh: U('kh') }; gl.uniform1i(U('tex'), 0); gl.uniform1i(U('dep'), 1);
  gl.uniform1f(L.seed, Math.random() * 10); gl.uniform2f(L.px, 8 / srcImg.width, 1 / srcImg.height);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  el.append(cv); el.classList.add('vid', 'living');
  live.add({ el, cv, gl, L, sm: [0, 0] });
  if (!raf) raf = requestAnimationFrame(tick);
}

function tick(ms) {
  raf = 0;
  for (const o of live) {
    const { el, cv, gl, L } = o;
    if (!el.isConnected) { live.delete(o); gl.getExtension('WEBGL_lose_context')?.loseContext(); continue; }
    const r = cv.getBoundingClientRect(); if (!r.width) continue;
    const dpr = Math.min(1.5, devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
    o.sm[0] += (ptr[0] - o.sm[0]) * .06; o.sm[1] += (ptr[1] - o.sm[1]) * .06;
    const k = el._kick, e = k ? (ms - k.t0) / 1000 : 9;
    gl.uniform1f(L.kj, k && k.j && e < .5 ? Math.sin(e / .5 * Math.PI) : 0);
    gl.uniform1f(L.kh, k && !k.j && e < .35 ? Math.exp(-e * 9) : 0);
    gl.uniform1f(L.f, +el.dataset.face || 0); gl.uniform1f(L.t, ms / 1000); gl.uniform2f(L.ptr, o.sm[0], o.sm[1]);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  if (live.size) raf = requestAnimationFrame(tick);
}

// Impulsion de jeu (game-feel) : joie = élan vers le haut, erreur = recul secoué. Une seule à la fois, la plus récente gagne.
export function kick(el, joy) { if (el && el._live) el._kick = { j: !!joy, t0: performance.now() }; }
