// Fibonacci, nombres en triangle, motifs, division de fractions, logarithmes, mise en facteurs, aiguilles, cubes peints, pieds et pouces, épargne : la suite du cours de maths.
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { nombre } from "./maths-base.js";

const resous = { consigne: T("Résous le problème") }, probleme = (question, r) => nombre(question, r, resous), dire = (consigne, r) => nombre(null, r, { consigne });

/* ---------- Des suites célèbres ---------- */

/** n nombres : chacun est la somme des deux d'avant. */
export const additive = (a, b, n) => { const l = [a, b]; while (l.length < n) l.push(l.at(-1) + l.at(-2)); return l; };
function fibonacci(h, niveau, i) {
  const l = additive(entre(h, 1, 3 + niveau), entre(h, 1, 4 + niveau * 2), 6);
  if (i % 4 === 0) return dire(T("Dans cette suite, chaque nombre est la somme des deux précédents : {l}. Quel nombre vient ensuite ?", { l: l.slice(0, 5).join(", ") }), l[5]);
  if (i % 4 === 1) { const k = entre(h, niveau > 1 ? 0 : 2, 4); return dire(T("Dans cette suite, chaque nombre est la somme des deux précédents : {l}. Quel nombre remplace □ ?", { l: l.map((x, j) => (j === k ? "□" : x)).join(", ") }), l[k]); }
  if (i % 4 === 2) { const n = entre(h, 3, 5 + niveau); return probleme(T("Tu montes un escalier de {n} marches. À chaque pas, tu montes une ou deux marches. De combien de façons peux-tu arriver en haut ?", { n }), additive(1, 2, n).at(-1)); }
  const n = entre(h, 6, 8 + niveau * 2); return dire(T("La suite de Fibonacci commence par 1, 1, 2, 3, 5. Chaque nombre est la somme des deux précédents. Quel est le nombre numéro {n} ?", { n }), additive(1, 1, n).at(-1));
}
export const triangle = (n) => (n * (n + 1)) / 2;
function triangulaires(h, niveau, i) {
  const n = entre(h, 3, 6 + niveau * 2);
  if (i % 4 === 0) return probleme(T("Des boules forment un triangle : 1 dans la première rangée, 2 dans la deuxième, 3 dans la troisième, et ainsi de suite. Il y a {n} rangées. Combien de boules y a-t-il en tout ?", { n }), triangle(n));
  if (i % 4 === 1) return probleme(T("Un triangle de boules a {n} rangées et {t} boules en tout. Chaque rangée a une boule de plus que la précédente. Combien de boules y aura-t-il en tout avec une rangée de plus ?", { n, t: triangle(n) }), triangle(n + 1));
  if (i % 4 === 2) return probleme(T("Tu ranges {t} boules en triangle : 1 dans la première rangée, 2 dans la deuxième, 3 dans la troisième, et ainsi de suite. Combien de rangées obtiens-tu ?", { t: triangle(n) }), n);
  return probleme(T("Un triangle de {a} rangées et un triangle de {b} rangées forment ensemble un carré de boules. Combien de boules a ce carré ?", { a: n, b: n - 1 }), n * n);
}
function motifs(h, niveau, i) {
  const n = entre(h, 3, 8 + niveau * 5);
  if (i % 5 === 0) return probleme(T("Tu alignes des carrés faits d'allumettes. Deux carrés voisins partagent une allumette. Combien d'allumettes te faut-il pour {n} carrés ?", { n }), 3 * n + 1);
  if (i % 5 === 1) return probleme(T("Tu alignes des triangles faits d'allumettes. Deux triangles voisins partagent une allumette. Combien d'allumettes te faut-il pour {n} triangles ?", { n }), 2 * n + 1);
  if (i % 5 === 2) return probleme(T("Tu alignes des carrés faits d'allumettes. Deux carrés voisins partagent une allumette. Tu utilises {t} allumettes. Combien de carrés obtiens-tu ?", { t: 3 * n + 1 }), n);
  if (i % 5 === 3) return probleme(T("Quatre personnes peuvent s'asseoir à une table carrée, une de chaque côté. Tu colles {n} tables pour en faire une seule, toute droite. Combien de personnes peuvent s'y asseoir ?", { n }), 2 * n + 2);
  return probleme(T("Un seul rang de tables carrées, collées les unes aux autres, a {t} places : une par côté libre. Combien de tables y a-t-il ?", { t: 2 * n + 2 }), n);
}

/* ---------- Défaire un calcul ---------- */

const PARTS = [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [2, 5], [3, 5], [3, 8], [5, 6], [4, 5]];
function diviserFractions(h, niveau, i) {
  const [a, b] = tirer(h, PARTS.slice(0, 5 + Math.min(5, niveau * 2))), k = entre(h, 1, 2 + niveau), n = a * k, r = b * k;
  if (i % 4 === 0) { const d = entre(h, 2, 5 + niveau), m = entre(h, 2, 5 + niveau * 2); return probleme(T("Un verre contient {f} L. Combien de verres remplis-tu avec {n} L ?", { f: `1/${d}`, n: m }), m * d); }
  if (i % 4 === 1) return n < 2 ? null : probleme(T("Une recette demande {f} de tasse de farine. Tu as {n} tasses de farine. Combien de fois peux-tu faire la recette ?", { f: `${a}/${b}`, n }), r);
  if (i % 4 === 2) return dire(T("Combien vaut cette division : {e} ?", { e: `${n} ÷ ${a}/${b}` }), r);
  const [c, d] = tirer(h, PARTS), v = (c * b) / (d * a); return v < 2 || !Number.isInteger(v) ? null : dire(T("Combien vaut cette division : {e} ?", { e: `${c}/${d} ÷ ${a}/${b}` }), v);
}
const INDICES = { 2: "₂", 3: "₃", 5: "₅", 10: "₁₀" }, HAUTS = { 2: 10, 3: 5, 5: 4, 10: 6 };
export const log = (b, x) => `log${INDICES[b]} ${x}`;
function logarithmes(h, niveau, i) {
  const b = tirer(h, niveau ? [2, 3, 5, 10] : [2, 3, 10]), n = entre(h, 2, Math.min(HAUTS[b], 4 + niveau * 2)), x = b ** n;
  if (i % 4 === 0) return dire(T("À quelle puissance faut-il élever {b} pour obtenir {x} ?", { b, x }), n);
  if (i % 4 === 1) return dire(T("Combien vaut ce logarithme : {e} ?", { e: log(b, x) }), n);
  if (i % 4 === 2) { const k = entre(h, 3, 6 + niveau); return probleme(T("Le nombre de bactéries double chaque heure. Au départ, il y en a une seule. Au bout de combien d'heures y en a-t-il {x} ?", { x: 2 ** k }), k); }
  const c = tirer(h, [2, 3, 10]), u = entre(h, 1, 3), v = entre(h, 1, 2 + Math.min(1, niveau)); return u === v ? null : dire(T("On sait que {p} et que {q}. Combien vaut {r} ?", { p: `${log(c, c ** u)} = ${u}`, q: `${log(c, c ** v)} = ${v}`, r: log(c, c ** (u + v)) }), u + v);
}
const terme = (n, lettre = "") => `${n < 0 ? "−" : "+"} ${Math.abs(n) === 1 && lettre ? "" : Math.abs(n)}${lettre}`;
/** x² + sx + p, et (x + a)(x + b). */
export const developpe = (a, b) => ["x²", ...(a + b ? [terme(a + b, "x")] : []), terme(a * b)].join(" "), facteurs = (a, b) => { const [u, v] = [a, b].sort((x, y) => x - y); return `(x ${terme(u)})(x ${terme(v)})`; };
function factoriser(h, niveau, i) {
  const s = () => (niveau > 1 && h() < 0.4 ? -1 : 1), a = s() * entre(h, 1, 5 + niveau), b = s() * entre(h, 1, 5 + niveau);
  if (i % 4 === 0) return a + b === 0 ? null : qcm(h, { consigne: T("Quelle multiplication donne ce résultat : {e} ?", { e: developpe(a, b) }), bonne: facteurs(a, b), leurres: melanger(h, [[a + 1, b], [a, b + 1], [a * b, 1], [-a, -b], [a, b + 2], [a + b, 1], [a + 2, b]].filter(([x, y]) => x && y && !(x + y === a + b && x * y === a * b)).map(([x, y]) => facteurs(x, y))) });
  if (i % 4 === 1) { const c = Math.abs(a), d = Math.abs(b); return dire(T("Complète cette multiplication : {e}. Quel nombre remplace □ ?", { e: `${developpe(c, d)} = (x + ${c})(x + □)` }), d); }
  if (i % 4 === 2) { const k = entre(h, 2, 6 + niveau), c = entre(h, 2, 6 + niveau); return dire(T("On écrit le nombre commun devant la parenthèse : {e}. Quel nombre remplace □ ?", { e: `${k}x + ${k * c} = ${k}(x + □)` }), c); }
  const c = entre(h, 2, 8 + niveau * 2); return dire(T("Le même nombre remplace les deux □ : {e}. Lequel ?", { e: `x² − ${c * c} = (x − □)(x + □)` }), c);
}

/* ---------- Des formes et des angles ---------- */

function aiguilles(h, niveau, i) {
  const petit = (x) => { const d = ((x % 360) + 360) % 360; return Math.min(d, 360 - d); };
  if (i % 5 === 0) { const n = entre(h, 1, 11); return dire(T("La grande aiguille d'une horloge est sur le 12 et la petite sur le {h}. Combien de degrés mesure le plus petit angle entre les deux ?", { h: n }), petit(30 * n)); }
  if (i % 5 === 1) { const n = (niveau ? 1 : 5) * entre(h, 2, niveau ? 59 : 11); return dire(T("De combien de degrés la grande aiguille d'une horloge tourne-t-elle en {n} minutes ?", { n }), 6 * n); }
  if (i % 5 === 2) { const n = entre(h, 2, 11); return dire(T("De combien de degrés la petite aiguille d'une horloge tourne-t-elle en {n} heures ?", { n }), 30 * n); }
  if (i % 5 === 3) { const n = (niveau ? 1 : 5) * entre(h, 2, niveau ? 59 : 11); return dire(T("La grande aiguille d'une horloge a tourné de {a}°. Combien de minutes ont passé ?", { a: 6 * n }), n); }
  const n = entre(h, 1, 11); return dire(T("La grande aiguille d'une horloge est sur le 6. La petite est juste au milieu, entre le {a} et le {b}. Combien de degrés mesure le plus petit angle entre les deux ?", { a: n, b: n + 1 }), petit(30 * n + 15 - 180));
}
function cubesPeints(h, niveau, i) {
  const n = entre(h, 4, 6 + niveau), v = { n };
  if (i % 4 === 0) return probleme(T("Tu peins un grand cube, puis tu le coupes en petits cubes égaux, {n} par arête. Combien de petits cubes ont exactement trois faces peintes ?", v), 8);
  if (i % 4 === 1) return probleme(T("Tu peins un grand cube, puis tu le coupes en petits cubes égaux, {n} par arête. Combien de petits cubes ont exactement deux faces peintes ?", v), 12 * (n - 2));
  if (i % 4 === 2) return probleme(T("Tu peins un grand cube, puis tu le coupes en petits cubes égaux, {n} par arête. Combien de petits cubes ont une seule face peinte ?", v), 6 * (n - 2) ** 2);
  return probleme(T("Tu peins un grand cube, puis tu le coupes en petits cubes égaux, {n} par arête. Combien de petits cubes n'ont aucune face peinte ?", v), (n - 2) ** 3);
}

/* ---------- Mesurer et économiser ---------- */

function pouces(h, niveau, i) {
  const a = entre(h, 2, 6 + niveau), b = entre(h, 2, 11);
  if (i % 5 === 0) return probleme(T("Un mur mesure {a} pieds et {b} pouces. Combien de pouces cela fait-il en tout ?", { a, b }), 12 * a + b);
  if (i % 5 === 1) return probleme(T("Une planche mesure {n} pouces. Tu la mesures en pieds. Combien de pouces reste-t-il après {a} pieds ?", { n: 12 * a + b, a }), b);
  if (i % 5 === 2) return probleme(T("Combien de pieds y a-t-il dans {n} verges ?", { n: a * 2 }), a * 6);
  if (i % 5 === 3) return probleme(T("Un sac pèse {n} livres. Combien d'onces cela fait-il ?", { n: a }), a * 16);
  const n = 2 * entre(h, 5, 15 + niveau * 8); return probleme(T("Un pouce fait environ 2,5 cm. La diagonale d'un écran mesure {n} pouces. Combien de centimètres cela fait-il environ ?", { n }), 2.5 * n);
}
function epargne(h, niveau, i) {
  const a = 5 * entre(h, 2, 6 + niveau * 2), n = entre(h, 3, 8 + niveau * 2);
  if (i % 5 === 0) { const b = a * n - 5 * entre(h, 0, a / 5 - 1); return b <= a * 2 ? null : probleme(T("Un vélo coûte {b} $. Tu mets {a} $ de côté chaque semaine. Combien de semaines te faut-il pour l'acheter ?", { a, b }), n); }
  if (i % 5 === 1) { const c = 10 * entre(h, 2, 10 + niveau * 5); return probleme(T("Tu as déjà {c} $. Tu ajoutes {a} $ chaque semaine. Combien de dollars auras-tu dans {n} semaines ?", { c, a, n }), c + a * n); }
  if (i % 5 === 2) { const d = 100 * entre(h, 8, 20 + niveau * 3), g = d + 50 * entre(h, 1, 5 + niveau); return probleme(T("Tu gagnes {a} $ par mois et tu en dépenses {b}. Combien de dollars peux-tu économiser en {n} mois ?", { a: g, b: d, n }), (g - d) * n); }
  if (i % 5 === 3) return probleme(T("Dans {n} mois, tu veux avoir {b} $. Tu pars de zéro. Combien de dollars dois-tu mettre de côté chaque mois ?", { n, b: a * 2 * n }), a * 2);
  const c = entre(h, 2, 5), k = entre(h, 2, 5 + Math.min(2, niveau)); return probleme(T("Tu achètes {k} cafés par semaine, à {a} $ chacun. Combien de dollars dépenses-tu en {n} semaines ?", { k, a: c, n }), k * c * n);
}

export const SECTIONS_QUINQUIES = [
  ["Des suites célèbres", [
    ["fibonacci", "La suite de Fibonacci", "1, 1, 2, 3, 5, 8, 13 : chaque nombre est la somme des deux précédents. On retrouve cette suite dans les pommes de pin et les tournesols.", fibonacci],
    ["triangulaires", "Les nombres en triangle", "1, 3, 6, 10, 15 : ce sont les boules d'un triangle dont chaque rangée a une boule de plus. Multiplie le nombre de rangées par le suivant, puis divise par 2.", triangulaires],
    ["motifs", "Les motifs qui grandissent", "Regarde ce qu'on ajoute à chaque étape. Le premier carré demande 4 allumettes, chaque carré suivant seulement 3.", motifs],
  ]],
  ["Défaire un calcul", [
    ["diviser-fractions", "Diviser par une fraction", "Diviser par 1/4, c'est chercher combien de quarts il y a. Il y en a 4 dans chaque unité : 3 ÷ 1/4 = 3 × 4 = 12.", diviserFractions],
    ["logarithmes", "Les logarithmes", "Un logarithme retrouve l'exposant. 2 × 2 × 2 = 8, donc 2³ = 8 et log₂ 8 = 3. Le petit nombre du bas est celui qu'on multiplie.", logarithmes],
    ["factoriser", "Retrouver les facteurs", "Pour écrire x² + 5x + 6 comme une multiplication, cherche deux nombres : leur somme est 5 et leur produit est 6. Ce sont 2 et 3 : (x + 2)(x + 3).", factoriser],
  ]],
  ["Des formes et des angles", [
    ["aiguilles", "Les angles de l'horloge", "Un tour complet fait 360°. D'un nombre au suivant, il y a 30°. La grande aiguille avance de 6° par minute.", aiguilles],
    ["cubes-peints", "Le cube peint", "Les petits cubes des coins ont trois faces peintes. Ceux des arêtes en ont deux, ceux du milieu des faces une seule, et ceux de l'intérieur aucune.", cubesPeints],
  ]],
  ["Mesurer et économiser", [
    ["pouces", "Pieds, pouces et livres", "Un pied fait 12 pouces, une verge fait 3 pieds et une livre fait 16 onces. Un pouce fait environ 2,5 cm.", pouces],
    ["epargne", "Mettre de l'argent de côté", "Multiplie ce que tu mets de côté par le nombre de semaines ou de mois. Pour savoir combien de temps il faut, divise.", epargne],
  ]],
];
