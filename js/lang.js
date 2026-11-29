// Morphologie anglaise : pluriels, articles, conjugaisons, nombres. Aucune dépendance.

const VOW = /^[aeiou]/i;
const AN_EXC = /^(hour|honest|honour|heir)/i;           // h muet : an
const A_EXC = /^(uni|use|usu|eu|one|once|ewe|uk\b)/i;     // son « you » ou « wo » : a

export function article(word) {
  const w = word.trim();
  if (AN_EXC.test(w)) return 'an';
  if (A_EXC.test(w)) return 'a';
  return VOW.test(w) ? 'an' : 'a';
}

const PL_IRR = { foot: 'feet', child: 'children', man: 'men', woman: 'women', person: 'people', mouse: 'mice', tooth: 'teeth', fish: 'fish', sheep: 'sheep', scarf: 'scarves', knife: 'knives', hero: 'heroes', potato: 'potatoes', tomato: 'tomatoes', volcano: 'volcanoes', lady: 'ladies' };
export function plural(noun) {
  const parts = noun.split(' ');
  const last = parts.pop();
  let p;
  if (PL_IRR[last]) p = PL_IRR[last];
  else if (/[^aeiou]y$/.test(last)) p = last.slice(0, -1) + 'ies';
  else if (/(s|sh|ch|x|z)$/.test(last)) p = last + 'es';
  else p = last + 's';
  return [...parts, p].join(' ');
}

// Verbes : base -> formes. Les verbes à particule gardent la particule (wake up -> wakes up).
const IRR3 = { have: 'has', be: 'is', do: 'does', go: 'goes' };
const PAST_IRR = { go: 'went', see: 'saw', eat: 'ate', have: 'had', write: 'wrote', be: 'was', do: 'did', take: 'took', swim: 'swam', run: 'ran', sit: 'sat', sing: 'sang', drink: 'drank', read: 'read', make: 'made', find: 'found', tell: 'told', feel: 'felt', get: 'got', catch: 'caught', throw: 'threw', hide: 'hid', wear: 'wore', hit: 'hit', meet: 'met', buy: 'bought', come: 'came', give: 'gave', wake: 'woke' };
// Les irréguliers enseignés dans la fiche 9 : seuls ceux-ci servent dans les exercices de prétérit.
export const PAST_TAUGHT = ['go', 'see', 'eat', 'have', 'write', 'be'];
const DOUBLE = new Set(['run', 'sit', 'swim', 'stop', 'drop', 'chat', 'jog', 'shop', 'plan', 'get', 'hit', 'travel', 'begin', 'put', 'cut', 'clap', 'skip', 'hop', 'win', 'dig', 'shut', 'step', 'rob', 'beg', 'nod', 'hug']);

function split(v) { const i = v.indexOf(' '); return i < 0 ? [v, ''] : [v.slice(0, i), v.slice(i)]; }

export function third(v) {
  const [h, t] = split(v);
  let r;
  if (IRR3[h]) r = IRR3[h];
  else if (/[^aeiou]y$/.test(h)) r = h.slice(0, -1) + 'ies';
  else if (/(s|sh|ch|x|z|o)$/.test(h)) r = h + 'es';
  else r = h + 's';
  return r + t;
}
export function ing(v) {
  const [h, t] = split(v);
  let r;
  if (h === 'be') r = 'being';
  else if (/ie$/.test(h)) r = h.slice(0, -2) + 'ying';
  else if (/[^e]e$/.test(h) && h !== 'be') r = h.slice(0, -1) + 'ing';
  else if (DOUBLE.has(h)) r = h + h.slice(-1) + 'ing';
  else r = h + 'ing';
  return r + t;
}
export function past(v) {
  const [h, t] = split(v);
  let r;
  if (PAST_IRR[h]) r = PAST_IRR[h];
  else if (/e$/.test(h)) r = h + 'd';
  else if (/[^aeiou]y$/.test(h)) r = h.slice(0, -1) + 'ied';
  else if (DOUBLE.has(h)) r = h + h.slice(-1) + 'ed';
  else r = h + 'ed';
  return r + t;
}
export function isRegularPast(v) { return !PAST_IRR[split(v)[0]]; }

export const BE = { I: 'am', you: 'are', he: 'is', she: 'is', it: 'is', we: 'are', they: 'are' };
export const BE_PAST = { I: 'was', you: 'were', he: 'was', she: 'was', it: 'was', we: 'were', they: 'were' };
export function isThird(subj) { return ['he', 'she', 'it'].includes(personOf(subj)); }
// Personne grammaticale d'un sujet (pronom ou groupe nominal)
export function personOf(s) {
  const l = s.toLowerCase();
  if (l === 'i') return 'I';
  if (['you', 'we', 'they', 'he', 'she', 'it'].includes(l)) return l;
  if (/ and /.test(l) || /^(my|the|our|her|his|their) \w+s$/.test(l) && !/(ss|us)$/.test(l)) return 'they';
  return 'he';
}
export function presSimple(subj, v) { return isThird(subj) ? third(v) : v; }
export function beFor(subj) { return BE[personOf(subj)] || 'is'; }

// Nombres en toutes lettres, usage britannique (and après hundred)
const U = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function below100(n) { return n < 20 ? U[n] : T[Math.floor(n / 10)] + (n % 10 ? '-' + U[n % 10] : ''); }
function below1000(n) {
  const h = Math.floor(n / 100), r = n % 100;
  if (!h) return below100(r);
  return U[h] + ' hundred' + (r ? ' and ' + below100(r) : '');
}
export function numberWords(n) {
  if (n < 1000) return below1000(n);
  const th = Math.floor(n / 1000), r = n % 1000;
  let s = below1000(th) + ' thousand';
  if (r) s += (r < 100 ? ' and ' : ' ') + below1000(r);
  return s;
}
const ORD_IRR = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
export function ordinalWords(n) {
  const w = numberWords(n);
  const m = w.match(/^(.*?)([a-z]+)$/);
  const head = m[1], last = m[2];
  let o;
  if (ORD_IRR[last]) o = ORD_IRR[last];
  else if (/y$/.test(last)) o = last.slice(0, -1) + 'ieth';
  else o = last + 'th';
  return head + o;
}
export function ordinalSuffix(n) {
  const t = n % 100;
  if (t >= 11 && t <= 13) return 'th';
  return ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
}
export const DAYS = [['Monday', 'lundi'], ['Tuesday', 'mardi'], ['Wednesday', 'mercredi'], ['Thursday', 'jeudi'], ['Friday', 'vendredi'], ['Saturday', 'samedi'], ['Sunday', 'dimanche']];
export const MONTHS = [['January', 'janvier', 31], ['February', 'février', 28], ['March', 'mars', 31], ['April', 'avril', 30], ['May', 'mai', 31], ['June', 'juin', 30], ['July', 'juillet', 31], ['August', 'août', 31], ['September', 'septembre', 30], ['October', 'octobre', 31], ['November', 'novembre', 30], ['December', 'décembre', 31]];

// Normalisation des réponses tapées
const CONTR = [[/\bdon't\b/g, 'do not'], [/\bdoesn't\b/g, 'does not'], [/\bisn't\b/g, 'is not'], [/\baren't\b/g, 'are not'], [/\bi'm\b/g, 'i am'], [/\byou're\b/g, 'you are'], [/\bwe're\b/g, 'we are'], [/\bthey're\b/g, 'they are'], [/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'], [/\bhe's (\w+ing)\b/g, 'he is $1'], [/\bshe's (\w+ing)\b/g, 'she is $1'], [/\bit's (\w+ing)\b/g, 'it is $1'], [/\bwasn't\b/g, 'was not'], [/\bweren't\b/g, 'were not']];
export function norm(s) {
  let t = String(s).toLowerCase().normalize('NFC').replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"')
    .replace(/[.!?;:,"]+/g, ' ').replace(/(\w)-(\w)/g, '$1 $2').replace(/\s+/g, ' ').trim();
  for (const [re, r] of CONTR) t = t.replace(re, r);
  return t;
}
export function matches(given, accepted) {
  const g = norm(given);
  return accepted.some(a => norm(a) === g);
}
// Distance d'édition, pour signaler une faute de frappe proche
export function lev(a, b) {
  a = norm(a); b = norm(b);
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
