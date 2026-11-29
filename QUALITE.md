# Qualité

Indicateurs mesurés, du plus récent au plus ancien. Chaque lot ajoute sa section.

## Lot 1 — 29 nov. 2026

### Structure des exercices
`node tests/validate.mjs 3000` : 45 000 exercices tirés, 0 défaut de structure (options, réponse présente, jetons, valeurs vides).

| Chapitre | Tirés | Distincts |
|---|---|---|
| g1 | 3006 | 999 |
| g2 | 3006 | 1887 |
| g3 | 3006 | 1598 |
| g4 | 3006 | 1621 |
| g5 | 3006 | 485 |
| g6 | 3000 | 2191 |
| g7 | 3000 | 1277 |
| g8 | 3006 | 829 |
| g9 | 3000 | 591 |
| v1 | 3024 | 2786 |
| v2 | 3024 | 2036 |
| v3 | 3000 | 2621 |
| v4 | 3000 | 1978 |
| v5 | 3000 | 1882 |
| n1 | 3003 | 1397 |

### Relecture externe (instance indépendante, sans contexte)
- Échantillon aléatoire : 210 exercices, tous chapitres.
- Sans défaut : 165, soit 78,6 % (Wilson 95 % : 72.5 à 83.6 %).
- Bloquants : 11 (5,2 %). Mineurs : 34.
- Familles corrigées : possessif sans possesseur imposé, heures digitales en « oh », variantes britanniques (exercise book, microphone, rubber, ground), doublons de réponses, explications qui nomment le repère, calques (« of my school »), phrases peu naturelles, ponctuation des remises en ordre, phrase lue, mots français sans contexte, article ambigu.
- Garde-barrière : une seconde instance relit 330 exercices tirés après correction.

### Apprenants simulés
`node tests/simulate.mjs 60` : 60 élèves, 30 jours, une séance et des révisions par jour. Le modèle d'élève est une hypothèse : il mesure le réglage de la difficulté, pas l'apprentissage réel.

| Indicateur | Valeur | Cible |
|---|---|---|
| Réussite moyenne par séance | 86.0 % | 80 à 90 % |
| Réussite, 10e centile | 66.7 % | 60 % au moins |
| Séances entre 70 et 95 % | 57.4 % | en hausse |
| Plus longue série d'erreurs | 5 | 3 au plus |
| Séries de 4 erreurs ou plus (60 élèves × 30 jours) | 13 | 0 |
| Paliers gagnés en 30 jours | 22.4 sur 75 | — |
| Cartes acquises (stabilité ≥ 7 jours) | 14.9 | — |

### Interface
`python3 tests/screens.py` : ordinateur 1366×800, téléphone 390×844 en portrait et en paysage. 0 erreur JavaScript.

### Écarts connus
- Séries de 4 erreurs : le filet ramène un exercice plus simple après 2 erreurs ; la cible de 3 au plus reste à atteindre.
- Voix pré-enregistrées : en cours (Kokoro, environ 1 300 phrases) ; les autres phrases passent par la voix du navigateur.
