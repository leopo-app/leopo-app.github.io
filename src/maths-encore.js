// Restes, puissances, énigmes à compter, vie de tous les jours et tirages : la sixième partie du cours de maths. Mêmes règles que maths.js.
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { arrondi, f, nombre, pgcd } from "./maths-base.js";

const resous = { consigne: T("Résous le problème") }, probleme = (question, r) => nombre(question, r, resous), dire = (consigne, r) => nombre(null, r, { consigne });

/* ---------- Restes et puissances ---------- */

function restes(h, niveau, i) {
  const k = entre(h, 3, 6 + niveau * 2), q = entre(h, 3, 8 + niveau * 4), r = entre(h, 1, k - 1), n = k * q + r;
  if (i % 4 === 0) return probleme(T("{n} personnes voyagent dans des voitures de {k} places. Combien de voitures faut-il au moins ?", { n, k }), q + 1);
  if (i % 4 === 1) return probleme(T("On met {k} muffins par boîte. Avec {n} muffins, combien de boîtes pleines peut-on faire ?", { k, n }), q);
  if (i % 4 === 2) return probleme(T("On range {n} livres par piles de {k}. Combien de livres reste-t-il à la fin ?", { n, k }), r);
  return dire(T("Quel est le plus petit nombre à ajouter à {n} pour pouvoir le diviser exactement par {k} ?", { n, k }), k - r);
}
/** « 2⁷ » : une puissance écrite en caractères. */
export const puissance = (b, n) => `${b}${[...String(n)].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("")}`;
function reglesPuissances(h, niveau, i) {
  const b = tirer(h, [2, 3, 5, 10, 7, 4].slice(0, 4 + Math.min(2, niveau))), m = entre(h, 2, 4 + niveau), n = entre(h, 2, 4 + niveau), consigne = T("Écris le résultat comme une puissance de {b}. Quel est l'exposant ?", { b });
  if (i % 4 === 0) return nombre([puissance(b, m), "×", puissance(b, n)], m + n, { consigne });
  if (i % 4 === 1) return nombre([puissance(b, m + n), "÷", puissance(b, n)], m, { consigne });
  if (i % 4 === 2) return nombre([`(${puissance(b, m)})${puissance("", n)}`], m * n, { consigne });
  return m + n === m * n ? null : qcm(h, { consigne: T("Quelle écriture est égale à {x} ?", { x: `${puissance(b, m)} × ${puissance(b, n)}` }), bonne: puissance(b, m + n), leurres: [puissance(b, m * n), puissance(b * 2, m + n), puissance(b, m + n + 1), puissance(b * b, m + n)] });
}

/* ---------- Énigmes à compter ---------- */

function intervalles(h, niveau, i) {
  const d = entre(h, 2, 6 + niveau * 2), k = entre(h, 4, 9 + niveau * 4), a = d * k;
  if (i % 4 === 0) return probleme(T("Une clôture droite mesure {a} m. Il y a un poteau tous les {d} m, et un à chaque bout. Combien de poteaux y a-t-il ?", { a, d }), k + 1);
  if (i % 4 === 1) return probleme(T("On coupe une corde tendue en {n} morceaux. Combien de coups de ciseaux faut-il ?", { n: k }), k - 1);
  if (i % 4 === 2) return probleme(T("Le tour d'un étang mesure {a} m. On plante un arbre tous les {d} m. Combien d'arbres plante-t-on ?", { a, d }), k);
  return probleme(T("{n} lampadaires sont en ligne droite, à {d} m l'un de l'autre. Combien de mètres y a-t-il du premier au dernier ?", { n: k, d }), (k - 1) * d);
}
function deuxNombres(h, niveau, i) {
  const y = entre(h, 2, 7 + niveau * 4), x = y + entre(h, 2, 6 + niveau * 3);
  if (i % 4 === 0) return dire(T("La somme de deux nombres est {s} et leur différence est {d}. Quel est le plus grand ?", { s: x + y, d: x - y }), x);
  if (i % 4 === 1) return dire(T("La somme de deux nombres est {s} et leur différence est {d}. Quel est le plus petit ?", { s: x + y, d: x - y }), y);
  if (i % 4 === 2) return dire(T("La somme de deux nombres entiers est {s} et leur produit est {p}. Quel est le plus grand ?", { s: x + y, p: x * y }), x);
  const a = entre(h, 3, 12 + niveau * 10);
  return dire(T("Trois nombres entiers qui se suivent font {s} ensemble. Quel est le plus petit ?", { s: 3 * a + 3 }), a);
}
function tournois(h, niveau, i) {
  const n = entre(h, 4, 7 + niveau * 2);
  if (i % 4 === 0) return probleme(T("Dans un tournoi de {n} équipes, chacune joue une fois contre chaque autre. Combien de matchs y a-t-il ?", { n }), (n * (n - 1)) / 2);
  if (i % 4 === 1) return probleme(T("Dans une ligue de {n} équipes, chacune joue deux fois contre chaque autre. Combien de matchs y a-t-il ?", { n }), n * (n - 1));
  if (i % 4 === 2) { const m = tirer(h, niveau ? [8, 16, 32, 64, 12, 20, 24] : [4, 8, 16, 32]); return probleme(T("Dans un tournoi de {n} équipes, l'équipe qui perd un match est éliminée. Il n'y a pas de match nul. Combien de matchs faut-il pour qu'il reste une seule équipe ?", { n: m }), m - 1); }
  const a = entre(h, 2, 9 + niveau * 3), b = entre(h, 2, 6 + niveau);
  return probleme(T("Une victoire donne 3 points et un match nul en donne 1. Une équipe a {a} victoires et {b} matchs nuls. Combien de points a-t-elle ?", { a, b }), a * 3 + b);
}

/* ---------- À la maison et en voyage ---------- */

function aireBoite(h, niveau, i) {
  const a = entre(h, 3, 7 + niveau * 2), b = entre(h, 2, 5 + niveau), c = entre(h, 2, 4 + niveau);
  if (i % 4 === 0) return probleme(T("Chaque arête d'un cube mesure {a} cm. Combien de centimètres carrés font toutes ses faces ensemble ?", { a }), 6 * a * a);
  if (i % 4 === 1) return probleme(T("Une boîte fermée mesure {a} cm sur {b} cm sur {c} cm. Combien de centimètres carrés font toutes ses faces ensemble ?", { a, b, c }), 2 * (a * b + a * c + b * c));
  if (i % 4 === 2) return probleme(T("Toutes les faces d'un cube font {s} cm² ensemble. Combien de centimètres mesure une arête ?", { s: 6 * a * a }), a);
  return probleme(T("Une pièce mesure {a} m sur {b} m. Ses murs ont {c} m de haut. Combien de mètres carrés font les quatre murs ensemble ?", { a: a + 1, b: b + 1, c: 2 + (c % 2) }), 2 * (a + b + 2) * (2 + (c % 2)));
}
function pourboires(h, niveau, i) {
  const n = entre(h, 2, 9 + niveau * 3) * 10, p = tirer(h, niveau ? [5, 10, 15, 20] : [10, 20]), total = arrondi(n * (1 + p / 100));
  if (i % 4 === 0) return probleme(T("Un repas coûte {n} $. Tu ajoutes {p} % de pourboire. Combien paies-tu en tout ?", { n, p }), total);
  if (i % 4 === 1) return probleme(T("Un jeu coûte {n} $ avant les taxes. Les taxes sont de {p} %. Combien de dollars de taxes paies-tu ?", { n, p }), (n * p) / 100);
  if (i % 4 === 2) { const k = entre(h, 2, 4 + niveau); return Number.isInteger(arrondi((total * 10) / k)) ? probleme(T("Un repas coûte {n} $. On ajoute {p} % de pourboire, puis {k} personnes partagent également. Combien paie chacune ?", { n, p, k }), total / k) : null; }
  const a = tirer(h, [10, 20, 30, 50]), b = tirer(h, [10, 20]);
  return probleme(T("Un manteau coûte {n} $. Son prix baisse de {a} %, puis ce nouveau prix baisse encore de {b} %. Quel est le prix final ?", { n, a, b }), (n * (100 - a) * (100 - b)) / 10000);
}
/** « 7:05 » à partir des minutes, sur 24 heures. */
export const heure = (m) => { const x = ((m % 1440) + 1440) % 1440; return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`; };
function fuseaux(h, niveau, i) {
  const n = entre(h, 2, 6 + niveau), minutes = niveau ? tirer(h, [0, 15, 30, 45]) : 0, choix = (consigne, r, faux) => qcm(h, { consigne, bonne: heure(r), leurres: melanger(h, [...faux, r + 60, r - 60, r + 120]).map(heure) });
  // Au début, on ne passe pas minuit.
  if (i % 4 === 0) { const a = (niveau ? entre(h, 6, 22) : entre(h, 6, 16)) * 60 + minutes; return choix(T("Il est {a} chez toi. L'horloge de ta cousine a {n} heures d'avance. Quelle heure est-il chez elle ?", { a: heure(a), n }), a + n * 60, [a - n * 60]); }
  if (i % 4 === 1) { const a = (niveau ? entre(h, 2, 20) : entre(h, 8, 20)) * 60 + minutes; return choix(T("Il est {a} chez toi. L'horloge de ta cousine a {n} heures de retard. Quelle heure est-il chez elle ?", { a: heure(a), n }), a - n * 60, [a + n * 60]); }
  if (i % 4 === 2) { const k = entre(h, 2, 3 + niveau), a = entre(h, 6, niveau ? 20 : 12) * 60 + minutes; return choix(T("Un avion part à {a} et vole {n} heures. À l'arrivée, les horloges ont {k} heures d'avance sur la ville de départ. Quelle heure indiquent-elles ?", { a: heure(a), n, k }), a + (n + k) * 60, [a + n * 60, a + (n - k) * 60]); }
  const a = entre(h, 5, 22 - n) * 60 + minutes;
  return probleme(T("Le même jour, il est {a} chez toi et {b} chez ta cousine. Combien d'heures d'écart y a-t-il ?", { a: heure(a), b: heure(a + n * 60) }), n);
}
function travail(h, niveau, i) {
  const a = entre(h, 2, 5 + niveau), b = entre(h, 2, 6 + niveau * 2), k = entre(h, 2, 5 + niveau);
  if (i % 4 === 1) return probleme(T("Deux robinets versent {a} L et {b} L par minute dans le même bac de {n} L. En combien de minutes le remplissent-ils ensemble ?", { a: a + 1, b, n: (a + 1 + b) * k }), k);
  if (a === b) return null;
  if (i % 4 === 2) return probleme(T("{a} machines font {n} jouets par heure. Combien de jouets par heure font {b} machines pareilles ?", { a, n: a * k * 5, b }), b * k * 5);
  const t = (b * k) / pgcd(a, b); // a × t se divise exactement par b
  if (t > 40) return null;
  if (i % 4 === 0) return probleme(T("{a} personnes peignent une clôture en {t} heures. À la même vitesse, combien d'heures faut-il à {b} personnes ?", { a, t, b }), (a * t) / b);
  return probleme(T("Un sac de croquettes nourrit {a} chiens pendant {t} jours. Combien de jours nourrit-il {b} chiens qui mangent autant ?", { a, t, b }), (a * t) / b);
}

/* ---------- Le hasard ---------- */

const simple = (a, b) => { const g = pgcd(a, b); return f(a / g, b / g); };
function tirages(h, niveau, i) {
  const a = entre(h, 3, 5 + niveau), b = entre(h, 2, 5 + niveau), n = a + b, fraction = (consigne, x, y, faux) => qcm(h, { consigne, bonne: simple(x, y), leurres: melanger(h, faux.filter(([p, q]) => p > 0 && p < q).map(([p, q]) => simple(p, q))) });
  if (i % 4 === 0) return fraction(T("Un sac contient {a} billes violettes et {b} jaunes. Tu prends une bille violette et tu la gardes. Quelle est la chance que la suivante soit violette ?", { a, b }), a - 1, n - 1, [[a, n], [a, n - 1], [a - 1, n], [b, n - 1]]);
  if (i % 4 === 1) return fraction(T("Un sac contient {a} billes violettes et {b} jaunes. Tu en prends deux, sans remettre la première. Quelle est la chance qu'elles soient toutes les deux violettes ?", { a, b }), a * (a - 1), n * (n - 1), [[a * a, n * n], [a, n], [a - 1, n - 1], [2, n]]);
  if (i % 4 === 2) return fraction(T("Un sac contient {a} billes violettes et {b} jaunes. Tu en prends une, tu la remets, puis tu en prends une autre. Quelle est la chance de voir deux fois une violette ?", { a, b }), a * a, n * n, [[a * (a - 1), n * (n - 1)], [a, n], [b * b, n * n], [2 * a, n * n]]);
  const k = entre(h, 2, 3 + Math.min(2, niveau)), c = 2 ** k;
  return fraction(T("Tu lances {n} pièces de monnaie. Quelle est la chance d'avoir au moins une fois pile ?", { n: k }), c - 1, c, [[1, c], [1, 2], [1, k], [k, c], [c - 2, c], [k - 1, k]]);
}

export const SECTIONS_ENCORE = [
  ["Restes et exposants", [
    ["restes", "Que faire du reste ?", "Selon la question, on oublie le reste, on le donne comme réponse, ou il faut une boîte de plus.", restes],
    ["regles-puissances", "Calculer avec les exposants", "2³ × 2⁴, c'est trois 2, puis encore quatre 2, tous multipliés : 2⁷. Pour multiplier deux puissances du même nombre, additionne les exposants.", reglesPuissances],
  ]],
  ["Énigmes à compter", [
    ["poteaux", "Poteaux et espaces", "Sur une ligne droite avec un poteau à chaque bout, il y a toujours un poteau de plus que d'espaces. Autour d'un cercle, il y en a autant.", intervalles],
    ["deux-nombres", "Trouver deux nombres", "Enlève la différence de la somme : il reste deux fois le plus petit nombre.", deuxNombres],
    ["tournois", "Compter les matchs", "Un match réunit deux équipes. Si tu comptes les matchs de chacune, chaque match est compté deux fois.", tournois],
  ]],
  ["À la maison et en voyage", [
    ["aire-boite", "Emballer une boîte", "Une boîte a six faces, pareilles deux par deux. Calcule l'aire de trois faces différentes, additionne, puis multiplie par 2.", aireBoite],
    ["pourboires", "Taxes, pourboires et rabais", "Pour trouver 10 %, divise par 10. Le double de 10 % donne 20 %, et la moitié de 10 % donne 5 %.", pourboires],
    ["fuseaux", "L'heure ailleurs", "S'il est plus tard là-bas, ajoute les heures. S'il est plus tôt, enlève-les. Après 23:59, on recommence à 0:00.", fuseaux],
    ["travail-partage", "Travailler à plusieurs", "Deux fois plus de personnes à la même vitesse font le travail en deux fois moins de temps.", travail],
  ]],
  ["Tirer au hasard", [
    ["tirages", "Deux tirages de suite", "Si tu gardes la première bille, il en reste une de moins dans le sac : la chance change au deuxième tirage.", tirages],
  ]],
];
