// Sauvegarde (skill save-systems) : JSON versionné, copie de secours, migration, lecture défensive.
import { fsrs, createEmptyCard, Rating } from './vendor-fsrs.js';

export const SAVE_VERSION = 1;
const KEY = 'a6e.save', BAK = 'a6e.save.bak';
const F = fsrs({ request_retention: 0.9, enable_fuzz: true, maximum_interval: 365 });

function fresh() {
  return {
    version: SAVE_VERSION, xp: 0, streak: { n: 0, last: null }, chapters: {}, cards: {}, masks: {},
    log: [], acc: {}, p: null, r: null, n: null, settings: { music: 0.5, sfx: 0.8, voice: 1, motion: (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 0 : 1, webvoice: 1 },
  };
}
function migrate(d) {
  // version 1 : forme initiale. Les versions suivantes ajouteront ici leurs étapes.
  const f = fresh();
  const m = { ...f, ...d, settings: { ...f.settings, ...(d.settings || {}) }, version: SAVE_VERSION };
  // Sauvegardes d'avant le choix de langue : parcours français → anglais
  if (!m.p) m.p = 'fr-en';
  // Sauvegardes d'avant les rythmes : parcours intense, niveau 1
  if (!m.r) { m.r = 'intense'; m.n = '1'; }
  delete m.cl; delete m.lv;
  return m;
}
const ok = d => d && Number.isInteger(d.version) && typeof d.xp === 'number' && d.cards && typeof d.cards === 'object' && d.chapters && typeof d.chapters === 'object' && Array.isArray(d.log ?? []);
function read(k) {
  try { const t = localStorage.getItem(k); if (!t) return null; const d = JSON.parse(t); return ok(d) ? d : null; } catch { return null; }
}
// Sauvegarde d'une version plus récente : on la protège au lieu de l'écraser
export let locked = false;
export function load() {
  const d = read(KEY) || read(BAK);
  if (!d) return fresh();
  if (d.version > SAVE_VERSION) { locked = true; return fresh(); }
  return migrate(d);
}
export function save(st) {
  if (locked) return false;
  try {
    const t = JSON.stringify(st), p = localStorage.getItem(KEY);
    if (p === t) return true;
    if (p && read(KEY)) localStorage.setItem(BAK, p);
    localStorage.setItem(KEY, t);
    return true;
  } catch { return false; }
}
export function exportCode(st) { return btoa(unescape(encodeURIComponent(JSON.stringify(st)))); }
export function importCode(code) { const d = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (!ok(d) || d.version > SAVE_VERSION) throw new Error('code'); return migrate(d); }

// Cartes de révision (FSRS)
export function review(st, key, ok, hard = false, now = new Date()) {
  const raw = st.cards[key];
  const card = raw ? { ...raw, due: new Date(raw.due), last_review: raw.last_review ? new Date(raw.last_review) : undefined } : createEmptyCard(now);
  const g = ok ? (hard ? Rating.Hard : Rating.Good) : Rating.Again;
  const n = F.next(card, now, g).card;
  st.cards[key] = { ...n, due: n.due.toISOString(), last_review: n.last_review ? n.last_review.toISOString() : null };
}
export function dueKeys(st, now = new Date(), filter = null) {
  return Object.entries(st.cards).filter(([k, c]) => new Date(c.due) <= now && (!filter || filter(k))).sort((a, b) => new Date(a[1].due) - new Date(b[1].due)).map(([k]) => k);
}
export function known(st) { return Object.values(st.cards).filter(c => c.stability >= 7).length; }

// Série de jours
export function touchStreak(st, now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  if (st.streak.last === day) return;
  const y = new Date(now - 864e5).toISOString().slice(0, 10);
  st.streak.n = st.streak.last === y ? st.streak.n + 1 : 1;
  st.streak.last = day;
}
// Réussite récente par chapitre, pour viser 85 %
export function record(st, ch, ok) {
  const a = st.acc[ch] || (st.acc[ch] = { h: [], lvl: level(st, ch) });
  a.h.push(ok ? 1 : 0); if (a.h.length > 20) a.h.shift();
  if (a.h.length >= 8) {
    const r = a.h.reduce((x, y) => x + y, 0) / a.h.length;
    if (r > 0.9 && a.lvl < 4) { a.lvl++; a.h = a.h.slice(-4); }
    else if (r < 0.75 && a.lvl > 1) { a.lvl--; a.h = a.h.slice(-4); }
  }
}
// Un chapitre neuf démarre au niveau moyen déjà atteint ailleurs
export function level(st, ch) {
  if (st.acc[ch]) return st.acc[ch].lvl;
  const l = Object.values(st.acc).map(a => a.lvl);
  return l.length ? Math.max(1, Math.round(l.reduce((x, y) => x + y, 0) / l.length)) : 1;
}

// Mesures de plaisir de jeu, calculées sur l'appareil : zéro donnée envoyée ailleurs.
// Chaque partie lancée laisse une ligne { d: jour, m: mode, fin: 0 ou 1, dur: secondes } ; 300 lignes au plus.
const day = t => new Date(t).toISOString().slice(0, 10);
export function playStart(st, mode, now = Date.now()) {
  const p = { d: day(now), m: mode, t0: now, fin: 0 };
  st.plays = [...(st.plays || []), p].slice(-300);
  return p;
}
export function playEnd(p, now = Date.now()) { p.fin = 1; p.dur = Math.round((now - p.t0) / 1000); }
export function plaisir(st, now = Date.now()) {
  const P = (st.plays || []).filter(p => now - p.t0 < 30 * 864e5);
  const fin = P.filter(p => p.fin && p.dur > 0).map(p => p.dur).sort((a, b) => a - b);
  const days = [...new Set(P.map(p => p.d))].filter(d => d !== day(now)).sort();
  const next = d => day(new Date(d + 'T12:00:00Z').getTime() + 864e5);
  const has = new Set(P.map(p => p.d));
  return {
    parties: P.length,
    duree: fin.length ? fin[fin.length >> 1] : null,
    abandons: P.length ? P.filter(p => !p.fin).length / P.length : null,
    retour: days.length ? days.filter(d => has.has(next(d))).length / days.length : null,
    duel: P.length ? P.filter(p => p.m === 'duel').length / P.length : null,
  };
}
