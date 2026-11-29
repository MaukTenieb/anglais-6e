// Couverture du lexique A1 du programme de 6e par les mots et exercices de l'appli
import fs from 'fs';
import { ALLWORDS } from '../js/gen.js';
const P = JSON.parse(fs.readFileSync(new URL('./programme6e.json', import.meta.url)));
const src = fs.readFileSync(new URL('../js/gen.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../js/data.js', import.meta.url), 'utf8');
const norm = s => s.toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
const words = new Set(ALLWORDS.map(w => norm(w.en)));
const txt = norm(src);
let tot = 0, ok = 0; const miss = {};
for (const [th, list] of Object.entries(P.A1)) {
  for (const w of list) { tot++; const n = norm(w); const hit = words.has(n) || words.has(n.replace(/s$/, '')) || new RegExp('\\b' + n + '\\b').test(txt); if (hit) ok++; else (miss[th] = miss[th] || []).push(w); }
}
console.log(`mots A1 du programme présents : ${ok} / ${tot} (${Math.round(ok / tot * 100)} %)`);
for (const [th, l] of Object.entries(miss)) console.log(' manque', th, ':', l.join(', '));
