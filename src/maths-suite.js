// Écrire les nombres, vie courante et fonctions : la quatrième partie du cours de maths. Mêmes règles que maths.js.
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { arrondi, pgcd, nombre, auChoix } from "./maths-base.js";

const resous = { consigne: T("Résous le problème") };
/** Un prix, toujours avec deux décimales : 7.5 → « 7.50 ». */
const prix = (x) => (Number.isInteger(x) ? x : x.toFixed(2));

/* ---------- Écrire les nombres ---------- */

const RANGS = [[10, T("Arrondis {n} à la dizaine la plus proche")], [100, T("Arrondis {n} à la centaine la plus proche")], [1000, T("Arrondis {n} au millier le plus proche")]];
const FINS = [[1, T("Arrondis {n} à l'unité la plus proche")], [0.1, T("Arrondis {n} au dixième le plus proche")]];
/** Le pas d'un arrondi, d'après sa consigne. */
export const PAS_ARRONDI = Object.fromEntries([...RANGS, ...FINS].map(([pas, { cle }]) => [cle, pas]));
function arrondir(h, niveau, i) {
  if (i % 3 === 2) {
    const [a, b] = [entre(h, 2, 9) * 10, entre(h, 2, 9) * (niveau > 1 ? 100 : 10)], [x, y] = [a + tirer(h, [-1, 1, 2]), b + tirer(h, [-2, -1, 1])], r = a * b;
    return qcm(h, { consigne: T("Quel est le meilleur ordre de grandeur ?"), question: [x, "×", y], bonne: r, leurres: melanger(h, [r * 10, r / 10, r * 2, r * 100]) });
  }
  const [pas, { cle }] = i % 3 ? FINS[Number(niveau > 0 && h() < 0.6)] : RANGS[entre(h, 0, Math.min(2, niveau))], reste = entre(h, 1, 9);
  if (reste === 5) return null; // juste au milieu : aucun des deux n'est le plus proche
  const n = arrondi((entre(h, 1, 9 + niveau * 8) + reste / 10 + (pas > 10 ? entre(h, 0, 9) / 100 : 0)) * pas), r = arrondi(Math.round(n / pas) * pas);
  return nombre(null, r, { consigne: T(cle, { n }) });
}

const SIGNES = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
/** Les morceaux d'un nombre romain : 14 → [[10, "X"], [4, "IV"]]. */
export function morceaux(n) {
  const l = [];
  for (const [v, s] of SIGNES) for (; n >= v; n -= v) l.push([v, s]);
  return l;
}
export const romain = (n) => morceaux(n).map((x) => x[1]).join("");
function romains(h, niveau, i) {
  const max = [20, 60, 200, 2100][niveau], n = entre(h, 2, max);
  if (morceaux(n).length < 2) return null;
  if (i % 3 === 0) return nombre([romain(n)], n, { consigne: T("Quel est ce nombre, écrit en chiffres romains ?") });
  if (i % 3 === 1) return qcm(h, { consigne: T("Comment s'écrit {n} en chiffres romains ?", { n }), bonne: romain(n), leurres: melanger(h, [n + 1, n - 1, n + 5, n + 10, n + 2].map(romain)) });
  const a = entre(h, 2, [9, 20, 40, 90][niveau]), b = entre(h, 2, [9, 20, 40, 90][niveau]);
  return nombre([romain(a), "+", romain(b)], a + b, { consigne: T("Quel est le total ? Réponds avec nos chiffres") });
}

const deux = (n) => n.toString(2);
function binaire(h, niveau, i) {
  const n = entre(h, 3, [7, 15, 31, 63][niveau]), uns = deux(n).replaceAll("0", "").length;
  if (i % 3 === 0) return uns < 2 ? null : nombre([deux(n)], n, { consigne: T("Combien vaut ce nombre écrit en binaire ?") });
  if (i % 3 === 1) return uns < 2 ? null : qcm(h, { consigne: T("Comment s'écrit {n} en binaire ?", { n }), bonne: deux(n), leurres: melanger(h, [n + 1, n - 1, n + 2, n * 2].map(deux)) });
  return qcm(h, { consigne: T("Quel nombre binaire vient juste après celui-ci ?"), question: [deux(n)], bonne: deux(n + 1), leurres: melanger(h, [n + 2, n - 1, n + 3, n * 2 + 1].map(deux)) });
}

/* ---------- La vie de tous les jours ---------- */

function monnaie(h, niveau, i) {
  const cents = () => tirer(h, niveau ? [0, 0.25, 0.5, 0.75] : [0, 0.5]);
  if (i % 4 === 0) { const b = tirer(h, niveau ? [20, 50, 100] : [10, 20]), a = entre(h, 2, b - 2) + cents(); return nombre(T("Un article coûte {a} $. Tu paies avec {b} $. Combien te rend-on ?", { a: prix(a), b }), b - a, resous); }
  if (i % 4 === 1) { const n = entre(h, 2, 6 + niveau), u = entre(h, 1, 6 + niveau) + cents(); return nombre(T("{n} stylos identiques coûtent {p} $ en tout. Combien coûte un stylo ?", { n, p: prix(n * u) }), u, resous); }
  if (i % 4 === 2) { const n = entre(h, 2, 4 + niveau), a = entre(h, 1, 3) + cents(), b = entre(h, 4, 9) + cents(); return nombre(T("Tu achètes {n} jus à {a} $ chacun et un sandwich à {b} $. Combien paies-tu en tout ?", { n, a: prix(a), b: prix(b) }), n * a + b, resous); }
  const offres = [1, 2, 3].map(() => ({ n: entre(h, 2, 6 + niveau * 2), u: entre(h, 2, 8 + niveau) })), offre = ({ n, u }) => T("{n} pour {p} $", { n, p: n * u });
  if (new Set(offres.map((x) => x.u)).size < 3 || new Set(offres.map((x) => x.n)).size < 3) return null;
  const [bonne, ...autres] = [...offres].sort((a, b) => a.u - b.u);
  return qcm(h, { consigne: T("Quel paquet de pommes est le moins cher par pomme ?"), bonne: offre(bonne), leurres: autres.map(offre) });
}
function interets(h, niveau, i) {
  const n = entre(h, 1, 9 + niveau * 3) * 100, p = tirer(h, niveau ? [2, 3, 4, 5, 6, 8, 10] : [5, 10]), t = entre(h, 2, 4 + niveau);
  if (i % 3 === 0) return nombre(T("Tu places {n} $ à {p} % par an. Combien d'intérêts reçois-tu au bout d'un an ?", { n, p }), (n * p) / 100, resous);
  if (i % 3 === 1 || !niveau) return nombre(T("Tu places {n} $ à {p} % par an et tu retires les intérêts chaque année. Combien d'intérêts reçois-tu en {t} ans ?", { n, p, t }), (n * p * t) / 100, resous);
  const q = tirer(h, [10, 20, 5].slice(0, 1 + niveau));
  return nombre(T("Tu places {n} $ à {p} % par an. Les intérêts s'ajoutent à la somme chaque année. Combien as-tu au bout de deux ans ?", { n, p: q }), (n * (100 + q) ** 2) / 10000, resous);
}
function ensembles(h, niveau, i) {
  const c = entre(h, 2, 5 + niveau), a = c + entre(h, 2, 6 + niveau * 2), b = c + entre(h, 2, 6 + niveau * 2), d = entre(h, 2, 6 + niveau), n = a + b - c + d;
  if (i % 3 === 0) return nombre(T("Dans une classe, {a} élèves font du foot, {b} font du tennis et {c} font les deux. Combien d'élèves font au moins un de ces sports ?", { a, b, c }), n - d, resous);
  if (i % 3 === 1) return nombre(T("Dans une classe de {n} élèves, {a} font du foot, {b} font du tennis et {c} font les deux. Combien d'élèves ne font aucun de ces sports ?", { n, a, b, c }), d, resous);
  return nombre(T("Dans une classe de {n} élèves, {a} font du foot, {b} font du tennis et {d} ne font aucun des deux. Combien d'élèves font les deux ?", { n, a, b, d }), c, resous);
}

/* ---------- Vers les fonctions ---------- */

const ecrire = (a, b) => `f(x) = ${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
function fonctions(h, niveau, i) {
  const a = entre(h, 2, 5 + niveau), b = entre(h, 1, 9) * (niveau && h() < 0.4 ? -1 : 1), x = entre(h, 2, 7 + niveau), y = a * x + b;
  if (y <= 0) return null;
  if (i % 3 === 0) {
    if (niveau > 1 && h() < 0.5) return nombre(null, x * x + Math.abs(b), { consigne: T("Si {f}, combien vaut f({x}) ?", { f: `f(x) = x² + ${Math.abs(b)}`, x }) });
    return nombre(null, y, { consigne: T("Si {f}, combien vaut f({x}) ?", { f: ecrire(a, b), x }) });
  }
  if (i % 3 === 1) return nombre(null, x, { consigne: T("Si {f}, pour quel nombre x a-t-on f(x) = {y} ?", { f: ecrire(a, b), y }) });
  const u = entre(h, 0, 2), v = u + entre(h, 1, 3), f = (k) => a * k + b;
  if (f(u) < 0) return null;
  return qcm(h, { consigne: T("Quelle fonction donne f({a}) = {b} et f({c}) = {d} ?", { a: u, b: f(u), c: v, d: f(v) }), bonne: ecrire(a, b), leurres: melanger(h, [[a + 1, b], [a, b + 1], [a + 1, f(u) - (a + 1) * u], [a - 1, f(v) - (a - 1) * v]].filter(([k, m]) => k > 1 && m).map((l) => ecrire(...l))) });
}
function secondDegre(h, niveau, i) {
  const p = entre(h, 1, 4 + niveau), q = p + entre(h, 1, 4 + niveau), s = p + q, forme = `x² − ${s}x + ${p * q} = 0`, facteurs = `(x − ${p})(x − ${q}) = 0`;
  if (i % 3 === 0) return nombre([facteurs], q, { consigne: T("Quelle est la plus grande solution de cette équation ?") });
  if (i % 3 === 1) {
    const paire = (a, b) => T("{a} et {b}", { a, b });
    return qcm(h, { consigne: T("Quelles sont les deux solutions de cette équation ?"), question: [niveau || h() < 0.5 ? forme : facteurs], bonne: paire(p, q), leurres: melanger(h, [paire(p, q + 1), paire(p + q, p * q), paire(-q, -p), paire(p + 1, q + 1), paire(p - 1, q + 1)]) });
  }
  return nombre([forme], q, { consigne: T("Quelle est la plus grande solution de cette équation ?") });
}
function sommes(h, niveau, i) {
  if (i % 3 === 0) { const n = entre(h, 4, [10, 20, 40, 100][niveau]); return nombre(null, (n * (n + 1)) / 2, { consigne: T("Combien font tous les nombres de 1 à {n}, additionnés ?", { n }) }); }
  if (i % 3 === 1) {
    const n = entre(h, 3, 6 + niveau * 2), l = Array.from({ length: n }, (_, k) => 2 * k + 1), vus = n > 6 ? [...l.slice(0, 3), "…", ...l.slice(-2)] : l;
    return nombre(vus.flatMap((x, k) => (k ? ["+", x] : [x])), n * n, { consigne: T("Quelle est la somme de ces nombres impairs ? Il y en a {n}", { n }) });
  }
  const n = entre(h, 2, 5 + niveau);
  return niveau && h() < 0.4 ? nombre(T("À l'étape 1, 3 personnes reçoivent un message. Chacune l'envoie à 3 nouvelles personnes à l'étape 2, et ainsi de suite. Combien de nouvelles personnes le reçoivent à l'étape {n} ?", { n: 3 + (n % 3) }), 3 ** (3 + (n % 3)), resous)
    : nombre(T("Tu plies une feuille en deux {n} fois de suite. Combien de couches de papier y a-t-il ?", { n }), 2 ** n, resous);
}
const TRIANGLES = [[2, 3, 4], [3, 4, 5], [3, 5, 7], [4, 5, 6], [4, 6, 7], [5, 6, 8], [5, 7, 9], [6, 7, 9]];
function semblables(h, niveau, i) {
  const k = entre(h, 2, 4 + niveau), a = entre(h, 2, 5 + niveau), b = entre(h, 2, 6 + niveau);
  if (a === b) return null;
  if (i % 4 === 0) return nombre(T("Un poteau de {a} m a une ombre de {b} m. Au même moment, l'ombre d'un arbre mesure {c} m. Combien de mètres mesure l'arbre ?", { a, b, c: b * k }), a * k, resous);
  if (i % 4 === 1) { const [p, m, g] = tirer(h, TRIANGLES.slice(0, 5 + niveau)); return nombre(T("Deux triangles ont la même forme. Les côtés du premier mesurent {a}, {b} et {c} cm. Le plus petit côté du second mesure {d} cm. Combien de centimètres mesure son plus grand côté ?", { a: p, b: m, c: g, d: p * k }), g * k, resous); }
  if (i % 4 === 2) return nombre(T("Une photo fait {a} cm de large et {b} cm de haut. On l'agrandit pour qu'elle fasse {c} cm de large. Combien de centimètres fait-elle de haut ?", { a: a * 2, b: b * 2, c: a * 2 * k }), b * 2 * k, resous);
  return auChoix(h, T("On multiplie par {k} les côtés d'un carré. Par combien son aire est-elle multipliée ?", { k }), k * k, [k, k * 2, k * 4, k * k * k, k + 2], resous);
}

export const SECTIONS_SUITE = [
  ["Écrire les nombres", [
    ["arrondir", "Arrondir", "Regarde le chiffre à droite de celui que tu arrondis : de 0 à 4, tu ne changes rien ; de 5 à 9, tu ajoutes un.", arrondir],
    ["romains", "Les chiffres romains", "I vaut 1, V 5, X 10, L 50, C 100, D 500 et M 1000. Un signe plus petit placé avant un plus grand se soustrait : IV vaut 4.", romains],
    ["binaire", "Le binaire", "Les ordinateurs comptent avec 0 et 1. De droite à gauche, les places valent 1, 2, 4, 8, 16… : chaque fois le double.", binaire],
  ]],
  ["La vie de tous les jours", [
    ["monnaie", "Payer et rendre la monnaie", "Pour rendre la monnaie, avance du prix jusqu'à la somme donnée. Pour comparer deux paquets, cherche le prix d'un seul objet.", monnaie],
    ["interets", "Les intérêts", "L'intérêt d'un an est un pourcentage de la somme placée. Si on le laisse, il rapporte à son tour l'année suivante.", interets],
    ["ensembles", "Les groupes qui se croisent", "Si tu additionnes les deux groupes, ceux qui sont dans les deux comptent deux fois. Enlève-les une fois.", ensembles],
  ]],
  ["Vers les fonctions", [
    ["fonctions", "Les fonctions", "Une fonction est une machine : tu donnes un nombre x, elle rend f(x). Si f(x) = 2x + 1, alors f(3) = 7.", fonctions],
    ["second-degre", "Les équations avec x²", "Pour x² − 5x + 6 = 0, cherche deux nombres dont la somme est 5 et le produit 6 : 2 et 3.", secondDegre],
    ["sommes", "Les longues additions", "Pour additionner de 1 à 10, associe 1 et 10, 2 et 9… Chaque paire fait 11, et il y a 5 paires.", sommes],
    ["semblables", "Agrandir une figure", "Quand deux figures ont la même forme, toutes les longueurs sont multipliées par le même nombre.", semblables],
  ]],
];
