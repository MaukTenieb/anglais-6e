// Rassemble les phrases à pré-enregistrer : mots, exemples, phrases fixes (récurrentes au tirage).
import { make, GENS, rngFrom, ALLWORDS } from '../js/gen.js';
import { CHAPTERS, MASKS, HOURS } from '../js/data.js';
import { numberWords, ordinalWords, DAYS, MONTHS } from '../js/lang.js';
const out = new Map(); // texte -> voix
const add = (t, v) => { if (t && !out.has(t)) out.set(t, v); };
for (const c of CHAPTERS) {
  const v = MASKS[c.mask].voice;
  (c.ex || []).forEach(e => add(e[0], v));
  const cnt = new Map();
  for (let k = 0; k < 6000; k++) { const it = make(c.id, rngFrom(k * 31 + c.id.charCodeAt(1)), 1 + k % 3); if (it && it.say) cnt.set(it.say, (cnt.get(it.say) || 0) + 1); }
  for (const [t, n] of cnt) if (n >= +(process.env.MINF || 6)) add(t, v);
  if (c.kind === 'v') ALLWORDS.filter(w => w.ch === c.id).forEach(w => add(w.en, v));
}
const tv = MASKS.truce.voice;
for (let n = 0; n <= 100; n++) add(numberWords(n), tv);
for (let n = 1; n <= 31; n++) add(ordinalWords(n), tv);
DAYS.forEach(d => add(d[0], tv)); MONTHS.forEach(m => add(m[0], tv));
HOURS.forEach(h => h[2].forEach(x => add(x, MASKS.maiden_call.voice)));
// règles en français, voix française

console.log(JSON.stringify([...out].map(([t, v]) => ({ t, v }))));
