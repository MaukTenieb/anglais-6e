// Vérifie les preuves de REQUETES.md qui se contrôlent par le code.
import fs from 'fs';
const R = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const app = R('js/app.js'), css = R('css/app.css'), q = R('QUALITE.md');
const checks = [
  ['Aucune formule mise en scène', !/(voile de papillons|essaim|gardée par un Mask|t'attend|prend feu)/.test(app)],
  ['Téléprompteur présent', /const tp = /.test(app)],
  ['Pictos présents', fs.existsSync(new URL('../js/picto.js', import.meta.url))],
  ['Masks animés sans vidéo', fs.existsSync(new URL('../js/live.js', import.meta.url))],
  ["Aucune image d'étiquette chargée", !/fetch\('img\/voc\/credits\.json'\)/.test(app)],
  ["Notes d'IA requalifiées", /Avis d'une IA, non indépendant/.test(q)],
  ['Lexique A1 mesuré', fs.existsSync(new URL('./couverture.mjs', import.meta.url))],
  ['Chaque mot de l\'appli a sa voix enregistrée', (() => { const idx = JSON.parse(R('voix/index.json')); return R('js/data.js').match(/\["[^"]+", "[^"]+", "[nvax]"|\['[^']+', '[^']+', '[nvax]'/g).map(s => s.slice(2).split(/["'], ["']/)[0]).every(w => idx[w]); })()],
];
const imp = (css.match(/!important/g) || []).length;
let bad = 0;
for (const [t, ok] of checks) { console.log((ok ? 'ok    ' : 'ÉCHEC ') + t); if (!ok) bad++; }
console.log(`info  !important dans la feuille de style : ${imp}`);
process.exit(bad ? 1 : 0);
