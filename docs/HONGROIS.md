# Hongrois dans l'appli

Décision de Mauk Tenieb du 30 nov. 2026 : la méthode de l'appli s'étend au hongrois, dans la même appli, avec un choix de langue. Public : Mauk Tenieb, adulte débutant, puis tout public, du débutant au confirmé. Base : le Cadre européen commun de référence (A1 à C2) et des sources publiques.

## Ce qui reste commun

- Les Masks, leurs images, leurs voix et leurs règles de duel.
- Les modes : séance, duel, Memory, révisions FSRS, défi, chrono.
- Les générateurs tirés par graine, les 4 niveaux, le filet anti-frustration.
- Les contrôles : validate, couverture, attendus, test au pixel, styles calculés.

## Ce qui change

- `js/data.js` reçoit une langue cible par chapitre ; l'écran de départ propose anglais ou hongrois.
- `js/lang.js` ajoute les règles du hongrois : harmonie vocalique (voyelles d'avant, d'arrière, arrondies), choix du suffixe (-ban/-ben, -nak/-nek, -hoz/-hez/-höz), accusatif -t, possessifs.
- Les générateurs vérifient chaque forme fléchie par une table écrite à la main, jamais par une règle seule : le hongrois compte de nombreuses exceptions (ló → lovat, kéz → kezet).
- Voix : Kokoro ne parle pas hongrois. Piste à mesurer : Piper (voix hu_HU), modèles publiés sur GitHub, enregistrés hors ligne comme les voix anglaises.

## État mesuré

- `js/hu.js` : harmonie vocalique (arrière, avant, avant arrondie, exceptions híd, nyíl, kávé, sofőr…), allongement de la voyelle finale (alma → almában), radicaux qui perdent une voyelle (étterem → éttermen), suffixes -ban/-ben, -ba/-be, -ból/-ből, -nak/-nek, -ról/-ről, -tól/-től, -nál/-nél, -hoz/-hez/-höz, -on/-en/-ön.
- Lexique de 45 noms avec pluriel et accusatif écrits à la main.
- `python3 tests/hongrois.py` : 135 / 135 formes du lexique et 405 / 405 formes produites acceptées par le correcteur Hunspell hu_HU de LibreOffice ; 315 / 315 formes à harmonie inversée refusées. Installation : `apt-get install hunspell`, puis les fichiers hu_HU.aff et hu_HU.dic de https://github.com/LibreOffice/dictionaries/tree/master/hu_HU
- Voix, mesure du 30 nov. 2026 (`tests/voix_hu.py`) : les trois voix Piper hu_HU publiées sur GitHub par sherpa-onnx (https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models), relues par Whisper small. Témoin : Kokoro anglais de l'appli, 0,7 % d'erreur par caractère sur 15 phrases. Phrases A1 en hongrois : anna 16,2 %, imre 20,2 %, berta 29,2 %. Mots isolés (135 formes du lexique) : anna 11, berta 9, imre 6 retranscrits à l'identique, contre 34 mots anglais Kokoro sur 60. Écarts entendus : voyelles (macska → mocska, alszik → állszik) et intonation (affirmation entendue comme une question). Anna arrive en tête, loin du niveau de Kokoro. La voix MMS de Meta (vits-mms-hun) existe seulement sur Hugging Face, inaccessible depuis l'espace de travail.
- Parcours français → hongrois en ligne le 30 nov. 2026, classe de 6e (LVB, A1) : cinq chapitres, générateurs dans `js/hu-gen.js`. hu1 harmonie vocalique (Hátra Lövés), hu2 articles et pluriel (Unkle Maukie), hu3 accusatif (Maiden Call), hu4 lieux, Hol ? Hová ? Honnan ? (Ts'ui Pên), hu5 lenni, nationalités, langues (Aube). `python3 tests/chapitres_hu.py` : 15 000 exercices, 351 mots hongrois des réponses, phrases et exemples acceptés par Hunspell, 509 fausses formes proposées en distracteurs toutes refusées (12 formes réelles retirées : kenyért, tót…). `node tests/validate.mjs` : 0 défaut.
- Ancien état, avant le 30 nov. : le hongrois restait absent de l'écran : le choix de langue sur la Carte et les chapitres hongrois sont à construire.

## Programme A1 (première étape)

Source : exigences de sortie A1 du cours de hongrois des boursiers Stipendium Hungaricum, https://www.tka.hu/docs/palyazatok/mid_kurzus_kimeneti_kovetelmenyek_0302.pdf

Chapitres prévus, un Mask par chapitre :

1. Alphabet, prononciation, harmonie vocalique.
2. Se présenter : lenni au présent, nationalités en -i, langues en -ul/-ül.
3. Articles a / az, pluriel en -k.
4. Présent des verbes réguliers, verbes en -s, -sz, -z.
5. Accusatif -t : Kenyeret eszem.
6. Lieux : -ban/-ben, -on/-en/-ön, postpositions (a híd alatt).
7. Temps : jours, mois, moments (hétfőn, reggel), nombres et ordinaux.
8. Possession : az autóm, van / nincs autóm.
9. Infinitif avec kell, tud, szeret, akar.
10. Préverbes be-, ki-, fel-, le-, át- et leur séparation.
11. Passé en -t, lenni au passé.
12. Conjonctions és, is, de, nem… hanem, mert, vagy ; valaki, senki, semmi.

Lexique : environ 1 000 mots de base, par thèmes (personne, famille, logement, transports, achats, restaurant, loisirs, temps, santé, études et travail, culture hongroise, tutoiement et vouvoiement).

## Niveaux suivants

- A2 à C1 : descriptions des examens accrédités (ECL, Origó) et grilles d'autoévaluation du Conseil de l'Europe en hongrois, https://rm.coe.int/168045bb5b
- Un tableau de couverture par niveau, sur le modèle de `tests/attendus.mjs`.
