// Hongrois : harmonie vocalique et suffixes de lieu, de direction et d'attribution.
// Les formes irrégulières (pluriel, accusatif) viennent du lexique écrit à la main, jamais d'une règle seule.
// Contrôle : python3 tests/hongrois.py (correcteur Hunspell hu_HU de LibreOffice).

const BACK = 'aáoóuú', ROUND = 'öőüű', VOW = 'aáeéiíoóöőuúüű';
// Mots aux seules voyelles i, í, é qui prennent pourtant les suffixes d'arrière
const BACK_NEUTRAL = new Set(['híd', 'nyíl', 'kín', 'zsír', 'cím', 'ír', 'sír']);
// Mots mixtes dont l'usage fixe l'harmonie
const FIXED = { hotel: 'b', október: 'f', november: 'f', december: 'f', szeptember: 'f', sofőr: 'f', parfüm: 'f', farmer: 'b', kávé: 'b', papír: 'b', taxi: 'b' };

// Harmonie : b (arrière), f (avant non arrondie), r (avant arrondie, pour les suffixes à trois formes)
export function harmony(w) {
  const l = w.toLowerCase();
  if (FIXED[l]) return FIXED[l] === 'f' && [...l].reverse().find(c => VOW.includes(c)) && ROUND.includes([...l].reverse().find(c => VOW.includes(c))) ? 'r' : FIXED[l];
  if (BACK_NEUTRAL.has(l)) return 'b';
  const vs = [...l].filter(c => VOW.includes(c));
  if (vs.some(c => BACK.includes(c))) {
    const last = vs[vs.length - 1];
    return 'eé'.includes(last) && last === 'e' ? 'f' : 'b';
  }
  return ROUND.includes(vs[vs.length - 1]) ? 'r' : 'f';
}

// Allongement de la voyelle finale devant un suffixe : alma → almá-, kefe → kefé-
export function stem(w) { return w.replace(/a$/, 'á').replace(/e$/, 'é'); }

// Radicaux qui perdent une voyelle devant un suffixe à voyelle : étterem → éttermen, tükör → tükrön
const ALT = { étterem: 'étterm', tükör: 'tükr', terem: 'term', bokor: 'bokr' };

const TWO = { ban: ['ban', 'ben'], ba: ['ba', 'be'], bol: ['ból', 'ből'], nak: ['nak', 'nek'], rol: ['ról', 'ről'], tol: ['tól', 'től'], nal: ['nál', 'nél'] };
const THREE = { hoz: ['hoz', 'hez', 'höz'] };

// Suffixe de cas : ban (dans), ba (vers l'intérieur), bol (hors de), nak (à, pour), rol (de dessus, au sujet de), tol (de chez), nal (chez), hoz (vers), on (sur)
export function suffix(w, k) {
  const h = harmony(w), s = stem(w);
  if (TWO[k]) return s + TWO[k][h === 'b' ? 0 : 1];
  if (THREE[k]) return s + THREE[k][h === 'b' ? 0 : h === 'f' ? 1 : 2];
  if (k === 'on') {
    if (VOW.includes(s.slice(-1))) return s + 'n';
    return (ALT[w.toLowerCase()] || s) + (h === 'b' ? 'on' : h === 'f' ? 'en' : 'ön');
  }
  throw new Error('suffixe inconnu : ' + k);
}

// Lexique de départ, chapitre A1 « Se repérer » : [hongrois, français, pluriel, accusatif]
export const LEX = [
  ['ház', 'maison', 'házak', 'házat'], ['iskola', 'école', 'iskolák', 'iskolát'], ['szoba', 'chambre', 'szobák', 'szobát'],
  ['konyha', 'cuisine', 'konyhák', 'konyhát'], ['kert', 'jardin', 'kertek', 'kertet'], ['város', 'ville', 'városok', 'várost'],
  ['utca', 'rue', 'utcák', 'utcát'], ['bolt', 'magasin', 'boltok', 'boltot'], ['piac', 'marché', 'piacok', 'piacot'],
  ['étterem', 'restaurant', 'éttermek', 'éttermet'], ['mozi', 'cinéma', 'mozik', 'mozit'], ['múzeum', 'musée', 'múzeumok', 'múzeumot'],
  ['park', 'parc', 'parkok', 'parkot'], ['templom', 'église', 'templomok', 'templomot'], ['állomás', 'gare', 'állomások', 'állomást'],
  ['autó', 'voiture', 'autók', 'autót'], ['busz', 'bus', 'buszok', 'buszt'], ['vonat', 'train', 'vonatok', 'vonatot'],
  ['asztal', 'table', 'asztalok', 'asztalt'], ['szék', 'chaise', 'székek', 'széket'], ['ágy', 'lit', 'ágyak', 'ágyat'],
  ['könyv', 'livre', 'könyvek', 'könyvet'], ['füzet', 'cahier', 'füzetek', 'füzetet'], ['ablak', 'fenêtre', 'ablakok', 'ablakot'],
  ['ajtó', 'porte', 'ajtók', 'ajtót'], ['kenyér', 'pain', 'kenyerek', 'kenyeret'], ['alma', 'pomme', 'almák', 'almát'],
  ['víz', 'eau', 'vizek', 'vizet'], ['kávé', 'café', 'kávék', 'kávét'], ['tej', 'lait', 'tejek', 'tejet'],
  ['gyümölcs', 'fruit', 'gyümölcsök', 'gyümölcsöt'], ['tükör', 'miroir', 'tükrök', 'tükröt'], ['sofőr', 'chauffeur', 'sofőrök', 'sofőrt'],
  ['orvos', 'médecin', 'orvosok', 'orvost'], ['tanár', 'professeur', 'tanárok', 'tanárt'], ['barát', 'ami', 'barátok', 'barátot'],
  ['család', 'famille', 'családok', 'családot'], ['kutya', 'chien', 'kutyák', 'kutyát'], ['macska', 'chat', 'macskák', 'macskát'],
  ['híd', 'pont', 'hidak', 'hidat'], ['folyó', 'fleuve', 'folyók', 'folyót'], ['hegy', 'montagne', 'hegyek', 'hegyet'],
  ['erdő', 'forêt', 'erdők', 'erdőt'], ['tó', 'lac', 'tavak', 'tavat'], ['fürdő', 'bains', 'fürdők', 'fürdőt'],
];
