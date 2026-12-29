// Nombres et proportions : la troisième partie du cours de maths. Mêmes règles que maths.js.
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { arrondi, pgcd, f, nombre, auChoix } from "./maths-base.js";

const resous = { consigne: T("Résous le problème") };
const simple = (n, d) => f(n / pgcd(n, d), d / pgcd(n, d));
const ppcm = (a, b) => (a * b) / pgcd(a, b);
const diviseurs = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
/** Les facteurs premiers, du plus petit au plus grand : 12 → [2, 2, 3]. */
export function facteurs(n) {
  const l = [];
  for (let d = 2; n > 1; d++) while (n % d === 0) { l.push(d); n /= d; }
  return l;
}
const estPremier = (n) => n > 1 && facteurs(n).length === 1;
const plage = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/* ---------- Nombres ---------- */

function multiples(h, niveau, i) {
  const n = entre(h, 3, 9 + niveau), k = entre(h, 3, 9 + niveau * 2);
  if (i % 3 === 0) return qcm(h, { consigne: T("Quel nombre est un multiple de {n} ?", { n }), bonne: n * k, leurres: melanger(h, [n * k + 1, n * k - 1, n * k + 2, n * k - 2, n * k + n - 1].filter((x) => x % n)) });
  if (i % 3 === 1) return qcm(h, { consigne: T("Quel nombre est un diviseur de {n} ?", { n: n * k }), bonne: n, leurres: melanger(h, plage(2, 12 + niveau).filter((x) => (n * k) % x)) });
  const reste = entre(h, 1, n - 1);
  return nombre([n * k + reste, "÷", n], reste, { consigne: T("Quel est le reste de cette division ?") });
}
function premiers(h, niveau, i) {
  const max = [20, 40, 70, 100][niveau];
  if (i % 3 === 0) return qcm(h, { consigne: T("Lequel est un nombre premier ?"), bonne: tirer(h, plage(3, max).filter(estPremier)), leurres: melanger(h, plage(4, max).filter((n) => !estPremier(n) && (n % 2 || n < 12))) });
  const n = tirer(h, plage(8, max).filter((x) => !estPremier(x) && facteurs(x).length > (niveau > 1 ? 2 : 1))), l = facteurs(n), ecrit = (x) => [...x].sort((a, b) => a - b).join(" × ");
  if (i % 3 === 1) {
    const faux = [[...l.slice(1), l[0] === 2 ? 3 : 2], [...l, 2], [...l.slice(2), l[0] * l[1]], [...l.slice(0, -1), l.at(-1) + 2], [...l.slice(0, -1), 7, 2]];
    return qcm(h, { consigne: T("Quelle est la décomposition de {n} en nombres premiers ?", { n }), bonne: ecrit(l), leurres: melanger(h, faux.filter((x) => x.length > 1 && x.join() !== l.join()).map(ecrit)) });
  }
  return nombre(null, diviseurs(n).length, { consigne: T("Combien de diviseurs a le nombre {n} ?", { n }) });
}
function diviseurCommun(h, niveau, i) {
  const g = entre(h, 2, 6 + niveau * 2), a = entre(h, 2, 5 + niveau), b = entre(h, 2, 5 + niveau);
  if (a === b || pgcd(a, b) > 1) return null;
  if (i % 3 === 1) return qcm(h, { consigne: T("Quelle est la forme la plus simple de cette fraction ?"), question: [f(Math.min(a, b) * g, Math.max(a, b) * g)], bonne: f(Math.min(a, b), Math.max(a, b)), leurres: melanger(h, [f(Math.min(a, b) + 1, Math.max(a, b)), f(Math.min(a, b), Math.max(a, b) + 1), f(1, g), f(Math.min(a, b), Math.max(a, b) + 2)]) });
  if (i % 3 === 2) return nombre(T("Tu as {a} pommes et {b} poires. Combien de paniers identiques peux-tu faire au maximum, sans rien laisser ?", { a: a * g, b: b * g }), g, resous);
  return nombre([a * g, ";", b * g], g, { consigne: T("Quel est le plus grand diviseur commun de ces deux nombres ?") });
}
function multipleCommun(h, niveau, i) {
  const a = entre(h, 2, 6 + niveau * 2), b = entre(h, 2, 8 + niveau * 2);
  if (a === b || (niveau < 2 && ppcm(a, b) > 60)) return null;
  if (i % 3 === 2) return nombre(T("Un autobus passe toutes les {a} minutes et un autre toutes les {b} minutes. Ils viennent de passer ensemble. Dans combien de minutes passeront-ils de nouveau ensemble ?", { a, b }), ppcm(a, b), resous);
  const consigne = T("Quel est le plus petit multiple commun de ces deux nombres ?");
  return i % 3 ? auChoix(h, [a, ";", b], ppcm(a, b), [a * b, a + b, ppcm(a, b) * 2, ppcm(a, b) + a, ppcm(a, b) - b].filter((x) => x > 0 && (x % a || x % b || x > ppcm(a, b))), { consigne }) : nombre([a, ";", b], ppcm(a, b), { consigne });
}
function produitsFractions(h, niveau, i) {
  const [b, d] = [entre(h, 2, 5 + niveau), entre(h, 2, 5 + niveau)], [a, c] = [entre(h, 1, b - 1), entre(h, 1, d - 1)];
  if (i % 3 === 0) { const k = entre(h, 2, 5 + niveau * 2); return nombre([f(a, b), "×", b * k], a * k, { consigne: T("Combien vaut cette fraction du nombre ?") }); }
  if (niveau && i % 3 === 2) return qcm(h, { consigne: T("Quel est le quotient de ces fractions ?"), question: [f(a, b), "÷", f(c, d)], bonne: simple(a * d, b * c), leurres: melanger(h, [simple(a * c, b * d), simple(b * c, a * d), simple(a * d + 1, b * c), simple(a * d, b * c + 1), simple(a + d, b + c)]) });
  return qcm(h, { consigne: T("Quel est le produit de ces fractions ?"), question: [f(a, b), "×", f(c, d)], bonne: simple(a * c, b * d), leurres: melanger(h, [simple(a + c, b + d), simple(a * d, b * c), simple(a * c, b + d), simple(a * c + 1, b * d), simple(a * c, b * d + 1)]) });
}
function racines(h, niveau, i) {
  const x = entre(h, 2, 10 + niveau * 2);
  if (i % 3 === 0) return nombre([niveau > 1 && i ? `x² − ${x} = ${x * x - x}` : `x² = ${x * x}`], x, { consigne: T("Trouve le nombre positif x") });
  if (i % 3 === 1) {
    const n = x * x + entre(h, 1, 2 * x), entreDeux = (k) => T("Entre {a} et {b}", { a: k, b: k + 1 });
    return qcm(h, { consigne: T("Où se trouve √{n} ?", { n }), bonne: entreDeux(x), leurres: melanger(h, [entreDeux(x + 1), entreDeux(x - 1), entreDeux(x + 2), entreDeux(Math.floor(n / 2))]) });
  }
  const [a, b] = tirer(h, [[2, 8], [3, 12], [2, 18], [5, 20], [2, 32], [3, 27], [4, 9], [2, 50], [4, 25], [6, 24]].slice(0, 7 + niveau));
  return nombre([`√${a} × √${b}`], Math.sqrt(a * b), { consigne: T("Combien vaut ce produit de racines ?") });
}
const PETITS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const dix = (n) => `10${n < 0 ? "⁻" : ""}${PETITS[Math.abs(n)]}`;
function puissancesDeDix(h, niveau, i) {
  const e = entre(h, 2, 4 + (niveau > 1)), a = arrondi(entre(h, 1, 9) + entre(h, 1, 9) / 10);
  if (i % 3 === 0) return nombre([dix(e + (niveau > 0))], 10 ** (e + (niveau > 0)), { consigne: T("Écris ce nombre au complet") });
  if (i % 3 === 1) return niveau > 1 && h() < 0.5
    ? nombre([`${Math.floor(a)} × ${dix(-2)}`], Math.floor(a) / 100, { consigne: T("Écris ce nombre au complet") })
    : nombre([`${a} × ${dix(e)}`], Math.round(a * 10 ** e), { consigne: T("Écris ce nombre au complet") });
  return qcm(h, { consigne: T("Quelle est l'écriture scientifique de ce nombre ?"), question: [Math.round(a * 10 ** e)], bonne: `${a} × ${dix(e)}`, leurres: melanger(h, [`${a} × ${dix(e - 1)}`, `${a} × ${dix(e + 1)}`, `${arrondi(a * 10)} × ${dix(e)}`, `${arrondi(a / 10)} × ${dix(e)}`]) });
}

/* ---------- Proportions ---------- */

function proportions(h, niveau, i) {
  const a = entre(h, 2, 5 + niveau), b = entre(h, 2, 9 + niveau), u = entre(h, 2, 9 + niveau * 4);
  if (a === b) return null;
  if (i % 3 === 0) return nombre(T("{a} cahiers identiques pèsent {p} g. Combien de grammes pèsent {b} cahiers ?", { a, p: a * u * 10, b }), b * u * 10, resous);
  if (i % 3 === 1) return nombre([f(a, a * u), "=", f(b, "?")], b * u, { consigne: T("Quel nombre remplace « ? » pour que les fractions soient égales ?") });
  return nombre(T("Une recette pour {a} personnes demande {p} g de farine. Combien de grammes faut-il pour {b} personnes ?", { a, p: a * u * 5, b }), b * u * 5, resous);
}
function partages(h, niveau, i) {
  const a = entre(h, 1, 4 + niveau), b = a + entre(h, 1, 4), k = entre(h, 2, 6 + niveau * 3);
  if (pgcd(a, b) > 1 || (i % 3 === 0 && a === 1)) return null; // « 1 verres » serait mal accordé
  if (i % 3 === 0) return nombre(T("Une boisson se prépare avec {a} verres de sirop pour {b} verres d'eau. Combien de verres d'eau faut-il pour {c} verres de sirop ?", { a, b, c: a * k }), b * k, resous);
  if (i % 3 === 1) return nombre(T("Léa et Tom se partagent {n} billes. Chaque fois que Léa en reçoit {a}, Tom en reçoit {b}. Combien de billes a Tom à la fin ?", { n: (a + b) * k, a, b }), b * k, resous);
  return nombre(T("Léa et Tom se partagent {n} billes. Chaque fois que Léa en reçoit {a}, Tom en reçoit {b}. Combien de billes a Léa à la fin ?", { n: (a + b) * k, a, b }), a * k, resous);
}
function vitesses(h, niveau, i) {
  const v = entre(h, 2, 6 + niveau * 2) * 10 + (niveau > 1 ? 5 * entre(h, 0, 1) : 0), t = entre(h, 2, 5 + niveau);
  if (i % 4 === 0) return nombre(T("Une voiture roule à {v} km/h pendant {t} heures. Combien de kilomètres parcourt-elle ?", { v, t }), v * t, resous);
  if (i % 4 === 1) return nombre(T("Un train parcourt {d} km en {t} heures. Quelle est sa vitesse moyenne, en km/h ?", { d: v * t, t }), v, resous);
  if (i % 4 === 2) return nombre(T("Un camion roule à {v} km/h. Combien d'heures lui faut-il pour faire {d} km ?", { v, d: v * t }), t, resous);
  const [mn, part] = tirer(h, [[30, 2], [15, 4], [20, 3], [10, 6]].slice(0, niveau ? 4 : 1)), w = part * entre(h, 3, 9 + niveau * 2);
  return nombre(T("À {v} km/h, combien de kilomètres fait-on en {m} minutes ?", { v: w, m: mn }), w / part, resous);
}
function echelles(h, niveau, i) {
  const k = tirer(h, niveau ? [2, 5, 10, 20, 25, 50] : [2, 5, 10]), a = entre(h, 2, 9 + niveau);
  if (i % 3 === 0) return nombre(T("Sur une carte, 1 cm représente {k} km. Deux villes sont à {a} cm l'une de l'autre. Combien de kilomètres les séparent ?", { k, a }), k * a, resous);
  if (i % 3 === 1) return nombre(T("Sur une carte, 1 cm représente {k} km. Deux villes sont séparées de {d} km. Combien de centimètres mesure-t-on sur la carte ?", { k, d: k * a }), a, resous);
  const e = tirer(h, [50, 100, 200, ...(niveau ? [20, 25] : [])]);
  return nombre(T("Un plan est à l'échelle 1/{e}. Un mur y mesure {a} cm. Combien de mètres mesure le vrai mur ?", { e, a }), (e * a) / 100, resous);
}
function hausses(h, niveau, i) {
  const p = tirer(h, niveau ? [5, 10, 15, 20, 25, 30, 40, 50] : [10, 20, 50]), n = entre(h, 2, 9 + niveau * 3) * 20, x = (n * p) / 100;
  if (i % 4 === 0) return nombre(T("Un prix de {n} $ baisse de {p} %. Quel est le nouveau prix ?", { n, p }), n - x, resous);
  if (i % 4 === 1) return nombre(T("Un prix de {n} $ augmente de {p} %. Quel est le nouveau prix ?", { n, p }), n + x, resous);
  if (i % 4 === 2) return nombre(T("Un prix passe de {a} $ à {b} $. De quel pourcentage a-t-il augmenté ?", { a: n, b: n + x }), p, resous);
  return niveau > 1 ? nombre(T("Après une baisse de {p} %, un prix est de {b} $. Quel était le prix de départ ?", { p, b: n - x }), n, resous)
    : nombre(T("Un prix passe de {a} $ à {b} $. De quel pourcentage a-t-il baissé ?", { a: n, b: n - x }), p, resous);
}

export const SECTIONS_NOMBRES = [
  ["Les nombres", [
    ["multiples", "Multiples et diviseurs", "12 est un multiple de 3, car 3 × 4 = 12. On dit aussi que 3 est un diviseur de 12 : la division tombe juste.", multiples],
    ["premiers", "Les nombres premiers", "Un nombre premier a exactement deux diviseurs : 1 et lui-même. 2, 3, 5, 7 et 11 sont premiers.", premiers],
    ["diviseur-commun", "Le plus grand diviseur commun", "Cherche les nombres qui divisent les deux, puis garde le plus grand. Il sert à simplifier une fraction en une fois.", diviseurCommun],
    ["multiple-commun", "Le plus petit multiple commun", "Récite la table du plus grand nombre et arrête-toi au premier résultat qui est aussi dans la table de l'autre.", multipleCommun],
    ["produits-fractions", "Multiplier des fractions", "Multiplie les hauts entre eux et les bas entre eux. Pour diviser, retourne la seconde fraction, puis multiplie.", produitsFractions],
    ["racines", "Les racines carrées", "√49 est le nombre positif qui, multiplié par lui-même, donne 49. Ici, c'est 7.", racines],
    ["puissances-de-dix", "Les puissances de dix", "10³ = 1000 : le petit nombre dit combien il y a de zéros. L'écriture scientifique commence par un nombre d'au moins 1 et plus petit que 10.", puissancesDeDix],
  ]],
  ["Les proportions", [
    ["proportions", "La proportionnalité", "Cherche d'abord la valeur pour un seul, puis multiplie par la quantité voulue.", proportions],
    ["partages", "Les partages inégaux", "Additionne les parts pour savoir combien vaut chaque paquet, puis donne à chacun ses paquets.", partages],
    ["vitesses", "La vitesse", "La distance vaut la vitesse × la durée. Une demi-heure, c'est 30 minutes.", vitesses],
    ["echelles", "Les échelles", "À l'échelle 1/100, 1 cm sur le plan vaut 100 cm en vrai, donc 1 mètre.", echelles],
    ["hausses", "Hausses et baisses", "Calcule d'abord le pourcentage du prix de départ, puis ajoute-le ou enlève-le.", hausses],
  ]],
];
