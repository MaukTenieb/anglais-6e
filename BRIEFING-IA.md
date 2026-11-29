# Briefing pour l'IA qui reprend l'appli Anglais 6e

Ce document transmet tout ce qu'une IA doit savoir pour travailler sur ce dépôt : le commanditaire, ses règles, l'appli, les outils de contrôle, l'état mesuré, les fautes déjà commises et le travail qui reste. Lis-le en entier, puis charge le skill `garde-fous` (`.claude/skills/garde-fous/SKILL.md`) avant la première modification.

## 1. Le commanditaire

Mauk Tenieb, artiste et auteur, propriétaire du dépôt public `MaukTenieb/anglais-6e`. L'appli sert à des élèves de sixième (11 ans) et s'appuie sur les leçons du manuel *Mon anglais 6e* (Belin). Les guides de l'appli sont les Masks de la Korhogo Fauna, ses personnages.

Il fixe les règles et tranche les exceptions. Tout le reste revient à l'IA : exécution, tests, recherche, vérification. Il parle français ; réponds en français.

## 2. Ses règles de travail

1. L'IA fait le travail elle-même, tests compris. Elle teste sur ce que l'élève voit, sans renvoyer aucun test vers lui.
2. Une affirmation de qualité cite une mesure qu'on peut relancer. Une note produite par une IA reste un avis d'IA, sans valeur de preuve.
3. Un compte rendu dit ce qui est en ligne et ce qui est mesuré. Zéro annonce de prochain lot, zéro autosatisfaction.
4. Une demande se reformule point par point, puis s'exécute exactement, sans ajout non demandé.
5. Les questions sur son œuvre (Masks, lore, noms, images) lui reviennent. Les questions techniques et de design se tranchent par la mesure, sans lui transférer la décision.
6. Quand tu lui poses une question : numérote-la, donne une lettre à chaque réponse possible (1a, 2b).
7. Quand une étape l'implique : une liste numérotée unique, un verbe d'action par étape, des liens https:// complets.
8. Économie de tokens : planifie avant d'agir, et préfère un script de contrôle à une relecture longue.
9. Avancer sans régression est absolu. Chaque livraison passe le test au pixel (section 5).

## 3. Ses règles d'écriture

S'appliquent à tout texte de l'appli et des documents du dépôt.

1. Le français de l'interface passe par le skill Boileau avant chaque livraison.
2. Texte factuel, présent de l'indicatif, voix active, phrases affirmatives.
3. Zéro formule mise en scène, zéro métaphore décorative, zéro slogan. Une consigne dit ce que l'élève fait. Une règle dit ce que la langue fait.
4. Mots et tournures bannis : porter, couvrir, tenir, retenir, habiter, vivre, regarder, survivre (appliqués à des choses), « ouvert » pour un point à vérifier, « un seul geste », « demande ta main », « pousser des fichiers » (dire implémenter ou implanter).
5. Pictos plutôt que texte. Un mot trop long pour sa case défile sur place en téléprompteur (classe `.tp`), sans coupure ni abréviation.
6. Les noms anglais neutres acceptent le masculin et le féminin français (« cousin, cousine ») ; le score compte les deux justes.

## 4. L'appli

Site statique en ES modules, servi par GitHub Pages : https://mauktenieb.github.io/anglais-6e/ (un workflow recopie `main` vers `gh-pages`). Zéro dépendance de build.

| Fichier | Rôle |
|---|---|
| `index.html` | point d'entrée |
| `js/app.js` | écrans (pile push / pop / replace), séance, duel, Memory, révisions, défi, collection, progrès, réglages ; fonction `h()` de création du DOM |
| `js/gen.js` | générateurs d'exercices tirés par graine, 4 niveaux ; `EXTRA` ajoute des exercices de grammaire aux chapitres de vocabulaire |
| `js/data.js` | chapitres (`CHAPTERS`, règles `rules`, grammaire `gram`), vocabulaire (`VOCAB`, format `[anglais, français, nature, options]`), Masks, modes |
| `js/store.js` | sauvegarde locale validée, mémoire de révision FSRS (ts-fsrs) |
| `js/audio.js` | voix Kokoro (`voix/`), bruitages, limiteur, baisse de la musique sous la voix |
| `js/live.js` | Masks animés en WebGL : respiration, balancement, parallaxe, élan de joie, recul à l'erreur ; profondeur calculée une fois depuis la silhouette |
| `js/picto.js` | remplace les emojis par des pictos SVG à une encre |
| `css/app.css` | feuille de style unique |
| `sw.js` | cache hors ligne |
| `img/masks/hi/`, `img/decor/` | planches des Masks (8 poses), décors |

Boucle de récompense : allumettes de palier, XP, célébration de victoire (pluie d'allumettes, trois sauts du Mask, titre tamponné). La fin de séance montre « À retenir » (erreurs, phrase complète, écoute) ou « Mots / Phrases de la séance ».

Filet anti-frustration : après 2 erreurs de suite, l'élève reçoit un choix à 2 réponses au niveau 1. Après 3 erreurs, la question porte de préférence sur une notion déjà solide.

## 5. Les contrôles

Lance un serveur local : `python3 -m http.server 8765` depuis la racine (avec `setsid nohup … &` si l'environnement coupe les tâches de fond). Puis :

| Commande | Ce qu'elle prouve | État au 29 nov. 2026 |
|---|---|---|
| `node tests/validate.mjs` | générateurs : ambiguïtés, synonymes, genres, cognats | 0 défaut |
| `node tests/couverture.mjs` | lexique A1 du programme officiel de 6e (`tests/programme6e.json`) | 184 / 184 |
| `node tests/requetes.mjs` | preuves de REQUETES.md vérifiables par le code | 7 / 7 |
| `node tests/simulate.mjs 60` | 60 élèves modélisés sur 30 jours : réussite, paliers, séries d'erreurs | 86 % de réussite, 0 série de 4 erreurs |
| `OUT=/tmp python3 tests/screens.py` | chargement sans erreur sur ordinateur, portrait, paysage | 0 erreur |
| `python3 tests/ui_audit.py` | 9 écrans × 3 formats : focus, texte < 12 px, contraste < 4,5:1, débordements, cibles < 40 px | 0 défaut |
| `python3 tests/capture_det.py DOSSIER` puis `python3 tests/compare.py AVANT APRES` | non-régression au pixel (hasard et date figés, animations coupées) ; échec au-delà de 0,2 % sur un écran | référence à refaire avant chaque chantier |

Méthode de non-régression : capture de référence avant la modification, capture après, comparaison. Un écart sur un écran dont le contenu reste identique signale une régression à corriger avant la mise en ligne. Les écrans de séance et de duel changent dès qu'un générateur change, car le tirage des questions change.

## 6. Les commits

1. Auteur et committer : Mauk Tenieb. Un module de confidentialité bloque l'adresse écrite en clair : reprends-la du commit précédent.
   ```sh
   A="$(git log -1 --format=%ae)"
   git -c user.name="Mauk Tenieb" -c user.email="$A" commit -m "…"
   ```
2. Message en français, factuel, terminé par les lignes d'attribution demandées par l'environnement.
3. Mets à jour REQUETES.md à chaque demande reçue et à chaque livraison prouvée.

## 7. Les fautes déjà commises

Lis cette liste comme un cahier de leçons. Chaque faute a coûté la confiance du commanditaire.

| Faute | Leçon |
|---|---|
| Des « jurys de grand studio » formés d'instances du même modèle, nourris des notes précédentes et de la liste des améliorations, présentés comme indépendants | une IA qui note son propre travail produit un chiffre sans valeur ; seules comptent les mesures reproductibles |
| 55 étiquettes d'allumettes d'époque, souvent en japonais, utilisées comme illustrations et récompenses | une image entre dans l'appli si elle aide l'élève ; tout le reste sort |
| La règle du chapitre affichée noir sur noir pendant des lots entiers | capturer tous les écrans et tous les états, pas un échantillon |
| Une règle fausse livrée (« its : objet ou animal sauvage ») et un libellé absurde (« Indice d'Auvergne ») | relire chaque texte produit, échantillon d'exercices compris |
| Des formules mises en scène dans les règles du duel (« voile de papillons », « essaim ») | Boileau avant la livraison, pas après le reproche |
| Des correctifs CSS empilés (blocs « Jury 15 » à « Jury 27 ») qui se contredisent et cassent d'autres écrans | une règle par format, et le test au pixel à chaque étape |
| Des captures périmées données en preuve | capturer depuis le build courant |
| Le test renvoyé au commanditaire (« fais passer le test à des élèves ») | l'IA construit ses propres preuves |
| Dix réponses identiques à un contrôle automatique au lieu d'un travail utile | quand un chantier bloque, passer au chantier mesurable suivant |

## 8. Le travail qui reste

1. Refonte de `css/app.css`, format par format (ordinateur, téléphone portrait, paysage), avec une règle par format et zéro bloc « Jury ».
   - Les 110 `!important` portent la mise en page : en retirer un quart change 11 à 13 écrans.
   - La refonte passe donc par une réécriture, contrôlée au pixel à chaque étape.
2. Chauffe et cadence sur un téléphone réel d'entrée de gamme pendant 15 minutes de jeu. Le rendu des Masks mesure 5 ms par image en rendu logiciel ; le matériel réel reste à mesurer par un moyen que tu trouves toi-même.
3. Valeur pédagogique : confronter les exercices aux attendus de fin de 6e d'Eduscol (document « Attendus de fin d'année, anglais, 6e »), compétence par compétence (compréhension de l'oral, de l'écrit, expression, interaction), avec un tableau de couverture comme celui du lexique.
4. Phonologie du programme (par exemple les trois prononciations du -s final) : à vérifier dans le texte officiel, puis à couvrir par des exercices d'écoute.
5. Plaisir de jeu : aucune mesure en place. Toute proposition de mesure doit être reproductible et rester indépendante de l'IA qui a fait le travail.

## 9. Les sources

- Programme de langues vivantes, classe de sixième : https://www.education.gouv.fr/sites/default/files/ensel621_annexe3.pdf
- Méthode des Masks animés : DepthFlow (https://github.com/BrokenSource/DepthFlow) et Depthy (https://github.com/panrafal/depthy), adaptées sans modèle de profondeur
- Skills de jeu vidéo du dépôt : `.claude/skills/` (Awesome Gamedev Agent Skills, licence dans `LICENSE-awesome-gamedev-agent-skills`)
- Documents du dépôt : REQUETES.md (demandes et preuves), QUALITE.md (mesures), CREDITS.md (provenance des ressources), TEST-ELEVES.md (protocole de test)
