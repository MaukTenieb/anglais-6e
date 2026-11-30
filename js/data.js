// Données des leçons : vocabulaire repris mot à mot des cinq axes, règles reformulées.
// Format d'une entrée de vocabulaire : [anglais, français, nature, options]
// nature : n (nom), v (verbe), a (adjectif), x (expression)
// options : u = indénombrable, p = toujours pluriel, pl:"forme" = pluriel irrégulier, an = article an, nat = naturel (animal sauvage)

export const MASKS = {
  unkle_maukie: { n: 'Unkle Maukie', no: 1, c: '#ffa726', voice: 26, sex: 'm' },
  dogxim: { n: 'Dogxim', no: 2, c: '#e53935', voice: 18, sex: 'm' },
  c7h5n3o6: { n: 'C7H5N3O6', no: 3, c: '#4fc3f7', voice: 17, sex: 'm' },
  naphta: { n: 'Naphta', no: 4, c: '#ef6c00', voice: 21, sex: 'f' },
  tsui_pen: { n: 'Tsui Pen', no: 5, c: '#ff7043', voice: 25, sex: 'm' },
  honey_buzzard: { n: 'Honey Buzzard', no: 6, c: '#d32f2f', voice: 24, sex: 'm' },
  hatra_loves: { n: 'Hatra Loves', no: 7, c: '#9e9e9e', voice: 11, sex: 'm' },
  croisiere_noire: { n: 'Croisière Noire', no: 8, c: '#bdbdbd', voice: 14, sex: 'm' },
  aube: { n: 'Aube', no: 9, c: '#f48fb1', voice: 23, sex: 'f' },
  silent_pact: { n: 'Silent Pact', no: 10, c: '#78909c', voice: 12, sex: 'm' },
  maiden_call: { n: 'Maiden Call', no: 11, c: '#42a5f5', voice: 20, sex: 'f' },
  plague_of_justinian: { n: 'Plague of Justinian', no: 12, c: '#546e7a', voice: 16, sex: 'm' },
  poisoned_well: { n: 'Poisoned Well', no: 13, c: '#ab47bc', voice: 15, sex: 'm' },
  cadaver_synod: { n: 'Cadaver Synod', no: 14, c: '#8d6e63', voice: 19, sex: 'm' },
  truce: { n: 'Truce', no: 15, c: '#ffd54f', voice: 13, sex: 'm' },
  auvergne: { n: 'Auvergne', no: 16, c: '#66bb6a', voice: 27, sex: 'm' },
  grand_colonel: { n: 'Grand Colonel', no: 17, c: '#90a4ae', voice: 24, sex: 'm' },
  malika: { n: 'Malika', no: 18, c: '#bf360c', voice: 22, sex: 'f' },
};
// Expressions des sprites (8 vignettes) : 0 neutre, 1 yeux fermés, 2 regard, 3 profil, 4 sourire, 5 moue, 6 colère, 7 inquiétude
export const FACE = { idle: 0, think: 1, look: 2, side: 3, win: 4, doubt: 5, angry: 6, fail: 7 };

export const VOCAB = {
  v1: { title: 'Description', groups: {
    jobs: ["Les métiers", [["policeman", "policier", "n", {"g": "m"}], ["driver", "conducteur, conductrice", "n"], ["engineer", "ingénieur, ingénieure", "n", {"an": 1}], ["secretary", "secrétaire", "n"], ["doctor", "médecin", "n"], ["dentist", "dentiste", "n"], ["actress", "actrice", "n", {"g": "f", "an": 1}], ["teacher", "professeur", "n"], ["farmer", "agriculteur, agricultrice", "n"], ["vet", "vétérinaire", "n"], ["pilot", "pilote", "n"]]],
    nationalities: ["Les nationalités", [["British", "britannique", "a"], ["English", "anglais, anglaise", "a", {"an": 1}], ["American", "américain, américaine", "a", {"an": 1}], ["Australian", "australien, australienne", "a", {"an": 1}], ["Canadian", "canadien, canadienne", "a"], ["Indian", "indien, indienne", "a", {"an": 1}], ["South African", "sud-africain, sud-africaine", "a"], ["Irish", "irlandais, irlandaise", "a", {"an": 1}], ["Scottish", "écossais, écossaise", "a"], ["Welsh", "gallois, galloise", "a"], ["French", "français, française", "a"]]],
    hair: ['Les cheveux', [['black', 'noirs', 'a'], ['blond', 'blonds', 'a'], ['brown', 'bruns', 'a'], ['red', 'roux', 'a', { alt: ['ginger'] }], ['long', 'longs', 'a'], ['short', 'courts', 'a'], ['straight', 'raides', 'a'], ['wavy', 'ondulés', 'a'], ['curly', 'bouclés', 'a']]],
    family: ['La famille', [['grandmother', 'grand-mère', 'n', { g: 'f' }], ['grandfather', 'grand-père', 'n', { g: 'm' }], ['aunt', 'tante', 'n', { g: 'f', an: 1 }], ['uncle', 'oncle', 'n', { g: 'm', an: 1 }], ['cousin', 'cousin, cousine', 'n'], ['mother', 'mère', 'n', { g: 'f' }], ['father', 'père', 'n', { g: 'm' }], ['daughter', 'fille', 'n', { g: 'f' }], ['son', 'fils', 'n', { g: 'm' }], ['sibling', 'frère ou sœur', 'n'], ['sister', 'sœur', 'n', { g: 'f' }], ['brother', 'frère', 'n', { g: 'm' }]]],
    body: ['La corpulence', [["young", "jeune", "a"], ["skinny", "maigre", "a"], ['tall', 'grand, grande', 'a'], ['short', 'petit, petite (taille)', 'a'], ['big', 'grand, grande (imposant)', 'a'], ['small', 'petit, petite (pas imposant)', 'a'], ['fat', 'gros, grosse', 'a'], ['chubby', 'potelé, potelée', 'a'], ['thin', 'mince', 'a']]],
    personality: ['Le caractère', [["adorable", "adorable", "a", {"an": 1}], ['calm', 'calme', 'a'], ['clever', 'intelligent, intelligente', 'a'], ['curious', 'curieux, curieuse', 'a'], ['energetic', 'énergique', 'a', { an: 1 }], ['friendly', 'amical, amicale', 'a'], ['funny', 'drôle', 'a'], ['happy', 'heureux, heureuse', 'a'], ['hard-working', 'travailleur, travailleuse', 'a'], ['honest', 'honnête', 'a', { an: 1 }], ['kind', 'gentil, gentille', 'a'], ['lazy', 'fainéant, fainéante', 'a'], ['polite', 'poli, polie', 'a'], ['shy', 'timide', 'a'], ['smart', 'intelligent, intelligente', 'a'], ['sporty', 'sportif, sportive', 'a'], ['talkative', 'bavard, bavarde', 'a']]],
    clothes: ['Les vêtements', [["pullover", "pull", "n"], ['wear', 'porter (un vêtement)', 'v'], ['bow tie', 'nœud-papillon', 'n'], ['coat', 'manteau', 'n'], ['dress', 'robe', 'n'], ['jacket', 'veste', 'n'], ['outfit', 'tenue', 'n', { an: 1 }], ['shirt', 'chemise', 'n'], ['shoes', 'chaussures', 'n', { p: 1 }], ['shorts', 'short', 'n', { p: 1 }], ['skirt', 'jupe', 'n'], ['socks', 'chaussettes', 'n', { p: 1 }], ['suit', 'costume', 'n'], ['trousers', 'pantalon', 'n', { p: 1 }], ['T-shirt', 'T-shirt', 'n']]],
  } },
  v2: { title: 'Daily life', groups: {
    places: ["Les lieux de loisirs", [["swimming pool", "piscine", "n"], ["skating rink", "patinoire", "n"], ["stadium", "stade", "n"], ["gym", "salle de sport", "n"], ["horse riding", "équitation", "n", {"u": 1}], ["bowling", "bowling", "n", {"u": 1}]]],
    games: ["Le jeu", [["player", "joueur, joueuse", "n"], ["card", "carte", "n"], ["dice", "dé", "n", {"pl": "dice"}], ["board game", "jeu de société", "n"], ["lose", "perdre", "v"], ["your turn", "ton tour", "x"]]],
    routine: ["La journée", [["sleep", "dormir", "v"], ["get up", "se lever", "v"], ["have a shower", "prendre une douche", "v"], ["have a bath", "prendre un bain", "v"], ["go to bed", "aller se coucher", "v"]]],
    sports: ['Les sports', [['catch', 'attraper', 'v'], ['carry', 'porter (transporter)', 'v'], ['get', 'recevoir', 'v'], ['hit', 'taper', 'v'], ['kick', 'taper avec le pied', 'v'], ['pass', 'passer', 'v'], ['practise', "s'entraîner", 'v'], ['throw', 'jeter', 'v']]],
    food: ['La nourriture', [["be hungry", "avoir faim", "x"], ["be thirsty", "avoir soif", "x"], ["tomato", "tomate", "n", {"pl": "tomatoes"}], ["cucumber", "concombre", "n"], ["fruit", "fruit", "n", {"u": 1}], ["pear", "poire", "n"], ["apricot", "abricot", "n", {"an": 1}], ["pineapple", "ananas", "n"], ["sugar", "sucre", "n", {"u": 1}], ['egg', 'œuf', 'n', { an: 1 }], ['fish', 'poisson', 'n', { pl: 'fish' }], ['meal', 'repas', 'n'], ['meat', 'viande', 'n', { u: 1 }], ['vegetable', 'légume', 'n'], ['drink', 'boire', 'v'], ['eat', 'manger', 'v'], ['have breakfast', 'prendre le petit-déjeuner', 'v'], ['have lunch', 'déjeuner', 'v'], ['have dinner', 'dîner', 'v'], ['healthy', 'sain, saine', 'a'], ['hearty', 'copieux, copieuse', 'a']]],
    activities: ['Les activités extrascolaires', [['hang out', 'passer du temps avec des amis', 'v'], ['play video games', 'jouer aux jeux vidéo', 'v'], ['watch TV', 'regarder la télévision', 'v'], ['read books', 'lire des livres', 'v']]],
    school: ["L'école", [['subject', 'matière scolaire', 'n'], ['biology', 'SVT', 'n', { u: 1 }], ['chemistry', 'chimie', 'n', { u: 1 }], ['information technology', 'informatique', 'n', { u: 1, alt: ['IT', 'I.T.'] }], ['physical education', 'éducation physique et sportive', 'n', { u: 1, alt: ['PE', 'P.E.'] }], ['library', 'bibliothèque, CDI', 'n'], ['do my homework', 'faire mes devoirs', 'v'], ['go to school', "aller à l'école", 'v'], ['study', 'étudier', 'v']]],
    house: ['La maison', [["apartment", "appartement", "n", {"an": 1}], ["window", "fenêtre", "n"], ['bathroom', 'salle de bains', 'n'], ['bedroom', 'chambre', 'n'], ['kitchen', 'cuisine', 'n'], ['living room', 'salon', 'n'], ['floor', 'sol', 'n'], ['bookcase', 'bibliothèque (meuble)', 'n'], ['chair', 'chaise', 'n'], ['desk', 'bureau (meuble)', 'n'], ['lamp', 'lampe', 'n'], ['wall', 'mur', 'n'], ['messy', 'en désordre', 'a'], ['tidy', 'rangé, rangée', 'a']]],
  } },
  v3: { title: 'Exploring nature', groups: {
    animals: ['Les animaux', [["hamster", "hamster", "n"], ["guinea pig", "cochon d'Inde", "n"], ["chicken", "poulet", "n"], ["hen", "poule", "n"], ["sheep", "mouton", "n", {"pl": "sheep"}], ["pig", "cochon", "n"], ["cow", "vache", "n"], ['alligator', 'alligator', 'n', { an: 1, nat: 1 }], ['beaver', 'castor', 'n', { nat: 1 }], ['bird', 'oiseau', 'n', { nat: 1 }], ['duck', 'canard', 'n', { nat: 1 }], ['frog', 'grenouille', 'n', { nat: 1 }], ['horse', 'cheval', 'n', { nat: 1 }], ['parrot', 'perroquet', 'n', { nat: 1 }], ['rabbit', 'lapin', 'n', { nat: 1 }], ['snake', 'serpent', 'n', { nat: 1 }], ['turtle', 'tortue', 'n', { nat: 1 }], ['zebra', 'zèbre', 'n', { nat: 1 }]]],
    geography: ['La géographie', [["continent", "continent", "n"], ["ocean", "océan", "n", {"an": 1}], ["sea", "mer", "n"], ["coast", "côte", "n"], ["desert", "désert", "n"], ["landscape", "paysage", "n"], ['place', 'lieu', 'n'], ['country', 'pays', 'n'], ['state', 'État', 'n'], ['city', 'ville (grande)', 'n'], ['town', 'ville (de taille moyenne)', 'n'], ['village', 'village', 'n'], ['road', 'route', 'n'], ['path', 'chemin', 'n']]],
    landscapes: ['Les paysages', [['beach', 'plage', 'n'], ['forest', 'forêt', 'n'], ['hill', 'colline', 'n'], ['lake', 'lac', 'n'], ['mountain', 'montagne', 'n'], ['plain', 'plaine', 'n'], ['pond', 'mare', 'n'], ['rainforest', 'forêt tropicale', 'n'], ['river', 'rivière, fleuve', 'n'], ['savannah', 'savane', 'n'], ['tree', 'arbre', 'n'], ['volcano', 'volcan', 'n'], ['waterfall', 'cascade', 'n']]],
    activities: ['Les activités', [['camp', 'camper', 'v'], ['climb', 'escalader', 'v'], ['fish', 'pêcher', 'v'], ['have a walk', 'se promener', 'v'], ['hike', 'faire une randonnée', 'v'], ['make a fire', 'faire un feu', 'v'], ['pick flowers', 'cueillir des fleurs', 'v'], ['swim', 'nager, se baigner', 'v'], ['take pictures', 'prendre des photos', 'v'], ['watch birds', 'observer les oiseaux', 'v']]],
  } },
  v4: { title: 'Telling a story', groups: {
    body: ['Le corps humain', [["arm", "bras", "n", {"an": 1}], ['body part', 'partie du corps', 'n'], ['ear', 'oreille', 'n', { an: 1 }], ['eye', 'œil', 'n', { an: 1 }], ['mouth', 'bouche', 'n'], ['nose', 'nez', 'n'], ['hand', 'main', 'n'], ['finger', 'doigt', 'n'], ['neck', 'cou', 'n'], ['shoulder', 'épaule', 'n'], ['stomach', 'ventre, estomac', 'n'], ['leg', 'jambe', 'n'], ['foot', 'pied', 'n', { pl: 'feet' }], ['feet', 'pieds', 'n', { p: 1 }], ['toe', 'orteil', 'n']]],
    actions: ['Les actions', [['find', 'trouver', 'v'], ['challenge', 'défier', 'v'], ['change into', 'se transformer en', 'v'], ['destroy', 'détruire', 'v'], ['discover', 'découvrir', 'v'], ['hide', '(se) cacher', 'v'], ['guess', 'deviner', 'v'], ['protect', 'protéger', 'v'], ['save', 'sauver', 'v'], ['tell', 'raconter', 'v'], ['travel', 'voyager', 'v'], ['wish', 'souhaiter', 'v']]],
    emotions: ['Les émotions', [["afraid", "effrayé, effrayée", "a", {"an": 1}], ['feel', 'se sentir, ressentir', 'v'], ['excited', 'enthousiaste', 'a'], ['embarrassed', 'gêné, gênée', 'a'], ['frightened', 'effrayé, effrayée', 'a'], ['surprised', 'surpris, surprise', 'a'], ['worried', 'inquiet, inquiète', 'a']]],
    personality: ['Le caractère (suite)', [['brave', 'courageux, courageuse', 'a'], ['evil', 'méchant, méchante', 'a'], ['good', 'bon, bonne', 'a'], ['gentle', 'gentil, gentille (doux, douce)', 'a'], ['jealous', 'jaloux, jalouse', 'a'], ['loving', 'aimant, aimante', 'a'], ['mean', 'méchant, méchante', 'a'], ['outgoing', 'extraverti, extravertie', 'a']]],
    places: ['Les lieux', [['north', 'nord', 'n'], ['south', 'sud', 'n'], ['east', 'est', 'n'], ['west', 'ouest', 'n'], ['forest', 'forêt', 'n'], ['woods', 'bois', 'n', { p: 1 }]]],
    stories: ['Histoires, contes et légendes', [["fairy tale", "conte de fées", "n"], ["legend", "légende", "n"], ["witch", "sorcière", "n", {"g": "f"}], ["magician", "magicien, magicienne", "n"], ['adventure', 'aventure', 'n', { an: 1 }], ['journey', 'voyage', 'n'], ['hero', 'héros', 'n', { pl: 'heroes' }], ['heroine', 'héroïne', 'n'], ['villain', 'méchant', 'n'], ['villainess', 'méchante', 'n'], ['creature', 'créature', 'n'], ['monster', 'monstre', 'n'], ['magic', 'magie', 'n', { u: 1 }], ['poem', 'poème', 'n'], ['tale', 'conte', 'n'], ['mysterious', 'mystérieux, mystérieuse', 'a'], ['magical', 'magique', 'a'], ['supernatural', 'surnaturel, surnaturelle', 'a']]],
  } },
  v5: { title: 'On stage', groups: {
    celebrations: ["Les fêtes", [["Christmas Eve", "la veille de Noël", "x"], ["Christmas Day", "le jour de Noël", "x"], ["New Year's Day", "le jour de l'An", "x"], ["Saint Patrick's Day", "la Saint-Patrick", "x"], ["Thanksgiving", "Thanksgiving, fête américaine de novembre", "x"], ["turkey", "dinde", "n"], ["Christmas pudding", "pudding de Noël", "n"], ["cracker", "papillote de Noël", "n"], ["present", "cadeau", "n", {"pl": "presents"}]]],
    emotions: ['Les émotions (suite)', [['anxiety', 'anxiété', 'n', { u: 1, an: 1 }], ['confidence', 'confiance en soi', 'n', { u: 1 }], ['excitement', 'enthousiasme', 'n', { u: 1, an: 1 }], ['joy', 'joie', 'n', { u: 1 }], ['pride', 'fierté', 'n', { u: 1 }], ['anxious', 'anxieux, anxieuse', 'a'], ['cheerful', 'de bonne humeur', 'a'], ['confident', 'confiant, confiante', 'a'], ['exciting', 'enthousiasmant, enthousiasmante', 'a'], ['inspiring', 'inspirant, inspirante', 'a'], ['proud', 'fier, fière', 'a'], ['surprised', 'surpris, surprise', 'a']]],
    clothes: ['Les vêtements (suite)', [['clothing style', 'style vestimentaire', 'n'], ['beanie', 'bonnet', 'n'], ['belt', 'ceinture', 'n'], ['boots', 'bottes', 'n', { p: 1 }], ['gloves', 'gants', 'n', { p: 1 }], ['hat', 'chapeau, casquette', 'n'], ['necklace', 'collier', 'n'], ['jacket', 'veste', 'n'], ['jeans', 'jean', 'n', { p: 1 }], ['scarf', 'écharpe', 'n', { pl: 'scarves' }], ['sweater', 'pull-over', 'n']]],
    music: ['Jouer de la musique', [['instruments', 'instruments (de musique)', 'n', { p: 1 }], ['guitar', 'guitare', 'n'], ['electric guitar', 'guitare électrique', 'n', { an: 1 }], ['drums', 'batterie', 'n', { p: 1 }], ['piano', 'piano', 'n'], ['violin', 'violon', 'n'], ['mic', 'micro', 'n'], ['lyrics', 'paroles', 'n', { p: 1 }], ['sheet music', 'partition de musique', 'n', { u: 1 }], ['song', 'chanson', 'n']]],
    performance: ['La performance', [['act out', 'jouer (du théâtre)', 'v'], ['clap your hands', 'applaudir', 'v', { alt: ['applaud'] }], ['dance', 'danser', 'v'], ['perform', 'donner une représentation', 'v'], ['recite', 'réciter', 'v'], ['sing', 'chanter', 'v']]],
    genres: ['Les genres musicaux', [['classical music', 'musique classique', 'n', { u: 1 }], ['metal', 'metal', 'n', { u: 1 }], ['pop music', 'musique pop', 'n', { u: 1 }], ['pop rock music', 'musique pop rock', 'n', { u: 1 }], ['rap music', 'rap', 'n', { u: 1 }], ['soul music', 'soul', 'n', { u: 1 }]]],
  } },
};

// Les heures (axe 2) : forme numérique, deux lectures possibles
export const HOURS = [
  ['7 a.m.', 'à 7 h du matin', ['at seven a.m.', 'at seven in the morning', 'at seven o\'clock in the morning']],
  ['7 p.m.', 'à 7 h du soir, à 19 h', ['at seven p.m.', 'at seven in the evening', 'at seven o\'clock in the evening']],
  ['8:00', 'à 8 h', ['at eight', 'at eight o\'clock']],
  ['8:15', 'à 8 h 15', ['at eight fifteen', 'at quarter past eight', 'at a quarter past eight']],
  ['8:20', 'à 8 h 20', ['at eight twenty', 'at twenty past eight']],
  ['8:30', 'à 8 h 30', ['at eight thirty', 'at half past eight']],
  ['8:45', 'à 8 h 45', ['at eight forty-five', 'at quarter to nine', 'at a quarter to nine']],
];

// Fiches de grammaire : règles reformulées, exemples courts.
export const CHAPTERS = [
  { id: 'g1', kind: 'g', mask: 'unkle_maukie', t: 'Les articles a, an, the et Ø', en: 'A, an, the', rules: [
    ['a / an', "Article indéfini devant un nom singulier : « un », « une ». Devant un son voyelle, a devient an : an owl, an hour. Devant un son consonne, même écrit avec une voyelle : a uniform, a university."],
    ['the', 'Article défini, toujours écrit the : « le, la, l\', les ». Pour une chose connue, unique ou précise : the Moon, the Sun, the stars.'],
    ['Ø', "L'article zéro ne s'écrit pas et ne s'entend pas. Il remplace a / an au pluriel (I saw Ø zebras), et il sert pour parler en général (I love Ø cats), pour les pays (Ø Switzerland), les matières (Ø geography) et les couleurs (Yellow is my favourite colour)."],
  ], ex: [['an alligator', 'un alligator'], ['a goat', 'une chèvre'], ['the Moon', 'la Lune'], ['I love cats.', "J'aime les chats."]] },
  { id: 'g2', kind: 'g', mask: 'dogxim', t: 'Les démonstratifs this, that, these, those', en: 'This, that', rules: [
    ['proche', 'this au singulier, these au pluriel : ce qui est près, dans l\'espace ou dans le temps. This morning = ce matin.'],
    ['éloigné', 'that au singulier, those au pluriel : ce qui est loin, dans l\'espace ou dans le temps. That day = ce jour-là.'],
  ], ex: [['This dress is new.', 'Cette robe est neuve.'], ['These dresses are beautiful.', 'Ces robes sont magnifiques.'], ['That car is fast.', 'Cette voiture est rapide.'], ['Those cars are fast.', 'Ces voitures sont rapides.']] },
  { id: 'g3', kind: 'g', mask: 'c7h5n3o6', t: 'Les déterminants possessifs', en: 'My, your, his…', rules: [
    ['forme', 'I → my, you → your, he → his, she → her, it → its, we → our, you → your, they → their. Ils ne changent jamais de forme.'],
    ['accord', "On choisit d'après le possesseur : his pour un garçon, un homme ou un animal de compagnie mâle ; her pour une fille, une femme ou un animal de compagnie femelle ; its pour une chose ou un animal (hors animal de compagnie)."],
    ["pronoms possessifs", "mine, yours, his, hers, ours, theirs remplacent possessif + nom : This is my book → It's mine. Jamais de nom après."],
  ], ex: [['Neil is my dad. His car is red.', 'Neil est mon père. Sa voiture est rouge.'], ['Sue is my aunt. Her car is blue.', 'Sue est ma tante. Sa voiture est bleue.']] },
  { id: 'g4', kind: 'g', mask: 'naphta', t: "Le génitif 's", en: "Tom's dog", rules: [
    ['ordre', "L'ordre s'inverse par rapport au français : le chien de Tom → Tom's dog. Jamais d'article devant le deuxième nom."],
    ['pluriel', "Un nom qui finit par le s du pluriel prend seulement une apostrophe : my friends' books. Un pluriel sans s garde 's : the children's toys."],
    ["trois 's", "Sally's photograph : appartenance. Sally's a photographer : is contracté. Sally's got a nice bag : has contracté."],
  ], ex: [["Tom's dog", 'le chien de Tom'], ["Tom's parents", 'les parents de Tom'], ["my friends' books", 'les livres de mes amis']] },
  { id: 'g5', kind: 'g', mask: 'tsui_pen', t: 'Les pronoms personnels', en: 'He, him…', rules: [
    ['sujet', 'Il remplace un nom sujet : I, you, he, she, it, we, you, they. he pour un garçon ou un animal de compagnie mâle, she pour une fille ou un animal de compagnie femelle, it pour une chose ou un animal (hors animal de compagnie).'],
    ['complément', 'Il remplace le complément et se place après le verbe : me, you, him, her, it, us, you, them.'],
  ], ex: [['Romeo loves Juliet. He loves her.', 'Roméo aime Juliette. Il l\'aime.'], ['Liam hugs his mum. Liam hugs her.', 'Liam embrasse sa maman. Liam l\'embrasse.']] },
  { id: 'g6', kind: 'g', mask: 'honey_buzzard', t: 'Le présent simple', en: 'I like, she likes', rules: [
    ['emploi', 'Pour décrire, dire une habitude, une vérité générale ou un goût. Souvent avec always, often, sometimes, rarely, never, placés devant le verbe.'],
    ['affirmatif', "Le verbe prend -s à la 3e personne du singulier (he, she, it) : she likes. -es après s, sh, ch, x, z, o : kisses, finishes, watches, buzzes, fixes, goes. Consonne + y donne -ies : flies. have → has, be → is."],
    ['question', 'Do / Does + sujet + base verbale : Does she enjoy basketball? À la 3e personne, seul does change, le verbe reste à la base : Does she have blue eyes?'],
    ['négation', "Sujet + don't / doesn't + base verbale : She doesn't wake up before 7 a.m."],
    ["mots interrogatifs", "What : la chose. Where : le lieu. When : le moment. Why : la raison (réponse avec because). How : la manière ou l'état."],
  ], ex: [['He lives in Belfast.', 'Il habite à Belfast.'], ['The sun rises in the East.', "Le soleil se lève à l'est."], ['Do you enjoy basketball?', 'Est-ce que tu aimes le basket ?']] },
  { id: 'g7', kind: 'g', mask: 'hatra_loves', t: 'Le présent en be + V-ing', en: 'She is singing', rules: [
    ['emploi', 'Une action en cours (Listen! She is singing.) ou une action prévue (Tomorrow, we are going to the cinema.).'],
    ['forme', 'Sujet + be au présent (am, is, are) + verbe en -ing. Le e final tombe : dance → dancing. Mot d\'une syllabe qui finit par une voyelle + une consonne : on double la consonne (run → running, sit → sitting).'],
    ['négation', "not entre be et le verbe : I am not cheating. They aren't doing their homework."],
    ['question', 'On inverse le sujet et be : Are you listening to music?'],
  ], ex: [['Listen! She is singing.', 'Écoute ! Elle chante.'], ['Tomorrow, we are going to the cinema.', 'Demain, nous allons au cinéma.']] },
  { id: 'g8', kind: 'g', mask: 'croisiere_noire', t: 'Présent simple ou be + V-ing ?', en: 'drinks / is drinking', rules: [
    ['habitude', 'Présent simple pour une habitude : Joe drinks coffee every morning. Mots repères : every day, usually, often, on Saturdays.'],
    ['en cours', 'be + V-ing pour une action en cours : Joe is drinking coffee. Mots repères : now, right now, Look!, Listen!'],
    ['goûts', 'Les verbes de goût (like, love, prefer) restent au présent simple : He loves ice cream.'],
  ], ex: [['Joe drinks coffee every morning.', 'Joe boit du café tous les matins.'], ['Joe is drinking coffee.', 'Joe est en train de boire un café.']] },
  { id: 'g9', kind: 'g', mask: 'aube', t: 'Le prétérit simple affirmatif', en: 'I watched', rules: [
    ['emploi', 'Pour un événement passé, daté et terminé. En français, on le traduit par le passé composé ou le passé simple. Souvent avec un repère : yesterday, last night, last week.'],
    ['réguliers', 'Base verbale + -ed : watch → watched. Base en e : + d (invite → invited). Mot d\'une syllabe qui finit par une voyelle + une consonne : on double la consonne (stop → stopped). Consonne + y : -ied (marry → married).'],
    ['irréguliers', 'À apprendre par cœur : go → went, see → saw, eat → ate, have → had, write → wrote. be → was (I, he, she, it), were (you, we, they).'],
  ], ex: [['I watched a film last night.', "J'ai regardé un film hier soir."], ['We invited our friends yesterday.', 'Nous avons invité nos amis hier.'], ['You went to London.', 'Tu es allé à Londres.']] },
  { id: 'v1', kind: 'v', gram: [["l'adjectif", "L'adjectif se place devant le nom et ne s'accorde jamais : a red dress, two red dresses."], ["nationalités", "Toujours une majuscule : English, French, Spanish, American."], ["métiers", "a / an devant le métier : She is a nurse. He is an actor."]], mask: 'silent_pact', t: 'Description', en: 'Axe 1' },
  { id: 'v2', kind: 'v', gram: [["there is / there are", "Il y a : there is + nom singulier (There is a sofa), there are + nom pluriel (There are two beds)."], ["on, in, under, between", "on = sur, in = dans, under = sous, between = entre : The cat is under the bed."], ["must / mustn't", "must + base verbale : obligation (You must be on time). mustn't + base verbale : interdiction (You mustn't run)."], ["would like", "I like pizza : goût général. I would like a sandwich, please : souhait poli, maintenant."]], mask: 'maiden_call', t: 'Daily life', en: 'Axe 2' },
  { id: 'v3', kind: 'v', gram: [["can / can't", "can + base verbale : capacité (Birds can fly). can't : incapacité (Penguins can't fly). Jamais de to, jamais de -s."]], mask: 'plague_of_justinian', t: 'Exploring nature', en: 'Axe 3' },
  { id: 'v4', kind: 'v', gram: [["pluriels irréguliers", "foot → feet, tooth → teeth, child → children, man → men, woman → women, mouse → mice."], ["mots de liaison", "and ajoute, but oppose, or propose un choix ; First, Then, Finally ordonnent le récit ; so donne la conséquence."]], mask: 'poisoned_well', t: 'Telling a story', en: 'Axe 4' },
  { id: 'v5', kind: 'v', gram: [["l'impératif", "Base verbale seule pour donner un ordre : Sit down! Négatif : Don't + base verbale : Don't move!"]], mask: 'cadaver_synod', t: 'On stage', en: 'Axe 5' },
  { id: 'n1', kind: 'n', mask: 'truce', t: 'Nombres et dates', en: 'Numbers & dates', rules: [
    ['-teen / -ty', 'thirteen, fourteen, fifteen, sixteen… puis thirty, forty, fifty, sixty. Attention : four → fourteen mais forty.'],
    ['ordinaux', 'first, second, third, puis -th : fourth, fifth, eighth, ninth, twentieth, thirtieth. 1st, 2nd, 3rd, 4th…'],
    ['dates', 'À l\'écrit : Monday, 10th January. À l\'oral : Monday, the tenth of January.'],
    ['grands nombres', 'On ajoute and après hundred : four hundred and fifty-eight. La virgule sépare les milliers : 1,777.'],
  ], ex: [['the twenty-fifth of December', 'le 25 décembre'], ['four hundred and fifty-eight thousand', 'quatre cent cinquante-huit mille']] },
];

export const MODES = {
  review: { mask: 'auvergne', t: 'Révisions' },
  duel: { mask: 'grand_colonel', t: 'Duel' },
  chrono: { mask: 'malika', t: 'Chrono' },
};

// Parcours : langue de l'élève → langue apprise, classes du collège de son pays (docs/TRILINGUE.md)
export const PARCOURS = [
  { id: 'fr-en', ui: 'fr', learn: 'en' }, { id: 'fr-hu', ui: 'fr', learn: 'hu' },
  { id: 'hu-en', ui: 'hu', learn: 'en' }, { id: 'hu-fr', ui: 'hu', learn: 'fr' },
  { id: 'en-fr', ui: 'en', learn: 'fr' }, { id: 'en-hu', ui: 'en', learn: 'hu' },
];
// Deux rythmes, quatre niveaux chacun. Correspondance avec les classes et le CECR : docs/TRILINGUE.md
export const RYTHMES = ['calme', 'intense'];
export const NIVEAUX = ['1', '2', '3', '4'];
// Parcours français → hongrois, rythme calme, niveau 1, A1 (docs/HONGROIS.md) : générateurs dans js/hu-gen.js
CHAPTERS.push(
  { id: 'hu1', kind: 'g', p: 'fr-hu', r: 'calme', n: '1', mask: 'hatra_loves', t: "L'harmonie vocalique", en: 'Magánhangzó-harmónia', rules: [
    ["Voyelles d'arrière et d'avant", "Le hongrois range ses voyelles en deux familles. Arrière : a, á, o, ó, u, ú. Avant : e, é, i, í, ö, ő, ü, ű. Un mot à voyelles d'arrière prend un suffixe d'arrière : ház → házban. Un mot à voyelles d'avant prend un suffixe d'avant : kert → kertben."],
    ['Trois formes', "Certains suffixes ont trois formes : -hoz, -hez, -höz. Après ö, ő, ü ou ű en dernière syllabe, le suffixe s'arrondit : házhoz, kerthez, erdőhöz."],
    ['Mots à part', "Quelques mots en i ou í prennent les suffixes d'arrière : híd → hídon. Les mots qui mêlent les deux familles suivent l'usage : kávé → kávéban, sofőr → sofőrhöz."],
  ], ex: [['házban', 'dans la maison'], ['kertben', 'dans le jardin'], ['erdőhöz', 'vers la forêt'], ['hídon', 'sur le pont']] },
  { id: 'hu2', kind: 'g', p: 'fr-hu', r: 'calme', n: '1', mask: 'unkle_maukie', t: 'Les articles et le pluriel', en: 'Névelők, többes szám', rules: [
    ['a / az', "L'article défini se dit a devant une consonne et az devant une voyelle : a ház, az iskola. Il reste identique au pluriel et pour tous les noms : le hongrois ignore le genre."],
    ['egy', "L'article indéfini est egy, le nombre « un » : egy ház, egy alma. Après egy, le nom reste au singulier."],
    ['Pluriel -k', "Le pluriel ajoute -k. Après une consonne, une voyelle de liaison suit l'harmonie : ház → házak, város → városok, kert → kertek, gyümölcs → gyümölcsök. Le a ou le e final s'allonge : alma → almák. Certains mots changent de radical : tó → tavak, híd → hidak, kenyér → kenyerek."],
  ], ex: [['a ház', 'la maison'], ['az alma', 'la pomme'], ['egy kutya', 'un chien'], ['házak', 'des maisons'], ['almák', 'des pommes']] },
  { id: 'hu3', kind: 'g', p: 'fr-hu', r: 'calme', n: '1', mask: 'maiden_call', t: "L'accusatif -t", en: 'Tárgyeset', rules: [
    ['Accusatif -t', "Le complément d'objet direct prend -t : Kenyeret eszem. (Je mange du pain.) La terminaison marque l'objet, et l'ordre des mots varie librement."],
    ['Formes', "Après une voyelle, -t, avec allongement de a et e : alma → almát, kávé → kávét. Après l, n, r, s ou sz, souvent -t seul : asztal → asztalt, busz → buszt. Ailleurs, une voyelle de liaison : ház → házat, kert → kertet. Chaque accusatif s'apprend avec son mot."],
    ['Défini, indéfini', "Látom a házat : je vois la maison (objet défini, conjugaison définie). Látok egy házat : je vois une maison (conjugaison indéfinie)."],
  ], ex: [['Kenyeret eszem.', 'Je mange du pain.'], ['Látom a házat.', 'Je vois la maison.'], ['Látok egy almát.', 'Je vois une pomme.']] },
  { id: 'hu4', kind: 'g', p: 'fr-hu', r: 'calme', n: '1', mask: 'tsui_pen', t: 'Les lieux : Hol ? Hová ? Honnan ?', en: 'Hol? Hová? Honnan?', rules: [
    ['Hol ? Où ?', "Dans un lieu : -ban / -ben (az iskolában, a kertben). Sur une surface : -on / -en / -ön (az asztalon, a széken, a tükrön). La gare, le marché et la rue prennent aussi -on : az állomáson, a piacon, az utcán."],
    ['Hová ? Vers où ?', "Vers l'intérieur : -ba / -be. Az iskolába megyek. (Je vais à l'école.)"],
    ["Honnan ? D'où ?", "De l'intérieur : -ból / -ből. Az iskolából jövök. (Je viens de l'école.)"],
  ], ex: [['Az iskolában vagyok.', "Je suis à l'école."], ['Az iskolába megyek.', "Je vais à l'école."], ['Az iskolából jövök.', "Je viens de l'école."], ['A könyv az asztalon van.', 'Le livre est sur la table.']] },
  { id: 'hu5', kind: 'g', p: 'fr-hu', r: 'calme', n: '1', mask: 'aube', t: 'Être : lenni, nationalités, langues', en: 'Lenni', rules: [
    ['lenni, être', "Présent : (én) vagyok, (te) vagy, (ő) van, (mi) vagyunk, (ti) vagytok, (ők) vannak. Le pronom sujet se dit pour insister ; la terminaison suffit."],
    ['Ø à la 3e personne', "Devant un nom ou un adjectif, van et vannak disparaissent : Ő francia. (Il est français.) Péter orvos. (Péter est médecin.) Pour un lieu, van reste : Péter a házban van."],
    ['Nationalités et langues', "Les nationalités s'écrivent en minuscules et s'accordent au pluriel : Mi franciák vagyunk. La langue prend -ul / -ül : Beszélek magyarul. (Je parle hongrois.)"],
  ], ex: [['Francia vagyok.', 'Je suis français.'], ['Ő magyar.', 'Il est hongrois.'], ['Mi franciák vagyunk.', 'Nous sommes français.'], ['Beszélek magyarul.', 'Je parle hongrois.']] },
);
// Les premiers chapitres forment le parcours français → anglais, rythme intense, niveau 1 (programme de 6e)
CHAPTERS.forEach(c => { c.p ??= 'fr-en'; c.r ??= 'intense'; c.n ??= '1'; });
