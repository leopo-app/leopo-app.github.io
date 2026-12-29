# Leopo

[English](README.md)

**Ouvrir l'app : <https://leopo-app.github.io/>**

Une application libre pour apprendre les langues, les échecs, les maths et la musique, avec un chemin de leçons à suivre.

## Les langues

- **60 combinaisons** : pars du français, de l'espagnol, de l'anglais, de l'allemand, de l'italien ou du portugais du Brésil. L'app s'affiche dans cette langue.
- **6 cours complets** : ces six mêmes langues, avec 121 unités en cinq sections, soit 1210 mots, 726 phrases, 81 conjugaisons et 686 ou 726 leçons.
- **5 autres cours** (« cours courts » dans le code et la documentation, car ils ont commencé plus petits) : néerlandais, suédois, polonais, roumain et catalan, avec les mêmes 121 unités et 40 histoires, soit 686 leçons. Quand on part du français, les 121 unités ont une explication de grammaire et une leçon d'exercices : 807 leçons en tout. Depuis les autres langues, il n'y a pas d'explications.
- **Grammaire** : dans les cours complets, un point expliqué dans chacune des 121 unités, puis 40 leçons d'exercices, quand on part du français ou de l'anglais. Les autres combinaisons ont les conjugaisons, sans explication.
- **Conjugaison** : présent, passé composé, imparfait, plus-que-parfait, futur, conditionnel et conditionnel passé, avec les six personnes.
- **40 histoires par cours** : de petits dialogues à écouter, avec des mots à retrouver et des questions de compréhension. Les mots ratés reviennent en révision, dans leur réplique.
- **Exercices variés** : images, paires, phrases à reconstruire ou à compléter, écriture et écoute.
- **Entraînements** : erreurs à reprendre, cartes mémoire, écoute seule et jeu contre la montre.

## Les autres matières

- **Échecs** : 148 unités : déplacements, règles, notation, tactique, échanges, attaque, structures de pions, pions arriérés et trous, avant-postes, cases sûres, échecs à bloquer, tours reliées, courses de pions, batteries, contrôle du centre, quarante-neuf ouvertures, pièges et finales ; un problème par jour, 2 216 positions, et des parties contre l'ordinateur en cinq niveaux avec indice, retour en arrière et revue des erreurs.
- **Maths** : 151 unités en 46 sections : calcul, astuces de calcul mental, fractions, nombres premiers, nombres romains, binaire, hexadécimal, logique, codes secrets, carrés magiques, factorielles, triangle de Pascal, suite de Fibonacci, nombres parfaits, décimaux sans fin, estimations, logarithmes, réseaux, proportions, vie courante, mesures, pieds et pouces, épargne, calendrier, énigmes, géométrie, solides, engrenages et leviers, algèbre, trigonométrie, fonctions, statistiques et hasard, avec fractions à colorier, horloge à régler, points à placer sur un plan et graphiques à lire.
- **Musique** : 119 unités en 41 sections : clavier, portée, clés de fa et d'ut, rythme et silences, tempo, nuances, instruments, triolets, oreille, intervalles, cercle des quintes, gammes, modes, accords, arpèges, harmonie, fausses notes à trouver, doubles altérations, notes de passage, rôles des notes, cadence andalouse, basse d'Alberti, mouvements des voix, vibrations, cordes de la guitare, du violoncelle et du ukulélé, trompette et trombone, contretemps, swing, rythmes croisés, canons, liaisons, ornements, reprises, blues, plan d'un morceau, grandes époques et vingt mélodies anciennes à jouer ou à reconnaître.
- **Pourquoi ?** Après une erreur, l'app dit pourquoi : elle refait le calcul étape par étape, montre où se trouve la note, ou, aux échecs, montre la réponse de l'adversaire et ce que gagnait le bon coup. La relecture d'une partie d'échecs le fait aussi.
- **Mes erreurs** : en échecs, en maths et en musique, les exercices ratés t'attendent dans S'exercer (les 50 plus récents par matière). Réussi du premier coup, un exercice quitte la liste.

Chaque unité a quatre leçons. Les exercices sont fabriqués par l'app : on ne revoit pas toujours les mêmes.

## Partout dans l'app

- **Suivi** : objectif du jour, calendrier, défis du jour et du mois, neuf succès à paliers.
- **Leçons mises en scène** : chaque exercice est une tache du pelage du léopard (violette si réussie, jaune si corrigée), et une coche ou une croix accompagne toujours la couleur.
- **Histoires en dialogue** : une couverture, deux côtés de conversation, et les questions réglées se replient.
- **Téléphone, tablette et ordinateur** : barre du bas, barre d'icônes ou menu complet selon la largeur ; le bouton Retour change d'écran au lieu de fermer l'app.
- **Thème clair ou sombre**, au choix ou selon l'appareil.
- **Erreurs illimitées** : ce que tu rates revient à la fin de la leçon, puis en révision.
- **Aucune publicité, aucun compte, aucun suivi** : la progression reste sur l'appareil et s'exporte en un fichier.
- **Rappels** : un événement répété pour ton propre calendrier (fichier `.ics` ou Google Agenda), sans serveur.
- **Progression protégée** : l'app demande au navigateur de ne pas l'effacer ; il peut refuser.
- **Hors ligne** après la première visite, et installable sur téléphone ou ordinateur une fois mise en ligne.

## Lancer l'app

Il faut Python 3 pour la servir et Node 22 ou plus pour les tests. Il n'y a rien à installer ni à compiler.

```bash
npm start
```

Ouvre ensuite <http://localhost:4173>. Pour lancer les tests :

```bash
npm test
```

## Organisation

| Fichier | Rôle |
|---|---|
| `cours/cours.txt` | Tout le contenu : une ligne par mot ou phrase, une colonne par langue |
| `cours/nl.txt`, `sv.txt`, `pl.txt`, `ro.txt`, `ca.txt` | Les cours courts |
| `cours/traductions.txt` | Les textes de l'app, les titres et les questions, dans chaque langue de départ |
| `cours/histoires.txt` | Les dialogues et leurs questions |
| `cours/histoires-courtes.txt` | Les mêmes dialogues dans les langues des cours courts |
| `cours/grammaire.txt` | Les explications de grammaire et de conjugaison, par langue (`grammaire-en.txt` : en anglais) |
| `cours/exercices.txt` | Les phrases à compléter des leçons de grammaire, par langue (`exercices-en.txt` : en anglais) |
| `src/core.js` | Lecture des cours, exercices, correction, révisions, progression (sans navigateur) |
| `src/theme.js`, `src/navigation.js`, `src/installation.js` | Thème avant le premier affichage ; bouton Retour ; installation selon l'appareil |
| `outils/fabriquer-images.py` | Fabrique l'icône masquable et les images de lancement de l'iPhone et de l'iPad (Pillow) |
| `outils/fabriquer-partage.py` | Fabrique `partage.png`, l'aperçu montré quand on partage le lien (Pillow) |
| `src/rappel.js` | Le rappel de pratique : fichier de calendrier et lien Google Agenda (sans navigateur) |
| `src/app.js` | Menu, parcours, profil et exercices de langue |
| `src/matieres.js` | Liste des matières et de leurs leçons |
| `src/cours-echecs.js`, `src/maths.js`, `src/musique.js` | Unités et exercices de chaque matière (sans navigateur) |
| `outils/servir.py` | Le petit serveur de `npm start`, visible seulement sur cet ordinateur |
| `outils/fabriquer-problemes.js` | Fabrique des problèmes d'échecs à solution unique : mat avec le cavalier, sacrifice, mat en trois coups, double échec, mat étouffé, deux tours, deux fous |
| `outils/finales-de-pion.js` | Résultat exact de toutes les finales roi et pion contre roi, pour vérifier les problèmes |
| `src/maths-avancees.js`, `src/maths-base.js` | Géométrie, algèbre et statistiques ; outils communs aux deux fichiers de maths |
| `src/maths-nombres.js`, `src/musique-plus.js`, `src/echecs-plus.js` | Les unités ajoutées en 1.7 : nombres et proportions ; rythme, clé de fa et intervalles ; pions, attaque et cinq ouvertures |
| `src/maths-suite.js`, `src/musique-suite.js`, `src/echecs-suite.js` | Les unités ajoutées en 1.8 : écrire les nombres, vie courante et fonctions ; tempo, instruments et harmonie ; notation, colonnes, mats et quatre ouvertures |
| `src/maths-autres.js`, `src/musique-autres.js`, `src/echecs-autres.js` | Les unités ajoutées en 1.9 : mesures, fractions, solides et raisonnement ; modes, arpèges, voix et époques ; mobilité, opposition, mats à deux pièces et quatre ouvertures |
| `src/maths-encore.js`, `src/musique-encore.js`, `src/echecs-encore.js` | Les unités ajoutées en 1.10 : restes, exposants, énigmes, vie courante et tirages ; sixtes, quintes, modes, accords et triolets ; échanges, avant-postes, fuites du roi, mats à deux pièces et quatre défenses |
| `src/maths-extra.js`, `src/musique-extra.js`, `src/echecs-extra.js` | Les unités ajoutées en 1.11 : critères de division, calcul mental, trajets, gain moyen, essence et mélanges ; septièmes, triton, vibrations, instruments qui transposent et plans ; échecs donnés et parés, majorités, chemins du cavalier, mats avec un pion et quatre ouvertures |
| `src/maths-bis.js`, `src/musique-bis.js`, `src/echecs-bis.js` | Les unités ajoutées en 1.12 : hexadécimal, chiffres cachés, logique, températures, densité, fichiers, électricité, paie, trigonométrie et carrés ; altérations, reprises, mesures irrégulières, danses, sixtes, gammes rares, cordes, harmoniques et blues ; clouages, échecs sans danger, coups imaginés, chemins du roi, mats de cavaliers et quatre ouvertures |
| `src/maths-ter.js`, `src/musique-ter.js`, `src/echecs-ter.js` | Les unités ajoutées en 1.13 : codes secrets, carrés magiques, distances, glissements, parts de cercle, pyramides, engrenages, leviers, pentes et quartiles ; neuvièmes, mode locrien, contretemps, anacrouse, liaisons, capodastre, violoncelle, ukulélé et ornements ; fourchettes de pion, défenseurs surchargés, fou gêné, course des pions, deux mats et quatre ouvertures |
| `src/maths-quater.js`, `src/musique-quater.js`, `src/echecs-quater.js` | Les unités ajoutées en 1.14 : valeur absolue, factorielles, triangle de Pascal, droites parallèles, angles dans un cercle, peinture et carrelage, tarifs, moyenne pondérée, écart moyen et réseaux ; swing, rythmes croisés, canons, grands intervalles, notes communes, dominantes, clé d'ut, trompette et trombone ; pièces sans défense, batteries, cases du centre, opposition éloignée, deux mats et quatre ouvertures |
| `src/maths-quinquies.js`, `src/musique-quinquies.js`, `src/echecs-quinquies.js` | Les unités ajoutées en 1.15 : suite de Fibonacci, nombres en triangle, motifs, division par une fraction, logarithmes, facteurs, angles de l'horloge, cube peint, pieds et pouces, épargne ; moitiés de gamme, gamme diminuée, fausses notes, doubles altérations, accords de quinte, deux-cinq-un, tierce picarde, notes de passage ; pions arriérés, trous, cases sûres, chemins de la tour et du fou, deux mats et quatre ouvertures |
| `src/maths-sexies.js`, `src/musique-sexies.js`, `src/echecs-sexies.js` | Les unités ajoutées en 1.16 : nombres parfaits, décimaux sans fin, pair ou impair, motifs qui se répètent, estimations, triangles, enclos, paraboles, éclair et écho, moitiés successives ; rôles des notes, note sensible, cadence andalouse, pédale, basse d'Alberti, mouvements des voix, mélodies à l'envers, motifs déplacés ; bloquer un échec, cases gardées par les pions, tours reliées, pièces à sortir, deux mats et quatre ouvertures |
| `src/musique-avancee.js`, `src/melodies.js` | Gammes, accords et mélodies anciennes, avec leur rythme |
| `src/explications.js`, `src/explications-maths.js`, `src/explications-nombres.js`, `src/explications-suite.js`, `src/explications-autres.js`, `src/explications-encore.js`, `src/explications-extra.js`, `src/explications-bis.js`, `src/explications-ter.js`, `src/explications-quater.js`, `src/explications-quinquies.js`, `src/explications-sexies.js`, `src/explications-musique.js`, `src/explications-echecs.js` | Les explications montrées après une erreur, une règle par forme de question ; aux échecs, tout est calculé à partir de la position |
| `src/ui-figures.js` | Figures, plans et graphiques |
| `src/echecs.js`, `src/robot.js` | Règles des échecs et joueur automatique |
| `cours/problemes-echecs.txt` | Problèmes d'échecs : thème, position (FEN) et premier coup |
| `src/ui-matieres.js`, `src/ui-plateau.js`, `src/ui-jeux.js` | Exercices, échiquier et jeux à l'écran |
| `sw.js` | Fonctionnement hors ligne |
| `tests/` | Tests de la logique, des exercices dans les 60 combinaisons, des règles des échecs et des réponses de maths |

## État des cours

Les textes ont été relus par une IA, mais pas encore par des personnes qui parlent couramment chaque langue. Les cas douteux et le choix fait pour chacun sont dans [RELECTURE.md](RELECTURE.md). Les corrections sont les bienvenues : voir [CONTRIBUER.md](CONTRIBUER.md).

## Indépendance

Leopo est un projet indépendant, sans lien avec Duolingo ni aucune autre application. N'y ajoute jamais d'images, de sons, de textes ou de code venant d'une application propriétaire.

## Licence

Code et cours sous [licence MIT](LICENSE).
