// Mesurer, fractions autrement, formes et raisonnement : la cinquième partie du cours de maths. Mêmes règles que maths.js.
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { arrondi, f, nombre } from "./maths-base.js";

const resous = { consigne: T("Résous le problème") }, dire = (consigne, r) => nombre(null, r, { consigne });
const OUI_NON = [T("Oui"), T("Non")];

/* ---------- Mesurer ---------- */

/** Une quantité entière au début, puis avec des dixièmes ou des quarts. */
const quantite = (h, niveau) => arrondi(entre(h, 1, 9) + (niveau ? tirer(h, niveau > 1 ? [0.1, 0.25, 0.3, 0.5, 0.75, 0.8] : [0, 0.5]) : 0));
/** Quatre mesures proches, écrites dans deux unités : [texte, valeur dans la petite unité]. */
function mesures(h, grande, petite) {
  const base = entre(h, 1, 8) * 1000, l = [[0, 1], [100, 0], [250, 1], [450, 0], [-100, 0], [-300, 1]].map(([d, enGrand]) => [enGrand ? `${(base + d) / 1000} ${grande}` : `${base + d} ${petite}`, base + d]);
  return melanger(h, l).slice(0, 4).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}
function masses(h, niveau, i) {
  const n = quantite(h, niveau);
  if (i % 4 === 0) return niveau > 1 && h() < 0.4 ? dire(T("Combien de kilogrammes font {n} t ?", { n }), n * 1000) : dire(T("Combien de grammes font {n} kg ?", { n }), n * 1000);
  if (i % 4 === 1) return dire(T("Combien de kilogrammes font {n} g ?", { n: n * 1000 }), n);
  if (i % 4 === 2) { const [bonne, ...leurres] = mesures(h, "kg", "g"); return qcm(h, { consigne: T("Qu'est-ce qui est le plus lourd ?"), bonne, leurres }); }
  const a = entre(h, 2, 9) * (niveau ? 50 : 100);
  return nombre(T("Un panier vide pèse {a} g. On y met {b} kg de pommes. Combien de grammes pèse-t-il maintenant ?", { a, b: n }), n * 1000 + a, resous);
}
function contenances(h, niveau, i) {
  const n = quantite(h, niveau);
  if (i % 4 === 0) return h() < 0.4 ? dire(T("Combien de centilitres font {n} L ?", { n }), n * 100) : dire(T("Combien de millilitres font {n} L ?", { n }), n * 1000);
  if (i % 4 === 1) return dire(T("Combien de litres font {n} mL ?", { n: n * 1000 }), n);
  if (i % 4 === 2) { const [bonne, ...leurres] = mesures(h, "L", "mL"); return qcm(h, { consigne: T("Quelle quantité est la plus grande ?"), bonne, leurres }); }
  const v = tirer(h, niveau ? [100, 200, 250, 500] : [200, 500]), k = entre(h, 3, 9 + niveau * 3);
  return nombre(T("Combien de verres de {v} mL peux-tu remplir avec {n} L de jus ?", { v, n: (v * k) / 1000 }), k, resous);
}
export const JOURS = [T("lundi"), T("mardi"), T("mercredi"), T("jeudi"), T("vendredi"), T("samedi"), T("dimanche")];
/** Le nombre de jours de chaque mois, sauf février qui change. */
export const MOIS = [[T("janvier"), 31], [T("mars"), 31], [T("avril"), 30], [T("mai"), 31], [T("juin"), 30], [T("juillet"), 31], [T("août"), 31], [T("septembre"), 30], [T("octobre"), 31], [T("novembre"), 30], [T("décembre"), 31]];
function calendrier(h, niveau, i) {
  if (i % 5 === 0) {
    const n = entre(h, 2, [6, 13, 20, 40][niveau]), j = entre(h, 0, 6);
    return n % 7 === 0 ? null : qcm(h, { consigne: T("Aujourd'hui, on est {jour}. Quel jour sera-t-on dans {n} jours ?", { jour: JOURS[j], n }), bonne: JOURS[(j + n) % 7], leurres: melanger(h, JOURS.filter((_, k) => k !== j)) });
  }
  if (i % 5 === 1) { const [mois, n] = tirer(h, MOIS); return qcm(h, { consigne: T("Combien de jours a ce mois : {mois} ?", { mois }), bonne: n, leurres: [28, 29, 30, 31], ordre: true }); }
  if (i % 5 === 2) { const n = entre(h, 2, 5 + niveau * 2), k = entre(h, 2, 6); return dire(T("Combien de jours font {n} semaines et {k} jours ?", { n, k }), n * 7 + k); }
  if (i % 5 === 3) { const a = entre(h, 2, 14), b = a + entre(h, 3, 8 + niveau * 2); return nombre(T("Un voyage commence le {a} et finit le {b} du même mois. En comptant ces deux jours, combien de jours dure-t-il ?", { a, b }), b - a + 1, resous); }
  const n = niveau > 1 && h() < 0.5 ? tirer(h, [1700, 1800, 1900, 2000, 2100, 2400]) : entre(h, 490, 515) * 4 + (h() < 0.5 ? 0 : entre(h, 1, 3)), oui = n % 4 === 0 && (n % 100 !== 0 || n % 400 === 0);
  return n % 100 === 0 && niveau < 2 ? null : qcm(h, { consigne: T("L'année {n} a-t-elle un 29 février ?", { n }), bonne: OUI_NON[Number(!oui)], leurres: OUI_NON, ordre: true });
}

/* ---------- Les fractions autrement ---------- */

const PARTS = [[1, 2], [1, 4], [1, 3], [3, 4], [2, 3], [1, 5], [2, 5], [3, 5], [5, 6], [3, 8], [7, 10], [4, 9]];
function fractionDe(h, niveau, i) {
  const [a, b] = tirer(h, PARTS.slice(0, 5 + niveau * 3)), k = entre(h, 2, 6 + niveau * 3), n = b * k, part = f(a, b);
  if (i % 4 === 0) return dire(T("Combien font {f} de {n} ?", { f: part, n }), a * k);
  if (i % 4 === 1) return nombre(T("Un sac contient {n} billes. {f} des billes sont bleues. Combien de billes bleues y a-t-il ?", { n, f: part }), a * k, resous);
  if (i % 4 === 2) return nombre(T("Tu as {n} $ et tu en dépenses {f}. Combien te reste-t-il ?", { n, f: part }), n - a * k, resous);
  return dire(T("On prend {f} d'un nombre et on obtient {r}. Quel est ce nombre ?", { f: part, r: a * k }), n);
}
const DECIMALES = [[1, 2], [1, 4], [3, 4], [1, 10], [3, 10], [1, 5], [2, 5], [3, 5], [4, 5], [7, 10], [9, 10], [1, 20], [7, 20], [1, 25], [9, 25], [3, 50]];
function fractionDecimale(h, niveau, i) {
  const [a, b] = tirer(h, DECIMALES.slice(0, 7 + niveau * 3)), n = a / b;
  if (i % 4 === 0) return nombre([f(a, b)], n, { consigne: T("Écris cette fraction en nombre décimal") });
  if (i % 4 === 1) return qcm(h, { consigne: T("Quelle fraction est égale à {n} ?", { n: arrondi(n) }), bonne: f(a, b), leurres: melanger(h, [f(1, b), f(1, a + 1), f(b - a, b), f(a, b * 2), f(a, 100), f(a, b + 1)].filter((x) => x.f[0] < x.f[1])) });
  if (i % 4 === 2) return nombre([f(a, b)], n * 100, { consigne: T("Écris cette fraction en pourcentage, sans le signe %") });
  return dire(T("Écris {n} en pourcentage, sans le signe %", { n: arrondi(n) }), n * 100);
}

/* ---------- Formes et solides ---------- */

function polygones(h, niveau, i) {
  const n = entre(h, 4, 7 + niveau * 2);
  if (i % 4 === 0) return dire(T("Une figure a {n} côtés. Combien de degrés font tous ses angles ensemble ?", { n }), (n - 2) * 180);
  if (i % 4 === 1) { const m = tirer(h, [3, 4, 5, 6, 8, 9, 10, 12].slice(0, 5 + niveau)); return dire(T("Une figure a {n} côtés égaux et {n} angles égaux. Combien de degrés mesure un angle ?", { n: m }), ((m - 2) * 180) / m); }
  if (i % 4 === 2) return dire(T("Combien de diagonales a une figure de {n} côtés ?", { n }), (n * (n - 3)) / 2);
  return nombre(T("On trace toutes les diagonales qui partent d'un seul sommet d'une figure de {n} côtés. En combien de triangles est-elle coupée ?", { n }), n - 2, resous);
}
/** Un solide droit : son nom, le nombre de côtés de sa base, et s'il finit en pointe. */
const prisme = (n) => ({ nom: n === 4 ? T("Cube") : T("Prisme dont la base a {n} côtés", { n }), f: n + 2, a: n * 3, s: n * 2 }), pyramide = (n) => ({ nom: T("Pyramide dont la base a {n} côtés", { n }), f: n + 1, a: n * 2, s: n + 1 });
function solides(h, niveau, i) {
  const x = tirer(h, [prisme, pyramide])(entre(h, 3, 5 + niveau)), solide = x.nom;
  if (i % 4 === 0) return dire(T("Combien de faces a ce solide : {solide} ?", { solide }), x.f);
  if (i % 4 === 1) return dire(T("Combien d'arêtes a ce solide : {solide} ?", { solide }), x.a);
  if (i % 4 === 2) return dire(T("Combien de sommets a ce solide : {solide} ?", { solide }), x.s);
  const autres = [3, 4, 5, 6, 7].flatMap((n) => [prisme(n), pyramide(n)]).filter((y) => y.f !== x.f || y.s !== x.s);
  return qcm(h, { consigne: T("Quel solide a {f} faces et {s} sommets ?", { f: x.f, s: x.s }), bonne: solide, leurres: melanger(h, autres.map((y) => y.nom)) });
}
function airesComposees(h, niveau, i) {
  const a = entre(h, 6, 10 + niveau * 3), b = entre(h, 5, 9 + niveau * 2), c = entre(h, 2, 4), d = entre(h, 2, 4);
  if (i % 4 === 0) return nombre(T("Un jardin de {a} m sur {b} m contient une piscine de {c} m sur {d} m. Combien de mètres carrés reste-t-il ?", { a, b, c, d }), a * b - c * d, resous);
  if (i % 4 === 1) return nombre(T("On colle un carré de {a} cm de côté à un rectangle de {b} cm sur {c} cm. Combien de centimètres carrés mesure la figure ?", { a: b, b: a, c }), b * b + a * c, resous);
  if (i % 4 === 2) { const p = c + entre(h, 1, 4) + 1, haut = entre(h, 2, 6 + niveau) * ((p + c) % 2 ? 2 : 1); return nombre(T("Un trapèze a deux côtés parallèles de {a} cm et {b} cm. Sa hauteur est de {c} cm. Combien de centimètres carrés mesure-t-il ?", { a: p, b: c, c: haut }), ((p + c) * haut) / 2, resous); }
  const k = tirer(h, niveau ? [5, 10, 20] : [10]), x = entre(h, 3, 8 + niveau), y = entre(h, 2, 6 + niveau);
  return nombre(T("Un mur mesure {a} cm sur {b} cm. Combien de carreaux carrés de {c} cm de côté faut-il pour le couvrir ?", { a: x * k, b: y * k, c: k }), x * y, resous);
}

/* ---------- Raisonner ---------- */

function ages(h, niveau, i) {
  const t = entre(h, 4, 12 + niveau * 3), d = entre(h, 2, 6 + niveau * 2), k = entre(h, 2, 3 + Math.min(2, niveau));
  if (i % 4 === 0) return nombre(T("Léa a {d} ans de plus que Tom. À eux deux, ils ont {s} ans. Quel âge a Tom ?", { d, s: t * 2 + d }), t, resous);
  if (i % 4 === 1) return nombre(T("Tom a {k} fois l'âge de Léa. À eux deux, ils ont {s} ans. Quel âge a Léa ?", { k, s: t * (k + 1) }), t, resous);
  if (i % 4 === 2) { const a = entre(h, 3, 12), e = entre(h, 24, 36); return nombre(T("Léa a {a} ans et son père a {b} ans. Dans combien d'années aura-t-il le double de l'âge de Léa ?", { a, b: a + e }), e - a, resous); }
  return nombre(T("Dans {n} ans, Léa aura {k} fois son âge d'aujourd'hui. Quel âge a-t-elle ?", { n: t * (k - 1), k }), t, resous);
}
/** « 4n − 1 » : la règle d'une suite qui avance de d, avec c à ajouter. */
const regle = (d, c) => `${d === 1 ? "" : d}n${c ? ` ${c < 0 ? "−" : "+"} ${Math.abs(c)}` : ""}`;
function rangs(h, niveau, i) {
  const a = entre(h, 1, 9), d = entre(h, 2, 6 + niveau * 2), n = entre(h, 5, [10, 15, 20, 50][niveau]);
  if (i % 4 === 0) return nombre(T("Une suite commence à {a} et avance de {d} chaque fois. Quel nombre est au rang {n} ?", { a, d, n }), a + (n - 1) * d, resous);
  if (i % 4 === 1) return nombre(T("Une suite commence à {a} et avance de {d} chaque fois. À quel rang trouve-t-on {x} ?", { a, d, x: a + (n - 1) * d }), n, resous);
  if (i % 4 === 2) { const m = entre(h, 3, 5 + niveau); return nombre(T("Une suite commence à {a} et double chaque fois. Quel nombre est au rang {n} ?", { a, n: m }), a * 2 ** (m - 1), resous); }
  return qcm(h, { consigne: T("Quelle règle donne cette suite, si n est le rang ?"), question: [a, ",", a + d, ",", a + 2 * d, ",", a + 3 * d, "…"], bonne: regle(d, a - d), leurres: melanger(h, [regle(d, a), regle(d + 1, a - d - 1), regle(1, a - 1), regle(d, a - d + 1), regle(a + 1, d)].filter((x) => x !== regle(d, a - d))) });
}

export const SECTIONS_AUTRES = [
  ["Peser, remplir, compter les jours", [
    ["masses", "Grammes et kilos", "Un kilogramme vaut 1000 grammes, et une tonne vaut 1000 kilogrammes. Mets tout dans la même unité avant de calculer.", masses],
    ["contenances", "Les litres", "Un litre vaut 100 centilitres ou 1000 millilitres. Une grande bouteille de jus contient souvent 1 ou 2 litres.", contenances],
    ["calendrier", "Le calendrier", "Une semaine a 7 jours : tous les 7 jours, le même jour revient. Février a 28 jours, ou 29 tous les quatre ans environ.", calendrier],
  ]],
  ["Les fractions autrement", [
    ["fraction-de", "Une fraction d'un nombre", "Pour trouver 3/4 de 20, partage 20 en 4 : une part vaut 5. Prends-en 3 : cela fait 15.", fractionDe],
    ["fraction-decimale", "Fraction, décimal et pourcentage", "Ce sont trois façons d'écrire le même nombre : 1/2, 0,5 et 50 %.", fractionDecimale],
  ]],
  ["Formes et solides", [
    ["polygones", "Les angles des figures", "Les angles d'un triangle font 180 degrés ensemble. Coupe une figure en triangles pour trouver la somme de ses angles.", polygones],
    ["solides", "Faces, arêtes et sommets", "Une face est une surface plate. Une arête est une ligne où deux faces se touchent. Un sommet est un coin.", solides],
    ["aires-composees", "Les aires en morceaux", "Découpe la figure en rectangles et additionne leurs aires. S'il y a un trou, enlève son aire.", airesComposees],
  ]],
  ["Raisonner", [
    ["ages", "Les énigmes d'âges", "L'écart entre deux âges ne change jamais. Leur somme, elle, augmente de 2 chaque année.", ages],
    ["rangs", "Le rang dans une suite", "Le premier nombre est au rang 1. Pour aller au rang 10, on avance donc 9 fois.", rangs],
  ]],
];
