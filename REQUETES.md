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
| Refonte de la feuille de style, une règle par format | en cours | étape 1 : règles mortes des étiquettes retirées, `tests/compare.py` 0 écran changé ; les 110 `!important` soutiennent la mise en page (retrait des lots 0-28 et 28-55 : 11 et 13 écrans changés), la suite demande une réécriture format par format |
