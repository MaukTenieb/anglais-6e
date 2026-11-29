// Échantillon aléatoire pour relecture externe : node tools/sample.mjs graine nombre sortie.json
import { make, rngFrom } from '../js/gen.js';
import { CHAPTERS } from '../js/data.js';
import { writeFileSync } from 'fs';
const [seed = 424242, N = 210, out = '/tmp/audit/sample.json'] = process.argv.slice(2);
const r = rngFrom(+seed), res = [];
for (let k = 0; k < +N; k++) {
  const c = CHAPTERS[k % CHAPTERS.length];
  const it = make(c.id, rngFrom(Math.floor(r() * 4e9)), 1 + Math.floor(r() * 3));
  res.push({ n: k + 1, chapitre: c.t, type: it.ty, consigne: it.ins, question: it.q || '', options: it.opts || null, jetons: it.toks ? (it.letters ? it.toks.join('') : it.toks.join(' | ')) : null, paires: it.pairs || null, reponses_acceptees: it.ans || null, explication: it.why || null, phrase_lue: it.say || null });
}
writeFileSync(out, JSON.stringify(res, null, 1)); console.log(res.length);
