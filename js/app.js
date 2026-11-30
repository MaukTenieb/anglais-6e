// Interface du jeu. Écrans en pile (skill game-ui-ux), retours en trois niveaux (skill game-feel).
import { installPictos } from './picto.js';
import { CHAPTERS, MASKS, MODES, FACE, VOCAB, PARCOURS, RYTHMES, NIVEAUX } from './data.js';
import { t, lang, setLang, ENDO, guess } from './i18n.js';
import { animate as animateLive, kick as kickLive } from './live.js';
import { make, rngFrom, GENS, ALLWORDS } from './gen.js';
import { matches, lev, norm } from './lang.js';
import * as S from './store.js';
import * as A from './audio.js';

const $ = (s, el = document) => el.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) e.style.setProperty(sk, sv); else e.style[sk] = sv; } else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
};
let st = S.load();
let IMG = {};
const rnd = rngFrom(Date.now() & 0xffffffff);
const CH = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
const PALIERS = 5;
// Parcours de l'élève : langue de l'écran, langue apprise, classe (docs/TRILINGUE.md)
const PAR = () => PARCOURS.find(p => p.id === st.p) || PARCOURS[0];
const CHS = () => CHAPTERS.filter(c => c.p === PAR().id && c.r === (st.r || 'intense') && c.n === (st.n || '1'));
const LN = () => t('langs')[PAR().learn];
const cap = x => x[0].toUpperCase() + x.slice(1);
function applyP() { const P = PAR(); setLang(P.ui); A.setLearn(P.learn); document.title = t('title', LN(), st.r || 'intense', st.n || '1'); }
const LOC = { en: 'en-GB', fr: 'fr-FR', hu: 'hu-HU' };
// Cartes à réviser du seul parcours choisi
const dueP = (now = new Date(), f = null) => S.dueKeys(st, now, k => { const c = keyChapter(k); return !!CH[c] && CH[c].p === PAR().id && (!f || f(k)); });
const PRAISE_L = { en: ['Yes!', 'Spot on!', 'Nice one!'], fr: ['Oui\u00a0!', 'Bien joué\u00a0!', 'Exact\u00a0!'], hu: ['Igen!', 'Ügyes!', 'Pontosan!'] };
const HELLO = { en: 'Hello!', fr: 'Bonjour\u00a0!', hu: 'Szia!' };

// ---------- Typographie française (skill Boileau) ----------
// Espace insécable avant : ; ! ? et à l'intérieur des guillemets, dans les textes français de l'interface.
const FRSEL = '.bubble, .why, .hint, .rule, .trait p, .sol b, .tag, .empty, .gains, .act, .set span, .credits, .kpi small, .lock, .ccard small, .heard';
function typo(root) {
  if (lang() !== 'fr') return;
  root.querySelectorAll(FRSEL).forEach(n => {
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let t; (t = w.nextNode());) {
      const v = t.nodeValue.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) %/g, '$1\u00a0%');
      if (v !== t.nodeValue) t.nodeValue = v;
    }
  });
}
installPictos(document.body);
document.addEventListener('animationend', e => { if (e.target.classList?.contains('mask')) e.target.classList.remove('hit', 'bounce'); });
const calm = () => document.documentElement.classList.toggle('calm', !st.settings.motion); calm(); setInterval(calm, 1000);
new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) typo(n.parentElement || n); else if (n.nodeType === 3 && n.parentElement) typo(n.parentElement.parentElement || n.parentElement); }).observe(document.documentElement, { childList: true, subtree: true, characterData: false });

// ---------- Mask ----------
function mask(id, face = 'idle', cls = '') {
  const m = MASKS[id];
  const el = h('div', { class: 'mask ' + cls, role: 'img', 'aria-label': m.n, 'data-id': id, style: { '--mc': m.c, backgroundImage: `url(img/masks/${/\bactor\b/.test(cls) ? 'hi/' : ''}${id}.webp)` } });
  if (VID.has(id) && st.settings.motion && /\b(md|xl)\b/.test(cls)) {
    const v = h('video', { class: 'mv', muted: true, playsinline: true, loop: true, autoplay: true, preload: 'auto', src: `img/masks/video/${id}-idle.mp4`, 'aria-hidden': 'true' });
    v.muted = true; v.onended = () => { v.loop = true; v.src = `img/masks/video/${id}-idle.mp4`; v.play().catch(() => {}); };
    el.append(v); el._v = v; el.classList.add('vid');
  }
  if (/\bactor\b/.test(cls) && st.settings.motion && !el._v) animateLive(el, `img/masks/hi/${id}.webp`);
  setFace(el, face); return el;
}
// Décors et Masks animés : chargés seulement s'ils figurent dans les index (aucune requête perdue)
const VID = new Set();
fetch('img/masks/video/index.json').then(r => r.ok ? r.json() : []).then(l => l.forEach(x => VID.add(x))).catch(() => {});
fetch('img/decor/index.json').then(r => r.ok ? r.json() : []).then(l => l.forEach(x => document.documentElement.classList.add('decor-' + x))).catch(() => {});
function setFace(el, face) { const f = typeof face === 'number' ? face : FACE[face] ?? 0; if (f !== +el.dataset.face && (f === 4 || f === 6 || f === 7)) kickLive(el, f === 4); if (el._v && f !== +el.dataset.face && (f === 4 || f === 6 || f === 7) && st.settings.motion) { const v = el._v, id = el.dataset.id; v.loop = false; v.src = `img/masks/video/${id}-${f === 4 ? 'win' : 'fail'}.mp4`; v.play().catch(() => {}); } el.style.backgroundPosition = `${f * 100 / 7}% 0`; el.dataset.face = f; }

// ---------- pile d'écrans ----------
const stack = [];
const root = () => $('#app');
function show(screen) { const mu = screen.music === undefined ? 'musique/sun.mp3' : screen.music; if (mu) { if (A.ready()) A.playMusic(mu); } else A.stopMusic(); root().replaceChildren(screen.el); scrollTo(0, 0); requestAnimationFrame(() => (screen.el.querySelector('[autofocus]') || screen.el.querySelector('.opt, .inp, .cta, input') || screen.el.querySelector('button'))?.focus({ preventScroll: true })); fitAll(screen.el); }
function push(screen) { stack.push(screen); show(screen); }
function pop() { A.stopVoice(); const s = stack.pop(); s?.leave?.(); const top = stack[stack.length - 1]; if (top) { if (top.refresh) top.refresh(); else show(top); } }
function replace(screen) { A.stopVoice(); const s = stack.pop(); s?.leave?.(); push(screen); }
function home() { A.stopVoice(); while (stack.length > 1) { const s = stack.pop(); s.leave?.(); } stack[0].refresh(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length > 1 && !document.querySelector('dialog[open]')) { if (stack.at(-1)?.el.classList.contains('jeu') && !confirm(t('quit_confirm'))) return; pop(); } });

// Texte trop long pour sa case : défilement sur place, façon téléprompteur
// mesure refaite quand la case change de taille et quand les polices finissent de charger
function fitOne(t) {
  const inner = t.firstElementChild; if (!inner || !t.isConnected) return;
  const over = inner.scrollWidth - t.clientWidth;
  t.classList.toggle('roll', over > 2); t.style.setProperty('--roll', `-${over + 8}px`); t.style.setProperty('--dur', `${Math.max(4, over / 18)}s`);
}
const tpObs = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => fitOne(e.target))) : null;
document.fonts?.addEventListener('loadingdone', () => document.querySelectorAll('.tp').forEach(fitOne));
function fitAll(el) {
  requestAnimationFrame(() => el.querySelectorAll('.tp').forEach(t => { fitOne(t); tpObs?.observe(t); }));
}
const tp = (txt, cls = '') => h('span', { class: 'tp ' + cls }, h('span', {}, txt));

// ---------- retours (game-feel) ----------
let trauma = 0, shakeEl = null;
function shake(el, amount) { if (!st.settings.motion) return; if (el && el.classList.contains('actor')) el = el.parentElement; if (shakeEl && shakeEl !== el) shakeEl.style.transform = ''; shakeEl = el; trauma = Math.min(1, trauma + amount); }
let last = performance.now(), t0 = 0;
setInterval(() => { if (!st.settings.motion) return; document.querySelectorAll('.mask').forEach(m => { const f = +m.dataset.face; if ((f === 0 || f === 2 || f === 3) && Math.random() < .28) { setFace(m, 1); setTimeout(() => setFace(m, f), 140); } else if (f === 0 && m.closest('.guide, .trait') && Math.random() < .12) { setFace(m, Math.random() < .5 ? 2 : 3); setTimeout(() => { if (+m.dataset.face !== 1) setFace(m, 0); }, 900); } }); }, 1700);
(function loop(now) {
  const dt = (now - last) / 1000; last = now;
  if (trauma > 0 && shakeEl) {
    trauma = Math.max(0, trauma - 1.6 * dt); t0 += dt * 30;
    const s = trauma * trauma; shakeEl.style.transform = s ? `translate(${10 * s * Math.sin(t0 * 1.7)}px,${7 * s * Math.sin(t0 * 2.3)}px) rotate(${1.5 * s * Math.sin(t0 * 1.1)}deg)` : '';
  }
  requestAnimationFrame(loop);
})(last);
function burst(el, n, color) {
  if (!st.settings.motion) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const p = h('i', { class: 'spark', style: { left: r.left + r.width / 2 + 'px', top: r.top + r.height / 2 + 'px', background: color } });
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 90;
    p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d + 'px');
    document.body.append(p); setTimeout(() => p.remove(), 700);
  }
}
function hitstop(el) { if (!st.settings.motion) return; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
function pop1(el, txt, cls = '') { const r = el.getBoundingClientRect(); const p = h('b', { class: 'popnum ' + cls, style: { left: r.left + r.width / 2 + 'px', top: r.top + 'px' } }, txt); document.body.append(p); setTimeout(() => p.remove(), 900); }
// Trois niveaux : petit (bonne réponse), moyen (combo, coup en duel), grand (victoire, palier)
// Célébration de victoire (palier « large ») : pluie d'allumettes, trois sauts du Mask, titre tamponné
function celebrate(mk, title, color) {
  title && title.classList.add('stamp');
  if (!st.settings.motion || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [0, 650, 1300].forEach(t => setTimeout(() => kickLive(mk, true), t));
  const W = innerWidth;
  for (let i = 0; i < 46; i++) {
    const p = h('i', { class: 'match-fall', style: { left: Math.random() * W + 'px', '--rot': (Math.random() * 720 - 360) + 'deg', '--dx': (Math.random() * 120 - 60) + 'px', '--hd': i % 5 ? '#c62828' : color, animationDelay: (Math.random() * .9) + 's', animationDuration: (1.4 + Math.random() * .9) + 's' } });
    document.body.append(p); setTimeout(() => p.remove(), 3400);
  }
}
function feedback(tier, el, color = '#ffd54f') {
  if (tier === 'small') { A.sfx('ok'); burst(el, 6, color); }
  if (tier === 'medium') { A.sfx('combo'); burst(el, 14, color); shake(el, .35); }
  if (tier === 'large') { A.sfx('win'); burst(el, 34, color); shake(el, .8); }
  if (tier === 'bad') { A.sfx('bad'); shake(el, .3); }
}

// ---------- barre du bas ----------
const NAV = [['carte', '🗺️'], ['revisions', '🔁'], ['defi', '🎯'], ['collection', '🃏'], ['progres', '📈'], ['reglages', '⚙️']];
function navBar(active) {
  return h('nav', { class: 'nav' }, NAV.map(([k, ic]) => (tt => h('button', { class: k === active ? 'on' : '', 'aria-label': tt, title: tt, onclick: () => { A.sfx('tap'); go(k); } }, h('span', { class: 'ic' }, ic), h('small', {}, tt)))(t('nav')[k])));
}
function go(k) {
  if (k === 'carte') return home();
  const map = { revisions: Revisions, defi: Defi, collection: Collection, progres: Progres, reglages: Reglages };
  while (stack.length > 1) { const s = stack.pop(); s.leave?.(); }
  push(map[k]());
}
function topBar(back = true, title = '') {
  const due = dueP().length;
  return h('header', { class: 'top' },
    back ? h('button', { class: 'ghost back', 'aria-label': t('back'), onclick: () => { A.sfx('tap'); pop(); } }, '←') : title ? h('span') : h('span', { class: 'logo' }, t('logo', LN(), st.r || 'intense', st.n || '1')),
    title ? h('h1', {}, tp(title)) : h('span', {}),
    h('div', { class: 'stats' }, h('span', { title: t('streak_t') }, '🔥 ', st.streak.n), h('span', { title: 'XP' }, '⭐ ', st.xp), h('span', { title: t('due_t') }, '🔁 ', due)));
}

// ---------- CARTE ----------
function palier(id) { return (st.chapters[id] && st.chapters[id].p) || 0; }
function Carte() {
  const el = h('main', { class: 'screen carte' });
  const draw = () => {
    const tiles = CHS().map((c, i) => {
      const p = palier(c.id);
      return h('button', { class: 'tile' + (p >= PALIERS ? ' gold' : '') + (st.masks[c.mask] ? ' won' : ''), 'aria-label': st.masks[c.mask] ? t('won_mask', c.t) : c.t, style: { '--mc': MASKS[c.mask].c, '--rot': `${((i * 37) % 7 - 3) * 0.45}deg` }, onclick: () => { A.unlock(); A.sfx('tap'); push(Chapitre(c.id)); } },
        h('span', { class: 'no' }, String(i + 1).padStart(2, '0')), st.masks[c.mask] ? h('span', { class: 'seal', 'aria-hidden': 'true' }) : null,
        mask(c.mask, p >= PALIERS ? 'win' : 'idle', 'sm'),
        h('span', { class: 'tt' }, tp(c.t)), h('small', { class: 'mn' }, tp(MASKS[c.mask].n)),
        h('span', { class: 'pal' }, Array.from({ length: PALIERS }, (_, k) => h('i', { class: k < p ? 'on' : '' }))));
    });
    const ready = CHS().filter(c => palier(c.id) >= 3).length, gc = MASKS.grand_colonel;
    tiles.push(h('button', { class: 'tile boss' + (ready >= 5 ? '' : ' locked'), style: { '--mc': gc.c }, disabled: ready < 5, onclick: () => { A.sfx('tap'); push(Jeu({ mode: 'duel', boss: 1 })); } },
      h('span', { class: 'no' }, '★'), mask('grand_colonel', ready >= 5 ? 'angry' : 'idle', 'sm'), h('span', { class: 'tt' }, tp(ready >= 5 ? gc.n : t('boss_lock', gc.n, ready))),
      h('span', { class: 'pal' }, Array.from({ length: 5 }, (_, k) => h('i', { class: k < Math.min(5, ready) ? 'on' : '' })))));
    const first = !st.seen ? h('section', { class: 'hero row welcome' }, mask('unkle_maukie', 'win', 'md'),
      h('p', { class: 'bubble' }, t('welcome')),
      h('button', { class: 'ghost', 'aria-label': t('close'), onclick: () => { st.seen = 1; S.save(st); draw(); } }, '✕')) : null;
    const cols = innerWidth < innerHeight ? 3 : 6;
    el.replaceChildren(...[topBar(false), first, h('section', { class: 'grid', style: { '--gc': cols } }, tiles), navBar('carte')].filter(Boolean));
    fitAll(el);
  };
  draw();
  const self = { el, refresh() { draw(); show(self); } };
  return self;
}

// ---------- CHAPITRE ----------
function Chapitre(id) {
  const c = CH[id], m = MASKS[c.mask], p = palier(id);
  const mk = mask(c.mask, 'look', 'xl');
  const isVoc = c.kind === 'v';
  const act = (ic, t, fn, dis = false) => h('button', { class: 'act', disabled: dis, onclick: () => { A.sfx('tap'); fn(); } }, h('span', { class: 'ic' }, ic), h('span', {}, t));
  const el = h('main', { class: 'screen chap', style: { '--mc': m.c } },
    topBar(true, c.t),
    h('section', { class: 'hero' }, mk, h('div', { class: 'who' }, h('b', {}, m.n), h('small', {}, `N° ${String(m.no).padStart(2, '0')}`)),
      h('div', { class: 'pal big' }, Array.from({ length: PALIERS }, (_, k) => h('i', { class: k < p ? 'on' : '' })))),
    h('section', { class: 'acts' },
      act('🎧', t('a_ecoute'), () => push(Ecoute(id))),
      act('▶️', t('a_seance'), () => push(Jeu({ ch: id, mode: 'seance' }))),
      act('⏱️', t('a_chrono'), () => push(Jeu({ ch: id, mode: 'chrono' }))),
      act('⚔️', p >= 3 ? t('a_duel') : t('a_duel_lock'), () => push(Jeu({ ch: id, mode: 'duel' })), p < 3),
      isVoc ? act('🃏', t('a_memory'), () => push(Memory(id))) : null),
    isVoc && VOCAB[id] ? h('section', { class: 'fiche' + (c.gram ? ' duo' : '') }, h('div', { class: 'th' }, h('h3', {}, t('themes')), h('ul', {}, Object.values(VOCAB[id].groups).map(g => h('li', {}, g[0])))), c.gram ? h('div', { class: 'gr' }, h('h3', {}, t('grammar')), ...c.gram.map(g => h('p', { class: 'rule' }, h('b', {}, g[0] + t('sep')), g[1]))) : null) : c.rules && c.rules.length ? h('section', { class: 'fiche' }, h('h3', {}, t('rule')), h('p', { class: 'rule' }, c.rules[0][1])) : null,
    navBar(''));
  return { el, enter() { }, refresh() { replace(Chapitre(id)); } };
}

// ---------- ÉCOUTE (Assimil) ----------
function Ecoute(id) {
  const c = CH[id], m = MASKS[c.mask];
  const mk = mask(c.mask, 'idle', 'md');
  const speak = async (x, ui) => { setFace(mk, 'side'); await A.say(x, ui ? { lang: lang() } : {}); setFace(mk, 'idle'); };
  const blocks = [];
  if (c.rules) for (const [rt, txt] of c.rules) blocks.push(h('article', { class: 'rule' }, h('h3', {}, rt), h('p', {}, txt), h('button', { class: 'ghost', 'aria-label': t('listen_rule'), onclick: () => speak(txt, true) }, '🔊')));
  const ex = c.ex ? c.ex : ALLWORDS.filter(w => w.ch === id && w.pos !== 'x').map(w => [w.en, w.fr, w]);
  const exList = h('ul', { class: 'ex' }, ex.map(([en, fr, w]) => h('li', {},
    w && IMG[w.en] ? h('img', { src: 'img/voc/' + IMG[w.en].f, alt: '', loading: 'lazy' }) : null,
    h('button', { class: 'say', onclick: () => speak(en) }, '🔊 ', h('b', {}, en)), h('small', {}, fr))));
  const groups = c.kind === 'v' ? h('p', { class: 'hint' }, Object.values(VOCAB[id].groups).map(g => g[0]).join(' · ')) : null;
  let playing = false;
  const all = h('button', { class: 'cta', onclick: async () => {
    if (playing) { playing = false; A.stopVoice(); return; } playing = true; all.textContent = t('stop');
    const lis = [...exList.querySelectorAll('li')];
    for (let k = 0; k < lis.length && playing; k++) { lis.forEach(l => l.classList.remove('on')); lis[k].classList.add('on'); lis[k].scrollIntoView({ block: 'center', behavior: st.settings.motion ? 'smooth' : 'auto' }); setFace(mk, 'side'); await A.say(ex[k][0]); await new Promise(r => setTimeout(r, 1400)); }
    lis.forEach(l => l.classList.remove('on')); setFace(mk, 'win'); playing = false; all.textContent = t('listen_all'); } }, t('listen_all'));
  const el = h('main', { class: 'screen ecoute', style: { '--mc': m.c } }, topBar(true, t('a_ecoute')),
    h('section', { class: 'hero row' }, mk, h('p', { class: 'bubble' }, c.kind === 'v' ? t('ecoute_v') : t('ecoute_g'))),
    groups, ...blocks, all, exList,
    h('button', { class: 'cta', onclick: () => replace(Jeu({ ch: id, mode: 'seance' })) }, t('seance_cta')));
  return { el };
}

// ---------- Caractères des Masks en duel (transposés de leurs fiches Korong!) ----------
const TRAITS = {
  unkle_maukie: { timer: i => Math.max(6, 14 - i * 0.6), drum: 1 },
  dogxim: { dbl: i => i % 4 === 3 },
  c7h5n3o6: { hp: 11 },
  naphta: { fire: i => i % 4 === 1 },
  tsui_pen: { veil: 2000 },
  honey_buzzard: { timer: i => i % 3 === 2 ? 6 : null },
  hatra_loves: { bounce: 1000 },
  croisiere_noire: { lvl: 3, buzz: 1 },
  aube: { heal: 1 },
  silent_pact: { mute: 1 },
  maiden_call: { listen: i => i % 3 === 1 },
  plague_of_justinian: { timer: i => Math.max(5, 16 - i) },
  poisoned_well: { alt: 1 },
  cadaver_synod: { lead: 1 },
  truce: { pair: 1 },
  grand_colonel: { hp: 12, mix: 1 },
  malika: {  },
  auvergne: {  },
};
// Devises reprises des fiches, pour les Masks dont la devise convient à des enfants de 11 ans
const MOTTO = { unkle_maukie: 'Decide from the dance floor of things.', aube: 'Light dawns anew.', auvergne: 'Men become equal by covenant and right.', cadaver_synod: 'Judgement is stronger than death!', croisiere_noire: 'Shelter brings expansion.', hatra_loves: 'Surviving is striking from behind.', honey_buzzard: 'Even nothing is something that is nothing.', maiden_call: 'I\'ll come if you come.', malika: 'I am the debt of the fire.', naphta: 'Presence is the essence of power.', plague_of_justinian: 'In contagion strength.', truce: 'Do we have an agreement?', tsui_pen: 'Infinity breathes wisdom.' };

// ---------- JEU : séance, chrono, duel, révisions, défi ----------
function pickItems(opt) {
  const { ch, mode, n } = opt;
  const items = [];
  if (mode === 'revisions') {
    const keys = dueP().slice(0, n);
    for (const k of keys) { const it = forKey(k); if (it) items.push(it); }
    return items;
  }
  if (opt.boss) {
    const pool = CHS().filter(c => palier(c.id) >= 1).map(c => c.id); const chs = pool.length ? pool : CHS().map(c => c.id);
    for (let k = 0; k < n; k++) { const c = rnd.pick(chs); const it = make(c, rngFrom(rnd() * 4294967296), S.level(st, c)); if (it && it.ty !== 'pairs') items.push(it); }
    return items;
  }
  const lvl = S.level(st, ch);
  const due = dueP(new Date(), k => keyChapter(k) === ch).slice(0, Math.floor(n * .3));
  for (const k of due) { const it = forKey(k); if (it) items.push(it); }
  let guard = 0;
  while (items.length < n && guard++ < 400) {
    const it = make(ch, rngFrom(rnd() * 4294967296), mode === 'chrono' ? Math.min(lvl, 2) : lvl);
    if (!it) continue;
    if (opt.type && (opt.type === 'listen' ? !it.listen : it.ty !== opt.type || it.listen)) continue;
    if (mode === 'chrono' && !(it.ty === 'choice')) continue;
    if (items.some(x => x.q === it.q && x.ty === it.ty && (x.q || x.toks))) continue;
    items.push(it);
  }
  const out = rnd.shuffle(items);
  // Oral : une question sur cinq en séance de vocabulaire, si le navigateur reconnaît la voix
  if (SR && mode === 'seance' && CH[ch].kind === 'v') for (let k = 2; k < out.length; k += 5) {
    const w = rnd.pick(ALLWORDS.filter(x => x.ch === ch && x.pos !== 'x'));
    out[k] = { key: 'v:' + w.en, ty: 'speak', ch, ins: t('speak_ins'), q: w.en, say: w.en, word: w, ans: [w.en] };
  }
  return out;
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function keyChapter(k) {
  if (k.startsWith('v:')) { const w = ALLWORDS.find(x => x.en === k.slice(2)); return w ? w.ch : null; }
  if (/^v[a-z]:/.test(k)) return k.split(':')[1].split('.')[0];
  if (k.startsWith('n.')) return 'n1';
  return k.split('.')[0];
}
function forKey(k) {
  const ch = keyChapter(k); if (!ch || !GENS[ch]) return null;
  const word = k.startsWith('v:') ? k.slice(2) : null;
  for (let t = 0; t < 80; t++) {
    const r = rngFrom(rnd() * 4294967296); if (word) r.prefer = word;
    const it = make(ch, r, S.level(st, ch));
    if (it && (it.key === k || (it.keys && it.keys.includes(k)))) return it;
  }
  return null;
}

function Jeu(opt) {
  const mode = opt.mode, ch = opt.ch;
  const play = S.playStart(st, mode);
  const guideId = mode === 'duel' ? (opt.boss ? MODES.duel.mask : CH[ch].mask) : mode === 'chrono' ? MODES.chrono.mask : mode === 'revisions' ? MODES.review.mask : CH[ch].mask;
  const T = mode === 'duel' || mode === 'chrono' || mode === 'revisions' ? (TRAITS[guideId] || {}) : {};
  const n = mode === 'chrono' ? 40 : mode === 'duel' ? 18 : 10;
  const items = pickItems({ ...opt, n }); window.__cur = () => items[i];
  const m = MASKS[guideId];
  const mk = mask(guideId, 'look', 'md actor'); mk.classList.add('enter'); setTimeout(() => mk.classList.remove('enter'), 900);
  const bossMax = T.hp || 8;
  let errRun = 0, i = 0, okN = 0, combo = 0, best = 0, xp = 0, hp = 3, boss = bossMax, timer = 60, tInt = null, done = false, qTimer = null, sharpen = false, pairHit = 0, started = mode !== 'duel';
  if (T.mute) A.setMute(true);
  const bar = h('div', { class: 'progress' }, h('i'));
  const comboEl = h('span', { class: 'combo' });
  const bubble = h('p', { class: 'bubble', 'aria-live': 'polite' });
  const area = h('section', { class: 'area' });
  const foot = h('footer', { class: 'foot' });
  const hud = h('div', { class: 'hud' });
  const el = h('main', { class: 'screen jeu mode-' + mode + (T.mute ? ' muted' : ''), style: { '--mc': m.c } },
    h('header', { class: 'top' }, h('button', { class: 'ghost back', 'aria-label': t('quit'), onclick: () => { A.sfx('tap'); pop(); } }, '✕'), bar, comboEl),
    h('section', { class: 'stage' }, h('div', { class: 'guide' }, mk, bubble), hud), area, foot);
  if (!items.length) { area.append(h('p', { class: 'empty' }, mode === 'revisions' ? t('empty_rev') : t('empty_type'))); return { el }; }

  let prevHp = 3, prevBoss = null;
  let lastLit = false;
  const drawHud = () => {
    if (mode === 'duel') hud.replaceChildren(h('div', { class: 'hp you', 'aria-label': t('hp_you', hp) }, h('b', {}, t('you')), h('span', { class: 'pal' }, Array.from({ length: 3 }, (_, k) => h('i', { class: k < hp ? 'on' : 'burnt' + (k >= hp && k < prevHp ? ' snuff' : '') })))), h('div', { class: 'hp boss', 'aria-label': t('hp_boss', m.n, boss, bossMax) }, h('b', {}, m.n), h('span', { class: 'pal' }, Array.from({ length: bossMax }, (_, k) => h('i', { class: k < boss ? 'on' : 'burnt' + (prevBoss !== null && k >= boss && k < prevBoss ? ' snuff' : '') }))), h('small', {}, `${boss} / ${bossMax}`)));
    if (mode === 'duel') { prevHp = hp; prevBoss = boss; }
    else if (mode === 'chrono') hud.replaceChildren(h('div', { class: 'clock' + (timer <= 10 ? ' hot' : '') }, '⏱ ', timer, ' s'), h('div', { class: 'score' }, '✔ ', okN));
    else { const n = Math.max(items.length, 1); hud.replaceChildren(h('div', { class: 'goal', 'aria-label': t('goal', okN, n) }, h('span', { class: 'pal' }, Array.from({ length: Math.min(n, 14) }, (_, k) => h('i', { class: k < okN ? 'on' + (k === okN - 1 && lastLit ? ' lit' : '') : '' }))))); lastLit = false; }
  };
  const setBar = () => { bar.firstChild.style.width = (mode === 'chrono' ? (60 - timer) / 60 * 100 : i / items.length * 100) + '%'; };
  const setCombo = () => { comboEl.textContent = combo >= 2 ? `×${combo}` : ''; comboEl.classList.toggle('hot', combo >= 5); };
  if (mode === 'chrono' && TRAITS[guideId]) bubble.textContent = t('traits')[guideId];
  if (mode === 'chrono') tInt = setInterval(() => { timer--; if (timer <= 5 && timer > 0) A.sfx('tick'); drawHud(); setBar(); if (timer <= 0) finish(); }, 1000);

  function render() {
    setTimeout(() => { area.querySelector('.opt:not(:disabled), .inp, .tok')?.focus({ preventScroll: true }); const bf = window.__buf; window.__buf = null; if (bf && performance.now() - bf.t < 250) area.querySelector(`.opt[data-k="${bf.k}"]:not(:disabled)`)?.click(); }, 0);
    if (done) return;
    if (i >= items.length) return finish();
    // Filet anti-frustration : après deux erreurs de suite, un exercice plus simple du même chapitre
    if (errRun >= 2 && items[i].ch && mode !== 'revisions') {
      // Filet anti-frustration : 2 erreurs → choix à 2 réponses au niveau le plus simple ; 3 erreurs → de préférence une notion déjà solide
      const cands = []; for (let t = 0; t < 40; t++) { const e = make(items[i].ch, rngFrom(rnd() * 4294967296), 1); if (e && e.ty === 'choice') cands.push(e); }
      const two = cands.filter(e => e.opts && e.opts.length === 2), solid = c => (st.cards[c.key] || {}).stability >= 3;
      const pick = (errRun >= 3 && (two.find(solid) || cands.find(solid))) || two[0] || cands[0];
      if (pick) items[i] = pick;
    }
    if (mode === 'duel') {
      if (T.alt) { const e = make(items[i].ch || ch, rngFrom(rnd() * 4294967296), i % 2 ? 3 : 1); if (e && e.ty !== 'pairs') items[i] = e; }
      if (T.listen && T.listen(i) && CH[ch].kind === 'v') { const e = make(ch, rngFrom(rnd() * 4294967296), 2, 2); if (e) items[i] = e; }
      if (T.lvl) { const e = make(items[i].ch || ch, rngFrom(rnd() * 4294967296), T.lvl); if (e && e.ty === 'choice') items[i] = e; }
      if (T.mute && items[i].listen) for (let t = 0; t < 12; t++) { const e = make(items[i].ch || ch, rngFrom(rnd() * 4294967296), items[i].lvl || 2); if (e && !e.listen && e.ty !== 'pairs') { items[i] = e; break; } }
    }
    const it = items[i]; setBar(); setFace(mk, errRun >= 2 ? 'think' : mode === 'duel' ? 'side' : 'look');
    clearInterval(qTimer); el.querySelector('.qtimer')?.remove();
    if (errRun >= 2) bubble.textContent = t('easier');
    if (errRun < 2) bubble.textContent = it.retry ? t('again') + it.ins.charAt(0).toLowerCase() + it.ins.slice(1) : it.ins; else setTimeout(() => { bubble.textContent = it.ins; }, 1600);
    area.replaceChildren(); foot.replaceChildren();
    let word = it.word || (it.key && it.key.startsWith('v:') && ALLWORDS.find(w => w.en === it.key.slice(2)));
    if (!word && it.q && !/\b(red|blue|green|yellow|white|black|orange|pink|purple|brown|grey|blond|ginger)\b/i.test(it.q)) { const hit = (it.q.toLowerCase().match(/[a-z]+/g) || []).map(t => IMG[t] ? t : IMG[t.replace(/s$/, '')] ? t.replace(/s$/, '') : null).find(Boolean); if (hit) word = { en: hit }; }
    const pic = word && IMG[word.en] && !(it.ty === 'choice' && it.q === word.en && !it.listen) ? h('img', { class: 'pic', src: 'img/voc/' + IMG[word.en].f, alt: '' }) : null;
    if (it.listen) area.append(h('button', { class: 'bigsay', 'aria-label': t('replay_aria'), onclick: () => A.say(it.say) }, '🔊'));
    else if (it.q) area.append(h('div', { class: 'q' }, pic, h('p', {}, fmtQ(it.q)), it.say && it.ty === 'choice' && it.key.startsWith('v:') && it.q === word?.en ? h('button', { class: 'ghost', onclick: () => A.say(it.say) }, '🔊') : null));
    if (it.listen) setTimeout(() => A.say(it.say), 250);
    if (mode === 'duel') {
      const tags = [];
      if (T.dbl && T.dbl(i)) tags.push(t('tag_dbl'));
      if (T.fire && T.fire(i)) tags.push(t('tag_fire'));
      if (tags.length) area.prepend(h('p', { class: 'tag' }, tags.join(' · ')));
      const tt = T.timer && T.timer(i);
      if (tt) { const tb = h('div', { class: 'qtimer' }, h('i')); el.querySelector('.stage').append(tb); const t0 = Date.now(); tb.firstChild.style.animationDuration = tt + 's';
        if (T.drum) { let beat = 0; qTimer = setInterval(() => { A.sfx('drum'); if (++beat * 0.5 >= tt) { clearInterval(qTimer); if (!area.dataset.locked) answer(it, '\u0000', null); } }, 500); }
        else qTimer = setInterval(() => { if (Date.now() - t0 >= tt * 1000) { clearInterval(qTimer); if (!area.dataset.locked) answer(it, '\u0000', null); } }, 100); }
    }
    if (it.ty === 'speak') renderSpeak(it);
    else if (it.ty === 'choice') renderChoice(it);
    else if (it.ty === 'type') renderType(it);
    else if (it.ty === 'order') renderOrder(it);
    else if (it.ty === 'pairs') renderPairs(it);
    fitAll(el);
  }
  const fmtQ = q => { const parts = q.split('___'); return parts.flatMap((p, k) => k ? [h('span', { class: 'blank' }, '____'), p] : [p]); };

  function renderChoice(it) {
    const box = h('div', { class: 'choices' + (it.opts.length > 4 ? ' many' : '') + (it.opts.some(o => o.length > 32) ? ' long' : '') });
    it.opts.forEach((o, k) => box.append(h('button', { class: 'opt', 'data-k': k + 1, onclick: e => answer(it, o, e.currentTarget) }, tp(o))));
    area.append(box);
    if (mode === 'duel' && T.veil) { const v = h('div', { class: 'veil', 'aria-hidden': 'true' }, '🦋 🦋 🦋'); box.append(v); setTimeout(() => v.remove(), T.veil); }
    if (mode === 'duel' && T.bounce) setTimeout(() => { if (area.dataset.locked) return; const bs = [...box.querySelectorAll('.opt')]; rnd.shuffle(bs).forEach(b => box.append(b)); A.sfx('flip'); }, T.bounce);
    if (mode === 'revisions') foot.append(h('button', { class: 'cta ghost2 hum', 'aria-label': t('hum_aria'), onclick: () => { const k = it.opts.indexOf(it.ans[0]); A.hum(k % 2 === 0); setFace(mk, 'think'); } }, t('hum')));
  }
  function renderSpeak(it) {
    const pic = IMG[it.q] ? h('img', { class: 'pic', src: 'img/voc/' + IMG[it.q].f, alt: '' }) : null;
    area.replaceChildren(h('div', { class: 'q' }, pic, h('p', {}, it.q), h('button', { class: 'ghost', 'aria-label': t('listen'), onclick: () => A.say(it.q) }, '🔊')));
    const heard = h('p', { class: 'heard' });
    const mic = h('button', { class: 'bigsay mic', 'aria-label': t('speak') }, '🎙️');
    mic.onclick = () => {
      const rec = new SR(); rec.lang = LOC[PAR().learn]; rec.maxAlternatives = 5; rec.interimResults = false;
      mic.classList.add('on'); heard.textContent = '…';
      rec.onresult = e => { const alts = [...e.results[0]].map(a => a.transcript); heard.textContent = '« ' + alts[0] + ' »'; mic.classList.remove('on');
        const ok = alts.some(a => norm(a).includes(norm(it.q)) || lev(a, it.q) <= Math.max(1, Math.floor(it.q.length / 5)));
        answer(it, ok ? it.q : alts[0], mic); };
      rec.onerror = () => { mic.classList.remove('on'); heard.textContent = t('mic_off'); };
      rec.onend = () => mic.classList.remove('on');
      try { rec.start(); } catch { heard.textContent = t('mic_off'); }
    };
    area.append(mic, heard);
    foot.append(h('button', { class: 'cta ghost2', onclick: () => { i++; render(); } }, t('skip')));
    setTimeout(() => A.say(it.q), 250);
  }
  function renderType(it) {
    const inp = h('input', { class: 'inp', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': t('answer_aria'), enterkeyhint: 'done' });
    const go = h('button', { class: 'cta', onclick: () => inp.value.trim() && answer(it, inp.value, go) }, t('validate'));
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && inp.value.trim()) answer(it, inp.value, go); });
    area.append(inp); foot.append(go); setTimeout(() => inp.focus(), 60);
  }
  function renderOrder(it) {
    const sel = [], line = h('div', { class: 'line' + (it.letters ? ' letters' : '') }), bank = h('div', { class: 'bank' + (it.letters ? ' letters' : '') });
    const lab = t => t === '␣' ? '␣' : t;
    const redraw = () => { line.replaceChildren(...sel.map((s, k) => h('button', { class: 'tok', onclick: () => { A.sfx('tap'); s.b.disabled = false; sel.splice(k, 1); redraw(); } }, lab(s.t)))); go.disabled = sel.length !== it.toks.length; };
    it.toks.forEach(t => { const b = h('button', { class: 'tok', onclick: () => { A.sfx('tap'); b.disabled = true; sel.push({ t, b }); redraw(); } }, lab(t)); bank.append(b); });
    const go = h('button', { class: 'cta', disabled: true, onclick: () => answer(it, sel.map(s => s.t).join(' '), go) }, t('validate'));
    area.append(line, bank); foot.append(go);
  }
  function renderPairs(it) {
    const L = rnd.shuffle(it.pairs.map(p => p[0])), R = rnd.shuffle(it.pairs.map(p => p[1]));
    let sel = null, left = it.pairs.length, errs = 0;
    const colL = h('div', { class: 'col' }), colR = h('div', { class: 'col' });
    const tryMatch = (en, fr, bE, bF) => {
      if (it.pairs.some(p => p[0] === en && p[1] === fr)) {
        A.sfx('ok'); bE.disabled = bF.disabled = true; bE.classList.add('good'); bF.classList.add('good'); bE.dataset.n = bF.dataset.n = it.pairs.length - left + 1; if (mode !== 'chrono') bar.firstChild.style.width = (i + (it.pairs.length - left + 1) / it.pairs.length) / items.length * 100 + '%'; burst(bF, 5, m.c); A.say(en);
        if (--left === 0) { const ok = errs === 0; it.keys.forEach((k, j) => S.review(st, k, ok || j % 2 === 0)); okN += ok ? 1 : 0; settle(it, ok, null, true); }
      } else { errs++; A.sfx('bad'); [bE, bF].forEach(b => { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 400); }); combo = 0; setCombo(); setFace(mk, 'doubt'); }
    };
    const pick = (side, val, b) => {
      A.sfx('tap');
      if (sel && sel.side !== side) { const [en, fr, bE, bF] = side === 'R' ? [sel.val, val, sel.b, b] : [val, sel.val, b, sel.b]; sel.b.classList.remove('sel'); sel = null; tryMatch(en, fr, bE, bF); }
      else { if (sel) sel.b.classList.remove('sel'); sel = { side, val, b }; b.classList.add('sel'); if (side === 'L') A.say(val); }
    };
    L.forEach(v => { const b = h('button', { class: 'opt', onclick: () => pick('L', v, b) }, tp(v)); colL.append(b); });
    R.forEach(v => { const b = h('button', { class: 'opt', onclick: () => pick('R', v, b) }, tp(v)); colR.append(b); });
    area.append(h('div', { class: 'pairs' }, colL, colR));
  }

  function answer(it, given, btn) {
    if (area.dataset.locked) return; area.dataset.locked = 1;
    clearInterval(qTimer);
    const ok = given !== '\u0000' && (it.ty === 'choice' || it.ty === 'speak' ? given === it.ans[0] : matches(given, it.ans));
    const near = !ok && it.ty === 'type' && it.ans.some(a => lev(given, a) === 1 && norm(a).length > 4);
    if (it.ty === 'choice') area.querySelectorAll('.opt').forEach(b => { b.disabled = true; const t = b.textContent; if (t === it.ans[0]) b.classList.add('good'); else if (b === btn) b.classList.add('wrong'); });
    S.review(st, it.key, ok, false);
    settle(it, ok, btn, false, near, given);
  }
  function settle(it, ok, btn, pairs = false, near = false, given = '') {
    S.record(st, it.ch || ch, ok); errRun = ok ? 0 : errRun + 1;
    if (ok) {
      combo++; best = Math.max(best, combo); if (!pairs) okN++;
      lastLit = true; const gain = 10 + Math.min(combo, 10) * (mode === 'chrono' ? 2 : 1); xp += gain; if (mode !== 'duel') { pop1(bar, `+${gain} XP`, 'xp'); bar.classList.remove('lit'); void bar.offsetWidth; bar.classList.add('lit'); }
      setFace(mk, 'win'); if (st.settings.motion) { mk.classList.remove('bounce'); void mk.offsetWidth; mk.classList.add('bounce'); }
      const tier = combo > 0 && combo % 5 === 0 ? 'medium' : 'small';
      feedback(tier, btn || area, m.c); pop1(btn || area, '+' + gain);
      if (mode === 'duel') {
        let dmg = T.dbl && T.dbl(i) ? 2 : 1;
        if (T.pair) { pairHit++; dmg = pairHit >= 2 ? 1 : 0; if (pairHit >= 2) pairHit = 0; }
        if (dmg) { boss = Math.max(0, boss - dmg); A.sfx('hit'); shake(el, .5 * dmg); hitstop(mk); }
        else pop1(btn || area, '🪞', 'mirror');
      }
      if (mode === 'chrono' && sharpen) { timer += 3; sharpen = false; pop1(btn || area, '+3 s', 'time'); }
    } else {
      combo = 0; setFace(mk, mode === 'duel' ? 'angry' : 'fail'); if (st.settings.motion) { mk.classList.remove('hit'); void mk.offsetWidth; mk.classList.add('hit'); } feedback('bad', area);
      if (mode === 'duel') {
        const lead = (bossMax - boss) - (3 - hp) >= 2;
        hp -= (T.fire && T.fire(i)) || (T.dbl && T.dbl(i)) || (T.lead && lead) ? 2 : 1; hp = Math.max(0, hp);
        if (T.heal && boss < bossMax) boss++;
        if (T.pair) pairHit = 0;
      }
      if (mode === 'chrono') sharpen = true;
      if (['seance', 'revisions', 'defi'].includes(mode) && !it.retry && it.ty !== 'pairs') items.push({ ...it, retry: 1 });
    }
    setCombo(); drawHud(); if (mode !== 'chrono') bar.firstChild.style.width = Math.min(100, (i + 1) / items.length * 100) + '%';
    if (ok && combo === 3 && MOTTO[guideId] && !T.mute) { const keep = bubble.textContent; bubble.textContent = '« ' + MOTTO[guideId] + ' »'; setTimeout(() => { if (bubble.textContent.startsWith('«')) bubble.textContent = keep; }, 1800); }
    if (mode === 'chrono') { setTimeout(() => { delete area.dataset.locked; i++; render(); }, ok ? 280 : 900); if (!ok) showSol(it, false, near, given, true); return; }
    if (mode === 'duel' && i === items.length - 1 && hp > 0 && boss > 0) items.push(...pickItems({ ...opt, n: 6 }));
    showSol(it, ok, near, given);
  }
  function showSol(it, ok, near, given, quick) {
    const sol = it.ty === 'pairs' ? null : (it.ty === 'order' && it.letters ? it.ans[0].replace(/ /g, '').replace(/␣/g, ' ') : it.ans[0].replace(/ ([.?!])$/, '$1'));
    const say = ok && it.ty === 'type' && it.ans.length > 1 ? given : (it.say || (it.ty !== 'pairs' && /[a-z]/i.test(sol || '') ? sol : null));
    if (say) A.say(say);
    if (quick) return;
    { const bl = document.querySelectorAll('.screen.jeu .blank'); if (sol && it.ty !== 'pairs' && bl.length === 1) { bl[0].textContent = sol; bl[0].classList.add('filled'); } }
    let gone = 0; const next = () => { if (gone++) return; document.removeEventListener('keydown', onKey); delete area.dataset.locked; i++; if (mode === 'duel' && (hp <= 0 || boss <= 0)) return finish(); render(); };
    const cont = h('button', { class: 'cta ' + (ok ? 'ok' : 'ko'), autofocus: true, onclick: next }, t('cont'));
    const panel = h('div', { class: 'sol ' + (ok ? 'ok' : 'ko'), role: 'status' },
      h('b', {}, ok ? pickPraise() : near ? t('near') : t('sol')),
      !ok && sol ? h('p', { class: 'ans' }, sol, (sw => sw && norm(sw.en) !== norm(sw.fr) ? h('span', { class: 'gloss' }, ` = ${sw.en === sol ? sw.fr : sw.en}`) : null)(ALLWORDS.find(w => w.en === sol || w.fr === sol)), say ? h('button', { class: 'ghost', onclick: () => A.say(say) }, '🔊') : null) : null,
      !ok && given && (it.ty === 'type' || it.ty === 'order') && sol ? h('p', { class: 'mine' }, t('mine'), ...(() => { const g = (it.letters ? String(given).replace(/ /g, '').replace(/␣/g, ' ') : String(given)); const s2 = sol; return [...g].map((ch, k) => h('span', { class: ch.toLowerCase() === (s2[k] || '').toLowerCase() ? 'okc' : 'koc' }, ch)); })()) : null,
      !ok && given && it.ty === 'choice' ? h('p', { class: 'mine' }, t('mychoice'), h('span', { class: 'koc' }, given)) : null,
      !ok && it.why ? h('p', { class: 'why' }, it.why) : null,
      !ok && given && it.ty === 'choice' ? (wd => wd && norm(wd.en) !== norm(wd.fr) ? h('p', { class: 'why' }, `${given} = ${wd.en === given ? wd.fr : wd.en}`) : null)(ALLWORDS.find(w => (w.en === given || w.fr === given) && norm(given) !== norm(sol || ''))) : null,
      ok && it.ty === 'type' && it.ans.length > 1 && norm(given) !== norm(it.ans[0]) ? h('p', { class: 'why' }, t('other') + it.ans[0]) : null);
    foot.replaceChildren(panel, cont); cont.focus({ preventScroll: true });
    const onKey = e => { if (e.key === 'Enter' && e.target !== cont) { e.preventDefault(); next(); } };
    setTimeout(() => document.addEventListener('keydown', onKey), 150);
  }
  const PRAISE = [...t('praise'), ...PRAISE_L[PAR().learn]];
  const pickPraise = () => combo >= 5 ? t('in_a_row', combo) : rnd.pick(PRAISE);

  function finish() {
    if (done) return; done = true; clearInterval(tInt); A.stopVoice();
    S.playEnd(play);
    const total = mode === 'chrono' ? Math.max(i, 1) : items.length;
    const rate = okN / Math.max(1, mode === 'chrono' ? i || 1 : total);
    const won = mode === 'duel' ? boss <= 0 || (hp > 0 && rate >= .8) : rate >= .8;
    let gainP = false;
    if (opt.boss && won) st.masks.grand_colonel = st.masks.grand_colonel || new Date().toISOString();
    if (ch && mode !== 'chrono' && won) {
      const c = st.chapters[ch] || (st.chapters[ch] = { p: 0, s: 0 });
      if ((mode === 'duel' && c.p >= 3 && c.p < PALIERS) || (mode !== 'duel' && c.p < 3) || (mode !== 'duel' && c.p === 3 && rate >= .9)) { c.p = Math.min(PALIERS, c.p + (mode === 'duel' ? (c.p === 4 ? 1 : 1) : 1)); gainP = true; }
      if (c.p >= PALIERS && !st.masks[CH[ch].mask]) st.masks[CH[ch].mask] = new Date().toISOString();
    }
    if (ch) { const c = st.chapters[ch] || (st.chapters[ch] = { p: 0, s: 0 }); c.s++; if (mode === 'chrono') c.chrono = Math.max(c.chrono || 0, okN); }
    st.xp += xp; S.touchStreak(st); st.log.push({ d: new Date().toISOString().slice(0, 10), ch, mode, ok: okN, n: total }); if (st.log.length > 400) st.log.shift();
    S.save(st);
    const unlocked = ch && palier(ch) >= PALIERS && gainP;
    const label = null;
    const seenTxt = items.slice(0, Math.max(i, 1)).map(x => [x.q, ...(x.ans || []), ...(x.opts || [])].join(' ').toLowerCase()).join(' | ');
    const fill = (q, a) => { let s = String(q || '').includes('___') ? String(q).replace(/___/g, a) : ''; s = s.replace(/(^|\s)Ø\s+/g, '$1').replace(/\s+([.,!?])/g, '$1').trim(); return s ? s[0].toUpperCase() + s.slice(1) : ''; };
    const missed = []; items.forEach(x => { if (x.retry && x.ans && !missed.some(m => m.q === x.q)) missed.push({ q: x.q, full: fill(x.q, String(x.ans[0])), a: String(x.ans[0]) }); });
    const learnt = ALLWORDS.filter(w => (!ch || w.ch === ch) && w.pos !== 'x' && new RegExp('\\b' + w.en.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(seenTxt)).slice(0, 6).map(w => ({ en: w.en, fr: w.fr }));
    const done4 = items.slice(0, Math.max(i, 1)).filter(x => x.q && x.q.includes('___') && x.ans).slice(0, 8).map(x => ({ en: fill(x.q, String(x.ans[0])), fr: '' })).filter(x => x.en && x.en.split(/\s+/).length >= 3).slice(0, 4);
    if (!learnt.length) learnt.push(...done4);
    A.setMute(false);
    replace(Resultat({ mode, ch, okN, total, xp, best, won, gainP, unlocked, guideId, boss: opt.boss, label, missed: missed.slice(0, 5), learnt }));
  }
  drawHud(); if (mode !== 'duel') render();
  // Carte du Mask avant le duel : son caractère, sa règle, sa devise
  if (mode === 'duel') {
    started = false; area.replaceChildren(); foot.replaceChildren(); bubble.textContent = t('duel_go'); setFace(mk, 'angry');
    if (!T.mute) A.sig(guideId);
    area.append(h('article', { class: 'trait', style: { '--mc': m.c } }, mask(guideId, 'angry', 'xl actor'), h('h2', {}, m.n), MOTTO[guideId] ? h('q', {}, MOTTO[guideId]) : null, h('p', {}, t('traits')[guideId] || ''),
      h('div', { class: 'versus' }, h('span', { class: 'pal boss' }, ...Array.from({ length: bossMax }, () => h('i', { class: 'on' }))), h('span', {}, '⚔️'), h('span', { class: 'pal you' }, ...Array.from({ length: 3 }, () => h('i', { class: 'on' })))), h('p', { class: 'hint' }, t('duel_hint', bossMax, m.n))));
    foot.append(h('button', { class: 'cta', autofocus: true, onclick: () => { started = true; A.sfx('coin'); if (T.buzz) A.sfx('buzz'); render(); } }, t('fight')));
  }
  return { el, music: mode === 'chrono' || mode === 'duel' ? 'musique/mlr.mp3' : null, leave() { clearInterval(tInt); clearInterval(qTimer); A.setMute(false); done = true; S.save(st); } };
}

// ---------- RÉSULTAT ----------
function Resultat(r) {
  const m = MASKS[r.guideId];
  const mk = mask(r.guideId, r.won ? 'win' : 'fail', 'xl actor'); if (r.won) mk.classList.add('bounce');
  const title = r.mode === 'duel' ? (r.won ? t('duel_won') : t('duel_lost')) : r.mode === 'chrono' ? t('chrono_res', r.okN) : `${r.okN} / ${r.total}`;
  const el = h('main', { class: 'screen resultat', style: { '--mc': m.c } },
    h('section', { class: 'hero' }, mk, h('h2', {}, title)),
    h('ul', { class: 'gains' }, h('li', {}, '⭐ +', r.xp, ' XP'), h('li', {}, t('r_streak'), st.streak.n), r.best >= 3 ? h('li', {}, t('r_combo'), r.best) : null,
      r.gainP ? h('li', { class: 'big' }, t('r_palier'), palier(r.ch), ' / ', PALIERS) : null,
      r.unlocked ? h('li', { class: 'big' }, t('r_card'), MASKS[CH[r.ch].mask].n) : null,
      !r.won && r.mode !== 'chrono' && r.mode !== 'revisions' ? h('li', {}, t('need80')) : null),
    r.missed && r.missed.length ? h('section', { class: 'learn' }, h('h3', {}, t('review_h')), h('ul', {}, r.missed.map(m => h('li', {}, m.full ? h('span', { class: 'lq' }, ...m.full.split(m.a === 'Ø' ? '\u0000' : m.a).flatMap((p, k) => k ? [h('b', {}, m.a), p] : [p])) : [h('span', { class: 'lq' }, String(m.q).replace(/___/g, '…')), h('b', {}, m.a)], h('button', { class: 'ghost', 'aria-label': t('listen'), onclick: () => A.say(m.full || m.a) }, '🔈')))))
      : r.learnt && r.learnt.length ? h('section', { class: 'learn' }, h('h3', {}, r.learnt[0].fr ? t('words_h') : t('phr_h')), h('ul', {}, r.learnt.map(w => h('li', {}, h('b', { class: w.fr ? '' : 'lq' }, w.en), w.fr ? h('span', { class: 'lq' }, w.fr) : null, h('button', { class: 'ghost', 'aria-label': t('listen'), onclick: () => A.say(w.en) }, '🔈'))))) : null,
    h('div', { class: 'acts' },
      h('button', { class: 'cta', autofocus: true, onclick: () => replace(Jeu(r.boss ? { mode: 'duel', boss: 1 } : { ch: r.ch, mode: r.mode === 'duel' && r.won ? 'seance' : r.mode })) }, t('replay')),
      h('button', { class: 'cta ghost2', onclick: () => home() }, t('map_cta'))));
  setTimeout(() => { if (r.won) { const big = r.gainP || r.mode === 'duel' || r.unlocked; feedback(big ? 'large' : 'medium', mk, m.c); if (big) celebrate(mk, el.querySelector('.hero h2'), m.c); } else A.sfx('lose'); }, 200);
  return { el };
}

// ---------- MEMORY ----------
function Memory(id) {
  const words = rnd.sample(ALLWORDS.filter(w => (w.ch === id && w.pos !== 'x' && !w.en.includes(' ') || (w.ch === id && IMG[w.en])) && w.en.toLowerCase().replace(/[^a-z]/g, '') !== w.fr.split(/[ ,(]/)[0].toLowerCase().replace(/[^a-z]/g, '')), 6);
  const cards = rnd.shuffle(words.flatMap(w => [{ k: w.en, t: w.en, w, en: 1 }, { k: w.en, t: w.fr, w }]));
  let open = [], found = 0, moves = 0, t0 = Date.now();
  const m = MASKS[CH[id].mask], mk = mask(CH[id].mask, 'look', 'md');
  const land = innerWidth > innerHeight; const grid = h('section', { class: 'memory', style: { '--cols': land ? 6 : 4, '--rows': land ? 2 : 3 } });
  const info = h('p', { class: 'bubble' }, t('mem_info', LN()));
  cards.forEach(c => {
    const b = h('button', { class: 'mcard ' + (c.en ? 'en' : 'fr') + (c.t.length > 9 ? ' long' : ''), 'aria-label': t('hidden') }, h('span', { class: 'back' }, '?'), h('span', { class: 'front' }, c.en && IMG[c.k] ? h('img', { src: 'img/voc/' + IMG[c.k].f, alt: '' }) : null, tp(c.t)));
    b.onclick = () => {
      if (b.classList.contains('up') || open.length === 2) return;
      A.sfx('flip'); b.classList.add('up'); b.setAttribute('aria-label', c.t); open.push([c, b]); if (c.en) A.say(c.t); fitAll(b);
      if (open.length === 2) {
        moves++;
        const [[c1, b1], [c2, b2]] = open;
        if (c1.k === c2.k && c1.en !== c2.en) { setTimeout(() => { b1.classList.add('done'); b2.classList.add('done'); feedback('small', b2, m.c); setFace(mk, 'win'); S.review(st, 'v:' + c1.k, true); open = []; if (++found === words.length) end(); }, 350); }
        else setTimeout(() => { b1.classList.remove('up'); b2.classList.remove('up'); setFace(mk, 'doubt'); open = []; }, 900);
      }
    };
    grid.append(b);
  });
  function end() { const s = Math.round((Date.now() - t0) / 1000); const xp = Math.max(10, 80 - (moves - words.length) * 5); st.xp += xp; S.touchStreak(st); S.save(st); info.textContent = t('mem_won', moves, s, xp); feedback('large', grid, m.c); }
  const el = h('main', { class: 'screen mem', style: { '--mc': m.c, '--mimg': `url(${new URL('img/masks/' + CH[id].mask + '.webp', location.href).href})` } }, topBar(true, t('a_memory')), h('section', { class: 'hero row' }, mk, info), grid,
    h('button', { class: 'cta', onclick: () => replace(Memory(id)) }, t('new_game')));
  return { el };
}

// ---------- RÉVISIONS ----------
function Revisions() {
  const due = dueP();
  const m = MASKS[MODES.review.mask];
  const byCh = {}; due.forEach(k => { const c = keyChapter(k); if (c) byCh[c] = (byCh[c] || 0) + 1; });
  const el = h('main', { class: 'screen rev', style: { '--mc': m.c } }, topBar(false, t('nav').revisions),
    h('section', { class: 'hero row' }, mask(MODES.review.mask, due.length ? 'look' : 'win', 'md actor'), h('p', { class: 'bubble' }, due.length ? t('rev_due', due.length) : dueP(new Date(Date.now() + 864e5)).length ? t('rev_ok_tom') : t('rev_ok'))),
    h('ul', { class: 'list' }, Object.entries(byCh).map(([c, n]) => h('li', {}, mask(CH[c].mask, 'idle', 'xs'), tp(CH[c].t), h('b', {}, n)))),
    due.length ? h('button', { class: 'cta', onclick: () => push(Jeu({ mode: 'revisions' })) }, t('rev_go', Math.min(10, due.length))) : null,
    !due.length ? h('p', { class: 'hint' }, t('rev_tom', dueP(new Date(Date.now() + 864e5)).length)) : null,
    !due.length ? h('button', { class: 'cta', onclick: () => { const c = (st.log.at(-1) || {}).ch || CHS()[0].id; push(Jeu({ ch: c, mode: 'seance' })); } }, t('seance_of', CH[(st.log.at(-1) || {}).ch || CHS()[0].id].t)) : null,
    (() => { const day = 864e5, now = Date.now(); const mid = new Date(); mid.setHours(24, 0, 0, 0); const end = d => new Date(mid.getTime() + d * day); const counts = Array.from({ length: 7 }, (_, d) => d === 0 ? due.length : dueP(end(d)).length - dueP(end(d - 1)).length); const mx = Math.max(1, ...counts);
      return h('section', { class: 'forecast' }, h('h3', {}, t('next7')), h('div', { class: 'bars' }, counts.map((n, d) => h('div', { class: 'b', title: `${n}` }, h('i', { style: { height: (n ? Math.max(12, n / mx * 100) : 0) + '%' } }, h('i', { style: { height: n ? '100%' : '0%' } })), h('small', {}, n || '\u00a0'), h('small', {}, d === 0 ? t('today') : t('days')[new Date(now + d * day).getDay()])))),
        h('p', { class: 'hint' }, t('solid', S.known(st)))); })(),
    navBar('revisions'));
  return { el, refresh() { replace(Revisions()); } };
}

// ---------- DÉFI ----------
function Defi() {
  let chSel = CHS()[0].id, tySel = 'choice';
  const chs = h('div', { class: 'chips' }), tys = h('div', { class: 'chips' }), hero = h('section', { class: 'hero row defi-hero' });
  const draw = () => {
    const mc = CH[chSel].mask; hero.style.setProperty('--mc', MASKS[mc].c); hero.replaceChildren(mask(mc, 'look', 'md actor'), h('p', { class: 'bubble' }, `${MASKS[mc].n} : ${CH[chSel].t}`));
    chs.replaceChildren(...CHS().map(c => h('button', { class: 'chip' + (c.id === chSel ? ' on' : ''), style: { '--mc': MASKS[c.mask].c }, onclick: () => { chSel = c.id; A.sfx('tap'); draw(); } }, mask(c.mask, 'idle', 'xs'), tp(c.t))));
    tys.replaceChildren(...Object.entries(t('types')).map(([k, t]) => h('button', { class: 'chip' + (k === tySel ? ' on' : ''), onclick: () => { tySel = k; A.sfx('tap'); draw(); } }, { choice: '☑️ ', type: '⌨️ ', order: '🧩 ', pairs: '🔗 ', listen: '🎧 ' }[k], t)));
    fitAll(el);
  };
  const el = h('main', { class: 'screen defi' }, topBar(false, t('nav').defi), hero,
    h('h3', {}, t('chapter')), chs, h('h3', {}, t('exercise')), tys,
    h('button', { class: 'cta', onclick: () => push(Jeu({ ch: chSel, mode: 'defi', type: tySel })) }, t('launch')), navBar('defi'));
  draw();
  return { el };
}

// ---------- COLLECTION ----------
function Collection() {
  const ids = Object.keys(MASKS).sort((a, b) => MASKS[a].no - MASKS[b].no);
  const owned = id => !!st.masks[id] || (id === MODES.review.mask && S.known(st) >= 50) || (id === MODES.chrono.mask && Object.values(st.chapters).some(c => (c.chrono || 0) >= 20)) || (id === MODES.duel.mask && Object.values(st.chapters).some(c => c.p >= PALIERS));
  const how = id => { const c = CHS().find(x => x.mask === id); if (c) return t('how_ch', c.t); if (id === MODES.review.mask) return t('how_rev'); if (id === MODES.chrono.mask) return t('how_chrono'); return t('how_duel'); };
  const lockInfo = id => { const c = CHS().find(x => x.mask === id); if (!c) return h('small', { title: how(id) }, how(id)); return h('span', { class: 'lock', title: how(id), 'aria-label': how(id) }, h('span', { class: 'chn' }, String(CHS().indexOf(c) + 1).padStart(2, '0')), h('span', { class: 'pal' }, Array.from({ length: PALIERS }, (_, k) => h('i', { class: k < palier(c.id) ? 'on' : '' })))); };
  const el = h('main', { class: 'screen coll' }, topBar(false, t('nav').collection),
    h('section', { class: 'cards' }, ids.map(id => { const o = owned(id), m = MASKS[id];
      return h(o ? 'a' : 'div', { class: 'ccard' + (o ? '' : ' locked'), style: { '--mc': m.c }, href: o ? `https://mauktenieb.github.io/insertkoin/fauna-${id}.html` : null, target: '_blank', rel: 'noopener' },
        h('span', { class: 'no' }, 'N° ' + String(m.no).padStart(2, '0')), (o ? mask(id, 'win', 'md') : h('div', { class: 'disc' }, mask(id, 'idle', 'md'))), h('b', { class: 'nm' }, tp(m.n)), o ? h('small', { class: 'fl', 'aria-label': t('sheet'), title: t('sheet') }, '↗') : lockInfo(id)); })),
    navBar('collection'));
  return { el };
}

// ---------- PROGRÈS ----------
function Progres() {
  const days = {}; st.log.forEach(l => { const d = days[l.d] || (days[l.d] = { ok: 0, n: 0 }); d.ok += l.ok; d.n += l.n; });
  const last7 = Array.from({ length: 7 }, (_, k) => { const d = new Date(Date.now() - (6 - k) * 864e5).toISOString().slice(0, 10); return [d, days[d]]; });
  const maxN = Math.max(10, ...last7.map(([, v]) => v ? v.n : 0));
  const el = h('main', { class: 'screen prog' }, topBar(false, t('nav').progres),
    h('section', { class: 'kpi' }, [['⭐', st.xp, t('xp')], ['🔥', st.streak.n, t('k_days')], S.known(st) ? ['🧠', S.known(st), t('k_learnt')] : ['👀', Object.keys(st.cards).length, t('k_seen', Object.keys(st.cards).length)], ['🃏', Object.keys(st.masks).length, t('k_masks')]].map(([i, v, t]) => h('div', {}, h('span', { class: 'ic' }, i), h('b', {}, v), h('small', {}, t)))),
    h('h3', {}, t('last7')),
    h('div', { class: 'bars' }, last7.map(([d, v]) => h('div', { class: 'b', title: v ? `${v.ok} / ${v.n}` : '0' }, h('i', { style: { height: (v ? Math.max(12, v.ok / maxN * 100) : 0) + '%' } }, h('i', { style: { height: v ? '100%' : '0%' } })), h('small', {}, v ? `${v.ok}/${v.n}` : '\u00a0'), h('small', {}, t('days')[new Date(d).getDay()])))),
    h('h3', {}, t('chapters')),
    h('ul', { class: 'list' }, CHS().map(c => h('li', {}, mask(c.mask, 'idle', 'xs'), tp(c.t), h('span', { class: 'pal' }, Array.from({ length: PALIERS }, (_, k) => h('i', { class: k < palier(c.id) ? 'on' : '' })))))),
    navBar('progres'));
  return { el };
}

// ---------- RÉGLAGES ----------
// Mesures de plaisir de jeu des 30 derniers jours, calculées sur cet appareil
function mesures() {
  const m = S.plaisir(st), pc = v => v == null ? '–' : t('pct', Math.round(v * 100));
  const row = (pic, t, v) => h('li', {}, h('span', {}, pic + ' ' + t), h('b', {}, v));
  return h('section', { class: 'mesures' }, h('h3', {}, t('mes_h')),
    h('ul', {}, row('▶', t('m_parties'), String(m.parties)), row('⏱', t('m_duree'), m.duree == null ? '–' : Math.max(1, Math.round(m.duree / 60)) + t('min')),
      row('⏹', t('m_ab'), pc(m.abandons)), row('🔁', t('m_ret'), pc(m.retour)), row('⚔', t('m_duel'), pc(m.duel))));
}
function Reglages() {
  const sl = (k, t) => h('label', { class: 'set' }, h('span', {}, t), h('input', { type: 'range', min: 0, max: 1, step: .05, value: st.settings[k], oninput: e => { st.settings[k] = +e.target.value; A.setVolumes(st.settings); }, onchange: () => { S.save(st); if (k === 'voice') A.say(HELLO[PAR().learn]); else A.sfx('ok'); } }));
  const tg = (k, t) => h('label', { class: 'set' }, h('span', {}, t), h('input', { type: 'checkbox', checked: !!st.settings[k], onchange: e => { st.settings[k] = e.target.checked ? 1 : 0; A.setVolumes(st.settings); S.save(st); } }));
  const code = h('textarea', { class: 'code', rows: 3, 'aria-label': t('code_aria') });
  const el = h('main', { class: 'screen regl' }, topBar(false, t('nav').reglages),
    sl('voice', t('s_voice')), sl('sfx', t('s_sfx')), sl('music', t('s_music')), tg('motion', t('s_motion')), tg('webvoice', t('s_webvoice')),
    h('button', { class: 'set langs-go', onclick: () => { A.sfx('tap'); push(Langues()); } }, h('span', {}, t('s_langs')), h('b', {}, `${ENDO[PAR().ui]} → ${cap(LN())} · ${t('rs')[st.r || 'intense']} ${st.n || '1'}`)),
    mesures(),
    h('h3', {}, t('save_h')),
    h('p', { class: 'hint' }, t('save_hint')),
    code,
    h('div', { class: 'acts' }, h('button', { class: 'cta ghost2', onclick: () => { code.value = S.exportCode(st); code.select(); } }, t('code')),
      h('button', { class: 'cta ghost2', onclick: () => { try { st = S.importCode(code.value); S.save(st); A.setVolumes(st.settings); applyP(); code.value = t('loaded'); } catch { code.value = t('badcode'); } } }, t('load'))),
    h('p', { class: 'credits' }, t('credits'), h('a', { href: 'CREDITS.md', target: '_blank' }, t('credits_a'))),
    navBar('reglages'));
  return { el };
}

// ---------- LANGUES ----------
// Langue parlée, langue apprise, classe ; un parcours sans chapitre reste grisé
function Langues(first = false) {
  let ui = st.p ? PAR().ui : lang(), learn = st.p ? PAR().learn : null, r = st.r || 'intense', n = st.n || '1';
  const has = (p, rr, nn) => CHAPTERS.some(x => x.p === p && (!rr || x.r === rr) && (!nn || x.n === nn));
  const el = h('main', { class: 'screen langs' });
  let fk = null;
  const chip = (on, lab, fn, dis = false) => h('button', { class: 'chip' + (on ? ' on' : ''), disabled: dis, 'aria-pressed': on ? 'true' : 'false', 'data-f': lab, onclick: () => { A.sfx('tap'); fn(); fk = lab; draw(); } }, lab);
  const row = (ic, lab, kids) => h('section', { class: 'lrow', role: 'group', 'aria-label': lab }, h('span', { class: 'ic', title: lab, 'aria-hidden': 'true' }, ic), h('div', { class: 'chips' }, kids));
  function draw() {
    setLang(ui);
    const ps = PARCOURS.filter(p => p.ui === ui);
    if (!ps.some(p => p.learn === learn && has(p.id))) learn = (ps.find(p => has(p.id)) || {}).learn || null;
    const P = ps.find(p => p.learn === learn);
    if (P && !has(P.id, r)) r = RYTHMES.find(x => has(P.id, x)) || r;
    if (P && !has(P.id, r, n)) n = NIVEAUX.find(x => has(P.id, r, x)) || n;
    const ok = P && has(P.id, r, n);
    el.replaceChildren(
      first ? h('header', { class: 'top' }, h('span'), h('h1', {}, '🌐'), h('span')) : topBar(true, t('langs_screen')),
      h('section', { class: 'hero' }, mask('unkle_maukie', 'win', 'md')),
      row('🗣️', t('i_speak'), Object.keys(ENDO).map(l => chip(l === ui, ENDO[l], () => { ui = l; }))),
      row('🎯', t('i_learn'), ps.map(p => chip(p.learn === learn, (has(p.id) ? '' : '🔒 ') + cap(t('langs')[p.learn]), () => { learn = p.learn; }, !has(p.id)))),
      row('⏱️', t('r_row'), RYTHMES.map(x => chip(x === r, t('rs')[x], () => { r = x; }, !P || !has(P.id, x)))),
      row('📶', t('n_row'), NIVEAUX.map(x => chip(x === n, x, () => { n = x; }, !P || !has(P.id, r, x)))),
      !ok ? null : h('button', { class: 'cta', onclick: () => { st.p = P.id; st.r = r; st.n = n; S.save(st); applyP(); while (stack.length) stack.pop()?.leave?.(); push(Carte()); } }, '▶️ ' + t('go')));
    fitAll(el);
    if (fk) [...el.querySelectorAll('.chip')].find(b => b.dataset.f === fk)?.focus({ preventScroll: true });
  }
  draw();
  return { el, leave() { if (st.p) applyP(); } };
}

// ---------- démarrage ----------
async function boot() {
  if (!st.p) setLang(guess()); else applyP();
  A.setVolumes(st.settings);
  const dl = Promise.all([A.loadVoices(), Promise.resolve()]);
  document.addEventListener('pointerdown', () => { A.unlock(); const top = stack[stack.length - 1]; const mu = top && (top.music === undefined ? 'musique/sun.mp3' : top.music); if (mu) A.playMusic(mu); }, { once: true });
  if (st.p) push(Carte()); else push(Langues(true));
  await dl;
  addEventListener('pagehide', () => S.save(st)); document.addEventListener('visibilitychange', () => { if (document.hidden) S.save(st); });
  if (S.locked) alert(t('locked'));
  navigator.serviceWorker?.register('sw.js').catch(() => {});
  // raccourcis clavier : 1-7 pour les options
  document.addEventListener('keydown', e => { if (/^[1-7]$/.test(e.key) && !(e.target instanceof HTMLInputElement)) { const b = document.querySelector(`.area:not([data-locked]) .opt[data-k="${e.key}"]:not(:disabled)`); if (b) b.click(); else window.__buf = { k: e.key, t: performance.now() }; } });
  window.__a6e = { st: () => st, make, GENS };
}
boot();
