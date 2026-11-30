# LingoRhogo, appli trilingue : français, anglais, hongrois

Nom décidé par Mauk Tenieb le 30 nov. 2026 : LingoRhogo.

Décision de Mauk Tenieb du 30 nov. 2026 : l'appli enseigne trois langues, le français, l'anglais et le hongrois. Chaque élève apprend l'une d'elles depuis une autre, et l'écran parle la langue de l'élève. Les niveaux suivent les classes du collège du pays de l'élève, dans l'Union européenne.

## Rythmes et niveaux

Décision de Mauk Tenieb du 30 nov. 2026 : chaque langue apprise propose un parcours calme et un parcours intense, en 4 niveaux chacun. L'écran parle de rythme et de niveau ; la correspondance avec l'école reste dans ce document.

| Rythme | Équivalent scolaire | Niveau 1 | Niveau 2 | Niveau 3 | Niveau 4 |
|---|---|---|---|---|---|
| intense | première langue vivante (LV1, LVA) | A1+ (6e) | A2 (5e) | A2+ (4e) | B1 (3e) |
| calme | deuxième langue vivante (LV2, LVB), dès la 5e | A1 | A1+ | A2 | A2+ |

Niveaux CECR du rythme intense : programme français cité plus bas. Rythme calme : colonnes LVB du même programme (A2 en fin de 3e), niveau 4 au-delà du collège. Correspondance avec les classes hongroises et irlandaises : à vérifier aux sources (kerettanterv 2020, spécification du Junior Cycle).

## Les six parcours

| Langue de l'élève | Langue apprise | Classes suivies |
|---|---|---|
| français | anglais | collège français, 6e à 3e |
| français | hongrois | collège français, 6e à 3e |
| hongrois | anglais | általános iskola, 5. à 8. évfolyam |
| hongrois | français | általános iskola, 5. à 8. évfolyam |
| anglais | français | Junior Cycle irlandais, 1st à 3rd year |
| anglais | hongrois | Junior Cycle irlandais, 1st à 3rd year |

L'Irlande sert de référence anglophone : c'est un pays de l'Union, et le français figure parmi ses langues du Junior Cycle.

## Niveaux visés par classe (Cadre européen commun de référence)

| Système | Classe | Niveau visé, première langue étrangère | Source |
|---|---|---|---|
| France | 6e | A1+ | https://www.education.gouv.fr/sites/default/files/ensel621_annexe3.pdf |
| France | 5e | A2 | idem |
| France | 4e | A2+ | idem |
| France | 3e | B1 | idem |
| Hongrie | 6. évfolyam | A1 | kerettanterv 2020, általános iskola 5–8. évfolyam |
| Hongrie | 8. évfolyam | A2 | idem |
| Irlande | 1st à 3rd year | bande A1 à A2, 200 heures au moins | https://www.curriculumonline.ie/Junior-cycle/Junior-Cycle-Subjects/Modern-Foreign-Languages |

Les colonnes LVB du programme français (6e A1, 5e A1+, 4e A1+, 3e A2) servent aux élèves qui commencent une deuxième langue.

## Ce que l'appli fait déjà

- Anglais pour francophones, 6e : 15 chapitres, lexique A1 184 / 184, attendus Eduscol 11 traités, 7 partiels, 4 absents (`node tests/attendus.mjs`).
- Hongrois : moteur `js/hu.js` et lexique de 45 noms, contrôlés par Hunspell (`python3 tests/hongrois.py`) ; voir docs/HONGROIS.md.
- Étapes 1 et 2 faites le 30 nov. 2026 : textes de l'écran dans `js/i18n/fr.js`, `en.js`, `hu.js` ; écran Langues (🗣️ langue parlée, 🎯 langue apprise, 🎓 classe) au premier lancement et dans les Réglages. Contrôle : `HU_DIC=<dossier>/hu_HU python3 tests/i18n.py` (mêmes clés dans les trois langues, orthographe par Hunspell fr, en_GB et hu_HU).
- Étape 3, charpente : `PARCOURS` et `SCHOOLS` dans `js/data.js` ; chaque chapitre porte son parcours (`p`) et sa classe (`cl`) ; la Carte, le Défi, les Progrès et la Collection montrent le parcours choisi. Un parcours sans chapitre reste grisé dans l'écran Langues. Chapitres présents : français → anglais, 6e (15 chapitres) ; français → hongrois, 6e (5 chapitres A1, docs/HONGROIS.md). Les révisions FSRS se limitent aux cartes du parcours choisi.
- Voix : `js/audio.js` cherche les voix enregistrées sous la clé du texte (anglais), `FR:` (français) ou `HU:` (hongrois), puis la voix du navigateur dans la langue apprise.

## Couverture mesurée le 30 nov. 2026

Mesure : `node tests/parcours.mjs` (600 tirages par chapitre). La dernière colonne compte les phrases que l'appli fait dire, et celles qui ont une voix enregistrée ; les autres passent par la voix du navigateur.

| Parcours | Rythme | Niveau | Chapitres | Exercices distincts | Phrases à dire avec voix enregistrée |
|---|---|---|---|---|---|
| fr-en | calme | 1 | 0 | 0 | – |
| fr-en | calme | 2 | 0 | 0 | – |
| fr-en | calme | 3 | 0 | 0 | – |
| fr-en | calme | 4 | 0 | 0 | – |
| fr-en | intense | 1 | 15 | 4553 | 1556 / 2955 (53 %) |
| fr-en | intense | 2 | 0 | 0 | – |
| fr-en | intense | 3 | 0 | 0 | – |
| fr-en | intense | 4 | 0 | 0 | – |
| fr-hu | calme | 1 | 5 | 1151 | 585 / 585 (100 %) |
| fr-hu | calme | 2 | 0 | 0 | – |
| fr-hu | calme | 3 | 0 | 0 | – |
| fr-hu | calme | 4 | 0 | 0 | – |
| fr-hu | intense | 1 | 0 | 0 | – |
| fr-hu | intense | 2 | 0 | 0 | – |
| fr-hu | intense | 3 | 0 | 0 | – |
| fr-hu | intense | 4 | 0 | 0 | – |
| hu-en | calme | 1 | 0 | 0 | – |
| hu-en | calme | 2 | 0 | 0 | – |
| hu-en | calme | 3 | 0 | 0 | – |
| hu-en | calme | 4 | 0 | 0 | – |
| hu-en | intense | 1 | 0 | 0 | – |
| hu-en | intense | 2 | 0 | 0 | – |
| hu-en | intense | 3 | 0 | 0 | – |
| hu-en | intense | 4 | 0 | 0 | – |
| hu-fr | calme | 1 | 0 | 0 | – |
| hu-fr | calme | 2 | 0 | 0 | – |
| hu-fr | calme | 3 | 0 | 0 | – |
| hu-fr | calme | 4 | 0 | 0 | – |
| hu-fr | intense | 1 | 0 | 0 | – |
| hu-fr | intense | 2 | 0 | 0 | – |
| hu-fr | intense | 3 | 0 | 0 | – |
| hu-fr | intense | 4 | 0 | 0 | – |
| en-fr | calme | 1 | 0 | 0 | – |
| en-fr | calme | 2 | 0 | 0 | – |
| en-fr | calme | 3 | 0 | 0 | – |
| en-fr | calme | 4 | 0 | 0 | – |
| en-fr | intense | 1 | 0 | 0 | – |
| en-fr | intense | 2 | 0 | 0 | – |
| en-fr | intense | 3 | 0 | 0 | – |
| en-fr | intense | 4 | 0 | 0 | – |
| en-hu | calme | 1 | 0 | 0 | – |
| en-hu | calme | 2 | 0 | 0 | – |
| en-hu | calme | 3 | 0 | 0 | – |
| en-hu | calme | 4 | 0 | 0 | – |
| en-hu | intense | 1 | 0 | 0 | – |
| en-hu | intense | 2 | 0 | 0 | – |
| en-hu | intense | 3 | 0 | 0 | – |
| en-hu | intense | 4 | 0 | 0 | – |

## Construction

1. Textes de l'écran dans un fichier par langue (`js/i18n/fr.js`, `en.js`, `hu.js`), relus par Boileau pour le français, par humanizer pour l'anglais, par Hunspell hu_HU pour l'orthographe du hongrois.
2. Choix de la langue de l'élève et de la langue apprise au premier lancement, modifiable dans les Réglages.
3. Chapitres rangés par parcours et par classe ; la Carte montre les chapitres du parcours choisi.
4. Un tableau de couverture par parcours et par classe, sur le modèle de `tests/attendus.mjs`.
5. Voix : Kokoro pour l'anglais et le français ; pour le hongrois, une voix à trouver et à mesurer (Piper hu_HU en piste).
6. Les Masks guident les six parcours, avec leurs images et leurs voix.
