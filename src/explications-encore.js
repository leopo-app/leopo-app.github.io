// Pourquoi cette réponse ? Les explications des unités de maths-encore.js.
import { T } from "./outils.js";
import { arrondi } from "./maths-base.js";
import { heure, puissance } from "./maths-encore.js";

const m = (n) => String(arrondi(n)), op = (a, signe, b, r) => `${m(a)} ${signe} ${m(b)} = ${m(r)}`;
const plus = (a, b) => op(a, "+", b, a + b), moins = (a, b) => op(a, "−", b, a - b), fois = (a, b) => op(a, "×", b, a * b), divise = (a, b) => op(a, "÷", b, a / b);

const division = (n, k) => T("{n} ÷ {k} donne {q}, et il reste {r}.", { n, k, q: Math.floor(n / k), r: n % k });
const minutes = (x) => { const [a, b] = x.split(":").map(Number); return a * 60 + b; };
/** Après un ajout ou un retrait d'heures : faut-il passer minuit ? */
const minuit = (r) => (r >= 1440 ? [T("On a passé minuit : enlève 24 heures.")] : r < 0 ? [T("On recule avant minuit : ajoute 24 heures.")] : []);
const decaler = (a, n, signe) => [...minuit(minutes(a) + signe * n * 60), `${a} ${signe > 0 ? "+" : "−"} ${n} h → ${heure(minutes(a) + signe * n * 60)}`];
const TOTAL = T("Trouve d'abord le travail total."), POURCENT = (n, p) => `${n} × ${p} ÷ 100 = ${m((n * p) / 100)}`;
/** « 3/8 × 2/7 = 6/56 », puis la fraction simplifiée si elle change. */
const produit = (a, b, c, d, { f: [x, y] }) => [`${a}/${b} × ${c}/${d} = ${a * c}/${b * d}`, ...(x === a * c ? [] : [`${a * c}/${b * d} = ${x}/${y}`])];
const reduite = (a, b, { f: [x, y] }) => (x === a ? [] : [`${a}/${b} = ${x}/${y}`]);
const FACES = T("Un cube a 6 faces, toutes pareilles.");

export const ENCORE = {
  // Restes et exposants
  "{n} personnes voyagent dans des voitures de {k} places. Combien de voitures faut-il au moins ?": (x, { n, k }) => [division(n, k), T("Les personnes qui restent ont besoin d'une voiture de plus."), plus(Math.floor(n / k), 1)],
  "On met {k} muffins par boîte. Avec {n} muffins, combien de boîtes pleines peut-on faire ?": (x, { n, k }) => [division(n, k), T("Le reste ne remplit pas une boîte : on ne le compte pas."), divise(n - (n % k), k)],
  "On range {n} livres par piles de {k}. Combien de livres reste-t-il à la fin ?": (x, { n, k }) => [division(n, k), T("C'est le reste qu'on demande."), fois(Math.floor(n / k), k), moins(n, n - (n % k))],
  "Quel est le plus petit nombre à ajouter à {n} pour pouvoir le diviser exactement par {k} ?": (x, { n, k }) => [division(n, k), T("Il manque de quoi finir un groupe de {k}.", { k }), moins(k, n % k)],
  "Écris le résultat comme une puissance de {b}. Quel est l'exposant ?": ({ question: q, reponse }, { b }) => {
    const nombres = (s) => Number([...s].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).filter((n) => n >= 0).join("")), [u, signe, v] = q;
    if (signe === "×") return [T("Pour multiplier deux puissances du même nombre, additionne les exposants."), plus(nombres(u), nombres(v))];
    if (signe === "÷") return [T("Pour diviser deux puissances du même nombre, soustrais les exposants."), moins(nombres(u), nombres(v))];
    const [dedans, dehors] = u.slice(1).split(")"), a = nombres(dedans), n = nombres(dehors);
    return [T("On multiplie {x} par lui-même : il apparaît {n} fois.", { x: puissance(b, a), n }), fois(a, n)];
  },
  "Quelle écriture est égale à {x} ?": (x, v) => { const [a, b] = v.x.split(" × ").map((s) => Number([...s].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).filter((n) => n >= 0).join(""))); return [T("Le nombre du bas ne change pas. Additionne les exposants."), plus(a, b), `${v.x} = ${x.attendu}`]; },
  // Énigmes à compter
  "Une clôture droite mesure {a} m. Il y a un poteau tous les {d} m, et un à chaque bout. Combien de poteaux y a-t-il ?": (x, { a, d }) => [T("Compte les espaces, puis ajoute 1 : il y a un poteau à chaque bout."), divise(a, d), plus(a / d, 1)],
  "On coupe une corde tendue en {n} morceaux. Combien de coups de ciseaux faut-il ?": (x, { n }) => [T("Le premier coup donne déjà deux morceaux. Chaque coup de plus en ajoute un."), moins(n, 1)],
  "Le tour d'un étang mesure {a} m. On plante un arbre tous les {d} m. Combien d'arbres plante-t-on ?": (x, { a, d }) => [T("En faisant le tour, on revient au premier arbre : il y a autant d'arbres que d'espaces."), divise(a, d)],
  "{n} lampadaires sont en ligne droite, à {d} m l'un de l'autre. Combien de mètres y a-t-il du premier au dernier ?": (x, { n, d }) => [T("Il y a un espace de moins que de lampadaires."), moins(n, 1), fois(n - 1, d)],
  "La somme de deux nombres est {s} et leur différence est {d}. Quel est le plus grand ?": (x, { s, d }) => [T("Ajoute la différence à la somme : tu obtiens deux fois le plus grand."), plus(s, d), divise(s + d, 2)],
  "La somme de deux nombres est {s} et leur différence est {d}. Quel est le plus petit ?": (x, { s, d }) => [T("Enlève la différence de la somme : il reste deux fois le plus petit."), moins(s, d), divise(s - d, 2)],
  "La somme de deux nombres entiers est {s} et leur produit est {p}. Quel est le plus grand ?": (x, { s, p }) => [T("Cherche deux nombres dont le produit est {p}, puis vérifie leur somme.", { p }), fois(x.reponse, p / x.reponse), plus(x.reponse, s - x.reponse)],
  "Trois nombres entiers qui se suivent font {s} ensemble. Quel est le plus petit ?": (x, { s }) => [T("Le nombre du milieu est le tiers du total. Le plus petit vient juste avant."), divise(s, 3), moins(s / 3, 1)],
  "Dans un tournoi de {n} équipes, chacune joue une fois contre chaque autre. Combien de matchs y a-t-il ?": (x, { n }) => [T("Chaque équipe joue contre toutes les autres."), moins(n, 1), T("Chaque match est alors compté deux fois : divise par 2."), `${n} × ${n - 1} ÷ 2 = ${(n * (n - 1)) / 2}`],
  "Dans une ligue de {n} équipes, chacune joue deux fois contre chaque autre. Combien de matchs y a-t-il ?": (x, { n }) => [T("Avec un seul match entre deux équipes :"), `${n} × ${n - 1} ÷ 2 = ${(n * (n - 1)) / 2}`, T("Ici, elles se rencontrent deux fois."), fois((n * (n - 1)) / 2, 2)],
  "Dans un tournoi de {n} équipes, l'équipe qui perd un match est éliminée. Il n'y a pas de match nul. Combien de matchs faut-il pour qu'il reste une seule équipe ?": (x, { n }) => [T("Chaque match élimine une équipe, et toutes sauf une doivent être éliminées."), moins(n, 1)],
  "Une victoire donne 3 points et un match nul en donne 1. Une équipe a {a} victoires et {b} matchs nuls. Combien de points a-t-elle ?": (x, { a, b }) => [T("Compte d'abord les points des victoires, puis ajoute ceux des matchs nuls."), fois(a, 3), plus(a * 3, b)],
  // À la maison et en voyage
  "Chaque arête d'un cube mesure {a} cm. Combien de centimètres carrés font toutes ses faces ensemble ?": (x, { a }) => [FACES, fois(a, a), fois(a * a, 6)],
  "Une boîte fermée mesure {a} cm sur {b} cm sur {c} cm. Combien de centimètres carrés font toutes ses faces ensemble ?": (x, { a, b, c }) => [T("Calcule trois faces différentes, additionne-les, puis multiplie par 2."), `${a} × ${b} + ${a} × ${c} + ${b} × ${c} = ${a * b + a * c + b * c}`, fois(a * b + a * c + b * c, 2)],
  "Toutes les faces d'un cube font {s} cm² ensemble. Combien de centimètres mesure une arête ?": (x, { s }) => [FACES, divise(s, 6), T("Cherche le nombre qui, multiplié par lui-même, donne l'aire d'une face."), fois(x.reponse, x.reponse)],
  "Une pièce mesure {a} m sur {b} m. Ses murs ont {c} m de haut. Combien de mètres carrés font les quatre murs ensemble ?": (x, { a, b, c }) => [T("Fais le tour de la pièce, puis multiplie par la hauteur."), `2 × (${a} + ${b}) = ${2 * (a + b)}`, fois(2 * (a + b), c)],
  "Un repas coûte {n} $. Tu ajoutes {p} % de pourboire. Combien paies-tu en tout ?": (x, { n, p }) => [T("Calcule le pourboire, puis ajoute-le au prix."), POURCENT(n, p), plus(n, (n * p) / 100)],
  "Un jeu coûte {n} $ avant les taxes. Les taxes sont de {p} %. Combien de dollars de taxes paies-tu ?": (x, { n, p }) => [T("On demande seulement les taxes, pas le prix total."), POURCENT(n, p)],
  "Un repas coûte {n} $. On ajoute {p} % de pourboire, puis {k} personnes partagent également. Combien paie chacune ?": (x, { n, p, k }) => [T("Calcule d'abord le total avec le pourboire."), POURCENT(n, p), plus(n, (n * p) / 100), divise(n * (1 + p / 100), k)],
  "Un manteau coûte {n} $. Son prix baisse de {a} %, puis ce nouveau prix baisse encore de {b} %. Quel est le prix final ?": (x, { n, a, b }) => { const r = (n * (100 - a)) / 100; return [T("Le deuxième rabais se calcule sur le nouveau prix, pas sur le prix de départ."), `${n} × ${100 - a} ÷ 100 = ${m(r)}`, `${m(r)} × ${100 - b} ÷ 100 = ${m((r * (100 - b)) / 100)}`]; },
  "Il est {a} chez toi. L'horloge de ta cousine a {n} heures d'avance. Quelle heure est-il chez elle ?": (x, { a, n }) => [T("Elle a de l'avance : ajoute les heures."), ...decaler(a, n, 1)],
  "Il est {a} chez toi. L'horloge de ta cousine a {n} heures de retard. Quelle heure est-il chez elle ?": (x, { a, n }) => [T("Elle a du retard : enlève les heures."), ...decaler(a, n, -1)],
  "Un avion part à {a} et vole {n} heures. À l'arrivée, les horloges ont {k} heures d'avance sur la ville de départ. Quelle heure indiquent-elles ?": (x, { a, n, k }) => [T("Ajoute la durée du vol, puis l'avance des horloges."), plus(n, k), ...decaler(a, n + k, 1)],
  "Le même jour, il est {a} chez toi et {b} chez ta cousine. Combien d'heures d'écart y a-t-il ?": (x, { a, b }) => [T("Les minutes sont les mêmes : compare seulement les heures."), moins(Math.floor(minutes(b) / 60), Math.floor(minutes(a) / 60))],
  "Deux robinets versent {a} L et {b} L par minute dans le même bac de {n} L. En combien de minutes le remplissent-ils ensemble ?": (x, { a, b, n }) => [T("Additionne ce qu'ils versent en une minute."), plus(a, b), divise(n, a + b)],
  "{a} machines font {n} jouets par heure. Combien de jouets par heure font {b} machines pareilles ?": (x, { a, n, b }) => [T("Trouve ce que fait une seule machine."), divise(n, a), fois(n / a, b)],
  "{a} personnes peignent une clôture en {t} heures. À la même vitesse, combien d'heures faut-il à {b} personnes ?": (x, { a, t, b }) => [TOTAL, fois(a, t), T("Partage-le ensuite entre les personnes."), divise(a * t, b)],
  "Un sac de croquettes nourrit {a} chiens pendant {t} jours. Combien de jours nourrit-il {b} chiens qui mangent autant ?": (x, { a, t, b }) => [T("Compte les portions du sac : une par chien et par jour."), fois(a, t), divise(a * t, b)],
  // Le hasard
  "Un sac contient {a} billes violettes et {b} jaunes. Tu prends une bille violette et tu la gardes. Quelle est la chance que la suivante soit violette ?": (x, { a, b }) => [T("Il reste une bille violette de moins, et une bille de moins en tout."), `${a - 1}/${a + b - 1}`, ...reduite(a - 1, a + b - 1, x.attendu)],
  "Un sac contient {a} billes violettes et {b} jaunes. Tu en prends deux, sans remettre la première. Quelle est la chance qu'elles soient toutes les deux violettes ?": (x, { a, b }) => [T("Multiplie la chance du premier tirage par celle du deuxième, avec une bille violette de moins."), ...produit(a, a + b, a - 1, a + b - 1, x.attendu)],
  "Un sac contient {a} billes violettes et {b} jaunes. Tu en prends une, tu la remets, puis tu en prends une autre. Quelle est la chance de voir deux fois une violette ?": (x, { a, b }) => [T("La bille est remise : la chance est la même les deux fois. Multiplie-les."), ...produit(a, a + b, a, a + b, x.attendu)],
  "Tu lances {n} pièces de monnaie. Quelle est la chance d'avoir au moins une fois pile ?": (x, { n }) => [T("Un seul cas ne convient pas : toutes les pièces sur face."), T("Nombre de cas possibles : {n}.", { n: 2 ** n }), `1 − 1/${2 ** n} = ${2 ** n - 1}/${2 ** n}`],
};
