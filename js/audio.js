// Son (skill audio-design) : trois bus (musique, effets, voix), curseurs au carré, la musique baisse sous la voix.
let muted = false;
export function setMute(v) { muted = !!v; if (v) stopVoice(); }
let ctx, bus = {}, idx = null, music = null, settings = { music: .5, sfx: .8, voice: 1, webvoice: 1 };
const gain01 = v => Math.max(0, Math.min(1, v)) ** 2;

function ensure() {
  if (ctx) return ctx;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain(); const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .1; master.connect(lim); lim.connect(ctx.destination);
  for (const k of ['music', 'sfx', 'voice']) { bus[k] = ctx.createGain(); bus[k].connect(master); }
  bus.duck = ctx.createGain(); bus.duck.connect(bus.music);
  apply();
  return ctx;
}
export function setVolumes(s) { settings = { ...settings, ...s }; if (ctx) apply(); if (music && music._fallback) music.volume = gain01(settings.music); }
function apply() { for (const k of ['music', 'sfx', 'voice']) bus[k].gain.value = gain01(settings[k]); }
export function unlock() { ensure(); if (ctx.state === 'suspended') ctx.resume(); }

// Index des voix pré-enregistrées (Kokoro)
export async function loadVoices() { try { idx = await (await fetch('voix/index.json')).json(); } catch { idx = {}; } }
let current = null;
function duck(on) { if (music && music._fallback) music.volume = gain01(settings.music) * (on ? 0.25 : 1); if (!ctx) return; const t = ctx.currentTime; bus.duck.gain.cancelScheduledValues(t); bus.duck.gain.setTargetAtTime(on ? 0.25 : 1, t, on ? 0.02 : 0.25); }
// Langue apprise : clé des voix enregistrées (anglais sans préfixe, sinon FR: ou HU:) et voix du navigateur
const LOC = { en: 'en-GB', fr: 'fr-FR', hu: 'hu-HU' };
let learn = 'en';
export function setLearn(l) { learn = LOC[l] ? l : 'en'; }
export function say(text, { fr = false, lang = null } = {}) {
  if (!text || muted) return Promise.resolve();
  ensure(); stopVoice();
  const L = lang || (fr ? 'fr' : learn);
  const k = L === 'en' ? text : L.toUpperCase() + ':' + text;
  const file = idx && idx[k];
  if (file) {
    return new Promise(res => {
      const a = new Audio('voix/' + file); a.crossOrigin = 'anonymous';
      try { const src = ctx.createMediaElementSource(a); src.connect(bus.voice); } catch { a.volume = gain01(settings.voice); }
      current = a; duck(true);
      a.onended = a.onerror = () => { duck(false); res(); };
      a.play().catch(() => { duck(false); res(); });
    });
  }
  if (!settings.webvoice || !('speechSynthesis' in window)) return Promise.resolve();
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LOC[L]; u.rate = L === 'en' ? 0.9 : 1; u.volume = gain01(settings.voice);
    const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.replace('_', '-').startsWith(u.lang));
    if (v) u.voice = v;
    duck(true); u.onend = u.onerror = () => { duck(false); res(); };
    speechSynthesis.speak(u);
  });
}
export function stopVoice() { if (current) { current.pause(); current = null; } if ('speechSynthesis' in window) speechSynthesis.cancel(); duck(false); }
export function hasClip(text) { return !!(idx && idx[text]); }

// Effets synthétisés, façon borne d'arcade
let vary = 1, vgain = 1;
function tone(f, t0, d, type = 'square', v = .18, glide = 0) {
  f *= vary; if (glide) glide *= vary; v *= vgain;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + d);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
  o.connect(g); g.connect(bus.sfx); o.start(t0); o.stop(t0 + d + .02);
}
const SFX = {
  tap: t => tone(880, t, .04, 'square', .06),
  ok: t => { tone(660, t, .09); tone(990, t + .08, .14); },
  combo: t => { [660, 830, 990, 1320].forEach((f, i) => tone(f, t + i * .06, .1, 'square', .14)); },
  bad: t => { tone(180, t, .22, 'sawtooth', .16, 90); },
  win: t => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, t + i * .11, .16, 'square', .15)); },
  lose: t => { [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * .14, .2, 'triangle', .18)); },
  hit: t => { tone(120, t, .18, 'sawtooth', .22, 40); tone(2400, t, .05, 'square', .05, 600); },
  coin: t => { tone(988, t, .07); tone(1319, t + .07, .25); },
  flip: t => tone(520, t, .05, 'triangle', .1, 760),
  tick: t => tone(1500, t, .02, 'square', .04),
  drum: t => { tone(90, t, .12, 'sine', .35, 45); tone(180, t, .03, 'triangle', .08); },
  buzz: t => { for (let k = 0; k < 6; k++) tone(118 + k * 3, t + k * .05, .3, 'sawtooth', .03); },
};
export function sfx(name) { if (muted) return; ensure(); const f = SFX[name]; if (!f) return; vary = 2 ** ((Math.random() * 2 - 1) / 12); vgain = 10 ** ((Math.random() * 4 - 2) / 20); f(ctx.currentTime + .01); vary = 1; vgain = 1; }

// Auvergne fredonne : note grave pour la gauche, note aiguë pour la droite
export function hum(left) { ensure(); const f = left ? 196 : 784; tone(f, ctx.currentTime + .02, .5, 'sine', .25); tone(f * 1.5, ctx.currentTime + .25, .45, 'sine', .12); }

// Musique d'ambiance (fichier libre de droits, en boucle, sur le bus musique)
export function playMusic(url) {
  ensure();
  if (music && music.src.endsWith(url)) { if (music.paused) music.play().catch(() => {}); return; }
  if (music) music.pause();
  music = new Audio(url); music.loop = true; music.crossOrigin = 'anonymous';
  try { ctx.createMediaElementSource(music).connect(bus.duck); } catch { music._fallback = 1; music.volume = gain01(settings.music); }
  music.play().catch(() => {});
}
export function stopMusic() { if (music) music.pause(); music = null; }
// Signature sonore d'un Mask (2 à 3 s), sur le bus des effets
export function sig(id) { if (muted) return; ensure(); const a = new Audio(`audio/masks/${id}.mp3`); try { ctx.createMediaElementSource(a).connect(bus.sfx); } catch { a.volume = gain01(settings.sfx); } a.play().catch(() => {}); }
export const ready = () => !!ctx && ctx.state === 'running';
