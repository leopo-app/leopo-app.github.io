# Contribuer à Leopo

## Corriger ou ajouter du contenu

Tout est dans `cours/cours.txt`, modifiable avec n'importe quel éditeur de texte.

```
# Les bases

## Au café
eau | agua | water | Wasser | acqua | água | 💧
> L'eau est froide. | El agua está fría. | The water is cold. | …
= parler au présent : je parle, tu parles, il parle, nous parlons, vous parlez, ils parlent | hablo, hablas, habla, hablamos, hablan | …
```

- `#` commence une section, `##` une unité : 10 mots et 6 phrases.
- `=` donne la conjugaison d'un verbe et ajoute une leçon à l'unité. L'app met les pronoms elle-même. Nombre de formes à écrire : 5 en espagnol et en allemand, 6 en italien, 4 en portugais, 1 à 3 en anglais (*I*, puis *he* ; ou *I*, *you*, *he*).
- `>` marque une phrase.
- ` / ` sépare plusieurs réponses acceptées. La première est celle que l'app affiche.
- L'emoji à la fin est facultatif et ne concerne que les mots.
- Un même texte français ne peut apparaître qu'une fois dans tout le fichier.
- Renommer une unité ou changer un texte français remet à zéro la progression correspondante.

L'app fabrique elle-même les leçons de chaque unité. Lance `npm test` : les tests indiquent l'unité à corriger.

## Expliquer la grammaire

Les explications sont dans `cours/grammaire.txt`, sous le titre de l'unité, avec une ligne par langue. Si l'unité n'a pas de verbe à conjuguer, ajoute le nom du point de grammaire après le titre.

```
## Les animaux | Le pluriel
es | On ajoute *-s* après une voyelle et *-es* après une consonne. Contrairement au français, ce *s* se prononce. | dos gatos = deux chats | tres animales = trois animaux

## Bien dormir
es | Le *o* de *dormir* devient *ue*, sauf dans *dormimos*. | Duermo bien. = Je dors bien. | Dormimos aquí. = Nous dormons ici.
```

- Reste bref : de 60 à 260 caractères, puis deux exemples traduits.
- Mets entre `*astérisques*` ce qui est dans la langue apprise.
- Renommer une unité dans `cours.txt` oblige à la renommer ici aussi.
- Les cours courts (`nl`, `sv`, `pl`, `ro`, `ca`) ont une ligne dans leurs 121 unités, en français seulement. Leurs exercices, dans les 121 unités, partent aussi du français.

## Ajouter des exercices de grammaire

Les unités sans verbe à conjuguer ont une leçon « Grammaire » ; dans les cours courts, toutes les unités en ont une. Ses phrases sont dans `cours/exercices.txt`, sous le titre de l'unité, avec une ligne par langue et quatre phrases par ligne.

```
## Les animaux
es | Tengo tres [perros/perro/perroes]. = J'ai trois chiens. | Los [animales/animals/animal] duermen. = Les animaux dorment. | …
```

- Entre crochets, la bonne réponse est toujours la première : l'app les mélange.
- Les mauvaises réponses doivent être vraiment fausses pour cette traduction, et pas seulement moins courantes.
- Une traduction française ne peut servir qu'une fois par langue, `cours.txt` compris.
- Dans un cours court, un exercice ne doit pas reprendre mot pour mot une phrase du cours : elle aurait deux traductions.

## Ajouter une histoire

Les dialogues sont dans `cours/histoires.txt`.

```
@ Léa | 👩 | 1.15

# Les bases

## Le café de Tom | ☕
Léa : Bonjour ! | ¡Buenos días! | Good morning! | Guten Morgen! | Buongiorno! | Bom dia!
? Que dit Léa ? | Bonjour | Au revoir | Merci
```

- `@` présente un personnage : nom, dessin et hauteur de voix (1 = normale, plus bas = plus grave).
- `#` reprend le nom d'une section du cours, `##` donne le titre et le dessin de l'histoire.
- Une réplique commence par le nom du personnage. Une histoire commence toujours par une réplique.
- `?` pose une question en français, avec trois réponses. La bonne est toujours la première : l'app les mélange. Il en faut deux ou plus par histoire.
- L'app cache elle-même un mot dans autant de répliques qu'il y a de questions.
- Pour les cours courts, les répliques sont dans `cours/histoires-courtes.txt` : même titre, même français, dans le même ordre, avec une colonne par langue. Les questions et les langues de départ viennent de `histoires.txt`. Une histoire absente de ce fichier n'apparaît pas dans les cours courts.
- Changer une réplique en français dans un fichier oblige à la changer dans l'autre ; sinon, l'app signale la ligne.
- Renommer une histoire la fait réapparaître comme non terminée.

## Traduire l'app

`cours/traductions.txt` contient tout ce que l'app affiche : boutons, titres d'unités, questions des histoires. Une ligne par texte, une colonne par langue de départ, le français en premier.

```
Continuer | Continuar | Continue | Weiter | Continua | Continuar
{n} leçons | {n} lecciones | {n} lessons | {n} Lektionen | {n} lezioni | {n} lições
```

- Garde les mots entre accolades tels quels : l'app les remplace.
- Un titre ou une question ajoutés au cours doivent aussi être ajoutés ici. `npm test` donne la liste de ce qui manque.

## Expliquer la grammaire dans une autre langue

`cours/grammaire-en.txt` et `cours/exercices-en.txt` ont le même format que les fichiers français, avec des explications et des traductions en anglais. Les titres d'unités restent en français : ils servent de repères. Pour une autre langue de départ, crée les deux fichiers, puis ajoute-les dans `choisirLangue` et au chargement (`src/app.js`), et dans `sw.js`.

## Ajouter une unité d'échecs, de maths ou de musique

Les unités sont à la fin de `src/cours-echecs.js`, `src/maths.js`, `src/maths-avancees.js`, `src/maths-nombres.js`, `src/musique.js`, `src/musique-avancee.js`, `src/musique-plus.js`, `src/echecs-plus.js` et les fichiers `…-suite.js`, `…-autres.js`, `…-encore.js`, `…-extra.js`, `…-bis.js`, `…-ter.js`, `…-quater.js`, `…-quinquies.js` et `…-sexies.js` : un identifiant, un titre, une courte explication et une fonction qui fabrique un exercice. Cette fonction reçoit une source de hasard et un niveau de 0 (découverte) à 3 (bilan).

- Changer l'identifiant d'une unité remet sa progression à zéro.
- Un texte à afficher s'écrit `T("…")` et doit être ajouté à `cours/traductions.txt`.
- Chaque nouvelle forme de question de maths ou de musique a son explication dans `src/explications-maths.js` ou `src/explications-musique.js` : une ou deux phrases courtes, puis le calcul avec les nombres de l'exercice. `tests/explications.test.js` signale les oublis et refait chaque calcul.
- Aux échecs, les explications sont calculées dans `src/explications-echecs.js`. Chaque nouvelle affirmation a sa preuve dans `tests/explications-echecs.test.js`, qui utilise un second moteur indépendant. Pour essayer tous les mauvais coups : `TOUT=1 PART=0/8 node --test tests/explications-echecs.test.js`, puis `PART=1/8`, etc. (les huit parts peuvent tourner en même temps).
- Un exercice raté est gardé sous forme de référence (unité, niveau, graine, rang), puis refabriqué par `retrouver` dans `src/matieres.js`. Un générateur utilise donc seulement le hasard reçu, jamais `Math.random` ni la date : `tests/erreurs.test.js` le vérifie.
- Un nouveau genre d'exercice se dessine dans `src/ui-matieres.js`. Pour les maths, ajoute à `tests/matieres.test.js` ou à `tests/maths-avancees.test.js` un second calcul qui vérifie la réponse. Pour la musique, ajoute une règle à `tests/musique.test.js`. Une nouvelle mélodie de `src/melodies.js` doit être libre de droits.
- Une ouverture est une ligne de `LIGNES` dans `src/cours-echecs.js`. L'élève ne doit jamais avoir deux coups prévus dans une même position : un test le vérifie.
- Un problème d'échecs est une ligne `thème | position | premier coup` de `cours/problemes-echecs.txt` ; les thèmes sont dans `THEMES`. N'ajoute que des positions originales.
- Les mélodies doivent être libres de droits.

## Ajouter une langue à apprendre

Le plus simple est un cours court, comme `cours/nl.txt` :

1. Crée `cours/xx.txt`, avec `## Titre français` puis `français | traduction / variante` sur chaque ligne. Le français doit être écrit exactement comme dans `cours.txt`. La conjugaison s'écrit `= être au présent | ben, bent, is, zijn`, sans les pronoms.
2. Ajoute la langue dans `LANGUES`, au début de `src/core.js`, avec `courte: true`. Si le cours conjugue des verbes, ajoute ses pronoms dans `CONJUGAISON`.
3. Ajoute le fichier dans `sw.js`, et le nom de la langue dans `traductions.txt`.

Une unité peut manquer, mais pas une ligne à l'intérieur d'une unité.

Pour un cours complet, qui peut aussi servir de langue de départ, ajoute une colonne dans `cours.txt`, `histoires.txt` et `traductions.txt`, puis la langue dans `LANGUES`, `DEPARTS` et `CONJUGAISON`.

## Règles

- Écris tes propres phrases. Ne copie rien d'une application ou d'un manuel protégé.
- Fais relire par une personne qui parle couramment la langue.
- Pas de publicité, de suivi ni de service extérieur.

## Mascotte

Le léopard a dix humeurs, une image par fichier dans `mascotte/` (WebP, fond transparent). Pour en changer une, remplace le fichier en gardant son nom. Pour en ajouter une, ajoute aussi son nom à `HUMEURS` (`src/app.js`) et son fichier à `FICHIERS` (`sw.js`), sinon elle manquera hors ligne.

Trois humeurs ont aussi une animation (`hourra-anime.webp`, `pleure-anime.webp`, `fache-anime.webp`) : environ 2 secondes, jouées une fois. L'image fixe les remplace si la personne a réduit les mouvements sur son appareil. Leur liste est `ANIMEES` (`src/app.js`).

Dans les histoires, il réagit de la même façon à côté de chaque question.

| Humeur | Où |
|---|---|
| bonjour, rire | accueil, parcours, bonne réponse |
| hourra | fin de séance et chaque 5e bonne réponse de suite (animée), parcours (fixe) |
| cool | trois bonnes réponses de suite, unité terminée, révisions à jour |
| amour | coffre ouvert |
| pense | question posée, révisions à faire |
| fache | exercice raté qui revient (animée) |
| surpris | accent oublié |
| pleure | mauvaise réponse (animée), cours qui ne se charge pas |
| dort | rien à réviser |

## Couleurs

Elles sont toutes au début de `style.css`. Le violet du léopard est la couleur principale, le jaune de son foulard sert d'accent (leçon en cours, coffre). Le vert et le rouge sont réservés aux bonnes et aux mauvaises réponses. Les unités alternent six couleurs (`COULEURS`, dans `src/app.js`) ; sur le jaune, le texte est prune, car le blanc y serait illisible.
