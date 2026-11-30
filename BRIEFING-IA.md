# Briefing pour l'IA qui reprend l'appli Anglais 6e

Ce document transmet tout ce qu'une IA doit savoir pour travailler sur ce dépôt :
- le commanditaire et son objectif ;
- ses règles de travail et d'écriture ;
- la direction artistique, les Masks et le jeu ;
- le code et les chaînes de fabrication ;
- les contrôles, l'état mesuré, les fautes déjà commises et le travail qui reste.

Lis-le en entier. Charge ensuite le skill `garde-fous` (`.claude/skills/garde-fous/SKILL.md`) avant la première modification.

## 1. Le commanditaire

Mauk Tenieb, artiste et auteur, propriétaire du dépôt public `MaukTenieb/anglais-6e`. L'appli sert à des élèves de sixième (11 ans) et suit les leçons du manuel *Mon anglais 6e* (Belin) : 20 leçons sur 28 fournies, les 8 autres à intégrer dès leur arrivée (chapitre, Mask et décor compris). Ses guides sont les Masks de la Korhogo Fauna, les personnages de son œuvre.

Il fixe les règles et tranche les exceptions. L'exécution, les tests, la recherche et la vérification reviennent à l'IA. Il parle français : réponds en français.

## 2. L'objectif

Mot pour mot : « appliquer Awesome Gamedev Agent, infuser les caractéristiques des personnages de la Fauna Korhogo, réaliser un écosystème d'apprentissage digne d'un grand studio en plaisir, en pédagogie, en ergonomie, en beauté découlant d'une DA splendide ».

Traduction en travail :
- les skills de jeu vidéo du dépôt (`.claude/skills/`) guident chaque chantier ;
- chaque Mask donne au jeu son caractère : sa pose, sa voix, son décor, son trait de duel ;
- la pédagogie suit le programme officiel de 6e ;
- la beauté vient d'une direction artistique d'objet d'époque.

Skill à appliquer par chantier (concept du skill, moteur web maison) :

| Chantier | Skill | Exigence |
|---|---|---|
| Mise en page, menus, formats | `game-ui-ux` | une règle par format, focus visible à l'ouverture, contraste 4,5:1, cibles de 40 px |
| Retours de jeu | `game-feel` | paliers d'intensité, option calme, 3 flashs par seconde au plus |
| Cadence, chauffe | `performance-optimization` | budget de 16,7 ms par image, mesure avant et après, 20 à 30 % de marge sur téléphone |
| Rythme de progression | `rpg` | objectifs chiffrés, puis simulation |
| Son | `audio-design` | volumes en décibels, musique baissée sous la voix |
| Images | `create-game-assets` | provenance, licence, lien pédagogique, contrôle à la taille réelle |
| Textes français | `boileau` | relecture de chaque texte d'interface |
| Suivi | `game-docs` | REQUETES.md et QUALITE.md tenus à jour, vérifiés par script |

## 3. Ses règles de travail

1. L'IA fait le travail elle-même, tests compris, sur ce que l'élève voit. Chaque test reste du côté de l'IA.
2. Une affirmation de qualité cite une mesure qu'on peut relancer. Une note produite par une IA reste un avis d'IA, exclu des preuves.
3. Un compte rendu dit ce qui est en ligne et ce qui est mesuré. Zéro annonce de prochain lot, zéro autosatisfaction.
4. Une demande se reformule point par point, puis s'exécute exactement, à l'identique de la demande.
5. Les questions sur son œuvre (Masks, lore, noms, images, ton des personnages) lui reviennent. Les questions techniques et de design se tranchent par la mesure : chiffre chaque option et retiens la meilleure.
6. Une question pour lui est numérotée, avec une lettre par réponse possible (1a, 2b).
7. Une étape qui l'implique prend la forme d'une liste numérotée unique, avec un verbe d'action par étape et des liens https:// complets.
8. Économie de tokens : planifie avant d'agir, préfère un script de contrôle à une relecture longue.
9. Zéro régression, règle absolue : chaque livraison passe le test au pixel (section 10).

## 4. Ses règles d'écriture

Elles s'appliquent à tout texte de l'appli et des documents du dépôt.

1. Le français de l'interface passe par le skill Boileau avant chaque livraison.
2. Texte factuel, au présent de l'indicatif, à la voix active, en phrases affirmatives.
3. Zéro slogan, zéro métaphore décorative. Une consigne dit ce que l'élève fait ; une règle dit ce que la langue fait.
4. Mots et tournures bannis :
   - porter, couvrir, tenir, retenir, habiter, vivre, regarder, survivre, appliqués à des choses ;
   - « ouvert » pour un point à vérifier ;
   - « un seul geste », « demande ta main » ;
   - « pousser des fichiers » (dire implémenter ou implanter).
5. Pictos plutôt que texte. Un mot trop long pour sa case défile sur place en téléprompteur (classe `.tp`), en entier.
6. Un mot anglais neutre accepte le masculin et le féminin français (« cousin, cousine »), et le score compte les deux justes.

## 5. La direction artistique

| Élément | Choix en place |
|---|---|
| Matière | papier tramé, cartes à jouer, allumettes et boîtes d'allumettes d'époque |
| Typographie | Bebas Neue pour les titres, Archivo pour le texte, DM Mono pour les libellés |
| Couleurs | fond `--bg: #0b0908` ; chaque Mask apporte sa couleur d'accent `--mc` |
| Décors | 8 décors d'époque générés avec Gemini (`img/decor/`, sources dans `img/decor/src/`), un par écran : carte, séance, duel, révisions, défi, progrès, collection, écoute |
| Masks | planches découpées de 8 poses dans `img/masks/hi/` : idle, think, look, side, win, doubt, angry, fail |
| Mouvement | Masks vivants en WebGL (`js/live.js`) : respiration, balancement, parallaxe, élan de joie, recul à l'erreur |
| Récompense | allumettes de palier, XP, célébration (pluie d'allumettes, trois sauts du Mask, titre tamponné) |

Exigences du commanditaire :
- un rendu de vrai objet d'époque, en évitant le graphisme qui « transpire l'IA » ;
- des personnages qui gardent leurs tailles relatives (adultes, enfants, adolescents) ;
- une continuité de rendu d'un écran à l'autre ;
- des proportions identiques sur tous les formats.

## 6. Les Masks

Chaque chapitre a son Mask guide. Chaque Mask a une voix Kokoro (numéro de locuteur), une couleur et un trait de duel (dans `js/app.js`, table des traits).

| Mask | Trait de duel |
|---|---|
| Unkle Maukie | temps de réponse limité, de plus en plus court |
| Dogxim | une question sur quatre compte double |
| C7H5N3O6 | 11 bonnes réponses au lieu de 8 |
| Naphta | une question sur quatre : une erreur coûte deux allumettes |
| Tsui Pen | les réponses apparaissent au bout de deux secondes |
| Honey Buzzard | un tour sur trois se joue en six secondes |
| Hatra Loves | les réponses changent de place au bout d'une seconde |
| Croisière Noire | quatre réponses par question, questions plus difficiles |
| Aube | chaque erreur lui rend une allumette |
| Silent Pact | duel muet : zéro voix, zéro bruitage |
| Maiden Call | une question sur trois à l'écoute seule |
| Plague of Justinian | le temps de réponse raccourcit à chaque tour |
| Poisoned Well | une question facile, puis une difficile |
| Cadaver Synod | quand l'élève mène, une erreur brûle deux allumettes |
| Truce | deux bonnes réponses de suite pour retirer une allumette |
| Grand Colonel | questions de toutes les leçons, 12 bonnes réponses |
| Malika | après une erreur, la bonne réponse suivante rapporte 3 secondes |
| Auvergne | indice sonore : note grave, réponse à gauche ; note aiguë, à droite |

Décision de Mauk Tenieb du 29 nov. 2026 : le lore entre dans l'appli s'il s'écrit en français direct, passé par Boileau. Chaque trait de duel donne un fait concret tiré du billet https://korhogo.substack.com/p/mighty-fauna-sips-your-gas, puis la règle de jeu. Exemple : « Maiden Call parle par un vieux téléphone : une question sur trois se fait à l'écoute seule. »

## 7. Le jeu

- **Écrans** : carte des chapitres, fiche de chapitre, écoute, séance, Memory, duel, révisions (FSRS), défi, collection des Masks, progrès, réglages.
- **Paliers** : chaque chapitre compte 5 paliers d'allumettes. Les séances donnent les premiers, le duel contre le Mask donne les derniers et le Mask lui-même.
- **Correction** : la bonne réponse et sa traduction, la réponse de l'élève lettre à lettre, le sens du choix faux, puis une explication qui nomme le cas (« Susie = she, 3e personne du singulier : doesn't, et le verbe perd son -s »).
- **Fin de séance** : « À revoir » (erreurs en phrase complète, avec écoute), sinon « Mots de la séance » ou « Phrases de la séance ».
- **Filet anti-frustration** : après 2 erreurs de suite, un choix à 2 réponses au niveau 1. Après 3 erreurs, de préférence une notion déjà solide.
- **Programme officiel** : grammaire et lexique A1 de 6e traités. Le détail figure dans QUALITE.md.

## 8. Le code

Site statique en modules ES, servi par GitHub Pages : https://mauktenieb.github.io/anglais-6e/. Un workflow recopie `main` vers `gh-pages`, zéro étape de build.

| Fichier | Rôle |
|---|---|
| `js/app.js` | écrans (pile push / pop / replace), jeu, corrections, fin de séance ; fonction `h()` de création du DOM ; `window.__cur()` donne l'exercice en cours aux scripts de test |
| `js/gen.js` | générateurs d'exercices tirés par graine, 4 niveaux. `EXTRA` ajoute la grammaire du programme aux chapitres de vocabulaire. |
| `js/data.js` | chapitres (`CHAPTERS`, `rules`, `gram`), vocabulaire (`VOCAB`, format `[anglais, français, nature, options]`), Masks, modes |
| `js/store.js` | sauvegarde locale validée, mémoire de révision FSRS (ts-fsrs) |
| `js/audio.js` | voix enregistrées (`voix/index.json` : texte → fichier), bruitages, limiteur, baisse de la musique sous la voix ; voix du navigateur en secours |
| `js/live.js` | Masks animés en WebGL, profondeur calculée une fois depuis la silhouette |
| `js/picto.js` | pictos SVG à une encre à la place des emojis |
| `js/hu-gen.js` | générateurs du parcours français → hongrois (chapitres hu1 à hu5) |
| `js/i18n.js`, `js/i18n/*.js` | textes de l'écran en français, anglais et hongrois ; `t(clé)` donne le texte dans la langue de l'élève (docs/TRILINGUE.md) |
| `css/app.css` | feuille de style unique, un bloc par format (83 `!important`) |
| `sw.js` | cache hors ligne |

## 9. Les chaînes de fabrication

**Voix.**
1. `node tools/collect-say.mjs > /tmp/say_all.json` rassemble les mots et les phrases fréquentes de chaque chapitre, avec la voix du Mask guide.
2. Filtre les entrées absentes de `voix/index.json`.
3. `python3 tools/oov.py /tmp/say_all.json <dossier du modèle>/lexicon-extra2.txt` complète le lexique (possessifs, pluriels, prénoms)  : le moteur saute les mots absents du lexique, comme « Liam's ». Garde les entrées existantes du fichier.
4. `KOKORO=<dossier du modèle> python3 tools/tts.py liste.json voix` les enregistre avec Kokoro 82M (int8, sherpa-onnx), à −18 LUFS.
5. Le modèle `kokoro-int8-multi-lang-v1_0` se télécharge depuis les versions de sherpa-onnx sur GitHub : https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models. Compte environ 2 secondes par phrase.
6. Chaque ajout de mots ou de générateurs demande ce passage, et `tools/tts.py` signale les mots sautés (« OOV word skipped ») : réenregistre les phrases concernées, sinon l'appli se rabat sur la voix du navigateur.

**Images.**
- Les décors viennent de Gemini, et leur provenance est notée dans CREDITS.md.
- Une image entre dans l'appli si elle aide l'élève à comprendre le mot ou la scène.
- Le dossier `img/voc/` garde 56 étiquettes d'allumettes d'époque, inutilisées depuis leur retrait. Leur suppression du dépôt reste à décider avec le commanditaire.

## 10. Les contrôles

Lance d'abord un serveur local depuis la racine : `python3 -m http.server 8765`. Si l'environnement coupe les tâches de fond, préfixe la commande par `setsid nohup` et termine-la par `&`.

| Commande | Ce qu'elle prouve |
|---|---|
| `node tests/validate.mjs` | générateurs : ambiguïtés, synonymes, genres, cognats |
| `node tests/couverture.mjs` | lexique A1 du programme officiel (`tests/programme6e.json`) |
| `node tests/requetes.mjs` | preuves de REQUETES.md vérifiables par le code |
| `python3 tests/intonation.py` | les questions de l'exercice d'intonation montent, les affirmations descendent (mesure de hauteur) |
| `HU_DIC=<dossier>/hu_HU python3 tests/i18n.py` | textes de l'écran : mêmes clés en français, anglais et hongrois, orthographe passée par Hunspell |
| `node tests/parcours.mjs` | couverture par parcours et par classe : chapitres, exercices distincts, voix enregistrées |
| `HU_DIC=<dossier>/hu_HU python3 tests/chapitres_hu.py` | chapitres français → hongrois : formes justes acceptées par Hunspell, distracteurs refusés |
| `HU_DIC=<dossier>/hu_HU python3 tests/hongrois.py` | formes hongroises du moteur `js/hu.js` acceptées par Hunspell hu_HU |
| `node tests/simulate.mjs 60` | 60 élèves modélisés sur 30 jours : réussite, paliers, séries d'erreurs |
| `OUT=/tmp python3 tests/screens.py` | chargement sur ordinateur, téléphone en portrait et en paysage : zéro erreur |
| `python3 tests/ui_audit.py` | 9 écrans × 3 formats : focus, texte sous 12 px, contraste sous 4,5:1, débordements, cibles sous 40 px |
| `python3 tests/capture_det.py DOSSIER` puis `python3 tests/compare.py AVANT APRES` | non-régression au pixel (hasard et date figés, animations coupées) ; échec au-delà de 0,2 % sur un écran |

Méthode de non-régression :
1. Capture de référence avant la modification.
2. Capture après la modification.
3. Comparaison des deux séries.

Un écart sur un écran dont le contenu reste identique signale une régression. Les écrans de séance et de duel changent dès qu'un générateur change, car le tirage des questions change.

L'état mesuré à la date de reprise figure dans QUALITE.md et REQUETES.md : relance chaque commande plutôt que de recopier un chiffre.

Pièges de l'environnement :
- Hugging Face reste inaccessible depuis l'espace de travail : toute méthode à modèle de profondeur ou de vidéo passe par un calcul local.
- L'accès au dossier Téléchargements du PC de Mauk Tenieb a été refusé : ce refus fait loi.
- Les images Gemini (version gratuite, sur son PC) arrivent sur GitHub par un pont postMessage entre l'onglet Gemini et l'onglet d'envoi de fichiers de GitHub. Un clic dans la page déclenche ce pont, condition imposée par le navigateur pour ouvrir la fenêtre.
- Toute vidéo payante pour animer les Masks est refusée : l'animation passe par `js/live.js`.

## 11. Les commits

1. Auteur et committer : Mauk Tenieb. Un module de confidentialité bloque l'adresse écrite en clair : reprends-la du commit précédent.
   ```sh
   A="$(git log -1 --format=%ae)"
   git -c user.name="Mauk Tenieb" -c user.email="$A" commit -m "…"
   ```
2. Le message est en français et factuel. Il se termine par les lignes d'attribution demandées par l'environnement.
3. REQUETES.md se met à jour à chaque demande et à chaque livraison prouvée.

## 12. Les fautes déjà commises

| Faute | Leçon |
|---|---|
| Des « jurys de grand studio » formés d'instances du même modèle, nourris des notes précédentes et de la liste des améliorations, puis présentés comme indépendants | une IA qui note son propre travail produit un chiffre vide ; seules comptent les mesures reproductibles |
| 55 étiquettes d'allumettes d'époque, souvent en japonais, en illustrations et en récompenses | une image entre si elle aide l'élève |
| La règle du chapitre affichée noir sur noir pendant des lots entiers | capturer tous les écrans et tous les états |
| Une règle fausse livrée (« its : objet ou animal sauvage ») | relire un échantillon de chaque exercice produit |
| Des formules mises en scène inventées, puis toutes retirées, y compris les traits de personnage | une image de Mask vient exclusivement du lore officiel (section 6) |
| Un remplacement de texte qui casse le JavaScript, suivi d'un test de cartes « 0 défaut » qui avait examiné zéro carte | chaque test affiche le nombre d'éléments examinés et échoue à zéro ; `tests/screens.py` passe avant tout autre test |
| Le libellé « Indice d'Auvergne » remplacé et qualifié d'absurde, alors qu'Auvergne est un Mask | vérifier un nom dans `MASKS` avant de le juger |
| 72 mots et 7 nouveaux générateurs livrés avant leur voix enregistrée | passer la chaîne des voix (section 9) à chaque ajout |
| Des correctifs CSS empilés (blocs « Jury 15 » à « Jury 27 ») qui cassent d'autres écrans | une règle par format, et le test au pixel à chaque étape |
| Des captures périmées données en preuve | capturer depuis le build courant |
| Le test renvoyé au commanditaire (« fais passer le test à des élèves ») | l'IA construit ses propres preuves ; TEST-ELEVES.md reste un protocole écarté |
| Dix réponses identiques à un contrôle automatique | quand un chantier bloque, passer au chantier mesurable suivant |

## 13. Le travail qui reste

1. **Voix** : fait le 29 nov. 2026 (2198 phrases et 332 mots enregistrés). `node tests/requetes.mjs` vérifie les mots ; repasse la chaîne de la section 9 après chaque ajout.
2. **Ton des Masks** : traits de duel réécrits le 29 nov. 2026, un fait du billet en français direct puis la règle.
3. **Feuille de style** : réécrite le 29 nov. 2026 par `tools/refonte_css.py` (base, seuils, un bloc par format, zéro bloc « Jury », 83 `!important`) ; contrôle par `STYLES=1 tests/capture_det.py` puis `tests/compare_styles.py`.
4. **Téléphone réel** : mesurer la chauffe et la cadence sur un téléphone d'entrée de gamme pendant 15 minutes de jeu. En rendu logiciel, les Masks animés prennent 5 ms par image. Piste à la charge de l'IA : une session automatisée de 15 minutes, menée dans le navigateur intégré à l'application de bureau Claude du PC de Mauk Tenieb, avec le relevé du temps par image en début et en fin de session ; puis la même mesure sous l'émulation de processeur ralenti des outils de développement (ralentissement × 4 et × 6).
5. **Attendus de fin de 6e** : confronter les exercices au document Eduscol « Attendus de fin d'année, anglais, 6e », compétence par compétence (compréhension de l'oral et de l'écrit, expression, interaction), avec un tableau de correspondance.
6. **Phonologie** : les trois prononciations du -s final sont traitées (g6.phs). L'accent tonique (v2.stress) et l'intonation (v2.into) aussi. Kokoro fait descendre les questions : `tools/intonation.py` corrige leur courbe avec Praat, et `python3 tests/intonation.py` le vérifie. Toute nouvelle phrase d'intonation passe par ces deux outils.
7. **Plaisir de jeu** : zéro mesure en place à ce jour. Proposition : des indicateurs de comportement calculés par l'appli sur l'appareil, exempts de tout envoi de données (durée de séance, abandon en cours de séance, retour le lendemain, choix spontané du duel), affichés dans l'écran Progrès. Leur conception passe par Mauk Tenieb avant toute implémentation.

## 14. Les sources

- Programme de langues vivantes, classe de sixième : https://www.education.gouv.fr/sites/default/files/ensel621_annexe3.pdf
- Masks animés : méthode adaptée de DepthFlow (https://github.com/BrokenSource/DepthFlow) et de Depthy (https://github.com/panrafal/depthy), avec une profondeur calculée localement depuis la silhouette
- Voix : Kokoro 82M via sherpa-onnx (https://github.com/k2-fsa/sherpa-onnx)
- Skills de jeu vidéo : `.claude/skills/` (Awesome Gamedev Agent Skills ; licence dans `LICENSE-awesome-gamedev-agent-skills`)
- Documents du dépôt :
  - REQUETES.md : les demandes et leurs preuves ;
  - QUALITE.md : les mesures ;
  - CREDITS.md : la provenance des ressources ;
  - AUDIT-SKILLS.md : l'application des skills.
