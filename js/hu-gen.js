// Générateurs du parcours français → hongrois (docs/HONGROIS.md, programme A1).
// Chaque forme vient du lexique écrit à la main (js/hu.js, LEX) ou du moteur de suffixes contrôlé par Hunspell.
// Contrôle : python3 tests/chapitres_hu.py
import { LEX, harmony, suffix } from './hu.js';

const uniq = a => [...new Set(a)];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const VOW = /^[aeiouáéíóöőúüű]/i;
export const art = w => (VOW.test(w) ? 'az' : 'a');
const deW = w => (VOW.test(w) ? "d'" : 'de ') + w;
function choice(key, ins, q, ans, opts, extra = {}) { return { key, ty: 'choice', ins, q, ans: [ans], opts: uniq(opts), ...extra }; }
function typed(key, ins, q, ans, extra = {}) { return { key, ty: 'type', ins, q, ans: uniq(Array.isArray(ans) ? ans : [ans]), ...extra }; }
function order(key, ins, q, sentence, r, extra = {}) {
  const toks = sentence.replace(/([?!.])$/, ' $1').split(' ');
  let sh = r.shuffle(toks), n = 0;
  while (sh.join(' ') === toks.join(' ') && n++ < 6) sh = r.shuffle(toks);
  // Le premier mot perd sa majuscule dans la banque, sauf un prénom
  const low = t => t === toks[0] && !/^(Péter|Anna)$/.test(t) ? t.toLowerCase() : t;
  return { key, ty: 'order', ins, q, toks: sh.map(low), ans: [toks.join(' ')], say: sentence, ...extra };
}
const W = Object.fromEntries(LEX.map(w => [w[0], { hu: w[0], fr: w[1], pl: w[2], acc: w[3] }]));
const ALL = Object.values(W);
// Genre des noms français du lexique (f), pour l'article : la, une ; sinon le, un
const FEM = new Set(['ház', 'iskola', 'szoba', 'konyha', 'város', 'utca', 'templom', 'állomás', 'autó', 'asztal', 'szék', 'ablak', 'ajtó', 'alma', 'víz', 'család', 'hegy', 'erdő']);
const def = w => w.hu === 'fürdő' ? 'les bains' : (/^[aeiouéh]/i.test(w.fr) ? "l'" : FEM.has(w.hu) ? 'la ' : 'le ') + w.fr;
const indef = w => (FEM.has(w.hu) ? 'une ' : 'un ') + w.fr;
const SING = ALL.filter(w => w.hu !== 'fürdő');
const pw = (r, pool) => (r.prefer && pool.find(w => w.hu === r.prefer)) || r.pick(pool);
const FAM = { b: "voyelles d'arrière", f: "voyelles d'avant", r: "voyelles d'avant arrondies" };
// Mots dont toutes les voyelles appartiennent à une seule famille (exercice de classement)
const PURE = ALL.filter(w => { const v = [...w.hu].filter(c => 'aáeéiíoóöőuúüű'.includes(c)); return v.length && (v.every(c => 'aáoóuú'.includes(c)) || v.every(c => 'eéöőüű'.includes(c))); });
// Faux pluriels et faux accusatifs : voyelles de liaison des autres familles
// Formes fausses que Hunspell hu_HU accepte pourtant (mots réels ou variantes) : retirées des distracteurs (tests/chapitres_hu.py)
const REAL = new Set(['barátak', 'barátat', 'folyóak', 'fürdőek', 'kenyért', 'orvosak', 'orvosat', 'piacet', 'tanárak', 'tanárat', 'tót', 'tükört']);
const fakes = (w, end, good) => uniq(['o', 'a', 'e', 'ö', ''].map(v => w.replace(/a$/, 'á').replace(/e$/, 'é') + v + end).concat([w + v2(end)])).filter(x => x !== good && !REAL.has(x));
// Toutes les fausses formes possibles, pour le contrôle
export const ALL_FAKES = () => uniq(ALL.flatMap(w => [...fakes(w.hu, 'k', w.pl), ...fakes(w.hu, 't', w.acc)]));
const v2 = end => (end === 'k' ? 'ak' : 'et');

// ---------- hu1 : harmonie vocalique ----------
const HU1 = [
  (r) => { const w = pw(r, ALL); const a = suffix(w.hu, 'ban');
    return choice('hu1.ban:' + w.hu, `Dans : -ban ou -ben ? (${w.fr})`, w.hu, a, r.shuffle([suffix(w.hu, 'ban'), w.hu.replace(/a$/, 'á').replace(/e$/, 'é') + (a.endsWith('ban') ? 'ben' : 'ban')]), { say: a, why: `${w.hu} : ${FAM[harmony(w.hu)]}, donc ${a.endsWith('ban') ? '-ban' : '-ben'}.` }); },
  (r) => { const w = pw(r, PURE); const h = harmony(w.hu) === 'b' ? "voyelles d'arrière" : "voyelles d'avant";
    return choice('hu1.fam:' + w.hu, 'Quelle famille de voyelles ?', w.hu, h, ["voyelles d'arrière", "voyelles d'avant"], { say: w.hu, why: 'Arrière : a, á, o, ó, u, ú. Avant : e, é, i, í, ö, ő, ü, ű.' }); },
  (r) => { const w = pw(r, ALL); const a = suffix(w.hu, 'hoz'), s = w.hu.replace(/a$/, 'á').replace(/e$/, 'é');
    return choice('hu1.hoz:' + w.hu, `Vers : -hoz, -hez ou -höz ? (${w.fr})`, w.hu, a, r.shuffle([s + 'hoz', s + 'hez', s + 'höz']), { say: a, why: `${w.hu} : ${FAM[harmony(w.hu)]}, donc ${a.slice(s.length).replace(/^/, '-')}.` }); },
  (r, lvl) => { if (lvl < 2) return null; const w = pw(r, ALL); const a = suffix(w.hu, 'nak');
    return typed('hu1.nak:' + w.hu, 'Écris le mot avec -nak ou -nek (« à, pour »).', `${w.hu} (${w.fr})`, a, { say: a, why: `${w.hu} : ${FAM[harmony(w.hu)]}, donc ${a.endsWith('nak') ? '-nak' : '-nek'}.` }); },
];

// ---------- hu2 : articles a / az, egy, pluriel en -k ----------
const HU2 = [
  (r) => { const w = pw(r, ALL); const a = art(w.hu);
    return choice('hu2.art:' + w.hu, `Complète : ${w.fr} (article défini).`, `___ ${w.hu}`, a, ['a', 'az'], { say: `${a} ${w.hu}`, why: a === 'az' ? `${w.hu} commence par une voyelle : az.` : `${w.hu} commence par une consonne : a.` }); },
  (r) => { const w = pw(r, ALL);
    return choice('hu2.pl:' + w.hu, `Le pluriel ${deW(w.hu)} (${w.fr}) ?`, w.hu, w.pl, r.shuffle([w.pl, ...r.sample(fakes(w.hu, 'k', w.pl), 3)]), { say: w.pl, why: `${w.hu} → ${w.pl}` }); },
  (r, lvl) => { if (lvl < 2) return null; const w = pw(r, ALL);
    return typed('hu2.pl:' + w.hu, 'Écris le pluriel.', `${w.hu} (${w.fr}) → …`, w.pl, { say: w.pl, why: `${w.hu} → ${w.pl}` }); },
  (r) => { const ws = r.sample(ALL, 4);
    return { key: 'hu2.pairs', keys: ws.map(w => 'hu2.pl:' + w.hu), ty: 'pairs', ins: 'Associe chaque mot à sa traduction.', pairs: ws.map(w => [w.hu, w.fr]) }; },
  (r) => { const w = pw(r, SING);
    return choice('hu2.fr:' + w.hu, 'Traduis en hongrois.', indef(w), `egy ${w.hu}`, r.shuffle([`egy ${w.hu}`, `${art(w.hu)} ${w.hu}`, `egy ${w.pl}`]), { say: `egy ${w.hu}`, why: "egy : article indéfini, « un », « une ». a / az : article défini. Après egy, le nom reste au singulier." }); },
];

// ---------- hu3 : accusatif -t ----------
const HU3 = [
  (r) => { const w = pw(r, ALL);
    return choice('hu3.acc:' + w.hu, `L'accusatif ${deW(w.hu)} (${w.fr}) ?`, w.hu, w.acc, r.shuffle([w.acc, ...r.sample(fakes(w.hu, 't', w.acc), 3)]), { say: w.acc, why: `${w.hu} → ${w.acc}` }); },
  (r) => { const w = pw(r, ALL); const s = `Látom ${art(w.hu)} ___.`;
    return choice('hu3.acc:' + w.hu, `Je vois ${def(w)}.`, s, w.acc, r.shuffle([w.acc, w.hu, ...r.sample(fakes(w.hu, 't', w.acc), 2)]), { say: s.replace('___', w.acc), why: `Objet direct : accusatif ${w.acc}.` }); },
  (r) => { const w = pw(r, SING); const d = r() < .5; const verb = d ? 'Látom' : 'Látok';
    const s = `___ ${d ? art(w.hu) : 'egy'} ${w.acc}.`;
    return choice('hu3.def', `Je vois ${d ? def(w) : indef(w)}.`, s, verb, ['Látom', 'Látok'], { say: `${verb} ${d ? art(w.hu) : 'egy'} ${w.acc}.`, why: d ? 'Objet défini (a, az) : conjugaison définie, látom.' : 'Objet indéfini (egy) : conjugaison indéfinie, látok.' }); },
  (r, lvl) => { if (lvl < 2) return null; const w = pw(r, ALL);
    return typed('hu3.acc:' + w.hu, "Écris l'accusatif.", `${w.hu} (${w.fr}) → …`, w.acc, { say: w.acc, why: `${w.hu} → ${w.acc}` }); },
  (r) => { const w = pw(r, ALL);
    return order('hu3.ord:' + w.hu, 'Remets dans l\'ordre.', `Je vois ${def(w)}.`, `Látom ${art(w.hu)} ${w.acc}.`, r, { why: 'Látom + objet défini à l\'accusatif.' }); },
];

// ---------- hu4 : lieux, Hol ? Hová ? Honnan ? ----------
const IN = { ház: 'la maison', iskola: "l'école", szoba: 'la chambre', konyha: 'la cuisine', kert: 'le jardin', város: 'la ville', bolt: 'le magasin', étterem: 'le restaurant', mozi: 'le cinéma', múzeum: 'le musée', park: 'le parc', templom: "l'église", erdő: 'la forêt', fürdő: 'les bains' };
const ON = { asztal: 'la table', szék: 'la chaise', ágy: 'le lit', tükör: 'le miroir', állomás: 'la gare', piac: 'le marché', utca: 'la rue', híd: 'le pont', hegy: 'la montagne' };
const deFr = x => x.replace(/^le /, 'du ').replace(/^les /, 'des ').replace(/^la /, 'de la ').replace(/^l'/, "de l'");
const auFr = x => x.replace(/^le /, 'au ').replace(/^les /, 'aux ').replace(/^la /, 'à la ').replace(/^l'/, "à l'");
const HU4 = [
  (r) => { const w = r.prefer && IN[r.prefer] ? r.prefer : r.pick(Object.keys(IN)); const k = r.pick(['ban', 'ba', 'bol']);
    const q = { ban: `dans ${IN[w]}`, ba: `vers ${IN[w]} (on y entre)`, bol: `hors ${deFr(IN[w])} (on en sort)` }[k];
    const a = suffix(w, k);
    return choice('hu4.' + k + ':' + w, { ban: 'Hol ? Où ?', ba: 'Hová ? Vers où ?', bol: 'Honnan ? D\'où ?' }[k], q, a, r.shuffle(['ban', 'ba', 'bol', 'on'].map(x => suffix(w, x))), { say: a, why: { ban: 'Hol ? Dans un lieu : -ban / -ben.', ba: 'Hová ? Vers l\'intérieur : -ba / -be.', bol: 'Honnan ? De l\'intérieur : -ból / -ből.' }[k] }); },
  (r) => { const w = r.pick(Object.keys(ON)); const a = suffix(w, 'on');
    return choice('hu4.on:' + w, 'Hol ? Où ?', `sur ${ON[w]}`.replace('sur la gare', 'à la gare').replace('sur le marché', 'au marché').replace('sur la rue', 'dans la rue'), a, r.shuffle([a, suffix(w, 'ban'), suffix(w, 'ba'), suffix(w, 'bol')]), { say: a, why: 'Sur une surface, et pour la gare, le marché, la rue : -on / -en / -ön.' }); },
  (r) => { const w = r.pick(Object.keys(IN)); const k = r.pick(['ban', 'ba', 'bol']);
    const hu = cap(`${art(w)} ${suffix(w, k)} ${{ ban: 'vagyok', ba: 'megyek', bol: 'jövök' }[k]}.`);
    const fr = { ban: `Je suis dans ${IN[w]}.`, ba: `Je vais ${auFr(IN[w])}.`, bol: `Je viens ${deFr(IN[w])}.` }[k];
    return order('hu4.ord.' + k, 'Remets dans l\'ordre.', fr, hu, r, { why: { ban: 'vagyok : je suis.', ba: 'megyek : je vais.', bol: 'jövök : je viens.' }[k] }); },
  (r, lvl) => { if (lvl < 2) return null; const w = r.pick(Object.keys(IN)); const a = suffix(w, 'ban');
    return typed('hu4.ban:' + w, 'Écris en hongrois.', `dans ${IN[w]}`, [a, `${art(w)} ${a}`], { say: `${art(w)} ${a}`, why: `Dans un lieu : -ban / -ben → ${a}.` }); },
];

// ---------- hu5 : lenni (être), nationalités, langues ----------
const NAT = [['magyar', 'magyarok', 'magyarul', 'hongrois', 'hongrois'], ['francia', 'franciák', 'franciául', 'français', 'français'], ['angol', 'angolok', 'angolul', 'anglais', 'anglais'], ['német', 'németek', 'németül', 'allemand', 'allemands'], ['olasz', 'olaszok', 'olaszul', 'italien', 'italiens'], ['spanyol', 'spanyolok', 'spanyolul', 'espagnol', 'espagnols']];
const BE_FR = { Én: 'Je suis', Te: 'Tu es', Mi: 'Nous sommes', Ti: 'Vous êtes' };
const PRON = [['Én', 'vagyok', 0, 'je'], ['Te', 'vagy', 0, 'tu'], ['Ő', 'Ø', 0, 'il, elle'], ['Mi', 'vagyunk', 1, 'nous'], ['Ti', 'vagytok', 1, 'vous'], ['Ők', 'Ø', 1, 'ils, elles']];
const FORMS = ['vagyok', 'vagy', 'Ø', 'vagyunk', 'vagytok', 'van', 'vannak'];
const HU5 = [
  (r) => { const p = r.pick(PRON), n = r.pick(NAT); const nat = p[2] ? n[1] : n[0];
    return choice('hu5.be:' + p[0], `Complète avec lenni (être) : ${p[3]}, ${n[3]}.`, `${p[0]} ${nat} ___.`, p[1], r.shuffle([p[1], ...r.sample(FORMS.filter(f => f !== p[1]), 3)]), { say: `${p[0]} ${nat}${p[1] === 'Ø' ? '' : ' ' + p[1]}.`, why: p[1] === 'Ø' ? 'À la 3e personne, devant un nom ou un adjectif, van et vannak disparaissent (Ø).' : `${p[0].toLowerCase()} → ${p[1]}` }); },
  (r) => { const pl = r() < .5; const w = r.pick(Object.keys(IN)); const subj = pl ? 'Péter és Anna' : 'Péter'; const a = pl ? 'vannak' : 'van';
    return choice('hu5.loc', 'Complète avec lenni (être), pour un lieu.', `${subj} ${art(w)} ${suffix(w, 'ban')} ___.`, a, r.shuffle(['van', 'vannak', 'Ø', 'vagyok']), { say: `${subj} ${art(w)} ${suffix(w, 'ban')} ${a}.`, why: 'Pour un lieu, van et vannak restent : Péter a házban van.' }); },
  (r) => { const n = r.pick(NAT);
    return choice('hu5.pl:' + n[0], `Nous sommes ${n[4]}.`, `Mi ___ vagyunk.`, n[1], r.shuffle([n[1], n[0], n[2]]), { say: `Mi ${n[1]} vagyunk.`, why: `La nationalité s'accorde au pluriel : ${n[0]} → ${n[1]}.` }); },
  (r) => { const n = r.pick(NAT);
    return choice('hu5.ul:' + n[0], `Je parle ${n[3]}.`, 'Beszélek ___.', n[2], r.shuffle([n[2], n[0], n[1]]), { say: `Beszélek ${n[2]}.`, why: `La langue : -ul / -ül → ${n[2]}.` }); },
  (r) => { const n = r.pick(NAT), p = r.pick(PRON.filter(x => x[1] !== 'Ø')); const nat = p[2] ? n[1] : n[0];
    return order('hu5.ord', 'Remets dans l\'ordre.', `${BE_FR[p[0]]} ${p[2] ? n[4] : n[3]}.`, `${p[0]} ${nat} ${p[1]}.`, r, { why: `${p[0].toLowerCase()} → ${p[1]}` }); },
  (r, lvl) => { if (lvl < 2) return null; const n = r.pick(NAT);
    return typed('hu5.ul:' + n[0], 'Écris en hongrois.', `en ${n[3]} (la langue)`, n[2], { say: n[2], why: `-ul / -ül : ${n[2]}.` }); },
];

export const HU_GENS = { hu1: HU1, hu2: HU2, hu3: HU3, hu4: HU4, hu5: HU5 };
