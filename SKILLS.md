# Skills de développement de jeux appliquées

Le dépôt embarque [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) (80 skills, Apache 2.0) dans `.claude/skills/`. Ce tableau relie chaque règle suivie à la ligne de code qui l'applique.

## game-feel

| Règle de la skill | Application |
|---|---|
| Un appel `feedback(tier)` par événement, trois niveaux | `js/app.js:76` : petit (bonne réponse), moyen (combo de 5, coup en duel), grand (palier, victoire) |
| Secousse calculée en trauma², décroissance en temps réel | `js/app.js:54-63` |
| Option pour réduire secousses et étincelles | `st.settings.motion`, `js/app.js:54` ; `prefers-reduced-motion` dans `css/app.css` |
| Courbe en dépassement (`back`) pour les apparitions | `.popnum`, `.progress i` : `cubic-bezier(.2, 1.6, .4, 1)` |
| Deux à trois canaux par événement | son + étincelles + nombre ; secousse réservée aux impacts |
| Hit-stop sur les coups | `hitstop()` : le Mask se fige en blanc 0,22 s puis recule, à chaque coup porté en duel |
| Écrasement et étirement | rebond du Mask à chaque bonne réponse (`.bounce`, `@keyframes squash`) |
| Un seul moment orchestré à l'ouverture | allumage façon tube cathodique au début de chaque partie (`@keyframes poweron`) |

## game-ui-ux

| Règle | Application |
|---|---|
| Écrans en pile, seul le sommet reçoit les entrées | `js/app.js:33-41` (`push`, `pop`, `replace`, `home`) |
| Un contrôle reçoit le focus à l'ouverture de chaque écran | `show()`, `js/app.js:35` |
| Navigation clavier complète | Échap = retour, 1 à 7 = options, Entrée = valider et continuer |
| Zones sûres des téléphones | `env(safe-area-inset-*)`, `css/app.css:22` |
| Contrôle de mise en page sur plusieurs formats | `tests/screens.py` : ordinateur, téléphone en portrait, téléphone en paysage |
| Disposition propre au paysage | `css/app.css:168` : Mask à gauche, exercice à droite |
| Cibles tactiles de 44 px au moins | boutons `.opt`, `.tok`, `.nav button`, `.ghost` |

## Conception des duels (genre « boss », skill game-ai)

| Règle | Application |
|---|---|
| Chaque adversaire a une signature lisible et une contre-stratégie | `TRAITS`, `js/app.js` : un trait par Mask, annoncé sur sa carte avant le duel |
| La jauge de l'adversaire se lit d'un coup d'œil | allumettes qui s'éteignent à chaque coup |

## save-systems

| Règle | Application |
|---|---|
| Sauvegarder des données, pas des objets | `js/store.js` : XP, série, paliers, cartes FSRS, réglages |
| Numéro de version entier dès la première version | `SAVE_VERSION`, `js/store.js:4` |
| Écriture sûre avec copie de secours | `save()` : l'ancienne sauvegarde passe en `a6e.save.bak` avant l'écriture |
| Lecture défensive, repli sur la copie, migration | `read()`, `load()`, `migrate()`, `js/store.js:14-28` |
| Export et import | code de sauvegarde dans Réglages |

## audio-design

| Règle | Application |
|---|---|
| Bus séparés, curseurs sur les bus | musique, effets, voix : `js/audio.js:9` |
| Curseur au carré avant le gain | `gain01`, `js/audio.js:3` |
| La musique baisse sous la voix | bus `duck`, `js/audio.js:21` |
| Variation des sons répétés | effets synthétisés par Web Audio, hauteurs différentes selon l'événement |

## Réglage de la difficulté

| Règle | Application |
|---|---|
| Viser environ 85 % de réussite | `record()` et `level()`, `js/store.js` : quatre niveaux, montée au-dessus de 90 %, descente sous 75 % |
| Filet anti-frustration | après deux erreurs, exercice plus simple : `js/app.js:234` |
| Niveau 4 : produire la réponse | `js/gen.js:496` |
