// Générateurs d'exercices. Chaque générateur reçoit un tirage (rng) et un niveau (1 à 3)
// et rend un exercice complet. Toutes les variations restent dans le vocabulaire et les règles des leçons.
import { VOCAB, HOURS } from './data.js';
import { HU_GENS } from './hu-gen.js';
import { article, plural, third, ing, past, isRegularPast, PAST_TAUGHT, BE, BE_PAST, numberWords, ordinalWords, ordinalSuffix, DAYS, MONTHS } from './lang.js';

// ---------- tirage reproductible ----------
export function rngFrom(seed) {
  let a = seed >>> 0;
  const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.pick = arr => arr[Math.floor(r() * arr.length)];
  r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  r.shuffle = arr => { const b = arr.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  r.sample = (arr, k) => r.shuffle(arr).slice(0, k);
  return r;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
// Tirage d'un mot, avec un mot imposé quand les révisions ciblent une carte précise
const pw = (r, pool) => (r.prefer && pool.find(w => w.en === r.prefer)) || r.pick(pool);
const uniq = a => [...new Set(a)];

// ---------- banques ----------
export function words(ch) {
  const out = [];
  for (const [gk, [gfr, list]] of Object.entries(VOCAB[ch].groups))
    for (const [en, fr, pos, o = {}] of list) out.push({ en, fr, pos, o, g: gk, gfr, ch });
  return out;
}
export const ALLWORDS = Object.keys(VOCAB).flatMap(words);

// Objets de la classe et des leçons, avec genre français pour les traductions
// Quasi-synonymes à ne jamais opposer dans une même question (porte des correcteurs indépendants)
const SYN = [['fat', 'big', 'chubby'], ['forest', 'woods'], ['act out', 'perform'], ['hike', 'have a walk'], ['curious', 'talkative'], ['sporty', 'hard-working', 'energetic'], ['bird', 'parrot'], ['my fingers', 'my hand'], ['my foot', 'my legs'], ['frightened', 'worried', 'scared']];
export const near = (a, b) => a !== b && SYN.some(g => g.includes(a) && g.includes(b));
const OBJ = [
  ['pen', 'stylo', 'm'], ['highlighter', 'surligneur', 'm'], ['pencil case', 'trousse', 'f'], ['school bag', 'sac de classe', 'm'], ['book', 'livre', 'm'], ['copybook', 'cahier', 'm'], ['notebook', 'carnet', 'm'], ['workbook', "cahier d'exercices", 'm'], ['dictionary', 'dictionnaire', 'm'], ['eraser', 'gomme', 'f'], ['diary', 'agenda', 'm'], ['calculator', 'calculatrice', 'f'], ['backpack', 'sac à dos', 'm'], ['umbrella', 'parapluie', 'm'], ['clock', 'horloge', 'f'], ['bike', 'vélo', 'm'], ['car', 'voiture', 'f'], ['dress', 'robe', 'f'], ['jacket', 'veste', 'f'], ['hat', 'chapeau', 'm'], ['guitar', 'guitare', 'f'], ['lamp', 'lampe', 'f'], ['chair', 'chaise', 'f'], ['desk', 'bureau', 'm'], ['coat', 'manteau', 'm'], ['scarf', 'écharpe', 'f'], ['necklace', 'collier', 'm'], ['violin', 'violon', 'm'], ['mic', 'micro', 'm'],
];
const OBJ_ALT = { mic: ['microphone'], copybook: ['exercise book', 'notebook'], workbook: ['exercise book'], 'school bag': ['schoolbag', 'school-bag'], eraser: ['rubber'], backpack: ['rucksack'], 'pencil case': ['pencil-case'], bike: ['bicycle'] };
const withAlt = (en, f) => uniq([en, ...(OBJ_ALT[en] || [])]).map(f);
const ADJ_COLOR = [['red', 'rouge'], ['blue', 'bleu', 'bleue'], ['green', 'vert', 'verte'], ['yellow', 'jaune'], ['black', 'noir', 'noire'], ['white', 'blanc', 'blanche'], ['orange', 'orange'], ['purple', 'violet', 'violette'], ['new', 'neuf', 'neuve'], ['old', 'vieux', 'vieille']];
const COUNT_NOUNS = uniq([...ALLWORDS.filter(w => w.pos === 'n' && !w.o.u && !w.o.p && !/ /.test(w.en) || (w.pos === 'n' && !w.o.u && !w.o.p && /^(bow tie|living room|electric guitar|body part|clothing style)$/.test(w.en))).map(w => w.en),
  ...OBJ.map(o => o[0]), 'owl', 'goat', 'uniform', 'school', 'university', 'hour', 'elephant', 'orange', 'idea', 'island', 'onion', 'ice cream', 'apple', 'octopus', 'unicorn', 'honest answer'])
  .filter(n => !['north', 'south', 'east', 'west', 'feet', 'fish', 'biology'].includes(n) && n !== 'honest answer');
const MALE = ['Tom', 'Leo', 'Karim', 'Neil', 'Harry', 'John', 'Liam', 'Juan', 'Idris', 'Oliver', 'Tyrone', 'Adam', 'Dylan', 'Sharjeel', 'Kareem', 'Matthias'];
const FEMALE = ['Mary', 'Sarah', 'Elsa', 'Amelia', 'Jasmine', 'Jessica', 'Pamela', 'Myriam', 'Hannah', 'Sofia', 'Ava', 'Emma', 'Dina', 'Susie', 'Matilda', 'Jane'];
const PET_M = [['dog', 'Rex', 'chien'], ['cat', 'Felix', 'chat'], ['rabbit', 'Bunny', 'lapin mâle']];
const PET_F = [['dog', 'Daisy', 'chienne'], ['cat', 'Luna', 'chatte'], ['rabbit', 'Coco', 'lapine']];

// ---------- constructeurs d'exercices ----------
function choice(key, ins, q, ans, opts, extra = {}) { return { key, ty: 'choice', ins, q, ans: [ans], opts: uniq(opts), ...extra }; }
function typed(key, ins, q, ans, extra = {}) { return { key, ty: 'type', ins, q, ans: uniq(Array.isArray(ans) ? ans : [ans]), ...extra }; }
const KEEP = /^(I|[A-Z][a-z]+'s?|[A-Z][a-z]+s'|Mr|Miss|TV|London|Dublin|Belfast|Ireland|England|France|New|York|Big|Ben|Louisiana|Alps|English|Chinese|Japanese|Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|January|February|March|April|May|June|July|August|September|October|November|December)$/;
const NAMES_RE = new RegExp('^(' + [].concat(['Tom', 'Leo', 'Karim', 'Neil', 'Harry', 'John', 'Liam', 'Juan', 'Idris', 'Oliver', 'Tyrone', 'Adam', 'Dylan', 'Sharjeel', 'Kareem', 'Matthias', 'Mary', 'Sarah', 'Elsa', 'Amelia', 'Jasmine', 'Jessica', 'Pamela', 'Myriam', 'Hannah', 'Sofia', 'Ava', 'Emma', 'Dina', 'Susie', 'Matilda', 'Jane', 'Pamela']).join('|') + ")('s|s')?$");
function order(key, ins, sentence, r, extra = {}) {
  const lowFirst = t => (KEEP.test(t) && !/^(Last|Yesterday|Sometimes|Often|This|That|These|Those|My|The|Do|Does|Why|When|What|Where|Who|All)$/.test(t)) || NAMES_RE.test(t) ? t : t.toLowerCase();
  const toks = (/(a|p)\.m\.$/.test(sentence) ? sentence : sentence.replace(/([?!.])$/, ' $1')).split(' ');
  let sh = r.shuffle(toks); let n = 0;
  while (sh.join(' ') === toks.join(' ') && n++ < 6) sh = r.shuffle(toks);
  const show = sh.map(t => t === toks[0] ? lowFirst(t) : t);
  return { key, ty: 'order', ins, toks: show, ans: uniq([toks.join(' '), ...(extra.alts || [])]), say: sentence, ...extra, alts: undefined };
}
function opts(r, correct, pool, k) { return r.shuffle(uniq([correct, ...r.sample(pool.filter(x => x !== correct), k - 1)])); }

// ======================= GRAMMAIRE =======================
const G = {};

// --- G1 articles ---
G.g1 = [
  (r, lvl) => { // a / an devant un nom, avec ou sans adjectif
    let n = r.pick(COUNT_NOUNS), adj = null;
    if (lvl > 1 && r() < .5) { adj = r.pick(ADJ_COLOR)[0]; n = r.pick(OBJ)[0]; }
    const head = adj ? adj + ' ' + n : n, art = article(head);
    if (lvl === 3) return typed('g1.aan', 'Écris a ou an.', `___ ${head}`, art, { say: `${art} ${head}`, why: art === 'an' ? 'Son voyelle au début : an.' : 'Son consonne au début : a.' });
    return choice('g1.aan', 'Choisis a ou an.', `___ ${head}`, art, ['a', 'an'], { say: `${art} ${head}`, why: art === 'an' ? 'Son voyelle au début : an.' : 'Son consonne au début : a.' });
  },
  (r, lvl) => { // the ou Ø
    const T = [
      ['I love ___ cats.', 'Ø', 'Ø : on parle des chats en général.'],
      ['I like ___ {sub}!', 'Ø', 'Ø : une matière scolaire.'],
      ['___ {col} is my favourite colour.', 'Ø', 'Ø : une couleur, en général.'],
      ['We live in ___ {cty}.', 'Ø', 'Ø devant la plupart des noms de pays ; the UK et the USA font exception.'],
      ['Look at ___ {sky}!', 'the', 'the : le Soleil, la Lune, les étoiles du ciel, des choses uniques et connues de tous.'],
      ['I like ___ {pl} in general.', 'Ø', 'Ø : on parle en général.'],
      ['Look at ___ {obj} on the wall!', 'the', 'the : un objet précis.'],
      ['Mr Jones has two new pupils. ___ pupils are very nice.', 'The', 'The : ces élèves sont déjà connus, ce sont ceux de Mr Jones.'],
      ['I like ___ canteen in my school.', 'the', 'the : une cantine précise, celle de mon collège.'],
      ['We have ___ homework every day.', 'Ø', 'Ø : homework ne se compte pas, on ne dit jamais a homework.'],
    ];
    const t = r.pick(T);
    const fill = { sub: r.pick(['geography', 'English', 'maths', 'biology', 'chemistry', 'history', 'music']), col: r.pick(['yellow', 'blue', 'red', 'green', 'purple']), cty: r.pick(['Switzerland', 'France', 'Ireland', 'England', 'Canada', 'Spain']), sky: r.pick(['the Moon', 'the Sun', 'the stars']).replace('the ', ''), pl: r.pick(['books', 'zebras', 'lions', 'computers', 'songs', 'cats', 'films']), obj: r.pick(['clock', 'picture', 'map', 'lamp']), plc: r.pick(['pupils', 'books', 'computers', 'teachers', 'chairs']) };
    let q = t[0].replace(/\{(\w+)\}/g, (_, k) => fill[k]);
    if (t[0].startsWith('___') && t[1] === 'Ø') q = q.replace('___ ', '___ ');
    const say = cap(q.replace('___ ', t[1] === 'Ø' ? '' : (q.startsWith('___') ? cap(t[1]) : t[1]) + ' '));
    return choice('g1.the', 'Choisis the ou Ø (rien).', q, t[1], t[1] === 'The' ? ['The', 'Ø'] : ['the', 'Ø'], { say, why: t[2] });
  },
  (r, lvl) => { // a, an, the ou Ø dans un petit récit
    const COL = ADJ_COLOR.slice(0, 8), n1 = r.pick(OBJ), c1 = r.pick(COL), c2 = r.pick(COL.filter(c => c !== c1));
    const name = r.pick([...MALE, ...FEMALE]);
    const T = [
      [`${name} has ___ ${c1[0]} ${n1[0]} and ${article(c2[0])} ${c2[0]} ${n1[0]}.`, article(c1[0]), `${article(c1[0])} : on parle de cet objet pour la première fois, son ${article(c1[0]) === 'an' ? 'voyelle' : 'consonne'}.`],
      [`${name} has ${article(c1[0])} ${c1[0]} ${n1[0]} and ${article(c2[0])} ${c2[0]} ${n1[0]}. ___ ${c2[0]} ${n1[0]} is cool.`, 'The', 'The : on a déjà parlé de cet objet.'],
      [`In the documentary, I saw ___ ${r.pick(['elephant', 'alligator', 'owl', 'octopus', 'zebra', 'beaver', 'parrot'])}.`, null, ''],
    ];
    const t = r.pick(T);
    if (!t[1]) { const an = t[0].match(/saw ___ (\w+)/)[1]; t[1] = article(an); t[2] = `${t[1]} : un animal parmi d'autres, son ${t[1] === 'an' ? 'voyelle' : 'consonne'}.`; }
    const say = t[0].replace('___ ', t[1] === 'Ø' ? '' : t[1] + ' ');
    return choice('g1.mix', 'Choisis le bon article.', t[0], t[1], t[1] === 'The' ? ['A', 'An', 'The', 'Ø'] : ['a', 'an', 'the', 'Ø'], { say, why: t[2] });
  },
];

// --- G2 démonstratifs ---
const DEM_N = [...OBJ.map(o => [o[0], o[1], o[2]]), ['picture', 'image', 'f'], ['pupil', 'élève', 'm'], ['teacher', 'professeur', 'm'], ['girl', 'fille', 'f'], ['boy', 'garçon', 'm'], ['man', 'homme', 'm'], ['woman', 'femme', 'f'], ['cat', 'chat', 'm'], ['cake', 'gâteau', 'm'], ['song', 'chanson', 'f'], ['tree', 'arbre', 'm'], ['horse', 'cheval', 'm']];
const DEM_ADJ = { obj: ['new', 'old', 'big', 'small', 'beautiful', 'nice', 'cool'], car: ['new', 'old', 'fast', 'big', 'small', 'beautiful'], person: ['funny', 'calm', 'nice', 'kind', 'tall', 'shy'], animal: ['big', 'small', 'beautiful', 'calm', 'funny'], thing: ['new', 'beautiful', 'nice', 'cool', 'old'] };
const demClass = n => ['car', 'bike'].includes(n) ? 'car' : ['pupil', 'teacher', 'girl', 'boy', 'man', 'woman'].includes(n) ? 'person' : ['cat', 'horse'].includes(n) ? 'animal' : ['song', 'picture', 'cake', 'tree'].includes(n) ? 'thing' : 'obj';
G.g2 = [
  (r, lvl) => {
    const [n] = r.pick(DEM_N), pl = r() < .5, near = r() < .5;
    const ans = near ? (pl ? 'these' : 'this') : (pl ? 'those' : 'that');
    const noun = pl ? plural(n) : n, v = pl ? 'are' : 'is', adj = r.pick(DEM_ADJ[demClass(n)]);
    const cue = near ? '👇 ici, tout près' : '👉 là-bas, loin';
    const q = `${cap('___')} ${noun} ${v} ${adj}.`;
    const o = lvl === 1 ? (pl ? ['these', 'those'] : ['this', 'that']) : ['this', 'that', 'these', 'those'];
    if (lvl === 3) return typed('g2.dem', `Complète : ${cue}.`, q.replace('___', '___'), cap(ans), { say: `${cap(ans)} ${noun} ${v} ${adj}.`, why: `${near ? 'Proche' : 'Éloigné'} et ${pl ? 'pluriel' : 'singulier'} : ${ans}.` });
    return choice('g2.dem', `Choisis : ${cue}.`, q, cap(ans), o.map(cap), { say: `${cap(ans)} ${noun} ${v} ${adj}.`, why: `${near ? 'Proche' : 'Éloigné'} et ${pl ? 'pluriel' : 'singulier'} : ${ans}.` });
  },
  (r, lvl) => { // proche / loin dans le temps
    const T = [["It's noon. ___ morning, I ate eggs.", 'This', 'Ce matin, aujourd\'hui : moment proche.'], ['Do you remember my party in 2020? ___ day, I was very happy.', 'That', 'Ce jour-là, en 2020 : date éloignée.'], ['___ week, we are working a lot.', 'This', 'Cette semaine : moment proche.'], ['I remember ___ summer in Ireland, ten years ago.', 'that', 'Cet été-là, il y a dix ans : moment éloigné.']];
    const t = r.pick(T);
    return choice('g2.time', 'Proche ou éloigné dans le temps ?', t[0], t[1], t[1] === 'This' || t[1] === 'That' ? ['This', 'That'] : ['this', 'that'], { say: t[0].replace('___', t[1]), why: t[2] });
  },
  (r, lvl) => { // présenter des personnes, ordre des mots
    const P = [['boy', 'my friend', 0], ['girl', 'my partner', 0], ['man', 'my father', 0], ['woman', 'my aunt', 0], ['people', 'my grandparents', 1], ['cats', 'my favourites', 1], ['strawberry cakes', 'my favourites', 1]];
    const p = r.pick(P), near = r() < .5;
    const d = near ? (p[2] ? 'These' : 'This') : (p[2] ? 'Those' : 'That');
    const s = `${d} ${p[0]} ${p[2] ? 'are' : 'is'} ${p[1]}.`;
    const alt = `${cap(p[1])} ${p[2] ? 'are' : 'is'} ${d.toLowerCase()} ${p[0]} .`;
    return order('g2.order', `Remets dans l'ordre (${near ? 'proche' : 'loin'}).`, s, r, { alts: [alt], why: 'Démonstratif + nom + be + fin de la phrase.' });
  },
];

// --- G3 possessifs ---
function owner(r) {
  const k = r.int(0, 6);
  if (k === 0) return { d: r.pick(MALE), det: 'his', fr: 'son/sa' };
  if (k === 1) return { d: r.pick(FEMALE), det: 'her', fr: 'son/sa' };
  if (k === 2) { const a = r.pick(MALE), b = r.pick(FEMALE); return { d: `${a} and ${b}`, det: 'their', fr: 'leur', n: ['house', 'car', 'garden', 'dog'] }; }
  if (k === 3) { const t = r.pick([['the classroom', ['clock', 'door', 'walls']], ['the school', ['library', 'canteen', 'teachers']], ['the house', ['kitchen', 'roof', 'garden']], ['the car', ['wheels', 'door', 'colour']], ['the zebra', ['stripes', 'head', 'legs']], ['the tree', ['leaves', 'branches', 'roots']], ['the snake', ['skin', 'eyes', 'tail']]]); return { d: t[0], det: 'its', fr: 'son/sa', n: t[1] }; }
  if (k === 4) { const p = r.pick(PET_M); return { d: `${p[1]} (mon ${p[2]})`, det: 'his', fr: 'son/sa', pet: 1, n: ['ball', 'toys', 'food', 'bowl'] }; }
  if (k === 5) { const p = r.pick(PET_F); return { d: `${p[1]} (ma ${p[2]})`, det: 'her', fr: 'son/sa', pet: 1, n: ['ball', 'toys', 'food', 'bowl'] }; }
  const g6 = r.pick([['my parents', ['house', 'car', 'garden']], ['the pupils', ['classroom', 'school', 'books']], ['the teachers', ['classroom', 'school', 'books']], ['my friends', ['house', 'books', 'bikes']]]); return { d: g6[0], det: 'their', fr: 'leur', n: g6[1] };
}
G.g3 = [
  (r) => { // programme 6e (A1+) : pronoms possessifs
    const T = [['This is my book.', 'mine', 'my'], ['This is your pen.', 'yours', 'your'], ['This is his bike.', 'his', 'his'], ['This is her bag.', 'hers', 'her'], ['This is our house.', 'ours', 'our'], ['This is their car.', 'theirs', 'their']];
    const t = r.pick(T);
    return choice('g3.ppos', 'Remplace par un pronom possessif.', `${t[0]} → It's ___.`, t[1], ['mine', 'yours', 'his', 'hers', 'ours', 'theirs'], { say: `${t[0]} It's ${t[1]}.`, why: t[1] === t[2] ? `his reste his : his bike → it's his, sans nom après.` : `${t[2]} + nom → ${t[1]}, seul, sans nom après (« le mien, le tien… »).` }); },
  (r, lvl) => {
    const o = owner(r), n = r.pick(o.n || OBJ.map(x => x[0]));
    const q = `${o.d} → ___ ${n}`;
    const why = { his: 'his : garçon, homme ou animal de compagnie mâle.', her: 'her : fille, femme ou animal de compagnie femelle.', its: 'its : le possesseur est une chose ou un animal (hors animal de compagnie).', their: 'their : plusieurs possesseurs.' }[o.det];
    if (lvl === 3) return typed('g3.det', 'Écris le possessif qui correspond au possesseur.', q, o.det, { why, say: `${o.det} ${n}` });
    return choice('g3.det', 'Quel possessif correspond au possesseur ?', q, o.det, (lvl === 1 ? r.shuffle(uniq([o.det, ...r.sample(['his', 'her', 'its', 'their'].filter(x => x !== o.det && !(o.pet && x === 'its')), 2)])) : ['my', 'your', 'his', 'her', 'its', 'our', 'their'].filter(x => !(o.pet && x === 'its'))), { why, say: `${o.det} ${n}` });
  },
  (r, lvl) => { // pronom sujet -> possessif
    const P = [['I', 'my'], ['you', 'your'], ['he', 'his'], ['she', 'her'], ['we', 'our'], ['they', 'their']];
    const p = r.pick(P), n = r.pick(OBJ)[0];
    const verb = ['I', 'you', 'we', 'they'].includes(p[0]) ? 'like' : 'likes';
    const q = `${cap(p[0])} ${verb} ___ ${n}.`;
    const s = `${cap(p[0])} ${verb} ${p[1]} ${n}.`;
    if (lvl === 3) return typed('g3.pron', 'Complète avec le possessif qui correspond au sujet.', q, p[1], { say: s, why: `${p[0]} → ${p[1]}.` });
    return choice('g3.pron', 'Complète avec le possessif qui correspond au sujet.', q, p[1], ['my', 'your', 'his', 'her', 'its', 'our', 'their'], { say: s, why: `${p[0]} → ${p[1]}.` });
  },
  (r, lvl) => { // traduire : toutes les possibilités
    const [en, fr, g] = r.pick(OBJ), col = r.pick(ADJ_COLOR.slice(0, 8));
    const pl = r() < .3;
    const frCol = g === 'f' ? (col[2] || col[1]) : col[1];
    if (pl) {
      const h0 = fr.split(' ')[0], frN = (/[sxz]$/.test(h0) ? h0 : /eau$/.test(h0) ? h0 + 'x' : h0 + 's') + fr.slice(h0.length);
      const frC = frCol + (/[sx]$/.test(frCol) || frCol === 'orange' ? '' : 's');
      const which = r.pick([['Leurs', 'their'], ['Nos', 'our'], ['Mes', 'my'], ['Tes', 'your']]);
      return typed('g3.tr', 'Traduis en anglais.', `${which[0]} ${frN} sont ${frC}.`, [...withAlt(en, e => `${cap(which[1])} ${plural(e)} are ${col[0]}.`), ...(en === 'scarf' ? [`${cap(which[1])} scarfs are ${col[0]}.`] : [])], { why: 'Le possessif anglais dépend du possesseur, jamais de l\'objet possédé.' });
    }
    const det = g === 'f' ? (/^[aeéiouh]/.test(fr) ? 'Son' : 'Sa') : 'Son';
    return typed('g3.tr', "Traduis en anglais. Plusieurs réponses justes : écris l'une d'elles.", `${det} ${fr} est ${frCol}.`, withAlt(en, e => [`His ${e} is ${col[0]}.`, `Her ${e} is ${col[0]}.`]).flat(), { why: 'Son / sa : his ou her selon le possesseur. La phrase française laisse le choix.' });
  },
];

// --- G4 génitif ---
const PLUR_OWN = [['my parents', "my parents'", ['house', 'garden', 'car']], ['the girls', "the girls'", ['toys', 'books', 'bikes']], ['the boys', "the boys'", ['toys', 'books', 'bikes']], ['my friends', "my friends'", ['books', 'bikes', 'shoes']], ['the pupils', "the pupils'", ['books', 'bags', 'copybooks']], ['the ladies', "the ladies'", ['hats', 'shoes', 'bags']], ['the children', "the children's", ['toys', 'books', 'shoes']], ['the teachers', "the teachers'", ['books', 'cars', 'desks']]];
const POSS_N = [['dog', 'le chien'], ['cat', 'le chat'], ['car', 'la voiture'], ['house', 'la maison'], ['hat', 'le chapeau'], ['shirt', 'la chemise'], ['bike', 'le vélo'], ['toys', 'les jouets'], ['books', 'les livres'], ['homework', 'les devoirs'], ['shoes', 'les chaussures'], ['guitar', 'la guitare'], ['garden', 'le jardin']];
const FR_NAME = { Hannah: 'Hannah', Adam: 'Adam', Paul: 'Paul' };
G.g4 = [
  (r, lvl) => { // 's ou '
    const sing = r() < .5;
    const n = r.pick(POSS_N.filter(p => p[0] !== 'homework'))[0];
    let own, form, pl3 = null;
    if (sing) { own = r.pick([...MALE, ...FEMALE, 'the boy', 'the girl', 'my aunt', 'my brother'].filter(x => !/s$/.test(x))); form = own + "'s"; }
    else { const p = r.pick(PLUR_OWN); own = p[0]; form = p[1]; pl3 = p[2]; }
    const nn = sing ? n : r.pick(pl3);
    const ap = form.endsWith("'s") ? "'s" : "'";
    const q = `${cap(own)}___ ${nn} ${/s$/.test(nn) ? 'are' : 'is'} ${r.pick(['dog', 'cat'].includes(nn) ? ['cute', 'big', 'beautiful'] : ['beautiful', 'new', 'big', 'cool'])}.`;
    return choice('g4.ap', "Choisis 's ou '.", q, ap, ["'s", "'"], { say: q.replace('___', ap.slice(1) ? ap : ap), why: ap === "'" ? "Le nom finit par le s du pluriel : seulement l'apostrophe." : "Nom singulier ou pluriel sans s : 's." });
  },
  (r, lvl) => { // traduire « le X de Y »
    let [n, frn] = r.pick(POSS_N.filter(p => !['homework'].includes(p[0])));
    let own, en, frOwn;
    const sg = r() < .6;
    let plOwn = null;
    if (!sg) { plOwn = r.pick([['my parents', "my parents'", 'mes parents', [['house', 'la maison'], ['garden', 'le jardin'], ['car', 'la voiture']]], ['my friends', "my friends'", 'mes amis', [['bikes', 'les vélos'], ['books', 'les livres'], ['shoes', 'les chaussures']]], ['the pupils', "the pupils'", 'des élèves', [['books', 'les livres'], ['homework', 'les devoirs'], ['copybooks', 'les cahiers']]], ['the children', "the children's", 'des enfants', [['toys', 'les jouets'], ['books', 'les livres'], ['shoes', 'les chaussures']]]]); [n, frn] = r.pick(plOwn[3]); }
    if (sg) { own = r.pick([...MALE, ...FEMALE]); en = `${own}'s ${n}`; frOwn = own; }
    else { en = `${plOwn[1]} ${n}`; frOwn = plOwn[2]; }
    const de = /^(des|mes)/.test(frOwn) ? (frOwn.startsWith('des') ? frOwn : 'de ' + frOwn) : (/^[AEIOUH]/.test(frOwn) ? "d'" + frOwn : 'de ' + frOwn);
    const frq = `${frn} ${de}`.replace("de d'", "d'");
    if (lvl < 3) {
      const toks = en.split(' ');
      const why4 = !sg && /s'/.test(en) ? "Possesseur au pluriel en -s + ' + objet, sans article devant l'objet." : "Possesseur + 's + objet, sans article devant l'objet.";
      return order('g4.tr', `Remets dans l'ordre : ${frq}.`, en, r, { why: why4 });
    }
    return typed('g4.tr', 'Traduis avec le génitif.', frq, [en, en.replace(/^my /, 'My ')], { say: en, why: !sg && /s'/.test(en) ? "Possesseur au pluriel en -s + ' + objet, sans article devant l'objet." : "Possesseur + 's + objet, sans article devant l'objet." });
  },
  (r, lvl) => { // sens de 's
    const name = r.pick([...FEMALE, ...MALE]);
    const T = [[`${name}'s photograph is on the wall.`, 'appartenance'], [`${name}'s a photographer.`, 'is contracté'], [`${name}'s got a nice bag.`, 'has contracté'], [`${name}'s bike is red.`, 'appartenance'], [`${name}'s very happy today.`, 'is contracté'], [`${name}'s got two sisters.`, 'has contracté'], [`${name}'s a good singer.`, 'is contracté'], [`${name}'s guitar is new.`, 'appartenance']];
    const t = r.pick(T);
    return choice('g4.sens', "Que signifie 's ici ?", t[0], t[1], ['appartenance', 'is contracté', 'has contracté'], { say: t[0], why: "'s + nom : appartenance. 's + a / adjectif : is. 's got : has." });
  },
];

// --- G5 pronoms ---
const SUBJ_NP = () => [
  ...MALE.map(m => [m, 'he']), ...FEMALE.map(f => [f, 'she']), ['Mr Jones', 'he'], ['Miss Honey', 'she'], ['the school', 'it'], ['the pen', 'it'], ['the zebra', 'it'], ['the volcano', 'it'], ['Mary and Felix', 'they'], ['my parents', 'they'], ['the teachers', 'they'], ['you and I', 'we'], ['my friends and I', 'we'], ['my brother', 'he'], ['my aunt', 'she'], ['my grandfather', 'he'], ['my sister', 'she'],
];
const OBJ_PRON = { he: 'him', she: 'her', it: 'it', they: 'them', we: 'us', I: 'me', you: 'you' };
G.g5 = [
  (r, lvl) => {
    const [np, p] = r.pick(SUBJ_NP());
    if (lvl === 3) return typed('g5.subj', 'Quel pronom sujet remplace ce groupe ?', `${np} → ___`, p, { say: p, why: `${np} → ${p}.` });
    return choice('g5.subj', 'Quel pronom sujet remplace ce groupe ?', `${np} → ___`, p, lvl === 1 ? r.shuffle(uniq([p, ...r.sample(['he', 'she', 'it', 'we', 'they'].filter(x => x !== p), 2)])) : ['I', 'you', 'he', 'she', 'it', 'we', 'they'], { say: p, why: `${np} → ${p}.` });
  },
  (r, lvl) => {
    const subj = r.pick([['He', 'is helping'], ['She', 'sees'], ['Liam', 'hugs'], ['I', "don't know"], ['We', 'love'], ['Tyrone', 'visits'], ['They', 'are calling'], ['Myriam', 'likes']]);
    const o = r.pick([['his sister', 'her'], ['his mum', 'her'], ['her brother', 'him'], ['Sue and Nils', 'them'], ['animated films', 'them'], ['his grandmother', 'her'], ['the cat', 'it'], ['the teacher (a man)', 'him'], ['my friends and me', 'us'], ['the picture', 'it'], ['Mr Jones', 'him']]);
    const SELF = { He: 'him', She: 'her', I: 'me', We: 'us', They: 'them' };
    if (SELF[subj[0]] === o[1] || (['We', 'I'].includes(subj[0]) && /and me/.test(o[0]))) return null;
    const s = `${subj[0]} ${subj[1]} ${o[0]}.`;
    const full = `${subj[0]} ${subj[1]} ${o[1]}.`;
    if (lvl === 3) return typed('g5.obj', 'Remplace le groupe entre crochets par un pronom complément.', `${subj[0]} ${subj[1]} [${o[0]}]. → ${subj[0]} ${subj[1]} ___.`, o[1], { say: full, why: `${o[0]} → ${o[1]} : pronom complément, placé après le verbe.` });
    return choice('g5.obj', 'Remplace le groupe entre crochets par un pronom complément.', `${subj[0]} ${subj[1]} [${o[0]}]. → ${subj[0]} ${subj[1]} ___.`, o[1], ['me', 'you', 'him', 'her', 'it', 'us', 'them'], { say: full, why: `${o[0]} → ${o[1]} : pronom complément, placé après le verbe.` });
  },
  (r, lvl) => { // sujet ou complément
    const P = [['I', 'me'], ['he', 'him'], ['she', 'her'], ['we', 'us'], ['they', 'them']];
    const [s, o] = r.pick(P), asSubj = r() < .5;
    const v = asSubj ? (['he', 'she'].includes(s) ? 'likes' : 'like') : 'likes';
    const q = asSubj ? `___ ${v} music.` : `Romeo ${v} ___.`;
    const a = asSubj ? cap(s) : o;
    return choice('g5.so', 'Sujet ou complément ?', q, a, asSubj ? [cap(s), cap(o)] : [s, o], { say: q.replace('___', a), why: asSubj ? 'Devant le verbe : pronom sujet.' : 'Après le verbe : pronom complément.' });
  },
];

// --- Verbes pour G6-G9 ---
const VERBS = [
  ['wake up', 'at seven'], ['love', 'rugby'], ['like', 'basketball'], ['walk', 'to school every day'], ['go', 'to bed early'], ['prefer', 'animated films'], ['laugh', 'very often'], ['watch', 'TV every evening'], ['play', 'football'], ['take', 'guitar lessons'], ['live', 'in Belfast'], ['practise', 'every day'], ['finish', 'school at five'], ['fix', 'bikes'], ['study', 'English'], ['fly', 'to Dublin'], ['kiss', 'their grandmother'], ['read', 'books'], ['eat', 'vegetables'], ['drink', 'orange juice'], ['have', 'breakfast at 8'], ['do', 'their homework'], ['hang out', 'with friends'], ['swim', 'in the lake'], ['wear', 'glasses'], ['sing', 'in the shower'], ['dance', 'at parties'], ['hike', 'in the mountains'], ['throw', 'the ball to the dog'], ['carry', 'a heavy bag'], ['wish', 'for a dog'],
];
const SUBJ = [['I', 'I'], ['You', 'you'], ['He', 'he'], ['She', 'she'], ['We', 'we'], ['They', 'they'], ['Tom', 'he'], ['Mary', 'she'], ['My friends', 'they'], ['Leo and Pamela', 'they'], ['My brother', 'he'], ['Susie', 'she']];
const s3 = p => ['he', 'she', 'it'].includes(p);
// Explication qui nomme le sujet : « Tom » = he, 3e personne du singulier
const who = (s, p) => (s.toLowerCase() === p.toLowerCase() ? `${s}` : `${s} = ${p}`) + (s3(p) ? ', 3e personne du singulier' : p === 'I' || p === 'you' ? '' : ', pluriel');
const fixSubjObj = (c, p) => c.replace('their', { I: 'my', you: 'your', he: 'his', she: 'her', we: 'our', they: 'their' }[p] || 'their');

G.g6 = [
  (r) => { // programme 6e, phonologie : les trois prononciations du -s final (3e personne, pluriel, génitif)
    const T = [['cats', 's'], ['books', 's'], ['likes', 's'], ['walks', 's'], ['Mike\'s', 's'], ['dogs', 'z'], ['plays', 'z'], ['goes', 'z'], ['reads', 'z'], ['Tom\'s', 'z'], ['buses', 'iz'], ['watches', 'iz'], ['washes', 'iz'], ['boxes', 'iz'], ['George\'s', 'iz'], ['dances', 'iz']];
    const t = r.pick(T), L = { s: '[s] comme dans cats', z: '[z] comme dans dogs', iz: '[ɪz] comme dans buses' };
    const why = { s: 'Son sourd avant le -s (p, t, k, f) : le -s se prononce [s].', z: 'Voyelle ou son sonore avant le -s : le -s se prononce [z].', iz: 'Son sifflant avant le -s (s, z, ch, sh, x, ge) : le -s se prononce [ɪz].' }[t[1]];
    return choice('g6.phs', 'Écoute : comment se prononce le -s final ?', `🔊 ${t[0]}`, L[t[1]], [L.s, L.z, L.iz], { say: t[0], listen: 1, why: `${t[0]} → ${L[t[1]].split(' ')[0]}. ${why}` }); },
  (r) => { // programme 6e : pronoms interrogatifs
    const T = [['___ do you live? — In London.', 'Where', 'le lieu'], ['___ is your birthday? — In May.', 'When', 'le moment'], ['___ is your name? — Lily.', 'What', 'la chose, le nom'], ['___ are you sad? — Because my cat is ill.', 'Why', 'la raison (réponse avec because)'], ['___ are you? — I\'m fine, thank you.', 'How', 'la manière, l\'état'], ['___ do you go to school? — By bus.', 'How', 'la manière'], ['___ do you play football? — On Saturdays.', 'When', 'le moment'], ['___ is your favourite colour? — Blue.', 'What', 'la chose']];
    const t = r.pick(T);
    return choice('g6.wh', 'Choisis le mot interrogatif.', t[0], t[1], ['What', 'Where', 'When', 'Why', 'How'], { say: t[0].replace('___', t[1]), why: `${t[1]} interroge sur ${t[2]}.` }); },
  (r, lvl) => { // accord
    const [v, c0] = r.pick(VERBS.filter(x => x[0] !== 'buzz')), [s, p] = r.pick(SUBJ);
    const c = fixSubjObj(c0, p), f = s3(p) ? third(v) : v;
    const q = `${s} (${v}) ___ ${c}.`;
    const why = s3(p) ? `${who(s, p)} : le verbe prend -s, ${f}.` : `${who(s, p)} : pas de -s, ${v}.`;
    if (lvl === 1) return choice('g6.3s', 'Accorde le verbe au présent simple.', q, f, [v, third(v)], { say: `${s} ${f} ${c}.`, why });
    return typed('g6.3s', 'Accorde le verbe au présent simple.', q, f, { say: `${s} ${f} ${c}.`, why });
  },
  (r, lvl) => { // don't / doesn't
    const [v, c0] = r.pick(VERBS), [s, p] = r.pick(SUBJ);
    const c = fixSubjObj(c0, p), a = s3(p) ? "doesn't" : "don't";
    return choice('g6.neg', "Choisis don't ou doesn't.", `${s} ___ ${v} ${c}.`, a, ["don't", "doesn't"], { say: `${s} ${a} ${v} ${c}.`, why: s3(p) ? `${who(s, p)} : doesn't + base verbale (${v}, sans -s).` : `${who(s, p)} : don't + base verbale (${v}).` });
  },
  (r, lvl) => { // forme négative complète
    const [v, c0] = r.pick(VERBS.filter(x => !['buzz', 'fly'].includes(x[0]))), [s, p] = r.pick(SUBJ);
    const c = fixSubjObj(c0, p), pos = `${s} ${s3(p) ? third(v) : v} ${c}.`;
    const neg = `${s} ${s3(p) ? "doesn't" : "don't"} ${v} ${c}.`;
    return typed('g6.negt', 'Mets la phrase à la forme négative.', pos, [neg, neg.replace("n't", ' not')], { say: neg, why: s3(p) ? `${who(s, p)} : doesn't, et le verbe perd son -s (${third(v)} → ${v}).` : `${who(s, p)} : don't + base verbale (${v}).` });
  },
  (r, lvl) => { // question
    const [v, c0] = r.pick(VERBS.filter(x => !['buzz'].includes(x[0]))), [s, p] = r.pick(SUBJ.filter(x => x[0] !== 'I'));
    const c = fixSubjObj(c0, p);
    const q = `${s3(p) ? 'Does' : 'Do'} ${s === 'I' ? 'I' : s.charAt(0) === s.charAt(0).toUpperCase() && ['He', 'She', 'We', 'They', 'You', 'My friends', 'My brother'].includes(s) ? s.toLowerCase() : s} ${v} ${c}?`;
    const sw = / and /.test(s) ? [q.replace(s, s.split(' and ').reverse().join(' and ')).replace(/\?$/, ' ?')] : [];
    return order('g6.q', 'Remets dans l\'ordre pour poser la question.', q, r, { alts: sw, why: s3(p) ? `${who(s, p)} : Does + sujet + base verbale ?` : `${who(s, p)} : Do + sujet + base verbale ?` });
  },
  (r, lvl) => { // adverbe de fréquence
    const adv = r.pick([['always', 'toujours'], ['often', 'souvent'], ['sometimes', 'parfois'], ['rarely', 'rarement'], ['never', 'jamais']]);
    const [v, c0] = r.pick(VERBS.filter(x => !/every|often/.test(x[1]) && !['love', 'like', 'prefer', 'wish'].includes(x[0]))), [s, p] = r.pick(SUBJ);
    const c = fixSubjObj(c0, p), sent = `${s} ${adv[0]} ${s3(p) ? third(v) : v} ${c}.`;
    const proper = s === 'I' || /^(Tom|Mary|Susie|Leo)/.test(s);
    const sL = proper ? s : s.charAt(0).toLowerCase() + s.slice(1);
    const rest = `${s3(p) ? third(v) : v} ${c} .`;
    const swap = x => / and /.test(x) ? x.split(' and ').reverse().join(' and ') : null;
    const alts = [swap(s) && `${swap(s)} ${adv[0]} ${rest}`, adv[0] === 'sometimes' && `Sometimes ${sL} ${rest}`, adv[0] === 'sometimes' && swap(s) && `Sometimes ${swap(s)} ${rest}`].filter(Boolean);
    return order('g6.adv', `Remets dans l'ordre (${adv[1]}).`, sent, r, { alts, why: "L'adverbe de fréquence se place devant le verbe." });
  },
];

G.g7 = [
  (r, lvl) => { // am / is / are
    const [v, c0] = r.pick(VERBS.filter(x => !['love', 'like', 'prefer', 'wish'].includes(x[0]))), [s, p] = r.pick([...SUBJ, ['I', 'I']]);
    const c = fixSubjObj(c0, p).replace(/(^| )(every (day|evening)|very often|at (seven|five|\d.*))$/, ''), b = BE[p];
    const right = `${b} ${ing(v)}`;
    const wrong = uniq([`${b === 'am' ? 'is' : 'am'} ${ing(v)}`, `${b === 'are' ? 'is' : 'are'} ${ing(v)}`, `${b} ${v}`]);
    return choice('g7.be', 'Choisis la bonne forme de be + V-ing.', `${s} ___ ${c}.`, right, [right, ...wrong.slice(0, lvl === 1 ? 1 : 3)], { say: `${s} ${right} ${c}.`, why: `${p} → ${b} + V-ing.` });
  },
  (r, lvl) => { // orthographe -ing
    const v = r.pick(['dance', 'run', 'sit', 'swim', 'write', 'make', 'take', 'come', 'shop', 'stop', 'play', 'read', 'go', 'have', 'drive', 'ride', 'hike', 'smile', 'clap', 'eat', 'sing', 'jog', 'win', 'live', 'listen', 'travel']);
    const f = ing(v);
    const why = v === 'travel' ? 'travel → travelling : en anglais britannique, le l final se double.' : /e$/.test(v) && f !== v + 'ing' ? 'Le e final tombe.' : (f.length === v.length + 4 ? 'Mot d\'une syllabe qui finit par une voyelle + une consonne : on double la consonne.' : 'On ajoute -ing.');
    return typed('g7.ing', 'Écris le verbe en -ing.', `${v} → ___`, f, { say: f, why });
  },
  (r, lvl) => { // négatif
    const [v, c0] = r.pick(VERBS.filter(x => !['love', 'like', 'prefer', 'wish'].includes(x[0]))), [s, p] = r.pick(SUBJ);
    const c = fixSubjObj(c0, p).replace(/(^| )(every (day|evening)|very often)$/, ''), b = BE[p];
    const neg = `${s} ${b} not ${ing(v)} ${c}.`;
    const neg2 = `${s} ${b === 'am' ? "am not" : b + "n't"} ${ing(v)} ${c}.`;
    return typed('g7.neg', 'Complète à la forme négative (be + not + V-ing).', `${s} (${v}) ___ ${c}.`, [`${b} not ${ing(v)}`, `${b === 'am' ? 'am not' : b + "n't"} ${ing(v)}`], { say: neg, why: 'not se place entre be et le verbe en -ing.' });
  },
  (r, lvl) => { // question
    const W = [['Why', 'shout'], ['When', 'go to school'], ['What', 'eat'], ['Where', 'go'], ['What', 'do'], ['Who', 'call']];
    const w = r.pick(W), [s, p] = r.pick([['you', 'you'], ['she', 'she'], ['he', 'he'], ['they', 'they'], ['Tom', 'he'], ['your friends', 'they']]);
    const q = `${w[0]} ${BE[p]} ${s} ${ing(w[1])}?`;
    return order('g7.q', "Remets dans l'ordre pour poser la question.", q, r, { why: 'Mot interrogatif + be + sujet + V-ing ?' });
  },
  (r, lvl) => { // en cours ou futur
    const T = [['Leo and Pamela are visiting their grandparents next weekend.', 'futur', 'next weekend'], ['I am doing my homework now.', 'en cours', 'now'], ['The zebra is eating grass in front of us.', 'en cours', 'in front of us'], ['I am going hiking in the Alps next summer.', 'futur', 'next summer'], ['Look! The duck is swimming.', 'en cours', 'Look!'], ['We are going to the zoo tomorrow.', 'futur', 'tomorrow'], ['Listen! She is singing.', 'en cours', 'Listen!'], ['They are flying to Dublin on Monday.', 'futur', 'on Monday'], ['Shh! The baby is sleeping.', 'en cours', 'Shh!'], ['My aunt is coming next Friday.', 'futur', 'next Friday']];
    const t = r.pick(T);
    return choice('g7.use', 'Action en cours ou action prévue ?', t[0], t[1], ['en cours', 'futur'], { say: t[0], why: t[1] === 'futur' ? `Repère « ${t[2]} » : action prévue.` : `Repère « ${t[2]} » : action en cours.` });
  },
];

G.g8 = [
  (r, lvl) => {
    const HAB = { 'wake up': ['every day', 'every morning'], walk: ['every day', 'every morning'], go: ['every day', 'every evening'], finish: ['every day'], dance: ['on Saturdays'], 'hang out': ['on Saturdays', 'every week'], have: ['every day', 'every morning'] };
    const NONOW = ['go', 'wake up', 'finish', 'fly'];
    const [v, c0] = r.pick(VERBS.filter(x => !['love', 'like', 'prefer', 'wish', 'buzz', 'live', 'fly'].includes(x[0])));
    const [s, p] = r.pick(SUBJ.filter(x => !(v === 'hang out' && x[0] === 'My friends')));
    const c = fixSubjObj(c0, p).replace(/(^| )(every (day|evening)|very often|at (seven|five|\d.*))$/, '');
    const now = !NONOW.includes(v) && r() < .5;
    const mk = now ? r.pick(['now', 'right now', 'at the moment']) : r.pick(HAB[v] || ['every day', 'every morning', 'on Saturdays', 'every week', 'every evening']);
    const simple = s3(p) ? third(v) : v, prog = `${BE[p]} ${ing(v)}`;
    const a = now ? prog : simple;
    return choice('g8.pick', 'Choisis le bon présent.', `${s} ___ ${c} ${mk}.`, a, [simple, prog], { say: `${s} ${a} ${c} ${mk}.`, why: now ? `${mk} : action en cours, be + V-ing.` : `${mk} : habitude, présent simple.` });
  },
  (r, lvl) => { // juste ou faux
    const T = [['They work now.', false, 'They are working now.', 'now'], ['It snows right now.', false, 'It is snowing right now.', 'right now'], ['I eat pizza every Friday night.', true, '', 'every Friday night : habitude, présent simple.'], ['We are having pasta for dinner tonight.', true, '', 'tonight : action prévue, be + V-ing.'], ['He is loving ice cream.', false, 'He loves ice cream.', 'love'], ['She wears a new shirt today.', false, 'She is wearing a new shirt today.', 'today'], ['I take the train every morning.', true, '', 'every morning : habitude, présent simple.'], ['Look! They play football.', false, 'Look! They are playing football.', 'Look!'], ['Emma drinks orange juice every morning.', true, '', 'every morning : habitude, présent simple.'], ['Matthias is wearing a red T-shirt today.', true, '', 'today : ce qu\'il porte en ce moment, be + V-ing.'], ['Oliver is playing rugby every Tuesday.', false, 'Oliver plays rugby every Tuesday.', 'every Tuesday'], ['Listen! My sister sings.', false, 'Listen! My sister is singing.', 'Listen!']];
    const t = r.pick(T);
    return choice('g8.tf', 'Est-ce le bon présent ?', t[0], t[1] ? 'juste' : 'faux', ['juste', 'faux'], { say: t[1] ? t[0] : t[2], why: t[1] ? t[3] : (t[3] === 'love' ? `love est un verbe de goût : présent simple. Correction : ${t[2]}` : `Repère « ${t[3]} ». Correction : ${t[2]}`) });
  },
  (r, lvl) => { // habitude -> maintenant
    const H = [['He usually has lunch at one o\'clock.', "It's one o'clock now and he", 'is having lunch'], ['She goes to school at eight every morning.', "It's eight o'clock now and she", 'is going to school'], ['We play tennis on Saturdays.', "It's Saturday morning now and we", 'are playing tennis', 'are playing'], ['My friend often does his homework on the bus.', "We're on the bus now and my friend", 'is doing his homework'], ['They watch TV every evening.', "It's evening now and they", 'are watching TV'], ['I read a book in bed every night.', "I'm in bed now and I", 'am reading a book', 'am reading']];
    const h = r.pick(H);
    return typed('g8.now', 'Complète pour dire ce qui se passe maintenant.', `${h[0]} → ${h[1]} ___.`, uniq([h[2], h[2].replace(/ (his|her|my|their) /, ' '), ...(h[3] ? [h[3]] : [])]), { say: `${h[1]} ${h[2]}.`, why: 'Maintenant : be + V-ing.' });
  },
];

G.g9 = [
  (r, lvl) => { // forme en -ed
    const v = r.pick(['complete', 'study', 'drop', 'visit', 'watch', 'invite', 'stop', 'marry', 'play', 'start', 'chat', 'jog', 'walk', 'dance', 'live', 'carry', 'travel', 'cry', 'love', 'help', 'listen', 'like', 'finish', 'kick', 'pass', 'climb', 'camp', 'save', 'hike', 'discover', 'destroy', 'wish', 'perform', 'recite']);
    const f = past(v);
    const why = v === 'travel' ? 'travel → travelled : en anglais britannique, le l final se double.' : /ied$/.test(f) ? 'Consonne + y : -ied.' : /e$/.test(v) ? 'Base en e : + d.' : (f.length === v.length + 3 ? 'Mot d\'une syllabe qui finit par une voyelle + une consonne : on double la consonne.' : `Base + -ed : ${v} → ${f}.`);
    return typed('g9.ed', 'Écris le prétérit.', `${v} → ___`, f, { say: f, why });
  },
  (r, lvl) => { // irréguliers enseignés
    const v = r.pick(PAST_TAUGHT.filter(x => x !== 'be'));
    const f = past(v), wrong = [v + 'ed', third(v)];
    return choice('g9.irr', 'Verbe irrégulier : choisis le prétérit.', `${v} → ___`, f, [f, ...uniq(wrong).slice(0, 2)], { say: f, why: `${v} → ${f}, à savoir par cœur.` });
  },
  (r, lvl) => { // was / were
    const [s, p] = r.pick([['I', 'I'], ['You', 'you'], ['He', 'he'], ['She', 'she'], ['We', 'we'], ['They', 'they'], ['My parents', 'they'], ['Tom', 'he']]);
    const c = r.pick(['very happy', 'in New York last month', 'at school yesterday', 'tired last night', 'in London']);
    const a = BE_PAST[p];
    return choice('g9.be', 'was ou were ?', `${s} ___ ${c}.`, a, ['was', 'were'], { say: `${s} ${a} ${c}.`, why: `${s.toLowerCase() === p.toLowerCase() ? s : s + ' = ' + p} → ${a}. (I, he, she, it → was ; you, we, they → were.)` });
  },
  (r, lvl) => { // présent -> prétérit avec repère
    const T = [['He writes a letter every Saturday.', 'Last Saturday', 'he wrote a letter'], ['She chats with her neighbour in the morning.', 'Yesterday morning', 'she chatted with her neighbour'], ['She jogs in the park on Fridays.', 'Last Friday', 'she jogged in the park'], ['I am in New York.', 'Last month', 'I was in New York'], ['I play football at weekends.', 'Last weekend', 'I played football'], ['We watch TV with my mum and dad.', 'Last night', 'we watched TV with my mum and dad'], ['They eat a lot of popcorn.', 'Yesterday', 'they ate a lot of popcorn'], ['The film starts at 6 p.m.', 'Yesterday', 'the film started at 6 p.m.'], ['We see Big Ben.', 'Last week', 'we saw Big Ben'], ['They have fun.', 'Last summer', 'they had fun'], ['You go to London.', 'Last year', 'you went to London'], ['I visit my grandparents.', 'Last Sunday', 'I visited my grandparents']];
    const t = r.pick(T);
    const ans = `${t[1]}, ${t[2]}${/\.$/.test(t[2]) ? '' : '.'}`;
    if (lvl < 3) return order('g9.tr', `Passe au prétérit : ${t[0]}`, `${t[1]} ${t[2]}${/\.$/.test(t[2]) ? '' : '.'}`, r, { alts: [`${cap(t[2])} ${t[1].replace(/^\w/, c => c.toLowerCase())}${/\.$/.test(t[2]) ? '' : ' .'}`], why: 'Événement daté et terminé : prétérit.' });
    return typed('g9.tr', 'Passe la phrase au prétérit avec le repère.', `${t[0]} → (${t[1]}) …`, [ans, `${t[1]} ${t[2]}`, `${cap(t[2])} ${t[1].replace(/^\w/, c => c.toLowerCase())}`], { say: ans, why: 'Événement daté et terminé : prétérit.' });
  },
];

// ======================= VOCABULAIRE =======================
function vocabGens(ch) {
  const W = words(ch);
  const pool = W.filter(w => !(w.en === 'wear' && ch === 'v1'));
  const hd = f => f;
  const HYPER = new Set(['body part', 'instruments', 'clothing style', 'subject', 'place', 'meal']);
  const same = w => W.filter(x => x.en === w.en || hd(x.fr) === hd(w.fr));
  const head1 = f => f.split(/[ ,(]/)[0];
  const notSame = (w, arr) => arr.filter(x => !near(w.en, x.en) && !HYPER.has(x.en) && head1(x.fr) !== head1(w.fr) && !same(w).some(y => y.en === x.en || hd(y.fr) === hd(x.fr)));
  const cog = w => { const e = w.en.toLowerCase().replace(/[^a-z]/g, ''); return e === w.fr.toLowerCase().replace(/[^a-z]/g, '') || e === w.fr.split(/[ ,(]/)[0].toLowerCase().replace(/[^a-z]/g, ''); };
  const hear = (r, w) => choice(`v:${w.en}`, 'Écoute et choisis le mot entendu.', '🔊', w.en, opts(r, w.en, uniq(W.filter(x => x.pos === w.pos && x.en !== w.en).map(x => x.en)), 4), { say: w.en, listen: 1, word: w });
  return [
    (r, lvl) => { // anglais -> français
      const w = pw(r, pool); if (cog(w)) return hear(r, w); const o = opts(r, w.fr, uniq(notSame(w, (W.filter(x => x.g === w.g).length >= 5 ? W.filter(x => x.g === w.g) : W.filter(x => x.g === w.g || x.pos === w.pos))).map(x => x.fr)), 4);
      return choice(`v:${w.en}`, 'Trouve la traduction.', w.en, w.fr, o, { say: w.en, word: w });
    },
    (r, lvl) => { // français -> anglais
      const w = pw(r, pool); if (cog(w)) return hear(r, w); const o = opts(r, w.en, uniq(notSame(w, W.filter(x => x.pos === w.pos && x.g === w.g).length >= 4 ? W.filter(x => x.pos === w.pos && x.g === w.g) : W.filter(x => x.pos === w.pos)).map(x => x.en)), 4);
      return choice(`v:${w.en}`, 'Trouve le mot anglais.', w.fr, w.en, o, { say: w.en, word: w });
    },
    (r, lvl) => { // écoute
      const w = pw(r, pool), o = opts(r, w.en, uniq(W.filter(x => x.pos === w.pos && x.en !== w.en).map(x => x.en)), 4);
      return choice(`v:${w.en}`, 'Écoute et choisis le mot entendu.', '🔊', w.en, o, { say: w.en, listen: 1, word: w });
    },
    (r, lvl) => { // écrire le mot
      const w = pw(r, pool);
      if (lvl < 3) { // lettres à remettre
        const letters = w.en.replace(/ /g, '␣').split('');
        let sh = r.shuffle(letters); let n = 0; while (sh.join('') === letters.join('') && n++ < 6) sh = r.shuffle(letters);
        return { key: `v:${w.en}`, ty: 'order', ins: `Remets les lettres en ordre : ${w.fr}`, toks: sh, ans: [letters.join(' ')], letters: 1, say: w.en, word: w };
      }
      return typed(`v:${w.en}`, 'Écris le mot anglais.', (/\(/.test(w.fr) ? w.fr : `${w.fr} (${w.gfr.toLowerCase().replace(' (suite)', '')})`), uniq([w.en, ...(w.o.alt || []), ...same(w).map(x => x.en)]), { say: w.en, word: w });
    },
    (r, lvl) => { // paires
      const g = r.pick(Object.keys(VOCAB[ch].groups));
      const sim = w => { const e = w.en.toLowerCase().replace(/[^a-z]/g, ''), f = w.fr.toLowerCase().split(/[ ,(]/)[0].normalize('NFD').replace(/[^a-z]/g, ''); return e.length > 3 && (e.startsWith(f) || f.startsWith(e)); };
      const ws = []; for (const x of r.shuffle(W.filter(x => x.g === g))) if (ws.length < 5 && !cog(x) && !sim(x) && !ws.some(y => head1(y.fr) === head1(x.fr) || y.en === x.en || near(y.en, x.en))) ws.push(x);
      const same = w => w.en.toLowerCase().replace(/[^a-z]/g, '') === w.fr.toLowerCase().split(/[ ,(]/)[0].normalize('NFD').replace(/[^a-z]/g, '');
      for (const x of r.shuffle(W.filter(x => x.g === g))) if (ws.length < 4 && !same(x) && !ws.includes(x) && !ws.some(y => head1(y.fr) === head1(x.fr) || y.en === x.en || near(y.en, x.en))) ws.push(x);
      return { key: `vp:${ch}.${g}`, ty: 'pairs', ins: 'Associe chaque mot à sa traduction.', pairs: ws.map(w => [w.en, w.fr]), keys: ws.map(w => `v:${w.en}`) };
    },
    (r, lvl) => { // intrus
      const gs = Object.keys(VOCAB[ch].groups); if (gs.length < 2) return null;
      const g = r.pick(gs), other = r.pick(gs.filter(x => x !== g));
      const P0 = r.pick(['n', 'a', 'v'].filter(pp => W.filter(x => x.g === g && x.pos === pp).length >= 3 && W.some(x => x.g === other && x.pos === pp)));
      if (!P0) return null;
      const inG = r.sample(W.filter(x => x.g === g && x.pos === P0 && !W.some(y => y.g === other && y.en === x.en)), 3);
      const odd = r.pick(W.filter(x => x.g === other && x.pos === P0 && !['short', 'get', 'desk', 'have lunch', 'feel'].includes(x.en) && W.filter(y => y.en === x.en).length === 1));
      if (inG.length < 3 || !odd) return null;
      return choice(`vo:${ch}.${g}`, `Trouve l'intrus : trois mots appartiennent au thème « ${VOCAB[ch].groups[g][0]} ».`, '', odd.en, r.shuffle([...inG.map(x => x.en), odd.en]), { why: `${odd.en} appartient à « ${VOCAB[ch].groups[other][0]} ».` });
    },
  ];
}
// exercices propres à chaque axe
const EXTRA = {
  v1: [
    (r, lvl) => { // attendus de 6e, interaction orale : échanger des informations (se présenter, répondre à une question)
      const T = [['How old are you?', "I'm eleven.", "How old are you? demande l'âge : I'm + nombre.", 'age'], ["What's your name?", 'My name is Tom.', "What's your name? demande le prénom : My name is…", 'name'],
        ['Where are you from?', "I'm from Scotland.", "Where are you from? demande le pays d'origine : I'm from + pays.", 'place'], ['Where do you live?', 'I live in London.', 'Where do you live? demande la ville : I live in + ville.', 'place'],
        ['How are you?', "I'm fine, thank you.", 'How are you? demande des nouvelles : I\'m fine, thank you.', 'feel'], ['Have you got a pet?', 'Yes, I have got a dog.', 'Have you got…? se répond avec have got.', 'yes'],
        ["What's your favourite colour?", "It's blue.", 'What… favourite colour? demande une couleur : It\'s + couleur.', 'thing'], ['Can you swim?', 'Yes, I can.', 'Can you…? se répond avec can : Yes, I can.', 'yes'],
        ['Do you like pizza?', 'Yes, I do.', 'Do you like…? se répond avec do : Yes, I do.', 'yes'], ['When is your birthday?', "It's in May.", 'When is your birthday? demande une date : It\'s in + mois.', 'time']];
      const t = r.pick(T), wrong = r.sample(T.filter(x => x[3] !== t[3]), 3).map(x => x[1]);
      const listen = lvl >= 3;
      return choice('int.ask', listen ? 'Écoute la question et choisis la réponse.' : 'Réponds à ton camarade.', listen ? '🔊' : `— ${t[0]}`, t[1], r.shuffle([t[1], ...wrong]),
        { say: listen ? t[0] : `${t[0]} ${t[1]}`, ...(listen ? { listen: 1 } : {}), why: t[2] }); },
    (r) => { // programme 6e, axe 1 : nationalités
      const T = [['England', 'English', 'anglais'], ['France', 'French', 'français'], ['Spain', 'Spanish', 'espagnol'], ['Italy', 'Italian', 'italien'], ['Scotland', 'Scottish', 'écossais'], ['Wales', 'Welsh', 'gallois'], ['Ireland', 'Irish', 'irlandais'], ['the USA', 'American', 'américain'], ['Germany', 'German', 'allemand'], ['China', 'Chinese', 'chinois']];
      const t = r.pick(T), nm = r.pick(['Tom', 'Lily', 'Sam', 'Amelia', 'Leo']);
      return choice('v1.nat', 'Trouve la nationalité.', `${nm} is from ${t[0]}. ${nm} is ___.`, t[1], opts(r, t[1], T.map(x => x[1]), 4), { say: `${nm} is from ${t[0]}. ${nm} is ${t[1]}.`, why: `${t[0]} → ${t[1]} (${t[2]}). En anglais, la nationalité prend toujours une majuscule.` }); },
    (r) => { // programme 6e, axe 1 : métiers
      const T = [['works in a hospital and helps the doctors', 'a nurse', 'infirmier, infirmière'], ['teaches English at school', 'a teacher', 'professeur'], ['cooks in a restaurant', 'a cook', 'cuisinier, cuisinière'], ['grows vegetables on a farm', 'a farmer', 'agriculteur, agricultrice'], ['puts out fires', 'a firefighter', 'pompier'], ['flies planes', 'a pilot', 'pilote'], ['looks after sick animals', 'a vet', 'vétérinaire'], ['makes bread', 'a baker', 'boulanger, boulangère']];
      const t = r.pick(T), nm = r.pick(['My aunt', 'My uncle', 'Mr Jones', 'Mrs Smith']);
      return choice('v1.job', 'Trouve le métier.', `${nm} ${t[0]}. → ${nm.replace('My a', 'My a')} is ___.`, t[1], opts(r, t[1], T.map(x => x[1]), 4), { say: `${nm} ${t[0]}. ${nm} is ${t[1]}.`, why: `${t[1]} = ${t[2]}. Devant un métier, l'anglais met a / an : she is a nurse.` }); },
    (r) => { // programme 6e : adjectif épithète placé avant le nom
      const S = r.pick(['She has a red dress.', 'He has short black hair.', 'It is a big house.', 'Tom has a blue coat.', 'She has long curly hair.', 'I have a new jacket.']);
      return order('v1.adj', "Remets dans l'ordre. L'adjectif se place devant le nom.", S, r, { why: "En anglais, l'adjectif se place devant le nom et ne s'accorde jamais : a red dress, red dresses." }); },
    (r) => { const NEAR = { sporty: ['energetic'], energetic: ['sporty'], talkative: ['funny'], funny: ['talkative'], 'hard-working': ['curious'], curious: ['hard-working'], shy: ['polite'], polite: ['shy', 'honest'], honest: ['polite'], lazy: [] };
      const T = [['Leo never stops talking.', 'talkative'], ['Karim tells great jokes.', 'funny'], ['Amelia goes running every morning.', 'sporty'], ['Jenny studies every evening.', 'hard-working'], ['Sam never says hello to new people.', 'shy'], ['Ava always says please and thank you.', 'polite'], ['Tom never tidies his room.', 'lazy'], ['Lily asks a lot of questions.', 'curious'], ['Noah never tells lies.', 'honest'], ['Mia runs, jumps and dances all day.', 'energetic']];
      const t = r.pick(T), name = t[0].split(' ')[0];
      return choice(`v:${t[1]}`, 'Trouve l\'adjectif qui décrit le caractère.', `${t[0]} → ${name} is ___`, t[1], opts(r, t[1], T.map(x => x[1]).filter(x => !(NEAR[t[1]] || []).includes(x) && !near(x, t[1])), 4), { say: `${name} is ${t[1]}.` }); },
    (r) => { const T = [['Dina is my mother and Sam is my ___.', 'father'], ['I am a boy. My parents have one other child, a girl: she is my ___.', 'sister'], ['My mother has one brother, Ali. He\'s my ___.', 'uncle'], ['My mother\'s mother is my ___.', 'grandmother'], ['My aunt\'s son is my ___.', 'cousin'], ['My parents have two children: me and my ___, Tom. He is ten.', 'brother'], ['My father\'s father is my ___.', 'grandfather'], ['My mother has one sister. She\'s my ___.', 'aunt']];
      const t = r.pick(T); return choice(`v:${t[1]}`, 'Complète avec le bon membre de la famille.', t[0], t[1], opts(r, t[1], ['father', 'mother', 'sister', 'brother', 'uncle', 'aunt', 'cousin', 'grandmother', 'grandfather'], 4), { say: t[0].replace('___', t[1]) }); },
    (r) => { const H = ['red', 'blond', 'black', 'brown'], L = ['long', 'short'], S = ['straight', 'wavy', 'curly'], C = [['dress', 'a'], ['shirt', 'a'], ['coat', 'a'], ['skirt', 'a'], ['jacket', 'a'], ['T-shirt', 'a'], ['trousers', ''], ['shorts', '']], col = ['blue', 'white', 'orange', 'green', 'black', 'red'];
      const name = r.pick(FEMALE), h = r.pick(H), l = r.pick(L), s = r.pick(S), c = r.pick(C), cc = r.pick(col), b = r.pick(['tall', 'short', 'thin', 'chubby']);
      const en = `${name} has ${l} ${s} ${h} hair. She has ${c[1] ? article(cc) + ' ' : ''}${cc} ${c[0]} on. She is ${b}.`;
      const trap = r.pick(['hair', 'clothes', 'body']);
      const FRC = { blue: ['bleu', 'bleue'], white: ['blanc', 'blanche'], orange: ['orange', 'orange'], green: ['vert', 'verte'], black: ['noir', 'noire'], red: ['rouge', 'rouge'] };
      const CL = { dress: ['une robe', 'f'], shirt: ['une chemise', 'f'], coat: ['un manteau', 'm'], skirt: ['une jupe', 'f'], jacket: ['une veste', 'f'], 'T-shirt': ['un T-shirt', 'm'], trousers: ['un pantalon', 'm'], shorts: ['un short', 'm'] };
      const wear = (k, col) => `${CL[k][0]} ${FRC[col][CL[k][1] === 'f' ? 1 : 0]}`;
      const BODY = { tall: 'grande', short: 'petite', thin: 'mince', chubby: 'potelée' };
      const q = trap === 'hair' ? 'Ses cheveux sont…' : trap === 'clothes' ? 'Elle porte…' : 'Elle est…';
      const a = trap === 'hair' ? `${VOCAB.v1.groups.hair[1].find(x => x[0] === l)[1]}, ${VOCAB.v1.groups.hair[1].find(x => x[0] === s)[1]}, ${VOCAB.v1.groups.hair[1].find(x => x[0] === h)[1]}` : trap === 'clothes' ? wear(c[0], cc) : BODY[b];
      let o;
      const s2 = r.pick(S.filter(z => z !== s)), c2 = r.pick(C.filter(z => z !== c))[0], cc2 = r.pick(col.filter(z => z !== cc));
      if (trap === 'hair') o = [a, `${VOCAB.v1.groups.hair[1].find(x => x[0] === (l === 'long' ? 'short' : 'long'))[1]}, ${VOCAB.v1.groups.hair[1].find(x => x[0] === s)[1]}, ${VOCAB.v1.groups.hair[1].find(x => x[0] === h)[1]}`, `${VOCAB.v1.groups.hair[1].find(x => x[0] === l)[1]}, ${VOCAB.v1.groups.hair[1].find(x => x[0] === s2)[1]}, ${VOCAB.v1.groups.hair[1].find(x => x[0] === h)[1]}`];
      else if (trap === 'clothes') o = [a, wear(c2, cc), wear(c[0], cc2)];
      else o = [a, ...r.sample(Object.values(BODY).filter(z => z !== a), 2)];
      const HAIRFR = x => VOCAB.v1.groups.hair[1].find(y => y[0] === x)[1];
      const why = trap === 'hair' ? `${l} ${s} ${h} hair = des cheveux ${HAIRFR(l)}, ${HAIRFR(s)}, ${HAIRFR(h)}.` : trap === 'clothes' ? `${cc} ${c[0]} = ${wear(c[0], cc)}.` : `She is ${b} = elle est ${BODY[b]}.`;
      return choice(`vd:v1.${trap}`, `Lis la description. ${q}`, en, a, r.shuffle(uniq(o)), { say: en, why }); },
  ],
  v2: [
    (r) => { // attendus de 6e, interaction orale : établir un contact, réagir, faire répéter
      const T = [['Tu arrives en classe le matin.', 'Good morning!', 'contact', 'Good morning : bonjour, le matin.'], ['Tu quittes tes amis après les cours.', 'Goodbye! See you tomorrow.', 'contact', 'Goodbye, see you tomorrow : au revoir, à demain.'],
        ['Ton ami te présente sa sœur.', 'Nice to meet you!', 'contact', 'Nice to meet you : enchanté, enchantée.'], ['Ta grand-mère t\'offre un cadeau.', 'Thank you very much!', 'react', 'Thank you very much : merci beaucoup.'],
        ['Ton équipe gagne le match.', 'Yes! We won!', 'react', 'We won : nous avons gagné (prétérit de win).'], ['Ton ami a une bonne note.', 'Well done!', 'react', 'Well done : bravo.'],
        ['Tu as mal compris la question du professeur.', 'Can you repeat, please?', 'clarify', 'Can you repeat, please? : peux-tu répéter, s\'il te plaît ?'], ['Tu cherches le sens d\'un mot.', 'What does it mean?', 'clarify', 'What does it mean? : qu\'est-ce que ça veut dire ?'],
        ['Le professeur parle trop vite.', 'Can you speak slowly, please?', 'clarify', 'Can you speak slowly, please? : peux-tu parler lentement, s\'il te plaît ?']];
      const t = r.pick(T), wrong = r.sample(T.filter(x => x[2] !== t[2]), 3).map(x => x[1]);
      return choice('int.' + t[2], 'Que dis-tu ?', t[0], t[1], r.shuffle([t[1], ...wrong]), { say: t[1], why: t[3] }); },
    (r) => { // attendus de 6e, phonologie : l'intonation distingue la question de l'affirmation
      const S = ["You're tired", 'She likes pizza', "It's raining", 'You have a dog', "He's at school", "They're French", "You're ready", 'Tom plays the guitar'];
      const s = r.pick(S), q = r() < .5, A = '↗ question', B = '↘ affirmation';
      return choice('v2.into', 'Écoute la voix : question ou affirmation ?', `🔊 ${s}…`, q ? A : B, [A, B], { say: s + (q ? '?' : '.'), listen: 1, why: q ? 'La voix monte à la fin : c\'est une question, même sans do ni does.' : 'La voix descend à la fin : c\'est une affirmation.' }); },
    (r) => { // attendus de 6e, phonologie : l'accent tonique des mots de plusieurs syllabes
      const T = [[['tea', 'cher'], 0], [['break', 'fast'], 0], [['ba', 'na', 'na'], 1], [['to', 'ma', 'to'], 1], [['com', 'pu', 'ter'], 1], [['ho', 'tel'], 1], [['gui', 'tar'], 1], [['pine', 'ap', 'ple'], 0], [['ap', 'ri', 'cot'], 0], [['cu', 'cum', 'ber'], 0], [['a', 'part', 'ment'], 1], [['af', 'ter', 'noon'], 2]];
      const t = r.pick(T), w = t[0].join(''), mk = i => t[0].map((s, k) => k === i ? '●' + s.toUpperCase() : s).join('-');
      return choice('v2.stress', 'Écoute : quelle syllabe est accentuée ?', `🔊 ${w}`, mk(t[1]), t[0].map((_, i) => mk(i)), { say: w, listen: 1, why: `${mk(t[1])} : la syllabe ${t[1] + 1} est plus forte et plus longue. En anglais, chaque mot de plusieurs syllabes a une syllabe accentuée.` }); },
    (r) => { // programme 6e : there is / there are
      const T = [['a sofa in the living room', 0], ['two beds in my bedroom', 1], ['a fridge in the kitchen', 0], ['three chairs in the kitchen', 1], ['an apple on the table', 0], ['some books on the shelf', 1], ['a garden behind the house', 0], ['two bathrooms upstairs', 1]];
      const t = r.pick(T), a = t[1] ? 'There are' : 'There is';
      return choice('v2.there', 'There is ou there are ?', `___ ${t[0]}.`, a, ['There is', 'There are'], { say: `${a} ${t[0]}.`, why: t[1] ? `There are + nom pluriel (${t[0].split(' ').slice(0, 2).join(' ')}) : « il y a ».` : `There is + nom singulier (${t[0].split(' ').slice(0, 2).join(' ')}) : « il y a ».` }); },
    (r) => { // programme 6e : prépositions de lieu
      const T = [['The cat is ___ the bed.', 'under', 'sous'], ['The book is ___ the table.', 'on', 'sur'], ['The milk is ___ the fridge.', 'in', 'dans'], ['The lamp is ___ the sofa and the chair.', 'between', 'entre'], ['The dog is ___ the table.', 'under', 'sous'], ['My bag is ___ the chair.', 'on', 'sur'], ['The bathroom is ___ the kitchen and my bedroom.', 'between', 'entre'], ['My clothes are ___ the wardrobe.', 'in', 'dans']];
      const t = r.pick(T);
      return choice('v2.prep', `Complète avec la bonne préposition : « ${t[2]} ».`, t[0], t[1], ['on', 'in', 'under', 'between'], { say: t[0].replace('___', t[1]), why: `${t[2]} = ${t[1]}. (on = sur, in = dans, under = sous, between = entre)` }); },
    (r) => { // programme 6e : must / mustn't (règlement de l'école)
      const T = [['run in the corridors', 0], ['do your homework', 1], ['eat in the classroom', 0], ['listen to the teacher', 1], ['use your phone in class', 0], ['be on time', 1], ['shout in the library', 0], ['bring your books', 1]];
      const t = r.pick(T), a = t[1] ? 'must' : "mustn't";
      return choice('v2.must', "Règlement de l'école : must ou mustn't ?", `You ___ ${t[0]}.`, a, ['must', "mustn't"], { say: `You ${a} ${t[0]}.`, why: t[1] ? 'must + base verbale : obligation (« tu dois »).' : "mustn't + base verbale : interdiction (« tu ne dois pas »)." }); },
    (r) => { // programme 6e : I would like (souhait) / I like (goût)
      const T = [["— What would you like? — I ___ an orange juice, please.", 'would like'], ["I ___ chocolate. It's my favourite!", 'like'], ["— Can I help you? — Yes, I ___ a sandwich, please.", 'would like'], ['My brother ___ pizza. He eats it every Friday.', 'likes'], ["I ___ a glass of water, please.", 'would like'], ['We ___ apples. We eat them every day.', 'like']];
      const t = r.pick(T);
      return choice('v2.wlike', 'Goût général ou souhait poli ?', t[0], t[1], ['like', 'likes', 'would like'], { say: t[0].replace('___', t[1]), why: t[1] === 'would like' ? 'would like : souhait poli, maintenant (« je voudrais »).' : `${t[1]} : goût général, présent simple (« aimer »).` }); },
    (r) => { const H = HOURS; const h = r.pick(H); return choice('vh:hours', 'Comment dit-on cette heure ?', `${h[0]} (${h[1]})`, h[2][0], r.shuffle(uniq([h[2][0], ...r.sample(H.filter(x => x !== h).map(x => x[2][0]), 3)])), { say: h[2][0] }); },
    (r) => { const m = r.pick([0, 5, 10, 15, 20, 25, 30, 45]), hr = r.int(1, 11);
      const nx = hr === 12 ? 1 : hr + 1;
      const said = m === 0 ? `${numberWords(hr)} o'clock` : m === 15 ? `quarter past ${numberWords(hr)}` : m === 30 ? `half past ${numberWords(hr)}` : m === 45 ? `quarter to ${numberWords(nx)}` : `${numberWords(m)} past ${numberWords(hr)}`;
      const digit = `${hr}:${String(m).padStart(2, '0')}`;
      const alt = m === 0 ? [numberWords(hr)] : [m < 10 ? `${numberWords(hr)} oh ${numberWords(m)}` : `${numberWords(hr)} ${numberWords(m)}`, ...(m % 15 === 0 && m !== 30 ? [`a ${said}`] : [])];
      return typed('vh:hours', `Écris l'heure en toutes lettres : ${digit}`, `It's ___`, [said, ...alt], { say: `It's ${said}.` }); },
    (r) => { const T = [['I wake up at ___. I have breakfast in the kitchen.', '7:30 a.m.', ['7:30 a.m.', '7 p.m.']], ['I have breakfast in the ___.', 'kitchen', ['kitchen', 'bathroom', 'garden']], ['At 8:15 a.m., I ___.', 'go to school', ['go to school', 'hang out', 'have dinner']], ['My first subject of the day is ___.', 'biology', ['biology', 'kitchen', 'football practice']], ['After school, I ___ and watch TV.', 'do my homework', ['do my homework', 'go to school', 'have breakfast']], ['I watch TV in the ___ with my parents.', 'living room', ['living room', 'bathroom', 'library']], ['On weekends, I ___ with my friends.', 'hang out', ['hang out', 'have breakfast', 'go to school']], ['On weekends, I go to ___.', 'football practice', ['football practice', 'biology', 'kitchen']], ['My bedroom is ___: my clothes are on the floor!', 'messy', ['messy', 'tidy', 'healthy']], ['Fish and vegetables are ___.', 'healthy', ['healthy', 'messy', 'tidy']]];
      const t = r.pick(T); return choice(`v:${t[1]}`, 'Complète le texte.', t[0], t[1], r.shuffle(t[2]), { say: t[0].replace('___', t[1]) }); },
  ],
  v3: [
    (r) => { // programme 6e : can / can't
      const T = [['Fish', 'swim', 1], ['Penguins', 'fly', 0], ['Birds', 'fly', 1], ['Snakes', 'walk', 0], ['Kangaroos', 'jump', 1], ['Cats', 'climb trees', 1], ['Elephants', 'jump', 0], ['Dogs', 'talk', 0], ['Monkeys', 'climb trees', 1], ['Fish', 'walk', 0]];
      const t = r.pick(T), a = t[2] ? 'can' : "can't";
      return choice('v3.can', "Can ou can't ?", `${t[0]} ___ ${t[1]}.`, a, ['can', "can't"], { say: `${t[0]} ${a} ${t[1]}.`, why: `${a} + base verbale (${t[1].split(' ')[0]}), sans to et sans -s : ${t[2] ? 'capacité' : 'incapacité'}.` }); },
    (r) => { const T = [['I am very colourful and I can repeat your words.', 'parrot'], ['I cut trees with my teeth and I build dams in rivers.', 'beaver'], ['I am black and white and I run in the savannah.', 'zebra'], ['I am a big green reptile with sharp teeth, and I swim in rivers.', 'alligator'], ['I say "croak" and I jump from leaf to leaf.', 'frog'], ['I have long ears, I eat carrots and I hop.', 'rabbit'], ['I have no legs and I can be dangerous.', 'snake'], ['I am slow and I carry my house on my back.', 'turtle'], ['I swim in ponds and I say "quack".', 'duck'], ['I have four legs and people ride me.', 'horse'], ['I have wings and I sing in the trees.', 'bird']];
      const t = r.pick(T); return choice(`v:${t[1]}`, 'Devine l\'animal qui parle.', t[0], `I'm ${article(t[1])} ${t[1]}.`, r.shuffle(uniq([t[1], ...r.sample(T.map(x => x[1]).filter(x => x !== t[1] && !near(x, t[1])), 3)])).map(x => `I'm ${article(x)} ${x}.`), { say: `${t[0]} I'm ${article(t[1])} ${t[1]}.` }); },
    (r) => { const T = [['I am making a fire.', 'Je fais un feu.'], ['I am watching birds.', "J'observe les oiseaux."], ['I am taking pictures.', 'Je prends des photos.'], ['I am picking flowers.', 'Je cueille des fleurs.'], ['I am climbing the mountain.', "J'escalade la montagne."], ['We are camping by the lake.', 'Nous campons près du lac.'], ['I am fishing in the river.', 'Je pêche dans la rivière.'], ['They are swimming in the pond.', 'Ils nagent dans la mare.']];
      const t = r.pick(T); return choice('vs:v3.act', 'Trouve la traduction.', t[0], t[1], r.shuffle(uniq([t[1], ...r.sample(T.map(x => x[1]).filter(x => x !== t[1]), 2)])), { say: t[0] }); },
  ],
  v4: [
    (r) => { // attendus de 6e, compréhension de l'oral : suivre le fil d'une histoire simple
      const S = ['Once upon a time, a brave heroine left her village on a long journey.', 'She walked into dark woods full of strange noises.', 'There, she met a small creature with blue wings.',
        'An evil villain wanted to destroy the little creature.', 'The heroine was frightened, but she fought the villain.', 'In the end, she saved the creature and went home.'];
      const k = r.int(0, S.length - 2), others = r.sample(S.filter((_, i) => i !== k && i !== k + 1), 2);
      return choice('co.tale', 'Écoute le passage du conte, puis choisis la phrase qui suit.', '🔊', S[k + 1], r.shuffle([S[k + 1], ...others]),
        { say: S[k], listen: 1, why: `Le conte suit l'ordre des événements : « ${S[k]} » puis « ${S[k + 1]} »` }); },
    (r) => { // programme 6e : coordination et connecteurs du récit
      const T = [['I like cats ___ dogs.', 'and', 'ajoute'], ['I like cats ___ I don\'t like dogs.', 'but', 'oppose'], ['Do you want tea ___ juice?', 'or', 'propose un choix'], ['___, the prince opened the door. Then he saw the dragon.', 'First', 'ouvre le récit'], ['First, she woke up. ___, she ran to the castle.', 'Then', 'enchaîne l\'étape suivante'], ['It was raining, ___ we stayed at home.', 'so', 'donne la conséquence']];
      const t = r.pick(T);
      return choice('v4.link', 'Choisis le mot de liaison.', t[0], t[1], opts(r, t[1], /^[A-Z]/.test(t[1]) ? ['First', 'Then', 'Finally', 'So'] : ['and', 'but', 'or', 'so'], 4), { say: t[0].replace('___', t[1]), why: `${t[1]} ${t[2]}.` }); },
    (r) => { // programme 6e : pluriels irréguliers
      const T = [['foot', 'feet', 'pied'], ['tooth', 'teeth', 'dent'], ['child', 'children', 'enfant'], ['man', 'men', 'homme'], ['woman', 'women', 'femme'], ['mouse', 'mice', 'souris']];
      const t = r.pick(T);
      return choice('v4.pl', 'Pluriel irrégulier : choisis la bonne forme.', `one ${t[0]} → two ___`, t[1], [t[1], t[0] + 's', t[0] + 'es', t[1] + 's'], { say: `one ${t[0]}, two ${t[1]}`, why: `${t[0]} → ${t[1]} (${t[2]}) : pluriel irrégulier, à savoir par cœur.` }); },
    (r) => { const T = [['I touch a cat with them.', 'my fingers'], ['I hold my pen with it.', 'my hand'], ['I look at the stars with them.', 'my eyes'], ['I listen to music with them.', 'my ears'], ['I eat and I talk with it.', 'my mouth'], ['What you use to walk.', 'my legs'], ['What you use to smell.', 'my nose'], ['What you use to kick a ball.', 'my foot']];
      const t = r.pick(T); return choice(`v:${t[1].split(' ')[1].replace(/s$/, '')}`, 'Trouve la partie du corps.', t[0], t[1], r.shuffle(uniq([t[1], ...r.sample(T.map(x => x[1]).filter(x => x !== t[1] && !near(x, t[1])), 3)])), { say: `${t[0]} ${t[1]}.` }); },
    (r) => { const H = ['brave', 'gentle', 'loving', 'protect', 'good'], V = ['mean', 'evil', 'destroy', 'jealous'];
      const w = r.pick([...H, ...V]); return choice(`vs:v4.hero`, 'Ce mot décrit plutôt…', w, H.includes(w) ? 'un héros ou une héroïne' : 'un méchant ou une méchante', ['un héros ou une héroïne', 'un méchant ou une méchante'], { say: w }); },
    (r) => { const T = [['north', '⬆️'], ['south', '⬇️'], ['east', '➡️'], ['west', '⬅️']]; const t = r.pick(T);
      return choice(`v:${t[0]}`, 'Quel point cardinal ?', `🧭 ${t[1]}`, t[0], ['north', 'south', 'east', 'west'], { say: t[0] }); },
    (r) => { const T = [['Once upon a time, a brave heroine left her village on a long ___.', 'journey', ['journey', 'magic', 'villain', 'poem']], ['She walked into dark ___ full of strange noises.', 'woods', ['woods', 'songs', 'eyes', 'tales']], ['There, she met a small ___ with blue wings.', 'creature', ['creature', 'village', 'adventure', 'poem']], ['An evil villain wanted to ___ the little creature.', 'destroy', ['destroy', 'magical', 'north', 'brave']], ['The heroine was ___, but she fought the villain.', 'frightened', ['frightened', 'villain', 'forest', 'journey']], ['In the end, she ___ the creature and went home.', 'saved', ['saved', 'mysterious', 'tale', 'monster']]];
      const t = r.pick(T); const FRT = { journey: 'voyage', woods: 'bois', creature: 'créature', destroy: 'détruire', frightened: 'effrayée', saved: 'a sauvé' }; return choice('vs:v4.tale', 'Complète le conte.', t[0], t[1], r.shuffle(t[2]), { say: t[0].replace('___', t[1]), why: `${t[1]} = ${FRT[t[1]]} : le seul mot qui donne une phrase logique.` }); },
  ],
  v5: [
    (r) => { // attendus de 6e, compréhension de l'oral : comprendre une consigne et agir
      const T = [['Sit down!', 'Assieds-toi !'], ["Don't move!", 'Ne bouge pas !'], ['Listen!', 'Écoute !'], ["Don't talk!", 'Ne parle pas !'], ['Stand up!', 'Lève-toi !'], ["Don't laugh!", 'Ne ris pas !'], ['Sing!', 'Chante !'], ["Don't look at the audience!", 'Ne regarde pas le public !']];
      const t = r.pick(T);
      return choice('co.cmd', 'Écoute la consigne : que fais-tu ?', '🔊', t[1], opts(r, t[1], T.map(x => x[1]), 4), { say: t[0], listen: 1, why: `${t[0]} = ${t[1]}` }); },
    (r) => { // programme 6e : impératif affirmatif et négatif (indications de scène)
      const T = [['Assieds-toi !', 'Sit down!'], ['Ne bouge pas !', "Don't move!"], ['Écoute !', 'Listen!'], ['Ne parle pas !', "Don't talk!"], ['Lève-toi !', 'Stand up!'], ['Ne ris pas !', "Don't laugh!"], ['Chante !', 'Sing!'], ['Ne regarde pas le public !', "Don't look at the audience!"]];
      const t = r.pick(T), neg = t[1].startsWith("Don't"), base = neg ? t[1].slice(6) : t[1];
      const v = base.replace(/!$/, '').split(' '), v3 = [v[0] + 's', ...v.slice(1)].join(' ') + '!';
      const wrong = neg ? [base.charAt(0).toUpperCase() + base.slice(1), "Doesn't " + base, 'Not ' + base] : ["Don't " + base.charAt(0).toLowerCase() + base.slice(1), v3, 'You ' + base.charAt(0).toLowerCase() + base.slice(1)];
      return choice('v5.imp', 'Indication de scène : choisis la bonne phrase.', t[0], t[1], [t[1], ...wrong], { say: t[1], why: neg ? "Impératif négatif : Don't + base verbale." : 'Impératif : base verbale seule, sans sujet.' }); },
    (r) => { const T = [['He feels proud.', 'Il se sent fier.'], ['He feels cheerful.', 'Il se sent de bonne humeur.'], ['He feels surprised.', 'Il se sent surpris.'], ['She feels confident.', 'Elle se sent confiante.'], ['She feels anxious.', 'Elle se sent anxieuse.'], ['They feel excited.', 'Ils se sentent enthousiastes.']];
      const t = r.pick(T); return choice('vs:v5.feel', 'Trouve la traduction.', t[0], t[1], r.shuffle(uniq([t[1], ...r.sample(T.map(x => x[1]).filter(x => x !== t[1]), 2)])), { say: t[0] }); },
    (r) => { const T = [['Boots are for your hands.', 'faux'], ['A violin is a musical instrument.', 'vrai'], ['A coat keeps you warm in winter.', 'vrai'], ['You can eat a guitar.', 'faux'], ['Gloves are for your hands.', 'vrai'], ['A beanie is for your feet.', 'faux'], ['A singer holds a mic on stage.', 'vrai'], ['A belt is a music genre.', 'faux']];
      const t = r.pick(T); return choice('vs:v5.tf', 'Vrai ou faux ?', t[0], t[1], ['vrai', 'faux'], { say: t[0] }); },
    (r) => { const T = [['I shine around your neck at a party.', 'a necklace'], ['I keep your head warm when it snows.', 'a beanie'], ['We are blue trousers for every day.', 'jeans'], ['I am a short coat with pockets.', 'a jacket'], ['I am around your neck and I keep you warm.', 'a scarf'], ['We keep your hands warm.', 'gloves'], ['I hold your trousers up.', 'a belt']];
      const t = r.pick(T); return choice('vs:v5.riddle', 'Devine l\'objet mystère !', t[0], t[1], r.shuffle(uniq([t[1], ...r.sample(T.map(x => x[1]).filter(x => x !== t[1]), 3)])), { say: t[0] }); },
    (r) => { const T = [['Tom won the singing contest at school: he is very ___.', 'proud'], ['Sing with me! The ___ are on the screen.', 'lyrics'], ['Speak into the ___ so everybody can hear you.', 'mic'], ["My cousin loves loud guitars and drums: his favourite music is ___.", 'metal']];
      const t = r.pick(T); return choice(`v:${t[1]}`, 'Complète la phrase.', t[0], t[1], ['lyrics', 'metal', 'proud', 'mic'], { say: t[0].replace('___', t[1]) }); },
  ],
};

// ======================= NOMBRES ET DATES =======================
const N = [
  (r) => { // programme 6e, axe 5 : fêtes calendaires
    const T = [['Christmas', 'December', '25th December'], ['Halloween', 'October', '31st October'], ['Bonfire Night', 'November', '5th November, au Royaume-Uni'], ["Valentine's Day", 'February', '14th February'], ["St Patrick's Day", 'March', "17th March, fête de l'Irlande"], ['Independence Day', 'July', '4th July, aux États-Unis']];
    const t = r.pick(T);
    return choice('n.fest', 'Fêtes : choisis le mois.', `${t[0]} is in ___.`, t[1], opts(r, t[1], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], 4), { say: `${t[0]} is in ${t[1]}.`, why: `${t[0]} : ${t[2]}. Les mois prennent une majuscule en anglais.` }); },
  (r, lvl) => { const n = r.pick([13, 14, 15, 16, 17, 18, 19, 30, 40, 50, 60, 70, 80, 90]); const w = numberWords(n);
    if (lvl < 3) return choice('n.teen', 'Choisis la bonne écriture.', String(n), w, r.shuffle(uniq([w, w.replace('teen', 'ty').replace(/ty$/, n < 20 ? 'ty' : 'teen'), n === 40 ? 'fourty' : n === 14 ? 'fortteen' : w.replace(/(teen|ty)$/, m => m === 'teen' ? 'ty' : 'teen')]).slice(0, 3)), { say: w, why: n === 40 ? 'four → fourteen, mais forty sans u.' : '-teen de 13 à 19, -ty pour les dizaines.' });
    return typed('n.teen', 'Écris le nombre en toutes lettres.', String(n), w, { say: w }); },
  (r, lvl) => { const n = r.int(1, 31); const w = ordinalWords(n); return typed('n.ord', 'Écris l\'ordinal en toutes lettres.', `${n}${ordinalSuffix(n)}`, w, { say: w, why: 'first, second, third, puis -th.' }); },
  (r, lvl) => { const mi = r.int(0, 11), m = MONTHS[mi], d = r.int(1, m[2]), day = r.pick(DAYS);
    const spoken = `${day[0]}, the ${ordinalWords(d)} of ${m[0]}`, written = `${day[0]}, ${d}${ordinalSuffix(d)} ${m[0]}`;
    if (r() < .5) return typed('n.date', 'Écris la date en abrégé, avec le jour en chiffres (ex. : Monday, 10th January).', spoken, [written, written.replace(',', ''), `${day[0]} ${d} ${m[0]}`, `${day[0]} ${d}${ordinalSuffix(d)} ${m[0]}`, `${day[0]}, ${d} ${m[0]}`], { say: spoken });
    return typed('n.date', 'Écris la date en anglais, en toutes lettres.', `${day[1]} ${d === 1 ? '1er' : d} ${m[1]}`, [spoken, spoken.replace(',', ''), `${day[0]}, ${m[0]} the ${ordinalWords(d)}`], { say: spoken }); },
  (r, lvl) => { const n = lvl === 1 ? r.int(21, 99) : lvl === 2 ? r.int(100, 999) : r.pick([r.int(1000, 9999), r.int(10000, 999999)]);
    const w = numberWords(n), shown = n.toLocaleString('en-GB');
    return typed('n.big', n >= 1000 ? 'Écris le nombre en toutes lettres (en anglais, la virgule sépare les milliers).' : 'Écris le nombre en toutes lettres.', shown, [w, w.replace(/-/g, ' ')], { say: w, why: [/hundred and/.test(w) ? 'and après hundred' : '', /-/.test(w) ? 'tiret entre dizaine et unité' : '', /thousand/.test(w) ? 'thousand reste au singulier' : ''].filter(Boolean).join(' ; ') + '.' }); },
  (r, lvl) => { const n = r.pick([4, 5, 8, 9, 12, 14, 15, 20, 30, 40]); const ord = r() < .5; const w = ord ? ordinalWords(n) : numberWords(n);
    const k = Math.max(1, Math.floor(w.length / 3)), st = r.int(1, Math.max(1, w.length - k - 1));
    const gap = w.slice(0, st) + '…' + w.slice(st + k);
    return typed('n.gap', 'Écris le mot en entier.', `${ord ? n + ordinalSuffix(n) : n} → ${gap}`, w, { say: w }); },
  (r, lvl) => { const d = r.pick(DAYS); return choice('n.day', 'Quel jour ?', d[1], d[0], r.shuffle([d[0], ...r.sample(DAYS.filter(x => x !== d).map(x => x[0]), 3)]), { say: d[0] }); },
  (r, lvl) => { const m = r.pick(MONTHS); return choice('n.month', 'Quel mois ?', m[1], m[0], r.shuffle([m[0], ...r.sample(MONTHS.filter(x => x !== m).map(x => x[0]), 3)]), { say: m[0] }); },
];

// ======================= ROUTAGE =======================
export const GENS = { ...G, n1: N, ...HU_GENS };
for (const ch of Object.keys(VOCAB)) GENS[ch] = [...vocabGens(ch), ...(EXTRA[ch] || [])];

export function make(ch, r, lvl = 2, gi = null) {
  // Niveau 4 : réponses à produire (écrire, remettre en ordre) plutôt qu'à reconnaître
  if (lvl >= 4) { let it = null; for (let k = 0; k < 6; k++) { it = make(ch, r, 3, gi); if (it && (it.ty === 'type' || it.ty === 'order')) break; } if (it) it.lvl = 4; return it; }
  const gens = GENS[ch];
  if (gi !== null && !gens[gi]) gi = null;
  for (let k = 0; k < 20; k++) {
    const i = gi ?? Math.floor(r() * gens.length);
    const it = gens[i](r, lvl);
    if (it) { it.ch = ch; it.gi = i; it.lvl = lvl; for (const k of ['q', 'say']) if (typeof it[k] === 'string') it[k] = it[k].replace(/ +([.?!])/g, '$1').replace(/ {2,}/g, ' ');
      if (it.ty === 'order' && !it.letters) it.ans = it.ans.map(a => a.replace(/ +/g, ' ')); return it; }
  }
  return null;
}
// Types d'exercice, pour le mode Défi
export const TYPES = { choice: 'QCM', type: 'Écrire', order: 'Remettre en ordre', pairs: 'Paires', listen: 'Écoute' };
