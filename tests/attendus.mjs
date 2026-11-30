// Couverture des attendus de fin de 6e en anglais (Eduscol, document 56040 : « Attendus de fin d'année de 6e, anglais »).
// Chaque attendu reçoit un critère explicite sur les exercices produits par js/gen.js (et l'exercice de prononciation de js/app.js).
// Les exercices d'interaction se répondent par écrit ou à l'écoute : l'appli simule l'échange, sans partenaire.
// État : traité = au moins 2 consignes distinctes et 30 exercices ; partiel = au moins 1 exercice ; absent = 0.
// Usage : node tests/attendus.mjs [exercices par générateur et par niveau, 30 par défaut]
import { make, GENS, rngFrom } from '../js/gen.js';
import { CHAPTERS, VOCAB } from '../js/data.js';
const N = +process.argv[2] || 30;
const words = s => (s || '').trim().split(/\s+/).filter(Boolean).length;
const phrases = s => ((s || '').match(/[.!?](\s|$)/g) || []).length;
const ans0 = it => (it.ans && it.ans[0]) || '';
const speakSent = it => it.ty === 'speak' && words(it.say) >= 3;

const A = [
  ['Compréhension de l\'oral', 'Suivre le fil d\'une histoire simple', it => it.key === 'co.tale' || (it.listen && phrases(it.say) >= 2)],
  ['Compréhension de l\'oral', 'Comprendre un message oral court', it => it.listen && words(it.say) >= 3],
  ['Compréhension de l\'oral', 'Comprendre une consigne orale et agir', it => it.key === 'co.cmd' || (it.listen && /!\s*$/.test(it.say || ''))],
  ['Compréhension de l\'écrit', 'Comprendre des textes courts et simples', it => !it.listen && /^Lis |texte|Vrai ou faux|description/i.test(it.ins)],
  ['Compréhension de l\'écrit', 'Identifier la trame narrative d\'un récit', it => /^Complète le conte|histoire|récit/i.test(it.ins) && !/intrus/.test(it.ins)],
  ['Compréhension de l\'écrit', 'Traiter les informations et agir', it => /Règlement|Indication de scène|consigne/i.test(it.ins)],
  ['Expression orale en continu', 'Repères phonologiques (accent tonique, intonation, -s final)', it => /prononce|accentuée|question ou affirmation/i.test(it.ins) || it.ty === 'speak'],
  ['Expression orale en continu', 'Se présenter et présenter les autres', it => speakSent(it) && /^(I'm|I am|My |This is|He's|She's|He is|She is)/.test(it.say)],
  ['Expression orale en continu', 'Raconter', it => speakSent(it) && /\b(was|were|went|had|did|\w+ed)\b/.test(it.say)],
  ['Expression orale en continu', 'Décrire son environnement, des personnes, exprimer ses goûts', it => speakSent(it)],
  ['Interaction orale', 'Échanger des informations', it => it.key === 'int.ask'],
  ['Interaction orale', 'Exprimer ses émotions, ses souhaits, réagir', it => it.key === 'int.react'],
  ['Interaction orale', 'Clarifier ou faire clarifier', it => it.key === 'int.clarify'],
  ['Interaction orale', 'Établir un contact (saluer, prendre congé, remercier)', it => it.key === 'int.contact'],
  ['Expression écrite', 'Épeler, copier, écrire sous la dictée', it => (it.ty === 'type' && (it.listen || /^Écris le mot|en entier/.test(it.ins))) || /Remets les lettres/.test(it.ins)],
  ['Expression écrite', 'Raconter (écrit)', it => (it.ty === 'type' || it.ty === 'order') && /prétérit/i.test(it.ins) && words(ans0(it)) >= 4],
  ['Expression écrite', 'Écrire des phrases simples sur une trame connue', it => (it.ty === 'order' || it.ty === 'type') && words(ans0(it)) >= 3],
  ['Expression écrite', 'Écrire pour décrire, informer, donner un avis', it => it.ty === 'type' && /^(Décris|Présente|Donne ton avis|Écris une phrase)/.test(it.ins)],
  ['Médiation', 'Prendre des notes, paraphraser', it => /paraphras|reformul|notes/i.test(it.ins)],
  ['Médiation', 'Expliciter un message pour autrui (traduire)', it => /^Traduis/.test(it.ins)],
  ['Médiation', 'Identifier des repères culturels', it => /Fêtes|nationalité|pays|culture/i.test(it.ins)],
  ['Médiation', 'Coopérer, contribuer à un échange', it => !/^int\./.test(it.key) && /équipe|ensemble|camarade/i.test(it.ins)],
];

const items = [];
for (const c of CHAPTERS) for (let gi = 0; gi < GENS[c.id].length; gi++) for (let lvl = 1; lvl <= 3; lvl++) for (let k = 0; k < N; k++) {
  let it; try { it = make(c.id, rngFrom(c.id.charCodeAt(1) * 1e6 + gi * 1e5 + lvl * 1e4 + k), lvl, gi); } catch { continue; }
  if (it) items.push(it);
}
// exercice de prononciation de js/app.js : un mot du vocabulaire, dit au micro
for (const ch of Object.values(VOCAB)) for (const [, list] of Object.values(ch.groups)) for (const [en] of list) items.push({ ty: 'speak', ins: 'Dis le mot à voix haute.', q: en, say: en });

const rows = A.map(([comp, att, f]) => {
  const hit = items.filter(it => { try { return f(it); } catch { return false; } });
  const ins = new Set(hit.map(it => it.ins.replace(/ : .*$/, '') + (it.listen ? ' (écoute)' : '')));
  const etat = hit.length >= 30 && ins.size >= 2 ? 'traité' : hit.length ? 'partiel' : 'absent';
  return { comp, att, n: hit.length, c: ins.size, etat, ex: [...ins].slice(0, 2).join(' / ') };
});
console.log('| Compétence | Attendu | Exercices | Consignes | État | Exemples de consignes |');
console.log('|---|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.comp} | ${r.att} | ${r.n} | ${r.c} | ${r.etat} | ${r.ex} |`);
const t = k => rows.filter(r => r.etat === k).length;
console.log(`\nattendus traités : ${t('traité')} / ${rows.length} ; partiels : ${t('partiel')} ; absents : ${t('absent')} (exercices examinés : ${items.length})`);
