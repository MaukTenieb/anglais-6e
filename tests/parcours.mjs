// Couverture par parcours et par classe (docs/TRILINGUE.md, étape 4) : chapitres, exercices distincts, voix enregistrées.
import { readFileSync } from 'node:fs';
import { CHAPTERS, PARCOURS, RYTHMES, NIVEAUX } from '../js/data.js';
import { make, rngFrom } from '../js/gen.js';
const idx = JSON.parse(readFileSync(new URL('../voix/index.json', import.meta.url)));
const key = (l, t) => (l === 'en' ? t : l.toUpperCase() + ':' + t);
const N = +process.argv[2] || 600;
let tot = 0;
console.log('| Parcours | Rythme | Niveau | Chapitres | Exercices distincts | Phrases à dire avec voix enregistrée |');
console.log('|---|---|---|---|---|---|');
for (const p of PARCOURS) for (const r of RYTHMES) for (const n of NIVEAUX) {
  const chs = CHAPTERS.filter(c => c.p === p.id && c.r === r && c.n === n);
  const seen = new Set(), says = new Set();
  for (const c of chs) for (let k = 0; k < N; k++) { const it = make(c.id, rngFrom(k * 104729 + c.id.length), 1 + k % 3); if (!it) continue; tot++;
    seen.add(JSON.stringify([it.q, it.ans, it.toks, it.pairs])); if (it.say) says.add(it.say); }
  const rec = [...says].filter(s => idx[key(p.learn, s)]).length;
  console.log(`| ${p.id} | ${r} | ${n} | ${chs.length} | ${seen.size} | ${says.size ? `${rec} / ${says.size} (${Math.round(rec / says.size * 100)} %)` : '–'} |`);
}
console.log(`\nexercices examinés : ${tot}`);
if (!tot) process.exit(1);
