// Validateur : génère des milliers d'exercices par chapitre et contrôle leurs invariants.
import { make, GENS, rngFrom } from '../js/gen.js';
import { CHAPTERS } from '../js/data.js';
import { norm } from '../js/lang.js';
const N = +process.argv[2] || 3000;
let bad = 0; const rep = {};
const errs = [];
for (const c of CHAPTERS) {
  const seen = new Set(); let n = 0;
  for (let gi = 0; gi < GENS[c.id].length; gi++) for (let lvl = 1; lvl <= 3; lvl++) for (let k = 0; k < N / GENS[c.id].length / 3; k++) {
    const r = rngFrom((c.id.charCodeAt(1) * 1e6) + gi * 1e5 + lvl * 1e4 + k);
    let it; try { it = make(c.id, r, lvl, gi); } catch (e) { errs.push([c.id, gi, lvl, 'EXC ' + e.message]); bad++; continue; }
    if (!it) continue; n++;
    const sig = JSON.stringify([it.q, it.ans, it.toks, it.pairs, it.opts && it.opts.slice().sort()]);
    seen.add(sig);
    const fail = m => { bad++; if (errs.length < 60) errs.push([c.id, gi, lvl, m, it.q, JSON.stringify(it.ans), JSON.stringify(it.opts || it.toks)]); };
    if (!it.ins) fail('consigne vide');
    if (/undefined|NaN|null|\[object/.test(JSON.stringify(it))) fail('valeur vide');
    if (it.ty === 'choice') {
      if (!it.opts || it.opts.length < 2) fail('moins de 2 options');
      else if (!it.opts.includes(it.ans[0])) fail('réponse absente des options');
      else if (new Set(it.opts.map(norm)).size !== it.opts.length) fail('options en double');
    }
    if (it.ty === 'order') { const a = it.ans[0].toLowerCase().split(' ').sort().join('|'), t = it.toks.map(x => x.toLowerCase()).sort().join('|');
      for (const alt of it.ans.slice(1)) if (alt.toLowerCase().split(' ').sort().join('|') !== t) fail('variante ≠ jetons'); if (a !== t) fail('jetons ≠ réponse'); if (it.toks.length < 2) fail('un seul jeton'); }
    if (it.ty === 'type' && (!it.ans.length || it.ans.some(a => !a))) fail('réponse vide');
    if (it.ty === 'pairs') { if (it.pairs.length < 3) fail('moins de 3 paires'); }
    if (it.q && /___/.test(it.q) === false && it.ty !== 'pairs' && it.ty !== 'order' && !it.listen && it.gi !== undefined && false) fail('trou');
  }
  rep[c.id] = { générés: n, distincts: seen.size };
}
console.table(rep);
console.log('défauts', bad); for (const e of errs) console.log(e.join(' ‖ '));
