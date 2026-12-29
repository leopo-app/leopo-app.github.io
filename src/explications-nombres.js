// Pourquoi cette réponse ? Les explications des unités sur les nombres et les proportions (maths-nombres.js).
import { T } from "./outils.js";
import { arrondi, pgcd } from "./maths-base.js";
import { facteurs } from "./maths-nombres.js";

const m = (n) => String(arrondi(n));
const op = (a, signe, b, r) => `${m(a)} ${signe} ${m(b)} = ${m(r)}`;
const plus = (a, b) => op(a, "+", b, a + b), moins = (a, b) => op(a, "−", b, a - b), fois = (a, b) => op(a, "×", b, a * b), divise = (a, b) => op(a, "÷", b, a / b);
const frac = ([a, b]) => `${a}/${b}`;
const diviseurs = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const DIVISEURS = (n) => T("Diviseurs de {n} : {l}.", { n, l: diviseurs(n).join(", ") });
const TABLE = (a, l) => T("Multiples de {n} : {l}.", { n: a, l: l.join(", ") });
const PREMIER = T("Un nombre premier se divise seulement par 1 et par lui-même.");
const PAR_UN = T("Trouve d'abord la valeur pour un seul.");
/** « a/b = c/d » si la fraction se simplifie. */
const simplifier = (n, d) => (pgcd(n, d) > 1 ? ` = ${n / pgcd(n, d)}/${d / pgcd(n, d)}` : "");
/** Les multiples de a et de b, jusqu'au premier qu'ils partagent. */
function communs(a, b, r) {
  const suite = (n) => { const l = Array.from({ length: r / n }, (_, i) => (i + 1) * n); return l.length > 7 ? [...l.slice(0, 3), "…", ...l.slice(-2)] : l; };
  return [TABLE(a, suite(a)), TABLE(b, suite(b)), T("Le premier nombre présent dans les deux listes est {n}.", { n: r })];
}
const grandDiviseur = (a, b) => [DIVISEURS(a), DIVISEURS(b), T("Le plus grand nombre présent dans les deux listes est {n}.", { n: pgcd(a, b) })];
const partage = (n, a, b, k) => [T("Un paquet réunit la part de Léa et celle de Tom."), plus(a, b), T("Compte les paquets, puis donne à chacun ses billes."), divise(n, a + b), fois(k, n / (a + b))];
const PETITS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** « 3.2 × 10⁴ », « 10⁵ » ou « 4 × 10⁻² » : [nombre, exposant]. */
const lireDix = (q) => { const [, a, moinsUn, e] = q.match(/^(?:([\d.]+) × )?10(⁻)?(.)$/); return [Number(a ?? 1), PETITS.indexOf(e) * (moinsUn ? -1 : 1)]; };
const zeros = (e) => T("Le petit nombre compte les zéros. Ici, il y en a {n}.", { n: e });
const part = (p, n) => `${n} × ${p} ÷ 100 = ${m((n * p) / 100)}`;
const ecart = (a, b) => [T("Calcule la différence, puis compare-la au prix de départ."), b > a ? moins(b, a) : moins(a, b), `${m(Math.abs(b - a))} ÷ ${a} × 100 = ${m((Math.abs(b - a) / a) * 100)}`];

export const NOMBRES = {
  "Quel nombre est un multiple de {n} ?": (x, v) => [T("Un multiple de {n} est un résultat de sa table.", v), fois(v.n, x.attendu / v.n)],
  "Quel nombre est un diviseur de {n} ?": (x, v) => [T("Avec un diviseur, la division tombe juste."), divise(v.n, x.attendu)],
  "Quel est le reste de cette division ?": ({ question: [a, , b] }) => { const q = Math.floor(a / b); return [T("Cherche le plus grand multiple de {b} qui ne dépasse pas {a}.", { a, b }), fois(b, q), moins(a, b * q)]; },
  "Lequel est un nombre premier ?": (x, v, choisi) => { const n = choisi?.choisi; return [PREMIER, ...(typeof n === "number" && facteurs(n).length > 1 ? [T("{n} n'est pas premier :", { n }), fois(facteurs(n)[0], n / facteurs(n)[0])] : []), DIVISEURS(x.attendu)]; },
  "Quelle est la décomposition de {n} en nombres premiers ?": (x, v) => [PREMIER, T("Divise par le plus petit nombre premier possible, et recommence."), `${x.attendu} = ${v.n}`],
  "Combien de diviseurs a le nombre {n} ?": (x, v) => [DIVISEURS(v.n), T("Il y en a {n}.", { n: x.reponse })],
  "Quel est le plus grand diviseur commun de ces deux nombres ?": ({ question: [a, , b] }) => grandDiviseur(a, b),
  "Tu as {a} pommes et {b} poires. Combien de paniers identiques peux-tu faire au maximum, sans rien laisser ?": (x, v) => [T("Le nombre de paniers doit diviser les deux quantités."), ...grandDiviseur(v.a, v.b)],
  "Quelle est la forme la plus simple de cette fraction ?": ({ question: [{ f: [a, b] }] }) => [T("Divise le haut et le bas par leur plus grand diviseur commun : {n}.", { n: pgcd(a, b) }), `${a}/${b}${simplifier(a, b)}`],
  "Quel est le plus petit multiple commun de ces deux nombres ?": (x) => communs(x.question[0], x.question[2], x.attendu),
  "Un autobus passe toutes les {a} minutes et un autre toutes les {b} minutes. Ils viennent de passer ensemble. Dans combien de minutes passeront-ils de nouveau ensemble ?": (x, v) => [T("Cherche le plus petit multiple commun."), ...communs(v.a, v.b, x.reponse)],
  "Combien vaut cette fraction du nombre ?": ({ question: [{ f: [a, b] }, , n] }) => [T("Divise par le bas de la fraction, puis multiplie par le haut."), divise(n, b), fois(n / b, a)],
  "Quel est le produit de ces fractions ?": ({ question: [x, , y] }) => { const [[a, b], [c, d]] = [x.f, y.f]; return [T("Multiplie les hauts entre eux et les bas entre eux."), `${frac(x.f)} × ${frac(y.f)} = ${a * c}/${b * d}${simplifier(a * c, b * d)}`]; },
  "Quel est le quotient de ces fractions ?": ({ question: [x, , y] }) => { const [[a, b], [c, d]] = [x.f, y.f]; return [T("Retourne la seconde fraction, puis multiplie."), `${a}/${b} × ${d}/${c} = ${a * d}/${b * c}${simplifier(a * d, b * c)}`]; },
  "Trouve le nombre positif x": ({ question: [q], reponse: r }) => { const [, k, n] = q.match(/^x²(?: − (\d+))? = (\d+)$/); return [...(k ? [T("Ajoute {k} des deux côtés.", { k: Number(k) }), plus(Number(n), Number(k))] : []), T("Cherche le nombre qui, multiplié par lui-même, donne {n}.", { n: r * r }), fois(r, r), `√${r * r} = ${r}`]; },
  "Où se trouve √{n} ?": (x, v) => { const k = Math.floor(Math.sqrt(v.n)); return [T("Compare avec les carrés les plus proches."), fois(k, k), fois(k + 1, k + 1), `${k * k} < ${v.n} < ${(k + 1) ** 2}`]; },
  "Combien vaut ce produit de racines ?": ({ question: [q], reponse: r }) => { const [a, b] = q.match(/\d+/g).map(Number); return [T("Multiplie d'abord les nombres sous les racines."), fois(a, b), `√${a * b} = ${r}`]; },
  "Écris ce nombre au complet": ({ question: [q] }) => {
    const [a, e] = lireDix(q);
    if (e < 0) return [T("Avec un signe moins, on divise au lieu de multiplier."), `${m(a)} ÷ ${10 ** -e} = ${m(a / 10 ** -e)}`];
    return [zeros(e), `${Array(e).fill(10).join(" × ")} = ${10 ** e}`, ...(a === 1 ? [] : [`${m(a)} × ${10 ** e} = ${Math.round(a * 10 ** e)}`])];
  },
  "Quelle est l'écriture scientifique de ce nombre ?": (x) => { const [a, e] = lireDix(x.attendu); return [T("Place la virgule après le premier chiffre, puis compte de combien de rangs elle a bougé : {n}.", { n: e }), `${m(a)} × ${10 ** e} = ${x.question[0]}`]; },
  "{a} cahiers identiques pèsent {p} g. Combien de grammes pèsent {b} cahiers ?": (x, v) => [PAR_UN, divise(v.p, v.a), fois(v.p / v.a, v.b)],
  "Une recette pour {a} personnes demande {p} g de farine. Combien de grammes faut-il pour {b} personnes ?": (x, v) => [PAR_UN, divise(v.p, v.a), fois(v.p / v.a, v.b)],
  "Quel nombre remplace « ? » pour que les fractions soient égales ?": ({ question: [{ f: [a, b] }, , { f: [c] }] }) => [T("Dans la première fraction, cherche par combien on multiplie le haut pour obtenir le bas."), divise(b, a), fois(c, b / a)],
  "Une boisson se prépare avec {a} verres de sirop pour {b} verres d'eau. Combien de verres d'eau faut-il pour {c} verres de sirop ?": (x, v) => [T("Cherche combien de fois on répète la recette."), divise(v.c, v.a), fois(v.b, v.c / v.a)],
  "Léa et Tom se partagent {n} billes. Chaque fois que Léa en reçoit {a}, Tom en reçoit {b}. Combien de billes a Tom à la fin ?": (x, v) => partage(v.n, v.a, v.b, v.b),
  "Léa et Tom se partagent {n} billes. Chaque fois que Léa en reçoit {a}, Tom en reçoit {b}. Combien de billes a Léa à la fin ?": (x, v) => partage(v.n, v.a, v.b, v.a),
  "Une voiture roule à {v} km/h pendant {t} heures. Combien de kilomètres parcourt-elle ?": (x, v) => [T("Elle fait {v} km chaque heure.", v), fois(v.v, v.t)],
  "Un train parcourt {d} km en {t} heures. Quelle est sa vitesse moyenne, en km/h ?": (x, v) => [T("Cherche combien de kilomètres il fait en une heure."), divise(v.d, v.t)],
  "Un camion roule à {v} km/h. Combien d'heures lui faut-il pour faire {d} km ?": (x, v) => [T("Cherche combien de fois {v} km entrent dans {d} km.", v), divise(v.d, v.v)],
  "À {v} km/h, combien de kilomètres fait-on en {m} minutes ?": (x, v) => [T("Une heure a 60 minutes. Cherche combien de fois {m} minutes y entrent.", v), divise(60, v.m), divise(v.v, 60 / v.m)],
  "Sur une carte, 1 cm représente {k} km. Deux villes sont à {a} cm l'une de l'autre. Combien de kilomètres les séparent ?": (x, v) => [T("Chaque centimètre vaut {k} km.", v), fois(v.a, v.k)],
  "Sur une carte, 1 cm représente {k} km. Deux villes sont séparées de {d} km. Combien de centimètres mesure-t-on sur la carte ?": (x, v) => [T("Chaque centimètre vaut {k} km.", v), divise(v.d, v.k)],
  "Un plan est à l'échelle 1/{e}. Un mur y mesure {a} cm. Combien de mètres mesure le vrai mur ?": (x, v) => [T("Le vrai mur est {e} fois plus grand. Trouve sa longueur en centimètres, puis en mètres.", v), fois(v.a, v.e), divise(v.a * v.e, 100)],
  "Un prix de {n} $ baisse de {p} %. Quel est le nouveau prix ?": (x, v) => [T("Calcule la baisse, puis enlève-la."), part(v.p, v.n), moins(v.n, (v.n * v.p) / 100)],
  "Un prix de {n} $ augmente de {p} %. Quel est le nouveau prix ?": (x, v) => [T("Calcule la hausse, puis ajoute-la."), part(v.p, v.n), plus(v.n, (v.n * v.p) / 100)],
  "Un prix passe de {a} $ à {b} $. De quel pourcentage a-t-il augmenté ?": (x, v) => ecart(v.a, v.b),
  "Un prix passe de {a} $ à {b} $. De quel pourcentage a-t-il baissé ?": (x, v) => ecart(v.a, v.b),
  "Après une baisse de {p} %, un prix est de {b} $. Quel était le prix de départ ?": (x, v) => [T("Le prix final représente {n} % du prix de départ.", { n: 100 - v.p }), moins(100, v.p), `${m(v.b)} ÷ ${100 - v.p} × 100 = ${x.reponse}`],
};
