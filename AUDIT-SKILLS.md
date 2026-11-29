# Audit par les skills

Chaque skill de jeu vidéo concerné audite l'appli avec ses propres règles. Un auditeur indépendant lit le skill en entier, mesure l'appli (code, captures, outils), puis rend ses constats. Le tableau donne la règle, la mesure et le correctif implanté.

## game-ui-ux et input-systems

| Règle du skill | Mesure | Correctif implanté |
|---|---|---|
| Une pression, une action | « Continuer » réagit deux fois : clic natif plus écouteur Entrée, une question sautée | Garde `next()` à usage unique, écouteur retiré au premier appel |
| Focus à l'ouverture d'un écran | Le focus tombe sur ✕ : Entrée quitte le duel | Focus sur la première réponse, le champ ou le bouton d'action |
| Frappes pendant une animation | Touches 1 à 7 perdues pendant le verrou | Frappe mémorisée 250 ms, rejouée à l'écran suivant |
| Lecteur d'écran | Aucun `aria-live` | Bulle en `aria-live`, correction en `role=status` |
| Réduction des animations | Réglage système ignoré | Réglage initial pris sur `prefers-reduced-motion` ; clignements et vidéos coupés |
| Afficher la commande | Raccourcis 1 à 7 invisibles | Chiffre affiché sur chaque réponse, à la souris |
| Couleur seule | Juste et faux en vert et rouge seulement | Ajout de ✓ et ✗ |
| Cibles tactiles | Bouton d'écoute à 32 px, zoom au double-tap sur iOS | 44 px minimum, `touch-action: manipulation` |
| Taille du texte | Libellés à 11 et 12 px | 13 px minimum |
| Retour sans perte | Échap quitte une partie sans confirmation | Confirmation avant de quitter une partie |

## audio-design et game-feel

| Règle du skill | Mesure | Correctif implanté |
|---|---|---|
| Loudness homogène | Silent Pact à −45,3 LUFS ; signatures entre −18,2 et −22,2 LUFS | 18 signatures normalisées à −18 LUFS, pic −1,5 dBTP (Silent Pact : −18,4 LUFS mesuré après) |
| Limiteur sur le master | Aucun | Compresseur −3 dB, ratio 20, attaque 2 ms |
| Variation des effets | Sons identiques à chaque appel | Hauteur ±1 demi-ton, volume ±2 dB |
| Retour au repos | Classes de saut et de recul jamais retirées : le Mask cesse de respirer | Retrait à la fin de chaque animation |
| Secousse sur une cible visuelle | Animation de respiration qui écrase la secousse ; ancienne cible figée | Secousse sur le parent du Mask ; ancienne cible remise à zéro |
| Réglage « réduire » unique | Flash d'allumage et allumettes qui s'éteignent ignorent le réglage | Classe `calm` qui coupe toutes ces animations |
| Curseurs | Volume de repli figé | Volume de repli suivi par le curseur |

## create-game-assets et frontend-design

`asset_report.py` : décors 16 fichiers, 1 227 Ko ; Masks découpés 18 fichiers en vraie transparence (35 % de pixels transparents au minimum) ; vignettes 55 fichiers, toutes créditées.

| Règle du skill | Mesure | Correctif implanté |
|---|---|---|
| Provenance de chaque fichier | Décors absents de CREDITS.md | Section Décors et Signatures sonores dans CREDITS.md |
| Texte généré exclu | Calendrier « 10 11 12 14 » sur Progrès | Calendrier retiré du cadrage |
| Halo autour des découpes | Liseré crème ajouté en CSS, effet autocollant | Liseré retiré ; ombre portée seule ; filet de lumière par le haut pour les Masks sombres |
| Lisibilité à l'échelle réelle | Masks en 300 px, flous sur écran 2x | Masks découpés en 600 px |
| Fichiers morts | Police Barlow jamais déclarée | Supprimée |

Constats reportés : Séance plus sombre que les autres décors, ronds de café sur Carte et Séance. Ils demandent une nouvelle génération d'image.
