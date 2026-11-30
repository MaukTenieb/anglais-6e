// Langue de l'écran : textes dans js/i18n/<langue>.js, choisis d'après le parcours de l'élève.
import fr from './i18n/fr.js';
import en from './i18n/en.js';
import hu from './i18n/hu.js';
const D = { fr, en, hu };
// Nom de chaque langue dans sa propre langue, pour l'écran de choix
export const ENDO = { fr: 'Français', en: 'English', hu: 'Magyar' };
let cur = 'fr';
export const lang = () => cur;
export function setLang(l) { cur = D[l] ? l : 'fr'; document.documentElement.lang = cur; }
export function t(k, ...a) { const v = D[cur][k] ?? D.fr[k]; return typeof v === 'function' ? v(...a) : v ?? k; }
// Langue de l'appareil, parmi les trois, pour le premier lancement
export const guess = () => (navigator.languages || [navigator.language || 'fr']).map(x => String(x).slice(0, 2)).find(x => D[x]) || 'fr';
export const DICT = D;
