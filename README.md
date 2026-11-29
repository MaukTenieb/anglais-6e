# Anglais 6e

Jeu d'anglais pour la sixième, avec les Masks de la Korhogo Fauna. Il tourne dans le navigateur, sur ordinateur et sur téléphone, zéro compte : https://mauktenieb.github.io/anglais-6e/

## Ce qu'il enseigne

Quinze chapitres, chacun guidé par un Mask :

- grammaire : articles a, an, the et Ø ; this, that, these, those ; déterminants possessifs ; génitif 's ; pronoms personnels ; présent simple ; présent en be + V-ing ; choix entre les deux présents ; prétérit simple affirmatif ;
- vocabulaire : Description, Daily life, Exploring nature, Telling a story, On stage ;
- nombres, ordinaux, dates et heures.

## Comment il enseigne

Le jeu combine quatre méthodes :

- Assimil : chaque chapitre s'ouvre par l'écoute de la règle et des exemples, dits par la voix du Mask ;
- Duolingo : séances de dix exercices courts, correction immédiate, XP, combos, série de jours ;
- Khan Academy : cinq paliers par chapitre ; une séance à 80 % valide un palier ; le dernier se gagne en duel ;
- Anki (algorithme FSRS) : chaque mot et chaque point de règle forment une carte, et chaque carte revient juste avant l'oubli.

85 générateurs produisent des milliers de variantes : QCM, réponse à écrire, mots ou lettres à remettre en ordre, paires, écoute. La difficulté s'ajuste pour garder environ 85 % de réussite. Après deux erreurs de suite, l'exercice suivant redevient plus simple.

## Modes

Carte, Écoute (règle et exemples à la suite, voix du Mask), Séance (avec oral au micro en vocabulaire), Chrono (60 s, Malika), Duel, Memory, Révisions (Auvergne), Défi (chapitre et type d'exercice au choix), Collection des Masks, Progrès, Réglages.

## Les Masks en duel

Chaque chapitre se conclut par un duel contre son Mask. Chaque Mask joue avec le trait de sa fiche Korong! : Unkle Maukie frappe sur un tambour qui accélère, Tsui Pen cache les réponses sous des papillons, Naphta embrase une attaque sur quatre, Maiden Call fait sonner son téléphone, Truce oppose deux raquettes en miroir, Silent Pact joue en silence, Aube referme son armure, Cadaver Synod frappe plus fort quand tu mènes. Grand Colonel, boss final, mélange toutes les leçons. Les paliers et les points de vie des Masks sont des allumettes.

## Contrôles

- `node tests/validate.mjs 3000` : tire 3 000 exercices par chapitre et contrôle leur structure.
- `node tests/simulate.mjs 60` : fait jouer 60 apprenants simulés pendant 30 jours.
- `python3 tests/screens.py` : capture chaque écran sur trois formats et relève les erreurs JavaScript.
- `QUALITE.md` : indicateurs mesurés, lot après lot.

## Fabrication

- Voix : `tools/tts.py`, Kokoro 82M (int8, sherpa-onnx), un timbre par Mask.
- Images : `tools/ia-images.py`, domaine public, Internet Archive.
- Révisions : ts-fsrs, embarqué dans `js/vendor-fsrs.js`.

Crédits : `CREDITS.md`. Licence : `LICENSE`.
