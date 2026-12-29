// Pourquoi cette réponse ? Les explications des unités de maths-extra.js.
import { T } from "./outils.js";
import { arrondi } from "./maths-base.js";
import { sommeChiffres } from "./maths-extra.js";

const m = (n) => String(arrondi(n)), op = (a, signe, b, r) => `${m(a)} ${signe} ${m(b)} = ${m(r)}`;
const plus = (a, b) => op(a, "+", b, a + b), moins = (a, b) => op(a, "−", b, a - b), fois = (a, b) => op(a, "×", b, a * b), divise = (a, b) => op(a, "÷", b, a / b);

const chiffres = (n) => `${[...String(n)].filter((c) => /\d/.test(c)).join(" + ")} = ${sommeChiffres([...String(n)].filter((c) => /\d/.test(c)).join(""))}`;
const dernier = (n) => T("On garde le dernier chiffre : {n}.", { n: n % 10 });
/** Les derniers chiffres des puissances de 2, 3, 7 et 8, qui reviennent tous les quatre. */
const BOUCLES = { 2: [2, 4, 8, 6], 3: [3, 9, 7, 1], 7: [7, 9, 3, 1], 8: [8, 4, 2, 6] };
const EXPOSANTS = "⁰¹²³⁴⁵⁶⁷⁸⁹", CENT_KM = T("Compte les centaines de kilomètres."), AUX_CENT = (d) => divise(d, 100);
function astuce({ question: [a, , b] }) {
  if (b === 99) return [T("Multiplie par 100, puis enlève une fois le nombre."), fois(a, 100), moins(a * 100, a)];
  if (b === 101) return [T("Multiplie par 100, puis ajoute une fois le nombre."), fois(a, 100), plus(a * 100, a)];
  if (b === 25) return [T("Multiplier par 25, c'est multiplier par 100, puis diviser par 4."), divise(a, 4), fois(a / 4, 100)];
  if (a === b) { const d = (a - 5) / 10; return [T("Multiplie le nombre de dizaines par le nombre suivant, puis écris 25 à la fin."), fois(d, d + 1), `${d * (d + 1)} × 100 + 25 = ${a * a}`]; }
  const milieu = (a + b) / 2, d = (b - a) / 2;
  return [T("Les deux nombres sont à la même distance de {n}. Multiplie {n} par lui-même, puis enlève cette distance multipliée par elle-même.", { n: milieu }), fois(milieu, milieu), fois(d, d), moins(milieu * milieu, d * d)];
}
const MOYENNE = T("Partage le gain entre toutes les parties, même celles qui ne donnent rien.");

export const EXTRA = {
  // Les chiffres d'un nombre
  "Quel nombre se divise exactement par {k} ?": (x, { k }) => [
    ...(k === 4 ? [T("Un nombre se divise exactement par 4 si le nombre formé par ses deux derniers chiffres le fait aussi.")] : k === 6 ? [T("Un nombre se divise exactement par 6 s'il est pair et si la somme de ses chiffres se divise exactement par 3."), chiffres(x.attendu)] : [T("Additionne les chiffres : le total doit se diviser exactement par {k}.", { k }), chiffres(x.attendu)]),
    divise(x.attendu, k)],
  "Quel chiffre remplace □ pour que {x} se divise exactement par 9 ?": (ex, { x }) => { const s = sommeChiffres(x.replace("□", "")), but = Math.ceil(s / 9) * 9; return [T("La somme des chiffres doit se diviser exactement par 9."), ...(x.length > 2 ? [chiffres(x)] : []), moins(but, s)]; },
  "On divise {n} par 9. Quel est le reste ?": (x, { n }) => { const s = sommeChiffres(n), q = Math.floor(s / 9); return [T("La somme des chiffres donne le même reste que le nombre."), chiffres(n), ...(q ? [moins(s, q * 9)] : [])]; },
  "Combien de nombres de 1 à {n} se divisent exactement par {k} ?": (x, { n, k }) => [T("Le dernier qui convient est {n}.", { n: n - (n % k) }), divise(n - (n % k), k)],
  "Quel est le dernier chiffre de {a} × {b} ?": (x, { a, b }) => [T("Multiplie seulement les derniers chiffres."), fois(a % 10, b % 10), dernier((a % 10) * (b % 10))],
  "Quel est le dernier chiffre de {a} + {b} + {c} ?": (x, { a, b, c }) => [T("Additionne seulement les derniers chiffres."), `${a % 10} + ${b % 10} + ${c % 10} = ${(a % 10) + (b % 10) + (c % 10)}`, dernier((a % 10) + (b % 10) + (c % 10))],
  "Quel est le dernier chiffre de {x} ?": (ex, { x }) => { const n = Number([...x].map((c) => EXPOSANTS.indexOf(c)).filter((c) => c >= 0).join("")); return [T("Les derniers chiffres reviennent toujours dans cet ordre : {l}.", { l: BOUCLES[x[0]].join(", ") }), T("L'exposant est {n} : avance de {n} places dans cette liste, en recommençant au début si besoin.", { n })]; },
  "Combien de zéros y a-t-il à la fin du résultat de {a} × {b} ?": (x, { a, b }) => { const z = (n) => String(n).match(/0*$/)[0].length; return [T("Compte les zéros à la fin de chaque nombre, puis additionne."), plus(z(a), z(b))]; },
  // Calculer plus vite
  "Calcule de tête, avec une astuce": astuce,
  "Il y a {a} bactéries. Leur nombre double toutes les heures. Combien y en a-t-il après {n} heures ?": (x, { a, n }) => [T("Double le nombre à chaque heure : {l}.", { l: Array.from({ length: n + 1 }, (_, k) => a * 2 ** k).join(" → ") }), fois(a, 2 ** n)],
  "Des nénuphars couvrent deux fois plus de surface chaque jour. Le jour {n}, tout l'étang est couvert. Quel jour la moitié de l'étang était-elle couverte ?": (x, { n }) => [T("La surface double en un jour : la veille, il y en avait la moitié."), moins(n, 1)],
  "Un réservoir contient {a} L d'eau. Chaque heure, il en perd la moitié. Combien de litres reste-t-il après {n} heures ?": (x, { a, n }) => [T("Prends la moitié à chaque heure : {l}.", { l: Array.from({ length: n + 1 }, (_, k) => a / 2 ** k).join(" → ") }), divise(a, 2 ** n)],
  "Un placement de {a} $ double tous les {d} ans. Dans combien d'années vaudra-t-il {b} $ ?": (x, { a, d, b }) => { const n = Math.log2(b / a); return [T("Double jusqu'au montant voulu : {l}.", { l: Array.from({ length: n + 1 }, (_, k) => a * 2 ** k).join(" → ") }), T("Il double {n} fois.", { n }), fois(n, d)]; },
  "Dans une ville en quadrillage, tu dois avancer de {a} rues vers l'est et de {b} vers le nord. Combien de trajets sans détour y a-t-il ?": (x, { a, b }) => { const n = a + b; return [T("Tu avances de {n} rues en tout. Choisis quand aller vers le nord.", { n }), ...(b === 1 ? [plus(a, 1)] : [T("L'ordre de ces choix ne compte pas : on divise par {n}.", { n: b === 2 ? 2 : 6 }), b === 2 ? `${n} × ${n - 1} ÷ 2 = ${x.reponse}` : `${n} × ${n - 1} × ${n - 2} ÷ 6 = ${x.reponse}`])]; },
  "Il y a {a} chemins de la maison au parc et {b} du parc à l'école. De combien de façons peux-tu aller de la maison à l'école en passant par le parc ?": (x, { a, b }) => [T("Pour chaque premier chemin, tu peux prendre chacun des seconds."), fois(a, b)],
  "Tu montes un escalier de {n} marches. À chaque pas, tu montes une ou deux marches. De combien de façons peux-tu arriver en haut ?": (x, { n }) => { const l = [1, 2]; while (l.length < n) l.push(l.at(-1) + l.at(-2)); return [T("La dernière étape monte une ou deux marches : additionne les façons des deux escaliers plus petits."), T("Pour 1, 2, 3 marches et ainsi de suite : {l}.", { l: l.join(", ") }), plus(l[n - 3], l[n - 2])]; },
  "Il y a {n} routes entre deux villes. Tu fais l'aller par une route et le retour par une autre. De combien de façons peux-tu le faire ?": (x, { n }) => [T("Au retour, il reste une route de moins à choisir."), moins(n, 1), fois(n, n - 1)],
  // Décider avec des nombres
  "Une roue a {n} cases de même taille. Une seule donne {g} $, les autres ne donnent rien. Combien de dollars gagnes-tu en moyenne par tour ?": (x, { n, g }) => [MOYENNE, divise(g, n)],
  "Un billet coûte {c} $. Un billet sur {n} rapporte {g} $, les autres rien. Combien de dollars perds-tu en moyenne par billet ?": (x, { c, n, g }) => [T("Calcule ce qu'un billet rapporte en moyenne, puis enlève-le du prix."), divise(g, n), moins(c, g / n)],
  "Tu lances un dé à six faces et tu gagnes {k} $ par point. Combien de dollars gagnes-tu en moyenne par lancer ?": (x, { k }) => [T("Trouve d'abord la moyenne des six faces."), "(1 + 2 + 3 + 4 + 5 + 6) ÷ 6 = 3.5", fois(3.5, k)],
  "Le jeu A donne {a} $ une fois sur {n}. Le jeu B donne {b} $ une fois sur {m}. Lequel donne le plus en moyenne ?": (x, { a, n, b, m: k }) => [MOYENNE, T("Le jeu A : {x}", { x: divise(a, n) }), T("Le jeu B : {x}", { x: divise(b, k) })],
  "Quel sac de riz coûte le moins cher au kilo ?": (x) => [T("Pour chaque sac, divise le prix par le nombre de kilos."), ...x.options.map(({ valeurs: { k, p } }) => divise(p, k))],
  "Un magasin offre 3 articles pour le prix de 2. Un article coûte {p} $. Combien paies-tu pour {n} articles ?": (x, { p, n }) => [T("Sur chaque groupe de 3 articles, tu en paies 2."), `${n} ÷ 3 × 2 = ${(n / 3) * 2}`, fois((n / 3) * 2, p)],
  "Le deuxième article est à moitié prix. Un article coûte {p} $. Combien paies-tu pour deux articles ?": (x, { p }) => [T("Le premier est au prix normal, le deuxième à la moitié."), divise(p, 2), plus(p, p / 2)],
  "Un abonnement illimité à la piscine coûte {a} $ par mois. Une entrée seule coûte {b} $. À partir de combien d'entrées par mois l'abonnement coûte-t-il moins cher ?": (x, { a, b }) => [T("Cherche le nombre d'entrées qui coûte autant que l'abonnement."), divise(a, b), T("Avec une entrée de plus, l'abonnement coûte moins cher."), plus(a / b, 1)],
  // Sur la route et en cuisine
  "Une voiture consomme {c} L d'essence aux 100 km. Combien de litres lui faut-il pour {d} km ?": (x, { c, d }) => [CENT_KM, AUX_CENT(d), fois(d / 100, c)],
  "Une voiture parcourt {d} km avec {l} L d'essence. Combien de litres consomme-t-elle aux 100 km ?": (x, { d, l }) => [CENT_KM, AUX_CENT(d), divise(l, d / 100)],
  "Une voiture consomme {c} L d'essence aux 100 km. Un litre coûte {p} $. Combien de dollars d'essence faut-il pour {d} km ?": (x, { c, p, d }) => [T("Trouve d'abord les litres, puis multiplie par le prix d'un litre."), AUX_CENT(d), fois(d / 100, c), fois((d / 100) * c, p)],
  "Il reste {l} L d'essence dans le réservoir. La voiture consomme {c} L aux 100 km. Combien de kilomètres peut-elle encore faire ?": (x, { l, c }) => [T("Cherche combien de fois tu peux faire 100 km."), divise(l, c), fois(l / c, 100)],
  "On mélange {a} kg de noix à {p} $ le kilo et {b} kg à {q} $ le kilo. Combien de dollars vaut un kilo du mélange ?": (x, { a, p, b, q }) => [T("Trouve le prix total, puis divise par le nombre total de kilos."), `${a} × ${p} + ${b} × ${q} = ${a * p + b * q}`, plus(a, b), divise(a * p + b * q, a + b)],
  "Il y a {s} g de sel dans {n} g d'eau salée. Quel est le pourcentage de sel ?": (x, { s, n }) => [T("Divise la partie par le tout, puis multiplie par 100."), `${s} ÷ ${n} × 100 = ${x.reponse}`],
  "Un sirop contient {p} % de sucre. Combien de grammes de sucre y a-t-il dans {n} g de sirop ?": (x, { p, n }) => [T("Pour 100 g de sirop, compte {p} g de sucre.", { p }), `${n} × ${p} ÷ 100 = ${x.reponse}`],
  "Une boisson contient {p} % de jus. On ajoute {b} L d'eau à {a} L de cette boisson. Quel est le nouveau pourcentage de jus ?": (x, { p, a, b }) => [T("La quantité de jus ne change pas, mais elle se répartit dans plus de litres."), plus(a, b), `${p} × ${a} ÷ ${a + b} = ${x.reponse}`],
  "Deux cyclistes sont à {d} km l'un de l'autre. Ils roulent l'un vers l'autre, à {a} km/h et à {b} km/h. Dans combien d'heures se croisent-ils ?": (x, { d, a, b }) => [T("Ils se rapprochent : additionne leurs vitesses."), plus(a, b), divise(d, a + b)],
  "Léa a {d} km d'avance et roule à {a} km/h. Tom la suit à {b} km/h. En combien d'heures la rattrape-t-il ?": (x, { d, a, b }) => [T("Chaque heure, l'écart diminue de la différence des vitesses."), moins(b, a), divise(d, b - a)],
  "Deux voitures partent du même endroit, l'une vers le nord à {a} km/h, l'autre vers le sud à {b} km/h. Combien de kilomètres les séparent après {t} heures ?": (x, { a, b, t }) => [T("Elles s'éloignent : additionne leurs vitesses."), plus(a, b), fois(a + b, t)],
  "Tu fais {d} km à {a} km/h, puis tu reviens par la même route à {b} km/h. Quelle est ta vitesse moyenne sur tout le trajet, en km/h ?": (x, { d, a, b }) => [T("Ne fais pas la moyenne des vitesses : divise la distance totale par le temps total."), `${d} ÷ ${a} + ${d} ÷ ${b} = ${d / a + d / b}`, fois(d, 2), divise(d * 2, d / a + d / b)],
};
