// Valeurs absolues, factorielles, triangle de Pascal, droites parallèles, angles dans un cercle, carrelage, forfaits, moyennes pondérées, écarts et réseaux : la suite du cours de maths.
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { nombre } from "./maths-base.js";

const resous = { consigne: T("Résous le problème") }, probleme = (question, r) => nombre(question, r, resous), dire = (consigne, r) => nombre(null, r, { consigne });
const signe = (n) => (n < 0 ? `−${-n}` : String(n));

/* ---------- Des nombres à découvrir ---------- */

function absolue(h, niveau, i) {
  const n = entre(h, 2, 9 + niveau * 8), a = entre(h, 1, 9 + niveau * 5);
  if (i % 4 === 0) { if (!niveau || h() < 0.4) return dire(T("Combien vaut cette valeur absolue : {e} ?", { e: `|${signe(h() < 0.7 ? -n : n)}|` }), n); const b = a + n; return dire(T("Combien vaut cette valeur absolue : {e} ?", { e: h() < 0.7 ? `|${a} − ${b}|` : `|${b} − ${a}|` }), n); }
  if (i % 4 === 1) { const b = entre(h, -4 - niveau * 4, 9 + niveau * 4); return b === -a ? null : dire(T("Quelle distance y a-t-il entre {a} et {b} sur la droite des nombres ?", { a: signe(-a), b: signe(b) }), Math.abs(b + a)); }
  if (i % 4 === 2) return dire(T("Combien de nombres entiers, négatifs compris, ont une valeur absolue plus petite que {n} ?", { n }), 2 * n - 1);
  return dire(T("Deux nombres sont à la même distance de {a}. Cette distance est {n}. Quel est le plus grand des deux ?", { a, n }), a + n);
}
export const factorielle = (n) => (n < 2 ? 1 : n * factorielle(n - 1));
function factorielles(h, niveau, i) {
  const n = entre(h, 3, 4 + niveau);
  if (i % 5 === 0) return dire(T("Combien vaut {n}! ?", { n }), factorielle(n));
  if (i % 5 === 1) return probleme(T("De combien de façons peux-tu ranger {n} livres différents sur une étagère ?", { n }), factorielle(n));
  if (i % 5 === 2) return dire(T("{n}! = {a}. Combien vaut {m}! ?", { n, a: factorielle(n), m: n + 1 }), factorielle(n + 1));
  if (i % 5 === 3) { const a = entre(h, 4, 8 + niveau * 2), b = a - entre(h, 1, niveau ? 2 : 1); return dire(T("Combien vaut {a}! ÷ {b}! ?", { a, b }), factorielle(a) / factorielle(b)); }
  return probleme(T("{n} personnes se mettent en file. L'une d'elles doit rester la première. Combien d'ordres sont possibles ?", { n }), factorielle(n - 1));
}
/** La ligne du triangle de Pascal qui commence par 1, n. */
export const lignePascal = (n) => { let l = [1]; for (let k = 0; k < n; k++) l = [1, ...l.slice(1).map((x, j) => x + l[j]), 1]; return l; };
function pascal(h, niveau, i) {
  const n = entre(h, 3, 5 + niveau), l = lignePascal(n);
  if (i % 4 === 0) { const s = lignePascal(n + 1), k = entre(h, 1, n); return dire(T("Une ligne du triangle de Pascal est : {l}. Voici la suivante : {x}. Quel nombre remplace □ ?", { l: l.join(", "), x: s.map((x, j) => (j === k ? "□" : x)).join(", ") }), s[k]); }
  if (i % 4 === 1) { const k = entre(h, 0, n - 1); return dire(T("Dans le triangle de Pascal, {a} et {b} sont côte à côte. Quel nombre est écrit juste en dessous, entre les deux ?", { a: l[k], b: l[k + 1] }), l[k] + l[k + 1]); }
  if (i % 4 === 2) return dire(T("Une ligne du triangle de Pascal est : {l}. Quel est le total de cette ligne ?", { l: l.join(", ") }), 2 ** n);
  const k = entre(h, 2, Math.min(n - 1, 3)); return probleme(T("Tu choisis {k} fruits différents parmi {n}. L'ordre ne compte pas. Combien de choix sont possibles ?", { k, n }), l[k]);
}

/* ---------- Droites et cercles ---------- */

const angle = (h, niveau, a, b) => { const pas = [10, 5, 1, 1][niveau]; return pas * entre(h, Math.ceil(a / pas), Math.floor(b / pas)); };
function paralleles(h, niveau, i) {
  const a = angle(h, niveau, 30, 150); if (a === 90) return null;
  if (i % 5 === 0) return dire(T("Deux droites parallèles sont coupées par une troisième. Un des angles mesure {a}°. Combien de degrés mesure l'angle placé au même endroit, sur l'autre parallèle ?", { a }), a);
  if (i % 5 === 1) return dire(T("Deux droites parallèles sont coupées par une troisième. Entre les parallèles, d'un même côté de la troisième, il y a deux angles. L'un mesure {a}°. Combien de degrés mesure l'autre ?", { a }), 180 - a);
  if (i % 5 === 2) return dire(T("Dans un parallélogramme, un angle mesure {a}°. Combien de degrés mesure l'angle voisin ?", { a }), 180 - a);
  if (i % 5 === 3) return dire(T("Dans un parallélogramme, un angle mesure {a}°. Combien de degrés mesure l'angle opposé ?", { a }), a);
  const s = angle(h, niveau, 30, 80), g = angle(h, niveau, 40, 85); return dire(T("Dans un triangle, on trace une droite parallèle à la base. Elle forme en haut un petit triangle. L'angle du sommet mesure {s}° et l'angle de la base, à gauche, {g}°. Combien de degrés mesure l'angle du petit triangle, à droite ?", { s, g }), 180 - s - g);
}
function inscrits(h, niveau, i) {
  const a = angle(h, niveau, 20, 85);
  if (i % 4 === 0) return dire(T("Un angle a sa pointe au centre d'un cercle et mesure {a}°. Un autre a sa pointe sur le cercle et découpe le même arc. Combien de degrés mesure-t-il ?", { a: 2 * a }), a);
  if (i % 4 === 1) return dire(T("Un angle a sa pointe sur un cercle et mesure {a}°. Un autre a sa pointe au centre et découpe le même arc. Combien de degrés mesure-t-il ?", { a }), 2 * a);
  if (i % 4 === 2) return dire(T("Un triangle a ses trois sommets sur un cercle, et un de ses côtés est un diamètre. Un de ses angles mesure {a}°. Combien de degrés mesure le plus petit des deux autres ?", { a }), 90 - a);
  return dire(T("Deux angles ont leur pointe sur un cercle et découpent le même arc. Le premier mesure {a}°. Combien de degrés mesure le second ?", { a }), a);
}

/* ---------- Avant de payer ---------- */

function carrelage(h, niveau, i) {
  const a = entre(h, 3, 6 + niveau * 2), b = entre(h, 2, 4 + niveau);
  if (i % 4 === 0) { const c = tirer(h, [5, 8, 10, 12].slice(0, 2 + niveau)), r = Math.ceil((a * b) / c); return r < 2 || (a * b) % c === 0 ? null : probleme(T("Un mur mesure {a} m sur {b} m. Un pot de peinture couvre {c} m². Combien de pots dois-tu acheter ?", { a, b, c }), r); }
  if (i % 4 === 1) { const c = tirer(h, [10, 20, 25, 30, 50].slice(0, 2 + niveau)); return probleme(T("Un plancher mesure {a} cm sur {b} cm. Tu le couvres de carreaux carrés de {c} cm de côté. Combien de carreaux te faut-il ?", { a: a * 2 * c, b: b * 2 * c, c }), 4 * a * b); }
  if (i % 4 === 2) { const d = entre(h, 1, 2); return probleme(T("Tu poses une bordure tout autour d'une pièce de {a} m sur {b} m, sauf devant une porte large de {d} m. Combien de mètres de bordure te faut-il ?", { a, b, d }), 2 * (a + b) - d); }
  const s = entre(h, 2, 4); return probleme(T("Un mur de {a} m sur {b} m a une fenêtre de {s} m². Combien de mètres carrés dois-tu peindre, sans la fenêtre ?", { a, b, s }), a * b - s);
}
const VELOS = [T("Le vélo A"), T("Le vélo B")];
function forfaits(h, niveau, i) {
  const a = entre(h, 3, 6 + niveau * 3), b = entre(h, 2, 3 + niveau), n = entre(h, 3, 8 + niveau * 4);
  if (i % 4 === 0) return probleme(T("Un taxi demande {a} $ au départ, puis {b} $ par kilomètre. Combien de dollars coûte un trajet de {n} km ?", { a, b, n }), a + b * n);
  if (i % 4 === 1) return probleme(T("Un taxi demande {a} $ au départ, puis {b} $ par kilomètre. Un trajet a coûté {t} $. Combien de kilomètres fait ce trajet ?", { a, b, t: a + b * n }), n);
  if (i % 4 === 2) { const c = entre(h, 10, 20 + niveau * 5), d = entre(h, 2, 5 + niveau * 2); return probleme(T("Le gym A demande {a} $ d'inscription, puis {b} $ par mois. Le gym B demande {c} $ par mois, sans inscription. Au bout de combien de mois ont-ils coûté le même prix ?", { a: d * n, b: c, c: c + d }), n); }
  const c = b + entre(h, 1, 3), fixe = entre(h, 4, 10 + niveau * 4), x = fixe + b * n, y = c * n;
  return x === y ? null : qcm(h, { consigne: T("Louer le vélo A coûte {a} $, plus {b} $ par heure. Le vélo B coûte {c} $ par heure. Lequel est le moins cher pour {n} heures ?", { a: fixe, b, c, n }), bonne: VELOS[Number(y < x)], leurres: VELOS, ordre: true });
}

/* ---------- Résumer des nombres ---------- */

function ponderees(h, niveau, i) {
  if (i % 3 === 0) { const p = tirer(h, niveau ? [10, 20, 30, 40, 60, 70, 80] : [20, 40, 60, 80]), pas = niveau > 1 ? 5 : 10, a = pas * entre(h, 50 / pas, 100 / pas), b = pas * entre(h, 50 / pas, 100 / pas), r = (p * a + (100 - p) * b) / 100; return a === b || !Number.isInteger(r) ? null : probleme(T("Ton examen compte pour {p} % de la note finale et ton travail pour {q} %. Tu as {a} à l'examen et {b} au travail. Quelle est ta note finale ?", { p, q: 100 - p, a, b }), r); }
  if (i % 3 === 1) { const k = entre(h, 2, 3 + niveau), m = entre(h, 60, 85), d = tirer(h, [-1, 1]) * entre(h, 1, 3 + niveau); return m - k * d > 100 || m - k * d < 40 ? null : probleme(T("Un examen compte autant que {k} devoirs. Tu as {a} à l'examen et {b} à ton seul devoir. Quelle est ta moyenne ?", { k, a: m + d, b: m - k * d }), m); }
  const n = entre(h, 2, 5 + niveau), m = entre(h, 2, 5 + niveau), a = entre(h, 6, 20), b = entre(h, 21, 45 + niveau * 5), r = (n * a + m * b) / (n + m);
  return Number.isInteger(r) ? probleme(T("{n} personnes ont {a} ans et {m} personnes ont {b} ans. Quel est leur âge moyen ?", { n, a, m, b }), r) : null;
}
export const moyenne = (l) => l.reduce((s, x) => s + x, 0) / l.length, ecartMoyen = (l) => { const m = moyenne(l); return moyenne(l.map((x) => Math.abs(x - m))); };
/** Des nombres dont la moyenne est m et dont les écarts à m donnent une moyenne entière. */
function autour(h, m, e, n) { const l = []; let reste = (n * e) / 2, k = n / 2; for (const s of [1, -1]) { reste = (n * e) / 2; for (let j = k; j > 0; j--) { const d = j === 1 ? reste : entre(h, 0, reste); l.push(m + s * d); reste -= d; } } return melanger(h, l); }
function ecarts(h, niveau, i) {
  const n = niveau > 1 ? 6 : 4, e = entre(h, 1, 3 + niveau), m = 3 + Math.max(10, (e * n) / 2) + entre(h, 0, 8 + niveau * 8);
  if (i % 3 === 2) { const l = melanger(h, [1, 2, 3, 4, 5]).slice(0, 4).map((x) => autour(h, m, x, 4)), mieux = l.reduce((a, b) => (ecartMoyen(a) < ecartMoyen(b) ? a : b)), dit = (x) => x.join(", "); return qcm(h, { consigne: T("Ces listes ont toutes la même moyenne : {m}. Dans laquelle les nombres en sont-ils les plus proches ?", { m }), bonne: dit(mieux), leurres: l.filter((x) => x !== mieux).map(dit) }); }
  const l = autour(h, m, e, n); if (new Set(l).size < 3) return null;
  return i % 3 ? dire(T("Voici des nombres : {l}. Quel est leur écart moyen à la moyenne ?", { l: l.join(", ") }), e) : dire(T("La moyenne de ces nombres est {m} : {l}. Quel est leur écart moyen à cette moyenne ?", { m, l: l.join(", ") }), e);
}

/* ---------- Des points et des routes ---------- */

const voisins = (l, x) => l.flatMap((r) => (r[0] === x ? [r[1]] : r[1] === x ? [r[0]] : []));
export const lireRoutes = (s) => s.split(", ").map((r) => r.split("–"));
/** Le plus court chemin d'une ville à une autre, ville par ville. */
export function cheminVilles(l, x, y) {
  const vus = new Set([x]); let bouts = [[x]];
  while (bouts.length) { const fini = bouts.find((c) => c.at(-1) === y); if (fini) return fini; bouts = bouts.flatMap((c) => voisins(l, c.at(-1)).filter((v) => !vus.has(v) && vus.add(v)).map((v) => [...c, v])); }
  return null;
}
export const impaires = (l) => [...new Set(l.flat())].sort().filter((x) => voisins(l, x).length % 2);
const VILLES = ["A", "B", "C", "D", "E", "F", "G"], OUI_NON = [T("Oui"), T("Non")];
function reseau(h, niveau) {
  const noms = VILLES.slice(0, 5 + Math.min(2, niveau)), l = noms.slice(1).map((x, k) => [noms[entre(h, Math.max(0, k - 1), k)], x]), dit = (r) => r.join("–"), possibles = noms.flatMap((a, k) => noms.slice(k + 1).map((b) => [a, b])).filter((r) => !l.some((x) => dit(x) === dit(r)));
  return [noms, [...l, ...melanger(h, possibles).slice(0, entre(h, 1, 2 + (niveau > 1)))].sort((a, b) => (dit(a) < dit(b) ? -1 : 1))];
}
function reseaux(h, niveau, i) {
  const [noms, l] = reseau(h, niveau), v = { l: l.map((r) => r.join("–")).join(", ") };
  if (i % 4 === 0) { const x = tirer(h, noms); return dire(T("Voici les routes entre des villes : {l}. Combien de routes touchent la ville {x} ?", { ...v, x }), voisins(l, x).length); }
  if (i % 4 === 1) { const [x, y] = melanger(h, noms), n = cheminVilles(l, x, y).length - 1; return n < 2 ? null : dire(T("Voici les routes entre des villes : {l}. Combien de routes prends-tu, au minimum, pour aller de {x} à {y} ?", { ...v, x, y }), n); }
  if (i % 4 === 2) { const n = entre(h, 5, 12 + niveau * 6); return dire(T("{n} villes n'ont encore aucune route. Combien de routes faut-il, au minimum, pour pouvoir aller de chaque ville à toutes les autres ?", { n }), n - 1); }
  const voulu = h() < 0.5, oui = impaires(l).length < 3;
  return oui !== voulu ? null : qcm(h, { consigne: T("Voici les routes entre des villes : {l}. Peux-tu faire un voyage qui passe par chaque route une fois, et une seule ?", v), bonne: OUI_NON[Number(!oui)], leurres: OUI_NON, ordre: true });
}

export const SECTIONS_QUATER = [
  ["Des nombres à découvrir", [
    ["absolue", "La valeur absolue", "La valeur absolue d'un nombre est sa distance à zéro. On l'écrit entre deux barres verticales. Celle de −5 est 5, et celle de 5 est aussi 5.", absolue],
    ["factorielles", "Les factorielles", "4! se lit « factorielle 4 » et vaut 4 × 3 × 2 × 1 = 24. C'est le nombre de façons de ranger 4 objets différents.", factorielles],
    ["pascal", "Le triangle de Pascal", "Chaque ligne commence et finit par 1. Chaque autre nombre est la somme des deux nombres placés au-dessus de lui.", pascal],
  ]],
  ["Droites et cercles", [
    ["paralleles", "Les droites parallèles", "Une droite qui coupe deux parallèles fait les mêmes angles avec l'une et avec l'autre. Sur une droite, deux angles voisins font 180° ensemble.", paralleles],
    ["inscrits", "Les angles dans un cercle", "Un angle qui a sa pointe au centre vaut le double de celui qui a sa pointe sur le cercle, s'ils découpent le même arc.", inscrits],
  ]],
  ["Avant de payer", [
    ["carrelage", "Peindre et carreler", "Calcule l'aire à couvrir, puis divise par l'aire que couvre un pot ou un carreau. On n'achète pas un morceau de pot : arrondis vers le haut.", carrelage],
    ["forfaits", "Comparer deux tarifs", "Un tarif a souvent une partie fixe et une partie qui dépend de la quantité. Calcule les deux, puis additionne.", forfaits],
  ]],
  ["Résumer des nombres", [
    ["ponderees", "La moyenne pondérée", "Quand une note compte plus qu'une autre, multiplie chaque note par son poids. Additionne, puis divise par le total des poids.", ponderees],
    ["ecarts", "L'écart à la moyenne", "Cherche la distance de chaque nombre à la moyenne, puis fais la moyenne de ces distances. Plus elle est petite, plus les nombres se ressemblent.", ecarts],
  ]],
  ["Des points et des routes", [
    ["reseaux", "Les réseaux", "Un réseau, ce sont des points reliés par des traits, comme des villes et des routes. A–B veut dire qu'une route relie A et B, dans les deux sens.", reseaux],
  ]],
];
