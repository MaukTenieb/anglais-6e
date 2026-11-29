---
name: garde-fous
description: Règles de travail sur l'appli Anglais 6e. À charger au début de toute session sur ce dépôt, avant de modifier le code, un texte, une image ou un document de qualité.
---

# Garde-fous de l'appli Anglais 6e

Ces règles viennent des demandes écrites de Mauk Tenieb et des fautes commises sur ce dépôt. Elles passent avant toute habitude.

## Preuves
- Une affirmation de qualité cite une mesure qu'on peut relancer : `node tests/validate.mjs`, `node tests/couverture.mjs`, `node tests/requetes.mjs`, `python3 tests/ui_audit.py`, `python3 tests/screens.py`, `node tests/simulate.mjs`, `tests/capture_det.py` puis `tests/compare.py`.
- Une note produite par une IA est un avis d'IA, non indépendant. Elle n'entre ni dans QUALITE.md ni dans un compte rendu comme preuve.
- Une instance d'IA qui relit le travail reçoit les captures du build en ligne, jamais les notes précédentes ni la liste des améliorations.

## Tests
- Claude teste lui-même, sur ce que l'élève voit. Aucun test n'est renvoyé à Mauk Tenieb.
- Avant toute livraison : captures déterministes de tous les écrans et états (correction, fin de séance, Memory retourné, duel), puis `tests/compare.py` contre la série précédente. Tout écart sur un écran dont le contenu n'a pas changé est une régression à corriger avant la mise en ligne.

## Textes
- Tout texte d'interface passe par le skill Boileau avant la livraison.
- Zéro formule mise en scène, zéro métaphore décorative, zéro slogan. Une consigne dit ce que l'élève fait ; une règle dit ce que la langue fait.
- Mots bannis : porter, couvrir, tenir, retenir, habiter, vivre, regarder, survivre, ouvert (pour « à vérifier »), « un seul geste », « demande ta main ».

## Images et contenus
- Une image entre dans l'appli si elle aide l'élève à comprendre le mot ou la scène. Une image avec un texte étranger ou sans lien pédagogique est exclue.
- Les choix touchant l'œuvre de Mauk Tenieb (Masks, lore, noms) lui reviennent ; le reste se décide par mesure.

## Comptes rendus
- Dire ce qui est en ligne et ce qui est mesuré. Zéro annonce de prochain lot, zéro autosatisfaction.
- Mettre à jour REQUETES.md à chaque demande et à chaque livraison prouvée.

## Commits
- Auteur Mauk Tenieb. L'adresse se reprend du commit précédent (`git log -1 --format=%ae`), jamais écrite en clair.
