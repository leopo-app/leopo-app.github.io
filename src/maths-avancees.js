// Géométrie, algèbre et statistiques : la suite du cours de maths. Mêmes règles que maths.js.
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { arrondi, pgcd, f, nombre, auChoix } from "./maths-base.js";

const resous = { consigne: T("Résous le problème") };
const moins = (n) => String(n).replace("-", "−");
const lieu = (x, y) => `(${moins(x)}, ${moins(y)})`;
const simple = (n, d) => f(n / pgcd(n, d), d / pgcd(n, d));
/** Taper la réponse une fois sur deux, la choisir sinon. */
const taperOuChoisir = (h, i, question, r, leurres, plus) => (i % 2 ? nombre(question, r, plus) : auChoix(h, question, r, leurres.filter((x) => x > 0), plus));

/* ---------- Géométrie ---------- */

const POLYGONES = [[3, T("Triangle")], [4, T("Quadrilatère")], [5, T("Pentagone")], [6, T("Hexagone")], [8, T("Octogone")]];
const QUADRILATERES = [["carre", T("Carré")], ["rectangle", T("Rectangle")], ["losange", T("Losange")], ["trapeze", T("Trapèze")], ["parallelogramme", T("Parallélogramme")]];
function figures(h, niveau, i) {
  const [cotes, nom] = tirer(h, POLYGONES), visuel = { type: "polygone", cotes };
  if (i % 3 === 0) return qcm(h, { consigne: T("Quelle est cette figure ?"), visuel, bonne: nom, leurres: melanger(h, POLYGONES.map((p) => p[1])) });
  if (i % 3 === 1) { const [forme, n] = tirer(h, QUADRILATERES); return qcm(h, { consigne: T("Quel est le nom le plus précis de cette figure ?"), visuel: { type: "quadrilatere", forme }, bonne: n, leurres: melanger(h, QUADRILATERES.map((p) => p[1])) }); }
  return niveau > 1 ? nombre(null, (cotes - 2) * 180, { consigne: T("Combien font tous les angles de cette figure, en degrés ?"), visuel }) : nombre(null, cotes, { consigne: T("Combien de côtés a cette figure ?"), visuel });
}
function anglesManquants(h, niveau, i) {
  const consigne = T("Combien de degrés mesure l'angle marqué « ? » ?");
  if (i % 3 === 1) { const a = entre(h, 4, 14) * 10 + (niveau > 1 ? entre(h, 0, 9) : 0); return nombre(null, 180 - a, { consigne, visuel: { type: "angle-plat", degres: a } }); }
  if (niveau && i % 3 === 2) {
    if (niveau > 1 && h() < 0.5) { const [a, b, c] = [entre(h, 7, 11) * 10, entre(h, 7, 11) * 10, entre(h, 7, 11) * 10]; return nombre(T("Un quadrilatère a des angles de {a}°, {b}° et {c}°. Combien mesure le quatrième ?", { a, b, c }), 360 - a - b - c, resous); }
    const a = entre(h, 2, 14) * 10; return nombre(T("Un triangle a deux angles égaux. Le troisième mesure {a}°. Combien mesure chacun des deux autres ?", { a }), (180 - a) / 2, resous);
  }
  const pas = niveau > 1 ? 1 : 10, a = entre(h, 35 / pas, 80 / pas) * pas, b = entre(h, 35 / pas, 75 / pas) * pas;
  return nombre(null, 180 - a - b, { consigne, visuel: { type: "triangle-angles", angles: [a, b, 180 - a - b] } });
}
function aireTriangle(h, niveau, i) {
  const b = entre(h, 2, 6 + niveau) * 2, t = entre(h, 3, Math.min(9 + niveau, b * 1.5));
  if (niveau && i % 4 === 3) return nombre(T("L'aire d'un triangle est {a} cm². Sa base mesure {b} cm. Quelle est sa hauteur, en centimètres ?", { a: (b * t) / 2, b }), t, resous);
  const consigne = T("Quelle est l'aire de cette figure, en centimètres carrés ?");
  if (niveau > 1 && i % 4 === 2) { const [l, r] = [entre(h, 6, 12), entre(h, 5, 9)], [x, y] = [entre(h, 3, l - 3), entre(h, 3, r - 2)]; return nombre(null, l * r - x * y, { consigne, visuel: { type: "equerre", l, h: r, x, y } }); }
  return taperOuChoisir(h, i, null, (b * t) / 2, [b * t, b + t, (b * t) / 2 + b, (b * t) / 2 - t], { consigne, visuel: { type: "triangle", base: b, hauteur: t } });
}
function cercles(h, niveau, i) {
  const r = entre(h, 1, 7 + niveau), tour = 6.28 * r, aire = 3.14 * r * r, d = h() < 0.5;
  const visuel = { type: "cercle", rayon: r, diametre: d };
  if (i % 4 === 0) return taperOuChoisir(h, i / 4, null, d ? r : 2 * r, [r * 4, r + 2, r * 3, d ? r * 2 : r], { consigne: d ? T("Combien mesure le rayon de ce cercle, en centimètres ?") : T("Combien mesure le diamètre de ce cercle, en centimètres ?"), visuel });
  if (niveau > 1 && i % 4 === 3) return nombre(T("Le tour d'un cercle mesure {a} cm. Combien mesure son diamètre, en centimètres ? Prends 3,14 pour π.", { a: arrondi(tour) }), 2 * r, resous);
  if (niveau && i % 2 === 0) return taperOuChoisir(h, niveau - 1, null, aire, [tour, aire * 2, 3.14 * r, aire * 4], { consigne: T("Quelle est l'aire de ce disque, en centimètres carrés ? Prends 3,14 pour π"), visuel });
  return taperOuChoisir(h, niveau, null, tour, [3.14 * r, aire, tour * 2, tour + 3.14], { consigne: T("Quel est le tour de ce cercle, en centimètres ? Prends 3,14 pour π"), visuel });
}
const TRIPLETS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [20, 21, 29]];
function pythagore(h, niveau, i) {
  let [a, b, c] = tirer(h, TRIPLETS.slice(0, 4 + niveau + (niveau > 2 ? 1 : 0)));
  if (niveau < 2 && i % 4 === 1) return nombre([{ p: [a, 2] }, "+", { p: [b, 2] }, "="], c * c);
  if (niveau > 1 && i % 4 === 1) return nombre(T("Une échelle de {c} m est appuyée contre un mur. Son pied est à {a} m du mur. À quelle hauteur touche-t-elle le mur, en mètres ?", { a, c }), b, resous);
  if (h() < 0.5) [a, b] = [b, a];
  const cache = niveau && i % 2 ? "a" : "c", r = cache === "c" ? c : a;
  return taperOuChoisir(h, niveau ? 1 : i / 2, null, r, [a + b, r + 1, r - 1, r + 2, Math.abs(c - b)], { consigne: T("Combien mesure le côté marqué « ? », en centimètres ?"), visuel: { type: "triangle-droit", a, b, c, cache } });
}
const CUBE = [[T("Combien de faces a un cube ?"), 6], [T("Combien d'arêtes a un cube ?"), 12], [T("Combien de sommets a un cube ?"), 8]];
function volumes(h, niveau, i) {
  const [l, p, t] = [entre(h, 2, 6 + niveau), entre(h, 2, 5), entre(h, 2, 5 + niveau)], v = l * p * t;
  if (niveau < 2 && i % 4 === 3) { const [q, r] = tirer(h, CUBE); return nombre(q, r, resous); }
  if (niveau > 1 && i % 4 === 3) return nombre(T("Une boîte a un volume de {v} cm³. Sa base mesure {l} cm sur {p} cm. Quelle est sa hauteur, en centimètres ?", { v, l, p }), t, resous);
  return taperOuChoisir(h, niveau > 1 ? 1 : i, null, v, [l * p, l + p + t, v + l * p, 2 * (l * p + l * t + p * t), v - l], { consigne: T("Quel est le volume de cette boîte, en centimètres cubes ?"), visuel: { type: "boite", l, p, h: t } });
}
const cadre = (niveau) => (niveau ? { min: -5, max: 5 } : { min: 0, max: 8 });
const hasardPoint = (h, { min, max }) => [entre(h, min, max), entre(h, min, max)];
const placerPoint = (consigne, bornes, [x, y], plus = {}) => ({ genre: "point", consigne, ...bornes, x, y, attendu: lieu(x, y), ...plus });
function coordonnees(h, niveau, i) {
  const b = cadre(niveau), [x, y] = hasardPoint(h, b);
  if (niveau > 1 && i % 4 === 3) {
    const [u, v] = hasardPoint(h, b);
    if ((x + u) % 2 || (y + v) % 2 || (x === u && y === v)) return null;
    return placerPoint(T("Place le point au milieu de A et B"), b, [(x + u) / 2, (y + v) / 2], { points: [[x, y, "A"], [u, v, "B"]] });
  }
  if (i % 2 === 0) return placerPoint(T("Place le point {p}", { p: lieu(x, y) }), b, [x, y]);
  if (x === y || !x || !y) return null;
  return qcm(h, { consigne: T("Quelles sont les coordonnées du point A ?"), visuel: { type: "plan", ...b, points: [[x, y, "A"]] }, bonne: lieu(x, y), leurres: melanger(h, [lieu(y, x), lieu(x, y + 1), lieu(x + 1, y), ...(niveau ? [lieu(-x, y), lieu(x, -y)] : [])]) });
}
function symetries(h, niveau, i) {
  const b = cadre(1), dedans = (n) => n >= b.min && n <= b.max, [x, y] = hasardPoint(h, b), points = [[x, y, "A"]];
  if (niveau > 1 && i % 3 === 2) return x || y ? placerPoint(T("Fais faire un demi-tour au point A autour du point O"), b, [-x, -y], { points: [...points, [0, 0, "O"]] }) : null;
  if (i % 3 === 1) {
    const [dx, dy] = [entre(h, 1, 3 + niveau), entre(h, 1, 3 + niveau)], s = h() < 0.5 ? 1 : -1, r = [x + s * dx, y + s * dy];
    if (!r.every(dedans)) return null;
    return placerPoint(s > 0 ? T("Déplace le point A de {a} vers la droite et de {b} vers le haut", { a: dx, b: dy }) : T("Déplace le point A de {a} vers la gauche et de {b} vers le bas", { a: dx, b: dy }), b, r, { points });
  }
  const vertical = h() < 0.5, k = niveau ? entre(h, -2, 2) : 0, r = vertical ? [2 * k - x, y] : [x, 2 * k - y];
  if (!r.every(dedans) || (r[0] === x && r[1] === y)) return null;
  return placerPoint(T("La ligne pointillée est un miroir. Place le reflet du point A"), b, r, { points, axe: vertical ? { x: k } : { y: k } });
}

/* ---------- Algèbre ---------- */

/** Écrit une somme de termes [coefficient, lettre] : [[2, "x"], [-3, ""]] donne « 2x − 3 ». */
export const ecrire = (...termes) => termes.filter(([c]) => c).map(([c, v], k) => {
  const n = Math.abs(c), corps = v ? `${n === 1 ? "" : n}${v}` : `${n}`;
  return k ? `${c < 0 ? "−" : "+"} ${corps}` : `${c < 0 ? "−" : ""}${corps}`;
}).join(" ") || "0";
const droite = (a, b) => ecrire([a, "x"], [b, ""]);
const nonNul = (h, a, b) => entre(h, a, b) || b;
const memeChose = (h, question, bonne, leurres) => qcm(h, { consigne: T("Quelle écriture est égale à celle-ci ?"), question: [question], bonne, leurres: melanger(h, leurres) });

function expressions(h, niveau, i) {
  const x = niveau > 2 ? nonNul(h, -5, 6) : entre(h, 2, 6 + niveau), a = entre(h, 2, 5 + niveau), b = entre(h, 1, 9);
  const [e, r] = [[droite(a, b), a * x + b], [droite(a, -b), a * x - b], [`${a}(${droite(1, b)})`, a * (x + b)], [ecrire([1, "x²"], [b, ""]), x * x + b], [ecrire([a, "x²"], [-b, "x"]), a * x * x - b * x]][i % (2 + niveau)];
  if (r < 0 && niveau < 2) return null;
  return nombre(T("Si x = {x}, combien vaut {e} ?", { x: moins(x), e }), r, { negatif: niveau > 1 });
}
function reduire(h, niveau, i) {
  const [a, b] = [entre(h, 2, 9), entre(h, 1, 9)], [c, d] = [entre(h, 1, 9), entre(h, 1, 9) * (niveau > 1 && h() < 0.5 ? -1 : 1)];
  if (!niveau || i % 3 === 0) { const s = niveau && a > b && h() < 0.5 ? -1 : 1, r = a + s * b; return r ? memeChose(h, ecrire([a, "x"], [s * b, "x"]), ecrire([r, "x"]), [ecrire([a * b, "x"]), ecrire([r, "x²"]), ecrire([r + 1, "x"]), ecrire([a - s * b || 11, "x"])]) : null; }
  if (niveau > 1 && i % 3 === 1) { const q = entre(h, 2, 6); return memeChose(h, ecrire([a, "x²"], [c, "x"], [q, "x²"]), ecrire([a + q, "x²"], [c, "x"]), [ecrire([a + q + c, "x²"]), ecrire([a, "x²"], [c + q, "x"]), ecrire([a + q, "x"], [c, ""]), ecrire([a + q + c, "x"])]); }
  return memeChose(h, ecrire([a, "x"], [c, ""], [b, "x"], [d, ""]), droite(a + b, c + d), [droite(a + b + c + d, 0), droite(a + b, c + d + 2), droite(a + c, b + d), droite(a + b + 1, c + d)]);
}
function distribuer(h, niveau, i) {
  const a = entre(h, 2, 6 + niveau), b = entre(h, 1, 9) * (niveau && h() < 0.5 ? -1 : 1), k = niveau > 1 && i % 2 ? entre(h, 2, 4) : 1;
  const plie = `${a}(${droite(k, b)})`, plat = droite(a * k, a * b);
  if (niveau && i % 3 === 2) return memeChose(h, plat, plie, [`${a}(${droite(k, a * b)})`, `${a}(${droite(k, b + 1)})`, `${a + 1}(${droite(k, b)})`, `${a}(${droite(k, -b)})`]);
  if (niveau > 1 && i % 3 === 1) return memeChose(h, `x(${droite(a, b)})`, ecrire([a, "x²"], [b, "x"]), [ecrire([a, "x²"], [b, ""]), ecrire([b, "x²"], [a === b ? a + 1 : a, "x"]), ecrire([a + b || 1, "x²"]), ecrire([a, "x²"], [-b, "x"])]);
  return memeChose(h, plie, plat, [droite(a * k, b), droite(k, a * b), droite(a + k, a + b), droite(a * k, -a * b)]);
}
function equationsDeux(h, niveau, i) {
  const x = niveau > 2 ? nonNul(h, -6, 9) : entre(h, 1, 8 + niveau), c = entre(h, 1, 4), a = c + entre(h, 1, 4), b = entre(h, 1, 12), consigne = T("Trouve la valeur de x");
  const d = a * x + b - c * x;
  const l = [`${a}(${droite(1, b)}) = ${moins(a * (x + b))}`, `${droite(a, b)} = ${droite(c, d)}`, `${droite(a, -b)} = ${droite(c, d - 2 * b)}`, `${a}(${droite(1, b)}) = ${droite(c, a * (x + b) - c * x)}`];
  return taperOuChoisir(h, niveau > 1 ? 1 : i, [l[i % (niveau ? 2 + Math.min(2, niveau) : 2)]], x, [x + 1, x + 2, x - 1, x + b, d], { consigne, negatif: niveau > 2 });
}
const RETOURNE = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
const verifie = { "<": (a, b) => a < b, ">": (a, b) => a > b, "≤": (a, b) => a <= b, "≥": (a, b) => a >= b };
function inequations(h, niveau, i) {
  const s = tirer(h, niveau ? ["<", ">", "≤", "≥"] : ["<", ">"]), x = entre(h, 1, 9), b = entre(h, 1, 9) * (h() < 0.5 ? -1 : 1);
  const a = niveau ? entre(h, 2, 5) * (niveau > 1 && i % 2 ? -1 : 1) : 1, sens = a < 0 ? RETOURNE[s] : s, q = `${droite(a, b)} ${s} ${moins(a * x + b)}`;
  if (i % 3 === 2) {
    const oui = [x - 3, x - 1, x, x + 1, x + 3].filter((n) => verifie[sens](n, x)), non = [x - 4, x - 2, x - 1, x, x + 1, x + 2, x + 4].filter((n) => !verifie[sens](n, x));
    return qcm(h, { consigne: T("Quel nombre peut remplacer x ?"), question: [q], bonne: tirer(h, oui), leurres: melanger(h, non) });
  }
  return qcm(h, { consigne: T("Quelle réponse dit la même chose ?"), question: [q], bonne: `x ${sens} ${x}`, leurres: melanger(h, [`x ${RETOURNE[sens]} ${x}`, `x ${sens} ${x + Math.abs(b) + 1}`, `x ${RETOURNE[sens]} ${x + Math.abs(b) + 1}`]) });
}
function droites(h, niveau, i) {
  const a = tirer(h, niveau ? [1, 2, 3, -1, -2, -3] : [1, 2, 3]), b = entre(h, niveau ? -3 : 0, 3), visuel = { type: "plan", ...cadre(1), droite: [a, b] };
  if (i % 3 === 1) { const x = entre(h, niveau > 1 ? -4 : 1, 6); return a * x + b < 0 && niveau < 2 ? null : nombre(T("Si y = {e}, combien vaut y quand x = {x} ?", { e: droite(a, b), x: moins(x) }), a * x + b, { negatif: niveau > 1 }); }
  if (i % 3 === 2) return qcm(h, { consigne: T("Quelle est la pente de cette droite ?"), visuel, bonne: a, leurres: melanger(h, [-a, a + 1 || 4, a - 1 || -4, b || 5].filter((x) => x !== a)) });
  return qcm(h, { consigne: T("Quelle est l'équation de cette droite ?"), visuel, bonne: `y = ${droite(a, b)}`, leurres: melanger(h, [[-a, b], [a, b + 1], [b || a + 1, a], [a + 1 || 1, b], [a, b - 2]].map(([m, n]) => `y = ${droite(m, n)}`)) });
}
function systemes(h, niveau, i) {
  const y = entre(h, 1, 8), x = y + entre(h, 1, 7);
  if (i % 4 === 3) return nombre(T("Deux nombres font {s} ensemble. L'un vaut {d} de plus que l'autre. Quel est le plus grand ?", { s: x + y, d: x - y }), x, resous);
  const a = niveau ? entre(h, 2, 3) : 1, c = niveau > 1 ? entre(h, 2, 4) : 1, k = niveau ? tirer(h, [1, -1]) : -1;
  if (niveau && a === -c * k) return null; // la seconde égalité répéterait la première
  const lignes = [`${ecrire([a, "x"], [1, "y"])} = ${a * x + y}`, `${ecrire([1, "x"], [c * k, "y"])} = ${moins(x + c * k * y)}`], voulu = i % 2 ? "y" : "x";
  return nombre(null, voulu === "x" ? x : y, { consigne: voulu === "x" ? T("Ces deux égalités sont vraies. Combien vaut x ?") : T("Ces deux égalités sont vraies. Combien vaut y ?"), visuel: { type: "lignes", lignes } });
}
function produits(h, niveau, i) {
  const a = entre(h, 1, 6 + niveau), b = (i % 3 === 1 ? 1 : 0) ? a : entre(h, 1, 6 + niveau), s = niveau ? tirer(h, [[1, 1], [1, -1], [-1, -1]]) : [1, 1], [m, n] = i % 3 === 1 ? (niveau > 1 && h() < 0.5 ? [a, -a] : [s[1] * a, s[1] * a]) : [s[0] * a, s[1] * b];
  const paire = (u, v) => (u === v ? `(${droite(1, u)})²` : `(${droite(1, Math.max(u, v))})(${droite(1, Math.min(u, v))})`), plat = (u, v) => ecrire([1, "x²"], [u + v, "x"], [u * v, ""]);
  if (niveau && i % 3 === 2) return memeChose(h, plat(m, n), paire(m, n), [paire(-m, -n), paire(m + 1, n), paire(m, n + 1), paire(m, -n)].filter((x) => x !== paire(m, n)));
  return memeChose(h, paire(m, n), plat(m, n), [ecrire([1, "x²"], [m * n, ""]), ecrire([1, "x²"], [m * n, "x"], [m + n, ""]), ecrire([1, "x²"], [-(m + n), "x"], [m * n, ""]), ecrire([1, "x²"], [m + n + 1, "x"], [m * n, ""]), ecrire([2, "x"], [m + n, ""])]);
}

/* ---------- Statistiques ---------- */

const FRUITS = [T("Pommes"), T("Poires"), T("Kiwis"), T("Prunes")];
const JOURS = [T("lun."), T("mar."), T("mer."), T("jeu."), T("ven.")];
function barres(h, niveau, i) {
  const pas = [1, 2, 5, 10][niveau], valeurs = FRUITS.map(() => entre(h, 1, 9) * pas), visuel = { type: "barres", noms: FRUITS, valeurs, pas };
  const a = entre(h, 0, 3), b = (a + entre(h, 1, 3)) % 4, total = valeurs.reduce((x, y) => x + y, 0);
  if (i % 4 === 0) return nombre(null, valeurs[a], { consigne: T("Quelle valeur montre la barre « {nom} » ?", { nom: FRUITS[a] }), visuel });
  if (i % 4 === 1) return nombre(null, total, { consigne: T("Quel est le total des quatre barres ?"), visuel });
  if (i % 4 === 2) return valeurs[a] === valeurs[b] ? null : nombre(null, Math.abs(valeurs[a] - valeurs[b]), { consigne: T("Quelle est la différence entre « {a} » et « {b} » ?", { a: FRUITS[a], b: FRUITS[b] }), visuel });
  if (niveau) return total % 4 ? null : nombre(null, total / 4, { consigne: T("Quelle est la moyenne des quatre barres ?"), visuel });
  const max = Math.max(...valeurs);
  return valeurs.filter((x) => x === max).length > 1 ? null : qcm(h, { consigne: T("Quelle barre est la plus haute ?"), visuel, bonne: FRUITS[valeurs.indexOf(max)], leurres: FRUITS, ordre: true });
}
function secteurs(h, niveau, i) {
  const pas = niveau > 1 ? 5 : 10, k = 100 / pas, a = entre(h, 2, k / 2), b = entre(h, 1, k - a - 2), c = entre(h, 1, k - a - b - 1), parts = melanger(h, [a, b, c, k - a - b - c].map((x) => x * pas));
  if (Math.min(...parts) < 10) return null; // une part trop fine ne se lit pas
  const n = entre(h, 0, 3), noms = FRUITS;
  if (i % 3 === 0) return nombre(null, parts[n], { consigne: T("Quel pourcentage manque ?"), visuel: { type: "secteurs", noms, parts, cache: n } });
  const total = tirer(h, niveau ? [20, 40, 60, 80, 200] : [10, 100, 200]), r = (total * parts[n]) / 100;
  if (i % 3 === 1) return Number.isInteger(r) ? nombre(null, r, { consigne: T("{n} personnes ont répondu. Combien ont choisi « {nom} » ?", { n: total, nom: noms[n] }), visuel: { type: "secteurs", noms, parts } }) : null;
  const m = (n + 1) % 4;
  return nombre(null, parts[n] + parts[m], { consigne: T("Quel pourcentage font « {a} » et « {b} » ensemble ?", { a: noms[n], b: noms[m] }), visuel: { type: "secteurs", noms, parts } });
}
function courbes(h, niveau, i) {
  const bas = niveau > 1 ? -4 : 0, valeurs = JOURS.map(() => entre(h, bas, 10 + niveau)), visuel = { type: "courbe", noms: JOURS, valeurs, min: bas, max: 10 + niveau };
  const a = entre(h, 0, 3), b = entre(h, a + 1, 4), max = Math.max(...valeurs), min = Math.min(...valeurs);
  if (i % 4 === 0) return nombre(null, valeurs[a], { consigne: T("Quelle est la température ce jour-là : {jour} ?", { jour: JOURS[a] }), visuel, negatif: niveau > 1 });
  if (i % 4 === 1) { const chaud = h() < 0.5, v = chaud ? max : min; return valeurs.filter((x) => x === v).length > 1 ? null : qcm(h, { consigne: chaud ? T("Quel jour fait-il le plus chaud ?") : T("Quel jour fait-il le plus froid ?"), visuel, bonne: JOURS[valeurs.indexOf(v)], leurres: JOURS, ordre: true }); }
  if (i % 4 === 2) return valeurs[a] === valeurs[b] ? null : nombre(null, Math.abs(valeurs[a] - valeurs[b]), { consigne: T("Quel est l'écart de température entre ces deux jours : {a} et {b} ?", { a: JOURS[a], b: JOURS[b] }), visuel });
  const sauts = valeurs.slice(1).map((x, k) => x - valeurs[k]), s = Math.max(...sauts), nom = (k) => [JOURS[k], "→", JOURS[k + 1]];
  return s <= 0 || sauts.filter((x) => x === s).length > 1 ? null : qcm(h, { consigne: T("Quand la température monte-t-elle le plus ?"), visuel, bonne: nom(sauts.indexOf(s)), leurres: [0, 1, 2, 3].map(nom), ordre: true });
}
const suite = (l) => l.flatMap((x, k) => (k ? [",", x] : [x]));
function etendue(h, niveau, i) {
  const l = Array.from({ length: 5 + (niveau > 0) }, () => entre(h, 1, 10 + niveau * 8)), tri = [...l].sort((a, b) => a - b);
  if (i % 3 === 0) return tri[0] === tri.at(-1) ? null : nombre(suite(l), tri.at(-1) - tri[0], { consigne: T("Quelle est l'étendue de ces nombres ?") });
  if (i % 3 === 1) { const m = tirer(h, l), autres = [...new Set(l)].filter((x) => x !== m).slice(0, 3); return autres.length < 3 ? null : nombre(suite(melanger(h, [m, m, ...(niveau ? [m, autres[0]] : []), ...autres])), m, { consigne: T("Quel nombre revient le plus souvent ?") }); }
  const quatre = tri.slice(0, 4);
  return new Set(quatre).size < 4 || (!niveau && (quatre[1] + quatre[2]) % 2) ? null : nombre(suite(melanger(h, quatre)), (quatre[1] + quatre[2]) / 2, { consigne: T("Quelle est la médiane de ces quatre nombres ?") });
}
function moyennesPlus(h, niveau, i) {
  const n = entre(h, 3, 5 + niveau), m = entre(h, 5, 12 + niveau * 3);
  if (i % 3 === 0) return nombre(T("La moyenne de {n} nombres est {m}. Quel est leur total ?", { n, m }), n * m, resous);
  if (i % 3 === 1) { const a = entre(h, 1, 3 + niveau), b = entre(h, 1, 3 + niveau), x = entre(h, 2, 10), y = entre(h, 2, 10), r = (a * x + b * y) / (a + b); return a < 2 || b < 2 || x === y || a === b || !Number.isInteger(r * 2) ? null : nombre(T("{a} élèves ont {x} points et {b} élèves ont {y} points. Quelle est la moyenne des élèves ?", { a, x, b, y }), r, resous); }
  const plus = nonNul(h, niveau ? -2 : 1, 3), p = m + plus * (n + 1);
  return p < 0 ? null : nombre(T("Après {n} parties, Tom a une moyenne de {m} points. Il marque {p} points à la partie suivante. Quelle est sa nouvelle moyenne ?", { n, m, p }), m + plus, resous);
}
function denombrer(h, niveau, i) {
  const [a, b, c] = [entre(h, 2, 5 + niveau), entre(h, 2, 6), entre(h, 2, 3)], n = entre(h, 3, 4 + (niveau > 1));
  const l = [
    [T("Tu as {a} chandails et {b} pantalons. Combien de tenues différentes peux-tu faire ?", { a, b }), a * b],
    [T("Un menu propose {a} entrées, {b} plats et {c} desserts. Combien de repas différents y a-t-il ?", { a, b, c }), a * b * c],
    [T("De combien de façons {n} personnes peuvent-elles se mettre en file ?", { n }), n > 4 ? 120 : n > 3 ? 24 : 6],
    [T("{n} personnes se serrent toutes la main une fois. Combien y a-t-il de poignées de main ?", { n: a + 2 }), ((a + 2) * (a + 1)) / 2],
    [T("Un code a {n} chiffres, chacun de 0 à 9. Combien de codes différents y a-t-il ?", { n: c }), 10 ** c],
  ];
  return nombre(...l[i % (niveau ? 5 : 2)], resous);
}
function probabilitesPlus(h, niveau, i) {
  const chance = (question, n, d) => qcm(h, { ...resous, question, bonne: simple(n, d), leurres: melanger(h, [f(1, d), simple(n + 1, d), simple(Math.max(1, d - n), d), simple(Math.max(1, n - 1), d), f(1, 2), f(2, 5)]) });
  const n = entre(h, 1, 5);
  if (i % 5 === 0) return chance(T("Tu lances un dé à six faces. Quelle est la chance d'obtenir plus de {n} ?", { n }), 6 - n, 6);
  if (i % 5 === 1) { const p = niveau ? entre(h, 5, 95) : entre(h, 1, 9) * 10; return nombre(T("Il y a {p} % de chance qu'il pleuve. Quelle est la chance, en pourcentage, qu'il ne pleuve pas ?", { p }), 100 - p, resous); }
  if (i % 5 === 2 || !niveau) { const k = entre(h, 2, 10 + niveau * 5); return nombre(T("Tu lances un dé à six faces {n} fois. Combien de fois peux-tu t'attendre à obtenir un 6 ?", { n: k * 6 }), k, resous); }
  if (i % 5 === 3) { const k = entre(h, 2, 2 + niveau); return chance(T("Tu lances {n} pièces de monnaie. Quelle est la chance qu'elles tombent toutes sur pile ?", { n: k }), 1, 2 ** k); }
  const s = entre(h, 2, 12); return chance(T("Tu lances deux dés à six faces. Quelle est la chance que le total soit {n} ?", { n: s }), 6 - Math.abs(s - 7), 36);
}

export const SECTIONS_AVANCEES = [
  ["Géométrie", [
    ["figures", "Les figures", "Une figure porte le nom de son nombre de côtés : 3 pour un triangle, 5 pour un pentagone, 6 pour un hexagone, 8 pour un octogone.", figures],
    ["angles-manquants", "Trouver un angle", "Les angles d'un triangle font 180°. Deux angles posés sur une ligne droite font aussi 180°. Ceux d'un quadrilatère font 360°.", anglesManquants],
    ["aire-triangle", "L'aire d'un triangle", "Un triangle est la moitié d'un rectangle : multiplie la base par la hauteur, puis divise par 2.", aireTriangle],
    ["cercle", "Le cercle", "Le diamètre vaut deux rayons. Le tour vaut π × diamètre, et l'aire vaut π × rayon × rayon. π vaut environ 3,14.", cercles],
    ["pythagore", "Le théorème de Pythagore", "Dans un triangle rectangle, les carrés des deux petits côtés font ensemble le carré du grand : 3² + 4² = 5².", pythagore],
    ["volumes", "Les volumes", "Pour une boîte, multiplie la longueur, la largeur et la hauteur.", volumes],
    ["coordonnees", "Les coordonnées", "Le premier nombre dit de combien aller vers la droite, le second de combien monter. Un signe moins change le sens.", coordonnees],
    ["symetries", "Miroirs et déplacements", "Dans un miroir, le reflet est à la même distance de la ligne, de l'autre côté.", symetries],
  ]],
  ["Algèbre", [
    ["expressions", "Remplacer une lettre", "2x veut dire 2 × x. Remplace x par sa valeur, puis calcule dans le bon ordre.", expressions],
    ["reduire", "Simplifier", "On additionne les x avec les x, et les nombres avec les nombres : 3x + 2 + 4x = 7x + 2.", reduire],
    ["distribuer", "Les parenthèses", "Le nombre devant multiplie tout ce qui est dans la parenthèse : 3(x + 4) = 3x + 12.", distribuer],
    ["equations-deux", "Équations plus longues", "Regroupe les x d'un côté et les nombres de l'autre, puis divise.", equationsDeux],
    ["inequations", "Les inéquations", "On les résout comme une équation. Mais si tu divises par un nombre négatif, retourne le signe.", inequations],
    ["droites", "Les droites", "Dans y = 2x + 1, la pente est 2 : y monte de 2 quand x avance de 1. Le 1 dit où la droite coupe l'axe vertical.", droites],
    ["systemes", "Deux inconnues", "Additionne ou soustrais les deux égalités pour faire disparaître une lettre. Trouve l'autre, puis remplace.", systemes],
    ["produits", "Produits et facteurs", "Multiplie chaque terme par chaque terme : (x + 2)(x + 3) = x² + 5x + 6. Le 5 est la somme de 2 et 3, le 6 est leur produit.", produits],
  ]],
  ["Statistiques", [
    ["barres", "Les diagrammes à barres", "Suis le haut de la barre jusqu'aux nombres de gauche. Regarde bien de combien en combien ils avancent.", barres],
    ["secteurs", "Les diagrammes circulaires", "Le disque entier vaut 100 %. Chaque part montre un morceau du total.", secteurs],
    ["courbes", "Lire une courbe", "Trouve le jour en bas, monte jusqu'au point, puis lis la valeur à gauche.", courbes],
    ["etendue", "Étendue, mode et médiane", "L'étendue est le plus grand nombre moins le plus petit. Avec quatre nombres rangés, la médiane est au milieu des deux du centre.", etendue],
    ["moyennes-plus", "Moyennes plus difficiles", "Le total vaut la moyenne fois la quantité de nombres. Pars du total quand quelque chose change.", moyennesPlus],
    ["denombrer", "Compter les possibilités", "Quand tu fais plusieurs choix à la suite, multiplie le nombre de possibilités de chacun.", denombrer],
    ["probabilites-plus", "Dés et pièces", "Un dé a six résultats aussi probables l'un que l'autre. La chance qu'une chose arrive et celle qu'elle n'arrive pas font 100 %.", probabilitesPlus],
  ]],
];
