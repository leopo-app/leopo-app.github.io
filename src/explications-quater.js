// Pourquoi cette réponse ? Les explications des unités de maths-quater.js.
import { T } from "./outils.js";
import { arrondi } from "./maths-base.js";
import { cheminVilles, ecartMoyen, factorielle, impaires, lignePascal, lireRoutes, moyenne } from "./maths-quater.js";

const m = (n) => String(arrondi(n)), op = (a, signe, b, r) => `${m(a)} ${signe} ${m(b)} = ${m(r)}`;
const plus = (a, b) => op(a, "+", b, a + b), moins = (a, b) => op(a, "−", b, a - b), fois = (a, b) => op(a, "×", b, a * b), divise = (a, b) => op(a, "÷", b, a / b);
const nombres = (s) => s.split(", ").map(Number), lu = (s) => Number(s.replace("−", "-"));
const descente = (n) => Array.from({ length: n }, (_, k) => n - k).join(" × "), detail = (n) => `${descente(n)} = ${factorielle(n)}`;
const DESSUS = T("Chaque nombre est la somme des deux nombres placés au-dessus de lui."), MEMES = T("La troisième droite fait les mêmes angles avec les deux parallèles.");
const VOISINS = T("Entre deux parallèles, les deux angles d'un même côté font 180° ensemble."), DOUBLE = T("Pour un même arc, l'angle au centre vaut le double de l'angle qui a sa pointe sur le cercle.");
const PEINTURE = T("Calcule d'abord l'aire du mur."), POIDS = T("Multiplie chaque note par son poids, additionne, puis divise par le total des poids."), PARTIES = T("Le prix a une partie fixe et une partie qui dépend de la distance.");
const distances = (l) => { const c = moyenne(l); return T("Distance de chaque nombre à la moyenne : {l}.", { l: l.map((x) => Math.abs(x - c)).join(", ") }); };
const moyenneDe = (l) => `(${l.join(" + ")}) ÷ ${l.length} = ${m(moyenne(l))}`, desEcarts = (l) => { const c = moyenne(l); return [distances(l), moyenneDe(l.map((x) => Math.abs(x - c)))]; };
const routesDe = (l, x) => T("Routes qui touchent {x} : {l}.", { x, l: lireRoutes(l).filter((r) => r.includes(x)).map((r) => r.join("–")).join(", ") });

export const QUATER = {
  // Des nombres à découvrir
  "Combien vaut cette valeur absolue : {e} ?": (x, { e }) => { const s = e.slice(1, -1), [a, b] = s.split(" − ").map(lu); return [...(b === undefined ? [] : [`${s} = ${a < b ? `−${b - a}` : a - b}`]), T("La valeur absolue est la distance à zéro : elle n'a jamais de signe moins.")]; },
  "Quelle distance y a-t-il entre {a} et {b} sur la droite des nombres ?": (x, { a, b }) => { const [u, w] = [lu(a), lu(b)].sort((p, q) => p - q); return w > 0 ? [T("Va d'abord jusqu'à zéro, puis continue."), plus(-u, w)] : [T("Les deux nombres sont du même côté de zéro. Compare leurs distances à zéro."), moins(-u, -w)]; },
  "Combien de nombres entiers, négatifs compris, ont une valeur absolue plus petite que {n} ?": (x, { n }) => [T("Ils vont de −{k} à {k}. N'oublie pas zéro.", { k: n - 1 }), `${n - 1} + 1 + ${n - 1} = ${2 * n - 1}`],
  "Deux nombres sont à la même distance de {a}. Cette distance est {n}. Quel est le plus grand des deux ?": (x, { a, n }) => [T("L'un est plus bas, l'autre est plus haut. Pour le plus grand, additionne."), plus(a, n)],
  "Combien vaut {n}! ?": (x, { n }) => [T("Multiplie tous les nombres de {n} jusqu'à 1.", { n }), detail(n)],
  "De combien de façons peux-tu ranger {n} livres différents sur une étagère ?": (x, { n }) => [T("Pour la première place, il y a {n} choix. À chaque place suivante, il reste un choix de moins.", { n }), detail(n)],
  "{n}! = {a}. Combien vaut {m}! ?": (x, { n, a, m: k }) => [T("Il manque une seule multiplication, par {k}.", { k }), fois(a, k)],
  "Combien vaut {a}! ÷ {b}! ?": (x, { a, b }) => [T("Les nombres de {b} à 1 sont des deux côtés du signe ÷ : ils se simplifient. Il ne reste que le début.", { b }), `${Array.from({ length: a - b }, (_, k) => a - k).join(" × ")} = ${factorielle(a) / factorielle(b)}`],
  "{n} personnes se mettent en file. L'une d'elles doit rester la première. Combien d'ordres sont possibles ?": (x, { n }) => [T("La première place est déjà prise. Il reste {k} personnes à ranger.", { k: n - 1 }), detail(n - 1)],
  "Une ligne du triangle de Pascal est : {l}. Voici la suivante : {x}. Quel nombre remplace □ ?": (ex, { l, x }) => { const k = x.split(", ").indexOf("□"), t = nombres(l); return [DESSUS, plus(t[k - 1], t[k])]; },
  "Dans le triangle de Pascal, {a} et {b} sont côte à côte. Quel nombre est écrit juste en dessous, entre les deux ?": (x, { a, b }) => [DESSUS, plus(a, b)],
  "Une ligne du triangle de Pascal est : {l}. Quel est le total de cette ligne ?": (x, { l }) => [T("Le total double à chaque ligne : 1, 2, 4, 8, 16…"), `${nombres(l).join(" + ")} = ${nombres(l).reduce((a, b) => a + b)}`],
  "Tu choisis {k} fruits différents parmi {n}. L'ordre ne compte pas. Combien de choix sont possibles ?": (x, { k, n }) => [T("Prends la ligne du triangle de Pascal qui commence par 1, {n} : {l}.", { n, l: lignePascal(n).join(", ") }), k === 2 ? T("Pour deux objets, c'est le troisième nombre de la ligne.") : T("Pour trois objets, c'est le quatrième nombre de la ligne."), k === 2 ? `${n} × ${n - 1} ÷ 2 = ${x.reponse}` : `${n} × ${n - 1} × ${n - 2} ÷ 6 = ${x.reponse}`],
  // Droites et cercles
  "Deux droites parallèles sont coupées par une troisième. Un des angles mesure {a}°. Combien de degrés mesure l'angle placé au même endroit, sur l'autre parallèle ?": () => [MEMES],
  "Deux droites parallèles sont coupées par une troisième. Entre les parallèles, d'un même côté de la troisième, il y a deux angles. L'un mesure {a}°. Combien de degrés mesure l'autre ?": (x, { a }) => [VOISINS, moins(180, a)],
  "Dans un parallélogramme, un angle mesure {a}°. Combien de degrés mesure l'angle voisin ?": (x, { a }) => [T("Les côtés opposés d'un parallélogramme sont parallèles : deux angles voisins font 180° ensemble."), moins(180, a)],
  "Dans un parallélogramme, un angle mesure {a}°. Combien de degrés mesure l'angle opposé ?": () => [T("Dans un parallélogramme, deux angles opposés sont égaux.")],
  "Dans un triangle, on trace une droite parallèle à la base. Elle forme en haut un petit triangle. L'angle du sommet mesure {s}° et l'angle de la base, à gauche, {g}°. Combien de degrés mesure l'angle du petit triangle, à droite ?": (x, { s, g }) => [T("Le petit triangle a les mêmes angles que le grand, car sa base est parallèle à l'autre."), `180 − ${s} − ${g} = ${180 - s - g}`],
  "Un angle a sa pointe au centre d'un cercle et mesure {a}°. Un autre a sa pointe sur le cercle et découpe le même arc. Combien de degrés mesure-t-il ?": (x, { a }) => [DOUBLE, divise(a, 2)],
  "Un angle a sa pointe sur un cercle et mesure {a}°. Un autre a sa pointe au centre et découpe le même arc. Combien de degrés mesure-t-il ?": (x, { a }) => [DOUBLE, fois(a, 2)],
  "Un triangle a ses trois sommets sur un cercle, et un de ses côtés est un diamètre. Un de ses angles mesure {a}°. Combien de degrés mesure le plus petit des deux autres ?": (x, { a }) => [T("L'angle en face du diamètre est toujours droit. Les deux autres font donc 90° ensemble."), moins(90, a)],
  "Deux angles ont leur pointe sur un cercle et découpent le même arc. Le premier mesure {a}°. Combien de degrés mesure le second ?": () => [T("Tous les angles qui ont leur pointe sur le cercle et qui découpent le même arc sont égaux.")],
  // Avant de payer
  "Un mur mesure {a} m sur {b} m. Un pot de peinture couvre {c} m². Combien de pots dois-tu acheter ?": (x, { a, b, c }) => [PEINTURE, fois(a, b), T("{n} pots couvrent {s} m² : c'est assez. Avec un pot de moins, il manquerait de la peinture.", { n: x.reponse, s: x.reponse * c })],
  "Un plancher mesure {a} cm sur {b} cm. Tu le couvres de carreaux carrés de {c} cm de côté. Combien de carreaux te faut-il ?": (x, { a, b, c }) => [T("Compte les carreaux dans la longueur, puis dans la largeur."), divise(a, c), divise(b, c), fois(a / c, b / c)],
  "Tu poses une bordure tout autour d'une pièce de {a} m sur {b} m, sauf devant une porte large de {d} m. Combien de mètres de bordure te faut-il ?": (x, { a, b, d }) => [T("Calcule le tour de la pièce, puis enlève la porte."), `2 × (${a} + ${b}) = ${2 * (a + b)}`, moins(2 * (a + b), d)],
  "Un mur de {a} m sur {b} m a une fenêtre de {s} m². Combien de mètres carrés dois-tu peindre, sans la fenêtre ?": (x, { a, b, s }) => [PEINTURE, fois(a, b), moins(a * b, s)],
  "Un taxi demande {a} $ au départ, puis {b} $ par kilomètre. Combien de dollars coûte un trajet de {n} km ?": (x, { a, b, n }) => [PARTIES, fois(b, n), plus(b * n, a)],
  "Un taxi demande {a} $ au départ, puis {b} $ par kilomètre. Un trajet a coûté {t} $. Combien de kilomètres fait ce trajet ?": (x, { a, b, t }) => [T("Enlève la partie fixe, puis divise par le prix d'un kilomètre."), moins(t, a), divise(t - a, b)],
  "Le gym A demande {a} $ d'inscription, puis {b} $ par mois. Le gym B demande {c} $ par mois, sans inscription. Au bout de combien de mois ont-ils coûté le même prix ?": (x, { a, b, c }) => [T("Chaque mois, le gym B coûte un peu plus. Cherche quand ce surplus atteint le prix de l'inscription."), moins(c, b), divise(a, c - b)],
  "Louer le vélo A coûte {a} $, plus {b} $ par heure. Le vélo B coûte {c} $ par heure. Lequel est le moins cher pour {n} heures ?": (x, { a, b, c, n }) => [T("Calcule le prix de chaque vélo, puis compare."), `A : ${a} + ${b} × ${n} = ${a + b * n}`, `B : ${c} × ${n} = ${c * n}`],
  // Résumer des nombres
  "Ton examen compte pour {p} % de la note finale et ton travail pour {q} %. Tu as {a} à l'examen et {b} au travail. Quelle est ta note finale ?": (x, { p, q, a, b }) => [POIDS, `(${p} × ${a} + ${q} × ${b}) ÷ 100 = ${x.reponse}`],
  "Un examen compte autant que {k} devoirs. Tu as {a} à l'examen et {b} à ton seul devoir. Quelle est ta moyenne ?": (x, { k, a, b }) => [POIDS, plus(k, 1), `(${k} × ${a} + ${b}) ÷ ${k + 1} = ${x.reponse}`],
  "{n} personnes ont {a} ans et {m} personnes ont {b} ans. Quel est leur âge moyen ?": (x, { n, a, m: k, b }) => [T("Additionne les âges de tout le monde, puis divise par le nombre de personnes."), plus(n, k), `(${n} × ${a} + ${k} × ${b}) ÷ ${n + k} = ${x.reponse}`],
  "La moyenne de ces nombres est {m} : {l}. Quel est leur écart moyen à cette moyenne ?": (x, { l }) => desEcarts(nombres(l)),
  "Voici des nombres : {l}. Quel est leur écart moyen à la moyenne ?": (x, { l }) => [T("Calcule d'abord la moyenne."), moyenneDe(nombres(l)), ...desEcarts(nombres(l))],
  "Ces listes ont toutes la même moyenne : {m}. Dans laquelle les nombres en sont-ils les plus proches ?": (x) => [T("Calcule l'écart moyen de chaque liste et garde le plus petit."), ...x.options.map((l) => T("{l} : écart moyen {n}.", { l, n: ecartMoyen(nombres(l)) }))],
  // Des points et des routes
  "Voici les routes entre des villes : {l}. Combien de routes touchent la ville {x} ?": (ex, { l, x }) => [routesDe(l, x)],
  "Voici les routes entre des villes : {l}. Combien de routes prends-tu, au minimum, pour aller de {x} à {y} ?": (ex, { l, x, y }) => [T("Un des chemins les plus courts : {l}.", { l: cheminVilles(lireRoutes(l), x, y).join(" → ") }), T("Compte les routes, pas les villes.")],
  "{n} villes n'ont encore aucune route. Combien de routes faut-il, au minimum, pour pouvoir aller de chaque ville à toutes les autres ?": (x, { n }) => [T("La première route relie deux villes. Ensuite, chaque route peut ajouter une seule ville."), moins(n, 1)],
  "Voici les routes entre des villes : {l}. Peux-tu faire un voyage qui passe par chaque route une fois, et une seule ?": (x, { l }) => { const i = impaires(lireRoutes(l)); return [i.length ? T("Villes touchées par un nombre impair de routes : {l}.", { l: i.join(", ") }) : T("Chaque ville est touchée par un nombre pair de routes."), T("Le voyage est possible s'il y a zéro ou deux villes touchées par un nombre impair de routes, jamais plus. S'il y en a deux, on part de l'une et on arrive à l'autre.")]; },
};
