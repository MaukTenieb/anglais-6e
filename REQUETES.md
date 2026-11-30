# Requêtes

Liste vivante des demandes de Mauk Tenieb sur l'appli, avec la preuve de leur état. Une ligne s'ajoute à chaque demande et passe à « fait » seulement quand le contrôle cité le prouve. Vérification : `node tests/requetes.mjs`.

| Demande | État | Preuve |
|---|---|---|
| Français de l'interface soumis à Boileau | fait | passes Boileau des 29 nov. ; aucune formule mise en scène dans js/app.js |
| Masculin et féminin français acceptés pour les mots anglais neutres | fait | `tests/validate.mjs`, 0 défaut |
| Pictos plutôt que texte | fait | js/picto.js |
| Titres trop longs en téléprompteur | fait | classe `.tp` dans js/app.js |
| Mêmes proportions sur tous les formats | fait | `tests/ui_audit.py`, 0 défaut sur 9 écrans × 3 formats |
| Zéro vidéo payante | fait | Masks animés en WebGL, js/live.js |
| Masks animés, méthode trouvée sur GitHub et dans les forums | fait | js/live.js, CREDITS.md (DepthFlow, Depthy) |
| Zéro étiquette d'allumettes hors sujet | fait | aucune image tirée de img/voc dans l'appli |
| Zéro jury d'IA présenté comme indépendant | fait | QUALITE.md requalifié |
| Programme officiel de 6e, grammaire traitée | fait | tableau de QUALITE.md |
| Lexique A1 de 6e traité | fait | `node tests/couverture.mjs`, 184 sur 184 |
| Claude teste lui-même, sans renvoyer de test à Mauk Tenieb | fait | tests/ (validate, couverture, ui_audit, screens, capture_det, compare, simulate) |
| Chaque mot et chaque phrase fréquente avec sa voix Kokoro | fait | `node tests/requetes.mjs` ; 2198 phrases sur 2198 |
| Caractéristiques des Masks infusées dans le jeu (traits de duel) | fait | traits ancrés dans le billet Substack du lore ; 10 cartes × 3 formats vues sans débordement |
| Lore des Masks permis, écrit en français direct (Boileau) | fait | 16 règles de duel de `TRAITS` (js/app.js) : un fait tiré du billet https://korhogo.substack.com/p/mighty-fauna-sips-your-gas, puis la règle ; Grand Colonel d'après Mauk Tenieb ; Malika, absente du billet, garde la règle seule |
| Refonte de la feuille de style, une règle par format | fait | `tools/refonte_css.py` : base commune, 13 seuils intermédiaires, un bloc par format (téléphone en portrait, téléphone en paysage, ordinateur), souris, tactile, mouvement réduit, animations ; 0 bloc « Jury » ; 891 → 788 lignes ; 178 déclarations écrasées retirées, 101 règles fusionnées ; !important 110 → 83 (les 83 restants l'emportent sur une règle plus précise, dans leur format) ; `tests/compare.py` 0 écran changé sur 36, `tests/compare_styles.py` 0 écart sur 3 282 042 styles calculés |
| Titres en téléprompteur mesurés de façon fiable | fait | js/app.js : mesure refaite au chargement des polices et à chaque changement de taille de la case ; deux séries de captures identiques |
| Couverture des attendus de fin de 6e d'Eduscol, compétence par compétence | en cours | `node tests/attendus.mjs` : 11 traités, 7 partiels, 4 absents sur 22 (avant le 29 nov. : 10, 2, 10) ; absents : se présenter à l'oral, écrire pour décrire ou donner un avis, prendre des notes, coopérer ; tableau dans QUALITE.md |
| Réponses longues lisibles sur tous les formats | fait | classe `long` sur les choix (js/app.js) : une colonne, retour à la ligne ; 0 débordement sur les 4 nouveaux exercices × 3 formats |
| Mesures de plaisir de jeu calculées sur l'appareil, lisibles dans les Réglages | fait | js/store.js (`playStart`, `playEnd`, `plaisir`) : parties lancées, durée médiane, parties quittées en cours, retour le lendemain, part des duels, sur 30 jours ; zéro donnée envoyée hors de l'appareil ; calcul vérifié sur un cas construit (5 parties, 4 jours) ; écran Réglages sans débordement en portrait et en paysage |
| Méthode étendue au hongrois : même appli, choix de langue, du débutant au confirmé (CECR A1 à C2, sources publiques) | en cours | docs/HONGROIS.md ; moteur js/hu.js (harmonie vocalique, 9 suffixes de cas) et lexique de 45 noms ; `python3 tests/hongrois.py` : 135 / 135 formes du lexique et 405 / 405 formes produites acceptées par Hunspell hu_HU, 315 / 315 formes à harmonie inversée refusées ; le hongrois reste absent de l'écran de l'appli |
| Appli trilingue (français, anglais, hongrois), chaque langue apprise depuis une autre, niveaux des classes du collège de chaque pays de l'UE | en cours | docs/TRILINGUE.md : six parcours, niveaux visés par classe avec sources (France 6e-3e, Hongrie 5.-8. évfolyam, Irlande Junior Cycle) ; charpente en ligne le 30 nov. 2026 : textes de l'écran dans js/i18n/fr.js, en.js, hu.js (162 clés chacun, `python3 tests/i18n.py` : 0 clé manquante, 0 mot refusé par Hunspell sur 345 mots français, 325 anglais, 350 hongrois), écran Langues au premier lancement et dans les Réglages (langue parlée, langue apprise, classe ; parcours sans chapitre grisés), Carte, Défi, Progrès et Collection limités au parcours choisi ; sauvegardes existantes placées sur français → anglais, 6e ; `tests/compare.py` 0 écran changé sur 36, `tests/compare_styles.py` 0 écart sur 3 281 536 styles ; `tests/ui_audit.py` 0 défaut, écran Langues compris dans les trois langues ; chapitres des cinq autres parcours à écrire |
| Parcours français → hongrois, premiers chapitres | fait | 5 chapitres A1 en 6e (harmonie vocalique, articles et pluriel, accusatif, lieux, lenni) dans js/data.js et js/hu-gen.js ; `tests/chapitres_hu.py` : 351 mots hongrois acceptés par Hunspell, 509 distracteurs refusés ; `tests/validate.mjs` 0 défaut ; `tests/ui_audit.py` 0 défaut sur les deux parcours jouables ; Masks guides à valider par Mauk Tenieb (Hátra Lövés, Unkle Maukie, Maiden Call, Ts'ui Pên, Aube) |
| Tableau de couverture par parcours et par classe (docs/TRILINGUE.md, étape 4) | fait | `node tests/parcours.mjs` : 2 cases sur 22 remplies (fr-en 6e : 15 chapitres, 4 553 exercices distincts ; fr-hu 6e : 5 chapitres, 1 151) ; phrases à dire avec voix enregistrée : fr-en 6e 1 556 / 2 955 (53 %), fr-hu 6e 0 / 585 |
| Voix hongroise mesurée (docs/TRILINGUE.md, étape 5) | en cours | `tests/voix_hu.py` : Piper hu_HU anna 16,2 %, imre 20,2 %, berta 29,2 % d'erreur par caractère sur 15 phrases A1 relues par Whisper small, contre 0,7 % pour le témoin Kokoro anglais ; anna en tête, détail dans docs/HONGROIS.md |
